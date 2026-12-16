# presets.ts

*Source: [packages/vibestack/src/remote/presets.ts](../../../../../packages/vibestack/src/remote/presets.ts) · TypeScript · rev `a11a475b7392`*

## Types & Contracts

- **`TargetPresetId`** *(type)* — "node" | "rust" | "python" | "foundry" | "solana" | "swift" | "kotlin" · [presets.ts:5](../../../../../packages/vibestack/src/remote/presets.ts#L5)

## Behavior

### `TARGET_PRESETS`

*Returns `Readonly<Record<TargetPresetId, RemoteProject>>`.*

Computes `TARGET_PRESETS` as `{ node: { setup: ["pnpm install --frozen-lockfile --prefer-offline"], setupInputs: …`.

*Source: [presets.ts:7–80](../../../../../packages/vibestack/src/remote/presets.ts#L7-L80)*

### `dedupConcat(lists)`

*Takes `lists: readonly (readonly string[] | undefined)[]`; returns `string[] | undefined`.*

- Computes `sawAny` as `false`.
- Computes `seen` as `new Set<string>()`.
- Computes `out` as `[]`.
- **For const list of lists:**
  - If `list` is missing, reads `continue;`.
  - Updates `sawAny = true`.
  - **For const item of list:**
    - **If** `seen` does not contain `item`:
      - Calls `seen.add(item)`.
      - Calls `out.push(item)`.
- Returns `sawAny ? out : undefined`.

*Source: [presets.ts:82–97](../../../../../packages/vibestack/src/remote/presets.ts#L82-L97)*

### `maxPositive(values)`

*Takes `values: readonly (number | undefined)[]`; returns `number | undefined`.*

- Computes `best` as `undefined`.
- **For const value of values:**
  - If `value` is present, updates `best = best === undefined ? value : Math.max(best, value)`.
- Returns `best`.

*Source: [presets.ts:99–105](../../../../../packages/vibestack/src/remote/presets.ts#L99-L105)*

### `mergePresetLayers(layers)`

Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.

*Takes `layers: readonly RemoteProject[]`; returns `RemoteProject`.*

- Returns `{}` if `layers` is empty.
- Computes `merged` as `{}`.
- Calls `maxPositive(layers.map((layer) => layer.memoryGb))` (as `memoryGb`).
- If `memoryGb` is present, updates `merged.memoryGb = memoryGb`.
- Calls `maxPositive(layers.map((layer) => layer.cpus))` (as `cpus`).
- If `cpus` is present, updates `merged.cpus = cpus`.
- Computes `listKeys` as `["include", "outputs", "lazyOutputs", "env", "setup", "setupInputs", "provision", "…`.
- **For const key of listKeys:**
  - Calls `dedupConcat(layers.map((layer) => layer[key]))` (as `combined`).
  - If `combined` is present, updates `merged[key] = combined`.
- Computes `commands` as `{}`.
- **For const layer of layers:**
  - **For const [name, override] of Object.entries(layer.commands ?? {}):**
    - Updates `commands[name] = { ...commands[name], ...override }`.
- If `Object.keys(commands).length` exceeds `0`, updates `merged.commands = commands`.
- Returns `merged`.

*Source: [presets.ts:108–130](../../../../../packages/vibestack/src/remote/presets.ts#L108-L130)*

### `record(value)`

*Returns `Record<string, unknown> | undefined`.*

Returns `value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<st…`.

*Source: [presets.ts:137–139](../../../../../packages/vibestack/src/remote/presets.ts#L137-L139)*

### `readVibestackJson(root)`

*Takes `root: string`; returns `Record<string, unknown> | undefined`.*

- Tries to returns the result of `record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")))`; if that fails, returns `undefined`.

*Source: [presets.ts:141–147](../../../../../packages/vibestack/src/remote/presets.ts#L141-L147)*

### `stageValues(config, owners, key)`

*Takes `config: Record<string, unknown> | undefined`, `owners: Record<string, unknown>`, `key: "types" | "verify"`; returns `Set<string>`.*

- Computes `out` as `new Set<string>()`.
- Computes `add` as `(value: unknown) => { if (typeof value === "string" && value) out.add(value); }`.
- Calls `add(record(config?.stages)?.[key])`.
- Calls `add(record(record(config?.defaults)?.stages)?.[key])`.
- **For const entry of Object.values(owners):**
  - Calls `record(entry)` (as `owner`).
  - If `owner` is missing or false, reads `continue;`.
  - Calls `add(record(owner.stages)?.[key])`.
  - If `key` is "verify", calls `add(owner.verify)`.
- Returns `out`.

*Source: [presets.ts:149–161](../../../../../packages/vibestack/src/remote/presets.ts#L149-L161)*

### `detectTargetPresets(root)`

*Takes `root: string`; returns `RemoteProject`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Computes `detected` as `new Set<TargetPresetId>()`.
- Computes `hasCargoLock` as `false`.
- Computes `hasUvLock` as `false`.
- Computes `pythonDirs` as `new Map<string, { hasLock: boolean }>()`.
- Computes `inspectDir` as `(dir: string, relDir: string) => { if (fs.existsSync(path.join(dir, "package.json")…`.
- Calls `inspectDir(resolvedRoot, "")`.
- Calls `readVibestackJson(resolvedRoot)` (as `config`).
- Computes `defaultLang` as `record(config?.defaults)?.lang`.
- **If** `defaultLang` is a string:
  - Calls `languagePreset.get(defaultLang)` (as `preset`).
  - If `preset`, calls `detected.add(preset)`.
- Computes `owners` as `record(record(config?.spec)?.owners) ?? {}`.
- **For const entry of Object.values(owners):**
  - Calls `record(entry)` (as `owner`).
  - Computes `dir` as `typeof entry === "string" ? entry : owner?.dir`.
  - If `dir` is not a string or `path.isAbsolute(dir)`, reads `continue;`.
  - Calls `path.resolve(resolvedRoot, dir)` (as `ownerDir`).
  - If `ownerDir` is not `resolvedRoot` and `!ownerDir.startsWith(`${resolvedRoot}${path.sep}`)`, reads `continue;`.
  - Calls `path.relative(resolvedRoot, ownerDir).split(path.sep).join("/")` (as `relDir`).
  - Calls `inspectDir(ownerDir, relDir)`.
  - Computes `langs` as `[owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])]`.
  - **For const lang of langs:**
    - Computes `preset` as `typeof lang === "string" ? languagePreset.get(lang) : undefined`.
    - If `preset`, calls `detected.add(preset)`.
- Calls `stageValues(config, owners, "types")` (as `typesModes`).
- Calls `stageValues(config, owners, "verify")` (as `verifyModes`).
- Computes `order` as `["node", "rust", "python", "foundry", "solana", "swift", "kotlin"]`.
- Calls `order.filter((id) => detected.has(id)).map((id): RemoteProject => { const base = TARGET…` (as `selected`).
- Returns the result of `mergePresetLayers(selected)` — Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus..

*Source: [presets.ts:163–254](../../../../../packages/vibestack/src/remote/presets.ts#L163-L254)*

### `resolveProjectLayers(root, fallback?, committed?, defaultProvision?)`

Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence.

*Takes `root: string`, `fallback: RemoteProject | null`, `committed: RemoteProject | null`, `defaultProvision: (root: string) => readonly string[]`; returns `RemoteProject[]`.*

Calls `detectTargetPresets(root)` (as `preset`), if `defaultProvision` and `fallback?.provision` is `undefined` and `committed?.provision` is `undefined`, updates `preset.provision = dedupConcat([preset.provision, defaultProvision(root)])`, and returns `[ ...(Object.keys(preset).length > 0 ? [preset] : []), ...(fallback ? [fallback] : []), .…`.

*Source: [presets.ts:257–272](../../../../../packages/vibestack/src/remote/presets.ts#L257-L272)*
