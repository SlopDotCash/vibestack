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

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [external.ts:48–50](../../../../packages/create-vibestack/src/external.ts#L48-L50)*

### `isOfficialVibestackKit(specifier)`

*Takes `specifier` (`string`); returns `boolean`.*

Delegates to `specifier.startsWith("@vibestack/")`.

*Source: [external.ts:52–54](../../../../packages/create-vibestack/src/external.ts#L52-L54)*

### `assertExternalAllowed(specifier, allowExternal)`

*Takes `specifier` (`string`) and `allowExternal` (`boolean`).*

Throws an error (`Invalid external target specifier "${specifier}".`) if `!isValidNpmSpecifier(specifier)`, then throws an error if `!isOfficialVibestackKit(specifier)` and the allow external is missing.

*Source: [external.ts:56–65](../../../../packages/create-vibestack/src/external.ts#L56-L65)*

### `assertCleanRelativePath(relPath, label)`

*Takes `relPath` (`string`) and `label` (`string`); returns `string`.*

- Throws an error if the direction path is missing or `relPath.includes("\0")` or `relPath.includes("\\")` or `path.isAbsolute(relPath)`.
- Calls `relPath.replace(/^(?:\.\/)+/, "")`.
- Calls `normalized.split("/")`.
- Throws an error if the normalized is missing or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns the normalized.

*Source: [external.ts:67–77](../../../../packages/create-vibestack/src/external.ts#L67-L77)*

### `assertNoSymlinksAlongPath(rootReal, relPath, mustExist)`

*Takes `rootReal` (`string`), `relPath` (`string`), and `mustExist` (`boolean`); returns `string`.*

- Calls `relPath.split("/")`.
- Sets the current to the root real.
- For let i = 0; i < segments.length; i += 1:
  - Sets the seg to the entry for the i in segments.
  - When the seg exists:
    - Updates the current to `path.join(current, seg)`.
    - Calls `fs.lstatSync(current, { throwIfNoEntry: false })`.
    - When the stat is missing:
      - Throws an error (`External kit source file does not exist: ${relPath}`) if the must exist exists.
      - Skips to the next iteration.
    - Throws an error (`External kit refuses symlink: ${relPath}`) if `stat.isSymbolicLink()`.
    - Calls `fs.realpathSync(current)`.
    - Sets the prefix to the root real when the root real ends with path.sep, otherwise ``${rootReal}${path.sep}``.
    - Throws an error (`External kit path escapes root boundary: ${relPath}`) if the real is not the root real and the real does not start with prefix.
- Calls `path.resolve(rootReal, relPath)`.
- Sets the prefix to the root real when the root real ends with path.sep, otherwise ``${rootReal}${path.sep}``.
- Throws an error (`External kit path escapes root boundary: ${relPath}`) if the resolved is not the root real and the resolved does not start with prefix.
- Returns the resolved.

*Source: [external.ts:79–108](../../../../packages/create-vibestack/src/external.ts#L79-L108)*

### `parseManifest(kitDir)`

*Takes `kitDir` (`string`); returns `ExternalTargetManifest`.*

- Calls `fs.realpathSync(kitDir)`.
- Calls `assertNoSymlinksAlongPath(kitReal, "vibestack-target.json", true)`.
- Calls `fs.lstatSync(manifestPath)`.
- Throws an error ("External kit vibestack-target.json must be a regular file.") if `!manifestStat.isFile()`.
- Sets the parsed to nothing (`undefined`).
- Tries the following:
  - Updates the parsed to `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Throws an error.
- Throws an error ("External kit vibestack-target.json must be a JSON object.") if `!isRecord(parsed)`.
- Walks through each key in `Object.keys(parsed)`:
  - Throws an error if `FORBIDDEN_MANIFEST_KEYS.has(key.toLowerCase())`.
- Throws an error if the parsed's name is not a string or `parsed.name.trim().length` is 0.
- Sets the manifest to whether `{ name: parsed.name, ...(typeof parsed.version` is `"string" ? { version: parsed.ver…`.
- Returns the manifest.

*Source: [external.ts:110–142](../../../../packages/create-vibestack/src/external.ts#L110-L142)*

### `collectMappings(manifest)`

*Takes `manifest` (`ExternalTargetManifest`); returns `ExternalKitFileMapping[]`.*

- Sets the out to an empty list.
- When `Array.isArray(manifest.files)`:
  - Walks through each entry in the manifest's files:
    - Throws an error if `!isRecord(entry)` or its from is not a string or its to is not a string.
    - Appends `{ from: entry.from, to: entry.to }` to the out.
- Otherwise:
  - When `isRecord(manifest.files)`:
    - For each `[to, from]` in `Object.entries(manifest.files)`:
      - Throws an error if the from is not a string.
      - Appends `from` and `to` to the out.
- Returns the out.

*Source: [external.ts:144–162](../../../../packages/create-vibestack/src/external.ts#L144-L162)*

### `writeValidatedTargetFile(targetReal, cleanTo, bytes)`

*Takes `targetReal` (`string`), `cleanTo` (`string`), and `bytes` (`Buffer`).*

Calls `assertNoSymlinksAlongPath(targetReal, cleanTo, false)`, calls `fs.mkdirSync(path.dirname(destAbs), { recursive: true })`, calls `assertNoSymlinksAlongPath(targetReal, path.dirname(cleanTo) === "." ? cleanTo : path.di…`, and calls `fs.writeFileSync(destAbs, bytes)`.

*Source: [external.ts:164–173](../../../../packages/create-vibestack/src/external.ts#L164-L173)*

### `prepareExternalKitDirectory(kitDir, specifier, projectName)`

*Takes `kitDir` (`string`), `specifier` (`string`), and `projectName` (`string`); returns `PreparedExternalKit`.*

- Calls `fs.realpathSync(kitDir)`.
- Calls `parseManifest(kitReal)`.
- Calls `collectMappings(manifest)`.
- Sets the staged to whether `new Map<string, Buffer>()`.
- Walks through each mapping in the mappings:
  - Calls `assertCleanRelativePath(mapping.from, "source")`.
  - Calls `assertCleanRelativePath(mapping.to, "destination")`.
  - Calls `assertNoSymlinksAlongPath(kitReal, cleanFrom, true)`.
  - Calls `fs.lstatSync(srcAbs)`.
  - Throws an error (`External kit source must be a regular file: ${cleanFrom}`) if `!srcStat.isFile()`.
  - Saves the clean to in the staged.
- When the manifest's inline files is present:
  - Throws an error if `!isRecord(manifest.inlineFiles)`.
  - For each `[to, content]` in `Object.entries(manifest.inlineFiles)`:
    - Throws an error (`External kit inlineFiles["${to}"] must be a string.`) if the content is not a string.
    - Calls `assertCleanRelativePath(to, "destination")`.
    - Calls `content.replaceAll("{{projectName}}", projectName)`.
    - Saves the clean to in the staged.
- Calls `createHash("sha256")`.
- Calls `[...staged.keys()].sort()`.
- Walks through each direction in the sorted files:
  - Looks up the direction in the staged.
  - When the bytes exists:
    - Calls `hash.update(rel)`.
    - Calls `hash.update("\0")`.
    - Calls `hash.update(bytes)`.
    - Calls `hash.update("\0")`.
- Returns `{ staged, result: { specifier, files: sortedFiles, sha256: hash.digest("hex"), }, }`.

*Source: [external.ts:180–235](../../../../packages/create-vibestack/src/external.ts#L180-L235)*

### `commitStagedExternalKit(staged, targetDir)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`) and `targetDir` (`string`).*

- Calls `fs.mkdirSync(targetDir, { recursive: true })`.
- Calls `fs.realpathSync(targetDir)`.
- For each `[cleanTo, bytes]` in `staged`:
  - Calls `writeValidatedTargetFile(targetReal, cleanTo, bytes)`.

*Source: [external.ts:237–243](../../../../packages/create-vibestack/src/external.ts#L237-L243)*

### `applyExternalKitDirectory(kitDir, targetDir, specifier, projectName, validateStaged?)`

*Takes `kitDir` (`string`), `targetDir` (`string`), `specifier` (`string`), `projectName` (`string`), and optional `validateStaged` (`(staged: ReadonlyMap<string, Buffer>) => void`); returns `ExternalKitResult`.*

Calls `prepareExternalKitDirectory(kitDir, specifier, projectName)`, calls `validateStaged?.(prepared.staged)`, calls `commitStagedExternalKit(prepared.staged, targetDir)`, and returns the prepared's result.

*Source: [external.ts:245–256](../../../../packages/create-vibestack/src/external.ts#L245-L256)*

### `defaultUnpackNpmPackage(specifier, stageDir)`

*Takes `specifier` (`string`) and `stageDir` (`string`).*

- Calls `spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", stageDir, "--", spe…`.
- When the pack result's status is not 0:
  - Calls `(packResult.stderr || packResult.stdout || "").trim()`.
  - Throws an error.
- Finds the entry in `fs.readdirSync(stageDir)` where the entry ends with ".tgz".
- Throws an error (`External target package "${specifier}" produced no tarball.`) if the tarball is missing.
- Calls `path.join(stageDir, "unpacked")`.
- Calls `fs.mkdirSync(extractDir, { recursive: true })`.
- Calls `spawnSync( "tar", ["-xzf", path.join(stageDir, tarball), "--strip-components=1", "-C", …`.
- Throws an error if the extracted's status is not 0.

*Source: [external.ts:258–282](../../../../packages/create-vibestack/src/external.ts#L258-L282)*

### `loadExternalTarget(specifier, targetDir, options)`

*Takes `specifier` (`string`), `targetDir` (`string`), and `options` (`LoadExternalTargetOptions`); returns `ExternalKitResult`.*

- Calls `assertExternalAllowed(specifier, options.allowExternal)`.
- Calls `fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-ext-kit-")))`.
- Runs with guaranteed cleanup:
  - Sets the unpack to `options.unpacker ?? defaultUnpackNpmPackage`.
  - Calls `unpack(specifier, stageDir)`.
  - Calls `path.join(stageDir, "unpacked")`.
  - Sets the kit root to the unpacked directory when `fs.existsSync(path.join(unpackedDir, "vibestack-target.json"))`, otherwise `stag…`.
  - Delegates to `applyExternalKitDirectory(kitRoot, targetDir, specifier, options.projectName, options.v…`.
  Always afterwards: calls `fs.rmSync(stageDir, { recursive: true, force: true })`.

*Source: [external.ts:284–300](../../../../packages/create-vibestack/src/external.ts#L284-L300)*
