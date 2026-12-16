# Module Specification: `doctor.ts`

- **Source:** `packages/vibestack/src/doctor.ts` (TypeScript, rev `f544432ff32d`)
- **Coverage:** 94 explained · 0 partial · 0 opaque (94 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `DoctorCheck` | `name: string`, `status: "ok" \| "warn" \| "fail"`, `detail: string` | `doctor.ts:L27-L31` |
| export type | `DoctorInstall` | "none" \| "dafny" \| "all" — *Intent: What `doctor` installs when it is missing: nothing, Dafny and its Z3 (`--install-dafny`), or every tool `pnpm check` runs (`--install`).* | `doctor.ts:L34` |
| export interface | `DoctorOptions` | `install?: DoctorInstall` | `doctor.ts:L36-L38` |
| export interface | `TargetToolchainCheckOptions` | `findBinary?: (name: string, extraDirs: readonly string[]) => string \| undefined`, `readVersion?: (bin: string, args: readonly string[], cwd: string) => Promise<string \|…`, `runInstall?: (cmd: string, args: readonly string[], cwd: string) => Promise<{ ok: bo…`, `install?: boolean`, `ci?: boolean`, `includeOptionalNextest?: boolean` | `doctor.ts:L40-L47` |
| export interface | `DoctorReport` | `ok: boolean`, `checks: DoctorCheck[]`, `next?: string` | `doctor.ts:L51-L55` |
| interface | `DafnyAsset` | readonly `asset: string`, readonly `sha256: string` | `doctor.ts:L61-L64` |
| type | `Manifest` | Partial<Record<"dependencies" \| "devDependencies" \| "optionalDependencies" \| "peerDependencies" \| "resolutions" \| "scri… | `doctor.ts:L348-L351` |
| interface | `LintProbe` | `file: string`, `config?: string`, `ignored?: string`, `rules?: Record<string, unknown>` — *Intent: What the probe reports of each file: the config file that judges it, ESLint's message when it lints none of it, and the severity of each rule that only the user may loosen.* | `doctor.ts:L693` |
| interface | `OwnFile` | `file: string`, `member: string` — *Intent: A source file of a workspace member that is the project's own code, and the member it is in.* | `doctor.ts:L762` |
| interface | `ActiveTargetContext` | readonly `targets: readonly TargetLang[]`, readonly `dirsByTarget: ReadonlyMap<TargetLang, readonly string[]>`, readonly `verifyModesByTarget: ReadonlyMap<TargetLang, ReadonlySet<VerifyStageMode>>`, readonly `hasWebOwner: boolean`, readonly `hasNodeProject: boolean`, readonly `pythonUsesTy: boolean`, readonly `pythonTypesModes: ReadonlySet<string>`, readonly `pythonNeedsTests: boolean`, readonly `rustAuditSkipped: boolean` | `doctor.ts:L884-L894` |
| interface | `ToolchainProbe` | readonly `name: string`, readonly `bin: string`, readonly `versionArgs: readonly string[]`, readonly `extraDirs: readonly string[]`, readonly `missingStatus: "warn" \| "fail"`, readonly `missingDetail: string`, readonly `overridePath?: string` | `doctor.ts:L1146-L1154` |

## Behaviors

### `cmdHint` (function)

- **Inputs:** `hasNode: boolean`, `args: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `hasNode ? vibestackCommand(args) : `vibestack ${args}``.

<details>
<summary>Details & Provenance (`doctor.ts:L49`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:49-49` (offsets `2138..2255`, hash `ca88ebc973f6`)

</details>

### `dafnyReleaseAsset` (function)

- **Contract (declared/inferred):** Returns `DafnyAsset`

**Execution sequence:**
1. Sets `key` to ``${process.platform}:${process.arch}``.
2. Sets `assets` to `{ "darwin:arm64": { asset: `dafny-${DAFNY_VERSION}-arm64-macos-13.zip`, sha256: "c9…`.
3. Sets `entry` to `assets[key]`.
4. **If** `!entry`:
   1. **Throws** `new Error(`no official Dafny ${DAFNY_VERSION} release asset for ${key}: run on …`.
5. Returns `entry`.

<details>
<summary>Details & Provenance (`doctor.ts:L66-L89`, status: explained)</summary>

- Raw return type: `DafnyAsset`
- Source span: `packages/vibestack/src/doctor.ts:66-89` (offsets `2519..3603`, hash `aa41358e8515`)

</details>

### `psSingleQuote` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``'${value.replaceAll("'", "''")}'``.

<details>
<summary>Details & Provenance (`doctor.ts:L91-L93`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:91-93` (offsets `3605..3699`, hash `4c0b1b672bc9`)

</details>

### `makeExecutable` (function)

- **Inputs:** `dir: string`, `binName: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `process.platform === "win32"`:
   1. Returns `void`.
2. Calls `fs.chmodSync(path.join(dir, binName), 0o755)`.
3. Stores as `z3Dir`: Calls `path.join(dir, "z3", "bin")`.
4. **If** `!fs.existsSync(z3Dir)`:
   1. Returns `void`.
5. **Loops (for-of)** over `const entry of fs.readdirSync(z3Dir)`:
   1. Stores as `file`: Calls `path.join(z3Dir, entry)`.
   2. **If** `fs.statSync(file).isFile()`:
      1. Calls `fs.chmodSync(file, 0o755)`.

<details>
<summary>Details & Provenance (`doctor.ts:L95-L104`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/doctor.ts:95-104` (offsets `3701..4094`, hash `b958a458784f`)

</details>

### `installDafny` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `{ asset, sha256: expectedHash }`: Calls `dafnyReleaseAsset()`.
2. Sets `url` to ``https://github.com/dafny-lang/dafny/releases/download/v${DAFNY_VERSION}/${asset}``.
3. Stores as `targetDir`: Calls `cachedDafnyDir()`.
4. Sets `binName` to `process.platform === "win32" ? "dafny.exe" : "dafny"`.
5. Stores as `targetBin`: Calls `path.join(targetDir, binName)`.
6. Calls `console.log(`downloading Dafny ${DAFNY_VERSION}, which the proof stage runs, from ${url…`.
7. Stores as `parent`: Calls `path.dirname(targetDir)`.
8. Calls `fs.mkdirSync(parent, { recursive: true })`.
9. Stores as `staging`: Calls `fs.mkdtempSync(path.join(parent, ".dafny-install-"))`.
10. Stores as `archive`: Calls `path.join(staging, asset)`.
11. Stores as `extracted`: Calls `path.join(staging, "out")`.
12. Sets `backupDir` to `undefined`.
13. **Ensures cleanup afterwards** around:
   1. Stores as `response`: Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })`.
   2. **If** `!response.ok`:
      1. **Throws** `new Error(`failed to download ${url}: HTTP ${response.status}`)`.
   3. Stores as `bytes`: Calls `Buffer.from(await response.arrayBuffer())`.
   4. Stores as `actualHash`: Calls `createHash("sha256").update(bytes).digest("hex")`.
   5. **If** `actualHash !== expectedHash`:
      1. **Throws** `new Error(`checksum mismatch for ${asset}: expected ${expectedHash}, got ${actu…`.
   6. Calls `fs.writeFileSync(archive, bytes)`.
   7. Calls `fs.mkdirSync(extracted, { recursive: true })`.
   8. Sets `unzip` to `process.platform === "win32" ? await exec("powershell", ["-NoProfile", "-Command", …`.
   9. **If** `unzip.status !== 0 || unzip.stopped`:
      1. **Throws** `new Error(`failed to extract ${asset}: ${unzip.stderr || unzip.stdout || unzip.…`.
   10. Calls `fs.rmSync(archive, { force: true })`.
   11. Stores as `inner`: Calls `path.join(extracted, "dafny")`.
   12. Sets `sourceDir` to `fs.existsSync(path.join(inner, binName)) ? inner : extracted`.
   13. Stores as `stagedBin`: Calls `path.join(sourceDir, binName)`.
   14. **If** `!fs.existsSync(stagedBin)`:
      1. **Throws** `new Error(`extracted ${asset} did not contain ${binName}`)`.
   15. Calls `makeExecutable(sourceDir, binName)`.
   16. Stores as `verify`: Awaits `exec(stagedBin, ["--version"], sourceDir)`.
   17. **If** `verify.status !== 0`:
      1. **Throws** `new Error(`extracted Dafny failed to run: ${verify.stderr || verify.stdout}`)`.
   18. **If** `fs.existsSync(targetDir)`:
      1. Mutates state: backupDir = `${targetDir}.bak-${process.pid}-${Date.now()}`.
      2. Calls `fs.renameSync(targetDir, backupDir)`.
   19. **Runs protected scope** with failure handling:
      1. Calls `fs.renameSync(sourceDir, targetDir)`.
      **On failure** (`error (error)`):
         1. **If** `backupDir && fs.existsSync(backupDir) && !fs.existsSync(targetDir)`:
            1. Calls `fs.renameSync(backupDir, targetDir)`.
            2. Mutates state: backupDir = undefined.
         2. **Throws** `error`.
   20. Returns `targetBin`.
   **Always afterwards (finally):**
      1. **If** `backupDir`:
         1. Calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
      2. Calls `fs.rmSync(staging, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`doctor.ts:L106-L164`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/doctor.ts:106-164` (offsets `4096..7059`, hash `b010b1de8b3a`)

</details>

### `installQuintEvaluator` (exported function)

- **Author intent (jsdoc):** Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share.
- **Inputs:** `{ version, file, sha256: expect…: Pick<PinnedEvaluator, "version" | "file"> & { s…`, `download: typeof fetch`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `asset` to `QUINT_EVALUATOR_ASSETS[`${process.platform}:${process.arch}`]`.
2. **If** `!asset`:
   1. **Throws** `new Error(`Quint publishes no evaluator for ${process.platform} ${process.arch}…`.
3. Sets `url` to ``${QUINT_RELEASES}/evaluator/${version}/${asset}``.
4. Stores as `target`: Calls `path.dirname(path.resolve(file))`.
5. Calls `console.log(`downloading Quint's evaluator ${version}, which simulation runs, from ${ur…`.
6. Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
7. Stores as `staging`: Calls `fs.mkdtempSync(path.join(path.dirname(target), ".evaluator-install-"))`.
8. Sets `backupDir` to `undefined`.
9. **Ensures cleanup afterwards** around:
   1. Stores as `response`: Awaits `download(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })`.
   2. **If** `!response.ok`:
      1. **Throws** `new Error(`failed to download ${url}: HTTP ${response.status}`)`.
   3. Stores as `bytes`: Calls `Buffer.from(await response.arrayBuffer())`.
   4. **If** `expectedSha256`:
      1. Stores as `actualHash`: Calls `createHash("sha256").update(bytes).digest("hex")`.
      2. **If** `actualHash !== expectedSha256.toLowerCase()`:
         1. **Throws** `new Error(`checksum mismatch for ${asset}: expected ${expectedSha256}, got ${ac…`.
   5. Stores as `archive`: Calls `path.join(staging, asset)`.
   6. Stores as `extracted`: Calls `path.join(staging, "out")`.
   7. Calls `fs.writeFileSync(archive, bytes)`.
   8. **If** `!asset.endsWith(".zip")`:
      1. Stores as `listing`: Awaits `exec("tar", ["-tzf", archive], staging)`.
      2. **If** `listing.status !== 0 || listing.stopped`:
         1. **Throws** `new Error(`failed to inspect ${asset}: ${listing.stderr || listing.stdout || li…`.
      3. **Loops (for-of)** over `const entry of listing.stdout.split(/\r?\n/).filter(Boolean)`:
         1. Stores as `normalized`: Calls `entry.replaceAll("\\", "/")`.
         2. **If** `normalized.startsWith("/") || normalized.split("/").includes("..")`:
            1. **Throws** `new Error(`refusing to extract unsafe archive entry ${entry} from ${asset}`)`.
   9. Calls `fs.mkdirSync(extracted)`.
   10. Sets `unpack` to `asset.endsWith(".zip") ? await exec("powershell", ["-NoProfile", "-Command", `Expan…`.
   11. **If** `unpack.status !== 0 || unpack.stopped`:
      1. **Throws** `new Error(`failed to extract ${asset}: ${unpack.stderr || unpack.stdout || unpa…`.
   12. Stores as `binary`: Calls `path.join(extracted, path.basename(file))`.
   13. Stores as `binStat`: Calls `fs.lstatSync(binary, { throwIfNoEntry: false })`.
   14. **If** `!binStat?.isFile()`:
      1. **Throws** `new Error(`${asset} did not contain regular file ${path.basename(file)}`)`.
   15. **If** `process.platform !== "win32"`:
      1. Calls `fs.chmodSync(binary, 0o755)`.
   16. **If** `fs.existsSync(target)`:
      1. Mutates state: backupDir = `${target}.bak-${process.pid}-${Date.now()}`.
      2. Calls `fs.renameSync(target, backupDir)`.
   17. **Runs protected scope** with failure handling:
      1. Calls `fs.renameSync(extracted, target)`.
      **On failure** (`error (error)`):
         1. **If** `backupDir && fs.existsSync(backupDir) && !fs.existsSync(target)`:
            1. Calls `fs.renameSync(backupDir, target)`.
            2. Mutates state: backupDir = undefined.
         2. **Throws** `error`.
   **Always afterwards (finally):**
      1. **If** `backupDir`:
         1. Calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
      2. Calls `fs.rmSync(staging, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`doctor.ts:L180-L243`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/doctor.ts:180-243` (offsets `7734..11152`, hash `599965e54897`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`doctor.ts:L247`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:247-247` (offsets `11259..11399`, hash `dab8b865f3b9`)

</details>

### `readOptional` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L249`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/doctor.ts:249-249` (offsets `11401..11518`, hash `dc13856b5d18`)

</details>

### `otherPackageManager` (exported function)

- **Author intent (jsdoc):** What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `workspace`: Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))`.
2. Sets `packages` to `workspace === undefined ? undefined : parsePnpmWorkspacePackages(workspace)`.
3. Stores as `problems`: Calls `[".", ...(packages ? workspaceMemberDirs(root) : [])].flatMap((dir) => OTHER_LOCKS.filt…`.
4. Sets `manifest` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"),….
   **On failure** (`any exception`):
      1. Mutates state: manifest = undefined.
6. **If** `isRecord(manifest)`:
   1. Sets `manager` to `manifest.packageManager`.
   2. Sets `[, name, version]` to `typeof manager === "string" ? /^([^@]*)(?:@(.*))?$/.exec(manager) ?? [] : []`.
   3. **If** `typeof manager === "string" && name !== "pnpm"`:
      1. Calls `problems.push(`package.json names ${manager} as its packageManager: the stack uses pnpm…`.
      **Otherwise:**
         1. **If** `typeof manager === "string" && !version`:
            1. Calls `problems.push("package.json names pnpm without a version as its packageManager, which p…`.
   4. Sets `engines` to `isRecord(manifest.devEngines) ? manifest.devEngines.packageManager : undefined`.
   5. Stores as `named`: Calls `(Array.isArray(engines) ? engines : [engines]).flatMap((entry) => isRecord(entry) && ty…`.
   6. **If** `named.length && !named.includes("pnpm")`:
      1. Calls `problems.push(`package.json devEngines names ${named.join(", ")} as its packageManager:…`.
   7. Sets `listed` to `Array.isArray(manifest.workspaces) ? manifest.workspaces : isRecord(manifest.worksp…`.
   8. **If** `listed.length && packages === undefined`:
      1. Calls `problems.push("package.json lists workspaces, which pnpm does not read: move them to pn…`.
7. Returns `problems.length ? problems.join("; ") : undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L256-L275`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/doctor.ts:256-275` (offsets `11819..13922`, hash `937168112477`)

</details>

### `catalogs` (function)

- **Author intent (jsdoc):** The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`.
- **Inputs:** `workspace: string`
- **Contract (declared/inferred):** Returns `Map<string, Map<string, string>>`

**Execution sequence:**
1. Sets `found` to `new Map<string, Map<string, string>>()`.
2. Sets `block` to `undefined`.
3. Sets `current` to `undefined`.
4. Sets `depth` to `0`.
5. **Loops (for-of)** over `const raw of workspace.split(/\r?\n/)`:
   1. Stores as `line`: Calls `raw.replace(/\s+#.*$/, "")`.
   2. **If** `!line.trim() || line.trimStart().startsWith("#")`:
      1. **[Opaque expression]** `continue;` (`doctor.ts:L300`).
   3. Sets `indent` to `line.length - line.trimStart().length`.
   4. Stores as `entry`: Calls `YAML_ENTRY.exec(line)`.
   5. Sets `value` to `entry && (entry[2] ?? entry[3] ?? entry[4])`.
   6. **If** `indent === 0`:
      1. Mutates state: block = line.startsWith("catalog:") ? "catalog" : line.startsWith("….
      2. Mutates state: current = block === "catalog" ? found.set("", found.get("") ?? new Ma….
      3. **[Opaque expression]** `continue;` (`doctor.ts:L307`).
   7. **If** `block === "catalogs" && entry && !value`:
      1. Mutates state: depth = indent.
      2. Sets `name` to `entry[1] === "default" ? "" : entry[1]!`.
      3. Mutates state: current = found.get(name) ?? new Map().
      4. Mutates state: Stores `name` → `current` in `found`.
      5. **[Opaque expression]** `continue;` (`doctor.ts:L309`).
   8. **If** `current && entry && value && (block === "catalog" || indent > depth)`:
      1. Mutates state: Stores `entry[1]!` → `value` in `current`.
6. Returns `found`.

<details>
<summary>Details & Provenance (`doctor.ts:L295-L313`, status: explained)</summary>

- Raw return type: `Map<string, Map<string, string>>`
- Source span: `packages/vibestack/src/doctor.ts:295-313` (offsets `15733..16874`, hash `667f0a1e9b38`)

</details>

### `workspaceOverrides` (function)

- **Author intent (jsdoc):** The entries of pnpm-workspace.yaml's top-level `overrides:` block.
- **Inputs:** `workspace: string`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. Sets `inside` to `false`.
3. **Loops (for-of)** over `const raw of workspace.split(/\r?\n/)`:
   1. Stores as `line`: Calls `raw.replace(/\s+#.*$/, "")`.
   2. **If** `!line.trim() || line.trimStart().startsWith("#")`:
      1. **[Opaque expression]** `continue;` (`doctor.ts:L321`).
   3. **If** `!/^\s/.test(line)`:
      1. Mutates state: inside = /^overrides:\s*$/.test(line).
      2. **[Opaque expression]** `continue;` (`doctor.ts:L322`).
   4. Sets `entry` to `inside ? YAML_ENTRY.exec(line) : undefined`.
   5. Sets `value` to `entry && (entry[2] ?? entry[3] ?? entry[4])`.
   6. **If** `entry && value`:
      1. Calls `found.push([entry[1]!, value])`.
4. Returns `found`.

<details>
<summary>Details & Provenance (`doctor.ts:L316-L328`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/doctor.ts:316-328` (offsets `16950..17524`, hash `73164c738bbd`)

</details>

### `highestMajor` (exported function)

- **Author intent (jsdoc):** The highest major version a dependency range allows; undefined when it is not a plain semver range or has no upper bound.
- **Inputs:** `range: string`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Stores as `spec`: Calls `range.replace(/^npm:(?:@[^/]+\/)?[^@]+@/, "")`.
2. **If** `/[:/]/.test(spec) || /^\s*(?:\*|x|latest|next)?\s*$/i.test(spec)`:
   1. Returns `undefined`.
3. Stores as `majors`: Calls `spec.split("||").map((branch) => { const bounds = branch.trim(); const hyphen = /^v?\d[…`.
4. Stores as `highest`: Calls `Math.max(...majors)`.
5. Returns `Number.isFinite(highest) ? highest : undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L331-L346`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/doctor.ts:331-346` (offsets `17655..18592`, hash `5cb92cc69937`)

</details>

### `stackProblems` (exported function)

- **Author intent (jsdoc):** What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `workspace` to `readOptional(path.join(root, "pnpm-workspace.yaml")) ?? ""`.
2. Stores as `catalog`: Calls `catalogs(workspace)`. *(callee intent: The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`.)*
3. Sets `versionOf` to `(name: string, range: string) => { const named = /^catalog:(.*)$/.exec(range)?.[1];…`.
4. Sets `tooOld` to `(real: string, version: string | undefined) => { const major = version === undefine…`.
5. Sets `realName` to `(name: string, range: string) => /^npm:((?:@[^/]+\/)?[^@]+)@/.exec(range)?.[1] ?? n…`.
6. Sets `shown` to `(name: string, real: string) => real === name ? name : `${name} (${real})``.
7. Sets `overrideName` to `(key: string) => /^(?:\*\*\/)*((?:@[^/@>]+\/)?[^@>/]+)$/.exec(key)?.[1]`.
8. Sets `forced` to `(where: string, entries: [string, string][]) => entries.flatMap(([key, value]) => {…`.
9. Sets `manifests` to `["package.json", ...workspaceMemberDirs(root).map((dir) => path.join(dir, "package.…`.
10. Returns `[...new Set(manifests.filter((file) => fs.existsSync(path.join(root, file))).flatMap((fil…`.

<details>
<summary>Details & Provenance (`doctor.ts:L358-L397`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/doctor.ts:358-397` (offsets `19249..22655`, hash `6480bf6568b7`)

</details>

### `omakase` (function)

- **Author intent (jsdoc):** Whether the project builds on the whole stack: `vibelang` mode, where a `typescript` or `specs-only` project brings its own runner and tools.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `loadConfig(root).mode === "vibelang"`.
   **On failure** (`any exception`):
      1. Returns `true`.

<details>
<summary>Details & Provenance (`doctor.ts:L400-L402`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:400-402` (offsets `22806..22927`, hash `1d79b0edaa94`)

</details>

### `checkStack` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `DoctorCheck`

**Execution sequence:**
1. Stores as `problems`: Calls `stackProblems(root)`. *(callee intent: What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml.)*
2. **If** `!problems.length`:
   1. Returns `{ name: "stack", status: "ok", detail: "no dependency replaces a part of the stack" }`.
3. Returns `{ name: "stack", status: omakase(root) ? "fail" : "warn", detail: problems.join("; ") }`.

<details>
<summary>Details & Provenance (`doctor.ts:L404-L408`, status: explained)</summary>

- Raw return type: `DoctorCheck`
- Source span: `packages/vibestack/src/doctor.ts:404-408` (offsets `22929..23242`, hash `faa338fdd206`)

</details>

### `checkPnpm` (exported function)

- **Inputs:** `root: string`, `required: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck>`

**Execution sequence:**
1. Stores as `other`: Calls `otherPackageManager(root)`. *(callee intent: What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read.)*
2. **If** `other`:
   1. Returns `{ name: "pnpm", status: omakase(root) ? "fail" : "warn", detail: other }`.
3. Stores as `pnpm`: Calls `onPath("pnpm")`.
4. **If** `!pnpm`:
   1. Returns `{ name: "pnpm", status: required ? "fail" : "warn", detail: required ? "pnpm not found on…`.
5. Stores as `res`: Awaits `exec(pnpm, ["--version"], root).catch(() => undefined)`.
6. **If** `!res || res.status !== 0`:
   1. Returns `{ name: "pnpm", status: required ? "fail" : "warn", detail: `pnpm at ${pnpm} failed to ru…`.
7. Returns `{ name: "pnpm", status: "ok", detail: `${res.stdout.trim()} (${pnpm})` }`.

<details>
<summary>Details & Provenance (`doctor.ts:L410-L426`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck>`
- Source span: `packages/vibestack/src/doctor.ts:410-426` (offsets `23244..24015`, hash `711697fe5302`)

</details>

### `checkDafny` (function)

- **Inputs:** `install: boolean`, `hasNode: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck>`

**Execution sequence:**
1. Stores as `dafny`: Calls `findDafny()`.
2. **If** `!dafny && install`:
   1. **Runs protected scope** with failure handling:
      1. Mutates state: dafny = await installDafny().
      **On failure** (`error (error)`):
         1. Returns `{ name: "dafny", status: "fail", detail: `install failed: ${(error as Error).message}` }`.
3. **If** `!dafny`:
   1. Returns `{ name: "dafny", status: "fail", detail: `Dafny 4.11 not found on PATH or in ${cachedDafn…`.
4. Stores as `checked`: Awaits `readDafnyVersionFast()`.
5. **If** `checked.problem`:
   1. Stores as `cachedDir`: Calls `cachedDafnyDir()`.
   2. Sets `cachedReal` to `fs.existsSync(cachedDir) ? fs.realpathSync(cachedDir) : cachedDir`.
   3. Sets `dafnyReal` to `fs.existsSync(dafny) ? fs.realpathSync(dafny) : dafny`.
   4. **If** `install && !dafnyReal.startsWith(cachedReal + path.sep)`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `installed`: Awaits `installDafny()`.
         2. Stores as `active`: Calls `findDafny()`.
         3. **If** `active && active !== installed`:
            1. Returns `{ name: "dafny", status: "warn", detail: `installed Dafny ${DAFNY_VERSION} at ${installed…`.
         4. Returns `{ name: "dafny", status: "ok", detail: `installed Dafny ${DAFNY_VERSION} at ${installed}`…`.
         **On failure** (`error (error)`):
            1. Returns `{ name: "dafny", status: "fail", detail: `install failed: ${(error as Error).message}` }`.
   5. Returns `{ name: "dafny", status: "fail", detail: checked.problem }`.
6. Returns `{ name: "dafny", status: "ok", detail: `${checked.version} (${dafny})` }`.

<details>
<summary>Details & Provenance (`doctor.ts:L428-L468`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck>`
- Source span: `packages/vibestack/src/doctor.ts:428-468` (offsets `24017..25714`, hash `9c26bbd321b3`)

</details>

### `checkSolver` (function)

- **Author intent (jsdoc):** The Z3 a proof runs (toolchain.ts, `solverCandidates`), and how to get the one bundled with the managed Dafny when it is another.
- **Inputs:** `hasNode: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck>`

**Execution sequence:**
1. Sets `managed` to `(fs.existsSync(cachedDafnyDir()) ? fs.realpathSync(cachedDafnyDir()) : cachedDafnyD…`.
2. Returns result of: Calls `resolveSolver().then( ({ path: chosen, version }) => ({ name: "z3", status: "ok", detai…`.

<details>
<summary>Details & Provenance (`doctor.ts:L471-L476`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck>`
- Source span: `packages/vibestack/src/doctor.ts:471-476` (offsets `25853..26418`, hash `965530fe76bf`)

</details>

### `checkQuint` (function)

- **Inputs:** `root: string`, `install: boolean`, `hasNode: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck>`

**Execution sequence:**
1. Stores as `quint`: Calls `findBin("quint", root)`.
2. **If** `!quint`:
   1. Returns `{ name: "quint", status: "fail", detail: hasNode ? "quint CLI not found; run pnpm install…`.
3. **If** `install && !evaluatorIdentity(root)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const pinned of pinnedEvaluators(root)?.pinned ?? []`:
         1. **If** `!fs.existsSync(pinned.file)`:
            1. Awaits `installQuintEvaluator(pinned)`. *(callee intent: Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share.)*
      **On failure** (`error (error)`):
         1. Returns `{ name: "quint", status: "fail", detail: `evaluator install failed: ${(error as Error).me…`.
4. **If** `!evaluatorIdentity(root)`:
   1. Returns `{ name: "quint", status: "warn", detail: `CLI found (${quint}), Rust evaluator missing: r…`.
5. Returns `{ name: "quint", status: "ok", detail: `CLI and Rust evaluator ready (${quint})` }`.

<details>
<summary>Details & Provenance (`doctor.ts:L478-L500`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck>`
- Source span: `packages/vibestack/src/doctor.ts:478-500` (offsets `26420..27494`, hash `953bd2d79f42`)

</details>

### `checkChromium` (function)

- **Inputs:** `root: string`, `install: boolean`, `hasNode: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck>`

**Execution sequence:**
1. Stores as `exe`: Awaits `resolveChromiumPath(root)`.
2. **If** `exe === undefined`:
   1. Returns `{ name: "chromium", status: "warn", detail: "Playwright not installed (optional unless ru…`.
3. **If** `install`:
   1. **Runs protected scope** with failure handling:
      1. **If** `!exe || !fs.existsSync(exe) || !(await checkChromiumReady("both", root))`:
         1. Awaits `installChromium("both", root)`.
         2. Mutates state: exe = await resolveChromiumPath(root).
      **On failure** (`error (error)`):
         1. Returns `{ name: "chromium", status: "fail", detail: `install failed: ${(error as Error).message}`…`.
4. **If** `exe && fs.existsSync(exe)`:
   1. Stores as `bothFiles`: Calls `chromiumVerificationFiles("both", exe, root)`.
   2. **If** `!bothFiles`:
      1. Returns `{ name: "chromium", status: "warn", detail: `Chromium found (${exe}), headless shell miss…`.
   3. Returns `{ name: "chromium", status: "ok", detail: exe }`.
5. Returns `{ name: "chromium", status: "warn", detail: `Chromium not installed (optional unless runn…`.

<details>
<summary>Details & Provenance (`doctor.ts:L502-L525`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck>`
- Source span: `packages/vibestack/src/doctor.ts:502-525` (offsets `27496..28693`, hash `3df6b45fd915`)

</details>

### `checkSkillLinks` (exported function)

- **Inputs:** `root: string`, `hasNode: boolean`
- **Contract (declared/inferred):** Returns `DoctorCheck`

**Execution sequence:**
1. Stores as `canonical`: Calls `path.join(root, ".agents/skills")`.
2. **If** `!fs.existsSync(canonical)`:
   1. Returns `{ name: "skills", status: "warn", detail: `.agents/skills not present (run \`${cmdHint(ha…`.
3. Sets `missing` to `[]`.
4. Sets `elsewhere` to `[]`.
5. **Loops (for-of)** over `const agent of GENERATED_AGENT_DIRECTORIES`:
   1. Stores as `dest`: Calls `path.join(root, agent, "skills")`.
   2. **If** `fs.lstatSync(dest, { throwIfNoEntry: false })`:
      1. **[Opaque expression]** `continue;` (`doctor.ts:L536`).
   3. Stores as `parent`: Calls `fs.lstatSync(path.join(root, agent), { throwIfNoEntry: false })`.
   4. **If** `!parent || parent.isDirectory()`:
      1. Calls `missing.push(`${agent}/skills`)`.
      2. **[Opaque expression]** `continue;` (`doctor.ts:L538`).
   5. Sets `target` to `parent.isSymbolicLink() ? (() => { try { return fs.realpathSync(path.join(root, age…`.
   6. Calls `elsewhere.push(target === undefined ? `${agent} is not a directory, so \`${cmdHint(hasN…`.
6. Sets `claude` to `fs.existsSync(path.join(root, "AGENTS.md")) ? claudeMdReads(root) : "reads"`.
7. **If** `claude === "absent"`:
   1. Calls `missing.push("CLAUDE.md")`.
8. **If** `missing.length || elsewhere.length`:
   1. Returns `{ name: "skills", status: "warn", detail: [...missing.length ? [`missing links: ${missing…`.
9. **If** `claude === "own" && holdsMarkedBlock(readOptional(path.join(root, "CLAUDE.md")))`:
   1. Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md is an older copy of AGENTS.md, so Cl…`.
10. **If** `claudeMdImportsOldBlock(root)`:
   1. Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md imports AGENTS.md but still holds an…`.
11. **If** `claude === "own"`:
   1. Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md neither links to nor imports AGENTS.…`.
12. **If** `claude === "elsewhere"`:
   1. Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md links to another file than AGENTS.md…`.
13. Returns `{ name: "skills", status: "ok", detail: `all ${GENERATED_AGENT_DIRECTORIES.length} agent …`.

<details>
<summary>Details & Provenance (`doctor.ts:L527-L562`, status: explained)</summary>

- Raw return type: `DoctorCheck`
- Source span: `packages/vibestack/src/doctor.ts:527-562` (offsets `28695..31739`, hash `b596181dc77f`)

</details>

### `checkManifest` (function)

- **Inputs:** `root: string`, `hasNode: boolean`
- **Contract (declared/inferred):** Returns `DoctorCheck`

**Execution sequence:**
1. Stores as `manifestFile`: Calls `path.join(root, ".agents/.vibestack-manifest.json")`.
2. **If** `!fs.existsSync(manifestFile)`:
   1. Returns `{ name: "manifest", status: "warn", detail: `.agents/.vibestack-manifest.json not present…`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(manifestFile, "utf8"))`.
   2. **If** `!parsed || typeof parsed !== "object" || !parsed.files || typeof parsed.files !…`:
      1. Returns `{ name: "manifest", status: "fail", detail: ".agents/.vibestack-manifest.json is malforme…`.
   3. Sets `modified` to `[]`.
   4. Sets `missing` to `[]`.
   5. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
   6. **Loops (for-of)** over `const [rel, expectedHash] of Object.entries(parsed.files)`:
      1. Stores as `normalized`: Calls `rel.replaceAll("\\", "/")`.
      2. Stores as `full`: Calls `path.resolve(resolvedRoot, rel)`.
      3. Stores as `relative`: Calls `path.relative(resolvedRoot, full)`.
      4. **If** `!normalized || normalized.startsWith("/") || relative.startsWith("..") || path.…`:
         1. Returns `{ name: "manifest", status: "fail", detail: `.agents/.vibestack-manifest.json contains un…`.
      5. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      6. **If** `!stat`:
         1. Calls `missing.push(rel)`.
         **Otherwise:**
            1. **If** `!stat.isFile()`:
               1. Calls `modified.push(rel)`.
               **Otherwise:**
                  1. Stores as `currentHash`: Calls `fileDigest(full)`.
                  2. **If** `currentHash !== expectedHash`:
                     1. Calls `modified.push(rel)`.
   7. **If** `missing.length`:
      1. Returns `{ name: "manifest", status: "warn", detail: `v${parsed.version ?? "?"}: ${missing.length}…`.
   8. **If** `modified.length`:
      1. Returns `{ name: "manifest", status: "ok", detail: `v${parsed.version ?? "?"}: ${Object.keys(parse…`.
   9. Returns `{ name: "manifest", status: "ok", detail: `v${parsed.version ?? "?"}: ${Object.keys(parse…`.
   **On failure** (`error (error)`):
      1. Returns `{ name: "manifest", status: "fail", detail: `.agents/.vibestack-manifest.json: ${(error a…`.

<details>
<summary>Details & Provenance (`doctor.ts:L564-L604`, status: explained)</summary>

- Raw return type: `DoctorCheck`
- Source span: `packages/vibestack/src/doctor.ts:564-604` (offsets `31741..34043`, hash `1b06b826c280`)

</details>

### `hasAlchemyProject` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dirs` to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
2. **If** `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`:
   1. Returns `true`.
3. **If** `fs.globSync("apps/*/alchemy.run.ts", { cwd: root }).length > 0`:
   1. Returns `true`.
4. Stores as `pkgPath`: Calls `path.join(root, "package.json")`.
5. **If** `!fs.existsSync(pkgPath)`:
   1. Returns `false`.
6. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
   2. Returns `Boolean(parsed.dependencies && "alchemy" in parsed.dependencies) || Boolean(parsed.devDep…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L606-L622`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:606-622` (offsets `34045..34823`, hash `b7427c72c3e5`)

</details>

### `hasCloudflareAlchemyProfile` (function)

- **Inputs:** `profilePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!fs.existsSync(profilePath)`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `fs.readFileSync(profilePath, "utf8")`.
   2. Stores as `parsed`: Calls `JSON.parse(raw)`.
   3. **If** `!parsed || typeof parsed !== "object"`:
      1. Returns `false`.
   4. Returns result of: Calls `/"cloudflare"/i.test(raw)`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L624-L634`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:624-634` (offsets `34825..35184`, hash `d46cc7d4fe0e`)

</details>

### `checkAlchemy` (exported function)

- **Inputs:** `root: string`, `env: Readonly<Record<string, string | undefined>>`
- **Contract (declared/inferred):** Returns `DoctorCheck | undefined`

**Execution sequence:**
1. **If** `!hasAlchemyProject(root)`:
   1. Returns `undefined`.
2. Sets `alchemyBin` to `findBin("alchemy", root) ?? onPath("alchemy")`.
3. **If** `!alchemyBin`:
   1. Returns `{ name: "alchemy", status: "warn", detail: "Alchemy project detected, but `alchemy` CLI i…`.
4. Stores as `hasEnvAuth`: Calls `Boolean(env.CLOUDFLARE_API_TOKEN || (env.CLOUDFLARE_API_KEY && env.CLOUDFLARE_EMAIL))`.
5. Stores as `profilePath`: Calls `path.join(os.homedir(), ".alchemy", "profiles.json")`.
6. Stores as `hasProfile`: Calls `hasCloudflareAlchemyProfile(profilePath)`.
7. **If** `hasEnvAuth`:
   1. Returns `{ name: "alchemy", status: "ok", detail: `CLI ready (${alchemyBin}), Cloudflare env auth …`.
8. **If** `hasProfile`:
   1. Returns `{ name: "alchemy", status: "ok", detail: `CLI ready (${alchemyBin}), profile found (${pro…`.
9. Returns `{ name: "alchemy", status: "warn", detail: `CLI ready (${alchemyBin}); local \`alchemy de…`.

<details>
<summary>Details & Provenance (`doctor.ts:L636-L660`, status: explained)</summary>

- Raw return type: `DoctorCheck | undefined`
- Source span: `packages/vibestack/src/doctor.ts:636-660` (offsets `35186..36380`, hash `c5a55ae1836f`)

</details>

### `checkWorktrees` (function)

- **Inputs:** `root: string`, `hasNode: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck | undefined>`

**Execution sequence:**
1. Stores as `stale`: Awaits `staleWorktrees(root).catch(() => undefined)`.
2. **If** `!stale`:
   1. Returns `undefined`.
3. Returns `stale.count ? { name: "worktrees", status: "warn", detail: `${stale.count} stale worktree…`.

<details>
<summary>Details & Provenance (`doctor.ts:L662-L668`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck | undefined>`
- Source span: `packages/vibestack/src/doctor.ts:662-668` (offsets `36382..36832`, hash `7653615342e0`)

</details>

### `checkWorktreeHook` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `DoctorCheck | undefined`

**Execution sequence:**
1. Stores as `hook`: Calls `worktreeHookStatus(root)`.
2. Returns `hook && { name: "worktree hook", status: hook.ok ? "ok" : "warn", detail: hook.detail }`.

<details>
<summary>Details & Provenance (`doctor.ts:L670-L673`, status: explained)</summary>

- Raw return type: `DoctorCheck | undefined`
- Source span: `packages/vibestack/src/doctor.ts:670-673` (offsets `36834..37042`, hash `88f881fe8a39`)

</details>

### `checkToolGuard` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `DoctorCheck | undefined`

**Execution sequence:**
1. Stores as `guard`: Calls `toolGuardStatus(root)`.
2. Returns `guard && { name: "tool guard", status: guard.ok ? "ok" : "warn", detail: guard.detail }`.

<details>
<summary>Details & Provenance (`doctor.ts:L675-L678`, status: explained)</summary>

- Raw return type: `DoctorCheck | undefined`
- Source span: `packages/vibestack/src/doctor.ts:675-678` (offsets `37044..37247`, hash `6d4fae7d7622`)

</details>

### `severityOf` (function)

- **Author intent (jsdoc):** A rule's severity as ESLint reads a setting: 0 off, 1 warn, 2 error.
- **Inputs:** `setting: unknown`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `level` to `Array.isArray(setting) ? setting[0] : setting`.
2. Returns `typeof level === "number" ? level : ({ off: 0, warn: 1, error: 2 } as Record<string, numb…`.

<details>
<summary>Details & Provenance (`doctor.ts:L727-L730`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/doctor.ts:727-730` (offsets `39967..40207`, hash `019e8b8ac167`)

</details>

### `unignoredUnder` (function)

- **Author intent (jsdoc):** The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead.
- **Inputs:** `root: string`, `dirs: string[]`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Sets `git` to `(args: string[]) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore",…`.
2. Sets `own` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Calls `git(["-C", root, "check-ignore", "-q", "."])`.
   2. Mutates state: own = false.
   **On failure** (`error (error)`):
      1. Mutates state: own = (error as { status?: unknown }).status === 1.
4. Sets `scratch` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. **If** `!own`:
      1. Mutates state: scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-lint-files….
      2. Calls `git(["init", "-q", "--bare", scratch])`.
   2. Sets `where` to `scratch ? ["--git-dir", scratch, "--work-tree", root, "-C", root] : ["-C", root]`.
   3. Returns result of: Calls `git([...where, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ..…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
   **Always afterwards (finally):**
      1. **If** `scratch`:
         1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`doctor.ts:L737-L759`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/doctor.ts:737-759` (offsets `40586..41549`, hash `2518c81a0ab8`)

</details>

### `ownSourceFiles` (function)

- **Author intent (jsdoc):** Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `OwnFile[]`

**Execution sequence:**
1. Stores as `members`: Calls `workspaceMemberDirs(root).filter((dir) => { const manifest = readOptional(path.join(roo…`.
2. **If** `members.length === 0`:
   1. Returns `[]`.
3. Sets `vibe` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Calls `createRequire(path.join(root, "package.json")).resolve("vibelang/eslint")`.
   2. Mutates state: vibe = true.
   **On failure** (`any exception`):
      1. Mutates state: vibe = false.
5. Sets `patterns` to `vibe ? [LINTED_SOURCE, VIBE_SOURCE] : [LINTED_SOURCE]`.
6. Stores as `innermost`: Calls `[...new Set(members)].sort((a, b) => b.length - a.length)`.
7. Sets `inside` to `(dir: string, file: string) => dir === "." || file.startsWith(`${dir}/`)`.
8. Stores as `listed`: Calls `unignoredUnder(root, members)`. *(callee intent: The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead.)*
9. Sets `byMember` to `new Map<string, string[]>()`.
10. **Loops (for-of)** over `const file of listed ?? innermost.flatMap((dir) => fs.globSync(…`:
   1. Stores as `member`: Calls `innermost.find((dir) => inside(dir, file))`.
   2. **If** `member === undefined`:
      1. **[Opaque expression]** `continue;` (`doctor.ts:L786`).
   3. Sets `files` to `byMember.get(member) ?? []`.
   4. Calls `files.push(member === "." ? file : file.slice(member.length + 1))`.
   5. Mutates state: Stores `member` → `files` in `byMember`.
11. Returns result of: Calls `[...new Set(members)].flatMap((member) => [...new Set(byMember.get(member) ?? [])] .fil…`.

<details>
<summary>Details & Provenance (`doctor.ts:L769-L794`, status: explained)</summary>

- Raw return type: `OwnFile[]`
- Source span: `packages/vibestack/src/doctor.ts:769-794` (offsets `42022..43742`, hash `75e51f7246fe`)

</details>

### `canonicalDir` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.realpathSync(dir)`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `path.resolve(dir)`.

<details>
<summary>Details & Provenance (`doctor.ts:L798-L800`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:798-800` (offsets `43899..44020`, hash `c18f9064690c`)

</details>

### `projectUsesEslint` (function)

- **Author intent (jsdoc):** Whether this project uses ESLint itself (an eslint.config.* in it or a package/catalog entry for eslint), rather than inheriting a parent directory's node_modules.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dirs` to `[".", ...workspaceMemberDirs(root)]`.
2. **If** `dirs.some((dir) => ESLINT_CONFIG_FILES.some((file) => fs.existsSync(path.join(r…`:
   1. Returns `true`.
3. Stores as `workspace`: Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))`.
4. **If** `workspace !== undefined && [...catalogs(workspace).values()].some((map) => map.…`:
   1. Returns `true`.
5. Stores as `manifest`: Calls `readOptional(path.join(root, "package.json"))`.
6. **If** `manifest !== undefined`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `pkg`: Calls `JSON.parse(manifest)`.
      2. **If** `"eslint" in (pkg.dependencies ?? {}) || "eslint" in (pkg.devDependencies ?? {})`:
         1. Returns `true`.
      **On failure** (`any exception`): handles via `undefined`.
7. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L803-L816`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:803-816` (offsets `44193..44917`, hash `c036ed117dc6`)

</details>

### `checkLint` (exported function)

- **Author intent (jsdoc):** Whether the project's ESLint config, as ESLint itself resolves it in the project's directory, lints all of each workspace member's own code with the rules vibestackConfig sets there at "error": the edit that loosens it has no previous value in the config, so only the result shows it. Files with the same problem are named together.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck | undefined>`

**Execution sequence:**
1. **If** `!projectUsesEslint(root)`:
   1. Returns `undefined`.
2. Sets `entry` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: entry = createRequire(path.join(root, "package.json")).resolve("esl….
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Stores as `own`: Calls `ownSourceFiles(root)`. *(callee intent: Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once.)*
5. Stores as `files`: Calls `own.map(({ file }) => file)`.
6. Sets `memberOf` to `new Map(own.map(({ file, member }) => [file, member]))`.
7. **If** `files.length === 0`:
   1. Returns `undefined`.
8. Sets `advice` to `"apply vibestackConfig from vibestack/eslint to all of the project's own code, igno…`.
9. Stores as `outcome`: Awaits `exec(process.execPath, ["--input-type=module", "-e", LINT_PROBE], root, process.env, JS…`.
10. Sets `probes` to `undefined`.
11. Stores as `answer`: Calls `outcome.stdout.lastIndexOf(PROBE_MARK)`.
12. **Runs protected scope** with failure handling:
   1. Mutates state: probes = answer === -1 ? [] : JSON.parse(outcome.stdout.slice(answer….
   **On failure** (`any exception`):
      1. Mutates state: probes = [].
13. **If** `outcome.status !== 0 || probes.length !== files.length`:
   1. Stores as `lines`: Calls `outcome.stderr.split("\n").map((line) => line.trim()).filter(Boolean)`.
   2. Stores as `thrown`: Calls `lines.find((line) => /^\w*Error\b.*?: /.test(line))?.replace(/^\w*Error\b.*?: /, "")`.
   3. **If** `outcome.status === 0 && thrown === undefined`:
      1. Stores as `said`: Calls `[...lines, ...outcome.stdout.slice(0, answer === -1 ? undefined : answer).split("\n").m…`.
      2. Returns `{ name: "lint", status: "fail", detail: `ESLint gave no answer for the project's files${s…`.
   4. Returns `{ name: "lint", status: "fail", detail: `ESLint cannot read the project's config: ${throw…`.
14. Sets `groups` to `new Map<string, { say: (list: string, many: boolean) => string; files: string[] }>()`.
15. Sets `add` to `(key: string, say: (list: string, many: boolean) => string, rel: string) => { const…`.
16. Stores as `realRoot`: Calls `canonicalDir(root)`.
17. Sets `outside` to `new Map<string, Set<string>>()`.
18. **Loops (for-of)** over `const probe of probes`:
   1. Stores as `rel`: Calls `path.relative(root, probe.file).split(path.sep).join("/")`.
   2. **If** `probe.config && path.relative(realRoot, canonicalDir(probe.config)).startsWith(…`:
      1. Calls `add("outside", (list, many) => `${list} ${many ? "have" : "has"} no ESLint config in th…`.
      2. **[Opaque expression]** `continue;` (`doctor.ts:L853`).
   3. Sets `where` to `probe.config ? path.relative(root, probe.config).split(path.sep).join("/") : "the E…`.
   4. **If** `probe.ignored !== undefined`:
      1. **If** `/no matching configuration/i.test(probe.ignored)`:
         1. Calls `add(`none ${where}`, (list, many) => `${list} ${many ? "match" : "matches"} no entry of…`.
         **Otherwise:**
            1. Calls `add(`ignored ${where}`, (list, many) => `${list} ${many ? "are" : "is"} ignored by ${wh…`.
      2. **[Opaque expression]** `continue;` (`doctor.ts:L859`).
   5. Sets `rules` to `probe.rules ?? {}`.
   6. Sets `byState` to `new Map<string, string[]>()`.
   7. **Loops (for-of)** over `const rule of new Set([...OWN_CODE_RULES, ...Object.keys(rules)…`:
      1. Sets `state` to `rule in rules ? ["off", "warn", ""][severityOf(rules[rule])] ?? "" : "not set"`.
      2. **If** `state`:
         1. Mutates state: Stores `state` → `[...byState.get(state) ?? [], rule]` in `byState`.
   8. Stores as `summary`: Calls `[...byState].map(([state, names]) => `${names.join(", ")} ${state}`).join(" and ")`.
   9. Sets `unset` to `byState.size === 1 ? byState.get("not set") : undefined`.
   10. **If** `unset && OWN_CODE_RULES.every((rule) => unset.includes(rule)) && probe.config &…`:
      1. Stores as `base`: Calls `path.relative(root, path.dirname(probe.config)).split(path.sep).join("/")`.
      2. Stores as `inner`: Calls `path.posix.relative(base, memberOf.get(probe.file) ?? path.posix.dirname(rel))`.
      3. Mutates state: Stores `where` → `(outside.get(where) ?? new Set()).add(`"${inner…` in `outside`.
      4. Calls `add(`own ${where}`, (list, many) => `${where} applies vibestackConfig but its own optio…`.
      **Otherwise:**
         1. **If** `summary`:
            1. Calls `add(`rules ${where} ${summary}`, (list) => `${where} lints ${list} with ${summary}`, re…`.
19. Stores as `problems`: Calls `[...groups.values()].map(({ say, files: named }) => say(named.length > 3 ? `${named.sli…`.
20. Stores as `widen`: Calls `[...outside].map(([where, globs]) => `add ${[...globs].join(", ")} to vibestackConfig's…`.
21. Sets `remedy` to `outside.size === 0 ? advice : [...groups.keys()].every((key) => key.startsWith("own…`.
22. Returns `problems.length ? { name: "lint", status: "fail", detail: `${problems.join("; ")}: ${reme…`.

<details>
<summary>Details & Provenance (`doctor.ts:L823-L882`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck | undefined>`
- Source span: `packages/vibestack/src/doctor.ts:823-882` (offsets `45269..50640`, hash `c6968a9da694`)

</details>

### `dirHasWebOrExploreEvidence` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `WEB_FILES.some((rel) => fs.existsSync(path.join(dir, rel)))`:
   1. Returns `true`.
2. Stores as `pkgFile`: Calls `path.join(dir, "package.json")`.
3. **If** `!fs.existsSync(pkgFile)`:
   1. Returns `false`.
4. **Runs protected scope** with failure handling:
   1. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
   2. Sets `deps` to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
   3. Returns result of: Calls `WEB_DEPS.some((name) => name in deps)`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L900-L914`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:900-914` (offsets `51495..52071`, hash `38b1d87b56fb`)

</details>

### `projectHasWebOrExploreEvidence` (function)

- **Inputs:** `root: string`, `candidateDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>([ ...candidateDirs, root, ...workspaceMemberDirs(root).map((rel) =>…`.
2. **Loops (for-of)** over `const dir of dirs`:
   1. **If** `dirHasWebOrExploreEvidence(dir)`:
      1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L916-L926`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:916-926` (offsets `52073..52415`, hash `5a9298b7e752`)

</details>

### `projectHasFileInDirs` (function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `rel: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const dir of new Set<string>([root, ...dirs])`:
   1. **If** `fs.existsSync(path.join(dir, rel))`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`doctor.ts:L928-L933`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:928-933` (offsets `52417..52644`, hash `7f0ad74d3178`)

</details>

### `projectUsesAnchor` (function)

- **Inputs:** `root: string`, `solanaDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dirs` to `[...new Set<string>([root, ...solanaDirs])]`.
2. **If** `!dirs.some((dir) => fs.existsSync(path.join(dir, "Anchor.toml")))`:
   1. Returns `false`.
3. Sets `cargoFiles` to `[]`.
4. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `direct`: Calls `path.join(dir, "Cargo.toml")`.
   2. **If** `fs.existsSync(direct)`:
      1. Calls `cargoFiles.push(direct)`.
   3. Stores as `programsDir`: Calls `path.join(dir, "programs")`.
   4. **If** `fs.existsSync(programsDir)`:
      1. **Runs protected scope** with failure handling:
         1. **Loops (for-of)** over `const entry of fs.readdirSync(programsDir, { withFileTypes: true…`:
            1. **If** `!entry.isDirectory()`:
               1. **[Opaque expression]** `continue;` (`doctor.ts:L946`).
            2. Stores as `nested`: Calls `path.join(programsDir, entry.name, "Cargo.toml")`.
            3. **If** `fs.existsSync(nested)`:
               1. Calls `cargoFiles.push(nested)`.
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue;` (`doctor.ts:L951`).
5. Returns result of: Calls `cargoFiles.some((file) => { try { return /\banchor-lang\b/.test(fs.readFileSync(file, "…`.

<details>
<summary>Details & Provenance (`doctor.ts:L935-L962`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:935-962` (offsets `52646..53637`, hash `f6b6f4d5ea03`)

</details>

### `readRawDefaultLang` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `TargetLang | undefined`

**Execution sequence:**
1. Stores as `configFile`: Calls `path.join(root, "vibestack.json")`.
2. **If** `!fs.existsSync(configFile)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))`.
   2. Returns `parsed?.defaults?.lang`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L964-L973`, status: explained)</summary>

- Raw return type: `TargetLang | undefined`
- Source span: `packages/vibestack/src/doctor.ts:964-973` (offsets `53639..54005`, hash `3da5e24d0661`)

</details>

### `readRawVerifyModes` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. Sets `modes` to `new Set<string>()`.
2. Stores as `configFile`: Calls `path.join(root, "vibestack.json")`.
3. **If** `!fs.existsSync(configFile)`:
   1. Returns `modes`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))`.
   2. Sets `add` to `(mode: unknown) => { if (typeof mode === "string" && mode && mode !== "none") modes…`.
   3. Calls `add(parsed?.stages?.verify)`.
   4. Calls `add(parsed?.defaults?.stages?.verify)`.
   5. **Loops (for-of)** over `const owner of Object.values(parsed?.spec?.owners ?? {})`:
      1. **If** `owner && typeof owner === "object"`:
         1. Calls `add(owner.verify)`.
         2. Calls `add(owner.stages?.verify)`.
   **On failure** (`any exception`):
      1. Returns `modes`.
5. Returns `modes`.

<details>
<summary>Details & Provenance (`doctor.ts:L975-L998`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/doctor.ts:975-998` (offsets `54007..54921`, hash `b4be39712e85`)

</details>

### `resolveActiveTargetContext` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ActiveTargetContext`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `hasPackageJson`: Calls `fs.existsSync(path.join(resolvedRoot, "package.json"))`.
3. Stores as `hasWorkspaceYaml`: Calls `fs.existsSync(path.join(resolvedRoot, "pnpm-workspace.yaml"))`.
4. Sets `config` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: config = loadConfig(resolvedRoot).
   **On failure** (`any exception`):
      1. Mutates state: config = undefined.
6. Sets `targetsSet` to `new Set<TargetLang>()`.
7. Sets `dirsByTarget` to `new Map<TargetLang, string[]>()`.
8. Sets `verifyModesByTarget` to `new Map<TargetLang, Set<VerifyStageMode>>()`.
9. Sets `addTarget` to `(lang: TargetLang, dir: string, verify: VerifyStageMode) => { targetsSet.add(lang);…`.
10. Sets `ownerConfigs` to `config ? Object.values(config.spec.ownerConfigs) : []`.
11. Stores as `rawDefaultLang`: Calls `readRawDefaultLang(resolvedRoot)`.
12. Sets `hasWebOwner` to `undefined`.
13. Sets `pythonUsesTy` to `false`.
14. Sets `pythonTypesModes` to `new Set<string>()`.
15. Sets `sawPythonOwner` to `false`.
16. Sets `pythonNeedsTests` to `false`.
17. Sets `sawRustOwner` to `false`.
18. Sets `sawRustAuditActive` to `false`.
19. Sets `recordPythonOwner` to `(typesMode: string | undefined, testsMode: string | undefined) => { sawPythonOwner …`.
20. Sets `recordRustAudit` to `(auditMode: string | undefined) => { sawRustOwner = true; if (auditMode !== "skip")…`.
21. **If** `ownerConfigs.length > 0`:
   1. **Loops (for-of)** over `const owner of ownerConfigs`:
      1. Sets `absDir` to `owner.dir ? path.join(resolvedRoot, owner.dir) : resolvedRoot`.
      2. **Loops (for-of)** over `const lang of owner.targets`:
         1. Calls `addTarget(lang, absDir, owner.stages.verify)`.
      3. **If** `owner.targets.includes("python")`:
         1. Calls `recordPythonOwner(owner.stages.types, owner.stages.tests)`.
      4. **If** `owner.targets.includes("rust") || owner.targets.includes("solana")`:
         1. Calls `recordRustAudit(owner.stages.audit)`.
   2. **If** `rawDefaultLang && !targetsSet.has(rawDefaultLang)`:
      1. Calls `addTarget(rawDefaultLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
   3. **If** `config?.rootOwner.targets.includes("python")`:
      1. Calls `recordPythonOwner(config.rootOwner.stages.types, config.rootOwner.stages.tests)`.
   4. **If** `config?.rootOwner.targets.includes("rust") || config?.rootOwner.targets.include…`:
      1. Calls `recordRustAudit(config.rootOwner.stages.audit)`.
   5. Sets `rootExploreActive` to `Boolean(config?.explore?.command || config?.explore?.url) && config?.rootOwner.stag…`.
   6. Mutates state: hasWebOwner = rootExploreActive || ownerConfigs.some((owner) => { if (own….
   **Otherwise:**
      1. Sets `rootLang` to `undefined`.
      2. **If** `rawDefaultLang`:
         1. Mutates state: rootLang = rawDefaultLang.
         **Otherwise:**
            1. **If** `config && (config.mode === "specs-only" || config.defaults.lang !== "vibelang")`:
               1. Mutates state: rootLang = config.defaults.lang.
               **Otherwise:**
                  1. **If** `!hasPackageJson`:
                     1. Mutates state: rootLang = detectOwnerLang(resolvedRoot) ?? config?.defaults.lang ?? "….
                     **Otherwise:**
                        1. Mutates state: rootLang = config?.defaults.lang ?? "vibelang".
      3. Calls `addTarget(rootLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
      4. **If** `rootLang === "python"`:
         1. Calls `recordPythonOwner(config?.rootOwner.stages.types, config?.rootOwner.stages.tests)`.
      5. **If** `rootLang === "rust" || rootLang === "solana"`:
         1. Calls `recordRustAudit(config?.rootOwner.stages.audit)`.
      6. Stores as `hasConfiguredExplore`: Calls `Boolean( config?.explore?.command || config?.explore?.url || config?.rootOwner.explore?…`.
      7. Sets `exploreSkipped` to `config?.rootOwner.stages.explore === "skip"`.
      8. Mutates state: hasWebOwner = !exploreSkipped && (hasConfiguredExplore || (WEB_LANGS.has(….
22. Sets `targets` to `[...targetsSet]`.
23. Sets `hasNodeProject` to `hasPackageJson || hasWorkspaceYaml || targets.some((lang) => WEB_LANGS.has(lang))`.
24. Returns `{ targets, dirsByTarget, verifyModesByTarget, hasWebOwner, hasNodeProject, pythonUsesTy, …`.

<details>
<summary>Details & Provenance (`doctor.ts:L1000-L1106`, status: explained)</summary>

- Raw return type: `ActiveTargetContext`
- Source span: `packages/vibestack/src/doctor.ts:1000-1106` (offsets `54923..59838`, hash `97e1db454b7e`)

</details>

### `projectNeedsChromium` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `resolveActiveTargetContext(root).hasWebOwner`.

<details>
<summary>Details & Provenance (`doctor.ts:L1108-L1110`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/doctor.ts:1108-1110` (offsets `59840..59958`, hash `56099c86a473`)

</details>

### `defaultFindBinary` (function)

- **Inputs:** `name: string`, `extraDirs: readonly string[]`, `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `fromProject`: Calls `findBin(name, root)`.
2. **If** `fromProject`:
   1. Returns `fromProject`.
3. Stores as `fromPath`: Calls `onPath(name)`.
4. **If** `fromPath`:
   1. Returns `fromPath`.
5. Sets `exeName` to `process.platform === "win32" && !name.endsWith(".exe") && !name.endsWith(".bat") ? …`.
6. **Loops (for-of)** over `const dir of extraDirs`:
   1. Stores as `candidate`: Calls `path.join(dir, exeName)`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      2. Returns `candidate`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`doctor.ts:L1124`).
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L1112-L1128`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/doctor.ts:1112-1128` (offsets `59960..60564`, hash `89ae6bbd4de9`)

</details>

### `defaultReadVersion` (function)

- **Inputs:** `bin: string`, `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `res`: Awaits `exec(bin, [...args], cwd).catch(() => undefined)`.
2. **If** `!res || res.status !== 0`:
   1. Returns `undefined`.
3. Stores as `line`: Calls ``${res.stdout}\n${res.stderr}`.trim().split(/\r?\n/).find((entry) => entry.trim().lengt…`.
4. Returns result of: Calls `line?.trim()`.

<details>
<summary>Details & Provenance (`doctor.ts:L1130-L1135`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/doctor.ts:1130-1135` (offsets `60566..60936`, hash `2c2154487c53`)

</details>

### `findGradleWrapper` (function)

- **Inputs:** `dirs: readonly string[]`, `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `wrapperName` to `process.platform === "win32" ? "gradlew.bat" : "gradlew"`.
2. **Loops (for-of)** over `const dir of [...dirs, root]`:
   1. Stores as `candidate`: Calls `path.join(dir, wrapperName)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`doctor.ts:L1137-L1144`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/doctor.ts:1137-1144` (offsets `60938..61273`, hash `f08be64299bd`)

</details>

### `buildTargetProbes` (function)

- **Inputs:** `root: string`, `ctx: ActiveTargetContext`, `findBinary: (name: string, extraDirs: readonly string[]) =>…`, `ci: boolean`
- **Contract (declared/inferred):** Returns `ToolchainProbe[]`

**Execution sequence:**
1. Stores as `{ cargoDirs, foundryDirs, pythonDirs }`: Calls `polyglotBinDirs(root, ctx)`.
2. Sets `probes` to `[]`.
3. Sets `seen` to `new Set<string>()`.
4. Sets `add` to `(probe: ToolchainProbe) => { if (seen.has(probe.name)) return; seen.add(probe.name)…`.
5. Sets `addRustVerifiers` to `(verifyModes: ReadonlySet<string> | undefined) => { if (verifyModes?.has("kani")) {…`.
6. **Loops (for-of)** over `const target of ctx.targets`:
   1. **If** `target === "rust"`:
      1. Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
      2. Calls `add({ name: "rustc", bin: "rustc", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
      3. Calls `addRustVerifiers(ctx.verifyModesByTarget.get("rust"))`.
      **Otherwise:**
         1. **If** `target === "python"`:
            1. Stores as `hasUv`: Calls `Boolean(findBinary("uv", pythonDirs))`.
            2. Sets `requirePyright` to `ctx.pythonTypesModes.has("pyright") || ctx.pythonTypesModes.size === 0`.
            3. Calls `add({ name: "uv", bin: "uv", versionArgs: ["--version"], extraDirs: pythonDirs, missing…`.
            4. Calls `add({ name: "python3", bin: "python3", versionArgs: ["--version"], extraDirs: pythonDir…`.
            5. Calls `add({ name: "ruff", bin: "ruff", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
            6. **If** `requirePyright`:
               1. Calls `add({ name: "pyright", bin: "pyright", versionArgs: ["--version"], extraDirs: pythonDir…`.
            7. **If** `ctx.pythonTypesModes.has("basedpyright")`:
               1. Calls `add({ name: "basedpyright", bin: "basedpyright", versionArgs: ["--version"], extraDirs:…`.
            8. **If** `ctx.pythonTypesModes.has("mypy")`:
               1. Calls `add({ name: "mypy", bin: "mypy", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
            9. Calls `add({ name: "pytest", bin: "pytest", versionArgs: ["--version"], extraDirs: pythonDirs,…`.
            10. **If** `ctx.verifyModesByTarget.get("python")?.has("crosshair")`:
               1. Calls `add({ name: "crosshair", bin: "crosshair", versionArgs: ["check", "--help"], extraDirs:…`.
            11. **If** `ctx.verifyModesByTarget.get("python")?.has("audit")`:
               1. Calls `add({ name: "pip-audit", bin: "pip-audit", versionArgs: ["--version"], extraDirs: pytho…`.
            **Otherwise:**
               1. **If** `target === "solidity"`:
                  1. Stores as `verifyModes`: Calls `ctx.verifyModesByTarget.get("solidity")`.
                  2. Calls `add({ name: "forge", bin: "forge", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
                  3. Calls `add({ name: "anvil", bin: "anvil", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
                  4. **If** `verifyModes?.has("halmos")`:
                     1. Calls `add({ name: "halmos", bin: "halmos", versionArgs: ["--version"], extraDirs: foundryDirs…`.
                  5. **If** `verifyModes?.has("kontrol")`:
                     1. Calls `add({ name: "kontrol", bin: "kontrol", versionArgs: ["--version"], extraDirs: foundryDi…`.
                  **Otherwise:**
                     1. **If** `target === "solana"`:
                        1. Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
                        2. Calls `add({ name: "solana", bin: "solana", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
                        3. Calls `add({ name: "cargo-build-sbf", bin: "cargo-build-sbf", versionArgs: ["--version"], extr…`.
                        4. **If** `projectUsesAnchor(root, ctx.dirsByTarget.get("solana") ?? [])`:
                           1. Calls `add({ name: "anchor", bin: "anchor", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
                        5. Calls `addRustVerifiers(ctx.verifyModesByTarget.get("solana"))`.
                        **Otherwise:**
                           1. **If** `target === "swift"`:
                              1. Calls `add({ name: "swift", bin: "swift", versionArgs: ["--version"], extraDirs: [], missingSt…`.
                              2. Calls `add({ name: "swiftc", bin: "swiftc", versionArgs: ["--version"], extraDirs: [], missing…`.
                              **Otherwise:**
                                 1. **If** `target === "kotlin"`:
                                    1. Stores as `wrapper`: Calls `findGradleWrapper(ctx.dirsByTarget.get("kotlin") ?? [], root)`.
                                    2. Calls `add({ name: "gradle", bin: "gradle", versionArgs: ["--version"], extraDirs: [], missing…`.
                                    3. Calls `add({ name: "java", bin: "java", versionArgs: ["-version"], extraDirs: [], missingStatu…`.
                                    4. Calls `add({ name: "kotlinc", bin: "kotlinc", versionArgs: ["-version"], extraDirs: [], missin…`.
7. Returns `probes`.

<details>
<summary>Details & Provenance (`doctor.ts:L1156-L1236`, status: explained)</summary>

- Raw return type: `ToolchainProbe[]`
- Source span: `packages/vibestack/src/doctor.ts:1156-1236` (offsets `61549..69109`, hash `f9162aee68eb`)

</details>

### `resolveToolchainEnv` (function)

- **Inputs:** `root: string`, `options: TargetToolchainCheckOptions`
- **Contract (declared/inferred):** Returns `{ resolvedRoot: any; ctx: ActiveTargetContext; findBinary: (name: string, extraDirs: readonly string[]) => string | undefined; readVersion: (bin: string, args: readonly string[], …`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Returns `{ resolvedRoot, ctx: resolveActiveTargetContext(resolvedRoot), findBinary: options.findBi…`.

<details>
<summary>Details & Provenance (`doctor.ts:L1238-L1246`, status: explained)</summary>

- Raw return type: `{ resolvedRoot: any; ctx: ActiveTargetContext; findBinary: (name: string, extraDirs: readonly string[]) => string | undefined; readVersion: (bin: string, args: readonly string[], …`
- Source span: `packages/vibestack/src/doctor.ts:1238-1246` (offsets `69111..69521`, hash `4212a76df69e`)

</details>

### `checkTargetToolchains` (exported function)

- **Inputs:** `root: string`, `options: TargetToolchainCheckOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck[]>`

**Execution sequence:**
1. Stores as `{ resolvedRoot, ctx, findBinary, readVe…`: Calls `resolveToolchainEnv(root, options)`.
2. Sets `ci` to `options.ci ?? Boolean(process.env.CI)`.
3. Stores as `probes`: Calls `buildTargetProbes(resolvedRoot, ctx, findBinary, ci)`.
4. Returns result of: **Runs concurrently**: `probes.map(async (probe): Promise<DoctorCheck> => { const f…`

<details>
<summary>Details & Provenance (`doctor.ts:L1248-L1270`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck[]>`
- Source span: `packages/vibestack/src/doctor.ts:1248-1270` (offsets `69523..70823`, hash `03c0255c1cb7`)

</details>

### `detectPythonWebFrameworks` (function)

- **Inputs:** `pyprojectText: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `new Set<string>()`.
2. **Loops (for-of)** over `const rawLine of pyprojectText.split(/\r?\n/)`:
   1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "")`.
   2. **Loops (for-of)** over `const fw of COMPETING_PYTHON_WEB_FRAMEWORKS`:
      1. **If** `new RegExp(`(?:["']\\s*|^\\s*)${fw}(?:\\s*\\[|\\s*[=<>!~;,"'\\s]|$)`, "i").test…`:
         1. Calls `found.add(fw)`.
3. Returns result of: Calls `[...found].sort()`.

<details>
<summary>Details & Provenance (`doctor.ts:L1285-L1296`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/doctor.ts:1285-1296` (offsets `71002..71434`, hash `53c8e42c95cc`)

</details>

### `venvBinDir` (function)

- **Inputs:** `baseDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(baseDir, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.

<details>
<summary>Details & Provenance (`doctor.ts:L1298-L1300`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:1298-1300` (offsets `71436..71572`, hash `be80124396f6`)

</details>

### `venvBinFile` (function)

- **Inputs:** `baseDir: string`, `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `exe` to `process.platform === "win32" && !name.endsWith(".exe") ? `${name}.exe` : name`.
2. Returns result of: Calls `path.join(venvBinDir(baseDir), exe)`.

<details>
<summary>Details & Provenance (`doctor.ts:L1302-L1305`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:1302-1305` (offsets `71574..71776`, hash `8492b4d59efd`)

</details>

### `polyglotBinDirs` (function)

- **Inputs:** `root: string`, `ctx: ActiveTargetContext`
- **Contract (declared/inferred):** Returns `{ readonly cargoDirs: readonly string[]; readonly foundryDirs: readonly string[]; readonly pythonDirs: readonly string[]; }`

**Execution sequence:**
1. Stores as `home`: Calls `os.homedir()`.
2. Returns `{ cargoDirs: [path.join(home, ".cargo", "bin"), path.join(home, ".local", "share", "solan…`.

<details>
<summary>Details & Provenance (`doctor.ts:L1307-L1323`, status: explained)</summary>

- Raw return type: `{ readonly cargoDirs: readonly string[]; readonly foundryDirs: readonly string[]; readonly pythonDirs: readonly string[]; }`
- Source span: `packages/vibestack/src/doctor.ts:1307-1323` (offsets `71778..72495`, hash `c9db68ab2118`)

</details>

### `defaultRunInstall` (function)

- **Inputs:** `cmd: string`, `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; output: string; }>`

**Execution sequence:**
1. Stores as `res`: Awaits `exec(cmd, [...args], cwd).catch((error: unknown) => ({ status: 1, stdout: "", stderr: e…`.
2. Returns `{ ok: res.status === 0 && !res.stopped, output: `${res.stdout}\n${res.stderr}`.trim(), }`.

<details>
<summary>Details & Provenance (`doctor.ts:L1325-L1336`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; output: string; }>`
- Source span: `packages/vibestack/src/doctor.ts:1325-1336` (offsets `72497..72940`, hash `ff495365da85`)

</details>

### `installPolyglotToolchains` (exported function)

- **Inputs:** `root: string`, `options: TargetToolchainCheckOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Stores as `{ resolvedRoot, ctx, findBinary, readVe…`: Calls `resolveToolchainEnv(root, options)`.
2. Sets `runInstall` to `options.runInstall ?? defaultRunInstall`.
3. Stores as `{ cargoDirs, foundryDirs, pythonDirs }`: Calls `polyglotBinDirs(resolvedRoot, ctx)`.
4. Sets `actions` to `[]`.
5. **If** `ctx.targets.includes("rust") || ctx.targets.includes("solana")`:
   1. Stores as `rustupBin`: Calls `findBinary("rustup", cargoDirs)`.
   2. Stores as `cargoBin`: Calls `findBinary("cargo", cargoDirs)`.
   3. **If** `rustupBin`:
      1. Stores as `hasClippy`: Calls `Boolean( findBinary("cargo-clippy", cargoDirs) || (cargoBin && await readVersion(cargoB…`.
      2. Stores as `hasRustfmt`: Calls `Boolean( findBinary("rustfmt", cargoDirs) || (cargoBin && await readVersion(cargoBin, […`.
      3. Sets `missingComponents` to `[ ...(!hasClippy ? ["clippy"] : []), ...(!hasRustfmt ? ["rustfmt"] : []), ]`.
      4. **If** `missingComponents.length`:
         1. Stores as `res`: Awaits `runInstall(rustupBin, ["component", "add", ...missingComponents], resolvedRoot)`.
         2. **If** `res.ok`:
            1. Calls `actions.push(`rustup component add ${missingComponents.join(" ")}`)`.
   4. **If** `cargoBin`:
      1. Sets `rustDirs` to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
      2. **If** `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml") && !findBi…`:
         1. Stores as `res`: Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-nextest"], resolvedRoot)`.
         2. **If** `res.ok`:
            1. Calls `actions.push("cargo install --locked cargo-nextest")`.
      3. Stores as `needsAudit`: Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…`.
      4. **If** `needsAudit && !findBinary("cargo-audit", cargoDirs)`:
         1. Stores as `res`: Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-audit"], resolvedRoot)`.
         2. **If** `res.ok`:
            1. Calls `actions.push("cargo install --locked cargo-audit")`.
      5. **If** `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml") && !ctx.rustAuditSkip…`:
         1. Stores as `res`: Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-deny"], resolvedRoot)`.
         2. **If** `res.ok`:
            1. Calls `actions.push("cargo install --locked cargo-deny")`.
      6. **If** `ctx.targets.includes("solana")`:
         1. Sets `solanaDirs` to `ctx.dirsByTarget.get("solana") ?? []`.
         2. Sets `needsTrident` to `projectHasFileInDirs(resolvedRoot, solanaDirs, "Trident.toml") || projectHasFileInD…`.
         3. **If** `needsTrident && !findBinary("trident", cargoDirs)`:
            1. Stores as `res`: Awaits `runInstall(cargoBin, ["install", "--locked", "trident-cli"], resolvedRoot)`.
            2. **If** `res.ok`:
               1. Calls `actions.push("cargo install --locked trident-cli")`.
6. **If** `ctx.targets.includes("python")`:
   1. Stores as `uvBin`: Calls `findBinary("uv", pythonDirs)`.
   2. **If** `uvBin`:
      1. Sets `activeTypecheckers` to `ctx.pythonTypesModes.size > 0 ? [...ctx.pythonTypesModes].filter((m) => m !== "skip…`.
      2. Stores as `pyOwners`: Calls `[...new Set([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])].sort()`.
      3. **Loops (for-of)** over `const dir of pyOwners`:
         1. **If** `!fs.existsSync(path.join(dir, "pyproject.toml"))`:
            1. **[Opaque expression]** `continue;` (`doctor.ts:L1403`).
         2. Sets `needsSync` to `!fs.existsSync(venvBinFile(dir, "pytest")) || !fs.existsSync(venvBinFile(dir, "ruff…`.
         3. **If** `needsSync`:
            1. Stores as `res`: Awaits `runInstall(uvBin, ["sync", "--dev"], dir)`.
            2. **If** `res.ok`:
               1. Calls `actions.push(`uv sync --dev (${path.relative(resolvedRoot, dir) || "."})`)`.
      4. Sets `installUvTool` to `async (binName: string, pkgName = binName) => { if (findBinary(binName, pythonDirs)…`.
      5. Awaits `installUvTool("ruff")`.
      6. **Loops (for-of)** over `const checker of activeTypecheckers`:
         1. **If** `checker === "pyright" || checker === "basedpyright" || checker === "ty" || chec…`:
            1. Awaits `installUvTool(checker)`.
      7. **If** `ctx.verifyModesByTarget.get("python")?.has("crosshair")`:
         1. Awaits `installUvTool("crosshair", "crosshair-tool")`.
      8. **If** `ctx.verifyModesByTarget.get("python")?.has("audit")`:
         1. Awaits `installUvTool("pip-audit")`.
7. **If** `ctx.targets.includes("solidity")`:
   1. **If** `!findBinary("forge", foundryDirs)`:
      1. Stores as `foundryupBin`: Calls `findBinary("foundryup", foundryDirs)`.
      2. **If** `foundryupBin`:
         1. Stores as `res`: Awaits `runInstall(foundryupBin, [], resolvedRoot)`.
         2. **If** `res.ok`:
            1. Calls `actions.push("foundryup")`.
   2. Stores as `uvBin`: Calls `findBinary("uv", [...pythonDirs, ...foundryDirs])`.
   3. Stores as `solVerify`: Calls `ctx.verifyModesByTarget.get("solidity")`.
   4. **If** `uvBin && solVerify?.has("halmos") && !findBinary("halmos", foundryDirs)`:
      1. Stores as `res`: Awaits `runInstall(uvBin, ["tool", "install", "halmos"], resolvedRoot)`.
      2. **If** `res.ok`:
         1. Calls `actions.push("uv tool install halmos")`.
   5. **If** `uvBin && (solVerify?.has("slither") || solVerify?.has("audit")) && !findBinary(…`:
      1. Stores as `res`: Awaits `runInstall(uvBin, ["tool", "install", "slither-analyzer"], resolvedRoot)`.
      2. **If** `res.ok`:
         1. Calls `actions.push("uv tool install slither-analyzer")`.
8. Returns `actions`.

<details>
<summary>Details & Provenance (`doctor.ts:L1338-L1453`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/doctor.ts:1338-1453` (offsets `72942..78682`, hash `4410b3aa1781`)

</details>

### `checkPolyglotToolchainExtras` (exported function)

- **Inputs:** `root: string`, `options: TargetToolchainCheckOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck[]>`

**Execution sequence:**
1. Stores as `{ resolvedRoot, ctx, findBinary, readVe…`: Calls `resolveToolchainEnv(root, options)`.
2. Stores as `{ cargoDirs, foundryDirs, pythonDirs }`: Calls `polyglotBinDirs(resolvedRoot, ctx)`.
3. Sets `checks` to `[]`.
4. Sets `probeOptional` to `async ( name: string, bin: string, extraDirs: readonly string[], missingDetail: str…`.
5. Stores as `rawVerifyModes`: Calls `readRawVerifyModes(resolvedRoot)`.
6. **If** `ctx.targets.includes("rust") || ctx.targets.includes("solana")`:
   1. Stores as `isRust`: Calls `ctx.targets.includes("rust")`.
   2. Stores as `cargoBin`: Calls `findBinary("cargo", cargoDirs)`.
   3. Stores as `clippyBin`: Calls `findBinary("cargo-clippy", cargoDirs)`.
   4. Sets `clippyVersion` to `cargoBin ? await readVersion(cargoBin, ["clippy", "--version"], resolvedRoot) : cli…`.
   5. Calls `checks.push(clippyVersion ? { name: "clippy", status: "ok", detail: `${clippyVersion} (…`.
   6. Stores as `rustfmtBin`: Calls `findBinary("rustfmt", cargoDirs)`.
   7. Sets `rustfmtVersion` to `cargoBin ? await readVersion(cargoBin, ["fmt", "--version"], resolvedRoot) : rustfm…`.
   8. Calls `checks.push(rustfmtVersion ? { name: "rustfmt", status: "ok", detail: `${rustfmtVersion…`.
   9. Sets `rustDirs` to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
   10. Stores as `hasAuditVerify`: Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…`.
   11. Stores as `hasNextestConfig`: Calls `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml")`.
   12. **If** `options.includeOptionalNextest !== false || hasNextestConfig`:
      1. Awaits `probeOptional("cargo-nextest", "cargo-nextest", cargoDirs, "cargo-nextest not found (op…`.
   13. Stores as `hasDenyToml`: Calls `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml")`.
   14. Sets `denyRequired` to `hasDenyToml && !ctx.rustAuditSkipped`.
   15. **If** `hasAuditVerify`:
      1. Awaits `probeOptional( "cargo-audit", "cargo-audit", cargoDirs, 'cargo-audit not found (require…`.
   16. **If** `hasAuditVerify || denyRequired`:
      1. Awaits `probeOptional( "cargo-deny", "cargo-deny", cargoDirs, denyRequired ? "deny.toml require…`.
7. **If** `ctx.targets.includes("solidity")`:
   1. Stores as `solVerify`: Calls `ctx.verifyModesByTarget.get("solidity")`.
   2. Sets `wantsAudit` to `solVerify?.has("audit") || rawVerifyModes.has("audit")`.
   3. **If** `solVerify?.has("slither") || rawVerifyModes.has("slither") || wantsAudit`:
      1. Awaits `probeOptional("slither", "slither", foundryDirs, 'slither not found (required when veri…`.
   4. **If** `solVerify?.has("aderyn") || rawVerifyModes.has("aderyn") || wantsAudit`:
      1. Awaits `probeOptional("aderyn", "aderyn", foundryDirs, 'aderyn not found (required when verify …`.
8. **If** `ctx.targets.includes("solana")`:
   1. Sets `solanaDirs` to `ctx.dirsByTarget.get("solana") ?? []`.
   2. **If** `rawVerifyModes.has("trident") || projectHasFileInDirs(resolvedRoot, solanaDirs,…`:
      1. Awaits `probeOptional("trident", "trident", cargoDirs, 'trident not found (install via `cargo i…`.
   3. **If** `projectHasFileInDirs(resolvedRoot, solanaDirs, "codama.json")`:
      1. Awaits `probeOptional("codama", "codama", cargoDirs, "codama CLI not found (install via `pnpm a…`.
9. **If** `ctx.targets.includes("swift")`:
   1. Sets `swiftDirs` to `ctx.dirsByTarget.get("swift") ?? []`.
   2. **If** `projectHasFileInDirs(resolvedRoot, swiftDirs, ".swiftlint.yml")`:
      1. Awaits `probeOptional("swiftlint", "swiftlint", [], "swiftlint not found (recommended when .swi…`.
   3. Awaits `probeOptional("swift-format", "swift-format", [], "swift-format not found (optional Swi…`.
10. **If** `ctx.targets.includes("kotlin")`:
   1. Sets `kotlinDirs` to `ctx.dirsByTarget.get("kotlin") ?? []`.
   2. **If** `projectHasFileInDirs(resolvedRoot, kotlinDirs, "detekt.yml")`:
      1. Awaits `probeOptional("detekt", "detekt", [], "detekt not found (recommended when detekt.yml is…`.
   3. Awaits `probeOptional("ktlint", "ktlint", [], "ktlint not found (optional Kotlin linter/formatt…`.
11. **If** `ctx.targets.includes("python")`:
   1. **If** `ctx.pythonUsesTy`:
      1. Awaits `probeOptional( "ty", "ty", pythonDirs, 'ty not found (required when stages.types="ty"; …`.
   2. Sets `pyDirs` to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
   3. **If** `projectHasFileInDirs(resolvedRoot, [...pyDirs], "gen/_vibestack.semgrep.yml")`:
      1. Awaits `probeOptional("semgrep", "semgrep", pythonDirs, "semgrep not found (optional Python sec…`.
   4. **Loops (for-of)** over `const dir of [...pyDirs].sort()`:
      1. Stores as `pyproject`: Calls `path.join(dir, "pyproject.toml")`.
      2. **If** `!fs.existsSync(pyproject)`:
         1. **[Opaque expression]** `continue;` (`doctor.ts:L1588`).
      3. Sets `text` to `undefined`.
      4. **Runs protected scope** with failure handling:
         1. Mutates state: text = fs.readFileSync(pyproject, "utf8").
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue;` (`doctor.ts:L1590`).
      5. Stores as `frameworks`: Calls `detectPythonWebFrameworks(text)`.
      6. **If** `frameworks.length >= 2`:
         1. Sets `rel` to `path.relative(resolvedRoot, pyproject).split(path.sep).join("/") || "pyproject.toml"`.
         2. Calls `checks.push({ name: "python-stack", status: "warn", detail: `${rel} mixes competing Pyt…`.
12. **If** `ctx.hasWebOwner && !ctx.hasNodeProject`:
   1. Stores as `bombadilBin`: Calls `findBinary("bombadil", [path.join(os.homedir(), ".local", "bin")])`.
   2. **If** `!bombadilBin`:
      1. Calls `checks.push({ name: "bombadil", status: "warn", detail: "bombadil binary not found on P…`.
13. Returns `checks`.

<details>
<summary>Details & Provenance (`doctor.ts:L1455-L1615`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck[]>`
- Source span: `packages/vibestack/src/doctor.ts:1455-1615` (offsets `78684..86287`, hash `0e2cb2ec25f4`)

</details>

### `checkPolyglotLintConfigs` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `DoctorCheck | undefined`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `ctx`: Calls `resolveActiveTargetContext(resolvedRoot)`.
3. Sets `problems` to `[]`.
4. **If** `ctx.targets.includes("python")`:
   1. Sets `pyDirs` to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
   2. **Loops (for-of)** over `const dir of [...pyDirs].sort()`:
      1. Stores as `pyrightPath`: Calls `path.join(dir, "pyrightconfig.json")`.
      2. **If** `fs.existsSync(pyrightPath)`:
         1. Stores as `rel`: Calls `path.relative(resolvedRoot, pyrightPath).split(path.sep).join("/")`.
         2. **Runs protected scope** with failure handling:
            1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pyrightPath, "utf8"))`.
            2. **If** `parsed.typeCheckingMode === "off" || parsed.typeCheckingMode === "basic"`:
               1. Calls `problems.push(`${rel} sets typeCheckingMode=${JSON.stringify(parsed.typeCheckingMode)} …`.
            3. **Loops (for-of)** over `const key of ["ignore", "exclude"] as const`:
               1. Sets `list` to `parsed[key]`.
               2. **If** `Array.isArray(list) && list.some((entry) => typeof entry === "string" && /^(?:\…`:
                  1. Calls `problems.push(`${rel} ${key}s gen/ from typechecking`)`.
            **On failure** (`any exception`):
               1. Calls `problems.push(`${rel} is not valid JSON`)`.
      3. Stores as `pyprojectPath`: Calls `path.join(dir, "pyproject.toml")`.
      4. **If** `fs.existsSync(pyprojectPath)`:
         1. Stores as `rel`: Calls `path.relative(resolvedRoot, pyprojectPath).split(path.sep).join("/")`.
         2. **Runs protected scope** with failure handling:
            1. Stores as `text`: Calls `fs.readFileSync(pyprojectPath, "utf8")`.
            2. **If** `/\[tool\.pyright\][\s\S]*?typeCheckingMode\s*=\s*["'](?:off|basic)["']/.test(te…`:
               1. Calls `problems.push(`${rel} lowers [tool.pyright] typeCheckingMode below "strict"`)`.
            **On failure** (`any exception`): handles via `undefined`.
5. **If** `ctx.targets.includes("rust") || ctx.targets.includes("solana")`:
   1. Sets `rustDirs` to `new Set<string>([...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get(…`.
   2. Sets `seen` to `new Set<string>()`.
   3. **Loops (for-of)** over `const dir of [...rustDirs].sort()`:
      1. **Loops (for-of)** over `const issue of auditCargoTomlLints(dir)`:
         1. Stores as `abs`: Calls `path.resolve(dir, issue.file)`.
         2. Sets `key` to ``${abs}:${issue.line}:${issue.message}``.
         3. **If** `seen.has(key)`:
            1. **[Opaque expression]** `continue;` (`doctor.ts:L1667`).
         4. Calls `seen.add(key)`.
         5. Stores as `rel`: Calls `path.relative(resolvedRoot, abs).split(path.sep).join("/")`.
         6. Calls `problems.push(`${rel}: ${issue.message}`)`.
6. **If** `problems.length === 0`:
   1. Returns `undefined`.
7. Returns `{ name: "polyglot-lint", status: "fail", detail: problems.join("; ") }`.

<details>
<summary>Details & Provenance (`doctor.ts:L1617-L1677`, status: explained)</summary>

- Raw return type: `DoctorCheck | undefined`
- Source span: `packages/vibestack/src/doctor.ts:1617-1677` (offsets `86289..89055`, hash `4b5aabb2b450`)

</details>

### `checkVibestackVersion` (exported function)

- **Inputs:** `root: string`, `options: { cacheFile?: string; env?: Readonly<Record<str…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorCheck | undefined>`

**Execution sequence:**
1. Sets `env` to `options.env ?? process.env`.
2. Stores as `info`: Calls `detectProjectVibestack(root)`.
3. **If** `info.mode === "authoring" || info.mode === "none" || !info.version`:
   1. Returns `undefined`.
4. **If** `info.isLocalLink && env.VIBESTACK_CHECK_VERSION !== "1" && !env.VIBESTACK_LATES…`:
   1. Returns `undefined`.
5. **If** `shouldSkipVersionCheck(env)`:
   1. Returns `{ name: "version", status: "ok", detail: `v${info.version} (freshness check skipped)` }`.
6. Sets `latest` to `env.VIBESTACK_LATEST_VERSION ? parseSemver(env.VIBESTACK_LATEST_VERSION)?.raw : awa…`.
7. **If** `!latest`:
   1. Returns `{ name: "version", status: "ok", detail: `v${info.version} (offline; could not reach GitH…`.
8. Stores as `drift`: Calls `classifyVersionDrift(info.version, latest, { movingLatestUrl: info.movingLatestUrl })`.
9. **If** `drift === "ok"`:
   1. Returns `{ name: "version", status: "ok", detail: `v${info.version} (latest)` }`.
10. **If** `drift === "major"`:
   1. Returns `{ name: "version", status: "warn", detail: formatVersionDiagnostic(drift, info, latest) }`.
11. Returns `{ name: "version", status: "warn", detail: formatVersionDiagnostic(drift, info, latest) }`.

<details>
<summary>Details & Provenance (`doctor.ts:L1679-L1704`, status: explained)</summary>

- Raw return type: `Promise<DoctorCheck | undefined>`
- Source span: `packages/vibestack/src/doctor.ts:1679-1704` (offsets `89057..90457`, hash `8e71fe6870ed`)

</details>

### `doctor` (exported function)

- **Inputs:** `root: string`, `options: DoctorOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DoctorReport>`

**Execution sequence:**
1. Stores as `nodeMajor`: Calls `Number(process.versions.node.split(".")[0])`.
2. Sets `nodeCheck` to `nodeMajor >= MIN_NODE ? { name: "node", status: "ok", detail: `v${process.versions.…`.
3. **Runs protected scope** with failure handling:
   1. Calls `loadConfig(root)`.
   **On failure** (`error (error)`):
      1. Sets `detail` to `error instanceof Error ? error.message : String(error)`.
      2. Stores as `command`: Calls `cmdHint(fs.existsSync(path.join(root, "package.json")), "doctor")`.
      3. Returns `{ ok: false, checks: [nodeCheck, { name: "configuration", status: "fail", detail }], next…`.
4. Stores as `targetCtx`: Calls `resolveActiveTargetContext(root)`.
5. Sets `hasNode` to `targetCtx.hasNodeProject`.
6. Sets `install` to `options.install ?? "none"`.
7. Sets `installDafny` to `install !== "none"`.
8. Sets `installAll` to `install === "all"`.
9. **If** `installAll`:
   1. Awaits `installPolyglotToolchains(root)`.
10. Stores as `[pnpmCheck, dafnyCheck, quintCheck, chr…`: **Runs concurrently**: `hasNode ? checkPnpm(root, true) : Promise.resolve(undefined)`, `checkDafny(installDafny, hasNode)`, `checkQuint(root, installAll, hasNode)`, `targetCtx.hasWebOwner ? checkChromium(root, installAll, has…`, `checkTargetToolchains(root)`, `checkPolyglotToolchainExtras(root, { includeOptionalNextest…`, `checkWorktrees(root, hasNode)`, `installDafny ? Promise.resolve(undefined) : checkSolver(has…`, `hasNode ? checkLint(root) : Promise.resolve(undefined)`, `checkVibestackVersion(root)`
11. Sets `solverCheck` to `initialSolverCheck ?? await checkSolver(hasNode)`.
12. Stores as `alchemyCheck`: Calls `checkAlchemy(root)`.
13. Stores as `hookCheck`: Calls `checkWorktreeHook(root)`.
14. Stores as `guardCheck`: Calls `checkToolGuard(root)`.
15. Stores as `polyglotLintCheck`: Calls `checkPolyglotLintConfigs(root)`.
16. Sets `checks` to `[ nodeCheck, ...(versionCheck ? [versionCheck] : []), ...(pnpmCheck ? [pnpmCheck] :…`.
17. Stores as `failed`: Calls `checks.find((c) => c.status === "fail")`.
18. Sets `recover` to `!installAll && [dafnyCheck, quintCheck, chromiumCheck].some((c) => c && c.status !=…`.
19. Sets `run` to `(args: string) => `\`${cmdHint(hasNode, args)}\```.
20. Sets `next` to `failed?.name === "node" || failed?.name === "pnpm" ? `repair ${failed.name} as show…`.
21. Returns `{ ok: !failed, checks, next }`.

<details>
<summary>Details & Provenance (`doctor.ts:L1706-L1781`, status: explained)</summary>

- Raw return type: `Promise<DoctorReport>`
- Source span: `packages/vibestack/src/doctor.ts:1706-1781` (offsets `90459..94089`, hash `6adf9c99c90c`)

</details>

### `formatDoctorReport` (exported function)

- **Inputs:** `report: DoctorReport`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `icon` to `{ ok: "✓", warn: "!", fail: "✗" }`.
2. Stores as `lines`: Calls `report.checks.map((c) => `${icon[c.status]} ${c.name.padEnd(10)} ${c.detail}`)`.
3. **If** `report.next`:
   1. Calls `lines.push("", `next: ${report.next}`)`.
4. Returns result of: Calls `lines.join("\n")`.

<details>
<summary>Details & Provenance (`doctor.ts:L1783-L1788`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/doctor.ts:1783-1788` (offsets `94091..94400`, hash `32ad86cd36d5`)

</details>
