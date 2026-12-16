# Module Specification: `typescript-evidence.ts`

- **Source:** `packages/vibestack/src/testing/typescript-evidence.ts` (TypeScript, rev `3f84aa963dab`)
- **Coverage:** 4 explained · 1 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Tokens` | NonNullable<ReturnType<typeof tokenize>> | `typescript-evidence.ts:L24` |
| export type | `ScriptRegistration` | { tokens: Tokens; blocks: ReturnType<typeof scriptTests>["blocks"] } | `typescript-evidence.ts:L228` |

## Behaviors

### `SUBDIR_VITEST_CONFIG_NAMES` (exported value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `SUBDIR_VITEST_CONFIG_NAMES` to `[ "vitest.config.ts", "vitest.config.mts", "vitest.config.cts", "vitest.config.js",…`.

<details>
<summary>Details & Provenance (`typescript-evidence.ts:L3-L10`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/typescript-evidence.ts:3-10` (offsets `45..227`, hash `7179d4e238dd`)

</details>

### `VITEST_CONFIG_NAMES` (exported value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `VITEST_CONFIG_NAMES` to `[ ...SUBDIR_VITEST_CONFIG_NAMES, "vitest.workspace.ts", "vitest.workspace.js", "vit…`.

<details>
<summary>Details & Provenance (`typescript-evidence.ts:L12-L22`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/typescript-evidence.ts:12-22` (offsets `229..475`, hash `fa4c0960c37d`)

</details>

### `scriptTests` (exported function)

- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `{ blocks: Block[]; close: (i: number) => number; statements: { from: number; to: number; }[]; }`

**Execution sequence:**
1. Sets `word` to `(i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "")`.
2. Stores as `closing`: Calls `new Int32Array(tokens.length).fill(-1)`.
3. Sets `openAt` to `[]`.
4. Sets `mentions` to `new Map<string, number>()`.
5. **Loops (for)** over `let i = 0; i < tokens.length; i++`:
   1. **Loops (while)** over `openAt.length && tokens[openAt.at(-1)!].depth >= tokens[i].…`:
      1. Mutates state: closing[openAt.pop()!] = i.
   2. Calls `openAt.push(i)`.
   3. **If** `word(i)`:
      1. Mutates state: Stores `tokens[i].text` → `(mentions.get(tokens[i].text) ?? 0) + 1` in `mentions`.
6. Sets `close` to `(i: number) => closing[i]`.
7. Stores as `starts`: Calls `tokens.flatMap((t, i) => t.depth === 0 && (i === 0 || (t.fresh || tokens[i - 1].text ==…`.
8. Stores as `statements`: Calls `starts.map((from, n) => ({ from, to: (starts[n + 1] ?? tokens.length) - 1 }))`.
9. Sets `runners` to `new Set(["it", "test"])`.
10. Sets `suites` to `new Set(["describe", "suite", "layer"])`.
11. Sets `runnerNamespaces` to `new Set<string>()`.
12. Sets `layers` to `new Set(["layer"])`.
13. **Loops (for-of)** over `const { from: i, to } of statements`:
   1. **If** `tokens[i].text !== "import" || tokens[i + 1]?.text === "type"`:
      1. **[Opaque expression]** `continue;` (`typescript-evidence.ts:L44`).
   2. Sets `fromAt` to `i + 1`.
   3. **Loops (while)** over `fromAt < to && (tokens[fromAt].depth !== 0 || tokens[fromAt…`:
      1. Mutates state: Increments `fromAt`.
   4. **If** `fromAt >= to || !/^["'](?:vitest|@effect\/vitest|node:test)["']$/.test(tokens[f…`:
      1. **[Opaque expression]** `continue;` (`typescript-evidence.ts:L47`).
   5. **If** `tokens[i + 1]?.text === "*" && tokens[i + 2]?.text === "as" && tokens[i + 3]`:
      1. Calls `runnerNamespaces.add(tokens[i + 3].text)`.
      **Otherwise:**
         1. **If** `word(i + 1)`:
            1. Calls `runners.add(tokens[i + 1].text)`.
   6. **Loops (for)** over `let j = i + 1; j < fromAt; j++`:
      1. **If** `["it", "test", "describe", "suite", "layer"].includes(tokens[j].text) && !["typ…`:
         1. Sets `local` to `tokens[j + 1]?.text === "as" ? tokens[j + 2]?.text : tokens[j].text`.
         2. **If** `local`:
            1. Calls `(suites.has(tokens[j].text) ? suites : runners).add(local)`.
         3. **If** `local && tokens[j].text === "layer"`:
            1. Calls `layers.add(local)`.
14. **[Opaque expression]** `type Block = { from: number; to: number; open: number; suite: boolean; skipped: boolean…` (`typescript-evidence.ts:L56`).
15. Sets `blocks` to `[]`.
16. Sets `member` to `(j: number): [string, number] | undefined => { if (tokens[j]?.text === "." && word(…`.
17. Sets `argumentEnd` to `(from: number, end: number) => { for (let i = from; i < end; i++) if (tokens[i].dep…`.
18. Sets `unwrap` to `(from: number, end: number): [number, number] => { while (from < end) { if (tokens[…`.
19. Sets `condition` to `(from: number, end: number): boolean | undefined => { let negate = false; for (;;) …`.
20. Sets `noOperation` to `(from: number, end: number) => { while (from < end && tokens[from].text === ";") fr…`.
21. Sets `bodyOf` to `(start: number, end: number) => { for (let k = start; k < end; k++) { if (tokens[k]…`.
22. Sets `emptyHelpers` to `new Set<string>()`.
23. Sets `inactive` to `new Map<number, number>()`.
24. **Loops (for-of)** over `const { from, to } of statements`:
   1. Sets `i` to `from`.
   2. **Loops (while)** over `i < to && ["export", "default", "async", "effect"].includes…`:
      1. Mutates state: Increments `i`.
   3. Sets `variable` to `tokens[i].text === "const" && tokens[i + 2]?.text === "="`.
   4. **If** `!word(i + 1) || (!variable && tokens[i].text !== "function")`:
      1. **[Opaque expression]** `continue;` (`typescript-evidence.ts:L119`).
   5. Sets `name` to `tokens[i + 1].text`.
   6. Sets `start` to `variable ? i + 3 : i`.
   7. **If** `variable`:
      1. Sets `receiver` to `tokens[start]?.text`.
      2. Sets `access` to `runnerNamespaces.has(receiver) ? member(start + 1) : undefined`.
      3. **If** `runners.has(access?.[0] ?? receiver) && member(access?.[1] ?? start + 1)?.[0] =…`:
         1. Calls `runners.add(name)`.
   8. Stores as `body`: Calls `bodyOf(start, to + 1)`.
   9. **If** `!body`:
      1. **[Opaque expression]** `continue;` (`typescript-evidence.ts:L128`).
   10. **If** `mentions.get(name) === 1`:
      1. Mutates state: Stores `body[0]` → `body[1]` in `inactive`.
   11. **If** `noOperation(...body)`:
      1. Calls `emptyHelpers.add(name)`.
25. Sets `callback` to `(open: number, end: number) => { let start = argumentEnd(open + 1, end) + 1; let sk…`.
26. Sets `layerRunners` to `new Map<string, number>()`.
27. Sets `inactiveUntil` to `-1`.
28. Calls `tokens.forEach((t, i) => { let j = i + 1; if (inactive.has(i)) inactiveUntil = Math.max…`.
29. Returns `{ blocks, close, statements }`.

<details>
<summary>Details & Provenance (`typescript-evidence.ts:L26-L226`, status: partial)</summary>

- Raw return type: `{ blocks: Block[]; close: (i: number) => number; statements: { from: number; to: number; }[]; }`
- Source span: `packages/vibestack/src/testing/typescript-evidence.ts:26-226` (offsets `534..10509`, hash `7da4b6275808`)

</details>
