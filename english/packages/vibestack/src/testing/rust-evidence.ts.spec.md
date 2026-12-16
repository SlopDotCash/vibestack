# Module Specification: `rust-evidence.ts`

- **Source:** `packages/vibestack/src/testing/rust-evidence.ts` (TypeScript, rev `1af209d5f491`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `matchesGenerated` (function)

- **Inputs:** `crate: string`, `generated?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `crate === "gen" || crate === generated || crate.endsWith("_gen")`.

<details>
<summary>Details & Provenance (`rust-evidence.ts:L4-L5`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/rust-evidence.ts:4-5` (offsets `96..227`, hash `6e9da61c2c86`)

</details>

### `rustOracleIssues` (exported function)

- **Inputs:** `code: readonly string[]`, `generated?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `source`: Calls `code.join("\n")`.
2. Sets `issues` to `new Set<string>()`.
3. **Defines helper** `check(parts, line)`:
   1. Sets `[crate, mod]` to `parts`.
   2. **If** `!crate || !matchesGenerated(crate, generated)`:
      1. Returns `void`.
   3. **If** `mod === "_conformance" || mod?.endsWith("_conformance") || mod === "_emulate"`:
      1. Returns `void`.
   4. Sets `executable` to `mod?.endsWith("_machine") && (parts[2] === "Machine" || parts[2] === "AsyncMachine")`.
   5. **If** `!executable && parts.length >= 3 && /^[A-Z]/.test(parts.at(-1)!)`:
      1. Returns `void`.
   6. Calls `issues.add(line + ": imports oracle from " + parts.join("::"))`.
4. **Loops (for-of)** over `const item of rustPaths(source, true)`:
   1. Calls `check(item.path, item.line)`.
5. Returns `[...issues]`.

<details>
<summary>Details & Provenance (`rust-evidence.ts:L7-L20`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/rust-evidence.ts:7-20` (offsets `229..990`, hash `fa5e8f171162`)

</details>

### `rustTestReach` (exported function)

- **Inputs:** `code: readonly string[]`, `generated: string | undefined`, `appCrates: ReadonlySet<string>`, `ignored: ReadonlySet<string>`, `inlineModules: readonly { body: number; end: number }[]`
- **Contract (declared/inferred):** Returns `(start: number, end: number) => boolean`

**Execution sequence:**
1. Sets `model` to `new Set<string>()`.
2. Sets `shell` to `new Set([...appCrates, "crate", "super"])`.
3. **Loops (for-of)** over `const item of rustPaths(code.join("\n"), false)`:
   1. Sets `crate` to `item.path[0]`.
   2. **If** `matchesGenerated(crate, generated)`:
      1. Calls `model.add(item.name)`.
      **Otherwise:**
         1. **If** `shell.has(crate) || !ignored.has(crate)`:
            1. Calls `shell.add(item.name)`.
4. Sets `helpers` to `new Map<string, [number, number]>()`.
5. **Loops (for)** over `let i = 0; i < code.length; i++`:
   1. Sets `name` to `/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\s*\(/.exec(code[i]!)?.[1]`.
   2. **If** `name`:
      1. Mutates state: Stores `name` → `[i + 1, findCodeBraceBlockEnd(code, i, ".rs")]` in `helpers`.
6. Sets `usesGen` to `false`.
7. Sets `seen` to `new Set<string>()`.
8. Sets `ranges` to `[[start, end]]`.
9. **Loops (for-of)** over `const [from, to] of ranges`:
   1. Stores as `scope`: Calls `inlineModules.find((m) => from >= m.body && from <= m.end)`.
   2. Stores as `text`: Calls `code.slice(from - 1, to).join("\n").replace(/\buse\s+[^;]+;/g, "")`.
   3. Stores as `body`: Calls `text.slice(text.indexOf("{") + 1).replace(/\br#(?=[A-Za-z_])/g, "")`.
   4. **Loops (for-of)** over `const ref of body.matchAll(/(?<![.\w])([A-Za-z_]\w*)(?:\s*::\s…`:
      1. Sets `id` to `ref[1]`.
      2. **If** `model.has(id) || matchesGenerated(id, generated)`:
         1. Mutates state: usesGen = true.
         2. **[Opaque expression]** `continue;` (`rust-evidence.ts:L53`).
      3. **If** `shell.has(id)`:
         1. Returns `false`.
      4. Stores as `helper`: Calls `helpers.get(id)`.
      5. Sets `outside` to `!helper || (scope && (helper[0] < scope.body || helper[0] > scope.end))`.
      6. **If** `outside && shell.has("*") && !ignored.has(id) && (ref[0] !== id || /^[a-z_]/.te…`:
         1. Returns `false`.
      7. **If** `helper && !seen.has(id)`:
         1. Calls `seen.add(id)`.
         2. Calls `ranges.push(helper)`.
10. Returns `usesGen`.

<details>
<summary>Details & Provenance (`rust-evidence.ts:L22-L68`, status: explained)</summary>

- Raw return type: `(start: number, end: number) => boolean`
- Source span: `packages/vibestack/src/testing/rust-evidence.ts:22-68` (offsets `992..3046`, hash `475839ceb171`)

</details>
