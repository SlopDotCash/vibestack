# Module Specification: `external.ts`

- **Source:** `packages/create-vibestack/src/external.ts` (TypeScript, rev `e8379b22f4ba`)
- **Coverage:** 19 explained · 0 partial · 0 opaque (19 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ExternalKitFileMapping` | readonly `from: string`, readonly `to: string` | `external.ts:L23-L26` |
| export interface | `ExternalTargetManifest` | readonly `name: string`, readonly `version?: string`, readonly `files?: Readonly<Record<string, string>> \| readonly ExternalKitFileMapping[]`, readonly `inlineFiles?: Readonly<Record<string, string>>` | `external.ts:L28-L33` |
| export interface | `ExternalKitResult` | readonly `specifier: string`, readonly `files: readonly string[]`, readonly `sha256: string` | `external.ts:L35-L39` |
| export interface | `LoadExternalTargetOptions` | readonly `allowExternal: boolean`, readonly `projectName: string`, readonly `unpacker?: (specifier: string, stageDir: string) => void`, readonly `validateStaged?: (staged: ReadonlyMap<string, Buffer>) => void` | `external.ts:L41-L46` |
| interface | `PreparedExternalKit` | readonly `staged: ReadonlyMap<string, Buffer>`, readonly `result: ExternalKitResult` | `external.ts:L175-L178` |

## Behaviors

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`external.ts:L48-L50`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/external.ts:48-50` (offsets `1151..1301`, hash `63fadc97fdd5`)

</details>

### `isOfficialVibestackKit` (exported function)

- **Inputs:** `specifier: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `specifier.startsWith("@vibestack/")`.

<details>
<summary>Details & Provenance (`external.ts:L52-L54`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/external.ts:52-54` (offsets `1303..1419`, hash `6ab06e4c5823`)

</details>

### `assertExternalAllowed` (exported function)

- **Inputs:** `specifier: string`, `allowExternal: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!isValidNpmSpecifier(specifier)`:
   1. **Throws** `new Error(`Invalid external target specifier "${specifier}".`)`.
2. **If** `!isOfficialVibestackKit(specifier) && !allowExternal`:
   1. **Throws** `new Error( `Refusing non-@vibestack/ external target "${specifier}" without --a…`.

<details>
<summary>Details & Provenance (`external.ts:L56-L65`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/external.ts:56-65` (offsets `1421..1880`, hash `16b4da7f3937`)

</details>

### `assertCleanRelativePath` (function)

- **Inputs:** `relPath: string`, `label: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!relPath || relPath.includes("\0") || relPath.includes("\\") || path.isAbsolute…`:
   1. **Throws** `new Error(`External kit ${label} path must be a relative POSIX path: ${JSON.str…`.
2. Stores as `normalized`: Calls `relPath.replace(/^(?:\.\/)+/, "")`.
3. Stores as `segments`: Calls `normalized.split("/")`.
4. **If** `!normalized || segments.some((seg) => seg === "" || seg === "." || seg === "..")`:
   1. **Throws** `new Error(`External kit ${label} path escapes its root: ${JSON.stringify(relPat…`.
5. Returns `normalized`.

<details>
<summary>Details & Provenance (`external.ts:L67-L77`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/external.ts:67-77` (offsets `1882..2478`, hash `e961d4d3355d`)

</details>

### `assertNoSymlinksAlongPath` (function)

- **Inputs:** `rootReal: string`, `relPath: string`, `mustExist: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `segments`: Calls `relPath.split("/")`.
2. Sets `current` to `rootReal`.
3. **Loops (for)** over `let i = 0; i < segments.length; i += 1`:
   1. Sets `seg` to `segments[i]`.
   2. **If** `!seg`:
      1. **[Opaque expression]** `continue;` (`external.ts:L84`).
   3. Mutates state: current = path.join(current, seg).
   4. Stores as `stat`: Calls `fs.lstatSync(current, { throwIfNoEntry: false })`.
   5. **If** `!stat`:
      1. **If** `mustExist`:
         1. **Throws** `new Error(`External kit source file does not exist: ${relPath}`)`.
      2. **[Opaque expression]** `continue;` (`external.ts:L91`).
   6. **If** `stat.isSymbolicLink()`:
      1. **Throws** `new Error(`External kit refuses symlink: ${relPath}`)`.
   7. Stores as `real`: Calls `fs.realpathSync(current)`.
   8. Sets `prefix` to `rootReal.endsWith(path.sep) ? rootReal : `${rootReal}${path.sep}``.
   9. **If** `real !== rootReal && !real.startsWith(prefix)`:
      1. **Throws** `new Error(`External kit path escapes root boundary: ${relPath}`)`.
4. Stores as `resolved`: Calls `path.resolve(rootReal, relPath)`.
5. Sets `prefix` to `rootReal.endsWith(path.sep) ? rootReal : `${rootReal}${path.sep}``.
6. **If** `resolved !== rootReal && !resolved.startsWith(prefix)`:
   1. **Throws** `new Error(`External kit path escapes root boundary: ${relPath}`)`.
7. Returns `resolved`.

<details>
<summary>Details & Provenance (`external.ts:L79-L108`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/external.ts:79-108` (offsets `2480..3682`, hash `ff226de5408b`)

</details>

### `parseManifest` (function)

- **Inputs:** `kitDir: string`
- **Contract (declared/inferred):** Returns `ExternalTargetManifest`

**Execution sequence:**
1. Stores as `kitReal`: Calls `fs.realpathSync(kitDir)`.
2. Stores as `manifestPath`: Calls `assertNoSymlinksAlongPath(kitReal, "vibestack-target.json", true)`.
3. Stores as `manifestStat`: Calls `fs.lstatSync(manifestPath)`.
4. **If** `!manifestStat.isFile()`:
   1. **Throws** `new Error("External kit vibestack-target.json must be a regular file.")`.
5. Sets `parsed` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8")).
   **On failure** (`error (error)`):
      1. Sets `detail` to `error instanceof Error ? error.message : String(error)`.
      2. **Throws** `new Error(`Invalid JSON in ${manifestPath}: ${detail}`, { cause: error })`.
7. **If** `!isRecord(parsed)`:
   1. **Throws** `new Error("External kit vibestack-target.json must be a JSON object.")`.
8. **Loops (for-of)** over `const key of Object.keys(parsed)`:
   1. **If** `FORBIDDEN_MANIFEST_KEYS.has(key.toLowerCase())`:
      1. **Throws** `new Error(`External kit vibestack-target.json must be purely declarative; forbi…`.
9. **If** `typeof parsed.name !== "string" || parsed.name.trim().length === 0`:
   1. **Throws** `new Error("External kit vibestack-target.json requires a non-empty string \"nam…`.
10. Sets `manifest` to `{ name: parsed.name, ...(typeof parsed.version === "string" ? { version: parsed.ver…`.
11. Returns `manifest`.

<details>
<summary>Details & Provenance (`external.ts:L110-L142`, status: explained)</summary>

- Raw return type: `ExternalTargetManifest`
- Source span: `packages/create-vibestack/src/external.ts:110-142` (offsets `3684..5233`, hash `0e3284f88d16`)

</details>

### `collectMappings` (function)

- **Inputs:** `manifest: ExternalTargetManifest`
- **Contract (declared/inferred):** Returns `ExternalKitFileMapping[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **If** `Array.isArray(manifest.files)`:
   1. **Loops (for-of)** over `const entry of manifest.files`:
      1. **If** `!isRecord(entry) || typeof entry.from !== "string" || typeof entry.to !== "stri…`:
         1. **Throws** `new Error("External kit manifest files entries must have string \"from\" and \"…`.
      2. Calls `out.push({ from: entry.from, to: entry.to })`.
   **Otherwise:**
      1. **If** `isRecord(manifest.files)`:
         1. **Loops (for-of)** over `const [to, from] of Object.entries(manifest.files)`:
            1. **If** `typeof from !== "string"`:
               1. **Throws** `new Error(`External kit manifest file mapping for "${to}" must be a string path…`.
            2. Calls `out.push({ from, to })`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`external.ts:L144-L162`, status: explained)</summary>

- Raw return type: `ExternalKitFileMapping[]`
- Source span: `packages/create-vibestack/src/external.ts:144-162` (offsets `5235..6021`, hash `39f64009af6d`)

</details>

### `writeValidatedTargetFile` (function)

- **Inputs:** `targetReal: string`, `cleanTo: string`, `bytes: Buffer`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `destAbs`: Calls `assertNoSymlinksAlongPath(targetReal, cleanTo, false)`.
2. Calls `fs.mkdirSync(path.dirname(destAbs), { recursive: true })`.
3. Calls `assertNoSymlinksAlongPath(targetReal, path.dirname(cleanTo) === "." ? cleanTo : path.di…`.
4. Calls `fs.writeFileSync(destAbs, bytes)`.

<details>
<summary>Details & Provenance (`external.ts:L164-L173`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/external.ts:164-173` (offsets `6023..6409`, hash `d46ec645a69e`)

</details>

### `prepareExternalKitDirectory` (function)

- **Inputs:** `kitDir: string`, `specifier: string`, `projectName: string`
- **Contract (declared/inferred):** Returns `PreparedExternalKit`

**Execution sequence:**
1. Stores as `kitReal`: Calls `fs.realpathSync(kitDir)`.
2. Stores as `manifest`: Calls `parseManifest(kitReal)`.
3. Stores as `mappings`: Calls `collectMappings(manifest)`.
4. Sets `staged` to `new Map<string, Buffer>()`.
5. **Loops (for-of)** over `const mapping of mappings`:
   1. Stores as `cleanFrom`: Calls `assertCleanRelativePath(mapping.from, "source")`.
   2. Stores as `cleanTo`: Calls `assertCleanRelativePath(mapping.to, "destination")`.
   3. Stores as `srcAbs`: Calls `assertNoSymlinksAlongPath(kitReal, cleanFrom, true)`.
   4. Stores as `srcStat`: Calls `fs.lstatSync(srcAbs)`.
   5. **If** `!srcStat.isFile()`:
      1. **Throws** `new Error(`External kit source must be a regular file: ${cleanFrom}`)`.
   6. Mutates state: Stores `cleanTo` → `fs.readFileSync(srcAbs)` in `staged`.
6. **If** `manifest.inlineFiles !== undefined`:
   1. **If** `!isRecord(manifest.inlineFiles)`:
      1. **Throws** `new Error("External kit manifest inlineFiles must be an object mapping paths to…`.
   2. **Loops (for-of)** over `const [to, content] of Object.entries(manifest.inlineFiles)`:
      1. **If** `typeof content !== "string"`:
         1. **Throws** `new Error(`External kit inlineFiles["${to}"] must be a string.`)`.
      2. Stores as `cleanTo`: Calls `assertCleanRelativePath(to, "destination")`.
      3. Stores as `rendered`: Calls `content.replaceAll("{{projectName}}", projectName)`.
      4. Mutates state: Stores `cleanTo` → `Buffer.from(rendered, "utf8")` in `staged`.
7. Stores as `hash`: Calls `createHash("sha256")`.
8. Stores as `sortedFiles`: Calls `[...staged.keys()].sort()`.
9. **Loops (for-of)** over `const rel of sortedFiles`:
   1. Stores as `bytes`: Calls `staged.get(rel)`.
   2. **If** `!bytes`:
      1. **[Opaque expression]** `continue;` (`external.ts:L220`).
   3. Calls `hash.update(rel)`.
   4. Calls `hash.update("\0")`.
   5. Calls `hash.update(bytes)`.
   6. Calls `hash.update("\0")`.
10. Returns `{ staged, result: { specifier, files: sortedFiles, sha256: hash.digest("hex"), }, }`.

<details>
<summary>Details & Provenance (`external.ts:L180-L235`, status: explained)</summary>

- Raw return type: `PreparedExternalKit`
- Source span: `packages/create-vibestack/src/external.ts:180-235` (offsets `6532..8323`, hash `88ebb53c9528`)

</details>

### `commitStagedExternalKit` (function)

- **Inputs:** `staged: ReadonlyMap<string, Buffer>`, `targetDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(targetDir, { recursive: true })`.
2. Stores as `targetReal`: Calls `fs.realpathSync(targetDir)`.
3. **Loops (for-of)** over `const [cleanTo, bytes] of staged`:
   1. Calls `writeValidatedTargetFile(targetReal, cleanTo, bytes)`.

<details>
<summary>Details & Provenance (`external.ts:L237-L243`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/external.ts:237-243` (offsets `8325..8625`, hash `23b6dfd63f9d`)

</details>

### `applyExternalKitDirectory` (exported function)

- **Inputs:** `kitDir: string`, `targetDir: string`, `specifier: string`, `projectName: string`, `validateStaged?: (staged: ReadonlyMap<string, Buffer>) => void`
- **Contract (declared/inferred):** Returns `ExternalKitResult`

**Execution sequence:**
1. Stores as `prepared`: Calls `prepareExternalKitDirectory(kitDir, specifier, projectName)`.
2. Calls `validateStaged?.(prepared.staged)`.
3. Calls `commitStagedExternalKit(prepared.staged, targetDir)`.
4. Returns `prepared.result`.

<details>
<summary>Details & Provenance (`external.ts:L245-L256`, status: explained)</summary>

- Raw return type: `ExternalKitResult`
- Source span: `packages/create-vibestack/src/external.ts:245-256` (offsets `8627..9041`, hash `8d74319249b4`)

</details>

### `defaultUnpackNpmPackage` (function)

- **Inputs:** `specifier: string`, `stageDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `packResult`: Calls `spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", stageDir, "--", spe…`.
2. **If** `packResult.status !== 0`:
   1. Stores as `detail`: Calls `(packResult.stderr || packResult.stdout || "").trim()`.
   2. **Throws** `new Error(`Failed to fetch external target package "${specifier}" with --ignore…`.
3. Stores as `tarball`: Calls `fs.readdirSync(stageDir).find((entry) => entry.endsWith(".tgz"))`.
4. **If** `!tarball`:
   1. **Throws** `new Error(`External target package "${specifier}" produced no tarball.`)`.
5. Stores as `extractDir`: Calls `path.join(stageDir, "unpacked")`.
6. Calls `fs.mkdirSync(extractDir, { recursive: true })`.
7. Stores as `extracted`: Calls `spawnSync( "tar", ["-xzf", path.join(stageDir, tarball), "--strip-components=1", "-C", …`.
8. **If** `extracted.status !== 0`:
   1. **Throws** `new Error(`Failed to unpack external target package "${specifier}": ${(extracte…`.

<details>
<summary>Details & Provenance (`external.ts:L258-L282`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/external.ts:258-282` (offsets `9043..10147`, hash `d10393570c14`)

</details>

### `loadExternalTarget` (exported function)

- **Inputs:** `specifier: string`, `targetDir: string`, `options: LoadExternalTargetOptions`
- **Contract (declared/inferred):** Returns `ExternalKitResult`

**Execution sequence:**
1. Calls `assertExternalAllowed(specifier, options.allowExternal)`.
2. Stores as `stageDir`: Calls `fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-ext-kit-")))`.
3. **Ensures cleanup afterwards** around:
   1. Sets `unpack` to `options.unpacker ?? defaultUnpackNpmPackage`.
   2. Calls `unpack(specifier, stageDir)`.
   3. Stores as `unpackedDir`: Calls `path.join(stageDir, "unpacked")`.
   4. Sets `kitRoot` to `fs.existsSync(path.join(unpackedDir, "vibestack-target.json")) ? unpackedDir : stag…`.
   5. Returns result of: Calls `applyExternalKitDirectory(kitRoot, targetDir, specifier, options.projectName, options.v…`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(stageDir, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`external.ts:L284-L300`, status: explained)</summary>

- Raw return type: `ExternalKitResult`
- Source span: `packages/create-vibestack/src/external.ts:284-300` (offsets `10149..10908`, hash `4b0bbe529a5f`)

</details>
