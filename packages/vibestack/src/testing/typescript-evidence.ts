import type { tokenize } from "../util.ts";

export const SUBDIR_VITEST_CONFIG_NAMES = [
  "vitest.config.ts",
  "vitest.config.mts",
  "vitest.config.cts",
  "vitest.config.js",
  "vitest.config.mjs",
  "vitest.config.cjs",
];

export const VITEST_CONFIG_NAMES = [
  ...SUBDIR_VITEST_CONFIG_NAMES,
  "vitest.workspace.ts",
  "vitest.workspace.js",
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.cts",
  "vite.config.js",
  "vite.config.cjs",
  "vite.config.mjs",
];

type Tokens = NonNullable<ReturnType<typeof tokenize>>;

export function scriptTests(tokens: Tokens) {
  const word = (i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "");
  const closing = new Int32Array(tokens.length).fill(-1);
  const openAt: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    while (openAt.length && tokens[openAt.at(-1)!].depth >= tokens[i].depth) closing[openAt.pop()!] = i;
    openAt.push(i);
  }
  const close = (i: number) => closing[i];
  const starts = tokens.flatMap((t, i) => t.depth === 0 && (i === 0 || (t.fresh || tokens[i - 1].text === ";") && word(i) && !/[=,.:?+\-*/%&|^<>!~]$/.test(tokens[i - 1].text)) ? [i] : []);
  const statements = starts.map((from, n) => ({ from, to: (starts[n + 1] ?? tokens.length) - 1 }));
  const runners = new Set(["it", "test"]);
  const suites = new Set(["describe", "suite", "layer"]);
  const runnerNamespaces = new Set<string>();
  for (const { from: i, to } of statements) {
    if (tokens[i].text !== "import" || tokens[i + 1]?.text === "type") continue;
    let fromAt = i + 1;
    while (fromAt < to && (tokens[fromAt].depth !== 0 || tokens[fromAt].text !== "from")) fromAt++;
    if (fromAt >= to || !/^["'](?:vitest|@effect\/vitest|node:test)["']$/.test(tokens[fromAt + 1].text)) continue;
    if (tokens[i + 1]?.text === "*" && tokens[i + 2]?.text === "as" && tokens[i + 3]) runnerNamespaces.add(tokens[i + 3].text);
    else if (word(i + 1)) runners.add(tokens[i + 1].text);
    for (let j = i + 1; j < fromAt; j++) if (["it", "test", "describe", "suite", "layer"].includes(tokens[j].text) && !["type", "as"].includes(tokens[j - 1]?.text)) {
      const local = tokens[j + 1]?.text === "as" ? tokens[j + 2]?.text : tokens[j].text;
      if (local) (suites.has(tokens[j].text) ? suites : runners).add(local);
    }
  }
  type Block = { from: number; to: number; open: number; suite: boolean; skipped: boolean; empty: boolean };
  const blocks: Block[] = [];
  const member = (j: number): [string, number] | undefined => {
    if (tokens[j]?.text === "." && word(j + 1)) return [tokens[j + 1].text, j + 2];
    if (tokens[j]?.text === "[" && tokens[j + 2]?.text === "]" && /^["']\w+["']$/.test(tokens[j + 1].text)) return [tokens[j + 1].text.slice(1, -1), j + 3];
    return undefined;
  };
  const noOperation = (from: number, end: number) => {
    while (from < end && tokens[from].text === ";") from++;
    while (from < end && tokens[end - 1].text === ";") end--;
    if (tokens[from]?.text === "return") from++;
    if (from >= end) return true;
    if (from + 1 === end) return /^(?:undefined|null|true|false|\d+|["'`].*["'`])$/.test(tokens[from].text);
    return from + 2 === end && tokens[from].text === "void" && tokens[from + 1].text === "0";
  };
  const callback = (open: number, end: number) => {
    const depth = tokens[open].depth + 1;
    let comma = open + 1;
    while (comma < end && (tokens[comma].depth !== depth || tokens[comma].text !== ",")) comma++;
    let start = comma + 1;
    let skipped = false;
    if (tokens[start]?.text === "{") {
      const limit = close(start);
      for (let i = start + 1; i < limit; i++) {
        if (tokens[i].depth === depth + 1 && ["skip", "todo"].includes(tokens[i].text) && tokens[i + 1]?.text === ":" && tokens[i + 2]?.text === "true" && [",", "}"].includes(tokens[i + 3]?.text)) skipped = true;
      }
      start = limit + 2;
    }
    if (start >= end) return { empty: true, skipped };
    for (let k = start; k < end; k++) {
      if (tokens[k].depth !== depth) continue;
      if (tokens[k].text === "=>") {
        const body = k + (tokens[k + 1]?.text === "effect" ? 2 : 1);
        if (tokens[body]?.text === "{") return { empty: noOperation(body + 1, close(body)), skipped };
        let stop = body;
        while (stop < end && (tokens[stop].depth !== depth || tokens[stop].text !== ",")) stop++;
        return { empty: noOperation(body, stop), skipped };
      }
      if (tokens[k].text === "function") {
        for (let n = k + 1; n < end; n++) if (tokens[n].depth === depth && tokens[n].text === "{") return { empty: noOperation(n + 1, close(n)), skipped };
      }
    }
    return { empty: noOperation(start, end), skipped };
  };
  tokens.forEach((t, i) => {
    let j = i + 1;
    if ([".", "?.", "function"].includes(tokens[i - 1]?.text)) return;
    let name = t.text;
    if (runnerNamespaces.has(name)) {
      const access = member(j);
      if (!access) return;
      [name, j] = access;
    }
    if (!runners.has(name) && !suites.has(name)) return;
    let suite = suites.has(name);
    let skipped = false;
    let to: number;
    for (;;) {
      const access = member(j);
      if (access) {
        const [modifier, next] = access;
        if (modifier === "skip" || modifier === "todo") skipped = true;
        if (modifier === "layer") suite = true;
        if (modifier === "extend") return;
        if ((modifier === "each" || modifier === "for") && tokens[next + 1]?.text === "[" && tokens[next + 2]?.text === "]") skipped = true;
        if ((modifier === "skipIf" && tokens[next + 1]?.text === "true" || modifier === "runIf" && tokens[next + 1]?.text === "false") && tokens[next + 2]?.text === ")") skipped = true;
        j = next;
        if ((modifier === "each" || modifier === "for") && tokens[j]?.text.startsWith("`")) {
          if (tokens[j].text.endsWith("${")) {
            j = close(j);
            if (!tokens[j]?.text.endsWith("`")) return;
          }
          j++;
        }
        continue;
      }
      if (tokens[j]?.text === "<") {
        let depth = 1;
        while (++j < tokens.length && depth) {
          if (tokens[j].text === "<") depth++;
          else if (tokens[j].text === ">") depth--;
          else if (tokens[j].text === ";" && tokens[j].depth <= t.depth) return;
        }
      }
      if (tokens[j]?.text !== "(") return;
      to = close(j);
      if (to < 0) return;
      if (tokens[to + 1]?.text !== "(" && !member(to + 1)) break;
      j = to + 1;
    }
    const body = callback(j, to);
    blocks.push({ from: i, to, open: j, suite, skipped: skipped || body.skipped, empty: !suite && body.empty });
  });
  return { blocks, close, statements };
}

export type ScriptRegistration = { tokens: Tokens; blocks: ReturnType<typeof scriptTests>["blocks"] };
