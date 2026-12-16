# rust-inputs.ts

*Source: [packages/vibestack/src/targets/rust-inputs.ts](../../../../../packages/vibestack/src/targets/rust-inputs.ts) · TypeScript · rev `10953ef7dc59`*

## Behavior

### `RUST_SKIPPED_DIRS`

*Returns `Set<string>`.*

Sets the rust skipped dirs (`RUST_SKIPPED_DIRS`) to `new Set(["target", ".git", "node_modules", ".spec-cache", ".turbo"])`.

*Source: [rust-inputs.ts:8](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L8)*

### `dynamicBuildScript(code, text)`

*Takes `code` (`string`) and `text` (`string`); returns `boolean`.*

Calls `code.replace(/\bfn\s+main\s*\(\s*\)/, "") .replace(/\b(?:print(?:ln)?|concat|include_st…`, then returns whether `/\b(?:use|mod|extern|env)\b|::|#|!|\b\w+\s*\(/.test(remaining) || /rerun-if-(?:env-)?chan…`.

*Source: [rust-inputs.ts:10–14](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L10-L14)*

### `rustSourceInputs(file)`

*Takes `file` (`string`); returns `{ includes: ReturnType<typeof rustIncludes>; dynamic: "build" | "environment" | undefined; }`.*

Delegates to `cachedFileData(file, "rustInputs", (bytes) => { const text = bytes.toString("utf8"); co…`.

*Source: [rust-inputs.ts:16–31](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L16-L31)*

### `table(value)`

*Takes `value`; returns `Record<string, unknown>`.*

Returns `isRecord(value) ? value : {}`.

*Source: [rust-inputs.ts:33](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L33)*

### `cargoInputs(file)`

*Takes `file` (`string`); returns `{ paths: string[]; inherited: boolean; workspace: boolean; customBuild: boolean; library: string; sources: string[]; localPatch: boolean; localSource: boolean; configInclude: bool…`.*

Delegates to `cachedFileData(file, "cargoInputs", (bytes) => { const manifest = parseToml(bytes.toStr…`.

*Source: [rust-inputs.ts:35–74](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L35-L74)*

### `trackedFile(root, file)`

*Takes `root` (`string`) and `file` (`string`); returns `boolean`.*

Calls `path.relative(root, file)`, then returns false when `path.isAbsolute(rel)` or `rel.split(path.sep).some((part) => part === ".." || RUST_SKIPPED_DIRS.has(part))`, otherwise returns whether `fs.realpathSync.native(file)` is `path.join(fs.realpathSync.native(root), rel)`.

*Source: [rust-inputs.ts:76–80](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L76-L80)*

### `untrackedRustInput(ownerDir, file, replay?)`

*Takes `ownerDir` (`string`), `file` (`string`), and optional `replay` (`boolean`); returns `string | undefined`.*

- Updates the owner directory to `path.resolve(ownerDir)`.
- Updates the file to `path.resolve(file)`.
- Calls `path.relative(ownerDir, file)`.
- Sets the manifest to path.basename(file) === "Cargo.toml.
- Sets the config to whether `/^config(?:\.toml)?$/.test(path.basename(file))` and `(path.basename(path.dirname(file…`.
- Tries the following:
  - When the manifest is missing and the config is missing:
    - Sets the dynamic to whether the file ends with ".rs" and `rustSourceInputs(file).dynamic`.
    - Returns `dynamic ? `untracked Rust ${dynamic} input in ${rel}` : undefined`.
  - Calls `cargoInputs(file)`.
  - Returns ``custom Cargo build script in ${rel}`` if `inputs.customBuild`.
  - Returns ``untracked Cargo source or included config in ${rel}`` if the config exists and `inputs.localSource` or `inputs.configInclude`.
  - Returns ``local Cargo override in ${rel}`` if the replay exists and `inputs.localPatch` or the config exists and `inputs.paths.length`.
  - Sets the base to `path.dirname(path.dirname(file))` when the config exists, otherwise `path.dirname(file)`.
  - Returns ``external Cargo dependency in ${rel}`` if `inputs.paths.some((dir) => !trackedFile(ownerDir, path.resolve(base, dir, "Cargo.toml")))`.
  - Returns ``untracked Cargo source in ${rel}`` if `inputs.sources.some((src) => !src.endsWith(".rs") || !trackedFile(ownerDir, path.resolve(base, src)))`.
  - When `inputs.inherited` and the inputs' workspace is missing:
    - For let dir = base; dir !== ownerDir && dir !== p…; :
      - Updates the directory to `path.dirname(dir)`.
      - Calls `path.join(dir, "Cargo.toml")`.
      - If `fs.existsSync(parent)` and `cargoInputs(parent).workspace`, delegates to `untrackedRustInput(ownerDir, parent)`.
    - Returns ``untracked Cargo workspace in ${rel}``.
  On failure:
    - Returns ``cannot resolve Rust inputs in ${rel}``.
- Returns nothing (`undefined`).

*Source: [rust-inputs.ts:82–113](../../../../../packages/vibestack/src/targets/rust-inputs.ts#L82-L113)*
