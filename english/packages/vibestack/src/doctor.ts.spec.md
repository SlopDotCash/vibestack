# doctor.ts

*Source: [packages/vibestack/src/doctor.ts](../../../../packages/vibestack/src/doctor.ts) · TypeScript · rev `f544432ff32d`*

## Types & Contracts

- **`DoctorCheck`** *(interface)* — `name: string`, `status: "ok" | "warn" | "fail"`, `detail: string` · [doctor.ts:27–31](../../../../packages/vibestack/src/doctor.ts#L27-L31)
- **`DoctorInstall`** *(type)* — What `doctor` installs when it is missing: nothing, Dafny and its Z3 (`--install-dafny`), or every tool `pnpm check` runs (`--install`). ("none" | "dafny" | "all") · [doctor.ts:34](../../../../packages/vibestack/src/doctor.ts#L34)
- **`DoctorOptions`** *(interface)* — `install?: DoctorInstall` · [doctor.ts:36–38](../../../../packages/vibestack/src/doctor.ts#L36-L38)
- **`TargetToolchainCheckOptions`** *(interface)* — `findBinary?: (name: string, extraDirs: readonly string[]) => string | undefined`, `readVersion?: (bin: string, args: readonly string[], cwd: string) => Promise<string |…`, `runInstall?: (cmd: string, args: readonly string[], cwd: string) => Promise<{ ok: bo…`, `install?: boolean`, `ci?: boolean`, `includeOptionalNextest?: boolean` · [doctor.ts:40–47](../../../../packages/vibestack/src/doctor.ts#L40-L47)
- **`DoctorReport`** *(interface)* — `ok: boolean`, `checks: DoctorCheck[]`, `next?: string` · [doctor.ts:51–55](../../../../packages/vibestack/src/doctor.ts#L51-L55)
- **`DafnyAsset`** *(interface)* — readonly `asset: string`, readonly `sha256: string` · [doctor.ts:61–64](../../../../packages/vibestack/src/doctor.ts#L61-L64)
- **`Manifest`** *(type)* — Partial<Record<"dependencies" | "devDependencies" | "optionalDependencies" | "peerDependencies" | "resolutions" | "scripts", Record<string, string>>> & { peerD… · [doctor.ts:348–351](../../../../packages/vibestack/src/doctor.ts#L348-L351)
- **`LintProbe`** *(interface)* — What the probe reports of each file: the config file that judges it, ESLint's message when it lints none of it, and the severity of each rule that only the user may loosen. (`file: string`, `config?: string`, `ignored?: string`, `rules?: Record<string, unknown>`) · [doctor.ts:693](../../../../packages/vibestack/src/doctor.ts#L693)
- **`OwnFile`** *(interface)* — A source file of a workspace member that is the project's own code, and the member it is in. (`file: string`, `member: string`) · [doctor.ts:762](../../../../packages/vibestack/src/doctor.ts#L762)
- **`ActiveTargetContext`** *(interface)* — readonly `targets: readonly TargetLang[]`, readonly `dirsByTarget: ReadonlyMap<TargetLang, readonly string[]>`, readonly `verifyModesByTarget: ReadonlyMap<TargetLang, ReadonlySet<VerifyStageMode>>`, readonly `hasWebOwner: boolean`, readonly `hasNodeProject: boolean`, readonly `pythonUsesTy: boolean`, readonly `pythonTypesModes: ReadonlySet<string>`, readonly `pythonNeedsTests: boolean`, readonly `rustAuditSkipped: boolean` · [doctor.ts:884–894](../../../../packages/vibestack/src/doctor.ts#L884-L894)
- **`ToolchainProbe`** *(interface)* — readonly `name: string`, readonly `bin: string`, readonly `versionArgs: readonly string[]`, readonly `extraDirs: readonly string[]`, readonly `missingStatus: "warn" | "fail"`, readonly `missingDetail: string`, readonly `overridePath?: string` · [doctor.ts:1146–1154](../../../../packages/vibestack/src/doctor.ts#L1146-L1154)

## Behavior

### `cmdHint(hasNode, args)`

*Takes `hasNode` (`boolean`) and `args` (`string`); returns `string`.*

Returns `hasNode ? vibestackCommand(args) : `vibestack ${args}``.

*Source: [doctor.ts:49](../../../../packages/vibestack/src/doctor.ts#L49)*

### `dafnyReleaseAsset()`

*Returns `DafnyAsset`.*

- Sets `key` to ``${process.platform}:${process.arch}``.
- Sets `assets` to `{ "darwin:arm64": { asset: `dafny-${DAFNY_VERSION}-arm64-macos-13.zip`, sha256: "c9…`.
- Sets `entry` to `assets[key]`.
- Throws `Error` if `entry` is missing or false.
- Returns `entry`.

*Source: [doctor.ts:66–89](../../../../packages/vibestack/src/doctor.ts#L66-L89)*

### `psSingleQuote(value)`

*Takes `value` (`string`); returns `string`.*

Returns ``'${value.replaceAll("'", "''")}'``.

*Source: [doctor.ts:91–93](../../../../packages/vibestack/src/doctor.ts#L91-L93)*

### `makeExecutable(dir, binName)`

*Takes `dir` (`string`) and `binName` (`string`).*

- Returns if `process.platform` is "win32".
- Calls `fs.chmodSync(path.join(dir, binName), 0o755)`.
- Calls `path.join(dir, "z3", "bin")` (as `z3Dir`).
- Returns if `!fs.existsSync(z3Dir)`.
- **For each `entry` in `fs.readdirSync(z3Dir)`:**
  - Calls `path.join(z3Dir, entry)` (as `file`).
  - If `fs.statSync(file).isFile()`, calls `fs.chmodSync(file, 0o755)`.

*Source: [doctor.ts:95–104](../../../../packages/vibestack/src/doctor.ts#L95-L104)*

### `installDafny()`

*Asynchronously returns `Promise<string>`.*

- Calls `dafnyReleaseAsset()` (as `{ asset, sha256: expectedHash }`).
- Sets `url` to ``https://github.com/dafny-lang/dafny/releases/download/v${DAFNY_VERSION}/${asset}``.
- Calls `cachedDafnyDir()` (as `targetDir`).
- Sets `binName` to `"dafny.exe"` when `process.platform` is "win32", otherwise `"dafny"`.
- Calls `path.join(targetDir, binName)` (as `targetBin`).
- Calls `console.log(`downloading Dafny ${DAFNY_VERSION}, which the proof stage runs, from ${url…`.
- Calls `path.dirname(targetDir)` (as `parent`).
- Calls `fs.mkdirSync(parent, { recursive: true })`.
- Calls `fs.mkdtempSync(path.join(parent, ".dafny-install-"))` (as `staging`).
- Calls `path.join(staging, asset)` (as `archive`).
- Calls `path.join(staging, "out")` (as `extracted`).
- Sets `backupDir` to `undefined`.
- **Runs with guaranteed cleanup:**
  - Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })` (as `response`).
  - Throws `Error` if `response.ok` is missing or false.
  - Calls `Buffer.from(await response.arrayBuffer())` (as `bytes`).
  - Calls `createHash("sha256").update(bytes).digest("hex")` (as `actualHash`).
  - Throws `Error` if `actualHash` is not `expectedHash`.
  - Calls `fs.writeFileSync(archive, bytes)`.
  - Calls `fs.mkdirSync(extracted, { recursive: true })`.
  - Sets `unzip` to `process.platform === "win32" ? await exec("powershell", ["-NoProfile", "-Command", …`.
  - Throws `Error` if `unzip.status` is not `0` or `unzip.stopped`.
  - Calls `fs.rmSync(archive, { force: true })`.
  - Calls `path.join(extracted, "dafny")` (as `inner`).
  - Sets `sourceDir` to `inner` when `fs.existsSync(path.join(inner, binName))`, otherwise `extracted`.
  - Calls `path.join(sourceDir, binName)` (as `stagedBin`).
  - Throws `Error` if `!fs.existsSync(stagedBin)`.
  - Calls `makeExecutable(sourceDir, binName)`.
  - Awaits `exec(stagedBin, ["--version"], sourceDir)` (as `verify`).
  - Throws `Error` if `verify.status` is not `0`.
  - **If** `fs.existsSync(targetDir)`:
    - Updates `backupDir = `${targetDir}.bak-${process.pid}-${Date.now()}``.
    - Calls `fs.renameSync(targetDir, backupDir)`.
  - **Tries the following:**
    - Calls `fs.renameSync(sourceDir, targetDir)`.
    **If `error (error)` occurs:**
      - **If** `backupDir` and `fs.existsSync(backupDir)` and `!fs.existsSync(targetDir)`:
        - Calls `fs.renameSync(backupDir, targetDir)`.
        - Updates `backupDir = undefined`.
      - Throws `error`.
  - Returns `targetBin`.
  **Always afterwards:**
    - If `backupDir`, calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.

*Source: [doctor.ts:106–164](../../../../packages/vibestack/src/doctor.ts#L106-L164)*

### `installQuintEvaluator(version, file, expectedSha256, download?)`

Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share.

*Accepts props `version`, `file`, `expectedSha256`, and optional `download` (`typeof fetch`).*

- Sets `asset` to `QUINT_EVALUATOR_ASSETS[`${process.platform}:${process.arch}`]`.
- Throws `Error` if `asset` is missing or false.
- Sets `url` to ``${QUINT_RELEASES}/evaluator/${version}/${asset}``.
- Calls `path.dirname(path.resolve(file))` (as `target`).
- Calls `console.log(`downloading Quint's evaluator ${version}, which simulation runs, from ${ur…`.
- Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
- Calls `fs.mkdtempSync(path.join(path.dirname(target), ".evaluator-install-"))` (as `staging`).
- Sets `backupDir` to `undefined`.
- **Runs with guaranteed cleanup:**
  - Awaits `download(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })` (as `response`).
  - Throws `Error` if `response.ok` is missing or false.
  - Calls `Buffer.from(await response.arrayBuffer())` (as `bytes`).
  - **If** `expectedSha256`:
    - Calls `createHash("sha256").update(bytes).digest("hex")` (as `actualHash`).
    - Throws `Error` if `actualHash` is not `expectedSha256.toLowerCase()`.
  - Calls `path.join(staging, asset)` (as `archive`).
  - Calls `path.join(staging, "out")` (as `extracted`).
  - Calls `fs.writeFileSync(archive, bytes)`.
  - **If** `asset` does not end with `".zip"`:
    - Awaits `exec("tar", ["-tzf", archive], staging)` (as `listing`).
    - Throws `Error` if `listing.status` is not `0` or `listing.stopped`.
    - **For each `entry` in `listing.stdout.split(/\r?\n/).filter(Boolean)`:**
      - Calls `entry.replaceAll("\\", "/")` (as `normalized`).
      - Throws `Error` if `normalized` starts with `"/"` or `normalized.split("/").includes("..")`.
  - Calls `fs.mkdirSync(extracted)`.
  - Sets `unpack` to `asset.endsWith(".zip") ? await exec("powershell", ["-NoProfile", "-Command", `Expan…`.
  - Throws `Error` if `unpack.status` is not `0` or `unpack.stopped`.
  - Calls `path.join(extracted, path.basename(file))` (as `binary`).
  - Calls `fs.lstatSync(binary, { throwIfNoEntry: false })` (as `binStat`).
  - Throws `Error` if `!binStat?.isFile()`.
  - If `process.platform` is not "win32", calls `fs.chmodSync(binary, 0o755)`.
  - **If** `fs.existsSync(target)`:
    - Updates `backupDir = `${target}.bak-${process.pid}-${Date.now()}``.
    - Calls `fs.renameSync(target, backupDir)`.
  - **Tries the following:**
    - Calls `fs.renameSync(extracted, target)`.
    **If `error (error)` occurs:**
      - **If** `backupDir` and `fs.existsSync(backupDir)` and `!fs.existsSync(target)`:
        - Calls `fs.renameSync(backupDir, target)`.
        - Updates `backupDir = undefined`.
      - Throws `error`.
  **Always afterwards:**
    - If `backupDir`, calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.

*Source: [doctor.ts:180–243](../../../../packages/vibestack/src/doctor.ts#L180-L243)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [doctor.ts:247](../../../../packages/vibestack/src/doctor.ts#L247)*

### `readOptional(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.

*Source: [doctor.ts:249](../../../../packages/vibestack/src/doctor.ts#L249)*

### `otherPackageManager(root)`

What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read.

*Takes `root` (`string`); returns `string | undefined`.*

- Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))` (as `workspace`).
- Sets `packages` to `undefined` when `workspace` is missing, otherwise `parsePnpmWorkspacePackages(workspace)`.
- Calls `[".", ...(packages ? workspaceMemberDirs(root) : [])].flatMap((dir) => OTHER_LOCKS.filt…` (as `problems`).
- Sets `manifest` to `undefined`.
- Tries to updates `manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"),…`; if that fails, updates `manifest = undefined`.
- **If** `isRecord(manifest)`:
  - Sets `manager` to `manifest.packageManager`.
  - Sets `[, name, version]` to `typeof manager === "string" ? /^([^@]*)(?:@(.*))?$/.exec(manager) ?? [] : []`.
  - **If** `manager` is a string and `name` is not "pnpm":
    - Appends ``package.json names ${manager} as its packageManager: the s…` to `problems`.
  - **Otherwise:**
    - If `manager` is a string and `version` is missing or false, appends `"package.json names pnpm without a version as its packageMa…` to `problems`.
  - Sets `engines` to `manifest.devEngines.packageManager` when `isRecord(manifest.devEngines)`, otherwise `undefined`.
  - Calls `(Array.isArray(engines) ? engines : [engines]).flatMap((entry) => isRecord(entry) && ty…` (as `named`).
  - If `named.length` and `!named.includes("pnpm")`, appends ``package.json devEngines names ${named.join(", ")} as its p…` to `problems`.
  - Sets `listed` to `manifest.workspaces` when `Array.isArray(manifest.workspaces)`, otherwise `isRecord(manifest.worksp…`.
  - If `listed.length` and `packages` is missing, appends `"package.json lists workspaces, which pnpm does not read: m…` to `problems`.
- Returns `problems.length ? problems.join("; ") : undefined`.

*Source: [doctor.ts:256–275](../../../../packages/vibestack/src/doctor.ts#L256-L275)*

### `catalogs(workspace)`

The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`.

*Takes `workspace` (`string`); returns `Map<string, Map<string, string>>`.*

- Sets `found` to `new Map<string, Map<string, string>>()`.
- Sets `block` to `undefined`.
- Sets `current` to `undefined`.
- Sets `depth` to `0`.
- **For each `raw` in `workspace.split(/\r?\n/)`:**
  - Calls `raw.replace(/\s+#.*$/, "")` (as `line`).
  - If `!line.trim()` or `line.trimStart().startsWith("#")`, skips to the next iteration.
  - Sets `indent` to `line.length - line.trimStart().length`.
  - Calls `YAML_ENTRY.exec(line)` (as `entry`).
  - Sets `value` to `entry && (entry[2] ?? entry[3] ?? entry[4])`.
  - **If** `indent` is `0`:
    - Updates `block = line.startsWith("catalog:") ? "catalog" : line.startsWith("…`.
    - Updates `current = block === "catalog" ? found.set("", found.get("") ?? new Ma…`.
    - Skips to the next iteration.
  - **If** `block` is "catalogs" and `entry` and `value` is missing or false:
    - Updates `depth = indent`.
    - Sets `name` to `""` when `entry[1]` is "default", otherwise `entry[1]!`.
    - Updates `current = found.get(name) ?? new Map()`.
    - Saves `name` in `found`.
    - Skips to the next iteration.
  - If `current` and `entry` and `value` and `block` is "catalog" or `indent` exceeds `depth`, saves `entry[1]!` in `current`.
- Returns `found`.

*Source: [doctor.ts:295–313](../../../../packages/vibestack/src/doctor.ts#L295-L313)*

### `workspaceOverrides(workspace)`

The entries of pnpm-workspace.yaml's top-level `overrides:` block.

*Takes `workspace` (`string`); returns `[string, string][]`.*

- Sets `found` to `[]`.
- Sets `inside` to `false`.
- **For each `raw` in `workspace.split(/\r?\n/)`:**
  - Calls `raw.replace(/\s+#.*$/, "")` (as `line`).
  - If `!line.trim()` or `line.trimStart().startsWith("#")`, skips to the next iteration.
  - **If** `!/^\s/.test(line)`:
    - Updates `inside = /^overrides:\s*$/.test(line)`.
    - Skips to the next iteration.
  - Sets `entry` to `YAML_ENTRY.exec(line)` when `inside`, otherwise `undefined`.
  - Sets `value` to `entry && (entry[2] ?? entry[3] ?? entry[4])`.
  - If `entry` and `value`, appends `[entry[1]!, value]` to `found`.
- Returns `found`.

*Source: [doctor.ts:316–328](../../../../packages/vibestack/src/doctor.ts#L316-L328)*

### `highestMajor(range)`

The highest major version a dependency range allows; undefined when it is not a plain semver range or has no upper bound.

*Takes `range` (`string`); returns `number | undefined`.*

- Calls `range.replace(/^npm:(?:@[^/]+\/)?[^@]+@/, "")` (as `spec`).
- Returns `undefined` if `/[:/]/.test(spec)` or `/^\s*(?:\*|x|latest|next)?\s*$/i.test(spec)`.
- Calls `spec.split("||").map((branch) => { const bounds = branch.trim(); const hyphen = /^v?\d[…` (as `majors`).
- Calls `Math.max(...majors)` (as `highest`).
- Returns `Number.isFinite(highest) ? highest : undefined`.

*Source: [doctor.ts:331–346](../../../../packages/vibestack/src/doctor.ts#L331-L346)*

### `stackProblems(root)`

What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml.

*Takes `root` (`string`); returns `string[]`.*

- Sets `workspace` to `readOptional(path.join(root, "pnpm-workspace.yaml")) ?? ""`.
- Calls `catalogs(workspace)` — The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`. (as `catalog`).
- Sets `versionOf` to `(name: string, range: string) => { const named = /^catalog:(.*)$/.exec(range)?.[1];…`.
- Sets `tooOld` to `(real: string, version: string | undefined) => { const major = version === undefine…`.
- Sets `realName` to `(name: string, range: string) => /^npm:((?:@[^/]+\/)?[^@]+)@/.exec(range)?.[1] ?? n…`.
- Sets `shown` to `name` when `(name: string, real: string) => real === name`, otherwise ``${name} (${real})``.
- Sets `overrideName` to `(key: string) => /^(?:\*\*\/)*((?:@[^/@>]+\/)?[^@>/]+)$/.exec(key)?.[1]`.
- Sets `forced` to `(where: string, entries: [string, string][]) => entries.flatMap(([key, value]) => {…`.
- Sets `manifests` to `["package.json", ...workspaceMemberDirs(root).map((dir) => path.join(dir, "package.…`.
- Returns `[...new Set(manifests.filter((file) => fs.existsSync(path.join(root, file))).flatMap((fil…`.

*Source: [doctor.ts:358–397](../../../../packages/vibestack/src/doctor.ts#L358-L397)*

### `omakase(root)`

Whether the project builds on the whole stack: `vibelang` mode, where a `typescript` or `specs-only` project brings its own runner and tools.

*Takes `root` (`string`); returns `boolean`.*

- Tries to returns `loadConfig(root).mode === "vibelang"`; if that fails, returns `true`.

*Source: [doctor.ts:400–402](../../../../packages/vibestack/src/doctor.ts#L400-L402)*

### `checkStack(root)`

*Takes `root` (`string`); returns `DoctorCheck`.*

Calls `stackProblems(root)` — What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml. (as `problems`), returns `{ name: "stack", status: "ok", detail: "no dependency replaces a part of the stack" }` if `problems.length` is missing or false, and returns `{ name: "stack", status: omakase(root) ? "fail" : "warn", detail: problems.join("; ") }`.

*Source: [doctor.ts:404–408](../../../../packages/vibestack/src/doctor.ts#L404-L408)*

### `checkPnpm(root, required?)`

*Takes `root` (`string`) and optional `required` (`boolean`); asynchronously returns `Promise<DoctorCheck>`.*

- Calls `otherPackageManager(root)` — What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read. (as `other`).
- Returns `{ name: "pnpm", status: omakase(root) ? "fail" : "warn", detail: other }` if `other`.
- Calls `onPath("pnpm")` (as `pnpm`).
- Returns `{ name: "pnpm", status: required ? "fail" : "warn", detail: required ? "pnpm not found on…` if `pnpm` is missing or false.
- Awaits `exec(pnpm, ["--version"], root).catch(() => undefined)` (as `res`).
- Returns `{ name: "pnpm", status: required ? "fail" : "warn", detail: `pnpm at ${pnpm} failed to ru…` if `res` is missing or false or `res.status` is not `0`.
- Returns `{ name: "pnpm", status: "ok", detail: `${res.stdout.trim()} (${pnpm})` }`.

*Source: [doctor.ts:410–426](../../../../packages/vibestack/src/doctor.ts#L410-L426)*

### `checkDafny(install, hasNode)`

*Takes `install` (`boolean`) and `hasNode` (`boolean`); asynchronously returns `Promise<DoctorCheck>`.*

- Calls `findDafny()` (as `dafny`).
- **If** `dafny` is missing or false and `install`:
  - Tries to updates `dafny = await installDafny()`; if that fails, returns `{ name: "dafny", status: "fail", detail: `install failed: ${(error as Error).message}` }`.
- Returns `{ name: "dafny", status: "fail", detail: `Dafny 4.11 not found on PATH or in ${cachedDafn…` if `dafny` is missing or false.
- Awaits `readDafnyVersionFast()` (as `checked`).
- **If** `checked.problem`:
  - Calls `cachedDafnyDir()` (as `cachedDir`).
  - Sets `cachedReal` to `fs.realpathSync(cachedDir)` when `fs.existsSync(cachedDir)`, otherwise `cachedDir`.
  - Sets `dafnyReal` to `fs.realpathSync(dafny)` when `fs.existsSync(dafny)`, otherwise `dafny`.
  - **If** `install` and `dafnyReal` does not start with `cachedReal + path.sep`:
    - **Tries the following:**
      - Awaits `installDafny()` (as `installed`).
      - Calls `findDafny()` (as `active`).
      - Returns `{ name: "dafny", status: "warn", detail: `installed Dafny ${DAFNY_VERSION} at ${installed…` if `active` and `active` is not `installed`.
      - Returns `{ name: "dafny", status: "ok", detail: `installed Dafny ${DAFNY_VERSION} at ${installed}`…`.
      **If `error (error)` occurs:**
        - Returns `{ name: "dafny", status: "fail", detail: `install failed: ${(error as Error).message}` }`.
  - Returns `{ name: "dafny", status: "fail", detail: checked.problem }`.
- Returns `{ name: "dafny", status: "ok", detail: `${checked.version} (${dafny})` }`.

*Source: [doctor.ts:428–468](../../../../packages/vibestack/src/doctor.ts#L428-L468)*

### `checkSolver(hasNode)`

The Z3 a proof runs (toolchain.ts, `solverCandidates`), and how to get the one bundled with the managed Dafny when it is another.

*Takes `hasNode` (`boolean`); asynchronously returns `Promise<DoctorCheck>`.*

Sets `managed` to `(fs.existsSync(cachedDafnyDir()) ? fs.realpathSync(cachedDafnyDir()) : cachedDafnyD…`, then returns the result of `resolveSolver().then( ({ path: chosen, version }) => ({ name: "z3", status: "ok", detai…`.

*Source: [doctor.ts:471–476](../../../../packages/vibestack/src/doctor.ts#L471-L476)*

### `checkQuint(root, install, hasNode)`

*Takes `root` (`string`), `install` (`boolean`), and `hasNode` (`boolean`); asynchronously returns `Promise<DoctorCheck>`.*

- Calls `findBin("quint", root)` (as `quint`).
- Returns `{ name: "quint", status: "fail", detail: hasNode ? "quint CLI not found; run pnpm install…` if `quint` is missing or false.
- **If** `install` and `!evaluatorIdentity(root)`:
  - **Tries the following:**
    - **For each `pinned` in `pinnedEvaluators(root)?.pinned ?? []`:**
      - If `!fs.existsSync(pinned.file)`, awaits `installQuintEvaluator(pinned)` — Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share..
    **If `error (error)` occurs:**
      - Returns `{ name: "quint", status: "fail", detail: `evaluator install failed: ${(error as Error).me…`.
- Returns `{ name: "quint", status: "warn", detail: `CLI found (${quint}), Rust evaluator missing: r…` if `!evaluatorIdentity(root)`.
- Returns `{ name: "quint", status: "ok", detail: `CLI and Rust evaluator ready (${quint})` }`.

*Source: [doctor.ts:478–500](../../../../packages/vibestack/src/doctor.ts#L478-L500)*

### `checkChromium(root, install, hasNode)`

*Takes `root` (`string`), `install` (`boolean`), and `hasNode` (`boolean`); asynchronously returns `Promise<DoctorCheck>`.*

- Awaits `resolveChromiumPath(root)` (as `exe`).
- Returns `{ name: "chromium", status: "warn", detail: "Playwright not installed (optional unless ru…` if `exe` is missing.
- **If** `install`:
  - **Tries the following:**
    - **If** `exe` is missing or false or `!fs.existsSync(exe)` or `!(await checkChromiumReady("both", root))`:
      - Awaits `installChromium("both", root)`.
      - Updates `exe = await resolveChromiumPath(root)`.
    **If `error (error)` occurs:**
      - Returns `{ name: "chromium", status: "fail", detail: `install failed: ${(error as Error).message}`…`.
- **If** `exe` and `fs.existsSync(exe)`:
  - Calls `chromiumVerificationFiles("both", exe, root)` (as `bothFiles`).
  - Returns `{ name: "chromium", status: "warn", detail: `Chromium found (${exe}), headless shell miss…` if `bothFiles` is missing or false.
  - Returns `{ name: "chromium", status: "ok", detail: exe }`.
- Returns `{ name: "chromium", status: "warn", detail: `Chromium not installed (optional unless runn…`.

*Source: [doctor.ts:502–525](../../../../packages/vibestack/src/doctor.ts#L502-L525)*

### `checkSkillLinks(root, hasNode)`

*Takes `root` (`string`) and `hasNode` (`boolean`); returns `DoctorCheck`.*

- Calls `path.join(root, ".agents/skills")` (as `canonical`).
- Returns `{ name: "skills", status: "warn", detail: `.agents/skills not present (run \`${cmdHint(ha…` if `!fs.existsSync(canonical)`.
- Sets `missing` to `[]`.
- Sets `elsewhere` to `[]`.
- **For each `agent` in `GENERATED_AGENT_DIRECTORIES`:**
  - Calls `path.join(root, agent, "skills")` (as `dest`).
  - If `fs.lstatSync(dest, { throwIfNoEntry: false })`, skips to the next iteration.
  - Calls `fs.lstatSync(path.join(root, agent), { throwIfNoEntry: false })` (as `parent`).
  - **If** `parent` is missing or false or `parent.isDirectory()`:
    - Appends ``${agent}/skills`` to `missing`.
    - Skips to the next iteration.
  - Sets `target` to `parent.isSymbolicLink() ? (() => { try { return fs.realpathSync(path.join(root, age…`.
  - Appends `target === undefined ? `${agent} is not a directory, so \`$…` to `elsewhere`.
- Sets `claude` to `claudeMdReads(root)` when `fs.existsSync(path.join(root, "AGENTS.md"))`, otherwise `"reads"`.
- If `claude` is "absent", appends `"CLAUDE.md"` to `missing`.
- Returns `{ name: "skills", status: "warn", detail: [...missing.length ? [`missing links: ${missing…` if `missing.length` or `elsewhere.length`.
- Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md is an older copy of AGENTS.md, so Cl…` if `claude` is "own" and `holdsMarkedBlock(readOptional(path.join(root, "CLAUDE.md")))`.
- Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md imports AGENTS.md but still holds an…` if `claudeMdImportsOldBlock(root)`.
- Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md neither links to nor imports AGENTS.…` if `claude` is "own".
- Returns `{ name: "skills", status: "warn", detail: `CLAUDE.md links to another file than AGENTS.md…` if `claude` is "elsewhere".
- Returns `{ name: "skills", status: "ok", detail: `all ${GENERATED_AGENT_DIRECTORIES.length} agent …`.

*Source: [doctor.ts:527–562](../../../../packages/vibestack/src/doctor.ts#L527-L562)*

### `checkManifest(root, hasNode)`

*Takes `root` (`string`) and `hasNode` (`boolean`); returns `DoctorCheck`.*

- Calls `path.join(root, ".agents/.vibestack-manifest.json")` (as `manifestFile`).
- Returns `{ name: "manifest", status: "warn", detail: `.agents/.vibestack-manifest.json not present…` if `!fs.existsSync(manifestFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(manifestFile, "utf8"))` (as `parsed`).
  - Returns `{ name: "manifest", status: "fail", detail: ".agents/.vibestack-manifest.json is malforme…` if `parsed` is missing or false or `parsed` is not an object or `parsed.files` is missing or false or `parsed.files` is not an object.
  - Sets `modified` to `[]`.
  - Sets `missing` to `[]`.
  - Calls `path.resolve(root)` (as `resolvedRoot`).
  - **For each `[rel, expectedHash]` in `Object.entries(parsed.files)`:**
    - Calls `rel.replaceAll("\\", "/")` (as `normalized`).
    - Calls `path.resolve(resolvedRoot, rel)` (as `full`).
    - Calls `path.relative(resolvedRoot, full)` (as `relative`).
    - Returns `{ name: "manifest", status: "fail", detail: `.agents/.vibestack-manifest.json contains un…` if `normalized` is missing or false or `normalized` starts with `"/"` or `relative` starts with `".."` or `path.isAbsolute(relative)`.
    - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
    - **If** `stat` is missing or false:
      - Appends `rel` to `missing`.
    - **Otherwise:**
      - **If** `!stat.isFile()`:
        - Appends `rel` to `modified`.
      - **Otherwise:**
        - Calls `fileDigest(full)` (as `currentHash`).
        - If `currentHash` is not `expectedHash`, appends `rel` to `modified`.
  - Returns `{ name: "manifest", status: "warn", detail: `v${parsed.version ?? "?"}: ${missing.length}…` if `missing.length`.
  - Returns `{ name: "manifest", status: "ok", detail: `v${parsed.version ?? "?"}: ${Object.keys(parse…` if `modified.length`.
  - Returns `{ name: "manifest", status: "ok", detail: `v${parsed.version ?? "?"}: ${Object.keys(parse…`.
  **If `error (error)` occurs:**
    - Returns `{ name: "manifest", status: "fail", detail: `.agents/.vibestack-manifest.json: ${(error a…`.

*Source: [doctor.ts:564–604](../../../../packages/vibestack/src/doctor.ts#L564-L604)*

### `hasAlchemyProject(root)`

*Takes `root` (`string`); returns `boolean`.*

- Sets `dirs` to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
- Returns `true` if `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`.
- Returns `true` if `fs.globSync("apps/*/alchemy.run.ts", { cwd: root }).length` exceeds `0`.
- Calls `path.join(root, "package.json")` (as `pkgPath`).
- Returns `false` if `!fs.existsSync(pkgPath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))` (as `parsed`).
  - Returns `Boolean(parsed.dependencies && "alchemy" in parsed.dependencies) || Boolean(parsed.devDep…`.
  **On failure:**
    - Returns `false`.

*Source: [doctor.ts:606–622](../../../../packages/vibestack/src/doctor.ts#L606-L622)*

### `hasCloudflareAlchemyProfile(profilePath)`

*Takes `profilePath` (`string`); returns `boolean`.*

- Returns `false` if `!fs.existsSync(profilePath)`.
- **Tries the following:**
  - Calls `fs.readFileSync(profilePath, "utf8")` (as `raw`).
  - Calls `JSON.parse(raw)` (as `parsed`).
  - Returns `false` if `parsed` is missing or false or `parsed` is not an object.
  - Returns the result of `/"cloudflare"/i.test(raw)`.
  **On failure:**
    - Returns `false`.

*Source: [doctor.ts:624–634](../../../../packages/vibestack/src/doctor.ts#L624-L634)*

### `checkAlchemy(root, env?)`

*Takes `root` (`string`) and optional `env` (`Readonly<Record<string, string | undefined>>`); returns `DoctorCheck | undefined`.*

- Returns `undefined` if `!hasAlchemyProject(root)`.
- Sets `alchemyBin` to `findBin("alchemy", root) ?? onPath("alchemy")`.
- Returns `{ name: "alchemy", status: "warn", detail: "Alchemy project detected, but `alchemy` CLI i…` if `alchemyBin` is missing or false.
- Calls `Boolean(env.CLOUDFLARE_API_TOKEN || (env.CLOUDFLARE_API_KEY && env.CLOUDFLARE_EMAIL))` (as `hasEnvAuth`).
- Calls `path.join(os.homedir(), ".alchemy", "profiles.json")` (as `profilePath`).
- Calls `hasCloudflareAlchemyProfile(profilePath)` (as `hasProfile`).
- Returns `{ name: "alchemy", status: "ok", detail: `CLI ready (${alchemyBin}), Cloudflare env auth …` if `hasEnvAuth`.
- Returns `{ name: "alchemy", status: "ok", detail: `CLI ready (${alchemyBin}), profile found (${pro…` if `hasProfile`.
- Returns `{ name: "alchemy", status: "warn", detail: `CLI ready (${alchemyBin}); local \`alchemy de…`.

*Source: [doctor.ts:636–660](../../../../packages/vibestack/src/doctor.ts#L636-L660)*

### `checkWorktrees(root, hasNode)`

*Takes `root` (`string`) and `hasNode` (`boolean`); asynchronously returns `Promise<DoctorCheck | undefined>`.*

Awaits `staleWorktrees(root).catch(() => undefined)` (as `stale`), returns `undefined` if `stale` is missing or false, and returns `stale.count ? { name: "worktrees", status: "warn", detail: `${stale.count} stale worktree…`.

*Source: [doctor.ts:662–668](../../../../packages/vibestack/src/doctor.ts#L662-L668)*

### `checkWorktreeHook(root)`

*Takes `root` (`string`); returns `DoctorCheck | undefined`.*

Calls `worktreeHookStatus(root)` (as `hook`), then returns `hook && { name: "worktree hook", status: hook.ok ? "ok" : "warn", detail: hook.detail }`.

*Source: [doctor.ts:670–673](../../../../packages/vibestack/src/doctor.ts#L670-L673)*

### `checkToolGuard(root)`

*Takes `root` (`string`); returns `DoctorCheck | undefined`.*

Calls `toolGuardStatus(root)` (as `guard`), then returns `guard && { name: "tool guard", status: guard.ok ? "ok" : "warn", detail: guard.detail }`.

*Source: [doctor.ts:675–678](../../../../packages/vibestack/src/doctor.ts#L675-L678)*

### `severityOf(setting)`

A rule's severity as ESLint reads a setting: 0 off, 1 warn, 2 error.

*Takes `setting`; returns `number`.*

Sets `level` to `setting[0]` when `Array.isArray(setting)`, otherwise `setting`, then returns `typeof level === "number" ? level : ({ off: 0, warn: 1, error: 2 } as Record<string, numb…`.

*Source: [doctor.ts:727–730](../../../../packages/vibestack/src/doctor.ts#L727-L730)*

### `unignoredUnder(root, dirs)`

The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead.

*Takes `root` (`string`) and `dirs` (`string[]`); returns `string[] | undefined`.*

- Sets `git` to `(args: string[]) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore",…`.
- Sets `own` to `undefined`.
- **Tries the following:**
  - Calls `git(["-C", root, "check-ignore", "-q", "."])`.
  - Updates `own = false`.
  **If `error (error)` occurs:**
    - Updates `own = (error as { status?: unknown }).status === 1`.
- Sets `scratch` to `undefined`.
- **Tries the following:**
  - **If** `own` is missing or false:
    - Updates `scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-lint-files…`.
    - Calls `git(["init", "-q", "--bare", scratch])`.
  - Sets `where` to `["--git-dir", scratch, "--work-tree", root, "-C", root]` when `scratch`, otherwise `["-C", root]`.
  - Returns the result of `git([...where, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ..…`.
  **On failure:**
    - Returns `undefined`.
  **Always afterwards:** if `scratch`, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [doctor.ts:737–759](../../../../packages/vibestack/src/doctor.ts#L737-L759)*

### `ownSourceFiles(root)`

Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once.

*Takes `root` (`string`); returns `OwnFile[]`.*

- Calls `workspaceMemberDirs(root).filter((dir) => { const manifest = readOptional(path.join(roo…` (as `members`).
- Returns `[]` if `members` is empty.
- Sets `vibe` to `undefined`.
- **Tries the following:**
  - Calls `createRequire(path.join(root, "package.json")).resolve("vibelang/eslint")`.
  - Updates `vibe = true`.
  **On failure:**
    - Updates `vibe = false`.
- Sets `patterns` to `[LINTED_SOURCE, VIBE_SOURCE]` when `vibe`, otherwise `[LINTED_SOURCE]`.
- Calls `[...new Set(members)].sort((a, b) => b.length - a.length)` (as `innermost`).
- Sets `inside` to `(dir: string, file: string) => dir === "." || file.startsWith(`${dir}/`)`.
- Calls `unignoredUnder(root, members)` — The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead. (as `listed`).
- Sets `byMember` to `new Map<string, string[]>()`.
- **For each `file` in `listed ?? innermost.flatMap((dir) => fs.globSync(patterns, …`:**
  - Finds the matching item in `innermost` ((dir) => inside(dir, file)) (as `member`).
  - If `member` is missing, skips to the next iteration.
  - Sets `files` to `byMember.get(member) ?? []`.
  - Appends `member === "." ? file : file.slice(member.length + 1)` to `files`.
  - Saves `member` in `byMember`.
- Returns the result of `[...new Set(members)].flatMap((member) => [...new Set(byMember.get(member) ?? [])] .fil…`.

*Source: [doctor.ts:769–794](../../../../packages/vibestack/src/doctor.ts#L769-L794)*

### `canonicalDir(dir)`

*Takes `dir` (`string`); returns `string`.*

- Tries to returns the result of `fs.realpathSync(dir)`; if that fails, returns the result of `path.resolve(dir)`.

*Source: [doctor.ts:798–800](../../../../packages/vibestack/src/doctor.ts#L798-L800)*

### `projectUsesEslint(root)`

Whether this project uses ESLint itself (an eslint.config.* in it or a package/catalog entry for eslint), rather than inheriting a parent directory's node_modules.

*Takes `root` (`string`); returns `boolean`.*

- Sets `dirs` to `[".", ...workspaceMemberDirs(root)]`.
- Returns `true` if `dirs.some((dir) => ESLINT_CONFIG_FILES.some((file) => fs.existsSync(path.join(root, dir, file))))`.
- Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))` (as `workspace`).
- Returns `true` if `workspace` is present and `[...catalogs(workspace).values()].some((map) => map.has("eslint"))`.
- Calls `readOptional(path.join(root, "package.json"))` (as `manifest`).
- **If** `manifest` is present:
  - **Tries the following:**
    - Calls `JSON.parse(manifest)` (as `pkg`).
    - Returns `true` if `"eslint" in (pkg.dependencies ?? {})` or `"eslint" in (pkg.devDependencies ?? {})`.
    **On failure:** handles it with ``.
- Returns `false`.

*Source: [doctor.ts:803–816](../../../../packages/vibestack/src/doctor.ts#L803-L816)*

### `checkLint(root)`

Whether the project's ESLint config, as ESLint itself resolves it in the project's directory, lints all of each workspace member's own code with the rules vibestackConfig sets there at "error": the edit that loosens it has no previous value in the config, so only the result shows it. Files with the same problem are named together.

*Takes `root` (`string`); asynchronously returns `Promise<DoctorCheck | undefined>`.*

- Returns `undefined` if `!projectUsesEslint(root)`.
- Sets `entry` to `undefined`.
- Tries to updates `entry = createRequire(path.join(root, "package.json")).resolve("esl…`; if that fails, returns `undefined`.
- Calls `ownSourceFiles(root)` — Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once. (as `own`).
- Calls `own.map(({ file }) => file)` (as `files`).
- Sets `memberOf` to `new Map(own.map(({ file, member }) => [file, member]))`.
- Returns `undefined` if `files` is empty.
- Sets `advice` to `"apply vibestackConfig from vibestack/eslint to all of the project's own code, igno…`.
- Awaits `exec(process.execPath, ["--input-type=module", "-e", LINT_PROBE], root, process.env, JS…` (as `outcome`).
- Sets `probes` to `undefined`.
- Calls `outcome.stdout.lastIndexOf(PROBE_MARK)` (as `answer`).
- Tries to updates `probes = answer === -1 ? [] : JSON.parse(outcome.stdout.slice(answer…`; if that fails, updates `probes = []`.
- **If** `outcome.status` is not `0` or `probes.length` is not `files.length`:
  - Calls `outcome.stderr.split("\n").map((line) => line.trim()).filter(Boolean)` (as `lines`).
  - Calls `lines.find((line) => /^\w*Error\b.*?: /.test(line))?.replace(/^\w*Error\b.*?: /, "")` (as `thrown`).
  - **If** `outcome.status` is `0` and `thrown` is missing:
    - Calls `[...lines, ...outcome.stdout.slice(0, answer === -1 ? undefined : answer).split("\n").m…` (as `said`).
    - Returns `{ name: "lint", status: "fail", detail: `ESLint gave no answer for the project's files${s…`.
  - Returns `{ name: "lint", status: "fail", detail: `ESLint cannot read the project's config: ${throw…`.
- Sets `groups` to `new Map<string, { say: (list: string, many: boolean) => string; files: string[] }>()`.
- Sets `add` to `(key: string, say: (list: string, many: boolean) => string, rel: string) => { const…`.
- Calls `canonicalDir(root)` (as `realRoot`).
- Sets `outside` to `new Map<string, Set<string>>()`.
- **For each `probe` in `probes`:**
  - Calls `path.relative(root, probe.file).split(path.sep).join("/")` (as `rel`).
  - **If** `probe.config` and `path.relative(realRoot, canonicalDir(probe.config)).startsWith("..")`:
    - Calls `add("outside", (list, many) => `${list} ${many ? "have" : "has"} no ESLint config in th…`.
    - Skips to the next iteration.
  - Sets `where` to `path.relative(root, probe.config).split(path.sep).join("/")` when `probe.config`, otherwise `"the E…`.
  - **If** `probe.ignored` is present:
    - **If** `/no matching configuration/i.test(probe.ignored)`:
      - Calls `add(`none ${where}`, (list, many) => `${list} ${many ? "match" : "matches"} no entry of…`.
    - **Otherwise:**
      - Calls `add(`ignored ${where}`, (list, many) => `${list} ${many ? "are" : "is"} ignored by ${wh…`.
    - Skips to the next iteration.
  - Sets `rules` to `probe.rules ?? {}`.
  - Sets `byState` to `new Map<string, string[]>()`.
  - **For each `rule` in `new Set([...OWN_CODE_RULES, ...Object.keys(rules).filter((n…`:**
    - Sets `state` to `rule in rules ? ["off", "warn", ""][severityOf(rules[rule])] ?? "" : "not set"`.
    - If `state`, saves `state` in `byState`.
  - Calls `[...byState].map(([state, names]) => `${names.join(", ")} ${state}`).join(" and ")` (as `summary`).
  - Sets `unset` to `byState.get("not set")` when `byState.size` is `1`, otherwise `undefined`.
  - **If** `unset` and `OWN_CODE_RULES.every((rule) => unset.includes(rule))` and `probe.config` and `/\bvibestackConfig\b/.test(readOptional(probe.config) ?? "…`:
    - Calls `path.relative(root, path.dirname(probe.config)).split(path.sep).join("/")` (as `base`).
    - Calls `path.posix.relative(base, memberOf.get(probe.file) ?? path.posix.dirname(rel))` (as `inner`).
    - Updates `Stores `where` → `(outside.get(where) ?? new Set()).add(`"${inner…` in `outside``.
    - Calls `add(`own ${where}`, (list, many) => `${where} applies vibestackConfig but its own optio…`.
  - **Otherwise:**
    - If `summary`, calls `add(`rules ${where} ${summary}`, (list) => `${where} lints ${list} with ${summary}`, re…`.
- Calls `[...groups.values()].map(({ say, files: named }) => say(named.length > 3 ? `${named.sli…` (as `problems`).
- Calls `[...outside].map(([where, globs]) => `add ${[...globs].join(", ")} to vibestackConfig's…` (as `widen`).
- Sets `remedy` to `advice` when `outside.size` is `0`, otherwise `[...groups.keys()].every((key) => key.startsWith("own…`.
- Returns `problems.length ? { name: "lint", status: "fail", detail: `${problems.join("; ")}: ${reme…`.

*Source: [doctor.ts:823–882](../../../../packages/vibestack/src/doctor.ts#L823-L882)*

### `dirHasWebOrExploreEvidence(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Returns `true` if `WEB_FILES.some((rel) => fs.existsSync(path.join(dir, rel)))`.
- Calls `path.join(dir, "package.json")` (as `pkgFile`).
- Returns `false` if `!fs.existsSync(pkgFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `pkg`).
  - Sets `deps` to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
  - Returns the result of `WEB_DEPS.some((name) => name in deps)`.
  **On failure:**
    - Returns `false`.

*Source: [doctor.ts:900–914](../../../../packages/vibestack/src/doctor.ts#L900-L914)*

### `projectHasWebOrExploreEvidence(root, candidateDirs)`

*Takes `root` (`string`) and `candidateDirs` (`readonly string[]`); returns `boolean`.*

- Sets `dirs` to `new Set<string>([ ...candidateDirs, root, ...workspaceMemberDirs(root).map((rel) =>…`.
- **For each `dir` in `dirs`:**
  - Returns `true` if `dirHasWebOrExploreEvidence(dir)`.
- Returns `false`.

*Source: [doctor.ts:916–926](../../../../packages/vibestack/src/doctor.ts#L916-L926)*

### `projectHasFileInDirs(root, dirs, rel)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), and `rel` (`string`); returns `boolean`.*

- **For each `dir` in `new Set<string>([root, ...dirs])`:**
  - Returns `true` if `fs.existsSync(path.join(dir, rel))`.
- Returns `false`.

*Source: [doctor.ts:928–933](../../../../packages/vibestack/src/doctor.ts#L928-L933)*

### `projectUsesAnchor(root, solanaDirs)`

*Takes `root` (`string`) and `solanaDirs` (`readonly string[]`); returns `boolean`.*

- Sets `dirs` to `[...new Set<string>([root, ...solanaDirs])]`.
- Returns `false` if `!dirs.some((dir) => fs.existsSync(path.join(dir, "Anchor.toml")))`.
- Sets `cargoFiles` to `[]`.
- **For each `dir` in `dirs`:**
  - Calls `path.join(dir, "Cargo.toml")` (as `direct`).
  - If `fs.existsSync(direct)`, appends `direct` to `cargoFiles`.
  - Calls `path.join(dir, "programs")` (as `programsDir`).
  - **If** `fs.existsSync(programsDir)`:
    - **Tries the following:**
      - **For each `entry` in `fs.readdirSync(programsDir, { withFileTypes: true })`:**
        - If `!entry.isDirectory()`, skips to the next iteration.
        - Calls `path.join(programsDir, entry.name, "Cargo.toml")` (as `nested`).
        - If `fs.existsSync(nested)`, appends `nested` to `cargoFiles`.
      **On failure:**
        - Skips to the next iteration.
- Returns the result of `cargoFiles.some((file) => { try { return /\banchor-lang\b/.test(fs.readFileSync(file, "…`.

*Source: [doctor.ts:935–962](../../../../packages/vibestack/src/doctor.ts#L935-L962)*

### `readRawDefaultLang(root)`

*Takes `root` (`string`); returns `TargetLang | undefined`.*

- Calls `path.join(root, "vibestack.json")` (as `configFile`).
- Returns `undefined` if `!fs.existsSync(configFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))` (as `parsed`).
  - Returns `parsed?.defaults?.lang`.
  **On failure:**
    - Returns `undefined`.

*Source: [doctor.ts:964–973](../../../../packages/vibestack/src/doctor.ts#L964-L973)*

### `readRawVerifyModes(root)`

*Takes `root` (`string`); returns `ReadonlySet<string>`.*

- Sets `modes` to `new Set<string>()`.
- Calls `path.join(root, "vibestack.json")` (as `configFile`).
- Returns `modes` if `!fs.existsSync(configFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))` (as `parsed`).
  - Sets `add` to `(mode: unknown) => { if (typeof mode === "string" && mode && mode !== "none") modes…`.
  - Calls `add(parsed?.stages?.verify)`.
  - Calls `add(parsed?.defaults?.stages?.verify)`.
  - **For each `owner` in `Object.values(parsed?.spec?.owners ?? {})`:**
    - **If** `owner` and `owner` is an object:
      - Calls `add(owner.verify)`.
      - Calls `add(owner.stages?.verify)`.
  **On failure:**
    - Returns `modes`.
- Returns `modes`.

*Source: [doctor.ts:975–998](../../../../packages/vibestack/src/doctor.ts#L975-L998)*

### `resolveActiveTargetContext(root)`

*Takes `root` (`string`); returns `ActiveTargetContext`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `fs.existsSync(path.join(resolvedRoot, "package.json"))` (as `hasPackageJson`).
- Calls `fs.existsSync(path.join(resolvedRoot, "pnpm-workspace.yaml"))` (as `hasWorkspaceYaml`).
- Sets `config` to `undefined`.
- Tries to updates `config = loadConfig(resolvedRoot)`; if that fails, updates `config = undefined`.
- Sets `targetsSet` to `new Set<TargetLang>()`.
- Sets `dirsByTarget` to `new Map<TargetLang, string[]>()`.
- Sets `verifyModesByTarget` to `new Map<TargetLang, Set<VerifyStageMode>>()`.
- Sets `addTarget` to `(lang: TargetLang, dir: string, verify: VerifyStageMode) => { targetsSet.add(lang);…`.
- Sets `ownerConfigs` to `Object.values(config.spec.ownerConfigs)` when `config`, otherwise `[]`.
- Calls `readRawDefaultLang(resolvedRoot)` (as `rawDefaultLang`).
- Sets `hasWebOwner` to `undefined`.
- Sets `pythonUsesTy` to `false`.
- Sets `pythonTypesModes` to `new Set<string>()`.
- Sets `sawPythonOwner` to `false`.
- Sets `pythonNeedsTests` to `false`.
- Sets `sawRustOwner` to `false`.
- Sets `sawRustAuditActive` to `false`.
- Sets `recordPythonOwner` to `(typesMode: string | undefined, testsMode: string | undefined) => { sawPythonOwner …`.
- Sets `recordRustAudit` to `(auditMode: string | undefined) => { sawRustOwner = true; if (auditMode !== "skip")…`.
- **If** `ownerConfigs` is non-empty:
  - **For each `owner` in `ownerConfigs`:**
    - Sets `absDir` to `path.join(resolvedRoot, owner.dir)` when `owner.dir`, otherwise `resolvedRoot`.
    - **For each `lang` in `owner.targets`:**
      - Calls `addTarget(lang, absDir, owner.stages.verify)`.
    - If `owner.targets.includes("python")`, calls `recordPythonOwner(owner.stages.types, owner.stages.tests)`.
    - If `owner.targets.includes("rust")` or `owner.targets.includes("solana")`, calls `recordRustAudit(owner.stages.audit)`.
  - If `rawDefaultLang` and `targetsSet` does not contain `rawDefaultLang`, calls `addTarget(rawDefaultLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
  - If `config?.rootOwner.targets.includes("python")`, calls `recordPythonOwner(config.rootOwner.stages.types, config.rootOwner.stages.tests)`.
  - If `config?.rootOwner.targets.includes("rust")` or `config?.rootOwner.targets.includes("solana")`, calls `recordRustAudit(config.rootOwner.stages.audit)`.
  - Sets `rootExploreActive` to `Boolean(config?.explore?.command || config?.explore?.url) && config?.rootOwner.stag…`.
  - Updates `hasWebOwner = rootExploreActive || ownerConfigs.some((owner) => { if (own…`.
- **Otherwise:**
  - Sets `rootLang` to `undefined`.
  - **If** `rawDefaultLang`:
    - Updates `rootLang = rawDefaultLang`.
  - **Otherwise:**
    - **If** `config` and `config.mode` is "specs-only" or `config.defaults.lang` is not "vibelang":
      - Updates `rootLang = config.defaults.lang`.
    - **Otherwise:**
      - **If** `hasPackageJson` is missing or false:
        - Updates `rootLang = detectOwnerLang(resolvedRoot) ?? config?.defaults.lang ?? "…`.
      - **Otherwise:**
        - Updates `rootLang = config?.defaults.lang ?? "vibelang"`.
  - Calls `addTarget(rootLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
  - If `rootLang` is "python", calls `recordPythonOwner(config?.rootOwner.stages.types, config?.rootOwner.stages.tests)`.
  - If `rootLang` is "rust" or `rootLang` is "solana", calls `recordRustAudit(config?.rootOwner.stages.audit)`.
  - Calls `Boolean( config?.explore?.command || config?.explore?.url || config?.rootOwner.explore?…` (as `hasConfiguredExplore`).
  - Sets `exploreSkipped` to `config?.rootOwner.stages.explore === "skip"`.
  - Updates `hasWebOwner = !exploreSkipped && (hasConfiguredExplore || (WEB_LANGS.has(…`.
- Sets `targets` to `[...targetsSet]`.
- Sets `hasNodeProject` to `hasPackageJson || hasWorkspaceYaml || targets.some((lang) => WEB_LANGS.has(lang))`.
- Returns `{ targets, dirsByTarget, verifyModesByTarget, hasWebOwner, hasNodeProject, pythonUsesTy, …`.

*Source: [doctor.ts:1000–1106](../../../../packages/vibestack/src/doctor.ts#L1000-L1106)*

### `projectNeedsChromium(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns `resolveActiveTargetContext(root).hasWebOwner`.

*Source: [doctor.ts:1108–1110](../../../../packages/vibestack/src/doctor.ts#L1108-L1110)*

### `defaultFindBinary(name, extraDirs, root)`

*Takes `name` (`string`), `extraDirs` (`readonly string[]`), and `root` (`string`); returns `string | undefined`.*

- Calls `findBin(name, root)` (as `fromProject`).
- Returns `fromProject` if `fromProject`.
- Calls `onPath(name)` (as `fromPath`).
- Returns `fromPath` if `fromPath`.
- Sets `exeName` to `process.platform === "win32" && !name.endsWith(".exe") && !name.endsWith(".bat") ? …`.
- **For each `dir` in `extraDirs`:**
  - Calls `path.join(dir, exeName)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns `candidate`.
    **On failure:**
      - Skips to the next iteration.
- Returns `undefined`.

*Source: [doctor.ts:1112–1128](../../../../packages/vibestack/src/doctor.ts#L1112-L1128)*

### `defaultReadVersion(bin, args, cwd)`

*Takes `bin` (`string`), `args` (`readonly string[]`), and `cwd` (`string`); asynchronously returns `Promise<string | undefined>`.*

Awaits `exec(bin, [...args], cwd).catch(() => undefined)` (as `res`), returns `undefined` if `res` is missing or false or `res.status` is not `0`, finds the matching item in ``${res.stdout}\n${res.stderr}`.trim().split(/\r?\n/)` ((entry) => entry.trim().length > 0) (as `line`), and returns the result of `line?.trim()`.

*Source: [doctor.ts:1130–1135](../../../../packages/vibestack/src/doctor.ts#L1130-L1135)*

### `findGradleWrapper(dirs, root)`

*Takes `dirs` (`readonly string[]`) and `root` (`string`); returns `string | undefined`.*

- Sets `wrapperName` to `"gradlew.bat"` when `process.platform` is "win32", otherwise `"gradlew"`.
- **For each `dir` in `[...dirs, root]`:**
  - Calls `path.join(dir, wrapperName)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `undefined`.

*Source: [doctor.ts:1137–1144](../../../../packages/vibestack/src/doctor.ts#L1137-L1144)*

### `buildTargetProbes(root, ctx, findBinary, ci)`

*Takes `root` (`string`), `ctx` (`ActiveTargetContext`), `findBinary` (`(name: string, extraDirs: readonly string[]) => string | un…`), and `ci` (`boolean`); returns `ToolchainProbe[]`.*

- Calls `polyglotBinDirs(root, ctx)` (as `{ cargoDirs, foundryDirs, pythonDirs }`).
- Sets `probes` to `[]`.
- Sets `seen` to `new Set<string>()`.
- Sets `add` to `(probe: ToolchainProbe) => { if (seen.has(probe.name)) return; seen.add(probe.name)…`.
- Sets `addRustVerifiers` to `(verifyModes: ReadonlySet<string> | undefined) => { if (verifyModes?.has("kani")) {…`.
- **For each `target` in `ctx.targets`:**
  - **If** `target` is "rust":
    - Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
    - Calls `add({ name: "rustc", bin: "rustc", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
    - Calls `addRustVerifiers(ctx.verifyModesByTarget.get("rust"))`.
  - **Otherwise:**
    - **If** `target` is "python":
      - Calls `Boolean(findBinary("uv", pythonDirs))` (as `hasUv`).
      - Sets `requirePyright` to `ctx.pythonTypesModes.has("pyright") || ctx.pythonTypesModes.size === 0`.
      - Calls `add({ name: "uv", bin: "uv", versionArgs: ["--version"], extraDirs: pythonDirs, missing…`.
      - Calls `add({ name: "python3", bin: "python3", versionArgs: ["--version"], extraDirs: pythonDir…`.
      - Calls `add({ name: "ruff", bin: "ruff", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
      - If `requirePyright`, calls `add({ name: "pyright", bin: "pyright", versionArgs: ["--version"], extraDirs: pythonDir…`.
      - If `ctx.pythonTypesModes` already contains `"basedpyright"`, calls `add({ name: "basedpyright", bin: "basedpyright", versionArgs: ["--version"], extraDirs:…`.
      - If `ctx.pythonTypesModes` already contains `"mypy"`, calls `add({ name: "mypy", bin: "mypy", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
      - Calls `add({ name: "pytest", bin: "pytest", versionArgs: ["--version"], extraDirs: pythonDirs,…`.
      - If `ctx.verifyModesByTarget.get("python")?.has("crosshair")`, calls `add({ name: "crosshair", bin: "crosshair", versionArgs: ["check", "--help"], extraDirs:…`.
      - If `ctx.verifyModesByTarget.get("python")?.has("audit")`, calls `add({ name: "pip-audit", bin: "pip-audit", versionArgs: ["--version"], extraDirs: pytho…`.
    - **Otherwise:**
      - **If** `target` is "solidity":
        - Calls `ctx.verifyModesByTarget.get("solidity")` (as `verifyModes`).
        - Calls `add({ name: "forge", bin: "forge", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
        - Calls `add({ name: "anvil", bin: "anvil", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
        - If `verifyModes?.has("halmos")`, calls `add({ name: "halmos", bin: "halmos", versionArgs: ["--version"], extraDirs: foundryDirs…`.
        - If `verifyModes?.has("kontrol")`, calls `add({ name: "kontrol", bin: "kontrol", versionArgs: ["--version"], extraDirs: foundryDi…`.
      - **Otherwise:**
        - **If** `target` is "solana":
          - Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
          - Calls `add({ name: "solana", bin: "solana", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
          - Calls `add({ name: "cargo-build-sbf", bin: "cargo-build-sbf", versionArgs: ["--version"], extr…`.
          - If `projectUsesAnchor(root, ctx.dirsByTarget.get("solana") ?? [])`, calls `add({ name: "anchor", bin: "anchor", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
          - Calls `addRustVerifiers(ctx.verifyModesByTarget.get("solana"))`.
        - **Otherwise:**
          - **If** `target` is "swift":
            - Calls `add({ name: "swift", bin: "swift", versionArgs: ["--version"], extraDirs: [], missingSt…`.
            - Calls `add({ name: "swiftc", bin: "swiftc", versionArgs: ["--version"], extraDirs: [], missing…`.
          - **Otherwise:**
            - **If** `target` is "kotlin":
              - Calls `findGradleWrapper(ctx.dirsByTarget.get("kotlin") ?? [], root)` (as `wrapper`).
              - Calls `add({ name: "gradle", bin: "gradle", versionArgs: ["--version"], extraDirs: [], missing…`.
              - Calls `add({ name: "java", bin: "java", versionArgs: ["-version"], extraDirs: [], missingStatu…`.
              - Calls `add({ name: "kotlinc", bin: "kotlinc", versionArgs: ["-version"], extraDirs: [], missin…`.
- Returns `probes`.

*Source: [doctor.ts:1156–1236](../../../../packages/vibestack/src/doctor.ts#L1156-L1236)*

### `resolveToolchainEnv(root, options)`

*Takes `root` (`string`) and `options` (`TargetToolchainCheckOptions`); returns `{ resolvedRoot: any; ctx: ActiveTargetContext; findBinary: (name: string, extraDirs: readonly string[]) => string | undefined; readVersion: (bin: string, args: readonly string[], …`.*

Calls `path.resolve(root)` (as `resolvedRoot`), then returns `{ resolvedRoot, ctx: resolveActiveTargetContext(resolvedRoot), findBinary: options.findBi…`.

*Source: [doctor.ts:1238–1246](../../../../packages/vibestack/src/doctor.ts#L1238-L1246)*

### `checkTargetToolchains(root, options?)`

*Takes `root` (`string`) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns `Promise<DoctorCheck[]>`.*

Calls `resolveToolchainEnv(root, options)` (as `{ resolvedRoot, ctx, findBinary, readVe…`), sets `ci` to `options.ci ?? Boolean(process.env.CI)`, calls `buildTargetProbes(resolvedRoot, ctx, findBinary, ci)` (as `probes`), and runs `probes.map(async (probe): Promise<DoctorCheck> => { const f…` concurrently.

*Source: [doctor.ts:1248–1270](../../../../packages/vibestack/src/doctor.ts#L1248-L1270)*

### `detectPythonWebFrameworks(pyprojectText)`

*Takes `pyprojectText` (`string`); returns `string[]`.*

- Sets `found` to `new Set<string>()`.
- **For each `rawLine` in `pyprojectText.split(/\r?\n/)`:**
  - Calls `rawLine.replace(/#.*$/, "")` (as `line`).
  - **For each `fw` in `COMPETING_PYTHON_WEB_FRAMEWORKS`:**
    - If `new RegExp(`(?:["']\\s*|^\\s*)${fw}(?:\\s*\\[|\\s*[=<>!~;,"'\\s]|$)`, "i").test(line)`, calls `found.add(fw)`.
- Returns the result of `[...found].sort()`.

*Source: [doctor.ts:1285–1296](../../../../packages/vibestack/src/doctor.ts#L1285-L1296)*

### `venvBinDir(baseDir)`

*Takes `baseDir` (`string`); returns `string`.*

Returns the result of `path.join(baseDir, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.

*Source: [doctor.ts:1298–1300](../../../../packages/vibestack/src/doctor.ts#L1298-L1300)*

### `venvBinFile(baseDir, name)`

*Takes `baseDir` (`string`) and `name` (`string`); returns `string`.*

Sets `exe` to ``${name}.exe`` when `process.platform` is "win32" and `name` does not end with `".exe"`, otherwise `name`, then returns the result of `path.join(venvBinDir(baseDir), exe)`.

*Source: [doctor.ts:1302–1305](../../../../packages/vibestack/src/doctor.ts#L1302-L1305)*

### `polyglotBinDirs(root, ctx)`

*Takes `root` (`string`) and `ctx` (`ActiveTargetContext`); returns `{ readonly cargoDirs: readonly string[]; readonly foundryDirs: readonly string[]; readonly pythonDirs: readonly string[]; }`.*

Calls `os.homedir()` (as `home`), then returns `{ cargoDirs: [path.join(home, ".cargo", "bin"), path.join(home, ".local", "share", "solan…`.

*Source: [doctor.ts:1307–1323](../../../../packages/vibestack/src/doctor.ts#L1307-L1323)*

### `defaultRunInstall(cmd, args, cwd)`

*Takes `cmd` (`string`), `args` (`readonly string[]`), and `cwd` (`string`); asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

Awaits `exec(cmd, [...args], cwd).catch((error: unknown) => ({ status: 1, stdout: "", stderr: e…` (as `res`), then returns `{ ok: res.status === 0 && !res.stopped, output: `${res.stdout}\n${res.stderr}`.trim(), }`.

*Source: [doctor.ts:1325–1336](../../../../packages/vibestack/src/doctor.ts#L1325-L1336)*

### `installPolyglotToolchains(root, options?)`

*Takes `root` (`string`) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns `Promise<string[]>`.*

- Calls `resolveToolchainEnv(root, options)` (as `{ resolvedRoot, ctx, findBinary, readVe…`).
- Sets `runInstall` to `options.runInstall ?? defaultRunInstall`.
- Calls `polyglotBinDirs(resolvedRoot, ctx)` (as `{ cargoDirs, foundryDirs, pythonDirs }`).
- Sets `actions` to `[]`.
- **If** `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Calls `findBinary("rustup", cargoDirs)` (as `rustupBin`).
  - Calls `findBinary("cargo", cargoDirs)` (as `cargoBin`).
  - **If** `rustupBin`:
    - Calls `Boolean( findBinary("cargo-clippy", cargoDirs) || (cargoBin && await readVersion(cargoB…` (as `hasClippy`).
    - Calls `Boolean( findBinary("rustfmt", cargoDirs) || (cargoBin && await readVersion(cargoBin, […` (as `hasRustfmt`).
    - Sets `missingComponents` to `[ ...(!hasClippy ? ["clippy"] : []), ...(!hasRustfmt ? ["rustfmt"] : []), ]`.
    - **If** `missingComponents.length`:
      - Awaits `runInstall(rustupBin, ["component", "add", ...missingComponents], resolvedRoot)` (as `res`).
      - If `res.ok`, appends ``rustup component add ${missingComponents.join(" ")}`` to `actions`.
  - **If** `cargoBin`:
    - Sets `rustDirs` to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
    - **If** `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml")` and `!findBinary("cargo-nextest", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-nextest"], resolvedRoot)` (as `res`).
      - If `res.ok`, appends `"cargo install --locked cargo-nextest"` to `actions`.
    - Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…` (as `needsAudit`).
    - **If** `needsAudit` and `!findBinary("cargo-audit", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-audit"], resolvedRoot)` (as `res`).
      - If `res.ok`, appends `"cargo install --locked cargo-audit"` to `actions`.
    - **If** `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml")` and `ctx.rustAuditSkipped` is missing or false and `!findBinary("cargo-deny", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-deny"], resolvedRoot)` (as `res`).
      - If `res.ok`, appends `"cargo install --locked cargo-deny"` to `actions`.
    - **If** `ctx.targets.includes("solana")`:
      - Sets `solanaDirs` to `ctx.dirsByTarget.get("solana") ?? []`.
      - Sets `needsTrident` to `projectHasFileInDirs(resolvedRoot, solanaDirs, "Trident.toml") || projectHasFileInD…`.
      - **If** `needsTrident` and `!findBinary("trident", cargoDirs)`:
        - Awaits `runInstall(cargoBin, ["install", "--locked", "trident-cli"], resolvedRoot)` (as `res`).
        - If `res.ok`, appends `"cargo install --locked trident-cli"` to `actions`.
- **If** `ctx.targets.includes("python")`:
  - Calls `findBinary("uv", pythonDirs)` (as `uvBin`).
  - **If** `uvBin`:
    - Sets `activeTypecheckers` to `ctx.pythonTypesModes.size > 0 ? [...ctx.pythonTypesModes].filter((m) => m !== "skip…`.
    - Calls `[...new Set([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])].sort()` (as `pyOwners`).
    - **For each `dir` in `pyOwners`:**
      - If `!fs.existsSync(path.join(dir, "pyproject.toml"))`, skips to the next iteration.
      - Sets `needsSync` to `!fs.existsSync(venvBinFile(dir, "pytest")) || !fs.existsSync(venvBinFile(dir, "ruff…`.
      - **If** `needsSync`:
        - Awaits `runInstall(uvBin, ["sync", "--dev"], dir)` (as `res`).
        - If `res.ok`, appends ``uv sync --dev (${path.relative(resolvedRoot, dir) || "."})`` to `actions`.
    - Sets `installUvTool` to `async (binName: string, pkgName = binName) => { if (findBinary(binName, pythonDirs)…`.
    - Awaits `installUvTool("ruff")`.
    - **For each `checker` in `activeTypecheckers`:**
      - If `checker` is "pyright" or `checker` is "basedpyright" or `checker` is "ty" or `checker` is "mypy", awaits `installUvTool(checker)`.
    - If `ctx.verifyModesByTarget.get("python")?.has("crosshair")`, awaits `installUvTool("crosshair", "crosshair-tool")`.
    - If `ctx.verifyModesByTarget.get("python")?.has("audit")`, awaits `installUvTool("pip-audit")`.
- **If** `ctx.targets.includes("solidity")`:
  - **If** `!findBinary("forge", foundryDirs)`:
    - Calls `findBinary("foundryup", foundryDirs)` (as `foundryupBin`).
    - **If** `foundryupBin`:
      - Awaits `runInstall(foundryupBin, [], resolvedRoot)` (as `res`).
      - If `res.ok`, appends `"foundryup"` to `actions`.
  - Calls `findBinary("uv", [...pythonDirs, ...foundryDirs])` (as `uvBin`).
  - Calls `ctx.verifyModesByTarget.get("solidity")` (as `solVerify`).
  - **If** `uvBin` and `solVerify?.has("halmos")` and `!findBinary("halmos", foundryDirs)`:
    - Awaits `runInstall(uvBin, ["tool", "install", "halmos"], resolvedRoot)` (as `res`).
    - If `res.ok`, appends `"uv tool install halmos"` to `actions`.
  - **If** `uvBin` and `solVerify?.has("slither")` or `solVerify?.has("audit")` and `!findBinary("slither", foundryDirs)`:
    - Awaits `runInstall(uvBin, ["tool", "install", "slither-analyzer"], resolvedRoot)` (as `res`).
    - If `res.ok`, appends `"uv tool install slither-analyzer"` to `actions`.
- Returns `actions`.

*Source: [doctor.ts:1338–1453](../../../../packages/vibestack/src/doctor.ts#L1338-L1453)*

### `checkPolyglotToolchainExtras(root, options?)`

*Takes `root` (`string`) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns `Promise<DoctorCheck[]>`.*

- Calls `resolveToolchainEnv(root, options)` (as `{ resolvedRoot, ctx, findBinary, readVe…`).
- Calls `polyglotBinDirs(resolvedRoot, ctx)` (as `{ cargoDirs, foundryDirs, pythonDirs }`).
- Sets `checks` to `[]`.
- Sets `probeOptional` to `async ( name: string, bin: string, extraDirs: readonly string[], missingDetail: str…`.
- Calls `readRawVerifyModes(resolvedRoot)` (as `rawVerifyModes`).
- **If** `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Calls `ctx.targets.includes("rust")` (as `isRust`).
  - Calls `findBinary("cargo", cargoDirs)` (as `cargoBin`).
  - Calls `findBinary("cargo-clippy", cargoDirs)` (as `clippyBin`).
  - Sets `clippyVersion` to `await readVersion(cargoBin, ["clippy", "--version"], resolvedRoot)` when `cargoBin`, otherwise `cli…`.
  - Appends `clippyVersion ? { name: "clippy", status: "ok", detail: `${…` to `checks`.
  - Calls `findBinary("rustfmt", cargoDirs)` (as `rustfmtBin`).
  - Sets `rustfmtVersion` to `await readVersion(cargoBin, ["fmt", "--version"], resolvedRoot)` when `cargoBin`, otherwise `rustfm…`.
  - Appends `rustfmtVersion ? { name: "rustfmt", status: "ok", detail: `…` to `checks`.
  - Sets `rustDirs` to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
  - Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…` (as `hasAuditVerify`).
  - Calls `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml")` (as `hasNextestConfig`).
  - If `options.includeOptionalNextest` is not `false` or `hasNextestConfig`, awaits `probeOptional("cargo-nextest", "cargo-nextest", cargoDirs, "cargo-nextest not found (op…`.
  - Calls `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml")` (as `hasDenyToml`).
  - Sets `denyRequired` to `hasDenyToml && !ctx.rustAuditSkipped`.
  - If `hasAuditVerify`, awaits `probeOptional( "cargo-audit", "cargo-audit", cargoDirs, 'cargo-audit not found (require…`.
  - If `hasAuditVerify` or `denyRequired`, awaits `probeOptional( "cargo-deny", "cargo-deny", cargoDirs, denyRequired ? "deny.toml require…`.
- **If** `ctx.targets.includes("solidity")`:
  - Calls `ctx.verifyModesByTarget.get("solidity")` (as `solVerify`).
  - Sets `wantsAudit` to `solVerify?.has("audit") || rawVerifyModes.has("audit")`.
  - If `solVerify?.has("slither")` or `rawVerifyModes` already contains `"slither"` or `wantsAudit`, awaits `probeOptional("slither", "slither", foundryDirs, 'slither not found (required when veri…`.
  - If `solVerify?.has("aderyn")` or `rawVerifyModes` already contains `"aderyn"` or `wantsAudit`, awaits `probeOptional("aderyn", "aderyn", foundryDirs, 'aderyn not found (required when verify …`.
- **If** `ctx.targets.includes("solana")`:
  - Sets `solanaDirs` to `ctx.dirsByTarget.get("solana") ?? []`.
  - If `rawVerifyModes` already contains `"trident"` or `projectHasFileInDirs(resolvedRoot, solanaDirs, "trident-tests")` or `projectHasFileInDirs(resolvedRoot, sola…`, awaits `probeOptional("trident", "trident", cargoDirs, 'trident not found (install via `cargo i…`.
  - If `projectHasFileInDirs(resolvedRoot, solanaDirs, "codama.json")`, awaits `probeOptional("codama", "codama", cargoDirs, "codama CLI not found (install via `pnpm a…`.
- **If** `ctx.targets.includes("swift")`:
  - Sets `swiftDirs` to `ctx.dirsByTarget.get("swift") ?? []`.
  - If `projectHasFileInDirs(resolvedRoot, swiftDirs, ".swiftlint.yml")`, awaits `probeOptional("swiftlint", "swiftlint", [], "swiftlint not found (recommended when .swi…`.
  - Awaits `probeOptional("swift-format", "swift-format", [], "swift-format not found (optional Swi…`.
- **If** `ctx.targets.includes("kotlin")`:
  - Sets `kotlinDirs` to `ctx.dirsByTarget.get("kotlin") ?? []`.
  - If `projectHasFileInDirs(resolvedRoot, kotlinDirs, "detekt.yml")`, awaits `probeOptional("detekt", "detekt", [], "detekt not found (recommended when detekt.yml is…`.
  - Awaits `probeOptional("ktlint", "ktlint", [], "ktlint not found (optional Kotlin linter/formatt…`.
- **If** `ctx.targets.includes("python")`:
  - If `ctx.pythonUsesTy`, awaits `probeOptional( "ty", "ty", pythonDirs, 'ty not found (required when stages.types="ty"; …`.
  - Sets `pyDirs` to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
  - If `projectHasFileInDirs(resolvedRoot, [...pyDirs], "gen/_vibestack.semgrep.yml")`, awaits `probeOptional("semgrep", "semgrep", pythonDirs, "semgrep not found (optional Python sec…`.
  - **For each `dir` in `[...pyDirs].sort()`:**
    - Calls `path.join(dir, "pyproject.toml")` (as `pyproject`).
    - If `!fs.existsSync(pyproject)`, skips to the next iteration.
    - Sets `text` to `undefined`.
    - Tries to updates `text = fs.readFileSync(pyproject, "utf8")`; if that fails, skips to the next iteration.
    - Calls `detectPythonWebFrameworks(text)` (as `frameworks`).
    - **If** `frameworks.length` is at least `2`:
      - Sets `rel` to `path.relative(resolvedRoot, pyproject).split(path.sep).join("/") || "pyproject.toml"`.
      - Appends `{ name: "python-stack", status: "warn", detail: `${rel} mix…` to `checks`.
- **If** `ctx.hasWebOwner` and `ctx.hasNodeProject` is missing or false:
  - Calls `findBinary("bombadil", [path.join(os.homedir(), ".local", "bin")])` (as `bombadilBin`).
  - If `bombadilBin` is missing or false, appends `{ name: "bombadil", status: "warn", detail: "bombadil binar…` to `checks`.
- Returns `checks`.

*Source: [doctor.ts:1455–1615](../../../../packages/vibestack/src/doctor.ts#L1455-L1615)*

### `checkPolyglotLintConfigs(root)`

*Takes `root` (`string`); returns `DoctorCheck | undefined`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `resolveActiveTargetContext(resolvedRoot)` (as `ctx`).
- Sets `problems` to `[]`.
- **If** `ctx.targets.includes("python")`:
  - Sets `pyDirs` to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
  - **For each `dir` in `[...pyDirs].sort()`:**
    - Calls `path.join(dir, "pyrightconfig.json")` (as `pyrightPath`).
    - **If** `fs.existsSync(pyrightPath)`:
      - Calls `path.relative(resolvedRoot, pyrightPath).split(path.sep).join("/")` (as `rel`).
      - **Tries the following:**
        - Calls `JSON.parse(fs.readFileSync(pyrightPath, "utf8"))` (as `parsed`).
        - If `parsed.typeCheckingMode` is "off" or `parsed.typeCheckingMode` is "basic", appends ``${rel} sets typeCheckingMode=${JSON.stringify(parsed.typeC…` to `problems`.
        - **For each `key` in `["ignore", "exclude"] as const`:**
          - Sets `list` to `parsed[key]`.
          - If `Array.isArray(list)` and `list.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen(?:\/\*?\*?)?$/.test(entry.trim()))`, appends ``${rel} ${key}s gen/ from typechecking`` to `problems`.
        **On failure:**
          - Appends ``${rel} is not valid JSON`` to `problems`.
    - Calls `path.join(dir, "pyproject.toml")` (as `pyprojectPath`).
    - **If** `fs.existsSync(pyprojectPath)`:
      - Calls `path.relative(resolvedRoot, pyprojectPath).split(path.sep).join("/")` (as `rel`).
      - **Tries the following:**
        - Calls `fs.readFileSync(pyprojectPath, "utf8")` (as `text`).
        - If `/\[tool\.pyright\][\s\S]*?typeCheckingMode\s*=\s*["'](?:off|basic)["']/.test(text)`, appends ``${rel} lowers [tool.pyright] typeCheckingMode below "stric…` to `problems`.
        **On failure:** handles it with ``.
- **If** `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Sets `rustDirs` to `new Set<string>([...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get(…`.
  - Sets `seen` to `new Set<string>()`.
  - **For each `dir` in `[...rustDirs].sort()`:**
    - **For each `issue` in `auditCargoTomlLints(dir)`:**
      - Calls `path.resolve(dir, issue.file)` (as `abs`).
      - Sets `key` to ``${abs}:${issue.line}:${issue.message}``.
      - If `seen` already contains `key`, skips to the next iteration.
      - Calls `seen.add(key)`.
      - Calls `path.relative(resolvedRoot, abs).split(path.sep).join("/")` (as `rel`).
      - Appends ``${rel}: ${issue.message}`` to `problems`.
- Returns `undefined` if `problems` is empty.
- Returns `{ name: "polyglot-lint", status: "fail", detail: problems.join("; ") }`.

*Source: [doctor.ts:1617–1677](../../../../packages/vibestack/src/doctor.ts#L1617-L1677)*

### `checkVibestackVersion(root, options?)`

*Takes `root` (`string`) and optional `options` (`{ cacheFile?: string; env?: Readonly<Record<string, string …`); asynchronously returns `Promise<DoctorCheck | undefined>`.*

- Sets `env` to `options.env ?? process.env`.
- Calls `detectProjectVibestack(root)` (as `info`).
- Returns `undefined` if `info.mode` is "authoring" or `info.mode` is "none" or `info.version` is missing or false.
- Returns `undefined` if `info.isLocalLink` and `env.VIBESTACK_CHECK_VERSION` is not "1" and `env.VIBESTACK_LATEST_VERSION` is missing or false.
- Returns `{ name: "version", status: "ok", detail: `v${info.version} (freshness check skipped)` }` if `shouldSkipVersionCheck(env)`.
- Sets `latest` to `parseSemver(env.VIBESTACK_LATEST_VERSION)?.raw` when `env.VIBESTACK_LATEST_VERSION`, otherwise `awa…`.
- Returns `{ name: "version", status: "ok", detail: `v${info.version} (offline; could not reach GitH…` if `latest` is missing or false.
- Calls `classifyVersionDrift(info.version, latest, { movingLatestUrl: info.movingLatestUrl })` (as `drift`).
- Returns `{ name: "version", status: "ok", detail: `v${info.version} (latest)` }` if `drift` is "ok".
- Returns `{ name: "version", status: "warn", detail: formatVersionDiagnostic(drift, info, latest) }` if `drift` is "major".
- Returns `{ name: "version", status: "warn", detail: formatVersionDiagnostic(drift, info, latest) }`.

*Source: [doctor.ts:1679–1704](../../../../packages/vibestack/src/doctor.ts#L1679-L1704)*

### `doctor(root, options?)`

*Takes `root` (`string`) and optional `options` (`DoctorOptions`); asynchronously returns `Promise<DoctorReport>`.*

- Calls `Number(process.versions.node.split(".")[0])` (as `nodeMajor`).
- Sets `nodeCheck` to `nodeMajor >= MIN_NODE ? { name: "node", status: "ok", detail: `v${process.versions.…`.
- **Tries the following:**
  - Calls `loadConfig(root)`.
  **If `error (error)` occurs:**
    - Sets `detail` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
    - Calls `cmdHint(fs.existsSync(path.join(root, "package.json")), "doctor")` (as `command`).
    - Returns `{ ok: false, checks: [nodeCheck, { name: "configuration", status: "fail", detail }], next…`.
- Calls `resolveActiveTargetContext(root)` (as `targetCtx`).
- Sets `hasNode` to `targetCtx.hasNodeProject`.
- Sets `install` to `options.install ?? "none"`.
- Sets `installDafny` to `install !== "none"`.
- Sets `installAll` to `install === "all"`.
- If `installAll`, awaits `installPolyglotToolchains(root)`.
- Runs `hasNode ? checkPnpm(root, true) : Promise.resolve(undefined)` and `checkDafny(installDafny, hasNode)` and `checkQuint(root, installAll, hasNode)` and `targetCtx.hasWebOwner ? checkChromium(root, installAll, has…` and `checkTargetToolchains(root)` and `checkPolyglotToolchainExtras(root, { includeOptionalNextest…` and `checkWorktrees(root, hasNode)` and `installDafny ? Promise.resolve(undefined) : checkSolver(has…` and `hasNode ? checkLint(root) : Promise.resolve(undefined)` and `checkVibestackVersion(root)` concurrently (as `[pnpmCheck, dafnyCheck, quintCheck, chr…`).
- Sets `solverCheck` to `initialSolverCheck ?? await checkSolver(hasNode)`.
- Calls `checkAlchemy(root)` (as `alchemyCheck`).
- Calls `checkWorktreeHook(root)` (as `hookCheck`).
- Calls `checkToolGuard(root)` (as `guardCheck`).
- Calls `checkPolyglotLintConfigs(root)` (as `polyglotLintCheck`).
- Sets `checks` to `[ nodeCheck, ...(versionCheck ? [versionCheck] : []), ...(pnpmCheck ? [pnpmCheck] :…`.
- Finds the matching item in `checks` ((c) => c.status === "fail") (as `failed`).
- Sets `recover` to `!installAll && [dafnyCheck, quintCheck, chromiumCheck].some((c) => c && c.status !=…`.
- Sets `run` to `(args: string) => `\`${cmdHint(hasNode, args)}\```.
- Sets `next` to `failed?.name === "node" || failed?.name === "pnpm" ? `repair ${failed.name} as show…`.
- Returns `{ ok: !failed, checks, next }`.

*Source: [doctor.ts:1706–1781](../../../../packages/vibestack/src/doctor.ts#L1706-L1781)*

### `formatDoctorReport(report)`

*Takes `report` (`DoctorReport`); returns `string`.*

Sets `icon` to `{ ok: "✓", warn: "!", fail: "✗" }`, calls `report.checks.map((c) => `${icon[c.status]} ${c.name.padEnd(10)} ${c.detail}`)` (as `lines`), if `report.next`, appends `""` to `lines`, and returns the result of `lines.join("\n")`.

*Source: [doctor.ts:1783–1788](../../../../packages/vibestack/src/doctor.ts#L1783-L1788)*
