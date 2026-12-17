import fs from "node:fs";
import path from "node:path";
import type * as TS from "typescript";
import { isRecord } from "../config.ts";
import { tsApi } from "../util.ts";
import type { StoryBinding } from "./markup.ts";

function presenter(checker: TS.TypeChecker, tag: TS.JsxTagNameExpression) {
  const ts = tsApi();
  const seen = new Set<TS.Node>();
  let current: TS.Node = tag;
  while (!seen.has(current)) {
    seen.add(current);
    const symbol = ts.isShorthandPropertyAssignment(current) ? checker.getShorthandAssignmentValueSymbol(current) : checker.getSymbolAtLocation(current);
    const decl = symbol?.valueDeclaration;
    if (!decl) return;
    if (ts.isShorthandPropertyAssignment(decl)) current = decl;
    else if (ts.isPropertyAssignment(decl)) current = decl.initializer;
    else if (ts.isVariableDeclaration(decl) && decl.initializer && ts.isPropertyAccessExpression(decl.initializer)) current = decl.initializer;
    else if (ts.isVariableDeclaration(decl) && decl.initializer && ts.isCallExpression(decl.initializer)) {
      const call = decl.initializer;
      const factory = checker.getSymbolAtLocation(call.expression);
      if (!factory || !(factory.flags & ts.SymbolFlags.Alias) || !call.arguments.length) return;
      const imported = factory.declarations?.[0];
      if (!imported || !ts.isImportSpecifier(imported) || imported.parent.parent.parent.moduleSpecifier.getText().slice(1, -1) !== "@repo/ui") return;
      const target = checker.getAliasedSymbol(factory).valueDeclaration;
      if (!target || !ts.isFunctionDeclaration(target) || target.name?.text !== "checkedForm"
        || !target.getSourceFile().fileName.endsWith("/src/checked.tsx")) return;
      const table = checker.getSymbolAtLocation(call.arguments[0])?.valueDeclaration;
      if (!table || !ts.isVariableDeclaration(table) || table.getSourceFile() !== decl.getSourceFile()
        || !table.initializer || !ts.isAsExpression(table.initializer)) return;
      return table.initializer.expression;
    } else return;
  }
}

export function checkedBindings(root: string, mounts: Map<string, Set<number>>): StoryBinding[] {
  if (!mounts.size) return [];
  const ts = tsApi();
  const options = {
    noLib: true, types: [], jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true,
  };
  const host = ts.createCompilerHost(options, true);
  const base = fs.realpathSync(root);
  host.fileExists = (file) => {
    const absolute = path.normalize(file);
    if (!absolute.startsWith(base + path.sep) || absolute.includes(path.sep + "node_modules" + path.sep) || !ts.sys.fileExists(file)) return false;
    try { return fs.realpathSync(file) === absolute; } catch { return false; }
  };
  host.readFile = (file) => host.fileExists(file) ? ts.sys.readFile(file) : undefined;
  const names = [...mounts.keys()].map((file) => path.join(base, file));
  const program = ts.createProgram(names, options, host);
  const checker = program.getTypeChecker();
  const seen = new Set<TS.Node>();
  const found: StoryBinding[] = [];
  for (const name of names) {
    const source = program.getSourceFile(name);
    const starts = mounts.get(path.relative(base, name));
    if (!source || !starts) continue;
    const visit = (node: TS.Node): void => {
      if (!ts.isJsxSelfClosingElement(node) || !starts.has(node.getStart())) return node.forEachChild(visit);
      const table = presenter(checker, node.tagName);
      if (!table || seen.has(table) || !ts.isObjectLiteralExpression(table)) return;
      seen.add(table);
      let bindings: unknown;
      try { bindings = JSON.parse(table.getText()); } catch { return; }
      if (!isRecord(bindings)) return;
      const file = path.relative(base, table.getSourceFile().fileName);
      const line = table.getSourceFile().getLineAndCharacterOfPosition(table.getStart()).line + 1;
      const marks: StoryBinding[] = [];
      for (const key of ["Button", "LabeledField", "Form", "Dialog", "Status"]) {
        const item = bindings[key];
        if (!isRecord(item) || typeof item.story !== "string" || typeof item.quint !== "string" ||
          typeof item.name !== "string" || typeof item.requirement !== "string") return;
        marks.push({ file, line, id: item.story, quint: item.quint });
      }
      found.push(...marks);
    };
    visit(source);
  }
  return found;
}
