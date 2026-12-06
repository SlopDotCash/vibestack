import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** One replacement an Edit or MultiEdit call makes. */
export interface EditPair { oldString: string; newString: string; replaceAll?: boolean }

/** A tool call an agent host is about to make, as its PreToolUse hook receives it: a Write's new text and an Edit's replacements too. */
export interface ToolCall {
  tool: string;
  filePath?: string;
  command?: string;
  content?: string;
  edits?: EditPair[];
  cwd: string;
}

/** What the guard says: nothing, a refusal, or a question for the user, each with the reason the agent is shown. */
export type Verdict = { kind: "allow" } | { kind: "deny" | "ask"; reason: string };

const ALLOW: Verdict = { kind: "allow" };


/** The directories and files the tools own: an edit there is undone by the next run, or makes a check pass that should not. */
const OWNED = [
  { test: (parts: string[], at: (i: number) => string) => parts.some((part, i) => part === "gen" && !parts.slice(0, i).includes("fixtures") && fs.existsSync(path.join(at(i), "package.json"))), what: "gen/ is generated from the spec: change the spec or src/ and run pnpm gen" },
  { test: (parts: string[]) => parts.includes(".spec-cache"), what: ".spec-cache/ is the tools' cache" },
  { test: (parts: string[]) => parts.includes(".studio"), what: ".studio/ is Studio's state" },
  { test: (parts: string[]) => parts.at(-1) === "lock.json" && parts.at(-2) === "spec", what: "spec/lock.json is written by pnpm check and pnpm accept" },
  { test: (parts: string[]) => parts.at(-1) === "lemmascript.json", what: "a lemmascript.json is ignored by the proof stage; the tools configure LemmaScript" },
] as const;

/** A path that may be one the tools own, before its project is looked up. */
const OWNED_NAME = /(?:^|[\\/])(?:gen|\.spec-cache|\.studio)(?:[\\/]|$)|(?:^|[\\/])(?:lock|lemmascript)\.json$/;

/** Where a new Markdown file may go: spec trees, skills, prototypes and fixtures are inputs, not documents. */
const MARKDOWN_HOMES = new Set(["spec", "std", "skills", "prototype", "fixtures", "node_modules"]);

const ROOT_MARKERS = [".git", "pnpm-workspace.yaml"];

/** The project a path belongs to: the nearest directory above it holding a git checkout or a pnpm workspace. */
function projectOf(file: string): string | undefined {
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    if (ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))) return dir;
    if (path.dirname(dir) === dir) return undefined;
  }
}

/** A path's status, or undefined where there is none or it cannot be read: a path through a regular file, a directory it may not enter. */
function statOf(file: string, follow = false): fs.Stats | undefined {
  try { return follow ? fs.statSync(file, { throwIfNoEntry: false }) : fs.lstatSync(file, { throwIfNoEntry: false }); } catch { return undefined; }
}

/** Why the tools own this file, if they do. */
export function ownedReason(file: string): string | undefined {
  if (!OWNED_NAME.test(file)) return undefined;
  const root = projectOf(file);
  if (!root) return undefined;
  const parts = path.relative(root, file).split(path.sep);
  if (parts[0] === ".." || parts.includes("node_modules")) return undefined;
  const at = (i: number) => path.join(root, ...parts.slice(0, i));
  return OWNED.find(({ test }) => test(parts, at))?.what;
}

/** Whether writing this file would add a Markdown document that is not spec, skill, prototype or fixture input. */
export function isNewDocument(file: string): boolean {
  if (!/\.mdx?$/i.test(file) || fs.existsSync(file)) return false;
  const root = projectOf(file);
  if (!root) return false;
  const parts = path.relative(root, file).split(path.sep);
  return parts[0] !== ".." && !parts.slice(0, -1).some((part) => MARKDOWN_HOMES.has(part) || part.startsWith("."));
}

/** Where the single-quoted string opening at `i` closes. */
const endOfSingle = (s: string, i: number) => { const close = s.indexOf("'", i + 1); return close === -1 ? s.length : close; };

/** Where the line holding `i` ends. */
const endOfLine = (s: string, i: number) => { const eol = s.indexOf("\n", i); return eol === -1 ? s.length : eol; };

/** Where the backticks opening at `i` close, past escaped characters. */
function endOfBackticks(s: string, i: number): number {
  for (let j = i + 1; j < s.length; j++) { if (s[j] === "\\") j++; else if (s[j] === "`") return j; }
  return s.length;
}

/** Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies. */
function endOfDouble(s: string, i: number, found?: (from: number, to: number, backticks: boolean) => void): number {
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === "\\") j++;
    else if (s[j] === '"') return j;
    else if (s[j] === "$" && s[j + 1] === "(") {
      const close = endOfSubstitution(s, j + 1);
      if (s[j + 2] !== "(") found?.(j + 2, close, false);
      else if (found) substitutions(s, j + 3, close - 1, found);
      j = close;
    } else if (s[j] === "`") {
      const close = endOfBackticks(s, j);
      found?.(j + 1, close, true);
      j = close;
    }
  }
  return s.length;
}

/** Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions. */
function endOfBraces(s: string, i: number): number {
  let depth = 0;
  for (let j = i + 1; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") j++;
    else if (c === "'") j = endOfSingle(s, j);
    else if (c === '"') j = endOfDouble(s, j);
    else if (c === "`") j = endOfBackticks(s, j);
    else if (c === "$" && s[j + 1] === "(") j = endOfSubstitution(s, j + 1);
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return j;
  }
  return s.length;
}

/** Where the line after `at` that holds only `tag` ends: the end of a heredoc's body. */
function endOfHeredoc(s: string, at: number, tag: string): number {
  for (;;) {
    const eol = s.indexOf("\n", at);
    const line = s.slice(at, eol === -1 ? s.length : eol);
    if (line.replace(/^\t+/, "") === tag || eol === -1) return eol === -1 ? s.length : eol;
    at = eol + 1;
  }
}

/** A heredoc operator and its tag at the start of `s`. */
const HEREDOC = /^<<-?\s*(['"]?)([\w.-]+)\1/;

/**
 * Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc
 * bodies and the `)` that ends a `case` pattern.
 */
function endOfSubstitution(s: string, i: number): number {
  let depth = 0;
  const heredocs: string[] = [];
  const cases: number[] = [];
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    const starts = j > i && /[\s;&|()<>]/.test(s[j - 1]!);
    if (c === "\\") j++;
    else if (c === "'") j = endOfSingle(s, j);
    else if (c === '"') j = endOfDouble(s, j);
    else if (c === "`") j = endOfBackticks(s, j);
    else if (c === "#" && starts) j = endOfLine(s, j) - 1;
    else if (starts && /^case\s/.test(s.slice(j, j + 5))) { cases.push(depth); j += 3; }
    else if (starts && /^esac(?![\w-])/.test(s.slice(j, j + 5))) { cases.pop(); j += 3; }
    else if (c === "(") depth++;
    else if (c === ")" && cases.at(-1) !== depth && --depth === 0) return j;
    else if (s.startsWith("<<<", j)) j += 2;
    else if (c === "<" && s[j + 1] === "<") {
      const tag = HEREDOC.exec(s.slice(j));
      if (tag) { heredocs.push(tag[2]!); j += tag[0].length - 1; }
    } else if (c === "\n" && heredocs.length) {
      for (const tag of heredocs.splice(0)) j = endOfHeredoc(s, j + 1, tag);
    }
  }
  return s.length;
}

/** Where `found` is told the body of a command substitution lies, and whether it is in backticks. */
type Found = (from: number, to: number, backticks: boolean) => void;

/**
 * Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a
 * parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past
 * single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.
 */
function substitutions(s: string, from: number, to: number, found: Found, quotes = true): void {
  for (let j = from; j < to; j++) {
    const c = s[j];
    if (c === "\\") j++;
    else if (quotes && c === "'") j = endOfSingle(s, j);
    else if (quotes && c === '"') j = endOfDouble(s, j, found);
    else if (c === "`") { const close = endOfBackticks(s, j); found(j + 1, close, true); j = close; }
    else if (c === "$" && s[j + 1] === "{") { const close = endOfBraces(s, j); substitutions(s, j + 2, close, found, quotes); j = close; }
    else if ((c === "$" || (quotes && (c === "<" || c === ">"))) && s[j + 1] === "(") {
      const close = endOfSubstitution(s, j + 1);
      if (c === "$" && s[j + 2] === "(") substitutions(s, j + 3, close - 1, found, quotes);
      else found(j + 2, close, false);
      j = close;
    }
  }
}

/**
 * Words that run the command after them: each wrapper's options that take the next word as their value, whether it
 * takes options at all, and how many operands come before the command (`timeout`'s duration). Keywords such as `then`
 * take none; `--` ends any wrapper's options.
 */
interface Wrapper { options: boolean; values: Set<string>; letters: string; positional?: number }
const WRAPPERS: Record<string, Wrapper> = {
  env: { options: true, values: new Set(["--unset", "--chdir", "--split-string"]), letters: "uCS" },
  sudo: { options: true, values: new Set(["--user", "--group", "--prompt", "--host", "--chdir", "--other-user", "--role", "--type"]), letters: "ugphCUrtD" },
  doas: { options: true, values: new Set(), letters: "auC" },
  ...Object.fromEntries(["nice", "gnice"].map((name) => [name, { options: true, values: new Set(["--adjustment"]), letters: "n" }])),
  ionice: { options: true, values: new Set(["--class", "--classdata"]), letters: "cn" },
  ...Object.fromEntries(["timeout", "gtimeout"].map((name) => [name, { options: true, values: new Set(["--signal", "--kill-after"]), letters: "sk", positional: 1 }])),
  ...Object.fromEntries(["stdbuf", "gstdbuf"].map((name) => [name, { options: true, values: new Set(["--input", "--output", "--error"]), letters: "ioe" }])),
  flock: { options: true, values: new Set(["--timeout", "--wait", "--conflict-exit-code"]), letters: "wE", positional: 1 },
  caffeinate: { options: true, values: new Set(), letters: "tw" },
  exec: { options: true, values: new Set(), letters: "a" },
  ...Object.fromEntries(["command", "time", "nohup", "gnohup", "builtin", "chronic", "unbuffer", "setsid"].map((name) => [name, { options: true, values: new Set<string>(), letters: "" }])),
  ...Object.fromEntries(["!", "then", "do", "else", "elif", "if", "while", "until", "{"].map((name) => [name, { options: false, values: new Set<string>(), letters: "" }])),
};

/**
 * Whether a wrapper's option takes the next word as its value, read as getopt reads it: a long option it names, or a
 * cluster of short ones whose first letter that takes a value is its last, since one before that takes the rest of the
 * cluster (`-uroot`).
 */
const takesValue = (option: string, { values, letters }: Wrapper) => {
  if (option.startsWith("--")) return values.has(option);
  const first = [...option.slice(1)].findIndex((letter) => letters.includes(letter));
  return first !== -1 && first === option.length - 2;
};

/** A word that names a shell function being defined (`f()`, `f(){`), and one that may follow `function`. */
const FUNCTION_HEADER = /^[^\s=()$`'"]+\(\)\{?$/;
const FUNCTION_NAME = /^[^\s=()$`'"]+$/;

/**
 * A simple command as it runs, with what came off its front: a function header (`f() {`, `function f {`), leading
 * assignments, wrappers such as `sudo`, `/usr/bin/env` and `timeout 60`, keywords such as `then`, the number of `{`
 * that open a group there and of `if`, `while` and `until` that open a compound command. `flock file -c script` is
 * `sh -c script`.
 */
function strip(words: string[]): { rest: string[]; header: boolean; braces: number; opens: number } {
  let at = 0, header = false, braces = 0, opens = 0, last = "";
  if (words[0] === "function" && words[1] !== undefined) {
    header = true;
    at = words[1].endsWith("(){") ? 2 : words[2] === "()" ? 3 : 2;
    if (words[1].endsWith("(){")) braces++;
  } else if (FUNCTION_HEADER.test(words[0] ?? "")) {
    header = true;
    at = 1;
    if (words[0]!.endsWith("{")) braces++;
  } else if (FUNCTION_NAME.test(words[0] ?? "") && words[1] === "()") {
    header = true;
    at = 2;
  }
  for (;;) {
    if (/^[A-Za-z_]\w*=/.test(words[at] ?? "")) { at++; continue; }
    const name = path.basename(words[at] ?? "");
    const wrapper = Object.hasOwn(WRAPPERS, name) ? WRAPPERS[name]! : undefined;
    if (!wrapper) break;
    last = name;
    if (name === "{") braces++;
    if (/^(?:if|while|until)$/.test(name)) opens++;
    for (at++; at < words.length; at++) {
      const word = words[at]!;
      if (/^[A-Za-z_]\w*=/.test(word)) continue;
      if (!wrapper.options || !word.startsWith("-")) break;
      if (word === "--") { at++; break; }
      if (takesValue(word, wrapper)) at++;
    }
    at += wrapper.positional ?? 0;
  }
  const rest = words.slice(at);
  if (last === "flock" && /^(?:-c|--command)$/.test(rest[0] ?? "")) rest.unshift("sh");
  if (rest[0]?.includes("/")) rest[0] = path.basename(rest[0]);
  return { rest, header, braces, opens };
}

/** A simple command as it runs: a function header, leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `time -p`, and keywords such as `then` taken off, and a path verb (`/bin/rm`) by its name. */
export function simple(words: string[]): string[] {
  return strip(words).rest;
}

/** A word as the shell expands it where it can be sure of the value: a leading `$PWD` or `$(pwd)` is the directory it runs in, a leading `~` or `$HOME` the home directory. */
const expandWord = (word: string, dir: string) => word
  .replace(/^(?:\$PWD|\$\{PWD\}|\$\(\s*pwd\s*\)|`\s*pwd\s*`)(?=$|\/)/, () => dir)
  .replace(/^(?:~|\$HOME|\$\{HOME\})(?=$|\/)/, () => os.homedir());

/** The file a word names, from the directory it is used in. */
const resolveWord = (dir: string, word: string) => path.resolve(dir, expandWord(word, dir));

/** The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`. */
const valueLetters = (values: readonly string[]) => values.filter((option) => /^-[a-zA-Z]$/.test(option)).map((option) => option[1]).join("");

/** A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word. */
function clustered(word: string, letters: string): { letter: string; attached: string } | undefined {
  if (!/^-[^-]/.test(word)) return undefined;
  const at = [...word.slice(1)].findIndex((letter) => letters.includes(letter));
  return at === -1 ? undefined : { letter: word[at + 1]!, attached: word.slice(at + 2) };
}

/** The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too. */
function operands(args: string[], values: readonly string[] = []): string[] {
  const out: string[] = [];
  const letters = valueLetters(values);
  let options = true;
  for (let at = 0; at < args.length; at++) {
    const word = args[at]!;
    if (options && word === "--") options = false;
    else if (options && word.startsWith("-") && word !== "-") { if (values.includes(word) || clustered(word, letters)?.attached === "") at++; }
    else out.push(word);
  }
  return out;
}

/** The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`. */
function optionValue(args: string[], short: string | undefined, long: string, values: readonly string[] = []): string | undefined {
  const letters = valueLetters(short ? [...values, short] : values);
  for (let at = 0; at < args.length && args[at] !== "--"; at++) {
    const word = args[at]!;
    if (word === long) return args[at + 1];
    if (word.startsWith(`${long}=`)) return word.slice(long.length + 1);
    const option = clustered(word, letters);
    if (short && option?.letter === short[1]) return option.attached || args[at + 1];
    if (values.includes(word) || option?.attached === "") at++;
  }
  return undefined;
}

/** The shells whose `-c` script and stdin the guard reads. */
const SHELLS = /^(?:bash|sh|zsh|dash|ksh|mksh|ash)$/;

/** The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`. */
function shellScript(words: string[]): { script: string; args: string[] } | undefined {
  if (words[0] === "eval") return { script: words.slice(1).join(" "), args: [] };
  if (!SHELLS.test(words[0] ?? "")) return undefined;
  let script = false;
  for (let at = 1; at < words.length; at++) {
    const word = words[at]!;
    if (word === "--" || word === "-") return script && words[at + 1] !== undefined ? { script: words[at + 1]!, args: words.slice(at + 2) } : undefined;
    if (!/^[-+]./.test(word)) return script ? { script: word, args: words.slice(at + 1) } : undefined;
    if (word.startsWith("--")) { if (word === "--rcfile" || word === "--init-file") at++; continue; }
    if (word.slice(1).includes("c")) script = true;
    if (/[oO]$/.test(word)) at++;
  }
  return undefined;
}

/** Whether a shell reads its script from stdin: `bash`, `sh -s` or `bash -e`, with neither `-c` nor a script file. */
function readsScript(words: string[]): boolean {
  if (!SHELLS.test(words[0] ?? "")) return false;
  for (let at = 1; at < words.length; at++) {
    const word = words[at]!;
    if (word === "--" || word === "-") return words[at + 1] === undefined;
    if (!/^[-+]./.test(word)) return false;
    if (word.startsWith("--")) { if (word === "--rcfile" || word === "--init-file") at++; continue; }
    if (word.slice(1).includes("c")) return false;
    if (word.slice(1).includes("s")) return true;
    if (/[oO]$/.test(word)) at++;
  }
  return true;
}

/** A `sh -c` script with its positional parameters in place: `$1`, `${2}`, `"$@"`, `$@` and `$*` are the words after its `$0`. */
function positional(script: string, args: string[]): string {
  if (!args.length) return script;
  const params = args.slice(1);
  const escape = (word: string) => word.replace(/[\\"$`]/g, "\\$&");
  return script
    .replace(/"\$(?:@|\{@\})"/g, () => params.map((word) => `"${escape(word)}"`).join(" "))
    .replace(/\$(?:\{(\d+|[@*])\}|(\d|[@*]))/g, (_, braced: string | undefined, bare: string | undefined) => {
      const name = braced ?? bare ?? "";
      if (name === "@" || name === "*") return params.map(escape).join(" ");
      return escape(name === "0" ? args[0]! : params[Number(name) - 1] ?? "");
    });
}

/** What `echo` or `printf` prints for the shell it is piped into to run. */
const printed = (words: string[] | undefined) => words?.[0] === "echo" || words?.[0] === "printf" ? [operands(words.slice(1)).join(" ")] : [];

/** A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself. */
function globPattern(pattern: string, flags = ""): RegExp {
  const literal = (c: string) => c.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&");
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    const close = c === "[" ? pattern.indexOf("]", i + 2) : -1;
    if (c === "\\" && i + 1 < pattern.length) out += literal(pattern[++i]!);
    else if (c === "*") out += "[^]*";
    else if (c === "?") out += "[^]";
    else if (close !== -1) { out += `[${pattern.slice(i + 1, close).replace(/^!/, "^").replaceAll("\\", "\\\\")}]`; i = close; }
    else out += literal(c);
  }
  return new RegExp(`^${out}$`, flags);
}

/** The paths a word names once the shell expands its glob, from the directory it is used in: the word itself when it has none or matches nothing. */
function expandGlob(dir: string, word: string): string[] {
  if (!/[*?[]/.test(word)) return [word];
  const join = (prefix: string, name: string) => prefix === "" || prefix.endsWith("/") ? prefix + name : `${prefix}/${name}`;
  let found = [word.startsWith("/") ? "/" : ""];
  for (const part of word.split("/").filter(Boolean)) {
    if (!/[*?[]/.test(part)) { found = found.map((prefix) => join(prefix, part)); continue; }
    const pattern = globPattern(part);
    found = found.flatMap((prefix) => {
      let names: string[];
      try { names = fs.readdirSync(resolveWord(dir, prefix || ".")); } catch { return []; }
      return names.filter((name) => pattern.test(name) && (part.startsWith(".") || !name.startsWith("."))).sort().map((name) => join(prefix, name));
    });
  }
  return found.length ? found : [word];
}

/** A `find` test of a path: a `-name` pattern of its last part, or a `-path` pattern of the whole path as find prints it. */
interface FindTest { whole: boolean; pattern: RegExp }

/**
 * The files and directories a `find` acts on, as it prints them: what lies under each start path, kept by its `-name`,
 * `-path`, `-type` and depth tests and outside its `-prune`s; any other test is taken to keep everything. Ignored files
 * are left out but for those the tools own, which `owned` asks for.
 */
function findPaths(words: string[], dir: string, owned = false): string[] {
  let at = 1;
  while (/^-(?:[HLP]|O\d|D)$/.test(words[at] ?? "")) at += words[at] === "-D" ? 2 : 1;
  const roots: string[] = [];
  for (; at < words.length && !/^[-!(]/.test(words[at]!); at++) roots.push(words[at]!);
  const tests = words.slice(at);
  const action = tests.findIndex((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word));
  const filters = action === -1 ? tests : tests.slice(0, action);
  const keeps: FindTest[] = [], drops: FindTest[] = [], prunes: FindTest[] = [];
  let type: string | undefined, min = 0, max = Infinity;
  for (let j = 0; j < filters.length; j++) {
    const word = filters[j]!, value = filters[j + 1];
    const negated = filters[j - 1] === "!" || filters[j - 1] === "-not";
    const kind = /^-(i?)(name|path|wholename)$/.exec(word);
    if (value === undefined) continue;
    if (kind) (filters[j + 2] === "-prune" ? prunes : negated ? drops : keeps).push({ whole: kind[2] !== "name", pattern: globPattern(value, kind[1] ? "i" : "") });
    else if (word === "-type") type = negated ? undefined : value;
    else if (word === "-mindepth") min = Number(value) || 0;
    else if (word === "-maxdepth") max = Number(value) >= 0 ? Number(value) : Infinity;
    else continue;
    j++;
  }
  return (roots.length ? roots : ["."]).flatMap((root) => {
    const start = resolveWord(dir, root);
    const top = statOf(start, true);
    if (!top) return [];
    const files = [...new Set([...filesUnder(start, dir), ...(owned ? filesUnder(start, dir, true).filter((file) => ownedReason(file)) : [])])].map((file) => path.relative(start, file));
    const folders = new Set<string>();
    for (const file of files) for (let cut = file.indexOf(path.sep); cut !== -1; cut = file.indexOf(path.sep, cut + 1)) folders.add(file.slice(0, cut));
    const shown = (relative: string) => relative === "" ? root : `${root.replace(/\/+$/, "")}/${relative}`;
    const matches = (relative: string) => ({ whole, pattern }: FindTest) => pattern.test(whole ? shown(relative) : path.basename(shown(relative)));
    const entries = top.isDirectory() ? ["", ...folders, ...files] : [""];
    const pruned = entries.filter((relative) => prunes.some(matches(relative)));
    return entries.filter((relative) => {
      const depth = relative === "" ? 0 : relative.split(path.sep).length;
      const folder = relative === "" ? top.isDirectory() : folders.has(relative);
      return depth >= min && depth <= max && (type !== "f" || !folder) && (type !== "d" || folder)
        && (!keeps.length || keeps.some(matches(relative))) && !drops.some(matches(relative))
        && !pruned.some((cut) => cut === "" || relative === cut || relative.startsWith(cut + path.sep));
    }).map(shown);
  });
}

/** The paths a command prints for the next one in its pipe to read: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`. */
function produced(words: string[] | undefined, dir: string): string[] {
  const [verb, ...args] = words ?? [];
  if (verb === "echo" || verb === "ls") return operands(args);
  if (verb === "printf") return operands(args).slice(1);
  if (verb === "find") return findPaths(words!, dir, true);
  if (verb === "git") {
    const at = args.indexOf("ls-files");
    return at === -1 ? [] : operands(args.slice(at + 1));
  }
  if ((verb === "grep" || verb === "rg") && args.some((word) => /^-[a-zA-Z]*[lL]/.test(word) || word === "--files-with-matches")) {
    const given = args.some((word) => /^-[a-zA-Z]*[ef]$/.test(word) || /^--(?:regexp|file)/.test(word));
    return operands(args, ["-e", "-f", "-m", "-A", "-B", "-C", "--regexp", "--file", "-g", "--glob", "-t", "--type"]).slice(given ? 0 : 1);
  }
  return [];
}

/** xargs' options that take the next word as their value. */
const XARGS_VALUES = ["-I", "-J", "-L", "-n", "-P", "-s", "-d", "-E", "-a", "-R", "-S", "--arg-file", "--delimiter", "--max-args", "--max-lines", "--max-procs", "--max-chars", "--process-slot-var"];

/** The command `xargs` runs, with the paths the command piped into it prints in place of its replace string or after its words. */
function xargs(words: string[], feeder: string[] | undefined, dir: string): string[] {
  let at = 1, replace: string | undefined;
  for (; words[at]?.startsWith("-"); at++) {
    const word = words[at]!;
    if (word === "--") { at++; break; }
    if (/^-[IJ]$/.test(word)) replace = words[at + 1];
    else if (/^-[IJ]./.test(word)) replace = word.slice(2);
    else if (word === "-i" || word === "--replace") replace = "{}";
    else if (/^-i./.test(word) || word.startsWith("--replace=")) replace = word.startsWith("--") ? word.slice(10) : word.slice(2);
    if (XARGS_VALUES.includes(word)) at++;
  }
  const run = strip(words.slice(at)).rest;
  const given = produced(feeder, dir);
  if (!given.length) return run;
  if (!replace) return [...run, ...given];
  return run.flatMap((word) => word.includes(replace) ? given.map((file) => word.replaceAll(replace, file)) : [word]);
}

/** What `find` runs on the files it acts on: an `rm` for `-delete`, and each `-exec` or `-ok` command with `{}` in place, once for each file when it ends in `;`. */
function findRuns(words: string[], dir: string): string[][] {
  if (!words.some((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word))) return [];
  const runs: string[][] = words.includes("-delete") ? [["rm", "--", ...findPaths(words, dir)]] : [];
  const paths = words.some((word) => /^-(?:exec|execdir|ok|okdir)$/.test(word)) ? findPaths(words, dir, true) : [];
  for (let at = 0; at < words.length; at++) {
    if (!/^-(?:exec|execdir|ok|okdir)$/.test(words[at]!)) continue;
    let end = at + 1;
    while (end < words.length && words[end] !== ";" && words[end] !== "+") end++;
    const run = strip(words.slice(at + 1, end)).rest;
    if (!run.some((word) => word.includes("{}"))) runs.push(run);
    else if (words[end] === "+") runs.push(run.flatMap((word) => word.includes("{}") ? paths.map((file) => word.replaceAll("{}", file)) : [word]));
    else runs.push(...paths.map((file) => run.map((word) => word.replaceAll("{}", file))));
    at = end;
  }
  return runs;
}

/** The commands a segment runs: its own words, `xargs`'s command with the piped paths, and what `find` runs on what it finds. */
function runsOf(words: string[], feeder: string[] | undefined, dir: string): string[][] {
  if (words[0] === "xargs") return [xargs(words, feeder, dir)];
  if (words[0] === "find") return [words, ...findRuns(words, dir)];
  return [words];
}

/** One simple command of a shell line: its words with quotes taken off, where it runs, the files its redirections write and read, and the command piped into it. */
export interface Segment { words: string[]; dir: string; writes: string[]; reads: string[]; feeder?: Segment }

/** The operators that pipe one command into the next, not `||`. */
const PIPE = /^\|&?$/;

/** Where the shell's directory stands: the directory, the one the current and-or list began in, `pushd`'s stack and `$OLDPWD`. */
interface Place { dir: string; listDir: string; stack: string[]; old?: string }

/** The directory after a `cd`, `pushd` or `popd`; undefined when the command moves nowhere the guard can know. */
function moved([verb, ...args]: string[], place: Place): string | undefined {
  if (verb === "popd") return args.length ? undefined : place.stack.pop();
  if (verb !== "cd" && verb !== "pushd") return undefined;
  let at = 0;
  while (/^-[LPe@n]+$/.test(args[at] ?? "")) { if (verb === "pushd" && args[at]!.includes("n")) return undefined; at++; }
  if (args[at] === "--") at++;
  const target = args[at];
  if (verb === "pushd") {
    if (target === undefined || /^[+-]\d+$/.test(target)) return undefined;
    place.stack.push(place.dir);
  }
  if (target === "-") return place.old;
  const expanded = target === undefined ? os.homedir() : expandWord(target, place.dir).replace(/^\$(?:OLDPWD|\{OLDPWD\})(?=$|\/)/, (name) => place.old ?? name);
  return /[$`]/.test(expanded) ? undefined : path.resolve(place.dir, expanded);
}

/** A heredoc waiting for its body, and the command it feeds: `dir` is set where that command is a shell that runs it. */
interface Heredoc { tag: string; quoted: boolean; reader: { dir?: string } }

/**
 * The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`,
 * backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell
 * expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's
 * directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept
 * inside them.
 */
export function segments(command: string, cwd: string, depth = 0): Segment[] {
  const out: Segment[] = [];
  const place: Place = { dir: cwd, listDir: cwd, stack: [] };
  let words: string[] = [], writes: string[] = [], reads: string[] = [], stdin: string[] = [], word = "", quoted = false;
  let redirect = false, input = false, hereString = false, heredocs: Heredoc[] = [], reader: Heredoc["reader"] = {};
  let before = "", feeder: Segment | undefined, pendingFunction = false;
  const subshells: Place[] = [];
  const groups: { dir: string; listDir: string; piped: boolean }[] = [];
  const cases: { pattern: boolean }[] = [];
  const functions: { dir: string; depth: number }[] = [];
  const inner = (body: string, dir = place.dir) => { if (depth < 16) out.push(...segments(body, dir, depth + 1)); };
  const found: Found = (from, to, backticks) => inner(backticks ? command.slice(from, to).replace(/\\([\\`$"])/g, "$1") : command.slice(from, to));
  const patterns = () => cases.at(-1)?.pattern === true;
  const endWord = () => {
    if (word !== "" || quoted) {
      if (hereString) { stdin.push(word); hereString = false; }
      else if (input) { reads.push(word); input = false; }
      else if (redirect) { writes.push(word); redirect = false; }
      else if (!quoted && word === "esac" && cases.length && !words.length) cases.pop();
      else {
        words.push(word);
        if (!quoted && word === "in" && !patterns()) {
          const head = strip(words).rest;
          if (head.length === 3 && head[0] === "case") { cases.push({ pattern: true }); words = []; }
        }
      }
    }
    word = ""; quoted = false;
  };
  const endSegment = (op: string) => {
    endWord();
    redirect = false; input = false; hereString = false;
    const { rest, header, braces, opens } = strip(words);
    const piped = PIPE.test(op) || PIPE.test(before);
    let first: Segment | undefined;
    runsOf(rest, feeder?.words, place.dir).forEach((run, n) => {
      if (run.length || (n === 0 && writes.length)) {
        const segment: Segment = { words: run, dir: place.dir, writes: n === 0 ? writes : [], reads: n === 0 ? reads : [], ...(n === 0 && feeder ? { feeder } : {}) };
        out.push(segment);
        if (n === 0) first = segment;
      }
      const script = shellScript(run);
      if (script) inner(positional(script.script, script.args));
      if (n === 0 && readsScript(run)) {
        for (const text of [...stdin, ...printed(feeder?.words)]) inner(text);
        reader.dir = place.dir;
      }
    });
    const was = place.dir;
    const next = piped ? undefined : moved(rest, place);
    if (!piped && /^(?:cd|pushd|popd)$/.test(rest[0] ?? "")) place.old = was;
    if (next !== undefined) place.dir = next;
    for (let n = braces + opens + (/^(?:for|select)$/.test(rest[0] ?? "") ? 1 : 0); n > 0; n--) groups.push({ dir: was, listDir: place.listDir, piped: PIPE.test(before) });
    if (/^(?:\}|fi|done)$/.test(words[0] ?? "") && groups.length) {
      const group = groups.pop()!;
      place.listDir = group.listDir;
      if (group.piped || PIPE.test(op)) place.dir = group.dir;
    }
    if (header || (pendingFunction && braces)) { if (braces) functions.push({ dir: was, depth: braces }); pendingFunction = header && !braces; }
    else {
      pendingFunction = false;
      if (functions.length) functions.at(-1)!.depth += braces;
      if (words[0] === "}" && functions.length && --functions.at(-1)!.depth === 0) place.dir = functions.pop()!.dir;
    }
    if (op === "&") place.dir = place.listDir;
    if (/^(?:;|;;|\n|&|\(|\)|)$/.test(op)) place.listDir = place.dir;
    feeder = PIPE.test(op) ? first : undefined;
    before = op;
    words = []; writes = []; reads = []; stdin = []; reader = {};
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!;
    if (c === "\\" && command[i + 1] === "\n") { i++; continue; }
    if (c === "\\" && i + 1 < command.length) { word += command[++i]; continue; }
    if (c === "#" && word === "" && !quoted) { i = endOfLine(command, i) - 1; continue; }
    if (c === "'" || c === '"') {
      const close = c === "'" ? endOfSingle(command, i) : endOfDouble(command, i, found);
      const body = command.slice(i + 1, close);
      word += c === '"' ? body.replace(/\\([\n"\\$`])/g, (_, escaped: string) => escaped === "\n" ? "" : escaped) : body;
      quoted = true;
      i = close;
      continue;
    }
    if (c === "$" && command[i + 1] === "{") { const close = endOfBraces(command, i); substitutions(command, i + 2, close, found); word += command.slice(i, close + 1); i = close; continue; }
    if (c === "`" || (c === "$" && command[i + 1] === "(")) {
      const close = c === "`" ? endOfBackticks(command, i) : endOfSubstitution(command, i + 1);
      if (c === "`") inner(command.slice(i + 1, close).replace(/\\([\\`$])/g, "$1"));
      else if (command[i + 2] === "(") substitutions(command, i + 3, close - 1, found);
      else inner(command.slice(i + 2, close));
      word += command.slice(i, close + 1);
      i = close;
      continue;
    }
    if ((c === "<" || c === ">") && command[i + 1] === "(" && word === "" && !quoted) {
      const close = endOfSubstitution(command, i + 1);
      inner(command.slice(i + 2, close));
      if (redirect) redirect = false;
      else { word = command.slice(i, close + 1); endWord(); }
      i = close;
      continue;
    }
    if (c === "<") {
      if (command.startsWith("<<<", i)) { endWord(); hereString = true; i += 2; continue; }
      if (command[i + 1] === "<") {
        endWord();
        const tag = HEREDOC.exec(command.slice(i));
        if (tag) { heredocs.push({ tag: tag[2]!, quoted: tag[1] !== "", reader }); i += tag[0].length - 1; }
        continue;
      }
      if (/^\d+$/.test(word)) word = "";
      endWord();
      if (command[i + 1] === "&") { for (i++; /[\d-]/.test(command[i + 1] ?? ""); i++); continue; }
      if (command[i + 1] === ">") { i++; redirect = true; continue; }
      input = true;
      continue;
    }
    if (c === ">") {
      if (/^\d+$/.test(word) || word === "&") word = "";
      endWord();
      if (command[i + 1] === ">" || command[i + 1] === "|") i++;
      if (command[i + 1] === "&") {
        i++;
        const dup = /^[ \t]*(?:\d+|-)(?=$|[\s;|&)<>])/.exec(command.slice(i + 1));
        if (dup) { i += dup[0].length; continue; }
      }
      redirect = true;
      continue;
    }
    if (patterns()) {
      if (c === ")") { endWord(); if (patterns()) { words = []; cases.at(-1)!.pattern = false; continue; } }
      else if (c === "(" && word === "" && !quoted && !words.length) continue;
      else if (c === "|" || c === " " || c === "\t" || c === "\n") { endWord(); continue; }
    }
    if (c === "\n" || c === ";" || c === "|" || (c === "&" && command[i + 1] !== ">")) {
      let op = c;
      if ((c === "&" || c === "|" || c === ";") && command[i + 1] === c) { op = c + c; i++; }
      else if ((c === "|" || c === ";") && command[i + 1] === "&") { op = c === ";" ? ";;" : "|&"; i++; }
      if (op === ";;" && command[i + 1] === "&") i++;
      endSegment(op);
      if (op === ";;" && cases.length) cases.at(-1)!.pattern = true;
      if (c === "\n" && heredocs.length) {
        for (const { tag, quoted: literal, reader: shell } of heredocs) {
          const start = i + 1, end = endOfHeredoc(command, start, tag);
          const last = Math.max(start, command.lastIndexOf("\n", end - 1) + 1);
          const stop = command.slice(last, end).replace(/^\t+/, "") === tag ? last : end;
          if (shell.dir !== undefined) inner(command.slice(start, stop), shell.dir);
          else if (!literal) substitutions(command, start, stop, found, false);
          i = end;
        }
        heredocs = [];
      }
      continue;
    }
    if (c === "(") {
      if (word !== "" || quoted) { const close = endOfSubstitution(command, i); substitutions(command, i + 1, close, found); word += command.slice(i, close + 1); i = close; continue; }
      if (command[i + 1] === ")") { word = "()"; i++; continue; }
      endSegment("(");
      subshells.push({ ...place, stack: [...place.stack] });
      place.listDir = place.dir;
      continue;
    }
    if (c === ")" && subshells.length) { endSegment(")"); Object.assign(place, subshells.pop()); continue; }
    if (c === " " || c === "\t") { endWord(); continue; }
    word += c;
  }
  endSegment("");
  return out;
}

/** A package runner's options that take the next word as their value; npm's `-w` too, which is pnpm's `--workspace-root`. */
const RUNNER_VALUES = new Set(["--filter", "-F", "--filter-prod", "-C", "--dir", "--prefix", "--workspace", "--cwd", "-p", "--package"]);

/**
 * A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack
 * vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are
 * `vibestack accept` and `spec accept`.
 */
const command = (words: string[]) => {
  let at = words[0] === "corepack" ? 1 : 0;
  const runner = words[at] ?? "";
  if (/^(?:pnpm|npx|pnpx|npm|yarn|bun|bunx)$/.test(runner)) {
    const options = () => {
      for (; words[at]?.startsWith("-") && words[at] !== "--"; at++) if (RUNNER_VALUES.has(words[at]!) || (/^np[mx]$/.test(runner) && words[at] === "-w")) at++;
      if (words[at] === "--") at++;
    };
    at++;
    options();
    if (words[at] === "workspace") at += 2;
    if (/^(?:exec|dlx|run|run-script|x)$/.test(words[at] ?? "")) { at++; options(); }
    if (words[at] === "accept") return ["spec", ...words.slice(at)];
    if (words[at + 1] === "--") return [words[at]!, ...words.slice(at + 2)];
  }
  if (words[at] === "node" && /(?:^|\/)spec\.[jt]s$/.test(words[at + 1] ?? "")) return ["spec", ...words.slice(at + 2)];
  if (/^spec\.[jt]s$/.test(words[at] ?? "")) return ["spec", ...words.slice(at + 1)];
  return words.slice(at);
};

/** Whether a sed or perl option edits its files in place: `-i`, `-i.bak`, `-pi`, `--in-place`, not perl's `-M…`, `-I…` or `-e`. */
const inPlace = (word: string) => /^--in-place(?:=|$)/.test(word) || /^-(?![MIe])[a-zA-Z]*i/.test(word);

/** The options of `cp`, `mv`, `install`, `ln` and `rsync` that take the next word as their value. */
const COPY_VALUES: Record<string, readonly string[]> = {
  cp: ["-t", "-S", "--suffix", "--target-directory"],
  mv: ["-t", "-S", "--suffix", "--target-directory"],
  ln: ["-t", "-S", "--suffix", "--target-directory"],
  install: ["-m", "-o", "-g", "-t", "-S", "--mode", "--owner", "--group", "--suffix", "--target-directory"],
  rsync: ["-e", "-f", "-T", "-B", "--exclude", "--include", "--filter", "--exclude-from", "--include-from", "--files-from", "--rsh", "--backup-dir", "--partial-dir", "--temp-dir", "--chmod", "--chown", "--rsync-path", "--log-file", "--compare-dest", "--copy-dest", "--link-dest"],
};

/** Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, and where each source lands. */
function copies(verb: string, args: string[], dir: string): { targets: string[]; sources: string[]; placed: string[] } {
  const ops = operands(args, COPY_VALUES[verb]).flatMap((word) => expandGlob(dir, word));
  if (verb === "install" && args.some((word) => /^-[a-zA-Z]*d/.test(word) || word === "--directory")) return { targets: ops, sources: [], placed: [] };
  const into = verb === "rsync" ? undefined : optionValue(args, "-t", "--target-directory", COPY_VALUES[verb]);
  const lone = verb === "ln" && !into && ops.length === 1;
  const destination = into ?? (lone ? "." : ops.length > 1 ? ops.at(-1) : undefined);
  const sources = into || lone ? ops : ops.slice(0, -1);
  if (destination === undefined || (verb === "rsync" && /^[^/]*:/.test(destination))) return { targets: [], sources, placed: [] };
  const folder = into !== undefined || lone || destination.endsWith("/") || (!args.includes("-T") && statOf(resolveWord(dir, destination), true)?.isDirectory() === true);
  const placed = sources.map((source) => folder ? path.join(destination, path.basename(source)) : destination);
  return { targets: [destination, ...(folder ? placed : [])], sources, placed };
}

/** The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision. */
function restores(args: string[], base: string): { paths: string[]; from: "head" | "rev" } {
  const [sub, ...rest] = args;
  const head = (revision: string | undefined) => revision === undefined || /^(?:HEAD|@)$/.test(revision) ? "head" : "rev";
  if (sub === "restore") {
    if (rest.some((word) => word === "--staged" || /^-[a-zA-Z]*S/.test(word)) && !rest.some((word) => word === "--worktree" || /^-[a-zA-Z]*W/.test(word))) return { paths: [], from: "head" };
    const values = ["-s", "--source", "--pathspec-from-file", "--conflict"];
    return { paths: operands(rest, values), from: head(optionValue(rest, "-s", "--source", values)) };
  }
  const dashes = rest.indexOf("--");
  if (dashes !== -1) return { paths: rest.slice(dashes + 1), from: head(operands(rest.slice(0, dashes), ["-b", "-B", "--orphan"])[0]) };
  if (rest.some((word) => /^-[bB]$|^--orphan$/.test(word))) return { paths: [], from: "head" };
  const ops = operands(rest, ["--conflict", "--pathspec-from-file"]);
  if (ops.length > 1) return { paths: ops.slice(1), from: head(ops[0]) };
  return { paths: ops.filter((word) => fs.existsSync(resolveWord(base, word))), from: "head" };
}

/** A file a command writes; `restore` says it is put back from `HEAD` or another revision, and `mode` that only its permissions change. */
interface Write { file: string; restore?: "head" | "rev"; mode?: boolean }

/** patch's options that take the next word as their value. */
const PATCH_VALUES = ["-i", "-o", "-d", "-p", "-F", "-B", "-z", "-r", "-D", "-V", "-Y", "--input", "--output", "--directory", "--strip", "--fuzz", "--prefix", "--suffix", "--reject-file", "--ifdef", "--version-control", "--basename-prefix"];

/** The files a diff changes: the names in its `---`/`+++` headers, git's `diff --git` and `rename to` lines, with `strip` leading parts taken off (`a/` and `b/` when it is not given). */
function patched(file: string, strip: string | undefined): string[] {
  let text: string;
  try { text = fs.readFileSync(file, "utf8"); } catch { return []; }
  const names = [...text.matchAll(/^--- (\S+).*\n\+\+\+ (\S+)|^diff --git (\S+) (\S+)|^(?:rename|copy) to (\S+)/gm)].flatMap((match) => match.slice(1).filter((name): name is string => name !== undefined && name !== "/dev/null"));
  return names.map((name) => name.split("/").slice(strip === undefined ? (/^[ab]\//.test(name) ? 1 : 0) : Number(strip) || 0).join("/")).filter(Boolean);
}

/** The files one command writes, not counting its redirections: `tee`, `sed -i`, `cp`, `mv`, `dd`, `touch`, `patch`, `awk -i inplace`, `git checkout`, `git apply` and the like; `reads` is what its `<` redirections read. */
function verbWrites([verb = "", ...args]: string[], dir: string, reads: string[] = []): Write[] {
  const files = (list: (string | undefined)[], base = dir) => list.filter((word): word is string => !!word).map((word) => ({ file: resolveWord(base, word) }));
  if (verb === "tee" || verb === "sponge") return files(operands(args));
  if (verb === "sed" || verb === "perl") return args.some(inPlace) ? files(args.filter((word) => !word.startsWith("-"))) : [];
  if (Object.hasOwn(COPY_VALUES, verb)) return files(copies(verb, args, dir).targets);
  if (verb === "dd") return files(args.filter((word) => word.startsWith("of=")).map((word) => word.slice(3)));
  if (verb === "truncate") return files(operands(args, ["-s", "-r", "--size", "--reference"]));
  if (verb === "touch") return files(operands(args, ["-r", "-t", "-d", "--reference", "--date"]));
  if (verb === "patch") {
    const base = optionValue(args, "-d", "--directory", PATCH_VALUES);
    const at = base === undefined ? dir : resolveWord(dir, base);
    const ops = operands(args, PATCH_VALUES);
    const given = optionValue(args, "-i", "--input", PATCH_VALUES) ?? ops[1];
    const diff = given === undefined ? reads.at(-1) && resolveWord(dir, reads.at(-1)!) : resolveWord(at, given);
    const targets = ops[0] !== undefined ? [ops[0]] : diff ? patched(diff, optionValue(args, "-p", "--strip", PATCH_VALUES)) : [];
    return files([...targets, optionValue(args, "-o", "--output", PATCH_VALUES)], at);
  }
  if (verb === "awk" || verb === "gawk") {
    const inplace = args.some((word, at) => word === "-iinplace" || word === "--include=inplace" || ((word === "-i" || word === "--include") && args[at + 1] === "inplace"));
    if (!inplace) return [];
    const program = args.some((word) => /^-[fe]|^--(?:file|source)/.test(word)) ? 0 : 1;
    return files(operands(args, ["-v", "-f", "-e", "-i", "-F", "--assign", "--file", "--source", "--include", "--field-separator"]).slice(program));
  }
  if (verb === "chmod" || verb === "chown" || verb === "chgrp") return files(args.filter((word) => !/^-[RfvchHLP]+$|^--/.test(word)).slice(1)).map((write) => ({ ...write, mode: true }));
  if (verb === "git") {
    const { base, rest } = gitArgs(args, dir);
    if (rest[0] === "apply") {
      const options = rest.slice(1);
      if (options.some((word) => /^--(?:check|stat|numstat|summary|cached)$/.test(word)) && !options.includes("--apply")) return [];
      const values = ["-C", "--exclude", "--include", "--whitespace", "--build-fake-ancestor"];
      const diffs = operands(options, values).map((word) => resolveWord(base, word));
      const strip = optionValue(options, "-p", "--strip", values) ?? "1", root = optionValue(options, undefined, "--directory", values) ?? "";
      const names = (diffs.length ? diffs : reads.map((word) => resolveWord(dir, word))).flatMap((diff) => patched(diff, strip)).map((name) => path.join(root, name));
      return files(names, projectOf(path.join(base, "-")) ?? base);
    }
    if (rest[0] !== "checkout" && rest[0] !== "restore") return [];
    const { paths, from } = restores(rest, base);
    const named = files(paths, base);
    const under = from === "rev" ? named.flatMap(({ file }) => filesUnder(file, base).map((inside) => ({ file: inside }))) : [];
    return [...named, ...under].map((write) => ({ ...write, restore: from }));
  }
  return [];
}

/** git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments. */
function gitArgs(args: string[], dir: string): { base: string; rest: string[] } {
  let base = dir, at = 0;
  for (; args[at]?.startsWith("-"); at++) {
    if (args[at] === "-C" && args[at + 1]) base = resolveWord(base, args[++at]!);
    else if (args[at] === "-c") at++;
  }
  return { base, rest: args.slice(at) };
}

/** The files a list of segments writes: redirect targets and what each command writes, each resolved where it runs. */
function writesOf(parts: Segment[]): Write[] {
  return parts.flatMap(({ words, dir, writes, reads }) => [...writes.filter(Boolean).map((target) => ({ file: resolveWord(dir, target) })), ...verbWrites(words, dir, reads)]);
}

/** The files a shell command line writes: redirect targets, and the operands of `tee`, `sed -i`, `cp`, `mv` and the other commands that write, each resolved where it runs. */
export function shellWrites(line: string, cwd: string): string[] {
  return writesOf(segments(line, cwd)).filter(({ mode }) => !mode).map(({ file }) => file);
}

/** A path a command takes away, where `mv` puts it, and whether what lies under it is listed already. */
interface Removal { file: string; to?: string; listed?: boolean }

/**
 * What `git clean -f` takes away, as git lists it past each `-e` pattern: untracked files, and under `-x` or `-X` the
 * ignored ones, an ignored directory as itself rather than every file in it; the pathspecs themselves when git cannot list them.
 */
function cleaned(args: string[], base: string): Removal[] {
  const flags = args.filter((word) => /^-[a-zA-Z]+$/.test(word)).join("");
  if (!(/f/.test(flags) || args.includes("--force")) || /n/.test(flags) || args.includes("--dry-run")) return [];
  const pathspecs = operands(args, ["-e", "--exclude"]);
  const excludes = args.flatMap((word, at) => word === "-e" || word === "--exclude" ? [args[at + 1]] : word.startsWith("--exclude=") ? [word.slice(10)] : [])
    .filter((pattern): pattern is string => !!pattern).map((pattern) => `--exclude=${pattern}`);
  const list = (...options: string[]) => execFileSync("git", ["-C", base, "ls-files", "-z", "--others", ...options, "--", ...pathspecs], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000, maxBuffer: 64 << 20 })
    .split("\0").filter(Boolean).map((file) => ({ file: path.resolve(base, file), listed: true }));
  try {
    if (/X/.test(flags)) return list("--ignored", "--exclude-standard", "--directory", ...excludes);
    const untracked = list("--exclude-standard", ...excludes);
    return /x/.test(flags) ? [...list("--directory", ...excludes), ...untracked] : untracked;
  } catch {
    return (pathspecs.length ? pathspecs : ["."]).map((target) => ({ file: resolveWord(base, target) }));
  }
}

/** What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes. */
function deletesOf(parts: Segment[]): Removal[] {
  return parts.flatMap(({ words: [verb, ...rest], dir }): Removal[] => {
    const named = (words: string[], base: string) => words.flatMap((word) => expandGlob(base, word)).map((word) => ({ file: resolveWord(base, word) }));
    if (verb === "git") {
      const { base, rest: args } = gitArgs(rest, dir);
      if (args[0] === "clean") return cleaned(args.slice(1), base);
      return args[0] === "rm" ? named(operands(args.slice(1)), base) : [];
    }
    if (verb === "mv") {
      const { sources, placed } = copies(verb, rest, dir);
      return sources.map((source, n) => ({ file: resolveWord(dir, source), ...(placed[n] === undefined ? {} : { to: resolveWord(dir, placed[n]) }) }));
    }
    return verb === "rm" || verb === "unlink" ? named(operands(rest), dir) : [];
  });
}

/** The files a shell command line deletes: the operands of `rm`, `git rm`, `unlink` and `find -delete`, and what `git clean -f` and `mv` take away, each resolved where it runs. */
export function shellDeletes(line: string, cwd: string): string[] {
  return deletesOf(segments(line, cwd)).map(({ file }) => file);
}

/** Evidence a check recorded: a trace, a counterexample, a saved Bombadil run. */
const EVIDENCE = /(?:^|[\\/])test[\\/](?:traces|counterexamples|__traces__)(?:[\\/]|$)/;
const EVIDENCE_REASON = "Recorded traces, counterexamples and Bombadil runs are what a check found: fix the code or the rule instead, and change them only when the user asked or a check's message says to.";
/** A test file or a directory of tests. */
const TEST_FILE = /(?:^|[\\/])(?:tests?|__tests__)(?:[\\/]|$)|\.(?:test|spec)\.[cm]?[jt]sx?$|\.test\.vibe$/;
const DELETE_TEST_REASON = "Deleting a test needs the user's word: say in your summary which test should go and why.";
/** Where a temporary directory is: a worktree there disappears on reboot and outside every registry. */
const TEMPORARY = /^(?:\/tmp|\/private\/(?:tmp|var\/folders)|\/var\/folders)(?:\/|$)/;
const TEMPORARY_WORD = /^(?:\$\{?TMPDIR\b|\$\(\s*mktemp\b|`\s*mktemp\b)/;
const TEMPORARY_REASON = "No worktree in a temporary directory: it vanishes on reboot and vibestack clean cannot find it. Put it in the repository's .worktrees/ (see the worktrees skill).";
const REMOTE_REASON = "Setting up remote boxes changes this machine, and gc --yes or destroy may delete another machine's live sandboxes: run it only when the user asked.";
const UNPROVED_REASON = "accept unproved lowers obligations from proved to simulated; run it only when the user asked.";
const HOOK_REASON = "This turns off the hook that guards what the tools own, tests and recorded evidence: do it only when the user asked, and say so in your summary.";

/** The reason deleting this file needs the user's word, if it does: it is recorded evidence or a test in a project. */
function removesTest(file: string): string | undefined {
  if (EVIDENCE.test(file)) return EVIDENCE_REASON;
  if (!TEST_FILE.test(file)) return undefined;
  const root = projectOf(file);
  const inProject = root && path.relative(root, file);
  return inProject && !inProject.startsWith("..") && !inProject.split(path.sep).includes("node_modules") && TEST_FILE.test(inProject) ? DELETE_TEST_REASON : undefined;
}

/** Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read. */
function walk(dir: string, limit = 5000): string[] {
  const found: string[] = [];
  for (const queue = [dir]; queue.length && found.length < limit;) {
    const at = queue.shift()!;
    if (!statOf(at, true)?.isDirectory()) continue;
    let entries: fs.Dirent[];
    try { entries = fs.readdirSync(at, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      (entry.isDirectory() ? queue : found).push(path.join(at, entry.name));
    }
  }
  return found;
}

/**
 * The files a recursive delete of this directory takes with it, as git lists them (tracked and untracked, and ignored
 * too when `ignored` is set) or a walk finds them, past `node_modules`; none for a linked worktree removed from outside it.
 */
function filesUnder(dir: string, cwd: string, ignored = false): string[] {
  if (!statOf(dir)?.isDirectory() || dir.split(path.sep).includes("node_modules")) return [];
  if (statOf(path.join(dir, ".git"))?.isFile() && path.relative(dir, cwd).startsWith("..")) return [];
  try {
    const listed = execFileSync("git", ["-C", dir, "ls-files", "-z", "--cached", "--others", ignored ? "--exclude=node_modules" : "--exclude-standard"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000, maxBuffer: 64 << 20 });
    return listed.split("\0").filter(Boolean).map((file) => path.join(dir, file));
  } catch {
    return walk(dir);
  }
}

/** The files that switch the guard on: this clone's launcher, and the agent settings that run it or can turn every hook off. */
const HOOK_FILES = [[".agents", "claude-settings.json"], [".claude", "settings.json"], [".claude", "settings.local.json"], [".factory", "hooks.json"]];
const hookFile = (file: string) => {
  const parts = file.split(/[\\/]/);
  const [folder, name] = parts.slice(-2);
  return (name === "vibestack-hook" && parts.some((part) => part.endsWith(".git"))) || HOOK_FILES.some(([d, n]) => d === folder && n === name);
};

/** Whether removing this directory takes a hook file with it: the folder of the agent settings, the git directory holding the launcher, or the project holding either. */
const holdsHook = (dir: string) => [...HOOK_FILES, [".git", "vibestack-hook"]].some(([folder = "", name = ""]) => (path.basename(dir) === folder && statOf(path.join(dir, name))) || statOf(path.join(dir, folder, name)));

/** Whether a `git config` call switches the hook off: it sets `vibestack.worktreeHook` to something other than true, or removes the config hook. */
function configOff(args: string[]): boolean {
  if (args[0] !== "config") return false;
  const at = args.findIndex((word) => /^vibestack\.worktreehook$/i.test(word) || /^hook\.vibestack-worktrees(?:\.|$)/i.test(word));
  if (at === -1 || args.some((word) => /^(?:--get|--get-all|--get-regexp|-l|--list|get|list)$/.test(word))) return false;
  if (/^vibestack\./i.test(args[at]!)) return !args.some((word) => /^(?:--unset|--unset-all|unset)$/.test(word)) && !/^(?:true|yes|on|1)$/i.test(args[at + 1] ?? "");
  return true;
}

/** Whether a Write or Edit of an agent hook file takes the guard out or turns every hook off. */
function turnsGuardOff(file: string, call: ToolCall): boolean {
  if (path.basename(file) === "vibestack-hook") return true;
  const markers = ["pre-tool", "PreToolUse"];
  const drops = (before: string, after: string) => after.includes("disableAllHooks") || markers.some((marker) => before.includes(marker) && !after.includes(marker));
  if (call.content !== undefined) {
    let before: string;
    try { before = fs.readFileSync(file, "utf8"); } catch { before = ""; }
    return drops(before, call.content);
  }
  return call.edits ? call.edits.some(({ oldString, newString }) => drops(oldString, newString)) : true;
}

/** A project's ESLint config, where an agent could loosen the lint that judges its own code. */
const ESLINT_CONFIG = /(?:^|[\\/])eslint\.config\.[cm]?[jt]s$/;
const isEslintConfig = (file: string) => ESLINT_CONFIG.test(file) && !file.split(/[\\/]/).includes("node_modules");
const LINT_REASON = (what: string) => `This loosens the lint: ${what}. Only the user may loosen the lint: fix what it reports instead, and when a file keeps fewer comments or timers than its ratchet allows, lower its count or remove its entry.`;
const LINT_SHELL_REASON = "This command changes an ESLint config the guard cannot read the result of, and so may loosen the lint, which only the user may do: make the change with an edit, or run it only when the user asked.";

/** A config's text with its comments blanked out and its strings, templates and code kept where they were. */
function uncommented(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === "/" && (text[i + 1] === "/" || text[i + 1] === "*")) {
      const end = text[i + 1] === "/" ? endOfLine(text, i) : (text.indexOf("*/", i + 2) + 1 || text.length) + 1;
      out += text.slice(i, Math.min(end, text.length)).replace(/[^\n]/g, " ");
      i = Math.min(end, text.length) - 1;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      let end = i + 1;
      while (end < text.length && text[end] !== ch && (ch === "`" || text[end] !== "\n")) end += text[end] === "\\" ? 2 : 1;
      out += text.slice(i, end + 1);
      i = end;
    } else out += ch;
  }
  return out;
}

/** The array or object literal that opens at `at`, through its matching bracket, strings skipped. */
function literalAt(text: string, at: number): string {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === '"' || ch === "'" || ch === "`") {
      for (i++; i < text.length && text[i] !== ch; i += text[i] === "\\" ? 2 : 1);
    } else if (ch === "[" || ch === "{") depth++;
    else if ((ch === "]" || ch === "}") && --depth === 0) return text.slice(at, i + 1);
  }
  return text.slice(at);
}

/** The literals a config gives an option of this name, or a variable of this name it reads, directly or through a `const` it names, each once. */
function literalsOf(text: string, name: string): string[] {
  const found = new Map<number, string>();
  const take = (at: number) => { if (!found.has(at)) found.set(at, literalAt(text, at)); };
  const read = new RegExp(String.raw`(?<![\w$.])${name}\b(?!\s*(?::|=(?!=)))`).test(text);
  const pattern = name === "ignores" ? String.raw`\b(?:ignores\s*(:|=(?!=))|globalIgnores\s*\()\s*` : String.raw`\b${name}\s*(:|=(?!=))\s*`;
  for (const match of text.matchAll(new RegExp(`${pattern}(?:([[{])|([A-Za-z_$][\\w$]*))`, "g"))) {
    if (match[1] === "=" && !read) continue;
    if (match[2]) take(match.index + match[0].length - 1);
    else for (const decl of text.matchAll(new RegExp(String.raw`\b(?:const|let|var)\s+${match[3]}\s*=\s*[[{]`, "g"))) take(decl.index + decl[0].length - 1);
  }
  return [...found.values()];
}

/** The globs vibestackConfig reads as the project's own code when a config names none. */
const DEFAULT_OWN = ["apps/**", "packages/**"];
const STRING = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;
const strings = (literal: string) => [...literal.matchAll(STRING)].map((match) => match[2]!);

/** What one config text says that the guard compares: its ratchet counts, its own and ignores entries, and its loosened rules. */
function lintTerms(raw: string) {
  const text = uncommented(raw);
  const ratchets = new Map<string, number>();
  let rest = text;
  for (const map of ["commented", "scheduled"]) for (const literal of literalsOf(text, map)) {
    rest = rest.replace(literal, " ".repeat(literal.length));
    for (const [, , file, count] of literal.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*:\s*(\d+)/g)) {
      ratchets.set(`${map} ${file}`, Math.max(ratchets.get(`${map} ${file}`) ?? 0, Number(count)));
    }
  }
  const loosened = [
    ...[...rest.matchAll(/(["'`])([^"'`\s]+)\1\s*:\s*(?:\[\s*)?(?:(["'`])(?:off|warn)\3|[01](?![\w.]))/g)].map((match) => match[2]!),
    ...[...rest.matchAll(/(?<![\w$."'`])([A-Za-z_$][\w$]*)\s*:\s*(?:\[\s*)?(["'`])(?:off|warn)\2/g)].map((match) => match[1]!),
  ];
  return {
    ratchets,
    own: literalsOf(text, "own").length || !/\bvibestackConfig\s*\(/.test(text) ? literalsOf(text, "own").flatMap(strings) : DEFAULT_OWN,
    ignores: literalsOf(text, "ignores").flatMap(strings),
    loosened,
    severities: [...rest.matchAll(/(["'`])(?:off|warn)\1/g)].length,
    vibestack: /\bvibestackConfig\s*\(/.test(text),
  };
}

/** The entries of `after` that `before` has fewer of. */
const gained = (before: readonly string[], after: readonly string[]) => {
  const left = [...before];
  return after.filter((entry) => { const at = left.indexOf(entry); if (at === -1) return true; left.splice(at, 1); return false; });
};

/** How an edit of an ESLint config loosens the lint, when it does: a ratchet raised or added, an ignore added, own narrowed, a rule turned off or to a warning, vibestackConfig dropped. */
function loosensLint(file: string, call: ToolCall): string | undefined {
  let before: string;
  try { before = fs.readFileSync(file, "utf8"); } catch { return undefined; }
  let after = call.content;
  if (after === undefined) {
    if (!call.edits) return undefined;
    after = before;
    for (const { oldString, newString, replaceAll } of call.edits) after = replaceAll ? after.split(oldString).join(newString) : after.replace(oldString, () => newString);
  }
  const was = lintTerms(before), is = lintTerms(after);
  const what: string[] = [];
  for (const [entry, count] of is.ratchets) {
    const [map, ratcheted] = [entry.slice(0, entry.indexOf(" ")), entry.slice(entry.indexOf(" ") + 1)];
    const old = was.ratchets.get(entry);
    if (old === undefined) what.push(`it adds ${ratcheted} to ${map}`);
    else if (count > old) what.push(`it raises ${ratcheted} in ${map} from ${old} to ${count}`);
  }
  const ignored = gained(was.ignores, is.ignores);
  if (ignored.length) what.push(`it ignores ${ignored.join(", ")}`);
  const narrowed = gained(is.own, was.own);
  if (narrowed.length) what.push(`it takes ${narrowed.join(", ")} out of own`);
  const off = [...new Set(gained(was.loosened, is.loosened))];
  if (off.length) what.push(`it turns ${off.join(", ")} off or to a warning`);
  else if (is.severities > was.severities) what.push("it turns a rule off or to a warning");
  if (was.vibestack && !is.vibestack) what.push("it no longer builds the config with vibestackConfig");
  return what.length ? what.join("; ") : undefined;
}

/** Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none. */
function worktreeTarget(words: string[], dir: string): { target: string; base: string } | undefined {
  if (words[0] !== "git") return undefined;
  const { base, rest } = gitArgs(words.slice(1), dir);
  if (rest[0] !== "worktree" || rest[1] !== "add") return undefined;
  for (let at = 2; at < rest.length; at++) {
    if (/^(?:-b|-B|--reason)$/.test(rest[at]!)) at++;
    else if (!rest[at]!.startsWith("-")) return { target: rest[at]!, base };
  }
  return undefined;
}

/** The guard's verdict on one segment's command, before what it writes and deletes. */
function decideSegment(words: string[], dir: string): Verdict | undefined {
  const [tool = "", ...args] = command(words);
  const vibestack = /^(?:vibestack|spec|vibestack-hook)$/.test(tool);
  if (vibestack && args[0] === "accept" && args.some((arg) => /^(?:--)?unproved$/.test(arg))) return { kind: "ask", reason: UNPROVED_REASON };
  if ((tool === "vibestack-remote" && (/^(?:destroy|setup|add|enable|disable)$/.test(args[0] ?? "") || (args[0] === "gc" && args.includes("--yes"))))
    || (vibestack && args[0] === "remote" && args[1] === "setup")) return { kind: "ask", reason: REMOTE_REASON };
  if ((vibestack && args.slice(0, 3).join(" ") === "worktrees hook uninstall") || (words[0] === "git" && configOff(gitArgs(words.slice(1), dir).rest))) return { kind: "ask", reason: HOOK_REASON };
  const worktree = worktreeTarget(words, dir);
  if (worktree) {
    const target = resolveWord(worktree.base, worktree.target);
    const repository = projectOf(path.join(worktree.base, "-"));
    const inside = repository !== undefined && !path.relative(repository, target).startsWith("..");
    if (TEMPORARY_WORD.test(worktree.target) || (TEMPORARY.test(target) && !inside)) return { kind: "deny", reason: TEMPORARY_REASON };
  }
  return undefined;
}

/** The guard's decision on one shell command line: a refusal over a question, a question over letting it through. */
function decideCommand(line: string, cwd: string): Verdict {
  const parts = segments(line, cwd);
  const verdicts: Verdict[] = parts.flatMap(({ words, dir }) => decideSegment(words, dir) ?? []);
  for (const { file, restore, mode } of writesOf(parts)) {
    if (hookFile(file)) verdicts.push({ kind: "ask", reason: HOOK_REASON });
    if (mode) continue;
    if (isEslintConfig(file)) verdicts.push({ kind: "ask", reason: LINT_SHELL_REASON });
    const owned = restore === "head" ? undefined : ownedReason(file);
    if (owned) verdicts.push({ kind: "deny", reason: `Not editable: ${owned}.` });
    else if (EVIDENCE.test(file)) verdicts.push({ kind: "ask", reason: EVIDENCE_REASON });
  }
  for (const { file, to, listed } of deletesOf(parts)) {
    if (hookFile(file) || holdsHook(file)) verdicts.push({ kind: "ask", reason: HOOK_REASON });
    if (isEslintConfig(file)) verdicts.push({ kind: "ask", reason: LINT_SHELL_REASON });
    const lost = (gone: string) => to !== undefined && removesTest(path.join(to, path.relative(file, gone))) ? undefined : removesTest(gone);
    let reason = lost(file);
    for (const gone of reason || listed ? [] : filesUnder(file, cwd)) if ((reason = lost(gone))) break;
    if (reason) verdicts.push({ kind: "ask", reason });
  }
  return verdicts.find(({ kind }) => kind === "deny") ?? verdicts[0] ?? ALLOW;
}

/** The guard's decision on one tool call. */
export function decide(call: ToolCall): Verdict {
  if (call.filePath) {
    const file = path.resolve(call.cwd, call.filePath);
    const owned = ownedReason(file);
    if (owned) return { kind: "deny", reason: `Not editable: ${owned}.` };
    if (/^(write|create|notebookedit)$/i.test(call.tool) && isNewDocument(file)) {
      return { kind: "deny", reason: "No new Markdown documents: put this in the spec, an existing document, a test or the tool's own output." };
    }
    if (/^(?:write|create|edit|multiedit)$/i.test(call.tool) && hookFile(file) && turnsGuardOff(file, call)) return { kind: "ask", reason: HOOK_REASON };
    const loosened = /^(?:write|create|edit|multiedit)$/i.test(call.tool) && isEslintConfig(file) ? loosensLint(file, call) : undefined;
    if (loosened) return { kind: "ask", reason: LINT_REASON(loosened) };
    if (EVIDENCE.test(file) && fs.existsSync(file)) return { kind: "ask", reason: EVIDENCE_REASON };
  }
  return call.command ? decideCommand(call.command, call.cwd) : ALLOW;
}

/** The tool call in a Claude Code or Factory Droid PreToolUse payload. */
export function readCall(input: Record<string, unknown>, fallbackCwd: string): ToolCall {
  const toolInput = (typeof input.tool_input === "object" && input.tool_input !== null ? input.tool_input : {}) as Record<string, unknown>;
  const text = (value: unknown) => typeof value === "string" && value !== "" ? value : undefined;
  const pair = (value: unknown): EditPair[] => {
    if (typeof value !== "object" || value === null) return [];
    const edit = value as Record<string, unknown>;
    const oldString = edit.old_string ?? edit.old_str, newString = edit.new_string ?? edit.new_str;
    return typeof oldString === "string" && typeof newString === "string" ? [{ oldString, newString, ...(edit.replace_all === true ? { replaceAll: true } : {}) }] : [];
  };
  const edits = Array.isArray(toolInput.edits) ? toolInput.edits.flatMap(pair) : pair(toolInput);
  return {
    tool: text(input.tool_name) ?? "",
    filePath: text(toolInput.file_path) ?? text(toolInput.notebook_path) ?? text(toolInput.path),
    command: text(toolInput.command),
    ...(typeof toolInput.content === "string" ? { content: toolInput.content } : {}),
    ...(edits.length ? { edits } : {}),
    cwd: text(input.cwd) ?? fallbackCwd,
  };
}

/** The hook's reply in the PreToolUse schema Claude Code and Factory Droid share; nothing when the call may go ahead. */
export function reply(verdict: Verdict): string {
  if (verdict.kind === "allow") return "";
  return JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: verdict.kind, permissionDecisionReason: verdict.reason } });
}

/** `vibestack worktrees hook pre-tool`: read the host's PreToolUse payload on stdin and print the guard's reply. It never fails the tool call itself. */
export function preToolCommand(cwd: string): number {
  let input: unknown;
  try { input = JSON.parse(fs.readFileSync(0, "utf8")); } catch { return 0; }
  if (typeof input !== "object" || input === null) return 0;
  let verdict: Verdict;
  try { verdict = decide(readCall(input as Record<string, unknown>, cwd)); } catch (error) {
    verdict = { kind: "ask", reason: `The guard could not check this call (${error instanceof Error ? error.message : String(error)}): run it only if the user asked for it, or split it into simpler commands.` };
  }
  process.stdout.write(reply(verdict));
  return 0;
}
