# rust-evidence.ts

*Source: [packages/vibestack/src/testing/rust-evidence.ts](../../../../../packages/vibestack/src/testing/rust-evidence.ts) · TypeScript · rev `1af209d5f491`*

## Behavior

### `matchesGenerated(crate, generated?)`

*Takes `crate` (text) and optional `generated` (text); returns yes/no flag.*

Returns whether the crate is "gen" or the crate is the generated or the crate ends with "_gen".

*Source: [rust-evidence.ts:4–5](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L4-L5)*

### `rustOracleIssues(code, generated?)`

*Takes `code` (list of text) and optional `generated` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["rustOracleIssues"])
    s2["Joins code with \n"]
    s1 --> s2
    s3["Set issues"]
    s2 --> s3
    s4["Set check(parts, line)"]
    s3 --> s4
    s5["For each item in rustPaths(source, true)"]
    s4 --> s5
    s6(["Return [...issues]"])
    s5 --> s6
```

- Joins `code` with "\n".
- Sets the issues to `new Set<string>()`.
- Helper **`check(parts, line)`:**
  - Sets `[crate, mod]` to the parts.
  - Returns if the crate is missing or `!matchesGenerated(crate, generated)`.
  - Returns if the mod is "_conformance" or `mod?.endsWith("_conformance")` or the mod is "_emulate".
  - Sets the executable to whether `mod?.endsWith("_machine")` and `parts[2]` is "Machine" or `parts[2]` is "AsyncMachine".
  - Returns if the executable is missing and the parts' length is at least 3 and `/^[A-Z]/.test(parts.at(-1)!)`.
  - Calls `issues.add(line + ": imports oracle from " + parts.join("::"))`.
- Walks through each item in `rustPaths(source, true)`:
  - Calls `check(item.path, item.line)`.
- Returns `[...issues]`.

*Source: [rust-evidence.ts:7–20](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L7-L20)*

### `rustTestReach(code, generated, appCrates, ignored, inlineModules)`

*Takes `code` (list of text), `generated` (optional text), `appCrates` (set of text), `ignored` (set of text), and `inlineModules` (list of `{ body: number; end: number }`); returns function returning yes/no flag.*

```mermaid
flowchart TD
    s1(["rustTestReach"])
    s2["Set model"]
    s1 --> s2
    s3["Set shell"]
    s2 --> s3
    s4["For each item in rustPaths(code.join(\n), fal…"]
    s3 --> s4
    s5["Set helpers"]
    s4 --> s5
    s6["For let i = 0; i code.length; i++"]
    s5 --> s6
    s7["Set uses gen"]
    s6 --> s7
    s8["Set seen"]
    s7 --> s8
    s9["Set ranges"]
    s8 --> s9
    s10["For each [from, to] in ranges"]
    s9 --> s10
    s11(["Return usesGen"])
    s10 --> s11
```

- Sets the model to `new Set<string>()`.
- Sets the shell to `new Set([...appCrates, "crate", "super"])`.
- Walks through each item in `rustPaths(code.join("\n"), false)`:
  - Sets the crate to `item.path[0]`.
  - When `matchesGenerated(crate, generated)`:
    - Adds its name to the model.
  - Otherwise:
    - If the shell already contains the crate or the ignored does not contain the crate, adds its name to the shell.
- Sets the helpers to `new Map<string, [number, number]>()`.
- For let i = 0; i < code.length; i++:
  - Sets the name to `/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\s*\(/.exec(code[i]!)?.[1]`.
  - If the name exists, saves the name in the helpers.
- Sets the uses gen to false.
- Sets the seen to `new Set<string>()`.
- Sets the ranges to `[[start, end]]`.
- Walks through each entry (`from` and `to`) in the ranges:
  - Finds the entry in the inline modules where the from is at least its body and the from is at most its end.
  - Calls `code.slice(from - 1, to).join("\n").replace(/\buse\s+[^;]+;/g, "")`.
  - Calls `text.slice(text.indexOf("{") + 1).replace(/\br#(?=[A-Za-z_])/g, "")`.
  - Walks through each reference in `body.matchAll(/(?<![.\w])([A-Za-z_]\w*)(?:\s*::\s*[A-Za-z_]…`:
    - Sets the ID to `ref[1]`.
    - When the model already contains the ID or `matchesGenerated(id, generated)`:
      - Updates the uses gen to true.
      - Skips to the next iteration.
    - Returns false if the shell already contains the ID.
    - Looks up the ID in the helpers.
    - Sets the outside to whether the helper is missing or the scope exists and the first item in the helper is below the scope's body or the first item in the helper exceeds the scope's end.
    - Returns false if the outside exists and the shell already contains "*" and the ignored does not contain the ID and the first item in the reference is not the ID or `/^[a-z_]/.test(id)` and `/^\s*\(/.test(body.slice(ref.index + ref[0].lengt…`.
    - When the helper exists and the seen does not contain the ID:
      - Adds the ID to the seen.
      - Appends the helper to the ranges.
- Returns the uses gen.

*Source: [rust-evidence.ts:22–68](../../../../../packages/vibestack/src/testing/rust-evidence.ts#L22-L68)*
