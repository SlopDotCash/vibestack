# presets.ts

*Source: [packages/vibestack/src/remote/presets.ts](../../../../../packages/vibestack/src/remote/presets.ts) · TypeScript · rev `a11a475b7392`*

## Types & Contracts

- **`TargetPresetId`** *(type)* — "node" | "rust" | "python" | "foundry" | "solana" | "swift" | "kotlin" · [presets.ts:5](../../../../../packages/vibestack/src/remote/presets.ts#L5)

## Behavior

### `TARGET_PRESETS`

*Returns `Readonly<Record<TargetPresetId, RemoteProject>>`.*

Sets `TARGET_PRESETS` to `{ node: { setup: ["pnpm install --frozen-lockfile --prefer-offline"], setupInputs: …`.

*Source: [presets.ts:7–80](../../../../../packages/vibestack/src/remote/presets.ts#L7-L80)*

### `dedupConcat(lists)`

*Takes `lists` (`readonly (readonly string[] | undefined)[]`); returns `string[] | undefined`.*

- Sets `sawAny` to `false`.
- Sets `seen` to `new Set<string>()`.
- Sets `out` to `[]`.
- **For each `list` in `lists`:**
  - If `list` is missing, skips to the next iteration.
  - Updates `sawAny = true`.
  - **For each `item` in `list`:**
    - **If** `seen` does not contain `item`:
      - Calls `seen.add(item)`.
      - Appends `item` to `out`.
- Returns `sawAny ? out : undefined`.

*Source: [presets.ts:82–97](../../../../../packages/vibestack/src/remote/presets.ts#L82-L97)*

### `maxPositive(values)`

*Takes `values` (`readonly (number | undefined)[]`); returns `number | undefined`.*

- Sets `best` to `undefined`.
- **For each `value` in `values`:**
  - If `value` is present, updates `best = best === undefined ? value : Math.max(best, value)`.
- Returns `best`.

*Source: [presets.ts:99–105](../../../../../packages/vibestack/src/remote/presets.ts#L99-L105)*

### `mergePresetLayers(layers)`

Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.

*Takes `layers` (`readonly RemoteProject[]`); returns `RemoteProject`.*

- Returns `{}` if `layers` is empty.
- Sets `merged` to `{}`.
- Calls `maxPositive(layers.map((layer) => layer.memoryGb))` (as `memoryGb`).
- If `memoryGb` is present, updates `merged.memoryGb = memoryGb`.
- Calls `maxPositive(layers.map((layer) => layer.cpus))` (as `cpus`).
- If `cpus` is present, updates `merged.cpus = cpus`.
- Sets `listKeys` to `["include", "outputs", "lazyOutputs", "env", "setup", "setupInputs", "provision", "…`.
- **For each `key` in `listKeys`:**
  - Calls `dedupConcat(layers.map((layer) => layer[key]))` (as `combined`).
  - If `combined` is present, updates `merged[key] = combined`.
- Sets `commands` to `{}`.
- **For each `layer` in `layers`:**
  - **For each `[name, override]` in `Object.entries(layer.commands ?? {})`:**
    - Updates `commands[name] = { ...commands[name], ...override }`.
- If `Object.keys(commands).length` exceeds `0`, updates `merged.commands = commands`.
- Returns `merged`.

*Source: [presets.ts:108–130](../../../../../packages/vibestack/src/remote/presets.ts#L108-L130)*

### `record(value)`

*Takes `value`; returns `Record<string, unknown> | undefined`.*

Returns `value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<st…`.

*Source: [presets.ts:137–139](../../../../../packages/vibestack/src/remote/presets.ts#L137-L139)*

### `readVibestackJson(root)`

*Takes `root` (`string`); returns `Record<string, unknown> | undefined`.*

- Tries to returns the result of `record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")))`; if that fails, returns `undefined`.

*Source: [presets.ts:141–147](../../../../../packages/vibestack/src/remote/presets.ts#L141-L147)*

### `stageValues(config, owners, key)`

*Takes `config` (`Record<string, unknown> | undefined`), `owners` (`Record<string, unknown>`), and `key` (`"types" | "verify"`); returns `Set<string>`.*

- Sets `out` to `new Set<string>()`.
- Sets `add` to `(value: unknown) => { if (typeof value === "string" && value) out.add(value); }`.
- Calls `add(record(config?.stages)?.[key])`.
- Calls `add(record(record(config?.defaults)?.stages)?.[key])`.
- **For each `entry` in `Object.values(owners)`:**
  - Calls `record(entry)` (as `owner`).
  - If `owner` is missing or false, skips to the next iteration.
  - Calls `add(record(owner.stages)?.[key])`.
  - If `key` is "verify", calls `add(owner.verify)`.
- Returns `out`.

*Source: [presets.ts:149–161](../../../../../packages/vibestack/src/remote/presets.ts#L149-L161)*

### `detectTargetPresets(root)`

*Takes `root` (`string`); returns `RemoteProject`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `detected` to `new Set<TargetPresetId>()`.
- Sets `hasCargoLock` to `false`.
- Sets `hasUvLock` to `false`.
- Sets `pythonDirs` to `new Map<string, { hasLock: boolean }>()`.
- Sets `inspectDir` to `(dir: string, relDir: string) => { if (fs.existsSync(path.join(dir, "package.json")…`.
- Calls `inspectDir(resolvedRoot, "")`.
- Calls `readVibestackJson(resolvedRoot)` (as `config`).
- Sets `defaultLang` to `record(config?.defaults)?.lang`.
- **If** `defaultLang` is a string:
  - Calls `languagePreset.get(defaultLang)` (as `preset`).
  - If `preset`, calls `detected.add(preset)`.
- Sets `owners` to `record(record(config?.spec)?.owners) ?? {}`.
- **For each `entry` in `Object.values(owners)`:**
  - Calls `record(entry)` (as `owner`).
  - Sets `dir` to `entry` when `entry` is a string, otherwise `owner?.dir`.
  - If `dir` is not a string or `path.isAbsolute(dir)`, skips to the next iteration.
  - Calls `path.resolve(resolvedRoot, dir)` (as `ownerDir`).
  - If `ownerDir` is not `resolvedRoot` and `ownerDir` does not start with ``${resolvedRoot}${path.sep}``, skips to the next iteration.
  - Calls `path.relative(resolvedRoot, ownerDir).split(path.sep).join("/")` (as `relDir`).
  - Calls `inspectDir(ownerDir, relDir)`.
  - Sets `langs` to `[owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])]`.
  - **For each `lang` in `langs`:**
    - Sets `preset` to `languagePreset.get(lang)` when `lang` is a string, otherwise `undefined`.
    - If `preset`, calls `detected.add(preset)`.
- Calls `stageValues(config, owners, "types")` (as `typesModes`).
- Calls `stageValues(config, owners, "verify")` (as `verifyModes`).
- Sets `order` to `["node", "rust", "python", "foundry", "solana", "swift", "kotlin"]`.
- Calls `order.filter((id) => detected.has(id)).map((id): RemoteProject => { const base = TARGET…` (as `selected`).
- Returns the result of `mergePresetLayers(selected)` — Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus..

*Source: [presets.ts:163–254](../../../../../packages/vibestack/src/remote/presets.ts#L163-L254)*

### `resolveProjectLayers(root, fallback?, committed?, defaultProvision?)`

Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence.

*Takes `root` (`string`), optional `fallback` (`RemoteProject | null`), optional `committed` (`RemoteProject | null`), and optional `defaultProvision` (`(root: string) => readonly string[]`); returns `RemoteProject[]`.*

Calls `detectTargetPresets(root)` (as `preset`), if `defaultProvision` and `fallback?.provision` is `undefined` and `committed?.provision` is `undefined`, updates `preset.provision = dedupConcat([preset.provision, defaultProvision(root)])`, and returns `[ ...(Object.keys(preset).length > 0 ? [preset] : []), ...(fallback ? [fallback] : []), .…`.

*Source: [presets.ts:257–272](../../../../../packages/vibestack/src/remote/presets.ts#L257-L272)*
