import fs from "node:fs";
import path from "node:path";
import { type DefaultTreeAdapterMap, parse } from "parse5";
import type * as TS from "typescript";
import { isTestFile, packageFiles, tsApi } from "../util.ts";
import { checkedBindings } from "./checked-forms.ts";

export interface StoryBinding {
  file: string;
  line: number;
  id: string;
  quint?: string;
  dispatch?: string;
}

export interface StoryMarkup {
  bindings: StoryBinding[];
  errors: string[];
  hiddenUi?: Set<string>;
}

export const isPrototype = (file: string) => /(?:^|\/)prototype\//.test(file);

const inertElement = /^(?:head|title|link|style|script|meta|base|template|noscript)$/i;

const DISPLAY = /^(?:none|block|inline|inline-block|flex|inline-flex|grid|inline-grid|flow-root|contents|list-item|table|inline-table|table-(?:row|cell|column|caption|row-group|header-group|footer-group|column-group)|ruby|ruby-(?:base|text)|-webkit-(?:inline-)?box|inherit|initial|unset|revert|revert-layer|(?:block|inline|run-in)(?: (?:flow|flow-root|flex|grid|ruby))?(?: list-item)?)$/;

function displayNone(style: string) {
  const declarations = style.replace(/\/\*[\s\S]*?\*\//g, " ").split(";")
    .map((declaration) => /^\s*(--[\w-]+|display)\s*:\s*([^!]+?)(?:\s*(!\s*important))?\s*$/i.exec(declaration))
    .filter((declaration) => declaration !== null);
  const custom = new Map<string, { value: string; important: boolean }>();
  for (const [, name, value, bang] of declarations) {
    if (!name.startsWith("--")) continue;
    const held = custom.get(name);
    if (!held || bang || !held.important) custom.set(name, { value: value.trim(), important: !!bang });
  }
  // What a `display` value comes to: a `var()` of this element's own custom properties, or undefined where one is
  // unset or cyclic, which leaves `display` unset rather than what an earlier declaration said.
  const resolve = (value: string, seen = new Set<string>()): string | undefined => {
    const variable = /^var\(\s*(--[\w-]+)\s*(?:,([\s\S]*))?\)$/i.exec(value.trim());
    if (!variable) return value.trim().toLowerCase().replace(/\s+/g, " ");
    const held = seen.has(variable[1]) ? undefined : custom.get(variable[1]);
    if (held) return resolve(held.value, new Set([...seen, variable[1]]));
    return variable[2] === undefined ? undefined : resolve(variable[2], seen);
  };
  let hidden = false;
  let important = false;
  for (const [, name, value, bang] of declarations) {
    if (name.toLowerCase() !== "display" || important && !bang) continue;
    const resolved = resolve(value);
    // A value CSS does not know is dropped where it is written, so it cannot undo an earlier `none`; one that
    // arrives through `var()` is only found wrong once substituted, and then `display` is unset: shown.
    if (resolved !== undefined && !DISPLAY.test(resolved) && !/var\(/i.test(value)) continue;
    important = !!bang;
    hidden = resolved === "none";
  }
  return hidden;
}

function bind(result: StoryMarkup, mark: StoryBinding, hidden: boolean) {
  if (!hidden) result.bindings.push(mark);
  else if (!isPrototype(mark.file)) (result.hiddenUi ??= new Set()).add(mark.id);
}

export function htmlBindings(file: string, text: string, result: StoryMarkup) {
  const doc = parse(text, {
    sourceCodeLocationInfo: true,
    onParseError: (error) => {
      if (error.code === "duplicate-attribute" && /data-(?:story|quint)$/i.test(text.slice(0, error.startOffset))) {
        result.errors.push(file + ":" + error.startLine + " duplicate story or Quint attribute");
      }
    },
  });
  const visit = (node: DefaultTreeAdapterMap["node"], inactive = false) => {
    if ("attrs" in node && inertElement.test(node.tagName)) return;
    const hidden = inactive || "attrs" in node && node.attrs.some((a) =>
      a.name === "hidden" || a.name === "style" && displayNone(a.value)
      || (node.tagName === "input" && a.name === "type" && a.value.toLowerCase() === "hidden"));
    if ("attrs" in node && node.sourceCodeLocation) {
      const attrs = new Map(node.attrs.map((attr) => [attr.name, attr.value]));
      const loc = node.sourceCodeLocation.attrs;
      const mark = loc?.["data-story"] ?? loc?.["data-quint"];
      if (mark) bind(result, { file, line: mark.startLine, id: attrs.get("data-story") ?? "", quint: attrs.get("data-quint") }, hidden);
    }
    if ("childNodes" in node) for (const child of node.childNodes) visit(child, hidden);
  };
  visit(doc);
}

function jsxBindings(file: string, text: string, result: StoryMarkup, mounts: Map<string, Set<number>>) {
  const ts = tsApi();
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const unwrap = (node: TS.Node | undefined) => {
    while (node && (ts.isParenthesizedExpression(node) || ts.isJsxExpression(node) || ts.isAsExpression(node)
      || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node))) node = node.expression;
    return node;
  };
  const literal = (node: TS.Node | undefined): string | boolean | undefined => {
    const expr = unwrap(node);
    if (!expr) return undefined;
    if (ts.isStringLiteralLike(expr)) return expr.text;
    if (expr.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (expr.kind === ts.SyntaxKind.FalseKeyword || expr.kind === ts.SyntaxKind.NullKeyword) return false;
    if (ts.isNumericLiteral(expr)) return Number(expr.text) !== 0;
    if (ts.isPrefixUnaryExpression(expr) && expr.operator === ts.SyntaxKind.ExclamationToken) {
      const value = literal(expr.operand);
      if (value !== undefined) return !value;
    }
    return undefined;
  };
  const props = (node: TS.Node | undefined, values: Map<string, TS.Node>) => {
    const obj = unwrap(node);
    if (!obj || !(ts.isObjectLiteralExpression(obj) || ts.isJsxAttributes(obj))) {
      values.clear();
      return;
    }
    for (const attr of obj.properties) {
      if (ts.isSpreadAssignment(attr) || ts.isJsxSpreadAttribute(attr)) props(attr.expression, values);
      else if (ts.isJsxAttribute(attr)) values.set(attr.name.getText(source), attr.initializer ?? attr);
      else if (ts.isComputedPropertyName(attr.name)) values.clear();
      else if (ts.isIdentifier(attr.name) || ts.isStringLiteral(attr.name)) {
        if (ts.isPropertyAssignment(attr)) values.set(attr.name.text, attr.initializer);
        else values.delete(attr.name.text);
      }
    }
  };
  const hidden = (tag: TS.JsxOpeningLikeElement) => {
    const name = tag.tagName.getText(source);
    if (inertElement.test(name)) return true;
    const attrs = new Map<string, TS.Node>();
    props(tag.attributes, attrs);
    const flag = attrs.get("hidden");
    if (flag && (ts.isJsxAttribute(flag) || literal(flag))) return true;
    const type = literal(attrs.get("type"));
    if (name === "input" && typeof type === "string" && type.toLowerCase() === "hidden") return true;
    const style = new Map<string, TS.Node>();
    props(attrs.get("style"), style);
    const display = literal(style.get("display"));
    return typeof display === "string" && display.trim().toLowerCase() === "none";
  };
  const dispatch = (attr: TS.Node) => {
    let expr: TS.Node | undefined;
    if (ts.isJsxSpreadAttribute(attr)) expr = unwrap(attr.expression);
    else {
      const handler = unwrap(attr);
      if (!handler || !(ts.isArrowFunction(handler) || ts.isFunctionExpression(handler))) return;
      expr = unwrap(handler.body);
      if (expr && ts.isBlock(expr)) {
        if (expr.statements.length !== 1) return;
        const step = expr.statements[0];
        if (!(ts.isExpressionStatement(step) || ts.isReturnStatement(step))) return;
        expr = unwrap(step.expression);
      }
      while (expr && (ts.isVoidExpression(expr) || ts.isAwaitExpression(expr))) expr = unwrap(expr.expression);
    }
    if (!expr || !ts.isCallExpression(expr)) return;
    const method = ts.isPropertyAccessExpression(expr.expression) ? expr.expression.name : expr.expression;
    if (!ts.isIdentifier(method) || !["send", "dispatch", "callRpc"].includes(method.text)) return;
    const event = unwrap(expr.arguments[method.text === "callRpc" ? 1 : 0]);
    if (!event || !ts.isObjectLiteralExpression(event)) return null;
    const fields = new Map<string, TS.Node>();
    props(event, fields);
    const type = literal(fields.get("type"));
    return typeof type === "string" ? type : null;
  };
  const controlEvent = (node: TS.JsxAttributes) => {
    const handlers = node.properties.filter((attr) => ts.isJsxSpreadAttribute(attr) || /^on[A-Z]/.test(attr.name.getText(source)));
    if (handlers.length === 1 && ts.isJsxSpreadAttribute(handlers[0])) {
      const spread = dispatch(handlers[0]);
      if (spread !== undefined) return spread ?? undefined;
    }
    const effective = new Map<string, TS.Node>();
    props(node, effective);
    let event: string | undefined;
    for (const [name, handler] of effective) {
      if (!/^on[A-Z]/.test(name)) continue;
      const type = dispatch(handler);
      if (type === undefined) continue;
      if (type === null || event !== undefined) return;
      event = type;
    }
    return event;
  };
  const visit = (node: TS.Node, inactive = false) => {
    if (!inactive && (ts.isConditionalExpression(node) || ts.isIfStatement(node))) {
      const condition = literal(ts.isIfStatement(node) ? node.expression : node.condition);
      if (condition !== undefined) {
        const yes = ts.isIfStatement(node) ? node.thenStatement : node.whenTrue;
        const no = ts.isIfStatement(node) ? node.elseStatement : node.whenFalse;
        visit(yes, !condition);
        if (no) visit(no, !!condition);
        return;
      }
    }
    if (ts.isBinaryExpression(node)) {
      const left = literal(node.left);
      if (left !== undefined && (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && !left
        || node.operatorToken.kind === ts.SyntaxKind.BarBarToken && left)) inactive = true;
    }
    if (ts.isJsxElement(node) && hidden(node.openingElement) || ts.isJsxSelfClosingElement(node) && hidden(node)) inactive = true;
    if (!inactive && ts.isJsxSelfClosingElement(node) && !node.attributes.properties.length && /(?:^|\.)Form$/.test(node.tagName.getText(source))) {
      const starts = mounts.get(file) ?? new Set<number>();
      starts.add(node.getStart(source));
      mounts.set(file, starts);
    }
    if (ts.isJsxAttributes(node)) {
      const attrs = new Map<string, string>();
      let line = 0;
      for (const attr of node.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        const name = attr.name.getText(source);
        if (name !== "data-story" && name !== "data-quint") continue;
        line = source.getLineAndCharacterOfPosition(attr.getStart(source)).line + 1;
        const value = literal(attr.initializer);
        if (attrs.has(name)) result.errors.push(file + ":" + line + " duplicate " + name);
        attrs.set(name, typeof value === "string" ? value : "");
      }
      if (line) {
        const event = controlEvent(node);
        bind(result, { file, line, id: attrs.get("data-story") ?? "", quint: attrs.get("data-quint"),
          ...(event !== undefined ? { dispatch: event } : {}) }, inactive);
      }
    }
    ts.forEachChild(node, (child) => visit(child, inactive));
  };
  visit(source);
}

export interface MarkupFile {
  hash: string;
  bindings: StoryBinding[];
  errors: string[];
  hidden: string[];
  mounts: number[];
}

export interface MarkupScan {
  hashes: Record<string, string>;
  entries: Map<string, MarkupFile>;
  parsed: number;
  reused: number;
}

export function readStoryMarkup(root: string, dirs: readonly string[], scan?: MarkupScan): StoryMarkup {
  const result: StoryMarkup = { bindings: [], errors: [] };
  const mounts = new Map<string, Set<number>>();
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
      const hash = scan?.hashes[file];
      const saved = scan?.entries.get(file);
      if (hash && saved?.hash === hash) {
        scan!.reused++;
        result.bindings.push(...saved.bindings);
        result.errors.push(...saved.errors);
        for (const id of saved.hidden) (result.hiddenUi ??= new Set()).add(id);
        if (saved.mounts.length) mounts.set(file, new Set(saved.mounts));
        continue;
      }
      if (scan) scan.parsed++;
      const prototype = isPrototype(file) && /\.html?$/i.test(file);
      const text = fs.readFileSync(path.join(root, file), "utf8");
      const part: StoryMarkup = { bindings: [], errors: [] };
      if (prototype || /data-(?:story|quint)|[<.]Form[\s/]/i.test(text)) {
        if (/\.html?$/i.test(file)) htmlBindings(file, text, part);
        else jsxBindings(file, text, part, mounts);
      }
      if (prototype && !part.bindings.length) part.errors.push(file + ':1 add data-story to a visible element, for example data-story=\'spec/index.md, "Story: Check out"\'');
      if (hash) scan!.entries.set(file, { hash, bindings: part.bindings, errors: part.errors, hidden: [...part.hiddenUi ?? []], mounts: [...mounts.get(file) ?? []] });
      result.bindings.push(...part.bindings);
      result.errors.push(...part.errors);
      for (const id of part.hiddenUi ?? []) (result.hiddenUi ??= new Set()).add(id);
    }
  }
  if (scan) for (const name of scan.entries.keys()) if (!seen.has(name)) scan.entries.delete(name);
  result.bindings.push(...checkedBindings(root, mounts));
  return result;
}
