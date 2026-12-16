# rust-evidence.ts

*Source: [packages/vibestack/src/testing/rust-evidence.ts](../../../../../packages/vibestack/src/testing/rust-evidence.ts) · TypeScript · rev `1af209d5f491`*

## Behavior

### `matchesGenerated(crate, generated?)`

*Takes `crate` (`string`) and optional `generated` (`string`); returns `boolean`.*

Returns `crate === "gen" || crate === generated || crate.endsWith("_gen")`.

*Source: [rust-evidence.ts:4–5](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L4-L5)*

### `rustOracleIssues(code, generated?)`

*Takes `code` (`readonly string[]`) and optional `generated` (`string`); returns `string[]`.*

- Calls `code.join("\n")` (as `source`).
- Sets `issues` to `new Set<string>()`.
- Helper **`check(parts, line)`:**
  - Sets `[crate, mod]` to `parts`.
  - Returns if `crate` is missing or false or `!matchesGenerated(crate, generated)`.
  - Returns if `mod` is "_conformance" or `mod?.endsWith("_conformance")` or `mod` is "_emulate".
  - Sets `executable` to `mod?.endsWith("_machine") && (parts[2] === "Machine" || parts[2] === "AsyncMachine")`.
  - Returns if `executable` is missing or false and `parts.length` is at least `3` and `/^[A-Z]/.test(parts.at(-1)!)`.
  - Calls `issues.add(line + ": imports oracle from " + parts.join("::"))`.
- **For each `item` in `rustPaths(source, true)`:**
  - Calls `check(item.path, item.line)`.
- Returns `[...issues]`.

*Source: [rust-evidence.ts:7–20](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L7-L20)*

### `rustTestReach(code, generated, appCrates, ignored, inlineModules)`

*Takes `code` (`readonly string[]`), `generated` (`string | undefined`), `appCrates` (`ReadonlySet<string>`), `ignored` (`ReadonlySet<string>`), and `inlineModules` (`readonly { body: number; end: number }[]`); returns `(start: number, end: number) => boolean`.*

- Sets `model` to `new Set<string>()`.
- Sets `shell` to `new Set([...appCrates, "crate", "super"])`.
- **For each `item` in `rustPaths(code.join("\n"), false)`:**
  - Sets `crate` to `item.path[0]`.
  - **If** `matchesGenerated(crate, generated)`:
    - Calls `model.add(item.name)`.
  - **Otherwise:**
    - If `shell` already contains `crate` or `ignored` does not contain `crate`, calls `shell.add(item.name)`.
- Sets `helpers` to `new Map<string, [number, number]>()`.
- **For let i = 0; i < code.length; i++:**
  - Sets `name` to `/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\s*\(/.exec(code[i]!)?.[1]`.
  - If `name`, saves `name` in `helpers`.
- Sets `usesGen` to `false`.
- Sets `seen` to `new Set<string>()`.
- Sets `ranges` to `[[start, end]]`.
- **For each `[from, to]` in `ranges`:**
  - Finds the matching item in `inlineModules` ((m) => from >= m.body && from <= m.end) (as `scope`).
  - Calls `code.slice(from - 1, to).join("\n").replace(/\buse\s+[^;]+;/g, "")` (as `text`).
  - Calls `text.slice(text.indexOf("{") + 1).replace(/\br#(?=[A-Za-z_])/g, "")` (as `body`).
  - **For each `ref` in `body.matchAll(/(?<![.\w])([A-Za-z_]\w*)(?:\s*::\s*[A-Za-z_]…`:**
    - Sets `id` to `ref[1]`.
    - **If** `model` already contains `id` or `matchesGenerated(id, generated)`:
      - Updates `usesGen = true`.
      - Skips to the next iteration.
    - Returns `false` if `shell` already contains `id`.
    - Calls `helpers.get(id)` (as `helper`).
    - Sets `outside` to `!helper || (scope && (helper[0] < scope.body || helper[0] > scope.end))`.
    - Returns `false` if `outside` and `shell` already contains `"*"` and `ignored` does not contain `id` and `ref[0]` is not `id` or `/^[a-z_]/.test(id)` and `/^\s*\(/.test(body.slice(ref.index + ref[0].lengt…`.
    - **If** `helper` and `seen` does not contain `id`:
      - Calls `seen.add(id)`.
      - Appends `helper` to `ranges`.
- Returns `usesGen`.

*Source: [rust-evidence.ts:22–68](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L22-L68)*
