# index.ts

*Source: [packages/vibestack/src/targets/index.ts](../../../../../packages/vibestack/src/targets/index.ts) · TypeScript · rev `f2e0d720d2bf`*

## Types & Contracts

- **`BuiltinTargetLang`** *(type)* — (typeof REGISTERED_TARGET_LANGS)[number] · [index.ts:18](../../../../../packages/vibestack/src/targets/index.ts#L18)

## Behavior

### `REGISTERED_TARGET_LANGS`

*Returns `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin"]`.*

Sets `REGISTERED_TARGET_LANGS` to `[ "vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin", ]`.

*Source: [index.ts:7–16](../../../../../packages/vibestack/src/targets/index.ts#L7-L16)*

### `TARGET_LABELS`

*Returns `Readonly<Record<"vibelang" | "ts" | "rust" | "python" | "solidity" | "solana" | "swift" | "kotlin", string>>`.*

Sets `TARGET_LABELS` to `{ vibelang: "VibeLang", ts: "TypeScript", rust: "Rust", python: "Python", solidity:…`.

*Source: [index.ts:20–29](../../../../../packages/vibestack/src/targets/index.ts#L20-L29)*

### `isBuiltinTargetLang(id)`

*Takes `id` (`TargetLang`); returns `boolean`.*

Returns the result of `Object.hasOwn(TARGET_LOADERS, id)`.

*Source: [index.ts:57–59](../../../../../packages/vibestack/src/targets/index.ts#L57-L59)*

### `hasTarget(id)`

*Takes `id` (`TargetLang`); returns `boolean`.*

Returns `registry.has(id) || isBuiltinTargetLang(id)`.

*Source: [index.ts:61–63](../../../../../packages/vibestack/src/targets/index.ts#L61-L63)*

### `registerTarget(backend)`

*Takes `backend` (`TargetBackend`).*

Saves `backend.id` in `registry`.

*Source: [index.ts:65–67](../../../../../packages/vibestack/src/targets/index.ts#L65-L67)*

### `unregisterTarget(id)`

*Takes `id` (`TargetLang`).*

Removes `id` from `registry`.

*Source: [index.ts:69–71](../../../../../packages/vibestack/src/targets/index.ts#L69-L71)*

### `getTarget(id)`

*Takes `id` (`TargetLang`); returns `TargetBackend | undefined`.*

Returns the result of `registry.get(id)`.

*Source: [index.ts:73–75](../../../../../packages/vibestack/src/targets/index.ts#L73-L75)*

### `requireTarget(id)`

*Takes `id` (`TargetLang`); returns `TargetBackend`.*

Calls `registry.get(id)` (as `found`), returns `found` if `found`, throws `Error` if `isBuiltinTargetLang(id)`, and throws `Error`.

*Source: [index.ts:77–84](../../../../../packages/vibestack/src/targets/index.ts#L77-L84)*

### `loadTarget(id)`

*Takes `id` (`TargetLang`); asynchronously returns `Promise<TargetBackend | undefined>`.*

- Calls `registry.get(id)` (as `cached`).
- Returns `cached` if `cached`.
- Returns `undefined` if `!isBuiltinTargetLang(id)`.
- Calls `pendingLoads.get(id)` (as `inflight`).
- **If** `inflight` is missing or false:
  - Updates `inflight = TARGET_LOADERS[id]() .then((backend) => { if (!registry.has…`.
  - Saves `id` in `pendingLoads`.
- Returns `inflight`.

*Source: [index.ts:86–103](../../../../../packages/vibestack/src/targets/index.ts#L86-L103)*

### `ensureTargetsLoaded(langs)`

*Takes `langs` (`Iterable<TargetLang>`).*

- Sets `needed` to `new Set<TargetLang>()`.
- **For each `lang` in `langs`:**
  - If `registry` does not contain `lang` and `isBuiltinTargetLang(lang)`, calls `needed.add(lang)`.
- Returns if `needed.size` is missing or false.
- Runs `[...needed].map((lang) => loadTarget(lang))` concurrently.

*Source: [index.ts:105–112](../../../../../packages/vibestack/src/targets/index.ts#L105-L112)*

### `listTargets()`

*Returns `readonly TargetBackend[]`.*

Returns `[...registry.values()]`.

*Source: [index.ts:114–116](../../../../../packages/vibestack/src/targets/index.ts#L114-L116)*

### `allTargets()`

*Returns `readonly TargetBackend[]`.*

Returns the result of `listTargets()`.

*Source: [index.ts:118–120](../../../../../packages/vibestack/src/targets/index.ts#L118-L120)*

### `allCodeExtensions()`

*Returns `ReadonlySet<string>`.*

- Sets `exts` to `new Set<string>(BASE_CODE_EXTENSIONS)`.
- **For each `backend` in `registry.values()`:**
  - **For each `ext` in `backend.extensions`:**
    - Calls `exts.add(ext)`.
- Returns `exts`.

*Source: [index.ts:122–128](../../../../../packages/vibestack/src/targets/index.ts#L122-L128)*

### `allIgnoreDirs()`

*Returns `ReadonlySet<string>`.*

- Sets `dirs` to `new Set<string>(BASE_IGNORE_DIRS)`.
- **For each `backend` in `registry.values()`:**
  - **For each `dir` in `backend.ignoreDirs`:**
    - Calls `dirs.add(dir)`.
- Returns `dirs`.

*Source: [index.ts:130–136](../../../../../packages/vibestack/src/targets/index.ts#L130-L136)*
