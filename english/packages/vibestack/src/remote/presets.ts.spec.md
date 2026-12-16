# Module Specification: `presets.ts`

- **Source:** `packages/vibestack/src/remote/presets.ts` (TypeScript, rev `a11a475b7392`)
- **Coverage:** 11 explained · 0 partial · 0 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `TargetPresetId` | "node" \| "rust" \| "python" \| "foundry" \| "solana" \| "swift" \| "kotlin" | `presets.ts:L5` |

## Behaviors

### `TARGET_PRESETS` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Record<TargetPresetId, RemoteProject>>`

**Execution sequence:**
1. Sets `TARGET_PRESETS` to `{ node: { setup: ["pnpm install --frozen-lockfile --prefer-offline"], setupInputs: …`.

<details>
<summary>Details & Provenance (`presets.ts:L7-L80`, status: explained)</summary>

- Raw return type: `Readonly<Record<TargetPresetId, RemoteProject>>`
- Source span: `packages/vibestack/src/remote/presets.ts:7-80` (offsets `227..3448`, hash `e1bbb0c6b78a`)

</details>

### `dedupConcat` (function)

- **Inputs:** `lists: readonly (readonly string[] | undefined)[]`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Sets `sawAny` to `false`.
2. Sets `seen` to `new Set<string>()`.
3. Sets `out` to `[]`.
4. **Loops (for-of)** over `const list of lists`:
   1. **If** `list === undefined`:
      1. **[Opaque expression]** `continue;` (`presets.ts:L87`).
   2. Mutates state: sawAny = true.
   3. **Loops (for-of)** over `const item of list`:
      1. **If** `!seen.has(item)`:
         1. Calls `seen.add(item)`.
         2. Calls `out.push(item)`.
5. Returns `sawAny ? out : undefined`.

<details>
<summary>Details & Provenance (`presets.ts:L82-L97`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/remote/presets.ts:82-97` (offsets `3450..3879`, hash `3ff5a25dcee4`)

</details>

### `maxPositive` (function)

- **Inputs:** `values: readonly (number | undefined)[]`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Sets `best` to `undefined`.
2. **Loops (for-of)** over `const value of values`:
   1. **If** `value !== undefined`:
      1. Mutates state: best = best === undefined ? value : Math.max(best, value).
3. Returns `best`.

<details>
<summary>Details & Provenance (`presets.ts:L99-L105`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/remote/presets.ts:99-105` (offsets `3881..4137`, hash `d26a0d6a454c`)

</details>

### `mergePresetLayers` (exported function)

- **Author intent (jsdoc):** Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.
- **Inputs:** `layers: readonly RemoteProject[]`
- **Contract (declared/inferred):** Returns `RemoteProject`

**Execution sequence:**
1. **If** `layers.length === 0`:
   1. Returns `{}`.
2. Sets `merged` to `{}`.
3. Stores as `memoryGb`: Calls `maxPositive(layers.map((layer) => layer.memoryGb))`.
4. **If** `memoryGb !== undefined`:
   1. Mutates state: merged.memoryGb = memoryGb.
5. Stores as `cpus`: Calls `maxPositive(layers.map((layer) => layer.cpus))`.
6. **If** `cpus !== undefined`:
   1. Mutates state: merged.cpus = cpus.
7. Sets `listKeys` to `["include", "outputs", "lazyOutputs", "env", "setup", "setupInputs", "provision", "…`.
8. **Loops (for-of)** over `const key of listKeys`:
   1. Stores as `combined`: Calls `dedupConcat(layers.map((layer) => layer[key]))`.
   2. **If** `combined !== undefined`:
      1. Mutates state: merged[key] = combined.
9. Sets `commands` to `{}`.
10. **Loops (for-of)** over `const layer of layers`:
   1. **Loops (for-of)** over `const [name, override] of Object.entries(layer.commands ?? {})`:
      1. Mutates state: commands[name] = { ...commands[name], ...override }.
11. **If** `Object.keys(commands).length > 0`:
   1. Mutates state: merged.commands = commands.
12. Returns `merged`.

<details>
<summary>Details & Provenance (`presets.ts:L108-L130`, status: explained)</summary>

- Raw return type: `RemoteProject`
- Source span: `packages/vibestack/src/remote/presets.ts:108-130` (offsets `4245..5262`, hash `2962163c92fd`)

</details>

### `record` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. Returns `value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<st…`.

<details>
<summary>Details & Provenance (`presets.ts:L137-L139`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/remote/presets.ts:137-139` (offsets `5497..5695`, hash `ece411b35cdf`)

</details>

### `readVibestackJson` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")))`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`presets.ts:L141-L147`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/remote/presets.ts:141-147` (offsets `5697..5915`, hash `ca15e868bf7a`)

</details>

### `stageValues` (function)

- **Inputs:** `config: Record<string, unknown> | undefined`, `owners: Record<string, unknown>`, `key: "types" | "verify"`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `out` to `new Set<string>()`.
2. Sets `add` to `(value: unknown) => { if (typeof value === "string" && value) out.add(value); }`.
3. Calls `add(record(config?.stages)?.[key])`.
4. Calls `add(record(record(config?.defaults)?.stages)?.[key])`.
5. **Loops (for-of)** over `const entry of Object.values(owners)`:
   1. Stores as `owner`: Calls `record(entry)`.
   2. **If** `!owner`:
      1. **[Opaque expression]** `continue;` (`presets.ts:L156`).
   3. Calls `add(record(owner.stages)?.[key])`.
   4. **If** `key === "verify"`:
      1. Calls `add(owner.verify)`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`presets.ts:L149-L161`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/remote/presets.ts:149-161` (offsets `5917..6486`, hash `75fb9293a521`)

</details>

### `detectTargetPresets` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `RemoteProject`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `detected` to `new Set<TargetPresetId>()`.
3. Sets `hasCargoLock` to `false`.
4. Sets `hasUvLock` to `false`.
5. Sets `pythonDirs` to `new Map<string, { hasLock: boolean }>()`.
6. Sets `inspectDir` to `(dir: string, relDir: string) => { if (fs.existsSync(path.join(dir, "package.json")…`.
7. Calls `inspectDir(resolvedRoot, "")`.
8. Stores as `config`: Calls `readVibestackJson(resolvedRoot)`.
9. Sets `defaultLang` to `record(config?.defaults)?.lang`.
10. **If** `typeof defaultLang === "string"`:
   1. Stores as `preset`: Calls `languagePreset.get(defaultLang)`.
   2. **If** `preset`:
      1. Calls `detected.add(preset)`.
11. Sets `owners` to `record(record(config?.spec)?.owners) ?? {}`.
12. **Loops (for-of)** over `const entry of Object.values(owners)`:
   1. Stores as `owner`: Calls `record(entry)`.
   2. Sets `dir` to `typeof entry === "string" ? entry : owner?.dir`.
   3. **If** `typeof dir !== "string" || path.isAbsolute(dir)`:
      1. **[Opaque expression]** `continue;` (`presets.ts:L198`).
   4. Stores as `ownerDir`: Calls `path.resolve(resolvedRoot, dir)`.
   5. **If** `ownerDir !== resolvedRoot && !ownerDir.startsWith(`${resolvedRoot}${path.sep}`)`:
      1. **[Opaque expression]** `continue;` (`presets.ts:L200`).
   6. Stores as `relDir`: Calls `path.relative(resolvedRoot, ownerDir).split(path.sep).join("/")`.
   7. Calls `inspectDir(ownerDir, relDir)`.
   8. Sets `langs` to `[owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])]`.
   9. **Loops (for-of)** over `const lang of langs`:
      1. Sets `preset` to `typeof lang === "string" ? languagePreset.get(lang) : undefined`.
      2. **If** `preset`:
         1. Calls `detected.add(preset)`.
13. Stores as `typesModes`: Calls `stageValues(config, owners, "types")`.
14. Stores as `verifyModes`: Calls `stageValues(config, owners, "verify")`.
15. Sets `order` to `["node", "rust", "python", "foundry", "solana", "swift", "kotlin"]`.
16. Stores as `selected`: Calls `order.filter((id) => detected.has(id)).map((id): RemoteProject => { const base = TARGET…`.
17. Returns result of: Calls `mergePresetLayers(selected)`. *(callee intent: Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.)*

<details>
<summary>Details & Provenance (`presets.ts:L163-L254`, status: explained)</summary>

- Raw return type: `RemoteProject`
- Source span: `packages/vibestack/src/remote/presets.ts:163-254` (offsets `6488..11232`, hash `d20a7641f336`)

</details>

### `resolveProjectLayers` (exported function)

- **Author intent (jsdoc):** Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence.
- **Inputs:** `root: string`, `fallback?: RemoteProject | null`, `committed?: RemoteProject | null`, `defaultProvision?: (root: string) => readonly string[]`
- **Contract (declared/inferred):** Returns `RemoteProject[]`

**Execution sequence:**
1. Stores as `preset`: Calls `detectTargetPresets(root)`.
2. **If** `defaultProvision && fallback?.provision === undefined && committed?.provision =…`:
   1. Mutates state: preset.provision = dedupConcat([preset.provision, defaultProvision(root)]).
3. Returns `[ ...(Object.keys(preset).length > 0 ? [preset] : []), ...(fallback ? [fallback] : []), .…`.

<details>
<summary>Details & Provenance (`presets.ts:L257-L272`, status: explained)</summary>

- Raw return type: `RemoteProject[]`
- Source span: `packages/vibestack/src/remote/presets.ts:257-272` (offsets `11346..11929`, hash `e90f3f267e36`)

</details>
