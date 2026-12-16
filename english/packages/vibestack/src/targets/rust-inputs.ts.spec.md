# Module Specification: `rust-inputs.ts`

- **Source:** `packages/vibestack/src/targets/rust-inputs.ts` (TypeScript, rev `10953ef7dc59`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `RUST_SKIPPED_DIRS` (exported value)

- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `RUST_SKIPPED_DIRS` to `new Set(["target", ".git", "node_modules", ".spec-cache", ".turbo"])`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L8`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:8-8` (offsets `278..380`, hash `abdc7656a982`)

</details>

### `dynamicBuildScript` (function)

- **Inputs:** `code: string`, `text: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `remaining`: Calls `code.replace(/\bfn\s+main\s*\(\s*\)/, "") .replace(/\b(?:print(?:ln)?|concat|include_st…`.
2. Returns `/\b(?:use|mod|extern|env)\b|::|#|!|\b\w+\s*\(/.test(remaining) || /rerun-if-(?:env-)?chan…`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L10-L14`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:10-14` (offsets `382..720`, hash `d2cc0bc39fa6`)

</details>

### `rustSourceInputs` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ includes: ReturnType<typeof rustIncludes>; dynamic: "build" | "environment" | undefined; }`

**Execution sequence:**
1. Returns result of: Calls `cachedFileData(file, "rustInputs", (bytes) => { const text = bytes.toString("utf8"); co…`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L16-L31`, status: explained)</summary>

- Raw return type: `{ includes: ReturnType<typeof rustIncludes>; dynamic: "build" | "environment" | undefined; }`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:16-31` (offsets `722..1621`, hash `5bcad7c8b287`)

</details>

### `table` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Returns `isRecord(value) ? value : {}`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L33`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:33-33` (offsets `1623..1711`, hash `3d6a5e5cc610`)

</details>

### `cargoInputs` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ paths: string[]; inherited: boolean; workspace: boolean; customBuild: boolean; library: string; sources: string[]; localPatch: boolean; localSource: boolean; configInclude: bool…`

**Execution sequence:**
1. Returns result of: Calls `cachedFileData(file, "cargoInputs", (bytes) => { const manifest = parseToml(bytes.toStr…`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L35-L74`, status: explained)</summary>

- Raw return type: `{ paths: string[]; inherited: boolean; workspace: boolean; customBuild: boolean; library: string; sources: string[]; localPatch: boolean; localSource: boolean; configInclude: bool…`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:35-74` (offsets `1713..3941`, hash `4854eeeaa407`)

</details>

### `trackedFile` (function)

- **Inputs:** `root: string`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rel`: Calls `path.relative(root, file)`.
2. **If** `path.isAbsolute(rel) || rel.split(path.sep).some((part) => part === ".." || RUS…`:
   1. Returns `false`.
3. Returns `fs.realpathSync.native(file) === path.join(fs.realpathSync.native(root), rel)`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L76-L80`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:76-80` (offsets `3943..4259`, hash `6231f0983065`)

</details>

### `untrackedRustInput` (exported function)

- **Inputs:** `ownerDir: string`, `file: string`, `replay: boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Mutates state: ownerDir = path.resolve(ownerDir).
2. Mutates state: file = path.resolve(file).
3. Stores as `rel`: Calls `path.relative(ownerDir, file)`.
4. Sets `manifest` to `path.basename(file) === "Cargo.toml"`.
5. Sets `config` to `/^config(?:\.toml)?$/.test(path.basename(file)) && (path.basename(path.dirname(file…`.
6. **Runs protected scope** with failure handling:
   1. **If** `!manifest && !config`:
      1. Sets `dynamic` to `file.endsWith(".rs") && rustSourceInputs(file).dynamic`.
      2. Returns `dynamic ? `untracked Rust ${dynamic} input in ${rel}` : undefined`.
   2. Stores as `inputs`: Calls `cargoInputs(file)`.
   3. **If** `inputs.customBuild`:
      1. Returns ``custom Cargo build script in ${rel}``.
   4. **If** `config && (inputs.localSource || inputs.configInclude)`:
      1. Returns ``untracked Cargo source or included config in ${rel}``.
   5. **If** `replay && (inputs.localPatch || (config && inputs.paths.length))`:
      1. Returns ``local Cargo override in ${rel}``.
   6. Sets `base` to `config ? path.dirname(path.dirname(file)) : path.dirname(file)`.
   7. **If** `inputs.paths.some((dir) => !trackedFile(ownerDir, path.resolve(base, dir, "Carg…`:
      1. Returns ``external Cargo dependency in ${rel}``.
   8. **If** `inputs.sources.some((src) => !src.endsWith(".rs") || !trackedFile(ownerDir, pat…`:
      1. Returns ``untracked Cargo source in ${rel}``.
   9. **If** `inputs.inherited && !inputs.workspace`:
      1. **Loops (for)** over `let dir = base; dir !== ownerDir && dir !== p…; `:
         1. Mutates state: dir = path.dirname(dir).
         2. Stores as `parent`: Calls `path.join(dir, "Cargo.toml")`.
         3. **If** `fs.existsSync(parent) && cargoInputs(parent).workspace`:
            1. Returns result of: Calls `untrackedRustInput(ownerDir, parent)`.
      2. Returns ``untracked Cargo workspace in ${rel}``.
   **On failure** (`any exception`):
      1. Returns ``cannot resolve Rust inputs in ${rel}``.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`rust-inputs.ts:L82-L113`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/rust-inputs.ts:82-113` (offsets `4261..6163`, hash `230db830660c`)

</details>
