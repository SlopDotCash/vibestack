# index.ts

*Source: [packages/vibestack/src/targets/index.ts](../../../../../packages/vibestack/src/targets/index.ts) · TypeScript · rev `f2e0d720d2bf`*

## Overview

```mermaid
flowchart LR
    isBuiltinTargetLang["isBuiltinTargetLang"]
    TARGET_LOADERS["TARGET_LOADERS"]
    requireTarget["requireTarget"]
    loadTarget["loadTarget"]
    allTargets["allTargets"]
    listTargets["listTargets"]
    isBuiltinTargetLang --> TARGET_LOADERS
    requireTarget --> loadTarget
    loadTarget --> TARGET_LOADERS
    allTargets --> listTargets
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`BuiltinTargetLang`** | type | `(typeof REGISTERED_TARGET_LANGS)[number]` | [index.ts:18](../../../../../packages/vibestack/src/targets/index.ts#L18) |

## Behavior

### `REGISTERED_TARGET_LANGS`

*Returns `["vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin"]`.*

Sets the registered target langs (`REGISTERED_TARGET_LANGS`) to `[ "vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin", ]`.

*Source: [index.ts:7–16](../../../../../packages/vibestack/src/targets/index.ts#L7-L16)*

### `TARGET_LABELS`

| Key | Value |
| :--- | :--- |
| `vibelang` | "VibeLang" |
| `ts` | "TypeScript" |
| `rust` | "Rust" |
| `python` | "Python" |
| `solidity` | "Solidity (Foundry)" |
| `solana` | "Solana (Anchor / Codama)" |
| `swift` | "Swift" |
| `kotlin` | "Kotlin" |

*Source: [index.ts:20–29](../../../../../packages/vibestack/src/targets/index.ts#L20-L29)*

### `TARGET_LOADERS`

| Key | Value |
| :--- | :--- |
| `vibelang` | async () => (await import("./ts.ts")).vibelangTarget |
| `ts` | async () => (await import("./ts.ts")).tsTarget |
| `rust` | async () => (await import("./rust.ts")).rustTarget |
| `python` | async () => (await import("./python.ts")).pythonTarget |
| `solidity` | async () => (await import("./solidity.ts")).solidityTarget |
| `solana` | async () => (await import("./solana.ts")).solanaTarget |
| `swift` | async () => (await import("./swift.ts")).swiftTarget |
| `kotlin` | async () => (await import("./kotlin.ts")).kotlinTarget |

*Source: [index.ts:31–40](../../../../../packages/vibestack/src/targets/index.ts#L31-L40)*

### `isBuiltinTargetLang(id)`

*Takes `id` (`TargetLang`); returns yes/no flag.*

Delegates to `Object.hasOwn(TARGET_LOADERS, id)`.

*Source: [index.ts:57–59](../../../../../packages/vibestack/src/targets/index.ts#L57-L59)*

### `hasTarget(id)`

*Takes `id` (`TargetLang`); returns yes/no flag.*

Returns whether the registry already contains the ID or the ID is a builtin target language.

*Source: [index.ts:61–63](../../../../../packages/vibestack/src/targets/index.ts#L61-L63)*

### `registerTarget(backend)`

*Takes `backend` (`TargetBackend`).*

Saves the backend's ID in the registry.

*Source: [index.ts:65–67](../../../../../packages/vibestack/src/targets/index.ts#L65-L67)*

### `unregisterTarget(id)`

*Takes `id` (`TargetLang`).*

Removes the ID from the registry.

*Source: [index.ts:69–71](../../../../../packages/vibestack/src/targets/index.ts#L69-L71)*

### `getTarget(id)`

*Takes `id` (`TargetLang`); returns optional `TargetBackend`.*

Looks up the ID in the registry.

*Source: [index.ts:73–75](../../../../../packages/vibestack/src/targets/index.ts#L73-L75)*

### `requireTarget(id)`

*Takes `id` (`TargetLang`); returns `TargetBackend`.*

Looks up the ID in the registry, returns the found if the found exists, throws an error if the ID is a builtin target language, and throws an error (`unsupported Vibestack target language "${id}"`).

*Source: [index.ts:77–84](../../../../../packages/vibestack/src/targets/index.ts#L77-L84)*

### `loadTarget(id)`

*Takes `id` (`TargetLang`); asynchronously returns optional `TargetBackend`.*

```mermaid
flowchart TD
    s1(["loadTarget"])
    s2["registry.get(id)"]
    s1 --> s2
    s3{"the cached exists?"}
    s2 --> s3
    s4["Return cached"]
    s3 -- "Yes" --> s4
    s5{"the ID is not a builtin target language?"}
    s3 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["pendingLoads.get(id)"]
    s5 --> s7
    s8{"the inflight is missing?"}
    s7 --> s8
    s9["inflight = TARGET_LOADERS[id]() .then((back…"]
    s8 -- "Yes" --> s9
    s10(["Return inflight"])
    s8 --> s10
```

- Looks up the ID in the registry.
- Returns the cached if the cached exists.
- Returns nothing (`undefined`) if the ID is not a builtin target language.
- Looks up the ID in the pending loads.
- When the inflight is missing:
  - Updates the inflight to `TARGET_LOADERS[id]() .then((backend) => { if (!registry.has…`.
  - Saves the ID in the pending loads.
- Returns the inflight.

*Source: [index.ts:86–103](../../../../../packages/vibestack/src/targets/index.ts#L86-L103)*

### `ensureTargetsLoaded(langs)`

*Takes `langs` (`Iterable<TargetLang>`).*

```mermaid
flowchart TD
    s1(["ensureTargetsLoaded"])
    s2["Set needed"]
    s1 --> s2
    s3["For each lang in langs"]
    s2 --> s3
    s4{"the needed's size is missing?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["concurrent"]
    s4 --> s6
```

- Sets the needed to `new Set<TargetLang>()`.
- Walks through each language in the langs:
  - If the registry does not contain the language and the language is a builtin target language, adds the language to the needed.
- Returns if the needed's size is missing.
- Runs `[...needed].map((lang) => loadTarget(lang))` concurrently.

*Source: [index.ts:105–112](../../../../../packages/vibestack/src/targets/index.ts#L105-L112)*

### `listTargets()`

*Returns list of `TargetBackend`.*

Returns `[...registry.values()]`.

*Source: [index.ts:114–116](../../../../../packages/vibestack/src/targets/index.ts#L114-L116)*

### `allTargets()`

*Returns list of `TargetBackend`.*

Delegates to `listTargets()`.

*Source: [index.ts:118–120](../../../../../packages/vibestack/src/targets/index.ts#L118-L120)*

### `allCodeExtensions()`

*Returns set of text.*

- Sets the exts to `new Set<string>(BASE_CODE_EXTENSIONS)`.
- Walks through each backend in `registry.values()`:
  - Walks through each ext in its extensions:
    - Adds the ext to the exts.
- Returns the exts.

*Source: [index.ts:122–128](../../../../../packages/vibestack/src/targets/index.ts#L122-L128)*

### `allIgnoreDirs()`

*Returns set of text.*

- Sets the dirs to `new Set<string>(BASE_IGNORE_DIRS)`.
- Walks through each backend in `registry.values()`:
  - Walks through each directory in its ignore dirs:
    - Adds the directory to the dirs.
- Returns the dirs.

*Source: [index.ts:130–136](../../../../../packages/vibestack/src/targets/index.ts#L130-L136)*
