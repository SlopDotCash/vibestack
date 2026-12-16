# guard.ts

*Source: [packages/vibestack/src/guard.ts](../../../../packages/vibestack/src/guard.ts) · TypeScript · rev `60b54ae2b4b0`*

## Types & Contracts

- **`EditPair`** *(interface)* — One replacement an Edit or MultiEdit call makes. (`oldString: string`, `newString: string`, `replaceAll?: boolean`) · [guard.ts:8](../../../../packages/vibestack/src/guard.ts#L8)
- **`ToolCall`** *(interface)* — A tool call an agent host is about to make, as its PreToolUse hook receives it: a Write's new text and an Edit's replacements too. (`tool: string`, `filePath?: string`, `command?: string`, `content?: string`, `edits?: EditPair[]`, `cwd: string`) · [guard.ts:11–18](../../../../packages/vibestack/src/guard.ts#L11-L18)
- **`Verdict`** *(type)* — What the guard says: nothing, a refusal, or a question for the user, each with the reason the agent is shown. ({ kind: "allow" } | { kind: "deny" | "ask"; reason: string }) · [guard.ts:21](../../../../packages/vibestack/src/guard.ts#L21)
- **`Found`** *(type)* — Where `found` is told the body of a command substitution lies, and whether it is in backticks. ((from: number, to: number, backticks: boolean) => void) · [guard.ts:209](../../../../packages/vibestack/src/guard.ts#L209)
- **`Wrapper`** *(interface)* — Words that run the command after them: each wrapper's options that take the next word as their value, whether it takes options at all, and how many operands come before the command (`timeout`'s duration). Keywords such as `then` take none; `--` ends any wrapper's options. (`options: boolean`, `values: Set<string>`, `letters: string`, `positional?: number`) · [guard.ts:238](../../../../packages/vibestack/src/guard.ts#L238)
- **`FindTest`** *(interface)* — A `find` test of a path: a `-name` pattern of its last part, or a `-path` pattern of the whole path as find prints it. (`whole: boolean`, `pattern: RegExp`) · [guard.ts:542](../../../../packages/vibestack/src/guard.ts#L542)
- **`Printed`** *(interface)* — The lines a command prints for the next one in its pipe: whether they are in an order the guard knows (git's), and whether a filter it cannot read may have passed on any of them. (`lines: string[]`, `ordered: boolean`, `maybe: boolean`) · [guard.ts:616](../../../../packages/vibestack/src/guard.ts#L616)
- **`Segment`** *(interface)* — One simple command of a shell line: its words with quotes taken off, where it runs, the files its redirections write and read, and the command piped into it; `lost` when a `cd` before it went where the guard cannot know, so `dir` is a guess, or the directories it may be in when a `cd` went through a variable the guard knows several values of; `scripts` the inline programs it hands an interpreter such as `node -e` or `python3 -`, and `then` the operator after it. (`words: string[]`, `dir: string`, `writes: string[]`, `reads: string[]`, `feeder?: Segment`, `lost?: Lost`, `scripts?: string[]`, `then?: string`) · [guard.ts:818](../../../../packages/vibestack/src/guard.ts#L818)
- **`Lost`** *(type)* — Whether a `cd` lost the directory: false, true where the guard cannot know it, or the directories it may be. (boolean | string[]) · [guard.ts:821](../../../../packages/vibestack/src/guard.ts#L821)
- **`Binding`** *(type)* — The values a shell variable may hold, or how to work them out when they are the paths a command prints. (string[] | (() => string[])) · [guard.ts:827](../../../../packages/vibestack/src/guard.ts#L827)
- **`Place`** *(interface)* — Where the shell's directory stands: the directory and whether a `cd` lost it, the one the current and-or list began in, `pushd`'s stack, `$OLDPWD`, and the variables an assignment, a `for` list or a `read` loop gave values the guard knows. (`dir: string`, `lost: Lost`, `listDir: string`, `listLost: Lost`, `stack: { dir: string; lost: Lost }[]`, `old?: string`, `oldLost?: Lost`, `vars: Map<string, Binding>`) · [guard.ts:833](../../../../packages/vibestack/src/guard.ts#L833)
- **`Heredoc`** *(interface)* — A heredoc waiting for its body, and the command it feeds, through a bare `cat` piped into it too: `dir` is set where that command is a shell that runs it, `program` where it is an interpreter that does. (`tag: string`, `quoted: boolean`, `reader: { dir?: string; program?: Segment }`) · [guard.ts:945](../../../../packages/vibestack/src/guard.ts#L945)
- **`Write`** *(interface)* — A file a command writes; `restore` says it is put back from `HEAD` or another revision, `mode` that only its permissions change, `relocated` that it is a Markdown document of the project that `mv` or `ln` puts in place (or `cp` as CLAUDE.md or AGENTS.md, or under its own name where git ignores it), and `unsure` the directory it was found from after a `cd` that went where the guard cannot know, so the file may be another. (`file: string`, `restore?: "head" | "rev"`, `mode?: boolean`, `relocated?: boolean`, `unsure?: string`) · [guard.ts:1297](../../../../packages/vibestack/src/guard.ts#L1297)
- **`Removal`** *(interface)* — A path a command takes away, where `mv` puts it, whether what lies under it is listed already, whether only git's index lets it go (`git rm --cached`), and the directory it was found from after a `cd` that went where the guard cannot know. (`file: string`, `to?: string`, `listed?: boolean`, `cached?: boolean`, `unsure?: string`) · [guard.ts:1440](../../../../packages/vibestack/src/guard.ts#L1440)
- **`Reach`** *(interface)* — A rule a config entry sets to a severity, for one of the entry's globs, past the globs it ignores; `at` is where the entry opens and `options` what it gives the rule after its severity. (`rule: string`, `glob: string`, `ignores: string[]`, `at: number`, `options?: Option`) · [guard.ts:1837](../../../../packages/vibestack/src/guard.ts#L1837)
- **`Option`** *(type)* — A value of a rule's options as the guard reads it: a string, a number, a name it could not resolve, a list or an object's keys in order. ({ kind: "string" | "number" | "name"; value: string } | { kind: "list"; items: Option[] } | { kind: "object"; entries: [string, Option][] }) · [guard.ts:1856](../../../../packages/vibestack/src/guard.ts#L1856)
- **`Leaf`** *(interface)* — A value at the end of options, at the keys that lead to it, and whether more of it lets more through. (`kind: "string" | "number" | "name"`, `path: string`, `value: string`, `permits: boolean`) · [guard.ts:1963](../../../../packages/vibestack/src/guard.ts#L1963)
- **`LintTerms`** *(type)* — ReturnType<typeof lintTerms> · [guard.ts:2122](../../../../packages/vibestack/src/guard.ts#L2122)
- **`Preset`** *(interface)* — A config entry the config extends or lists whole, as `js.configs.recommended` or `designSystem(…)`, with the files it reaches and where it stands. (`expression: string`, `glob: string`, `ignores: string[]`, `at: number`) · [guard.ts:2160](../../../../packages/vibestack/src/guard.ts#L2160)
- **`Severity`** *(type)* — What a preset's rules say of a rule, as the guard can tell: held at error, turned off or to a warning, not set, or `unknown` where it cannot read the preset. ("error" | "off" | "unknown" | undefined) · [guard.ts:2202](../../../../packages/vibestack/src/guard.ts#L2202)
- **`ProgramString`** *(interface)* — A string in an inline program: where it opens and ends, as written, and its text between the quotes. (`at: number`, `end: number`, `raw: string`, `text: string`) · [guard.ts:2796](../../../../packages/vibestack/src/guard.ts#L2796)

## Behavior

### `isOwnedGenDir(parts, i, at)`

Whether `parts[i]` is a generated `gen/` directory owned by the tools, across TS and polyglot layouts.

*Takes `parts` (`string[]`), `i` (`number`), and `at` (`(idx: number) => string`); returns `boolean`.*

Returns `false` if `parts[i]` is not "gen" or `parts.slice(0, i).includes("fixtures")`, calls `at(i)` (as `dir`), returns `true` if `OWNER_MANIFESTS.some((manifest) => fs.existsSync(path.join(dir, manifest)))` or `fs.existsSync(path.join(dir, "spec"))`, and returns `i > 0 && (parts[i - 1] === "src" || parts[i - 1] === "test") && fs.existsSync(path.join(a…`.

*Source: [guard.ts:40–47](../../../../packages/vibestack/src/guard.ts#L40-L47)*

### `projectOf(file)`

The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.

*Takes `file` (`string`); returns `string | undefined`.*

- Sets `fallback` to `undefined`.
- **For let dir = path.dirname(file); ; dir = path.dirname(dir):**
  - Returns `dir` if `WORKSPACE_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`.
  - If `POLYGLOT_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`, updates `fallback = dir`.
  - Returns `fallback` if `path.dirname(dir)` is `dir`.

*Source: [guard.ts:77–84](../../../../packages/vibestack/src/guard.ts#L77-L84)*

### `statOf(file, follow?)`

A path's status, or undefined where there is none or it cannot be read: a path through a regular file, a directory it may not enter.

*Takes `file` (`string`) and optional `follow` (`boolean`).*

- Tries to returns `follow ? fs.statSync(file, { throwIfNoEntry: false }) : fs.lstatSync(file, { throwIfNoEnt…`; if that fails, returns `undefined`.

*Source: [guard.ts:87–89](../../../../packages/vibestack/src/guard.ts#L87-L89)*

### `ownedReason(file)`

Why the tools own this file, if they do.

*Takes `file` (`string`); returns `string | undefined`.*

- Returns `undefined` if `!OWNED_NAME.test(file)`.
- Calls `projectOf(file)` — The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root. (as `root`).
- Returns `undefined` if `root` is missing or false.
- Calls `path.relative(root, file).split(path.sep)` (as `parts`).
- Returns `undefined` if `parts[0]` is ".." or `parts.includes("node_modules")`.
- Sets `at` to `(i: number) => path.join(root, ...parts.slice(0, i))`.
- Returns `OWNED.find(({ test }) => test(parts, at))?.what`.

*Source: [guard.ts:92–100](../../../../packages/vibestack/src/guard.ts#L92-L100)*

### `isNewDocument(file)`

Whether writing this file would add a Markdown document that is not spec, skill, prototype or fixture input.

*Takes `file` (`string`); returns `boolean`.*

- Returns `false` if `!/\.mdx?$/i.test(file)` or `fs.existsSync(file)`.
- Calls `projectOf(file)` — The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root. (as `root`).
- Returns `false` if `root` is missing or false.
- Calls `path.relative(root, file).split(path.sep)` (as `parts`).
- Returns `parts[0] !== ".." && !parts.slice(0, -1).some((part) => MARKDOWN_HOMES.has(part) || part.…`.

*Source: [guard.ts:103–109](../../../../packages/vibestack/src/guard.ts#L103-L109)*

### `endOfSingle(s, i)`

Where the single-quoted string opening at `i` closes.

*Takes `s` (`string`) and `i` (`number`); returns `number`.*

Calls `s.indexOf("'", i + 1)` (as `close`), then returns `close === -1 ? s.length : close`.

*Source: [guard.ts:112](../../../../packages/vibestack/src/guard.ts#L112)*

### `endOfLine(s, i)`

Where the line holding `i` ends.

*Takes `s` (`string`) and `i` (`number`); returns `number`.*

Calls `s.indexOf("\n", i)` (as `eol`), then returns `eol === -1 ? s.length : eol`.

*Source: [guard.ts:115](../../../../packages/vibestack/src/guard.ts#L115)*

### `endOfBackticks(s, i)`

Where the backticks opening at `i` close, past escaped characters.

*Takes `s` (`string`) and `i` (`number`); returns `number`.*

- **For let j = i + 1; j < s.length; j++:**
  - **If** `s[j]` is "\\":
    - Increments `j`.
  - **Otherwise:**
    - Returns `j` if `s[j]` is "`".
- Returns `s.length`.

*Source: [guard.ts:118–121](../../../../packages/vibestack/src/guard.ts#L118-L121)*

### `endOfDouble(s, i, found?)`

Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies.

*Takes `s` (`string`), `i` (`number`), and optional `found` (`(from: number, to: number, backticks: boolean) => void`); returns `number`.*

- **For let j = i + 1; j < s.length; j++:**
  - **If** `s[j]` is "\\":
    - Increments `j`.
  - **Otherwise:**
    - **If** `s[j]` is '"':
      - Returns `j`.
    - **Otherwise:**
      - **If** `s[j]` is "$" and `s[j + 1]` is "(":
        - Calls `endOfSubstitution(s, j + 1)` — Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern. (as `close`).
        - **If** `s[j + 2]` is not "(":
          - Calls `found?.(j + 2, close, false)`.
        - **Otherwise:**
          - If `found`, calls `substitutions(s, j + 3, close - 1, found)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
        - Updates `j = close`.
      - **Otherwise:**
        - **If** `s[j]` is "`":
          - Calls `endOfBackticks(s, j)` — Where the backticks opening at `i` close, past escaped characters. (as `close`).
          - Calls `found?.(j + 1, close, true)`.
          - Updates `j = close`.
- Returns `s.length`.

*Source: [guard.ts:124–140](../../../../packages/vibestack/src/guard.ts#L124-L140)*

### `skipQuoted(s, j)`

Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.

*Takes `s` (`string`) and `j` (`number`); returns `number | undefined`.*

- Sets `c` to `s[j]`.
- Returns `j + 1` if `c` is "\\".
- If `c` is "'", returns the result of `endOfSingle(s, j)` — Where the single-quoted string opening at `i` closes..
- If `c` is '"', returns the result of `endOfDouble(s, j)` — Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies..
- If `c` is "`", returns the result of `endOfBackticks(s, j)` — Where the backticks opening at `i` close, past escaped characters..
- Returns `undefined`.

*Source: [guard.ts:143–150](../../../../packages/vibestack/src/guard.ts#L143-L150)*

### `endOfBraces(s, i)`

Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.

*Takes `s` (`string`) and `i` (`number`); returns `number`.*

- Sets `depth` to `0`.
- **For let j = i + 1; j < s.length; j++:**
  - Calls `skipQuoted(s, j)` — Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none. (as `skipped`).
  - **If** `skipped` is present:
    - Updates `j = skipped`.
    - Skips to the next iteration.
  - Sets `c` to `s[j]`.
  - **If** `c` is "$" and `s[j + 1]` is "(":
    - Updates `j = endOfSubstitution(s, j + 1)`.
  - **Otherwise:**
    - **If** `c` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - Returns `j` if `c` is "}" and `--depth` is `0`.
- Returns `s.length`.

*Source: [guard.ts:153–164](../../../../packages/vibestack/src/guard.ts#L153-L164)*

### `endOfHeredoc(s, at, tag)`

Where the line after `at` that holds only `tag` ends: the end of a heredoc's body.

*Takes `s` (`string`), `at` (`number`), and `tag` (`string`); returns `number`.*

- **For ; ; :**
  - Calls `s.indexOf("\n", at)` (as `eol`).
  - Calls `s.slice(at, eol === -1 ? s.length : eol)` (as `line`).
  - Returns `eol === -1 ? s.length : eol` if `line.replace(/^\t+/, "")` is `tag` or `eol` is `-1`.
  - Updates `at = eol + 1`.

*Source: [guard.ts:167–174](../../../../packages/vibestack/src/guard.ts#L167-L174)*

### `endOfSubstitution(s, i)`

Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.

*Takes `s` (`string`) and `i` (`number`); returns `number`.*

- Sets `depth` to `0`.
- Sets `heredocs` to `[]`.
- Sets `cases` to `[]`.
- **For let j = i; j < s.length; j++:**
  - Calls `skipQuoted(s, j)` — Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none. (as `skipped`).
  - **If** `skipped` is present:
    - Updates `j = skipped`.
    - Skips to the next iteration.
  - Sets `c` to `s[j]`.
  - Sets `starts` to `j > i && /[\s;&|()<>]/.test(s[j - 1]!)`.
  - **If** `c` is "#" and `starts`:
    - Updates `j = endOfLine(s, j) - 1`.
  - **Otherwise:**
    - **If** `starts` and `/^case\s/.test(s.slice(j, j + 5))`:
      - Appends `depth` to `cases`.
      - Updates `j += 3`.
    - **Otherwise:**
      - **If** `starts` and `/^esac(?![\w-])/.test(s.slice(j, j + 5))`:
        - Calls `cases.pop()`.
        - Updates `j += 3`.
      - **Otherwise:**
        - **If** `c` is "(":
          - Increments `depth`.
        - **Otherwise:**
          - **If** `c` is ")" and `cases.at(-1)` is not `depth` and `--depth` is `0`:
            - Returns `j`.
          - **Otherwise:**
            - **If** `s` starts with `"<<<", j`:
              - Updates `j += 2`.
            - **Otherwise:**
              - **If** `c === "<"` and `s[j + 1] === "<"`:
                - Calls `HEREDOC.exec(s.slice(j))` (as `tag`).
                - **If** `tag`:
                  - Appends `tag[2]!` to `heredocs`.
                  - Updates `j += tag[0].length - 1`.
              - **Otherwise:**
                - **If** `c` is "\n" and `heredocs.length`:
                  - **For each `tag` in `heredocs.splice(0)`:**
                    - Updates `j = endOfHeredoc(s, j + 1, tag)`.
- Returns `s.length`.

*Source: [guard.ts:183–206](../../../../packages/vibestack/src/guard.ts#L183-L206)*

### `substitutions(s, from, to, found, quotes?)`

Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.

*Takes `s` (`string`), `from` (`number`), `to` (`number`), `found` (`Found`), and optional `quotes` (`boolean`).*

- **For let j = from; j < to; j++:**
  - Sets `c` to `s[j]`.
  - **If** `c` is "\\":
    - Increments `j`.
  - **Otherwise:**
    - **If** `quotes` and `c` is "'":
      - Updates `j = endOfSingle(s, j)`.
    - **Otherwise:**
      - **If** `quotes` and `c` is '"':
        - Updates `j = endOfDouble(s, j, found)`.
      - **Otherwise:**
        - **If** `c` is "`":
          - Calls `endOfBackticks(s, j)` — Where the backticks opening at `i` close, past escaped characters. (as `close`).
          - Calls `found(j + 1, close, true)`.
          - Updates `j = close`.
        - **Otherwise:**
          - **If** `c` is "$" and `s[j + 1]` is "{":
            - Calls `endOfBraces(s, j)` — Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions. (as `close`).
            - Calls `substitutions(s, j + 2, close, found, quotes)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
            - Updates `j = close`.
          - **Otherwise:**
            - **If** `c` is "$" or `quotes` and `c === "<"` or `c === ">"` and `s[j + 1]` is "(":
              - Calls `endOfSubstitution(s, j + 1)` — Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern. (as `close`).
              - **If** `c` is "$" and `s[j + 2]` is "(":
                - Calls `substitutions(s, j + 3, close - 1, found, quotes)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
              - **Otherwise:**
                - Calls `found(j + 2, close, false)`.
              - Updates `j = close`.

*Source: [guard.ts:216–231](../../../../packages/vibestack/src/guard.ts#L216-L231)*

### `unrun(words, at)`

The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`.

*Takes `words` (`string[]`) and `at` (`number`); returns `number | undefined`.*

- Sets `runner` to `RUNNERS[words[at]!]!` when `Object.hasOwn(RUNNERS, words[at] ?? "")`, otherwise `undefined`.
- Returns `undefined` if `runner` is missing or false.
- Sets `options` to `(from: number) => { for (; words[from]?.startsWith("-") && words[from] !== "--"; fr…`.
- Calls `options(at + 1)` (as `next`).
- **If** `runner.sub`:
  - Returns `undefined` if `!runner.sub.test(words[next] ?? "")`.
  - Updates `next = options(next + 1)`.
- Returns `next < words.length ? next : undefined`.

*Source: [guard.ts:272–279](../../../../packages/vibestack/src/guard.ts#L272-L279)*

### `takesValue(option, values, letters)`

Whether a wrapper's option takes the next word as its value, read as getopt reads it: a long option it names, or a cluster of short ones whose first letter that takes a value is its last, since one before that takes the rest of the cluster (`-uroot`).

*Accepts props `option` (`string`), `values`, and `letters`; returns `boolean`.*

If `option` starts with `"--"`, returns the result of `values.has(option)`, finds the index in `[...option.slice(1)]` ((letter) => letters.includes(letter)) (as `first`), and returns `first !== -1 && first === option.length - 2`.

*Source: [guard.ts:286–290](../../../../packages/vibestack/src/guard.ts#L286-L290)*

### `strip(words)`

A simple command as it runs, with what came off its front: a function header (`f() {`, `function f {`), leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `timeout 60`, package runners such as `uv run` and `npx`, keywords such as `then`, the number of `{` that open a group there and of `if`, `while` and `until` that open a compound command. `flock file -c script` is `sh -c script`.

*Takes `words` (`string[]`); returns `{ rest: string[]; header: boolean; braces: number; opens: number; }`.*

- Sets `at` to `0`.
- Sets `header` to `false`.
- Sets `braces` to `0`.
- Sets `opens` to `0`.
- Sets `last` to `""`.
- **If** `words[0]` is "function" and `words[1]` is not `undefined`:
  - Updates `header = true`.
  - Updates `at = words[1].endsWith("(){") ? 2 : words[2] === "()" ? 3 : 2`.
  - If `words[1].endsWith("(){")`, increments `braces`.
- **Otherwise:**
  - **If** `FUNCTION_HEADER.test(words[0] ?? "")`:
    - Updates `header = true`.
    - Updates `at = 1`.
    - If `words[0]!.endsWith("{")`, increments `braces`.
  - **Otherwise:**
    - **If** `FUNCTION_NAME.test(words[0] ?? "")` and `words[1]` is "()":
      - Updates `header = true`.
      - Updates `at = 2`.
- **For ; ; :**
  - **If** `/^[A-Za-z_]\w*=/.test(words[at] ?? "")`:
    - Increments `at`.
    - Skips to the next iteration.
  - Calls `unrun(words, at)` — The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`. (as `run`).
  - **If** `run` is present:
    - Updates `at = run`.
    - If `words[at + 1]` is "--" and `!words[at]!.startsWith("-")`, updates `words = [...words.slice(0, at + 1), ...words.slice(at + 2)]`.
    - If `/^[^@]+@[^/]*$/.test(words[at]!)`, updates `words = [...words.slice(0, at), words[at]!.replace(/@[^/]*$/, ""), …`.
    - Skips to the next iteration.
  - Calls `path.basename(words[at] ?? "")` (as `name`).
  - Sets `wrapper` to `WRAPPERS[name]!` when `Object.hasOwn(WRAPPERS, name)`, otherwise `undefined`.
  - If `wrapper` is missing or false, exits the loop.
  - Updates `last = name`.
  - If `name` is "{", increments `braces`.
  - If `/^(?:if|while|until)$/.test(name)`, increments `opens`.
  - **For at++; at < words.length; at++:**
    - Sets `word` to `words[at]`.
    - If `/^[A-Za-z_]\w*=/.test(word)`, skips to the next iteration.
    - If `wrapper.options` is missing or false or `word` does not start with `"-"`, exits the loop.
    - **If** `word` is "--":
      - Increments `at`.
      - Exits the loop.
    - If `takesValue(word, wrapper)`, increments `at`.
  - Updates `at += wrapper.positional ?? 0`.
- Calls `words.slice(at)` (as `rest`).
- If `last` is "flock" and `/^(?:-c|--command)$/.test(rest[0] ?? "")`, calls `rest.unshift("sh")`.
- If `rest[0]?.includes("/")`, updates `rest[0] = path.basename(rest[0])`.
- Returns `{ rest, header, braces, opens }`.

*Source: [guard.ts:302–344](../../../../packages/vibestack/src/guard.ts#L302-L344)*

### `simple(words)`

A simple command as it runs: a function header, leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `time -p`, and keywords such as `then` taken off, and a path verb (`/bin/rm`) by its name.

*Takes `words` (`string[]`); returns `string[]`.*

Returns `strip(words).rest`.

*Source: [guard.ts:347–349](../../../../packages/vibestack/src/guard.ts#L347-L349)*

### `topLevel(dir)`

The top of the git checkout a directory is in: the nearest directory at or above it holding `.git`.

*Takes `dir` (`string`); returns `string | undefined`.*

- **For let at = dir; ; at = path.dirname(at):**
  - Returns `at` if `statOf(path.join(at, ".git"))`.
  - Returns `undefined` if `path.dirname(at)` is `at`.

*Source: [guard.ts:352–357](../../../../packages/vibestack/src/guard.ts#L352-L357)*

### `expandWord(word, dir, here?)`

A word as the shell expands it where it can be sure of the value: a leading `$PWD` or `$(pwd)` is the directory it runs in, a leading `~` or `$HOME` the home directory, `$TMPDIR` or `$(mktemp …)` the temporary directory, `$(git rev-parse --show-toplevel)` the top of the checkout and `$CLAUDE_PROJECT_DIR` or `$FACTORY_PROJECT_DIR` the project the host runs the hook for; where `dir` is only a guess (`here` false), what depends on it is left as it is.

*Takes `word` (`string`), `dir` (`string`), and optional `here` (`boolean`); returns `string`.*

Returns `!here ? word .replace(/^(?:~|\$HOME|\$\{HOME\})(?=$|\/)/, () => os.homedir()) .replace(/^…`.

*Source: [guard.ts:365–373](../../../../packages/vibestack/src/guard.ts#L365-L373)*

### `resolveWord(dir, word)`

The file a word names, from the directory it is used in.

*Takes `dir` (`string`) and `word` (`string`).*

Returns the result of `path.resolve(dir, expandWord(word, dir))`.

*Source: [guard.ts:376](../../../../packages/vibestack/src/guard.ts#L376)*

### `valueLetters(values)`

The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.

*Takes `values` (`readonly string[]`); returns `string`.*

Returns the result of `values.filter((option) => /^-[a-zA-Z]$/.test(option)).map((option) => option[1]).join("…`.

*Source: [guard.ts:379](../../../../packages/vibestack/src/guard.ts#L379)*

### `clustered(word, letters)`

A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word.

*Takes `word` (`string`) and `letters` (`string`); returns `{ letter: string; attached: string; } | undefined`.*

Returns `undefined` if `!/^-[^-]/.test(word)`, finds the index in `[...word.slice(1)]` ((letter) => letters.includes(letter)) (as `at`), and returns `at === -1 ? undefined : { letter: word[at + 1]!, attached: word.slice(at + 2) }`.

*Source: [guard.ts:382–386](../../../../packages/vibestack/src/guard.ts#L382-L386)*

### `operands(args, values?)`

The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.

*Takes `args` (`string[]`) and optional `values` (`readonly string[]`); returns `string[]`.*

- Sets `out` to `[]`.
- Calls `valueLetters(values)` — The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`. (as `letters`).
- Sets `options` to `true`.
- **For let at = 0; at < args.length; at++:**
  - Sets `word` to `args[at]`.
  - **If** `options` and `word` is "--":
    - Updates `options = false`.
  - **Otherwise:**
    - **If** `options` and `word` starts with `"-"` and `word` is not "-":
      - If `values.includes(word)` or `clustered(word, letters)?.attached` is "", increments `at`.
    - **Otherwise:**
      - Appends `word` to `out`.
- Returns `out`.

*Source: [guard.ts:389–400](../../../../packages/vibestack/src/guard.ts#L389-L400)*

### `optionValue(args, short, long, values?)`

The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`.

*Takes `args` (`string[]`), `short` (`string | undefined`), `long` (`string`), and optional `values` (`readonly string[]`); returns `string | undefined`.*

- Calls `valueLetters(short ? [...values, short] : values)` — The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`. (as `letters`).
- **For let at = 0; at < args.length && args[at] …; at++:**
  - Sets `word` to `args[at]`.
  - Returns `args[at + 1]` if `word` is `long`.
  - If `word` starts with ``${long}=``, returns the result of `word.slice(long.length + 1)`.
  - Calls `clustered(word, letters)` — A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word. (as `option`).
  - Returns `option.attached || args[at + 1]` if `short` and `option?.letter` is `short[1]`.
  - If `values.includes(word)` or `option?.attached` is "", increments `at`.
- Returns `undefined`.

*Source: [guard.ts:403–414](../../../../packages/vibestack/src/guard.ts#L403-L414)*

### `shellScript(words)`

The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`.

*Takes `words` (`string[]`); returns `{ script: string; args: string[]; } | undefined`.*

- Returns `{ script: words.slice(1).join(" "), args: [] }` if `words[0]` is "eval".
- Returns `undefined` if `!SHELLS.test(words[0] ?? "")`.
- Sets `script` to `false`.
- **For let at = 1; at < words.length; at++:**
  - Sets `word` to `words[at]`.
  - Returns `script && words[at + 1] !== undefined ? { script: words[at + 1]!, args: words.slice(at + …` if `word` is "--" or `word` is "-".
  - Returns `script ? { script: word, args: words.slice(at + 1) } : undefined` if `!/^[-+]./.test(word)`.
  - **If** `word` starts with `"--"`:
    - If `word` is "--rcfile" or `word` is "--init-file", increments `at`.
    - Skips to the next iteration.
  - If `word.slice(1).includes("c")`, updates `script = true`.
  - If `/[oO]$/.test(word)`, increments `at`.
- Returns `undefined`.

*Source: [guard.ts:420–433](../../../../packages/vibestack/src/guard.ts#L420-L433)*

### `readsScript(words)`

Whether a shell reads its script from stdin: `bash`, `sh -s` or `bash -e`, with neither `-c` nor a script file.

*Takes `words` (`string[]`); returns `boolean`.*

- Returns `false` if `!SHELLS.test(words[0] ?? "")`.
- **For let at = 1; at < words.length; at++:**
  - Sets `word` to `words[at]`.
  - Returns `words[at + 1] === undefined` if `word` is "--" or `word` is "-".
  - Returns `false` if `!/^[-+]./.test(word)`.
  - **If** `word` starts with `"--"`:
    - If `word` is "--rcfile" or `word` is "--init-file", increments `at`.
    - Skips to the next iteration.
  - Returns `false` if `word.slice(1).includes("c")`.
  - Returns `true` if `word.slice(1).includes("s")`.
  - If `/[oO]$/.test(word)`, increments `at`.
- Returns `true`.

*Source: [guard.ts:436–448](../../../../packages/vibestack/src/guard.ts#L436-L448)*

### `positional(script, args)`

A `sh -c` script with its positional parameters in place: `$1`, `${2}`, `"$@"`, `$@` and `$*` are the words after its `$0`.

*Takes `script` (`string`) and `args` (`string[]`); returns `string`.*

Returns `script` if `args.length` is missing or false, calls `args.slice(1)` (as `params`), sets `escape` to `(word: string) => word.replace(/[\\"$`]/g, "\\$&")`, and returns the result of `script .replace(/"\$(?:@|\{@\})"/g, () => params.map((word) => `"${escape(word)}"`).joi…`.

*Source: [guard.ts:451–462](../../../../packages/vibestack/src/guard.ts#L451-L462)*

### `printed(words)`

What `echo` or `printf` prints for the shell it is piped into to run.

*Takes `words` (`string[] | undefined`); returns `string[]`.*

Returns `words?.[0] === "echo" || words?.[0] === "printf" ? [operands(words.slice(1)).join(" ")] :…`.

*Source: [guard.ts:465](../../../../packages/vibestack/src/guard.ts#L465)*

### `globPattern(pattern, flags?)`

A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself.

*Takes `pattern` (`string`) and optional `flags` (`string`); returns `RegExp`.*

- Sets `literal` to `(c: string) => c.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&")`.
- Sets `out` to `""`.
- **For let i = 0; i < pattern.length; i++:**
  - Sets `c` to `pattern[i]`.
  - Sets `close` to `pattern.indexOf("]", i + 2)` when `c` is "[", otherwise `-1`.
  - **If** `c` is "\\" and `i + 1` is below `pattern.length`:
    - Updates `out += literal(pattern[++i]!)`.
  - **Otherwise:**
    - **If** `c` is "*":
      - Updates `out += "[^]*"`.
    - **Otherwise:**
      - **If** `c` is "?":
        - Updates `out += "[^]"`.
      - **Otherwise:**
        - **If** `close` is not `-1`:
          - Updates `out += `[${pattern.slice(i + 1, close).replace(/^!/, "^").replaceA…`.
          - Updates `i = close`.
        - **Otherwise:**
          - Updates `out += literal(c)`.
- Returns `new RegExp(`^${out}$`, flags)`.

*Source: [guard.ts:468–481](../../../../packages/vibestack/src/guard.ts#L468-L481)*

### `braceRange(body)`

The values of a brace range such as `1..3` or `a..c`, none when it is not one.

*Takes `body` (`string`); returns `string[] | undefined`.*

- Calls `/^(-?\d+|[a-zA-Z])\.\.(-?\d+|[a-zA-Z])$/.exec(body)` (as `range`).
- Returns `undefined` if `range` is missing or false.
- Calls `/\d/.test(range[1]!)` (as `numeric`).
- Returns `undefined` if `numeric !== /\d/.test(range[2]!)`.
- Sets `from` to `Number(range[1])` when `numeric`, otherwise `range[1]!.charCodeAt(0)`.
- Sets `to` to `Number(range[2])` when `numeric`, otherwise `range[2]!.charCodeAt(0)`.
- Sets `step` to `1` when `from` is at most `to`, otherwise `-1`.
- Sets `out` to `[]`.
- **For let at = from; out.length < 256; at += step:**
  - Appends `numeric ? String(at) : String.fromCharCode(at)` to `out`.
  - If `at` is `to`, exits the loop.
- Returns `out`.

*Source: [guard.ts:484–493](../../../../packages/vibestack/src/guard.ts#L484-L493)*

### `expandBraces(word)`

A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.

*Takes `word` (`string`); returns `string[]`.*

- **For let i = 0; i < word.length; i++:**
  - **If** `word[i]` is "\\":
    - Increments `i`.
    - Skips to the next iteration.
  - If `word[i]` is not "{" or `word[i - 1]` is "$", skips to the next iteration.
  - Sets `depth` to `0`.
  - Sets `close` to `-1`.
  - Sets `commas` to `[]`.
  - **For let j = i; j < word.length && close === …; j++:**
    - **If** `word[j]` is "\\":
      - Increments `j`.
    - **Otherwise:**
      - **If** `word[j]` is "{":
        - Increments `depth`.
      - **Otherwise:**
        - **If** `word[j]` is "}" and `--depth` is `0`:
          - Updates `close = j`.
        - **Otherwise:**
          - If `word[j]` is "," and `depth` is `1`, appends `j` to `commas`.
  - Returns `[word]` if `close` is `-1`.
  - Calls `braceRange(word.slice(i + 1, close))` — The values of a brace range such as `1..3` or `a..c`, none when it is not one. (as `parts`).
  - If `commas.length`, updates `parts = [i, ...commas].map((from, n) => word.slice(from + 1, [...co…`.
  - If `parts` is missing or false, skips to the next iteration.
  - Calls `word.slice(0, i)` (as `before`).
  - Calls `word.slice(close + 1)` (as `after`).
  - Returns the result of `parts.flatMap((part) => expandBraces(before + part + after)).slice(0, 1024)`.
- Returns `[word]`.

*Source: [guard.ts:496–516](../../../../packages/vibestack/src/guard.ts#L496-L516)*

### `expandGlob(dir, word)`

The paths a word names once the shell expands its braces and glob, from the directory it is used in: the word itself when it has none or matches nothing.

*Takes `dir` (`string`) and `word` (`string`); returns `string[]`.*

Calls `expandBraces(word)` — A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is. (as `words`), then returns `words.length > 1 ? words.flatMap((one) => expandGlob(dir, one)) : globbed(dir, word)`.

*Source: [guard.ts:519–522](../../../../packages/vibestack/src/guard.ts#L519-L522)*

### `globbed(dir, word)`

The paths a word names once the shell expands its glob: the word itself when it has none or matches nothing.

*Takes `dir` (`string`) and `word` (`string`); returns `string[]`.*

- Returns `[word]` if `!/[*?[]/.test(word)`.
- Sets `join` to `(prefix: string, name: string) => prefix === "" || prefix.endsWith("/") ? prefix + …`.
- Sets `found` to `[word.startsWith("/") ? "/" : ""]`.
- **For each `part` in `word.split("/").filter(Boolean)`:**
  - **If** `!/[*?[]/.test(part)`:
    - Updates `found = found.map((prefix) => join(prefix, part))`.
    - Skips to the next iteration.
  - Calls `globPattern(part)` — A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself. (as `pattern`).
  - Updates `found = found.flatMap((prefix) => { let names: string[]; try { name…`.
- Returns `found.length ? found : [word]`.

*Source: [guard.ts:525–539](../../../../packages/vibestack/src/guard.ts#L525-L539)*

### `findPaths(words, dir, owned?)`

The files and directories a `find` acts on, as it prints them: what lies under each start path, kept by its `-name` and `-path` tests (all of those between two `-o`, by any such group), its `-type` and depth tests and outside what a `-prune` before an `-o` cuts off (a test `-prune` ends with no `-o` after it keeps what it matches); any other test is taken to keep everything. Ignored files are left out but for those the tools own, which `owned` asks for.

*Takes `words` (`string[]`), `dir` (`string`), and optional `owned` (`boolean`); returns `string[]`.*

- Sets `at` to `1`.
- **For /^-(?:[HLP]|O\d|D)$/.test(words[at] ?? ""):**
  - Updates `at += words[at] === "-D" ? 2 : 1`.
- Sets `roots` to `[]`.
- **For ; at < words.length && !/^[-!(]…; at++:**
  - Appends `words[at]!` to `roots`.
- Calls `words.slice(at)` (as `tests`).
- Finds the index in `tests` ((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word)) (as `action`).
- Sets `filters` to `tests` when `action` is `-1`, otherwise `tests.slice(0, action)`.
- Sets `branches` to `[[]]`.
- Sets `drops` to `[]`.
- Sets `prunes` to `[]`.
- Sets `type` to `undefined`.
- Sets `min` to `0`.
- Sets `max` to `Infinity`.
- **For let j = 0; j < filters.length; j++:**
  - Sets `word` to `filters[j]`.
  - Sets `value` to `filters[j + 1]`.
  - Sets `negated` to `filters[j - 1] === "!" || filters[j - 1] === "-not"`.
  - Calls `/^-(i?)(name|path|wholename)$/.exec(word)` (as `kind`).
  - **If** `/^-o(?:r)?$/.test(word)`:
    - Appends `[]` to `branches`.
    - Skips to the next iteration.
  - If `value` is missing, skips to the next iteration.
  - **If** `kind`:
    - Appends `{ whole: kind[2] !== "name", pattern: globPattern(value, ki…` to `(filters[j + 2] === "-prune" && /^-o(?:r)?$/.test(filters[j + 3] ?? "") ? prunes : negated ? drops : branches.at(-1)!)`.
  - **Otherwise:**
    - **If** `word` is "-type":
      - Updates `type = negated ? undefined : value`.
    - **Otherwise:**
      - **If** `word` is "-mindepth":
        - Updates `min = Number(value) || 0`.
      - **Otherwise:**
        - **If** `word` is "-maxdepth":
          - Updates `max = Number(value) >= 0 ? Number(value) : Infinity`.
        - **Otherwise:**
          - Skips to the next iteration.
  - Increments `j`.
- Calls `branches.filter((branch) => branch.length)` (as `keeps`).
- Returns the result of `(roots.length ? roots : ["."]).flatMap((root) => { const start = resolveWord(dir, root)…`.

*Source: [guard.ts:550–593](../../../../packages/vibestack/src/guard.ts#L550-L593)*

### `lsFiles(args, dir)`

The paths `git ls-files` lists from a directory, as git lists them past its own pathspec rules and from where it runs; none when git cannot.

*Takes `args` (`string[]`) and `dir` (`string`); returns `string[]`.*

- Calls `gitArgs(args, dir)` — git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments. (as `{ base, rest }`).
- Calls `rest.slice(1)` (as `options`).
- Calls `options.filter((word) => LS_FILES_SELECTION.test(word))` (as `selection`).
- Calls `operands(options, ["-x", "-X", "--exclude", "--exclude-from", "--exclude-per-directory"…` — The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too. (as `pathspecs`).
- Tries to returns the result of `execFileSync("git", ["-C", base, "ls-files", "-z", ...selection, "--", ...pathspecs], {…`; if that fails, returns `[]`.

*Source: [guard.ts:602–613](../../../../packages/vibestack/src/guard.ts#L602-L613)*

### `grepExpression(pattern, kind, flags)`

A grep or rg pattern as a regular expression that matches what it matches: basic (`grep`), extended (`-E`, `rg`, `-P`) or fixed (`-F`); undefined for one the guard cannot be sure it reads the same way, such as a character class or a GNU escape.

*Takes `pattern` (`string`), `kind` (`"basic" | "extended" | "perl" | "fixed"`), and `flags` (`string`); returns `RegExp | undefined`.*

- Returns `new RegExp(pattern.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&"), flags)` if `kind` is "fixed".
- Sets `out` to `""`.
- **For let i = 0; i < pattern.length; i++:**
  - Sets `c` to `pattern[i]`.
  - **If** `c` is "\\":
    - Sets `next` to `pattern[++i] ?? ""`.
    - **If** `/[.*[\]^$\\/-]/.test(next)`:
      - Updates `out += `\\${next}``.
    - **Otherwise:**
      - **If** `kind` is "basic" and `/[(){}]/.test(next)`:
        - Updates `out += next`.
      - **Otherwise:**
        - **If** `kind` is not "basic" and `/[(){}+?|]/.test(next)`:
          - Updates `out += `\\${next}``.
        - **Otherwise:**
          - **If** `kind` is "perl" and `/[dwsbDWSB]/.test(next)`:
            - Updates `out += `\\${next}``.
          - **Otherwise:**
            - Returns `undefined`.
  - **Otherwise:**
    - **If** `c` is "[":
      - Calls `pattern.indexOf("]", i + (pattern[i + 1] === "^" ? 3 : 2))` (as `close`).
      - Calls `pattern.slice(i, close + 1)` (as `body`).
      - Returns `undefined` if `close` is `-1` or `/\[:|\\/.test(body.slice(1))`.
      - Updates `out += body`.
      - Updates `i = close`.
    - **Otherwise:**
      - **If** `kind` is "basic" and `/[+?|(){}]/.test(c)`:
        - Updates `out += `\\${c}``.
      - **Otherwise:**
        - **If** `kind` is "basic" and `c` is "*" and `out` is "" or `out` is "^":
          - Updates `out += "\\*"`.
        - **Otherwise:**
          - Updates `out += c`.
- Tries to returns `new RegExp(out, flags)`; if that fails, returns `undefined`.

*Source: [guard.ts:623–646](../../../../packages/vibestack/src/guard.ts#L623-L646)*

### `grepTest([verb, ...args])`

The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate.

*Takes `[verb, ...args]` (`string[]`); returns `((line: string) => boolean) | undefined`.*

- Sets `patterns` to `[]`.
- Sets `letters` to `new Set<string>()`.
- Sets `longs` to `new Set<string>()`.
- Sets `valueLetters` to `"efmABCgtM"`.
- Sets `given` to `false`.
- **For let at = 0; at < args.length; at++:**
  - Sets `word` to `args[at]`.
  - If `word` is "--", exits the loop.
  - **If** `word` is "-e" or `word` is "--regexp":
    - Appends `args[++at] ?? ""` to `patterns`.
    - Updates `given = true`.
  - **Otherwise:**
    - **If** `word` starts with `"--regexp="`:
      - Appends `word.slice(9)` to `patterns`.
      - Updates `given = true`.
    - **Otherwise:**
      - **If** `word` is "-f" or `word` starts with `"--file"`:
        - Returns `undefined`.
      - **Otherwise:**
        - **If** `/^--[\w-]+$/.test(word)`:
          - Calls `longs.add(word)`.
          - If `GREP_VALUES.includes(word)`, increments `at`.
        - **Otherwise:**
          - **If** `/^-[a-zA-Z]+$/.test(word)`:
            - Finds the index in `[...word.slice(1)]` ((letter) => valueLetters.includes(letter)) (as `value`).
            - Returns `undefined` if `value` is not `-1` and `value` is not `word.length - 2`.
            - **For each `letter` in `word.slice(1)`:**
              - Calls `letters.add(letter)`.
            - **If** `value` is not `-1`:
              - **If** `word.at(-1)` is "e":
                - Appends `args[at + 1] ?? ""` to `patterns`.
                - Updates `given = true`.
              - **Otherwise:**
                - Returns `undefined` if `word.at(-1)` is "f".
              - Increments `at`.
- If `given` is missing or false, appends `operands(args, GREP_VALUES)[0] ?? ""` to `patterns`.
- Sets `has` to `(letter: string, long: string) => letters.has(letter) || longs.has(long)`.
- Returns `undefined` if `has("o", "--only-matching")` or `has("n", "--line-number")` or `has("b", "--byte-offset")` or `longs` already contains `"--pcre2"`.
- Sets `kind` to `"fixed"` when `has("F", "--fixed-strings")`, otherwise `has("P", "--perl-regexp") || verb === "rg" …`.
- Sets `insensitive` to `has("i", "--ignore-case") || (verb === "rg" && has("S", "--smart-case") && patterns…`.
- Calls `patterns.map((pattern) => grepExpression(pattern, kind, insensitive ? "i" : ""))` (as `expressions`).
- Returns `undefined` if `expressions.some((expression) => expression === undefined)`.
- Calls `has("x", "--line-regexp")` (as `whole`).
- Calls `has("w", "--word-regexp")` (as `word`).
- Calls `has("v", "--invert-match")` (as `invert`).
- Calls `expressions.map((expression) => whole ? new RegExp(`^(?:${expression!.source})$`, expre…` (as `tests`).
- Returns `(line) => tests.some((test) => test.test(line)) !== invert`.

*Source: [guard.ts:649–677](../../../../packages/vibestack/src/guard.ts#L649-L677)*

### `filtering(words)`

What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them.

*Takes `words` (`string[]`); returns `((fed: Printed) => Printed) | undefined`.*

- Sets `[verb = "", ...args]` to `words`.
- Sets `maybe` to `(fed: Printed): Printed => ({ ...fed, ordered: false, maybe: fed.maybe || fed.lines…`.
- **If** `verb` is "grep" or `verb` is "rg":
  - Calls `args.some((word) => /^-[a-zA-Z]*[ef]$/.test(word) || /^--(?:regexp|file)/.test(word))` (as `given`).
  - Returns `undefined` if `args.some((word) => /^-[a-zA-Z]*[lLc]/.test(word) || /^--(?:files|count)/.test(word))` or `operands(args, GREP_VALUES).length` exceeds `(given ? 0 : …`.
  - Calls `grepTest(words)` — The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate. (as `test`).
  - Returns `test ? (fed) => ({ ...fed, lines: fed.lines.filter(test) }) : maybe`.
- **If** `verb` is "head" or `verb` is "tail":
  - Returns `undefined` if `operands(args, ["-n", "-c", "--lines", "--bytes"]).length`.
  - Calls `args.some((word) => /^-[a-zA-Z]*c/.test(word) || word.startsWith("--bytes"))` (as `bytes`).
  - Sets `count` to `optionValue(args, "-n", "--lines", ["-c", "--bytes"]) ?? args.find((word) => /^-\d+…`.
  - Sets `take` to `(lines: string[]) => /^\d+$/.test(count) ? (verb === "head" ? lines.slice(0, Number…`.
  - Sets `lines` to `take(fed.lines)` when `fed.ordered` and `bytes` is missing or false, otherwise `undefined`.
  - Returns `lines ? { ...fed, lines } : maybe(fed)`.
- Returns `operands(args, ["-k", "-t", "-o", "-S", "-T", "--key", "--field-separator", "--output"]).…` if `verb` is "sort".
- Returns `operands(args).length ? undefined : (fed) => ({ ...fed, lines: [...fed.lines].reverse() })` if `verb` is "tac".
- Returns `operands(args).length ? undefined : (fed) => fed` if `verb` is "uniq" or `verb` is "cat".
- Returns `args.some(inPlace) || operands(args, ["-e", "-f", "--expression", "--file"]).length > (ar…` if `verb` is "sed".
- Returns `operands(args, ["-v", "-f", "-F", "--assign", "--file", "--field-separator"]).length > (a…` if `/^[gm]?awk$/.test(verb)`.
- Returns `operands(args, ["-b", "-c", "-f", "-d", "--bytes", "--characters", "--fields", "--delimit…` if `verb` is "cut".
- Returns `maybe` if `verb` is "tr".
- Returns `undefined`.

*Source: [guard.ts:685–710](../../../../packages/vibestack/src/guard.ts#L685-L710)*

### `printedLines(segment, depth?)`

The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints.

*Takes `segment` (`Segment | undefined`) and optional `depth` (`number`); returns `Printed`.*

- Sets `none` to `{ lines: [], ordered: false, maybe: false }`.
- Returns `none` if `segment` is missing or false or `depth` exceeds `16`.
- Sets `{ words, dir }` to `segment`.
- Sets `[verb, ...args]` to `words`.
- Calls `filtering(words)` — What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them. (as `filter`).
- If `filter`, returns the result of `filter(printedLines(segment.feeder, depth + 1))`.
- Returns `{ lines: operands(args), ordered: true, maybe: false }` if `verb` is "echo".
- Returns `{ lines: operands(args), ordered: false, maybe: false }` if `verb` is "ls".
- Returns `{ lines: operands(args).slice(1), ordered: true, maybe: false }` if `verb` is "printf".
- Returns `{ lines: findPaths(words, dir, true), ordered: false, maybe: false }` if `verb` is "find".
- Returns `gitArgs(args, dir).rest[0] === "ls-files" ? { lines: lsFiles(args, dir), ordered: true, m…` if `verb` is "git".
- **If** `verb` is "grep" or `verb` is "rg" and `args.some((word) => /^-[a-zA-Z]*[lL]/.test(word) || word === "--files-with-matches")`:
  - Calls `args.some((word) => /^-[a-zA-Z]*[ef]$/.test(word) || /^--(?:regexp|file)/.test(word))` (as `given`).
  - Returns `{ lines: operands(args, GREP_VALUES).slice(given ? 0 : 1), ordered: false, maybe: false }`.
- Returns `none`.

*Source: [guard.ts:719–736](../../../../packages/vibestack/src/guard.ts#L719-L736)*

### `produced(segment)`

The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on.

*Takes `segment` (`Segment | undefined`); returns `string[]`.*

- Calls `printedLines(segment)` — The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints. (as `{ lines, maybe }`).
- **If** `maybe`:
  - **For each `line` in `lines`:**
    - Calls `passedMaybe.add(resolveWord(segment!.dir, line))`.
- Returns `lines`.

*Source: [guard.ts:739–743](../../../../packages/vibestack/src/guard.ts#L739-L743)*

### `ownedUnder(dir)`

The ignored files under a directory that the tools own, as git lists them: it stops at an ignored directory, so only those that may be owned (`gen/`, `.spec-cache/`, `.studio/`) are opened, the directory itself when git lists it as `./` because it lies in one; none outside git.

*Takes `dir` (`string`); returns `string[]`.*

- Returns `[]` if `!statOf(dir, true)?.isDirectory()`.
- Sets `listed` to `undefined`.
- Tries to updates `listed = execFileSync("git", ["-C", dir, "ls-files", "-z", "--others…`; if that fails, returns `[]`.
- Returns the result of `listed.filter((entry) => OWNED_NAME.test(entry.replace(/\/$/, "")) || OWNED_NAME.test(e…`.

*Source: [guard.ts:750–761](../../../../packages/vibestack/src/guard.ts#L750-L761)*

### `xargs(words, feeder, dir)`

The command `xargs` runs, with the paths the command piped into it prints in place of its replace string or after its words.

*Takes `words` (`string[]`), `feeder` (`Segment | undefined`), and `dir` (`string`); returns `string[]`.*

- Sets `at` to `1`.
- Sets `replace` to `undefined`.
- **For ; words[at]?.startsWith("-"); at++:**
  - Sets `word` to `words[at]`.
  - **If** `word` is "--":
    - Increments `at`.
    - Exits the loop.
  - **If** `/^-[IJ]$/.test(word)`:
    - Updates `replace = words[at + 1]`.
  - **Otherwise:**
    - **If** `/^-[IJ]./.test(word)`:
      - Updates `replace = word.slice(2)`.
    - **Otherwise:**
      - **If** `word` is "-i" or `word` is "--replace":
        - Updates `replace = "{}"`.
      - **Otherwise:**
        - If `/^-i./.test(word)` or `word` starts with `"--replace="`, updates `replace = word.startsWith("--") ? word.slice(10) : word.slice(2)`.
  - If `XARGS_VALUES.includes(word)`, increments `at`.
- Sets `run` to `strip(words.slice(at)).rest`.
- Returns `run` if `feeder` is missing or false or `!touches(replace ? run.map((word) => word.replaceAll(replace, SENTINEL)) : [...run, SENTINEL], dir)`.
- Calls `produced(feeder)` — The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on. (as `given`).
- Returns `run` if `given.length` is missing or false.
- Returns `[...run, ...given]` if `replace` is missing or false.
- Returns the result of `run.flatMap((word) => word.includes(replace) ? given.map((file) => word.replaceAll(repl…`.

*Source: [guard.ts:767–784](../../../../packages/vibestack/src/guard.ts#L767-L784)*

### `findRuns(words, dir)`

What `find` runs on the files it acts on: an `rm` for `-delete`, and each `-exec` or `-ok` command with `{}` in place, once for each file when it ends in `;`.

*Takes `words` (`string[]`) and `dir` (`string`); returns `string[][]`.*

- Returns `[]` if `!words.some((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word))`.
- Sets `runs` to `[["rm", "--", ...findPaths(words, dir)]]` when `words.includes("-delete")`, otherwise `[]`.
- Sets `paths` to `undefined`.
- **For let at = 0; at < words.length; at++:**
  - If `!/^-(?:exec|execdir|ok|okdir)$/.test(words[at]!)`, skips to the next iteration.
  - Sets `end` to `at + 1`.
  - **For end < words.length && words[end] !== ";" && words[end] !== …:**
    - Increments `end`.
  - Sets `run` to `strip(words.slice(at + 1, end)).rest`.
  - Updates `at = end`.
  - **If** `!run.some((word) => word.includes("{}"))` or `!touches(run.map((word) => word.replaceAll("{}", SENTINEL)), dir)`:
    - Appends `run` to `runs`.
    - Skips to the next iteration.
  - Updates `paths ??= findPaths(words, dir, true)`.
  - **If** `words[end]` is "+" or `run.every((word) => !word.includes("{}") || word === "{}")`:
    - Appends `run.flatMap((word) => word.includes("{}") ? paths!.map((fil…` to `runs`.
  - **Otherwise:**
    - Appends `...paths.map((file) => run.map((word) => word.replaceAll("{…` to `runs`.
- Returns `runs`.

*Source: [guard.ts:787–803](../../../../packages/vibestack/src/guard.ts#L787-L803)*

### `runsOf(words, feeder, dir)`

The commands a segment runs: its own words, `xargs`'s command with the piped paths, and what `find` runs on what it finds.

*Takes `words` (`string[]`), `feeder` (`Segment | undefined`), and `dir` (`string`); returns `string[][]`.*

Returns `[xargs(words, feeder, dir)]` if `words[0]` is "xargs", returns `[words, ...findRuns(words, dir)]` if `words[0]` is "find", and returns `[words]`.

*Source: [guard.ts:806–810](../../../../packages/vibestack/src/guard.ts#L806-L810)*

### `moved([verb, ...args], place)`

The directory after a `cd`, `pushd` or `popd`, `lost` when it went where the guard cannot know, or the directories it may be in when its target is a variable the guard knows the values of; undefined when the command does not move.

*Takes `[verb, ...args]` (`string[]`) and `place` (`Place`); returns `{ dir: string; lost: Lost; } | undefined`.*

- Sets `unknown` to `{ dir: place.dir, lost: true }`.
- Returns `args.length ? unknown : place.stack.pop()` if `verb` is "popd".
- Returns `undefined` if `verb` is not "cd" and `verb` is not "pushd".
- Sets `at` to `0`.
- **For /^-[LPe@n]+$/.test(args[at] ?? ""):**
  - Returns `undefined` if `verb` is "pushd" and `args[at]!.includes("n")`.
  - Increments `at`.
- If `args[at]` is "--", increments `at`.
- Sets `target` to `args[at]`.
- **If** `verb` is "pushd":
  - Appends `{ dir: place.dir, lost: place.lost }` to `place.stack`.
  - Returns `unknown` if `target` is missing or `/^[+-]\d+$/.test(target)`.
- Returns `place.old === undefined ? undefined : { dir: place.old, lost: place.oldLost ?? false }` if `target` is "-".
- Sets `known` to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
- Calls `(target === undefined ? [os.homedir()] : putIn(target, known)).map((value) => expandWor…` (as `values`).
- Returns `unknown` if `values.some((value) => /[$`]/.test(value))`.
- Returns `values.length === 1 ? { dir: path.resolve(place.dir, values[0]!), lost: true } : unknown` if `place.lost` is `true` and `values.some((value) => !path.isAbsolute(value))`.
- Sets `from` to `place.lost` when `Array.isArray(place.lost)`, otherwise `[place.dir]`.
- Sets `dirs` to `[...new Set(values.flatMap((value) => path.isAbsolute(value) ? [path.resolve(value)…`.
- Returns `{ dir: dirs[0]!, lost: false }` if `dirs.length` is `1`.
- Returns `dirs.length <= 64 ? { dir: place.dir, lost: dirs } : unknown`.

*Source: [guard.ts:839–860](../../../../packages/vibestack/src/guard.ts#L839-L860)*

### `usedIn(word)`

The names of the variables a word uses.

*Takes `word` (`string`); returns `string[]`.*

Returns the result of `[...word.matchAll(VARIABLE)].map((match) => match[1] ?? match[2]!)`.

*Source: [guard.ts:866](../../../../packages/vibestack/src/guard.ts#L866)*

### `putIn(word, values)`

A word with the variables in `values` put in: a word for each value a variable holds, the word itself where it uses none of them.

*Takes `word` (`string`) and `values` (`Map<string, string[]>`); returns `string[]`.*

- Sets `out` to `[""]`.
- Sets `last` to `0`.
- **For each `match` in `word.matchAll(VARIABLE)`:**
  - Calls `values.get(match[1] ?? match[2]!)` (as `held`).
  - If `held` is missing or false, skips to the next iteration.
  - Calls `word.slice(last, match.index)` (as `before`).
  - Updates `out = out.flatMap((prefix) => held.map((value) => prefix + before…`.
  - Updates `last = match.index + match[0].length`.
- Returns the result of `out.map((prefix) => prefix + word.slice(last))`.

*Source: [guard.ts:869–879](../../../../packages/vibestack/src/guard.ts#L869-L879)*

### `substitutionBody(word)`

The command a word is wholly the output of: the body of the `$(…)` or backticks that make up the whole word.

*Takes `word` (`string`); returns `string | undefined`.*

If `word` starts with `"$("` and `word[2]` is not "(" and `endOfSubstitution(word, 1)` is `word.length - 1`, returns the result of `word.slice(2, -1)`, if `word.length` exceeds `1` and `word` starts with `"`"` and `endOfBackticks(word, 0)` is `word.length - 1`, returns the result of `word.slice(1, -1).replace(/\\([\\`$])/g, "$1")`, and returns `undefined`.

*Source: [guard.ts:882–886](../../../../packages/vibestack/src/guard.ts#L882-L886)*

### `printedBy(body, dir, depth)`

The paths the last command of a substitution's body prints, each from where it runs; none when the guard does not know what it prints.

*Takes `body` (`string`), `dir` (`string`), and `depth` (`number`); returns `string[]`.*

Returns `[]` if `depth` is at least `16`, calls `segments(body, dir, depth + 1).at(-1)` (as `last`), and returns `last ? produced(last).map((file) => resolveWord(last.dir, file)) : []`.

*Source: [guard.ts:889–893](../../../../packages/vibestack/src/guard.ts#L889-L893)*

### `touches(words, dir)`

Whether a command run on a stand-in path writes or deletes it, so the guard must list the real paths to judge it.

*Takes `words` (`string[]`) and `dir` (`string`); returns `boolean`.*

- Returns `false` if `touching` exceeds `3`.
- Sets `hit` to `(file: string | undefined) => file?.includes(SENTINEL) === true`.
- Sets `parts` to `[{ words, dir, writes: [], reads: [] }]`.
- Increments `touching`.
- **Runs with guaranteed cleanup:**
  - Returns `true` if `writesOf(parts).some(({ file }) => hit(file))` or `deletesOf(parts).some(({ file, to }) => hit(file) || hit(to))`.
  - Calls `shellScript(words)` — The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`. (as `script`).
  - Returns `script !== undefined && segments(positional(script.script, script.args), dir, 15).some((s…`.
  **Always afterwards:** decrements `touching`.

*Source: [guard.ts:902–914](../../../../packages/vibestack/src/guard.ts#L902-L914)*

### `interpreterScript(words)`

The inline program an interpreter runs: the value of `node -e`, `python3 -c`, `ruby -e`, `perl -e` or `deno eval`; `stdin` when it reads its program from stdin.

*Takes `words` (`string[]`); returns `string | undefined`.*

- Sets `verb` to `words[0] ?? ""`.
- Returns `undefined` if `!INTERPRETERS.test(verb)`.
- Returns `words[1] === "eval" ? words.slice(2).find((word) => !word.startsWith("-")) : undefined` if `verb` is "deno".
- Sets `flag` to `/^-[a-zA-Z]*c$/` when `verb` starts with `"python"`, otherwise `/^(?:-[a-zA-Z]*[eEp]|--eval|--print)$/`.
- **For let at = 1; at < words.length; at++:**
  - Sets `word` to `words[at]`.
  - Returns `words[at + 1]` if `flag.test(word)`.
  - Returns `"stdin"` if `word` is "-".
  - Returns `undefined` if `word` does not start with `"-"` or `word` is "-m" and `verb` starts with `"python"`.
  - If `PROGRAM_VALUES.some(([name, values]) => name.test(verb) && values.test(word))`, increments `at`.
- Returns `"stdin"`.

*Source: [guard.ts:929–942](../../../../packages/vibestack/src/guard.ts#L929-L942)*

### `segments(command, cwd, depth?)`

The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them.

*Takes `command` (`string`), `cwd` (`string`), and optional `depth` (`number`); returns `Segment[]`.*

- Sets `out` to `[]`.
- Sets `place` to `{ dir: cwd, lost: false, listDir: cwd, listLost: false, stack: [], vars: new Map() }`.
- Sets `words` to `[]`.
- Sets `writes` to `[]`.
- Sets `reads` to `[]`.
- Sets `stdin` to `[]`.
- Sets `word` to `""`.
- Sets `quoted` to `false`.
- Sets `redirect` to `false`.
- Sets `input` to `false`.
- Sets `hereString` to `false`.
- Sets `heredocs` to `[]`.
- Sets `reader` to `{}`.
- Sets `before` to `""`.
- Sets `feeder` to `undefined`.
- Sets `pendingFunction` to `false`.
- Sets `subshells` to `[]`.
- Sets `groups` to `[]`.
- Sets `cases` to `[]`.
- Sets `functions` to `[]`.
- Sets `inner` to `(body: string, dir = place.dir) => { if (depth < 16) out.push(...segments(body, dir…`.
- Sets `found` to `(from, to, backticks) => inner(backticks ? command.slice(from, to).replace(/\\([\\`…`.
- Sets `patterns` to `() => cases.at(-1)?.pattern === true`.
- Sets `endWord` to `() => { if (word !== "" || quoted) { if (hereString) { stdin.push(word); hereString…`.
- Sets `variants` to `(rest: string[], piped: boolean): { rest: string[]; writes: string[]; reads: string…`.
- Sets `assign` to `(all: string[], rest: string[], piped: boolean) => { const value = (text: string): …`.
- Sets `endSegment` to `(op: string) => { endWord(); redirect = false; input = false; hereString = false; c…`.
- **For let i = 0; i < command.length; i++:**
  - Sets `c` to `command[i]`.
  - **If** `c` is "\\" and `command[i + 1]` is "\n":
    - Increments `i`.
    - Skips to the next iteration.
  - **If** `c` is "\\" and `i + 1` is below `command.length`:
    - Updates `word += command[++i]`.
    - Skips to the next iteration.
  - **If** `c` is "#" and `word` is "" and `quoted` is missing or false:
    - Updates `i = endOfLine(command, i) - 1`.
    - Skips to the next iteration.
  - **If** `c` is "'" or `c` is '"':
    - Sets `close` to `endOfSingle(command, i)` when `c` is "'", otherwise `endOfDouble(command, i, found)`.
    - Calls `command.slice(i + 1, close)` (as `body`).
    - Updates `word += c === '"' ? body.replace(/\\([\n"\\$`])/g, (_, escaped: str…`.
    - Updates `quoted = true`.
    - Updates `i = close`.
    - Skips to the next iteration.
  - **If** `c` is "$" and `command[i + 1]` is "{":
    - Calls `endOfBraces(command, i)` — Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions. (as `close`).
    - Calls `substitutions(command, i + 2, close, found)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
    - Updates `word += command.slice(i, close + 1)`.
    - Updates `i = close`.
    - Skips to the next iteration.
  - **If** `c` is "`" or `c` is "$" and `command[i + 1]` is "(":
    - Sets `close` to `endOfBackticks(command, i)` when `c` is "`", otherwise `endOfSubstitution(command, i + 1)`.
    - **If** `c` is "`":
      - Calls `inner(command.slice(i + 1, close).replace(/\\([\\`$])/g, "$1"))`.
    - **Otherwise:**
      - **If** `command[i + 2]` is "(":
        - Calls `substitutions(command, i + 3, close - 1, found)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
      - **Otherwise:**
        - Calls `inner(command.slice(i + 2, close))`.
    - Updates `word += command.slice(i, close + 1)`.
    - Updates `i = close`.
    - Skips to the next iteration.
  - **If** `c === "<"` or `c === ">"` and `command[i + 1]` is "(" and `word` is "" and `quoted` is missing or false:
    - Calls `endOfSubstitution(command, i + 1)` — Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern. (as `close`).
    - Calls `inner(command.slice(i + 2, close))`.
    - **If** `redirect`:
      - Updates `redirect = false`.
    - **Otherwise:**
      - Updates `word = command.slice(i, close + 1)`.
      - Calls `endWord()`.
    - Updates `i = close`.
    - Skips to the next iteration.
  - **If** `c === "<"`:
    - **If** `command` starts with `"<<<", i`:
      - Calls `endWord()`.
      - Updates `hereString = true`.
      - Updates `i += 2`.
      - Skips to the next iteration.
    - **If** `command[i + 1] === "<"`:
      - Calls `endWord()`.
      - Calls `HEREDOC.exec(command.slice(i))` (as `tag`).
      - **If** `tag`:
        - Appends `{ tag: tag[2]!, quoted: tag[1] !== "", reader }` to `heredocs`.
        - Updates `i += tag[0].length - 1`.
      - Skips to the next iteration.
    - If `/^\d+$/.test(word)`, updates `word = ""`.
    - Calls `endWord()`.
    - **If** `command[i + 1]` is "&":
      - **For i++; /[\d-]/.test(command[i + 1] ?…; i++:**
      - Skips to the next iteration.
    - **If** `command[i + 1] === ">"`:
      - Increments `i`.
      - Updates `redirect = true`.
      - Skips to the next iteration.
    - Updates `input = true`.
    - Skips to the next iteration.
  - **If** `c === ">"`:
    - If `/^\d+$/.test(word)` or `word` is "&", updates `word = ""`.
    - Calls `endWord()`.
    - If `command[i + 1] === ">"` or `command[i + 1]` is "|", increments `i`.
    - **If** `command[i + 1]` is "&":
      - Increments `i`.
      - Calls `/^[ \t]*(?:\d+|-)(?=$|[\s;|&)<>])/.exec(command.slice(i + 1))` (as `dup`).
      - **If** `dup`:
        - Updates `i += dup[0].length`.
        - Skips to the next iteration.
    - Updates `redirect = true`.
    - Skips to the next iteration.
  - **If** `patterns()`:
    - **If** `c` is ")":
      - Calls `endWord()`.
      - **If** `patterns()`:
        - Updates `words = []`.
        - Updates `cases.at(-1)!.pattern = false`.
        - Skips to the next iteration.
    - **Otherwise:**
      - **If** `c` is "(" and `word` is "" and `quoted` is missing or false and `words.length` is missing or false:
        - Skips to the next iteration.
      - **Otherwise:**
        - **If** `c` is "|" or `c` is " " or `c` is "\t" or `c` is "\n":
          - Calls `endWord()`.
          - Skips to the next iteration.
  - **If** `c` is "\n" or `c` is ";" or `c` is "|" or `c` is "&" and `command[i + 1] !== ">"`:
    - Sets `op` to `c`.
    - **If** `c` is "&" or `c` is "|" or `c` is ";" and `command[i + 1]` is `c`:
      - Updates `op = c + c`.
      - Increments `i`.
    - **Otherwise:**
      - **If** `c` is "|" or `c` is ";" and `command[i + 1]` is "&":
        - Updates `op = c === ";" ? ";;" : "|&"`.
        - Increments `i`.
    - If `op` is ";;" and `command[i + 1]` is "&", increments `i`.
    - Calls `endSegment(op)`.
    - If `op` is ";;" and `cases.length`, updates `cases.at(-1)!.pattern = true`.
    - **If** `c` is "\n" and `heredocs.length`:
      - **For each `{ tag, quoted: literal, reade…` in `heredocs`:**
        - Sets `start` to `i + 1`.
        - Calls `endOfHeredoc(command, start, tag)` — Where the line after `at` that holds only `tag` ends: the end of a heredoc's body. (as `end`).
        - Calls `Math.max(start, command.lastIndexOf("\n", end - 1) + 1)` (as `last`).
        - Sets `stop` to `last` when `command.slice(last, end).replace(/^\t+/, "")` is `tag`, otherwise `end`.
        - **If** `shell.dir` is present:
          - Calls `inner(command.slice(start, stop), shell.dir)`.
        - **Otherwise:**
          - If `literal` is missing or false, calls `substitutions(command, start, stop, found, false)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
        - Calls `command.slice(start, stop)` (as `body`).
        - Sets `known` to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
        - Appends `...literal ? [body] : putIn(body, known).slice(0, 16)` to `shell.program?.scripts`.
        - Updates `i = end`.
      - Updates `heredocs = []`.
    - Skips to the next iteration.
  - **If** `c` is "(":
    - **If** `word` is not "" or `quoted`:
      - Calls `endOfSubstitution(command, i)` — Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern. (as `close`).
      - Calls `substitutions(command, i + 1, close, found)` — Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character..
      - Updates `word += command.slice(i, close + 1)`.
      - Updates `i = close`.
      - Skips to the next iteration.
    - **If** `command[i + 1]` is ")":
      - Updates `word = "()"`.
      - Increments `i`.
      - Skips to the next iteration.
    - Calls `endSegment("(")`.
    - Appends `{ ...place, stack: [...place.stack], vars: new Map(place.va…` to `subshells`.
    - Updates `place.listDir = place.dir`.
    - Updates `place.listLost = place.lost`.
    - Skips to the next iteration.
  - **If** `c` is ")" and `subshells.length`:
    - Calls `endSegment(")")`.
    - Calls `Object.assign(place, subshells.pop())`.
    - Skips to the next iteration.
  - **If** `c` is " " or `c` is "\t":
    - Calls `endWord()`.
    - Skips to the next iteration.
  - Updates `word += c`.
- Calls `endSegment("")`.
- Returns `out`.

*Source: [guard.ts:954–1188](../../../../packages/vibestack/src/guard.ts#L954-L1188)*

### `command(words)`

A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`.

*Takes `words` (`string[]`); returns `string[]`.*

- Sets `at` to `1` when `words[0]` is "corepack", otherwise `0`.
- Sets `runner` to `words[at] ?? ""`.
- **If** `/^(?:pnpm|npx|pnpx|npm|yarn|bun|bunx)$/.test(runner)`:
  - Sets `options` to `() => { for (; words[at]?.startsWith("-") && words[at] !== "--"; at++) if (RUNNER_V…`.
  - Increments `at`.
  - Calls `options()`.
  - If `words[at]` is "workspace", updates `at += 2`.
  - **If** `/^(?:exec|dlx|run|run-script|x)$/.test(words[at] ?? "")`:
    - Increments `at`.
    - Calls `options()`.
  - Returns `["spec", ...words.slice(at)]` if `words[at]` is "accept".
  - Returns `[words[at]!, ...words.slice(at + 2)]` if `words[at + 1]` is "--".
- Returns `["spec", ...words.slice(at + 2)]` if `words[at]` is "node" and `/(?:^|\/)spec\.[jt]s$/.test(words[at + 1] ?? "")`.
- Returns `["spec", ...words.slice(at + 1)]` if `/^spec\.[jt]s$/.test(words[at] ?? "")`.
- Returns the result of `words.slice(at)`.

*Source: [guard.ts:1198–1216](../../../../packages/vibestack/src/guard.ts#L1198-L1216)*

### `inPlace(word)`

Whether a sed or perl option edits its files in place: `-i`, `-i.bak`, `-pi`, `--in-place`, not perl's `-M…`, `-I…` or `-e`.

*Takes `word` (`string`); returns `boolean`.*

Returns `/^--in-place(?:=|$)/.test(word) || /^-(?![MIe])[a-zA-Z]*i/.test(word)`.

*Source: [guard.ts:1219](../../../../packages/vibestack/src/guard.ts#L1219)*

### `editedFiles(verb, args)`

The files `sed -i` or `perl -i` edits: its operands past its options, the values of sed's `-e`, `-f` and `-l` and of perl's `-e` and `-E` left out, as is the script or program file it is given without them; sed's `-i` at the end of a word takes a suffix as the next word, as BSD's `-i ''`, `-Ei ''` and `-i .bak` do, and perl reads `-0`, `-l` and `-i` with what is attached to them.

*Takes `verb` (`"sed" | "perl"`) and `args` (`string[]`); returns `string[]`.*

- Sets `operands` to `[]`.
- Sets `script` to `false`.
- Sets `options` to `true`.
- **For let at = 0; at < args.length; at++:**
  - Sets `word` to `args[at]`.
  - **If** `options` is missing or false or `word` is "-" or `word` does not start with `"-"`:
    - Appends `word` to `operands`.
    - If `verb` is "perl", updates `options = false`.
    - Skips to the next iteration.
  - **If** `word` is "--":
    - Updates `options = false`.
    - Skips to the next iteration.
  - **If** `word` starts with `"--"`:
    - Calls `word.split(/=(.*)/s)` (as `[long, attached]`).
    - **If** `/^--(?:expression|file)$/.test(long!)`:
      - Updates `script = true`.
      - If `attached` is missing, increments `at`.
    - **Otherwise:**
      - If `verb` is "sed" and `/^--line-length$/.test(long!)` and `attached` is missing, increments `at`.
    - Skips to the next iteration.
  - **For let i = 1; i < word.length; i++:**
    - Sets `letter` to `word[i]`.
    - Calls `word.slice(i + 1)` (as `rest`).
    - **If** `letter` is "i":
      - If `verb` is "sed" and `rest` is missing or false and `args[at + 1]` is "" or `args[at + 1]?.startsWith(".")`, increments `at`.
      - Exits the loop.
    - **If** `verb` is "perl" and `letter` is "0" or `letter` is "l":
      - Updates `i += (letter === "0" ? /^(?:x[\da-fA-F]*|[0-7]*)/ : /^[0-7]*/).e…`.
      - Skips to the next iteration.
    - If `verb` is "perl" and `/[IMmdDCxV]/.test(letter)`, exits the loop.
    - **If** `verb` is `"sed" ? /[efl]/.test(letter) : /[eE]/.test(letter)`:
      - If `letter` is not "l", updates `script = true`.
      - If `rest` is missing or false, increments `at`.
      - Exits the loop.
- Returns `script ? operands : operands.slice(1)`.

*Source: [guard.ts:1227–1249](../../../../packages/vibestack/src/guard.ts#L1227-L1249)*

### `copies(verb, args, dir)`

Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.

*Takes `verb` (`string`), `args` (`string[]`), and `dir` (`string`); returns `{ targets: string[]; sources: string[]; placed: string[]; whole?: string; }`.*

- Calls `operands(args, COPY_VALUES[verb]).flatMap((word) => expandGlob(dir, word))` (as `ops`).
- Returns `{ targets: ops, sources: [], placed: [] }` if `verb` is "install" and `args.some((word) => /^-[a-zA-Z]*d/.test(word) || word === "--directory")`.
- Sets `into` to `undefined` when `verb` is "rsync", otherwise `optionValue(args, "-t", "--target-directory", COPY_V…`.
- Sets `lone` to `verb === "ln" && !into && ops.length === 1`.
- Sets `destination` to `into ?? (lone ? "." : ops.length > 1 ? ops.at(-1) : undefined)`.
- Sets `sources` to `ops` when `into` or `lone`, otherwise `ops.slice(0, -1)`.
- Returns `{ targets: [], sources, placed: [] }` if `destination` is missing or `verb` is "rsync" and `/^[^/]*:/.test(destination)`.
- Sets `folder` to `into !== undefined || lone || destination.endsWith("/") || (!args.includes("-T") &&…`.
- Calls `sources.map((source) => folder ? path.join(destination, path.basename(source)) : destin…` (as `placed`).
- Returns `{ targets: [destination, ...(folder ? placed : [])], sources, placed, ...(folder ? {} : {…`.

*Source: [guard.ts:1261–1272](../../../../packages/vibestack/src/guard.ts#L1261-L1272)*

### `restores(args, base)`

The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision.

*Takes `args` (`string[]`) and `base` (`string`); returns `{ paths: string[]; from: "head" | "rev"; }`.*

- Sets `[sub, ...rest]` to `args`.
- Sets `head` to `(revision: string | undefined) => revision === undefined || /^(?:HEAD|@)$/.test(rev…`.
- **If** `sub` is "restore":
  - Returns `{ paths: [], from: "head" }` if `rest.some((word) => word === "--staged" || /^-[a-zA-Z]*S/.test(word))` and `!rest.some((word) => word === "--worktree" || /^-[a-zA-Z]*W/.test(…`.
  - Sets `values` to `["-s", "--source", "--pathspec-from-file", "--conflict"]`.
  - Returns `{ paths: operands(rest, values), from: head(optionValue(rest, "-s", "--source", values)) }`.
- Calls `rest.indexOf("--")` (as `dashes`).
- Returns `{ paths: rest.slice(dashes + 1), from: head(operands(rest.slice(0, dashes), ["-b", "-B", …` if `dashes` is not `-1`.
- Returns `{ paths: [], from: "head" }` if `rest.some((word) => /^-[bB]$|^--orphan$/.test(word))`.
- Calls `operands(rest, ["--conflict", "--pathspec-from-file"])` — The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too. (as `ops`).
- Returns `{ paths: ops.slice(1), from: head(ops[0]) }` if `ops.length` exceeds `1`.
- Returns `{ paths: ops.filter((word) => fs.existsSync(resolveWord(base, word))), from: "head" }`.

*Source: [guard.ts:1275–1289](../../../../packages/vibestack/src/guard.ts#L1275-L1289)*

### `patched(file, strip)`

The files a diff changes: the names in its `---`/`+++` headers, git's `diff --git` and `rename to` lines, with `strip` leading parts taken off (`a/` and `b/` when it is not given).

*Takes `file` (`string`) and `strip` (`string | undefined`); returns `string[]`.*

- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(file, "utf8")`; if that fails, returns `[]`.
- Calls `[...text.matchAll(/^--- (\S+).*\n\+\+\+ (\S+)|^diff --git (\S+) (\S+)|^(?:rename|copy) …` (as `names`).
- Returns the result of `names.map((name) => name.split("/").slice(strip === undefined ? (/^[ab]\//.test(name) ?…`.

*Source: [guard.ts:1303–1308](../../../../packages/vibestack/src/guard.ts#L1303-L1308)*

### `verbWrites([verb = "", ...args], dir, reads?)`

The files one command writes, not counting its redirections: `tee`, `sed -i`, `cp`, `mv`, `dd`, `touch`, `patch`, `awk -i inplace`, `git checkout`, `git apply` and the like; `reads` is what its `<` redirections read.

*Takes `[verb = "", ...args]` (`string[]`), `dir` (`string`), and optional `reads` (`string[]`); returns `Write[]`.*

- Sets `files` to `(list: (string | undefined)[], base = dir) => list.filter((word): word is string =>…`.
- Sets `expanded` to `(list: string[], base = dir) => files(list.flatMap((word) => expandGlob(base, word)…`.
- If `verb` is "tee" or `verb` is "sponge", returns the result of `expanded(operands(args))`.
- Returns `args.some(inPlace) ? expanded(editedFiles(verb, args)) : []` if `verb` is "sed" or `verb` is "perl".
- If `Object.hasOwn(COPY_VALUES, verb)`, returns the result of `placing(verb, args, dir)` — What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory..
- If `verb` is "dd", returns the result of `expanded(args.filter((word) => word.startsWith("of=")).map((word) => word.slice(3)))`.
- If `verb` is "truncate", returns the result of `expanded(operands(args, ["-s", "-r", "--size", "--reference"]))`.
- If `verb` is "touch", returns the result of `expanded(operands(args, ["-r", "-t", "-d", "--reference", "--date"]))`.
- **If** `verb` is "patch":
  - Calls `optionValue(args, "-d", "--directory", PATCH_VALUES)` — The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`. (as `base`).
  - Sets `at` to `dir` when `base` is missing, otherwise `resolveWord(dir, base)`.
  - Calls `operands(args, PATCH_VALUES)` — The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too. (as `ops`).
  - Sets `given` to `optionValue(args, "-i", "--input", PATCH_VALUES) ?? ops[1]`.
  - Sets `diff` to `reads.at(-1) && resolveWord(dir, reads.at(-1)!)` when `given` is missing, otherwise `resolveWord…`.
  - Sets `targets` to `[ops[0]]` when `ops[0]` is not `undefined`, otherwise `diff ? patched(diff, optionValue(args, "-p", "--s…`.
  - Returns the result of `files([...targets, optionValue(args, "-o", "--output", PATCH_VALUES)], at)`.
- **If** `verb` is "awk" or `verb` is "gawk":
  - Calls `args.some((word, at) => word === "-iinplace" || word === "--include=inplace" || ((word …` (as `inplace`).
  - Returns `[]` if `inplace` is missing or false.
  - Sets `program` to `0` when `args.some((word) => /^-[fe]|^--(?:file|source)/.test(word))`, otherwise `1`.
  - Returns the result of `expanded(operands(args, ["-v", "-f", "-e", "-i", "-F", "--assign", "--file", "--source"…`.
- If `verb` is "chmod" or `verb` is "chown" or `verb` is "chgrp", returns the result of `expanded(args.filter((word) => !/^-[RfvchHLP]+$|^--/.test(word)).slice(1)).map((write) …`.
- **If** `verb` is "git":
  - Calls `gitArgs(args, dir)` — git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments. (as `{ base, rest }`).
  - Returns `dryRun(rest) ? [] : placing("mv", rest.slice(1), base)` if `rest[0]` is "mv".
  - **If** `rest[0]` is "apply":
    - Calls `rest.slice(1)` (as `options`).
    - Returns `[]` if `options.some((word) => /^--(?:check|stat|numstat|summary|cached)$/.test(word))` and `!options.includes("--apply")`.
    - Sets `values` to `["-C", "--exclude", "--include", "--whitespace", "--build-fake-ancestor"]`.
    - Calls `operands(options, values).map((word) => resolveWord(base, word))` (as `diffs`).
    - Sets `strip` to `optionValue(options, "-p", "--strip", values) ?? "1"`.
    - Sets `root` to `optionValue(options, undefined, "--directory", values) ?? ""`.
    - Calls `(diffs.length ? diffs : reads.map((word) => resolveWord(dir, word))).flatMap((diff) => …` (as `names`).
    - Returns the result of `files(names, projectOf(path.join(base, "-")) ?? base)`.
  - Returns `[]` if `rest[0]` is not "checkout" and `rest[0]` is not "restore".
  - Calls `restores(rest, base)` — The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision. (as `{ paths, from }`).
  - Calls `files(paths, base)` (as `named`).
  - Sets `under` to `from === "rev" ? named.flatMap(({ file }) => filesUnder(file, base).map((inside) =>…`.
  - Returns the result of `[...named, ...under].map((write) => ({ ...write, restore: from }))`.
- Returns `[]`.

*Source: [guard.ts:1311–1355](../../../../packages/vibestack/src/guard.ts#L1311-L1355)*

### `placing(verb, args, dir)`

What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory.

*Takes `verb` (`string`), `args` (`string[]`), and `dir` (`string`); returns `Write[]`.*

- Calls `copies(verb, args, dir)` — Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes. (as `{ targets, sources, placed, whole }`).
- Sets `moves` to `verb === "mv" || verb === "ln"`.
- Sets `symbolic` to `verb === "ln" && args.some((word) => word === "--symbolic" || /^-[a-zA-Z]*s/.test(w…`.
- Sets `markdown` to `(source: string | undefined, target: string) => { if (source === undefined) return …`.
- Returns the result of `targets.map((word) => { const file = resolveWord(dir, word); const at = placed.indexOf(…`.

*Source: [guard.ts:1366–1383](../../../../packages/vibestack/src/guard.ts#L1366-L1383)*

### `ignoredByGit(file)`

Whether git ignores this path, as the build output a package is published from is: asked of the nearest directory above it that exists, once a decision.

*Takes `file` (`string`); returns `boolean`.*

- Calls `ignoredPaths.get(file)` (as `known`).
- Returns `known` if `known` is present.
- Calls `gitIgnores(file)` — Whether git ignores this path, asked of the nearest directory above it that exists. (as `ignored`).
- Saves `file` in `ignoredPaths`.
- Returns `ignored`.

*Source: [guard.ts:1389–1395](../../../../packages/vibestack/src/guard.ts#L1389-L1395)*

### `gitIgnores(file)`

Whether git ignores this path, asked of the nearest directory above it that exists.

*Takes `file` (`string`); returns `boolean`.*

- Calls `path.dirname(file)` (as `dir`).
- **For !statOf(dir, true)?.isDirectory() && path.dirname(dir) !== …:**
  - Updates `dir = path.dirname(dir)`.
- **Tries the following:**
  - Calls `execFileSync("git", ["-C", dir, "check-ignore", "-q", "--", path.relative(dir, file)], …`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [guard.ts:1398–1407](../../../../packages/vibestack/src/guard.ts#L1398-L1407)*

### `dryRun(args)`

Whether a `git mv` only says what it would do.

*Takes `args` (`string[]`); returns `boolean`.*

Returns the result of `args.slice(1).some((word) => word === "--dry-run" || /^-[a-zA-Z]*n/.test(word))`.

*Source: [guard.ts:1410](../../../../packages/vibestack/src/guard.ts#L1410)*

### `gitArgs(args, dir)`

git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.

*Takes `args` (`string[]`) and `dir` (`string`); returns `{ base: string; rest: string[]; }`.*

- Sets `base` to `dir`.
- Sets `at` to `0`.
- **For ; args[at]?.startsWith("-"); at++:**
  - **If** `args[at]` is "-C" and `args[at + 1]`:
    - Updates `base = resolveWord(base, args[++at]!)`.
  - **Otherwise:**
    - If `args[at]` is "-c", increments `at`.
- Returns `{ base, rest: args.slice(at) }`.

*Source: [guard.ts:1413–1420](../../../../packages/vibestack/src/guard.ts#L1413-L1420)*

### `placesOf(segment)`

A segment once in each directory a `cd` through a variable may have left it in.

*Takes `segment` (`Segment`); returns `Segment[]`.*

Returns `Array.isArray(segment.lost) ? segment.lost.map((dir) => ({ ...segment, dir, lost: false }…`.

*Source: [guard.ts:1423](../../../../packages/vibestack/src/guard.ts#L1423)*

### `writesOf(parts)`

The files a list of segments writes: redirect targets and what each command writes, each resolved where it runs.

*Takes `parts` (`Segment[]`); returns `Write[]`.*

Returns the result of `parts.flatMap(placesOf).flatMap(({ words, dir, writes, reads, lost }) => [...writes.fil…`.

*Source: [guard.ts:1426–1429](../../../../packages/vibestack/src/guard.ts#L1426-L1429)*

### `shellWrites(line, cwd)`

The files a shell command line writes: redirect targets, and the operands of `tee`, `sed -i`, `cp`, `mv` and the other commands that write, each resolved where it runs.

*Takes `line` (`string`) and `cwd` (`string`); returns `string[]`.*

Returns the result of `writesOf(segments(line, cwd)).filter(({ mode }) => !mode).map(({ file }) => file)`.

*Source: [guard.ts:1432–1434](../../../../packages/vibestack/src/guard.ts#L1432-L1434)*

### `cleaned(args, base)`

What `git clean -f` takes away, as git lists it past each `-e` pattern: untracked files, and under `-x` or `-X` the ignored ones, an ignored directory as itself rather than every file in it; the pathspecs themselves when git cannot list them.

*Takes `args` (`string[]`) and `base` (`string`); returns `Removal[]`.*

- Calls `args.filter((word) => /^-[a-zA-Z]+$/.test(word)).join("")` (as `flags`).
- Returns `[]` if `!(/f/.test(flags) || args.includes("--force"))` or `/n/.test(flags)` or `args.includes("--dry-run")`.
- Calls `operands(args, ["-e", "--exclude"])` — The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too. (as `pathspecs`).
- Calls `args.flatMap((word, at) => word === "-e" || word === "--exclude" ? [args[at + 1]] : wor…` (as `excludes`).
- Sets `list` to `(...options: string[]) => execFileSync("git", ["-C", base, "ls-files", "-z", "--oth…`.
- **Tries the following:**
  - If `/X/.test(flags)`, returns the result of `list("--ignored", "--exclude-standard", "--directory", ...excludes)`.
  - Calls `list("--exclude-standard", ...excludes)` (as `untracked`).
  - Returns `/x/.test(flags) ? [...list("--directory", ...excludes), ...untracked] : untracked`.
  **On failure:**
    - Returns the result of `(pathspecs.length ? pathspecs : ["."]).map((target) => ({ file: resolveWord(base, targe…`.

*Source: [guard.ts:1446–1461](../../../../packages/vibestack/src/guard.ts#L1446-L1461)*

### `deletesOf(parts)`

What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes.

*Takes `parts` (`Segment[]`); returns `Removal[]`.*

Returns the result of `parts.flatMap(placesOf).flatMap(({ words: [verb, ...rest], dir, lost }): Removal[] => {…`.

*Source: [guard.ts:1464–1482](../../../../packages/vibestack/src/guard.ts#L1464-L1482)*

### `shellDeletes(line, cwd)`

The files a shell command line deletes: the operands of `rm`, `git rm`, `unlink` and `find -delete`, and what `git clean -f` and `mv` take away, each resolved where it runs.

*Takes `line` (`string`) and `cwd` (`string`); returns `string[]`.*

Returns the result of `deletesOf(segments(line, cwd)).map(({ file }) => file)`.

*Source: [guard.ts:1485–1487](../../../../packages/vibestack/src/guard.ts#L1485-L1487)*

### `removesTest(file)`

The reason deleting this file needs the user's word, if it does: it is recorded evidence or a test in a project.

*Takes `file` (`string`); returns `string | undefined`.*

- Returns `EVIDENCE_REASON` if `EVIDENCE.test(file)`.
- Returns `undefined` if `!TEST_FILE.test(file)` or `BUILT.test(file)`.
- Calls `projectOf(file)` — The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root. (as `root`).
- Sets `inProject` to `root && path.relative(root, file)`.
- Returns `inProject && !inProject.startsWith("..") && !inProject.split(path.sep).includes("node_mod…`.

*Source: [guard.ts:1510–1516](../../../../packages/vibestack/src/guard.ts#L1510-L1516)*

### `walk(dir, limit?)`

Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read.

*Takes `dir` (`string`) and optional `limit` (`number`); returns `string[]`.*

- Sets `found` to `[]`.
- **For const queue = [dir]; queue.length && found.length …; :**
  - Calls `queue.shift()` (as `at`).
  - If `!statOf(at, true)?.isDirectory()`, skips to the next iteration.
  - Sets `entries` to `undefined`.
  - Tries to updates `entries = fs.readdirSync(at, { withFileTypes: true })`; if that fails, skips to the next iteration.
  - **For each `entry` in `entries`:**
    - If `entry.name` is "node_modules" or `entry.name` is ".git", skips to the next iteration.
    - Appends `path.join(at, entry.name)` to `(entry.isDirectory() ? queue : found)`.
- Returns `found`.

*Source: [guard.ts:1519–1532](../../../../packages/vibestack/src/guard.ts#L1519-L1532)*

### `filesUnder(dir, cwd, ignored?)`

The files a recursive delete of this directory takes with it, as git lists them (tracked and untracked, and ignored too when `ignored` is set) or a walk finds them, past `node_modules`; none for a linked worktree removed from outside it.

*Takes `dir` (`string`), `cwd` (`string`), and optional `ignored` (`boolean`); returns `string[]`.*

- Returns `[]` if `!statOf(dir)?.isDirectory()` or `dir.split(path.sep).includes("node_modules")`.
- Returns `[]` if `statOf(path.join(dir, ".git"))?.isFile()` and `path.relative(dir, cwd).startsWith("..")`.
- **Tries the following:**
  - Calls `execFileSync("git", ["-C", dir, "ls-files", "-z", "--cached", "--others", ignored ? "--…` (as `listed`).
  - Returns the result of `listed.split("\0").filter(Boolean).map((file) => path.join(dir, file))`.
  **On failure:**
    - Returns the result of `walk(dir)` — Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read..

*Source: [guard.ts:1538–1547](../../../../packages/vibestack/src/guard.ts#L1538-L1547)*

### `filesUnderAll(dirs, cwd)`

The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there.

*Takes `dirs` (`string[]`) and `cwd` (`string`); returns `Map<string, string[]>`.*

- Sets `out` to `new Map<string, string[]>()`.
- Sets `checkouts` to `new Map<string, string[]>()`.
- **For each `dir` in `new Set(dirs)`:**
  - **If** `!statOf(dir)?.isDirectory()` or `dir.split(path.sep).includes("node_modules")`:
    - Saves `dir` in `out`.
    - Skips to the next iteration.
  - Sets `root` to `undefined` when `statOf(path.join(dir, ".git"))`, otherwise `topLevel(path.dirname(dir))`.
  - **If** `root` is missing:
    - Saves `dir` in `out`.
  - **Otherwise:**
    - Saves `root` in `checkouts`.
- **For each `[root, group]` in `checkouts`:**
  - **For let at = 0; at < group.length; at += 200:**
    - Calls `group.slice(at, at + 200)` (as `chunk`).
    - Sets `listed` to `undefined`.
    - **Tries the following:**
      - Updates `listed = execFileSync("git", ["--literal-pathspecs", "-C", root, "ls…`.
      **On failure:**
        - **For each `dir` in `chunk`:**
          - Saves `dir` in `out`.
        - Skips to the next iteration.
    - **For each `dir` in `chunk`:**
      - Saves `dir` in `out`.
- Returns `out`.

*Source: [guard.ts:1554–1577](../../../../packages/vibestack/src/guard.ts#L1554-L1577)*

### `hookFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Calls `file.split(/[\\/]/)` (as `parts`), calls `parts.slice(-2)` (as `[folder, name]`), and returns `(name === "vibestack-hook" && parts.some((part) => part.endsWith(".git"))) || HOOK_FILES.…`.

*Source: [guard.ts:1581–1585](../../../../packages/vibestack/src/guard.ts#L1581-L1585)*

### `holdsHook(dir, cwd)`

Whether removing this directory takes a hook file of the project the call runs in with it: the folder of the agent settings, the git directory holding the launcher, or the project holding either; not another checkout, such as a linked worktree, removed from outside it.

*Takes `dir` (`string`) and `cwd` (`string`); returns `boolean`.*

Returns `!(statOf(path.join(dir, ".git")) && path.relative(dir, cwd).startsWith("..")) && [...HOOK…`.

*Source: [guard.ts:1592–1593](../../../../packages/vibestack/src/guard.ts#L1592-L1593)*

### `configOff(args)`

Whether a `git config` call switches the hook off: it sets `vibestack.worktreeHook` to something other than true, or removes the config hook.

*Takes `args` (`string[]`); returns `boolean`.*

- Returns `false` if `args[0]` is not "config".
- Finds the index in `args` ((word) => /^vibestack\.worktreehook$/i.test(word) || /^hook…) (as `at`).
- Returns `false` if `at` is `-1` or `args.some((word) => /^(?:--get|--get-all|--get-regexp|-l|--list|get|list)$/.test(word))`.
- Returns `!args.some((word) => /^(?:--unset|--unset-all|unset)$/.test(word)) && !/^(?:true|yes|on|1…` if `/^vibestack\./i.test(args[at]!)`.
- Returns `true`.

*Source: [guard.ts:1596–1602](../../../../packages/vibestack/src/guard.ts#L1596-L1602)*

### `turnsGuardOff(file, call)`

Whether a Write or Edit of an agent hook file takes the guard out or turns every hook off.

*Takes `file` (`string`) and `call` (`ToolCall`); returns `boolean`.*

- Returns `true` if `path.basename(file)` is "vibestack-hook".
- Sets `markers` to `["pre-tool", "PreToolUse"]`.
- Sets `drops` to `(before: string, after: string) => after.includes("disableAllHooks") || markers.som…`.
- **If** `call.content` is present:
  - Sets `before` to `undefined`.
  - Tries to updates `before = fs.readFileSync(file, "utf8")`; if that fails, updates `before = ""`.
  - Returns the result of `drops(before, call.content)`.
- Returns `call.edits ? call.edits.some(({ oldString, newString }) => drops(oldString, newString)) :…`.

*Source: [guard.ts:1605–1615](../../../../packages/vibestack/src/guard.ts#L1605-L1615)*

### `isEslintConfig(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `ESLINT_CONFIG.test(file) && !file.split(/[\\/]/).includes("node_modules")`.

*Source: [guard.ts:1620](../../../../packages/vibestack/src/guard.ts#L1620)*

### `isPolyglotLintConfig(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `POLYGLOT_LINT_CONFIG.test(file) && !file.split(/[\\/]/).includes("node_modules")`.

*Source: [guard.ts:1621](../../../../packages/vibestack/src/guard.ts#L1621)*

### `isAnyLintConfig(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `isEslintConfig(file) || isPolyglotLintConfig(file)`.

*Source: [guard.ts:1622](../../../../packages/vibestack/src/guard.ts#L1622)*

### `LINT_REASON(what)`

*Takes `what` (`string`); returns `string`.*

Returns ``This loosens the lint: ${what}. Only the user may loosen the lint: fix what it reports i…`.

*Source: [guard.ts:1623](../../../../packages/vibestack/src/guard.ts#L1623)*

### `uncommented(text)`

A config's text with its comments blanked out and its strings, templates and code kept where they were.

*Takes `text` (`string`); returns `string`.*

- Sets `out` to `""`.
- **For let i = 0; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is "/" and `text[i + 1]` is "/" or `text[i + 1]` is "*":
    - Sets `end` to `endOfLine(text, i)` when `text[i + 1]` is "/", otherwise `(text.indexOf("*/", i + 2) + 1 || text.l…`.
    - Updates `out += text.slice(i, Math.min(end, text.length)).replace(/[^\n]/g,…`.
    - Updates `i = Math.min(end, text.length) - 1`.
  - **Otherwise:**
    - **If** `ch` is '"' or `ch` is "'" or `ch` is "`":
      - Sets `end` to `i + 1`.
      - **For end < text.length && text[end] !== ch && (ch === "`" || tex…:**
        - Updates `end += text[end] === "\\" ? 2 : 1`.
      - Updates `out += text.slice(i, end + 1)`.
      - Updates `i = end`.
    - **Otherwise:**
      - Updates `out += ch`.
- Returns `out`.

*Source: [guard.ts:1627–1643](../../../../packages/vibestack/src/guard.ts#L1627-L1643)*

### `literalAt(text, at)`

The array or object literal that opens at `at`, through its matching bracket, strings skipped.

*Takes `text` (`string`) and `at` (`number`); returns `string`.*

- Sets `depth` to `0`.
- **For let i = at; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"' or `ch` is "'" or `ch` is "`":
    - **For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:**
  - **Otherwise:**
    - **If** `ch` is "[" or `ch` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - If `ch` is "]" or `ch` is "}" and `--depth` is `0`, returns the result of `text.slice(at, i + 1)`.
- Returns the result of `text.slice(at)`.

*Source: [guard.ts:1646–1656](../../../../packages/vibestack/src/guard.ts#L1646-L1656)*

### `literalsOf(text, name)`

The literals a config gives an option of this name, or a variable of this name it reads, directly or through a `const` it names, each once.

*Takes `text` (`string`) and `name` (`string`); returns `string[]`.*

- Sets `found` to `new Map<number, string>()`.
- Sets `take` to `(at: number) => { if (!found.has(at)) found.set(at, literalAt(text, at)); }`.
- Calls `new RegExp(String.raw`(?<![\w$.])${name}\b(?!\s*(?::|=(?!=)))`).test(text)` (as `read`).
- Sets `typed` to `String.raw`(?:(?<=\b(?:const|let|var)\s+${name})${ANNOTATION})?``.
- Sets `pattern` to `name === "ignores" ? String.raw`\b(?:ignores${typed}\s*(:|=(?!=))|globalIgnores\s*\…`.
- **For each `match` in `text.matchAll(new RegExp(`${pattern}(?:([[{])|([A-Za-z_$][\…`:**
  - If `match[1] === "="` and `read` is missing or false, skips to the next iteration.
  - **If** `match[2]`:
    - Calls `take(match.index + match[0].length - 1)`.
  - **Otherwise:**
    - **For each `decl` in `text.matchAll(new RegExp(String.raw`\b(?:const|let|var)\s+$…`:**
      - Calls `take(decl.index + decl[0].length - 1)`.
- Returns `[...found.values()]`.

*Source: [guard.ts:1662–1674](../../../../packages/vibestack/src/guard.ts#L1662-L1674)*

### `strings(literal)`

*Takes `literal` (`string`); returns `string[]`.*

Returns the result of `[...literal.matchAll(STRING)].map((match) => match[2]!)`.

*Source: [guard.ts:1679](../../../../packages/vibestack/src/guard.ts#L1679)*

### `openers(text, positions)`

Where each bracket that encloses a position opens, for the positions asked about, strings skipped.

*Takes `text` (`string`) and `positions` (`number[]`); returns `Map<number, number[]>`.*

- Sets `out` to `new Map<number, number[]>()`.
- Sets `wanted` to `new Set(positions)`.
- Sets `stack` to `[]`.
- **For let i = 0; i < text.length; i++:**
  - If `wanted` already contains `i`, saves `i` in `out`.
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"' or `ch` is "'" or `ch` is "`":
    - **For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:**
  - **Otherwise:**
    - **If** `ch` is "[" or `ch` is "{" or `ch` is "(":
      - Appends `i` to `stack`.
    - **Otherwise:**
      - If `ch` is "]" or `ch` is "}" or `ch` is ")", calls `stack.pop()`.
- Returns `out`.

*Source: [guard.ts:1682–1692](../../../../packages/vibestack/src/guard.ts#L1682-L1692)*

### `walkTopLevel(text, from, to, visit)`

Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.

*Takes `text` (`string`), `from` (`number`), `to` (`number`), and `visit` (`(ch: string, index: number) => boolean | void`).*

- Sets `depth` to `0`.
- **For let i = from; i < to; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"' or `ch` is "'" or `ch` is "`":
    - **For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:**
  - **Otherwise:**
    - **If** `ch` is "[" or `ch` is "{" or `ch` is "(":
      - Increments `depth`.
    - **Otherwise:**
      - **If** `ch` is "]" or `ch` is "}" or `ch` is ")":
        - Decrements `depth`.
      - **Otherwise:**
        - Returns if `depth` is `0` and `visit(ch, i)` is `true`.

*Source: [guard.ts:1695–1704](../../../../packages/vibestack/src/guard.ts#L1695-L1704)*

### `statements(text)`

The top-level statements of a config, split at a `;` or at a line that starts a declaration, an import or an export, outside brackets.

*Takes `text` (`string`); returns `string[]`.*

Sets `out` to `[]`, sets `from` to `0`, calls `walkTopLevel(text, 0, text.length, (ch, i) => { if (ch === ";" || (ch === "\n" && /^\s*…` — Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true, and returns `[...out, text.slice(from)]`.

*Source: [guard.ts:1707–1717](../../../../packages/vibestack/src/guard.ts#L1707-L1717)*

### `spanAt(text, at)`

The call, array or object literal that opens at `at`, through its matching bracket, strings skipped.

*Takes `text` (`string`) and `at` (`number`); returns `string`.*

- Sets `depth` to `0`.
- **For let i = at; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"' or `ch` is "'" or `ch` is "`":
    - **For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:**
  - **Otherwise:**
    - **If** `ch` is "[" or `ch` is "{" or `ch` is "(":
      - Increments `depth`.
    - **Otherwise:**
      - If `(ch === "]" || ch === "}" || ch === ")")` and `--depth` is `0`, returns the result of `text.slice(at, i + 1)`.
- Returns the result of `text.slice(at)`.

*Source: [guard.ts:1729–1738](../../../../packages/vibestack/src/guard.ts#L1729-L1738)*

### `unfiltered(text)`

Text with the string keys of computed members inside its `.filter(…)` calls blanked, as the preset in `.filter((rule) => rule in configs["strict-type-checked"].rules)`: a filter only narrows a list, so a name it reads is no rule the list turns off.

*Takes `text` (`string`); returns `string`.*

- Sets `out` to `text`.
- **For each `match` in `text.matchAll(/\.filter\s*\(/g)`:**
  - Sets `open` to `match.index + match[0].length - 1`.
  - Calls `spanAt(text, open)` — The call, array or object literal that opens at `at`, through its matching bracket, strings skipped. (as `call`).
  - Updates `out = out.slice(0, open) + call.replace(/(?<=[\w$\])]\s*\[\s*)(["…`.
- Returns `out`.

*Source: [guard.ts:1745–1752](../../../../packages/vibestack/src/guard.ts#L1745-L1752)*

### `computedOff(text)`

The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix.

*Takes `text` (`string`); returns `{ strings: string[]; lists: Map<string, string[]>; }`.*

- Sets `found` to `[]`.
- Sets `lists` to `new Map<string, string[]>()`.
- **For each `statement` in `statements(text)`:**
  - Calls `[...statement.matchAll(/(["'`])(?:off|warn)\1/g)].map((match) => match.index).filter((a…` (as `bare`).
  - If `bare.length` is missing or false, skips to the next iteration.
  - Calls `openers(statement, bare)` — Where each bracket that encloses a position opens, for the positions asked about, strings skipped. (as `enclosing`).
  - Calls `new RegExp(String.raw`^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)${ANNOTAT…` (as `declared`).
  - Sets `spans` to `new Map<number, string>()`.
  - **For each `at` in `bare`:**
    - Sets `stack` to `enclosing.get(at) ?? []`.
    - Calls `stack.findLastIndex((open) => statement[open] === "{" && !/=>\s*$/.test(statement.slice…` (as `object`).
    - Sets `open` to `-1` when `object` is `-1`, otherwise `stack[object + 1] ?? stack[object]!`.
    - If `spans` does not contain `open`, saves `open` in `spans`.
  - **For each `[open, span]` in `spans`:**
    - Calls `strings(unfiltered(span)).filter((value) => value !== "off" && value !== "warn")` (as `values`).
    - Calls `values.filter((value) => /\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.test(value))` (as `templates`).
    - Sets `prefix` to `templates.length === 1 ? /^([^$]*)\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.exec(templates[0]!…`.
    - Sets `off` to `values` when `prefix` is missing, otherwise `values.filter((value) => value !== templates[0]).ma…`.
    - Appends `...off` to `found`.
    - If `open` is `-1` and `declared`, saves `declared[1]!` in `lists`.
- Returns `{ strings: found, lists }`.

*Source: [guard.ts:1760–1784](../../../../packages/vibestack/src/guard.ts#L1760-L1784)*

### `properties(literal)`

The top-level properties of an object literal: each key's value as text, and the names it spreads.

*Takes `literal` (`string`); returns `{ values: Map<string, string>; spreads: string[]; }`.*

- Sets `values` to `new Map<string, string>()`.
- Sets `spreads` to `[]`.
- Sets `from` to `1`.
- Sets `take` to `(to: number) => { const piece = literal.slice(from, to).trim(); const pair = /^(["'…`.
- Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { take(i); fr…` — Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true..
- Calls `take(literal.length - 1)`.
- Returns `{ values, spreads }`.

*Source: [guard.ts:1787–1801](../../../../packages/vibestack/src/guard.ts#L1787-L1801)*

### `declaredAs(text, name)`

The array or object literal a `const`, `let` or `var` of this name holds, where it holds one.

*Takes `text` (`string`) and `name` (`string`); returns `string | undefined`.*

Returns `undefined` if `!/^[A-Za-z_$][\w$]*$/.test(name)`, calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…` (as `match`), and returns `match ? literalAt(text, match.index + match[0].length - 1) : undefined`.

*Source: [guard.ts:1804–1808](../../../../packages/vibestack/src/guard.ts#L1804-L1808)*

### `globForms(glob)`

The forms a narrower glob is matched in as a path: one for each alternative of its braces, an extglob group such as `!(x)` read as the `*` that holds all it matches, and a `**` segment both as nothing (but at the end, where it names files below) and as two segments, so only a `**` of the wider glob takes it in.

*Takes `glob` (`string`); returns `string[]`.*

Returns the result of `expandBraces(glob).flatMap((alternative) => { let plain = alternative; for (let last = …`.

*Source: [guard.ts:1819–1828](../../../../packages/vibestack/src/guard.ts#L1819-L1828)*

### `covered(glob, within)`

Whether `glob` names only files `within` names, as a narrower glob does.

*Takes `glob` (`string`) and `within` (`string`); returns `boolean`.*

Returns `glob === within || globForms(glob).every((form) => path.posix.matchesGlob(form, within))`.

*Source: [guard.ts:1831](../../../../packages/vibestack/src/guard.ts#L1831)*

### `takesIn(other, reach)`

Whether `other` reaches every file `reach` does: a glob that covers its glob, leaving out none it takes in.

*Takes `other` (`Reach`) and `reach` (`Reach`); returns `boolean`.*

Returns `other.rule === reach.rule && covered(reach.glob, other.glob) && other.ignores.every((igno…`.

*Source: [guard.ts:1840–1841](../../../../packages/vibestack/src/guard.ts#L1840-L1841)*

### `alternatives(glob)`

The alternatives of a glob's braces, or the glob itself where it has more than the guard expands.

*Takes `glob` (`string`); returns `string[]`.*

Calls `expandBraces(glob)` — A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is. (as `all`), then returns `all.length < 1024 ? all : [glob]`.

*Source: [guard.ts:1844](../../../../packages/vibestack/src/guard.ts#L1844)*

### `takenIn(list, reach)`

Whether the reaches in `list` take in every file `reach` does between them: each alternative of its braces by one of them.

*Takes `list` (`readonly Reach[]`) and `reach` (`Reach`); returns `boolean`.*

Returns the result of `alternatives(reach.glob).every((glob) => list.some((other) => takesIn(other, { ...reach…`.

*Source: [guard.ts:1847](../../../../packages/vibestack/src/guard.ts#L1847)*

### `uncovered(before, after)`

The reaches in `after` that the reaches in `before` of the same rule do not take in: one for a glob they did not cover, or that leaves out less than they did.

*Takes `before` (`readonly Reach[]`) and `after` (`readonly Reach[]`); returns `Reach[]`.*

Returns the result of `after.filter((reach) => !takenIn(before, reach))`.

*Source: [guard.ts:1850](../../../../packages/vibestack/src/guard.ts#L1850)*

### `reachKey(reach)`

A reach said as text, its options as they read once consts are resolved and spacing, commas and quotes are set aside.

*Takes `reach` (`Reach`); returns `string`.*

Returns the result of `[reach.rule, reach.glob, ...reach.ignores, reach.options === undefined ? "" : optionTex…`.

*Source: [guard.ts:1853](../../../../packages/vibestack/src/guard.ts#L1853)*

### `unescaped(text)`

The value a string literal's text holds once its escapes are read.

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/\\(?:x([\da-fA-F]{2})|u\{([\da-fA-F]{1,6})\}|u([\da-fA-F]{4})|\r?\n|([^])…`.

*Source: [guard.ts:1859–1863](../../../../packages/vibestack/src/guard.ts#L1859-L1863)*

### `optionTokens(literal)`

The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.

*Takes `literal` (`string`); returns `string[]`.*

- Sets `out` to `[]`.
- **For let i = 0; i < literal.length; :**
  - Sets `ch` to `literal[i]`.
  - **If** `/[\s,;]/.test(ch)`:
    - Increments `i`.
    - Skips to the next iteration.
  - Sets `raw` to `/^String\s*\.\s*raw\s*`/.exec(literal.slice(i))?.[0]`.
  - **If** `ch` is '"' or `ch` is "'" or `ch` is "`" or `raw`:
    - Sets `open` to `i + raw.length - 1` when `raw`, otherwise `i`.
    - Sets `quote` to `literal[open]`.
    - Sets `j` to `open + 1`.
    - **For ; j < literal.length && literal…; j += literal[j] === "\\" ? 2 …:**
    - Calls `literal.slice(open + 1, j)` (as `body`).
    - **If** `raw` and `body.includes("${")`:
      - Appends `"String"` to `out`.
      - Updates `i = open`.
      - Skips to the next iteration.
    - Appends ``"${raw ? body : unescaped(body)}`` to `out`.
    - Updates `i = j + 1`.
    - Skips to the next iteration.
  - Sets `word` to `/^(?:\.\.\.|[A-Za-z_$][\w$]*|-?\d[\w.]*)/.exec(literal.slice(i))?.[0]`.
  - Appends `word ?? ch` to `out`.
  - Updates `i += word?.length ?? 1`.
- Returns `out`.

*Source: [guard.ts:1866–1887](../../../../packages/vibestack/src/guard.ts#L1866-L1887)*

### `parseOption(text, literal, depth?)`

The options a literal gives, each name in it that a `const` of the config holds read as that const's literal (four deep at most), spreads taken in place, an inline list's too, and a spread list's `.map((item) => …)` read as what it gives for each item.

*Takes `text` (`string`), `literal` (`string`), and optional `depth` (`number`); returns `Option`.*

- Calls `optionTokens(literal)` — The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out. (as `tokens`).
- Sets `at` to `0`.
- Sets `bound` to `new Map<string, Option>()`.
- Sets `resolved` to `(name: string): Option | undefined => { if (bound.has(name)) return bound.get(name)…`.
- Sets `call` to `() => { const from = at; for (let open = 0; at < tokens.length;) { const next = tok…`.
- Sets `mapped` to `(list: Option | undefined, name: string): Option[] | undefined => { if (tokens[at] …`.
- Sets `value` to `(): Option => { const token = tokens[at++] ?? ""; if (token === "[") { const items:…`.
- Returns the result of `value()`.

*Source: [guard.ts:1894–1956](../../../../packages/vibestack/src/guard.ts#L1894-L1956)*

### `optionText(option)`

Options as one line of text, the same for any spacing, commas, quotes or const that leaves them the same.

*Takes `option` (`Option`); returns `string`.*

Returns `option.kind === "list" ? `[${option.items.map(optionText).join(",")}]` : option.kind === …`.

*Source: [guard.ts:1959–1960](../../../../packages/vibestack/src/guard.ts#L1959-L1960)*

### `leavesOf(option, rule, keys?, permits?)`

The values at the ends of options, a message left out, and a selector of no-restricted-syntax where its bare string would be; one lets more through under an allow, ignore, except or skip key, or in the `from` of a boundaries policy that allows.

*Takes `option` (`Option`), `rule` (`string`), optional `keys` (`string[]`), and optional `permits` (`boolean`); returns `Leaf[]`.*

If `option.kind` is "list", returns the result of `option.items.flatMap((item) => leavesOf(item, rule, keys, permits))`, returns `[{ kind: option.kind, path: keys.join("."), value: option.value, permits }]` if `option.kind` is not "object", sets `allows` to `rule === "boundaries/dependencies" && option.entries.some(([key]) => key === "allow…`, and returns the result of `option.entries.filter(([key]) => key !== "message").flatMap(([key, value]) => leavesOf(…`.

*Source: [guard.ts:1969–1975](../../../../packages/vibestack/src/guard.ts#L1969-L1975)*

### `looser(before, after, rule)`

Whether options `after` may let through what `before` did not: a string they held that holds back, gone; a string that lets through, added; a number at a key raised past one it replaces, or taken away; a name or flag changed. A term added to a list of bans, a lower limit or a narrower allow list is stricter and passes.

*Takes `before` (`Option[]`), `after` (`Option[]`), and `rule` (`string`); returns `boolean`.*

- Calls `before.flatMap((option) => leavesOf(option, rule))` (as `was`).
- Calls `after.flatMap((option) => leavesOf(option, rule))` (as `is`).
- Sets `has` to `(list: Leaf[], leaf: Leaf) => list.some((other) => other.kind === leaf.kind && othe…`.
- Returns `true` if `was.some((leaf) => leaf.kind === "string" && !leaf.permits && !has(is, leaf))`.
- Returns `true` if `is.some((leaf) => leaf.kind === "string" && leaf.permits && !has(was, leaf))`.
- Returns `true` if `was.some((leaf) => leaf.kind === "name" && !has(is, leaf) && !(leaf.permits && leaf.value === "true"))`.
- Returns `true` if `is.some((leaf) => leaf.kind === "name" && !has(was, leaf) && !(leaf.permits && leaf.value === "false"))`.
- Sets `numbers` to `(list: Leaf[], path: string) => list.filter((leaf) => leaf.kind === "number" && lea…`.
- **For each `path` in `new Set([...was, ...is].filter((leaf) => leaf.kind === "num…`:**
  - Calls `gained(numbers(is, path), numbers(was, path))` — The entries of `after` that `before` has fewer of. (as `lost`).
  - Calls `gained(numbers(was, path), numbers(is, path))` — The entries of `after` that `before` has fewer of. (as `added`).
  - Returns `true` if `lost.length` and `added.length` is missing or false or `added.some((value) => lost.some((old) => value > old) || (!lost.length && is.some((leaf) => leaf.path ===…`.
- Returns `false`.

*Source: [guard.ts:1982–1995](../../../../packages/vibestack/src/guard.ts#L1982-L1995)*

### `expressionKey(expression, list)`

An expression a config gives `files`, as a key that is the same for the same files: its strings read by value, a const that holds a list of globs read as that list, and the parameters of its arrow functions numbered, so a renamed const, a quote of the other kind or other spacing changes nothing. It holds no glob syntax, so it matches only itself.

*Takes `expression` (`string`) and `list` (`(name: string) => string[] | undefined`); returns `string`.*

- Calls `optionTokens(expression)` — The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out. (as `tokens`).
- Sets `parameters` to `new Map<string, string>()`.
- Calls `tokens.forEach((token, at) => { const arrow = tokens[at + 1] === "=" && tokens[at + 2] …`.
- Calls `tokens.map((token, at) => { if (!/^[A-Za-z_$][\w$]*$/.test(token) || tokens[at - 1] ===…` (as `normal`).
- Returns ``expression:${Buffer.from(normal).toString("hex")}``.

*Source: [guard.ts:2005–2017](../../../../packages/vibestack/src/guard.ts#L2005-L2017)*

### `lintTerms(raw)`

What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.

*Takes `raw` (`string`); returns `{ ratchets: Map<string, number>; ratchetNames: Map<string, string>; expressions: Map<string, string>; presets: Preset[]; imports: Map<string, { module: string; name: string; }>; t…`.*

- Calls `uncommented(raw)` — A config's text with its comments blanked out and its strings, templates and code kept where they were. (as `text`).
- Sets `ratchets` to `new Map<string, number>()`.
- Sets `ratchetNames` to `new Map<string, string>()`.
- Sets `rest` to `text`.
- Sets `lefts` to `[...text.matchAll(/(?<![\w$.])left\s*:\s*(?:([A-Za-z_$][\w$]*)|\{)/g)]`.
- Calls `openers(text, lefts.map((match) => match.index))` — Where each bracket that encloses a position opens, for the positions asked about, strings skipped. (as `owners`).
- Sets `maps` to `[...[["commented", "code/comments"], ["scheduled", "code/effects"]].flatMap(([map, …`.
- **For each `[map, rule, literal]` in `maps`:**
  - If `map` is not "commented" and `map` is not "scheduled" and `!RATCHET_MAP.test(literal)`, skips to the next iteration.
  - Updates `rest = rest.replace(literal, " ".repeat(literal.length))`.
  - If `ratchetNames` does not contain `rule`, saves `rule` in `ratchetNames`.
  - **For each `[, , file, count]` in `literal.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*:\s*(\d…`:**
    - Updates `Stores ``${rule} ${file}`` → `Math.max(ratchets.get(`${rule} ${file}`) ?? 0, …` in `ratchets``.
- Sets `named` to `(pair: RegExp, key: RegExp, within: string) => [...[...within.matchAll(pair)].map((…`.
- Calls `computedOff(rest)` — The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix. (as `computed`).
- Sets `uses` to `(name: string, within: string) => [...within.matchAll(new RegExp(String.raw`(?:(?<=…`.
- Sets `globs` to `(value: string | undefined, depth = 0): string[] | undefined => { if (value === und…`.
- Sets `expressions` to `new Map<string, string>()`.
- Calls `[...rest.matchAll(/(?<![\w$."'`])(?:files|rules|ignores)\s*:/g)].map((match) => match.i…` (as `keys`).
- Calls `openers(rest, keys)` — Where each bracket that encloses a position opens, for the positions asked about, strings skipped. (as `enclosing`).
- Sets `blocks` to `new Set(keys.filter((at) => !rest.startsWith("ignores", at)).map((at) => enclosing.…`.
- Sets `global` to `text`.
- **For each `at` in `keys.filter((key) => rest.startsWith("ignores", key) && blo…`:**
  - Sets `value` to `rest.indexOf(":", at) + 1`.
  - Sets `start` to `value + (/^\s*/.exec(rest.slice(value))?.[0].length ?? 0)`.
  - Sets `end` to `start + (rest[start] === "[" ? literalAt(rest, start).length : (/^[\w$]*/.exec(rest…`.
  - Updates `global = global.slice(0, at) + " ".repeat(end - at) + global.slice(e…`.
- Sets `offReach` to `[]`.
- Sets `errorReach` to `[]`.
- Sets `optionReach` to `[]`.
- Sets `optionsIn` to `(within: string) => new Map([...within.matchAll(OPTIONED)].map((match) => [match[2]…`.
- Sets `presets` to `[]`.
- Sets `pathed` to `[...rest.matchAll(PRESET_PATH)]`.
- Calls `openers(rest, pathed.map((match) => match.index))` — Where each bracket that encloses a position opens, for the positions asked about, strings skipped. (as `around`).
- **For each `match` in `pathed`:**
  - If `!(around.get(match.index) ?? []).some((open) => rest[open] === "{")`, appends `{ expression: match[0], glob: "**", ignores: [], at: match.…` to `presets`.
- **For each `open` in `blocks`:**
  - Calls `properties(literalAt(rest, open))` — The top-level properties of an object literal: each key's value as text, and the names it spreads. (as `{ values }`).
  - Sets `files` to `globs(values.get("files")) ?? ["**"]`.
  - Sets `ignores` to `globs(values.get("ignores")) ?? []`.
  - Sets `extended` to `values.get("extends") ?? ""`.
  - **If** `extended` starts with `"["`:
    - **For each `expression` in `listItems(extended)`:**
      - Appends `...files.map((glob) => ({ expression, glob, ignores, at: op…` to `presets`.
  - Sets `value` to `values.get("rules") ?? ""`.
  - Sets `scanned` to `/^[A-Za-z_$][\w$]*$/.test(value) ? declaredAs(rest, value) ?? "" : value`.
  - Sets `lists` to `[value, ...[...scanned.matchAll(/\.\.\.\s*([A-Za-z_$][\w$]*)/g)].map((match) => mat…`.
  - **For each `name` in `lists`:**
    - If `computed.lists` does not contain `name` and `/^[A-Za-z_$][\w$]*$/.test(name)` and `name` is not `value`, updates `scanned += ` ${declaredAs(rest, name) ?? ""}``.
  - Sets `off` to `new Set([...named(OFF_PAIR, OFF_KEY, scanned), ...computedOff(scanned).strings, ...…`.
  - Calls `optionsIn(scanned)` (as `given`).
  - **For each `rule` in `off`:**
    - Appends `...files.map((glob) => ({ rule, glob, ignores, at: open }))` to `offReach`.
  - **For each `rule` in `new Set(named(ERROR_PAIR, ERROR_KEY, scanned))`:**
    - Appends `...files.map((glob) => ({ rule, glob, ignores, at: open, op…` to `errorReach`.
  - **For each `[rule, options]` in `given`:**
    - If `OPTIONED_RULES` already contains `rule`, appends `...files.map((glob) => ({ rule, glob, ignores, at: open, op…` to `optionReach`.
- Sets `spreads` to `new Map<string, number>()`.
- **For each `[name, list]` in `computed.lists`:**
  - **For each `rule` in `list`:**
    - Saves `rule` in `spreads`.
- Calls `[...rest.matchAll(OPTIONED)].filter((match) => OPTIONED_RULES.has(match[2]!)).map((matc…` (as `options`).
- Calls `[...rest.matchAll(/\b(reportUnusedDisableDirectives|reportUnusedInlineConfigs)\s*:\s*([…` (as `linter`).
- Returns `{ ratchets, ratchetNames, expressions, presets, imports: importsOf(text), text: rest, own…`.

*Source: [guard.ts:2027–2107](../../../../packages/vibestack/src/guard.ts#L2027-L2107)*

### `gained(before, after)`

The entries of `after` that `before` has fewer of.

*Takes `before` (`readonly T[]`) and `after` (`readonly T[]`); returns `T[]`.*

Sets `left` to `[...before]`, then returns the result of `after.filter((entry) => { const at = left.indexOf(entry); if (at === -1) return true; l…`.

*Source: [guard.ts:2110–2113](../../../../packages/vibestack/src/guard.ts#L2110-L2113)*

### `byRule(reaches, what, shown?)`

Reaches said rule by rule, each glob as the config wrote it: `it turns max-lines-per-function off for apps/**, packages/** as well`.

*Takes `reaches` (`Reach[]`), `what` (`string`), and optional `shown` (`(glob: string) => string`); returns `string[]`.*

- Sets `rules` to `new Map<string, string[]>()`.
- **For each `{ rule, glob }` in `reaches`:**
  - Saves `rule` in `rules`.
- Returns the result of `[...rules].map(([rule, list]) => what.replace("R", rule).replace("G", list.join(", ")))`.

*Source: [guard.ts:2116–2120](../../../../packages/vibestack/src/guard.ts#L2116-L2120)*

### `released(was, is, file)`

Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s.

*Takes `was` (`LintTerms`), `is` (`LintTerms`), and `file` (`string`); returns `(reach: Reach) => boolean`.*

- Sets `unturned` to `(name: string, from: number) => !is.offReach.some((off) => off.rule === name && off…`.
- Sets `given` to `reach.options.items.slice(1)` when `(reach: Reach) => reach.options?.kind === "list"`, otherwise `[]`.
- Sets `allowance` to `({ rule, ...reach }: Reach) => { const leaves = given({ rule, ...reach }).flatMap((…`.
- Sets `ratchet` to `(reach: Reach) => given(reach).some((item) => item.kind === "object" && item.entrie…`.
- Returns `(reach) => allowance(reach) || ratchet(reach)`.

*Source: [guard.ts:2130–2143](../../../../packages/vibestack/src/guard.ts#L2130-L2143)*

### `stillHeld(rule, was, is, without)`

Whether a rule an edit holds at error in fewer places is still held for each file it was: every entry it took the rule out of is taken in by one that still holds it, with options no looser and no entry after that one turning it off, or was one it could go without.

*Takes `rule` (`string`), `was` (`LintTerms`), `is` (`LintTerms`), and `without` (`(reach: Reach) => boolean`); returns `boolean`.*

Sets `kept` to `new Set(is.errorReach.map(reachKey))`, calls `was.errorReach.filter((reach) => reach.rule === rule && !kept.has(reachKey(reach)))` (as `removed`), sets `fewer` to `was.held.filter((name) => name === rule).length - is.held.filter((name) => name ===…`, and returns `new Set(removed.map((reach) => reach.at)).size >= fewer && removed.length > 0 && removed.…`.

*Source: [guard.ts:2150–2157](../../../../packages/vibestack/src/guard.ts#L2150-L2157)*

### `listItems(literal)`

The items of an array literal, as text.

*Takes `literal` (`string`); returns `string[]`.*

- Sets `out` to `[]`.
- Sets `from` to `1`.
- Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { out.push(li…` — Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true..
- Appends `literal.slice(from, -1).trim()` to `out`.
- Returns the result of `out.filter(Boolean)`.

*Source: [guard.ts:2166–2174](../../../../packages/vibestack/src/guard.ts#L2166-L2174)*

### `importsOf(text)`

What a config imports, by the name it binds: the module and the export, `default` or `*` for the whole module.

*Takes `text` (`string`); returns `Map<string, { module: string; name: string; }>`.*

- Sets `out` to `new Map<string, { module: string; name: string }>()`.
- **For each `match` in `text.matchAll(/\bimport\s+(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?…`:**
  - Sets `module` to `match[5]`.
  - If `match[1]`, saves `match[1]` in `out`.
  - If `match[2]`, saves `match[2]` in `out`.
  - **For each `named` in `(match[3] ?? "").split(",")`:**
    - Calls `named.trim().split(/\s+as\s+/)` (as `[name, bound]`).
    - If `name`, saves `bound ?? name` in `out`.
- **For each `match` in `text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=…`:**
  - Saves `match[1]!` in `out`.
- Returns `out`.

*Source: [guard.ts:2177–2187](../../../../packages/vibestack/src/guard.ts#L2177-L2187)*

### `declaredExpression(text, name)`

The expression a `const`, `let` or `var` of this name is given, through the end of its statement.

*Takes `text` (`string`) and `name` (`string`); returns `string | undefined`.*

- Calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Sets `from` to `match.index + match[0].length`.
- Sets `end` to `text.length`.
- Calls `walkTopLevel(text, from, text.length, (ch, i) => { if (ch === ";" || ch === "\n") { end…` — Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true..
- Returns the result of `text.slice(from, end).trim()`.

*Source: [guard.ts:2190–2199](../../../../packages/vibestack/src/guard.ts#L2190-L2199)*

### `severityOf(setting)`

The severity a rule setting gives: `"error"`, `2` or a list that starts with one is an error; anything else set turns it off or to a warning.

*Takes `setting`; returns `Severity`.*

Returns `setting === undefined ? undefined : (Array.isArray(setting) ? setting[0] : setting) === "…`.

*Source: [guard.ts:2205](../../../../packages/vibestack/src/guard.ts#L2205)*

### `presetRules(value)`

The rules a loaded preset sets, an array's entries merged in order, each entry's last word winning.

*Takes `value`; returns `Record<string, unknown> | undefined`.*

If `Array.isArray(value)`, returns the result of `Object.assign({}, ...value.map((item) => presetRules(item) ?? {}))`, returns `undefined` if `value` is not an object or `value` is null, sets `rules` to `(value as { rules?: unknown }).rules`, and returns `typeof rules === "object" && rules !== null ? rules as Record<string, unknown> : {}`.

*Source: [guard.ts:2208–2213](../../../../packages/vibestack/src/guard.ts#L2208-L2213)*

### `presetSeverity(file, terms, expression, rule, depth?)`

What a preset a config extends says of a rule: a path through an installed module's `configs` read from the loaded module, as `js.configs.recommended` from `@eslint/js`; a call of a function a module exports, as `designSystem(…)`, or a const one gives, from the text of the file it comes from, which holds the rule at error or off where it says so.

*Takes `file` (`string`), `terms` (`LintTerms`), `expression` (`string`), `rule` (`string`), and optional `depth` (`number`); returns `Severity`.*

- Calls `expression.replace(/^\.\.\.\s*/, "").trim()` (as `bare`).
- Sets `called` to `/^([A-Za-z_$][\w$]*)\s*\(/.exec(bare)?.[1]`.
- Calls `/^([A-Za-z_$][\w$]*)((?:\s*(?:\.\s*[\w$-]+|\[\s*(["'`])[^"'`\n]+\3\s*\]))*)$/.exec(bare)` (as `named`).
- Sets `root` to `called ?? named?.[1]`.
- Returns `"unknown"` if `root` is missing.
- Calls `terms.imports.get(root)` (as `source`).
- **If** `source` is missing:
  - Sets `held` to `declaredExpression(terms.text, root)` when `depth` is below `3`, otherwise `undefined`.
  - Returns `held === undefined || named?.[2] ? "unknown" : presetSeverity(file, terms, held, rule, de…`.
- Calls `createRequire(file)` (as `load`).
- **If** `called` is present or `source.module` starts with `"."`:
  - Sets `text` to `undefined`.
  - Tries to updates `text = fs.readFileSync(source.module.startsWith(".") ? path.resolv…`; if that fails, returns `"unknown"`.
  - Sets `key` to `String.raw`(["'\`])${rule.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\1\s*:\s*(?:\[\s*…`.
  - Calls `new RegExp(String.raw`${key}(?:(["'\`])error\2|2(?![\w.]))`).test(text)` (as `error`).
  - Calls `new RegExp(String.raw`${key}(?:(["'\`])(?:off|warn)\2|[01](?![\w.]))`).test(text)` (as `off`).
  - Returns `error && off ? "unknown" : error ? "error" : off ? "off" : undefined`.
- Calls `[...(named?.[2] ?? "").matchAll(/\.\s*([\w$-]+)|\[\s*(["'`])([^"'`\n]+)\2\s*\]/g)].map(…` (as `members`).
- Sets `cached` to ``${path.dirname(file)}\0${source.module}\0${source.name}\0${members.join(".")}``.
- **If** `presetCache` does not contain `cached`:
  - Sets `rules` to `undefined`.
  - **Tries the following:**
    - Calls `load(source.module)` (as `loaded`).
    - Sets `value` to `loaded` when `source.name` is "*", otherwise `source.name === "default" ? loaded.default ?? loaded…`.
    - **For each `member` in `members`:**
      - Updates `value = typeof value === "object" && value !== null ? (value as Rec…`.
    - Updates `rules = presetRules(value)`.
    **On failure:**
      - Updates `rules = undefined`.
  - Saves `cached` in `presetCache`.
- Calls `presetCache.get(cached)` (as `rules`).
- Returns `rules === undefined ? "unknown" : severityOf(rules[rule])`.

*Source: [guard.ts:2223–2256](../../../../packages/vibestack/src/guard.ts#L2223-L2256)*

### `reachesAppSource(glob, root)`

Whether a glob may name a file in an application's src/ below `root`, at any depth: one that says `apps` or starts with a wildcard, or whose fixed directory holds an `apps` directory.

*Takes `glob` (`string`) and `root` (`string`); returns `boolean`.*

Returns the result of `alternatives(glob).some((alternative) => { const segments = alternative.split("/"), wil…`.

*Source: [guard.ts:2259–2272](../../../../packages/vibestack/src/guard.ts#L2259-L2272)*

### `importBan(regex)`

A ban of the import paths a regular expression matches, as the guard reads it.

*Takes `regex` (`string`); returns `Option`.*

Returns `{ kind: "object", entries: [["regex", { kind: "string", value: regex }]] }`.

*Source: [guard.ts:2281](../../../../packages/vibestack/src/guard.ts#L2281)*

### `stackImports(glob, root)`

The no-restricted-imports options vibestackConfig gives the files a glob names, as the guard reads them: the stack's patterns everywhere, React's ban in its shell files (which any glob may name), and the emulator's ban in an application's src/ where the glob may reach one.

*Takes `glob` (`string`) and `root` (`string`); returns `Option`.*

Returns `{ kind: "object", entries: [["patterns", { kind: "list", items: [ { kind: "name", value: …`.

*Source: [guard.ts:2288–2290](../../../../packages/vibestack/src/guard.ts#L2288-L2290)*

### `optionsLoosened(was, is, root)`

How an edit changes the options a config gives the rules vibestackConfig sets with options, where that may let more through: options of its own for files no entry gave that rule options before, which replace vibestackConfig's (but for import bans that keep each one vibestackConfig, from `root`, and the entries within their glob gave), or options looser than those the files had. The same options spaced, quoted, named through a const or split across brace alternatives otherwise pass.

*Takes `was` (`LintTerms`), `is` (`LintTerms`), and `root` (`string`); returns `string[]`.*

- Sets `kept` to `new Set(was.optionReach.map(reachKey))`.
- Calls `is.optionReach.filter((reach) => !kept.has(reachKey(reach)))` (as `changed`).
- Sets `within` to `(reach: Reach) => was.optionReach.filter((other) => alternatives(reach.glob).some((…`.
- Calls `changed.filter((reach) => { if (takenIn(was.optionReach, reach)) return false; const ba…` (as `own`).
- Calls `changed.filter((reach) => !own.includes(reach) && alternatives(reach.glob).some((glob) …` (as `loosened`).
- Sets `placed` to `new Set(is.optionReach.map(({ rule }) => rule))`.
- Sets `text` to `(list: LintTerms["options"]) => list.map(({ rule, option }) => `${rule}\0${optionTe…`.
- Calls `[...new Set(gained(text(was.options), text(is.options)).map((pair) => pair.split("\0")[…` (as `loose`).
- Calls `loose.filter((rule) => !was.options.some((option) => option.rule === rule))` (as `fresh`).
- Calls `loose.filter((rule) => !fresh.includes(rule) && looser(was.options.filter((option) => o…` (as `pooled`).
- Sets `shown` to `(glob: string) => is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
- Returns `[ ...byRule(own, "it gives R options of its own for G, which replace the ones vibestackCo…`.

*Source: [guard.ts:2298–2322](../../../../packages/vibestack/src/guard.ts#L2298-L2322)*

### `editedText(file, call)`

Applies a Write or Edit tool call's replacement to the file currently on disk.

*Takes `file` (`string`) and `call` (`ToolCall`); returns `{ before: string; after: string; } | undefined`.*

- Sets `before` to `undefined`.
- Tries to updates `before = fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.
- Sets `after` to `call.content`.
- **If** `after` is missing:
  - Returns `undefined` if `call.edits` is missing or false.
  - Updates `after = before`.
  - **For each `{ oldString, newString, repla…` in `call.edits`:**
    - Updates `after = replaceAll ? after.split(oldString).join(newString) : after…`.
- Returns `{ before, after }`.

*Source: [guard.ts:2325–2335](../../../../packages/vibestack/src/guard.ts#L2325-L2335)*

### `loosensLint(file, call)`

How an edit of an ESLint config loosens the lint, when it does: a ratchet raised or added, an ignore added, own narrowed, a rule turned off or to a warning, or for more files, or held at error for fewer, the options of a rule vibestackConfig sets replaced, unused directives reported less, vibestackConfig dropped.

*Takes `file` (`string`) and `call` (`ToolCall`); returns `string | undefined`.*

- Calls `editedText(file, call)` — Applies a Write or Edit tool call's replacement to the file currently on disk. (as `edited`).
- Returns `undefined` if `edited` is missing or false.
- Sets `{ before, after }` to `edited`.
- Calls `lintTerms(before)` — What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options. (as `was`).
- Calls `lintTerms(after)` — What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options. (as `is`).
- Sets `what` to `[]`.
- **For each `[entry, count]` in `is.ratchets`:**
  - Sets `[rule, ratcheted]` to `[entry.slice(0, entry.indexOf(" ")), entry.slice(entry.indexOf(" ") + 1)]`.
  - Sets `map` to `is.ratchetNames.get(rule) ?? rule`.
  - Calls `was.ratchets.get(entry)` (as `old`).
  - **If** `old` is missing:
    - Appends ``it adds ${ratcheted} to ${map}`` to `what`.
  - **Otherwise:**
    - If `count` exceeds `old`, appends ``it raises ${ratcheted} in ${map} from ${old} to ${count}`` to `what`.
- Calls `gained(was.ignores, is.ignores)` — The entries of `after` that `before` has fewer of. (as `ignored`).
- If `ignored.length`, appends ``it ignores ${ignored.join(", ")}`` to `what`.
- Calls `gained(is.own, was.own)` — The entries of `after` that `before` has fewer of. (as `narrowed`).
- If `narrowed.length`, appends ``it takes ${narrowed.join(", ")} out of own`` to `what`.
- Sets `off` to `[...new Set(gained(was.loosened, is.loosened))]`.
- **If** `off.length`:
  - Appends ``it turns ${off.join(", ")} off or to a warning`` to `what`.
- **Otherwise:**
  - If `is.severities` exceeds `was.severities`, appends `"it turns a rule off or to a warning"` to `what`.
- Calls `released(was, is, file)` — Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s. (as `without`).
- Calls `[...new Set(gained(is.held, was.held))].filter((rule) => !stillHeld(rule, was, is, with…` (as `dropped`).
- If `dropped.length`, appends ``it no longer holds ${dropped.join(", ")} at error`` to `what`.
- Sets `wider` to `(rule: string) => uncovered(was.offReach, is.offReach).some((reach) => reach.rule =…`.
- Calls `[...is.spreads].filter(([rule, count]) => !off.includes(rule) && count > (was.spreads.g…` (as `spread`).
- If `spread.length`, appends ``it uses the list that turns ${spread.join(", ")} off in mo…` to `what`.
- Sets `fresh` to `({ rule }: Reach) => !off.includes(rule) && !dropped.includes(rule)`.
- Sets `shown` to `(glob: string) => is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
- Appends `...byRule(uncovered(was.offReach, is.offReach).filter(fresh…` to `what`.
- Appends `...byRule(uncovered(is.errorReach, was.errorReach).filter((…` to `what`.
- If `is.vibestack`, appends `...optionsLoosened(was, is, path.dirname(file))` to `what`.
- Sets `linter` to `[...new Set(gained(was.linter, is.linter))]`.
- If `linter.length`, appends ``it sets ${linter.join(", ")} below error, so unused eslint…` to `what`.
- Calls `gained(was.untyped, is.untyped)` — The entries of `after` that `before` has fewer of. (as `untyped`).
- If `untyped.length`, appends ``it lints ${untyped.join(", ")} without types`` to `what`.
- If `was.vibestack` and `is.vibestack` is missing or false, appends `"it no longer builds the config with vibestackConfig"` to `what`.
- Returns `what.length ? what.join("; ") : undefined`.

*Source: [guard.ts:2342–2379](../../../../packages/vibestack/src/guard.ts#L2342-L2379)*

### `stripHashComment(line, allowSemicolon?)`

Strips `#` or `;` comments from one TOML/INI line outside quoted strings.

*Takes `line` (`string`) and optional `allowSemicolon` (`boolean`); returns `string`.*

- Sets `quote` to `undefined`.
- **For let i = 0; i < line.length; i++:**
  - Sets `ch` to `line[i]`.
  - **If** `quote`:
    - **If** `ch` is "\\" and `quote` is '"':
      - Increments `i`.
      - Skips to the next iteration.
    - If `ch` is `quote`, updates `quote = undefined`.
  - **Otherwise:**
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = ch`.
    - **Otherwise:**
      - If `ch` is "#" or `allowSemicolon` and `ch` is ";", returns the result of `line.slice(0, i)`.
- Returns `line`.

*Source: [guard.ts:2386–2400](../../../../packages/vibestack/src/guard.ts#L2386-L2400)*

### `parseSectionConfig(text, allowSemicolon?)`

Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.

*Takes `text` (`string`) and optional `allowSemicolon` (`boolean`); returns `Map<string, Map<string, string>>`.*

- Sets `sections` to `new Map<string, Map<string, string>>()`.
- Sets `current` to `""`.
- Sets `ensure` to `(name: string) => { let map = sections.get(name); if (!map) { map = new Map(); sect…`.
- Calls `text.split(/\r?\n/)` (as `rawLines`).
- **For let i = 0; i < rawLines.length; i++:**
  - Calls `stripHashComment(rawLines[i]!, allowSemicolon).trim()` (as `clean`).
  - If `clean` is missing or false, skips to the next iteration.
  - Calls `/^\[\[?\s*([^\]]+?)\s*\]\]?$/.exec(clean)` (as `header`).
  - **If** `header`:
    - Updates `current = header[1]!.trim()`.
    - Calls `ensure(current)`.
    - Skips to the next iteration.
  - Calls `clean.indexOf("=")` (as `eq`).
  - If `eq` is `-1`, skips to the next iteration.
  - Calls `clean.slice(0, eq).trim().replace(/^["']|["']$/g, "")` (as `key`).
  - Calls `clean.slice(eq + 1).trim()` (as `val`).
  - Sets `depth` to `0`.
  - Sets `countDelta` to `(s: string) => { let q: string | undefined; for (let j = 0; j < s.length; j++) { co…`.
  - Calls `countDelta(val)`.
  - **For depth > 0 && i + 1 < rawLines.length:**
    - Increments `i`.
    - Calls `stripHashComment(rawLines[i]!, allowSemicolon).trim()` (as `next`).
    - Updates `val += ` ${next}``.
    - Calls `countDelta(next)`.
  - Saves `key` in `ensure(current)`.
- Returns `sections`.

*Source: [guard.ts:2403–2442](../../../../packages/vibestack/src/guard.ts#L2403-L2442)*

### `configList(raw)`

Extracts quoted or comma-separated scalar items from a TOML/INI value.

*Takes `raw` (`string | undefined`); returns `string[]`.*

- Returns `[]` if `raw` is missing or false.
- Calls `raw.trim()` (as `trimmed`).
- Calls `[...trimmed.matchAll(/(["'])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2]!)` (as `quoted`).
- Returns `quoted` if `quoted` is non-empty.
- Returns the result of `trimmed.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean)`.

*Source: [guard.ts:2445–2451](../../../../packages/vibestack/src/guard.ts#L2445-L2451)*

### `configScalar(raw)`

Extracts a scalar string, boolean, or number from a TOML/INI value.

*Takes `raw` (`string | undefined`); returns `string | undefined`.*

Returns `raw?.trim().replace(/^["']|["']$/g, "") ?? undefined`.

*Source: [guard.ts:2454](../../../../packages/vibestack/src/guard.ts#L2454)*

### `configBool(raw)`

*Takes `raw` (`string | undefined`); returns `boolean | undefined`.*

Calls `configScalar(raw)?.toLowerCase()` (as `s`), then returns `s === "true" ? true : s === "false" ? false : undefined`.

*Source: [guard.ts:2455–2458](../../../../packages/vibestack/src/guard.ts#L2455-L2458)*

### `configNum(raw)`

*Takes `raw` (`string | undefined`); returns `number | undefined`.*

Calls `configScalar(raw)?.replaceAll("_", "")` (as `s`), returns `undefined` if `s` is missing or false or `!/^-?\d+(?:\.\d+)?$/.test(s)`, and returns the result of `Number(s)`.

*Source: [guard.ts:2459–2463](../../../../packages/vibestack/src/guard.ts#L2459-L2463)*

### `checkPyrightMap(was, is, label, what)`

Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.

*Takes `was` (`ReadonlyMap<string, unknown>`), `is` (`ReadonlyMap<string, unknown>`), `label` (`string`), and `what` (`string[]`).*

- Sets `modeOf` to `(m: ReadonlyMap<string, unknown>) => { const raw = m.get("typeCheckingMode"); retur…`.
- Calls `modeOf(was)` (as `oldMode`).
- Calls `modeOf(is)` (as `newMode`).
- **If** `oldMode` is present and `newMode` is missing or `newMode` is below `oldMode`:
  - Appends ``it lowers ${label} typeCheckingMode`` to `what`.
- **Otherwise:**
  - If `oldMode` is missing and `newMode` is present and `newMode < PYRIGHT_MODE_RANK.strict!`, appends ``it sets ${label} typeCheckingMode below strict`` to `what`.
- Sets `strList` to `(v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === "strin…`.
- **For each `key` in `["ignore", "exclude"]`:**
  - Calls `gained(strList(was.get(key)), strList(is.get(key)))` — The entries of `after` that `before` has fewer of. (as `added`).
  - If `added.length`, appends ``it adds ${added.join(", ")} to ${label} ${key}`` to `what`.
- Sets `diagRank` to `undefined` when `(v: unknown) => v === undefined`, otherwise `PYRIGHT_DIAG_RANK[String(v).toLowerCa…`.
- **For each `key` in `new Set([...was.keys(), ...is.keys()])`:**
  - If `key` does not start with `"report"`, skips to the next iteration.
  - Calls `diagRank(was.get(key))` (as `oldR`).
  - Calls `diagRank(is.get(key))` (as `newR`).
  - **If** `oldR` is present and `newR` is present and `newR` is below `oldR`:
    - Appends ``it weakens ${label} ${key}`` to `what`.
  - **Otherwise:**
    - If `oldR` is missing and `newR` is present and `newR < PYRIGHT_DIAG_RANK.error!`, appends ``it disables or lowers ${label} ${key}`` to `what`.

*Source: [guard.ts:2466–2489](../../../../packages/vibestack/src/guard.ts#L2466-L2489)*

### `checkVibestackJson(before, after, what)`

Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness.

*Takes `before` (`string`), `after` (`string`), and `what` (`string[]`).*

- Sets `oldObj` to `undefined`.
- Sets `newObj` to `undefined`.
- Tries to updates `oldObj = JSON.parse(before) as Record<string, unknown>`; if that fails, returns.
- **Tries the following:**
  - Updates `newObj = JSON.parse(after) as Record<string, unknown>`.
  **On failure:**
    - Appends `"it leaves invalid JSON in vibestack.json"` to `what`.
    - Returns.
- Sets `asRec` to `(v: unknown): Record<string, unknown> => typeof v === "object" && v !== null && !Ar…`.
- Sets `isSkipped` to `(v: unknown) => v === false || (typeof v === "string" && /^(?:skip|none|off|false)$…`.
- Sets `checkScope` to `(label: string, o: Record<string, unknown>, n: Record<string, unknown>) => { const …`.
- Calls `checkScope("", oldObj, newObj)`.
- Calls `checkScope("defaults.", asRec(oldObj.defaults), asRec(newObj.defaults))`.
- Calls `asRec(asRec(oldObj.spec).owners)` (as `oldOwners`).
- Calls `asRec(asRec(newObj.spec).owners)` (as `newOwners`).
- **For each `name` in `new Set([...Object.keys(oldOwners), ...Object.keys(newOwner…`:**
  - Calls `checkScope(`owners.${name}.`, asRec(oldOwners[name]), asRec(newOwners[name]))`.

*Source: [guard.ts:2492–2514](../../../../packages/vibestack/src/guard.ts#L2492-L2514)*

### `checkRuffSections(was, is, prefix, what)`

Compares Ruff lint sections between two TOML section maps.

*Takes `was` (`Map<string, Map<string, string>>`), `is` (`Map<string, Map<string, string>>`), `prefix` (`string`), and `what` (`string[]`).*

- Sets `sec` to `(m: Map<string, Map<string, string>>, suffix: string) => m.get(prefix ? (suffix ? `…`.
- Calls `sec(was, "")` (as `oldRoot`).
- Calls `sec(is, "")` (as `newRoot`).
- Calls `sec(was, "lint")` (as `oldLint`).
- Calls `sec(is, "lint")` (as `newLint`).
- **For each `[o, n]` in `[[oldRoot, newRoot], [oldLint, newLint]] as const`:**
  - **For each `key` in `["ignore", "extend-ignore", "exclude", "extend-exclude"]`:**
    - Calls `gained(configList(o.get(key)), configList(n.get(key)))` — The entries of `after` that `before` has fewer of. (as `added`).
    - If `added.length`, appends ``it adds ${added.join(", ")} to ruff ${key}`` to `what`.
  - **For each `key` in `["select", "extend-select"]`:**
    - Calls `gained(configList(n.get(key)), configList(o.get(key)))` — The entries of `after` that `before` has fewer of. (as `removed`).
    - If `removed.length`, appends ``it removes ${removed.join(", ")} from ruff ${key}`` to `what`.
- Calls `sec(was, "lint.per-file-ignores")` (as `oldPfi`).
- Calls `sec(is, "lint.per-file-ignores")` (as `newPfi`).
- **For each `[glob, val]` in `newPfi`:**
  - Calls `gained(configList(oldPfi.get(glob)), configList(val))` — The entries of `after` that `before` has fewer of. (as `added`).
  - If `added.length`, appends ``it expands ruff per-file-ignores for ${glob} with ${added.…` to `what`.

*Source: [guard.ts:2517–2536](../../../../packages/vibestack/src/guard.ts#L2517-L2536)*

### `checkMypySections(was, is, sectionNames, what)`

Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.

*Takes `was` (`Map<string, Map<string, string>>`), `is` (`Map<string, Map<string, string>>`), `sectionNames` (`readonly string[]`), and `what` (`string[]`).*

- Sets `strictBoolKeys` to `["strict", "disallow_untyped_defs", "disallow_incomplete_defs", "check_untyped_defs…`.
- **For each `name` in `sectionNames`:**
  - Sets `o` to `was.get(name) ?? new Map<string, string>()`.
  - Sets `n` to `is.get(name) ?? new Map<string, string>()`.
  - **For each `key` in `strictBoolKeys`:**
    - If `configBool(o.get(key))` is `true` and `configBool(n.get(key))` is not `true` or `o.get(key)` is `undefined` and `configBool(n.get(key))` is `false`, appends ``it disables mypy ${key}`` to `what`.
  - If `configBool(o.get("ignore_errors"))` is not `true` and `configBool(n.get("ignore_errors"))` is `true`, appends ``it enables mypy ignore_errors in [${name}]`` to `what`.
  - **For each `key` in `["disable_error_code", "exclude"]`:**
    - Calls `gained(configList(o.get(key)), configList(n.get(key)))` — The entries of `after` that `before` has fewer of. (as `added`).
    - If `added.length`, appends ``it adds ${added.join(", ")} to mypy ${key}`` to `what`.

*Source: [guard.ts:2539–2556](../../../../packages/vibestack/src/guard.ts#L2539-L2556)*

### `checkCargoLints(was, is, what)`

Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening.

*Takes `was` (`Map<string, Map<string, string>>`), `is` (`Map<string, Map<string, string>>`), and `what` (`string[]`).*

- Sets `levelOf` to `(raw: string | undefined) => { if (!raw) return undefined; const inline = /\blevel\…`.
- **For each `name` in `["lints.rust", "lints.clippy", "workspace.lints.rust", "wor…`:**
  - Sets `o` to `was.get(name) ?? new Map<string, string>()`.
  - Sets `n` to `is.get(name) ?? new Map<string, string>()`.
  - **For each `key` in `new Set([...o.keys(), ...n.keys()])`:**
    - Calls `levelOf(o.get(key))` (as `oldL`).
    - Calls `levelOf(n.get(key))` (as `newL`).
    - **If** `oldL` is present and `oldL >= CARGO_LINT_RANK.deny!` and `newL` is missing or `newL` is below `oldL`:
      - Appends ``it weakens Cargo [${name}] ${key}`` to `what`.
    - **Otherwise:**
      - **If** `oldL` is missing and `newL` is present and `newL <= CARGO_LINT_RANK.warn!`:
        - Appends ``it sets Cargo [${name}] ${key} to allow/warn`` to `what`.
      - **Otherwise:**
        - If `oldL` is present and `newL` is present and `newL` is below `oldL`, appends ``it lowers Cargo [${name}] ${key}`` to `what`.

*Source: [guard.ts:2559–2578](../../../../packages/vibestack/src/guard.ts#L2559-L2578)*

### `checkClippyOrFoundry(base, was, is, what)`

Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening.

*Takes `base` (`string`), `was` (`Map<string, Map<string, string>>`), `is` (`Map<string, Map<string, string>>`), and `what` (`string[]`).*

- **If** `base` is "clippy.toml" or `base` is ".clippy.toml":
  - Sets `o` to `was.get("") ?? new Map<string, string>()`.
  - Sets `n` to `is.get("") ?? new Map<string, string>()`.
  - **For each `[k, v]` in `n`:**
    - If `/^allow-.*-in-tests$/.test(k)` and `configBool(v)` is `true` and `configBool(o.get(k))` is not `true`, appends ``it enables clippy ${k}`` to `what`.
    - **If** `/-threshold$/.test(k)`:
      - Calls `configNum(o.get(k))` (as `oldN`).
      - Calls `configNum(v)` (as `newN`).
      - If `oldN` is present and `newN` is present and `newN` exceeds `oldN`, appends ``it raises clippy ${k} from ${oldN} to ${newN}`` to `what`.
  - **For each `k` in `o.keys()`:**
    - If `/-threshold$/.test(k)` and `n` does not contain `k`, appends ``it removes clippy ${k}`` to `what`.
    - **If** `/^disallowed-/.test(k)`:
      - Calls `gained(configList(n.get(k)), configList(o.get(k)))` — The entries of `after` that `before` has fewer of. (as `removed`).
      - If `removed.length`, appends ``it removes entries from clippy ${k}`` to `what`.
  - Returns.
- **For each `name` in `new Set([...was.keys(), ...is.keys()])`:**
  - Sets `o` to `was.get(name) ?? new Map<string, string>()`.
  - Sets `n` to `is.get(name) ?? new Map<string, string>()`.
  - **For each `k` in `["fuzz_runs", "runs", "depth"]`:**
    - Calls `configNum(o.get(k))` (as `oldN`).
    - Calls `configNum(n.get(k))` (as `newN`).
    - If `oldN` is present and `newN` is present and `newN` is below `oldN`, appends ``it lowers foundry ${k} from ${oldN} to ${newN}`` to `what`.
  - If `configBool(o.get("fail_on_revert"))` is `true` and `configBool(n.get("fail_on_revert"))` is `false`, appends `"it sets foundry fail_on_revert = false"` to `what`.
  - If `configBool(o.get("ffi"))` is not `true` and `configBool(n.get("ffi"))` is `true`, appends `"it enables foundry ffi = true"` to `what`.
  - **For each `k` in `["ignored_error_codes", "exclude_lints", "ignore", "no_matc…`:**
    - Calls `gained(configList(o.get(k)), configList(n.get(k)))` — The entries of `after` that `before` has fewer of. (as `added`).
    - If `added.length`, appends ``it adds ${added.join(", ")} to foundry ${k}`` to `what`.

*Source: [guard.ts:2581–2615](../../../../packages/vibestack/src/guard.ts#L2581-L2615)*

### `yamlList(text, key)`

Extracts top-level YAML list items under a given key (`key:\n  - item` or `key: [a, b]`).

*Takes `text` (`string`) and `key` (`string`); returns `string[]`.*

- Sets `out` to `[]`.
- Calls `text.split(/\r?\n/)` (as `lines`).
- **For let i = 0; i < lines.length; i++:**
  - Calls `stripHashComment(lines[i]!).trimEnd()` (as `clean`).
  - Calls `new RegExp(String.raw`^(\s*)${key}\s*:\s*(.*)$`).exec(clean)` (as `m`).
  - If `m` is missing or false, skips to the next iteration.
  - Sets `indent` to `m[1]!.length`.
  - Calls `m[2]!.trim()` (as `rest`).
  - **If** `rest` starts with `"["`:
    - Appends `...configList(rest)` to `out`.
    - Skips to the next iteration.
  - **For let j = i + 1; j < lines.length; j++:**
    - Calls `stripHashComment(lines[j]!).trimEnd()` (as `sub`).
    - If `!sub.trim()`, skips to the next iteration.
    - Sets `subIndent` to `/^(\s*)/.exec(sub)![1]!.length`.
    - If `subIndent` is at most `indent`, exits the loop.
    - Calls `/^\s*-\s*(.+)$/.exec(sub)` (as `item`).
    - If `item`, appends `item[1]!.trim().replace(/^["']|["']$/g, "")` to `out`.
- Returns `out`.

*Source: [guard.ts:2618–2638](../../../../packages/vibestack/src/guard.ts#L2618-L2638)*

### `checkYamlLintConfig(base, before, after, what)`

Compares `.swiftlint.yml` or `detekt.yml` for lint weakening.

*Takes `base` (`string`), `before` (`string`), `after` (`string`), and `what` (`string[]`).*

- Sets `maxNumberOf` to `(text: string, key: string) => { const nums = [...text.matchAll(new RegExp(String.r…`.
- **If** `base` starts with `".swiftlint."`:
  - **For each `key` in `["disabled_rules", "excluded"]`:**
    - Calls `gained(yamlList(before, key), yamlList(after, key))` — The entries of `after` that `before` has fewer of. (as `added`).
    - If `added.length`, appends ``it adds ${added.join(", ")} to swiftlint ${key}`` to `what`.
  - **For each `key` in `["opt_in_rules", "only_rules"]`:**
    - Calls `gained(yamlList(after, key), yamlList(before, key))` — The entries of `after` that `before` has fewer of. (as `removed`).
    - If `removed.length`, appends ``it removes ${removed.join(", ")} from swiftlint ${key}`` to `what`.
  - If `/^\s*strict\s*:\s*true\b/m.test(before)` and `!/^\s*strict\s*:\s*true\b/m.test(after)`, appends `"it disables swiftlint strict"` to `what`.
  - **For each `key` in `["error", "warning"]`:**
    - Calls `maxNumberOf(before, key)` (as `o`).
    - Calls `maxNumberOf(after, key)` (as `n`).
    - If `o` is present and `n` is present and `n` exceeds `o`, appends ``it raises swiftlint ${key} limit from ${o} to ${n}`` to `what`.
  - Returns.
- Sets `countMatches` to `(text: string, re: RegExp) => [...text.matchAll(re)].length`.
- If `countMatches(after, /^\s*active\s*:\s*false\b/gm)` exceeds `countMatches(before, /^\s*active\s*:\s*false\b/gm)`, appends `"it sets a detekt rule active: false"` to `what`.
- If `countMatches(after, /^\s*active\s*:\s*true\b/gm)` is below `countMatches(before, /^\s*active\s*:\s*true\b/gm)`, appends `"it disables an active detekt rule"` to `what`.
- Calls `gained(yamlList(before, "excludes"), yamlList(after, "excludes"))` — The entries of `after` that `before` has fewer of. (as `addedExcludes`).
- If `addedExcludes.length`, appends ``it adds ${addedExcludes.join(", ")} to detekt excludes`` to `what`.
- **For each `key` in `["maxIssues", "threshold", "maxLineLength"]`:**
  - Calls `maxNumberOf(before, key)` (as `o`).
  - Calls `maxNumberOf(after, key)` (as `n`).
  - If `o` is present and `n` is present and `n` exceeds `o`, appends ``it raises detekt ${key} from ${o} to ${n}`` to `what`.

*Source: [guard.ts:2641–2675](../../../../packages/vibestack/src/guard.ts#L2641-L2675)*

### `loosensPolyglotConfig(file, call)`

How an edit of a polyglot lint, typecheck, or stage config weakens enforcement, when it does.

*Takes `file` (`string`) and `call` (`ToolCall`); returns `string | undefined`.*

- Calls `editedText(file, call)` — Applies a Write or Edit tool call's replacement to the file currently on disk. (as `edited`).
- Returns `undefined` if `edited` is missing or false.
- Sets `{ before, after }` to `edited`.
- Calls `path.basename(file)` (as `base`).
- Sets `what` to `[]`.
- **If** `base` is "pyrightconfig.json":
  - Sets `oldObj` to `undefined`.
  - Sets `newObj` to `undefined`.
  - Tries to updates `oldObj = JSON.parse(before) as Record<string, unknown>`; if that fails, returns `undefined`.
  - Tries to updates `newObj = JSON.parse(after) as Record<string, unknown>`; if that fails, returns `"it leaves invalid JSON in pyrightconfig.json"`.
  - Calls `checkPyrightMap(new Map(Object.entries(oldObj)), new Map(Object.entries(newObj)), "pyri…` — Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening..
- **Otherwise:**
  - **If** `base` is "vibestack.json":
    - Calls `checkVibestackJson(before, after, what)` — Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness..
  - **Otherwise:**
    - **If** `base` is "pyproject.toml" or `base` is "ruff.toml" or `base` is ".ruff.toml":
      - Calls `parseSectionConfig(before)` — Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets. (as `was`).
      - Calls `parseSectionConfig(after)` — Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets. (as `is`).
      - Calls `checkRuffSections(was, is, base === "pyproject.toml" ? "tool.ruff" : "", what)` — Compares Ruff lint sections between two TOML section maps..
      - **If** `base` is "pyproject.toml":
        - **For each `sec` in `["tool.pyright", "tool.basedpyright"]`:**
          - **If** `was` already contains `sec` or `is` already contains `sec`:
            - Sets `toMap` to `(m?: Map<string, string>) => new Map([...(m ?? new Map<string, string>())].map(([k,…`.
            - Calls `checkPyrightMap(toMap(was.get(sec)), toMap(is.get(sec)), sec, what)` — Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening..
        - Calls `checkMypySections(was, is, ["tool.mypy"], what)` — Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening..
    - **Otherwise:**
      - **If** `base` is "mypy.ini" or `base` is ".mypy.ini":
        - Calls `parseSectionConfig(before, true)` — Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets. (as `was`).
        - Calls `parseSectionConfig(after, true)` — Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets. (as `is`).
        - Calls `[...new Set([...was.keys(), ...is.keys()])].filter((k) => k === "mypy" || k.startsWith(…` (as `names`).
        - Calls `checkMypySections(was, is, names, what)` — Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening..
      - **Otherwise:**
        - **If** `base` is "Cargo.toml":
          - Calls `checkCargoLints(parseSectionConfig(before), parseSectionConfig(after), what)` — Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening..
        - **Otherwise:**
          - **If** `base` is "clippy.toml" or `base` is ".clippy.toml" or `base` is "foundry.toml":
            - Calls `checkClippyOrFoundry(base, parseSectionConfig(before), parseSectionConfig(after), what)` — Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening..
          - **Otherwise:**
            - If `base` starts with `".swiftlint."` or `base` starts with `"detekt."`, calls `checkYamlLintConfig(base, before, after, what)` — Compares `.swiftlint.yml` or `detekt.yml` for lint weakening..
- Returns `what.length ? what.join("; ") : undefined`.

*Source: [guard.ts:2678–2715](../../../../packages/vibestack/src/guard.ts#L2678-L2715)*

### `worktreeTarget(words, dir)`

Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none.

*Takes `words` (`string[]`) and `dir` (`string`); returns `{ target: string; base: string; } | undefined`.*

- Returns `undefined` if `words[0]` is not "git".
- Calls `gitArgs(words.slice(1), dir)` — git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments. (as `{ base, rest }`).
- Returns `undefined` if `rest[0]` is not "worktree" or `rest[1]` is not "add".
- **For let at = 2; at < rest.length; at++:**
  - **If** `/^(?:-b|-B|--reason)$/.test(rest[at]!)`:
    - Increments `at`.
  - **Otherwise:**
    - Returns `{ target: rest[at]!, base }` if `!rest[at]!.startsWith("-")`.
- Returns `undefined`.

*Source: [guard.ts:2718–2727](../../../../packages/vibestack/src/guard.ts#L2718-L2727)*

### `decideSegment(words, dir)`

The guard's verdict on one segment's command, before what it writes and deletes.

*Takes `words` (`string[]`) and `dir` (`string`); returns `Verdict | undefined`.*

- Calls `command(words)` — A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`. (as `[tool = "", ...args]`).
- Calls `/^(?:vibestack|spec|vibestack-hook)$/.test(tool)` (as `vibestack`).
- Returns `{ kind: "ask", reason: UNPROVED_REASON }` if `vibestack` and `args[0]` is "accept" and `args.some((arg) => /^(?:--)?unproved$/.test(arg))`.
- Returns `{ kind: "ask", reason: REMOTE_REASON }` if `(tool === "vibestack-remote" && (/^(?:destroy|setup|add|enable|disable)$/.test(args[0] ?? "") || (args[0] === "gc" && args.includes("--yes"…`.
- Returns `{ kind: "ask", reason: HOOK_REASON }` if `vibestack` and `args.slice(0, 3).join(" ")` is "worktrees hook uninstall" or `(words[0]` is `"git" && configOff(gitArgs(words.slice(1), dir).r…`.
- Calls `worktreeTarget(words, dir)` — Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none. (as `worktree`).
- **If** `worktree`:
  - Calls `resolveWord(worktree.base, worktree.target)` — The file a word names, from the directory it is used in. (as `target`).
  - Calls `projectOf(path.join(worktree.base, "-"))` — The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root. (as `repository`).
  - Sets `inside` to `repository !== undefined && !path.relative(repository, target).startsWith("..")`.
  - Returns `{ kind: "deny", reason: TEMPORARY_REASON }` if `TEMPORARY_WORD.test(worktree.target)` or `TEMPORARY.test(target)` and `inside` is missing or false.
- Returns `undefined`.

*Source: [guard.ts:2730–2745](../../../../packages/vibestack/src/guard.ts#L2730-L2745)*

### `onlyRead(script, at, literal)`

Whether a string in a program is there only as what a call reads: `open(X)`, `open(X, "r", encoding="utf-8")`, Perl's `open(F, "<", X)` or `open(F, "<X")`, `openSync(X, "r")`, `readFileSync(X)`, `require(X)`, `Path(X).read_text()`, `File.read(X)`, or the source of a copy, which stays where it is.

*Takes `script` (`string`), `at` (`number`), and `literal` (`string`); returns `boolean`.*

- Calls `script.slice(Math.max(0, at - 60), at)` (as `before`).
- Calls `script.slice(at + literal.length, at + literal.length + 160)` (as `after`).
- Returns `true` if `new RegExp(`${PERL_OPEN}$`).test(before)` and `/^['"]\s*<(?!<)/.test(literal)`.
- Returns `true` if `new RegExp(`${PERL_OPEN}['"]` is below `['"]\\s*,\\s*$`).test(before)`.
- If `/\bopenSync\s*\(\s*$/.test(before)`, returns the result of `/^\s*(?:\)|,\s*['"]rs?['"]\s*[,)])/.test(after)`.
- If `/\bopen\s*\(\s*$/.test(before)`, returns the result of `new RegExp(String.raw`^(?:\s*,\s*${READ_MODE})?(?:\s*,\s*${READ_KEYWORD})*\s*,?\s*\)`).…`.
- If `/\b(?:readFileSync|readFile|require|File\.read|File\.readlines|IO\.read)\s*\(\s*$/.test(before)`, returns the result of `/^\s*[,)]/.test(after)`.
- If `/\b(?:copyFileSync|copyFile|cpSync|copyfile|copy2?|copytree|cp|cp_r|copy_file)\s*\(\s*$/.test(before)`, returns the result of `/^\s*,/.test(after)`.
- Returns `/\bPath\s*\(\s*$/.test(before) && new RegExp(String.raw`^\s*\)\s*\.(?:read_text|read_byte…`.

*Source: [guard.ts:2773–2782](../../../../packages/vibestack/src/guard.ts#L2773-L2782)*

### `onlyText(script, at, literal, text)`

Whether a string in a program is text rather than a path it may write: a sentence, a bare extension such as `.md`, an argument of a string method such as `replace` or `endsWith`, or one side of a comparison.

*Takes `script` (`string`), `at` (`number`), `literal` (`string`), and `text` (`string`); returns `boolean`.*

Calls `script.slice(Math.max(0, at - 60), at)` (as `before`), calls `script.slice(at + literal.length, at + literal.length + 8)` (as `after`), and returns `/\s/.test(text) || path.basename(text).startsWith(".") || /\.(?:replace|replaceAll|endswi…`.

*Source: [guard.ts:2788–2793](../../../../packages/vibestack/src/guard.ts#L2788-L2793)*

### `languageOf(verb)`

The language an interpreter reads, as far as how its strings are written goes.

*Takes `verb` (`string`); returns `string`.*

Returns `/^python/.test(verb) ? "python" : /^(?:node|nodejs|bun|tsx|deno)$/.test(verb) ? "js" : ve…`.

*Source: [guard.ts:2799](../../../../packages/vibestack/src/guard.ts#L2799)*

### `programStrings(script, language)`

The strings of an inline program in order: a Python triple-quoted string whole, a JavaScript template literal across its lines, any other string on one line; backticks quote only in JavaScript, and a Python or Ruby comment holds none.

*Takes `script` (`string`) and `language` (`string`); returns `ProgramString[]`.*

- Sets `out` to `[]`.
- **For let i = 0; i < script.length; i++:**
  - Sets `ch` to `script[i]`.
  - **If** `ch` is "#" and `language` is "python" or `language` is "ruby":
    - Updates `i = endOfLine(script, i) - 1`.
    - Skips to the next iteration.
  - If `ch` is not '"' and `ch` is not "'" and `ch` is not "`" or `language` is not "js", skips to the next iteration.
  - **If** `language` is "python" and `script.startsWith(ch.repeat(3), i)`:
    - Calls `script.indexOf(ch.repeat(3), i + 3)` (as `close`).
    - Sets `end` to `script.length` when `close` is `-1`, otherwise `close + 3`.
    - Appends `{ at: i, end, raw: script.slice(i, end), text: script.slice…` to `out`.
    - Updates `i = end - 1`.
    - Skips to the next iteration.
  - Sets `j` to `i + 1`.
  - **For j < script.length && script[j] !== ch && (ch === "`" || scr…:**
    - Updates `j += script[j] === "\\" ? 2 : 1`.
  - If `script[j]` is not `ch`, skips to the next iteration.
  - If `j` exceeds `i + 1`, appends `{ at: i, end: j + 1, raw: script.slice(i, j + 1), text: scr…` to `out`.
  - Updates `i = j`.
- Returns `out`.

*Source: [guard.ts:2805–2824](../../../../packages/vibestack/src/guard.ts#L2805-L2824)*

### `unquoted(script, strings)`

A program's text with its strings blanked, so what is left is code.

*Takes `script` (`string`) and `strings` (`readonly ProgramString[]`); returns `string`.*

- Sets `out` to `""`.
- Sets `last` to `0`.
- **For each `{ at, end }` in `strings`:**
  - Updates `out += script.slice(last, at) + " ".repeat(end - at)`.
  - Updates `last = end`.
- Returns `out + script.slice(last)`.

*Source: [guard.ts:2827–2831](../../../../packages/vibestack/src/guard.ts#L2827-L2831)*

### `expressionEnd(code, from, colon?, comma?)`

Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set.

*Takes `code` (`string`), `from` (`number`), optional `colon` (`boolean`), and optional `comma` (`boolean`); returns `number`.*

- Sets `depth` to `0`.
- **For let i = from; i < code.length; i++:**
  - Sets `ch` to `code[i]`.
  - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
    - Increments `depth`.
  - **Otherwise:**
    - **If** `ch` is ")" or `ch` is "]" or `ch` is "}":
      - Returns `i` if `--depth` is below `0`.
    - **Otherwise:**
      - Returns `i` if `depth` is `0` and `ch` is "\n" or `ch` is ";" or `colon` and `ch` is ":" or `comma` and `ch` is ",".
- Returns `code.length`.

*Source: [guard.ts:2834–2843](../../../../packages/vibestack/src/guard.ts#L2834-L2843)*

### `callArguments(code, open, script)`

The arguments of the call whose `(` is at `open` in a program's code, as spans of the program.

*Takes `code` (`string`), `open` (`number`), and `script` (`string`); returns `{ from: number; to: number; }[]`.*

- Sets `out` to `[]`.
- **For let from = open + 1; from < code.length; :**
  - Calls `expressionEnd(code, from, false, true)` — Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set. (as `to`).
  - If `script.slice(from, to).trim()`, appends `{ from, to }` to `out`.
  - If `code[to]` is not ",", exits the loop.
  - Updates `from = to + 1`.
- Returns `out`.

*Source: [guard.ts:2846–2855](../../../../packages/vibestack/src/guard.ts#L2846-L2855)*

### `receiverStart(code, dot)`

The start of the expression a method is called on, its `.` at `dot`: names, dots and bracketed groups back to where it begins.

*Takes `code` (`string`) and `dot` (`number`); returns `number`.*

- Sets `at` to `dot`.
- **For ; ; :**
  - **For at > 0 && /\s/.test(code[at - 1]!):**
    - Decrements `at`.
  - **If** `code[at - 1]` is ")" or `code[at - 1]` is "]":
    - Sets `depth` to `0`.
    - **For at--; at >= 0; at--:**
      - Sets `ch` to `code[at]`.
      - **If** `ch` is ")" or `ch` is "]":
        - Increments `depth`.
      - **Otherwise:**
        - If `ch` is "(" or `ch` is "[" and `--depth` is `0`, exits the loop.
    - Skips to the next iteration.
  - Sets `name` to `/[\w$.]+$/.exec(code.slice(0, at))?.[0]`.
  - Returns `at` if `name` is missing or false.
  - Updates `at -= name.length`.
  - Returns `at` if `code[at - 1]` is not ")" and `code[at - 1]` is not "]".

*Source: [guard.ts:2858–2872](../../../../packages/vibestack/src/guard.ts#L2858-L2872)*

### `writeTargets(script, strings, language, deletes?)`

Where an inline program writes, or with `deletes` deletes: the strings that name a file a call writes, moves, copies or links to (or deletes), directly, joined into one, or through the names it assigns them to or loops over, with a relative one under a temporary or home directory left out; `traced` is false where a target is built from something the guard cannot follow (a function's parameter or result, an attribute, a mode it cannot read), so every string must be taken as one it may write.

*Takes `script` (`string`), `strings` (`readonly ProgramString[]`), `language` (`string`), and optional `deletes` (`boolean`); returns `{ reached: Set<ProgramString>; traced: boolean; }`.*

- Calls `unquoted(script, strings)` — A program's text with its strings blanked, so what is left is code. (as `code`).
- Sets `reached` to `new Set<ProgramString>()`.
- Sets `spans` to `[]`.
- Sets `traced` to `true`.
- Sets `stringAt` to `(span: { from: number; to: number }) => strings.filter(({ at }) => at >= span.from …`.
- Sets `target` to `(args: { from: number; to: number }[], at: number) => { const arg = args[at]; if (a…`.
- Sets `moduleCall` to `(index: number) => { const before = code.slice(Math.max(0, index - 60), index); if …`.
- **For each `match` in `code.matchAll(deletes ? DELETES_FIRST : WRITES_FIRST)`:**
  - If `deletes` is missing or false or `moduleCall(match.index)` is not `false`, calls `target(callArguments(code, match.index + match[0].length - 1, script), 0)`.
- **For each `match` in `code.matchAll(deletes ? RECEIVER_DELETES : /$^/g)`:**
  - Appends `{ from: receiverStart(code, match.index), to: match.index }` to `spans`.
- **For each `match` in `deletes ? [] : code.matchAll(WRITES_SECOND)`:**
  - Calls `moduleCall(match.index)` (as `module`).
  - Calls `match[0].replace(/\s*\($/, "")` (as `name`).
  - If `module` is `false` and `name` is not "rename", skips to the next iteration.
  - Calls `target(callArguments(code, match.index + match[0].length - 1, script), module === false…`.
- **For each `match` in `deletes ? [] : code.matchAll(RECEIVER_WRITES)`:**
  - Appends `{ from: receiverStart(code, match.index), to: match.index }` to `spans`.
- **For each `match` in `deletes ? [] : code.matchAll(OPENS)`:**
  - If `language` is "perl", skips to the next iteration.
  - Sets `open` to `match.index + match[0].length - 1`.
  - Calls `callArguments(code, open, script)` — The arguments of the call whose `(` is at `open` in a program's code, as spans of the program. (as `args`).
  - Sets `receiver` to `moduleCall(match.index) === false`.
  - Sets `modes` to `args` when `receiver`, otherwise `args.slice(1)`.
  - Calls `modes.some(({ from, to }, n) => { const arg = script.slice(from, to).trim(), quoted = s…` (as `writes`).
  - If `writes` is missing or false, skips to the next iteration.
  - **If** `receiver`:
    - Calls `code.lastIndexOf(".", match.index)` (as `dot`).
    - Appends `{ from: receiverStart(code, dot), to: dot }` to `spans`.
  - **Otherwise:**
    - Calls `target(args, 0)`.
- **If** `language` is "perl" and `deletes` is missing or false:
  - **For each `match` in `code.matchAll(new RegExp(String.raw`${PERL_OPEN}`, "g"))`:**
    - Calls `callArguments(`(${code.slice(match.index + match[0].length)}`, 0, `(${script.slice(matc…` (as `args`).
    - Sets `mode` to `args[0] && stringAt(args[0]).find(({ raw }) => script.slice(args[0]!.from, args[0]!…`.
    - **If** `mode` is missing or false:
      - Updates `traced = false`.
      - Skips to the next iteration.
    - If `/^\s*` is below `/.test(mode.text)` or `!/^\s*(?:\+?>|\+<)/.test(mode.text)`, skips to the next iteration.
    - **If** `/^\s*(?:\+?>>?|\+<)\s*$/.test(mode.text)`:
      - Calls `target(args, 1)`.
    - **Otherwise:**
      - Appends `args[0]!` to `spans`.
  - If `/\bsysopen\b/.test(code)`, updates `traced = false`.
- Sets `bindings` to `(name: string) => { const escaped = name.replaceAll("$", "\\$"), found: { from: num…`.
- Sets `visited` to `new Map<string, boolean>()`.
- Sets `temporary` to `(span: { from: number; to: number }, depth: number): boolean => TEMPORARY_BASE.test…`.
- Sets `starts` to `new Set(strings.map(({ at }) => at))`.
- Sets `names` to `(span: { from: number; to: number }) => [...code.slice(span.from, span.to).matchAll…`.
- Sets `follow` to `(span: { from: number; to: number }, under: boolean, depth: number) => { const temp…`.
- If `spans.length` is missing or false, updates `traced = false`.
- **For each `span` in `spans`:**
  - Calls `follow(span, false, 0)`.
- Returns `{ reached, traced }`.

*Source: [guard.ts:2904–2987](../../../../packages/vibestack/src/guard.ts#L2904-L2987)*

### `enclosingBrackets(code, strings)`

Where each string of a program sits: the bracket that encloses it, or -1 outside every bracket.

*Takes `code` (`string`) and `strings` (`readonly ProgramString[]`); returns `Map<ProgramString, number>`.*

- Sets `out` to `new Map<ProgramString, number>()`.
- Sets `stack` to `[]`.
- Sets `next` to `0`.
- **For let i = 0; i <= code.length && next < st…; i++:**
  - **For next < strings.length && strings[next]!.at === i:**
    - Saves `strings[next++]!` in `out`.
  - Sets `ch` to `code[i]`.
  - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
    - Appends `i` to `stack`.
  - **Otherwise:**
    - If `ch` is ")" or `ch` is "]" or `ch` is "}", calls `stack.pop()`.
- Returns `out`.

*Source: [guard.ts:2990–3000](../../../../packages/vibestack/src/guard.ts#L2990-L3000)*

### `mentioned(script, string, open)`

Whether a string a program does not write to is text rather than a path: a sentence, or what a value is tested not to start with, end with or be one of, as `not p.startswith("gen/")` or `d not in ("gen", ".spec-cache")`; never a value it loops over, compares, replaces or picks files by, which may become a path.

*Takes `script` (`string`), `string` (`ProgramString`), and `open` (`number`); returns `boolean`.*

Returns `true` if `/\s/.test(string.text)`, returns `true` if `/(?:\bnot\s+|!\s*)[\w$.()[\]]*\.\s*(?:startswith|startsWith|endswith|endsWith|includes|match|test|fullmatch|search|has)\s*\(\s*[([]?\s*(?:[…`, and returns `open !== -1 && /\bnot\s+in\s*$/.test(script.slice(Math.max(0, open - 20), open))`.

*Source: [guard.ts:3007–3011](../../../../packages/vibestack/src/guard.ts#L3007-L3011)*

### `scriptVerdicts(scripts, dir, words)`

The guard's verdicts on the inline programs a segment hands an interpreter: each string in it that names a file the tools own (a glob that may match one too, where the program expands globs), recorded evidence, a hook file or an ESLint config beside a call that writes, or a test beside one that deletes, and a new Markdown document a call writes to. A string the program only reads from, or names only as text that no call writes to, is passed over. Perl's mode before a path (`">gen/a.ts"`) is taken off it.

*Accepts props `scripts`, `dir`, and `words`; returns `Verdict[]`.*

Calls `languageOf(words[0] ?? "")` — The language an interpreter reads, as far as how its strings are written goes. (as `language`), then returns the result of `(scripts ?? []).flatMap((script) => { const writes = SCRIPT_WRITES.test(script), delete…`.

*Source: [guard.ts:3020–3047](../../../../packages/vibestack/src/guard.ts#L3020-L3047)*

### `inside(dir, file)`

A path as it was written from the directory it was found from, or nothing where it lies outside that directory.

*Takes `dir` (`string`) and `file` (`string`).*

Calls `path.relative(dir, file)` (as `relative`), then returns `relative.startsWith("..") ? "" : relative`.

*Source: [guard.ts:3050](../../../../packages/vibestack/src/guard.ts#L3050)*

### `replacedLater(parts)`

Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does.

*Takes `parts` (`Segment[]`); returns `(file: string, at: number) => boolean`.*

- **For let next = at + 1; next < parts.length; next++:**
  - Returns `false` if `!/^(?:&&|;|\n)$/.test(parts[next - 1]!.then ?? "")`.
  - Sets `{ words: [verb = "", ...rest], dir, los…` to `parts[next]`.
  - If `lost`, skips to the next iteration.
  - Sets `{ base, rest: args }` to `gitArgs(rest, dir)` when `verb` is "git", otherwise `{ base: dir, rest: ["mv", ...rest] }`.
  - Returns `true` if `verb` is "rm" and `operands(rest).some((word) => resolveWord(dir, word) === file)`.
  - **If** `verb` is "mv" or `verb` is "git" and `args[0]` is "mv" and `!dryRun(args)`:
    - Calls `copies("mv", args.slice(1), base)` — Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes. (as `{ targets, sources }`).
    - Sets `onto` to `resolveWord(base, targets[0]!)` when `targets.length` is `1`, otherwise `undefined`.
    - Returns `true` if `sources.length` is `1` and `resolveWord(base, sources[0]!) === file` and `onto` is present and `statOf(onto, true)?.isFile()`.
- Returns `false`.

*Source: [guard.ts:3057–3073](../../../../packages/vibestack/src/guard.ts#L3057-L3073)*

### `decideCommand(line, cwd)`

The guard's decision on one shell command line: a refusal over a question, a question over letting it through.

*Takes `line` (`string`) and `cwd` (`string`); returns `Verdict`.*

- Updates `passedMaybe = new Set()`.
- Calls `ignoredPaths.clear()`.
- Calls `segments(line, cwd)` — The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them. (as `parts`).
- Sets `maybe` to `(file: string, from: number) => { if (passedMaybe.has(file) && verdicts.length > fr…`.
- Calls `parts.flatMap(({ words, dir }) => decideSegment(words, dir) ?? [])` (as `verdicts`).
- Appends `...parts.flatMap(placesOf).flatMap(scriptVerdicts)` to `verdicts`.
- Calls `replacedLater(parts)` — Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does. (as `replaced`).
- **For each `{ file, restore, mode, reloca…` in `parts.flatMap((part, at) => writesOf([part]).map((write) =>…`:**
  - Sets `from` to `verdicts.length`.
  - If `hookFile(file)`, appends `{ kind: "ask", reason: HOOK_REASON }` to `verdicts`.
  - **If** `mode`:
    - Calls `maybe(file, from)`.
    - Skips to the next iteration.
  - If `isAnyLintConfig(file)`, appends `{ kind: "ask", reason: LINT_SHELL_REASON }` to `verdicts`.
  - Sets `owned` to `undefined` when `restore` is "head", otherwise `ownedReason(file)`.
  - **If** `unsure` is present:
    - If `owned` or `EVIDENCE.test(file)` or `OWNED_NAME.test(inside(unsure, file))`, appends `{ kind: "ask", reason: LOST_REASON }` to `verdicts`.
  - **Otherwise:**
    - **If** `owned`:
      - Appends `{ kind: "deny", reason: `Not editable: ${owned}.` }` to `verdicts`.
    - **Otherwise:**
      - **If** `EVIDENCE.test(file)`:
        - Appends `{ kind: "ask", reason: EVIDENCE_REASON }` to `verdicts`.
      - **Otherwise:**
        - If `restore` is missing or false and `relocated` is missing or false and `!replaced(file, at)` and `isNewDocument(file)`, appends `{ kind: "deny", reason: DOCUMENT_REASON }` to `verdicts`.
  - Calls `maybe(file, from)`.
- Calls `deletesOf(parts)` — What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes. (as `removals`).
- Calls `filesUnderAll(removals.filter(({ listed, cached, unsure }) => !listed && !cached && uns…` — The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there. (as `under`).
- **For each `{ file, to, listed, cached, u…` in `removals`:**
  - Sets `from` to `verdicts.length`.
  - If `hookFile(file)` or `cached` is missing or false and `holdsHook(file, cwd)`, appends `{ kind: "ask", reason: HOOK_REASON }` to `verdicts`.
  - If `cached` is missing or false and `isAnyLintConfig(file)`, appends `{ kind: "ask", reason: LINT_SHELL_REASON }` to `verdicts`.
  - **If** `cached`:
    - Calls `maybe(file, from)`.
    - Skips to the next iteration.
  - **If** `unsure` is present:
    - If `TEST_FILE.test(inside(unsure, file))` or `EVIDENCE.test(inside(unsure, file))` or `removesTest(file)`, appends `{ kind: "ask", reason: LOST_REASON }` to `verdicts`.
    - Skips to the next iteration.
  - Sets `discarded` to `(gone: string) => { const root = to === undefined ? projectOf(gone) : undefined; re…`.
  - Sets `lost` to `(gone: string) => discarded(gone) || (to !== undefined && removesTest(path.join(to,…`.
  - Calls `lost(file)` (as `reason`).
  - **For each `gone` in `reason || listed ? [] : under.get(file) ?? []`:**
    - If `reason = lost(gone)`, exits the loop.
  - If `reason`, appends `{ kind: "ask", reason }` to `verdicts`.
  - Calls `maybe(file, from)`.
- Returns `verdicts.find(({ kind }) => kind === "deny") ?? verdicts[0] ?? ALLOW`.

*Source: [guard.ts:3076–3112](../../../../packages/vibestack/src/guard.ts#L3076-L3112)*

### `decide(call)`

The guard's decision on one tool call.

*Takes `call` (`ToolCall`); returns `Verdict`.*

- **If** `call.filePath`:
  - Calls `path.resolve(call.cwd, call.filePath)` (as `file`).
  - Calls `ownedReason(file)` — Why the tools own this file, if they do. (as `owned`).
  - Returns `{ kind: "deny", reason: `Not editable: ${owned}.` }` if `owned`.
  - Returns `{ kind: "deny", reason: DOCUMENT_REASON }` if `/^(write|create|notebookedit)$/i.test(call.tool)` and `isNewDocument(file)`.
  - Returns `{ kind: "ask", reason: HOOK_REASON }` if `/^(?:write|create|edit|multiedit)$/i.test(call.tool)` and `hookFile(file)` and `turnsGuardOff(file, call)`.
  - Sets `loosened` to `/^(?:write|create|edit|multiedit)$/i.test(call.tool) ? (isEslintConfig(file) ? loos…`.
  - Returns `{ kind: "ask", reason: LINT_REASON(loosened) }` if `loosened`.
  - Returns `{ kind: "ask", reason: EVIDENCE_REASON }` if `EVIDENCE.test(file)` and `fs.existsSync(file)`.
- Returns `call.command ? decideCommand(call.command, call.cwd) : ALLOW`.

*Source: [guard.ts:3115–3129](../../../../packages/vibestack/src/guard.ts#L3115-L3129)*

### `readCall(input, fallbackCwd)`

The tool call in a Claude Code or Factory Droid PreToolUse payload.

*Takes `input` (`Record<string, unknown>`) and `fallbackCwd` (`string`); returns `ToolCall`.*

- Sets `toolInput` to `typeof input.tool_input === "object" && input.tool_input !== null ? input.tool_inpu…`.
- Sets `text` to `value` when `(value: unknown) => typeof value === "string"` and `value` is not "", otherwise `undefined`.
- Sets `pair` to `(value: unknown): EditPair[] => { if (typeof value !== "object" || value === null) …`.
- Sets `edits` to `toolInput.edits.flatMap(pair)` when `Array.isArray(toolInput.edits)`, otherwise `pair(toolInput)`.
- Returns `{ tool: text(input.tool_name) ?? "", filePath: text(toolInput.file_path) ?? text(toolInpu…`.

*Source: [guard.ts:3132–3150](../../../../packages/vibestack/src/guard.ts#L3132-L3150)*

### `reply(verdict)`

The hook's reply in the PreToolUse schema Claude Code and Factory Droid share; nothing when the call may go ahead.

*Takes `verdict` (`Verdict`); returns `string`.*

Returns `""` if `verdict.kind` is "allow", then returns the result of `JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision:…`.

*Source: [guard.ts:3153–3156](../../../../packages/vibestack/src/guard.ts#L3153-L3156)*

### `preToolCommand(cwd)`

`vibestack worktrees hook pre-tool`: read the host's PreToolUse payload on stdin and print the guard's reply. It never fails the tool call itself.

*Takes `cwd` (`string`); returns `number`.*

- Sets `input` to `undefined`.
- Tries to updates `input = JSON.parse(fs.readFileSync(0, "utf8"))`; if that fails, returns `0`.
- Returns `0` if `input` is not an object or `input` is null.
- Sets `verdict` to `undefined`.
- Tries to updates `verdict = decide(readCall(input as Record<string, unknown>, cwd))`; if that fails, updates `verdict = { kind: "ask", reason: `The guard could not check this call…`.
- Calls `process.stdout.write(reply(verdict))`.
- Returns `0`.

*Source: [guard.ts:3159–3169](../../../../packages/vibestack/src/guard.ts#L3159-L3169)*
