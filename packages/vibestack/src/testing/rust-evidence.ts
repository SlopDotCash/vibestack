import { findCodeBraceBlockEnd } from "../util.ts";
import { rustPaths } from "./rust-lex.ts";

const matchesGenerated = (crate: string, generated?: string) =>
  crate === "gen" || crate === generated || crate.endsWith("_gen");

export function rustOracleIssues(code: readonly string[], generated?: string): string[] {
  const source = code.join("\n");
  const issues = new Set<string>();
  function check(parts: string[], line: number) {
    const [crate, mod] = parts;
    if (!crate || !matchesGenerated(crate, generated)) return;
    if (mod === "_conformance" || mod?.endsWith("_conformance") || mod === "_emulate") return;
    if (parts.length >= 3 && /^[A-Z]/.test(parts.at(-1)!)) return;
    issues.add(line + ": imports oracle from " + parts.join("::"));
  }
  for (const item of rustPaths(source, true)) check(item.path, item.line);
  return [...issues];
}

export function rustTestReach(
  code: readonly string[],
  generated: string | undefined,
  appCrates: ReadonlySet<string>,
  ignored: ReadonlySet<string>,
): (start: number, end: number) => boolean {
  const model = new Set<string>();
  const shell = new Set([...appCrates, "crate", "super"]);
  for (const item of rustPaths(code.join("\n"), false)) {
    const crate = item.path[0]!;
    if (matchesGenerated(crate, generated)) model.add(item.name);
    else if (shell.has(crate) || !ignored.has(crate)) shell.add(item.name);
  }
  const helpers = new Map<string, [number, number]>();
  for (let i = 0; i < code.length; i++) {
    const name = /^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\s*\(/.exec(code[i]!)?.[1];
    if (name) helpers.set(name, [i + 1, findCodeBraceBlockEnd(code, i, ".rs")]);
  }
  return (start, end) => {
    let usesGen = false;
    const seen = new Set<string>();
    const ranges: [number, number][] = [[start, end]];
    for (const [from, to] of ranges) {
      const text = code.slice(from - 1, to).join("\n").replace(/\buse\s+[^;]+;/g, "");
      const body = text.slice(text.indexOf("{") + 1);
      for (const [id] of body.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)) {
        if (seen.has(id)) continue;
        seen.add(id);
        if (shell.has(id)) return false;
        if (model.has(id) || matchesGenerated(id, generated)) usesGen = true;
        const helper = helpers.get(id);
        if (helper) ranges.push(helper);
      }
    }
    return usesGen && !shell.has("*");
  };
}
