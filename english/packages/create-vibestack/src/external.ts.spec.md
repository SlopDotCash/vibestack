# external.ts

*Source: [packages/create-vibestack/src/external.ts](../../../../packages/create-vibestack/src/external.ts) · TypeScript · rev `e8379b22f4ba`*

## Overview

```mermaid
flowchart LR
    parseManifest["parseManifest"]
    assertNoSymlinksAlongPath["assertNoSymlinksAlongPath"]
    writeValidatedTargetFile["writeValidatedTargetFile"]
    prepareExternalKitDirectory["prepareExternalKitDirectory"]
    collectMappings["collectMappings"]
    assertCleanRelativePath["assertCleanRelativePath"]
    commitStagedExternalKit["commitStagedExternalKit"]
    applyExternalKitDirectory["applyExternalKitDirectory"]
    loadExternalTarget["loadExternalTarget"]
    assertExternalAllowed["assertExternalAllowed"]
    parseManifest --> assertNoSymlinksAlongPath
    writeValidatedTargetFile --> assertNoSymlinksAlongPath
    prepareExternalKitDirectory --> parseManifest
    prepareExternalKitDirectory --> collectMappings
    prepareExternalKitDirectory --> assertCleanRelativePath
    prepareExternalKitDirectory --> assertNoSymlinksAlongPath
    commitStagedExternalKit --> writeValidatedTargetFile
    applyExternalKitDirectory --> prepareExternalKitDirectory
    applyExternalKitDirectory --> commitStagedExternalKit
    loadExternalTarget --> assertExternalAllowed
    loadExternalTarget --> applyExternalKitDirectory
```

## Data Shapes & Contracts

### `ExternalKitFileMapping` *(Data Shape)* · [external.ts:23–26](../../../../packages/create-vibestack/src/external.ts#L23-L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **from** | text | required, read-only |
| **to** | text | required, read-only |

### `ExternalTargetManifest` *(Data Shape)* · [external.ts:28–33](../../../../packages/create-vibestack/src/external.ts#L28-L33)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **version** | text | optional, read-only |
| **files** | `Readonly<Record<string, string>>` or list of `ExternalKitFileMapping` | optional, read-only |
| **inlineFiles** | `Readonly<Record<string, string>>` | optional, read-only |

### `ExternalKitResult` *(Data Shape)* · [external.ts:35–39](../../../../packages/create-vibestack/src/external.ts#L35-L39)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specifier** | text | required, read-only |
| **files** | list of text | required, read-only |
| **sha256** | text | required, read-only |

### `LoadExternalTargetOptions` *(Data Shape)* · [external.ts:41–46](../../../../packages/create-vibestack/src/external.ts#L41-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **allowExternal** | yes/no flag | required, read-only |
| **projectName** | text | required, read-only |
| **unpacker** | function returning nothing | optional, read-only |
| **validateStaged** | function returning nothing | optional, read-only |

### `PreparedExternalKit` *(Data Shape)* · [external.ts:175–178](../../../../packages/create-vibestack/src/external.ts#L175-L178)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **staged** | `ReadonlyMap<string, Buffer>` | required, read-only |
| **result** | `ExternalKitResult` | required, read-only |

## Behavior

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [external.ts:48–50](../../../../packages/create-vibestack/src/external.ts#L48-L50)*

### `isOfficialVibestackKit(specifier)`

*Takes `specifier` (text); returns yes/no flag.*

Delegates to `specifier.startsWith("@vibestack/")`.

*Source: [external.ts:52–54](../../../../packages/create-vibestack/src/external.ts#L52-L54)*

### `assertExternalAllowed(specifier, allowExternal)`

*Takes `specifier` (text) and `allowExternal` (yes/no flag).*

Throws an error (`Invalid external target specifier "${specifier}".`) if the specifier is not valid npm specifier, then throws an error if the specifier is not official vibestack kit and the allow external is missing.

*Source: [external.ts:56–65](../../../../packages/create-vibestack/src/external.ts#L56-L65)*

### `assertCleanRelativePath(relPath, label)`

*Takes `relPath` (text) and `label` (text); returns text.*

- Throws an error if the direction path is missing or `relPath.includes("\0")` or `relPath.includes("\\")` or the direction path is absolute.
- Calls `relPath.replace(/^(?:\.\/)+/, "")`.
- Splits `normalized` on "/".
- Throws an error if the normalized is missing or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns the normalized.

*Source: [external.ts:67–77](../../../../packages/create-vibestack/src/external.ts#L67-L77)*

### `assertNoSymlinksAlongPath(rootReal, relPath, mustExist)`

*Takes `rootReal` (text), `relPath` (text), and `mustExist` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["assertNoSymlinksAlongPath"])
    s2["Splits relPath on /"]
    s1 --> s2
    s3["Set current"]
    s2 --> s3
    s4["For let i = 0; i segments.length; i += 1"]
    s3 --> s4
    s5["Resolves path from rootReal / relPath"]
    s4 --> s5
    s6["Set prefix"]
    s5 --> s6
    s7{"the resolved is not the root real and the r…?"}
    s6 --> s7
    s8["Fail: an error (External kit path escapes r…"]
    s7 -- "Yes" --> s8
    s9(["Return resolved"])
    s7 --> s9
```

- Splits `relPath` on "/".
- Sets the current to the root real.
- For let i = 0; i < segments.length; i += 1:
  - Sets the seg to the entry for `i` in segments.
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
- Resolves path from `rootReal` / `relPath`.
- Sets the prefix to the root real when the root real ends with path.sep, otherwise ``${rootReal}${path.sep}``.
- Throws an error (`External kit path escapes root boundary: ${relPath}`) if the resolved is not the root real and the resolved does not start with prefix.
- Returns the resolved.

*Source: [external.ts:79–108](../../../../packages/create-vibestack/src/external.ts#L79-L108)*

### `parseManifest(kitDir)`

*Takes `kitDir` (text); returns `ExternalTargetManifest`.*

```mermaid
flowchart TD
    s1(["parseManifest"])
    s2["fs.realpathSync(kitDir)"]
    s1 --> s2
    s3["assertNoSymlinksAlongPath(kitReal, vibestack-…"]
    s2 --> s3
    s4["fs.lstatSync(manifestPath)"]
    s3 --> s4
    s5{"!manifestStat.isFile()?"}
    s4 --> s5
    s6["Fail: an error (External kit vibestack-targ…"]
    s5 -- "Yes" --> s6
    s7["Set parsed"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9{"the parsed is not a record?"}
    s8 --> s9
    s10["Fail: an error (External kit vibestack-targ…"]
    s9 -- "Yes" --> s10
    s11["For each key in Object.keys(parsed)"]
    s9 --> s11
    s12{"the parsed's name is not a string or parsed…?"}
    s11 --> s12
    s13["Fail: an error"]
    s12 -- "Yes" --> s13
    s14["Set manifest"]
    s12 --> s14
    s15(["Return manifest"])
    s14 --> s15
```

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
- Throws an error ("External kit vibestack-target.json must be a JSON object.") if the parsed is not a record.
- Walks through each key in `Object.keys(parsed)`:
  - Throws an error if `FORBIDDEN_MANIFEST_KEYS.has(key.toLowerCase())`.
- Throws an error if the parsed's name is not a string or `parsed.name.trim().length` is 0.
- Sets the manifest to an object containing `name` and `version`.
- Returns the manifest.

*Source: [external.ts:110–142](../../../../packages/create-vibestack/src/external.ts#L110-L142)*

### `collectMappings(manifest)`

*Takes `manifest` (`ExternalTargetManifest`); returns list of `ExternalKitFileMapping`.*

```mermaid
flowchart TD
    s1(["collectMappings"])
    s2["Set out"]
    s1 --> s2
    s3{"the manifest's files is an array?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5(["Return out"])
    s3 --> s5
```

- Sets the out to an empty list.
- When the manifest's files is an array:
  - Walks through each entry in the manifest's files:
    - Throws an error if the entry is not a record or its from is not a string or its to is not a string.
    - Appends `{ from: entry.from, to: entry.to }` to the out.
- Otherwise:
  - When the manifest's files is a record:
    - Walks through each entry (`to` and `from`) in `Object.entries(manifest.files)`:
      - Throws an error if the from is not a string.
      - Appends `from` and `to` to the out.
- Returns the out.

*Source: [external.ts:144–162](../../../../packages/create-vibestack/src/external.ts#L144-L162)*

### `writeValidatedTargetFile(targetReal, cleanTo, bytes)`

*Takes `targetReal` (text), `cleanTo` (text), and `bytes` (`Buffer`).*

Calls `assertNoSymlinksAlongPath(targetReal, cleanTo, false)`, creates directory `path.dirname(destAbs)`, calls `assertNoSymlinksAlongPath(targetReal, path.dirname(cleanTo) === "." ? cleanTo : path.di…`, and writes file `destAbs`.

*Source: [external.ts:164–173](../../../../packages/create-vibestack/src/external.ts#L164-L173)*

### `prepareExternalKitDirectory(kitDir, specifier, projectName)`

*Takes `kitDir` (text), `specifier` (text), and `projectName` (text); returns `PreparedExternalKit`.*

```mermaid
flowchart TD
    s1(["prepareExternalKitDirectory"])
    s2["fs.realpathSync(kitDir)"]
    s1 --> s2
    s3["parseManifest(kitReal)"]
    s2 --> s3
    s4["collectMappings(manifest)"]
    s3 --> s4
    s5["Set staged"]
    s4 --> s5
    s6["For each mapping in mappings"]
    s5 --> s6
    s7{"the manifest's inline files is present?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["createHash(sha256)"]
    s7 --> s9
    s10["Sorts [...staged.keys()]"]
    s9 --> s10
    s11["For each rel in sortedFiles"]
    s10 --> s11
    s12(["Return { staged, result: { specifier, file…"])
    s11 --> s12
```

- Calls `fs.realpathSync(kitDir)`.
- Calls `parseManifest(kitReal)`.
- Calls `collectMappings(manifest)`.
- Sets the staged to `new Map<string, Buffer>()`.
- Walks through each mapping in the mappings:
  - Calls `assertCleanRelativePath(mapping.from, "source")`.
  - Calls `assertCleanRelativePath(mapping.to, "destination")`.
  - Calls `assertNoSymlinksAlongPath(kitReal, cleanFrom, true)`.
  - Calls `fs.lstatSync(srcAbs)`.
  - Throws an error (`External kit source must be a regular file: ${cleanFrom}`) if `!srcStat.isFile()`.
  - Saves the clean to in the staged.
- When the manifest's inline files is present:
  - Throws an error if the manifest's inline files is not a record.
  - Walks through each entry (`to` and `content`) in `Object.entries(manifest.inlineFiles)`:
    - Throws an error (`External kit inlineFiles["${to}"] must be a string.`) if the content is not a string.
    - Calls `assertCleanRelativePath(to, "destination")`.
    - Calls `content.replaceAll("{{projectName}}", projectName)`.
    - Saves the clean to in the staged.
- Calls `createHash("sha256")`.
- Sorts `[...staged.keys()]`.
- Walks through each direction in the sorted files:
  - Looks up the direction in the staged.
  - When the bytes exists:
    - Calls `hash.update(rel)`.
    - Calls `hash.update("\0")`.
    - Calls `hash.update(bytes)`.
    - Calls `hash.update("\0")`.
- Returns an object containing `staged`, `specifier`, and `sha256`.

*Source: [external.ts:180–235](../../../../packages/create-vibestack/src/external.ts#L180-L235)*

### `commitStagedExternalKit(staged, targetDir)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`) and `targetDir` (text).*

- Creates directory `targetDir`.
- Calls `fs.realpathSync(targetDir)`.
- Walks through each entry (`cleanTo` and `bytes`) in the staged:
  - Calls `writeValidatedTargetFile(targetReal, cleanTo, bytes)`.

*Source: [external.ts:237–243](../../../../packages/create-vibestack/src/external.ts#L237-L243)*

### `applyExternalKitDirectory(kitDir, targetDir, specifier, projectName, validateStaged?)`

*Takes `kitDir` (text), `targetDir` (text), `specifier` (text), `projectName` (text), and optional `validateStaged` (function returning nothing); returns `ExternalKitResult`.*

Calls `prepareExternalKitDirectory(kitDir, specifier, projectName)`, calls `validateStaged?.(prepared.staged)`, calls `commitStagedExternalKit(prepared.staged, targetDir)`, and returns the prepared's result.

*Source: [external.ts:245–256](../../../../packages/create-vibestack/src/external.ts#L245-L256)*

### `defaultUnpackNpmPackage(specifier, stageDir)`

*Takes `specifier` (text) and `stageDir` (text).*

```mermaid
flowchart TD
    s1(["defaultUnpackNpmPackage"])
    s2["spawnSync(npm, [pack, --ignore-scripts, --pac…"]
    s1 --> s2
    s3{"the pack result's status is not 0?"}
    s2 --> s3
    s4["Trims whitespace from (packResult.stderr //…"]
    s3 -- "Yes" --> s4
    s5["Finds the matching item in fs.readdirSync(sta…"]
    s3 --> s5
    s6{"the tarball is missing?"}
    s5 --> s6
    s7["Fail: an error (External target package ${s…"]
    s6 -- "Yes" --> s7
    s8["Builds path from stageDir / unpacked"]
    s6 --> s8
    s9["Creates directory extractDir"]
    s8 --> s9
    s10["spawnSync( tar, [-xzf, path.join(stageDir, ta…"]
    s9 --> s10
    s11{"the extracted's status is not 0?"}
    s10 --> s11
    s12["Fail: an error"]
    s11 -- "Yes" --> s12
```

- Calls `spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", stageDir, "--", spe…`.
- When the pack result's status is not 0:
  - Trims whitespace from `(packResult.stderr || packResult.stdout || "")`.
  - Throws an error.
- Finds the entry in `fs.readdirSync(stageDir)` where the entry ends with ".tgz".
- Throws an error (`External target package "${specifier}" produced no tarball.`) if the tarball is missing.
- Builds a temporary path alongside the destination.
- Creates directory `extractDir`.
- Calls `spawnSync( "tar", ["-xzf", path.join(stageDir, tarball), "--strip-components=1", "-C", …`.
- Throws an error if the extracted's status is not 0.

*Source: [external.ts:258–282](../../../../packages/create-vibestack/src/external.ts#L258-L282)*

### `loadExternalTarget(specifier, targetDir, options)`

*Takes `specifier` (text), `targetDir` (text), and `options` (`LoadExternalTargetOptions`); returns `ExternalKitResult`.*

- Calls `assertExternalAllowed(specifier, options.allowExternal)`.
- Calls `fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-ext-kit-")))`.
- Runs with guaranteed cleanup:
  - Sets the unpack to the options' unpacker (falling back to the default unpack npm package).
  - Calls `unpack(specifier, stageDir)`.
  - Builds a temporary path alongside the destination.
  - Sets the kit root to the unpacked directory when `fs.existsSync(path.join(unpackedDir, "vibestack-target.json"))`, otherwise `stag…`.
  - Delegates to `applyExternalKitDirectory(kitRoot, targetDir, specifier, options.projectName, options.v…`.
  Always afterwards: calls `fs.rmSync(stageDir, { recursive: true, force: true })`.

*Source: [external.ts:284–300](../../../../packages/create-vibestack/src/external.ts#L284-L300)*
