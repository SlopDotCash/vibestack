# Module Specification: `guard.ts`

- **Source:** `packages/vibestack/src/guard.ts` (TypeScript, rev `60b54ae2b4b0`)
- **Coverage:** 266 explained · 0 partial · 0 opaque (266 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `EditPair` | `oldString: string`, `newString: string`, `replaceAll?: boolean` — *Intent: One replacement an Edit or MultiEdit call makes.* | `guard.ts:L8` |
| export interface | `ToolCall` | `tool: string`, `filePath?: string`, `command?: string`, `content?: string`, `edits?: EditPair[]`, `cwd: string` — *Intent: A tool call an agent host is about to make, as its PreToolUse hook receives it: a Write's new text and an Edit's replacements too.* | `guard.ts:L11-L18` |
| export type | `Verdict` | { kind: "allow" } \| { kind: "deny" \| "ask"; reason: string } — *Intent: What the guard says: nothing, a refusal, or a question for the user, each with the reason the agent is shown.* | `guard.ts:L21` |
| type | `Found` | (from: number, to: number, backticks: boolean) => void — *Intent: Where `found` is told the body of a command substitution lies, and whether it is in backticks.* | `guard.ts:L209` |
| interface | `Wrapper` | `options: boolean`, `values: Set<string>`, `letters: string`, `positional?: number` — *Intent: Words that run the command after them: each wrapper's options that take the next word as their value, whether it takes options at all, and how many operands come before the command (`timeout`'s duration). Keywords such as `then` take none; `--` ends any wrapper's options.* | `guard.ts:L238` |
| interface | `FindTest` | `whole: boolean`, `pattern: RegExp` — *Intent: A `find` test of a path: a `-name` pattern of its last part, or a `-path` pattern of the whole path as find prints it.* | `guard.ts:L542` |
| interface | `Printed` | `lines: string[]`, `ordered: boolean`, `maybe: boolean` — *Intent: The lines a command prints for the next one in its pipe: whether they are in an order the guard knows (git's), and whether a filter it cannot read may have passed on any of them.* | `guard.ts:L616` |
| export interface | `Segment` | `words: string[]`, `dir: string`, `writes: string[]`, `reads: string[]`, `feeder?: Segment`, `lost?: Lost`, `scripts?: string[]`, `then?: string` — *Intent: One simple command of a shell line: its words with quotes taken off, where it runs, the files its redirections write and read, and the command piped into it; `lost` when a `cd` before it went where the guard cannot know, so `dir` is a guess, or the directories it may be in when a `cd` went through a variable the guard knows several values of; `scripts` the inline programs it hands an interpreter such as `node -e` or `python3 -`, and `then` the operator after it.* | `guard.ts:L818` |
| type | `Lost` | boolean \| string[] — *Intent: Whether a `cd` lost the directory: false, true where the guard cannot know it, or the directories it may be.* | `guard.ts:L821` |
| type | `Binding` | string[] \| (() => string[]) — *Intent: The values a shell variable may hold, or how to work them out when they are the paths a command prints.* | `guard.ts:L827` |
| interface | `Place` | `dir: string`, `lost: Lost`, `listDir: string`, `listLost: Lost`, `stack: { dir: string; lost: Lost }[]`, `old?: string`, `oldLost?: Lost`, `vars: Map<string, Binding>` — *Intent: Where the shell's directory stands: the directory and whether a `cd` lost it, the one the current and-or list began in, `pushd`'s stack, `$OLDPWD`, and the variables an assignment, a `for` list or a `read` loop gave values the guard knows.* | `guard.ts:L833` |
| interface | `Heredoc` | `tag: string`, `quoted: boolean`, `reader: { dir?: string; program?: Segment }` — *Intent: A heredoc waiting for its body, and the command it feeds, through a bare `cat` piped into it too: `dir` is set where that command is a shell that runs it, `program` where it is an interpreter that does.* | `guard.ts:L945` |
| interface | `Write` | `file: string`, `restore?: "head" \| "rev"`, `mode?: boolean`, `relocated?: boolean`, `unsure?: string` — *Intent: A file a command writes; `restore` says it is put back from `HEAD` or another revision, `mode` that only its permissions change, `relocated` that it is a Markdown document of the project that `mv` or `ln` puts in place (or `cp` as CLAUDE.md or AGENTS.md, or under its own name where git ignores it), and `unsure` the directory it was found from after a `cd` that went where the guard cannot know, so the file may be another.* | `guard.ts:L1297` |
| interface | `Removal` | `file: string`, `to?: string`, `listed?: boolean`, `cached?: boolean`, `unsure?: string` — *Intent: A path a command takes away, where `mv` puts it, whether what lies under it is listed already, whether only git's index lets it go (`git rm --cached`), and the directory it was found from after a `cd` that went where the guard cannot know.* | `guard.ts:L1440` |
| interface | `Reach` | `rule: string`, `glob: string`, `ignores: string[]`, `at: number`, `options?: Option` — *Intent: A rule a config entry sets to a severity, for one of the entry's globs, past the globs it ignores; `at` is where the entry opens and `options` what it gives the rule after its severity.* | `guard.ts:L1837` |
| type | `Option` | { kind: "string" \| "number" \| "name"; value: string } \| { kind: "list"; items: Option[] } \| { kind: "object"; entries: … — *Intent: A value of a rule's options as the guard reads it: a string, a number, a name it could not resolve, a list or an object's keys in order.* | `guard.ts:L1856` |
| interface | `Leaf` | `kind: "string" \| "number" \| "name"`, `path: string`, `value: string`, `permits: boolean` — *Intent: A value at the end of options, at the keys that lead to it, and whether more of it lets more through.* | `guard.ts:L1963` |
| type | `LintTerms` | ReturnType<typeof lintTerms> | `guard.ts:L2122` |
| interface | `Preset` | `expression: string`, `glob: string`, `ignores: string[]`, `at: number` — *Intent: A config entry the config extends or lists whole, as `js.configs.recommended` or `designSystem(…)`, with the files it reaches and where it stands.* | `guard.ts:L2160` |
| type | `Severity` | "error" \| "off" \| "unknown" \| undefined — *Intent: What a preset's rules say of a rule, as the guard can tell: held at error, turned off or to a warning, not set, or `unknown` where it cannot read the preset.* | `guard.ts:L2202` |
| interface | `ProgramString` | `at: number`, `end: number`, `raw: string`, `text: string` — *Intent: A string in an inline program: where it opens and ends, as written, and its text between the quotes.* | `guard.ts:L2796` |

## Behaviors

### `isOwnedGenDir` (function)

- **Author intent (jsdoc):** Whether `parts[i]` is a generated `gen/` directory owned by the tools, across TS and polyglot layouts.
- **Inputs:** `parts: string[]`, `i: number`, `at: (idx: number) => string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `parts[i] !== "gen" || parts.slice(0, i).includes("fixtures")`:
   1. Returns `false`.
2. Stores as `dir`: Calls `at(i)`.
3. **If** `OWNER_MANIFESTS.some((manifest) => fs.existsSync(path.join(dir, manifest))) || …`:
   1. Returns `true`.
4. Returns `i > 0 && (parts[i - 1] === "src" || parts[i - 1] === "test") && fs.existsSync(path.join(a…`.

<details>
<summary>Details & Provenance (`guard.ts:L40-L47`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:40-47` (offsets `1266..1734`, hash `33e59bb705dd`)

</details>

### `projectOf` (function)

- **Author intent (jsdoc):** The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `fallback` to `undefined`.
2. **Loops (for)** over `let dir = path.dirname(file); ; dir = path.dirname(dir)`:
   1. **If** `WORKSPACE_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`:
      1. Returns `dir`.
   2. **If** `POLYGLOT_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`:
      1. Mutates state: fallback = dir.
   3. **If** `path.dirname(dir) === dir`:
      1. Returns `fallback`.

<details>
<summary>Details & Provenance (`guard.ts:L77-L84`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:77-84` (offsets `3407..3824`, hash `ba13d80b8bd0`)

</details>

### `statOf` (function)

- **Author intent (jsdoc):** A path's status, or undefined where there is none or it cannot be read: a path through a regular file, a directory it may not enter.
- **Inputs:** `file: string`, `follow: boolean`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `follow ? fs.statSync(file, { throwIfNoEntry: false }) : fs.lstatSync(file, { throwIfNoEnt…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L87-L89`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/guard.ts:87-89` (offsets `3966..4185`, hash `a2d2b03a5224`)

</details>

### `ownedReason` (exported function)

- **Author intent (jsdoc):** Why the tools own this file, if they do.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!OWNED_NAME.test(file)`:
   1. Returns `undefined`.
2. Stores as `root`: Calls `projectOf(file)`. *(callee intent: The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.)*
3. **If** `!root`:
   1. Returns `undefined`.
4. Stores as `parts`: Calls `path.relative(root, file).split(path.sep)`.
5. **If** `parts[0] === ".." || parts.includes("node_modules")`:
   1. Returns `undefined`.
6. Sets `at` to `(i: number) => path.join(root, ...parts.slice(0, i))`.
7. Returns `OWNED.find(({ test }) => test(parts, at))?.what`.

<details>
<summary>Details & Provenance (`guard.ts:L92-L100`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:92-100` (offsets `4235..4672`, hash `3efcb08cea64`)

</details>

### `isNewDocument` (exported function)

- **Author intent (jsdoc):** Whether writing this file would add a Markdown document that is not spec, skill, prototype or fixture input.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!/\.mdx?$/i.test(file) || fs.existsSync(file)`:
   1. Returns `false`.
2. Stores as `root`: Calls `projectOf(file)`. *(callee intent: The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.)*
3. **If** `!root`:
   1. Returns `false`.
4. Stores as `parts`: Calls `path.relative(root, file).split(path.sep)`.
5. Returns `parts[0] !== ".." && !parts.slice(0, -1).some((part) => MARKDOWN_HOMES.has(part) || part.…`.

<details>
<summary>Details & Provenance (`guard.ts:L103-L109`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:103-109` (offsets `4790..5147`, hash `eccb60c9548e`)

</details>

### `endOfSingle` (function)

- **Author intent (jsdoc):** Where the single-quoted string opening at `i` closes.
- **Inputs:** `s: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `close`: Calls `s.indexOf("'", i + 1)`.
2. Returns `close === -1 ? s.length : close`.

<details>
<summary>Details & Provenance (`guard.ts:L112`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:112-112` (offsets `5210..5337`, hash `43c7656029db`)

</details>

### `endOfLine` (function)

- **Author intent (jsdoc):** Where the line holding `i` ends.
- **Inputs:** `s: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `eol`: Calls `s.indexOf("\n", i)`.
2. Returns `eol === -1 ? s.length : eol`.

<details>
<summary>Details & Provenance (`guard.ts:L115`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:115-115` (offsets `5379..5495`, hash `58cec3e7e9f8`)

</details>

### `endOfBackticks` (function)

- **Author intent (jsdoc):** Where the backticks opening at `i` close, past escaped characters.
- **Inputs:** `s: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **Loops (for)** over `let j = i + 1; j < s.length; j++`:
   1. **If** `s[j] === "\\"`:
      1. Mutates state: Increments `j`.
      **Otherwise:**
         1. **If** `s[j] === "`"`:
            1. Returns `j`.
2. Returns `s.length`.

<details>
<summary>Details & Provenance (`guard.ts:L118-L121`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:118-121` (offsets `5571..5749`, hash `fab4370826ae`)

</details>

### `endOfDouble` (function)

- **Author intent (jsdoc):** Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies.
- **Inputs:** `s: string`, `i: number`, `found?: (from: number, to: number, backticks: boolean) …`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **Loops (for)** over `let j = i + 1; j < s.length; j++`:
   1. **If** `s[j] === "\\"`:
      1. Mutates state: Increments `j`.
      **Otherwise:**
         1. **If** `s[j] === '"'`:
            1. Returns `j`.
            **Otherwise:**
               1. **If** `s[j] === "$" && s[j + 1] === "("`:
                  1. Stores as `close`: Calls `endOfSubstitution(s, j + 1)`. *(callee intent: Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.)*
                  2. **If** `s[j + 2] !== "("`:
                     1. Calls `found?.(j + 2, close, false)`.
                     **Otherwise:**
                        1. **If** `found`:
                           1. Calls `substitutions(s, j + 3, close - 1, found)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
                  3. Mutates state: j = close.
                  **Otherwise:**
                     1. **If** `s[j] === "`"`:
                        1. Stores as `close`: Calls `endOfBackticks(s, j)`. *(callee intent: Where the backticks opening at `i` close, past escaped characters.)*
                        2. Calls `found?.(j + 1, close, true)`.
                        3. Mutates state: j = close.
2. Returns `s.length`.

<details>
<summary>Details & Provenance (`guard.ts:L124-L140`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:124-140` (offsets `5935..6553`, hash `465eff561e78`)

</details>

### `skipQuoted` (function)

- **Author intent (jsdoc):** Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.
- **Inputs:** `s: string`, `j: number`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Sets `c` to `s[j]`.
2. **If** `c === "\\"`:
   1. Returns `j + 1`.
3. **If** `c === "'"`:
   1. Returns result of: Calls `endOfSingle(s, j)`. *(callee intent: Where the single-quoted string opening at `i` closes.)*
4. **If** `c === '"'`:
   1. Returns result of: Calls `endOfDouble(s, j)`. *(callee intent: Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies.)*
5. **If** `c === "`"`:
   1. Returns result of: Calls `endOfBackticks(s, j)`. *(callee intent: Where the backticks opening at `i` close, past escaped characters.)*
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L143-L150`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/guard.ts:143-150` (offsets `6652..6919`, hash `9c84fd44b3db`)

</details>

### `endOfBraces` (function)

- **Author intent (jsdoc):** Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.
- **Inputs:** `s: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let j = i + 1; j < s.length; j++`:
   1. Stores as `skipped`: Calls `skipQuoted(s, j)`. *(callee intent: Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.)*
   2. **If** `skipped !== undefined`:
      1. Mutates state: j = skipped.
      2. **[Opaque expression]** `continue;` (`guard.ts:L157`).
   3. Sets `c` to `s[j]`.
   4. **If** `c === "$" && s[j + 1] === "("`:
      1. Mutates state: j = endOfSubstitution(s, j + 1).
      **Otherwise:**
         1. **If** `c === "{"`:
            1. Mutates state: Increments `depth`.
            **Otherwise:**
               1. **If** `c === "}" && --depth === 0`:
                  1. Returns `j`.
3. Returns `s.length`.

<details>
<summary>Details & Provenance (`guard.ts:L153-L164`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:153-164` (offsets `7027..7436`, hash `f4d7556d9de9`)

</details>

### `endOfHeredoc` (function)

- **Author intent (jsdoc):** Where the line after `at` that holds only `tag` ends: the end of a heredoc's body.
- **Inputs:** `s: string`, `at: number`, `tag: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **Loops (for)** over `; ; `:
   1. Stores as `eol`: Calls `s.indexOf("\n", at)`.
   2. Stores as `line`: Calls `s.slice(at, eol === -1 ? s.length : eol)`.
   3. **If** `line.replace(/^\t+/, "") === tag || eol === -1`:
      1. Returns `eol === -1 ? s.length : eol`.
   4. Mutates state: at = eol + 1.

<details>
<summary>Details & Provenance (`guard.ts:L167-L174`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:167-174` (offsets `7528..7820`, hash `41ea0fd430fd`)

</details>

### `endOfSubstitution` (function)

- **Author intent (jsdoc):** Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.
- **Inputs:** `s: string`, `i: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. Sets `heredocs` to `[]`.
3. Sets `cases` to `[]`.
4. **Loops (for)** over `let j = i; j < s.length; j++`:
   1. Stores as `skipped`: Calls `skipQuoted(s, j)`. *(callee intent: Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.)*
   2. **If** `skipped !== undefined`:
      1. Mutates state: j = skipped.
      2. **[Opaque expression]** `continue;` (`guard.ts:L189`).
   3. Sets `c` to `s[j]`.
   4. Sets `starts` to `j > i && /[\s;&|()<>]/.test(s[j - 1]!)`.
   5. **If** `c === "#" && starts`:
      1. Mutates state: j = endOfLine(s, j) - 1.
      **Otherwise:**
         1. **If** `starts && /^case\s/.test(s.slice(j, j + 5))`:
            1. Calls `cases.push(depth)`.
            2. Mutates state: j += 3.
            **Otherwise:**
               1. **If** `starts && /^esac(?![\w-])/.test(s.slice(j, j + 5))`:
                  1. Calls `cases.pop()`.
                  2. Mutates state: j += 3.
                  **Otherwise:**
                     1. **If** `c === "("`:
                        1. Mutates state: Increments `depth`.
                        **Otherwise:**
                           1. **If** `c === ")" && cases.at(-1) !== depth && --depth === 0`:
                              1. Returns `j`.
                              **Otherwise:**
                                 1. **If** `s.startsWith("<<<", j)`:
                                    1. Mutates state: j += 2.
                                    **Otherwise:**
                                       1. **If** `c === "<" && s[j + 1] === "<"`:
                                          1. Stores as `tag`: Calls `HEREDOC.exec(s.slice(j))`.
                                          2. **If** `tag`:
                                             1. Calls `heredocs.push(tag[2]!)`.
                                             2. Mutates state: j += tag[0].length - 1.
                                          **Otherwise:**
                                             1. **If** `c === "\n" && heredocs.length`:
                                                1. **Loops (for-of)** over `const tag of heredocs.splice(0)`:
                                                   1. Mutates state: j = endOfHeredoc(s, j + 1, tag).
5. Returns `s.length`.

<details>
<summary>Details & Provenance (`guard.ts:L183-L206`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:183-206` (offsets `8110..9163`, hash `ee1fa02f18b8`)

</details>

### `substitutions` (function)

- **Author intent (jsdoc):** Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.
- **Inputs:** `s: string`, `from: number`, `to: number`, `found: Found`, `quotes: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for)** over `let j = from; j < to; j++`:
   1. Sets `c` to `s[j]`.
   2. **If** `c === "\\"`:
      1. Mutates state: Increments `j`.
      **Otherwise:**
         1. **If** `quotes && c === "'"`:
            1. Mutates state: j = endOfSingle(s, j).
            **Otherwise:**
               1. **If** `quotes && c === '"'`:
                  1. Mutates state: j = endOfDouble(s, j, found).
                  **Otherwise:**
                     1. **If** `c === "`"`:
                        1. Stores as `close`: Calls `endOfBackticks(s, j)`. *(callee intent: Where the backticks opening at `i` close, past escaped characters.)*
                        2. Calls `found(j + 1, close, true)`.
                        3. Mutates state: j = close.
                        **Otherwise:**
                           1. **If** `c === "$" && s[j + 1] === "{"`:
                              1. Stores as `close`: Calls `endOfBraces(s, j)`. *(callee intent: Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.)*
                              2. Calls `substitutions(s, j + 2, close, found, quotes)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
                              3. Mutates state: j = close.
                              **Otherwise:**
                                 1. **If** `(c === "$" || (quotes && (c === "<" || c === ">"))) && s[j + 1] === "("`:
                                    1. Stores as `close`: Calls `endOfSubstitution(s, j + 1)`. *(callee intent: Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.)*
                                    2. **If** `c === "$" && s[j + 2] === "("`:
                                       1. Calls `substitutions(s, j + 3, close - 1, found, quotes)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
                                       **Otherwise:**
                                          1. Calls `found(j + 2, close, false)`.
                                    3. Mutates state: j = close.

<details>
<summary>Details & Provenance (`guard.ts:L216-L231`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:216-231` (offsets `9702..10538`, hash `5708b495dbfe`)

</details>

### `unrun` (function)

- **Author intent (jsdoc):** The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`.
- **Inputs:** `words: string[]`, `at: number`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Sets `runner` to `Object.hasOwn(RUNNERS, words[at] ?? "") ? RUNNERS[words[at]!]! : undefined`.
2. **If** `!runner`:
   1. Returns `undefined`.
3. Sets `options` to `(from: number) => { for (; words[from]?.startsWith("-") && words[from] !== "--"; fr…`.
4. Stores as `next`: Calls `options(at + 1)`.
5. **If** `runner.sub`:
   1. **If** `!runner.sub.test(words[next] ?? "")`:
      1. Returns `undefined`.
   2. Mutates state: next = options(next + 1).
6. Returns `next < words.length ? next : undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L272-L279`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/guard.ts:272-279` (offsets `13865..14451`, hash `eaa492d3336b`)

</details>

### `takesValue` (function)

- **Author intent (jsdoc):** Whether a wrapper's option takes the next word as its value, read as getopt reads it: a long option it names, or a cluster of short ones whose first letter that takes a value is its last, since one before that takes the rest of the cluster (`-uroot`).
- **Inputs:** `option: string`, `{ values, letters }: Wrapper`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `option.startsWith("--")`:
   1. Returns result of: Calls `values.has(option)`.
2. Stores as `first`: Calls `[...option.slice(1)].findIndex((letter) => letters.includes(letter))`.
3. Returns `first !== -1 && first === option.length - 2`.

<details>
<summary>Details & Provenance (`guard.ts:L286-L290`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:286-290` (offsets `14722..14993`, hash `25a4e1712dd0`)

</details>

### `strip` (function)

- **Author intent (jsdoc):** A simple command as it runs, with what came off its front: a function header (`f() {`, `function f {`), leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `timeout 60`, package runners such as `uv run` and `npx`, keywords such as `then`, the number of `{` that open a group there and of `if`, `while` and `until` that open a compound command. `flock file -c script` is `sh -c script`.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `{ rest: string[]; header: boolean; braces: number; opens: number; }`

**Execution sequence:**
1. Sets `at` to `0`.
2. Sets `header` to `false`.
3. Sets `braces` to `0`.
4. Sets `opens` to `0`.
5. Sets `last` to `""`.
6. **If** `words[0] === "function" && words[1] !== undefined`:
   1. Mutates state: header = true.
   2. Mutates state: at = words[1].endsWith("(){") ? 2 : words[2] === "()" ? 3 : 2.
   3. **If** `words[1].endsWith("(){")`:
      1. Mutates state: Increments `braces`.
   **Otherwise:**
      1. **If** `FUNCTION_HEADER.test(words[0] ?? "")`:
         1. Mutates state: header = true.
         2. Mutates state: at = 1.
         3. **If** `words[0]!.endsWith("{")`:
            1. Mutates state: Increments `braces`.
         **Otherwise:**
            1. **If** `FUNCTION_NAME.test(words[0] ?? "") && words[1] === "()"`:
               1. Mutates state: header = true.
               2. Mutates state: at = 2.
7. **Loops (for)** over `; ; `:
   1. **If** `/^[A-Za-z_]\w*=/.test(words[at] ?? "")`:
      1. Mutates state: Increments `at`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L317`).
   2. Stores as `run`: Calls `unrun(words, at)`. *(callee intent: The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`.)*
   3. **If** `run !== undefined`:
      1. Mutates state: at = run.
      2. **If** `words[at + 1] === "--" && !words[at]!.startsWith("-")`:
         1. Mutates state: words = [...words.slice(0, at + 1), ...words.slice(at + 2)].
      3. **If** `/^[^@]+@[^/]*$/.test(words[at]!)`:
         1. Mutates state: words = [...words.slice(0, at), words[at]!.replace(/@[^/]*$/, ""), ….
      4. **[Opaque expression]** `continue;` (`guard.ts:L323`).
   4. Stores as `name`: Calls `path.basename(words[at] ?? "")`.
   5. Sets `wrapper` to `Object.hasOwn(WRAPPERS, name) ? WRAPPERS[name]! : undefined`.
   6. **If** `!wrapper`:
      1. **[Opaque expression]** `break;` (`guard.ts:L327`).
   7. Mutates state: last = name.
   8. **If** `name === "{"`:
      1. Mutates state: Increments `braces`.
   9. **If** `/^(?:if|while|until)$/.test(name)`:
      1. Mutates state: Increments `opens`.
   10. **Loops (for)** over `at++; at < words.length; at++`:
      1. Sets `word` to `words[at]`.
      2. **If** `/^[A-Za-z_]\w*=/.test(word)`:
         1. **[Opaque expression]** `continue;` (`guard.ts:L333`).
      3. **If** `!wrapper.options || !word.startsWith("-")`:
         1. **[Opaque expression]** `break;` (`guard.ts:L334`).
      4. **If** `word === "--"`:
         1. Mutates state: Increments `at`.
         2. **[Opaque expression]** `break;` (`guard.ts:L335`).
      5. **If** `takesValue(word, wrapper)`:
         1. Mutates state: Increments `at`.
   11. Mutates state: at += wrapper.positional ?? 0.
8. Stores as `rest`: Calls `words.slice(at)`.
9. **If** `last === "flock" && /^(?:-c|--command)$/.test(rest[0] ?? "")`:
   1. Calls `rest.unshift("sh")`.
10. **If** `rest[0]?.includes("/")`:
   1. Mutates state: rest[0] = path.basename(rest[0]).
11. Returns `{ rest, header, braces, opens }`.

<details>
<summary>Details & Provenance (`guard.ts:L302-L344`, status: explained)</summary>

- Raw return type: `{ rest: string[]; header: boolean; braces: number; opens: number; }`
- Source span: `packages/vibestack/src/guard.ts:302-344` (offsets `15615..17443`, hash `c913369c249f`)

</details>

### `simple` (exported function)

- **Author intent (jsdoc):** A simple command as it runs: a function header, leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `time -p`, and keywords such as `then` taken off, and a path verb (`/bin/rm`) by its name.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `strip(words).rest`.

<details>
<summary>Details & Provenance (`guard.ts:L347-L349`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:347-349` (offsets `17656..17737`, hash `52211ec644fb`)

</details>

### `topLevel` (function)

- **Author intent (jsdoc):** The top of the git checkout a directory is in: the nearest directory at or above it holding `.git`.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let at = dir; ; at = path.dirname(at)`:
   1. **If** `statOf(path.join(at, ".git"))`:
      1. Returns `at`.
   2. **If** `path.dirname(at) === at`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L352-L357`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:352-357` (offsets `17846..18053`, hash `5c234ed25856`)

</details>

### `expandWord` (function)

- **Author intent (jsdoc):** A word as the shell expands it where it can be sure of the value: a leading `$PWD` or `$(pwd)` is the directory it runs in, a leading `~` or `$HOME` the home directory, `$TMPDIR` or `$(mktemp …)` the temporary directory, `$(git rev-parse --show-toplevel)` the top of the checkout and `$CLAUDE_PROJECT_DIR` or `$FACTORY_PROJECT_DIR` the project the host runs the hook for; where `dir` is only a guess (`here` false), what depends on it is left as it is.
- **Inputs:** `word: string`, `dir: string`, `here: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `!here ? word .replace(/^(?:~|\$HOME|\$\{HOME\})(?=$|\/)/, () => os.homedir()) .replace(/^…`.

<details>
<summary>Details & Provenance (`guard.ts:L365-L373`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:365-373` (offsets `18528..19634`, hash `5d61ff1bd00b`)

</details>

### `resolveWord` (function)

- **Author intent (jsdoc):** The file a word names, from the directory it is used in.
- **Inputs:** `dir: string`, `word: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.resolve(dir, expandWord(word, dir))`.

<details>
<summary>Details & Provenance (`guard.ts:L376`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/guard.ts:376-376` (offsets `19700..19792`, hash `e30c8ef17ec5`)

</details>

### `valueLetters` (function)

- **Author intent (jsdoc):** The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.
- **Inputs:** `values: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `values.filter((option) => /^-[a-zA-Z]$/.test(option)).map((option) => option[1]).join("…`.

<details>
<summary>Details & Provenance (`guard.ts:L379`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:379-379` (offsets `19899..20041`, hash `b839e07cc1a5`)

</details>

### `clustered` (function)

- **Author intent (jsdoc):** A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word.
- **Inputs:** `word: string`, `letters: string`
- **Contract (declared/inferred):** Returns `{ letter: string; attached: string; } | undefined`

**Execution sequence:**
1. **If** `!/^-[^-]/.test(word)`:
   1. Returns `undefined`.
2. Stores as `at`: Calls `[...word.slice(1)].findIndex((letter) => letters.includes(letter))`.
3. Returns `at === -1 ? undefined : { letter: word[at + 1]!, attached: word.slice(at + 2) }`.

<details>
<summary>Details & Provenance (`guard.ts:L382-L386`, status: explained)</summary>

- Raw return type: `{ letter: string; attached: string; } | undefined`
- Source span: `packages/vibestack/src/guard.ts:382-386` (offsets `20201..20521`, hash `f18dcd21dc08`)

</details>

### `operands` (function)

- **Author intent (jsdoc):** The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.
- **Inputs:** `args: string[]`, `values: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Stores as `letters`: Calls `valueLetters(values)`. *(callee intent: The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.)*
3. Sets `options` to `true`.
4. **Loops (for)** over `let at = 0; at < args.length; at++`:
   1. Sets `word` to `args[at]`.
   2. **If** `options && word === "--"`:
      1. Mutates state: options = false.
      **Otherwise:**
         1. **If** `options && word.startsWith("-") && word !== "-"`:
            1. **If** `values.includes(word) || clustered(word, letters)?.attached === ""`:
               1. Mutates state: Increments `at`.
            **Otherwise:**
               1. Calls `out.push(word)`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L389-L400`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:389-400` (offsets `20676..21156`, hash `b1409717fd50`)

</details>

### `optionValue` (function)

- **Author intent (jsdoc):** The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`.
- **Inputs:** `args: string[]`, `short: string | undefined`, `long: string`, `values: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `letters`: Calls `valueLetters(short ? [...values, short] : values)`. *(callee intent: The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.)*
2. **Loops (for)** over `let at = 0; at < args.length && args[at] …; at++`:
   1. Sets `word` to `args[at]`.
   2. **If** `word === long`:
      1. Returns `args[at + 1]`.
   3. **If** `word.startsWith(`${long}=`)`:
      1. Returns result of: Calls `word.slice(long.length + 1)`.
   4. Stores as `option`: Calls `clustered(word, letters)`. *(callee intent: A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word.)*
   5. **If** `short && option?.letter === short[1]`:
      1. Returns `option.attached || args[at + 1]`.
   6. **If** `values.includes(word) || option?.attached === ""`:
      1. Mutates state: Increments `at`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L403-L414`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:403-414` (offsets `21291..21923`, hash `e32a20978013`)

</details>

### `shellScript` (function)

- **Author intent (jsdoc):** The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `{ script: string; args: string[]; } | undefined`

**Execution sequence:**
1. **If** `words[0] === "eval"`:
   1. Returns `{ script: words.slice(1).join(" "), args: [] }`.
2. **If** `!SHELLS.test(words[0] ?? "")`:
   1. Returns `undefined`.
3. Sets `script` to `false`.
4. **Loops (for)** over `let at = 1; at < words.length; at++`:
   1. Sets `word` to `words[at]`.
   2. **If** `word === "--" || word === "-"`:
      1. Returns `script && words[at + 1] !== undefined ? { script: words[at + 1]!, args: words.slice(at + …`.
   3. **If** `!/^[-+]./.test(word)`:
      1. Returns `script ? { script: word, args: words.slice(at + 1) } : undefined`.
   4. **If** `word.startsWith("--")`:
      1. **If** `word === "--rcfile" || word === "--init-file"`:
         1. Mutates state: Increments `at`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L428`).
   5. **If** `word.slice(1).includes("c")`:
      1. Mutates state: script = true.
   6. **If** `/[oO]$/.test(word)`:
      1. Mutates state: Increments `at`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L420-L433`, status: explained)</summary>

- Raw return type: `{ script: string; args: string[]; } | undefined`
- Source span: `packages/vibestack/src/guard.ts:420-433` (offsets `22196..22986`, hash `d5baa5afbc16`)

</details>

### `readsScript` (function)

- **Author intent (jsdoc):** Whether a shell reads its script from stdin: `bash`, `sh -s` or `bash -e`, with neither `-c` nor a script file.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!SHELLS.test(words[0] ?? "")`:
   1. Returns `false`.
2. **Loops (for)** over `let at = 1; at < words.length; at++`:
   1. Sets `word` to `words[at]`.
   2. **If** `word === "--" || word === "-"`:
      1. Returns `words[at + 1] === undefined`.
   3. **If** `!/^[-+]./.test(word)`:
      1. Returns `false`.
   4. **If** `word.startsWith("--")`:
      1. **If** `word === "--rcfile" || word === "--init-file"`:
         1. Mutates state: Increments `at`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L442`).
   5. **If** `word.slice(1).includes("c")`:
      1. Returns `false`.
   6. **If** `word.slice(1).includes("s")`:
      1. Returns `true`.
   7. **If** `/[oO]$/.test(word)`:
      1. Mutates state: Increments `at`.
3. Returns `true`.

<details>
<summary>Details & Provenance (`guard.ts:L436-L448`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:436-448` (offsets `23107..23657`, hash `d2ade13cb345`)

</details>

### `positional` (function)

- **Author intent (jsdoc):** A `sh -c` script with its positional parameters in place: `$1`, `${2}`, `"$@"`, `$@` and `$*` are the words after its `$0`.
- **Inputs:** `script: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!args.length`:
   1. Returns `script`.
2. Stores as `params`: Calls `args.slice(1)`.
3. Sets `escape` to `(word: string) => word.replace(/[\\"$`]/g, "\\$&")`.
4. Returns result of: Calls `script .replace(/"\$(?:@|\{@\})"/g, () => params.map((word) => `"${escape(word)}"`).joi…`.

<details>
<summary>Details & Provenance (`guard.ts:L451-L462`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:451-462` (offsets `23790..24413`, hash `800846c211cf`)

</details>

### `printed` (function)

- **Author intent (jsdoc):** What `echo` or `printf` prints for the shell it is piped into to run.
- **Inputs:** `words: string[] | undefined`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `words?.[0] === "echo" || words?.[0] === "printf" ? [operands(words.slice(1)).join(" ")] :…`.

<details>
<summary>Details & Provenance (`guard.ts:L465`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:465-465` (offsets `24492..24634`, hash `2394cf3566bb`)

</details>

### `globPattern` (function)

- **Author intent (jsdoc):** A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself.
- **Inputs:** `pattern: string`, `flags: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `literal` to `(c: string) => c.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&")`.
2. Sets `out` to `""`.
3. **Loops (for)** over `let i = 0; i < pattern.length; i++`:
   1. Sets `c` to `pattern[i]`.
   2. Sets `close` to `c === "[" ? pattern.indexOf("]", i + 2) : -1`.
   3. **If** `c === "\\" && i + 1 < pattern.length`:
      1. Mutates state: out += literal(pattern[++i]!).
      **Otherwise:**
         1. **If** `c === "*"`:
            1. Mutates state: out += "[^]*".
            **Otherwise:**
               1. **If** `c === "?"`:
                  1. Mutates state: out += "[^]".
                  **Otherwise:**
                     1. **If** `close !== -1`:
                        1. Mutates state: out += `[${pattern.slice(i + 1, close).replace(/^!/, "^").replaceA….
                        2. Mutates state: i = close.
                        **Otherwise:**
                           1. Mutates state: out += literal(c).
4. Returns `new RegExp(`^${out}$`, flags)`.

<details>
<summary>Details & Provenance (`guard.ts:L468-L481`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/guard.ts:468-481` (offsets `24754..25399`, hash `3c9bf1ffa690`)

</details>

### `braceRange` (function)

- **Author intent (jsdoc):** The values of a brace range such as `1..3` or `a..c`, none when it is not one.
- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `range`: Calls `/^(-?\d+|[a-zA-Z])\.\.(-?\d+|[a-zA-Z])$/.exec(body)`.
2. **If** `!range`:
   1. Returns `undefined`.
3. Stores as `numeric`: Calls `/\d/.test(range[1]!)`.
4. **If** `numeric !== /\d/.test(range[2]!)`:
   1. Returns `undefined`.
5. Sets `from` to `numeric ? Number(range[1]) : range[1]!.charCodeAt(0)`.
6. Sets `to` to `numeric ? Number(range[2]) : range[2]!.charCodeAt(0)`.
7. Sets `step` to `from <= to ? 1 : -1`.
8. Sets `out` to `[]`.
9. **Loops (for)** over `let at = from; out.length < 256; at += step`:
   1. Calls `out.push(numeric ? String(at) : String.fromCharCode(at))`.
   2. **If** `at === to`:
      1. **[Opaque expression]** `break;` (`guard.ts:L491`).
10. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L484-L493`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/guard.ts:484-493` (offsets `25487..26079`, hash `64e78bb77418`)

</details>

### `expandBraces` (function)

- **Author intent (jsdoc):** A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < word.length; i++`:
   1. **If** `word[i] === "\\"`:
      1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L498`).
   2. **If** `word[i] !== "{" || word[i - 1] === "$"`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L499`).
   3. Sets `depth` to `0`.
   4. Sets `close` to `-1`.
   5. Sets `commas` to `[]`.
   6. **Loops (for)** over `let j = i; j < word.length && close === …; j++`:
      1. **If** `word[j] === "\\"`:
         1. Mutates state: Increments `j`.
         **Otherwise:**
            1. **If** `word[j] === "{"`:
               1. Mutates state: Increments `depth`.
               **Otherwise:**
                  1. **If** `word[j] === "}" && --depth === 0`:
                     1. Mutates state: close = j.
                     **Otherwise:**
                        1. **If** `word[j] === "," && depth === 1`:
                           1. Calls `commas.push(j)`.
   7. **If** `close === -1`:
      1. Returns `[word]`.
   8. Stores as `parts`: Calls `braceRange(word.slice(i + 1, close))`. *(callee intent: The values of a brace range such as `1..3` or `a..c`, none when it is not one.)*
   9. **If** `commas.length`:
      1. Mutates state: parts = [i, ...commas].map((from, n) => word.slice(from + 1, [...co….
   10. **If** `!parts`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L511`).
   11. Stores as `before`: Calls `word.slice(0, i)`.
   12. Stores as `after`: Calls `word.slice(close + 1)`.
   13. Returns result of: Calls `parts.flatMap((part) => expandBraces(before + part + after)).slice(0, 1024)`.
2. Returns `[word]`.

<details>
<summary>Details & Provenance (`guard.ts:L496-L516`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:496-516` (offsets `26221..27167`, hash `eab8bc77ef34`)

</details>

### `expandGlob` (function)

- **Author intent (jsdoc):** The paths a word names once the shell expands its braces and glob, from the directory it is used in: the word itself when it has none or matches nothing.
- **Inputs:** `dir: string`, `word: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `words`: Calls `expandBraces(word)`. *(callee intent: A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.)*
2. Returns `words.length > 1 ? words.flatMap((one) => expandGlob(dir, one)) : globbed(dir, word)`.

<details>
<summary>Details & Provenance (`guard.ts:L519-L522`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:519-522` (offsets `27330..27521`, hash `609a77ff0e0e`)

</details>

### `globbed` (function)

- **Author intent (jsdoc):** The paths a word names once the shell expands its glob: the word itself when it has none or matches nothing.
- **Inputs:** `dir: string`, `word: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!/[*?[]/.test(word)`:
   1. Returns `[word]`.
2. Sets `join` to `(prefix: string, name: string) => prefix === "" || prefix.endsWith("/") ? prefix + …`.
3. Sets `found` to `[word.startsWith("/") ? "/" : ""]`.
4. **Loops (for-of)** over `const part of word.split("/").filter(Boolean)`:
   1. **If** `!/[*?[]/.test(part)`:
      1. Mutates state: found = found.map((prefix) => join(prefix, part)).
      2. **[Opaque expression]** `continue;` (`guard.ts:L530`).
   2. Stores as `pattern`: Calls `globPattern(part)`. *(callee intent: A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself.)*
   3. Mutates state: found = found.flatMap((prefix) => { let names: string[]; try { name….
5. Returns `found.length ? found : [word]`.

<details>
<summary>Details & Provenance (`guard.ts:L525-L539`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:525-539` (offsets `27639..28462`, hash `d0d8a9a22b01`)

</details>

### `findPaths` (function)

- **Author intent (jsdoc):** The files and directories a `find` acts on, as it prints them: what lies under each start path, kept by its `-name` and `-path` tests (all of those between two `-o`, by any such group), its `-type` and depth tests and outside what a `-prune` before an `-o` cuts off (a test `-prune` ends with no `-o` after it keeps what it matches); any other test is taken to keep everything. Ignored files are left out but for those the tools own, which `owned` asks for.
- **Inputs:** `words: string[]`, `dir: string`, `owned: boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `at` to `1`.
2. **Loops (while)** over `/^-(?:[HLP]|O\d|D)$/.test(words[at] ?? "")`:
   1. Mutates state: at += words[at] === "-D" ? 2 : 1.
3. Sets `roots` to `[]`.
4. **Loops (for)** over `; at < words.length && !/^[-!(]…; at++`:
   1. Calls `roots.push(words[at]!)`.
5. Stores as `tests`: Calls `words.slice(at)`.
6. Stores as `action`: Calls `tests.findIndex((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word))`.
7. Sets `filters` to `action === -1 ? tests : tests.slice(0, action)`.
8. Sets `branches` to `[[]]`.
9. Sets `drops` to `[]`.
10. Sets `prunes` to `[]`.
11. Sets `type` to `undefined`.
12. Sets `min` to `0`.
13. Sets `max` to `Infinity`.
14. **Loops (for)** over `let j = 0; j < filters.length; j++`:
   1. Sets `word` to `filters[j]`.
   2. Sets `value` to `filters[j + 1]`.
   3. Sets `negated` to `filters[j - 1] === "!" || filters[j - 1] === "-not"`.
   4. Stores as `kind`: Calls `/^-(i?)(name|path|wholename)$/.exec(word)`.
   5. **If** `/^-o(?:r)?$/.test(word)`:
      1. Calls `branches.push([])`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L564`).
   6. **If** `value === undefined`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L565`).
   7. **If** `kind`:
      1. Calls `(filters[j + 2] === "-prune" && /^-o(?:r)?$/.test(filters[j + 3] ?? "") ? prunes : nega…`.
      **Otherwise:**
         1. **If** `word === "-type"`:
            1. Mutates state: type = negated ? undefined : value.
            **Otherwise:**
               1. **If** `word === "-mindepth"`:
                  1. Mutates state: min = Number(value) || 0.
                  **Otherwise:**
                     1. **If** `word === "-maxdepth"`:
                        1. Mutates state: max = Number(value) >= 0 ? Number(value) : Infinity.
                        **Otherwise:**
                           1. **[Opaque expression]** `continue;` (`guard.ts:L570`).
   8. Mutates state: Increments `j`.
15. Stores as `keeps`: Calls `branches.filter((branch) => branch.length)`.
16. Returns result of: Calls `(roots.length ? roots : ["."]).flatMap((root) => { const start = resolveWord(dir, root)…`.

<details>
<summary>Details & Provenance (`guard.ts:L550-L593`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:550-593` (offsets `29124..32078`, hash `086af9587495`)

</details>

### `lsFiles` (function)

- **Author intent (jsdoc):** The paths `git ls-files` lists from a directory, as git lists them past its own pathspec rules and from where it runs; none when git cannot.
- **Inputs:** `args: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `{ base, rest }`: Calls `gitArgs(args, dir)`. *(callee intent: git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.)*
2. Stores as `options`: Calls `rest.slice(1)`.
3. Stores as `selection`: Calls `options.filter((word) => LS_FILES_SELECTION.test(word))`.
4. Stores as `pathspecs`: Calls `operands(options, ["-x", "-X", "--exclude", "--exclude-from", "--exclude-per-directory"…`. *(callee intent: The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.)*
5. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `execFileSync("git", ["-C", base, "ls-files", "-z", ...selection, "--", ...pathspecs], {…`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`guard.ts:L602-L613`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:602-613` (offsets `32778..33451`, hash `128c6a4a4869`)

</details>

### `grepExpression` (function)

- **Author intent (jsdoc):** A grep or rg pattern as a regular expression that matches what it matches: basic (`grep`), extended (`-E`, `rg`, `-P`) or fixed (`-F`); undefined for one the guard cannot be sure it reads the same way, such as a character class or a GNU escape.
- **Inputs:** `pattern: string`, `kind: "basic" | "extended" | "perl" | "fixed"`, `flags: string`
- **Contract (declared/inferred):** Returns `RegExp | undefined`

**Execution sequence:**
1. **If** `kind === "fixed"`:
   1. Returns `new RegExp(pattern.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&"), flags)`.
2. Sets `out` to `""`.
3. **Loops (for)** over `let i = 0; i < pattern.length; i++`:
   1. Sets `c` to `pattern[i]`.
   2. **If** `c === "\\"`:
      1. Sets `next` to `pattern[++i] ?? ""`.
      2. **If** `/[.*[\]^$\\/-]/.test(next)`:
         1. Mutates state: out += `\\${next}`.
         **Otherwise:**
            1. **If** `kind === "basic" && /[(){}]/.test(next)`:
               1. Mutates state: out += next.
               **Otherwise:**
                  1. **If** `kind !== "basic" && /[(){}+?|]/.test(next)`:
                     1. Mutates state: out += `\\${next}`.
                     **Otherwise:**
                        1. **If** `kind === "perl" && /[dwsbDWSB]/.test(next)`:
                           1. Mutates state: out += `\\${next}`.
                           **Otherwise:**
                              1. Returns `undefined`.
      **Otherwise:**
         1. **If** `c === "["`:
            1. Stores as `close`: Calls `pattern.indexOf("]", i + (pattern[i + 1] === "^" ? 3 : 2))`.
            2. Stores as `body`: Calls `pattern.slice(i, close + 1)`.
            3. **If** `close === -1 || /\[:|\\/.test(body.slice(1))`:
               1. Returns `undefined`.
            4. Mutates state: out += body.
            5. Mutates state: i = close.
            **Otherwise:**
               1. **If** `kind === "basic" && /[+?|(){}]/.test(c)`:
                  1. Mutates state: out += `\\${c}`.
                  **Otherwise:**
                     1. **If** `kind === "basic" && c === "*" && (out === "" || out === "^")`:
                        1. Mutates state: out += "\\*".
                        **Otherwise:**
                           1. Mutates state: out += c.
4. **Runs protected scope** with failure handling:
   1. Returns `new RegExp(out, flags)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L623-L646`, status: explained)</summary>

- Raw return type: `RegExp | undefined`
- Source span: `packages/vibestack/src/guard.ts:623-646` (offsets `33974..35183`, hash `2f2787e68625`)

</details>

### `grepTest` (function)

- **Author intent (jsdoc):** The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate.
- **Inputs:** `[verb, ...args]: string[]`
- **Contract (declared/inferred):** Returns `((line: string) => boolean) | undefined`

**Execution sequence:**
1. Sets `patterns` to `[]`.
2. Sets `letters` to `new Set<string>()`.
3. Sets `longs` to `new Set<string>()`.
4. Sets `valueLetters` to `"efmABCgtM"`.
5. Sets `given` to `false`.
6. **Loops (for)** over `let at = 0; at < args.length; at++`:
   1. Sets `word` to `args[at]`.
   2. **If** `word === "--"`:
      1. **[Opaque expression]** `break;` (`guard.ts:L655`).
   3. **If** `word === "-e" || word === "--regexp"`:
      1. Calls `patterns.push(args[++at] ?? "")`.
      2. Mutates state: given = true.
      **Otherwise:**
         1. **If** `word.startsWith("--regexp=")`:
            1. Calls `patterns.push(word.slice(9))`.
            2. Mutates state: given = true.
            **Otherwise:**
               1. **If** `word === "-f" || word.startsWith("--file")`:
                  1. Returns `undefined`.
                  **Otherwise:**
                     1. **If** `/^--[\w-]+$/.test(word)`:
                        1. Calls `longs.add(word)`.
                        2. **If** `GREP_VALUES.includes(word)`:
                           1. Mutates state: Increments `at`.
                        **Otherwise:**
                           1. **If** `/^-[a-zA-Z]+$/.test(word)`:
                              1. Stores as `value`: Calls `[...word.slice(1)].findIndex((letter) => valueLetters.includes(letter))`.
                              2. **If** `value !== -1 && value !== word.length - 2`:
                                 1. Returns `undefined`.
                              3. **Loops (for-of)** over `const letter of word.slice(1)`:
                                 1. Calls `letters.add(letter)`.
                              4. **If** `value !== -1`:
                                 1. **If** `word.at(-1) === "e"`:
                                    1. Calls `patterns.push(args[at + 1] ?? "")`.
                                    2. Mutates state: given = true.
                                    **Otherwise:**
                                       1. **If** `word.at(-1) === "f"`:
                                          1. Returns `undefined`.
                                 2. Mutates state: Increments `at`.
7. **If** `!given`:
   1. Calls `patterns.push(operands(args, GREP_VALUES)[0] ?? "")`.
8. Sets `has` to `(letter: string, long: string) => letters.has(letter) || longs.has(long)`.
9. **If** `has("o", "--only-matching") || has("n", "--line-number") || has("b", "--byte-of…`:
   1. Returns `undefined`.
10. Sets `kind` to `has("F", "--fixed-strings") ? "fixed" : has("P", "--perl-regexp") || verb === "rg" …`.
11. Sets `insensitive` to `has("i", "--ignore-case") || (verb === "rg" && has("S", "--smart-case") && patterns…`.
12. Stores as `expressions`: Calls `patterns.map((pattern) => grepExpression(pattern, kind, insensitive ? "i" : ""))`.
13. **If** `expressions.some((expression) => expression === undefined)`:
   1. Returns `undefined`.
14. Stores as `whole`: Calls `has("x", "--line-regexp")`.
15. Stores as `word`: Calls `has("w", "--word-regexp")`.
16. Stores as `invert`: Calls `has("v", "--invert-match")`.
17. Stores as `tests`: Calls `expressions.map((expression) => whole ? new RegExp(`^(?:${expression!.source})$`, expre…`.
18. Returns `(line) => tests.some((test) => test.test(line)) !== invert`.

<details>
<summary>Details & Provenance (`guard.ts:L649-L677`, status: explained)</summary>

- Raw return type: `((line: string) => boolean) | undefined`
- Source span: `packages/vibestack/src/guard.ts:649-677` (offsets `35392..37731`, hash `e8a3acae657b`)

</details>

### `filtering` (function)

- **Author intent (jsdoc):** What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `((fed: Printed) => Printed) | undefined`

**Execution sequence:**
1. Sets `[verb = "", ...args]` to `words`.
2. Sets `maybe` to `(fed: Printed): Printed => ({ ...fed, ordered: false, maybe: fed.maybe || fed.lines…`.
3. **If** `verb === "grep" || verb === "rg"`:
   1. Stores as `given`: Calls `args.some((word) => /^-[a-zA-Z]*[ef]$/.test(word) || /^--(?:regexp|file)/.test(word))`.
   2. **If** `args.some((word) => /^-[a-zA-Z]*[lLc]/.test(word) || /^--(?:files|count)/.test(…`:
      1. Returns `undefined`.
   3. Stores as `test`: Calls `grepTest(words)`. *(callee intent: The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate.)*
   4. Returns `test ? (fed) => ({ ...fed, lines: fed.lines.filter(test) }) : maybe`.
4. **If** `verb === "head" || verb === "tail"`:
   1. **If** `operands(args, ["-n", "-c", "--lines", "--bytes"]).length`:
      1. Returns `undefined`.
   2. Stores as `bytes`: Calls `args.some((word) => /^-[a-zA-Z]*c/.test(word) || word.startsWith("--bytes"))`.
   3. Sets `count` to `optionValue(args, "-n", "--lines", ["-c", "--bytes"]) ?? args.find((word) => /^-\d+…`.
   4. Sets `take` to `(lines: string[]) => /^\d+$/.test(count) ? (verb === "head" ? lines.slice(0, Number…`.
   5. Sets `lines` to `fed.ordered && !bytes ? take(fed.lines) : undefined`.
   6. Returns `lines ? { ...fed, lines } : maybe(fed)`.
5. **If** `verb === "sort"`:
   1. Returns `operands(args, ["-k", "-t", "-o", "-S", "-T", "--key", "--field-separator", "--output"]).…`.
6. **If** `verb === "tac"`:
   1. Returns `operands(args).length ? undefined : (fed) => ({ ...fed, lines: [...fed.lines].reverse() })`.
7. **If** `verb === "uniq" || verb === "cat"`:
   1. Returns `operands(args).length ? undefined : (fed) => fed`.
8. **If** `verb === "sed"`:
   1. Returns `args.some(inPlace) || operands(args, ["-e", "-f", "--expression", "--file"]).length > (ar…`.
9. **If** `/^[gm]?awk$/.test(verb)`:
   1. Returns `operands(args, ["-v", "-f", "-F", "--assign", "--file", "--field-separator"]).length > (a…`.
10. **If** `verb === "cut"`:
   1. Returns `operands(args, ["-b", "-c", "-f", "-d", "--bytes", "--characters", "--fields", "--delimit…`.
11. **If** `verb === "tr"`:
   1. Returns `maybe`.
12. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L685-L710`, status: explained)</summary>

- Raw return type: `((fed: Printed) => Printed) | undefined`
- Source span: `packages/vibestack/src/guard.ts:685-710` (offsets `38135..40620`, hash `d80a9deda429`)

</details>

### `printedLines` (function)

- **Author intent (jsdoc):** The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints.
- **Inputs:** `segment: Segment | undefined`, `depth: number`
- **Contract (declared/inferred):** Returns `Printed`

**Execution sequence:**
1. Sets `none` to `{ lines: [], ordered: false, maybe: false }`.
2. **If** `!segment || depth > 16`:
   1. Returns `none`.
3. Sets `{ words, dir }` to `segment`.
4. Sets `[verb, ...args]` to `words`.
5. Stores as `filter`: Calls `filtering(words)`. *(callee intent: What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them.)*
6. **If** `filter`:
   1. Returns result of: Calls `filter(printedLines(segment.feeder, depth + 1))`.
7. **If** `verb === "echo"`:
   1. Returns `{ lines: operands(args), ordered: true, maybe: false }`.
8. **If** `verb === "ls"`:
   1. Returns `{ lines: operands(args), ordered: false, maybe: false }`.
9. **If** `verb === "printf"`:
   1. Returns `{ lines: operands(args).slice(1), ordered: true, maybe: false }`.
10. **If** `verb === "find"`:
   1. Returns `{ lines: findPaths(words, dir, true), ordered: false, maybe: false }`.
11. **If** `verb === "git"`:
   1. Returns `gitArgs(args, dir).rest[0] === "ls-files" ? { lines: lsFiles(args, dir), ordered: true, m…`.
12. **If** `(verb === "grep" || verb === "rg") && args.some((word) => /^-[a-zA-Z]*[lL]/.tes…`:
   1. Stores as `given`: Calls `args.some((word) => /^-[a-zA-Z]*[ef]$/.test(word) || /^--(?:regexp|file)/.test(word))`.
   2. Returns `{ lines: operands(args, GREP_VALUES).slice(given ? 0 : 1), ordered: false, maybe: false }`.
13. Returns `none`.

<details>
<summary>Details & Provenance (`guard.ts:L719-L736`, status: explained)</summary>

- Raw return type: `Printed`
- Source span: `packages/vibestack/src/guard.ts:719-736` (offsets `41079..42304`, hash `f912cfd95c1b`)

</details>

### `produced` (function)

- **Author intent (jsdoc):** The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on.
- **Inputs:** `segment: Segment | undefined`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `{ lines, maybe }`: Calls `printedLines(segment)`. *(callee intent: The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints.)*
2. **If** `maybe`:
   1. **Loops (for-of)** over `const line of lines`:
      1. Calls `passedMaybe.add(resolveWord(segment!.dir, line))`.
3. Returns `lines`.

<details>
<summary>Details & Provenance (`guard.ts:L739-L743`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:739-743` (offsets `42450..42666`, hash `3e942195e512`)

</details>

### `ownedUnder` (function)

- **Author intent (jsdoc):** The ignored files under a directory that the tools own, as git lists them: it stops at an ignored directory, so only those that may be owned (`gen/`, `.spec-cache/`, `.studio/`) are opened, the directory itself when git lists it as `./` because it lies in one; none outside git.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!statOf(dir, true)?.isDirectory()`:
   1. Returns `[]`.
2. Sets `listed` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: listed = execFileSync("git", ["-C", dir, "ls-files", "-z", "--others….
   **On failure** (`any exception`):
      1. Returns `[]`.
4. Returns result of: Calls `listed.filter((entry) => OWNED_NAME.test(entry.replace(/\/$/, "")) || OWNED_NAME.test(e…`.

<details>
<summary>Details & Provenance (`guard.ts:L750-L761`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:750-761` (offsets `42964..43688`, hash `b7b62d323b65`)

</details>

### `xargs` (function)

- **Author intent (jsdoc):** The command `xargs` runs, with the paths the command piped into it prints in place of its replace string or after its words.
- **Inputs:** `words: string[]`, `feeder: Segment | undefined`, `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `at` to `1`.
2. Sets `replace` to `undefined`.
3. **Loops (for)** over `; words[at]?.startsWith("-"); at++`:
   1. Sets `word` to `words[at]`.
   2. **If** `word === "--"`:
      1. Mutates state: Increments `at`.
      2. **[Opaque expression]** `break;` (`guard.ts:L771`).
   3. **If** `/^-[IJ]$/.test(word)`:
      1. Mutates state: replace = words[at + 1].
      **Otherwise:**
         1. **If** `/^-[IJ]./.test(word)`:
            1. Mutates state: replace = word.slice(2).
            **Otherwise:**
               1. **If** `word === "-i" || word === "--replace"`:
                  1. Mutates state: replace = "{}".
                  **Otherwise:**
                     1. **If** `/^-i./.test(word) || word.startsWith("--replace=")`:
                        1. Mutates state: replace = word.startsWith("--") ? word.slice(10) : word.slice(2).
   4. **If** `XARGS_VALUES.includes(word)`:
      1. Mutates state: Increments `at`.
4. Sets `run` to `strip(words.slice(at)).rest`.
5. **If** `!feeder || !touches(replace ? run.map((word) => word.replaceAll(replace, SENTIN…`:
   1. Returns `run`.
6. Stores as `given`: Calls `produced(feeder)`. *(callee intent: The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on.)*
7. **If** `!given.length`:
   1. Returns `run`.
8. **If** `!replace`:
   1. Returns `[...run, ...given]`.
9. Returns result of: Calls `run.flatMap((word) => word.includes(replace) ? given.map((file) => word.replaceAll(repl…`.

<details>
<summary>Details & Provenance (`guard.ts:L767-L784`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:767-784` (offsets `44084..45091`, hash `b9f65f553a70`)

</details>

### `findRuns` (function)

- **Author intent (jsdoc):** What `find` runs on the files it acts on: an `rm` for `-delete`, and each `-exec` or `-ok` command with `{}` in place, once for each file when it ends in `;`.
- **Inputs:** `words: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `string[][]`

**Execution sequence:**
1. **If** `!words.some((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word))`:
   1. Returns `[]`.
2. Sets `runs` to `words.includes("-delete") ? [["rm", "--", ...findPaths(words, dir)]] : []`.
3. Sets `paths` to `undefined`.
4. **Loops (for)** over `let at = 0; at < words.length; at++`:
   1. **If** `!/^-(?:exec|execdir|ok|okdir)$/.test(words[at]!)`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L792`).
   2. Sets `end` to `at + 1`.
   3. **Loops (while)** over `end < words.length && words[end] !== ";" && words[end] !== …`:
      1. Mutates state: Increments `end`.
   4. Sets `run` to `strip(words.slice(at + 1, end)).rest`.
   5. Mutates state: at = end.
   6. **If** `!run.some((word) => word.includes("{}")) || !touches(run.map((word) => word.rep…`:
      1. Calls `runs.push(run)`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L797`).
   7. Mutates state: paths ??= findPaths(words, dir, true).
   8. **If** `words[end] === "+" || run.every((word) => !word.includes("{}") || word === "{}")`:
      1. Calls `runs.push(run.flatMap((word) => word.includes("{}") ? paths!.map((file) => word.replace…`.
      **Otherwise:**
         1. Calls `runs.push(...paths.map((file) => run.map((word) => word.replaceAll("{}", file))))`.
5. Returns `runs`.

<details>
<summary>Details & Provenance (`guard.ts:L787-L803`, status: explained)</summary>

- Raw return type: `string[][]`
- Source span: `packages/vibestack/src/guard.ts:787-803` (offsets `45259..46344`, hash `45681f43aa2e`)

</details>

### `runsOf` (function)

- **Author intent (jsdoc):** The commands a segment runs: its own words, `xargs`'s command with the piped paths, and what `find` runs on what it finds.
- **Inputs:** `words: string[]`, `feeder: Segment | undefined`, `dir: string`
- **Contract (declared/inferred):** Returns `string[][]`

**Execution sequence:**
1. **If** `words[0] === "xargs"`:
   1. Returns `[xargs(words, feeder, dir)]`.
2. **If** `words[0] === "find"`:
   1. Returns `[words, ...findRuns(words, dir)]`.
3. Returns `[words]`.

<details>
<summary>Details & Provenance (`guard.ts:L806-L810`, status: explained)</summary>

- Raw return type: `string[][]`
- Source span: `packages/vibestack/src/guard.ts:806-810` (offsets `46476..46716`, hash `a67cefeaf9a5`)

</details>

### `moved` (function)

- **Author intent (jsdoc):** The directory after a `cd`, `pushd` or `popd`, `lost` when it went where the guard cannot know, or the directories it may be in when its target is a variable the guard knows the values of; undefined when the command does not move.
- **Inputs:** `[verb, ...args]: string[]`, `place: Place`
- **Contract (declared/inferred):** Returns `{ dir: string; lost: Lost; } | undefined`

**Execution sequence:**
1. Sets `unknown` to `{ dir: place.dir, lost: true }`.
2. **If** `verb === "popd"`:
   1. Returns `args.length ? unknown : place.stack.pop()`.
3. **If** `verb !== "cd" && verb !== "pushd"`:
   1. Returns `undefined`.
4. Sets `at` to `0`.
5. **Loops (while)** over `/^-[LPe@n]+$/.test(args[at] ?? "")`:
   1. **If** `verb === "pushd" && args[at]!.includes("n")`:
      1. Returns `undefined`.
   2. Mutates state: Increments `at`.
6. **If** `args[at] === "--"`:
   1. Mutates state: Increments `at`.
7. Sets `target` to `args[at]`.
8. **If** `verb === "pushd"`:
   1. Calls `place.stack.push({ dir: place.dir, lost: place.lost })`.
   2. **If** `target === undefined || /^[+-]\d+$/.test(target)`:
      1. Returns `unknown`.
9. **If** `target === "-"`:
   1. Returns `place.old === undefined ? undefined : { dir: place.old, lost: place.oldLost ?? false }`.
10. Sets `known` to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
11. Stores as `values`: Calls `(target === undefined ? [os.homedir()] : putIn(target, known)).map((value) => expandWor…`.
12. **If** `values.some((value) => /[$`]/.test(value))`:
   1. Returns `unknown`.
13. **If** `place.lost === true && values.some((value) => !path.isAbsolute(value))`:
   1. Returns `values.length === 1 ? { dir: path.resolve(place.dir, values[0]!), lost: true } : unknown`.
14. Sets `from` to `Array.isArray(place.lost) ? place.lost : [place.dir]`.
15. Sets `dirs` to `[...new Set(values.flatMap((value) => path.isAbsolute(value) ? [path.resolve(value)…`.
16. **If** `dirs.length === 1`:
   1. Returns `{ dir: dirs[0]!, lost: false }`.
17. Returns `dirs.length <= 64 ? { dir: place.dir, lost: dirs } : unknown`.

<details>
<summary>Details & Provenance (`guard.ts:L839-L860`, status: explained)</summary>

- Raw return type: `{ dir: string; lost: Lost; } | undefined`
- Source span: `packages/vibestack/src/guard.ts:839-860` (offsets `48435..50111`, hash `bbbad85149ee`)

</details>

### `usedIn` (function)

- **Author intent (jsdoc):** The names of the variables a word uses.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `[...word.matchAll(VARIABLE)].map((match) => match[1] ?? match[2]!)`.

<details>
<summary>Details & Provenance (`guard.ts:L866`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:866-866` (offsets `50284..50384`, hash `7eea83010db3`)

</details>

### `putIn` (function)

- **Author intent (jsdoc):** A word with the variables in `values` put in: a word for each value a variable holds, the word itself where it uses none of them.
- **Inputs:** `word: string`, `values: Map<string, string[]>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[""]`.
2. Sets `last` to `0`.
3. **Loops (for-of)** over `const match of word.matchAll(VARIABLE)`:
   1. Stores as `held`: Calls `values.get(match[1] ?? match[2]!)`.
   2. **If** `!held`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L873`).
   3. Stores as `before`: Calls `word.slice(last, match.index)`.
   4. Mutates state: out = out.flatMap((prefix) => held.map((value) => prefix + before….
   5. Mutates state: last = match.index + match[0].length.
4. Returns result of: Calls `out.map((prefix) => prefix + word.slice(last))`.

<details>
<summary>Details & Provenance (`guard.ts:L869-L879`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:869-879` (offsets `50523..50999`, hash `bd34dc624f1b`)

</details>

### `substitutionBody` (function)

- **Author intent (jsdoc):** The command a word is wholly the output of: the body of the `$(…)` or backticks that make up the whole word.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `word.startsWith("$(") && word[2] !== "(" && endOfSubstitution(word, 1) === word…`:
   1. Returns result of: Calls `word.slice(2, -1)`.
2. **If** `word.length > 1 && word.startsWith("`") && endOfBackticks(word, 0) === word.len…`:
   1. Returns result of: Calls `word.slice(1, -1).replace(/\\([\\`$])/g, "$1")`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L882-L886`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:882-886` (offsets `51117..51473`, hash `d3683f78cd35`)

</details>

### `printedBy` (function)

- **Author intent (jsdoc):** The paths the last command of a substitution's body prints, each from where it runs; none when the guard does not know what it prints.
- **Inputs:** `body: string`, `dir: string`, `depth: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `depth >= 16`:
   1. Returns `[]`.
2. Stores as `last`: Calls `segments(body, dir, depth + 1).at(-1)`.
3. Returns `last ? produced(last).map((file) => resolveWord(last.dir, file)) : []`.

<details>
<summary>Details & Provenance (`guard.ts:L889-L893`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:889-893` (offsets `51617..51855`, hash `1da50cc33a61`)

</details>

### `touches` (function)

- **Author intent (jsdoc):** Whether a command run on a stand-in path writes or deletes it, so the guard must list the real paths to judge it.
- **Inputs:** `words: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `touching > 3`:
   1. Returns `false`.
2. Sets `hit` to `(file: string | undefined) => file?.includes(SENTINEL) === true`.
3. Sets `parts` to `[{ words, dir, writes: [], reads: [] }]`.
4. Mutates state: Increments `touching`.
5. **Ensures cleanup afterwards** around:
   1. **If** `writesOf(parts).some(({ file }) => hit(file)) || deletesOf(parts).some(({ file,…`:
      1. Returns `true`.
   2. Stores as `script`: Calls `shellScript(words)`. *(callee intent: The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`.)*
   3. Returns `script !== undefined && segments(positional(script.script, script.args), dir, 15).some((s…`.
   **Always afterwards (finally):**
      1. Mutates state: Decrements `touching`.

<details>
<summary>Details & Provenance (`guard.ts:L902-L914`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:902-914` (offsets `52294..52928`, hash `3e618501d720`)

</details>

### `interpreterScript` (function)

- **Author intent (jsdoc):** The inline program an interpreter runs: the value of `node -e`, `python3 -c`, `ruby -e`, `perl -e` or `deno eval`; `stdin` when it reads its program from stdin.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `verb` to `words[0] ?? ""`.
2. **If** `!INTERPRETERS.test(verb)`:
   1. Returns `undefined`.
3. **If** `verb === "deno"`:
   1. Returns `words[1] === "eval" ? words.slice(2).find((word) => !word.startsWith("-")) : undefined`.
4. Sets `flag` to `verb.startsWith("python") ? /^-[a-zA-Z]*c$/ : /^(?:-[a-zA-Z]*[eEp]|--eval|--print)$/`.
5. **Loops (for)** over `let at = 1; at < words.length; at++`:
   1. Sets `word` to `words[at]`.
   2. **If** `flag.test(word)`:
      1. Returns `words[at + 1]`.
   3. **If** `word === "-"`:
      1. Returns `"stdin"`.
   4. **If** `!word.startsWith("-") || (word === "-m" && verb.startsWith("python"))`:
      1. Returns `undefined`.
   5. **If** `PROGRAM_VALUES.some(([name, values]) => name.test(verb) && values.test(word))`:
      1. Mutates state: Increments `at`.
6. Returns `"stdin"`.

<details>
<summary>Details & Provenance (`guard.ts:L929-L942`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:929-942` (offsets `53719..54468`, hash `42a3d56fc554`)

</details>

### `segments` (exported function)

- **Author intent (jsdoc):** The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them.
- **Inputs:** `command: string`, `cwd: string`, `depth: number`
- **Contract (declared/inferred):** Returns `Segment[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `place` to `{ dir: cwd, lost: false, listDir: cwd, listLost: false, stack: [], vars: new Map() }`.
3. Sets `words` to `[]`.
4. Sets `writes` to `[]`.
5. Sets `reads` to `[]`.
6. Sets `stdin` to `[]`.
7. Sets `word` to `""`.
8. Sets `quoted` to `false`.
9. Sets `redirect` to `false`.
10. Sets `input` to `false`.
11. Sets `hereString` to `false`.
12. Sets `heredocs` to `[]`.
13. Sets `reader` to `{}`.
14. Sets `before` to `""`.
15. Sets `feeder` to `undefined`.
16. Sets `pendingFunction` to `false`.
17. Sets `subshells` to `[]`.
18. Sets `groups` to `[]`.
19. Sets `cases` to `[]`.
20. Sets `functions` to `[]`.
21. Sets `inner` to `(body: string, dir = place.dir) => { if (depth < 16) out.push(...segments(body, dir…`.
22. Sets `found` to `(from, to, backticks) => inner(backticks ? command.slice(from, to).replace(/\\([\\`…`.
23. Sets `patterns` to `() => cases.at(-1)?.pattern === true`.
24. Sets `endWord` to `() => { if (word !== "" || quoted) { if (hereString) { stdin.push(word); hereString…`.
25. Sets `variants` to `(rest: string[], piped: boolean): { rest: string[]; writes: string[]; reads: string…`.
26. Sets `assign` to `(all: string[], rest: string[], piped: boolean) => { const value = (text: string): …`.
27. Sets `endSegment` to `(op: string) => { endWord(); redirect = false; input = false; hereString = false; c…`.
28. **Loops (for)** over `let i = 0; i < command.length; i++`:
   1. Sets `c` to `command[i]`.
   2. **If** `c === "\\" && command[i + 1] === "\n"`:
      1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1090`).
   3. **If** `c === "\\" && i + 1 < command.length`:
      1. Mutates state: word += command[++i].
      2. **[Opaque expression]** `continue;` (`guard.ts:L1091`).
   4. **If** `c === "#" && word === "" && !quoted`:
      1. Mutates state: i = endOfLine(command, i) - 1.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1092`).
   5. **If** `c === "'" || c === '"'`:
      1. Sets `close` to `c === "'" ? endOfSingle(command, i) : endOfDouble(command, i, found)`.
      2. Stores as `body`: Calls `command.slice(i + 1, close)`.
      3. Mutates state: word += c === '"' ? body.replace(/\\([\n"\\$`])/g, (_, escaped: str….
      4. Mutates state: quoted = true.
      5. Mutates state: i = close.
      6. **[Opaque expression]** `continue;` (`guard.ts:L1099`).
   6. **If** `c === "$" && command[i + 1] === "{"`:
      1. Stores as `close`: Calls `endOfBraces(command, i)`. *(callee intent: Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.)*
      2. Calls `substitutions(command, i + 2, close, found)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
      3. Mutates state: word += command.slice(i, close + 1).
      4. Mutates state: i = close.
      5. **[Opaque expression]** `continue;` (`guard.ts:L1101`).
   7. **If** `c === "`" || (c === "$" && command[i + 1] === "(")`:
      1. Sets `close` to `c === "`" ? endOfBackticks(command, i) : endOfSubstitution(command, i + 1)`.
      2. **If** `c === "`"`:
         1. Calls `inner(command.slice(i + 1, close).replace(/\\([\\`$])/g, "$1"))`.
         **Otherwise:**
            1. **If** `command[i + 2] === "("`:
               1. Calls `substitutions(command, i + 3, close - 1, found)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
               **Otherwise:**
                  1. Calls `inner(command.slice(i + 2, close))`.
      3. Mutates state: word += command.slice(i, close + 1).
      4. Mutates state: i = close.
      5. **[Opaque expression]** `continue;` (`guard.ts:L1109`).
   8. **If** `(c === "<" || c === ">") && command[i + 1] === "(" && word === "" && !quoted`:
      1. Stores as `close`: Calls `endOfSubstitution(command, i + 1)`. *(callee intent: Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.)*
      2. Calls `inner(command.slice(i + 2, close))`.
      3. **If** `redirect`:
         1. Mutates state: redirect = false.
         **Otherwise:**
            1. Mutates state: word = command.slice(i, close + 1).
            2. Calls `endWord()`.
      4. Mutates state: i = close.
      5. **[Opaque expression]** `continue;` (`guard.ts:L1117`).
   9. **If** `c === "<"`:
      1. **If** `command.startsWith("<<<", i)`:
         1. Calls `endWord()`.
         2. Mutates state: hereString = true.
         3. Mutates state: i += 2.
         4. **[Opaque expression]** `continue;` (`guard.ts:L1120`).
      2. **If** `command[i + 1] === "<"`:
         1. Calls `endWord()`.
         2. Stores as `tag`: Calls `HEREDOC.exec(command.slice(i))`.
         3. **If** `tag`:
            1. Calls `heredocs.push({ tag: tag[2]!, quoted: tag[1] !== "", reader })`.
            2. Mutates state: i += tag[0].length - 1.
         4. **[Opaque expression]** `continue;` (`guard.ts:L1125`).
      3. **If** `/^\d+$/.test(word)`:
         1. Mutates state: word = "".
      4. Calls `endWord()`.
      5. **If** `command[i + 1] === "&"`:
         1. **Loops (for)** over `i++; /[\d-]/.test(command[i + 1] ?…; i++`:
         2. **[Opaque expression]** `continue;` (`guard.ts:L1129`).
      6. **If** `command[i + 1] === ">"`:
         1. Mutates state: Increments `i`.
         2. Mutates state: redirect = true.
         3. **[Opaque expression]** `continue;` (`guard.ts:L1130`).
      7. Mutates state: input = true.
      8. **[Opaque expression]** `continue;` (`guard.ts:L1132`).
   10. **If** `c === ">"`:
      1. **If** `/^\d+$/.test(word) || word === "&"`:
         1. Mutates state: word = "".
      2. Calls `endWord()`.
      3. **If** `command[i + 1] === ">" || command[i + 1] === "|"`:
         1. Mutates state: Increments `i`.
      4. **If** `command[i + 1] === "&"`:
         1. Mutates state: Increments `i`.
         2. Stores as `dup`: Calls `/^[ \t]*(?:\d+|-)(?=$|[\s;|&)<>])/.exec(command.slice(i + 1))`.
         3. **If** `dup`:
            1. Mutates state: i += dup[0].length.
            2. **[Opaque expression]** `continue;` (`guard.ts:L1141`).
      5. Mutates state: redirect = true.
      6. **[Opaque expression]** `continue;` (`guard.ts:L1144`).
   11. **If** `patterns()`:
      1. **If** `c === ")"`:
         1. Calls `endWord()`.
         2. **If** `patterns()`:
            1. Mutates state: words = [].
            2. Mutates state: cases.at(-1)!.pattern = false.
            3. **[Opaque expression]** `continue;` (`guard.ts:L1147`).
         **Otherwise:**
            1. **If** `c === "(" && word === "" && !quoted && !words.length`:
               1. **[Opaque expression]** `continue;` (`guard.ts:L1148`).
               **Otherwise:**
                  1. **If** `c === "|" || c === " " || c === "\t" || c === "\n"`:
                     1. Calls `endWord()`.
                     2. **[Opaque expression]** `continue;` (`guard.ts:L1149`).
   12. **If** `c === "\n" || c === ";" || c === "|" || (c === "&" && command[i + 1] !== ">")`:
      1. Sets `op` to `c`.
      2. **If** `(c === "&" || c === "|" || c === ";") && command[i + 1] === c`:
         1. Mutates state: op = c + c.
         2. Mutates state: Increments `i`.
         **Otherwise:**
            1. **If** `(c === "|" || c === ";") && command[i + 1] === "&"`:
               1. Mutates state: op = c === ";" ? ";;" : "|&".
               2. Mutates state: Increments `i`.
      3. **If** `op === ";;" && command[i + 1] === "&"`:
         1. Mutates state: Increments `i`.
      4. Calls `endSegment(op)`.
      5. **If** `op === ";;" && cases.length`:
         1. Mutates state: cases.at(-1)!.pattern = true.
      6. **If** `c === "\n" && heredocs.length`:
         1. **Loops (for-of)** over `const { tag, quoted: literal, reade… of heredocs`:
            1. Sets `start` to `i + 1`.
            2. Stores as `end`: Calls `endOfHeredoc(command, start, tag)`. *(callee intent: Where the line after `at` that holds only `tag` ends: the end of a heredoc's body.)*
            3. Stores as `last`: Calls `Math.max(start, command.lastIndexOf("\n", end - 1) + 1)`.
            4. Sets `stop` to `command.slice(last, end).replace(/^\t+/, "") === tag ? last : end`.
            5. **If** `shell.dir !== undefined`:
               1. Calls `inner(command.slice(start, stop), shell.dir)`.
               **Otherwise:**
                  1. **If** `!literal`:
                     1. Calls `substitutions(command, start, stop, found, false)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
            6. Stores as `body`: Calls `command.slice(start, stop)`.
            7. Sets `known` to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
            8. Calls `shell.program?.scripts?.push(...literal ? [body] : putIn(body, known).slice(0, 16))`.
            9. Mutates state: i = end.
         2. Mutates state: heredocs = [].
      7. **[Opaque expression]** `continue;` (`guard.ts:L1171`).
   13. **If** `c === "("`:
      1. **If** `word !== "" || quoted`:
         1. Stores as `close`: Calls `endOfSubstitution(command, i)`. *(callee intent: Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.)*
         2. Calls `substitutions(command, i + 1, close, found)`. *(callee intent: Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.)*
         3. Mutates state: word += command.slice(i, close + 1).
         4. Mutates state: i = close.
         5. **[Opaque expression]** `continue;` (`guard.ts:L1174`).
      2. **If** `command[i + 1] === ")"`:
         1. Mutates state: word = "()".
         2. Mutates state: Increments `i`.
         3. **[Opaque expression]** `continue;` (`guard.ts:L1175`).
      3. Calls `endSegment("(")`.
      4. Calls `subshells.push({ ...place, stack: [...place.stack], vars: new Map(place.vars) })`.
      5. Mutates state: place.listDir = place.dir.
      6. Mutates state: place.listLost = place.lost.
      7. **[Opaque expression]** `continue;` (`guard.ts:L1180`).
   14. **If** `c === ")" && subshells.length`:
      1. Calls `endSegment(")")`.
      2. Calls `Object.assign(place, subshells.pop())`.
      3. **[Opaque expression]** `continue;` (`guard.ts:L1182`).
   15. **If** `c === " " || c === "\t"`:
      1. Calls `endWord()`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1183`).
   16. Mutates state: word += c.
29. Calls `endSegment("")`.
30. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L954-L1188`, status: explained)</summary>

- Raw return type: `Segment[]`
- Source span: `packages/vibestack/src/guard.ts:954-1188` (offsets `55259..69248`, hash `9d806a5821f3`)

</details>

### `command` (function)

- **Author intent (jsdoc):** A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`.
- **Inputs:** `words: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `at` to `words[0] === "corepack" ? 1 : 0`.
2. Sets `runner` to `words[at] ?? ""`.
3. **If** `/^(?:pnpm|npx|pnpx|npm|yarn|bun|bunx)$/.test(runner)`:
   1. Sets `options` to `() => { for (; words[at]?.startsWith("-") && words[at] !== "--"; at++) if (RUNNER_V…`.
   2. Mutates state: Increments `at`.
   3. Calls `options()`.
   4. **If** `words[at] === "workspace"`:
      1. Mutates state: at += 2.
   5. **If** `/^(?:exec|dlx|run|run-script|x)$/.test(words[at] ?? "")`:
      1. Mutates state: Increments `at`.
      2. Calls `options()`.
   6. **If** `words[at] === "accept"`:
      1. Returns `["spec", ...words.slice(at)]`.
   7. **If** `words[at + 1] === "--"`:
      1. Returns `[words[at]!, ...words.slice(at + 2)]`.
4. **If** `words[at] === "node" && /(?:^|\/)spec\.[jt]s$/.test(words[at + 1] ?? "")`:
   1. Returns `["spec", ...words.slice(at + 2)]`.
5. **If** `/^spec\.[jt]s$/.test(words[at] ?? "")`:
   1. Returns `["spec", ...words.slice(at + 1)]`.
6. Returns result of: Calls `words.slice(at)`.

<details>
<summary>Details & Provenance (`guard.ts:L1198-L1216`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1198-1216` (offsets `69698..70649`, hash `6ee8287ea0d2`)

</details>

### `inPlace` (function)

- **Author intent (jsdoc):** Whether a sed or perl option edits its files in place: `-i`, `-i.bak`, `-pi`, `--in-place`, not perl's `-M…`, `-I…` or `-e`.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/^--in-place(?:=|$)/.test(word) || /^-(?![MIe])[a-zA-Z]*i/.test(word)`.

<details>
<summary>Details & Provenance (`guard.ts:L1219`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1219-1219` (offsets `70783..70887`, hash `005d883b0971`)

</details>

### `editedFiles` (function)

- **Author intent (jsdoc):** The files `sed -i` or `perl -i` edits: its operands past its options, the values of sed's `-e`, `-f` and `-l` and of perl's `-e` and `-E` left out, as is the script or program file it is given without them; sed's `-i` at the end of a word takes a suffix as the next word, as BSD's `-i ''`, `-Ei ''` and `-i .bak` do, and perl reads `-0`, `-l` and `-i` with what is attached to them.
- **Inputs:** `verb: "sed" | "perl"`, `args: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `operands` to `[]`.
2. Sets `script` to `false`.
3. Sets `options` to `true`.
4. **Loops (for)** over `let at = 0; at < args.length; at++`:
   1. Sets `word` to `args[at]`.
   2. **If** `!options || word === "-" || !word.startsWith("-")`:
      1. Calls `operands.push(word)`.
      2. **If** `verb === "perl"`:
         1. Mutates state: options = false.
      3. **[Opaque expression]** `continue;` (`guard.ts:L1232`).
   3. **If** `word === "--"`:
      1. Mutates state: options = false.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1233`).
   4. **If** `word.startsWith("--")`:
      1. Stores as `[long, attached]`: Calls `word.split(/=(.*)/s)`.
      2. **If** `/^--(?:expression|file)$/.test(long!)`:
         1. Mutates state: script = true.
         2. **If** `attached === undefined`:
            1. Mutates state: Increments `at`.
         **Otherwise:**
            1. **If** `verb === "sed" && /^--line-length$/.test(long!) && attached === undefined`:
               1. Mutates state: Increments `at`.
      3. **[Opaque expression]** `continue;` (`guard.ts:L1238`).
   5. **Loops (for)** over `let i = 1; i < word.length; i++`:
      1. Sets `letter` to `word[i]`.
      2. Stores as `rest`: Calls `word.slice(i + 1)`.
      3. **If** `letter === "i"`:
         1. **If** `verb === "sed" && !rest && (args[at + 1] === "" || args[at + 1]?.startsWith("."…`:
            1. Mutates state: Increments `at`.
         2. **[Opaque expression]** `break;` (`guard.ts:L1242`).
      4. **If** `verb === "perl" && (letter === "0" || letter === "l")`:
         1. Mutates state: i += (letter === "0" ? /^(?:x[\da-fA-F]*|[0-7]*)/ : /^[0-7]*/).e….
         2. **[Opaque expression]** `continue;` (`guard.ts:L1243`).
      5. **If** `verb === "perl" && /[IMmdDCxV]/.test(letter)`:
         1. **[Opaque expression]** `break;` (`guard.ts:L1244`).
      6. **If** `verb === "sed" ? /[efl]/.test(letter) : /[eE]/.test(letter)`:
         1. **If** `letter !== "l"`:
            1. Mutates state: script = true.
         2. **If** `!rest`:
            1. Mutates state: Increments `at`.
         3. **[Opaque expression]** `break;` (`guard.ts:L1245`).
5. Returns `script ? operands : operands.slice(1)`.

<details>
<summary>Details & Provenance (`guard.ts:L1227-L1249`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1227-1249` (offsets `71292..72651`, hash `6758243d5a8f`)

</details>

### `copies` (function)

- **Author intent (jsdoc):** Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.
- **Inputs:** `verb: string`, `args: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `{ targets: string[]; sources: string[]; placed: string[]; whole?: string; }`

**Execution sequence:**
1. Stores as `ops`: Calls `operands(args, COPY_VALUES[verb]).flatMap((word) => expandGlob(dir, word))`.
2. **If** `verb === "install" && args.some((word) => /^-[a-zA-Z]*d/.test(word) || word ===…`:
   1. Returns `{ targets: ops, sources: [], placed: [] }`.
3. Sets `into` to `verb === "rsync" ? undefined : optionValue(args, "-t", "--target-directory", COPY_V…`.
4. Sets `lone` to `verb === "ln" && !into && ops.length === 1`.
5. Sets `destination` to `into ?? (lone ? "." : ops.length > 1 ? ops.at(-1) : undefined)`.
6. Sets `sources` to `into || lone ? ops : ops.slice(0, -1)`.
7. **If** `destination === undefined || (verb === "rsync" && /^[^/]*:/.test(destination))`:
   1. Returns `{ targets: [], sources, placed: [] }`.
8. Sets `folder` to `into !== undefined || lone || destination.endsWith("/") || (!args.includes("-T") &&…`.
9. Stores as `placed`: Calls `sources.map((source) => folder ? path.join(destination, path.basename(source)) : destin…`.
10. Returns `{ targets: [destination, ...(folder ? placed : [])], sources, placed, ...(folder ? {} : {…`.

<details>
<summary>Details & Provenance (`guard.ts:L1261-L1272`, status: explained)</summary>

- Raw return type: `{ targets: string[]; sources: string[]; placed: string[]; whole?: string; }`
- Source span: `packages/vibestack/src/guard.ts:1261-1272` (offsets `73569..74801`, hash `69f89323c3eb`)

</details>

### `restores` (function)

- **Author intent (jsdoc):** The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision.
- **Inputs:** `args: string[]`, `base: string`
- **Contract (declared/inferred):** Returns `{ paths: string[]; from: "head" | "rev"; }`

**Execution sequence:**
1. Sets `[sub, ...rest]` to `args`.
2. Sets `head` to `(revision: string | undefined) => revision === undefined || /^(?:HEAD|@)$/.test(rev…`.
3. **If** `sub === "restore"`:
   1. **If** `rest.some((word) => word === "--staged" || /^-[a-zA-Z]*S/.test(word)) && !rest.…`:
      1. Returns `{ paths: [], from: "head" }`.
   2. Sets `values` to `["-s", "--source", "--pathspec-from-file", "--conflict"]`.
   3. Returns `{ paths: operands(rest, values), from: head(optionValue(rest, "-s", "--source", values)) }`.
4. Stores as `dashes`: Calls `rest.indexOf("--")`.
5. **If** `dashes !== -1`:
   1. Returns `{ paths: rest.slice(dashes + 1), from: head(operands(rest.slice(0, dashes), ["-b", "-B", …`.
6. **If** `rest.some((word) => /^-[bB]$|^--orphan$/.test(word))`:
   1. Returns `{ paths: [], from: "head" }`.
7. Stores as `ops`: Calls `operands(rest, ["--conflict", "--pathspec-from-file"])`. *(callee intent: The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.)*
8. **If** `ops.length > 1`:
   1. Returns `{ paths: ops.slice(1), from: head(ops[0]) }`.
9. Returns `{ paths: ops.filter((word) => fs.existsSync(resolveWord(base, word))), from: "head" }`.

<details>
<summary>Details & Provenance (`guard.ts:L1275-L1289`, status: explained)</summary>

- Raw return type: `{ paths: string[]; from: "head" | "rev"; }`
- Source span: `packages/vibestack/src/guard.ts:1275-1289` (offsets `74937..76097`, hash `197b77a8f4e8`)

</details>

### `patched` (function)

- **Author intent (jsdoc):** The files a diff changes: the names in its `---`/`+++` headers, git's `diff --git` and `rename to` lines, with `strip` leading parts taken off (`a/` and `b/` when it is not given).
- **Inputs:** `file: string`, `strip: string | undefined`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `text` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Returns `[]`.
3. Stores as `names`: Calls `[...text.matchAll(/^--- (\S+).*\n\+\+\+ (\S+)|^diff --git (\S+) (\S+)|^(?:rename|copy) …`.
4. Returns result of: Calls `names.map((name) => name.split("/").slice(strip === undefined ? (/^[ab]\//.test(name) ?…`.

<details>
<summary>Details & Provenance (`guard.ts:L1303-L1308`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1303-1308` (offsets `77152..77696`, hash `0098fe6718bc`)

</details>

### `verbWrites` (function)

- **Author intent (jsdoc):** The files one command writes, not counting its redirections: `tee`, `sed -i`, `cp`, `mv`, `dd`, `touch`, `patch`, `awk -i inplace`, `git checkout`, `git apply` and the like; `reads` is what its `<` redirections read.
- **Inputs:** `[verb = "", ...args]: string[]`, `dir: string`, `reads: string[]`
- **Contract (declared/inferred):** Returns `Write[]`

**Execution sequence:**
1. Sets `files` to `(list: (string | undefined)[], base = dir) => list.filter((word): word is string =>…`.
2. Sets `expanded` to `(list: string[], base = dir) => files(list.flatMap((word) => expandGlob(base, word)…`.
3. **If** `verb === "tee" || verb === "sponge"`:
   1. Returns result of: Calls `expanded(operands(args))`.
4. **If** `verb === "sed" || verb === "perl"`:
   1. Returns `args.some(inPlace) ? expanded(editedFiles(verb, args)) : []`.
5. **If** `Object.hasOwn(COPY_VALUES, verb)`:
   1. Returns result of: Calls `placing(verb, args, dir)`. *(callee intent: What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory.)*
6. **If** `verb === "dd"`:
   1. Returns result of: Calls `expanded(args.filter((word) => word.startsWith("of=")).map((word) => word.slice(3)))`.
7. **If** `verb === "truncate"`:
   1. Returns result of: Calls `expanded(operands(args, ["-s", "-r", "--size", "--reference"]))`.
8. **If** `verb === "touch"`:
   1. Returns result of: Calls `expanded(operands(args, ["-r", "-t", "-d", "--reference", "--date"]))`.
9. **If** `verb === "patch"`:
   1. Stores as `base`: Calls `optionValue(args, "-d", "--directory", PATCH_VALUES)`. *(callee intent: The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`.)*
   2. Sets `at` to `base === undefined ? dir : resolveWord(dir, base)`.
   3. Stores as `ops`: Calls `operands(args, PATCH_VALUES)`. *(callee intent: The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.)*
   4. Sets `given` to `optionValue(args, "-i", "--input", PATCH_VALUES) ?? ops[1]`.
   5. Sets `diff` to `given === undefined ? reads.at(-1) && resolveWord(dir, reads.at(-1)!) : resolveWord…`.
   6. Sets `targets` to `ops[0] !== undefined ? [ops[0]] : diff ? patched(diff, optionValue(args, "-p", "--s…`.
   7. Returns result of: Calls `files([...targets, optionValue(args, "-o", "--output", PATCH_VALUES)], at)`.
10. **If** `verb === "awk" || verb === "gawk"`:
   1. Stores as `inplace`: Calls `args.some((word, at) => word === "-iinplace" || word === "--include=inplace" || ((word …`.
   2. **If** `!inplace`:
      1. Returns `[]`.
   3. Sets `program` to `args.some((word) => /^-[fe]|^--(?:file|source)/.test(word)) ? 0 : 1`.
   4. Returns result of: Calls `expanded(operands(args, ["-v", "-f", "-e", "-i", "-F", "--assign", "--file", "--source"…`.
11. **If** `verb === "chmod" || verb === "chown" || verb === "chgrp"`:
   1. Returns result of: Calls `expanded(args.filter((word) => !/^-[RfvchHLP]+$|^--/.test(word)).slice(1)).map((write) …`.
12. **If** `verb === "git"`:
   1. Stores as `{ base, rest }`: Calls `gitArgs(args, dir)`. *(callee intent: git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.)*
   2. **If** `rest[0] === "mv"`:
      1. Returns `dryRun(rest) ? [] : placing("mv", rest.slice(1), base)`.
   3. **If** `rest[0] === "apply"`:
      1. Stores as `options`: Calls `rest.slice(1)`.
      2. **If** `options.some((word) => /^--(?:check|stat|numstat|summary|cached)$/.test(word)) …`:
         1. Returns `[]`.
      3. Sets `values` to `["-C", "--exclude", "--include", "--whitespace", "--build-fake-ancestor"]`.
      4. Stores as `diffs`: Calls `operands(options, values).map((word) => resolveWord(base, word))`.
      5. Sets `strip` to `optionValue(options, "-p", "--strip", values) ?? "1"`.
      6. Sets `root` to `optionValue(options, undefined, "--directory", values) ?? ""`.
      7. Stores as `names`: Calls `(diffs.length ? diffs : reads.map((word) => resolveWord(dir, word))).flatMap((diff) => …`.
      8. Returns result of: Calls `files(names, projectOf(path.join(base, "-")) ?? base)`.
   4. **If** `rest[0] !== "checkout" && rest[0] !== "restore"`:
      1. Returns `[]`.
   5. Stores as `{ paths, from }`: Calls `restores(rest, base)`. *(callee intent: The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision.)*
   6. Stores as `named`: Calls `files(paths, base)`.
   7. Sets `under` to `from === "rev" ? named.flatMap(({ file }) => filesUnder(file, base).map((inside) =>…`.
   8. Returns result of: Calls `[...named, ...under].map((write) => ({ ...write, restore: from }))`.
13. Returns `[]`.

<details>
<summary>Details & Provenance (`guard.ts:L1311-L1355`, status: explained)</summary>

- Raw return type: `Write[]`
- Source span: `packages/vibestack/src/guard.ts:1311-1355` (offsets `77922..81477`, hash `9f7e3bacfd88`)

</details>

### `placing` (function)

- **Author intent (jsdoc):** What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory.
- **Inputs:** `verb: string`, `args: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `Write[]`

**Execution sequence:**
1. Stores as `{ targets, sources, placed, whole }`: Calls `copies(verb, args, dir)`. *(callee intent: Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.)*
2. Sets `moves` to `verb === "mv" || verb === "ln"`.
3. Sets `symbolic` to `verb === "ln" && args.some((word) => word === "--symbolic" || /^-[a-zA-Z]*s/.test(w…`.
4. Sets `markdown` to `(source: string | undefined, target: string) => { if (source === undefined) return …`.
5. Returns result of: Calls `targets.map((word) => { const file = resolveWord(dir, word); const at = placed.indexOf(…`.

<details>
<summary>Details & Provenance (`guard.ts:L1366-L1383`, status: explained)</summary>

- Raw return type: `Write[]`
- Source span: `packages/vibestack/src/guard.ts:1366-1383` (offsets `82185..83359`, hash `bfffc4fb1e18`)

</details>

### `ignoredByGit` (function)

- **Author intent (jsdoc):** Whether git ignores this path, as the build output a package is published from is: asked of the nearest directory above it that exists, once a decision.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `known`: Calls `ignoredPaths.get(file)`.
2. **If** `known !== undefined`:
   1. Returns `known`.
3. Stores as `ignored`: Calls `gitIgnores(file)`. *(callee intent: Whether git ignores this path, asked of the nearest directory above it that exists.)*
4. Mutates state: Stores `file` → `ignored` in `ignoredPaths`.
5. Returns `ignored`.

<details>
<summary>Details & Provenance (`guard.ts:L1389-L1395`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1389-1395` (offsets `83657..83875`, hash `ac3a26f38603`)

</details>

### `gitIgnores` (function)

- **Author intent (jsdoc):** Whether git ignores this path, asked of the nearest directory above it that exists.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(file)`.
2. **Loops (while)** over `!statOf(dir, true)?.isDirectory() && path.dirname(dir) !== …`:
   1. Mutates state: dir = path.dirname(dir).
3. **Runs protected scope** with failure handling:
   1. Calls `execFileSync("git", ["-C", dir, "check-ignore", "-q", "--", path.relative(dir, file)], …`.
   2. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`guard.ts:L1398-L1407`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1398-1407` (offsets `83968..84331`, hash `bfd3942c8402`)

</details>

### `dryRun` (function)

- **Author intent (jsdoc):** Whether a `git mv` only says what it would do.
- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `args.slice(1).some((word) => word === "--dry-run" || /^-[a-zA-Z]*n/.test(word))`.

<details>
<summary>Details & Provenance (`guard.ts:L1410`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1410-1410` (offsets `84387..84502`, hash `9213bb7c6ede`)

</details>

### `gitArgs` (function)

- **Author intent (jsdoc):** git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.
- **Inputs:** `args: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `{ base: string; rest: string[]; }`

**Execution sequence:**
1. Sets `base` to `dir`.
2. Sets `at` to `0`.
3. **Loops (for)** over `; args[at]?.startsWith("-"); at++`:
   1. **If** `args[at] === "-C" && args[at + 1]`:
      1. Mutates state: base = resolveWord(base, args[++at]!).
      **Otherwise:**
         1. **If** `args[at] === "-c"`:
            1. Mutates state: Increments `at`.
4. Returns `{ base, rest: args.slice(at) }`.

<details>
<summary>Details & Provenance (`guard.ts:L1413-L1420`, status: explained)</summary>

- Raw return type: `{ base: string; rest: string[]; }`
- Source span: `packages/vibestack/src/guard.ts:1413-1420` (offsets `84611..84929`, hash `5470bd60626b`)

</details>

### `placesOf` (function)

- **Author intent (jsdoc):** A segment once in each directory a `cd` through a variable may have left it in.
- **Inputs:** `segment: Segment`
- **Contract (declared/inferred):** Returns `Segment[]`

**Execution sequence:**
1. Returns `Array.isArray(segment.lost) ? segment.lost.map((dir) => ({ ...segment, dir, lost: false }…`.

<details>
<summary>Details & Provenance (`guard.ts:L1423`, status: explained)</summary>

- Raw return type: `Segment[]`
- Source span: `packages/vibestack/src/guard.ts:1423-1423` (offsets `85018..85172`, hash `36b6ed8086d0`)

</details>

### `writesOf` (function)

- **Author intent (jsdoc):** The files a list of segments writes: redirect targets and what each command writes, each resolved where it runs.
- **Inputs:** `parts: Segment[]`
- **Contract (declared/inferred):** Returns `Write[]`

**Execution sequence:**
1. Returns result of: Calls `parts.flatMap(placesOf).flatMap(({ words, dir, writes, reads, lost }) => [...writes.fil…`.

<details>
<summary>Details & Provenance (`guard.ts:L1426-L1429`, status: explained)</summary>

- Raw return type: `Write[]`
- Source span: `packages/vibestack/src/guard.ts:1426-1429` (offsets `85294..85604`, hash `bc9cc1273726`)

</details>

### `shellWrites` (exported function)

- **Author intent (jsdoc):** The files a shell command line writes: redirect targets, and the operands of `tee`, `sed -i`, `cp`, `mv` and the other commands that write, each resolved where it runs.
- **Inputs:** `line: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `writesOf(segments(line, cwd)).filter(({ mode }) => !mode).map(({ file }) => file)`.

<details>
<summary>Details & Provenance (`guard.ts:L1432-L1434`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1432-1434` (offsets `85782..85942`, hash `4d82223c3dda`)

</details>

### `cleaned` (function)

- **Author intent (jsdoc):** What `git clean -f` takes away, as git lists it past each `-e` pattern: untracked files, and under `-x` or `-X` the ignored ones, an ignored directory as itself rather than every file in it; the pathspecs themselves when git cannot list them.
- **Inputs:** `args: string[]`, `base: string`
- **Contract (declared/inferred):** Returns `Removal[]`

**Execution sequence:**
1. Stores as `flags`: Calls `args.filter((word) => /^-[a-zA-Z]+$/.test(word)).join("")`.
2. **If** `!(/f/.test(flags) || args.includes("--force")) || /n/.test(flags) || args.inclu…`:
   1. Returns `[]`.
3. Stores as `pathspecs`: Calls `operands(args, ["-e", "--exclude"])`. *(callee intent: The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.)*
4. Stores as `excludes`: Calls `args.flatMap((word, at) => word === "-e" || word === "--exclude" ? [args[at + 1]] : wor…`.
5. Sets `list` to `(...options: string[]) => execFileSync("git", ["-C", base, "ls-files", "-z", "--oth…`.
6. **Runs protected scope** with failure handling:
   1. **If** `/X/.test(flags)`:
      1. Returns result of: Calls `list("--ignored", "--exclude-standard", "--directory", ...excludes)`.
   2. Stores as `untracked`: Calls `list("--exclude-standard", ...excludes)`.
   3. Returns `/x/.test(flags) ? [...list("--directory", ...excludes), ...untracked] : untracked`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `(pathspecs.length ? pathspecs : ["."]).map((target) => ({ file: resolveWord(base, targe…`.

<details>
<summary>Details & Provenance (`guard.ts:L1446-L1461`, status: explained)</summary>

- Raw return type: `Removal[]`
- Source span: `packages/vibestack/src/guard.ts:1446-1461` (offsets `86557..87839`, hash `0c009113ab26`)

</details>

### `deletesOf` (function)

- **Author intent (jsdoc):** What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes.
- **Inputs:** `parts: Segment[]`
- **Contract (declared/inferred):** Returns `Removal[]`

**Execution sequence:**
1. Returns result of: Calls `parts.flatMap(placesOf).flatMap(({ words: [verb, ...rest], dir, lost }): Removal[] => {…`.

<details>
<summary>Details & Provenance (`guard.ts:L1464-L1482`, status: explained)</summary>

- Raw return type: `Removal[]`
- Source span: `packages/vibestack/src/guard.ts:1464-1482` (offsets `88043..89398`, hash `bbe7b53014b1`)

</details>

### `shellDeletes` (exported function)

- **Author intent (jsdoc):** The files a shell command line deletes: the operands of `rm`, `git rm`, `unlink` and `find -delete`, and what `git clean -f` and `mv` take away, each resolved where it runs.
- **Inputs:** `line: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `deletesOf(segments(line, cwd)).map(({ file }) => file)`.

<details>
<summary>Details & Provenance (`guard.ts:L1485-L1487`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1485-1487` (offsets `89581..89715`, hash `e12edda8eb71`)

</details>

### `removesTest` (function)

- **Author intent (jsdoc):** The reason deleting this file needs the user's word, if it does: it is recorded evidence or a test in a project.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `EVIDENCE.test(file)`:
   1. Returns `EVIDENCE_REASON`.
2. **If** `!TEST_FILE.test(file) || BUILT.test(file)`:
   1. Returns `undefined`.
3. Stores as `root`: Calls `projectOf(file)`. *(callee intent: The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.)*
4. Sets `inProject` to `root && path.relative(root, file)`.
5. Returns `inProject && !inProject.startsWith("..") && !inProject.split(path.sep).includes("node_mod…`.

<details>
<summary>Details & Provenance (`guard.ts:L1510-L1516`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:1510-1516` (offsets `92716..93147`, hash `c405e93b7000`)

</details>

### `walk` (function)

- **Author intent (jsdoc):** Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read.
- **Inputs:** `dir: string`, `limit: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. **Loops (for)** over `const queue = [dir]; queue.length && found.length …; `:
   1. Stores as `at`: Calls `queue.shift()`.
   2. **If** `!statOf(at, true)?.isDirectory()`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L1523`).
   3. Sets `entries` to `undefined`.
   4. **Runs protected scope** with failure handling:
      1. Mutates state: entries = fs.readdirSync(at, { withFileTypes: true }).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`guard.ts:L1525`).
   5. **Loops (for-of)** over `const entry of entries`:
      1. **If** `entry.name === "node_modules" || entry.name === ".git"`:
         1. **[Opaque expression]** `continue;` (`guard.ts:L1527`).
      2. Calls `(entry.isDirectory() ? queue : found).push(path.join(at, entry.name))`.
3. Returns `found`.

<details>
<summary>Details & Provenance (`guard.ts:L1519-L1532`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1519-1532` (offsets `93283..93850`, hash `506b69acca3f`)

</details>

### `filesUnder` (function)

- **Author intent (jsdoc):** The files a recursive delete of this directory takes with it, as git lists them (tracked and untracked, and ignored too when `ignored` is set) or a walk finds them, past `node_modules`; none for a linked worktree removed from outside it.
- **Inputs:** `dir: string`, `cwd: string`, `ignored: boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!statOf(dir)?.isDirectory() || dir.split(path.sep).includes("node_modules")`:
   1. Returns `[]`.
2. **If** `statOf(path.join(dir, ".git"))?.isFile() && path.relative(dir, cwd).startsWith(…`:
   1. Returns `[]`.
3. **Runs protected scope** with failure handling:
   1. Stores as `listed`: Calls `execFileSync("git", ["-C", dir, "ls-files", "-z", "--cached", "--others", ignored ? "--…`.
   2. Returns result of: Calls `listed.split("\0").filter(Boolean).map((file) => path.join(dir, file))`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `walk(dir)`. *(callee intent: Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read.)*

<details>
<summary>Details & Provenance (`guard.ts:L1538-L1547`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1538-1547` (offsets `94104..94755`, hash `56a98d0b8e6f`)

</details>

### `filesUnderAll` (function)

- **Author intent (jsdoc):** The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there.
- **Inputs:** `dirs: string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Map<string, string[]>`

**Execution sequence:**
1. Sets `out` to `new Map<string, string[]>()`.
2. Sets `checkouts` to `new Map<string, string[]>()`.
3. **Loops (for-of)** over `const dir of new Set(dirs)`:
   1. **If** `!statOf(dir)?.isDirectory() || dir.split(path.sep).includes("node_modules")`:
      1. Mutates state: Stores `dir` → `[]` in `out`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1557`).
   2. Sets `root` to `statOf(path.join(dir, ".git")) ? undefined : topLevel(path.dirname(dir))`.
   3. **If** `root === undefined`:
      1. Mutates state: Stores `dir` → `statOf(path.join(dir, ".git")) ? filesUnder(dir…` in `out`.
      **Otherwise:**
         1. Mutates state: Stores `root` → `[...checkouts.get(root) ?? [], dir]` in `checkouts`.
4. **Loops (for-of)** over `const [root, group] of checkouts`:
   1. **Loops (for)** over `let at = 0; at < group.length; at += 200`:
      1. Stores as `chunk`: Calls `group.slice(at, at + 200)`.
      2. Sets `listed` to `undefined`.
      3. **Runs protected scope** with failure handling:
         1. Mutates state: listed = execFileSync("git", ["--literal-pathspecs", "-C", root, "ls….
         **On failure** (`any exception`):
            1. **Loops (for-of)** over `const dir of chunk`:
               1. Mutates state: Stores `dir` → `filesUnder(dir, cwd)` in `out`.
            2. **[Opaque expression]** `continue;` (`guard.ts:L1571`).
      4. **Loops (for-of)** over `const dir of chunk`:
         1. Mutates state: Stores `dir` → `listed.filter((file) => file.startsWith(dir + p…` in `out`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L1554-L1577`, status: explained)</summary>

- Raw return type: `Map<string, string[]>`
- Source span: `packages/vibestack/src/guard.ts:1554-1577` (offsets `95064..96437`, hash `25435204a2db`)

</details>

### `hookFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `parts`: Calls `file.split(/[\\/]/)`.
2. Stores as `[folder, name]`: Calls `parts.slice(-2)`.
3. Returns `(name === "vibestack-hook" && parts.some((part) => part.endsWith(".git"))) || HOOK_FILES.…`.

<details>
<summary>Details & Provenance (`guard.ts:L1581-L1585`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1581-1585` (offsets `96720..96982`, hash `8d66aa80d29b`)

</details>

### `holdsHook` (function)

- **Author intent (jsdoc):** Whether removing this directory takes a hook file of the project the call runs in with it: the folder of the agent settings, the git directory holding the launcher, or the project holding either; not another checkout, such as a linked worktree, removed from outside it.
- **Inputs:** `dir: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!(statOf(path.join(dir, ".git")) && path.relative(dir, cwd).startsWith("..")) && [...HOOK…`.

<details>
<summary>Details & Provenance (`guard.ts:L1592-L1593`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1592-1593` (offsets `97271..97586`, hash `44eb3cb1c61f`)

</details>

### `configOff` (function)

- **Author intent (jsdoc):** Whether a `git config` call switches the hook off: it sets `vibestack.worktreeHook` to something other than true, or removes the config hook.
- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `args[0] !== "config"`:
   1. Returns `false`.
2. Stores as `at`: Calls `args.findIndex((word) => /^vibestack\.worktreehook$/i.test(word) || /^hook\.vibestack-w…`.
3. **If** `at === -1 || args.some((word) => /^(?:--get|--get-all|--get-regexp|-l|--list|ge…`:
   1. Returns `false`.
4. **If** `/^vibestack\./i.test(args[at]!)`:
   1. Returns `!args.some((word) => /^(?:--unset|--unset-all|unset)$/.test(word)) && !/^(?:true|yes|on|1…`.
5. Returns `true`.

<details>
<summary>Details & Provenance (`guard.ts:L1596-L1602`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1596-1602` (offsets `97737..98261`, hash `87f44835c860`)

</details>

### `turnsGuardOff` (function)

- **Author intent (jsdoc):** Whether a Write or Edit of an agent hook file takes the guard out or turns every hook off.
- **Inputs:** `file: string`, `call: ToolCall`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `path.basename(file) === "vibestack-hook"`:
   1. Returns `true`.
2. Sets `markers` to `["pre-tool", "PreToolUse"]`.
3. Sets `drops` to `(before: string, after: string) => after.includes("disableAllHooks") || markers.som…`.
4. **If** `call.content !== undefined`:
   1. Sets `before` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: before = fs.readFileSync(file, "utf8").
      **On failure** (`any exception`):
         1. Mutates state: before = "".
   3. Returns result of: Calls `drops(before, call.content)`.
5. Returns `call.edits ? call.edits.some(({ oldString, newString }) => drops(oldString, newString)) :…`.

<details>
<summary>Details & Provenance (`guard.ts:L1605-L1615`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1605-1615` (offsets `98361..98983`, hash `60fe4fe6174a`)

</details>

### `isEslintConfig` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `ESLINT_CONFIG.test(file) && !file.split(/[\\/]/).includes("node_modules")`.

<details>
<summary>Details & Provenance (`guard.ts:L1620`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1620-1620` (offsets `99348..99463`, hash `5438d9adba1a`)

</details>

### `isPolyglotLintConfig` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `POLYGLOT_LINT_CONFIG.test(file) && !file.split(/[\\/]/).includes("node_modules")`.

<details>
<summary>Details & Provenance (`guard.ts:L1621`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1621-1621` (offsets `99464..99592`, hash `ef8e5952d101`)

</details>

### `isAnyLintConfig` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isEslintConfig(file) || isPolyglotLintConfig(file)`.

<details>
<summary>Details & Provenance (`guard.ts:L1622`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1622-1622` (offsets `99593..99686`, hash `727b45bc97cd`)

</details>

### `LINT_REASON` (function)

- **Inputs:** `what: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``This loosens the lint: ${what}. Only the user may loosen the lint: fix what it reports i…`.

<details>
<summary>Details & Provenance (`guard.ts:L1623`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1623-1623` (offsets `99687..99932`, hash `caeb291d1d13`)

</details>

### `uncommented` (function)

- **Author intent (jsdoc):** A config's text with its comments blanked out and its strings, templates and code kept where they were.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `""`.
2. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === "/" && (text[i + 1] === "/" || text[i + 1] === "*")`:
      1. Sets `end` to `text[i + 1] === "/" ? endOfLine(text, i) : (text.indexOf("*/", i + 2) + 1 || text.l…`.
      2. Mutates state: out += text.slice(i, Math.min(end, text.length)).replace(/[^\n]/g,….
      3. Mutates state: i = Math.min(end, text.length) - 1.
      **Otherwise:**
         1. **If** `ch === '"' || ch === "'" || ch === "`"`:
            1. Sets `end` to `i + 1`.
            2. **Loops (while)** over `end < text.length && text[end] !== ch && (ch === "`" || tex…`:
               1. Mutates state: end += text[end] === "\\" ? 2 : 1.
            3. Mutates state: out += text.slice(i, end + 1).
            4. Mutates state: i = end.
            **Otherwise:**
               1. Mutates state: out += ch.
3. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L1627-L1643`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1627-1643` (offsets `100277..101007`, hash `29a0d22a740b`)

</details>

### `literalAt` (function)

- **Author intent (jsdoc):** The array or object literal that opens at `at`, through its matching bracket, strings skipped.
- **Inputs:** `text: string`, `at: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = at; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === '"' || ch === "'" || ch === "`"`:
      1. **Loops (for)** over `i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1`:
      **Otherwise:**
         1. **If** `ch === "[" || ch === "{"`:
            1. Mutates state: Increments `depth`.
            **Otherwise:**
               1. **If** `(ch === "]" || ch === "}") && --depth === 0`:
                  1. Returns result of: Calls `text.slice(at, i + 1)`.
3. Returns result of: Calls `text.slice(at)`.

<details>
<summary>Details & Provenance (`guard.ts:L1646-L1656`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1646-1656` (offsets `101111..101552`, hash `5bbf5cf6e32b`)

</details>

### `literalsOf` (function)

- **Author intent (jsdoc):** The literals a config gives an option of this name, or a variable of this name it reads, directly or through a `const` it names, each once.
- **Inputs:** `text: string`, `name: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `new Map<number, string>()`.
2. Sets `take` to `(at: number) => { if (!found.has(at)) found.set(at, literalAt(text, at)); }`.
3. Stores as `read`: Calls `new RegExp(String.raw`(?<![\w$.])${name}\b(?!\s*(?::|=(?!=)))`).test(text)`.
4. Sets `typed` to `String.raw`(?:(?<=\b(?:const|let|var)\s+${name})${ANNOTATION})?``.
5. Sets `pattern` to `name === "ignores" ? String.raw`\b(?:ignores${typed}\s*(:|=(?!=))|globalIgnores\s*\…`.
6. **Loops (for-of)** over `const match of text.matchAll(new RegExp(`${pattern}(?:([[{])|([A…`:
   1. **If** `match[1] === "=" && !read`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L1669`).
   2. **If** `match[2]`:
      1. Calls `take(match.index + match[0].length - 1)`.
      **Otherwise:**
         1. **Loops (for-of)** over `const decl of text.matchAll(new RegExp(String.raw`\b(?:const|le…`:
            1. Calls `take(decl.index + decl[0].length - 1)`.
7. Returns `[...found.values()]`.

<details>
<summary>Details & Provenance (`guard.ts:L1662-L1674`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1662-1674` (offsets `101862..102821`, hash `fad85b445c51`)

</details>

### `strings` (function)

- **Inputs:** `literal: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `[...literal.matchAll(STRING)].map((match) => match[2]!)`.

<details>
<summary>Details & Provenance (`guard.ts:L1679`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1679-1679` (offsets `103013..103106`, hash `7e31181565d0`)

</details>

### `openers` (function)

- **Author intent (jsdoc):** Where each bracket that encloses a position opens, for the positions asked about, strings skipped.
- **Inputs:** `text: string`, `positions: number[]`
- **Contract (declared/inferred):** Returns `Map<number, number[]>`

**Execution sequence:**
1. Sets `out` to `new Map<number, number[]>()`.
2. Sets `wanted` to `new Set(positions)`.
3. Sets `stack` to `[]`.
4. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. **If** `wanted.has(i)`:
      1. Mutates state: Stores `i` → `[...stack]` in `out`.
   2. Sets `ch` to `text[i]`.
   3. **If** `ch === '"' || ch === "'" || ch === "`"`:
      1. **Loops (for)** over `i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1`:
      **Otherwise:**
         1. **If** `ch === "[" || ch === "{" || ch === "("`:
            1. Calls `stack.push(i)`.
            **Otherwise:**
               1. **If** `ch === "]" || ch === "}" || ch === ")"`:
                  1. Calls `stack.pop()`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L1682-L1692`, status: explained)</summary>

- Raw return type: `Map<number, number[]>`
- Source span: `packages/vibestack/src/guard.ts:1682-1692` (offsets `103214..103777`, hash `d42aff72b50e`)

</details>

### `walkTopLevel` (function)

- **Author intent (jsdoc):** Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.
- **Inputs:** `text: string`, `from: number`, `to: number`, `visit: (ch: string, index: number) => boolean | void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = from; i < to; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === '"' || ch === "'" || ch === "`"`:
      1. **Loops (for)** over `i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1`:
      **Otherwise:**
         1. **If** `ch === "[" || ch === "{" || ch === "("`:
            1. Mutates state: Increments `depth`.
            **Otherwise:**
               1. **If** `ch === "]" || ch === "}" || ch === ")"`:
                  1. Mutates state: Decrements `depth`.
                  **Otherwise:**
                     1. **If** `depth === 0 && visit(ch, i) === true`:
                        1. Returns `void`.

<details>
<summary>Details & Provenance (`guard.ts:L1695-L1704`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:1695-1704` (offsets `103910..104425`, hash `1f921ff0592d`)

</details>

### `statements` (function)

- **Author intent (jsdoc):** The top-level statements of a config, split at a `;` or at a line that starts a declaration, an import or an export, outside brackets.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `from` to `0`.
3. Calls `walkTopLevel(text, 0, text.length, (ch, i) => { if (ch === ";" || (ch === "\n" && /^\s*…`. *(callee intent: Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.)*
4. Returns `[...out, text.slice(from)]`.

<details>
<summary>Details & Provenance (`guard.ts:L1707-L1717`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1707-1717` (offsets `104569..104943`, hash `7a6847813789`)

</details>

### `spanAt` (function)

- **Author intent (jsdoc):** The call, array or object literal that opens at `at`, through its matching bracket, strings skipped.
- **Inputs:** `text: string`, `at: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = at; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === '"' || ch === "'" || ch === "`"`:
      1. **Loops (for)** over `i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1`:
      **Otherwise:**
         1. **If** `ch === "[" || ch === "{" || ch === "("`:
            1. Mutates state: Increments `depth`.
            **Otherwise:**
               1. **If** `(ch === "]" || ch === "}" || ch === ")") && --depth === 0`:
                  1. Returns result of: Calls `text.slice(at, i + 1)`.
3. Returns result of: Calls `text.slice(at)`.

<details>
<summary>Details & Provenance (`guard.ts:L1729-L1738`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1729-1738` (offsets `105825..106281`, hash `418a8057cba4`)

</details>

### `unfiltered` (function)

- **Author intent (jsdoc):** Text with the string keys of computed members inside its `.filter(…)` calls blanked, as the preset in `.filter((rule) => rule in configs["strict-type-checked"].rules)`: a filter only narrows a list, so a name it reads is no rule the list turns off.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `text`.
2. **Loops (for-of)** over `const match of text.matchAll(/\.filter\s*\(/g)`:
   1. Sets `open` to `match.index + match[0].length - 1`.
   2. Stores as `call`: Calls `spanAt(text, open)`. *(callee intent: The call, array or object literal that opens at `at`, through its matching bracket, strings skipped.)*
   3. Mutates state: out = out.slice(0, open) + call.replace(/(?<=[\w$\])]\s*\[\s*)(["….
3. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L1745-L1752`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1745-1752` (offsets `106549..106940`, hash `aef15c65eddb`)

</details>

### `computedOff` (function)

- **Author intent (jsdoc):** The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ strings: string[]; lists: Map<string, string[]>; }`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Sets `lists` to `new Map<string, string[]>()`.
3. **Loops (for-of)** over `const statement of statements(text)`:
   1. Stores as `bare`: Calls `[...statement.matchAll(/(["'`])(?:off|warn)\1/g)].map((match) => match.index).filter((a…`.
   2. **If** `!bare.length`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L1764`).
   3. Stores as `enclosing`: Calls `openers(statement, bare)`. *(callee intent: Where each bracket that encloses a position opens, for the positions asked about, strings skipped.)*
   4. Stores as `declared`: Calls `new RegExp(String.raw`^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)${ANNOTAT…`.
   5. Sets `spans` to `new Map<number, string>()`.
   6. **Loops (for-of)** over `const at of bare`:
      1. Sets `stack` to `enclosing.get(at) ?? []`.
      2. Stores as `object`: Calls `stack.findLastIndex((open) => statement[open] === "{" && !/=>\s*$/.test(statement.slice…`.
      3. Sets `open` to `object === -1 ? -1 : stack[object + 1] ?? stack[object]!`.
      4. **If** `!spans.has(open)`:
         1. Mutates state: Stores `open` → `open === -1 ? statement : spanAt(statement, ope…` in `spans`.
   7. **Loops (for-of)** over `const [open, span] of spans`:
      1. Stores as `values`: Calls `strings(unfiltered(span)).filter((value) => value !== "off" && value !== "warn")`.
      2. Stores as `templates`: Calls `values.filter((value) => /\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.test(value))`.
      3. Sets `prefix` to `templates.length === 1 ? /^([^$]*)\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.exec(templates[0]!…`.
      4. Sets `off` to `prefix === undefined ? values : values.filter((value) => value !== templates[0]).ma…`.
      5. Calls `found.push(...off)`.
      6. **If** `open === -1 && declared`:
         1. Mutates state: Stores `declared[1]!` → `[...lists.get(declared[1]!) ?? [], ...off]` in `lists`.
4. Returns `{ strings: found, lists }`.

<details>
<summary>Details & Provenance (`guard.ts:L1760-L1784`, status: explained)</summary>

- Raw return type: `{ strings: string[]; lists: Map<string, string[]>; }`
- Source span: `packages/vibestack/src/guard.ts:1760-1784` (offsets `107401..109067`, hash `212a847b8e49`)

</details>

### `properties` (function)

- **Author intent (jsdoc):** The top-level properties of an object literal: each key's value as text, and the names it spreads.
- **Inputs:** `literal: string`
- **Contract (declared/inferred):** Returns `{ values: Map<string, string>; spreads: string[]; }`

**Execution sequence:**
1. Sets `values` to `new Map<string, string>()`.
2. Sets `spreads` to `[]`.
3. Sets `from` to `1`.
4. Sets `take` to `(to: number) => { const piece = literal.slice(from, to).trim(); const pair = /^(["'…`.
5. Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { take(i); fr…`. *(callee intent: Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.)*
6. Calls `take(literal.length - 1)`.
7. Returns `{ values, spreads }`.

<details>
<summary>Details & Provenance (`guard.ts:L1787-L1801`, status: explained)</summary>

- Raw return type: `{ values: Map<string, string>; spreads: string[]; }`
- Source span: `packages/vibestack/src/guard.ts:1787-1801` (offsets `109175..109805`, hash `23b93c704f11`)

</details>

### `declaredAs` (function)

- **Author intent (jsdoc):** The array or object literal a `const`, `let` or `var` of this name holds, where it holds one.
- **Inputs:** `text: string`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!/^[A-Za-z_$][\w$]*$/.test(name)`:
   1. Returns `undefined`.
2. Stores as `match`: Calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…`.
3. Returns `match ? literalAt(text, match.index + match[0].length - 1) : undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L1804-L1808`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:1804-1808` (offsets `109908..110248`, hash `a552b079dfd4`)

</details>

### `globForms` (function)

- **Author intent (jsdoc):** The forms a narrower glob is matched in as a path: one for each alternative of its braces, an extglob group such as `!(x)` read as the `*` that holds all it matches, and a `**` segment both as nothing (but at the end, where it names files below) and as two segments, so only a `**` of the wider glob takes it in.
- **Inputs:** `glob: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `expandBraces(glob).flatMap((alternative) => { let plain = alternative; for (let last = …`.

<details>
<summary>Details & Provenance (`guard.ts:L1819-L1828`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1819-1828` (offsets `111171..111801`, hash `5e0ec871ea4f`)

</details>

### `covered` (function)

- **Author intent (jsdoc):** Whether `glob` names only files `within` names, as a narrower glob does.
- **Inputs:** `glob: string`, `within: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `glob === within || globForms(glob).every((form) => path.posix.matchesGlob(form, within))`.

<details>
<summary>Details & Provenance (`guard.ts:L1831`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1831-1831` (offsets `111883..112022`, hash `7ee4e907946b`)

</details>

### `takesIn` (function)

- **Author intent (jsdoc):** Whether `other` reaches every file `reach` does: a glob that covers its glob, leaving out none it takes in.
- **Inputs:** `other: Reach`, `reach: Reach`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `other.rule === reach.rule && covered(reach.glob, other.glob) && other.ignores.every((igno…`.

<details>
<summary>Details & Provenance (`guard.ts:L1840-L1841`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1840-1841` (offsets `112436..112641`, hash `b67b27c1bc1f`)

</details>

### `alternatives` (function)

- **Author intent (jsdoc):** The alternatives of a glob's braces, or the glob itself where it has more than the guard expands.
- **Inputs:** `glob: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `all`: Calls `expandBraces(glob)`. *(callee intent: A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.)*
2. Returns `all.length < 1024 ? all : [glob]`.

<details>
<summary>Details & Provenance (`guard.ts:L1844`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1844-1844` (offsets `112748..112864`, hash `affa47732aa7`)

</details>

### `takenIn` (function)

- **Author intent (jsdoc):** Whether the reaches in `list` take in every file `reach` does between them: each alternative of its braces by one of them.
- **Inputs:** `list: readonly Reach[]`, `reach: Reach`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `alternatives(reach.glob).every((glob) => list.some((other) => takesIn(other, { ...reach…`.

<details>
<summary>Details & Provenance (`guard.ts:L1847`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1847-1847` (offsets `112996..113153`, hash `db125bc37ef3`)

</details>

### `uncovered` (function)

- **Author intent (jsdoc):** The reaches in `after` that the reaches in `before` of the same rule do not take in: one for a glob they did not cover, or that leaves out less than they did.
- **Inputs:** `before: readonly Reach[]`, `after: readonly Reach[]`
- **Contract (declared/inferred):** Returns `Reach[]`

**Execution sequence:**
1. Returns result of: Calls `after.filter((reach) => !takenIn(before, reach))`.

<details>
<summary>Details & Provenance (`guard.ts:L1850`, status: explained)</summary>

- Raw return type: `Reach[]`
- Source span: `packages/vibestack/src/guard.ts:1850-1850` (offsets `113321..113443`, hash `d0eb926b1df4`)

</details>

### `reachKey` (function)

- **Author intent (jsdoc):** A reach said as text, its options as they read once consts are resolved and spacing, commas and quotes are set aside.
- **Inputs:** `reach: Reach`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[reach.rule, reach.glob, ...reach.ignores, reach.options === undefined ? "" : optionTex…`.

<details>
<summary>Details & Provenance (`guard.ts:L1853`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1853-1853` (offsets `113570..113721`, hash `7ef7fc10ef91`)

</details>

### `unescaped` (function)

- **Author intent (jsdoc):** The value a string literal's text holds once its escapes are read.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/\\(?:x([\da-fA-F]{2})|u\{([\da-fA-F]{1,6})\}|u([\da-fA-F]{4})|\r?\n|([^])…`.

<details>
<summary>Details & Provenance (`guard.ts:L1859-L1863`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1859-1863` (offsets `114097..114613`, hash `7d91c4d1cbac`)

</details>

### `optionTokens` (function)

- **Author intent (jsdoc):** The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.
- **Inputs:** `literal: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for)** over `let i = 0; i < literal.length; `:
   1. Sets `ch` to `literal[i]`.
   2. **If** `/[\s,;]/.test(ch)`:
      1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L1870`).
   3. Sets `raw` to `/^String\s*\.\s*raw\s*`/.exec(literal.slice(i))?.[0]`.
   4. **If** `ch === '"' || ch === "'" || ch === "`" || raw`:
      1. Sets `open` to `raw ? i + raw.length - 1 : i`.
      2. Sets `quote` to `literal[open]`.
      3. Sets `j` to `open + 1`.
      4. **Loops (for)** over `; j < literal.length && literal…; j += literal[j] === "\\" ? 2 …`:
      5. Stores as `body`: Calls `literal.slice(open + 1, j)`.
      6. **If** `raw && body.includes("${")`:
         1. Calls `out.push("String", ".", "raw")`.
         2. Mutates state: i = open.
         3. **[Opaque expression]** `continue;` (`guard.ts:L1877`).
      7. Calls `out.push(`"${raw ? body : unescaped(body)}`)`.
      8. Mutates state: i = j + 1.
      9. **[Opaque expression]** `continue;` (`guard.ts:L1880`).
   5. Sets `word` to `/^(?:\.\.\.|[A-Za-z_$][\w$]*|-?\d[\w.]*)/.exec(literal.slice(i))?.[0]`.
   6. Calls `out.push(word ?? ch)`.
   7. Mutates state: i += word?.length ?? 1.
3. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L1866-L1887`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:1866-1887` (offsets `114794..115697`, hash `8f77ecc088bd`)

</details>

### `parseOption` (function)

- **Author intent (jsdoc):** The options a literal gives, each name in it that a `const` of the config holds read as that const's literal (four deep at most), spreads taken in place, an inline list's too, and a spread list's `.map((item) => …)` read as what it gives for each item.
- **Inputs:** `text: string`, `literal: string`, `depth: number`
- **Contract (declared/inferred):** Returns `Option`

**Execution sequence:**
1. Stores as `tokens`: Calls `optionTokens(literal)`. *(callee intent: The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.)*
2. Sets `at` to `0`.
3. Sets `bound` to `new Map<string, Option>()`.
4. Sets `resolved` to `(name: string): Option | undefined => { if (bound.has(name)) return bound.get(name)…`.
5. Sets `call` to `() => { const from = at; for (let open = 0; at < tokens.length;) { const next = tok…`.
6. Sets `mapped` to `(list: Option | undefined, name: string): Option[] | undefined => { if (tokens[at] …`.
7. Sets `value` to `(): Option => { const token = tokens[at++] ?? ""; if (token === "[") { const items:…`.
8. Returns result of: Calls `value()`.

<details>
<summary>Details & Provenance (`guard.ts:L1894-L1956`, status: explained)</summary>

- Raw return type: `Option`
- Source span: `packages/vibestack/src/guard.ts:1894-1956` (offsets `115969..119525`, hash `82bb1ad96999`)

</details>

### `optionText` (function)

- **Author intent (jsdoc):** Options as one line of text, the same for any spacing, commas, quotes or const that leaves them the same.
- **Inputs:** `option: Option`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `option.kind === "list" ? `[${option.items.map(optionText).join(",")}]` : option.kind === …`.

<details>
<summary>Details & Provenance (`guard.ts:L1959-L1960`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:1959-1960` (offsets `119640..119927`, hash `1ec393cd7a2b`)

</details>

### `leavesOf` (function)

- **Author intent (jsdoc):** The values at the ends of options, a message left out, and a selector of no-restricted-syntax where its bare string would be; one lets more through under an allow, ignore, except or skip key, or in the `from` of a boundaries policy that allows.
- **Inputs:** `option: Option`, `rule: string`, `keys: string[]`, `permits: boolean`
- **Contract (declared/inferred):** Returns `Leaf[]`

**Execution sequence:**
1. **If** `option.kind === "list"`:
   1. Returns result of: Calls `option.items.flatMap((item) => leavesOf(item, rule, keys, permits))`.
2. **If** `option.kind !== "object"`:
   1. Returns `[{ kind: option.kind, path: keys.join("."), value: option.value, permits }]`.
3. Sets `allows` to `rule === "boundaries/dependencies" && option.entries.some(([key]) => key === "allow…`.
4. Returns result of: Calls `option.entries.filter(([key]) => key !== "message").flatMap(([key, value]) => leavesOf(…`.

<details>
<summary>Details & Provenance (`guard.ts:L1969-L1975`, status: explained)</summary>

- Raw return type: `Leaf[]`
- Source span: `packages/vibestack/src/guard.ts:1969-1975` (offsets `120399..121190`, hash `2094c1c57702`)

</details>

### `looser` (function)

- **Author intent (jsdoc):** Whether options `after` may let through what `before` did not: a string they held that holds back, gone; a string that lets through, added; a number at a key raised past one it replaces, or taken away; a name or flag changed. A term added to a list of bans, a lower limit or a narrower allow list is stricter and passes.
- **Inputs:** `before: Option[]`, `after: Option[]`, `rule: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `was`: Calls `before.flatMap((option) => leavesOf(option, rule))`.
2. Stores as `is`: Calls `after.flatMap((option) => leavesOf(option, rule))`.
3. Sets `has` to `(list: Leaf[], leaf: Leaf) => list.some((other) => other.kind === leaf.kind && othe…`.
4. **If** `was.some((leaf) => leaf.kind === "string" && !leaf.permits && !has(is, leaf))`:
   1. Returns `true`.
5. **If** `is.some((leaf) => leaf.kind === "string" && leaf.permits && !has(was, leaf))`:
   1. Returns `true`.
6. **If** `was.some((leaf) => leaf.kind === "name" && !has(is, leaf) && !(leaf.permits && …`:
   1. Returns `true`.
7. **If** `is.some((leaf) => leaf.kind === "name" && !has(was, leaf) && !(leaf.permits && …`:
   1. Returns `true`.
8. Sets `numbers` to `(list: Leaf[], path: string) => list.filter((leaf) => leaf.kind === "number" && lea…`.
9. **Loops (for-of)** over `const path of new Set([...was, ...is].filter((leaf) => leaf.kin…`:
   1. Stores as `lost`: Calls `gained(numbers(is, path), numbers(was, path))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
   2. Stores as `added`: Calls `gained(numbers(was, path), numbers(is, path))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
   3. **If** `(lost.length && !added.length) || added.some((value) => lost.some((old) => valu…`:
      1. Returns `true`.
10. Returns `false`.

<details>
<summary>Details & Provenance (`guard.ts:L1982-L1995`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:1982-1995` (offsets `121530..122914`, hash `455034974887`)

</details>

### `expressionKey` (function)

- **Author intent (jsdoc):** An expression a config gives `files`, as a key that is the same for the same files: its strings read by value, a const that holds a list of globs read as that list, and the parameters of its arrow functions numbered, so a renamed const, a quote of the other kind or other spacing changes nothing. It holds no glob syntax, so it matches only itself.
- **Inputs:** `expression: string`, `list: (name: string) => string[] | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `tokens`: Calls `optionTokens(expression)`. *(callee intent: The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.)*
2. Sets `parameters` to `new Map<string, string>()`.
3. Calls `tokens.forEach((token, at) => { const arrow = tokens[at + 1] === "=" && tokens[at + 2] …`.
4. Stores as `normal`: Calls `tokens.map((token, at) => { if (!/^[A-Za-z_$][\w$]*$/.test(token) || tokens[at - 1] ===…`.
5. Returns ``expression:${Buffer.from(normal).toString("hex")}``.

<details>
<summary>Details & Provenance (`guard.ts:L2005-L2017`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:2005-2017` (offsets `123499..124395`, hash `8dbdba9053d3`)

</details>

### `lintTerms` (function)

- **Author intent (jsdoc):** What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.
- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `{ ratchets: Map<string, number>; ratchetNames: Map<string, string>; expressions: Map<string, string>; presets: Preset[]; imports: Map<string, { module: string; name: string; }>; t…`

**Execution sequence:**
1. Stores as `text`: Calls `uncommented(raw)`. *(callee intent: A config's text with its comments blanked out and its strings, templates and code kept where they were.)*
2. Sets `ratchets` to `new Map<string, number>()`.
3. Sets `ratchetNames` to `new Map<string, string>()`.
4. Sets `rest` to `text`.
5. Sets `lefts` to `[...text.matchAll(/(?<![\w$.])left\s*:\s*(?:([A-Za-z_$][\w$]*)|\{)/g)]`.
6. Stores as `owners`: Calls `openers(text, lefts.map((match) => match.index))`. *(callee intent: Where each bracket that encloses a position opens, for the positions asked about, strings skipped.)*
7. Sets `maps` to `[...[["commented", "code/comments"], ["scheduled", "code/effects"]].flatMap(([map, …`.
8. **Loops (for-of)** over `const [map, rule, literal] of maps`:
   1. **If** `map !== "commented" && map !== "scheduled" && !RATCHET_MAP.test(literal)`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2041`).
   2. Mutates state: rest = rest.replace(literal, " ".repeat(literal.length)).
   3. **If** `!ratchetNames.has(rule)`:
      1. Mutates state: Stores `rule` → `map === "left" ? rule : map` in `ratchetNames`.
   4. **Loops (for-of)** over `const [, , file, count] of literal.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1…`:
      1. Mutates state: Stores ``${rule} ${file}`` → `Math.max(ratchets.get(`${rule} ${file}`) ?? 0, …` in `ratchets`.
9. Sets `named` to `(pair: RegExp, key: RegExp, within: string) => [...[...within.matchAll(pair)].map((…`.
10. Stores as `computed`: Calls `computedOff(rest)`. *(callee intent: The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix.)*
11. Sets `uses` to `(name: string, within: string) => [...within.matchAll(new RegExp(String.raw`(?:(?<=…`.
12. Sets `globs` to `(value: string | undefined, depth = 0): string[] | undefined => { if (value === und…`.
13. Sets `expressions` to `new Map<string, string>()`.
14. Stores as `keys`: Calls `[...rest.matchAll(/(?<![\w$."'`])(?:files|rules|ignores)\s*:/g)].map((match) => match.i…`.
15. Stores as `enclosing`: Calls `openers(rest, keys)`. *(callee intent: Where each bracket that encloses a position opens, for the positions asked about, strings skipped.)*
16. Sets `blocks` to `new Set(keys.filter((at) => !rest.startsWith("ignores", at)).map((at) => enclosing.…`.
17. Sets `global` to `text`.
18. **Loops (for-of)** over `const at of keys.filter((key) => rest.startsWith("ignores", k…`:
   1. Sets `value` to `rest.indexOf(":", at) + 1`.
   2. Sets `start` to `value + (/^\s*/.exec(rest.slice(value))?.[0].length ?? 0)`.
   3. Sets `end` to `start + (rest[start] === "[" ? literalAt(rest, start).length : (/^[\w$]*/.exec(rest…`.
   4. Mutates state: global = global.slice(0, at) + " ".repeat(end - at) + global.slice(e….
19. Sets `offReach` to `[]`.
20. Sets `errorReach` to `[]`.
21. Sets `optionReach` to `[]`.
22. Sets `optionsIn` to `(within: string) => new Map([...within.matchAll(OPTIONED)].map((match) => [match[2]…`.
23. Sets `presets` to `[]`.
24. Sets `pathed` to `[...rest.matchAll(PRESET_PATH)]`.
25. Stores as `around`: Calls `openers(rest, pathed.map((match) => match.index))`. *(callee intent: Where each bracket that encloses a position opens, for the positions asked about, strings skipped.)*
26. **Loops (for-of)** over `const match of pathed`:
   1. **If** `!(around.get(match.index) ?? []).some((open) => rest[open] === "{")`:
      1. Calls `presets.push({ expression: match[0], glob: "**", ignores: [], at: match.index })`.
27. **Loops (for-of)** over `const open of blocks`:
   1. Stores as `{ values }`: Calls `properties(literalAt(rest, open))`. *(callee intent: The top-level properties of an object literal: each key's value as text, and the names it spreads.)*
   2. Sets `files` to `globs(values.get("files")) ?? ["**"]`.
   3. Sets `ignores` to `globs(values.get("ignores")) ?? []`.
   4. Sets `extended` to `values.get("extends") ?? ""`.
   5. **If** `extended.startsWith("[")`:
      1. **Loops (for-of)** over `const expression of listItems(extended)`:
         1. Calls `presets.push(...files.map((glob) => ({ expression, glob, ignores, at: open })))`.
   6. Sets `value` to `values.get("rules") ?? ""`.
   7. Sets `scanned` to `/^[A-Za-z_$][\w$]*$/.test(value) ? declaredAs(rest, value) ?? "" : value`.
   8. Sets `lists` to `[value, ...[...scanned.matchAll(/\.\.\.\s*([A-Za-z_$][\w$]*)/g)].map((match) => mat…`.
   9. **Loops (for-of)** over `const name of lists`:
      1. **If** `!computed.lists.has(name) && /^[A-Za-z_$][\w$]*$/.test(name) && name !== value`:
         1. Mutates state: scanned += ` ${declaredAs(rest, name) ?? ""}`.
   10. Sets `off` to `new Set([...named(OFF_PAIR, OFF_KEY, scanned), ...computedOff(scanned).strings, ...…`.
   11. Stores as `given`: Calls `optionsIn(scanned)`.
   12. **Loops (for-of)** over `const rule of off`:
      1. Calls `offReach.push(...files.map((glob) => ({ rule, glob, ignores, at: open })))`.
   13. **Loops (for-of)** over `const rule of new Set(named(ERROR_PAIR, ERROR_KEY, scanned))`:
      1. Calls `errorReach.push(...files.map((glob) => ({ rule, glob, ignores, at: open, options: given…`.
   14. **Loops (for-of)** over `const [rule, options] of given`:
      1. **If** `OPTIONED_RULES.has(rule)`:
         1. Calls `optionReach.push(...files.map((glob) => ({ rule, glob, ignores, at: open, options })))`.
28. Sets `spreads` to `new Map<string, number>()`.
29. **Loops (for-of)** over `const [name, list] of computed.lists`:
   1. **Loops (for-of)** over `const rule of list`:
      1. Mutates state: Stores `rule` → `(spreads.get(rule) ?? 0) + uses(name, rest) - 1` in `spreads`.
30. Stores as `options`: Calls `[...rest.matchAll(OPTIONED)].filter((match) => OPTIONED_RULES.has(match[2]!)).map((matc…`.
31. Stores as `linter`: Calls `[...rest.matchAll(/\b(reportUnusedDisableDirectives|reportUnusedInlineConfigs)\s*:\s*([…`.
32. Returns `{ ratchets, ratchetNames, expressions, presets, imports: importsOf(text), text: rest, own…`.

<details>
<summary>Details & Provenance (`guard.ts:L2027-L2107`, status: explained)</summary>

- Raw return type: `{ ratchets: Map<string, number>; ratchetNames: Map<string, string>; expressions: Map<string, string>; presets: Preset[]; imports: Map<string, { module: string; name: string; }>; t…`
- Source span: `packages/vibestack/src/guard.ts:2027-2107` (offsets `125051..132444`, hash `394365985cbf`)

</details>

### `gained` (function)

- **Author intent (jsdoc):** The entries of `after` that `before` has fewer of.
- **Inputs:** `before: readonly T[]`, `after: readonly T[]`
- **Contract (declared/inferred):** Returns `T[]`

**Execution sequence:**
1. Sets `left` to `[...before]`.
2. Returns result of: Calls `after.filter((entry) => { const at = left.indexOf(entry); if (at === -1) return true; l…`.

<details>
<summary>Details & Provenance (`guard.ts:L2110-L2113`, status: explained)</summary>

- Raw return type: `T[]`
- Source span: `packages/vibestack/src/guard.ts:2110-2113` (offsets `132504..132735`, hash `f429ffcc9f7c`)

</details>

### `byRule` (function)

- **Author intent (jsdoc):** Reaches said rule by rule, each glob as the config wrote it: `it turns max-lines-per-function off for apps/**, packages/** as well`.
- **Inputs:** `reaches: Reach[]`, `what: string`, `shown: (glob: string) => string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `rules` to `new Map<string, string[]>()`.
2. **Loops (for-of)** over `const { rule, glob } of reaches`:
   1. Mutates state: Stores `rule` → `[...new Set([...rules.get(rule) ?? [], shown(gl…` in `rules`.
3. Returns result of: Calls `[...rules].map(([rule, list]) => what.replace("R", rule).replace("G", list.join(", ")))`.

<details>
<summary>Details & Provenance (`guard.ts:L2116-L2120`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:2116-2120` (offsets `132877..133237`, hash `ba821af2835a`)

</details>

### `released` (function)

- **Author intent (jsdoc):** Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s.
- **Inputs:** `was: LintTerms`, `is: LintTerms`, `file: string`
- **Contract (declared/inferred):** Returns `(reach: Reach) => boolean`

**Execution sequence:**
1. Sets `unturned` to `(name: string, from: number) => !is.offReach.some((off) => off.rule === name && off…`.
2. Sets `given` to `(reach: Reach) => reach.options?.kind === "list" ? reach.options.items.slice(1) : []`.
3. Sets `allowance` to `({ rule, ...reach }: Reach) => { const leaves = given({ rule, ...reach }).flatMap((…`.
4. Sets `ratchet` to `(reach: Reach) => given(reach).some((item) => item.kind === "object" && item.entrie…`.
5. Returns `(reach) => allowance(reach) || ratchet(reach)`.

<details>
<summary>Details & Provenance (`guard.ts:L2130-L2143`, status: explained)</summary>

- Raw return type: `(reach: Reach) => boolean`
- Source span: `packages/vibestack/src/guard.ts:2130-2143` (offsets `133742..135174`, hash `59d5b3f47984`)

</details>

### `stillHeld` (function)

- **Author intent (jsdoc):** Whether a rule an edit holds at error in fewer places is still held for each file it was: every entry it took the rule out of is taken in by one that still holds it, with options no looser and no entry after that one turning it off, or was one it could go without.
- **Inputs:** `rule: string`, `was: LintTerms`, `is: LintTerms`, `without: (reach: Reach) => boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `kept` to `new Set(is.errorReach.map(reachKey))`.
2. Stores as `removed`: Calls `was.errorReach.filter((reach) => reach.rule === rule && !kept.has(reachKey(reach)))`.
3. Sets `fewer` to `was.held.filter((name) => name === rule).length - is.held.filter((name) => name ===…`.
4. Returns `new Set(removed.map((reach) => reach.at)).size >= fewer && removed.length > 0 && removed.…`.

<details>
<summary>Details & Provenance (`guard.ts:L2150-L2157`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:2150-2157` (offsets `135458..136250`, hash `33d4c8ae7a18`)

</details>

### `listItems` (function)

- **Author intent (jsdoc):** The items of an array literal, as text.
- **Inputs:** `literal: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `from` to `1`.
3. Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { out.push(li…`. *(callee intent: Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.)*
4. Calls `out.push(literal.slice(from, -1).trim())`.
5. Returns result of: Calls `out.filter(Boolean)`.

<details>
<summary>Details & Provenance (`guard.ts:L2166-L2174`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:2166-2174` (offsets `136796..137108`, hash `99a3f935e738`)

</details>

### `importsOf` (function)

- **Author intent (jsdoc):** What a config imports, by the name it binds: the module and the export, `default` or `*` for the whole module.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `Map<string, { module: string; name: string; }>`

**Execution sequence:**
1. Sets `out` to `new Map<string, { module: string; name: string }>()`.
2. **Loops (for-of)** over `const match of text.matchAll(/\bimport\s+(?:([A-Za-z_$][\w$]*)\s…`:
   1. Sets `module` to `match[5]`.
   2. **If** `match[1]`:
      1. Mutates state: Stores `match[1]` → `{ module, name: "default" }` in `out`.
   3. **If** `match[2]`:
      1. Mutates state: Stores `match[2]` → `{ module, name: "*" }` in `out`.
   4. **Loops (for-of)** over `const named of (match[3] ?? "").split(",")`:
      1. Stores as `[name, bound]`: Calls `named.trim().split(/\s+as\s+/)`.
      2. **If** `name`:
         1. Mutates state: Stores `bound ?? name` → `{ module, name }` in `out`.
3. **Loops (for-of)** over `const match of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][…`:
   1. Mutates state: Stores `match[1]!` → `{ module: match[3]!, name: "*" }` in `out`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L2177-L2187`, status: explained)</summary>

- Raw return type: `Map<string, { module: string; name: string; }>`
- Source span: `packages/vibestack/src/guard.ts:2177-2187` (offsets `137228..138051`, hash `f6d98e28975d`)

</details>

### `declaredExpression` (function)

- **Author intent (jsdoc):** The expression a `const`, `let` or `var` of this name is given, through the end of its statement.
- **Inputs:** `text: string`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `match`: Calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…`.
2. **If** `!match`:
   1. Returns `undefined`.
3. Sets `from` to `match.index + match[0].length`.
4. Sets `end` to `text.length`.
5. Calls `walkTopLevel(text, from, text.length, (ch, i) => { if (ch === ";" || ch === "\n") { end…`. *(callee intent: Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.)*
6. Returns result of: Calls `text.slice(from, end).trim()`.

<details>
<summary>Details & Provenance (`guard.ts:L2190-L2199`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:2190-2199` (offsets `138158..138625`, hash `e3892b2d0838`)

</details>

### `severityOf` (function)

- **Author intent (jsdoc):** The severity a rule setting gives: `"error"`, `2` or a list that starts with one is an error; anything else set turns it off or to a warning.
- **Inputs:** `setting: unknown`
- **Contract (declared/inferred):** Returns `Severity`

**Execution sequence:**
1. Returns `setting === undefined ? undefined : (Array.isArray(setting) ? setting[0] : setting) === "…`.

<details>
<summary>Details & Provenance (`guard.ts:L2205`, status: explained)</summary>

- Raw return type: `Severity`
- Source span: `packages/vibestack/src/guard.ts:2205-2205` (offsets `138999..139221`, hash `03acca19e40d`)

</details>

### `presetRules` (function)

- **Author intent (jsdoc):** The rules a loaded preset sets, an array's entries merged in order, each entry's last word winning.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `Object.assign({}, ...value.map((item) => presetRules(item) ?? {}))`.
2. **If** `typeof value !== "object" || value === null`:
   1. Returns `undefined`.
3. Sets `rules` to `(value as { rules?: unknown }).rules`.
4. Returns `typeof rules === "object" && rules !== null ? rules as Record<string, unknown> : {}`.

<details>
<summary>Details & Provenance (`guard.ts:L2208-L2213`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/guard.ts:2208-2213` (offsets `139330..139754`, hash `0b6c23d505d3`)

</details>

### `presetSeverity` (function)

- **Author intent (jsdoc):** What a preset a config extends says of a rule: a path through an installed module's `configs` read from the loaded module, as `js.configs.recommended` from `@eslint/js`; a call of a function a module exports, as `designSystem(…)`, or a const one gives, from the text of the file it comes from, which holds the rule at error or off where it says so.
- **Inputs:** `file: string`, `terms: LintTerms`, `expression: string`, `rule: string`, `depth: number`
- **Contract (declared/inferred):** Returns `Severity`

**Execution sequence:**
1. Stores as `bare`: Calls `expression.replace(/^\.\.\.\s*/, "").trim()`.
2. Sets `called` to `/^([A-Za-z_$][\w$]*)\s*\(/.exec(bare)?.[1]`.
3. Stores as `named`: Calls `/^([A-Za-z_$][\w$]*)((?:\s*(?:\.\s*[\w$-]+|\[\s*(["'`])[^"'`\n]+\3\s*\]))*)$/.exec(bare)`.
4. Sets `root` to `called ?? named?.[1]`.
5. **If** `root === undefined`:
   1. Returns `"unknown"`.
6. Stores as `source`: Calls `terms.imports.get(root)`.
7. **If** `source === undefined`:
   1. Sets `held` to `depth < 3 ? declaredExpression(terms.text, root) : undefined`.
   2. Returns `held === undefined || named?.[2] ? "unknown" : presetSeverity(file, terms, held, rule, de…`.
8. Stores as `load`: Calls `createRequire(file)`.
9. **If** `called !== undefined || source.module.startsWith(".")`:
   1. Sets `text` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: text = fs.readFileSync(source.module.startsWith(".") ? path.resolv….
      **On failure** (`any exception`):
         1. Returns `"unknown"`.
   3. Sets `key` to `String.raw`(["'\`])${rule.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\1\s*:\s*(?:\[\s*…`.
   4. Stores as `error`: Calls `new RegExp(String.raw`${key}(?:(["'\`])error\2|2(?![\w.]))`).test(text)`.
   5. Stores as `off`: Calls `new RegExp(String.raw`${key}(?:(["'\`])(?:off|warn)\2|[01](?![\w.]))`).test(text)`.
   6. Returns `error && off ? "unknown" : error ? "error" : off ? "off" : undefined`.
10. Stores as `members`: Calls `[...(named?.[2] ?? "").matchAll(/\.\s*([\w$-]+)|\[\s*(["'`])([^"'`\n]+)\2\s*\]/g)].map(…`.
11. Sets `cached` to ``${path.dirname(file)}\0${source.module}\0${source.name}\0${members.join(".")}``.
12. **If** `!presetCache.has(cached)`:
   1. Sets `rules` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `loaded`: Calls `load(source.module)`.
      2. Sets `value` to `source.name === "*" ? loaded : source.name === "default" ? loaded.default ?? loaded…`.
      3. **Loops (for-of)** over `const member of members`:
         1. Mutates state: value = typeof value === "object" && value !== null ? (value as Rec….
      4. Mutates state: rules = presetRules(value).
      **On failure** (`any exception`):
         1. Mutates state: rules = undefined.
   3. Mutates state: Stores `cached` → `rules` in `presetCache`.
13. Stores as `rules`: Calls `presetCache.get(cached)`.
14. Returns `rules === undefined ? "unknown" : severityOf(rules[rule])`.

<details>
<summary>Details & Provenance (`guard.ts:L2223-L2256`, status: explained)</summary>

- Raw return type: `Severity`
- Source span: `packages/vibestack/src/guard.ts:2223-2256` (offsets `140308..142569`, hash `e3b39863ff11`)

</details>

### `reachesAppSource` (function)

- **Author intent (jsdoc):** Whether a glob may name a file in an application's src/ below `root`, at any depth: one that says `apps` or starts with a wildcard, or whose fixed directory holds an `apps` directory.
- **Inputs:** `glob: string`, `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `alternatives(glob).some((alternative) => { const segments = alternative.split("/"), wil…`.

<details>
<summary>Details & Provenance (`guard.ts:L2259-L2272`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:2259-2272` (offsets `142762..143563`, hash `99ddc5602c5e`)

</details>

### `importBan` (function)

- **Author intent (jsdoc):** A ban of the import paths a regular expression matches, as the guard reads it.
- **Inputs:** `regex: string`
- **Contract (declared/inferred):** Returns `Option`

**Execution sequence:**
1. Returns `{ kind: "object", entries: [["regex", { kind: "string", value: regex }]] }`.

<details>
<summary>Details & Provenance (`guard.ts:L2281`, status: explained)</summary>

- Raw return type: `Option`
- Source span: `packages/vibestack/src/guard.ts:2281-2281` (offsets `144302..144424`, hash `6e3da8620077`)

</details>

### `stackImports` (function)

- **Author intent (jsdoc):** The no-restricted-imports options vibestackConfig gives the files a glob names, as the guard reads them: the stack's patterns everywhere, React's ban in its shell files (which any glob may name), and the emulator's ban in an application's src/ where the glob may reach one.
- **Inputs:** `glob: string`, `root: string`
- **Contract (declared/inferred):** Returns `Option`

**Execution sequence:**
1. Returns `{ kind: "object", entries: [["patterns", { kind: "list", items: [ { kind: "name", value: …`.

<details>
<summary>Details & Provenance (`guard.ts:L2288-L2290`, status: explained)</summary>

- Raw return type: `Option`
- Source span: `packages/vibestack/src/guard.ts:2288-2290` (offsets `144717..145027`, hash `fe1cf539f501`)

</details>

### `optionsLoosened` (function)

- **Author intent (jsdoc):** How an edit changes the options a config gives the rules vibestackConfig sets with options, where that may let more through: options of its own for files no entry gave that rule options before, which replace vibestackConfig's (but for import bans that keep each one vibestackConfig, from `root`, and the entries within their glob gave), or options looser than those the files had. The same options spaced, quoted, named through a const or split across brace alternatives otherwise pass.
- **Inputs:** `was: LintTerms`, `is: LintTerms`, `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `kept` to `new Set(was.optionReach.map(reachKey))`.
2. Stores as `changed`: Calls `is.optionReach.filter((reach) => !kept.has(reachKey(reach)))`.
3. Sets `within` to `(reach: Reach) => was.optionReach.filter((other) => alternatives(reach.glob).some((…`.
4. Stores as `own`: Calls `changed.filter((reach) => { if (takenIn(was.optionReach, reach)) return false; const ba…`.
5. Stores as `loosened`: Calls `changed.filter((reach) => !own.includes(reach) && alternatives(reach.glob).some((glob) …`.
6. Sets `placed` to `new Set(is.optionReach.map(({ rule }) => rule))`.
7. Sets `text` to `(list: LintTerms["options"]) => list.map(({ rule, option }) => `${rule}\0${optionTe…`.
8. Stores as `loose`: Calls `[...new Set(gained(text(was.options), text(is.options)).map((pair) => pair.split("\0")[…`.
9. Stores as `fresh`: Calls `loose.filter((rule) => !was.options.some((option) => option.rule === rule))`.
10. Stores as `pooled`: Calls `loose.filter((rule) => !fresh.includes(rule) && looser(was.options.filter((option) => o…`.
11. Sets `shown` to `(glob: string) => is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
12. Returns `[ ...byRule(own, "it gives R options of its own for G, which replace the ones vibestackCo…`.

<details>
<summary>Details & Provenance (`guard.ts:L2298-L2322`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:2298-2322` (offsets `145536..147865`, hash `3c55e8977522`)

</details>

### `editedText` (function)

- **Author intent (jsdoc):** Applies a Write or Edit tool call's replacement to the file currently on disk.
- **Inputs:** `file: string`, `call: ToolCall`
- **Contract (declared/inferred):** Returns `{ before: string; after: string; } | undefined`

**Execution sequence:**
1. Sets `before` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: before = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Returns `undefined`.
3. Sets `after` to `call.content`.
4. **If** `after === undefined`:
   1. **If** `!call.edits`:
      1. Returns `undefined`.
   2. Mutates state: after = before.
   3. **Loops (for-of)** over `const { oldString, newString, repla… of call.edits`:
      1. Mutates state: after = replaceAll ? after.split(oldString).join(newString) : after….
5. Returns `{ before, after }`.

<details>
<summary>Details & Provenance (`guard.ts:L2325-L2335`, status: explained)</summary>

- Raw return type: `{ before: string; after: string; } | undefined`
- Source span: `packages/vibestack/src/guard.ts:2325-2335` (offsets `147953..148473`, hash `c5ef055dc469`)

</details>

### `loosensLint` (function)

- **Author intent (jsdoc):** How an edit of an ESLint config loosens the lint, when it does: a ratchet raised or added, an ignore added, own narrowed, a rule turned off or to a warning, or for more files, or held at error for fewer, the options of a rule vibestackConfig sets replaced, unused directives reported less, vibestackConfig dropped.
- **Inputs:** `file: string`, `call: ToolCall`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `edited`: Calls `editedText(file, call)`. *(callee intent: Applies a Write or Edit tool call's replacement to the file currently on disk.)*
2. **If** `!edited`:
   1. Returns `undefined`.
3. Sets `{ before, after }` to `edited`.
4. Stores as `was`: Calls `lintTerms(before)`. *(callee intent: What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.)*
5. Stores as `is`: Calls `lintTerms(after)`. *(callee intent: What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.)*
6. Sets `what` to `[]`.
7. **Loops (for-of)** over `const [entry, count] of is.ratchets`:
   1. Sets `[rule, ratcheted]` to `[entry.slice(0, entry.indexOf(" ")), entry.slice(entry.indexOf(" ") + 1)]`.
   2. Sets `map` to `is.ratchetNames.get(rule) ?? rule`.
   3. Stores as `old`: Calls `was.ratchets.get(entry)`.
   4. **If** `old === undefined`:
      1. Calls `what.push(`it adds ${ratcheted} to ${map}`)`.
      **Otherwise:**
         1. **If** `count > old`:
            1. Calls `what.push(`it raises ${ratcheted} in ${map} from ${old} to ${count}`)`.
8. Stores as `ignored`: Calls `gained(was.ignores, is.ignores)`. *(callee intent: The entries of `after` that `before` has fewer of.)*
9. **If** `ignored.length`:
   1. Calls `what.push(`it ignores ${ignored.join(", ")}`)`.
10. Stores as `narrowed`: Calls `gained(is.own, was.own)`. *(callee intent: The entries of `after` that `before` has fewer of.)*
11. **If** `narrowed.length`:
   1. Calls `what.push(`it takes ${narrowed.join(", ")} out of own`)`.
12. Sets `off` to `[...new Set(gained(was.loosened, is.loosened))]`.
13. **If** `off.length`:
   1. Calls `what.push(`it turns ${off.join(", ")} off or to a warning`)`.
   **Otherwise:**
      1. **If** `is.severities > was.severities`:
         1. Calls `what.push("it turns a rule off or to a warning")`.
14. Stores as `without`: Calls `released(was, is, file)`. *(callee intent: Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s.)*
15. Stores as `dropped`: Calls `[...new Set(gained(is.held, was.held))].filter((rule) => !stillHeld(rule, was, is, with…`.
16. **If** `dropped.length`:
   1. Calls `what.push(`it no longer holds ${dropped.join(", ")} at error`)`.
17. Sets `wider` to `(rule: string) => uncovered(was.offReach, is.offReach).some((reach) => reach.rule =…`.
18. Stores as `spread`: Calls `[...is.spreads].filter(([rule, count]) => !off.includes(rule) && count > (was.spreads.g…`.
19. **If** `spread.length`:
   1. Calls `what.push(`it uses the list that turns ${spread.join(", ")} off in more of the config`)`.
20. Sets `fresh` to `({ rule }: Reach) => !off.includes(rule) && !dropped.includes(rule)`.
21. Sets `shown` to `(glob: string) => is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
22. Calls `what.push(...byRule(uncovered(was.offReach, is.offReach).filter(fresh), "it turns R off…`.
23. Calls `what.push(...byRule(uncovered(is.errorReach, was.errorReach).filter((reach) => fresh(re…`.
24. **If** `is.vibestack`:
   1. Calls `what.push(...optionsLoosened(was, is, path.dirname(file)))`.
25. Sets `linter` to `[...new Set(gained(was.linter, is.linter))]`.
26. **If** `linter.length`:
   1. Calls `what.push(`it sets ${linter.join(", ")} below error, so unused eslint-disable comments …`.
27. Stores as `untyped`: Calls `gained(was.untyped, is.untyped)`. *(callee intent: The entries of `after` that `before` has fewer of.)*
28. **If** `untyped.length`:
   1. Calls `what.push(`it lints ${untyped.join(", ")} without types`)`.
29. **If** `was.vibestack && !is.vibestack`:
   1. Calls `what.push("it no longer builds the config with vibestackConfig")`.
30. Returns `what.length ? what.join("; ") : undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2342-L2379`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:2342-2379` (offsets `148807..151658`, hash `b4e7ae749af9`)

</details>

### `stripHashComment` (function)

- **Author intent (jsdoc):** Strips `#` or `;` comments from one TOML/INI line outside quoted strings.
- **Inputs:** `line: string`, `allowSemicolon: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `quote` to `undefined`.
2. **Loops (for)** over `let i = 0; i < line.length; i++`:
   1. Sets `ch` to `line[i]`.
   2. **If** `quote`:
      1. **If** `ch === "\\" && quote === '"'`:
         1. Mutates state: Increments `i`.
         2. **[Opaque expression]** `continue;` (`guard.ts:L2391`).
      2. **If** `ch === quote`:
         1. Mutates state: quote = undefined.
      **Otherwise:**
         1. **If** `ch === '"' || ch === "'"`:
            1. Mutates state: quote = ch.
            **Otherwise:**
               1. **If** `ch === "#" || (allowSemicolon && ch === ";")`:
                  1. Returns result of: Calls `line.slice(0, i)`.
3. Returns `line`.

<details>
<summary>Details & Provenance (`guard.ts:L2386-L2400`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:2386-2400` (offsets `152049..152523`, hash `ac13918f71d0`)

</details>

### `parseSectionConfig` (function)

- **Author intent (jsdoc):** Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.
- **Inputs:** `text: string`, `allowSemicolon: boolean`
- **Contract (declared/inferred):** Returns `Map<string, Map<string, string>>`

**Execution sequence:**
1. Sets `sections` to `new Map<string, Map<string, string>>()`.
2. Sets `current` to `""`.
3. Sets `ensure` to `(name: string) => { let map = sections.get(name); if (!map) { map = new Map(); sect…`.
4. Stores as `rawLines`: Calls `text.split(/\r?\n/)`.
5. **Loops (for)** over `let i = 0; i < rawLines.length; i++`:
   1. Stores as `clean`: Calls `stripHashComment(rawLines[i]!, allowSemicolon).trim()`.
   2. **If** `!clean`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2414`).
   3. Stores as `header`: Calls `/^\[\[?\s*([^\]]+?)\s*\]\]?$/.exec(clean)`.
   4. **If** `header`:
      1. Mutates state: current = header[1]!.trim().
      2. Calls `ensure(current)`.
      3. **[Opaque expression]** `continue;` (`guard.ts:L2416`).
   5. Stores as `eq`: Calls `clean.indexOf("=")`.
   6. **If** `eq === -1`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2418`).
   7. Stores as `key`: Calls `clean.slice(0, eq).trim().replace(/^["']|["']$/g, "")`.
   8. Stores as `val`: Calls `clean.slice(eq + 1).trim()`.
   9. Sets `depth` to `0`.
   10. Sets `countDelta` to `(s: string) => { let q: string | undefined; for (let j = 0; j < s.length; j++) { co…`.
   11. Calls `countDelta(val)`.
   12. **Loops (while)** over `depth > 0 && i + 1 < rawLines.length`:
      1. Mutates state: Increments `i`.
      2. Stores as `next`: Calls `stripHashComment(rawLines[i]!, allowSemicolon).trim()`.
      3. Mutates state: val += ` ${next}`.
      4. Calls `countDelta(next)`.
   13. Mutates state: Stores `key` → `val` in `ensure(current)`.
6. Returns `sections`.

<details>
<summary>Details & Provenance (`guard.ts:L2403-L2442`, status: explained)</summary>

- Raw return type: `Map<string, Map<string, string>>`
- Source span: `packages/vibestack/src/guard.ts:2403-2442` (offsets `152625..154157`, hash `8200e360b1b2`)

</details>

### `configList` (function)

- **Author intent (jsdoc):** Extracts quoted or comma-separated scalar items from a TOML/INI value.
- **Inputs:** `raw: string | undefined`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!raw`:
   1. Returns `[]`.
2. Stores as `trimmed`: Calls `raw.trim()`.
3. Stores as `quoted`: Calls `[...trimmed.matchAll(/(["'])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2]!)`.
4. **If** `quoted.length > 0`:
   1. Returns `quoted`.
5. Returns result of: Calls `trimmed.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean)`.

<details>
<summary>Details & Provenance (`guard.ts:L2445-L2451`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:2445-2451` (offsets `154237..154571`, hash `5825c20e9882`)

</details>

### `configScalar` (function)

- **Author intent (jsdoc):** Extracts a scalar string, boolean, or number from a TOML/INI value.
- **Inputs:** `raw: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `raw?.trim().replace(/^["']|["']$/g, "") ?? undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2454`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:2454-2454` (offsets `154648..154751`, hash `399d6e7b89a9`)

</details>

### `configBool` (function)

- **Inputs:** `raw: string | undefined`
- **Contract (declared/inferred):** Returns `boolean | undefined`

**Execution sequence:**
1. Stores as `s`: Calls `configScalar(raw)?.toLowerCase()`.
2. Returns `s === "true" ? true : s === "false" ? false : undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2455-L2458`, status: explained)</summary>

- Raw return type: `boolean | undefined`
- Source span: `packages/vibestack/src/guard.ts:2455-2458` (offsets `154752..154916`, hash `98a3e2f31a34`)

</details>

### `configNum` (function)

- **Inputs:** `raw: string | undefined`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Stores as `s`: Calls `configScalar(raw)?.replaceAll("_", "")`.
2. **If** `!s || !/^-?\d+(?:\.\d+)?$/.test(s)`:
   1. Returns `undefined`.
3. Returns result of: Calls `Number(s)`.

<details>
<summary>Details & Provenance (`guard.ts:L2459-L2463`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/guard.ts:2459-2463` (offsets `154917..155100`, hash `13ad651ad055`)

</details>

### `checkPyrightMap` (function)

- **Author intent (jsdoc):** Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.
- **Inputs:** `was: ReadonlyMap<string, unknown>`, `is: ReadonlyMap<string, unknown>`, `label: string`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `modeOf` to `(m: ReadonlyMap<string, unknown>) => { const raw = m.get("typeCheckingMode"); retur…`.
2. Stores as `oldMode`: Calls `modeOf(was)`.
3. Stores as `newMode`: Calls `modeOf(is)`.
4. **If** `oldMode !== undefined && (newMode === undefined || newMode < oldMode)`:
   1. Calls `what.push(`it lowers ${label} typeCheckingMode`)`.
   **Otherwise:**
      1. **If** `oldMode === undefined && newMode !== undefined && newMode < PYRIGHT_MODE_RANK.s…`:
         1. Calls `what.push(`it sets ${label} typeCheckingMode below strict`)`.
5. Sets `strList` to `(v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === "strin…`.
6. **Loops (for-of)** over `const key of ["ignore", "exclude"]`:
   1. Stores as `added`: Calls `gained(strList(was.get(key)), strList(is.get(key)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
   2. **If** `added.length`:
      1. Calls `what.push(`it adds ${added.join(", ")} to ${label} ${key}`)`.
7. Sets `diagRank` to `(v: unknown) => v === undefined ? undefined : PYRIGHT_DIAG_RANK[String(v).toLowerCa…`.
8. **Loops (for-of)** over `const key of new Set([...was.keys(), ...is.keys()])`:
   1. **If** `!key.startsWith("report")`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2484`).
   2. Stores as `oldR`: Calls `diagRank(was.get(key))`.
   3. Stores as `newR`: Calls `diagRank(is.get(key))`.
   4. **If** `oldR !== undefined && newR !== undefined && newR < oldR`:
      1. Calls `what.push(`it weakens ${label} ${key}`)`.
      **Otherwise:**
         1. **If** `oldR === undefined && newR !== undefined && newR < PYRIGHT_DIAG_RANK.error!`:
            1. Calls `what.push(`it disables or lowers ${label} ${key}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2466-L2489`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2466-2489` (offsets `155187..156762`, hash `0433ab963915`)

</details>

### `checkVibestackJson` (function)

- **Author intent (jsdoc):** Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness.
- **Inputs:** `before: string`, `after: string`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `oldObj` to `undefined`.
2. Sets `newObj` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: oldObj = JSON.parse(before) as Record<string, unknown>.
   **On failure** (`any exception`):
      1. Returns `void`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: newObj = JSON.parse(after) as Record<string, unknown>.
   **On failure** (`any exception`):
      1. Calls `what.push("it leaves invalid JSON in vibestack.json")`.
      2. Returns `void`.
5. Sets `asRec` to `(v: unknown): Record<string, unknown> => typeof v === "object" && v !== null && !Ar…`.
6. Sets `isSkipped` to `(v: unknown) => v === false || (typeof v === "string" && /^(?:skip|none|off|false)$…`.
7. Sets `checkScope` to `(label: string, o: Record<string, unknown>, n: Record<string, unknown>) => { const …`.
8. Calls `checkScope("", oldObj, newObj)`.
9. Calls `checkScope("defaults.", asRec(oldObj.defaults), asRec(newObj.defaults))`.
10. Stores as `oldOwners`: Calls `asRec(asRec(oldObj.spec).owners)`.
11. Stores as `newOwners`: Calls `asRec(asRec(newObj.spec).owners)`.
12. **Loops (for-of)** over `const name of new Set([...Object.keys(oldOwners), ...Object.key…`:
   1. Calls `checkScope(`owners.${name}.`, asRec(oldOwners[name]), asRec(newOwners[name]))`.

<details>
<summary>Details & Provenance (`guard.ts:L2492-L2514`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2492-2514` (offsets `156856..158484`, hash `7b8b8d7103a1`)

</details>

### `checkRuffSections` (function)

- **Author intent (jsdoc):** Compares Ruff lint sections between two TOML section maps.
- **Inputs:** `was: Map<string, Map<string, string>>`, `is: Map<string, Map<string, string>>`, `prefix: string`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `sec` to `(m: Map<string, Map<string, string>>, suffix: string) => m.get(prefix ? (suffix ? `…`.
2. Stores as `oldRoot`: Calls `sec(was, "")`.
3. Stores as `newRoot`: Calls `sec(is, "")`.
4. Stores as `oldLint`: Calls `sec(was, "lint")`.
5. Stores as `newLint`: Calls `sec(is, "lint")`.
6. **Loops (for-of)** over `const [o, n] of [[oldRoot, newRoot], [oldLint, newLint]] as const`:
   1. **Loops (for-of)** over `const key of ["ignore", "extend-ignore", "exclude", "extend-ex…`:
      1. Stores as `added`: Calls `gained(configList(o.get(key)), configList(n.get(key)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `added.length`:
         1. Calls `what.push(`it adds ${added.join(", ")} to ruff ${key}`)`.
   2. **Loops (for-of)** over `const key of ["select", "extend-select"]`:
      1. Stores as `removed`: Calls `gained(configList(n.get(key)), configList(o.get(key)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `removed.length`:
         1. Calls `what.push(`it removes ${removed.join(", ")} from ruff ${key}`)`.
7. Stores as `oldPfi`: Calls `sec(was, "lint.per-file-ignores")`.
8. Stores as `newPfi`: Calls `sec(is, "lint.per-file-ignores")`.
9. **Loops (for-of)** over `const [glob, val] of newPfi`:
   1. Stores as `added`: Calls `gained(configList(oldPfi.get(glob)), configList(val))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
   2. **If** `added.length`:
      1. Calls `what.push(`it expands ruff per-file-ignores for ${glob} with ${added.join(", ")}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2517-L2536`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2517-2536` (offsets `158552..159851`, hash `66024cbdfbc8`)

</details>

### `checkMypySections` (function)

- **Author intent (jsdoc):** Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.
- **Inputs:** `was: Map<string, Map<string, string>>`, `is: Map<string, Map<string, string>>`, `sectionNames: readonly string[]`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `strictBoolKeys` to `["strict", "disallow_untyped_defs", "disallow_incomplete_defs", "check_untyped_defs…`.
2. **Loops (for-of)** over `const name of sectionNames`:
   1. Sets `o` to `was.get(name) ?? new Map<string, string>()`.
   2. Sets `n` to `is.get(name) ?? new Map<string, string>()`.
   3. **Loops (for-of)** over `const key of strictBoolKeys`:
      1. **If** `(configBool(o.get(key)) === true && configBool(n.get(key)) !== true) || (o.get(…`:
         1. Calls `what.push(`it disables mypy ${key}`)`.
   4. **If** `configBool(o.get("ignore_errors")) !== true && configBool(n.get("ignore_errors"…`:
      1. Calls `what.push(`it enables mypy ignore_errors in [${name}]`)`.
   5. **Loops (for-of)** over `const key of ["disable_error_code", "exclude"]`:
      1. Stores as `added`: Calls `gained(configList(o.get(key)), configList(n.get(key)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `added.length`:
         1. Calls `what.push(`it adds ${added.join(", ")} to mypy ${key}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2539-L2556`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2539-2556` (offsets `159936..161039`, hash `01503e0e0239`)

</details>

### `checkCargoLints` (function)

- **Author intent (jsdoc):** Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening.
- **Inputs:** `was: Map<string, Map<string, string>>`, `is: Map<string, Map<string, string>>`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `levelOf` to `(raw: string | undefined) => { if (!raw) return undefined; const inline = /\blevel\…`.
2. **Loops (for-of)** over `const name of ["lints.rust", "lints.clippy", "workspace.lints.r…`:
   1. Sets `o` to `was.get(name) ?? new Map<string, string>()`.
   2. Sets `n` to `is.get(name) ?? new Map<string, string>()`.
   3. **Loops (for-of)** over `const key of new Set([...o.keys(), ...n.keys()])`:
      1. Stores as `oldL`: Calls `levelOf(o.get(key))`.
      2. Stores as `newL`: Calls `levelOf(n.get(key))`.
      3. **If** `oldL !== undefined && oldL >= CARGO_LINT_RANK.deny! && (newL === undefined || n…`:
         1. Calls `what.push(`it weakens Cargo [${name}] ${key}`)`.
         **Otherwise:**
            1. **If** `oldL === undefined && newL !== undefined && newL <= CARGO_LINT_RANK.warn!`:
               1. Calls `what.push(`it sets Cargo [${name}] ${key} to allow/warn`)`.
               **Otherwise:**
                  1. **If** `oldL !== undefined && newL !== undefined && newL < oldL`:
                     1. Calls `what.push(`it lowers Cargo [${name}] ${key}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2559-L2578`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2559-2578` (offsets `161130..162315`, hash `69e6dc1d7948`)

</details>

### `checkClippyOrFoundry` (function)

- **Author intent (jsdoc):** Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening.
- **Inputs:** `base: string`, `was: Map<string, Map<string, string>>`, `is: Map<string, Map<string, string>>`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `base === "clippy.toml" || base === ".clippy.toml"`:
   1. Sets `o` to `was.get("") ?? new Map<string, string>()`.
   2. Sets `n` to `is.get("") ?? new Map<string, string>()`.
   3. **Loops (for-of)** over `const [k, v] of n`:
      1. **If** `/^allow-.*-in-tests$/.test(k) && configBool(v) === true && configBool(o.get(k))…`:
         1. Calls `what.push(`it enables clippy ${k}`)`.
      2. **If** `/-threshold$/.test(k)`:
         1. Stores as `oldN`: Calls `configNum(o.get(k))`.
         2. Stores as `newN`: Calls `configNum(v)`.
         3. **If** `oldN !== undefined && newN !== undefined && newN > oldN`:
            1. Calls `what.push(`it raises clippy ${k} from ${oldN} to ${newN}`)`.
   4. **Loops (for-of)** over `const k of o.keys()`:
      1. **If** `/-threshold$/.test(k) && !n.has(k)`:
         1. Calls `what.push(`it removes clippy ${k}`)`.
      2. **If** `/^disallowed-/.test(k)`:
         1. Stores as `removed`: Calls `gained(configList(n.get(k)), configList(o.get(k)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
         2. **If** `removed.length`:
            1. Calls `what.push(`it removes entries from clippy ${k}`)`.
   5. Returns `void`.
2. **Loops (for-of)** over `const name of new Set([...was.keys(), ...is.keys()])`:
   1. Sets `o` to `was.get(name) ?? new Map<string, string>()`.
   2. Sets `n` to `is.get(name) ?? new Map<string, string>()`.
   3. **Loops (for-of)** over `const k of ["fuzz_runs", "runs", "depth"]`:
      1. Stores as `oldN`: Calls `configNum(o.get(k))`.
      2. Stores as `newN`: Calls `configNum(n.get(k))`.
      3. **If** `oldN !== undefined && newN !== undefined && newN < oldN`:
         1. Calls `what.push(`it lowers foundry ${k} from ${oldN} to ${newN}`)`.
   4. **If** `configBool(o.get("fail_on_revert")) === true && configBool(n.get("fail_on_rever…`:
      1. Calls `what.push("it sets foundry fail_on_revert = false")`.
   5. **If** `configBool(o.get("ffi")) !== true && configBool(n.get("ffi")) === true`:
      1. Calls `what.push("it enables foundry ffi = true")`.
   6. **Loops (for-of)** over `const k of ["ignored_error_codes", "exclude_lints", "ignore"…`:
      1. Stores as `added`: Calls `gained(configList(o.get(k)), configList(n.get(k)))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `added.length`:
         1. Calls `what.push(`it adds ${added.join(", ")} to foundry ${k}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2581-L2615`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2581-2615` (offsets `162408..164472`, hash `f5bbc5040375`)

</details>

### `yamlList` (function)

- **Author intent (jsdoc):** Extracts top-level YAML list items under a given key (`key:\n  - item` or `key: [a, b]`).
- **Inputs:** `text: string`, `key: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Stores as `lines`: Calls `text.split(/\r?\n/)`.
3. **Loops (for)** over `let i = 0; i < lines.length; i++`:
   1. Stores as `clean`: Calls `stripHashComment(lines[i]!).trimEnd()`.
   2. Stores as `m`: Calls `new RegExp(String.raw`^(\s*)${key}\s*:\s*(.*)$`).exec(clean)`.
   3. **If** `!m`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2624`).
   4. Sets `indent` to `m[1]!.length`.
   5. Stores as `rest`: Calls `m[2]!.trim()`.
   6. **If** `rest.startsWith("[")`:
      1. Calls `out.push(...configList(rest))`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L2627`).
   7. **Loops (for)** over `let j = i + 1; j < lines.length; j++`:
      1. Stores as `sub`: Calls `stripHashComment(lines[j]!).trimEnd()`.
      2. **If** `!sub.trim()`:
         1. **[Opaque expression]** `continue;` (`guard.ts:L2630`).
      3. Sets `subIndent` to `/^(\s*)/.exec(sub)![1]!.length`.
      4. **If** `subIndent <= indent`:
         1. **[Opaque expression]** `break;` (`guard.ts:L2632`).
      5. Stores as `item`: Calls `/^\s*-\s*(.+)$/.exec(sub)`.
      6. **If** `item`:
         1. Calls `out.push(item[1]!.trim().replace(/^["']|["']$/g, ""))`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L2618-L2638`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/guard.ts:2618-2638` (offsets `164571..165405`, hash `5d5a4a52d15d`)

</details>

### `checkYamlLintConfig` (function)

- **Author intent (jsdoc):** Compares `.swiftlint.yml` or `detekt.yml` for lint weakening.
- **Inputs:** `base: string`, `before: string`, `after: string`, `what: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `maxNumberOf` to `(text: string, key: string) => { const nums = [...text.matchAll(new RegExp(String.r…`.
2. **If** `base.startsWith(".swiftlint.")`:
   1. **Loops (for-of)** over `const key of ["disabled_rules", "excluded"]`:
      1. Stores as `added`: Calls `gained(yamlList(before, key), yamlList(after, key))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `added.length`:
         1. Calls `what.push(`it adds ${added.join(", ")} to swiftlint ${key}`)`.
   2. **Loops (for-of)** over `const key of ["opt_in_rules", "only_rules"]`:
      1. Stores as `removed`: Calls `gained(yamlList(after, key), yamlList(before, key))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
      2. **If** `removed.length`:
         1. Calls `what.push(`it removes ${removed.join(", ")} from swiftlint ${key}`)`.
   3. **If** `/^\s*strict\s*:\s*true\b/m.test(before) && !/^\s*strict\s*:\s*true\b/m.test(aft…`:
      1. Calls `what.push("it disables swiftlint strict")`.
   4. **Loops (for-of)** over `const key of ["error", "warning"]`:
      1. Stores as `o`: Calls `maxNumberOf(before, key)`.
      2. Stores as `n`: Calls `maxNumberOf(after, key)`.
      3. **If** `o !== undefined && n !== undefined && n > o`:
         1. Calls `what.push(`it raises swiftlint ${key} limit from ${o} to ${n}`)`.
   5. Returns `void`.
3. Sets `countMatches` to `(text: string, re: RegExp) => [...text.matchAll(re)].length`.
4. **If** `countMatches(after, /^\s*active\s*:\s*false\b/gm) > countMatches(before, /^\s*a…`:
   1. Calls `what.push("it sets a detekt rule active: false")`.
5. **If** `countMatches(after, /^\s*active\s*:\s*true\b/gm) < countMatches(before, /^\s*ac…`:
   1. Calls `what.push("it disables an active detekt rule")`.
6. Stores as `addedExcludes`: Calls `gained(yamlList(before, "excludes"), yamlList(after, "excludes"))`. *(callee intent: The entries of `after` that `before` has fewer of.)*
7. **If** `addedExcludes.length`:
   1. Calls `what.push(`it adds ${addedExcludes.join(", ")} to detekt excludes`)`.
8. **Loops (for-of)** over `const key of ["maxIssues", "threshold", "maxLineLength"]`:
   1. Stores as `o`: Calls `maxNumberOf(before, key)`.
   2. Stores as `n`: Calls `maxNumberOf(after, key)`.
   3. **If** `o !== undefined && n !== undefined && n > o`:
      1. Calls `what.push(`it raises detekt ${key} from ${o} to ${n}`)`.

<details>
<summary>Details & Provenance (`guard.ts:L2641-L2675`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/guard.ts:2641-2675` (offsets `165476..167554`, hash `fdd7c51ac06d`)

</details>

### `loosensPolyglotConfig` (function)

- **Author intent (jsdoc):** How an edit of a polyglot lint, typecheck, or stage config weakens enforcement, when it does.
- **Inputs:** `file: string`, `call: ToolCall`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `edited`: Calls `editedText(file, call)`. *(callee intent: Applies a Write or Edit tool call's replacement to the file currently on disk.)*
2. **If** `!edited`:
   1. Returns `undefined`.
3. Sets `{ before, after }` to `edited`.
4. Stores as `base`: Calls `path.basename(file)`.
5. Sets `what` to `[]`.
6. **If** `base === "pyrightconfig.json"`:
   1. Sets `oldObj` to `undefined`.
   2. Sets `newObj` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: oldObj = JSON.parse(before) as Record<string, unknown>.
      **On failure** (`any exception`):
         1. Returns `undefined`.
   4. **Runs protected scope** with failure handling:
      1. Mutates state: newObj = JSON.parse(after) as Record<string, unknown>.
      **On failure** (`any exception`):
         1. Returns `"it leaves invalid JSON in pyrightconfig.json"`.
   5. Calls `checkPyrightMap(new Map(Object.entries(oldObj)), new Map(Object.entries(newObj)), "pyri…`. *(callee intent: Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.)*
   **Otherwise:**
      1. **If** `base === "vibestack.json"`:
         1. Calls `checkVibestackJson(before, after, what)`. *(callee intent: Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness.)*
         **Otherwise:**
            1. **If** `base === "pyproject.toml" || base === "ruff.toml" || base === ".ruff.toml"`:
               1. Stores as `was`: Calls `parseSectionConfig(before)`. *(callee intent: Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.)*
               2. Stores as `is`: Calls `parseSectionConfig(after)`. *(callee intent: Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.)*
               3. Calls `checkRuffSections(was, is, base === "pyproject.toml" ? "tool.ruff" : "", what)`. *(callee intent: Compares Ruff lint sections between two TOML section maps.)*
               4. **If** `base === "pyproject.toml"`:
                  1. **Loops (for-of)** over `const sec of ["tool.pyright", "tool.basedpyright"]`:
                     1. **If** `was.has(sec) || is.has(sec)`:
                        1. Sets `toMap` to `(m?: Map<string, string>) => new Map([...(m ?? new Map<string, string>())].map(([k,…`.
                        2. Calls `checkPyrightMap(toMap(was.get(sec)), toMap(is.get(sec)), sec, what)`. *(callee intent: Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.)*
                  2. Calls `checkMypySections(was, is, ["tool.mypy"], what)`. *(callee intent: Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.)*
               **Otherwise:**
                  1. **If** `base === "mypy.ini" || base === ".mypy.ini"`:
                     1. Stores as `was`: Calls `parseSectionConfig(before, true)`. *(callee intent: Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.)*
                     2. Stores as `is`: Calls `parseSectionConfig(after, true)`. *(callee intent: Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.)*
                     3. Stores as `names`: Calls `[...new Set([...was.keys(), ...is.keys()])].filter((k) => k === "mypy" || k.startsWith(…`.
                     4. Calls `checkMypySections(was, is, names, what)`. *(callee intent: Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.)*
                     **Otherwise:**
                        1. **If** `base === "Cargo.toml"`:
                           1. Calls `checkCargoLints(parseSectionConfig(before), parseSectionConfig(after), what)`. *(callee intent: Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening.)*
                           **Otherwise:**
                              1. **If** `base === "clippy.toml" || base === ".clippy.toml" || base === "foundry.toml"`:
                                 1. Calls `checkClippyOrFoundry(base, parseSectionConfig(before), parseSectionConfig(after), what)`. *(callee intent: Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening.)*
                                 **Otherwise:**
                                    1. **If** `base.startsWith(".swiftlint.") || base.startsWith("detekt.")`:
                                       1. Calls `checkYamlLintConfig(base, before, after, what)`. *(callee intent: Compares `.swiftlint.yml` or `detekt.yml` for lint weakening.)*
7. Returns `what.length ? what.join("; ") : undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2678-L2715`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/guard.ts:2678-2715` (offsets `167657..169946`, hash `bde03c2bf25a`)

</details>

### `worktreeTarget` (function)

- **Author intent (jsdoc):** Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none.
- **Inputs:** `words: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `{ target: string; base: string; } | undefined`

**Execution sequence:**
1. **If** `words[0] !== "git"`:
   1. Returns `undefined`.
2. Stores as `{ base, rest }`: Calls `gitArgs(words.slice(1), dir)`. *(callee intent: git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.)*
3. **If** `rest[0] !== "worktree" || rest[1] !== "add"`:
   1. Returns `undefined`.
4. **Loops (for)** over `let at = 2; at < rest.length; at++`:
   1. **If** `/^(?:-b|-B|--reason)$/.test(rest[at]!)`:
      1. Mutates state: Increments `at`.
      **Otherwise:**
         1. **If** `!rest[at]!.startsWith("-")`:
            1. Returns `{ target: rest[at]!, base }`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2718-L2727`, status: explained)</summary>

- Raw return type: `{ target: string; base: string; } | undefined`
- Source span: `packages/vibestack/src/guard.ts:2718-2727` (offsets `170070..170541`, hash `768b26b31530`)

</details>

### `decideSegment` (function)

- **Author intent (jsdoc):** The guard's verdict on one segment's command, before what it writes and deletes.
- **Inputs:** `words: string[]`, `dir: string`
- **Contract (declared/inferred):** Returns `Verdict | undefined`

**Execution sequence:**
1. Stores as `[tool = "", ...args]`: Calls `command(words)`. *(callee intent: A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`.)*
2. Stores as `vibestack`: Calls `/^(?:vibestack|spec|vibestack-hook)$/.test(tool)`.
3. **If** `vibestack && args[0] === "accept" && args.some((arg) => /^(?:--)?unproved$/.tes…`:
   1. Returns `{ kind: "ask", reason: UNPROVED_REASON }`.
4. **If** `(tool === "vibestack-remote" && (/^(?:destroy|setup|add|enable|disable)$/.test(…`:
   1. Returns `{ kind: "ask", reason: REMOTE_REASON }`.
5. **If** `(vibestack && args.slice(0, 3).join(" ") === "worktrees hook uninstall") || (wo…`:
   1. Returns `{ kind: "ask", reason: HOOK_REASON }`.
6. Stores as `worktree`: Calls `worktreeTarget(words, dir)`. *(callee intent: Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none.)*
7. **If** `worktree`:
   1. Stores as `target`: Calls `resolveWord(worktree.base, worktree.target)`. *(callee intent: The file a word names, from the directory it is used in.)*
   2. Stores as `repository`: Calls `projectOf(path.join(worktree.base, "-"))`. *(callee intent: The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.)*
   3. Sets `inside` to `repository !== undefined && !path.relative(repository, target).startsWith("..")`.
   4. **If** `TEMPORARY_WORD.test(worktree.target) || (TEMPORARY.test(target) && !inside)`:
      1. Returns `{ kind: "deny", reason: TEMPORARY_REASON }`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`guard.ts:L2730-L2745`, status: explained)</summary>

- Raw return type: `Verdict | undefined`
- Source span: `packages/vibestack/src/guard.ts:2730-2745` (offsets `170631..171883`, hash `fdc5f45b3c0b`)

</details>

### `onlyRead` (function)

- **Author intent (jsdoc):** Whether a string in a program is there only as what a call reads: `open(X)`, `open(X, "r", encoding="utf-8")`, Perl's `open(F, "<", X)` or `open(F, "<X")`, `openSync(X, "r")`, `readFileSync(X)`, `require(X)`, `Path(X).read_text()`, `File.read(X)`, or the source of a copy, which stays where it is.
- **Inputs:** `script: string`, `at: number`, `literal: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `before`: Calls `script.slice(Math.max(0, at - 60), at)`.
2. Stores as `after`: Calls `script.slice(at + literal.length, at + literal.length + 160)`.
3. **If** `new RegExp(`${PERL_OPEN}$`).test(before) && /^['"]\s*<(?!<)/.test(literal)`:
   1. Returns `true`.
4. **If** `new RegExp(`${PERL_OPEN}['"]<['"]\\s*,\\s*$`).test(before)`:
   1. Returns `true`.
5. **If** `/\bopenSync\s*\(\s*$/.test(before)`:
   1. Returns result of: Calls `/^\s*(?:\)|,\s*['"]rs?['"]\s*[,)])/.test(after)`.
6. **If** `/\bopen\s*\(\s*$/.test(before)`:
   1. Returns result of: Calls `new RegExp(String.raw`^(?:\s*,\s*${READ_MODE})?(?:\s*,\s*${READ_KEYWORD})*\s*,?\s*\)`).…`.
7. **If** `/\b(?:readFileSync|readFile|require|File\.read|File\.readlines|IO\.read)\s*\(\s…`:
   1. Returns result of: Calls `/^\s*[,)]/.test(after)`.
8. **If** `/\b(?:copyFileSync|copyFile|cpSync|copyfile|copy2?|copytree|cp|cp_r|copy_file)\…`:
   1. Returns result of: Calls `/^\s*,/.test(after)`.
9. Returns `/\bPath\s*\(\s*$/.test(before) && new RegExp(String.raw`^\s*\)\s*\.(?:read_text|read_byte…`.

<details>
<summary>Details & Provenance (`guard.ts:L2773-L2782`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:2773-2782` (offsets `174592..175685`, hash `dba487895b60`)

</details>

### `onlyText` (function)

- **Author intent (jsdoc):** Whether a string in a program is text rather than a path it may write: a sentence, a bare extension such as `.md`, an argument of a string method such as `replace` or `endsWith`, or one side of a comparison.
- **Inputs:** `script: string`, `at: number`, `literal: string`, `text: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `before`: Calls `script.slice(Math.max(0, at - 60), at)`.
2. Stores as `after`: Calls `script.slice(at + literal.length, at + literal.length + 8)`.
3. Returns `/\s/.test(text) || path.basename(text).startsWith(".") || /\.(?:replace|replaceAll|endswi…`.

<details>
<summary>Details & Provenance (`guard.ts:L2788-L2793`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:2788-2793` (offsets `175909..176453`, hash `49666b62afd7`)

</details>

### `languageOf` (function)

- **Author intent (jsdoc):** The language an interpreter reads, as far as how its strings are written goes.
- **Inputs:** `verb: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^python/.test(verb) ? "python" : /^(?:node|nodejs|bun|tsx|deno)$/.test(verb) ? "js" : ve…`.

<details>
<summary>Details & Provenance (`guard.ts:L2799`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:2799-2799` (offsets `176729..176858`, hash `a711cc9a313d`)

</details>

### `programStrings` (function)

- **Author intent (jsdoc):** The strings of an inline program in order: a Python triple-quoted string whole, a JavaScript template literal across its lines, any other string on one line; backticks quote only in JavaScript, and a Python or Ruby comment holds none.
- **Inputs:** `script: string`, `language: string`
- **Contract (declared/inferred):** Returns `ProgramString[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for)** over `let i = 0; i < script.length; i++`:
   1. Sets `ch` to `script[i]`.
   2. **If** `ch === "#" && (language === "python" || language === "ruby")`:
      1. Mutates state: i = endOfLine(script, i) - 1.
      2. **[Opaque expression]** `continue;` (`guard.ts:L2809`).
   3. **If** `ch !== '"' && ch !== "'" && (ch !== "`" || language !== "js")`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2810`).
   4. **If** `language === "python" && script.startsWith(ch.repeat(3), i)`:
      1. Stores as `close`: Calls `script.indexOf(ch.repeat(3), i + 3)`.
      2. Sets `end` to `close === -1 ? script.length : close + 3`.
      3. Calls `out.push({ at: i, end, raw: script.slice(i, end), text: script.slice(i + 3, close === -…`.
      4. Mutates state: i = end - 1.
      5. **[Opaque expression]** `continue;` (`guard.ts:L2815`).
   5. Sets `j` to `i + 1`.
   6. **Loops (while)** over `j < script.length && script[j] !== ch && (ch === "`" || scr…`:
      1. Mutates state: j += script[j] === "\\" ? 2 : 1.
   7. **If** `script[j] !== ch`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2819`).
   8. **If** `j > i + 1`:
      1. Calls `out.push({ at: i, end: j + 1, raw: script.slice(i, j + 1), text: script.slice(i + 1, j)…`.
   9. Mutates state: i = j.
3. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L2805-L2824`, status: explained)</summary>

- Raw return type: `ProgramString[]`
- Source span: `packages/vibestack/src/guard.ts:2805-2824` (offsets `177109..178135`, hash `c6c6e2fb0d90`)

</details>

### `unquoted` (function)

- **Author intent (jsdoc):** A program's text with its strings blanked, so what is left is code.
- **Inputs:** `script: string`, `strings: readonly ProgramString[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `""`.
2. Sets `last` to `0`.
3. **Loops (for-of)** over `const { at, end } of strings`:
   1. Mutates state: out += script.slice(last, at) + " ".repeat(end - at).
   2. Mutates state: last = end.
4. Returns `out + script.slice(last)`.

<details>
<summary>Details & Provenance (`guard.ts:L2827-L2831`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:2827-2831` (offsets `178212..178456`, hash `a70e34364311`)

</details>

### `expressionEnd` (function)

- **Author intent (jsdoc):** Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set.
- **Inputs:** `code: string`, `from: number`, `colon: boolean`, `comma: boolean`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = from; i < code.length; i++`:
   1. Sets `ch` to `code[i]`.
   2. **If** `ch === "(" || ch === "[" || ch === "{"`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `ch === ")" || ch === "]" || ch === "}"`:
            1. **If** `--depth < 0`:
               1. Returns `i`.
            **Otherwise:**
               1. **If** `depth === 0 && (ch === "\n" || ch === ";" || (colon && ch === ":") || (comma &&…`:
                  1. Returns `i`.
3. Returns `code.length`.

<details>
<summary>Details & Provenance (`guard.ts:L2834-L2843`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:2834-2843` (offsets `178661..179124`, hash `feff9efc5753`)

</details>

### `callArguments` (function)

- **Author intent (jsdoc):** The arguments of the call whose `(` is at `open` in a program's code, as spans of the program.
- **Inputs:** `code: string`, `open: number`, `script: string`
- **Contract (declared/inferred):** Returns `{ from: number; to: number; }[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for)** over `let from = open + 1; from < code.length; `:
   1. Stores as `to`: Calls `expressionEnd(code, from, false, true)`. *(callee intent: Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set.)*
   2. **If** `script.slice(from, to).trim()`:
      1. Calls `out.push({ from, to })`.
   3. **If** `code[to] !== ","`:
      1. **[Opaque expression]** `break;` (`guard.ts:L2851`).
   4. Mutates state: from = to + 1.
3. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L2846-L2855`, status: explained)</summary>

- Raw return type: `{ from: number; to: number; }[]`
- Source span: `packages/vibestack/src/guard.ts:2846-2855` (offsets `179228..179619`, hash `e55773b7e4b5`)

</details>

### `receiverStart` (function)

- **Author intent (jsdoc):** The start of the expression a method is called on, its `.` at `dot`: names, dots and bracketed groups back to where it begins.
- **Inputs:** `code: string`, `dot: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `at` to `dot`.
2. **Loops (for)** over `; ; `:
   1. **Loops (while)** over `at > 0 && /\s/.test(code[at - 1]!)`:
      1. Mutates state: Decrements `at`.
   2. **If** `code[at - 1] === ")" || code[at - 1] === "]"`:
      1. Sets `depth` to `0`.
      2. **Loops (for)** over `at--; at >= 0; at--`:
         1. Sets `ch` to `code[at]`.
         2. **If** `ch === ")" || ch === "]"`:
            1. Mutates state: Increments `depth`.
            **Otherwise:**
               1. **If** `(ch === "(" || ch === "[") && --depth === 0`:
                  1. **[Opaque expression]** `break;` (`guard.ts:L2864`).
      3. **[Opaque expression]** `continue;` (`guard.ts:L2865`).
   3. Sets `name` to `/[\w$.]+$/.exec(code.slice(0, at))?.[0]`.
   4. **If** `!name`:
      1. Returns `at`.
   5. Mutates state: at -= name.length.
   6. **If** `code[at - 1] !== ")" && code[at - 1] !== "]"`:
      1. Returns `at`.

<details>
<summary>Details & Provenance (`guard.ts:L2858-L2872`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:2858-2872` (offsets `179755..180331`, hash `651945ad6b90`)

</details>

### `writeTargets` (function)

- **Author intent (jsdoc):** Where an inline program writes, or with `deletes` deletes: the strings that name a file a call writes, moves, copies or links to (or deletes), directly, joined into one, or through the names it assigns them to or loops over, with a relative one under a temporary or home directory left out; `traced` is false where a target is built from something the guard cannot follow (a function's parameter or result, an attribute, a mode it cannot read), so every string must be taken as one it may write.
- **Inputs:** `script: string`, `strings: readonly ProgramString[]`, `language: string`, `deletes: boolean`
- **Contract (declared/inferred):** Returns `{ reached: Set<ProgramString>; traced: boolean; }`

**Execution sequence:**
1. Stores as `code`: Calls `unquoted(script, strings)`. *(callee intent: A program's text with its strings blanked, so what is left is code.)*
2. Sets `reached` to `new Set<ProgramString>()`.
3. Sets `spans` to `[]`.
4. Sets `traced` to `true`.
5. Sets `stringAt` to `(span: { from: number; to: number }) => strings.filter(({ at }) => at >= span.from …`.
6. Sets `target` to `(args: { from: number; to: number }[], at: number) => { const arg = args[at]; if (a…`.
7. Sets `moduleCall` to `(index: number) => { const before = code.slice(Math.max(0, index - 60), index); if …`.
8. **Loops (for-of)** over `const match of code.matchAll(deletes ? DELETES_FIRST : WRITES_FI…`:
   1. **If** `!deletes || moduleCall(match.index) !== false`:
      1. Calls `target(callArguments(code, match.index + match[0].length - 1, script), 0)`.
9. **Loops (for-of)** over `const match of code.matchAll(deletes ? RECEIVER_DELETES : /$^/g)`:
   1. Calls `spans.push({ from: receiverStart(code, match.index), to: match.index })`.
10. **Loops (for-of)** over `const match of deletes ? [] : code.matchAll(WRITES_SECOND)`:
   1. Stores as `module`: Calls `moduleCall(match.index)`.
   2. Stores as `name`: Calls `match[0].replace(/\s*\($/, "")`.
   3. **If** `module === false && name !== "rename"`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2919`).
   4. Calls `target(callArguments(code, match.index + match[0].length - 1, script), module === false…`.
11. **Loops (for-of)** over `const match of deletes ? [] : code.matchAll(RECEIVER_WRITES)`:
   1. Calls `spans.push({ from: receiverStart(code, match.index), to: match.index })`.
12. **Loops (for-of)** over `const match of deletes ? [] : code.matchAll(OPENS)`:
   1. **If** `language === "perl"`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2924`).
   2. Sets `open` to `match.index + match[0].length - 1`.
   3. Stores as `args`: Calls `callArguments(code, open, script)`. *(callee intent: The arguments of the call whose `(` is at `open` in a program's code, as spans of the program.)*
   4. Sets `receiver` to `moduleCall(match.index) === false`.
   5. Sets `modes` to `receiver ? args : args.slice(1)`.
   6. Stores as `writes`: Calls `modes.some(({ from, to }, n) => { const arg = script.slice(from, to).trim(), quoted = s…`.
   7. **If** `!writes`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L2934`).
   8. **If** `receiver`:
      1. Stores as `dot`: Calls `code.lastIndexOf(".", match.index)`.
      2. Calls `spans.push({ from: receiverStart(code, dot), to: dot })`.
      **Otherwise:**
         1. Calls `target(args, 0)`.
13. **If** `language === "perl" && !deletes`:
   1. **Loops (for-of)** over `const match of code.matchAll(new RegExp(String.raw`${PERL_OPEN}`…`:
      1. Stores as `args`: Calls `callArguments(`(${code.slice(match.index + match[0].length)}`, 0, `(${script.slice(matc…`.
      2. Sets `mode` to `args[0] && stringAt(args[0]).find(({ raw }) => script.slice(args[0]!.from, args[0]!…`.
      3. **If** `!mode`:
         1. Mutates state: traced = false.
         2. **[Opaque expression]** `continue;` (`guard.ts:L2942`).
      4. **If** `/^\s*</.test(mode.text) || !/^\s*(?:\+?>|\+<)/.test(mode.text)`:
         1. **[Opaque expression]** `continue;` (`guard.ts:L2943`).
      5. **If** `/^\s*(?:\+?>>?|\+<)\s*$/.test(mode.text)`:
         1. Calls `target(args, 1)`.
         **Otherwise:**
            1. Calls `spans.push(args[0]!)`.
   2. **If** `/\bsysopen\b/.test(code)`:
      1. Mutates state: traced = false.
14. Sets `bindings` to `(name: string) => { const escaped = name.replaceAll("$", "\\$"), found: { from: num…`.
15. Sets `visited` to `new Map<string, boolean>()`.
16. Sets `temporary` to `(span: { from: number; to: number }, depth: number): boolean => TEMPORARY_BASE.test…`.
17. Sets `starts` to `new Set(strings.map(({ at }) => at))`.
18. Sets `names` to `(span: { from: number; to: number }) => [...code.slice(span.from, span.to).matchAll…`.
19. Sets `follow` to `(span: { from: number; to: number }, under: boolean, depth: number) => { const temp…`.
20. **If** `!spans.length`:
   1. Mutates state: traced = false.
21. **Loops (for-of)** over `const span of spans`:
   1. Calls `follow(span, false, 0)`.
22. Returns `{ reached, traced }`.

<details>
<summary>Details & Provenance (`guard.ts:L2904-L2987`, status: explained)</summary>

- Raw return type: `{ reached: Set<ProgramString>; traced: boolean; }`
- Source span: `packages/vibestack/src/guard.ts:2904-2987` (offsets `183159..189290`, hash `5946f7250586`)

</details>

### `enclosingBrackets` (function)

- **Author intent (jsdoc):** Where each string of a program sits: the bracket that encloses it, or -1 outside every bracket.
- **Inputs:** `code: string`, `strings: readonly ProgramString[]`
- **Contract (declared/inferred):** Returns `Map<ProgramString, number>`

**Execution sequence:**
1. Sets `out` to `new Map<ProgramString, number>()`.
2. Sets `stack` to `[]`.
3. Sets `next` to `0`.
4. **Loops (for)** over `let i = 0; i <= code.length && next < st…; i++`:
   1. **Loops (while)** over `next < strings.length && strings[next]!.at === i`:
      1. Mutates state: Stores `strings[next++]!` → `stack.at(-1) ?? -1` in `out`.
   2. Sets `ch` to `code[i]`.
   3. **If** `ch === "(" || ch === "[" || ch === "{"`:
      1. Calls `stack.push(i)`.
      **Otherwise:**
         1. **If** `ch === ")" || ch === "]" || ch === "}"`:
            1. Calls `stack.pop()`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`guard.ts:L2990-L3000`, status: explained)</summary>

- Raw return type: `Map<ProgramString, number>`
- Source span: `packages/vibestack/src/guard.ts:2990-3000` (offsets `189395..189935`, hash `2fbebb065153`)

</details>

### `mentioned` (function)

- **Author intent (jsdoc):** Whether a string a program does not write to is text rather than a path: a sentence, or what a value is tested not to start with, end with or be one of, as `not p.startswith("gen/")` or `d not in ("gen", ".spec-cache")`; never a value it loops over, compares, replaces or picks files by, which may become a path.
- **Inputs:** `script: string`, `string: ProgramString`, `open: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `/\s/.test(string.text)`:
   1. Returns `true`.
2. **If** `/(?:\bnot\s+|!\s*)[\w$.()[\]]*\.\s*(?:startswith|startsWith|endswith|endsWith|i…`:
   1. Returns `true`.
3. Returns `open !== -1 && /\bnot\s+in\s*$/.test(script.slice(Math.max(0, open - 20), open))`.

<details>
<summary>Details & Provenance (`guard.ts:L3007-L3011`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/guard.ts:3007-3011` (offsets `190267..190717`, hash `ece055c3fafe`)

</details>

### `scriptVerdicts` (function)

- **Author intent (jsdoc):** The guard's verdicts on the inline programs a segment hands an interpreter: each string in it that names a file the tools own (a glob that may match one too, where the program expands globs), recorded evidence, a hook file or an ESLint config beside a call that writes, or a test beside one that deletes, and a new Markdown document a call writes to. A string the program only reads from, or names only as text that no call writes to, is passed over. Perl's mode before a path (`">gen/a.ts"`) is taken off it.
- **Inputs:** `{ scripts, dir, words }: Segment`
- **Contract (declared/inferred):** Returns `Verdict[]`

**Execution sequence:**
1. Stores as `language`: Calls `languageOf(words[0] ?? "")`. *(callee intent: The language an interpreter reads, as far as how its strings are written goes.)*
2. Returns result of: Calls `(scripts ?? []).flatMap((script) => { const writes = SCRIPT_WRITES.test(script), delete…`.

<details>
<summary>Details & Provenance (`guard.ts:L3020-L3047`, status: explained)</summary>

- Raw return type: `Verdict[]`
- Source span: `packages/vibestack/src/guard.ts:3020-3047` (offsets `191252..193455`, hash `4b5bb297a2ec`)

</details>

### `inside` (function)

- **Author intent (jsdoc):** A path as it was written from the directory it was found from, or nothing where it lies outside that directory.
- **Inputs:** `dir: string`, `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `relative`: Calls `path.relative(dir, file)`.
2. Returns `relative.startsWith("..") ? "" : relative`.

<details>
<summary>Details & Provenance (`guard.ts:L3050`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/guard.ts:3050-3050` (offsets `193576..193719`, hash `06fad9caebb2`)

</details>

### `replacedLater` (function)

- **Author intent (jsdoc):** Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does.
- **Inputs:** `parts: Segment[]`
- **Contract (declared/inferred):** Returns `(file: string, at: number) => boolean`

**Execution sequence:**
1. **Loops (for)** over `let next = at + 1; next < parts.length; next++`:
   1. **If** `!/^(?:&&|;|\n)$/.test(parts[next - 1]!.then ?? "")`:
      1. Returns `false`.
   2. Sets `{ words: [verb = "", ...rest], dir, los…` to `parts[next]`.
   3. **If** `lost`:
      1. **[Opaque expression]** `continue;` (`guard.ts:L3062`).
   4. Sets `{ base, rest: args }` to `verb === "git" ? gitArgs(rest, dir) : { base: dir, rest: ["mv", ...rest] }`.
   5. **If** `verb === "rm" && operands(rest).some((word) => resolveWord(dir, word) === file)`:
      1. Returns `true`.
   6. **If** `verb === "mv" || (verb === "git" && args[0] === "mv" && !dryRun(args))`:
      1. Stores as `{ targets, sources }`: Calls `copies("mv", args.slice(1), base)`. *(callee intent: Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.)*
      2. Sets `onto` to `targets.length === 1 ? resolveWord(base, targets[0]!) : undefined`.
      3. **If** `sources.length === 1 && resolveWord(base, sources[0]!) === file && onto !== und…`:
         1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`guard.ts:L3057-L3073`, status: explained)</summary>

- Raw return type: `(file: string, at: number) => boolean`
- Source span: `packages/vibestack/src/guard.ts:3057-3073` (offsets `194038..195018`, hash `d12a4811a9e6`)

</details>

### `decideCommand` (function)

- **Author intent (jsdoc):** The guard's decision on one shell command line: a refusal over a question, a question over letting it through.
- **Inputs:** `line: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `Verdict`

**Execution sequence:**
1. Mutates state: passedMaybe = new Set().
2. Calls `ignoredPaths.clear()`.
3. Stores as `parts`: Calls `segments(line, cwd)`. *(callee intent: The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them.)*
4. Sets `maybe` to `(file: string, from: number) => { if (passedMaybe.has(file) && verdicts.length > fr…`.
5. Stores as `verdicts`: Calls `parts.flatMap(({ words, dir }) => decideSegment(words, dir) ?? [])`.
6. Calls `verdicts.push(...parts.flatMap(placesOf).flatMap(scriptVerdicts))`.
7. Stores as `replaced`: Calls `replacedLater(parts)`. *(callee intent: Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does.)*
8. **Loops (for-of)** over `const { file, restore, mode, reloca… of parts.flatMap((part, at) => writesOf([part]).map(…`:
   1. Sets `from` to `verdicts.length`.
   2. **If** `hookFile(file)`:
      1. Calls `verdicts.push({ kind: "ask", reason: HOOK_REASON })`.
   3. **If** `mode`:
      1. Calls `maybe(file, from)`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L3087`).
   4. **If** `isAnyLintConfig(file)`:
      1. Calls `verdicts.push({ kind: "ask", reason: LINT_SHELL_REASON })`.
   5. Sets `owned` to `restore === "head" ? undefined : ownedReason(file)`.
   6. **If** `unsure !== undefined`:
      1. **If** `owned || EVIDENCE.test(file) || OWNED_NAME.test(inside(unsure, file))`:
         1. Calls `verdicts.push({ kind: "ask", reason: LOST_REASON })`.
      **Otherwise:**
         1. **If** `owned`:
            1. Calls `verdicts.push({ kind: "deny", reason: `Not editable: ${owned}.` })`.
            **Otherwise:**
               1. **If** `EVIDENCE.test(file)`:
                  1. Calls `verdicts.push({ kind: "ask", reason: EVIDENCE_REASON })`.
                  **Otherwise:**
                     1. **If** `!restore && !relocated && !replaced(file, at) && isNewDocument(file)`:
                        1. Calls `verdicts.push({ kind: "deny", reason: DOCUMENT_REASON })`.
   7. Calls `maybe(file, from)`.
9. Stores as `removals`: Calls `deletesOf(parts)`. *(callee intent: What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes.)*
10. Stores as `under`: Calls `filesUnderAll(removals.filter(({ listed, cached, unsure }) => !listed && !cached && uns…`. *(callee intent: The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there.)*
11. **Loops (for-of)** over `const { file, to, listed, cached, u… of removals`:
   1. Sets `from` to `verdicts.length`.
   2. **If** `hookFile(file) || (!cached && holdsHook(file, cwd))`:
      1. Calls `verdicts.push({ kind: "ask", reason: HOOK_REASON })`.
   3. **If** `!cached && isAnyLintConfig(file)`:
      1. Calls `verdicts.push({ kind: "ask", reason: LINT_SHELL_REASON })`.
   4. **If** `cached`:
      1. Calls `maybe(file, from)`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L3102`).
   5. **If** `unsure !== undefined`:
      1. **If** `TEST_FILE.test(inside(unsure, file)) || EVIDENCE.test(inside(unsure, file)) || …`:
         1. Calls `verdicts.push({ kind: "ask", reason: LOST_REASON })`.
      2. **[Opaque expression]** `continue;` (`guard.ts:L3103`).
   6. Sets `discarded` to `(gone: string) => { const root = to === undefined ? projectOf(gone) : undefined; re…`.
   7. Sets `lost` to `(gone: string) => discarded(gone) || (to !== undefined && removesTest(path.join(to,…`.
   8. Stores as `reason`: Calls `lost(file)`.
   9. **Loops (for-of)** over `const gone of reason || listed ? [] : under.get(file) ?? []`:
      1. **If** `(reason = lost(gone))`:
         1. **[Opaque expression]** `break;` (`guard.ts:L3107`).
   10. **If** `reason`:
      1. Calls `verdicts.push({ kind: "ask", reason })`.
   11. Calls `maybe(file, from)`.
12. Returns `verdicts.find(({ kind }) => kind === "deny") ?? verdicts[0] ?? ALLOW`.

<details>
<summary>Details & Provenance (`guard.ts:L3076-L3112`, status: explained)</summary>

- Raw return type: `Verdict`
- Source span: `packages/vibestack/src/guard.ts:3076-3112` (offsets `195138..198071`, hash `8875b1edf7e7`)

</details>

### `decide` (exported function)

- **Author intent (jsdoc):** The guard's decision on one tool call.
- **Inputs:** `call: ToolCall`
- **Contract (declared/inferred):** Returns `Verdict`

**Execution sequence:**
1. **If** `call.filePath`:
   1. Stores as `file`: Calls `path.resolve(call.cwd, call.filePath)`.
   2. Stores as `owned`: Calls `ownedReason(file)`. *(callee intent: Why the tools own this file, if they do.)*
   3. **If** `owned`:
      1. Returns `{ kind: "deny", reason: `Not editable: ${owned}.` }`.
   4. **If** `/^(write|create|notebookedit)$/i.test(call.tool) && isNewDocument(file)`:
      1. Returns `{ kind: "deny", reason: DOCUMENT_REASON }`.
   5. **If** `/^(?:write|create|edit|multiedit)$/i.test(call.tool) && hookFile(file) && turns…`:
      1. Returns `{ kind: "ask", reason: HOOK_REASON }`.
   6. Sets `loosened` to `/^(?:write|create|edit|multiedit)$/i.test(call.tool) ? (isEslintConfig(file) ? loos…`.
   7. **If** `loosened`:
      1. Returns `{ kind: "ask", reason: LINT_REASON(loosened) }`.
   8. **If** `EVIDENCE.test(file) && fs.existsSync(file)`:
      1. Returns `{ kind: "ask", reason: EVIDENCE_REASON }`.
2. Returns `call.command ? decideCommand(call.command, call.cwd) : ALLOW`.

<details>
<summary>Details & Provenance (`guard.ts:L3115-L3129`, status: explained)</summary>

- Raw return type: `Verdict`
- Source span: `packages/vibestack/src/guard.ts:3115-3129` (offsets `198119..199122`, hash `f02b6721ae8f`)

</details>

### `readCall` (exported function)

- **Author intent (jsdoc):** The tool call in a Claude Code or Factory Droid PreToolUse payload.
- **Inputs:** `input: Record<string, unknown>`, `fallbackCwd: string`
- **Contract (declared/inferred):** Returns `ToolCall`

**Execution sequence:**
1. Sets `toolInput` to `typeof input.tool_input === "object" && input.tool_input !== null ? input.tool_inpu…`.
2. Sets `text` to `(value: unknown) => typeof value === "string" && value !== "" ? value : undefined`.
3. Sets `pair` to `(value: unknown): EditPair[] => { if (typeof value !== "object" || value === null) …`.
4. Sets `edits` to `Array.isArray(toolInput.edits) ? toolInput.edits.flatMap(pair) : pair(toolInput)`.
5. Returns `{ tool: text(input.tool_name) ?? "", filePath: text(toolInput.file_path) ?? text(toolInpu…`.

<details>
<summary>Details & Provenance (`guard.ts:L3132-L3150`, status: explained)</summary>

- Raw return type: `ToolCall`
- Source span: `packages/vibestack/src/guard.ts:3132-3150` (offsets `199199..200422`, hash `288b12050c98`)

</details>

### `reply` (exported function)

- **Author intent (jsdoc):** The hook's reply in the PreToolUse schema Claude Code and Factory Droid share; nothing when the call may go ahead.
- **Inputs:** `verdict: Verdict`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `verdict.kind === "allow"`:
   1. Returns `""`.
2. Returns result of: Calls `JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision:…`.

<details>
<summary>Details & Provenance (`guard.ts:L3153-L3156`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/guard.ts:3153-3156` (offsets `200546..200798`, hash `82da3f518512`)

</details>

### `preToolCommand` (exported function)

- **Author intent (jsdoc):** `vibestack worktrees hook pre-tool`: read the host's PreToolUse payload on stdin and print the guard's reply. It never fails the tool call itself.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `input` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: input = JSON.parse(fs.readFileSync(0, "utf8")).
   **On failure** (`any exception`):
      1. Returns `0`.
3. **If** `typeof input !== "object" || input === null`:
   1. Returns `0`.
4. Sets `verdict` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: verdict = decide(readCall(input as Record<string, unknown>, cwd)).
   **On failure** (`error (error)`):
      1. Mutates state: verdict = { kind: "ask", reason: `The guard could not check this call….
6. Calls `process.stdout.write(reply(verdict))`.
7. Returns `0`.

<details>
<summary>Details & Provenance (`guard.ts:L3159-L3169`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/guard.ts:3159-3169` (offsets `200954..201555`, hash `4d5793d5556c`)

</details>
