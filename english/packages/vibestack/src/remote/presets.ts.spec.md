# presets.ts

*Source: [packages/vibestack/src/remote/presets.ts](../../../../../packages/vibestack/src/remote/presets.ts) · TypeScript · rev `a11a475b7392`*

## Overview

```mermaid
flowchart LR
    mergePresetLayers["mergePresetLayers"]
    maxPositive["maxPositive"]
    dedupConcat["dedupConcat"]
    readVibestackJson["readVibestackJson"]
    record["record"]
    stageValues["stageValues"]
    detectTargetPresets["detectTargetPresets"]
    TARGET_PRESETS["TARGET_PRESETS"]
    resolveProjectLayers["resolveProjectLayers"]
    mergePresetLayers --> maxPositive
    mergePresetLayers --> dedupConcat
    readVibestackJson --> record
    stageValues --> record
    detectTargetPresets --> readVibestackJson
    detectTargetPresets --> record
    detectTargetPresets --> stageValues
    detectTargetPresets --> TARGET_PRESETS
    detectTargetPresets --> mergePresetLayers
    resolveProjectLayers --> detectTargetPresets
    resolveProjectLayers --> dedupConcat
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`TargetPresetId`** | type | `"node" \| "rust" \| "python" \| "foundry" \| "solana" \| "swift" \| "kotlin"` | [presets.ts:5](../../../../../packages/vibestack/src/remote/presets.ts#L5) |

## Behavior

### `TARGET_PRESETS`

| Key | Value |
| :--- | :--- |
| `node` | { setup: ["pnpm install --frozen-lockfile --prefer-offline"], setup… |
| `rust` | { setup: ["cargo fetch --locked"], setupInputs: ["Cargo.toml", "Car… |
| `python` | { setup: ["uv sync --frozen"], setupInputs: ["pyproject.toml", "uv.… |
| `foundry` | { setup: ["forge install --no-commit"], setupInputs: ["foundry.toml… |
| `solana` | { setup: ["cargo fetch --locked"], setupInputs: ["Anchor.toml", "Ca… |
| `swift` | { setup: [], setupInputs: ["Package.swift", "Package.resolved", "**… |
| `kotlin` | { setup: [], setupInputs: ["build.gradle.kts", "build.gradle", "set… |

*Source: [presets.ts:7–80](../../../../../packages/vibestack/src/remote/presets.ts#L7-L80)*

### `dedupConcat(lists)`

*Takes `lists` (`(readonly string[] | undefined)[]`); returns optional list of text.*

```mermaid
flowchart TD
    s1(["dedupConcat"])
    s2["Set saw any"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["Set out"]
    s3 --> s4
    s5["For each list in lists"]
    s4 --> s5
    s6(["Return sawAny ? out : undefined"])
    s5 --> s6
```

- Sets the saw any to false.
- Sets the seen to `new Set<string>()`.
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

*Takes `values` (`(number | undefined)[]`); returns optional number.*

- Sets the best to nothing (`undefined`).
- Walks through each value in the values:
  - If the value is present, updates the best to whether the best is `undefined ? value : Math.max(best, value)`.
- Returns the best.

*Source: [presets.ts:99–105](../../../../../packages/vibestack/src/remote/presets.ts#L99-L105)*

### `mergePresetLayers(layers)`

Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.

*Takes `layers` (list of `RemoteProject`); returns `RemoteProject`.*

```mermaid
flowchart TD
    s1(["mergePresetLayers"])
    s2{"the layers is empty?"}
    s1 --> s2
    s3["Return {}"]
    s2 -- "Yes" --> s3
    s4["Set merged"]
    s2 --> s4
    s5["maxPositive(layers.map((layer) = layer.memory…"]
    s4 --> s5
    s6{"the memory gb is present?"}
    s5 --> s6
    s7["merged.memoryGb = memoryGb"]
    s6 -- "Yes" --> s7
    s8["maxPositive(layers.map((layer) = layer.cpus))"]
    s6 --> s8
    s9{"the cpus is present?"}
    s8 --> s9
    s10["merged.cpus = cpus"]
    s9 -- "Yes" --> s10
    s11["Set list keys"]
    s9 --> s11
    s12["For each key in listKeys"]
    s11 --> s12
    s13["Set commands"]
    s12 --> s13
    s14["For each layer in layers"]
    s13 --> s14
    s15{"Object.keys(commands).length exceeds 0?"}
    s14 --> s15
    s16["merged.commands = commands"]
    s15 -- "Yes" --> s16
    s17(["Return merged"])
    s15 --> s17
```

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
  - Walks through each entry (`name` and `override`) in `Object.entries(layer.commands ?? {})`:
    - Updates `commands[name] = { ...commands[name], ...override }`.
- If `Object.keys(commands).length` exceeds 0, updates `merged.commands = commands`.
- Returns the merged.

*Source: [presets.ts:108–130](../../../../../packages/vibestack/src/remote/presets.ts#L108-L130)*

### `record(value)`

*Takes `value`; returns optional map from text to any value.*

Returns `value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<st…`.

*Source: [presets.ts:137–139](../../../../../packages/vibestack/src/remote/presets.ts#L137-L139)*

### `readVibestackJson(root)`

*Takes `root` (text); returns optional map from text to any value.*

- Tries to delegates to `record(JSON.parse(fs.readFileSync(path.join(root, "vibestack.json"), "utf8")))`; if that fails, returns nothing (`undefined`).

*Source: [presets.ts:141–147](../../../../../packages/vibestack/src/remote/presets.ts#L141-L147)*

### `stageValues(config, owners, key)`

*Takes `config` (optional map from text to any value), `owners` (map from text to any value), and `key` ("types" or "verify"); returns set of text.*

```mermaid
flowchart TD
    s1(["stageValues"])
    s2["Set out"]
    s1 --> s2
    s3["Set add(value)"]
    s2 --> s3
    s4["add(record(config?.stages)?.[key])"]
    s3 --> s4
    s5["add(record(record(config?.defaults)?.stages)?…"]
    s4 --> s5
    s6["For each entry in Object.values(owners)"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Sets the out to `new Set<string>()`.
- Helper **`add(value)`** — If the value is a string and the value exists, adds the value to the out.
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

*Takes `root` (text); returns `RemoteProject`.*

- Resolves path from `root`.
- Sets the detected to `new Set<TargetPresetId>()`.
- Sets the has cargo lock to false.
- Sets the has uv lock to false.
- Sets the python dirs to `new Map<string, { hasLock: boolean }>()`.
- Helper **`inspectDir(dir, relDir)`:**
  - If `fs.existsSync(path.join(dir, "package.json"))` or `fs.existsSync(path.join(dir, "pnpm-lock.yaml"))`, adds "node" to the detected.
  - Checks whether `path.join(dir, "Anchor.toml")` exists.
  - If the has anchor exists, adds "solana" to the detected.
  - If `fs.existsSync(path.join(dir, "foundry.toml"))`, adds "foundry" to the detected.
  - If `fs.existsSync(path.join(dir, "Cargo.toml"))` and the has anchor is missing, adds "rust" to the detected.
  - When `fs.existsSync(path.join(dir, "pyproject.toml"))`:
    - Adds "python" to the detected.
    - Saves the direction directory in the python dirs.
  - If `fs.existsSync(path.join(dir, "Package.swift"))`, adds "swift" to the detected.
  - If `["build.gradle.kts", "build.gradle", "settings.gradle.kts", "settings.gradle"].some((f) => fs.existsSync(path.join(dir, f)))`, adds "kotlin" to the detected.
  - If `fs.existsSync(path.join(dir, "Cargo.lock"))`, updates the has cargo lock to true.
  - If `fs.existsSync(path.join(dir, "uv.lock"))`, updates the has uv lock to true.
- Calls `inspectDir(resolvedRoot, "")`.
- Calls `readVibestackJson(resolvedRoot)`.
- Sets the default language to `record(config?.defaults)?.lang`.
- When the default language is a string:
  - Looks up the default language in the language preset.
  - If the preset exists, adds the preset to the detected.
- Sets the owners to `record(record(config?.spec)?.owners)` (falling back to an empty object).
- Walks through each entry in `Object.values(owners)`:
  - Calls `record(entry)`.
  - Sets the directory to the entry when the entry is a string, otherwise `owner?.dir`.
  - When the directory is a string or the directory is absolute:
    - Resolves path from `resolvedRoot` / `dir`.
    - When `!(ownerDir !== resolvedRoot && !ownerDir.startsWith(`${resolvedRoot}${path.sep}`))`:
      - Joins `path.relative(resolvedRoot, ownerDir).split(path.sep)` with "/".
      - Calls `inspectDir(ownerDir, relDir)`.
      - Sets the langs to `[owner?.lang, ...(Array.isArray(owner?.targets) ? owner.targets : [])]`.
      - Walks through each language in the langs:
        - Sets the preset to `languagePreset.get(lang)` when the language is a string, otherwise nothing (`undefined`).
        - If the preset exists, adds the preset to the detected.
- Calls `stageValues(config, owners, "types")`.
- Calls `stageValues(config, owners, "verify")`.
- Sets the order to `["node", "rust", "python", "foundry", "solana", "swift", "kotlin"]`.
- Transforms each item of `order.filter((id) => detected.has(id))`.
- Delegates to `mergePresetLayers(selected)` (Union-merge target preset layers: deduplicates string arrays and takes `Math.max` for memory/cpus.).

*Source: [presets.ts:163–254](../../../../../packages/vibestack/src/remote/presets.ts#L163-L254)*

### `resolveProjectLayers(root, fallback?, committed?, defaultProvision?)`

Build the detected defaults, saved fallback and checked-out project's overrides in ascending precedence.

*Takes `root` (text), optional `fallback` (`RemoteProject` or none), optional `committed` (`RemoteProject` or none), and optional `defaultProvision` (function returning list of text); returns list of `RemoteProject`.*

Calls `detectTargetPresets(root)`, if the default provision exists and the fallback's provision is undefined and the committed's provision is undefined, updates `preset.provision = dedupConcat([preset.provision, defaultProvision(root)])`, and returns `[ ...(Object.keys(preset).length > 0 ? [preset] : []), ...(fallback ? [fallback] : []), .…`.

*Source: [presets.ts:257–272](../../../../../packages/vibestack/src/remote/presets.ts#L257-L272)*
