# guard.ts

*Source: [packages/vibestack/src/guard.ts](../../../../packages/vibestack/src/guard.ts) · TypeScript · rev `60b54ae2b4b0`*

## Data Shapes & Contracts

### `EditPair` *(Data Shape)* · [guard.ts:8](../../../../packages/vibestack/src/guard.ts#L8)

One replacement an Edit or MultiEdit call makes.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **oldString** | text | required |
| **newString** | text | required |
| **replaceAll** | yes/no flag | optional |

### `ToolCall` *(Data Shape)* · [guard.ts:11–18](../../../../packages/vibestack/src/guard.ts#L11-L18)

A tool call an agent host is about to make, as its PreToolUse hook receives it: a Write's new text and an Edit's replacements too.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tool** | text | required |
| **filePath** | text | optional |
| **command** | text | optional |
| **content** | text | optional |
| **edits** | list of `EditPair` | optional |
| **cwd** | text | required |

### `Wrapper` *(Data Shape)* · [guard.ts:238](../../../../packages/vibestack/src/guard.ts#L238)

Words that run the command after them: each wrapper's options that take the next word as their value, whether it takes options at all, and how many operands come before the command (`timeout`'s duration). Keywords such as `then` take none; `--` ends any wrapper's options.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **options** | yes/no flag | required |
| **values** | set of text | required |
| **letters** | text | required |
| **positional** | number | optional |

### `FindTest` *(Data Shape)* · [guard.ts:542](../../../../packages/vibestack/src/guard.ts#L542)

A `find` test of a path: a `-name` pattern of its last part, or a `-path` pattern of the whole path as find prints it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **whole** | yes/no flag | required |
| **pattern** | `RegExp` | required |

### `Printed` *(Data Shape)* · [guard.ts:616](../../../../packages/vibestack/src/guard.ts#L616)

The lines a command prints for the next one in its pipe: whether they are in an order the guard knows (git's), and whether a filter it cannot read may have passed on any of them.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **lines** | list of text | required |
| **ordered** | yes/no flag | required |
| **maybe** | yes/no flag | required |

### `Segment` *(Data Shape)* · [guard.ts:818](../../../../packages/vibestack/src/guard.ts#L818)

One simple command of a shell line: its words with quotes taken off, where it runs, the files its redirections write and read, and the command piped into it; `lost` when a `cd` before it went where the guard cannot know, so `dir` is a guess, or the directories it may be in when a `cd` went through a variable the guard knows several values of; `scripts` the inline programs it hands an interpreter such as `node -e` or `python3 -`, and `then` the operator after it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **words** | list of text | required |
| **dir** | text | required |
| **writes** | list of text | required |
| **reads** | list of text | required |
| **feeder** | `Segment` | optional |
| **lost** | `Lost` | optional |
| **scripts** | list of text | optional |
| **then** | text | optional |

### `Place` *(Data Shape)* · [guard.ts:833](../../../../packages/vibestack/src/guard.ts#L833)

Where the shell's directory stands: the directory and whether a `cd` lost it, the one the current and-or list began in, `pushd`'s stack, `$OLDPWD`, and the variables an assignment, a `for` list or a `read` loop gave values the guard knows.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required |
| **lost** | `Lost` | required |
| **listDir** | text | required |
| **listLost** | `Lost` | required |
| **stack** | list of `{ dir: string; lost: Lost }` | required |
| **old** | text | optional |
| **oldLost** | `Lost` | optional |
| **vars** | map from text to `Binding` | required |

### `Heredoc` *(Data Shape)* · [guard.ts:945](../../../../packages/vibestack/src/guard.ts#L945)

A heredoc waiting for its body, and the command it feeds, through a bare `cat` piped into it too: `dir` is set where that command is a shell that runs it, `program` where it is an interpreter that does.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tag** | text | required |
| **quoted** | yes/no flag | required |
| **reader** | `{ dir?: string; program?: Segment }` | required |

### `Write` *(Data Shape)* · [guard.ts:1297](../../../../packages/vibestack/src/guard.ts#L1297)

A file a command writes; `restore` says it is put back from `HEAD` or another revision, `mode` that only its permissions change, `relocated` that it is a Markdown document of the project that `mv` or `ln` puts in place (or `cp` as CLAUDE.md or AGENTS.md, or under its own name where git ignores it), and `unsure` the directory it was found from after a `cd` that went where the guard cannot know, so the file may be another.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **restore** | "head" or "rev" | optional |
| **mode** | yes/no flag | optional |
| **relocated** | yes/no flag | optional |
| **unsure** | text | optional |

### `Removal` *(Data Shape)* · [guard.ts:1440](../../../../packages/vibestack/src/guard.ts#L1440)

A path a command takes away, where `mv` puts it, whether what lies under it is listed already, whether only git's index lets it go (`git rm --cached`), and the directory it was found from after a `cd` that went where the guard cannot know.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **to** | text | optional |
| **listed** | yes/no flag | optional |
| **cached** | yes/no flag | optional |
| **unsure** | text | optional |

### `Reach` *(Data Shape)* · [guard.ts:1837](../../../../packages/vibestack/src/guard.ts#L1837)

A rule a config entry sets to a severity, for one of the entry's globs, past the globs it ignores; `at` is where the entry opens and `options` what it gives the rule after its severity.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rule** | text | required |
| **glob** | text | required |
| **ignores** | list of text | required |
| **at** | number | required |
| **options** | `Option` | optional |

### `Leaf` *(Data Shape)* · [guard.ts:1963](../../../../packages/vibestack/src/guard.ts#L1963)

A value at the end of options, at the keys that lead to it, and whether more of it lets more through.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | "string", "number", or "name" | required |
| **path** | text | required |
| **value** | text | required |
| **permits** | yes/no flag | required |

### `Preset` *(Data Shape)* · [guard.ts:2160](../../../../packages/vibestack/src/guard.ts#L2160)

A config entry the config extends or lists whole, as `js.configs.recommended` or `designSystem(…)`, with the files it reaches and where it stands.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **expression** | text | required |
| **glob** | text | required |
| **ignores** | list of text | required |
| **at** | number | required |

### `ProgramString` *(Data Shape)* · [guard.ts:2796](../../../../packages/vibestack/src/guard.ts#L2796)

A string in an inline program: where it opens and ends, as written, and its text between the quotes.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **at** | number | required |
| **end** | number | required |
| **raw** | text | required |
| **text** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Verdict`** | type | What the guard says: nothing, a refusal, or a question for the user, each with the reason the agent is shown. (`{ kind: "allow" } \| { kind: "deny" \| "ask"; reason: string }`) | [guard.ts:21](../../../../packages/vibestack/src/guard.ts#L21) |
| **`Found`** | type | Where `found` is told the body of a command substitution lies, and whether it is in backticks. (function returning nothing) | [guard.ts:209](../../../../packages/vibestack/src/guard.ts#L209) |
| **`Lost`** | type | Whether a `cd` lost the directory: false, true where the guard cannot know it, or the directories it may be. (yes/no flag or list of text) | [guard.ts:821](../../../../packages/vibestack/src/guard.ts#L821) |
| **`Binding`** | type | The values a shell variable may hold, or how to work them out when they are the paths a command prints. (list of text or function returning `string[])`) | [guard.ts:827](../../../../packages/vibestack/src/guard.ts#L827) |
| **`Option`** | type | A value of a rule's options as the guard reads it: a string, a number, a name it could not resolve, a list or an object's keys in order. (`{ kind: "string" \| "number" \| "name"; value: string } \| { kind: "list"; items: Option[] } \| { kind: "object"; entries: [string, Option][] }`) | [guard.ts:1856](../../../../packages/vibestack/src/guard.ts#L1856) |
| **`LintTerms`** | type | `ReturnType<typeof lintTerms>` | [guard.ts:2122](../../../../packages/vibestack/src/guard.ts#L2122) |
| **`Severity`** | type | What a preset's rules say of a rule, as the guard can tell: held at error, turned off or to a warning, not set, or `unknown` where it cannot read the preset. ("error", "off", or "unknown") | [guard.ts:2202](../../../../packages/vibestack/src/guard.ts#L2202) |

## Behavior

### `isOwnedGenDir(parts, i, at)`

Whether `parts[i]` is a generated `gen/` directory owned by the tools, across TS and polyglot layouts.

*Takes `parts` (list of text), `i` (number), and `at` (function returning text); returns yes/no flag.*

Returns false if the entry for `i` in parts is not "gen" or `parts.slice(0, i).includes("fixtures")`, calls `at(i)`, and returns true when `OWNER_MANIFESTS.some((manifest) => fs.existsSync(path.join(dir, manifest)))` or `fs.existsSync(path.join(dir, "spec"))`, otherwise returns whether `i` exceeds 0 and the previous entry in the parts is "src" or the previous entry in the parts is "test" and `fs.existsSync(path.join(a…`.

*Source: [guard.ts:40–47](../../../../packages/vibestack/src/guard.ts#L40-L47)*

### `OWNED`

The directories and files the tools own: an edit there is undone by the next run, or makes a check pass that should not.

| test | what |
| :--- | :--- |
| (parts: string[], at: (i: number) => string) =>… | "gen/ is generated from the spec: change the sp… |
| (parts: string[]) => parts.includes(".spec-cach… | ".spec-cache/ is the tools' cache" |
| (parts: string[]) => parts.includes(".studio") | ".studio/ is Studio's state" |
| (parts: string[]) => parts.at(-1) === "lock.jso… | "spec/lock.json is written by pnpm check and pn… |
| (parts: string[]) => parts.at(-1) === "lemmascr… | "a lemmascript.json is ignored by the proof sta… |

*Source: [guard.ts:50–56](../../../../packages/vibestack/src/guard.ts#L50-L56)*

### `projectOf(file)`

The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.

*Takes `file` (text); returns optional text.*

- Sets the fallback to nothing (`undefined`).
- For let dir = path.dirname(file); ; dir = path.dirname(dir):
  - Returns the directory if `WORKSPACE_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`.
  - If `POLYGLOT_ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))`, updates the fallback to the directory.
  - Returns the fallback if `path.dirname(dir)` is the directory.

*Source: [guard.ts:77–84](../../../../packages/vibestack/src/guard.ts#L77-L84)*

### `statOf(file, follow?)`

A path's status, or undefined where there is none or it cannot be read: a path through a regular file, a directory it may not enter.

*Takes `file` (text) and optional `follow` (yes/no flag).*

- Tries to returns `follow ? fs.statSync(file, { throwIfNoEntry: false }) : fs.lstatSync(file, { throwIfNoEnt…`; if that fails, returns nothing (`undefined`).

*Source: [guard.ts:87–89](../../../../packages/vibestack/src/guard.ts#L87-L89)*

### `ownedReason(file)`

Why the tools own this file, if they do.

*Takes `file` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["ownedReason"])
    s2{"!OWNED_NAME.test(file)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["projectOf(file)"]
    s2 --> s4
    s5{"the root is missing?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Splits path.relative(root, file) on path.sep"]
    s5 --> s7
    s8{"the first item in the parts is .. or parts.…?"}
    s7 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10["Set at(i)"]
    s8 --> s10
    s11(["Return OWNED.find(({ test }) = test(parts,…"])
    s10 --> s11
```

- Returns nothing (`undefined`) if `!OWNED_NAME.test(file)`.
- Calls `projectOf(file)` (The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.).
- Returns nothing (`undefined`) if the root is missing.
- Splits `path.relative(root, file)` on path.sep.
- Returns nothing (`undefined`) if the first item in the parts is ".." or `parts.includes("node_modules")`.
- Helper **`at(i)`** — Builds a temporary path alongside the destination.
- Returns `OWNED.find(({ test }) => test(parts, at))?.what`.

*Source: [guard.ts:92–100](../../../../packages/vibestack/src/guard.ts#L92-L100)*

### `isNewDocument(file)`

Whether writing this file would add a Markdown document that is not spec, skill, prototype or fixture input.

*Takes `file` (text); returns yes/no flag.*

- Returns false if `!/\.mdx?$/i.test(file)` or `fs.existsSync(file)`.
- Calls `projectOf(file)` (The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.).
- Returns false if the root is missing.
- Splits `path.relative(root, file)` on path.sep.
- Returns `parts[0] !== ".." && !parts.slice(0, -1).some((part) => MARKDOWN_HOMES.has(part) || part.…`.

*Source: [guard.ts:103–109](../../../../packages/vibestack/src/guard.ts#L103-L109)*

### `endOfSingle(s, i)`

Where the single-quoted string opening at `i` closes.

*Takes `s` (text) and `i` (number); returns number.*

Calls `s.indexOf("'", i + 1)`, then returns whether the close is `-1 ? s.length : close`.

*Source: [guard.ts:112](../../../../packages/vibestack/src/guard.ts#L112)*

### `endOfLine(s, i)`

Where the line holding `i` ends.

*Takes `s` (text) and `i` (number); returns number.*

Calls `s.indexOf("\n", i)`, then returns whether the eol is `-1 ? s.length : eol`.

*Source: [guard.ts:115](../../../../packages/vibestack/src/guard.ts#L115)*

### `endOfBackticks(s, i)`

Where the backticks opening at `i` close, past escaped characters.

*Takes `s` (text) and `i` (number); returns number.*

- For let j = i + 1; j < s.length; j++:
  - When the entry for `j` in s is "\\":
    - Increments `j`.
  - Otherwise:
    - Returns `j` if the entry for `j` in s is "`".
- Returns the s' length.

*Source: [guard.ts:118–121](../../../../packages/vibestack/src/guard.ts#L118-L121)*

### `endOfDouble(s, i, found?)`

Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies.

*Takes `s` (text), `i` (number), and optional `found` (function returning nothing); returns number.*

- For let j = i + 1; j < s.length; j++:
  - When the entry for `j` in s is "\\":
    - Increments `j`.
  - Otherwise:
    - When the entry for `j` in s is '"':
      - Returns `j`.
    - Otherwise:
      - When the entry for `j` in s is "$" and the next entry in the s is "(":
        - Calls `endOfSubstitution(s, j + 1)` (Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.).
        - When `s[j + 2]` is not "(":
          - Calls `found?.(j + 2, close, false)`.
        - Otherwise:
          - If the found exists, calls `substitutions(s, j + 3, close - 1, found)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
        - Updates `j` to the close.
      - Otherwise:
        - When the entry for `j` in s is "`":
          - Calls `endOfBackticks(s, j)` (Where the backticks opening at `i` close, past escaped characters.).
          - Calls `found?.(j + 1, close, true)`.
          - Updates `j` to the close.
- Returns the s' length.

*Source: [guard.ts:124–140](../../../../packages/vibestack/src/guard.ts#L124-L140)*

### `skipQuoted(s, j)`

Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.

*Takes `s` (text) and `j` (number); returns optional number.*

```mermaid
flowchart TD
    s1(["skipQuoted"])
    s2["Set c"]
    s1 --> s2
    s3{"c is \\?"}
    s2 --> s3
    s4["Return j + 1"]
    s3 -- "Yes" --> s4
    s5{"c is '?"}
    s3 --> s5
    s6["endOfSingle(s, j)"]
    s5 -- "Yes" --> s6
    s7{"c is ''?"}
    s5 --> s7
    s8["endOfDouble(s, j)"]
    s7 -- "Yes" --> s8
    s9{"c is?"}
    s7 --> s9
    s10["endOfBackticks(s, j)"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Sets `c` to the entry for `j` in s.
- Returns `j + 1` if `c` is "\\".
- If `c` is "'", delegates to `endOfSingle(s, j)` (Where the single-quoted string opening at `i` closes.).
- If `c` is '"', delegates to `endOfDouble(s, j)` (Where the double-quoted string opening at `i` closes, past escaped characters, `$(…)` and backticks, telling `found` where the body of each command substitution it passes lies.).
- If `c` is "`", delegates to `endOfBackticks(s, j)` (Where the backticks opening at `i` close, past escaped characters.).
- Returns nothing (`undefined`).

*Source: [guard.ts:143–150](../../../../packages/vibestack/src/guard.ts#L143-L150)*

### `endOfBraces(s, i)`

Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.

*Takes `s` (text) and `i` (number); returns number.*

```mermaid
flowchart TD
    s1(["endOfBraces"])
    s2["Set depth"]
    s1 --> s2
    s3["For let j = i + 1; j s.length; j++"]
    s2 --> s3
    s4(["Return s.length"])
    s3 --> s4
```

- Sets the depth to 0.
- For let j = i + 1; j < s.length; j++:
  - Calls `skipQuoted(s, j)` (Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.).
  - When the skipped is present:
    - Updates `j` to the skipped.
    - Skips to the next iteration.
  - Sets `c` to the entry for `j` in s.
  - When `c` is "$" and the next entry in the s is "(":
    - Updates `j` to `endOfSubstitution(s, j + 1)`.
  - Otherwise:
    - When `c` is "{":
      - Increments the depth.
    - Otherwise:
      - Returns `j` if `c` is "}" and `--depth` is 0.
- Returns the s' length.

*Source: [guard.ts:153–164](../../../../packages/vibestack/src/guard.ts#L153-L164)*

### `endOfHeredoc(s, at, tag)`

Where the line after `at` that holds only `tag` ends: the end of a heredoc's body.

*Takes `s` (text), `at` (number), and `tag` (text); returns number.*

- For ; ; :
  - Calls `s.indexOf("\n", at)`.
  - Calls `s.slice(at, eol === -1 ? s.length : eol)`.
  - Returns whether the eol is `-1 ? s.length : eol` if `line.replace(/^\t+/, "")` is the tag or the eol is -1.
  - Updates the at to `eol + 1`.

*Source: [guard.ts:167–174](../../../../packages/vibestack/src/guard.ts#L167-L174)*

### `endOfSubstitution(s, i)`

Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.

*Takes `s` (text) and `i` (number); returns number.*

```mermaid
flowchart TD
    s1(["endOfSubstitution"])
    s2["Set depth"]
    s1 --> s2
    s3["Set heredocs"]
    s2 --> s3
    s4["Set cases"]
    s3 --> s4
    s5["For let j = i; j s.length; j++"]
    s4 --> s5
    s6(["Return s.length"])
    s5 --> s6
```

- Sets the depth to 0.
- Sets the heredocs to an empty list.
- Sets the cases to an empty list.
- For let j = i; j < s.length; j++:
  - Calls `skipQuoted(s, j)` (Where an escape or quoted span starting at `j` ends, or undefined when `s[j]` opens none.).
  - When the skipped is present:
    - Updates `j` to the skipped.
    - Skips to the next iteration.
  - Sets `c` to the entry for `j` in s.
  - Sets the starts to whether `j` exceeds `i` and `/[\s;&|()<>]/.test(s[j - 1]!)`.
  - When `c` is "#" and the starts exists:
    - Updates `j` to `endOfLine(s, j) - 1`.
  - Otherwise:
    - When the starts exists and `/^case\s/.test(s.slice(j, j + 5))`:
      - Appends the depth to the cases.
      - Updates `j += 3`.
    - Otherwise:
      - When the starts exists and `/^esac(?![\w-])/.test(s.slice(j, j + 5))`:
        - Calls `cases.pop()`.
        - Updates `j += 3`.
      - Otherwise:
        - When `c` is "(":
          - Increments the depth.
        - Otherwise:
          - When `c` is ")" and `cases.at(-1)` is not the depth and `--depth` is 0:
            - Returns `j`.
          - Otherwise:
            - When `s` starts with "<<<", j:
              - Updates `j += 2`.
            - Otherwise:
              - When `c === "<"` and `s[j + 1] === "<"`:
                - Calls `HEREDOC.exec(s.slice(j))`.
                - When the tag exists:
                  - Appends `tag[2]!` to the heredocs.
                  - Updates `j += tag[0].length - 1`.
              - Otherwise:
                - When `c` is "\n" and `heredocs.length`:
                  - Walks through each tag in `heredocs.splice(0)`:
                    - Updates `j` to `endOfHeredoc(s, j + 1, tag)`.
- Returns the s' length.

*Source: [guard.ts:183–206](../../../../packages/vibestack/src/guard.ts#L183-L206)*

### `substitutions(s, from, to, found, quotes?)`

Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.

*Takes `s` (text), `from` (number), `to` (number), `found` (`Found`), and optional `quotes` (yes/no flag).*

- For let j = from; j < to; j++:
  - Sets `c` to the entry for `j` in s.
  - When `c` is "\\":
    - Increments `j`.
  - Otherwise:
    - When the quotes exists and `c` is "'":
      - Updates `j` to `endOfSingle(s, j)`.
    - Otherwise:
      - When the quotes exists and `c` is '"':
        - Updates `j` to `endOfDouble(s, j, found)`.
      - Otherwise:
        - When `c` is "`":
          - Calls `endOfBackticks(s, j)` (Where the backticks opening at `i` close, past escaped characters.).
          - Calls `found(j + 1, close, true)`.
          - Updates `j` to the close.
        - Otherwise:
          - When `c` is "$" and the next entry in the s is "{":
            - Calls `endOfBraces(s, j)` (Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.).
            - Calls `substitutions(s, j + 2, close, found, quotes)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
            - Updates `j` to the close.
          - Otherwise:
            - When `c` is "$" or the quotes exists and `c === "<"` or `c === ">"` and the next entry in the s is "(":
              - Calls `endOfSubstitution(s, j + 1)` (Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.).
              - When `c` is "$" and `s[j + 2]` is "(":
                - Calls `substitutions(s, j + 3, close - 1, found, quotes)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
              - Otherwise:
                - Calls `found(j + 2, close, false)`.
              - Updates `j` to the close.

*Source: [guard.ts:216–231](../../../../packages/vibestack/src/guard.ts#L216-L231)*

### `unrun(words, at)`

The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`.

*Takes `words` (list of text) and `at` (number); returns optional number.*

```mermaid
flowchart TD
    s1(["unrun"])
    s2["Set runner"]
    s1 --> s2
    s3{"the runner is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set options(from)"]
    s3 --> s5
    s6["options(at + 1)"]
    s5 --> s6
    s7{"runner.sub?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9(["Return next words.length ? next : undefined"])
    s7 --> s9
```

- Sets the runner to `RUNNERS[words[at]!]!` when `Object.hasOwn(RUNNERS, words[at] ?? "")`, otherwise nothing (`undefined`).
- Returns nothing (`undefined`) if the runner is missing.
- Helper **`options(from)`:**
  - For ; words[from]?.startsWith("-") …; from++:
    - If `runner.values.includes(words[from]!)`, increments the from.
  - Returns whether the entry for the from in words is `"--" ? from + 1 : from`.
- Calls `options(at + 1)`.
- When `runner.sub`:
  - Returns nothing (`undefined`) if `!runner.sub.test(words[next] ?? "")`.
  - Updates the next to `options(next + 1)`.
- Returns whether the next is below `words.length ? next : undefined`.

*Source: [guard.ts:272–279](../../../../packages/vibestack/src/guard.ts#L272-L279)*

### `takesValue(option, values, letters)`

Whether a wrapper's option takes the next word as its value, read as getopt reads it: a long option it names, or a cluster of short ones whose first letter that takes a value is its last, since one before that takes the rest of the cluster (`-uroot`).

*Accepts props `option` (text), `values`, and `letters`; returns yes/no flag.*

If the option starts with "--", delegates to `values.has(option)`, finds the position in `[...option.slice(1)]` where `letters.includes(letter)`, and returns whether the first is not -1 and the first is `option.length - 2`.

*Source: [guard.ts:286–290](../../../../packages/vibestack/src/guard.ts#L286-L290)*

### `strip(words)`

A simple command as it runs, with what came off its front: a function header (`f() {`, `function f {`), leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `timeout 60`, package runners such as `uv run` and `npx`, keywords such as `then`, the number of `{` that open a group there and of `if`, `while` and `until` that open a compound command. `flock file -c script` is `sh -c script`.

*Takes `words` (list of text); returns `{ rest: string[]; header: boolean; braces: number; opens: number; }`.*

- Sets the at to 0.
- Sets the header to false.
- Sets the braces to 0.
- Sets the opens to 0.
- Sets the last to "".
- When the first item in the words is "function" and `words[1]` is not undefined:
  - Updates the header to true.
  - Updates the at to whether `words[1].endsWith("(){") ? 2 : words[2]` is `"()" ? 3 : 2`.
  - If `words[1].endsWith("(){")`, increments the braces.
- Otherwise:
  - When `FUNCTION_HEADER.test(words[0] ?? "")`:
    - Updates the header to true.
    - Updates the at to 1.
    - If `words[0]!.endsWith("{")`, increments the braces.
  - Otherwise:
    - When `FUNCTION_NAME.test(words[0] ?? "")` and `words[1]` is "()":
      - Updates the header to true.
      - Updates the at to 2.
- For ; ; :
  - When `/^[A-Za-z_]\w*=/.test(words[at] ?? "")`:
    - Increments the at.
    - Skips to the next iteration.
  - Calls `unrun(words, at)` (The words after a package runner that run a command, from `at`, or undefined where these words run none: `uv run --with x python` is `python`.).
  - When the run is present:
    - Updates the at to the run.
    - If the next entry in the words is "--" and `!words[at]!.startsWith("-")`, updates the words to `[...words.slice(0, at + 1), ...words.slice(at + 2)]`.
    - If `/^[^@]+@[^/]*$/.test(words[at]!)`, updates the words to `[...words.slice(0, at), words[at]!.replace(/@[^/]*$/, ""), …`.
    - Skips to the next iteration.
  - Gets the file name of `words[at] ?? ""`.
  - Sets the wrapper to `WRAPPERS[name]!` when `Object.hasOwn(WRAPPERS, name)`, otherwise nothing (`undefined`).
  - If the wrapper is missing, exits the loop.
  - Updates the last to the name.
  - If the name is "{", increments the braces.
  - If `/^(?:if|while|until)$/.test(name)`, increments the opens.
  - For at++; at < words.length; at++:
    - Sets the word to the entry for the at in words.
    - When `!(/^[A-Za-z_]\w*=/.test(word))`:
      - If the wrapper's options is missing or the word does not start with "-", exits the loop.
      - When the word is "--":
        - Increments the at.
        - Exits the loop.
      - If `takesValue(word, wrapper)`, increments the at.
  - Updates `at += wrapper.positional ?? 0`.
- Calls `words.slice(at)`.
- If the last is "flock" and `/^(?:-c|--command)$/.test(rest[0] ?? "")`, calls `rest.unshift("sh")`.
- If `rest[0]?.includes("/")`, updates `rest[0] = path.basename(rest[0])`.
- Returns `rest`, `header`, `braces`, and `opens`.

*Source: [guard.ts:302–344](../../../../packages/vibestack/src/guard.ts#L302-L344)*

### `simple(words)`

A simple command as it runs: a function header, leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `time -p`, and keywords such as `then` taken off, and a path verb (`/bin/rm`) by its name.

*Takes `words` (list of text); returns list of text.*

Returns `strip(words).rest`.

*Source: [guard.ts:347–349](../../../../packages/vibestack/src/guard.ts#L347-L349)*

### `topLevel(dir)`

The top of the git checkout a directory is in: the nearest directory at or above it holding `.git`.

*Takes `dir` (text); returns optional text.*

- For let at = dir; ; at = path.dirname(at):
  - Returns the at if `statOf(path.join(at, ".git"))`.
  - Returns nothing (`undefined`) if `path.dirname(at)` is the at.

*Source: [guard.ts:352–357](../../../../packages/vibestack/src/guard.ts#L352-L357)*

### `expandWord(word, dir, here?)`

A word as the shell expands it where it can be sure of the value: a leading `$PWD` or `$(pwd)` is the directory it runs in, a leading `~` or `$HOME` the home directory, `$TMPDIR` or `$(mktemp …)` the temporary directory, `$(git rev-parse --show-toplevel)` the top of the checkout and `$CLAUDE_PROJECT_DIR` or `$FACTORY_PROJECT_DIR` the project the host runs the hook for; where `dir` is only a guess (`here` false), what depends on it is left as it is.

*Takes `word` (text), `dir` (text), and optional `here` (yes/no flag); returns text.*

Returns `!here ? word .replace(/^(?:~|\$HOME|\$\{HOME\})(?=$|\/)/, () => os.homedir()) .replace(/^…`.

*Source: [guard.ts:365–373](../../../../packages/vibestack/src/guard.ts#L365-L373)*

### `resolveWord(dir, word)`

The file a word names, from the directory it is used in.

*Takes `dir` (text) and `word` (text).*

Resolves path from `dir` / `expandWord(word, dir)`.

*Source: [guard.ts:376](../../../../packages/vibestack/src/guard.ts#L376)*

### `valueLetters(values)`

The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.

*Takes `values` (list of text); returns text.*

Joins `values.filter((option) => /^-[a-zA-Z]$/.test(option)).map((option) => option[1])` with "".

*Source: [guard.ts:379](../../../../packages/vibestack/src/guard.ts#L379)*

### `clustered(word, letters)`

A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word.

*Takes `word` (text) and `letters` (text); returns optional `{ letter: string; attached: string; }`.*

Returns nothing (`undefined`) if `!/^-[^-]/.test(word)`, finds the position in `[...word.slice(1)]` where `letters.includes(letter)`, and returns whether `at === -1 ? undefined : { letter: word[at + 1]!, attached: word.slice(at + 2) }`.

*Source: [guard.ts:382–386](../../../../packages/vibestack/src/guard.ts#L382-L386)*

### `operands(args, values?)`

The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.

*Takes `args` (list of text) and optional `values` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["operands"])
    s2["Set out"]
    s1 --> s2
    s3["valueLetters(values)"]
    s2 --> s3
    s4["Set options"]
    s3 --> s4
    s5["For let at = 0; at args.length; at++"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to an empty list.
- Calls `valueLetters(values)` (The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.).
- Sets the options to true.
- For let at = 0; at < args.length; at++:
  - Sets the word to the entry for the at in args.
  - When the options exists and the word is "--":
    - Updates the options to false.
  - Otherwise:
    - When the options exists and the word starts with "-" and the word is not "-":
      - If `values.includes(word)` or `clustered(word, letters)?.attached` is "", increments the at.
    - Otherwise:
      - Appends the word to the out.
- Returns the out.

*Source: [guard.ts:389–400](../../../../packages/vibestack/src/guard.ts#L389-L400)*

### `optionValue(args, short, long, values?)`

The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`.

*Takes `args` (list of text), `short` (optional text), `long` (text), and optional `values` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["optionValue"])
    s2["valueLetters(short ? [...values, short] : val…"]
    s1 --> s2
    s3["For let at = 0; at args.length && args[at] …;…"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Calls `valueLetters(short ? [...values, short] : values)` (The short options of a list that take a value, as letters: `t` of `["-t", "--target-directory"]`.).
- For let at = 0; at < args.length && args[at] …; at++:
  - Sets the word to the entry for the at in args.
  - Returns the next entry in the arguments if the word is the long.
  - If the word starts with `${long}=`, delegates to `word.slice(long.length + 1)`.
  - Calls `clustered(word, letters)` (A cluster of short options read as getopt reads it: its first letter that takes a value (`-rt dir`, `-tdir`) and what follows that letter in the word.).
  - Returns whether `option.attached` or `args[at + 1]` if the short exists and the option's letter is `short[1]`.
  - If `values.includes(word)` or the option's attached is "", increments the at.
- Returns nothing (`undefined`).

*Source: [guard.ts:403–414](../../../../packages/vibestack/src/guard.ts#L403-L414)*

### `shellScript(words)`

The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`.

*Takes `words` (list of text); returns optional `{ script: string; args: string[]; }`.*

```mermaid
flowchart TD
    s1(["shellScript"])
    s2{"the first item in the words is eval?"}
    s1 --> s2
    s3["Return { script: words.slice(1).join( ), ar…"]
    s2 -- "Yes" --> s3
    s4{"!SHELLS.test(words[0] ?? )?"}
    s2 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set script"]
    s4 --> s6
    s7["For let at = 1; at words.length; at++"]
    s6 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- Returns `{ script: words.slice(1).join(" "), args: [] }` if the first item in the words is "eval".
- Returns nothing (`undefined`) if `!SHELLS.test(words[0] ?? "")`.
- Sets the script to false.
- For let at = 1; at < words.length; at++:
  - Sets the word to the entry for the at in words.
  - Returns whether the script exists and `words[at + 1] !== undefined ? { script: words[at + 1]!, args: words.slice(at + …` if the word is "--" or the word is "-".
  - Returns `script ? { script: word, args: words.slice(at + 1) } : undefined` if `!/^[-+]./.test(word)`.
  - When the word starts with "--":
    - If the word is "--rcfile" or the word is "--init-file", increments the at.
    - Skips to the next iteration.
  - If `word.slice(1).includes("c")`, updates the script to true.
  - If `/[oO]$/.test(word)`, increments the at.
- Returns nothing (`undefined`).

*Source: [guard.ts:420–433](../../../../packages/vibestack/src/guard.ts#L420-L433)*

### `readsScript(words)`

Whether a shell reads its script from stdin: `bash`, `sh -s` or `bash -e`, with neither `-c` nor a script file.

*Takes `words` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["readsScript"])
    s2{"!SHELLS.test(words[0] ?? )?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["For let at = 1; at words.length; at++"]
    s2 --> s4
    s5(["Return true"])
    s4 --> s5
```

- Returns false if `!SHELLS.test(words[0] ?? "")`.
- For let at = 1; at < words.length; at++:
  - Sets the word to the entry for the at in words.
  - Returns whether the next entry in the words is undefined if the word is "--" or the word is "-".
  - Returns false if `!/^[-+]./.test(word)`.
  - When the word starts with "--":
    - If the word is "--rcfile" or the word is "--init-file", increments the at.
    - Skips to the next iteration.
  - Returns false if `word.slice(1).includes("c")`.
  - Returns true if `word.slice(1).includes("s")`.
  - If `/[oO]$/.test(word)`, increments the at.
- Returns true.

*Source: [guard.ts:436–448](../../../../packages/vibestack/src/guard.ts#L436-L448)*

### `positional(script, args)`

A `sh -c` script with its positional parameters in place: `$1`, `${2}`, `"$@"`, `$@` and `$*` are the words after its `$0`.

*Takes `script` (text) and `args` (list of text); returns text.*

- Returns the script if the arguments' length is missing.
- Calls `args.slice(1)`.
- Helper **`escape(word)`** — Delegates to `word.replace(/[\\"$`]/g, "\\$&")`.
- Delegates to `script .replace(/"\$(?:@|\{@\})"/g, () => params.map((word) => `"${escape(word)}"`).joi…`.

*Source: [guard.ts:451–462](../../../../packages/vibestack/src/guard.ts#L451-L462)*

### `printed(words)`

What `echo` or `printf` prints for the shell it is piped into to run.

*Takes `words` (optional list of text); returns list of text.*

Returns whether `words?.[0]` is "echo" or `words?.[0]` is `"printf" ? [operands(words.slice(1)).join(" ")] :…`.

*Source: [guard.ts:465](../../../../packages/vibestack/src/guard.ts#L465)*

### `globPattern(pattern, flags?)`

A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself.

*Takes `pattern` (text) and optional `flags` (text); returns `RegExp`.*

```mermaid
flowchart TD
    s1(["globPattern"])
    s2["Set literal(c)"]
    s1 --> s2
    s3["Set out"]
    s2 --> s3
    s4["For let i = 0; i pattern.length; i++"]
    s3 --> s4
    s5(["Return new RegExp(^${out}$, flags)"])
    s4 --> s5
```

- Helper **`literal(c)`** — Delegates to `c.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&")`.
- Sets the out to "".
- For let i = 0; i < pattern.length; i++:
  - Sets `c` to the entry for `i` in pattern.
  - Sets the close to `pattern.indexOf("]", i + 2)` when `c` is "[", otherwise -1.
  - When `c` is "\\" and `i + 1` is below the pattern's length:
    - Updates `out += literal(pattern[++i]!)`.
  - Otherwise:
    - When `c` is "*":
      - Updates `out += "[^]*"`.
    - Otherwise:
      - When `c` is "?":
        - Updates `out += "[^]"`.
      - Otherwise:
        - When the close is not -1:
          - Updates `out += `[${pattern.slice(i + 1, close).replace(/^!/, "^").replaceA…`.
          - Updates `i` to the close.
        - Otherwise:
          - Updates `out += literal(c)`.
- Returns `new RegExp(`^${out}$`, flags)`.

*Source: [guard.ts:468–481](../../../../packages/vibestack/src/guard.ts#L468-L481)*

### `braceRange(body)`

The values of a brace range such as `1..3` or `a..c`, none when it is not one.

*Takes `body` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["braceRange"])
    s2["/^(-?\d+/[a-zA-Z])\.\.(-?\d+/[a-zA-Z])$/.exec…"]
    s1 --> s2
    s3{"the range is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["/\d/.test(range[1]!)"]
    s3 --> s5
    s6{"numeric !== /\d/.test(range[2]!)?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set from"]
    s6 --> s8
    s9["Set to"]
    s8 --> s9
    s10["Set step"]
    s9 --> s10
    s11["Set out"]
    s10 --> s11
    s12["For let at = from; out.length 256; at += step"]
    s11 --> s12
    s13(["Return out"])
    s12 --> s13
```

- Calls `/^(-?\d+|[a-zA-Z])\.\.(-?\d+|[a-zA-Z])$/.exec(body)`.
- Returns nothing (`undefined`) if the range is missing.
- Calls `/\d/.test(range[1]!)`.
- Returns nothing (`undefined`) if `numeric !== /\d/.test(range[2]!)`.
- Sets the from to `Number(range[1])` when the numeric exists, otherwise `range[1]!.charCodeAt(0)`.
- Sets the to to `Number(range[2])` when the numeric exists, otherwise `range[2]!.charCodeAt(0)`.
- Sets the step to 1 when the from is at most the to, otherwise -1.
- Sets the out to an empty list.
- For let at = from; out.length < 256; at += step:
  - Appends `numeric ? String(at) : String.fromCharCode(at)` to the out.
  - If the at is the to, exits the loop.
- Returns the out.

*Source: [guard.ts:484–493](../../../../packages/vibestack/src/guard.ts#L484-L493)*

### `expandBraces(word)`

A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.

*Takes `word` (text); returns list of text.*

- For let i = 0; i < word.length; i++:
  - When the entry for `i` in word is "\\":
    - Increments `i`.
    - Skips to the next iteration.
  - When `!(word[i] !== "{" || word[i - 1] === "$")`:
    - Sets the depth to 0.
    - Sets the close to -1.
    - Sets the commas to an empty list.
    - For let j = i; j < word.length && close === …; j++:
      - When the entry for `j` in word is "\\":
        - Increments `j`.
      - Otherwise:
        - When the entry for `j` in word is "{":
          - Increments the depth.
        - Otherwise:
          - When the entry for `j` in word is "}" and `--depth` is 0:
            - Updates the close to `j`.
          - Otherwise:
            - If the entry for `j` in word is "," and the depth is 1, appends `j` to the commas.
    - Returns `[word]` if the close is -1.
    - Calls `braceRange(word.slice(i + 1, close))` (The values of a brace range such as `1..3` or `a..c`, none when it is not one.).
    - If `commas.length`, updates the parts to `[i, ...commas].map((from, n) => word.slice(from + 1, [...co…`.
    - When the parts exists:
      - Calls `word.slice(0, i)`.
      - Calls `word.slice(close + 1)`.
      - Delegates to `parts.flatMap((part) => expandBraces(before + part + after)).slice(0, 1024)`.
- Returns `[word]`.

*Source: [guard.ts:496–516](../../../../packages/vibestack/src/guard.ts#L496-L516)*

### `expandGlob(dir, word)`

The paths a word names once the shell expands its braces and glob, from the directory it is used in: the word itself when it has none or matches nothing.

*Takes `dir` (text) and `word` (text); returns list of text.*

Calls `expandBraces(word)` (A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.), then returns `words.length > 1 ? words.flatMap((one) => expandGlob(dir, one)) : globbed(dir, word)`.

*Source: [guard.ts:519–522](../../../../packages/vibestack/src/guard.ts#L519-L522)*

### `globbed(dir, word)`

The paths a word names once the shell expands its glob: the word itself when it has none or matches nothing.

*Takes `dir` (text) and `word` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["globbed"])
    s2{"!/[*?[]/.test(word)?"}
    s1 --> s2
    s3["Return [word]"]
    s2 -- "Yes" --> s3
    s4["Set join(prefix, name)"]
    s2 --> s4
    s5["Set found"]
    s4 --> s5
    s6["For each part in word.split(/).filter(Boolean)"]
    s5 --> s6
    s7(["Return found.length ? found : [word]"])
    s6 --> s7
```

- Returns `[word]` if `!/[*?[]/.test(word)`.
- Helper **`join(prefix, name)`** — Returns whether the prefix is "" or `prefix.endsWith("/") ? prefix + name : `${prefix}/${name}``.
- Sets the found to `[word.startsWith("/") ? "/" : ""]`.
- Walks through each part in `word.split("/").filter(Boolean)`:
  - When `!/[*?[]/.test(part)`:
    - Updates the found to `found.map((prefix) => join(prefix, part))`.
    - Skips to the next iteration.
  - Calls `globPattern(part)` (A `find -name` pattern or a glob as a regular expression: `*`, `?` and brackets, every other character itself.).
  - Updates the found to `found.flatMap((prefix) => { let names: string[]; try { name…`.
- Returns `found.length ? found : [word]`.

*Source: [guard.ts:525–539](../../../../packages/vibestack/src/guard.ts#L525-L539)*

### `findPaths(words, dir, owned?)`

The files and directories a `find` acts on, as it prints them: what lies under each start path, kept by its `-name` and `-path` tests (all of those between two `-o`, by any such group), its `-type` and depth tests and outside what a `-prune` before an `-o` cuts off (a test `-prune` ends with no `-o` after it keeps what it matches); any other test is taken to keep everything. Ignored files are left out but for those the tools own, which `owned` asks for.

*Takes `words` (list of text), `dir` (text), and optional `owned` (yes/no flag); returns list of text.*

```mermaid
flowchart TD
    s1(["findPaths"])
    s2["Set at"]
    s1 --> s2
    s3["For /^-(?:[HLP]/O\d/D)$/.test(words[at] ?? )"]
    s2 --> s3
    s4["Set roots"]
    s3 --> s4
    s5["For ; at words.length && !/^[-!(]…; at++"]
    s4 --> s5
    s6["words.slice(at)"]
    s5 --> s6
    s7["Finds the index in tests ((word) = /^-(?:dele…"]
    s6 --> s7
    s8["Set filters"]
    s7 --> s8
    s9["Set branches"]
    s8 --> s9
    s10["Set drops"]
    s9 --> s10
    s11["Set prunes"]
    s10 --> s11
    s12["Set type"]
    s11 --> s12
    s13["Set minimum"]
    s12 --> s13
    s14["Set maximum"]
    s13 --> s14
    s15["For let j = 0; j filters.length; j++"]
    s14 --> s15
    s16["Filters branches ((branch) = branch.length)"]
    s15 --> s16
    s17["(roots.length ? roots : [.]).flatMap((root) =…"]
    s16 --> s17
```

- Sets the at to 1.
- While `/^-(?:[HLP]|O\d|D)$/.test(words[at] ?? "")`:
  - Updates `at += words[at] === "-D" ? 2 : 1`.
- Sets the roots to an empty list.
- For ; at < words.length && !/^[-!(]…; at++:
  - Appends `words[at]!` to the roots.
- Calls `words.slice(at)`.
- Finds the position in the tests where `/^-(?:delete|exec|execdir|ok|okdir)$/.test(word)`.
- Sets the filters to the tests when the action is -1, otherwise `tests.slice(0, action)`.
- Sets the branches to `[[]]`.
- Sets the drops to an empty list.
- Sets the prunes to an empty list.
- Sets the type to nothing (`undefined`).
- Sets the minimum to 0.
- Sets the maximum to `Infinity`.
- For let j = 0; j < filters.length; j++:
  - Sets the word to the entry for `j` in filters.
  - Sets the value to the next entry in the filters.
  - Sets the negated to filters[j - 1] === "!" || filters[j - 1] === "-not.
  - Calls `/^-(i?)(name|path|wholename)$/.exec(word)`.
  - When `/^-o(?:r)?$/.test(word)`:
    - Appends an empty list to the branches.
    - Skips to the next iteration.
  - When the value is present:
    - When the kind exists:
      - Appends an object containing `whole` and `pattern` to `(filters[j + 2] === "-prune" && /^-o(?:r)?$/.test(filters[j + 3] ?? "") ? prunes : negated ? drops : branches.at(-1)!)`.
    - Otherwise:
      - When the word is "-type":
        - Updates the type to `negated ? undefined : value`.
      - Otherwise:
        - When the word is "-mindepth":
          - Updates the minimum to whether `Number(value)` or `0`.
        - Otherwise:
          - When the word is "-maxdepth":
            - Updates the maximum to whether `Number(value)` is at least `0 ? Number(value) : Infinity`.
          - Otherwise:
            - Skips to the next iteration.
    - Increments `j`.
- Filters the branches to items where `branch.length`.
- Delegates to `(roots.length ? roots : ["."]).flatMap((root) => { const start = resolveWord(dir, root)…`.

*Source: [guard.ts:550–593](../../../../packages/vibestack/src/guard.ts#L550-L593)*

### `lsFiles(args, dir)`

The paths `git ls-files` lists from a directory, as git lists them past its own pathspec rules and from where it runs; none when git cannot.

*Takes `args` (list of text) and `dir` (text); returns list of text.*

- Calls `gitArgs(args, dir)` (git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.).
- Calls `rest.slice(1)`.
- Filters the options to items where `LS_FILES_SELECTION.test(word)`.
- Calls `operands(options, ["-x", "-X", "--exclude", "--exclude-from", "--exclude-per-directory"…` (The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.).
- Tries to transforms each item of `execFileSync("git", ["-C", base, "ls-files", "-z", ...selection, "--", ...pathspecs], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000, maxBuffer: 64 << 20 })
      .split("\0").filter(Boolean)`; if that fails, returns an empty list.

*Source: [guard.ts:602–613](../../../../packages/vibestack/src/guard.ts#L602-L613)*

### `grepExpression(pattern, kind, flags)`

A grep or rg pattern as a regular expression that matches what it matches: basic (`grep`), extended (`-E`, `rg`, `-P`) or fixed (`-F`); undefined for one the guard cannot be sure it reads the same way, such as a character class or a GNU escape.

*Takes `pattern` (text), `kind` ("basic", "extended", "perl", or "fixed"), and `flags` (text); returns optional `RegExp`.*

```mermaid
flowchart TD
    s1(["grepExpression"])
    s2{"the kind is fixed?"}
    s1 --> s2
    s3["Return new RegExp(pattern.replace(/[$()*+.?…"]
    s2 -- "Yes" --> s3
    s4["Set out"]
    s2 --> s4
    s5["For let i = 0; i pattern.length; i++"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
```

- Returns `new RegExp(pattern.replace(/[$()*+.?[\\\]^{|}/-]/g, "\\$&"), flags)` if the kind is "fixed".
- Sets the out to "".
- For let i = 0; i < pattern.length; i++:
  - Sets `c` to the entry for `i` in pattern.
  - When `c` is "\\":
    - Sets the next to pattern[++i] ?? ".
    - When `/[.*[\]^$\\/-]/.test(next)`:
      - Updates `out += `\\${next}``.
    - Otherwise:
      - When the kind is "basic" and `/[(){}]/.test(next)`:
        - Updates `out += next`.
      - Otherwise:
        - When the kind is not "basic" and `/[(){}+?|]/.test(next)`:
          - Updates `out += `\\${next}``.
        - Otherwise:
          - When the kind is "perl" and `/[dwsbDWSB]/.test(next)`:
            - Updates `out += `\\${next}``.
          - Otherwise:
            - Returns nothing (`undefined`).
  - Otherwise:
    - When `c` is "[":
      - Calls `pattern.indexOf("]", i + (pattern[i + 1] === "^" ? 3 : 2))`.
      - Calls `pattern.slice(i, close + 1)`.
      - Returns nothing (`undefined`) if the close is -1 or `/\[:|\\/.test(body.slice(1))`.
      - Updates `out += body`.
      - Updates `i` to the close.
    - Otherwise:
      - When the kind is "basic" and `/[+?|(){}]/.test(c)`:
        - Updates `out += `\\${c}``.
      - Otherwise:
        - When the kind is "basic" and `c` is "*" and the out is "" or the out is "^":
          - Updates `out += "\\*"`.
        - Otherwise:
          - Updates `out += c`.
- Tries to returns `new RegExp(out, flags)`; if that fails, returns nothing (`undefined`).

*Source: [guard.ts:623–646](../../../../packages/vibestack/src/guard.ts#L623-L646)*

### `grepTest([verb, ...args])`

The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate.

*Takes `[verb, ...args]` (list of text); returns optional function returning `boolean)`.*

- Sets the patterns to an empty list.
- Sets the letters to `new Set<string>()`.
- Sets the longs to `new Set<string>()`.
- Sets the value letters to "efmABCgtM".
- Sets the given to false.
- For let at = 0; at < args.length; at++:
  - Sets the word to the entry for the at in args.
  - If the word is "--", exits the loop.
  - When the word is "-e" or the word is "--regexp":
    - Appends args[++at] ?? " to the patterns.
    - Updates the given to true.
  - Otherwise:
    - When the word starts with "--regexp=":
      - Appends `word.slice(9)` to the patterns.
      - Updates the given to true.
    - Otherwise:
      - When the word is "-f" or the word starts with "--file":
        - Returns nothing (`undefined`).
      - Otherwise:
        - When `/^--[\w-]+$/.test(word)`:
          - Adds the word to the longs.
          - If `GREP_VALUES.includes(word)`, increments the at.
        - Otherwise:
          - When `/^-[a-zA-Z]+$/.test(word)`:
            - Finds the position in `[...word.slice(1)]` where `valueLetters.includes(letter)`.
            - Returns nothing (`undefined`) if the value is not -1 and the value is not `word.length - 2`.
            - Walks through each letter in `word.slice(1)`:
              - Adds the letter to the letters.
            - When the value is not -1:
              - When `word.at(-1)` is "e":
                - Appends args[at + 1] ?? " to the patterns.
                - Updates the given to true.
              - Otherwise:
                - Returns nothing (`undefined`) if `word.at(-1)` is "f".
              - Increments the at.
- If the given is missing, appends operands(args, GREP_VALUES)[0] ?? " to the patterns.
- Helper **`has(letter, long)`** — Returns whether the letters already contains the letter or the longs already contains the long.
- Returns nothing (`undefined`) if `has("o", "--only-matching")` or `has("n", "--line-number")` or `has("b", "--byte-offset")` or the longs already contains "--pcre2".
- Sets the kind to "fixed" when `has("F", "--fixed-strings")`, otherwise whether `has("P", "--perl-regexp")` or the verb is `"rg" …`.
- Sets the insensitive to whether `has("i", "--ignore-case")` or `(verb` is `"rg" && has("S", "--smart-case") && patterns…`.
- Transforms each item of the patterns.
- Returns nothing (`undefined`) if `expressions.some((expression) => expression === undefined)`.
- Calls `has("x", "--line-regexp")`.
- Calls `has("w", "--word-regexp")`.
- Calls `has("v", "--invert-match")`.
- Transforms each item of the expressions.
- Returns `(line) => tests.some((test) => test.test(line)) !== invert`.

*Source: [guard.ts:649–677](../../../../packages/vibestack/src/guard.ts#L649-L677)*

### `filtering(words)`

What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them.

*Takes `words` (list of text); returns optional function returning `Printed)`.*

```mermaid
flowchart TD
    s1(["filtering"])
    s2["Set [verb = , ...args]"]
    s1 --> s2
    s3["Set maybe(fed)"]
    s2 --> s3
    s4{"the verb is grep or the verb is rg?"}
    s3 --> s4
    s5["Checks whether any item in args matches ((w…"]
    s4 -- "Yes" --> s5
    s6{"the verb is head or the verb is tail?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the verb is sort?"}
    s6 --> s8
    s9["Return operands(args, [-k, -t, -o, -S, -T, …"]
    s8 -- "Yes" --> s9
    s10{"the verb is tac?"}
    s8 --> s10
    s11["Return operands(args).length ? undefined : …"]
    s10 -- "Yes" --> s11
    s12{"the verb is uniq or the verb is cat?"}
    s10 --> s12
    s13["Return operands(args).length ? undefined : …"]
    s12 -- "Yes" --> s13
    s14{"the verb is sed?"}
    s12 --> s14
    s15["Return args.some(inPlace) // operands(args,…"]
    s14 -- "Yes" --> s15
    s16{"/^[gm]?awk$/.test(verb)?"}
    s14 --> s16
    s17["Return operands(args, [-v, -f, -F, --assign…"]
    s16 -- "Yes" --> s17
    s18{"the verb is cut?"}
    s16 --> s18
    s19["Return operands(args, [-b, -c, -f, -d, --by…"]
    s18 -- "Yes" --> s19
    s20{"the verb is tr?"}
    s18 --> s20
    s21["Return maybe"]
    s20 -- "Yes" --> s21
    s22(["Return undefined"])
    s20 --> s22
```

- Sets `[verb = "", ...args]` to the words.
- Helper **`maybe(fed)`** — Returns an object containing `ordered` and `maybe`.
- When the verb is "grep" or the verb is "rg":
  - Checks whether any item in the arguments satisfies `/^-[a-zA-Z]*[ef]$/.test(word)` or `/^--(?:regexp|fi…`.
  - Returns nothing (`undefined`) if `args.some((word) => /^-[a-zA-Z]*[lLc]/.test(word) || /^--(?:files|count)/.test(word))` or `operands(args, GREP_VALUES).length` exceeds `(given ? 0 : …`.
  - Calls `grepTest(words)` (The test a grep or rg piped into applies to each line, with its `-v`, `-i`, `-x` and `-w`; undefined where the guard cannot read it: patterns from a file, `-o`, `-n` or a pattern it cannot translate.).
  - Returns `test ? (fed) => ({ ...fed, lines: fed.lines.filter(test) }) : maybe`.
- When the verb is "head" or the verb is "tail":
  - Returns nothing (`undefined`) if `operands(args, ["-n", "-c", "--lines", "--bytes"]).length`.
  - Checks whether any item in the arguments satisfies `/^-[a-zA-Z]*c/.test(word)` or `word.startsWith("--b…`.
  - Sets the count to `optionValue(args, "-n", "--lines", ["-c", "--bytes"])` (falling back to `args.find((word) => /^-\d+…`).
  - Helper **`take(lines)`** — Returns whether `/^\d+$/.test(count) ? (verb` is `"head" ? lines.slice(0, Number(count)) : Number(count) ? …`.
  - Sets the lines to `take(fed.lines)` when `fed.ordered` and the bytes is missing, otherwise nothing (`undefined`).
  - Returns `lines ? { ...fed, lines } : maybe(fed)`.
- Returns `operands(args, ["-k", "-t", "-o", "-S", "-T", "--key", "--field-separator", "--output"]).…` if the verb is "sort".
- Returns `operands(args).length ? undefined : (fed) => ({ ...fed, lines: [...fed.lines].reverse() })` if the verb is "tac".
- Returns `operands(args).length ? undefined : (fed) => fed` if the verb is "uniq" or the verb is "cat".
- Returns whether `args.some(inPlace)` or `operands(args, ["-e", "-f", "--expression", "--file"]).length` exceeds `(ar…` if the verb is "sed".
- Returns whether `operands(args, ["-v", "-f", "-F", "--assign", "--file", "--field-separator"]).length` exceeds `(a…` if `/^[gm]?awk$/.test(verb)`.
- Returns `operands(args, ["-b", "-c", "-f", "-d", "--bytes", "--characters", "--fields", "--delimit…` if the verb is "cut".
- Returns the maybe when the verb is "tr", otherwise returns nothing (`undefined`).

*Source: [guard.ts:685–710](../../../../packages/vibestack/src/guard.ts#L685-L710)*

### `printedLines(segment, depth?)`

The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints.

*Takes `segment` (optional `Segment`) and optional `depth` (number); returns `Printed`.*

```mermaid
flowchart TD
    s1(["printedLines"])
    s2["Set none"]
    s1 --> s2
    s3{"the segment is missing or the depth exceeds…?"}
    s2 --> s3
    s4["Return none"]
    s3 -- "Yes" --> s4
    s5["Set { words, dir }"]
    s3 --> s5
    s6["Set [verb, ...args]"]
    s5 --> s6
    s7["filtering(words)"]
    s6 --> s7
    s8{"the filter exists?"}
    s7 --> s8
    s9["filter(printedLines(segment.feeder, depth +…"]
    s8 -- "Yes" --> s9
    s10{"the verb is echo?"}
    s8 --> s10
    s11["Return { lines: operands(args), ordered: tr…"]
    s10 -- "Yes" --> s11
    s12{"the verb is ls?"}
    s10 --> s12
    s13["Return { lines: operands(args), ordered: fa…"]
    s12 -- "Yes" --> s13
    s14{"the verb is printf?"}
    s12 --> s14
    s15["Return { lines: operands(args).slice(1), or…"]
    s14 -- "Yes" --> s15
    s16{"the verb is find?"}
    s14 --> s16
    s17["Return { lines: findPaths(words, dir, true)…"]
    s16 -- "Yes" --> s17
    s18{"the verb is git?"}
    s16 --> s18
    s19["Return gitArgs(args, dir).rest[0] === ls-fi…"]
    s18 -- "Yes" --> s19
    s20{"the verb is grep or the verb is rg and args…?"}
    s18 --> s20
    s21["Checks whether any item in args matches ((w…"]
    s20 -- "Yes" --> s21
    s22(["Return none"])
    s20 --> s22
```

- Sets the none to `{ lines: [], ordered: false, maybe: false }`.
- Returns the none if the segment is missing or the depth exceeds 16.
- Sets `{ words, dir }` to the segment.
- Sets `[verb, ...args]` to the words.
- Calls `filtering(words)` (What a command that reads the lines piped into it and prints some of them does to them, undefined for one that is not such a filter: grep and rg keep the lines their pattern matches, head and tail the first or last of git's ordered list, sort, uniq, tac and cat all of them; a sed, awk, cut or tr, or a grep pattern or head of a list the guard cannot read, may pass on any of them.).
- If the filter exists, delegates to `filter(printedLines(segment.feeder, depth + 1))`.
- Returns an object containing `lines`, `ordered`, and `maybe` if the verb is "echo".
- Returns an object containing `lines`, `ordered`, and `maybe` if the verb is "ls".
- Returns an object containing `lines`, `ordered`, and `maybe` if the verb is "printf".
- Returns an object containing `lines`, `dir`, `ordered`, and `maybe` if the verb is "find".
- Returns whether `gitArgs(args, dir).rest[0]` is `"ls-files" ? { lines: lsFiles(args, dir), ordered: true, m…` if the verb is "git".
- When the verb is "grep" or the verb is "rg" and `args.some((word) => /^-[a-zA-Z]*[lL]/.test(word) || word === "--files-with-matches")`:
  - Checks whether any item in the arguments satisfies `/^-[a-zA-Z]*[ef]$/.test(word)` or `/^--(?:regexp|fi…`.
  - Returns an object containing `lines`, `ordered`, and `maybe`.
- Returns the none.

*Source: [guard.ts:719–736](../../../../packages/vibestack/src/guard.ts#L719-L736)*

### `produced(segment)`

The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on.

*Takes `segment` (optional `Segment`); returns list of text.*

- Calls `printedLines(segment)` (The lines a command prints for the next one in its pipe: `echo`, `printf`, `ls`, `git ls-files`, `grep -l` and `find`, and through a filter such as `grep` or `head` what it passes on of what the command piped into it prints.).
- When the maybe exists:
  - Walks through each line in the lines:
    - Calls `passedMaybe.add(resolveWord(segment!.dir, line))`.
- Returns the lines.

*Source: [guard.ts:739–743](../../../../packages/vibestack/src/guard.ts#L739-L743)*

### `ownedUnder(dir)`

The ignored files under a directory that the tools own, as git lists them: it stops at an ignored directory, so only those that may be owned (`gen/`, `.spec-cache/`, `.studio/`) are opened, the directory itself when git lists it as `./` because it lies in one; none outside git.

*Takes `dir` (text); returns list of text.*

- Returns an empty list if `!statOf(dir, true)?.isDirectory()`.
- Sets the listed to nothing (`undefined`).
- Tries to updates the listed to `execFileSync("git", ["-C", dir, "ls-files", "-z", "--others…`; if that fails, returns an empty list.
- Filters `listed.filter((entry) => OWNED_NAME.test(entry.replace(/\/$/, "")) || OWNED_NAME.test(entry) || (entry === "./" && OWNED_NAME.test(dir)))
    .flatMap((entry) => entry.endsWith("/") ? walk(entry === "./" ? dir : path.join(dir, entry)) : [path.join(dir, entry)])` to items where `ownedReason(file)`.

*Source: [guard.ts:750–761](../../../../packages/vibestack/src/guard.ts#L750-L761)*

### `xargs(words, feeder, dir)`

The command `xargs` runs, with the paths the command piped into it prints in place of its replace string or after its words.

*Takes `words` (list of text), `feeder` (optional `Segment`), and `dir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["xargs"])
    s2["Set at"]
    s1 --> s2
    s3["Set replace"]
    s2 --> s3
    s4["For ; words[at]?.startsWith(-); at++"]
    s3 --> s4
    s5["Set run"]
    s4 --> s5
    s6{"the feeder is missing or !touches(replace ?…?"}
    s5 --> s6
    s7["Return run"]
    s6 -- "Yes" --> s7
    s8["produced(feeder)"]
    s6 --> s8
    s9{"the given's length is missing?"}
    s8 --> s9
    s10["Return run"]
    s9 -- "Yes" --> s10
    s11{"the replace is missing?"}
    s9 --> s11
    s12["Return [...run, ...given]"]
    s11 -- "Yes" --> s12
    s13["run.flatMap((word) = word.includes(replace) ?…"]
    s11 --> s13
```

- Sets the at to 1.
- Sets the replace to nothing (`undefined`).
- For ; words[at]?.startsWith("-"); at++:
  - Sets the word to the entry for the at in words.
  - When the word is "--":
    - Increments the at.
    - Exits the loop.
  - When `/^-[IJ]$/.test(word)`:
    - Updates the replace to the next entry in the words.
  - Otherwise:
    - When `/^-[IJ]./.test(word)`:
      - Updates the replace to `word.slice(2)`.
    - Otherwise:
      - When the word is "-i" or the word is "--replace":
        - Updates the replace to "{}".
      - Otherwise:
        - If `/^-i./.test(word)` or the word starts with "--replace=", updates the replace to `word.startsWith("--") ? word.slice(10) : word.slice(2)`.
  - If `XARGS_VALUES.includes(word)`, increments the at.
- Sets the run to `strip(words.slice(at)).rest`.
- Returns the run if the feeder is missing or `!touches(replace ? run.map((word) => word.replaceAll(replace, SENTINEL)) : [...run, SENTINEL], dir)`.
- Calls `produced(feeder)` (The paths a command prints for the next one in its pipe to read, each from where it runs, noting those a filter only may have passed on.).
- Returns the run if the given's length is missing.
- Returns `[...run, ...given]` if the replace is missing.
- Delegates to `run.flatMap((word) => word.includes(replace) ? given.map((file) => word.replaceAll(repl…`.

*Source: [guard.ts:767–784](../../../../packages/vibestack/src/guard.ts#L767-L784)*

### `findRuns(words, dir)`

What `find` runs on the files it acts on: an `rm` for `-delete`, and each `-exec` or `-ok` command with `{}` in place, once for each file when it ends in `;`.

*Takes `words` (list of text) and `dir` (text); returns list of list of text.*

```mermaid
flowchart TD
    s1(["findRuns"])
    s2{"!words.some((word) = /^-(?:delete/exec/exec…?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set runs"]
    s2 --> s4
    s5["Set paths"]
    s4 --> s5
    s6["For let at = 0; at words.length; at++"]
    s5 --> s6
    s7(["Return runs"])
    s6 --> s7
```

- Returns an empty list if `!words.some((word) => /^-(?:delete|exec|execdir|ok|okdir)$/.test(word))`.
- Sets the runs to `[["rm", "--", ...findPaths(words, dir)]]` when `words.includes("-delete")`, otherwise an empty list.
- Sets the paths to nothing (`undefined`).
- For let at = 0; at < words.length; at++:
  - When `/^-(?:exec|execdir|ok|okdir)$/.test(words[at]!)`:
    - Sets the end to `at + 1`.
    - While the end is below the words' length and the entry for the end in words is not ";" and the entry for the end in words is not `…`:
      - Increments the end.
    - Sets the run to `strip(words.slice(at + 1, end)).rest`.
    - Updates the at to the end.
    - When `!run.some((word) => word.includes("{}"))` or `!touches(run.map((word) => word.replaceAll("{}", SENTINEL)), dir)`:
      - Appends the run to the runs.
      - Skips to the next iteration.
    - Updates `paths ??= findPaths(words, dir, true)`.
    - When the entry for the end in words is "+" or `run.every((word) => !word.includes("{}") || word === "{}")`:
      - Appends `run.flatMap((word) => word.includes("{}") ? paths!.map((fil…` to the runs.
    - Otherwise:
      - Appends `...paths.map((file) => run.map((word) => word.replaceAll("{…` to the runs.
- Returns the runs.

*Source: [guard.ts:787–803](../../../../packages/vibestack/src/guard.ts#L787-L803)*

### `runsOf(words, feeder, dir)`

The commands a segment runs: its own words, `xargs`'s command with the piped paths, and what `find` runs on what it finds.

*Takes `words` (list of text), `feeder` (optional `Segment`), and `dir` (text); returns list of list of text.*

Returns `[xargs(words, feeder, dir)]` if the first item in the words is "xargs", then returns `[words, ...findRuns(words, dir)]` when the first item in the words is "find", otherwise returns `[words]`.

*Source: [guard.ts:806–810](../../../../packages/vibestack/src/guard.ts#L806-L810)*

### `moved([verb, ...args], place)`

The directory after a `cd`, `pushd` or `popd`, `lost` when it went where the guard cannot know, or the directories it may be in when its target is a variable the guard knows the values of; undefined when the command does not move.

*Takes `[verb, ...args]` (list of text) and `place` (`Place`); returns optional `{ dir: string; lost: Lost; }`.*

```mermaid
flowchart TD
    s1(["moved"])
    s2["Set unknown"]
    s1 --> s2
    s3{"the verb is popd?"}
    s2 --> s3
    s4["Return args.length ? unknown : place.stack.…"]
    s3 -- "Yes" --> s4
    s5{"the verb is neither cd nor pushd?"}
    s3 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set at"]
    s5 --> s7
    s8["For /^-[LPe@n]+$/.test(args[at] ?? )"]
    s7 --> s8
    s9{"the entry for the at in args is --?"}
    s8 --> s9
    s10["Increments at"]
    s9 -- "Yes" --> s10
    s11["Set target"]
    s9 --> s11
    s12{"the verb is pushd?"}
    s11 --> s12
    s13["Appends { dir: place.dir, lost: place.lost …"]
    s12 -- "Yes" --> s13
    s14{"the target is -?"}
    s12 --> s14
    s15["Return place.old === undefined ? undefined …"]
    s14 -- "Yes" --> s15
    s16["Set known"]
    s14 --> s16
    s17["Maps each item of (target === undefined ? [os…"]
    s16 --> s17
    s18{"values.some((value) = /[$]/.test(value))?"}
    s17 --> s18
    s19["Return unknown"]
    s18 -- "Yes" --> s19
    s20{"the place's lost is true and values.some((v…?"}
    s18 --> s20
    s21["Return values.length === 1 ? { dir: path.re…"]
    s20 -- "Yes" --> s21
    s22["Set from"]
    s20 --> s22
    s23["Set dirs"]
    s22 --> s23
    s24{"the dirs' length is 1?"}
    s23 --> s24
    s25["Return { dir: dirs[0]!, lost: false }"]
    s24 -- "Yes" --> s25
```

- Sets the unknown to `{ dir: place.dir, lost: true }`.
- Returns `args.length ? unknown : place.stack.pop()` if the verb is "popd".
- Returns nothing (`undefined`) if the verb is neither "cd" nor "pushd".
- Sets the at to 0.
- While `/^-[LPe@n]+$/.test(args[at] ?? "")`:
  - Returns nothing (`undefined`) if the verb is "pushd" and `args[at]!.includes("n")`.
  - Increments the at.
- If the entry for the at in args is "--", increments the at.
- Sets the target to the entry for the at in args.
- When the verb is "pushd":
  - Appends `{ dir: place.dir, lost: place.lost }` to the place's stack.
  - Returns the unknown if the target is missing or `/^[+-]\d+$/.test(target)`.
- Returns whether the place's old is `undefined ? undefined : { dir: place.old, lost: place.oldLost ?? false }` if the target is "-".
- Sets the known to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
- Transforms each item of `(target === undefined ? [os.homedir()] : putIn(target, known))`.
- Returns the unknown if `values.some((value) => /[$`]/.test(value))`.
- Returns whether `values.length === 1 ? { dir: path.resolve(place.dir, values[0]!), lost: true } : unknown` if the place's lost is true and `values.some((value) => !path.isAbsolute(value))`.
- Sets the from to the place's lost when the place's lost is an array, otherwise `[place.dir]`.
- Sets the dirs to `[...new Set(values.flatMap((value) => path.isAbsolute(value) ? [path.resolve(value)…`.
- Returns `{ dir: dirs[0]!, lost: false }` when the dirs' length is 1, otherwise returns whether the dirs' length is at most `64 ? { dir: place.dir, lost: dirs } : unknown`.

*Source: [guard.ts:839–860](../../../../packages/vibestack/src/guard.ts#L839-L860)*

### `usedIn(word)`

The names of the variables a word uses.

*Takes `word` (text); returns list of text.*

Transforms each item of `[...word.matchAll(VARIABLE)]`.

*Source: [guard.ts:866](../../../../packages/vibestack/src/guard.ts#L866)*

### `putIn(word, values)`

A word with the variables in `values` put in: a word for each value a variable holds, the word itself where it uses none of them.

*Takes `word` (text) and `values` (map from text to list of text); returns list of text.*

- Sets the out to `[""]`.
- Sets the last to 0.
- Walks through each match in `word.matchAll(VARIABLE)`:
  - Looks up `match[1] ?? match[2]!` in the values.
  - When the held exists:
    - Calls `word.slice(last, match.index)`.
    - Updates the out to `out.flatMap((prefix) => held.map((value) => prefix + before…`.
    - Updates the last to `match.index + match[0].length`.
- Transforms each item of the out.

*Source: [guard.ts:869–879](../../../../packages/vibestack/src/guard.ts#L869-L879)*

### `substitutionBody(word)`

The command a word is wholly the output of: the body of the `$(…)` or backticks that make up the whole word.

*Takes `word` (text); returns optional text.*

If the word starts with "$(" and `word[2]` is not "(" and `endOfSubstitution(word, 1)` is `word.length - 1`, delegates to `word.slice(2, -1)`, if the word's length exceeds 1 and the word starts with "`" and `endOfBackticks(word, 0)` is `word.length - 1`, delegates to `word.slice(1, -1).replace(/\\([\\`$])/g, "$1")`, and returns nothing (`undefined`).

*Source: [guard.ts:882–886](../../../../packages/vibestack/src/guard.ts#L882-L886)*

### `printedBy(body, dir, depth)`

The paths the last command of a substitution's body prints, each from where it runs; none when the guard does not know what it prints.

*Takes `body` (text), `dir` (text), and `depth` (number); returns list of text.*

Returns an empty list if the depth is at least 16, calls `segments(body, dir, depth + 1).at(-1)`, and returns `last ? produced(last).map((file) => resolveWord(last.dir, file)) : []`.

*Source: [guard.ts:889–893](../../../../packages/vibestack/src/guard.ts#L889-L893)*

### `touches(words, dir)`

Whether a command run on a stand-in path writes or deletes it, so the guard must list the real paths to judge it.

*Takes `words` (list of text) and `dir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["touches"])
    s2{"the touching exceeds 3?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set hit(file)"]
    s2 --> s4
    s5["Set parts"]
    s4 --> s5
    s6["Increments touching"]
    s5 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
```

- Returns false if the touching exceeds 3.
- Helper **`hit(file)`** — Returns whether `file?.includes(SENTINEL)` is true.
- Sets the parts to `[{ words, dir, writes: [], reads: [] }]`.
- Increments the touching.
- Runs with guaranteed cleanup:
  - Returns true if `writesOf(parts).some(({ file }) => hit(file))` or `deletesOf(parts).some(({ file, to }) => hit(file) || hit(to))`.
  - Calls `shellScript(words)` (The script a shell runs and the words after it, its `$0` first: `eval`'s words, or the operand after `bash -c`, `sh -lc` or `zsh -o pipefail -c`.).
  - Returns whether the script is set and `segments(positional(script.script, script.args), dir, 15).some((s…`.
  Always afterwards: decrements the touching.

*Source: [guard.ts:902–914](../../../../packages/vibestack/src/guard.ts#L902-L914)*

### `interpreterScript(words)`

The inline program an interpreter runs: the value of `node -e`, `python3 -c`, `ruby -e`, `perl -e` or `deno eval`; `stdin` when it reads its program from stdin.

*Takes `words` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["interpreterScript"])
    s2["Set verb"]
    s1 --> s2
    s3{"!INTERPRETERS.test(verb)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the verb is deno?"}
    s3 --> s5
    s6["Return words[1] === eval ? words.slice(2).f…"]
    s5 -- "Yes" --> s6
    s7["Set flag"]
    s5 --> s7
    s8["For let at = 1; at words.length; at++"]
    s7 --> s8
    s9(["Return stdin"])
    s8 --> s9
```

- Sets the verb to words[0] ?? ".
- Returns nothing (`undefined`) if `!INTERPRETERS.test(verb)`.
- Returns `words[1] === "eval" ? words.slice(2).find((word) => !word.startsWith("-")) : undefined` if the verb is "deno".
- Sets the flag to `/^-[a-zA-Z]*c$/` when the verb starts with "python", otherwise `/^(?:-[a-zA-Z]*[eEp]|--eval|--print)$/`.
- For let at = 1; at < words.length; at++:
  - Sets the word to the entry for the at in words.
  - Returns the next entry in the words if `flag.test(word)`.
  - Returns "stdin" if the word is "-".
  - Returns nothing (`undefined`) if the word does not start with "-" or the word is "-m" and the verb starts with "python".
  - If `PROGRAM_VALUES.some(([name, values]) => name.test(verb) && values.test(word))`, increments the at.
- Returns "stdin".

*Source: [guard.ts:929–942](../../../../packages/vibestack/src/guard.ts#L929-L942)*

### `segments(command, cwd, depth?)`

The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them.

*Takes `command` (text), `cwd` (text), and optional `depth` (number); returns list of `Segment`.*

- Sets the out to an empty list.
- Sets the place to an object containing `dir`, `lost`, `listDir`, `listLost`, and `stack`.
- Sets the words to an empty list.
- Sets the writes to an empty list.
- Sets the reads to an empty list.
- Sets the stdin to an empty list.
- Sets the word to "".
- Sets the quoted to false.
- Sets the redirect to false.
- Sets the input to false.
- Sets the here string to false.
- Sets the heredocs to an empty list.
- Sets the reader to an empty object.
- Sets the before to "".
- Sets the feeder to nothing (`undefined`).
- Sets the pending function to false.
- Sets the subshells to an empty list.
- Sets the groups to an empty list.
- Sets the cases to an empty list.
- Sets the functions to an empty list.
- Helper **`inner(body, dir)`** — If the depth is below 16, appends `...segments(body, dir, depth + 1)` to the out.
- Helper **`found(from, to, backticks)`** — Delegates to `inner(backticks ? command.slice(from, to).replace(/\\([\\`$"])/g, "$1") : command.slice…`.
- Helper **`patterns()`** — Returns whether `cases.at(-1)?.pattern` is true.
- Helper **`endWord()`:**
  - When the word is not "" or the quoted exists:
    - When the here string exists:
      - Appends the word to the stdin.
      - Updates the here string to false.
    - Otherwise:
      - When the input exists:
        - Appends the word to the reads.
        - Updates the input to false.
      - Otherwise:
        - When the redirect exists:
          - Appends the word to the writes.
          - Updates the redirect to false.
        - Otherwise:
          - When the quoted is missing and the word is "esac" and `cases.length` and the words' length is missing:
            - Calls `cases.pop()`.
          - Otherwise:
            - Appends the word to the words.
            - When the quoted is missing and the word is "in" and `!patterns()`:
              - Sets the head to `strip(words).rest`.
              - When the head's length is 3 and the first item in the head is "case":
                - Appends `{ pattern: true }` to the cases.
                - Updates the words to an empty list.
  - Updates the word to "".
  - Updates the quoted to false.
- Helper **`variants(rest, piped)`:**
  - Sets the known to `new Map<string, string[]>()`.
  - Sets the pending to `new Map<string, () => string[]>()`.
  - Walks through each name in `new Set([...rest, ...writes, ...reads].flatMap(usedIn))`:
    - Calls `place.vars.get(name)`.
    - When the binding is an array:
      - Saves the name in the known.
    - Otherwise:
      - If the binding exists, saves the name in the pending.
  - Transforms each item of the rest.
  - When `pending.size` or `bodies.some((body) => body !== undefined)`:
    - Sets the stand to `new Map([...known, ...[...pending.keys()].map((name): [string, string[]] => [name, …`.
    - Calls `rest.flatMap((word, n) => bodies[n] === undefined ? putIn(word, stand) : [SENTINEL])`.
    - When `touches(standing, place.dir)` or `writes.some((word) => putIn(word, stand).some((one) => one.includes(SENTINEL)))`:
      - Walks through each entry (`name` and `work`) in the pending:
        - Saves the name in the known.
      - Updates the rest to `rest.flatMap((word, n) => { const printed = bodies[n] === u…`.
  - Returns `[{ rest, writes, reads }]` if the known's size is missing.
  - Sets the names to `[...known.keys()]`.
  - Sets the combos to `[new Map()]`.
  - Walks through each name in the names:
    - Updates the combos to `combos.flatMap((combo) => known.get(name)!.map((value) => n…`.
  - If the combos' length exceeds 256 or the piped exists, updates the combos to `[known]`.
  - Transforms each item of the combos.
- Helper **`assign(all, rest, piped)`:**
  - Helper **`value(text)`:**
    - Transforms each item of `putIn(text, new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArray(entry[1]))))`.
    - When the values' length is 1 and `substitutionBody(values[0]!) !== undefined`:
      - Calls `substitutionBody(values[0]!)` (The command a word is wholly the output of: the body of the `$(…)` or backticks that make up the whole word.).
      - Sets the directory to the place's directory.
      - Returns `() => printedBy(body, dir, depth)`.
    - Returns `values.some((one) => /[$`]/.test(one)) ? undefined : values`.
  - Helper **`set(name, binding)`** — Returns `binding ? place.vars.set(name, binding) : place.vars.delete(name)`.
  - Sets the pairs to the all when the rest is empty, otherwise `/^(?:export|local|declare|typeset|readonly)$/.test(rest[0…`.
  - When the piped is missing:
    - Walks through each word in the pairs:
      - Calls `/^([A-Za-z_]\w*)=([^]*)$/.exec(word)`.
      - If the pair exists, calls `set(pair[1]!, value(pair[2]!))`.
  - When the first item in the rest is "for" and `rest[2]` is "in" and `/^[A-Za-z_]\w*$/.test(rest[1] ?? "")`:
    - Calls `rest.slice(3)`.
    - Sets the directory to the place's directory.
    - Sets the known to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
    - Transforms each item of the list.
    - Calls `list.flatMap((word) => putIn(word, known)).flatMap((word) => expandGlob(dir, word))`.
    - Calls `set(rest[1]!, bodies.some((body) => body !== undefined) ? () => list.flatMap((word, n) …`.
  - When the first item in the rest is "read" and the feeder exists:
    - Calls `operands(rest.slice(1), ["-a", "-d", "-n", "-N", "-p", "-t", "-u"]).at(-1)`.
    - Sets the from to the feeder.
    - If the name exists and `/^[A-Za-z_]\w*$/.test(name)`, calls `set(name, () => produced(from).map((file) => resolveWord(from.dir, file)))`.
- Helper **`endSegment(op)`:**
  - Calls `endWord()`.
  - Updates the redirect to false.
  - Updates the input to false.
  - Updates the here string to false.
  - Calls `strip(words)` (A simple command as it runs, with what came off its front: a function header (`f() {`, `function f {`), leading assignments, wrappers such as `sudo`, `/usr/bin/env` and `timeout 60`, package runners such as `uv run` and `npx`, keywords such as `then`, the number of `{` that open a group there and of `if`, `while` and `until` that open a compound command. `flock file -c script` is `sh -c script`.).
  - Sets the piped to whether `PIPE.test(op)` or `PIPE.test(before)`.
  - Sets the first to nothing (`undefined`).
  - Walks through each variant in `variants(rest, piped)`:
    - Calls `runsOf(variant.rest, feeder, place.dir).forEach((run, n) => { let segment: Segment | un…`.
  - Calls `assign(words, rest, piped)`.
  - Sets the was to the place's directory.
  - Sets the was lost to the place's lost.
  - Sets the next to nothing (`undefined`) when the piped exists, otherwise `moved(rest, place)`.
  - When the piped is missing and `/^(?:cd|pushd|popd)$/.test(rest[0] ?? "")`:
    - Updates `place.old = was`.
    - Updates `place.oldLost = wasLost`.
  - When the next is present:
    - Updates `place.dir = next.dir`.
    - Updates `place.lost = next.lost`.
  - For let n = braces + opens + (/^(…; n > 0; n--:
    - Appends an object containing `dir`, `lost`, and `listDir` to the groups.
  - When `/^(?:\}|fi|done)$/.test(words[0] ?? "")` and `groups.length`:
    - Calls `groups.pop()`.
    - Updates `place.listDir = group.listDir`.
    - Updates `place.listLost = group.listLost`.
    - When `group.piped` or `PIPE.test(op)`:
      - Updates `place.dir = group.dir`.
      - Updates `place.lost = group.lost`.
  - When the header exists or the pending function exists and the braces exists:
    - If the braces exists, appends `{ dir: was, lost: wasLost, depth: braces }` to the functions.
    - Updates the pending function to whether the header exists and the braces is missing.
  - Otherwise:
    - Updates the pending function to false.
    - If `functions.length`, updates `functions.at(-1)!.depth += braces`.
    - When the first item in the words is "}" and `functions.length` and `--functions.at(-1)!.depth === 0`:
      - Calls `functions.pop()`.
      - Updates `place.dir = left.dir`.
      - Updates `place.lost = left.lost`.
  - When the op is "&":
    - Updates `place.dir = place.listDir`.
    - Updates `place.lost = place.listLost`.
  - When `/^(?:;|;;|\n|&|\(|\)|)$/.test(op)`:
    - Updates `place.listDir = place.dir`.
    - Updates `place.listLost = place.lost`.
  - Updates the feeder to `PIPE.test(op) ? first : undefined`.
  - Updates the before to the op.
  - Sets the passes to `PIPE.test(op) && rest[0] === "cat" && rest.slice(1).every((word) => word === "-") &…`.
  - Updates the words to an empty list.
  - Updates the writes to an empty list.
  - Updates the reads to an empty list.
  - Updates the stdin to an empty list.
  - If the passes is missing, updates the reader to an empty object.
- For let i = 0; i < command.length; i++:
  - Sets `c` to the entry for `i` in command.
  - When `c` is "\\" and the next entry in the command is "\n":
    - Increments `i`.
    - Skips to the next iteration.
  - When `c` is "\\" and `i + 1` is below the command's length:
    - Updates `word += command[++i]`.
    - Skips to the next iteration.
  - When `c` is "#" and the word is "" and the quoted is missing:
    - Updates `i` to `endOfLine(command, i) - 1`.
    - Skips to the next iteration.
  - When `c` is "'" or `c` is '"':
    - Sets the close to `endOfSingle(command, i)` when `c` is "'", otherwise `endOfDouble(command, i, found)`.
    - Calls `command.slice(i + 1, close)`.
    - Updates `word += c === '"' ? body.replace(/\\([\n"\\$`])/g, (_, escaped: str…`.
    - Updates the quoted to true.
    - Updates `i` to the close.
    - Skips to the next iteration.
  - When `c` is "$" and the next entry in the command is "{":
    - Calls `endOfBraces(command, i)` (Where the `${…}` whose `$` is at `i` closes, past quotes, nested braces and command substitutions.).
    - Calls `substitutions(command, i + 2, close, found)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
    - Updates `word += command.slice(i, close + 1)`.
    - Updates `i` to the close.
    - Skips to the next iteration.
  - When `c` is "`" or `c` is "$" and the next entry in the command is "(":
    - Sets the close to `endOfBackticks(command, i)` when `c` is "`", otherwise `endOfSubstitution(command, i + 1)`.
    - When `c` is "`":
      - Calls `inner(command.slice(i + 1, close).replace(/\\([\\`$])/g, "$1"))`.
    - Otherwise:
      - When `command[i + 2]` is "(":
        - Calls `substitutions(command, i + 3, close - 1, found)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
      - Otherwise:
        - Calls `inner(command.slice(i + 2, close))`.
    - Updates `word += command.slice(i, close + 1)`.
    - Updates `i` to the close.
    - Skips to the next iteration.
  - When `c === "<"` or `c === ">"` and the next entry in the command is "(" and the word is "" and the quoted is missing:
    - Calls `endOfSubstitution(command, i + 1)` (Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.).
    - Calls `inner(command.slice(i + 2, close))`.
    - When the redirect exists:
      - Updates the redirect to false.
    - Otherwise:
      - Updates the word to `command.slice(i, close + 1)`.
      - Calls `endWord()`.
    - Updates `i` to the close.
    - Skips to the next iteration.
  - When `c === "<"`:
    - When the command starts with "<<<", i:
      - Calls `endWord()`.
      - Updates the here string to true.
      - Updates `i += 2`.
      - Skips to the next iteration.
    - When `command[i + 1] === "<"`:
      - Calls `endWord()`.
      - Calls `HEREDOC.exec(command.slice(i))`.
      - When the tag exists:
        - Appends `{ tag: tag[2]!, quoted: tag[1] !== "", reader }` to the heredocs.
        - Updates `i += tag[0].length - 1`.
      - Skips to the next iteration.
    - If `/^\d+$/.test(word)`, updates the word to "".
    - Calls `endWord()`.
    - When the next entry in the command is "&":
      - For i++; /[\d-]/.test(command[i + 1] ?…; i++:
      - Skips to the next iteration.
    - When `command[i + 1] === ">"`:
      - Increments `i`.
      - Updates the redirect to true.
      - Skips to the next iteration.
    - Updates the input to true.
    - Skips to the next iteration.
  - When `c === ">"`:
    - If `/^\d+$/.test(word)` or the word is "&", updates the word to "".
    - Calls `endWord()`.
    - If `command[i + 1] === ">"` or the next entry in the command is "|", increments `i`.
    - When the next entry in the command is "&":
      - Increments `i`.
      - Calls `/^[ \t]*(?:\d+|-)(?=$|[\s;|&)<>])/.exec(command.slice(i + 1))`.
      - When the dup exists:
        - Updates `i += dup[0].length`.
        - Skips to the next iteration.
    - Updates the redirect to true.
    - Skips to the next iteration.
  - When `patterns()`:
    - When `c` is ")":
      - Calls `endWord()`.
      - When `patterns()`:
        - Updates the words to an empty list.
        - Updates `cases.at(-1)!.pattern = false`.
        - Skips to the next iteration.
    - Otherwise:
      - When `c` is "(" and the word is "" and the quoted is missing and the words' length is missing:
        - Skips to the next iteration.
      - Otherwise:
        - When `c` is "|" or `c` is " " or `c` is "\t" or `c` is "\n":
          - Calls `endWord()`.
          - Skips to the next iteration.
  - When `c` is "\n" or `c` is ";" or `c` is "|" or `c` is "&" and `command[i + 1] !== ">"`:
    - Sets the op to `c`.
    - When `c` is "&" or `c` is "|" or `c` is ";" and the next entry in the command is `c`:
      - Updates the op to `c + c`.
      - Increments `i`.
    - Otherwise:
      - When `c` is "|" or `c` is ";" and the next entry in the command is "&":
        - Updates the op to c === ";" ? ";;" : "|&.
        - Increments `i`.
    - If the op is ";;" and the next entry in the command is "&", increments `i`.
    - Calls `endSegment(op)`.
    - If the op is ";;" and `cases.length`, updates `cases.at(-1)!.pattern = true`.
    - When `c` is "\n" and `heredocs.length`:
      - Walks through each item in the heredocs:
        - Sets the start to `i + 1`.
        - Calls `endOfHeredoc(command, start, tag)` (Where the line after `at` that holds only `tag` ends: the end of a heredoc's body.).
        - Takes the larger of `start` and `command.lastIndexOf("\n", end - 1) + 1`.
        - Sets the stop to the last when `command.slice(last, end).replace(/^\t+/, "")` is the tag, otherwise the end.
        - When the shell's directory is present:
          - Calls `inner(command.slice(start, stop), shell.dir)`.
        - Otherwise:
          - If the literal is missing, calls `substitutions(command, start, stop, found, false)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
        - Calls `command.slice(start, stop)`.
        - Sets the known to `new Map([...place.vars].filter((entry): entry is [string, string[]] => Array.isArra…`.
        - Appends `...literal ? [body] : putIn(body, known).slice(0, 16)` to the shell's program scripts.
        - Updates `i` to the end.
      - Updates the heredocs to an empty list.
    - Skips to the next iteration.
  - When `c` is "(":
    - When the word is not "" or the quoted exists:
      - Calls `endOfSubstitution(command, i)` (Where the `$(…)` whose parenthesis opens at `i` closes, past quotes, nested parentheses, comments, here-strings, heredoc bodies and the `)` that ends a `case` pattern.).
      - Calls `substitutions(command, i + 1, close, found)` (Tell `found` where the body of each command substitution between `from` and `to` lies, as the shell expands a parameter expansion, an arithmetic expansion, an array's words or a heredoc's body: `$(…)`, backticks and `<(…)`, past single quotes and into double quotes, `${…}` and `$((…))`; in a heredoc (`quotes` false) a quote is a plain character.).
      - Updates `word += command.slice(i, close + 1)`.
      - Updates `i` to the close.
      - Skips to the next iteration.
    - When the next entry in the command is ")":
      - Updates the word to "()".
      - Increments `i`.
      - Skips to the next iteration.
    - Calls `endSegment("(")`.
    - Appends an object containing `stack` and `vars` to the subshells.
    - Updates `place.listDir = place.dir`.
    - Updates `place.listLost = place.lost`.
    - Skips to the next iteration.
  - When `c` is ")" and `subshells.length`:
    - Calls `endSegment(")")`.
    - Calls `Object.assign(place, subshells.pop())`.
    - Skips to the next iteration.
  - When `c` is " " or `c` is "\t":
    - Calls `endWord()`.
    - Skips to the next iteration.
  - Updates `word += c`.
- Calls `endSegment("")`.
- Returns the out.

*Source: [guard.ts:954–1188](../../../../packages/vibestack/src/guard.ts#L954-L1188)*

### `command(words)`

A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`.

*Takes `words` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["command"])
    s2["Set at"]
    s1 --> s2
    s3["Set runner"]
    s2 --> s3
    s4{"/^(?:pnpm/npx/pnpx/npm/yarn/bun/bunx)$/.tes…?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the entry for the at in words is node and /…?"}
    s4 --> s6
    s7["Return [spec, ...words.slice(at + 2)]"]
    s6 -- "Yes" --> s7
    s8{"/^spec\.[jt]s$/.test(words[at] ?? )?"}
    s6 --> s8
    s9["Return [spec, ...words.slice(at + 1)]"]
    s8 -- "Yes" --> s9
    s10["words.slice(at)"]
    s8 --> s10
```

- Sets the at to 1 when the first item in the words is "corepack", otherwise 0.
- Sets the runner to words[at] ?? ".
- When `/^(?:pnpm|npx|pnpx|npm|yarn|bun|bunx)$/.test(runner)`:
  - Helper **`options()`:**
    - For ; words[at]?.startsWith("-") &&…; at++:
      - If the runner values (`RUNNER_VALUES`) already contains `words[at]!` or `/^np[mx]$/.test(runner)` and the entry for the at in words is "-w", increments the at.
    - If the entry for the at in words is "--", increments the at.
  - Increments the at.
  - Calls `options()`.
  - If the entry for the at in words is "workspace", updates `at += 2`.
  - When `/^(?:exec|dlx|run|run-script|x)$/.test(words[at] ?? "")`:
    - Increments the at.
    - Calls `options()`.
  - Returns `["spec", ...words.slice(at)]` if the entry for the at in words is "accept".
  - Returns `[words[at]!, ...words.slice(at + 2)]` if the next entry in the words is "--".
- Returns `["spec", ...words.slice(at + 2)]` if the entry for the at in words is "node" and `/(?:^|\/)spec\.[jt]s$/.test(words[at + 1] ?? "")`.
- Returns `["spec", ...words.slice(at + 1)]` if `/^spec\.[jt]s$/.test(words[at] ?? "")`.
- Delegates to `words.slice(at)`.

*Source: [guard.ts:1198–1216](../../../../packages/vibestack/src/guard.ts#L1198-L1216)*

### `inPlace(word)`

Whether a sed or perl option edits its files in place: `-i`, `-i.bak`, `-pi`, `--in-place`, not perl's `-M…`, `-I…` or `-e`.

*Takes `word` (text); returns yes/no flag.*

Returns whether `/^--in-place(?:=|$)/.test(word)` or `/^-(?![MIe])[a-zA-Z]*i/.test(word)`.

*Source: [guard.ts:1219](../../../../packages/vibestack/src/guard.ts#L1219)*

### `editedFiles(verb, args)`

The files `sed -i` or `perl -i` edits: its operands past its options, the values of sed's `-e`, `-f` and `-l` and of perl's `-e` and `-E` left out, as is the script or program file it is given without them; sed's `-i` at the end of a word takes a suffix as the next word, as BSD's `-i ''`, `-Ei ''` and `-i .bak` do, and perl reads `-0`, `-l` and `-i` with what is attached to them.

*Takes `verb` ("sed" or "perl") and `args` (list of text); returns list of text.*

- Sets the operands to an empty list.
- Sets the script to false.
- Sets the options to true.
- For let at = 0; at < args.length; at++:
  - Sets the word to the entry for the at in args.
  - When the options is missing or the word is "-" or the word does not start with "-":
    - Appends the word to the operands.
    - If the verb is "perl", updates the options to false.
    - Skips to the next iteration.
  - When the word is "--":
    - Updates the options to false.
    - Skips to the next iteration.
  - When the word starts with "--":
    - Splits `word` on /=(.*)/s.
    - When `/^--(?:expression|file)$/.test(long!)`:
      - Updates the script to true.
      - If the attached is missing, increments the at.
    - Otherwise:
      - If the verb is "sed" and `/^--line-length$/.test(long!)` and the attached is missing, increments the at.
    - Skips to the next iteration.
  - For let i = 1; i < word.length; i++:
    - Sets the letter to the entry for `i` in word.
    - Calls `word.slice(i + 1)`.
    - When the letter is "i":
      - If the verb is "sed" and the rest is missing and the next entry in the arguments is "" or `args[at + 1]?.startsWith(".")`, increments the at.
      - Exits the loop.
    - When the verb is "perl" and the letter is "0" or the letter is "l":
      - Updates `i += (letter === "0" ? /^(?:x[\da-fA-F]*|[0-7]*)/ : /^[0-7]*/).e…`.
      - Skips to the next iteration.
    - If the verb is "perl" and `/[IMmdDCxV]/.test(letter)`, exits the loop.
    - When the verb is `"sed" ? /[efl]/.test(letter) : /[eE]/.test(letter)`:
      - If the letter is not "l", updates the script to true.
      - If the rest is missing, increments the at.
      - Exits the loop.
- Returns `script ? operands : operands.slice(1)`.

*Source: [guard.ts:1227–1249](../../../../packages/vibestack/src/guard.ts#L1227-L1249)*

### `COPY_VALUES`

The options of `cp`, `mv`, `install`, `ln` and `rsync` that take the next word as their value.

| Key | Value |
| :--- | :--- |
| `cp` | ["-t", "-S", "--suffix", "--target-directory"] |
| `mv` | ["-t", "-S", "--suffix", "--target-directory"] |
| `ln` | ["-t", "-S", "--suffix", "--target-directory"] |
| `install` | ["-m", "-o", "-g", "-t", "-S", "--mode", "--owner", "--group", "--s… |
| `rsync` | ["-e", "-f", "-T", "-B", "--exclude", "--include", "--filter", "--e… |

*Source: [guard.ts:1252–1258](../../../../packages/vibestack/src/guard.ts#L1252-L1258)*

### `copies(verb, args, dir)`

Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.

*Takes `verb` (text), `args` (list of text), and `dir` (text); returns `{ targets: string[]; sources: string[]; placed: string[]; whole?: string; }`.*

- Calls `operands(args, COPY_VALUES[verb]).flatMap((word) => expandGlob(dir, word))`.
- Returns `{ targets: ops, sources: [], placed: [] }` if the verb is "install" and `args.some((word) => /^-[a-zA-Z]*d/.test(word) || word === "--directory")`.
- Sets the into to nothing (`undefined`) when the verb is "rsync", otherwise `optionValue(args, "-t", "--target-directory", COPY_V…`.
- Sets the lone to whether the verb is "ln" and the into is missing and the ops' length is 1.
- Sets the destination to the into (falling back to whether `lone ? "." : ops.length` exceeds `1 ? ops.at(-1) : undefined`).
- Sets the sources to the ops when the into exists or the lone exists, otherwise `ops.slice(0, -1)`.
- Returns `{ targets: [], sources, placed: [] }` if the destination is missing or the verb is "rsync" and `/^[^/]*:/.test(destination)`.
- Sets the folder to whether the into is present or the lone exists or the destination ends with "/" or `(!args.includes("-T") &&…`.
- Transforms each item of the sources.
- Returns an object containing `targets` and `sources`.

*Source: [guard.ts:1261–1272](../../../../packages/vibestack/src/guard.ts#L1261-L1272)*

### `restores(args, base)`

The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision.

*Takes `args` (list of text) and `base` (text); returns `{ paths: string[]; from: "head" | "rev"; }`.*

```mermaid
flowchart TD
    s1(["restores"])
    s2["Set [sub, ...rest]"]
    s1 --> s2
    s3["Set head(revision)"]
    s2 --> s3
    s4{"the sub is restore?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["rest.indexOf(--)"]
    s4 --> s6
    s7{"the dashes is not -1?"}
    s6 --> s7
    s8["Return { paths: rest.slice(dashes + 1), fro…"]
    s7 -- "Yes" --> s8
    s9{"rest.some((word) = /^-[bB]$/^--orphan$/.tes…?"}
    s7 --> s9
    s10["Return { paths: [], from: head }"]
    s9 -- "Yes" --> s10
    s11["operands(rest, [--conflict, --pathspec-from-f…"]
    s9 --> s11
    s12{"the ops' length exceeds 1?"}
    s11 --> s12
    s13["Return { paths: ops.slice(1), from: head(op…"]
    s12 -- "Yes" --> s13
    s14(["Return { paths: ops.filter((word) = fs.exi…"])
    s12 --> s14
```

- Sets `[sub, ...rest]` to the arguments.
- Helper **`head(revision)`** — Returns revision === undefined || /^(?:HEAD|@)$/.test(revision) ? "head" : "rev.
- When the sub is "restore":
  - Returns `{ paths: [], from: "head" }` if `rest.some((word) => word === "--staged" || /^-[a-zA-Z]*S/.test(word))` and `!rest.some((word) => word === "--worktree" || /^-[a-zA-Z]*W/.test(…`.
  - Sets the values to `["-s", "--source", "--pathspec-from-file", "--conflict"]`.
  - Returns an object containing `paths` and `from`.
- Calls `rest.indexOf("--")`.
- Returns an object containing `paths` and `from` if the dashes is not -1.
- Returns `{ paths: [], from: "head" }` if `rest.some((word) => /^-[bB]$|^--orphan$/.test(word))`.
- Calls `operands(rest, ["--conflict", "--pathspec-from-file"])` (The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.).
- Returns `{ paths: ops.slice(1), from: head(ops[0]) }` when the ops' length exceeds 1, otherwise returns an object containing `paths` and `from`.

*Source: [guard.ts:1275–1289](../../../../packages/vibestack/src/guard.ts#L1275-L1289)*

### `patched(file, strip)`

The files a diff changes: the names in its `---`/`+++` headers, git's `diff --git` and `rename to` lines, with `strip` leading parts taken off (`a/` and `b/` when it is not given).

*Takes `file` (text) and `strip` (optional text); returns list of text.*

- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns an empty list.
- Calls `[...text.matchAll(/^--- (\S+).*\n\+\+\+ (\S+)|^diff --git (\S+) (\S+)|^(?:rename|copy) …`.
- Filters `names.map((name) => name.split("/").slice(strip === undefined ? (/^[ab]\//.test(name) ? 1 : 0) : Number(strip) || 0).join("/"))` to items `Boolean`.

*Source: [guard.ts:1303–1308](../../../../packages/vibestack/src/guard.ts#L1303-L1308)*

### `verbWrites([verb = "", ...args], dir, reads?)`

The files one command writes, not counting its redirections: `tee`, `sed -i`, `cp`, `mv`, `dd`, `touch`, `patch`, `awk -i inplace`, `git checkout`, `git apply` and the like; `reads` is what its `<` redirections read.

*Takes `[verb = "", ...args]` (list of text), `dir` (text), and optional `reads` (list of text); returns list of `Write`.*

- Helper **`files(list, base)`** — Transforms each item of `list.filter((word): word is string => !!word)`.
- Helper **`expanded(list, base)`** — Delegates to `files(list.flatMap((word) => expandGlob(base, word)), base)`.
- If the verb is "tee" or the verb is "sponge", delegates to `expanded(operands(args))`.
- Returns `args.some(inPlace) ? expanded(editedFiles(verb, args)) : []` if the verb is "sed" or the verb is "perl".
- If `Object.hasOwn(COPY_VALUES, verb)`, delegates to `placing(verb, args, dir)` (What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory.).
- If the verb is "dd", delegates to `expanded(args.filter((word) => word.startsWith("of=")).map((word) => word.slice(3)))`.
- If the verb is "truncate", delegates to `expanded(operands(args, ["-s", "-r", "--size", "--reference"]))`.
- If the verb is "touch", delegates to `expanded(operands(args, ["-r", "-t", "-d", "--reference", "--date"]))`.
- When the verb is "patch":
  - Calls `optionValue(args, "-d", "--directory", PATCH_VALUES)` (The value of an option given as `-t X`, `-tX`, `-rt X`, `--long X` or `--long=X`, past the values of the options in `values`.).
  - Sets the at to the directory when the base is missing, otherwise `resolveWord(dir, base)`.
  - Calls `operands(args, PATCH_VALUES)` (The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.).
  - Sets the given to `optionValue(args, "-i", "--input", PATCH_VALUES)` (falling back to `ops[1]`).
  - Sets the diff to whether `reads.at(-1)` and `resolveWord(dir, reads.at(-1)!)` when the given is missing, otherwise `resolveWord…`.
  - Sets the targets to `[ops[0]]` when the first item in the ops is not undefined, otherwise `diff ? patched(diff, optionValue(args, "-p", "--s…`.
  - Delegates to `files([...targets, optionValue(args, "-o", "--output", PATCH_VALUES)], at)`.
- When the verb is "awk" or the verb is "gawk":
  - Checks whether any item in the arguments `(word, at) => word === "-iinplace" || word === "--include=i…`.
  - Returns an empty list if the inplace is missing.
  - Sets the program to 0 when `args.some((word) => /^-[fe]|^--(?:file|source)/.test(word))`, otherwise 1.
  - Delegates to `expanded(operands(args, ["-v", "-f", "-e", "-i", "-F", "--assign", "--file", "--source"…`.
- If the verb is "chmod" or the verb is "chown" or the verb is "chgrp", transforms each item of `expanded(args.filter((word) => !/^-[RfvchHLP]+$|^--/.test(word)).slice(1))`.
- When the verb is "git":
  - Calls `gitArgs(args, dir)` (git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.).
  - Returns `dryRun(rest) ? [] : placing("mv", rest.slice(1), base)` if the first item in the rest is "mv".
  - When the first item in the rest is "apply":
    - Calls `rest.slice(1)`.
    - Returns an empty list if `options.some((word) => /^--(?:check|stat|numstat|summary|cached)$/.test(word))` and `!options.includes("--apply")`.
    - Sets the values to `["-C", "--exclude", "--include", "--whitespace", "--build-fake-ancestor"]`.
    - Transforms each item of `operands(options, values)`.
    - Sets the strip to optionValue(options, "-p", "--strip", values) ?? "1.
    - Sets the root to optionValue(options, undefined, "--directory", values) ?? ".
    - Transforms each item of `(diffs.length ? diffs : reads.map((word) => resolveWord(dir, word))).flatMap((diff) => patched(diff, strip))`.
    - Delegates to `files(names, projectOf(path.join(base, "-")) ?? base)`.
  - Returns an empty list if the first item in the rest is not "checkout" and the first item in the rest is not "restore".
  - Calls `restores(rest, base)` (The paths `git checkout` or `git restore` writes, and whether it takes them from the index or `HEAD` or from another revision.).
  - Calls `files(paths, base)`.
  - Sets the under to `from === "rev" ? named.flatMap(({ file }) => filesUnder(file, base).map((inside) =>…`.
  - Transforms each item of `[...named, ...under]`.
- Returns an empty list.

*Source: [guard.ts:1311–1355](../../../../packages/vibestack/src/guard.ts#L1311-L1355)*

### `placing(verb, args, dir)`

What `cp`, `mv`, `install`, `ln`, `rsync` or `git mv` writes, each target `relocated` when it moves or links a Markdown document the project holds already there, copies one to the CLAUDE.md or AGENTS.md that reads the other, or copies one under its own name into what git ignores, as a README into the dist/ a package is published from: a copy to any other name adds a document. A relative source of `ln -s` is read from the link's directory.

*Takes `verb` (text), `args` (list of text), and `dir` (text); returns list of `Write`.*

- Calls `copies(verb, args, dir)` (Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.).
- Sets the moves to verb === "mv" || verb === "ln.
- Sets the symbolic to `verb === "ln" && args.some((word) => word === "--symbolic" || /^-[a-zA-Z]*s/.test(w…`.
- Helper **`markdown(source, target)`:**
  - Returns false if the source is missing.
  - Calls `resolveWord(symbolic ? path.dirname(target) : dir, source)` (The file a word names, from the directory it is used in.).
  - Calls `projectOf(target)` (The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.).
  - Returns whether `MARKDOWN_NAME.test(path.basename(file))` and `statOf(file, true)?.isFile()` is true and `root …`.
- Transforms each item of the targets.

*Source: [guard.ts:1366–1383](../../../../packages/vibestack/src/guard.ts#L1366-L1383)*

### `ignoredByGit(file)`

Whether git ignores this path, as the build output a package is published from is: asked of the nearest directory above it that exists, once a decision.

*Takes `file` (text); returns yes/no flag.*

- Looks up the file in the ignored paths.
- Returns the known if the known is present.
- Calls `gitIgnores(file)` (Whether git ignores this path, asked of the nearest directory above it that exists.).
- Saves the file in the ignored paths.
- Returns the ignored.

*Source: [guard.ts:1389–1395](../../../../packages/vibestack/src/guard.ts#L1389-L1395)*

### `gitIgnores(file)`

Whether git ignores this path, asked of the nearest directory above it that exists.

*Takes `file` (text); returns yes/no flag.*

- Gets the parent directory of `file`.
- While `!statOf(dir, true)?.isDirectory()` and `path.dirname(dir)` is not `…`:
  - Updates the directory to `path.dirname(dir)`.
- Tries the following:
  - Calls `execFileSync("git", ["-C", dir, "check-ignore", "-q", "--", path.relative(dir, file)], …`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [guard.ts:1398–1407](../../../../packages/vibestack/src/guard.ts#L1398-L1407)*

### `dryRun(args)`

Whether a `git mv` only says what it would do.

*Takes `args` (list of text); returns yes/no flag.*

Checks whether any item in `args.slice(1)` satisfies the word is "--dry-run" or `/^-[a-zA-Z]*n/.test(word)`.

*Source: [guard.ts:1410](../../../../packages/vibestack/src/guard.ts#L1410)*

### `gitArgs(args, dir)`

git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.

*Takes `args` (list of text) and `dir` (text); returns `{ base: string; rest: string[]; }`.*

```mermaid
flowchart TD
    s1(["gitArgs"])
    s2["Set base"]
    s1 --> s2
    s3["Set at"]
    s2 --> s3
    s4["For ; args[at]?.startsWith(-); at++"]
    s3 --> s4
    s5(["Return { base, rest: args.slice(at) }"])
    s4 --> s5
```

- Sets the base to the directory.
- Sets the at to 0.
- For ; args[at]?.startsWith("-"); at++:
  - When the entry for the at in args is "-C" and `args[at + 1]`:
    - Updates the base to `resolveWord(base, args[++at]!)`.
  - Otherwise:
    - If the entry for the at in args is "-c", increments the at.
- Returns `{ base, rest: args.slice(at) }`.

*Source: [guard.ts:1413–1420](../../../../packages/vibestack/src/guard.ts#L1413-L1420)*

### `placesOf(segment)`

A segment once in each directory a `cd` through a variable may have left it in.

*Takes `segment` (`Segment`); returns list of `Segment`.*

Returns `Array.isArray(segment.lost) ? segment.lost.map((dir) => ({ ...segment, dir, lost: false }…`.

*Source: [guard.ts:1423](../../../../packages/vibestack/src/guard.ts#L1423)*

### `writesOf(parts)`

The files a list of segments writes: redirect targets and what each command writes, each resolved where it runs.

*Takes `parts` (list of `Segment`); returns list of `Write`.*

Delegates to `parts.flatMap(placesOf).flatMap(({ words, dir, writes, reads, lost }) => [...writes.fil…`.

*Source: [guard.ts:1426–1429](../../../../packages/vibestack/src/guard.ts#L1426-L1429)*

### `shellWrites(line, cwd)`

The files a shell command line writes: redirect targets, and the operands of `tee`, `sed -i`, `cp`, `mv` and the other commands that write, each resolved where it runs.

*Takes `line` (text) and `cwd` (text); returns list of text.*

Transforms each item of `writesOf(segments(line, cwd)).filter(({ mode }) => !mode)`.

*Source: [guard.ts:1432–1434](../../../../packages/vibestack/src/guard.ts#L1432-L1434)*

### `cleaned(args, base)`

What `git clean -f` takes away, as git lists it past each `-e` pattern: untracked files, and under `-x` or `-X` the ignored ones, an ignored directory as itself rather than every file in it; the pathspecs themselves when git cannot list them.

*Takes `args` (list of text) and `base` (text); returns list of `Removal`.*

```mermaid
flowchart TD
    s1(["cleaned"])
    s2["Joins args.filter((word) = /^-[a-zA-Z]+$/.tes…"]
    s1 --> s2
    s3{"!(/f/.test(flags) // args.includes(--force)…?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["operands(args, [-e, --exclude])"]
    s3 --> s5
    s6["Maps each item of args.flatMap((word, at) = w…"]
    s5 --> s6
    s7["Set list(options)"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
```

- Joins `args.filter((word) => /^-[a-zA-Z]+$/.test(word))` with "".
- Returns an empty list if `!(/f/.test(flags) || args.includes("--force"))` or `/n/.test(flags)` or `args.includes("--dry-run")`.
- Calls `operands(args, ["-e", "--exclude"])` (The words before `--` or the next operand: the options of a command, each value an option in `values` takes skipped, a cluster's (`-rt dir`) too.).
- Transforms each item of `args.flatMap((word, at) => word === "-e" || word === "--exclude" ? [args[at + 1]] : word.startsWith("--exclude=") ? [word.slice(10)] : [])
    .filter((pattern): pattern is string => !!pattern)`.
- Helper **`list(options)`** — Transforms each item of `execFileSync("git", ["-C", base, "ls-files", "-z", "--others", ...options, "--", ...pathspecs], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000, maxBuffer: 64 << 20 })
    .split("\0").filter(Boolean)`.
- Tries the following:
  - If `/X/.test(flags)`, delegates to `list("--ignored", "--exclude-standard", "--directory", ...excludes)`.
  - Calls `list("--exclude-standard", ...excludes)`.
  - Returns `/x/.test(flags) ? [...list("--directory", ...excludes), ...untracked] : untracked`.
  On failure:
    - Transforms each item of `(pathspecs.length ? pathspecs : ["."])`.

*Source: [guard.ts:1446–1461](../../../../packages/vibestack/src/guard.ts#L1446-L1461)*

### `deletesOf(parts)`

What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes.

*Takes `parts` (list of `Segment`); returns list of `Removal`.*

Delegates to `parts.flatMap(placesOf).flatMap(({ words: [verb, ...rest], dir, lost }): Removal[] => {…`.

*Source: [guard.ts:1464–1482](../../../../packages/vibestack/src/guard.ts#L1464-L1482)*

### `shellDeletes(line, cwd)`

The files a shell command line deletes: the operands of `rm`, `git rm`, `unlink` and `find -delete`, and what `git clean -f` and `mv` take away, each resolved where it runs.

*Takes `line` (text) and `cwd` (text); returns list of text.*

Transforms each item of `deletesOf(segments(line, cwd))`.

*Source: [guard.ts:1485–1487](../../../../packages/vibestack/src/guard.ts#L1485-L1487)*

### `removesTest(file)`

The reason deleting this file needs the user's word, if it does: it is recorded evidence or a test in a project.

*Takes `file` (text); returns optional text.*

- Returns the evidence reason (`EVIDENCE_REASON`) if `EVIDENCE.test(file)`.
- Returns nothing (`undefined`) if `!TEST_FILE.test(file)` or `BUILT.test(file)`.
- Calls `projectOf(file)` (The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.).
- Sets the in project to whether the root exists and `path.relative(root, file)`.
- Returns whether the in project exists and the in project does not start with ".." and `!inProject.split(path.sep).includes("node_mod…`.

*Source: [guard.ts:1510–1516](../../../../packages/vibestack/src/guard.ts#L1510-L1516)*

### `walk(dir, limit?)`

Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read.

*Takes `dir` (text) and optional `limit` (number); returns list of text.*

```mermaid
flowchart TD
    s1(["walk"])
    s2["Set found"]
    s1 --> s2
    s3["For const queue = [dir]; queue.length && foun…"]
    s2 --> s3
    s4(["Return found"])
    s3 --> s4
```

- Sets the found to an empty list.
- For const queue = [dir]; queue.length && found.length …; :
  - Calls `queue.shift()`.
  - When `statOf(at, true)?.isDirectory()`:
    - Sets the entries to nothing (`undefined`).
    - Tries to updates the entries to `fs.readdirSync(at, { withFileTypes: true })`; if that fails, skips to the next iteration.
    - Walks through each entry in the entries:
      - If `!(entry.name === "node_modules" || entry.name === ".git")`, appends `path.join(at, entry.name)` to `(entry.isDirectory() ? queue : found)`.
- Returns the found.

*Source: [guard.ts:1519–1532](../../../../packages/vibestack/src/guard.ts#L1519-L1532)*

### `filesUnder(dir, cwd, ignored?)`

The files a recursive delete of this directory takes with it, as git lists them (tracked and untracked, and ignored too when `ignored` is set) or a walk finds them, past `node_modules`; none for a linked worktree removed from outside it.

*Takes `dir` (text), `cwd` (text), and optional `ignored` (yes/no flag); returns list of text.*

```mermaid
flowchart TD
    s1(["filesUnder"])
    s2{"!statOf(dir)?.isDirectory() or dir.split(pa…?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4{"statOf(path.join(dir, .git))?.isFile() and …?"}
    s2 --> s4
    s5["Return []"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Returns an empty list if `!statOf(dir)?.isDirectory()` or `dir.split(path.sep).includes("node_modules")`.
- Returns an empty list if `statOf(path.join(dir, ".git"))?.isFile()` and `path.relative(dir, cwd).startsWith("..")`.
- Tries the following:
  - Calls `execFileSync("git", ["-C", dir, "ls-files", "-z", "--cached", "--others", ignored ? "--…`.
  - Transforms each item of `listed.split("\0").filter(Boolean)`.
  On failure:
    - Delegates to `walk(dir)` (Every file under a directory, as many as a walk finds before it gives up, past `node_modules`, `.git` and what it cannot read.).

*Source: [guard.ts:1538–1547](../../../../packages/vibestack/src/guard.ts#L1538-L1547)*

### `filesUnderAll(dirs, cwd)`

The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there.

*Takes `dirs` (list of text) and `cwd` (text); returns map from text to list of text.*

```mermaid
flowchart TD
    s1(["filesUnderAll"])
    s2["Set out"]
    s1 --> s2
    s3["Set checkouts"]
    s2 --> s3
    s4["For each dir in new Set(dirs)"]
    s3 --> s4
    s5["For each [root, group] in checkouts"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to `new Map<string, string[]>()`.
- Sets the checkouts to `new Map<string, string[]>()`.
- Walks through each directory in `new Set(dirs)`:
  - When `!statOf(dir)?.isDirectory()` or `dir.split(path.sep).includes("node_modules")`:
    - Saves the directory in the out.
    - Skips to the next iteration.
  - Sets the root to nothing (`undefined`) when `statOf(path.join(dir, ".git"))`, otherwise `topLevel(path.dirname(dir))`.
  - When the root is missing:
    - Saves the directory in the out.
  - Otherwise:
    - Saves the root in the checkouts.
- Walks through each entry (`root` and `group`) in the checkouts:
  - For let at = 0; at < group.length; at += 200:
    - Calls `group.slice(at, at + 200)`.
    - Sets the listed to nothing (`undefined`).
    - Tries the following:
      - Updates the listed to `execFileSync("git", ["--literal-pathspecs", "-C", root, "ls…`.
      On failure:
        - Walks through each directory in the chunk:
          - Saves the directory in the out.
        - Skips to the next iteration.
    - Walks through each directory in the chunk:
      - Saves the directory in the out.
- Returns the out.

*Source: [guard.ts:1554–1577](../../../../packages/vibestack/src/guard.ts#L1554-L1577)*

### `hookFile(file)`

*Takes `file` (text); returns yes/no flag.*

Splits `file` on /[\\/]/, calls `parts.slice(-2)`, and returns `(name === "vibestack-hook" && parts.some((part) => part.endsWith(".git"))) || HOOK_FILES.…`.

*Source: [guard.ts:1581–1585](../../../../packages/vibestack/src/guard.ts#L1581-L1585)*

### `holdsHook(dir, cwd)`

Whether removing this directory takes a hook file of the project the call runs in with it: the folder of the agent settings, the git directory holding the launcher, or the project holding either; not another checkout, such as a linked worktree, removed from outside it.

*Takes `dir` (text) and `cwd` (text); returns yes/no flag.*

Returns whether `!(statOf(path.join(dir, ".git")) && path.relative(dir, cwd).startsWith(".."))` and `[...HOOK…`.

*Source: [guard.ts:1592–1593](../../../../packages/vibestack/src/guard.ts#L1592-L1593)*

### `configOff(args)`

Whether a `git config` call switches the hook off: it sets `vibestack.worktreeHook` to something other than true, or removes the config hook.

*Takes `args` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["configOff"])
    s2{"the first item in the arguments is not conf…?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Finds the index in args ((word) = /^vibestack…"]
    s2 --> s4
    s5{"the at is -1 or args.some((word) = /^(?:--g…?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7{"/^vibestack\./i.test(args[at]!)?"}
    s5 --> s7
    s8["Return !args.some((word) = /^(?:--unset/--u…"]
    s7 -- "Yes" --> s8
    s9(["Return true"])
    s7 --> s9
```

Returns false if the first item in the arguments is not "config", finds the position in the arguments where `/^vibestack\.worktreehook$/i.test(word)` or `/^hook…`, returns false if the at is -1 or `args.some((word) => /^(?:--get|--get-all|--get-regexp|-l|--list|get|list)$/.test(word))`, and returns `!args.some((word) => /^(?:--unset|--unset-all|unset)$/.test(word)) && !/^(?:true|yes|on|1…` when `/^vibestack\./i.test(args[at]!)`, otherwise returns true.

*Source: [guard.ts:1596–1602](../../../../packages/vibestack/src/guard.ts#L1596-L1602)*

### `turnsGuardOff(file, call)`

Whether a Write or Edit of an agent hook file takes the guard out or turns every hook off.

*Takes `file` (text) and `call` (`ToolCall`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["turnsGuardOff"])
    s2{"path.basename(file) is vibestack-hook?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["Set markers"]
    s2 --> s4
    s5["Set drops(before, after)"]
    s4 --> s5
    s6{"the call's content is present?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8(["Return call.edits ? call.edits.some(({ old…"])
    s6 --> s8
```

- Returns true if `path.basename(file)` is "vibestack-hook".
- Sets the markers to `["pre-tool", "PreToolUse"]`.
- Helper **`drops(before, after)`** — Returns `after.includes("disableAllHooks") || markers.some((marker) => before.includes(marker) && …`.
- When the call's content is present:
  - Sets the before to nothing (`undefined`).
  - Tries to updates the before to `fs.readFileSync(file, "utf8")`; if that fails, updates the before to "".
  - Delegates to `drops(before, call.content)`.
- Returns `call.edits ? call.edits.some(({ oldString, newString }) => drops(oldString, newString)) :…`.

*Source: [guard.ts:1605–1615](../../../../packages/vibestack/src/guard.ts#L1605-L1615)*

### `isEslintConfig(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether `ESLINT_CONFIG.test(file)` and `!file.split(/[\\/]/).includes("node_modules")`.

*Source: [guard.ts:1620](../../../../packages/vibestack/src/guard.ts#L1620)*

### `isPolyglotLintConfig(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether `POLYGLOT_LINT_CONFIG.test(file)` and `!file.split(/[\\/]/).includes("node_modules")`.

*Source: [guard.ts:1621](../../../../packages/vibestack/src/guard.ts#L1621)*

### `isAnyLintConfig(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether the file is an eslint config or the file is a polyglot lint config.

*Source: [guard.ts:1622](../../../../packages/vibestack/src/guard.ts#L1622)*

### `LINT_REASON(what)`

*Takes `what` (text); returns text.*

Returns ``This loosens the lint: ${what}. Only the user may loosen the lint: fix what it reports i…`.

*Source: [guard.ts:1623](../../../../packages/vibestack/src/guard.ts#L1623)*

### `uncommented(text)`

A config's text with its comments blanked out and its strings, templates and code kept where they were.

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["uncommented"])
    s2["Set out"]
    s1 --> s2
    s3["For let i = 0; i text.length; i++"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to "".
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is "/" and the next entry in the text is "/" or the next entry in the text is "*":
    - Sets the end to `endOfLine(text, i)` when the next entry in the text is "/", otherwise whether `(text.indexOf("*/", i + 2) + 1 || text.l…`.
    - Updates `out += text.slice(i, Math.min(end, text.length)).replace(/[^\n]/g,…`.
    - Updates `i` to `Math.min(end, text.length) - 1`.
  - Otherwise:
    - When the ch is '"' or the ch is "'" or the ch is "`":
      - Sets the end to `i + 1`.
      - While the end is below the text's length and the entry for the end in text is not the ch and `(ch` is `"`" || tex…`:
        - Updates `end += text[end] === "\\" ? 2 : 1`.
      - Updates `out += text.slice(i, end + 1)`.
      - Updates `i` to the end.
    - Otherwise:
      - Updates `out += ch`.
- Returns the out.

*Source: [guard.ts:1627–1643](../../../../packages/vibestack/src/guard.ts#L1627-L1643)*

### `literalAt(text, at)`

The array or object literal that opens at `at`, through its matching bracket, strings skipped.

*Takes `text` (text) and `at` (number); returns text.*

```mermaid
flowchart TD
    s1(["literalAt"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = at; i text.length; i++"]
    s2 --> s3
    s4["text.slice(at)"]
    s3 --> s4
```

- Sets the depth to 0.
- For let i = at; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"' or the ch is "'" or the ch is "`":
    - For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:
  - Otherwise:
    - When the ch is "[" or the ch is "{":
      - Increments the depth.
    - Otherwise:
      - If the ch is "]" or the ch is "}" and `--depth` is 0, delegates to `text.slice(at, i + 1)`.
- Delegates to `text.slice(at)`.

*Source: [guard.ts:1646–1656](../../../../packages/vibestack/src/guard.ts#L1646-L1656)*

### `literalsOf(text, name)`

The literals a config gives an option of this name, or a variable of this name it reads, directly or through a `const` it names, each once.

*Takes `text` (text) and `name` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["literalsOf"])
    s2["Set found"]
    s1 --> s2
    s3["Set take(at)"]
    s2 --> s3
    s4["new RegExp(String.raw(?![\w$.])${name}\b(?!\s…"]
    s3 --> s4
    s5["Set typed"]
    s4 --> s5
    s6["Set pattern"]
    s5 --> s6
    s7["For each match in text.matchAll(new RegExp(${…"]
    s6 --> s7
    s8(["Return [...found.values()]"])
    s7 --> s8
```

- Sets the found to `new Map<number, string>()`.
- Helper **`take(at)`** — If the found does not contain the at, saves the at in the found.
- Calls `new RegExp(String.raw`(?<![\w$.])${name}\b(?!\s*(?::|=(?!=)))`).test(text)`.
- Sets the typed to whether `String.raw`(?:(?` is at most `\b(?:const|let|var)\s+${name})${ANNOTATION})?``.
- Sets the pattern to whether `name === "ignores" ? String.raw`\b(?:ignores${typed}\s*(:|=(?!=))|globalIgnores\s*\…`.
- For each `match` in `text.matchAll(new RegExp(`${pattern}(?:([[{])|([A-Za-z_$][\…`:
  - When `!(match[1] === "=" && !read)`:
    - When `match[2]`:
      - Calls `take(match.index + match[0].length - 1)`.
    - Otherwise:
      - For each `decl` in `text.matchAll(new RegExp(String.raw`\b(?:const|let|var)\s+$…`:
        - Calls `take(decl.index + decl[0].length - 1)`.
- Returns `[...found.values()]`.

*Source: [guard.ts:1662–1674](../../../../packages/vibestack/src/guard.ts#L1662-L1674)*

### `strings(literal)`

*Takes `literal` (text); returns list of text.*

Transforms each item of `[...literal.matchAll(STRING)]`.

*Source: [guard.ts:1679](../../../../packages/vibestack/src/guard.ts#L1679)*

### `openers(text, positions)`

Where each bracket that encloses a position opens, for the positions asked about, strings skipped.

*Takes `text` (text) and `positions` (list of number); returns map from number to list of number.*

```mermaid
flowchart TD
    s1(["openers"])
    s2["Set out"]
    s1 --> s2
    s3["Set wanted"]
    s2 --> s3
    s4["Set stack"]
    s3 --> s4
    s5["For let i = 0; i text.length; i++"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to `new Map<number, number[]>()`.
- Sets the wanted to `new Set(positions)`.
- Sets the stack to an empty list.
- For let i = 0; i < text.length; i++:
  - If the wanted already contains `i`, saves `i` in the out.
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"' or the ch is "'" or the ch is "`":
    - For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:
  - Otherwise:
    - When the ch is "[" or the ch is "{" or the ch is "(":
      - Appends `i` to the stack.
    - Otherwise:
      - If the ch is "]" or the ch is "}" or the ch is ")", calls `stack.pop()`.
- Returns the out.

*Source: [guard.ts:1682–1692](../../../../packages/vibestack/src/guard.ts#L1682-L1692)*

### `walkTopLevel(text, from, to, visit)`

Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.

*Takes `text` (text), `from` (number), `to` (number), and `visit` (function returning yes/no flag or nothing).*

- Sets the depth to 0.
- For let i = from; i < to; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"' or the ch is "'" or the ch is "`":
    - For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:
  - Otherwise:
    - When the ch is "[" or the ch is "{" or the ch is "(":
      - Increments the depth.
    - Otherwise:
      - When the ch is "]" or the ch is "}" or the ch is ")":
        - Decrements the depth.
      - Otherwise:
        - Returns if the depth is 0 and `visit(ch, i)` is true.

*Source: [guard.ts:1695–1704](../../../../packages/vibestack/src/guard.ts#L1695-L1704)*

### `statements(text)`

The top-level statements of a config, split at a `;` or at a line that starts a declaration, an import or an export, outside brackets.

*Takes `text` (text); returns list of text.*

Sets the out to an empty list, sets the from to 0, calls `walkTopLevel(text, 0, text.length, (ch, i) => { if (ch === ";" || (ch === "\n" && /^\s*…` (Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.), and returns `[...out, text.slice(from)]`.

*Source: [guard.ts:1707–1717](../../../../packages/vibestack/src/guard.ts#L1707-L1717)*

### `spanAt(text, at)`

The call, array or object literal that opens at `at`, through its matching bracket, strings skipped.

*Takes `text` (text) and `at` (number); returns text.*

```mermaid
flowchart TD
    s1(["spanAt"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = at; i text.length; i++"]
    s2 --> s3
    s4["text.slice(at)"]
    s3 --> s4
```

- Sets the depth to 0.
- For let i = at; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"' or the ch is "'" or the ch is "`":
    - For i++; i < text.length && text[i] !=…; i += text[i] === "\\" ? 2 : 1:
  - Otherwise:
    - When the ch is "[" or the ch is "{" or the ch is "(":
      - Increments the depth.
    - Otherwise:
      - If `(ch === "]" || ch === "}" || ch === ")")` and `--depth` is 0, delegates to `text.slice(at, i + 1)`.
- Delegates to `text.slice(at)`.

*Source: [guard.ts:1729–1738](../../../../packages/vibestack/src/guard.ts#L1729-L1738)*

### `unfiltered(text)`

Text with the string keys of computed members inside its `.filter(…)` calls blanked, as the preset in `.filter((rule) => rule in configs["strict-type-checked"].rules)`: a filter only narrows a list, so a name it reads is no rule the list turns off.

*Takes `text` (text); returns text.*

- Sets the out to the text.
- Walks through each match in `text.matchAll(/\.filter\s*\(/g)`:
  - Sets the open to `match.index + match[0].length - 1`.
  - Calls `spanAt(text, open)` (The call, array or object literal that opens at `at`, through its matching bracket, strings skipped.).
  - Updates the out to whether `out.slice(0, open) + call.replace(/(?` is at most `[\w$\])]\s*\[\s*)(["…`.
- Returns the out.

*Source: [guard.ts:1745–1752](../../../../packages/vibestack/src/guard.ts#L1745-L1752)*

### `computedOff(text)`

The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix.

*Takes `text` (text); returns `{ strings: string[]; lists: Map<string, string[]>; }`.*

```mermaid
flowchart TD
    s1(["computedOff"])
    s2["Set found"]
    s1 --> s2
    s3["Set lists"]
    s2 --> s3
    s4["For each statement in statements(text)"]
    s3 --> s4
    s5(["Return { strings: found, lists }"])
    s4 --> s5
```

- Sets the found to an empty list.
- Sets the lists to `new Map<string, string[]>()`.
- Walks through each statement in `statements(text)`:
  - Filters `[...statement.matchAll(/(["'`])(?:off|warn)\1/g)].map((match) => match.index)` ((at) => !SEVERITY_KEYED.test(statement.slice(0, at))).
  - When `bare.length`:
    - Calls `openers(statement, bare)` (Where each bracket that encloses a position opens, for the positions asked about, strings skipped.).
    - Calls `new RegExp(String.raw`^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)${ANNOTAT…`.
    - Sets the spans to `new Map<number, string>()`.
    - Walks through each at in the bare:
      - Sets the stack to `enclosing.get(at)` (falling back to an empty list).
      - Calls `stack.findLastIndex((open) => statement[open] === "{" && !/=>\s*$/.test(statement.slice…`.
      - Sets the open to -1 when the object is -1, otherwise the next entry in the stack (falling back to `stack[object]!`).
      - If the spans does not contain the open, saves the open in the spans.
    - Walks through each entry (`open` and `span`) in the spans:
      - Filters `strings(unfiltered(span))` to items where the value is neither "off" nor "warn".
      - Filters the values to items where `/\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.test(value)`.
      - Sets the prefix to whether `templates.length === 1 ? /^([^$]*)\$\{\s*[A-Za-z_$][\w$]*\s*\}$/.exec(templates[0]!…`.
      - Sets the off to the values when the prefix is missing, otherwise `values.filter((value) => value !== templates[0]).ma…`.
      - Appends `...off` to the found.
      - If the open is -1 and the declared exists, saves `declared[1]!` in the lists.
- Returns `{ strings: found, lists }`.

*Source: [guard.ts:1760–1784](../../../../packages/vibestack/src/guard.ts#L1760-L1784)*

### `properties(literal)`

The top-level properties of an object literal: each key's value as text, and the names it spreads.

*Takes `literal` (text); returns `{ values: Map<string, string>; spreads: string[]; }`.*

- Sets the values to `new Map<string, string>()`.
- Sets the spreads to an empty list.
- Sets the from to 1.
- Helper **`take(to)`:**
  - Trims whitespace from `literal.slice(from, to)`.
  - Calls `/^(["'`]?)([\w$-]+)\1\s*:\s*([^]*)$/.exec(piece)`.
  - When the pair exists:
    - Saves `pair[2]!` in the values.
  - Otherwise:
    - If the piece starts with "...", appends `piece.slice(3).trim()` to the spreads.
- Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { take(i); fr…` (Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.).
- Calls `take(literal.length - 1)`.
- Returns `values` and `spreads`.

*Source: [guard.ts:1787–1801](../../../../packages/vibestack/src/guard.ts#L1787-L1801)*

### `declaredAs(text, name)`

The array or object literal a `const`, `let` or `var` of this name holds, where it holds one.

*Takes `text` (text) and `name` (text); returns optional text.*

Returns nothing (`undefined`) if `!/^[A-Za-z_$][\w$]*$/.test(name)`, calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…`, and returns `match ? literalAt(text, match.index + match[0].length - 1) : undefined`.

*Source: [guard.ts:1804–1808](../../../../packages/vibestack/src/guard.ts#L1804-L1808)*

### `globForms(glob)`

The forms a narrower glob is matched in as a path: one for each alternative of its braces, an extglob group such as `!(x)` read as the `*` that holds all it matches, and a `**` segment both as nothing (but at the end, where it names files below) and as two segments, so only a `**` of the wider glob takes it in.

*Takes `glob` (text); returns list of text.*

Delegates to `expandBraces(glob).flatMap((alternative) => { let plain = alternative; for (let last = …`.

*Source: [guard.ts:1819–1828](../../../../packages/vibestack/src/guard.ts#L1819-L1828)*

### `covered(glob, within)`

Whether `glob` names only files `within` names, as a narrower glob does.

*Takes `glob` (text) and `within` (text); returns yes/no flag.*

Returns `glob === within || globForms(glob).every((form) => path.posix.matchesGlob(form, within))`.

*Source: [guard.ts:1831](../../../../packages/vibestack/src/guard.ts#L1831)*

### `takesIn(other, reach)`

Whether `other` reaches every file `reach` does: a glob that covers its glob, leaving out none it takes in.

*Takes `other` (`Reach`) and `reach` (`Reach`); returns yes/no flag.*

Returns whether the other's rule is the reach's rule and `covered(reach.glob, other.glob)` and `other.ignores.every((igno…`.

*Source: [guard.ts:1840–1841](../../../../packages/vibestack/src/guard.ts#L1840-L1841)*

### `alternatives(glob)`

The alternatives of a glob's braces, or the glob itself where it has more than the guard expands.

*Takes `glob` (text); returns list of text.*

Calls `expandBraces(glob)` (A word with its brace expansions made as bash makes them, `a{b,c}d` and `{1..3}`; a `${…}`, `{}` or a group of one is left as it is.), then returns whether the all's length is below `1024 ? all : [glob]`.

*Source: [guard.ts:1844](../../../../packages/vibestack/src/guard.ts#L1844)*

### `takenIn(list, reach)`

Whether the reaches in `list` take in every file `reach` does between them: each alternative of its braces by one of them.

*Takes `list` (list of `Reach`) and `reach` (`Reach`); returns yes/no flag.*

Checks whether every item in `alternatives(reach.glob)` satisfies `list.some((other) => takesIn(other, { ...reach, g…`.

*Source: [guard.ts:1847](../../../../packages/vibestack/src/guard.ts#L1847)*

### `uncovered(before, after)`

The reaches in `after` that the reaches in `before` of the same rule do not take in: one for a glob they did not cover, or that leaves out less than they did.

*Takes `before` (list of `Reach`) and `after` (list of `Reach`); returns list of `Reach`.*

Filters the after to items where `!takenIn(before, reach)`.

*Source: [guard.ts:1850](../../../../packages/vibestack/src/guard.ts#L1850)*

### `reachKey(reach)`

A reach said as text, its options as they read once consts are resolved and spacing, commas and quotes are set aside.

*Takes `reach` (`Reach`); returns text.*

Joins `[reach.rule, reach.glob, ...reach.ignores, reach.options === undefined ? "" : optionText(reach.options)]` with "\0".

*Source: [guard.ts:1853](../../../../packages/vibestack/src/guard.ts#L1853)*

### `unescaped(text)`

The value a string literal's text holds once its escapes are read.

*Takes `text` (text); returns text.*

Delegates to `text.replace(/\\(?:x([\da-fA-F]{2})|u\{([\da-fA-F]{1,6})\}|u([\da-fA-F]{4})|\r?\n|([^])…`.

*Source: [guard.ts:1859–1863](../../../../packages/vibestack/src/guard.ts#L1859-L1863)*

### `optionTokens(literal)`

The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.

*Takes `literal` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["optionTokens"])
    s2["Set out"]
    s1 --> s2
    s3["For let i = 0; i literal.length;"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty list.
- For let i = 0; i < literal.length; :
  - Sets the ch to the entry for `i` in literal.
  - When `/[\s,;]/.test(ch)`:
    - Increments `i`.
    - Skips to the next iteration.
  - Sets the raw to `/^String\s*\.\s*raw\s*`/.exec(literal.slice(i))?.[0]`.
  - When the ch is '"' or the ch is "'" or the ch is "`" or the raw exists:
    - Sets the open to `i + raw.length - 1` when the raw exists, otherwise `i`.
    - Sets the quote to the entry for the open in literal.
    - Sets `j` to `open + 1`.
    - For ; j < literal.length && literal…; j += literal[j] === "\\" ? 2 …:
    - Calls `literal.slice(open + 1, j)`.
    - When the raw exists and `body.includes("${")`:
      - Appends "String" to the out.
      - Updates `i` to the open.
      - Skips to the next iteration.
    - Appends ``"${raw ? body : unescaped(body)}`` to the out.
    - Updates `i` to `j + 1`.
    - Skips to the next iteration.
  - Sets the word to `/^(?:\.\.\.|[A-Za-z_$][\w$]*|-?\d[\w.]*)/.exec(literal.slice(i))?.[0]`.
  - Appends the word (falling back to the ch) to the out.
  - Updates `i += word?.length ?? 1`.
- Returns the out.

*Source: [guard.ts:1866–1887](../../../../packages/vibestack/src/guard.ts#L1866-L1887)*

### `parseOption(text, literal, depth?)`

The options a literal gives, each name in it that a `const` of the config holds read as that const's literal (four deep at most), spreads taken in place, an inline list's too, and a spread list's `.map((item) => …)` read as what it gives for each item.

*Takes `text` (text), `literal` (text), and optional `depth` (number); returns `Option`.*

- Calls `optionTokens(literal)` (The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.).
- Sets the at to 0.
- Sets the bound to `new Map<string, Option>()`.
- Helper **`resolved(name)`:**
  - If the bound already contains the name, looks up the name in the bound.
  - Sets the held to `declaredAs(text, name)` when the depth is below 4, otherwise nothing (`undefined`).
  - Returns whether the held is `undefined ? undefined : parseOption(text, held, depth + 1)`.
- Helper **`call()`:**
  - Sets the from to the at.
  - For let open = 0; at < tokens.length; :
    - Sets the next to `tokens[at++]`.
    - Updates `open += next === "(" ? 1 : next === ")" ? -1 : 0`.
    - If the open is missing, exits the loop.
  - Joins `tokens.slice(from, at)` with " ".
- Helper **`mapped(list, name)`:**
  - Returns nothing (`undefined`) if the entry for the at in tokens is not "." or the next entry in the tokens is not "map" or `tokens[at + 2]` is not "(".
  - Updates `at += 2`.
  - Sets the from to the at.
  - Sets the parens to tokens[at + 1] === "(.
  - Sets the parameter to tokens[at + (parens ? 2 : 1)] ?? ".
  - Sets the arrow to `at + (parens ? 4 : 2)`.
  - When the list's kind is "list" and `/^[A-Za-z_$][\w$]*$/.test(param)` and `(!parens || tokens[at + 3] === ")")` and `tokens[arrow] === "="` and `tokens[arrow +…`:
    - Sets the wrapped to tokens[arrow + 2] === "(.
    - Sets the body to `arrow + (wrapped ? 3 : 2)`.
    - Sets the outer to the bound.
    - Transforms each item of the list's items.
    - Updates the bound to the outer.
    - If the wrapped is missing or `tokens[at++]` is ")", returns the items if `tokens[at++]` is ")".
  - Updates the at to the from.
  - Returns `[{ kind: "name", value: `...${list === undefined ? name : optionText(list)}.map${call()}`…`.
- Helper **`value()`:**
  - Sets the token to tokens[at++] ?? ".
  - When the token is "[":
    - Sets the items to an empty list.
    - While the at is below the tokens' length and the entry for the at in tokens is not "]":
      - When the entry for the at in tokens is "...":
        - Increments the at.
        - Sets the name to "" when the entry for the at in tokens is "[", otherwise tokens[at++] ?? ".
        - Sets the spread to `resolved(name)` when the name exists, otherwise `value()`.
        - Appends `...mapped(spread, name)` (falling back to whether `(spread?.kind` is `"list" ? sprea…`) to the items.
      - Otherwise:
        - Appends `value()` to the items.
    - Increments the at.
    - Returns a `"list"` record with `items`.
  - When the token is "{":
    - Sets the entries to an empty list.
    - While the at is below the tokens' length and the entry for the at in tokens is not "}":
      - Sets the key to tokens[at++] ?? ".
      - When the key is "...":
        - Sets the name to tokens[at++] ?? ".
        - Calls `resolved(name)`.
        - Appends whether `...spread?.kind` is `"object" ? spread.entries : [[`...${nam…` to the entries.
      - Otherwise:
        - When the entry for the at in tokens is ":":
          - Increments the at.
          - Appends `[key.replace(/^"/, ""), value()]` to the entries.
        - Otherwise:
          - Appends `[key, resolved(key) ?? { kind: "name", value: key }]` to the entries.
    - Increments the at.
    - Returns a `"object"` record with `entries`.
  - Returns a `"string"` record with `value` if the token starts with '"'.
  - Returns a `"number"` record with `value` if `/^-?\d/.test(token)`.
  - Sets the name to the token.
  - While the entry for the at in tokens is "." or the entry for the at in tokens is "(":
    - When `tokens[at++]` is ".":
      - Updates `name += `.${tokens[at++] ?? ""}``.
    - Otherwise:
      - Sets the open to 1.
      - Updates `name += "("`.
      - While the at is below the tokens' length and the open exists:
        - Sets the next to `tokens[at++]`.
        - Updates `open += next === "(" ? 1 : next === ")" ? -1 : 0`.
        - Updates `name += next === ")" && !open ? ")" : `${next} ``.
  - Returns whether `/^[A-Za-z_$][\w$]*$/.test(name)` and `!/^(?:true|false|null|undefined)$/.test(name) ? resolv…`.
- Delegates to `value()`.

*Source: [guard.ts:1894–1956](../../../../packages/vibestack/src/guard.ts#L1894-L1956)*

### `optionText(option)`

Options as one line of text, the same for any spacing, commas, quotes or const that leaves them the same.

*Takes `option` (`Option`); returns text.*

Returns whether `option.kind === "list" ? `[${option.items.map(optionText).join(",")}]` : option.kind === …`.

*Source: [guard.ts:1959–1960](../../../../packages/vibestack/src/guard.ts#L1959-L1960)*

### `leavesOf(option, rule, keys?, permits?)`

The values at the ends of options, a message left out, and a selector of no-restricted-syntax where its bare string would be; one lets more through under an allow, ignore, except or skip key, or in the `from` of a boundaries policy that allows.

*Takes `option` (`Option`), `rule` (text), optional `keys` (list of text), and optional `permits` (yes/no flag); returns list of `Leaf`.*

If the option is a list, delegates to `option.items.flatMap((item) => leavesOf(item, rule, keys, permits))`, returns `[{ kind: option.kind, path: keys.join("."), value: option.value, permits }]` if the option is not an object, sets the allows to `rule === "boundaries/dependencies" && option.entries.some(([key]) => key === "allow…`, and delegates to `option.entries.filter(([key]) => key !== "message").flatMap(([key, value]) => leavesOf(…`.

*Source: [guard.ts:1969–1975](../../../../packages/vibestack/src/guard.ts#L1969-L1975)*

### `looser(before, after, rule)`

Whether options `after` may let through what `before` did not: a string they held that holds back, gone; a string that lets through, added; a number at a key raised past one it replaces, or taken away; a name or flag changed. A term added to a list of bans, a lower limit or a narrower allow list is stricter and passes.

*Takes `before` (list of `Option`), `after` (list of `Option`), and `rule` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["looser"])
    s2["before.flatMap((option) = leavesOf(option, ru…"]
    s1 --> s2
    s3["after.flatMap((option) = leavesOf(option, rul…"]
    s2 --> s3
    s4["Set has(list, leaf)"]
    s3 --> s4
    s5{"was.some((leaf) = leaf.kind === string && !…?"}
    s4 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7{"is.some((leaf) = leaf.kind === string && le…?"}
    s5 --> s7
    s8["Return true"]
    s7 -- "Yes" --> s8
    s9{"was.some((leaf) = leaf.kind === name && !ha…?"}
    s7 --> s9
    s10["Return true"]
    s9 -- "Yes" --> s10
    s11{"is.some((leaf) = leaf.kind === name && !has…?"}
    s9 --> s11
    s12["Return true"]
    s11 -- "Yes" --> s12
    s13["Set numbers(list, path)"]
    s11 --> s13
    s14["For each path in new Set([...was, ...is].filt…"]
    s13 --> s14
    s15(["Return false"])
    s14 --> s15
```

- Calls `before.flatMap((option) => leavesOf(option, rule))`.
- Calls `after.flatMap((option) => leavesOf(option, rule))`.
- Helper **`has(list, leaf)`** — Checks whether any item in the list has kind matches `leaf.kind && other.path === leaf.…`.
- Returns true if `was.some((leaf) => leaf.kind === "string" && !leaf.permits && !has(is, leaf))`.
- Returns true if `is.some((leaf) => leaf.kind === "string" && leaf.permits && !has(was, leaf))`.
- Returns true if `was.some((leaf) => leaf.kind === "name" && !has(is, leaf) && !(leaf.permits && leaf.value === "true"))`.
- Returns true if `is.some((leaf) => leaf.kind === "name" && !has(was, leaf) && !(leaf.permits && leaf.value === "false"))`.
- Helper **`numbers(list, path)`** — Transforms each item of `list.filter((leaf) => leaf.kind === "number" && leaf.path === path)`.
- Walks through each path in `new Set([...was, ...is].filter((leaf) => leaf.kind === "num…`:
  - Calls `gained(numbers(is, path), numbers(was, path))` (The entries of `after` that `before` has fewer of.).
  - Calls `gained(numbers(was, path), numbers(is, path))` (The entries of `after` that `before` has fewer of.).
  - Returns true if `lost.length` and the added's length is missing or `added.some((value) => lost.some((old) => value > old) || (!lost.length && is.some((leaf) => leaf.path ===…`.
- Returns false.

*Source: [guard.ts:1982–1995](../../../../packages/vibestack/src/guard.ts#L1982-L1995)*

### `expressionKey(expression, list)`

An expression a config gives `files`, as a key that is the same for the same files: its strings read by value, a const that holds a list of globs read as that list, and the parameters of its arrow functions numbered, so a renamed const, a quote of the other kind or other spacing changes nothing. It holds no glob syntax, so it matches only itself.

*Takes `expression` (text) and `list` (optional function returning list of text); returns text.*

- Calls `optionTokens(expression)` (The tokens of an option literal: strings by value behind a `"` (a `String.raw` template by its raw text), numbers, names and punctuation, with spacing and commas left out.).
- Sets the parameters to `new Map<string, string>()`.
- Calls `tokens.forEach((token, at) => { const arrow = tokens[at + 1] === "=" && tokens[at + 2] …`.
- Joins `tokens.map((token, at) => {
    if (!/^[A-Za-z_$][\w$]*$/.test(token) || tokens[at - 1] === ".") return token;
    const held = parameters.get(token) ?? list(token);
    return typeof held === "string" ? held : held === undefined ? token : JSON.stringify(held);
  })` with " ".
- Returns ``expression:${Buffer.from(normal).toString("hex")}``.

*Source: [guard.ts:2005–2017](../../../../packages/vibestack/src/guard.ts#L2005-L2017)*

### `lintTerms(raw)`

What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.

*Takes `raw` (text); returns `{ ratchets: Map<string, number>; ratchetNames: Map<string, string>; expressions: Map<string, string>; presets: Preset[]; imports: Map<string, { module: string; name: string; }>; t…`.*

- Calls `uncommented(raw)` (A config's text with its comments blanked out and its strings, templates and code kept where they were.).
- Sets the ratchets to `new Map<string, number>()`.
- Sets the ratchet names to `new Map<string, string>()`.
- Sets the rest to the text.
- Sets the lefts to `[...text.matchAll(/(?<![\w$.])left\s*:\s*(?:([A-Za-z_$][\w$]*)|\{)/g)]`.
- Calls `openers(text, lefts.map((match) => match.index))` (Where each bracket that encloses a position opens, for the positions asked about, strings skipped.).
- Sets the maps to `[...[["commented", "code/comments"], ["scheduled", "code/effects"]].flatMap(([map, …`.
- Walks through each entry (`map`, `rule`, and `literal`) in the maps:
  - When `!(map !== "commented" && map !== "scheduled" && !RATCHET_MAP.test(literal))`:
    - Updates the rest to `rest.replace(literal, " ".repeat(literal.length))`.
    - If the ratchet names does not contain the rule, saves the rule in the ratchet names.
    - For each `[, , file, count]` in `literal.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*:\s*(\d…`:
      - Updates `Stores ``${rule} ${file}`` → `Math.max(ratchets.get(`${rule} ${file}`) ?? 0, …` in `ratchets``.
- Helper **`named(pair, key, within)`** — Returns `[...[...within.matchAll(pair)].map((match) => match[2]!), ...[...within.matchAll(key)].ma…`.
- Calls `computedOff(rest)` (The rules a severity turns off that the guard cannot pair with a name, as `Object.fromEntries(list.map((rule) => [rule, "off"]))` does: the strings of the call or list around it inside the nearest object, or of the whole statement where no object holds it, under the name a declaration gives that list; where the call names each rule through one template such as `` `@typescript-eslint/${rule}` ``, each string with the template's prefix.).
- Helper **`uses(name, within)`** — Returns `[...within.matchAll(new RegExp(String.raw`(?:(?<=\.\.\.)|(?<![\w$.]))${name.replaceAll("$…`.
- Helper **`globs(value, depth)`:**
  - Returns nothing (`undefined`) if the value is missing.
  - Helper **`resolved(name)`** — Sets the literal to `declaredAs(rest, name)` when the depth is below 4, otherwise nothing (`undefined`), then returns `literal ? globs(literal, depth + 1)` (falling back to `[] : [name]`).
  - Returns `[...strings(value.replace(/\.\.\.\s*[A-Za-z_$][\w$]*/g, "")), ...[...value.matchAll(/\.\.…` if the value starts with "[".
  - If `/^[A-Za-z_$][\w$]*$/.test(value)`, delegates to `resolved(value)`.
  - Sets the keyed to `/^Object\s*\.\s*keys\s*\(\s*([A-Za-z_$][\w$]*|\{[^]*\})\s*\)$/.exec(value)?.[1]`.
  - Sets the object to nothing (`undefined`) when the keyed is missing, otherwise `keyed.startsWith("{") ? keyed : declaredAs(text, …`.
  - If the object is set and `RATCHET_KEYS.test(object)`, maps each item of `[...object.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*:|([A-Za-z_$][\w$]*)\s*:/g)]` ((match) => match[2] ?? match[3]!).
  - Calls `expressionKey(value, (name) => { const literal = depth < 4 ? declaredAs(rest, name) : u…` (An expression a config gives `files`, as a key that is the same for the same files: its strings read by value, a const that holds a list of globs read as that list, and the parameters of its arrow functions numbered, so a renamed const, a quote of the other kind or other spacing changes nothing. It holds no glob syntax, so it matches only itself.).
  - Saves the key in the expressions.
  - Returns `[key]`.
- Sets the expressions to `new Map<string, string>()`.
- Maps each item of `[...rest.matchAll(/(?<![\w$."'`])(?:files|rules|ignores)\s*:/g)]` ((match) => match.index).
- Calls `openers(rest, keys)` (Where each bracket that encloses a position opens, for the positions asked about, strings skipped.).
- Sets the blocks to `new Set(keys.filter((at) => !rest.startsWith("ignores", at)).map((at) => enclosing.…`.
- Sets the global to the text.
- Walks through each at in `keys.filter((key) => rest.startsWith("ignores", key) && blo…`:
  - Sets the value to `rest.indexOf(":", at) + 1`.
  - Sets the start to `value + (/^\s*/.exec(rest.slice(value))?.[0].length ?? 0)`.
  - Sets the end to whether `start + (rest[start]` is `"[" ? literalAt(rest, start).length : (/^[\w$]*/.exec(rest…`.
  - Updates the global to `global.slice(0, at) + " ".repeat(end - at) + global.slice(e…`.
- Sets the off reach to an empty list.
- Sets the error reach to an empty list.
- Sets the option reach to an empty list.
- Helper **`optionsIn(within)`** — Returns `new Map([...within.matchAll(OPTIONED)].map((match) => [match[2]!, parseOption(rest, liter…`.
- Sets the presets to an empty list.
- Sets the pathed to `[...rest.matchAll(PRESET_PATH)]`.
- Calls `openers(rest, pathed.map((match) => match.index))` (Where each bracket that encloses a position opens, for the positions asked about, strings skipped.).
- Walks through each match in the pathed:
  - If `!(around.get(match.index) ?? []).some((open) => rest[open] === "{")`, appends an object containing `expression`, `glob`, `ignores`, and `at` to the presets.
- Walks through each open in the blocks:
  - Calls `properties(literalAt(rest, open))` (The top-level properties of an object literal: each key's value as text, and the names it spreads.).
  - Sets the files to `globs(values.get("files"))` (falling back to `["**"]`).
  - Sets the ignores to `globs(values.get("ignores"))` (falling back to an empty list).
  - Sets the extended to values.get("extends") ?? ".
  - When the extended starts with "[":
    - Walks through each expression in `listItems(extended)`:
      - Appends `...files.map((glob) => ({ expression, glob, ignores, at: op…` to the presets.
  - Sets the value to values.get("rules") ?? ".
  - Sets the scanned to `/^[A-Za-z_$][\w$]*$/.test(value) ? declaredAs(rest, value)` (falling back to " : value).
  - Sets the lists to `[value, ...[...scanned.matchAll(/\.\.\.\s*([A-Za-z_$][\w$]*)/g)].map((match) => mat…`.
  - Walks through each name in the lists:
    - If the computed's lists does not contain the name and `/^[A-Za-z_$][\w$]*$/.test(name)` and the name is not the value, updates `scanned += ` ${declaredAs(rest, name) ?? ""}``.
  - Sets the off to `new Set([...named(OFF_PAIR, OFF_KEY, scanned), ...computedOff(scanned).strings, ...…`.
  - Calls `optionsIn(scanned)`.
  - Walks through each rule in the off:
    - Appends `...files.map((glob) => ({ rule, glob, ignores, at: open }))` to the off reach.
  - Walks through each rule in `new Set(named(ERROR_PAIR, ERROR_KEY, scanned))`:
    - Appends `...files.map((glob) => ({ rule, glob, ignores, at: open, op…` to the error reach.
  - Walks through each entry (`rule` and `options`) in the given:
    - If the optioned rules (`OPTIONED_RULES`) already contains the rule, appends `...files.map((glob) => ({ rule, glob, ignores, at: open, op…` to the option reach.
- Sets the spreads to `new Map<string, number>()`.
- Walks through each entry (`name` and `list`) in the computed's lists:
  - Walks through each rule in the list:
    - Saves the rule in the spreads.
- Transforms each item of `[...rest.matchAll(OPTIONED)].filter((match) => OPTIONED_RULES.has(match[2]!))`.
- Maps each item of `[...rest.matchAll(/\b(reportUnusedDisableDirectives|reportUnusedInlineConfigs)\s*:\s*([^,}\s]+)/g)].filter((match) => !/^(?:(["'`])error\1|2)$/.test(match[2]!))` ((match) => match[1]!).
- Returns an object containing `ratchets`, `expressions`, `imports`, and `text`.

*Source: [guard.ts:2027–2107](../../../../packages/vibestack/src/guard.ts#L2027-L2107)*

### `gained(before, after)`

The entries of `after` that `before` has fewer of.

*Takes `before` (list of `T`) and `after` (list of `T`); returns list of `T`.*

Sets the left to `[...before]`, then filters the after to items where `{ const at = left.indexOf(entry); if (at === -1)…`.

*Source: [guard.ts:2110–2113](../../../../packages/vibestack/src/guard.ts#L2110-L2113)*

### `byRule(reaches, what, shown?)`

Reaches said rule by rule, each glob as the config wrote it: `it turns max-lines-per-function off for apps/**, packages/** as well`.

*Takes `reaches` (list of `Reach`), `what` (text), and optional `shown` (function returning text); returns list of text.*

- Sets the rules to `new Map<string, string[]>()`.
- Walks through each item in the reaches:
  - Saves the rule in the rules.
- Transforms each item of `[...rules]`.

*Source: [guard.ts:2116–2120](../../../../packages/vibestack/src/guard.ts#L2116-L2120)*

### `released(was, is, file)`

Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s.

*Takes `was` (`LintTerms`), `is` (`LintTerms`), and `file` (text); returns function returning yes/no flag.*

- Helper **`unturned(name, from)`** — Returns `!is.offReach.some((off) => off.rule === name && off.at > from)`.
- Helper **`given(reach)`** — Returns whether the reach's options kind is `"list" ? reach.options.items.slice(1) : []`.
- Helper **`allowance({ rule, ...reach })`:**
  - Calls `given({ rule, ...reach }).flatMap((item) => leavesOf(item, rule))`.
  - Returns false if the leaves' length is missing or `!leaves.every((leaf) => leaf.permits)`.
  - Helper **`reaching(preset)`** — Returns whether `takesIn({ ...preset, rule }, { rule, ...reach })` or `covered(preset.glob, reach.glob)`.
  - Filters the is' presets to items where `takesIn({ ...preset, rule }, { rule, ...reach }…`.
  - Checks whether any item in the holding satisfies `!is.presets.some((later) => later.at > preset.a…`.
- Helper **`ratchet(reach)`** — Returns `given(reach).some((item) => item.kind === "object" && item.entries.some(([key]) => key ==…`.
- Returns `(reach) => allowance(reach) || ratchet(reach)`.

*Source: [guard.ts:2130–2143](../../../../packages/vibestack/src/guard.ts#L2130-L2143)*

### `stillHeld(rule, was, is, without)`

Whether a rule an edit holds at error in fewer places is still held for each file it was: every entry it took the rule out of is taken in by one that still holds it, with options no looser and no entry after that one turning it off, or was one it could go without.

*Takes `rule` (text), `was` (`LintTerms`), `is` (`LintTerms`), and `without` (function returning yes/no flag); returns yes/no flag.*

Sets the kept to `new Set(is.errorReach.map(reachKey))`, filters the was' error reach to items whose rule matches `rule && !kept.has(reachKey(reach))`, sets the fewer to `was.held.filter((name) => name === rule).length - is.held.filter((name) => name ===…`, and returns `new Set(removed.map((reach) => reach.at)).size >= fewer && removed.length > 0 && removed.…`.

*Source: [guard.ts:2150–2157](../../../../packages/vibestack/src/guard.ts#L2150-L2157)*

### `listItems(literal)`

The items of an array literal, as text.

*Takes `literal` (text); returns list of text.*

- Sets the out to an empty list.
- Sets the from to 1.
- Calls `walkTopLevel(literal, 1, literal.length - 1, (ch, i) => { if (ch === ",") { out.push(li…` (Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.).
- Appends `literal.slice(from, -1).trim()` to the out.
- Filters the out to items `Boolean`.

*Source: [guard.ts:2166–2174](../../../../packages/vibestack/src/guard.ts#L2166-L2174)*

### `importsOf(text)`

What a config imports, by the name it binds: the module and the export, `default` or `*` for the whole module.

*Takes `text` (text); returns map from text to `{ module: string; name: string; }`.*

```mermaid
flowchart TD
    s1(["importsOf"])
    s2["Set out"]
    s1 --> s2
    s3["For each match in text.matchAll(/\bimport\s+(…"]
    s2 --> s3
    s4["For each match in text.matchAll(/\b(?:const/l…"]
    s3 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Sets the out to `new Map<string, { module: string; name: string }>()`.
- Walks through each match in `text.matchAll(/\bimport\s+(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?…`:
  - Sets the module to `match[5]`.
  - If `match[1]`, saves `match[1]` in the out.
  - If `match[2]`, saves `match[2]` in the out.
  - Walks through each named in `(match[3] ?? "").split(",")`:
    - Splits `named.trim()` on /\s+as\s+/.
    - If the name exists, saves `bound ?? name` in the out.
- Walks through each match in `text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=…`:
  - Saves `match[1]!` in the out.
- Returns the out.

*Source: [guard.ts:2177–2187](../../../../packages/vibestack/src/guard.ts#L2177-L2187)*

### `declaredExpression(text, name)`

The expression a `const`, `let` or `var` of this name is given, through the end of its statement.

*Takes `text` (text) and `name` (text); returns optional text.*

- Calls `new RegExp(String.raw`\b(?:const|let|var)\s+${name.replaceAll("$", "\\$")}${ANNOTATION}…`.
- Returns nothing (`undefined`) if the match is missing.
- Sets the from to `match.index + match[0].length`.
- Sets the end to the text's length.
- Calls `walkTopLevel(text, from, text.length, (ch, i) => { if (ch === ";" || ch === "\n") { end…` (Visits each top-level character (depth 0, outside quoted strings) in `text[from..to)`; stops early if `visit` returns true.).
- Trims whitespace from `text.slice(from, end)`.

*Source: [guard.ts:2190–2199](../../../../packages/vibestack/src/guard.ts#L2190-L2199)*

### `severityOf(setting)`

The severity a rule setting gives: `"error"`, `2` or a list that starts with one is an error; anything else set turns it off or to a warning.

*Takes `setting`; returns `Severity`.*

Returns whether `setting === undefined ? undefined : (Array.isArray(setting) ? setting[0] : setting) === "…`.

*Source: [guard.ts:2205](../../../../packages/vibestack/src/guard.ts#L2205)*

### `presetRules(value)`

The rules a loaded preset sets, an array's entries merged in order, each entry's last word winning.

*Takes `value`; returns optional map from text to any value.*

If the value is an array, delegates to `Object.assign({}, ...value.map((item) => presetRules(item) ?? {}))`, returns nothing (`undefined`) if the value is not an object or the value is not set, sets the rules to `(value as { rules?: unknown }).rules`, and returns `typeof rules === "object" && rules !== null ? rules as Record<string, unknown> : {}`.

*Source: [guard.ts:2208–2213](../../../../packages/vibestack/src/guard.ts#L2208-L2213)*

### `presetSeverity(file, terms, expression, rule, depth?)`

What a preset a config extends says of a rule: a path through an installed module's `configs` read from the loaded module, as `js.configs.recommended` from `@eslint/js`; a call of a function a module exports, as `designSystem(…)`, or a const one gives, from the text of the file it comes from, which holds the rule at error or off where it says so.

*Takes `file` (text), `terms` (`LintTerms`), `expression` (text), `rule` (text), and optional `depth` (number); returns `Severity`.*

```mermaid
flowchart TD
    s1(["presetSeverity"])
    s2["Trims whitespace from expression.replace(/^\.…"]
    s1 --> s2
    s3["Set called"]
    s2 --> s3
    s4["/^([A-Za-z_$][\w$]*)((?:\s*(?:\.\s*[\w$-]+/\[…"]
    s3 --> s4
    s5["Set root"]
    s4 --> s5
    s6{"the root is missing?"}
    s5 --> s6
    s7["Return unknown"]
    s6 -- "Yes" --> s7
    s8["terms.imports.get(root)"]
    s6 --> s8
    s9{"the source is missing?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["createRequire(file)"]
    s9 --> s11
    s12{"the called is present or the source's modul…?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["Maps each item of [...(named?.[2] ?? ).matchA…"]
    s12 --> s14
    s15["Set cached"]
    s14 --> s15
    s16{"the preset cache does not contain the cached?"}
    s15 --> s16
    s17["Handle branch"]
    s16 -- "Yes" --> s17
    s18["presetCache.get(cached)"]
    s16 --> s18
    s19(["Return rules === undefined ? unknown : sev…"])
    s18 --> s19
```

- Trims whitespace from `expression.replace(/^\.\.\.\s*/, "")`.
- Sets the called to `/^([A-Za-z_$][\w$]*)\s*\(/.exec(bare)?.[1]`.
- Calls `/^([A-Za-z_$][\w$]*)((?:\s*(?:\.\s*[\w$-]+|\[\s*(["'`])[^"'`\n]+\3\s*\]))*)$/.exec(bare)`.
- Sets the root to the called (falling back to `named?.[1]`).
- Returns "unknown" if the root is missing.
- Calls `terms.imports.get(root)`.
- When the source is missing:
  - Sets the held to `declaredExpression(terms.text, root)` when the depth is below 3, otherwise nothing (`undefined`).
  - Returns whether the held is missing or `named?.[2] ? "unknown" : presetSeverity(file, terms, held, rule, de…`.
- Calls `createRequire(file)`.
- When the called is present or the source's module starts with ".":
  - Sets the text to nothing (`undefined`).
  - Tries to updates the text to `fs.readFileSync(source.module.startsWith(".") ? path.resolv…`; if that fails, returns "unknown".
  - Sets the key to `String.raw`(["'\`])${rule.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\1\s*:\s*(?:\[\s*…`.
  - Calls `new RegExp(String.raw`${key}(?:(["'\`])error\2|2(?![\w.]))`).test(text)`.
  - Calls `new RegExp(String.raw`${key}(?:(["'\`])(?:off|warn)\2|[01](?![\w.]))`).test(text)`.
  - Returns whether the error exists and `off ? "unknown" : error ? "error" : off ? "off" : undefined`.
- Maps each item of `[...(named?.[2] ?? "").matchAll(/\.\s*([\w$-]+)|\[\s*(["'`])([^"'`\n]+)\2\s*\]/g)]` ((match) => match[1] ?? match[3]!).
- Sets the cached to ``${path.dirname(file)}\0${source.module}\0${source.name}\0${members.join(".")}``.
- When the preset cache does not contain the cached:
  - Sets the rules to nothing (`undefined`).
  - Tries the following:
    - Calls `load(source.module)`.
    - Sets the value to the loaded when the source's name is "*", otherwise whether the source's name is `"default" ? loaded.default` (falling back to `loaded…`).
    - Walks through each member in the members:
      - Updates the value to whether the value is an object and the value is not `null ? (value as Rec…`.
    - Updates the rules to `presetRules(value)`.
    On failure:
      - Updates the rules to nothing (`undefined`).
  - Saves the cached in the preset cache.
- Looks up the cached in the preset cache.
- Returns whether the rules is `undefined ? "unknown" : severityOf(rules[rule])`.

*Source: [guard.ts:2223–2256](../../../../packages/vibestack/src/guard.ts#L2223-L2256)*

### `reachesAppSource(glob, root)`

Whether a glob may name a file in an application's src/ below `root`, at any depth: one that says `apps` or starts with a wildcard, or whose fixed directory holds an `apps` directory.

*Takes `glob` (text) and `root` (text); returns yes/no flag.*

Checks whether any item in `alternatives(glob)` satisfies `{ const segments = alternative.split("/"),…`.

*Source: [guard.ts:2259–2272](../../../../packages/vibestack/src/guard.ts#L2259-L2272)*

### `STACK_OPTIONS`

The options vibestackConfig gives the rules it sets whose options the guard reads as limits and lists: its function length and its comment terms.

| Key | Value |
| :--- | :--- |
| `max-lines-per-function` | { kind: "object", entries: [["max", { kind: "number", value: "250" … |
| `no-warning-comments` | { kind: "object", entries: [["terms", { kind: "list", items: ["todo… |

*Source: [guard.ts:2275–2278](../../../../packages/vibestack/src/guard.ts#L2275-L2278)*

### `importBan(regex)`

A ban of the import paths a regular expression matches, as the guard reads it.

*Takes `regex` (text); returns `Option`.*

Returns a `"object"` record with `entries` and `value`.

*Source: [guard.ts:2281](../../../../packages/vibestack/src/guard.ts#L2281)*

### `stackImports(glob, root)`

The no-restricted-imports options vibestackConfig gives the files a glob names, as the guard reads them: the stack's patterns everywhere, React's ban in its shell files (which any glob may name), and the emulator's ban in an application's src/ where the glob may reach one.

*Takes `glob` (text) and `root` (text); returns `Option`.*

Returns a `"object"` record with `entries`, `items` and `value`.

*Source: [guard.ts:2288–2290](../../../../packages/vibestack/src/guard.ts#L2288-L2290)*

### `optionsLoosened(was, is, root)`

How an edit changes the options a config gives the rules vibestackConfig sets with options, where that may let more through: options of its own for files no entry gave that rule options before, which replace vibestackConfig's (but for import bans that keep each one vibestackConfig, from `root`, and the entries within their glob gave), or options looser than those the files had. The same options spaced, quoted, named through a const or split across brace alternatives otherwise pass.

*Takes `was` (`LintTerms`), `is` (`LintTerms`), and `root` (text); returns list of text.*

- Sets the kept to `new Set(was.optionReach.map(reachKey))`.
- Filters the is' option reach to items where `!kept.has(reachKey(reach))`.
- Helper **`within(reach)`** — Filters the was' option reach to items where `alternatives(reach.glob).some((glob) => takesIn(…`.
- Filters the changed to items where `{ if (takenIn(was.optionReach, reach)) return fa…`.
- Filters the changed to items where `!own.includes(reach)` and `alternatives(reach.glob)…`.
- Sets the placed to `new Set(is.optionReach.map(({ rule }) => rule))`.
- Helper **`text(list)`** — Transforms each item of the list.
- Filters `[...new Set(gained(text(was.options), text(is.options)).map((pair) => pair.split("\0")[0]!))]` to items where the placed does not contain the rule.
- Filters the loose to items where `!was.options.some((option) => option.rule === rul…`.
- Filters the loose to items where `!fresh.includes(rule)` and `looser(was.options.filte…`.
- Helper **`shown(glob)`** — Returns `is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
- Returns `[ ...byRule(own, "it gives R options of its own for G, which replace the ones vibestackCo…`.

*Source: [guard.ts:2298–2322](../../../../packages/vibestack/src/guard.ts#L2298-L2322)*

### `editedText(file, call)`

Applies a Write or Edit tool call's replacement to the file currently on disk.

*Takes `file` (text) and `call` (`ToolCall`); returns optional `{ before: string; after: string; }`.*

```mermaid
flowchart TD
    s1(["editedText"])
    s2["Set before"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Set after"]
    s3 --> s4
    s5{"the after is missing?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return { before, after }"])
    s5 --> s7
```

- Sets the before to nothing (`undefined`).
- Tries to updates the before to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`undefined`).
- Sets the after to the call's content.
- When the after is missing:
  - Returns nothing (`undefined`) if the call's edits is missing.
  - Updates the after to the before.
  - Walks through each item in the call's edits:
    - Updates the after to `replaceAll ? after.split(oldString).join(newString) : after…`.
- Returns `before` and `after`.

*Source: [guard.ts:2325–2335](../../../../packages/vibestack/src/guard.ts#L2325-L2335)*

### `loosensLint(file, call)`

How an edit of an ESLint config loosens the lint, when it does: a ratchet raised or added, an ignore added, own narrowed, a rule turned off or to a warning, or for more files, or held at error for fewer, the options of a rule vibestackConfig sets replaced, unused directives reported less, vibestackConfig dropped.

*Takes `file` (text) and `call` (`ToolCall`); returns optional text.*

```mermaid
flowchart TD
    s1(["loosensLint"])
    s2["editedText(file, call)"]
    s1 --> s2
    s3{"the edited is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set { before, after }"]
    s3 --> s5
    s6["lintTerms(before)"]
    s5 --> s6
    s7["lintTerms(after)"]
    s6 --> s7
    s8["Set what"]
    s7 --> s8
    s9["For each [entry, count] in is.ratchets"]
    s8 --> s9
    s10["gained(was.ignores, is.ignores)"]
    s9 --> s10
    s11{"ignored.length?"}
    s10 --> s11
    s12["Appends it ignores ${ignored.join(, )} to w…"]
    s11 -- "Yes" --> s12
    s13["gained(is.own, was.own)"]
    s11 --> s13
    s14{"narrowed.length?"}
    s13 --> s14
    s15["Appends it takes ${narrowed.join(, )} out o…"]
    s14 -- "Yes" --> s15
    s16["Set off"]
    s14 --> s16
    s17{"off.length?"}
    s16 --> s17
    s18["Appends it turns ${off.join(, )} off or to …"]
    s17 -- "Yes" --> s18
    s19["released(was, is, file)"]
    s17 --> s19
    s20["Filters [...new Set(gained(is.held, was.held)…"]
    s19 --> s20
    s21{"dropped.length?"}
    s20 --> s21
    s22["Appends it no longer holds ${dropped.join(,…"]
    s21 -- "Yes" --> s22
    s23["Set wider(rule)"]
    s21 --> s23
    s24["Maps each item of [...is.spreads].filter(([ru…"]
    s23 --> s24
    s25{"spread.length?"}
    s24 --> s25
    s26["Appends it uses the list that turns ${sprea…"]
    s25 -- "Yes" --> s26
```

- Calls `editedText(file, call)` (Applies a Write or Edit tool call's replacement to the file currently on disk.).
- Returns nothing (`undefined`) if the edited is missing.
- Sets `{ before, after }` to the edited.
- Calls `lintTerms(before)` (What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.).
- Calls `lintTerms(after)` (What one config text says that the guard compares: its ratchet counts by the rule each feeds (the commented and scheduled maps and each a `left` option is given), its own and untyped entries, what the whole config ignores, the rules it turns off and holds at error, each with the files of every entry that does it and the files that entry leaves out (through consts and spreads too), the options it gives a rule vibestackConfig sets with its own, and its linter options.).
- Sets the what to an empty list.
- Walks through each entry (`entry` and `count`) in the is' ratchets:
  - Sets `[rule, ratcheted]` to `[entry.slice(0, entry.indexOf(" ")), entry.slice(entry.indexOf(" ") + 1)]`.
  - Sets the map to `is.ratchetNames.get(rule)` (falling back to the rule).
  - Calls `was.ratchets.get(entry)`.
  - When the old is missing:
    - Appends ``it adds ${ratcheted} to ${map}`` to the what.
  - Otherwise:
    - If the count exceeds the old, appends ``it raises ${ratcheted} in ${map} from ${old} to ${count}`` to the what.
- Calls `gained(was.ignores, is.ignores)` (The entries of `after` that `before` has fewer of.).
- If `ignored.length`, appends ``it ignores ${ignored.join(", ")}`` to the what.
- Calls `gained(is.own, was.own)` (The entries of `after` that `before` has fewer of.).
- If `narrowed.length`, appends ``it takes ${narrowed.join(", ")} out of own`` to the what.
- Sets the off to `[...new Set(gained(was.loosened, is.loosened))]`.
- When `off.length`:
  - Appends ``it turns ${off.join(", ")} off or to a warning`` to the what.
- Otherwise:
  - If the is' severities exceeds the was' severities, appends "it turns a rule off or to a warning" to the what.
- Calls `released(was, is, file)` (Whether an entry an edit takes out leaves its rule held at error for its files without it: it only gave options that let more through (`allowEmptyCatch`, `ignore`) to a rule a preset the config extends holds at error for those files, with nothing after the preset turning it off; or it gave a ratchet's counts beside turning off a rule the config still holds at error for those files, as `"no-console": "off"` beside `code/console`'s.).
- Filters `[...new Set(gained(is.held, was.held))]` to items where `!stillHeld(rule, was, is, without)`.
- If `dropped.length`, appends ``it no longer holds ${dropped.join(", ")} at error`` to the what.
- Helper **`wider(rule)`** — Returns `uncovered(was.offReach, is.offReach).some((reach) => reach.rule === rule) || !was.offReac…`.
- Transforms each item of `[...is.spreads].filter(([rule, count]) => !off.includes(rule) && count > (was.spreads.get(rule) ?? 0) && wider(rule))`.
- If `spread.length`, appends ``it uses the list that turns ${spread.join(", ")} off in mo…` to the what.
- Helper **`fresh({ rule })`** — Returns whether `!off.includes(rule)` and `!dropped.includes(rule)`.
- Helper **`shown(glob)`** — Returns `is.expressions.get(glob) ?? was.expressions.get(glob) ?? glob`.
- Appends `...byRule(uncovered(was.offReach, is.offReach).filter(fresh…` to the what.
- Appends `...byRule(uncovered(is.errorReach, was.errorReach).filter((…` to the what.
- If `is.vibestack`, appends `...optionsLoosened(was, is, path.dirname(file))` to the what.
- Sets the linter to `[...new Set(gained(was.linter, is.linter))]`.
- If `linter.length`, appends ``it sets ${linter.join(", ")} below error, so unused eslint…` to the what.
- Calls `gained(was.untyped, is.untyped)` (The entries of `after` that `before` has fewer of.).
- If `untyped.length`, appends ``it lints ${untyped.join(", ")} without types`` to the what.
- If `was.vibestack` and the is' vibestack is missing, appends "it no longer builds the config with vibestackConfig" to the what.
- Returns `what.length ? what.join("; ") : undefined`.

*Source: [guard.ts:2342–2379](../../../../packages/vibestack/src/guard.ts#L2342-L2379)*

### `PYRIGHT_MODE_RANK`

| Key | Value |
| :--- | :--- |
| `off` | 0 |
| `basic` | 1 |
| `standard` | 2 |
| `strict` | 3 |

*Source: [guard.ts:2381](../../../../packages/vibestack/src/guard.ts#L2381)*

### `PYRIGHT_DIAG_RANK`

| Key | Value |
| :--- | :--- |
| `none` | 0 |
| `false` | 0 |
| `information` | 1 |
| `warning` | 2 |
| `error` | 3 |
| `true` | 3 |

*Source: [guard.ts:2382](../../../../packages/vibestack/src/guard.ts#L2382)*

### `CARGO_LINT_RANK`

| Key | Value |
| :--- | :--- |
| `allow` | 0 |
| `warn` | 1 |
| `deny` | 2 |
| `forbid` | 3 |

*Source: [guard.ts:2383](../../../../packages/vibestack/src/guard.ts#L2383)*

### `stripHashComment(line, allowSemicolon?)`

Strips `#` or `;` comments from one TOML/INI line outside quoted strings.

*Takes `line` (text) and optional `allowSemicolon` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["stripHashComment"])
    s2["Set quote"]
    s1 --> s2
    s3["For let i = 0; i line.length; i++"]
    s2 --> s3
    s4(["Return line"])
    s3 --> s4
```

- Sets the quote to nothing (`undefined`).
- For let i = 0; i < line.length; i++:
  - Sets the ch to the entry for `i` in line.
  - When the quote exists:
    - When the ch is "\\" and the quote is '"':
      - Increments `i`.
      - Skips to the next iteration.
    - If the ch is the quote, updates the quote to nothing (`undefined`).
  - Otherwise:
    - When the ch is '"' or the ch is "'":
      - Updates the quote to the ch.
    - Otherwise:
      - If the ch is "#" or the allow semicolon exists and the ch is ";", delegates to `line.slice(0, i)`.
- Returns the line.

*Source: [guard.ts:2386–2400](../../../../packages/vibestack/src/guard.ts#L2386-L2400)*

### `parseSectionConfig(text, allowSemicolon?)`

Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.

*Takes `text` (text) and optional `allowSemicolon` (yes/no flag); returns map from text to map from text to text.*

```mermaid
flowchart TD
    s1(["parseSectionConfig"])
    s2["Set sections"]
    s1 --> s2
    s3["Set current"]
    s2 --> s3
    s4["Set ensure(name)"]
    s3 --> s4
    s5["Splits text on /\r?\n/"]
    s4 --> s5
    s6["For let i = 0; i rawLines.length; i++"]
    s5 --> s6
    s7(["Return sections"])
    s6 --> s7
```

- Sets the sections to `new Map<string, Map<string, string>>()`.
- Sets the current to "".
- Helper **`ensure(name)`:**
  - Looks up the name in the sections.
  - When the map is missing:
    - Updates the map to `new Map()`.
    - Saves the name in the sections.
  - Returns the map.
- Splits `text` on /\r?\n/.
- For let i = 0; i < rawLines.length; i++:
  - Trims whitespace from `stripHashComment(rawLines[i]!, allowSemicolon)`.
  - When the clean exists:
    - Calls `/^\[\[?\s*([^\]]+?)\s*\]\]?$/.exec(clean)`.
    - When the header exists:
      - Updates the current to `header[1]!.trim()`.
      - Calls `ensure(current)`.
      - Skips to the next iteration.
    - Calls `clean.indexOf("=")`.
    - When the eq is not -1:
      - Calls `clean.slice(0, eq).trim().replace(/^["']|["']$/g, "")`.
      - Trims whitespace from `clean.slice(eq + 1)`.
      - Sets the depth to 0.
      - Helper **`countDelta(s)`:**
        - Sets `q` to nothing (`undefined`).
        - For let j = 0; j < s.length; j++:
          - Sets the ch to the entry for `j` in s.
          - When `q` exists:
            - When the ch is "\\" and `q` is '"':
              - Increments `j`.
              - Skips to the next iteration.
            - If the ch is `q`, updates `q` to nothing (`undefined`).
          - Otherwise:
            - When the ch is '"' or the ch is "'":
              - Updates `q` to the ch.
            - Otherwise:
              - When the ch is "[" or the ch is "{":
                - Increments the depth.
              - Otherwise:
                - If the ch is "]" or the ch is "}", decrements the depth.
      - Calls `countDelta(val)`.
      - While the depth exceeds 0 and `i + 1` is below the raw lines' length:
        - Increments `i`.
        - Trims whitespace from `stripHashComment(rawLines[i]!, allowSemicolon)`.
        - Updates `val += ` ${next}``.
        - Calls `countDelta(next)`.
      - Saves the key in `ensure(current)`.
- Returns the sections.

*Source: [guard.ts:2403–2442](../../../../packages/vibestack/src/guard.ts#L2403-L2442)*

### `configList(raw)`

Extracts quoted or comma-separated scalar items from a TOML/INI value.

*Takes `raw` (optional text); returns list of text.*

- Returns an empty list if the raw is missing.
- Trims whitespace from `raw`.
- Transforms each item of `[...trimmed.matchAll(/(["'])((?:\\.|(?!\1)[^\\])*)\1/g)]`.
- Returns the quoted if the quoted is non-empty.
- Filters `trimmed.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim())` to items `Boolean`.

*Source: [guard.ts:2445–2451](../../../../packages/vibestack/src/guard.ts#L2445-L2451)*

### `configScalar(raw)`

Extracts a scalar string, boolean, or number from a TOML/INI value.

*Takes `raw` (optional text); returns optional text.*

Returns `raw?.trim().replace(/^["']|["']$/g, "") ?? undefined`.

*Source: [guard.ts:2454](../../../../packages/vibestack/src/guard.ts#L2454)*

### `configBool(raw)`

*Takes `raw` (optional text); returns optional yes/no flag.*

Calls `configScalar(raw)?.toLowerCase()`, then returns whether `s === "true" ? true : s === "false" ? false : undefined`.

*Source: [guard.ts:2455–2458](../../../../packages/vibestack/src/guard.ts#L2455-L2458)*

### `configNum(raw)`

*Takes `raw` (optional text); returns optional number.*

Calls `configScalar(raw)?.replaceAll("_", "")`, returns nothing (`undefined`) if `s` is missing or `!/^-?\d+(?:\.\d+)?$/.test(s)`, and parses `s` as a number.

*Source: [guard.ts:2459–2463](../../../../packages/vibestack/src/guard.ts#L2459-L2463)*

### `checkPyrightMap(was, is, label, what)`

Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.

*Takes `was` (`ReadonlyMap<string, unknown>`), `is` (`ReadonlyMap<string, unknown>`), `label` (text), and `what` (list of text).*

```mermaid
flowchart TD
    s1(["checkPyrightMap"])
    s2["Set modeOf(m)"]
    s1 --> s2
    s3["modeOf(was)"]
    s2 --> s3
    s4["modeOf(is)"]
    s3 --> s4
    s5{"the old mode is set and the new mode is mis…?"}
    s4 --> s5
    s6["Appends it lowers ${label} typeCheckingMode…"]
    s5 -- "Yes" --> s6
    s7["Set strList(v)"]
    s5 --> s7
    s8["For each key in [ignore, exclude]"]
    s7 --> s8
    s9["Set diagRank(v)"]
    s8 --> s9
    s10["For each key in new Set([...was.keys(), ...is…"]
    s9 --> s10
```

- Helper **`modeOf(m)`** — Looks up "typeCheckingMode" in `m`, then returns whether `typeof raw` is `"string" ? PYRIGHT_MODE_RANK[raw.toLowerCase()] : undefined`.
- Calls `modeOf(was)`.
- Calls `modeOf(is)`.
- When the old mode is set and the new mode is missing or the new mode is below the old mode:
  - Appends ``it lowers ${label} typeCheckingMode`` to the what.
- Otherwise:
  - If the old mode is missing and the new mode is present and `newMode < PYRIGHT_MODE_RANK.strict!`, appends ``it sets ${label} typeCheckingMode below strict`` to the what.
- Helper **`strList(v)`** — Returns `Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : typeof v === "st…`.
- Walks through each key in `["ignore", "exclude"]`:
  - Calls `gained(strList(was.get(key)), strList(is.get(key)))` (The entries of `after` that `before` has fewer of.).
  - If `added.length`, appends ``it adds ${added.join(", ")} to ${label} ${key}`` to the what.
- Helper **`diagRank(v)`** — Returns whether `v` is `undefined ? undefined : PYRIGHT_DIAG_RANK[String(v).toLowerCase()]`.
- Walks through each key in `new Set([...was.keys(), ...is.keys()])`:
  - When the key starts with "report":
    - Calls `diagRank(was.get(key))`.
    - Calls `diagRank(is.get(key))`.
    - When the old r is present and the new r is present and the new r is below the old r:
      - Appends ``it weakens ${label} ${key}`` to the what.
    - Otherwise:
      - If the old r is missing and the new r is present and `newR < PYRIGHT_DIAG_RANK.error!`, appends ``it disables or lowers ${label} ${key}`` to the what.

*Source: [guard.ts:2466–2489](../../../../packages/vibestack/src/guard.ts#L2466-L2489)*

### `checkVibestackJson(before, after, what)`

Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness.

*Takes `before` (text), `after` (text), and `what` (list of text).*

```mermaid
flowchart TD
    s1(["checkVibestackJson"])
    s2["Set old object"]
    s1 --> s2
    s3["Set new object"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Set asRec(v)"]
    s5 --> s6
    s7["Set isSkipped(v)"]
    s6 --> s7
    s8["Set checkScope(label, o, n)"]
    s7 --> s8
    s9["checkScope(, oldObj, newObj)"]
    s8 --> s9
    s10["checkScope(defaults., asRec(oldObj.defaults),…"]
    s9 --> s10
    s11["asRec(asRec(oldObj.spec).owners)"]
    s10 --> s11
    s12["asRec(asRec(newObj.spec).owners)"]
    s11 --> s12
    s13["For each name in new Set([...Object.keys(oldO…"]
    s12 --> s13
```

- Sets the old object to nothing (`undefined`).
- Sets the new object to nothing (`undefined`).
- Tries to updates the old object to `JSON.parse(before) as Record<string, unknown>`; if that fails, returns.
- Tries the following:
  - Updates the new object to `JSON.parse(after) as Record<string, unknown>`.
  On failure:
    - Appends "it leaves invalid JSON in vibestack.json" to the what.
    - Returns.
- Helper **`asRec(v)`** — Returns `typeof v === "object" && v !== null && !Array.isArray(v) ? v as Record<string, unknown> :…`.
- Helper **`isSkipped(v)`** — Returns whether `v` is false or `v` is a string and `/^(?:skip|none|off|false)$/i.test(v)`.
- Helper **`checkScope(label, o, n)`:**
  - Calls `asRec(o.stages)`.
  - Calls `asRec(n.stages)`.
  - Walks through each entry (`k` and `v`) in `Object.entries(newStages)`:
    - If `v` is skipped and the entry for `k` in oldStages is not skipped, appends ``it sets ${label}stages.${k} to ${String(v)}`` to the what.
  - If the o's verify is a string and the o's verify is not skipped and the n's verify is missing or the n's verify is skipped, appends ``it disables ${label}verify`` to the what.
  - If the o's strict is true and the n's strict is false, appends ``it disables ${label}strict`` to the what.
- Calls `checkScope("", oldObj, newObj)`.
- Calls `checkScope("defaults.", asRec(oldObj.defaults), asRec(newObj.defaults))`.
- Calls `asRec(asRec(oldObj.spec).owners)`.
- Calls `asRec(asRec(newObj.spec).owners)`.
- Walks through each name in `new Set([...Object.keys(oldOwners), ...Object.keys(newOwner…`:
  - Calls `checkScope(`owners.${name}.`, asRec(oldOwners[name]), asRec(newOwners[name]))`.

*Source: [guard.ts:2492–2514](../../../../packages/vibestack/src/guard.ts#L2492-L2514)*

### `checkRuffSections(was, is, prefix, what)`

Compares Ruff lint sections between two TOML section maps.

*Takes `was` (map from text to map from text to text), `is` (map from text to map from text to text), `prefix` (text), and `what` (list of text).*

```mermaid
flowchart TD
    s1(["checkRuffSections"])
    s2["Set sec(m, suffix)"]
    s1 --> s2
    s3["sec(was, )"]
    s2 --> s3
    s4["sec(is, )"]
    s3 --> s4
    s5["sec(was, lint)"]
    s4 --> s5
    s6["sec(is, lint)"]
    s5 --> s6
    s7["For each [o, n] in [[oldRoot, newRoot], [oldL…"]
    s6 --> s7
    s8["sec(was, lint.per-file-ignores)"]
    s7 --> s8
    s9["sec(is, lint.per-file-ignores)"]
    s8 --> s9
    s10["For each [glob, val] in newPfi"]
    s9 --> s10
```

- Helper **`sec(m, suffix)`** — Returns `m.get(prefix ? (suffix ? `${prefix}.${suffix}` : prefix) : suffix)` (falling back to `new Map<string, str…`).
- Calls `sec(was, "")`.
- Calls `sec(is, "")`.
- Calls `sec(was, "lint")`.
- Calls `sec(is, "lint")`.
- Walks through each entry (`o` and `n`) in `[[oldRoot, newRoot], [oldLint, newLint]] as const`:
  - Walks through each key in `["ignore", "extend-ignore", "exclude", "extend-exclude"]`:
    - Calls `gained(configList(o.get(key)), configList(n.get(key)))` (The entries of `after` that `before` has fewer of.).
    - If `added.length`, appends ``it adds ${added.join(", ")} to ruff ${key}`` to the what.
  - Walks through each key in `["select", "extend-select"]`:
    - Calls `gained(configList(n.get(key)), configList(o.get(key)))` (The entries of `after` that `before` has fewer of.).
    - If `removed.length`, appends ``it removes ${removed.join(", ")} from ruff ${key}`` to the what.
- Calls `sec(was, "lint.per-file-ignores")`.
- Calls `sec(is, "lint.per-file-ignores")`.
- Walks through each entry (`glob` and `val`) in the new pfi:
  - Calls `gained(configList(oldPfi.get(glob)), configList(val))` (The entries of `after` that `before` has fewer of.).
  - If `added.length`, appends ``it expands ruff per-file-ignores for ${glob} with ${added.…` to the what.

*Source: [guard.ts:2517–2536](../../../../packages/vibestack/src/guard.ts#L2517-L2536)*

### `checkMypySections(was, is, sectionNames, what)`

Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.

*Takes `was` (map from text to map from text to text), `is` (map from text to map from text to text), `sectionNames` (list of text), and `what` (list of text).*

- Sets the strict bool keys to `["strict", "disallow_untyped_defs", "disallow_incomplete_defs", "check_untyped_defs…`.
- Walks through each name in the section names:
  - Sets `o` to `was.get(name)` (falling back to `new Map<string, string>()`).
  - Sets `n` to `is.get(name)` (falling back to `new Map<string, string>()`).
  - Walks through each key in the strict bool keys:
    - If `configBool(o.get(key))` is true and `configBool(n.get(key))` is not true or `o.get(key)` is undefined and `configBool(n.get(key))` is false, appends ``it disables mypy ${key}`` to the what.
  - If `configBool(o.get("ignore_errors"))` is not true and `configBool(n.get("ignore_errors"))` is true, appends ``it enables mypy ignore_errors in [${name}]`` to the what.
  - Walks through each key in `["disable_error_code", "exclude"]`:
    - Calls `gained(configList(o.get(key)), configList(n.get(key)))` (The entries of `after` that `before` has fewer of.).
    - If `added.length`, appends ``it adds ${added.join(", ")} to mypy ${key}`` to the what.

*Source: [guard.ts:2539–2556](../../../../packages/vibestack/src/guard.ts#L2539-L2556)*

### `checkCargoLints(was, is, what)`

Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening.

*Takes `was` (map from text to map from text to text), `is` (map from text to map from text to text), and `what` (list of text).*

- Helper **`levelOf(raw)`:**
  - Returns nothing (`undefined`) if the raw is missing.
  - Sets the inline to `/\blevel\s*=\s*["']?([a-z]+)["']?/i.exec(raw)?.[1] ?? configScalar(raw)`.
  - Returns `inline ? CARGO_LINT_RANK[inline.toLowerCase()] : undefined`.
- Walks through each name in `["lints.rust", "lints.clippy", "workspace.lints.rust", "wor…`:
  - Sets `o` to `was.get(name)` (falling back to `new Map<string, string>()`).
  - Sets `n` to `is.get(name)` (falling back to `new Map<string, string>()`).
  - Walks through each key in `new Set([...o.keys(), ...n.keys()])`:
    - Calls `levelOf(o.get(key))`.
    - Calls `levelOf(n.get(key))`.
    - When the old l is present and `oldL >= CARGO_LINT_RANK.deny!` and the new l is missing or the new l is below the old l:
      - Appends ``it weakens Cargo [${name}] ${key}`` to the what.
    - Otherwise:
      - When the old l is missing and the new l is present and `newL <= CARGO_LINT_RANK.warn!`:
        - Appends ``it sets Cargo [${name}] ${key} to allow/warn`` to the what.
      - Otherwise:
        - If the old l is present and the new l is present and the new l is below the old l, appends ``it lowers Cargo [${name}] ${key}`` to the what.

*Source: [guard.ts:2559–2578](../../../../packages/vibestack/src/guard.ts#L2559-L2578)*

### `checkClippyOrFoundry(base, was, is, what)`

Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening.

*Takes `base` (text), `was` (map from text to map from text to text), `is` (map from text to map from text to text), and `what` (list of text).*

- When the base is "clippy.toml" or the base is ".clippy.toml":
  - Sets `o` to `was.get("")` (falling back to `new Map<string, string>()`).
  - Sets `n` to `is.get("")` (falling back to `new Map<string, string>()`).
  - Walks through each entry (`k` and `v`) in `n`:
    - If `/^allow-.*-in-tests$/.test(k)` and `configBool(v)` is true and `configBool(o.get(k))` is not true, appends ``it enables clippy ${k}`` to the what.
    - When `/-threshold$/.test(k)`:
      - Calls `configNum(o.get(k))`.
      - Calls `configNum(v)`.
      - If the old n is present and the new n is present and the new n exceeds the old n, appends ``it raises clippy ${k} from ${oldN} to ${newN}`` to the what.
  - Walks through each `k` in `o.keys()`:
    - If `/-threshold$/.test(k)` and `n` does not contain `k`, appends ``it removes clippy ${k}`` to the what.
    - When `/^disallowed-/.test(k)`:
      - Calls `gained(configList(n.get(k)), configList(o.get(k)))` (The entries of `after` that `before` has fewer of.).
      - If `removed.length`, appends ``it removes entries from clippy ${k}`` to the what.
  - Returns.
- Walks through each name in `new Set([...was.keys(), ...is.keys()])`:
  - Sets `o` to `was.get(name)` (falling back to `new Map<string, string>()`).
  - Sets `n` to `is.get(name)` (falling back to `new Map<string, string>()`).
  - Walks through each `k` in `["fuzz_runs", "runs", "depth"]`:
    - Calls `configNum(o.get(k))`.
    - Calls `configNum(n.get(k))`.
    - If the old n is present and the new n is present and the new n is below the old n, appends ``it lowers foundry ${k} from ${oldN} to ${newN}`` to the what.
  - If `configBool(o.get("fail_on_revert"))` is true and `configBool(n.get("fail_on_revert"))` is false, appends "it sets foundry fail_on_revert = false" to the what.
  - If `configBool(o.get("ffi"))` is not true and `configBool(n.get("ffi"))` is true, appends "it enables foundry ffi = true" to the what.
  - Walks through each `k` in `["ignored_error_codes", "exclude_lints", "ignore", "no_matc…`:
    - Calls `gained(configList(o.get(k)), configList(n.get(k)))` (The entries of `after` that `before` has fewer of.).
    - If `added.length`, appends ``it adds ${added.join(", ")} to foundry ${k}`` to the what.

*Source: [guard.ts:2581–2615](../../../../packages/vibestack/src/guard.ts#L2581-L2615)*

### `yamlList(text, key)`

Extracts top-level YAML list items under a given key (`key:\n  - item` or `key: [a, b]`).

*Takes `text` (text) and `key` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["yamlList"])
    s2["Set out"]
    s1 --> s2
    s3["Splits text on /\r?\n/"]
    s2 --> s3
    s4["For let i = 0; i lines.length; i++"]
    s3 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Sets the out to an empty list.
- Splits `text` on /\r?\n/.
- For let i = 0; i < lines.length; i++:
  - Calls `stripHashComment(lines[i]!).trimEnd()`.
  - Calls `new RegExp(String.raw`^(\s*)${key}\s*:\s*(.*)$`).exec(clean)`.
  - When `m` exists:
    - Sets the indent to `m[1]!.length`.
    - Trims whitespace from `m[2]!`.
    - When the rest starts with "[":
      - Appends `...configList(rest)` to the out.
      - Skips to the next iteration.
    - For let j = i + 1; j < lines.length; j++:
      - Calls `stripHashComment(lines[j]!).trimEnd()`.
      - When `sub.trim()`:
        - Sets the sub indent to `/^(\s*)/.exec(sub)![1]!.length`.
        - If the sub indent is at most the indent, exits the loop.
        - Calls `/^\s*-\s*(.+)$/.exec(sub)`.
        - If the item exists, appends `item[1]!.trim().replace(/^["']|["']$/g, "")` to the out.
- Returns the out.

*Source: [guard.ts:2618–2638](../../../../packages/vibestack/src/guard.ts#L2618-L2638)*

### `checkYamlLintConfig(base, before, after, what)`

Compares `.swiftlint.yml` or `detekt.yml` for lint weakening.

*Takes `base` (text), `before` (text), `after` (text), and `what` (list of text).*

```mermaid
flowchart TD
    s1(["checkYamlLintConfig"])
    s2["Set maxNumberOf(text, key)"]
    s1 --> s2
    s3{"the base starts with .swiftlint.?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set countMatches(text, re)"]
    s3 --> s5
    s6{"countMatches(after, /^\s*active\s*:\s*false…?"}
    s5 --> s6
    s7["Appends it sets a detekt rule active: false…"]
    s6 -- "Yes" --> s7
    s8{"countMatches(after, /^\s*active\s*:\s*true\…?"}
    s6 --> s8
    s9["Appends it disables an active detekt rule t…"]
    s8 -- "Yes" --> s9
    s10["gained(yamlList(before, excludes), yamlList(a…"]
    s8 --> s10
    s11{"addedExcludes.length?"}
    s10 --> s11
    s12["Appends it adds ${addedExcludes.join(, )} t…"]
    s11 -- "Yes" --> s12
    s13["For each key in [maxIssues, threshold, maxLin…"]
    s11 --> s13
```

- Helper **`maxNumberOf(text, key)`** — Maps each item of `[...text.matchAll(new RegExp(String.raw`^\s*${key}\s*:\s*(\d+)\b`, "gm"))]` ((m) => Number(m[1]!)), then returns `nums.length ? Math.max(...nums) : undefined`.
- When the base starts with ".swiftlint.":
  - Walks through each key in `["disabled_rules", "excluded"]`:
    - Calls `gained(yamlList(before, key), yamlList(after, key))` (The entries of `after` that `before` has fewer of.).
    - If `added.length`, appends ``it adds ${added.join(", ")} to swiftlint ${key}`` to the what.
  - Walks through each key in `["opt_in_rules", "only_rules"]`:
    - Calls `gained(yamlList(after, key), yamlList(before, key))` (The entries of `after` that `before` has fewer of.).
    - If `removed.length`, appends ``it removes ${removed.join(", ")} from swiftlint ${key}`` to the what.
  - If `/^\s*strict\s*:\s*true\b/m.test(before)` and `!/^\s*strict\s*:\s*true\b/m.test(after)`, appends "it disables swiftlint strict" to the what.
  - Walks through each key in `["error", "warning"]`:
    - Calls `maxNumberOf(before, key)`.
    - Calls `maxNumberOf(after, key)`.
    - If `o` is present and `n` is present and `n` exceeds `o`, appends ``it raises swiftlint ${key} limit from ${o} to ${n}`` to the what.
  - Returns.
- Helper **`countMatches(text, re)`** — Returns `[...text.matchAll(re)].length`.
- If `countMatches(after, /^\s*active\s*:\s*false\b/gm)` exceeds `countMatches(before, /^\s*active\s*:\s*false\b/gm)`, appends "it sets a detekt rule active: false" to the what.
- If `countMatches(after, /^\s*active\s*:\s*true\b/gm)` is below `countMatches(before, /^\s*active\s*:\s*true\b/gm)`, appends "it disables an active detekt rule" to the what.
- Calls `gained(yamlList(before, "excludes"), yamlList(after, "excludes"))` (The entries of `after` that `before` has fewer of.).
- If `addedExcludes.length`, appends ``it adds ${addedExcludes.join(", ")} to detekt excludes`` to the what.
- Walks through each key in `["maxIssues", "threshold", "maxLineLength"]`:
  - Calls `maxNumberOf(before, key)`.
  - Calls `maxNumberOf(after, key)`.
  - If `o` is present and `n` is present and `n` exceeds `o`, appends ``it raises detekt ${key} from ${o} to ${n}`` to the what.

*Source: [guard.ts:2641–2675](../../../../packages/vibestack/src/guard.ts#L2641-L2675)*

### `loosensPolyglotConfig(file, call)`

How an edit of a polyglot lint, typecheck, or stage config weakens enforcement, when it does.

*Takes `file` (text) and `call` (`ToolCall`); returns optional text.*

```mermaid
flowchart TD
    s1(["loosensPolyglotConfig"])
    s2["editedText(file, call)"]
    s1 --> s2
    s3{"the edited is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set { before, after }"]
    s3 --> s5
    s6["Gets the file name of file"]
    s5 --> s6
    s7["Set what"]
    s6 --> s7
    s8{"the base is pyrightconfig.json?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return what.length ? what.join(; ) : undef…"])
    s8 --> s10
```

- Calls `editedText(file, call)` (Applies a Write or Edit tool call's replacement to the file currently on disk.).
- Returns nothing (`undefined`) if the edited is missing.
- Sets `{ before, after }` to the edited.
- Gets the file name of `file`.
- Sets the what to an empty list.
- When the base is "pyrightconfig.json":
  - Sets the old object to nothing (`undefined`).
  - Sets the new object to nothing (`undefined`).
  - Tries to updates the old object to `JSON.parse(before) as Record<string, unknown>`; if that fails, returns nothing (`undefined`).
  - Tries to updates the new object to `JSON.parse(after) as Record<string, unknown>`; if that fails, returns "it leaves invalid JSON in pyrightconfig.json".
  - Calls `checkPyrightMap(new Map(Object.entries(oldObj)), new Map(Object.entries(newObj)), "pyri…` (Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.).
- Otherwise:
  - When the base is "vibestack.json":
    - Calls `checkVibestackJson(before, after, what)` (Compares two `vibestack.json` objects for disabled stages, verifiers, or strictness.).
  - Otherwise:
    - When the base is "pyproject.toml" or the base is "ruff.toml" or the base is ".ruff.toml":
      - Calls `parseSectionConfig(before)` (Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.).
      - Calls `parseSectionConfig(after)` (Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.).
      - Calls `checkRuffSections(was, is, base === "pyproject.toml" ? "tool.ruff" : "", what)` (Compares Ruff lint sections between two TOML section maps.).
      - When the base is "pyproject.toml":
        - Walks through each sec in `["tool.pyright", "tool.basedpyright"]`:
          - When the was already contains the sec or the is already contains the sec:
            - Helper **`toMap(m)`** — Returns `new Map([...(m ?? new Map<string, string>())].map(([k, v]) => [k, configScalar(v) ?? v]))`.
            - Calls `checkPyrightMap(toMap(was.get(sec)), toMap(is.get(sec)), sec, what)` (Compares two Pyright/Basedpyright key maps (from JSON or TOML) for weakening.).
        - Calls `checkMypySections(was, is, ["tool.mypy"], what)` (Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.).
    - Otherwise:
      - When the base is "mypy.ini" or the base is ".mypy.ini":
        - Calls `parseSectionConfig(before, true)` (Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.).
        - Calls `parseSectionConfig(after, true)` (Parses `[section]` key/value pairs from a TOML or INI document, joining multi-line brackets.).
        - Filters `[...new Set([...was.keys(), ...is.keys()])]` to items where `k` is "mypy" or `k` starts with "mypy-".
        - Calls `checkMypySections(was, is, names, what)` (Compares Mypy sections (from `pyproject.toml` or `mypy.ini`) for weakening.).
      - Otherwise:
        - When the base is "Cargo.toml":
          - Calls `checkCargoLints(parseSectionConfig(before), parseSectionConfig(after), what)` (Compares Cargo.toml `[lints.*]` and `[workspace.lints.*]` sections for weakening.).
        - Otherwise:
          - When the base is "clippy.toml" or the base is ".clippy.toml" or the base is "foundry.toml":
            - Calls `checkClippyOrFoundry(base, parseSectionConfig(before), parseSectionConfig(after), what)` (Compares `clippy.toml` or `foundry.toml` sections for lint/fuzz/security weakening.).
          - Otherwise:
            - If the base starts with ".swiftlint." or the base starts with "detekt.", calls `checkYamlLintConfig(base, before, after, what)` (Compares `.swiftlint.yml` or `detekt.yml` for lint weakening.).
- Returns `what.length ? what.join("; ") : undefined`.

*Source: [guard.ts:2678–2715](../../../../packages/vibestack/src/guard.ts#L2678-L2715)*

### `worktreeTarget(words, dir)`

Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none.

*Takes `words` (list of text) and `dir` (text); returns optional `{ target: string; base: string; }`.*

```mermaid
flowchart TD
    s1(["worktreeTarget"])
    s2{"the first item in the words is not git?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["gitArgs(words.slice(1), dir)"]
    s2 --> s4
    s5{"the first item in the rest is not worktree …?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["For let at = 2; at rest.length; at++"]
    s5 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- Returns nothing (`undefined`) if the first item in the words is not "git".
- Calls `gitArgs(words.slice(1), dir)` (git's own options taken off: the directory it runs in (`-C`) and the subcommand with its arguments.).
- Returns nothing (`undefined`) if the first item in the rest is not "worktree" or `rest[1]` is not "add".
- For let at = 2; at < rest.length; at++:
  - When `/^(?:-b|-B|--reason)$/.test(rest[at]!)`:
    - Increments the at.
  - Otherwise:
    - Returns `{ target: rest[at]!, base }` if `!rest[at]!.startsWith("-")`.
- Returns nothing (`undefined`).

*Source: [guard.ts:2718–2727](../../../../packages/vibestack/src/guard.ts#L2718-L2727)*

### `decideSegment(words, dir)`

The guard's verdict on one segment's command, before what it writes and deletes.

*Takes `words` (list of text) and `dir` (text); returns optional `Verdict`.*

```mermaid
flowchart TD
    s1(["decideSegment"])
    s2["command(words)"]
    s1 --> s2
    s3["/^(?:vibestack/spec/vibestack-hook)$/.test(to…"]
    s2 --> s3
    s4{"the vibestack exists and the first item in …?"}
    s3 --> s4
    s5["Return { kind: ask, reason: UNPROVED_REASON…"]
    s4 -- "Yes" --> s5
    s6{"(tool === vibestack-remote && (/^(?:destroy…?"}
    s4 --> s6
    s7["Return { kind: ask, reason: REMOTE_REASON }"]
    s6 -- "Yes" --> s7
    s8{"the vibestack exists and args.slice(0, 3).j…?"}
    s6 --> s8
    s9["Return { kind: ask, reason: HOOK_REASON }"]
    s8 -- "Yes" --> s9
    s10["worktreeTarget(words, dir)"]
    s8 --> s10
    s11{"the worktree exists?"}
    s10 --> s11
    s12["resolveWord(worktree.base, worktree.target)"]
    s11 -- "Yes" --> s12
    s13(["Return undefined"])
    s11 --> s13
```

- Calls `command(words)` (A segment's command with a package runner taken off its front: `pnpm exec vibestack accept`, `npx -p vibestack vibestack accept` and `pnpm run --filter app accept` (the project's `accept` script runs `spec accept`) are `vibestack accept` and `spec accept`.).
- Calls `/^(?:vibestack|spec|vibestack-hook)$/.test(tool)`.
- Returns a `"ask"` record with `reason` if the vibestack exists and the first item in the arguments is "accept" and `args.some((arg) => /^(?:--)?unproved$/.test(arg))`.
- Returns a `"ask"` record with `reason` if `(tool === "vibestack-remote" && (/^(?:destroy|setup|add|enable|disable)$/.test(args[0] ?? "") || (args[0] === "gc" && args.includes("--yes"…`.
- Returns a `"ask"` record with `reason` if the vibestack exists and `args.slice(0, 3).join(" ")` is "worktrees hook uninstall" or `(words[0]` is `"git" && configOff(gitArgs(words.slice(1), dir).r…`.
- Calls `worktreeTarget(words, dir)` (Where `git … worktree add` puts its worktree, and the directory git runs in; undefined when the segment adds none.).
- When the worktree exists:
  - Calls `resolveWord(worktree.base, worktree.target)` (The file a word names, from the directory it is used in.).
  - Calls `projectOf(path.join(worktree.base, "-"))` (The project a path belongs to: the nearest git checkout or pnpm workspace above it, or the outermost polyglot repo root.).
  - Sets the inside to whether the repository is set and `!path.relative(repository, target).startsWith("..")`.
  - Returns a `"deny"` record with `reason` if `TEMPORARY_WORD.test(worktree.target)` or `TEMPORARY.test(target)` and the inside is missing.
- Returns nothing (`undefined`).

*Source: [guard.ts:2730–2745](../../../../packages/vibestack/src/guard.ts#L2730-L2745)*

### `onlyRead(script, at, literal)`

Whether a string in a program is there only as what a call reads: `open(X)`, `open(X, "r", encoding="utf-8")`, Perl's `open(F, "<", X)` or `open(F, "<X")`, `openSync(X, "r")`, `readFileSync(X)`, `require(X)`, `Path(X).read_text()`, `File.read(X)`, or the source of a copy, which stays where it is.

*Takes `script` (text), `at` (number), and `literal` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["onlyRead"])
    s2["script.slice(Math.max(0, at - 60), at)"]
    s1 --> s2
    s3["script.slice(at + literal.length, at + litera…"]
    s2 --> s3
    s4{"new RegExp(${PERL_OPEN}$).test(before) and …?"}
    s3 --> s4
    s5["Return true"]
    s4 -- "Yes" --> s5
    s6{"new RegExp(${PERL_OPEN}['] is below [']\\s*…?"}
    s4 --> s6
    s7["Return true"]
    s6 -- "Yes" --> s7
    s8{"/\bopenSync\s*\(\s*$/.test(before)?"}
    s6 --> s8
    s9["/^\s*(?:\)/,\s*[']rs?[']\s*[,)])/.test(afte…"]
    s8 -- "Yes" --> s9
    s10{"/\bopen\s*\(\s*$/.test(before)?"}
    s8 --> s10
    s11["new RegExp(String.raw^(?:\s*,\s*${READ_MODE…"]
    s10 -- "Yes" --> s11
    s12{"/\b(?:readFileSync/readFile/require/File\.r…?"}
    s10 --> s12
    s13["/^\s*[,)]/.test(after)"]
    s12 -- "Yes" --> s13
    s14{"/\b(?:copyFileSync/copyFile/cpSync/copyfile…?"}
    s12 --> s14
    s15["/^\s*,/.test(after)"]
    s14 -- "Yes" --> s15
    s16(["Return /\bPath\s*\(\s*$/.test(before) && n…"])
    s14 --> s16
```

- Calls `script.slice(Math.max(0, at - 60), at)`.
- Calls `script.slice(at + literal.length, at + literal.length + 160)`.
- Returns true if `new RegExp(`${PERL_OPEN}$`).test(before)` and `/^['"]\s*<(?!<)/.test(literal)`.
- Returns true if `new RegExp(`${PERL_OPEN}['"]` is below `['"]\\s*,\\s*$`).test(before)`.
- If `/\bopenSync\s*\(\s*$/.test(before)`, delegates to `/^\s*(?:\)|,\s*['"]rs?['"]\s*[,)])/.test(after)`.
- If `/\bopen\s*\(\s*$/.test(before)`, delegates to `new RegExp(String.raw`^(?:\s*,\s*${READ_MODE})?(?:\s*,\s*${READ_KEYWORD})*\s*,?\s*\)`).…`.
- If `/\b(?:readFileSync|readFile|require|File\.read|File\.readlines|IO\.read)\s*\(\s*$/.test(before)`, delegates to `/^\s*[,)]/.test(after)`.
- If `/\b(?:copyFileSync|copyFile|cpSync|copyfile|copy2?|copytree|cp|cp_r|copy_file)\s*\(\s*$/.test(before)`, delegates to `/^\s*,/.test(after)`.
- Returns whether `/\bPath\s*\(\s*$/.test(before) && new RegExp(String.raw`^\s*\)\s*\.(?:read_text|read_byte…`.

*Source: [guard.ts:2773–2782](../../../../packages/vibestack/src/guard.ts#L2773-L2782)*

### `onlyText(script, at, literal, text)`

Whether a string in a program is text rather than a path it may write: a sentence, a bare extension such as `.md`, an argument of a string method such as `replace` or `endsWith`, or one side of a comparison.

*Takes `script` (text), `at` (number), `literal` (text), and `text` (text); returns yes/no flag.*

Calls `script.slice(Math.max(0, at - 60), at)`, calls `script.slice(at + literal.length, at + literal.length + 8)`, and returns whether `/\s/.test(text)` or `path.basename(text).startsWith(".")` or `/\.(?:replace|replaceAll|endswi…`.

*Source: [guard.ts:2788–2793](../../../../packages/vibestack/src/guard.ts#L2788-L2793)*

### `languageOf(verb)`

The language an interpreter reads, as far as how its strings are written goes.

*Takes `verb` (text); returns text.*

Returns `/^python/.test(verb) ? "python" : /^(?:node|nodejs|bun|tsx|deno)$/.test(verb) ? "js" : ve…`.

*Source: [guard.ts:2799](../../../../packages/vibestack/src/guard.ts#L2799)*

### `programStrings(script, language)`

The strings of an inline program in order: a Python triple-quoted string whole, a JavaScript template literal across its lines, any other string on one line; backticks quote only in JavaScript, and a Python or Ruby comment holds none.

*Takes `script` (text) and `language` (text); returns list of `ProgramString`.*

```mermaid
flowchart TD
    s1(["programStrings"])
    s2["Set out"]
    s1 --> s2
    s3["For let i = 0; i script.length; i++"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty list.
- For let i = 0; i < script.length; i++:
  - Sets the ch to the entry for `i` in script.
  - When the ch is "#" and the language is "python" or the language is "ruby":
    - Updates `i` to `endOfLine(script, i) - 1`.
    - Skips to the next iteration.
  - When `!(ch !== '"' && ch !== "'" && (ch !== "`" || language !== "js"))`:
    - When the language is "python" and `script.startsWith(ch.repeat(3), i)`:
      - Calls `script.indexOf(ch.repeat(3), i + 3)`.
      - Sets the end to the script's length when the close is -1, otherwise `close + 3`.
      - Appends an object containing `at`, `end`, and `text` to the out.
      - Updates `i` to `end - 1`.
      - Skips to the next iteration.
    - Sets `j` to `i + 1`.
    - While `j` is below the script's length and the entry for `j` in script is not the ch and `(ch` is `"`" || scr…`:
      - Updates `j += script[j] === "\\" ? 2 : 1`.
    - When the entry for `j` in script is the ch:
      - If `j` exceeds `i + 1`, appends an object containing `at`, `end`, `raw`, and `text` to the out.
      - Updates `i` to `j`.
- Returns the out.

*Source: [guard.ts:2805–2824](../../../../packages/vibestack/src/guard.ts#L2805-L2824)*

### `unquoted(script, strings)`

A program's text with its strings blanked, so what is left is code.

*Takes `script` (text) and `strings` (list of `ProgramString`); returns text.*

- Sets the out to "".
- Sets the last to 0.
- Walks through each item in the strings:
  - Updates `out += script.slice(last, at) + " ".repeat(end - at)`.
  - Updates the last to the end.
- Returns `out + script.slice(last)`.

*Source: [guard.ts:2827–2831](../../../../packages/vibestack/src/guard.ts#L2827-L2831)*

### `expressionEnd(code, from, colon?, comma?)`

Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set.

*Takes `code` (text), `from` (number), optional `colon` (yes/no flag), and optional `comma` (yes/no flag); returns number.*

```mermaid
flowchart TD
    s1(["expressionEnd"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = from; i code.length; i++"]
    s2 --> s3
    s4(["Return code.length"])
    s3 --> s4
```

- Sets the depth to 0.
- For let i = from; i < code.length; i++:
  - Sets the ch to the entry for `i` in code.
  - When the ch is "(" or the ch is "[" or the ch is "{":
    - Increments the depth.
  - Otherwise:
    - When the ch is ")" or the ch is "]" or the ch is "}":
      - Returns `i` if `--depth` is below 0.
    - Otherwise:
      - Returns `i` if the depth is 0 and the ch is "\n" or the ch is ";" or the colon exists and the ch is ":" or the comma exists and the ch is ",".
- Returns the code's length.

*Source: [guard.ts:2834–2843](../../../../packages/vibestack/src/guard.ts#L2834-L2843)*

### `callArguments(code, open, script)`

The arguments of the call whose `(` is at `open` in a program's code, as spans of the program.

*Takes `code` (text), `open` (number), and `script` (text); returns list of `{ from: number; to: number; }`.*

```mermaid
flowchart TD
    s1(["callArguments"])
    s2["Set out"]
    s1 --> s2
    s3["For let from = open + 1; from code.length;"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty list.
- For let from = open + 1; from < code.length; :
  - Calls `expressionEnd(code, from, false, true)` (Where an expression that starts at `from` in code with its strings blanked ends: at a bracket it did not open, or outside brackets at a line's end, a `;` or a `,`, and a `:` where `colon` is set.).
  - If `script.slice(from, to).trim()`, appends `from` and `to` to the out.
  - If the entry for the to in code is not ",", exits the loop.
  - Updates the from to `to + 1`.
- Returns the out.

*Source: [guard.ts:2846–2855](../../../../packages/vibestack/src/guard.ts#L2846-L2855)*

### `receiverStart(code, dot)`

The start of the expression a method is called on, its `.` at `dot`: names, dots and bracketed groups back to where it begins.

*Takes `code` (text) and `dot` (number); returns number.*

- Sets the at to the dot.
- For ; ; :
  - While the at exceeds 0 and `/\s/.test(code[at - 1]!)`:
    - Decrements the at.
  - When the previous entry in the code is ")" or the previous entry in the code is "]":
    - Sets the depth to 0.
    - For at--; at >= 0; at--:
      - Sets the ch to the entry for the at in code.
      - When the ch is ")" or the ch is "]":
        - Increments the depth.
      - Otherwise:
        - If the ch is "(" or the ch is "[" and `--depth` is 0, exits the loop.
    - Skips to the next iteration.
  - Sets the name to `/[\w$.]+$/.exec(code.slice(0, at))?.[0]`.
  - Returns the at if the name is missing.
  - Updates `at -= name.length`.
  - Returns the at if the previous entry in the code is not ")" and the previous entry in the code is not "]".

*Source: [guard.ts:2858–2872](../../../../packages/vibestack/src/guard.ts#L2858-L2872)*

### `writeTargets(script, strings, language, deletes?)`

Where an inline program writes, or with `deletes` deletes: the strings that name a file a call writes, moves, copies or links to (or deletes), directly, joined into one, or through the names it assigns them to or loops over, with a relative one under a temporary or home directory left out; `traced` is false where a target is built from something the guard cannot follow (a function's parameter or result, an attribute, a mode it cannot read), so every string must be taken as one it may write.

*Takes `script` (text), `strings` (list of `ProgramString`), `language` (text), and optional `deletes` (yes/no flag); returns `{ reached: Set<ProgramString>; traced: boolean; }`.*

- Calls `unquoted(script, strings)` (A program's text with its strings blanked, so what is left is code.).
- Sets the reached to `new Set<ProgramString>()`.
- Sets the spans to an empty list.
- Sets the traced to true.
- Helper **`stringAt(span)`** — Filters the strings to items `({ at }) => at >= span.from && at < span.to`.
- Helper **`target(args, at)`:**
  - Sets the argument to the entry for the at in args.
  - When the argument exists:
    - Appends the argument to the spans.
  - Otherwise:
    - Updates the traced to false.
- Helper **`moduleCall(index)`:**
  - Calls `code.slice(Math.max(0, index - 60), index)`.
  - Returns nothing (`undefined`) if `!/\.\s*$/.test(before)`.
  - Sets the owner to `/([\w$]+)\s*\.\s*$/.exec(before)?.[1]`.
  - Returns whether the owner is set and `FILE_MODULES.test(owner)` or `/\brequire\s*\(\s*\)\s*\.\s*$/.test(…`.
- Walks through each match in `code.matchAll(deletes ? DELETES_FIRST : WRITES_FIRST)`:
  - If the deletes is missing or `moduleCall(match.index)` is not false, calls `target(callArguments(code, match.index + match[0].length - 1, script), 0)`.
- Walks through each match in `code.matchAll(deletes ? RECEIVER_DELETES : /$^/g)`:
  - Appends an object containing `from` and `to` to the spans.
- Walks through each match in `deletes ? [] : code.matchAll(WRITES_SECOND)`:
  - Calls `moduleCall(match.index)`.
  - Calls `match[0].replace(/\s*\($/, "")`.
  - If `!(module === false && name !== "rename")`, calls `target(callArguments(code, match.index + match[0].length - 1, script), module === false…`.
- Walks through each match in `deletes ? [] : code.matchAll(RECEIVER_WRITES)`:
  - Appends an object containing `from` and `to` to the spans.
- Walks through each match in `deletes ? [] : code.matchAll(OPENS)`:
  - When the language is not "perl":
    - Sets the open to `match.index + match[0].length - 1`.
    - Calls `callArguments(code, open, script)` (The arguments of the call whose `(` is at `open` in a program's code, as spans of the program.).
    - Sets the receiver to whether `moduleCall(match.index)` is false.
    - Sets the modes to the arguments when the receiver exists, otherwise `args.slice(1)`.
    - Checks whether any item in the modes `({ from, to }, n) => { const arg = script.slice(from, to).t…`.
    - When the writes exists:
      - When the receiver exists:
        - Calls `code.lastIndexOf(".", match.index)`.
        - Appends `{ from: receiverStart(code, dot), to: dot }` to the spans.
      - Otherwise:
        - Calls `target(args, 0)`.
- When the language is "perl" and the deletes is missing:
  - For each `match` in `code.matchAll(new RegExp(String.raw`${PERL_OPEN}`, "g"))`:
    - Maps each item of `callArguments(`(${code.slice(match.index + match[0].length)}`, 0, `(${script.slice(match.index + match[0].length)}`)` (({ from, to }) => ({ from: from - 1 + match.index + match[0…).
    - Sets the mode to `args[0] && stringAt(args[0]).find(({ raw }) => script.slice(args[0]!.from, args[0]!…`.
    - When the mode is missing:
      - Updates the traced to false.
      - Skips to the next iteration.
    - When `!(/^\s*</.test(mode.text) || !/^\s*(?:\+?>|\+<)/.test(mode.text))`:
      - When `/^\s*(?:\+?>>?|\+<)\s*$/.test(mode.text)`:
        - Calls `target(args, 1)`.
      - Otherwise:
        - Appends `args[0]!` to the spans.
  - If `/\bsysopen\b/.test(code)`, updates the traced to false.
- Helper **`bindings(name)`:**
  - Calls `name.replaceAll("$", "\\$")`.
  - Sets the found to an empty list.
  - For each `match` in `code.matchAll(new RegExp(String.raw`(?<![\w$.])(?:(?:const|…`:
    - Sets the from to `match.index + match[0].length`.
    - Appends `{ from, to: expressionEnd(code, from) }` to the found.
  - Walks through each match in `code.matchAll(/\bfor\b\s*\(?\s*(?:(?:const|let|var|my)\s+)?…`:
    - When `new RegExp(String.raw`(?<![\w$])${escaped}(?![\w$])`).test(match[1]!)`:
      - Sets the from to `match.index + match[0].length`.
      - Appends `{ from, to: expressionEnd(code, from, true) }` to the found.
  - Returns the found.
- Sets the visited to `new Map<string, boolean>()`.
- Helper **`temporary(span, depth)`** — Returns `TEMPORARY_BASE.test(code.slice(span.from, span.to)) || stringAt(span).some(({ text }) => …`.
- Sets the starts to `new Set(strings.map(({ at }) => at))`.
- Helper **`names(span)`** — Transforms each item of `[...code.slice(span.from, span.to).matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*(?![\w$])/g)]
    .filter((match) => !starts.has(span.from + match.index + match[0].length))`.
- Helper **`follow(span, under, depth)`:**
  - Sets the temp to whether the under exists or `temporary(span, 0)`.
  - Walks through each one in `stringAt(span)`:
    - If the temp is missing or `/^(?:\/|~|\$)/.test(one.text)`, adds the one to the reached.
  - Walks through each item in `names(span)`:
    - If the after starts with "(" and `new RegExp(String.raw`\b(?:def|function|sub)\s+${name.replaceAll("$", "\\$")}\b|(?<![\w$.])${name.replaceAll("$", …`, updates the traced to false.
    - When `!(PROGRAM_WORDS.has(name) || after.startsWith("("))`:
      - Calls `bindings(name)`.
      - When the held's length is missing:
        - If the after does not start with ".", updates the traced to false.
        - Skips to the next iteration.
      - When the after starts with "." and `!/^\.\s*[\w$]+\s*\(/.test(after)`:
        - Updates the traced to false.
        - Skips to the next iteration.
      - Sets the key to ``${name}\0${temp}``.
      - When `!(visited.has(key) || depth > 8)`:
        - Saves the key in the visited.
        - Walks through each binding in the held:
          - Calls `follow(binding, temp, depth + 1)`.
- If the spans' length is missing, updates the traced to false.
- Walks through each span in the spans:
  - Calls `follow(span, false, 0)`.
- Returns `reached` and `traced`.

*Source: [guard.ts:2904–2987](../../../../packages/vibestack/src/guard.ts#L2904-L2987)*

### `enclosingBrackets(code, strings)`

Where each string of a program sits: the bracket that encloses it, or -1 outside every bracket.

*Takes `code` (text) and `strings` (list of `ProgramString`); returns map from `ProgramString` to number.*

```mermaid
flowchart TD
    s1(["enclosingBrackets"])
    s2["Set out"]
    s1 --> s2
    s3["Set stack"]
    s2 --> s3
    s4["Set next"]
    s3 --> s4
    s5["For let i = 0; i = code.length && next st…; i…"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to `new Map<ProgramString, number>()`.
- Sets the stack to an empty list.
- Sets the next to 0.
- For let i = 0; i <= code.length && next < st…; i++:
  - While the next is below the strings' length and `strings[next]!.at === i`:
    - Saves `strings[next++]!` in the out.
  - Sets the ch to the entry for `i` in code.
  - When the ch is "(" or the ch is "[" or the ch is "{":
    - Appends `i` to the stack.
  - Otherwise:
    - If the ch is ")" or the ch is "]" or the ch is "}", calls `stack.pop()`.
- Returns the out.

*Source: [guard.ts:2990–3000](../../../../packages/vibestack/src/guard.ts#L2990-L3000)*

### `mentioned(script, string, open)`

Whether a string a program does not write to is text rather than a path: a sentence, or what a value is tested not to start with, end with or be one of, as `not p.startswith("gen/")` or `d not in ("gen", ".spec-cache")`; never a value it loops over, compares, replaces or picks files by, which may become a path.

*Takes `script` (text), `string` (`ProgramString`), and `open` (number); returns yes/no flag.*

Returns true if `/\s/.test(string.text)`, then returns true when `/(?:\bnot\s+|!\s*)[\w$.()[\]]*\.\s*(?:startswith|startsWith|endswith|endsWith|includes|match|test|fullmatch|search|has)\s*\(\s*[([]?\s*(?:[…`, otherwise returns whether the open is not -1 and `/\bnot\s+in\s*$/.test(script.slice(Math.max(0, open - 20), open))`.

*Source: [guard.ts:3007–3011](../../../../packages/vibestack/src/guard.ts#L3007-L3011)*

### `scriptVerdicts(scripts, dir, words)`

The guard's verdicts on the inline programs a segment hands an interpreter: each string in it that names a file the tools own (a glob that may match one too, where the program expands globs), recorded evidence, a hook file or an ESLint config beside a call that writes, or a test beside one that deletes, and a new Markdown document a call writes to. A string the program only reads from, or names only as text that no call writes to, is passed over. Perl's mode before a path (`">gen/a.ts"`) is taken off it.

*Accepts props `scripts`, `dir`, and `words`; returns list of `Verdict`.*

Calls `languageOf(words[0] ?? "")` (The language an interpreter reads, as far as how its strings are written goes.), then delegates to `(scripts ?? []).flatMap((script) => { const writes = SCRIPT_WRITES.test(script), delete…`.

*Source: [guard.ts:3020–3047](../../../../packages/vibestack/src/guard.ts#L3020-L3047)*

### `inside(dir, file)`

A path as it was written from the directory it was found from, or nothing where it lies outside that directory.

*Takes `dir` (text) and `file` (text).*

Computes relative path from `dir` to `file`, then returns `relative.startsWith("..") ? "" : relative`.

*Source: [guard.ts:3050](../../../../packages/vibestack/src/guard.ts#L3050)*

### `replacedLater(parts)`

Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does.

*Takes `parts` (list of `Segment`); returns function returning yes/no flag.*

- For let next = at + 1; next < parts.length; next++:
  - Returns false if `!/^(?:&&|;|\n)$/.test(parts[next - 1]!.then ?? "")`.
  - Sets `{ words: [verb = "", ...rest], dir, los…` to the entry for the next in parts.
  - When `!(lost)`:
    - Sets `{ base, rest: args }` to `gitArgs(rest, dir)` when the verb is "git", otherwise `{ base: dir, rest: ["mv", ...rest] }`.
    - Returns true if the verb is "rm" and `operands(rest).some((word) => resolveWord(dir, word) === file)`.
    - When the verb is "mv" or the verb is "git" and the first item in the arguments is "mv" and `!dryRun(args)`:
      - Calls `copies("mv", args.slice(1), base)` (Where `cp`, `mv`, `install`, `ln` or `rsync` puts what it copies, what it copies from with its globs expanded, where each source lands, and the destination when it is a file one source becomes.).
      - Sets the onto to `resolveWord(base, targets[0]!)` when the targets' length is 1, otherwise nothing (`undefined`).
      - Returns true if the sources' length is 1 and `resolveWord(base, sources[0]!) === file` and the onto is present and `statOf(onto, true)?.isFile()`.
- Returns false.

*Source: [guard.ts:3057–3073](../../../../packages/vibestack/src/guard.ts#L3057-L3073)*

### `decideCommand(line, cwd)`

The guard's decision on one shell command line: a refusal over a question, a question over letting it through.

*Takes `line` (text) and `cwd` (text); returns `Verdict`.*

- Updates the passed maybe to `new Set()`.
- Calls `ignoredPaths.clear()`.
- Calls `segments(line, cwd)` (The simple commands of a shell line, split only on operators outside quotes, with comments left out, `$(…)`, backticks and `<(…)` kept inside their word and their bodies read as commands of their own, wherever the shell expands them, `bash -c` and `eval` scripts and a script piped or fed to a shell read too, and each command's directory after the `cd`s before it: a subshell's, a pipeline's, a background list's and a function body's `cd` kept inside them.).
- Helper **`maybe(file, from)`** — If the passed maybe already contains the file and the verdicts' length exceeds the from, calls `verdicts.splice(from, Infinity, { kind: "ask", reason: FILTER_REASON })`.
- Calls `parts.flatMap(({ words, dir }) => decideSegment(words, dir) ?? [])`.
- Appends `...parts.flatMap(placesOf).flatMap(scriptVerdicts)` to the verdicts.
- Calls `replacedLater(parts)` (Whether a file a segment writes is gone again by the end of the line: a later `mv` or `git mv` moves it alone onto a file that is there already, or a later `rm` takes it away, each reached only through `&&`, `;` or a new line, as `sed … README.md > README.new.md && mv README.new.md README.md` does.).
- Walks through each item in `parts.flatMap((part, at) => writesOf([part]).map((write) =>…`:
  - Sets the from to the verdicts' length.
  - If `hookFile(file)`, appends a `"ask"` record with `reason` to the verdicts.
  - When the mode exists:
    - Calls `maybe(file, from)`.
    - Skips to the next iteration.
  - If the file is an any lint config, appends a `"ask"` record with `reason` to the verdicts.
  - Sets the owned to nothing (`undefined`) when the restore is "head", otherwise `ownedReason(file)`.
  - When the unsure is present:
    - If the owned exists or `EVIDENCE.test(file)` or `OWNED_NAME.test(inside(unsure, file))`, appends a `"ask"` record with `reason` to the verdicts.
  - Otherwise:
    - When the owned exists:
      - Appends a `"deny"` record with `reason` and `owned` to the verdicts.
    - Otherwise:
      - When `EVIDENCE.test(file)`:
        - Appends a `"ask"` record with `reason` to the verdicts.
      - Otherwise:
        - If the restore is missing and the relocated is missing and `!replaced(file, at)` and the file is a new document, appends a `"deny"` record with `reason` to the verdicts.
  - Calls `maybe(file, from)`.
- Calls `deletesOf(parts)` (What a list of segments takes away: the operands of `rm`, `git rm` and `unlink` with their globs expanded, what `find -delete` and `git clean -f` remove, and what `mv` moves, with where it goes.).
- Calls `filesUnderAll(removals.filter(({ listed, cached, unsure }) => !listed && !cached && uns…` (The files under each of a delete's directories, as `filesUnder` lists them, with one `git ls-files` for all those in one checkout rather than one for each; a directory that is itself a checkout is listed alone, and one outside git is walked without asking git, which could only fail there.).
- Walks through each item in the removals:
  - Sets the from to the verdicts' length.
  - If `hookFile(file)` or the cached is missing and `holdsHook(file, cwd)`, appends a `"ask"` record with `reason` to the verdicts.
  - If the cached is missing and the file is an any lint config, appends a `"ask"` record with `reason` to the verdicts.
  - When the cached exists:
    - Calls `maybe(file, from)`.
    - Skips to the next iteration.
  - When the unsure is present:
    - If `TEST_FILE.test(inside(unsure, file))` or `EVIDENCE.test(inside(unsure, file))` or `removesTest(file)`, appends a `"ask"` record with `reason` to the verdicts.
    - Skips to the next iteration.
  - Helper **`discarded(gone)`** — Sets the root to `projectOf(gone)` when the to is missing, otherwise nothing (`undefined`), then returns whether the root is present and `TEMPORARY.test(root)` and `(root` is `file || root.startsWith(file + pa…`.
  - Helper **`lost(gone)`** — Returns whether `discarded(gone)` or `(to` is not `undefined && removesTest(path.join(to, path.relative(file, gon…`.
  - Calls `lost(file)`.
  - Walks through each gone in `reason || listed ? [] : under.get(file) ?? []`:
    - If `reason = lost(gone)`, exits the loop.
  - If the reason exists, appends a `"ask"` record with `reason` to the verdicts.
  - Calls `maybe(file, from)`.
- Returns `verdicts.find(({ kind }) => kind === "deny") ?? verdicts[0] ?? ALLOW`.

*Source: [guard.ts:3076–3112](../../../../packages/vibestack/src/guard.ts#L3076-L3112)*

### `decide(call)`

The guard's decision on one tool call.

*Takes `call` (`ToolCall`); returns `Verdict`.*

```mermaid
flowchart TD
    s1(["decide"])
    s2{"call.filePath?"}
    s1 --> s2
    s3["Resolves path from call.cwd / call.filePath"]
    s2 -- "Yes" --> s3
    s4(["Return call.command ? decideCommand(call.c…"])
    s2 --> s4
```

- When `call.filePath`:
  - Resolves path from `call.cwd` / `call.filePath`.
  - Calls `ownedReason(file)` (Why the tools own this file, if they do.).
  - Returns a `"deny"` record with `reason` and `owned` if the owned exists.
  - Returns a `"deny"` record with `reason` if `/^(write|create|notebookedit)$/i.test(call.tool)` and the file is a new document.
  - Returns a `"ask"` record with `reason` if `/^(?:write|create|edit|multiedit)$/i.test(call.tool)` and `hookFile(file)` and `turnsGuardOff(file, call)`.
  - Sets the loosened to `/^(?:write|create|edit|multiedit)$/i.test(call.tool) ? (isEslintConfig(file) ? loos…`.
  - Returns a `"ask"` record with `reason` if the loosened exists.
  - Returns a `"ask"` record with `reason` if `EVIDENCE.test(file)` and `fs.existsSync(file)`.
- Returns `call.command ? decideCommand(call.command, call.cwd) : ALLOW`.

*Source: [guard.ts:3115–3129](../../../../packages/vibestack/src/guard.ts#L3115-L3129)*

### `readCall(input, fallbackCwd)`

The tool call in a Claude Code or Factory Droid PreToolUse payload.

*Takes `input` (map from text to any value) and `fallbackCwd` (text); returns `ToolCall`.*

- Sets the tool input to whether the input's tool input is an object and the input's tool input is not `null ? input.tool_inpu…`.
- Helper **`text(value)`** — Returns whether the value is a string and the value is not `"" ? value : undefined`.
- Helper **`pair(value)`:**
  - Returns an empty list if the value is not an object or the value is not set.
  - Sets the edit to the value.
  - Sets the old string to the edit's old string (falling back to the edit's old string).
  - Sets the new string to the edit's new string (falling back to the edit's new string).
  - Returns whether the old string is a string and `typeof newString` is `"string" ? [{ oldString, newString,…`.
- Sets the edits to `toolInput.edits.flatMap(pair)` when the tool input's edits is an array, otherwise `pair(toolInput)`.
- Returns an object containing `tool` and `filePath`.

*Source: [guard.ts:3132–3150](../../../../packages/vibestack/src/guard.ts#L3132-L3150)*

### `reply(verdict)`

The hook's reply in the PreToolUse schema Claude Code and Factory Droid share; nothing when the call may go ahead.

*Takes `verdict` (`Verdict`); returns text.*

Returns "" if the verdict is an allow, then serializes `{ hookSpecificOutput: { hookEventName: "PreToolUse", permis…` to JSON.

*Source: [guard.ts:3153–3156](../../../../packages/vibestack/src/guard.ts#L3153-L3156)*

### `preToolCommand(cwd)`

`vibestack worktrees hook pre-tool`: read the host's PreToolUse payload on stdin and print the guard's reply. It never fails the tool call itself.

*Takes `cwd` (text); returns number.*

```mermaid
flowchart TD
    s1(["preToolCommand"])
    s2["Set input"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4{"the input is not an object or the input is …?"}
    s3 --> s4
    s5["Return 0"]
    s4 -- "Yes" --> s5
    s6["Set verdict"]
    s4 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
    s8["process.stdout.write(reply(verdict))"]
    s7 --> s8
    s9(["Return 0"])
    s8 --> s9
```

- Sets the input to nothing (`undefined`).
- Tries to updates the input to `JSON.parse(fs.readFileSync(0, "utf8"))`; if that fails, returns 0.
- Returns 0 if the input is not an object or the input is not set.
- Sets the verdict to nothing (`undefined`).
- Tries to updates the verdict to `decide(readCall(input as Record<string, unknown>, cwd))`; if that fails, updates the verdict to a `"ask"` record with `reason`.
- Calls `process.stdout.write(reply(verdict))`.
- Returns 0.

*Source: [guard.ts:3159–3169](../../../../packages/vibestack/src/guard.ts#L3159-L3169)*
