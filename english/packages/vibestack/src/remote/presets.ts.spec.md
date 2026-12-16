# presets.ts

*Source: [packages/vibestack/src/remote/presets.ts](../../../../../packages/vibestack/src/remote/presets.ts) · TypeScript · rev `a11a475b7392`*

## Types & Contracts

- **`TargetPresetId`** *(type)* — "node" | "rust" | "python" | "foundry" | "solana" | "swift" | "kotlin" · [presets.ts:5](../../../../../packages/vibestack/src/remote/presets.ts#L5)

## Behavior

### `TARGET_PRESETS`

*Returns `Readonly<Record<TargetPresetId, RemoteProject>>`.*

Sets the target presets (`TARGET_PRESETS`) to `{ node: { setup: ["pnpm install --frozen-lockfile --prefer-offline"], setupInputs: …`.

*Source: [presets.ts:7–80](../../../../../packages/vibestack/src/remote/presets.ts#L7-L80)*

### `dedupConcat(lists)`

*Takes `lists` (`readonly (readonly string[] | undefined)[]`); returns `string[] | undefined`.*

- Sets the saw any to false.
- Sets the seen to whether `new Set<string>()`.
- Sets the out to an empty list.
- Walks through each list in the lists:
  - When the list is present:
    - Updates the saw any to true.
    - Walks through each item in the list:
      - When the seen does not contain the item:
        - Adds the item to the seen.
        - Appends the item to the out.
- Returns `sawAny ? out : undefined`.

*Source: [presets.ts:82–97](../../../../../packages/vibestack/src/remote/presets.ts#L82-L97)*

### `maxPositive(values)`

*Takes `values` (`readonly (number | undefined)[]`); returns `number | undefined`.*

- Sets the best to nothing (`undefined`).
- Walks through each value in the values:
  - If the value is present, updates the best to whether the best is `undefined ? value : Math.max(best, value)`.
- Returns the best.

*Source: [presets.ts:99–105](../../../../../packages/vibestack/src/remote/presets.ts#L99-L105)*

### `mergePresetLayers(layers)`

Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.

*Takes `layers` (`readonly RemoteProject[]`); returns `RemoteProject`.*

- Returns an empty object if the layers is empty.
- Sets the merged to an empty object.
- Calls `maxPositive(layers.map((layer) => layer.memoryGb))`.
- If the memory gb is present, updates `merged.memoryGb = memoryGb`.
- Calls `maxPositive(layers.map((layer) => layer.cpus))`.
- If the cpus is present, updates `merged.cpus = cpus`.
- Sets the list keys to `["include", "outputs", "lazyOutputs", "env", "setup", "setupInputs", "provision", "…`.
- Walks through each key in the list keys:
  - Calls `dedupConcat(layers.map((layer) => layer[key]))`.
  - If the combined is present, updates `merged[key] = combined`.
- Sets the commands to an empty object.
- Walks through each layer in the layers:
  - For each `[name, override]` in `Object.entries(layer.commands ?? {})`:
    - Updates `commands[name] = { ...commands[name], ...override }`.
- If `Object.keys(commands).length` exceeds 0, updates `merged.commands = commands`.
- Returns the merged.

*Source: [presets.ts:108–130](../../../../../packages/vibestack/src/remote/presets.ts#L108-L130)*

### `record(value)`

*Takes `value`; returns `Record<string, unknown> | undefined`.*

Returns whether the value is set and the value is an object and `!Array.isArray(value) ? value as Record<st…`.

*Source: [presets.ts:137–139](../../../../../packages/vibestack/src/remote/presets.ts#L137-L139)*

### `readVibestackJson(root)`

*Takes `root` (`string`); returns `Record<string, unknown> | undefined`.*

- Tries to delegates to `record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")))`; if that fails, returns nothing (`undefined`).

*Source: [presets.ts:141–147](../../../../../packages/vibestack/src/remote/presets.ts#L141-L147)*

### `stageValues(config, owners, key)`

*Takes `config` (`Record<string, unknown> | undefined`), `owners` (`Record<string, unknown>`), and `key` (`"types" | "verify"`); returns `Set<string>`.*

- Sets the out to whether `new Set<string>()`.
- Sets the add to `(value: unknown) => { if (typeof value === "string" && value) out.add(value); }`.
- Calls `add(record(config?.stages)?.[key])`.
- Calls `add(record(record(config?.defaults)?.stages)?.[key])`.
- Walks through each entry in `Object.values(owners)`:
  - Calls `record(entry)`.
  - When the owner exists:
    - Calls `add(record(owner.stages)?.[key])`.
    - If the key is "verify", calls `add(owner.verify)`.
- Returns the out.

*Source: [presets.ts:149–161](../../../../../packages/vibestack/src/remote/presets.ts#L149-L161)*

### `detectTargetPresets(root)`

*Takes `root` (`string`); returns `RemoteProject`.*

- Calls `path.resolve(root)`.
- Sets the detected to whether `new Set<TargetPresetId>()`.
- Sets the has cargo lock to false.
- Sets the has uv lock to false.
- Sets the python dirs to whether `new Map<string, { hasLock: boolean }>()`.
- Sets the inspect directory to `(dir: string, relDir: string) => { if (fs.existsSync(path.join(dir, "package.json")…`.
- Calls `inspectDir(resolvedRoot, "")`.
- Calls `readVibestackJson(resolvedRoot)`.
- Sets the default language to `record(config?.defaults)?.lang`.
- When the default language is a string:
  - Looks up the default language in the language preset.
  - If the preset exists, adds the preset to the detected.
- Sets the owners to `record(record(config?.spec)?.owners) ?? {}`.
- Walks through each entry in `Object.values(owners)`:
  - Calls `record(entry)`.
  - Sets the directory to the entry when the entry is a string, otherwise `owner?.dir`.
  - When the directory is a string or `path.isAbsolute(dir)`:
    - Calls `path.resolve(resolvedRoot, dir)`.
    - When `!(ownerDir !== resolvedRoot && !ownerDir.startsWith(`${resolvedRoot}${path.sep}`))`:
      - Calls `path.relative(resolvedRoot, ownerDir).split(path.sep).join("/")`.
      - Calls `inspectDir(ownerDir, relDir)`.
      - Sets the langs to `[owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])]`.
      - Walks through each language in the langs:
        - Sets the preset to `languagePreset.get(lang)` when the language is a string, otherwise nothing (`undefined`).
        - If the preset exists, adds the preset to the detected.
- Calls `stageValues(config, owners, "types")`.
- Calls `stageValues(config, owners, "verify")`.
- Sets the order to `["node", "rust", "python", "foundry", "solana", "swift", "kotlin"]`.
- Calls `order.filter((id) => detected.has(id)).map((id): RemoteProject => { const base = TARGET…`.
- Delegates to `mergePresetLayers(selected)` (Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.).

*Source: [presets.ts:163–254](../../../../../packages/vibestack/src/remote/presets.ts#L163-L254)*

### `resolveProjectLayers(root, fallback?, committed?, defaultProvision?)`

Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence.

*Takes `root` (`string`), optional `fallback` (`RemoteProject | null`), optional `committed` (`RemoteProject | null`), and optional `defaultProvision` (`(root: string) => readonly string[]`); returns `RemoteProject[]`.*

Calls `detectTargetPresets(root)`, if the default provision exists and the fallback's provision is undefined and the committed's provision is undefined, updates `preset.provision = dedupConcat([preset.provision, defaultProvision(root)])`, and returns whether `[ ...(Object.keys(preset).length` exceeds `0 ? [preset] : []), ...(fallback ? [fallback] : []), .…`.

*Source: [presets.ts:257–272](../../../../../packages/vibestack/src/remote/presets.ts#L257-L272)*
