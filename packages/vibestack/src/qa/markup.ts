import fs from "node:fs";
import path from "node:path";
import { type DefaultTreeAdapterMap, parse } from "parse5";
import type * as TS from "typescript";
import { isTestFile, packageFiles, tsApi } from "../util.ts";

export interface StoryBinding {
  file: string;
  line: number;
  id: string;
  quint?: string;
}

export interface StoryMarkup {
  bindings: StoryBinding[];
  errors: string[];
}

export const isPrototype = (file: string) => /(?:^|\/)prototype\//.test(file);

const inertElement = /^(?:head|title|link|style|script|meta|base|template|noscript)$/i;

export function htmlBindings(file: string, text: string, result: StoryMarkup) {
  const doc = parse(text, {
    sourceCodeLocationInfo: true,
    onParseError: (error) => {
      if (error.code === "duplicate-attribute" && /data-(?:story|quint)$/i.test(text.slice(0, error.startOffset))) {
        result.errors.push(file + ":" + error.startLine + " duplicate story or Quint attribute");
      }
    },
  });
  const visit = (node: DefaultTreeAdapterMap["node"]) => {
    if ("attrs" in node && (inertElement.test(node.tagName) || node.attrs.some((a) =>
      a.name === "hidden" || (node.tagName === "input" && a.name === "type" && a.value.toLowerCase() === "hidden")))) return;
    if ("attrs" in node && node.sourceCodeLocation) {
      const attrs = new Map(node.attrs.map((attr) => [attr.name, attr.value]));
      const loc = node.sourceCodeLocation.attrs;
      const mark = loc?.["data-story"] ?? loc?.["data-quint"];
      if (mark) result.bindings.push({ file, line: mark.startLine, id: attrs.get("data-story") ?? "", quint: attrs.get("data-quint") });
    }
    if ("childNodes" in node) for (const child of node.childNodes) visit(child);
  };
  visit(doc);
}

function jsxBindings(file: string, text: string, result: StoryMarkup) {
  const ts = tsApi();
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const visit = (node: TS.Node) => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = ts.isJsxElement(node) ? node.openingElement : node;
      if (inertElement.test(tag.tagName.getText(source)) || tag.attributes.properties.some((attr) =>
        ts.isJsxAttribute(attr) && attr.name.getText(source) === "hidden" && (!attr.initializer || ts.isStringLiteral(attr.initializer)
          || ts.isJsxExpression(attr.initializer) && attr.initializer.expression?.kind === ts.SyntaxKind.TrueKeyword))) return;
    }
    if (ts.isJsxAttributes(node)) {
      const attrs = new Map<string, string>();
      let line = 0;
      for (const attr of node.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        const name = attr.name.getText(source);
        if (name !== "data-story" && name !== "data-quint") continue;
        line = source.getLineAndCharacterOfPosition(attr.getStart(source)).line + 1;
        const init = attr.initializer;
        const literal = init && ts.isJsxExpression(init) ? init.expression : init;
        if (attrs.has(name)) result.errors.push(file + ":" + line + " duplicate " + name);
        const value = literal && ts.isStringLiteralLike(literal) ? literal.text : "";
        attrs.set(name, value);
      }
      if (line) result.bindings.push({ file, line, id: attrs.get("data-story") ?? "", quint: attrs.get("data-quint") });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

export function readStoryMarkup(root: string, dirs: readonly string[]): StoryMarkup {
  const result: StoryMarkup = { bindings: [], errors: [] };
  const seen = new Set<string>();
  for (const dir of new Set(["", ...dirs])) {
    const base = path.join(root, dir);
    if (!fs.existsSync(base)) continue;
    const files = packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f)
      && !/(?:^|\/)(?:test|tests|qa|e2e|emulators|generated|fixtures)\//.test(f));
    for (const rel of files) {
      const file = dir + rel;
      if (seen.has(file)) continue;
      seen.add(file);
      const prototype = isPrototype(file) && /\.html?$/i.test(file);
      const text = fs.readFileSync(path.join(root, file), "utf8");
      if (!prototype && !/data-(?:story|quint)/i.test(text)) continue;
      const before = result.bindings.length;
      if (/\.html?$/i.test(file)) htmlBindings(file, text, result);
      else jsxBindings(file, text, result);
      if (prototype && result.bindings.length === before) result.errors.push(file + ':1 add data-story to a visible element, for example data-story=\'spec/index.md, "Story: Check out"\'');
    }
  }
  return result;
}
