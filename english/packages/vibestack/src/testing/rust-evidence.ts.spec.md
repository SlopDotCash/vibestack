# rust-evidence.ts

*Source: [packages/vibestack/src/testing/rust-evidence.ts](../../../../../packages/vibestack/src/testing/rust-evidence.ts) · TypeScript · rev `1af209d5f491`*

## Behavior

### `matchesGenerated(crate, generated?)`

*Takes `crate: string`, `generated: string`; returns `boolean`.*

Returns `crate === "gen" || crate === generated || crate.endsWith("_gen")`.

*Source: [rust-evidence.ts:4–5](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L4-L5)*

### `rustOracleIssues(code, generated?)`

*Takes `code: readonly string[]`, `generated: string`; returns `string[]`.*

- Calls `code.join("\n")` (as `source`).
- Computes `issues` as `new Set<string>()`.
- Helper **`check(parts, line)`:**
  - Computes `[crate, mod]` as `parts`.
  - Returns if `crate` is missing or false or `!matchesGenerated(crate, generated)`.
  - Returns if `mod` is "_conformance" or `mod?.endsWith("_conformance")` or `mod` is "_emulate".
  - Computes `executable` as `mod?.endsWith("_machine") && (parts[2] === "Machine" || parts[2] === "AsyncMachine")`.
  - Returns if `executable` is missing or false and `parts.length` is at least `3` and `/^[A-Z]/.test(parts.at(-1)!)`.
  - Calls `issues.add(line + ": imports oracle from " + parts.join("::"))`.
- **For const item of rustPaths(source, true):**
  - Calls `check(item.path, item.line)`.
- Returns `[...issues]`.

*Source: [rust-evidence.ts:7–20](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L7-L20)*

### `rustTestReach(code, generated, appCrates, ignored, inlineModules)`

*Takes `code: readonly string[]`, `generated: string | undefined`, `appCrates: ReadonlySet<string>`, `ignored: ReadonlySet<string>`, `inlineModules: readonly { body: number; end: number }[]`; returns `(start: number, end: number) => boolean`.*

- Computes `model` as `new Set<string>()`.
- Computes `shell` as `new Set([...appCrates, "crate", "super"])`.
- **For const item of rustPaths(code.join("\n"), false):**
  - Computes `crate` as `item.path[0]`.
  - **If** `matchesGenerated(crate, generated)`:
    - Calls `model.add(item.name)`.
  - **Otherwise:**
    - If `shell` already contains `crate` or `ignored` does not contain `crate`, calls `shell.add(item.name)`.
- Computes `helpers` as `new Map<string, [number, number]>()`.
- **For let i = 0; i < code.length; i++:**
  - Computes `name` as `/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\s*\(/.exec(code[i]!)?.[1]`.
  - If `name`, saves `name` in `helpers`.
- Computes `usesGen` as `false`.
- Computes `seen` as `new Set<string>()`.
- Computes `ranges` as `[[start, end]]`.
- **For const [from, to] of ranges:**
  - Calls `inlineModules.find((m) => from >= m.body && from <= m.end)` (as `scope`).
  - Calls `code.slice(from - 1, to).join("\n").replace(/\buse\s+[^;]+;/g, "")` (as `text`).
  - Calls `text.slice(text.indexOf("{") + 1).replace(/\br#(?=[A-Za-z_])/g, "")` (as `body`).
  - **For const ref of body.matchAll(/(?<![.\w])([A-Za-z_]\w*)(?:\s*::\s…:**
    - Computes `id` as `ref[1]`.
    - **If** `model` already contains `id` or `matchesGenerated(id, generated)`:
      - Updates `usesGen = true`.
      - Reads `continue;`.
    - Returns `false` if `shell` already contains `id`.
    - Calls `helpers.get(id)` (as `helper`).
    - Computes `outside` as `!helper || (scope && (helper[0] < scope.body || helper[0] > scope.end))`.
    - Returns `false` if `outside` and `shell` already contains `"*"` and `ignored` does not contain `id` and `ref[0]` is not `id` or `/^[a-z_]/.test(id)` and `/^\s*\(/.test(body.slice(ref.index + ref[0].lengt…`.
    - **If** `helper` and `seen` does not contain `id`:
      - Calls `seen.add(id)`.
      - Calls `ranges.push(helper)`.
- Returns `usesGen`.

*Source: [rust-evidence.ts:22–68](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L22-L68)*
