import fs from "node:fs";
import path from "node:path";

export function rustLex(text: string) {
  const comments: [number, number][] = [];
  const code: string[] = [];
  const special = /\/\/|\/\*|(?:\b[bc]?r(#+)?)?"|'(?:\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.)|[^'\\\n])'/gu;
  const block = /\/\*|\*\//g;
  let last = 0;
  for (let match; (match = special.exec(text));) {
    const start = match.index;
    const token = match[0];
    let end = special.lastIndex;
    if (token === "//") {
      const newline = text.indexOf("\n", end);
      end = newline < 0 ? text.length : newline;
      comments.push([start, end]);
    } else if (token === "/*") {
      block.lastIndex = end;
      let depth = 1;
      while (depth > 0) {
        const nested = block.exec(text);
        if (!nested) { end = text.length; break; }
        depth += nested[0] === "/*" ? 1 : -1;
        end = block.lastIndex;
      }
      comments.push([start, end]);
    } else if (token === '"') {
      while (end < text.length) {
        const ch = text[end++];
        if (ch === "\\") end++;
        else if (ch === '"') break;
      }
    } else if (!token.startsWith("'")) {
      const delimiter = '"' + (match[1] ?? "");
      const close = text.indexOf(delimiter, end);
      end = close < 0 ? text.length : close + delimiter.length;
    }
    code.push(text.slice(last, start), text.slice(start, end).replace(/[^\r\n]/g, " "));
    last = special.lastIndex = end;
  }
  code.push(text.slice(last));
  return { comments, code: code.join("").split("\n") };
}

export const rustCodeLines = (text: string) => rustLex(text).code;

export function rustPathLiteral(text: string): string | undefined {
  const literal = /^\s*(?:r(#*))?"([^"\r\n]+)"\1\s*,?\s*[)\]}]/.exec(text);
  if (!literal) return undefined;
  const value = literal[2]!;
  if (literal[1] !== undefined) return value;
  if (value.replaceAll("\\\\", "").includes("\\")) return undefined;
  return value.replaceAll("\\\\", "\\");
}

interface RustInclude {
  path: string;
  manifest: boolean;
  source: boolean;
}

export function rustIncludes(text: string, code?: string): (RustInclude | undefined)[] {
  if (!text.includes("include")) return [];
  const files: (RustInclude | undefined)[] = [];
  for (const call of (code ?? rustCodeLines(text).join("\n")).matchAll(/\binclude(_str|_bytes)?\s*!\s*[([{]/g)) {
    const expr = text.slice(call.index + call[0].length);
    const literal = rustPathLiteral(expr);
    if (literal) {
      files.push({ path: literal, manifest: false, source: !call[1] });
      continue;
    }
    const cargo = /^\s*concat!\s*\(\s*env!\s*\(\s*"CARGO_MANIFEST_DIR"\s*\)\s*,\s*"\/([^"\\\r\n]+)"\s*,?\s*\)\s*,?\s*[)\]}]/.exec(expr);
    files.push(cargo ? { path: cargo[1]!, manifest: true, source: !call[1] } : undefined);
  }
  return files;
}

export function resolveRustInclude(root: string, file: string, include: RustInclude | undefined): string | undefined {
  if (!include) return undefined;
  let dir = path.dirname(file);
  if (include.manifest) {
    while (!fs.existsSync(path.join(dir, "Cargo.toml"))) {
      if (dir === root || dir === path.dirname(dir)) return undefined;
      dir = path.dirname(dir);
    }
  }
  const asset = path.resolve(dir, include.path);
  const rel = path.relative(root, asset);
  if (!rel || rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) return undefined;
  try {
    if (!fs.statSync(asset, { throwIfNoEntry: false })?.isFile()) return undefined;
    const raw = path.isAbsolute(include.path) ? include.path : `${dir}${path.sep}${include.path}`;
    return fs.realpathSync.native(raw) === path.resolve(fs.realpathSync.native(root), rel) ? asset : undefined;
  } catch {
    return undefined;
  }
}

interface RustUse {
  path: string[];
  name: string;
  line: number;
}

export function rustPaths(code: string, qualified: boolean): RustUse[] {
  const source = code.replace(/\br#(?=[A-Za-z_])/g, "");
  const uses: RustUse[] = [];
  let line = 1;
  let offset = 0;
  for (const match of source.matchAll(/\b(?:use|extern\s+crate)\s+([^;]+);/g)) {
    while (offset < match.index) if (source[offset++] === "\n") line++;
    const tokens = match[1]!.match(/[A-Za-z_]\w*|[*{},]/g) ?? [];
    const prefixes: number[] = [];
    const path: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]!;
      if (token === "{") prefixes.push(path.length);
      else if (token === "}") path.length = prefixes.pop() ?? 0;
      else if (token === ",") path.length = prefixes.at(-1) ?? 0;
      else {
        if (token !== "self" || !path.length) path.push(token);
        const next = tokens[i + 1];
        if (next && next !== "as" && next !== "," && next !== "}") continue;
        const name = next === "as" ? tokens[i += 2] : path.at(-1);
        if (name) uses.push({ path: [...path], line, name });
      }
    }
  }
  if (!qualified) return uses;
  const withoutImports = source.replace(/\b(?:use|extern\s+crate)\s+[^;]+;/g, (m) => m.replace(/[^\n]/g, " "));
  line = 1;
  offset = 0;
  for (const match of withoutImports.matchAll(/\b[A-Za-z_]\w*(?:\s*::\s*[A-Za-z_]\w*)+/g)) {
    while (offset < match.index) if (source[offset++] === "\n") line++;
    const parts = match[0].split(/\s*::\s*/);
    uses.push({ path: parts, name: parts.at(-1)!, line });
  }
  return uses;
}
