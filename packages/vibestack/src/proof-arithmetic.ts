import type * as TS from "typescript";
import { wireInteger } from "./machine.ts";
import { tsApi } from "./util.ts";

export function exactTokens(file: string, source: TS.SourceFile, text: string, start: number) {
  const ts = tsApi();
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, text);
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    if (kind !== ts.SyntaxKind.NumericLiteral) continue;
    const raw = scanner.getTokenText().replaceAll("_", "");
    const decimal = raw.replace(/^\./, "0.").replace(/\.(?=[eE]|$)/, ".0");
    if (!Number.isSafeInteger(Number(raw)) || (!/^0[xob]/i.test(raw) && wireInteger(decimal) === undefined)) {
      const line = source.getLineAndCharacterOfPosition(start + scanner.getTokenStart()).line + 1;
      throw new Error("expected an exact safe integer at " + file + ":" + line);
    }
  }
}

export function exactLiterals(file: string, source: TS.SourceFile, root: TS.Node) {
  const ts = tsApi();
  const visit = (n: TS.Node) => {
    if (ts.isNumericLiteral(n)) exactTokens(file, source, n.getText(source), n.getStart(source));
    else ts.forEachChild(n, visit);
  };
  visit(root);
}

export function proofArithmetic(file: string, source: TS.SourceFile, types: () => TS.TypeChecker) {
  const ts = tsApi();
  const flags = ts.TypeFlags;
  const edits = new Map<number, string>();
  const insert = (at: number, text: string) => edits.set(at, (edits.get(at) ?? "") + text);
  const checks: string[] = [];
  const postconditions = new Map<string, number[]>();
  let bounds = 0;
  const is = (t: TS.Type, kind: TS.TypeFlags): boolean => t.isUnion() ? t.types.every((x) => is(x, kind))
    : t.isIntersection() ? t.types.some((x) => is(x, kind)) : !!(t.flags & kind);
  const unsupported = (n: TS.Node): never => {
    const { line, character } = source.getLineAndCharacterOfPosition(n.getStart(source));
    throw new Error(`${file}:${line + 1}:${character + 1}: unsupported verified arithmetic \`${n.getText(source)}\`. Use bigint or exact integer +, - and * within the safe range.`);
  };
  const wrap = (n: TS.Expression, at: number, op: string, args: TS.Expression[]) => {
    const all = (flag: TS.TypeFlags) => args.every((a) => is(types().getTypeAtLocation(a), flag));
    if (all(flags.BigIntLike) || op === "+" && all(flags.StringLike)) return;
    if (!["+", "-", "*"].includes(op) || !all(flags.NumberLike)) unsupported(n);
    const { line, character } = source.getLineAndCharacterOfPosition(at);
    const name = `jsSafeIntegerAt${line + 1}C${character + 1}`;
    insert(n.getStart(source), name + "(");
    insert(n.end, ")");
    checks.push(`//@ pure
export function ${name}(value: number): number {
  //@ requires -9007199254740991 <= value && value <= 9007199254740991
  return value;
}`);
  };
  const visit = (n: TS.Node) => {
    const before = checks.length;
    if (ts.isFunctionDeclaration(n) && n.body && n.name) {
      const lines = [...n.body.getText(source).matchAll(/\/\/@\s*ensures\b/g)].map((m) => source.getLineAndCharacterOfPosition(n.body!.getStart(source) + m.index).line + 1);
      postconditions.set(n.name.text, lines);
    }
    if (ts.isIdentifier(n) && ["Number", "parseInt", "parseFloat", "NaN", "Infinity"].includes(n.text)) unsupported(n);
    if (ts.isIdentifier(n) && n.text === "Math" && !(ts.isPropertyAccessExpression(n.parent) && ["min", "max", "abs"].includes(n.parent.name.text))) unsupported(n);
    if (ts.isIdentifier(n) && /^jsSafeIntegerAt\d+C\d+$/.test(n.text)) unsupported(n);
    if (ts.isAsExpression(n) || ts.isTypeAssertionExpression(n)) {
      const from = types().getTypeAtLocation(n.expression);
      const to = types().getTypeAtLocation(n);
      for (const kind of [flags.BigIntLike, flags.NumberLike]) if (is(to, kind) && !is(from, kind)) unsupported(n);
    }
    if (ts.isBinaryExpression(n)) {
      const op = n.operatorToken.getText(source);
      if (/^(?:[+*/%&|^-]|\*\*|<<|>>>?)=?$/.test(op)) wrap(n, n.operatorToken.getStart(source), op, [n.left, n.right]);
    }
    if (ts.isPostfixUnaryExpression(n) || ts.isPrefixUnaryExpression(n) && n.operator !== ts.SyntaxKind.ExclamationToken) {
      const op = ts.tokenToString(n.operator)!;
      if (op === "+") unsupported(n);
      wrap(n, n.getStart(source), op, [n.operand]);
    }
    ts.forEachChild(n, visit);
    if (checks.length > before && ts.isFunctionDeclaration(n) && n.body) {
      for (const p of n.parameters) {
        if (!types().isArrayType(types().getTypeAtLocation(p)) || !ts.isIdentifier(p.name)) continue;
        insert(n.body.getStart(source) + 1, `\n  //@ requires ${p.name.text}.length <= 4294967295\n`);
        bounds++;
      }
    }
  };
  exactLiterals(file, source, source);
  for (const m of source.text.matchAll(/\/\/@[^\r\n]*/g)) exactTokens(file, source, m[0].slice(3), m.index + 3);
  visit(source);
  if (!checks.length) return;
  const parts: string[] = [];
  let start = 0;
  for (const [pos, text] of [...edits].sort(([a], [b]) => a - b)) {
    parts.push(source.text.slice(start, pos), text);
    start = pos;
  }
  return { text: parts.join("") + source.text.slice(start) + "\n" + checks.join("\n"), bounds, postconditions };
}
