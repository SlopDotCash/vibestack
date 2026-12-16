# external.ts

*Source: [packages/create-vibestack/src/external.ts](../../../../packages/create-vibestack/src/external.ts) · TypeScript · rev `e8379b22f4ba`*

## Types & Contracts

- **`ExternalKitFileMapping`** *(interface)* — readonly `from: string`, readonly `to: string` · [external.ts:23–26](../../../../packages/create-vibestack/src/external.ts#L23-L26)
- **`ExternalTargetManifest`** *(interface)* — readonly `name: string`, readonly `version?: string`, readonly `files?: Readonly<Record<string, string>> | readonly ExternalKitFileMapping[]`, readonly `inlineFiles?: Readonly<Record<string, string>>` · [external.ts:28–33](../../../../packages/create-vibestack/src/external.ts#L28-L33)
- **`ExternalKitResult`** *(interface)* — readonly `specifier: string`, readonly `files: readonly string[]`, readonly `sha256: string` · [external.ts:35–39](../../../../packages/create-vibestack/src/external.ts#L35-L39)
- **`LoadExternalTargetOptions`** *(interface)* — readonly `allowExternal: boolean`, readonly `projectName: string`, readonly `unpacker?: (specifier: string, stageDir: string) => void`, readonly `validateStaged?: (staged: ReadonlyMap<string, Buffer>) => void` · [external.ts:41–46](../../../../packages/create-vibestack/src/external.ts#L41-L46)
- **`PreparedExternalKit`** *(interface)* — readonly `staged: ReadonlyMap<string, Buffer>`, readonly `result: ExternalKitResult` · [external.ts:175–178](../../../../packages/create-vibestack/src/external.ts#L175-L178)

## Behavior

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [external.ts:48–50](../../../../packages/create-vibestack/src/external.ts#L48-L50)*

### `isOfficialVibestackKit(specifier)`

*Takes `specifier` (`string`); returns `boolean`.*

Returns the result of `specifier.startsWith("@vibestack/")`.

*Source: [external.ts:52–54](../../../../packages/create-vibestack/src/external.ts#L52-L54)*

### `assertExternalAllowed(specifier, allowExternal)`

*Takes `specifier` (`string`) and `allowExternal` (`boolean`).*

Throws `Error` if `!isValidNpmSpecifier(specifier)`, then throws `Error` if `!isOfficialVibestackKit(specifier)` and `allowExternal` is missing or false.

*Source: [external.ts:56–65](../../../../packages/create-vibestack/src/external.ts#L56-L65)*

### `assertCleanRelativePath(relPath, label)`

*Takes `relPath` (`string`) and `label` (`string`); returns `string`.*

- Throws `Error` if `relPath` is missing or false or `relPath.includes("\0")` or `relPath.includes("\\")` or `path.isAbsolute(relPath)`.
- Calls `relPath.replace(/^(?:\.\/)+/, "")` (as `normalized`).
- Calls `normalized.split("/")` (as `segments`).
- Throws `Error` if `normalized` is missing or false or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns `normalized`.

*Source: [external.ts:67–77](../../../../packages/create-vibestack/src/external.ts#L67-L77)*

### `assertNoSymlinksAlongPath(rootReal, relPath, mustExist)`

*Takes `rootReal` (`string`), `relPath` (`string`), and `mustExist` (`boolean`); returns `string`.*

- Calls `relPath.split("/")` (as `segments`).
- Sets `current` to `rootReal`.
- **For let i = 0; i < segments.length; i += 1:**
  - Sets `seg` to `segments[i]`.
  - If `seg` is missing or false, skips to the next iteration.
  - Updates `current = path.join(current, seg)`.
  - Calls `fs.lstatSync(current, { throwIfNoEntry: false })` (as `stat`).
  - **If** `stat` is missing or false:
    - Throws `Error` if `mustExist`.
    - Skips to the next iteration.
  - Throws `Error` (``External kit refuses symlink: ${relPath}``) if `stat.isSymbolicLink()`.
  - Calls `fs.realpathSync(current)` (as `real`).
  - Sets `prefix` to `rootReal` when `rootReal` ends with `path.sep`, otherwise ``${rootReal}${path.sep}``.
  - Throws `Error` if `real` is not `rootReal` and `real` does not start with `prefix`.
- Calls `path.resolve(rootReal, relPath)` (as `resolved`).
- Sets `prefix` to `rootReal` when `rootReal` ends with `path.sep`, otherwise ``${rootReal}${path.sep}``.
- Throws `Error` if `resolved` is not `rootReal` and `resolved` does not start with `prefix`.
- Returns `resolved`.

*Source: [external.ts:79–108](../../../../packages/create-vibestack/src/external.ts#L79-L108)*

### `parseManifest(kitDir)`

*Takes `kitDir` (`string`); returns `ExternalTargetManifest`.*

- Calls `fs.realpathSync(kitDir)` (as `kitReal`).
- Calls `assertNoSymlinksAlongPath(kitReal, "vibestack-target.json", true)` (as `manifestPath`).
- Calls `fs.lstatSync(manifestPath)` (as `manifestStat`).
- Throws `Error` if `!manifestStat.isFile()`.
- Sets `parsed` to `undefined`.
- **Tries the following:**
  - Updates `parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
  **If `error (error)` occurs:**
    - Sets `detail` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
    - Throws `Error`.
- Throws `Error` if `!isRecord(parsed)`.
- **For each `key` in `Object.keys(parsed)`:**
  - Throws `Error` if `FORBIDDEN_MANIFEST_KEYS.has(key.toLowerCase())`.
- Throws `Error` if `parsed.name` is not a string or `parsed.name.trim().length` is `0`.
- Sets `manifest` to `{ name: parsed.name, ...(typeof parsed.version === "string" ? { version: parsed.ver…`.
- Returns `manifest`.

*Source: [external.ts:110–142](../../../../packages/create-vibestack/src/external.ts#L110-L142)*

### `collectMappings(manifest)`

*Takes `manifest` (`ExternalTargetManifest`); returns `ExternalKitFileMapping[]`.*

- Sets `out` to `[]`.
- **If** `Array.isArray(manifest.files)`:
  - **For each `entry` in `manifest.files`:**
    - Throws `Error` if `!isRecord(entry)` or `entry.from` is not a string or `entry.to` is not a string.
    - Appends `{ from: entry.from, to: entry.to }` to `out`.
- **Otherwise:**
  - **If** `isRecord(manifest.files)`:
    - **For each `[to, from]` in `Object.entries(manifest.files)`:**
      - Throws `Error` if `from` is not a string.
      - Appends `{ from, to }` to `out`.
- Returns `out`.

*Source: [external.ts:144–162](../../../../packages/create-vibestack/src/external.ts#L144-L162)*

### `writeValidatedTargetFile(targetReal, cleanTo, bytes)`

*Takes `targetReal` (`string`), `cleanTo` (`string`), and `bytes` (`Buffer`).*

Calls `assertNoSymlinksAlongPath(targetReal, cleanTo, false)` (as `destAbs`), calls `fs.mkdirSync(path.dirname(destAbs), { recursive: true })`, calls `assertNoSymlinksAlongPath(targetReal, path.dirname(cleanTo) === "." ? cleanTo : path.di…`, and calls `fs.writeFileSync(destAbs, bytes)`.

*Source: [external.ts:164–173](../../../../packages/create-vibestack/src/external.ts#L164-L173)*

### `prepareExternalKitDirectory(kitDir, specifier, projectName)`

*Takes `kitDir` (`string`), `specifier` (`string`), and `projectName` (`string`); returns `PreparedExternalKit`.*

- Calls `fs.realpathSync(kitDir)` (as `kitReal`).
- Calls `parseManifest(kitReal)` (as `manifest`).
- Calls `collectMappings(manifest)` (as `mappings`).
- Sets `staged` to `new Map<string, Buffer>()`.
- **For each `mapping` in `mappings`:**
  - Calls `assertCleanRelativePath(mapping.from, "source")` (as `cleanFrom`).
  - Calls `assertCleanRelativePath(mapping.to, "destination")` (as `cleanTo`).
  - Calls `assertNoSymlinksAlongPath(kitReal, cleanFrom, true)` (as `srcAbs`).
  - Calls `fs.lstatSync(srcAbs)` (as `srcStat`).
  - Throws `Error` if `!srcStat.isFile()`.
  - Saves `cleanTo` in `staged`.
- **If** `manifest.inlineFiles` is present:
  - Throws `Error` if `!isRecord(manifest.inlineFiles)`.
  - **For each `[to, content]` in `Object.entries(manifest.inlineFiles)`:**
    - Throws `Error` if `content` is not a string.
    - Calls `assertCleanRelativePath(to, "destination")` (as `cleanTo`).
    - Calls `content.replaceAll("{{projectName}}", projectName)` (as `rendered`).
    - Saves `cleanTo` in `staged`.
- Calls `createHash("sha256")` (as `hash`).
- Calls `[...staged.keys()].sort()` (as `sortedFiles`).
- **For each `rel` in `sortedFiles`:**
  - Calls `staged.get(rel)` (as `bytes`).
  - If `bytes` is missing or false, skips to the next iteration.
  - Calls `hash.update(rel)`.
  - Calls `hash.update("\0")`.
  - Calls `hash.update(bytes)`.
  - Calls `hash.update("\0")`.
- Returns `{ staged, result: { specifier, files: sortedFiles, sha256: hash.digest("hex"), }, }`.

*Source: [external.ts:180–235](../../../../packages/create-vibestack/src/external.ts#L180-L235)*

### `commitStagedExternalKit(staged, targetDir)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`) and `targetDir` (`string`).*

- Calls `fs.mkdirSync(targetDir, { recursive: true })`.
- Calls `fs.realpathSync(targetDir)` (as `targetReal`).
- **For each `[cleanTo, bytes]` in `staged`:**
  - Calls `writeValidatedTargetFile(targetReal, cleanTo, bytes)`.

*Source: [external.ts:237–243](../../../../packages/create-vibestack/src/external.ts#L237-L243)*

### `applyExternalKitDirectory(kitDir, targetDir, specifier, projectName, validateStaged?)`

*Takes `kitDir` (`string`), `targetDir` (`string`), `specifier` (`string`), `projectName` (`string`), and optional `validateStaged` (`(staged: ReadonlyMap<string, Buffer>) => void`); returns `ExternalKitResult`.*

Calls `prepareExternalKitDirectory(kitDir, specifier, projectName)` (as `prepared`), calls `validateStaged?.(prepared.staged)`, calls `commitStagedExternalKit(prepared.staged, targetDir)`, and returns `prepared.result`.

*Source: [external.ts:245–256](../../../../packages/create-vibestack/src/external.ts#L245-L256)*

### `defaultUnpackNpmPackage(specifier, stageDir)`

*Takes `specifier` (`string`) and `stageDir` (`string`).*

- Calls `spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", stageDir, "--", spe…` (as `packResult`).
- **If** `packResult.status` is not `0`:
  - Calls `(packResult.stderr || packResult.stdout || "").trim()` (as `detail`).
  - Throws `Error`.
- Finds the matching item in `fs.readdirSync(stageDir)` ((entry) => entry.endsWith(".tgz")) (as `tarball`).
- Throws `Error` if `tarball` is missing or false.
- Calls `path.join(stageDir, "unpacked")` (as `extractDir`).
- Calls `fs.mkdirSync(extractDir, { recursive: true })`.
- Calls `spawnSync( "tar", ["-xzf", path.join(stageDir, tarball), "--strip-components=1", "-C", …` (as `extracted`).
- Throws `Error` if `extracted.status` is not `0`.

*Source: [external.ts:258–282](../../../../packages/create-vibestack/src/external.ts#L258-L282)*

### `loadExternalTarget(specifier, targetDir, options)`

*Takes `specifier` (`string`), `targetDir` (`string`), and `options` (`LoadExternalTargetOptions`); returns `ExternalKitResult`.*

- Calls `assertExternalAllowed(specifier, options.allowExternal)`.
- Calls `fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-ext-kit-")))` (as `stageDir`).
- **Runs with guaranteed cleanup:**
  - Sets `unpack` to `options.unpacker ?? defaultUnpackNpmPackage`.
  - Calls `unpack(specifier, stageDir)`.
  - Calls `path.join(stageDir, "unpacked")` (as `unpackedDir`).
  - Sets `kitRoot` to `unpackedDir` when `fs.existsSync(path.join(unpackedDir, "vibestack-target.json"))`, otherwise `stag…`.
  - Returns the result of `applyExternalKitDirectory(kitRoot, targetDir, specifier, options.projectName, options.v…`.
  **Always afterwards:** calls `fs.rmSync(stageDir, { recursive: true, force: true })`.

*Source: [external.ts:284–300](../../../../packages/create-vibestack/src/external.ts#L284-L300)*
