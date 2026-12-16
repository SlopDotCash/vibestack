# Module Specification: `index.ts`

- **Source:** `packages/vibestack/src/targets/index.ts` (TypeScript, rev `f2e0d720d2bf`)
- **Coverage:** 22 explained · 0 partial · 0 opaque (22 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `BuiltinTargetLang` | (typeof REGISTERED_TARGET_LANGS)[number] | `index.ts:L18` |

## Behaviors

### `REGISTERED_TARGET_LANGS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin"]`

**Execution sequence:**
1. Sets `REGISTERED_TARGET_LANGS` to `[ "vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin", ]`.

<details>
<summary>Details & Provenance (`index.ts:L7-L16`, status: explained)</summary>

- Raw return type: `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin"]`
- Source span: `packages/vibestack/src/targets/index.ts:7-16` (offsets `177..322`, hash `7f296ce70af1`)

</details>

### `TARGET_LABELS` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Record<"vibelang" | "ts" | "rust" | "python" | "solidity" | "solana" | "swift" | "kotlin", string>>`

**Execution sequence:**
1. Sets `TARGET_LABELS` to `{ vibelang: "VibeLang", ts: "TypeScript", rust: "Rust", python: "Python", solidity:…`.

<details>
<summary>Details & Provenance (`index.ts:L20-L29`, status: explained)</summary>

- Raw return type: `Readonly<Record<"vibelang" | "ts" | "rust" | "python" | "solidity" | "solana" | "swift" | "kotlin", string>>`
- Source span: `packages/vibestack/src/targets/index.ts:20-29` (offsets `399..667`, hash `156550faaeb3`)

</details>

### `isBuiltinTargetLang` (function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Object.hasOwn(TARGET_LOADERS, id)`.

<details>
<summary>Details & Provenance (`index.ts:L57-L59`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/index.ts:57-59` (offsets `1897..2014`, hash `ce95e00533e4`)

</details>

### `hasTarget` (exported function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `registry.has(id) || isBuiltinTargetLang(id)`.

<details>
<summary>Details & Provenance (`index.ts:L61-L63`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/index.ts:61-63` (offsets `2016..2124`, hash `103dd4101032`)

</details>

### `registerTarget` (exported function)

- **Inputs:** `backend: TargetBackend`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Stores `backend.id` → `backend` in `registry`.

<details>
<summary>Details & Provenance (`index.ts:L65-L67`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/index.ts:65-67` (offsets `2126..2227`, hash `bb118ba7d701`)

</details>

### `unregisterTarget` (exported function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Removes `id` from `registry`.

<details>
<summary>Details & Provenance (`index.ts:L69-L71`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/index.ts:69-71` (offsets `2229..2310`, hash `486711f45c0d`)

</details>

### `getTarget` (exported function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Returns `TargetBackend | undefined`

**Execution sequence:**
1. Returns result of: Calls `registry.get(id)`.

<details>
<summary>Details & Provenance (`index.ts:L73-L75`, status: explained)</summary>

- Raw return type: `TargetBackend | undefined`
- Source span: `packages/vibestack/src/targets/index.ts:73-75` (offsets `2312..2411`, hash `0e5673d06ed3`)

</details>

### `requireTarget` (exported function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Stores as `found`: Calls `registry.get(id)`.
2. **If** `found`:
   1. Returns `found`.
3. **If** `isBuiltinTargetLang(id)`:
   1. **Throws** `new Error(`target backend "${id}" is not loaded yet; call loadTarget("${id}") f…`.
4. **Throws** `new Error(`unsupported Vibestack target language "${id}"`)`.

<details>
<summary>Details & Provenance (`index.ts:L77-L84`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/index.ts:77-84` (offsets `2413..2740`, hash `376fd486c536`)

</details>

### `loadTarget` (exported function)

- **Inputs:** `id: TargetLang`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetBackend | undefined>`

**Execution sequence:**
1. Stores as `cached`: Calls `registry.get(id)`.
2. **If** `cached`:
   1. Returns `cached`.
3. **If** `!isBuiltinTargetLang(id)`:
   1. Returns `undefined`.
4. Stores as `inflight`: Calls `pendingLoads.get(id)`.
5. **If** `!inflight`:
   1. Mutates state: inflight = TARGET_LOADERS[id]() .then((backend) => { if (!registry.has….
   2. Mutates state: Stores `id` → `inflight` in `pendingLoads`.
6. Returns `inflight`.

<details>
<summary>Details & Provenance (`index.ts:L86-L103`, status: explained)</summary>

- Raw return type: `Promise<TargetBackend | undefined>`
- Source span: `packages/vibestack/src/targets/index.ts:86-103` (offsets `2742..3290`, hash `96224819d1db`)

</details>

### `ensureTargetsLoaded` (exported function)

- **Inputs:** `langs: Iterable<TargetLang>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `needed` to `new Set<TargetLang>()`.
2. **Loops (for-of)** over `const lang of langs`:
   1. **If** `!registry.has(lang) && isBuiltinTargetLang(lang)`:
      1. Calls `needed.add(lang)`.
3. **If** `!needed.size`:
   1. Returns `void`.
4. **Runs concurrently**: `[...needed].map((lang) => loadTarget(lang))`

<details>
<summary>Details & Provenance (`index.ts:L105-L112`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/targets/index.ts:105-112` (offsets `3292..3625`, hash `fcd7c6e7deb7`)

</details>

### `listTargets` (exported function)

- **Contract (declared/inferred):** Returns `readonly TargetBackend[]`

**Execution sequence:**
1. Returns `[...registry.values()]`.

<details>
<summary>Details & Provenance (`index.ts:L114-L116`, status: explained)</summary>

- Raw return type: `readonly TargetBackend[]`
- Source span: `packages/vibestack/src/targets/index.ts:114-116` (offsets `3627..3719`, hash `34b17a6e683f`)

</details>

### `allTargets` (exported function)

- **Contract (declared/inferred):** Returns `readonly TargetBackend[]`

**Execution sequence:**
1. Returns result of: Calls `listTargets()`.

<details>
<summary>Details & Provenance (`index.ts:L118-L120`, status: explained)</summary>

- Raw return type: `readonly TargetBackend[]`
- Source span: `packages/vibestack/src/targets/index.ts:118-120` (offsets `3721..3803`, hash `caffebafc8b8`)

</details>

### `allCodeExtensions` (exported function)

- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. Sets `exts` to `new Set<string>(BASE_CODE_EXTENSIONS)`.
2. **Loops (for-of)** over `const backend of registry.values()`:
   1. **Loops (for-of)** over `const ext of backend.extensions`:
      1. Calls `exts.add(ext)`.
3. Returns `exts`.

<details>
<summary>Details & Provenance (`index.ts:L122-L128`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/targets/index.ts:122-128` (offsets `3805..4040`, hash `015595dc3d56`)

</details>

### `allIgnoreDirs` (exported function)

- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>(BASE_IGNORE_DIRS)`.
2. **Loops (for-of)** over `const backend of registry.values()`:
   1. **Loops (for-of)** over `const dir of backend.ignoreDirs`:
      1. Calls `dirs.add(dir)`.
3. Returns `dirs`.

<details>
<summary>Details & Provenance (`index.ts:L130-L136`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/targets/index.ts:130-136` (offsets `4042..4269`, hash `a58755a11e54`)

</details>
