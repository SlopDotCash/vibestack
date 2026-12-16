# doctor.ts

*Source: [packages/vibestack/src/doctor.ts](../../../../packages/vibestack/src/doctor.ts) · TypeScript · rev `f544432ff32d`*

## Data Shapes & Contracts

### `DoctorCheck` *(Data Shape)* · [doctor.ts:27–31](../../../../packages/vibestack/src/doctor.ts#L27-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **status** | "ok", "warn", or "fail" | required |
| **detail** | text | required |

### `DoctorOptions` *(Data Shape)* · [doctor.ts:36–38](../../../../packages/vibestack/src/doctor.ts#L36-L38)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **install** | `DoctorInstall` | optional |

### `TargetToolchainCheckOptions` *(Data Shape)* · [doctor.ts:40–47](../../../../packages/vibestack/src/doctor.ts#L40-L47)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **findBinary** | optional function returning text | optional |
| **readVersion** | function returning `Promise<string` or `…` | optional |
| **runInstall** | function returning `Promise<{ ok: bo…` | optional |
| **install** | yes/no flag | optional |
| **ci** | yes/no flag | optional |
| **includeOptionalNextest** | yes/no flag | optional |

### `DoctorReport` *(Data Shape)* · [doctor.ts:51–55](../../../../packages/vibestack/src/doctor.ts#L51-L55)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required |
| **checks** | list of `DoctorCheck` | required |
| **next** | text | optional |

### `DafnyAsset` *(Data Shape)* · [doctor.ts:61–64](../../../../packages/vibestack/src/doctor.ts#L61-L64)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **asset** | text | required, read-only |
| **sha256** | text | required, read-only |

### `LintProbe` *(Data Shape)* · [doctor.ts:693](../../../../packages/vibestack/src/doctor.ts#L693)

What the probe reports of each file: the config file that judges it, ESLint's message when it lints none of it, and the severity of each rule that only the user may loosen.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **config** | text | optional |
| **ignored** | text | optional |
| **rules** | map from text to any value | optional |

### `OwnFile` *(Data Shape)* · [doctor.ts:762](../../../../packages/vibestack/src/doctor.ts#L762)

A source file of a workspace member that is the project's own code, and the member it is in.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **member** | text | required |

### `ActiveTargetContext` *(Data Shape)* · [doctor.ts:884–894](../../../../packages/vibestack/src/doctor.ts#L884-L894)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **targets** | list of `TargetLang` | required, read-only |
| **dirsByTarget** | `ReadonlyMap<TargetLang, readonly string[]>` | required, read-only |
| **verifyModesByTarget** | `ReadonlyMap<TargetLang, ReadonlySet<VerifyStageMode>>` | required, read-only |
| **hasWebOwner** | yes/no flag | required, read-only |
| **hasNodeProject** | yes/no flag | required, read-only |
| **pythonUsesTy** | yes/no flag | required, read-only |
| **pythonTypesModes** | set of text | required, read-only |
| **pythonNeedsTests** | yes/no flag | required, read-only |
| **rustAuditSkipped** | yes/no flag | required, read-only |

### `ToolchainProbe` *(Data Shape)* · [doctor.ts:1146–1154](../../../../packages/vibestack/src/doctor.ts#L1146-L1154)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **bin** | text | required, read-only |
| **versionArgs** | list of text | required, read-only |
| **extraDirs** | list of text | required, read-only |
| **missingStatus** | "warn" or "fail" | required, read-only |
| **missingDetail** | text | required, read-only |
| **overridePath** | text | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DoctorInstall`** | type | What `doctor` installs when it is missing: nothing, Dafny and its Z3 (`--install-dafny`), or every tool `pnpm check` runs (`--install`). ("none", "dafny", or "all") | [doctor.ts:34](../../../../packages/vibestack/src/doctor.ts#L34) |
| **`Manifest`** | type | `Partial<Record<"dependencies" \| "devDependencies" \| "optionalDependencies" \| "peerDependencies" \| "resolutions" \| "scripts", Record<string, string>>> & { peerD…` | [doctor.ts:348–351](../../../../packages/vibestack/src/doctor.ts#L348-L351) |

## Behavior

### `cmdHint(hasNode, args)`

*Takes `hasNode` (yes/no flag) and `args` (text); returns text.*

Returns `hasNode ? vibestackCommand(args) : `vibestack ${args}``.

*Source: [doctor.ts:49](../../../../packages/vibestack/src/doctor.ts#L49)*

### `dafnyReleaseAsset()`

*Returns `DafnyAsset`.*

- Sets the key to ``${process.platform}:${process.arch}``.
- Sets the assets to an object containing `asset`, `DAFNY_VERSION`, and `sha256`.
- Sets the entry to the entry for the key in assets.
- Throws an error if the entry is missing.
- Returns the entry.

*Source: [doctor.ts:66–89](../../../../packages/vibestack/src/doctor.ts#L66-L89)*

### `psSingleQuote(value)`

*Takes `value` (text); returns text.*

Returns ``'${value.replaceAll("'", "''")}'``.

*Source: [doctor.ts:91–93](../../../../packages/vibestack/src/doctor.ts#L91-L93)*

### `makeExecutable(dir, binName)`

*Takes `dir` (text) and `binName` (text).*

```mermaid
flowchart TD
    s1(["makeExecutable"])
    s2{"the process' platform is win32?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["fs.chmodSync(path.join(dir, binName), 0o755)"]
    s2 --> s4
    s5["Builds path from dir / z3 / bin"]
    s4 --> s5
    s6{"!fs.existsSync(z3Dir)?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["For each entry in fs.readdirSync(z3Dir)"]
    s6 --> s8
```

- Returns if the process' platform is "win32".
- Calls `fs.chmodSync(path.join(dir, binName), 0o755)`.
- Builds a temporary path alongside the destination.
- Returns if `!fs.existsSync(z3Dir)`.
- Walks through each entry in `fs.readdirSync(z3Dir)`:
  - Builds a temporary path alongside the destination.
  - If `fs.statSync(file).isFile()`, calls `fs.chmodSync(file, 0o755)`.

*Source: [doctor.ts:95–104](../../../../packages/vibestack/src/doctor.ts#L95-L104)*

### `installDafny()`

*Asynchronously returns text.*

```mermaid
flowchart TD
    s1(["installDafny"])
    s2["dafnyReleaseAsset()"]
    s1 --> s2
    s3["Set URL"]
    s2 --> s3
    s4["cachedDafnyDir()"]
    s3 --> s4
    s5["Set bin name"]
    s4 --> s5
    s6["Builds path from targetDir / binName"]
    s5 --> s6
    s7["console.log(downloading Dafny ${DAFNY_VERSION…"]
    s6 --> s7
    s8["Gets the parent directory of targetDir"]
    s7 --> s8
    s9["Creates directory parent"]
    s8 --> s9
    s10["fs.mkdtempSync(path.join(parent, .dafny-insta…"]
    s9 --> s10
    s11["Builds path from staging / asset"]
    s10 --> s11
    s12["Builds path from staging / out"]
    s11 --> s12
    s13["Set backup directory"]
    s12 --> s13
    s14["Guaranteed cleanup block"]
    s13 --> s14
```

- Calls `dafnyReleaseAsset()`.
- Sets the URL to ``https://github.com/dafny-lang/dafny/releases/download/v${DAFNY_VERSION}/${asset}``.
- Calls `cachedDafnyDir()`.
- Sets the bin name to "dafny.exe" when the process' platform is "win32", otherwise "dafny".
- Builds a temporary path alongside the destination.
- Calls `console.log(`downloading Dafny ${DAFNY_VERSION}, which the proof stage runs, from ${url…`.
- Gets the parent directory of `targetDir`.
- Creates directory `parent`.
- Calls `fs.mkdtempSync(path.join(parent, ".dafny-install-"))`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the backup directory to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })`.
  - Throws an error (`failed to download ${url}: HTTP ${response.status}`) if the response's ok is missing.
  - Calls `Buffer.from(await response.arrayBuffer())`.
  - Calls `createHash("sha256").update(bytes).digest("hex")`.
  - Throws an error if the actual hash is not the expected hash.
  - Writes file `archive`.
  - Creates directory `extracted`.
  - Sets the unzip to whether the process' platform is `"win32" ? await exec("powershell", ["-NoProfile", "-Command", …`.
  - Throws an error if the unzip's status is not 0 or `unzip.stopped`.
  - Calls `fs.rmSync(archive, { force: true })`.
  - Builds a temporary path alongside the destination.
  - Sets the source directory to the inner when `fs.existsSync(path.join(inner, binName))`, otherwise the extracted.
  - Builds a temporary path alongside the destination.
  - Throws an error (`extracted ${asset} did not contain ${binName}`) if `!fs.existsSync(stagedBin)`.
  - Calls `makeExecutable(sourceDir, binName)`.
  - Awaits `exec(stagedBin, ["--version"], sourceDir)`.
  - Throws an error (`extracted Dafny failed to run: ${verify.stderr || verify.stdout}`) if the verify's status is not 0.
  - When `fs.existsSync(targetDir)`:
    - Updates the backup directory to ``${targetDir}.bak-${process.pid}-${Date.now()}``.
    - Calls `fs.renameSync(targetDir, backupDir)`.
  - Tries the following:
    - Calls `fs.renameSync(sourceDir, targetDir)`.
    If `error (error)` occurs:
      - When the backup directory exists and `fs.existsSync(backupDir)` and `!fs.existsSync(targetDir)`:
        - Calls `fs.renameSync(backupDir, targetDir)`.
        - Updates the backup directory to nothing (`undefined`).
      - Throws `error`.
  - Returns the target bin.
  Always afterwards:
    - If the backup directory exists, calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.

*Source: [doctor.ts:106–164](../../../../packages/vibestack/src/doctor.ts#L106-L164)*

### `QUINT_EVALUATOR_ASSETS`

| Key | Value |
| :--- | :--- |
| `darwin:arm64` | "quint_evaluator-aarch64-apple-darwin.tar.gz" |
| `darwin:x64` | "quint_evaluator-x86_64-apple-darwin.tar.gz" |
| `linux:arm64` | "quint_evaluator-aarch64-unknown-linux-gnu.tar.gz" |
| `linux:x64` | "quint_evaluator-x86_64-unknown-linux-gnu.tar.gz" |
| `win32:x64` | "quint_evaluator-x86_64-pc-windows-msvc.zip" |

*Source: [doctor.ts:168–174](../../../../packages/vibestack/src/doctor.ts#L168-L174)*

### `installQuintEvaluator(version, file, expectedSha256, download?)`

Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share.

*Accepts props `version`, `file`, `expectedSha256`, and optional `download` (same type as `fetch`).*

- Sets the asset to `QUINT_EVALUATOR_ASSETS[`${process.platform}:${process.arch}`]`.
- Throws an error if the asset is missing.
- Sets the URL to ``${QUINT_RELEASES}/evaluator/${version}/${asset}``.
- Gets the parent directory of `path.resolve(file)`.
- Calls `console.log(`downloading Quint's evaluator ${version}, which simulation runs, from ${ur…`.
- Creates directory `path.dirname(target)`.
- Calls `fs.mkdtempSync(path.join(path.dirname(target), ".evaluator-install-"))`.
- Sets the backup directory to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Awaits `download(url, { redirect: "follow", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })`.
  - Throws an error (`failed to download ${url}: HTTP ${response.status}`) if the response's ok is missing.
  - Calls `Buffer.from(await response.arrayBuffer())`.
  - When the expected sha256 exists:
    - Calls `createHash("sha256").update(bytes).digest("hex")`.
    - Throws an error if the actual hash is not `expectedSha256.toLowerCase()`.
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Writes file `archive`.
  - When the asset does not end with ".zip":
    - Awaits `exec("tar", ["-tzf", archive], staging)`.
    - Throws an error if the listing's status is not 0 or `listing.stopped`.
    - Walks through each entry in `listing.stdout.split(/\r?\n/).filter(Boolean)`:
      - Calls `entry.replaceAll("\\", "/")`.
      - Throws an error (`refusing to extract unsafe archive entry ${entry} from ${asset}`) if the normalized starts with "/" or `normalized.split("/").includes("..")`.
  - Creates directory `extracted`.
  - Sets the unpack to `asset.endsWith(".zip") ? await exec("powershell", ["-NoProfile", "-Command", `Expan…`.
  - Throws an error if the unpack's status is not 0 or `unpack.stopped`.
  - Builds a temporary path alongside the destination.
  - Calls `fs.lstatSync(binary, { throwIfNoEntry: false })`.
  - Throws an error (`${asset} did not contain regular file ${path.basename(file)}`) if `!binStat?.isFile()`.
  - If the process' platform is not "win32", calls `fs.chmodSync(binary, 0o755)`.
  - When `fs.existsSync(target)`:
    - Updates the backup directory to ``${target}.bak-${process.pid}-${Date.now()}``.
    - Calls `fs.renameSync(target, backupDir)`.
  - Tries the following:
    - Calls `fs.renameSync(extracted, target)`.
    If `error (error)` occurs:
      - When the backup directory exists and `fs.existsSync(backupDir)` and `!fs.existsSync(target)`:
        - Calls `fs.renameSync(backupDir, target)`.
        - Updates the backup directory to nothing (`undefined`).
      - Throws `error`.
  Always afterwards:
    - If the backup directory exists, calls `fs.rmSync(backupDir, { recursive: true, force: true })`.
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.

*Source: [doctor.ts:180–243](../../../../packages/vibestack/src/doctor.ts#L180-L243)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [doctor.ts:247](../../../../packages/vibestack/src/doctor.ts#L247)*

### `readOptional(file)`

*Takes `file` (text).*

- Tries to read file `file`; if that fails, returns nothing (`undefined`).

*Source: [doctor.ts:249](../../../../packages/vibestack/src/doctor.ts#L249)*

### `otherPackageManager(root)`

What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read.

*Takes `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["otherPackageManager"])
    s2["readOptional(path.join(root, pnpm-workspace.y…"]
    s1 --> s2
    s3["Set packages"]
    s2 --> s3
    s4["[., ...(packages ? workspaceMemberDirs(root) …"]
    s3 --> s4
    s5["Set manifest"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7{"the manifest is a record?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9(["Return problems.length ? problems.join(; )…"])
    s7 --> s9
```

- Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))`.
- Sets the packages to nothing (`undefined`) when the workspace is missing, otherwise `parsePnpmWorkspacePackages(workspace)`.
- Calls `[".", ...(packages ? workspaceMemberDirs(root) : [])].flatMap((dir) => OTHER_LOCKS.filt…`.
- Sets the manifest to nothing (`undefined`).
- Tries to updates the manifest to `JSON.parse(fs.readFileSync(path.join(root, "package.json"),…`; if that fails, updates the manifest to nothing (`undefined`).
- When the manifest is a record:
  - Sets the manager to the manifest's package manager.
  - Sets `[, name, version]` to whether `typeof manager` is `"string" ? /^([^@]*)(?:@(.*))?$/.exec(manager)` (falling back to `[] : []`).
  - When the manager is a string and the name is not "pnpm":
    - Appends ``package.json names ${manager} as its packageManager: the s…` to the problems.
  - Otherwise:
    - If the manager is a string and the version is missing, appends package.json names pnpm without a version as its packageMa… to the problems.
  - Sets the engines to the manifest's dev engines package manager when the manifest's dev engines is a record, otherwise nothing (`undefined`).
  - Calls `(Array.isArray(engines) ? engines : [engines]).flatMap((entry) => isRecord(entry) && ty…`.
  - If `named.length` and `!named.includes("pnpm")`, appends ``package.json devEngines names ${named.join(", ")} as its p…` to the problems.
  - Sets the listed to the manifest's workspaces when the manifest's workspaces is an array, otherwise `isRecord(manifest.worksp…`.
  - If `listed.length` and the packages is missing, appends package.json lists workspaces, which pnpm does not read: m… to the problems.
- Returns `problems.length ? problems.join("; ") : undefined`.

*Source: [doctor.ts:256–275](../../../../packages/vibestack/src/doctor.ts#L256-L275)*

### `REPLACED`

Dependencies that replace a part of the stack, and what does that job in it.

| name | by |
| :--- | :--- |
| /^(?:nx\|lerna\|lage\|wireit\|@microsoft\/rush\|@nx\… | "Turborepo runs the tasks" |
| /^(?:jest\|mocha\|ava\|jasmine\|karma\|tap\|uvu\|@jest… | "Vitest runs the tests" |
| /^(?:@pulumi\/.+\|cdktf\|@cdktf\/.+\|serverless\|ss… | "Alchemy deploys" |
| /^@cloudflare\/vite-plugin$/ | "Alchemy runs Workers locally" |

*Source: [doctor.ts:278–283](../../../../packages/vibestack/src/doctor.ts#L278-L283)*

### `MAJORS`

The lowest major version of the stack's parts that a project may depend on.

| Key | Value |
| :--- | :--- |
| `tailwindcss` | 4 |
| `alchemy` | 2 |

*Source: [doctor.ts:289](../../../../packages/vibestack/src/doctor.ts#L289)*

### `catalogs(workspace)`

The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`.

*Takes `workspace` (text); returns map from text to map from text to text.*

```mermaid
flowchart TD
    s1(["catalogs"])
    s2["Set found"]
    s1 --> s2
    s3["Set block"]
    s2 --> s3
    s4["Set current"]
    s3 --> s4
    s5["Set depth"]
    s4 --> s5
    s6["For each raw in workspace.split(/\r?\n/)"]
    s5 --> s6
    s7(["Return found"])
    s6 --> s7
```

- Sets the found to `new Map<string, Map<string, string>>()`.
- Sets the block to nothing (`undefined`).
- Sets the current to nothing (`undefined`).
- Sets the depth to 0.
- Walks through each raw in `workspace.split(/\r?\n/)`:
  - Calls `raw.replace(/\s+#.*$/, "")`.
  - When `line.trim()` or `line.trimStart().startsWith("#")`:
    - Sets the indent to `line.length - line.trimStart().length`.
    - Calls `YAML_ENTRY.exec(line)`.
    - Sets the value to whether the entry exists and `entry[2] ?? entry[3] ?? entry[4]`.
    - When the indent is 0:
      - Updates the block to `line.startsWith("catalog:") ? "catalog" : line.startsWith("…`.
      - Updates the current to whether the block is `"catalog" ? found.set("", found.get("") ?? new Ma…`.
      - Skips to the next iteration.
    - When the block is "catalogs" and the entry exists and the value is missing:
      - Updates the depth to the indent.
      - Sets the name to "" when `entry[1]` is "default", otherwise `entry[1]!`.
      - Updates the current to `found.get(name)` (falling back to `new Map()`).
      - Saves the name in the found.
      - Skips to the next iteration.
    - If the current exists and the entry exists and the value exists and the block is "catalog" or the indent exceeds the depth, saves `entry[1]!` in the current.
- Returns the found.

*Source: [doctor.ts:295–313](../../../../packages/vibestack/src/doctor.ts#L295-L313)*

### `workspaceOverrides(workspace)`

The entries of pnpm-workspace.yaml's top-level `overrides:` block.

*Takes `workspace` (text); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["workspaceOverrides"])
    s2["Set found"]
    s1 --> s2
    s3["Set inside"]
    s2 --> s3
    s4["For each raw in workspace.split(/\r?\n/)"]
    s3 --> s4
    s5(["Return found"])
    s4 --> s5
```

- Sets the found to an empty list.
- Sets the inside to false.
- Walks through each raw in `workspace.split(/\r?\n/)`:
  - Calls `raw.replace(/\s+#.*$/, "")`.
  - When `line.trim()` or `line.trimStart().startsWith("#")`:
    - When `!/^\s/.test(line)`:
      - Updates the inside to `/^overrides:\s*$/.test(line)`.
      - Skips to the next iteration.
    - Sets the entry to `YAML_ENTRY.exec(line)` when the inside exists, otherwise nothing (`undefined`).
    - Sets the value to whether the entry exists and `entry[2] ?? entry[3] ?? entry[4]`.
    - If the entry exists and the value exists, appends `[entry[1]!, value]` to the found.
- Returns the found.

*Source: [doctor.ts:316–328](../../../../packages/vibestack/src/doctor.ts#L316-L328)*

### `highestMajor(range)`

The highest major version a dependency range allows; undefined when it is not a plain semver range or has no upper bound.

*Takes `range` (text); returns optional number.*

- Calls `range.replace(/^npm:(?:@[^/]+\/)?[^@]+@/, "")`.
- Returns nothing (`undefined`) if `/[:/]/.test(spec)` or `/^\s*(?:\*|x|latest|next)?\s*$/i.test(spec)`.
- Transforms each item of `spec.split("||")`.
- Calls `Math.max(...majors)`.
- Returns `Number.isFinite(highest) ? highest : undefined`.

*Source: [doctor.ts:331–346](../../../../packages/vibestack/src/doctor.ts#L331-L346)*

### `stackProblems(root)`

What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml.

*Takes `root` (text); returns list of text.*

- Sets the workspace to readOptional(path.join(root, "pnpm-workspace.yaml")) ?? ".
- Calls `catalogs(workspace)` (The versions pnpm-workspace.yaml's catalogs give each dependency: "" for the default (`catalog:` or `catalogs.default`), a name for each other of `catalogs:`.).
- Helper **`versionOf(name, range)`** — Sets the named to `/^catalog:(.*)$/.exec(range)?.[1]`, then returns whether `named === undefined ? range : catalog.get(named === "default" ? "" : named)?.get(name)`.
- Helper **`tooOld(real, version)`** — Sets the major to nothing (`undefined`) when the version is missing, otherwise `highestMajor(version)`, then returns whether `real in MAJORS` and the major is present and `major < MAJORS[real]!`.
- Helper **`realName(name, range)`** — Returns `/^npm:((?:@[^/]+\/)?[^@]+)@/.exec(range)?.[1]` (falling back to the name).
- Helper **`shown(name, real)`** — Returns whether the real is `name ? name : `${name} (${real})``.
- Helper **`overrideName(key)`** — Returns whether `/^(?:\*\*\/)*((?:@[^/@>]+\/)?[^@>/]+)$/.exec(key)?.[1]`.
- Helper **`forced(where, entries)`** — Delegates to `entries.flatMap(([key, value]) => { const name = overrideName(key); const version = nam…`.
- Sets the manifests to `["package.json", ...workspaceMemberDirs(root).map((dir) => path.join(dir, "package.…`.
- Returns `[...new Set(manifests.filter((file) => fs.existsSync(path.join(root, file))).flatMap((fil…`.

*Source: [doctor.ts:358–397](../../../../packages/vibestack/src/doctor.ts#L358-L397)*

### `omakase(root)`

Whether the project builds on the whole stack: `vibelang` mode, where a `typescript` or `specs-only` project brings its own runner and tools.

*Takes `root` (text); returns yes/no flag.*

- Tries to returns loadConfig(root).mode === "vibelang; if that fails, returns true.

*Source: [doctor.ts:400–402](../../../../packages/vibestack/src/doctor.ts#L400-L402)*

### `checkStack(root)`

*Takes `root` (text); returns `DoctorCheck`.*

Calls `stackProblems(root)` (What in the project's package.json files replaces a part of the stack, or depends on an older major version of one: a dependency, an optional one or one under an `npm:` alias; a peer, which the project must bring at that version; and an override at the root that forces every copy of the package to a version, in package.json or pnpm-workspace.yaml.), then returns an object containing `name`, `status`, and `detail` when the problems' length is missing, otherwise returns an object containing `name`, `status`, and `detail`.

*Source: [doctor.ts:404–408](../../../../packages/vibestack/src/doctor.ts#L404-L408)*

### `checkPnpm(root, required?)`

*Takes `root` (text) and optional `required` (yes/no flag); asynchronously returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkPnpm"])
    s2["otherPackageManager(root)"]
    s1 --> s2
    s3{"the other exists?"}
    s2 --> s3
    s4["Return { name: pnpm, status: omakase(root) …"]
    s3 -- "Yes" --> s4
    s5["onPath(pnpm)"]
    s3 --> s5
    s6{"the pnpm is missing?"}
    s5 --> s6
    s7["Return { name: pnpm, status: required ? fai…"]
    s6 -- "Yes" --> s7
    s8["exec(pnpm, [--version], root).catch(() = unde…"]
    s6 --> s8
    s9{"the response is missing or the response's s…?"}
    s8 --> s9
    s10["Return { name: pnpm, status: required ? fai…"]
    s9 -- "Yes" --> s10
    s11(["Return { name: pnpm, status: ok, detail: $…"])
    s9 --> s11
```

- Calls `otherPackageManager(root)` (What says the project has a package manager other than pnpm: another's lock file at the root or in a workspace package, a `packageManager` or `devEngines.packageManager` that names another or pnpm without its version, or workspaces listed in package.json, which pnpm does not read.).
- Returns an object containing `name`, `status`, and `detail` if the other exists.
- Calls `onPath("pnpm")`.
- Returns an object containing `name`, `status`, and `detail` if the pnpm is missing.
- Awaits `exec(pnpm, ["--version"], root).catch(() => undefined)`.
- Returns an object containing `name`, `status`, `detail`, and `pnpm` when the response is missing or the response's status is not 0, otherwise returns an object containing `name`, `status`, `detail`, and `pnpm`.

*Source: [doctor.ts:410–426](../../../../packages/vibestack/src/doctor.ts#L410-L426)*

### `checkDafny(install, hasNode)`

*Takes `install` (yes/no flag) and `hasNode` (yes/no flag); asynchronously returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkDafny"])
    s2["findDafny()"]
    s1 --> s2
    s3{"the dafny is missing and the install exists?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"the dafny is missing?"}
    s3 --> s5
    s6["Return { name: dafny, status: fail, detail:…"]
    s5 -- "Yes" --> s6
    s7["readDafnyVersionFast()"]
    s5 --> s7
    s8{"checked.problem?"}
    s7 --> s8
    s9["cachedDafnyDir()"]
    s8 -- "Yes" --> s9
    s10(["Return { name: dafny, status: ok, detail: …"])
    s8 --> s10
```

- Calls `findDafny()`.
- When the dafny is missing and the install exists:
  - Tries to updates the dafny to `await installDafny()`; if that fails, returns an object containing `name`, `status`, and `detail`.
- Returns an object containing `name`, `status`, and `detail` if the dafny is missing.
- Awaits `readDafnyVersionFast()`.
- When `checked.problem`:
  - Calls `cachedDafnyDir()`.
  - Sets the cached real to `fs.realpathSync(cachedDir)` when `fs.existsSync(cachedDir)`, otherwise the cached directory.
  - Sets the dafny real to `fs.realpathSync(dafny)` when `fs.existsSync(dafny)`, otherwise the dafny.
  - When the install exists and the dafny real does not start with cachedReal + path.sep:
    - Tries the following:
      - Awaits `installDafny()`.
      - Calls `findDafny()`.
      - Returns an object containing `name`, `status`, `detail`, and `DAFNY_VERSION` when the active exists and the active is not the installed, otherwise returns an object containing `name`, `status`, `detail`, `DAFNY_VERSION`, and `installed`.
      If `error (error)` occurs:
        - Returns an object containing `name`, `status`, and `detail`.
  - Returns an object containing `name`, `status`, and `detail`.
- Returns an object containing `name`, `status`, `detail`, and `dafny`.

*Source: [doctor.ts:428–468](../../../../packages/vibestack/src/doctor.ts#L428-L468)*

### `checkSolver(hasNode)`

The Z3 a proof runs (toolchain.ts, `solverCandidates`), and how to get the one bundled with the managed Dafny when it is another.

*Takes `hasNode` (yes/no flag); asynchronously returns `DoctorCheck`.*

Sets the managed to `(fs.existsSync(cachedDafnyDir()) ? fs.realpathSync(cachedDafnyDir()) : cachedDafnyD…`, then delegates to `resolveSolver().then( ({ path: chosen, version }) => ({ name: "z3", status: "ok", detai…`.

*Source: [doctor.ts:471–476](../../../../packages/vibestack/src/doctor.ts#L471-L476)*

### `checkQuint(root, install, hasNode)`

*Takes `root` (text), `install` (yes/no flag), and `hasNode` (yes/no flag); asynchronously returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkQuint"])
    s2["findBin(quint, root)"]
    s1 --> s2
    s3{"the quint is missing?"}
    s2 --> s3
    s4["Return { name: quint, status: fail, detail:…"]
    s3 -- "Yes" --> s4
    s5{"the install exists and !evaluatorIdentity(r…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"!evaluatorIdentity(root)?"}
    s5 --> s7
    s8["Return { name: quint, status: warn, detail:…"]
    s7 -- "Yes" --> s8
    s9(["Return { name: quint, status: ok, detail: …"])
    s7 --> s9
```

- Calls `findBin("quint", root)`.
- Returns an object containing `name`, `status`, and `detail` if the quint is missing.
- When the install exists and `!evaluatorIdentity(root)`:
  - Tries the following:
    - Walks through each pinned in `pinnedEvaluators(root)?.pinned ?? []`:
      - If `!fs.existsSync(pinned.file)`, awaits `installQuintEvaluator(pinned)` (Downloads the evaluator a Quint pins from its release, where Quint's own first-run downloader asks GitHub's API, which limits the addresses cloud containers, boxes and CI runners share.).
    If `error (error)` occurs:
      - Returns an object containing `name`, `status`, and `detail`.
- Returns an object containing `name`, `status`, `detail`, and `quint` when `!evaluatorIdentity(root)`, otherwise returns an object containing `name`, `status`, `detail`, and `quint`.

*Source: [doctor.ts:478–500](../../../../packages/vibestack/src/doctor.ts#L478-L500)*

### `checkChromium(root, install, hasNode)`

*Takes `root` (text), `install` (yes/no flag), and `hasNode` (yes/no flag); asynchronously returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkChromium"])
    s2["resolveChromiumPath(root)"]
    s1 --> s2
    s3{"the exe is missing?"}
    s2 --> s3
    s4["Return { name: chromium, status: warn, deta…"]
    s3 -- "Yes" --> s4
    s5{"the install exists?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the exe exists and fs.existsSync(exe)?"}
    s5 --> s7
    s8["chromiumVerificationFiles(both, exe, root)"]
    s7 -- "Yes" --> s8
    s9(["Return { name: chromium, status: warn, det…"])
    s7 --> s9
```

- Awaits `resolveChromiumPath(root)`.
- Returns an object containing `name`, `status`, and `detail` if the exe is missing.
- When the install exists:
  - Tries the following:
    - When the exe is missing or `!fs.existsSync(exe)` or `!(await checkChromiumReady("both", root))`:
      - Awaits `installChromium("both", root)`.
      - Updates the exe to `await resolveChromiumPath(root)`.
    If `error (error)` occurs:
      - Returns an object containing `name`, `status`, and `detail`.
- When the exe exists and `fs.existsSync(exe)`:
  - Calls `chromiumVerificationFiles("both", exe, root)`.
  - Returns an object containing `name`, `status`, `detail`, and `exe` when the both files is missing, otherwise returns `{ name: "chromium", status: "ok", detail: exe }`.
- Returns an object containing `name`, `status`, and `detail`.

*Source: [doctor.ts:502–525](../../../../packages/vibestack/src/doctor.ts#L502-L525)*

### `checkSkillLinks(root, hasNode)`

*Takes `root` (text) and `hasNode` (yes/no flag); returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkSkillLinks"])
    s2["Builds path from root / .agents/skills"]
    s1 --> s2
    s3{"!fs.existsSync(canonical)?"}
    s2 --> s3
    s4["Return { name: skills, status: warn, detail…"]
    s3 -- "Yes" --> s4
    s5["Set missing"]
    s3 --> s5
    s6["Set elsewhere"]
    s5 --> s6
    s7["For each agent in GENERATED_AGENT_DIRECTORIES"]
    s6 --> s7
    s8["Set claude"]
    s7 --> s8
    s9{"the claude is absent?"}
    s8 --> s9
    s10["Appends CLAUDE.md to missing"]
    s9 -- "Yes" --> s10
    s11{"missing.length or elsewhere.length?"}
    s9 --> s11
    s12["Return { name: skills, status: warn, detail…"]
    s11 -- "Yes" --> s12
    s13{"the claude is own and holdsMarkedBlock(read…?"}
    s11 --> s13
    s14["Return { name: skills, status: warn, detail…"]
    s13 -- "Yes" --> s14
    s15{"claudeMdImportsOldBlock(root)?"}
    s13 --> s15
    s16["Return { name: skills, status: warn, detail…"]
    s15 -- "Yes" --> s16
    s17{"the claude is own?"}
    s15 --> s17
    s18["Return { name: skills, status: warn, detail…"]
    s17 -- "Yes" --> s18
    s19{"the claude is elsewhere?"}
    s17 --> s19
    s20["Return { name: skills, status: warn, detail…"]
    s19 -- "Yes" --> s20
    s21(["Return { name: skills, status: ok, detail:…"])
    s19 --> s21
```

- Builds a temporary path alongside the destination.
- Returns an object containing `name`, `status`, and `detail` if `!fs.existsSync(canonical)`.
- Sets the missing to an empty list.
- Sets the elsewhere to an empty list.
- Walks through each agent in the generated agent directories (`GENERATED_AGENT_DIRECTORIES`):
  - Builds a temporary path alongside the destination.
  - When `!(fs.lstatSync(dest, { throwIfNoEntry: false }))`:
    - Calls `fs.lstatSync(path.join(root, agent), { throwIfNoEntry: false })`.
    - When the parent is missing or `parent.isDirectory()`:
      - Appends ``${agent}/skills`` to the missing.
      - Skips to the next iteration.
    - Sets the target to `parent.isSymbolicLink() ? (() => { try { return fs.realpathSync(path.join(root, age…`.
    - Appends whether the target is `undefined ? `${agent} is not a directory, so \`$…` to the elsewhere.
- Sets the claude to `claudeMdReads(root)` when `fs.existsSync(path.join(root, "AGENTS.md"))`, otherwise "reads".
- If the claude is "absent", appends "CLAUDE.md" to the missing.
- Returns an object containing `name`, `status`, and `detail` if `missing.length` or `elsewhere.length`.
- Returns an object containing `name`, `status`, and `detail` if the claude is "own" and `holdsMarkedBlock(readOptional(path.join(root, "CLAUDE.md")))`.
- Returns an object containing `name`, `status`, and `detail` if `claudeMdImportsOldBlock(root)`.
- Returns an object containing `name`, `status`, and `detail` if the claude is "own".
- Returns an object containing `name`, `status`, and `detail` when the claude is "elsewhere", otherwise returns an object containing `name`, `status`, and `detail`.

*Source: [doctor.ts:527–562](../../../../packages/vibestack/src/doctor.ts#L527-L562)*

### `checkManifest(root, hasNode)`

*Takes `root` (text) and `hasNode` (yes/no flag); returns `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkManifest"])
    s2["Builds path from root / .agents/.vibestack-ma…"]
    s1 --> s2
    s3{"!fs.existsSync(manifestFile)?"}
    s2 --> s3
    s4["Return { name: manifest, status: warn, deta…"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Builds a temporary path alongside the destination.
- Returns an object containing `name`, `status`, and `detail` if `!fs.existsSync(manifestFile)`.
- Tries the following:
  - Parses `fs.readFileSync(manifestFile, "utf8")` as JSON.
  - Returns an object containing `name`, `status`, and `detail` if the parsed is missing or the parsed is not an object or the parsed's files is missing or the parsed's files is not an object.
  - Sets the modified to an empty list.
  - Sets the missing to an empty list.
  - Resolves path from `root`.
  - Walks through each entry (`rel` and `expectedHash`) in `Object.entries(parsed.files)`:
    - Calls `rel.replaceAll("\\", "/")`.
    - Resolves path from `resolvedRoot` / `rel`.
    - Computes relative path from `resolvedRoot` to `full`.
    - Returns an object containing `name`, `status`, and `detail` if the normalized is missing or the normalized starts with "/" or the relative starts with ".." or the relative is absolute.
    - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
    - When the stat is missing:
      - Appends the direction to the missing.
    - Otherwise:
      - When `!stat.isFile()`:
        - Appends the direction to the modified.
      - Otherwise:
        - Calls `fileDigest(full)`.
        - If the current hash is not the expected hash, appends the direction to the modified.
  - Returns an object containing `name`, `status`, and `detail` if `missing.length`.
  - Returns an object containing `name`, `status`, and `detail` when `modified.length`, otherwise returns an object containing `name`, `status`, and `detail`.
  If `error (error)` occurs:
    - Returns an object containing `name`, `status`, and `detail`.

*Source: [doctor.ts:564–604](../../../../packages/vibestack/src/doctor.ts#L564-L604)*

### `hasAlchemyProject(root)`

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasAlchemyProject"])
    s2["Set dirs"]
    s1 --> s2
    s3{"dirs.some((dir) = fs.existsSync(path.join(d…?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"fs.globSync(apps/*/alchemy.run.ts, { cwd: r…?"}
    s3 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["Builds path from root / package.json"]
    s5 --> s7
    s8{"!fs.existsSync(pkgPath)?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["Protected scope + error handlers"]
    s8 --> s10
```

- Sets the dirs to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
- Returns true if `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`.
- Returns true if `fs.globSync("apps/*/alchemy.run.ts", { cwd: root }).length` exceeds 0.
- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(pkgPath)`.
- Tries the following:
  - Parses `fs.readFileSync(pkgPath, "utf8")` as JSON.
  - Returns whether `Boolean(parsed.dependencies && "alchemy" in parsed.dependencies)` or `Boolean(parsed.devDep…`.
  On failure:
    - Returns false.

*Source: [doctor.ts:606–622](../../../../packages/vibestack/src/doctor.ts#L606-L622)*

### `hasCloudflareAlchemyProfile(profilePath)`

*Takes `profilePath` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasCloudflareAlchemyProfile"])
    s2{"!fs.existsSync(profilePath)?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

- Returns false if `!fs.existsSync(profilePath)`.
- Tries the following:
  - Reads file `profilePath`.
  - Parses `raw` as JSON.
  - Returns false if the parsed is missing or the parsed is not an object.
  - Delegates to `/"cloudflare"/i.test(raw)`.
  On failure:
    - Returns false.

*Source: [doctor.ts:624–634](../../../../packages/vibestack/src/doctor.ts#L624-L634)*

### `checkAlchemy(root, env?)`

*Takes `root` (text) and optional `env` (`Readonly<Record<string, string` or `undefined>>`); returns optional `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkAlchemy"])
    s2{"the root does not have alchemy project?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set alchemy bin"]
    s2 --> s4
    s5{"the alchemy bin is missing?"}
    s4 --> s5
    s6["Return { name: alchemy, status: warn, detai…"]
    s5 -- "Yes" --> s6
    s7["Boolean(env.CLOUDFLARE_API_TOKEN // (env.CLOU…"]
    s5 --> s7
    s8["Builds path from os.homedir() / .alchemy / pr…"]
    s7 --> s8
    s9["hasCloudflareAlchemyProfile(profilePath)"]
    s8 --> s9
    s10{"the has environment authentication exists?"}
    s9 --> s10
    s11["Return { name: alchemy, status: ok, detail:…"]
    s10 -- "Yes" --> s11
    s12{"the has profile exists?"}
    s10 --> s12
    s13["Return { name: alchemy, status: ok, detail:…"]
    s12 -- "Yes" --> s13
    s14(["Return { name: alchemy, status: warn, deta…"])
    s12 --> s14
```

- Returns nothing (`undefined`) if the root does not have alchemy project.
- Sets the alchemy bin to `findBin("alchemy", root)` (falling back to `onPath("alchemy")`).
- Returns an object containing `name`, `status`, and `detail` if the alchemy bin is missing.
- Calls `Boolean(env.CLOUDFLARE_API_TOKEN || (env.CLOUDFLARE_API_KEY && env.CLOUDFLARE_EMAIL))`.
- Builds a temporary path alongside the destination.
- Calls `hasCloudflareAlchemyProfile(profilePath)`.
- Returns an object containing `name`, `status`, `detail`, and `alchemyBin` if the has environment authentication exists.
- Returns an object containing `name`, `status`, `detail`, and `alchemyBin` when the has profile exists, otherwise returns an object containing `name`, `status`, `detail`, and `alchemyBin`.

*Source: [doctor.ts:636–660](../../../../packages/vibestack/src/doctor.ts#L636-L660)*

### `checkWorktrees(root, hasNode)`

*Takes `root` (text) and `hasNode` (yes/no flag); asynchronously returns optional `DoctorCheck`.*

Awaits `staleWorktrees(root).catch(() => undefined)`, then returns nothing (`undefined`) when the stale is missing, otherwise returns `stale.count ? { name: "worktrees", status: "warn", detail: `${stale.count} stale worktree…`.

*Source: [doctor.ts:662–668](../../../../packages/vibestack/src/doctor.ts#L662-L668)*

### `checkWorktreeHook(root)`

*Takes `root` (text); returns optional `DoctorCheck`.*

Calls `worktreeHookStatus(root)`, then returns whether the hook exists and `{ name: "worktree hook", status: hook.ok ? "ok" : "warn", detail: hook.detail }`.

*Source: [doctor.ts:670–673](../../../../packages/vibestack/src/doctor.ts#L670-L673)*

### `checkToolGuard(root)`

*Takes `root` (text); returns optional `DoctorCheck`.*

Calls `toolGuardStatus(root)`, then returns whether the guard exists and `{ name: "tool guard", status: guard.ok ? "ok" : "warn", detail: guard.detail }`.

*Source: [doctor.ts:675–678](../../../../packages/vibestack/src/doctor.ts#L675-L678)*

### `severityOf(setting)`

A rule's severity as ESLint reads a setting: 0 off, 1 warn, 2 error.

*Takes `setting`; returns number.*

Sets the level to the first item in the setting when the setting is an array, otherwise the setting, then returns `typeof level === "number" ? level : ({ off: 0, warn: 1, error: 2 } as Record<string, numb…`.

*Source: [doctor.ts:727–730](../../../../packages/vibestack/src/doctor.ts#L727-L730)*

### `unignoredUnder(root, dirs)`

The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead.

*Takes `root` (text) and `dirs` (list of text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["unignoredUnder"])
    s2["Set git(args)"]
    s1 --> s2
    s3["Set own"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["Set scratch"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
```

- Helper **`git(args)`** — Delegates to `execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], time…`.
- Sets the own to nothing (`undefined`).
- Tries the following:
  - Calls `git(["-C", root, "check-ignore", "-q", "."])`.
  - Updates the own to false.
  If `error (error)` occurs:
    - Updates the own to whether `(error as { status?: unknown }).status` is 1.
- Sets the scratch to nothing (`undefined`).
- Tries the following:
  - When the own is missing:
    - Updates the scratch to `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-lint-files…`.
    - Calls `git(["init", "-q", "--bare", scratch])`.
  - Sets the where to `["--git-dir", scratch, "--work-tree", root, "-C", root]` when the scratch exists, otherwise `["-C", root]`.
  - Filters `git([...where, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...dirs]).split("\0")` to items `Boolean`.
  On failure:
    - Returns nothing (`undefined`).
  Always afterwards: if the scratch exists, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [doctor.ts:737–759](../../../../packages/vibestack/src/doctor.ts#L737-L759)*

### `ownSourceFiles(root)`

Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once.

*Takes `root` (text); returns list of `OwnFile`.*

```mermaid
flowchart TD
    s1(["ownSourceFiles"])
    s2["Filters workspaceMemberDirs(root) ((dir) = { …"]
    s1 --> s2
    s3{"the members is empty?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set vibe"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Set patterns"]
    s6 --> s7
    s8["Sorts [...new Set(members)]"]
    s7 --> s8
    s9["Set inside(dir, file)"]
    s8 --> s9
    s10["unignoredUnder(root, members)"]
    s9 --> s10
    s11["Set by member"]
    s10 --> s11
    s12["For each file in listed ?? innermost.flatMap(…"]
    s11 --> s12
    s13["[...new Set(members)].flatMap((member) = [...…"]
    s12 --> s13
```

- Filters `workspaceMemberDirs(root)` to items where `{ const manifest = readOptional(path.join(root, di…`.
- Returns an empty list if the members is empty.
- Sets the vibe to nothing (`undefined`).
- Tries the following:
  - Calls `createRequire(path.join(root, "package.json")).resolve("vibelang/eslint")`.
  - Updates the vibe to true.
  On failure:
    - Updates the vibe to false.
- Sets the patterns to `[LINTED_SOURCE, VIBE_SOURCE]` when the vibe exists, otherwise `[LINTED_SOURCE]`.
- Sorts `[...new Set(members)]`.
- Helper **`inside(dir, file)`** — Returns whether the directory is "." or the file starts with `${dir}/`.
- Calls `unignoredUnder(root, members)` (The files a project holds and git does not ignore under each of some directories, as git lists them. Where no repository holds the project, or the one around it ignores it, git lists them through a repository of its own made for the asking, so the project's .gitignore files still leave out build output; undefined without git, where the caller globs instead.).
- Sets the by member to `new Map<string, string[]>()`.
- Walks through each file in `listed ?? innermost.flatMap((dir) => fs.globSync(patterns, …`:
  - Finds the entry in the innermost where `inside(dir, file)`.
  - When the member is present:
    - Sets the files to `byMember.get(member)` (falling back to an empty list).
    - Appends whether the member is `"." ? file : file.slice(member.length + 1)` to the files.
    - Saves the member in the by member.
- Delegates to `[...new Set(members)].flatMap((member) => [...new Set(byMember.get(member) ?? [])] .fil…`.

*Source: [doctor.ts:769–794](../../../../packages/vibestack/src/doctor.ts#L769-L794)*

### `canonicalDir(dir)`

*Takes `dir` (text); returns text.*

- Tries to delegates to `fs.realpathSync(dir)`; if that fails, resolves path from `dir`.

*Source: [doctor.ts:798–800](../../../../packages/vibestack/src/doctor.ts#L798-L800)*

### `projectUsesEslint(root)`

Whether this project uses ESLint itself (an eslint.config.* in it or a package/catalog entry for eslint), rather than inheriting a parent directory's node_modules.

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["projectUsesEslint"])
    s2["Set dirs"]
    s1 --> s2
    s3{"dirs.some((dir) = ESLINT_CONFIG_FILES.some(…?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5["readOptional(path.join(root, pnpm-workspace.y…"]
    s3 --> s5
    s6{"the workspace is set and [...catalogs(works…?"}
    s5 --> s6
    s7["Return true"]
    s6 -- "Yes" --> s7
    s8["readOptional(path.join(root, package.json))"]
    s6 --> s8
    s9{"the manifest is present?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11(["Return false"])
    s9 --> s11
```

- Sets the dirs to `[".", ...workspaceMemberDirs(root)]`.
- Returns true if `dirs.some((dir) => ESLINT_CONFIG_FILES.some((file) => fs.existsSync(path.join(root, dir, file))))`.
- Calls `readOptional(path.join(root, "pnpm-workspace.yaml"))`.
- Returns true if the workspace is set and `[...catalogs(workspace).values()].some((map) => map.has("eslint"))`.
- Calls `readOptional(path.join(root, "package.json"))`.
- When the manifest is present:
  - Tries the following:
    - Parses `manifest` as JSON.
    - Returns true if `"eslint" in (pkg.dependencies ?? {})` or `"eslint" in (pkg.devDependencies ?? {})`.
    On failure: handles it with ``.
- Returns false.

*Source: [doctor.ts:803–816](../../../../packages/vibestack/src/doctor.ts#L803-L816)*

### `checkLint(root)`

Whether the project's ESLint config, as ESLint itself resolves it in the project's directory, lints all of each workspace member's own code with the rules vibestackConfig sets there at "error": the edit that loosens it has no previous value in the config, so only the result shows it. Files with the same problem are named together.

*Takes `root` (text); asynchronously returns optional `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkLint"])
    s2{"!projectUsesEslint(root)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set entry"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["ownSourceFiles(root)"]
    s5 --> s6
    s7["Maps each item of own (({ file }) = file)"]
    s6 --> s7
    s8["Set member of"]
    s7 --> s8
    s9{"the files is empty?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Set advice"]
    s9 --> s11
    s12["exec(process.execPath, [--input-type=module, …"]
    s11 --> s12
    s13["Set probes"]
    s12 --> s13
    s14["outcome.stdout.lastIndexOf(PROBE_MARK)"]
    s13 --> s14
    s15["Protected scope + error handlers"]
    s14 --> s15
    s16{"the outcome's status is not 0 or the probes…?"}
    s15 --> s16
    s17["Filters outcome.stderr.split(\n).map((line)…"]
    s16 -- "Yes" --> s17
    s18["Set groups"]
    s16 --> s18
    s19["Set add(key, say, rel)"]
    s18 --> s19
    s20["canonicalDir(root)"]
    s19 --> s20
    s21["Set outside"]
    s20 --> s21
    s22["For each probe in probes"]
    s21 --> s22
    s23["Maps each item of [...groups.values()] (({ sa…"]
    s22 --> s23
    s24["Joins [...outside].map(([where, globs]) = add…"]
    s23 --> s24
    s25["Set remedy"]
    s24 --> s25
```

- Returns nothing (`undefined`) if `!projectUsesEslint(root)`.
- Sets the entry to nothing (`undefined`).
- Tries to updates the entry to `createRequire(path.join(root, "package.json")).resolve("esl…`; if that fails, returns nothing (`undefined`).
- Calls `ownSourceFiles(root)` (Every source file of each workspace member that is the project's own code, sorted, to ask the project's ESLint config about: its scripts, and its VibeLang modules when the project lints them; not what git ignores, such as build output. A file of a member nested in another is the inner member's, once.).
- Transforms each item of the own.
- Sets the member of to `new Map(own.map(({ file, member }) => [file, member]))`.
- Returns nothing (`undefined`) if the files is empty.
- Sets the advice to apply vibestackConfig from vibestack/eslint to all of the project's own code, igno….
- Awaits `exec(process.execPath, ["--input-type=module", "-e", LINT_PROBE], root, process.env, JS…`.
- Sets the probes to nothing (`undefined`).
- Calls `outcome.stdout.lastIndexOf(PROBE_MARK)`.
- Tries to updates the probes to whether the answer is `-1 ? [] : JSON.parse(outcome.stdout.slice(answer…`; if that fails, updates the probes to an empty list.
- When the outcome's status is not 0 or the probes' length is not the files' length:
  - Filters `outcome.stderr.split("\n").map((line) => line.trim())` to items `Boolean`.
  - Calls `lines.find((line) => /^\w*Error\b.*?: /.test(line))?.replace(/^\w*Error\b.*?: /, "")`.
  - When the outcome's status is 0 and the thrown is missing:
    - Calls `[...lines, ...outcome.stdout.slice(0, answer === -1 ? undefined : answer).split("\n").m…`.
    - Returns an object containing `name`, `status`, and `detail`.
  - Returns an object containing `name`, `status`, and `detail`.
- Sets the groups to `new Map<string, { say: (list: string, many: boolean) => string; files: string[] }>()`.
- Helper **`add(key, say, rel)`:**
  - Sets the group to `groups.get(key)` (falling back to `{ say, files: [] }`).
  - Appends the direction to the group's files.
  - Saves the key in the groups.
- Calls `canonicalDir(root)`.
- Sets the outside to `new Map<string, Set<string>>()`.
- Walks through each probe in the probes:
  - Joins `path.relative(root, probe.file).split(path.sep)` with "/".
  - When `probe.config` and `path.relative(realRoot, canonicalDir(probe.config)).startsWith("..")`:
    - Calls `add("outside", (list, many) => `${list} ${many ? "have" : "has"} no ESLint config in th…`.
    - Skips to the next iteration.
  - Sets the where to `path.relative(root, probe.config).split(path.sep).join("/")` when `probe.config`, otherwise the E….
  - When its ignored is present:
    - When `/no matching configuration/i.test(probe.ignored)`:
      - Calls `add(`none ${where}`, (list, many) => `${list} ${many ? "match" : "matches"} no entry of…`.
    - Otherwise:
      - Calls `add(`ignored ${where}`, (list, many) => `${list} ${many ? "are" : "is"} ignored by ${wh…`.
    - Skips to the next iteration.
  - Sets the rules to its rules (falling back to an empty object).
  - Sets the by state to `new Map<string, string[]>()`.
  - Walks through each rule in `new Set([...OWN_CODE_RULES, ...Object.keys(rules).filter((n…`:
    - Sets the state to rule in rules ? ["off", "warn", ""][severityOf(rules[rule])] ?? "" : "not set.
    - If the state exists, saves the state in the by state.
  - Joins `[...byState].map(([state, names]) => `${names.join(", ")} ${state}`)` with " and ".
  - Sets the unset to `byState.get("not set")` when the by state's size is 1, otherwise nothing (`undefined`).
  - When the unset exists and `OWN_CODE_RULES.every((rule) => unset.includes(rule))` and `probe.config` and `/\bvibestackConfig\b/.test(readOptional(probe.config) ?? "…`:
    - Joins `path.relative(root, path.dirname(probe.config)).split(path.sep)` with "/".
    - Calls `path.posix.relative(base, memberOf.get(probe.file) ?? path.posix.dirname(rel))`.
    - Updates `Stores `where` → `(outside.get(where) ?? new Set()).add(`"${inner…` in `outside``.
    - Calls `add(`own ${where}`, (list, many) => `${where} applies vibestackConfig but its own optio…`.
  - Otherwise:
    - If the summary exists, calls `add(`rules ${where} ${summary}`, (list) => `${where} lints ${list} with ${summary}`, re…`.
- Transforms each item of `[...groups.values()]`.
- Joins `[...outside].map(([where, globs]) => `add ${[...globs].join(", ")} to vibestackConfig's own option${where.includes("/") ? ` in ${where}` : ""}`)` with ", and ".
- Sets the remedy to the advice when the outside's size is 0, otherwise `[...groups.keys()].every((key) => key.startsWith("own…`.
- Returns `problems.length ? { name: "lint", status: "fail", detail: `${problems.join("; ")}: ${reme…`.

*Source: [doctor.ts:823–882](../../../../packages/vibestack/src/doctor.ts#L823-L882)*

### `dirHasWebOrExploreEvidence(dir)`

*Takes `dir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["dirHasWebOrExploreEvidence"])
    s2{"WEB_FILES.some((rel) = fs.existsSync(path.j…?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["Builds path from dir / package.json"]
    s2 --> s4
    s5{"!fs.existsSync(pkgFile)?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Returns true if `WEB_FILES.some((rel) => fs.existsSync(path.join(dir, rel)))`.
- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(pkgFile)`.
- Tries the following:
  - Parses `fs.readFileSync(pkgFile, "utf8")` as JSON.
  - Sets the deps to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
  - Checks whether any item in the web deps (`WEB_DEPS`) satisfies `name in deps`.
  On failure:
    - Returns false.

*Source: [doctor.ts:900–914](../../../../packages/vibestack/src/doctor.ts#L900-L914)*

### `projectHasWebOrExploreEvidence(root, candidateDirs)`

*Takes `root` (text) and `candidateDirs` (list of text); returns yes/no flag.*

- Sets the dirs to `new Set<string>([ ...candidateDirs, root, ...workspaceMemberDirs(root).map((rel) =>…`.
- Walks through each directory in the dirs:
  - Returns true if `dirHasWebOrExploreEvidence(dir)`.
- Returns false.

*Source: [doctor.ts:916–926](../../../../packages/vibestack/src/doctor.ts#L916-L926)*

### `projectHasFileInDirs(root, dirs, rel)`

*Takes `root` (text), `dirs` (list of text), and `rel` (text); returns yes/no flag.*

- Walks through each directory in `new Set<string>([root, ...dirs])`:
  - Returns true if `fs.existsSync(path.join(dir, rel))`.
- Returns false.

*Source: [doctor.ts:928–933](../../../../packages/vibestack/src/doctor.ts#L928-L933)*

### `projectUsesAnchor(root, solanaDirs)`

*Takes `root` (text) and `solanaDirs` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["projectUsesAnchor"])
    s2["Set dirs"]
    s1 --> s2
    s3{"!dirs.some((dir) = fs.existsSync(path.join(…?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Set cargo files"]
    s3 --> s5
    s6["For each dir in dirs"]
    s5 --> s6
    s7["Checks whether any item in cargoFiles matches…"]
    s6 --> s7
```

- Sets the dirs to `[...new Set<string>([root, ...solanaDirs])]`.
- Returns false if `!dirs.some((dir) => fs.existsSync(path.join(dir, "Anchor.toml")))`.
- Sets the cargo files to an empty list.
- Walks through each directory in the dirs:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(direct)`, appends the direct to the cargo files.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(programsDir)`:
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(programsDir, { withFileTypes: true })`:
        - When `entry.isDirectory()`:
          - Builds a temporary path alongside the destination.
          - If `fs.existsSync(nested)`, appends the nested to the cargo files.
      On failure:
        - Skips to the next iteration.
- Checks whether any item in the cargo files satisfies `{ try { return /\banchor-lang\b/.test(fs.readFile…`.

*Source: [doctor.ts:935–962](../../../../packages/vibestack/src/doctor.ts#L935-L962)*

### `readRawDefaultLang(root)`

*Takes `root` (text); returns optional `TargetLang`.*

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(configFile)`.
- Tries the following:
  - Parses `fs.readFileSync(configFile, "utf8")` as JSON.
  - Returns `parsed?.defaults?.lang`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [doctor.ts:964–973](../../../../packages/vibestack/src/doctor.ts#L964-L973)*

### `readRawVerifyModes(root)`

*Takes `root` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["readRawVerifyModes"])
    s2["Set modes"]
    s1 --> s2
    s3["Builds path from root / vibestack.json"]
    s2 --> s3
    s4{"!fs.existsSync(configFile)?"}
    s3 --> s4
    s5["Return modes"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
    s7(["Return modes"])
    s6 --> s7
```

- Sets the modes to `new Set<string>()`.
- Builds a temporary path alongside the destination.
- Returns the modes if `!fs.existsSync(configFile)`.
- Tries the following:
  - Parses `fs.readFileSync(configFile, "utf8")` as JSON.
  - Helper **`add(mode)`** — If the mode is a string and the mode exists and the mode is not "none", adds the mode to the modes.
  - Calls `add(parsed?.stages?.verify)`.
  - Calls `add(parsed?.defaults?.stages?.verify)`.
  - Walks through each owner in `Object.values(parsed?.spec?.owners ?? {})`:
    - When the owner exists and the owner is an object:
      - Calls `add(owner.verify)`.
      - Calls `add(owner.stages?.verify)`.
  On failure:
    - Returns the modes.
- Returns the modes.

*Source: [doctor.ts:975–998](../../../../packages/vibestack/src/doctor.ts#L975-L998)*

### `resolveActiveTargetContext(root)`

*Takes `root` (text); returns `ActiveTargetContext`.*

- Resolves path from `root`.
- Checks whether `path.join(resolvedRoot, "package.json")` exists.
- Checks whether `path.join(resolvedRoot, "pnpm-workspace.yaml")` exists.
- Sets the config to nothing (`undefined`).
- Tries to updates the config to `loadConfig(resolvedRoot)`; if that fails, updates the config to nothing (`undefined`).
- Sets the targets set to `new Set<TargetLang>()`.
- Sets the dirs by target to `new Map<TargetLang, string[]>()`.
- Sets the verify modes by target to `new Map<TargetLang, Set<VerifyStageMode>>()`.
- Helper **`addTarget(lang, dir, verify)`:**
  - Adds the language to the targets set.
  - Sets the dirs to `dirsByTarget.get(lang)` (falling back to an empty list).
  - If `!dirs.includes(dir)`, appends the directory to the dirs.
  - Saves the language in the dirs by target.
  - Sets the modes to `verifyModesByTarget.get(lang)` (falling back to `new Set<VerifyStageMode>()`).
  - Adds the verify to the modes.
  - Saves the language in the verify modes by target.
- Sets the owner configs to `Object.values(config.spec.ownerConfigs)` when the config exists, otherwise an empty list.
- Calls `readRawDefaultLang(resolvedRoot)`.
- Sets the has web owner to nothing (`undefined`).
- Sets the python uses ty to false.
- Sets the python types modes to `new Set<string>()`.
- Sets the saw python owner to false.
- Sets the python needs tests to false.
- Sets the saw rust owner to false.
- Sets the saw rust audit active to false.
- Helper **`recordPythonOwner(typesMode, testsMode)`:**
  - Updates the saw python owner to true.
  - When the types mode exists:
    - Adds the types mode to the python types modes.
    - If the types mode is "ty", updates the python uses ty to true.
  - If the tests mode is not "skip", updates the python needs tests to true.
- Helper **`recordRustAudit(auditMode)`** — Updates the saw rust owner to true, then if the audit mode is not "skip", updates the saw rust audit active to true.
- When the owner configs is non-empty:
  - Walks through each owner in the owner configs:
    - Sets the abs directory to `path.join(resolvedRoot, owner.dir)` when `owner.dir`, otherwise the resolved root.
    - Walks through each language in its targets:
      - Calls `addTarget(lang, absDir, owner.stages.verify)`.
    - If `owner.targets.includes("python")`, calls `recordPythonOwner(owner.stages.types, owner.stages.tests)`.
    - If `owner.targets.includes("rust")` or `owner.targets.includes("solana")`, calls `recordRustAudit(owner.stages.audit)`.
  - If the raw default language exists and the targets set does not contain the raw default language, calls `addTarget(rawDefaultLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
  - If `config?.rootOwner.targets.includes("python")`, calls `recordPythonOwner(config.rootOwner.stages.types, config.rootOwner.stages.tests)`.
  - If `config?.rootOwner.targets.includes("rust")` or `config?.rootOwner.targets.includes("solana")`, calls `recordRustAudit(config.rootOwner.stages.audit)`.
  - Sets the root explore active to whether `Boolean(config?.explore?.command || config?.explore?.url)` and `config?.rootOwner.stag…`.
  - Updates the has web owner to `rootExploreActive || ownerConfigs.some((owner) => { if (own…`.
- Otherwise:
  - Sets the root language to nothing (`undefined`).
  - When the raw default language exists:
    - Updates the root language to the raw default language.
  - Otherwise:
    - When the config exists and the config's mode is "specs-only" or the config's defaults language is not "vibelang":
      - Updates the root language to the config's defaults language.
    - Otherwise:
      - When the has package JSON is missing:
        - Updates the root language to `detectOwnerLang(resolvedRoot) ?? config?.defaults.lang ?? "…`.
      - Otherwise:
        - Updates the root language to config?.defaults.lang ?? "vibelang.
  - Calls `addTarget(rootLang, resolvedRoot, config?.rootOwner.stages.verify ?? "none")`.
  - If the root language is "python", calls `recordPythonOwner(config?.rootOwner.stages.types, config?.rootOwner.stages.tests)`.
  - If the root language is "rust" or the root language is "solana", calls `recordRustAudit(config?.rootOwner.stages.audit)`.
  - Calls `Boolean( config?.explore?.command || config?.explore?.url || config?.rootOwner.explore?…`.
  - Sets the explore skipped to config?.rootOwner.stages.explore === "skip.
  - Updates the has web owner to whether the explore skipped is missing and `(hasConfiguredExplore || (WEB_LANGS.has(…`.
- Sets the targets to `[...targetsSet]`.
- Sets the has node project to `hasPackageJson || hasWorkspaceYaml || targets.some((lang) => WEB_LANGS.has(lang))`.
- Returns an object containing `targets`, `verifyModesByTarget`, and `hasNodeProject`.

*Source: [doctor.ts:1000–1106](../../../../packages/vibestack/src/doctor.ts#L1000-L1106)*

### `projectNeedsChromium(root)`

*Takes `root` (text); returns yes/no flag.*

Returns `resolveActiveTargetContext(root).hasWebOwner`.

*Source: [doctor.ts:1108–1110](../../../../packages/vibestack/src/doctor.ts#L1108-L1110)*

### `defaultFindBinary(name, extraDirs, root)`

*Takes `name` (text), `extraDirs` (list of text), and `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["defaultFindBinary"])
    s2["findBin(name, root)"]
    s1 --> s2
    s3{"the from project exists?"}
    s2 --> s3
    s4["Return fromProject"]
    s3 -- "Yes" --> s4
    s5["onPath(name)"]
    s3 --> s5
    s6{"the from path exists?"}
    s5 --> s6
    s7["Return fromPath"]
    s6 -- "Yes" --> s7
    s8["Set exe name"]
    s6 --> s8
    s9["For each dir in extraDirs"]
    s8 --> s9
    s10(["Return undefined"])
    s9 --> s10
```

- Calls `findBin(name, root)`.
- Returns the from project if the from project exists.
- Calls `onPath(name)`.
- Returns the from path if the from path exists.
- Sets the exe name to whether the process' platform is "win32" and the name does not end with ".exe" and `!name.endsWith(".bat") ? …`.
- Walks through each directory in the extra dirs:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns the candidate.
    On failure:
      - Skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [doctor.ts:1112–1128](../../../../packages/vibestack/src/doctor.ts#L1112-L1128)*

### `defaultReadVersion(bin, args, cwd)`

*Takes `bin` (text), `args` (list of text), and `cwd` (text); asynchronously returns optional text.*

Awaits `exec(bin, [...args], cwd).catch(() => undefined)`, returns nothing (`undefined`) if the response is missing or the response's status is not 0, finds the matching item in ``${res.stdout}\n${res.stderr}`.trim().split(/\r?\n/)` ((entry) => entry.trim().length > 0), and trims whitespace from `line`.

*Source: [doctor.ts:1130–1135](../../../../packages/vibestack/src/doctor.ts#L1130-L1135)*

### `findGradleWrapper(dirs, root)`

*Takes `dirs` (list of text) and `root` (text); returns optional text.*

- Sets the wrapper name to "gradlew.bat" when the process' platform is "win32", otherwise "gradlew".
- Walks through each directory in `[...dirs, root]`:
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(candidate)`.
- Returns nothing (`undefined`).

*Source: [doctor.ts:1137–1144](../../../../packages/vibestack/src/doctor.ts#L1137-L1144)*

### `buildTargetProbes(root, ctx, findBinary, ci)`

*Takes `root` (text), `ctx` (`ActiveTargetContext`), `findBinary` (function returning text or `un…`), and `ci` (yes/no flag); returns list of `ToolchainProbe`.*

- Calls `polyglotBinDirs(root, ctx)`.
- Sets the probes to an empty list.
- Sets the seen to `new Set<string>()`.
- Helper **`add(probe)`:**
  - Returns if the seen already contains the probe's name.
  - Adds the probe's name to the seen.
  - Appends the probe to the probes.
- Helper **`addRustVerifiers(verifyModes)`** — If `verifyModes?.has("kani")`, calls `add({ name: "cargo-kani", bin: "cargo-kani", versionArgs: ["--version"], extraDirs: car…`, then if `verifyModes?.has("verus")`, calls `add({ name: "verus", bin: "verus", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
- Walks through each target in the ctx's targets:
  - When the target is "rust":
    - Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
    - Calls `add({ name: "rustc", bin: "rustc", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
    - Calls `addRustVerifiers(ctx.verifyModesByTarget.get("rust"))`.
  - Otherwise:
    - When the target is "python":
      - Calls `Boolean(findBinary("uv", pythonDirs))`.
      - Sets the require pyright to whether the ctx's python types modes already contains "pyright" or the ctx's python types modes size is 0.
      - Calls `add({ name: "uv", bin: "uv", versionArgs: ["--version"], extraDirs: pythonDirs, missing…`.
      - Calls `add({ name: "python3", bin: "python3", versionArgs: ["--version"], extraDirs: pythonDir…`.
      - Calls `add({ name: "ruff", bin: "ruff", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
      - If the require pyright exists, calls `add({ name: "pyright", bin: "pyright", versionArgs: ["--version"], extraDirs: pythonDir…`.
      - If the ctx's python types modes already contains "basedpyright", calls `add({ name: "basedpyright", bin: "basedpyright", versionArgs: ["--version"], extraDirs:…`.
      - If the ctx's python types modes already contains "mypy", calls `add({ name: "mypy", bin: "mypy", versionArgs: ["--version"], extraDirs: pythonDirs, mis…`.
      - Calls `add({ name: "pytest", bin: "pytest", versionArgs: ["--version"], extraDirs: pythonDirs,…`.
      - If `ctx.verifyModesByTarget.get("python")?.has("crosshair")`, calls `add({ name: "crosshair", bin: "crosshair", versionArgs: ["check", "--help"], extraDirs:…`.
      - If `ctx.verifyModesByTarget.get("python")?.has("audit")`, calls `add({ name: "pip-audit", bin: "pip-audit", versionArgs: ["--version"], extraDirs: pytho…`.
    - Otherwise:
      - When the target is "solidity":
        - Calls `ctx.verifyModesByTarget.get("solidity")`.
        - Calls `add({ name: "forge", bin: "forge", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
        - Calls `add({ name: "anvil", bin: "anvil", versionArgs: ["--version"], extraDirs: foundryDirs, …`.
        - If `verifyModes?.has("halmos")`, calls `add({ name: "halmos", bin: "halmos", versionArgs: ["--version"], extraDirs: foundryDirs…`.
        - If `verifyModes?.has("kontrol")`, calls `add({ name: "kontrol", bin: "kontrol", versionArgs: ["--version"], extraDirs: foundryDi…`.
      - Otherwise:
        - When the target is "solana":
          - Calls `add({ name: "cargo", bin: "cargo", versionArgs: ["--version"], extraDirs: cargoDirs, mi…`.
          - Calls `add({ name: "solana", bin: "solana", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
          - Calls `add({ name: "cargo-build-sbf", bin: "cargo-build-sbf", versionArgs: ["--version"], extr…`.
          - If `projectUsesAnchor(root, ctx.dirsByTarget.get("solana") ?? [])`, calls `add({ name: "anchor", bin: "anchor", versionArgs: ["--version"], extraDirs: cargoDirs, …`.
          - Calls `addRustVerifiers(ctx.verifyModesByTarget.get("solana"))`.
        - Otherwise:
          - When the target is "swift":
            - Calls `add({ name: "swift", bin: "swift", versionArgs: ["--version"], extraDirs: [], missingSt…`.
            - Calls `add({ name: "swiftc", bin: "swiftc", versionArgs: ["--version"], extraDirs: [], missing…`.
          - Otherwise:
            - When the target is "kotlin":
              - Calls `findGradleWrapper(ctx.dirsByTarget.get("kotlin") ?? [], root)`.
              - Calls `add({ name: "gradle", bin: "gradle", versionArgs: ["--version"], extraDirs: [], missing…`.
              - Calls `add({ name: "java", bin: "java", versionArgs: ["-version"], extraDirs: [], missingStatu…`.
              - Calls `add({ name: "kotlinc", bin: "kotlinc", versionArgs: ["-version"], extraDirs: [], missin…`.
- Returns the probes.

*Source: [doctor.ts:1156–1236](../../../../packages/vibestack/src/doctor.ts#L1156-L1236)*

### `resolveToolchainEnv(root, options)`

*Takes `root` (text) and `options` (`TargetToolchainCheckOptions`); returns `{ resolvedRoot: any; ctx: ActiveTargetContext; findBinary: (name: string, extraDirs: readonly string[]) => string | undefined; readVersion: (bin: string, args: readonly string[], …`.*

Resolves path from `root`, then returns an object containing `resolvedRoot` and `findBinary`.

*Source: [doctor.ts:1238–1246](../../../../packages/vibestack/src/doctor.ts#L1238-L1246)*

### `checkTargetToolchains(root, options?)`

*Takes `root` (text) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns list of `DoctorCheck`.*

Calls `resolveToolchainEnv(root, options)`, sets the ci to the options' ci (falling back to `Boolean(process.env.CI)`), calls `buildTargetProbes(resolvedRoot, ctx, findBinary, ci)`, and runs `probes.map(async (probe): Promise<DoctorCheck> => { const f…` concurrently.

*Source: [doctor.ts:1248–1270](../../../../packages/vibestack/src/doctor.ts#L1248-L1270)*

### `detectPythonWebFrameworks(pyprojectText)`

*Takes `pyprojectText` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["detectPythonWebFrameworks"])
    s2["Set found"]
    s1 --> s2
    s3["For each rawLine in pyprojectText.split(/\r?\…"]
    s2 --> s3
    s4["Sorts [...found]"]
    s3 --> s4
```

- Sets the found to `new Set<string>()`.
- Walks through each raw line in `pyprojectText.split(/\r?\n/)`:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - Walks through each fw in the competing python web frameworks (`COMPETING_PYTHON_WEB_FRAMEWORKS`):
    - If `new RegExp(`(?:["']\\s*|^\\s*)${fw}(?:\\s*\\[|\\s*[=<>!~;,"'\\s]|$)`, "i").test(line)`, adds the fw to the found.
- Sorts `[...found]`.

*Source: [doctor.ts:1285–1296](../../../../packages/vibestack/src/doctor.ts#L1285-L1296)*

### `venvBinDir(baseDir)`

*Takes `baseDir` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [doctor.ts:1298–1300](../../../../packages/vibestack/src/doctor.ts#L1298-L1300)*

### `venvBinFile(baseDir, name)`

*Takes `baseDir` (text) and `name` (text); returns text.*

Sets the exe to ``${name}.exe`` when the process' platform is "win32" and the name does not end with ".exe", otherwise the name, then builds a temporary path alongside the destination.

*Source: [doctor.ts:1302–1305](../../../../packages/vibestack/src/doctor.ts#L1302-L1305)*

### `polyglotBinDirs(root, ctx)`

*Takes `root` (text) and `ctx` (`ActiveTargetContext`); returns `{ readonly cargoDirs: readonly string[]; readonly foundryDirs: readonly string[]; readonly pythonDirs: readonly string[]; }`.*

Calls `os.homedir()`, then returns `{ cargoDirs: [path.join(home, ".cargo", "bin"), path.join(home, ".local", "share", "solan…`.

*Source: [doctor.ts:1307–1323](../../../../packages/vibestack/src/doctor.ts#L1307-L1323)*

### `defaultRunInstall(cmd, args, cwd)`

*Takes `cmd` (text), `args` (list of text), and `cwd` (text); asynchronously returns `{ ok: boolean; output: string; }`.*

Awaits `exec(cmd, [...args], cwd).catch((error: unknown) => ({ status: 1, stdout: "", stderr: e…`, then returns an object containing `ok` and `output`.

*Source: [doctor.ts:1325–1336](../../../../packages/vibestack/src/doctor.ts#L1325-L1336)*

### `installPolyglotToolchains(root, options?)`

*Takes `root` (text) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns list of text.*

- Calls `resolveToolchainEnv(root, options)`.
- Sets the run install to the options' run install (falling back to the default run install).
- Calls `polyglotBinDirs(resolvedRoot, ctx)`.
- Sets the actions to an empty list.
- When `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Calls `findBinary("rustup", cargoDirs)`.
  - Calls `findBinary("cargo", cargoDirs)`.
  - When the rustup bin exists:
    - Calls `Boolean( findBinary("cargo-clippy", cargoDirs) || (cargoBin && await readVersion(cargoB…`.
    - Calls `Boolean( findBinary("rustfmt", cargoDirs) || (cargoBin && await readVersion(cargoBin, […`.
    - Sets the missing components to `[ ...(!hasClippy ? ["clippy"] : []), ...(!hasRustfmt ? ["rustfmt"] : []), ]`.
    - When `missingComponents.length`:
      - Awaits `runInstall(rustupBin, ["component", "add", ...missingComponents], resolvedRoot)`.
      - If `res.ok`, appends ``rustup component add ${missingComponents.join(" ")}`` to the actions.
  - When the cargo bin exists:
    - Sets the rust dirs to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
    - When `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml")` and `!findBinary("cargo-nextest", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-nextest"], resolvedRoot)`.
      - If `res.ok`, appends "cargo install --locked cargo-nextest" to the actions.
    - Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…`.
    - When the needs audit exists and `!findBinary("cargo-audit", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-audit"], resolvedRoot)`.
      - If `res.ok`, appends "cargo install --locked cargo-audit" to the actions.
    - When `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml")` and the ctx's rust audit skipped is missing and `!findBinary("cargo-deny", cargoDirs)`:
      - Awaits `runInstall(cargoBin, ["install", "--locked", "cargo-deny"], resolvedRoot)`.
      - If `res.ok`, appends "cargo install --locked cargo-deny" to the actions.
    - When `ctx.targets.includes("solana")`:
      - Sets the solana dirs to `ctx.dirsByTarget.get("solana")` (falling back to an empty list).
      - Sets the needs trident to whether `projectHasFileInDirs(resolvedRoot, solanaDirs, "Trident.toml")` or `projectHasFileInD…`.
      - When the needs trident exists and `!findBinary("trident", cargoDirs)`:
        - Awaits `runInstall(cargoBin, ["install", "--locked", "trident-cli"], resolvedRoot)`.
        - If `res.ok`, appends "cargo install --locked trident-cli" to the actions.
- When `ctx.targets.includes("python")`:
  - Calls `findBinary("uv", pythonDirs)`.
  - When the uv bin exists:
    - Sets the active typecheckers to `ctx.pythonTypesModes.size > 0 ? [...ctx.pythonTypesModes].filter((m) => m !== "skip…`.
    - Sorts `[...new Set([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])]`.
    - Walks through each directory in the py owners:
      - When `fs.existsSync(path.join(dir, "pyproject.toml"))`:
        - Sets the needs sync to whether `!fs.existsSync(venvBinFile(dir, "pytest"))` or `!fs.existsSync(venvBinFile(dir, "ruff…`.
        - When the needs sync exists:
          - Awaits `runInstall(uvBin, ["sync", "--dev"], dir)`.
          - If `res.ok`, appends whether ``uv sync --dev (${path.relative(resolvedRoot, dir) || "."})`` to the actions.
    - Helper **`installUvTool(binName, pkgName)`:**
      - Returns if `findBinary(binName, pythonDirs)`.
      - Awaits `runInstall(uvBin, ["tool", "install", pkgName], resolvedRoot)`.
      - If `res.ok`, appends ``uv tool install ${pkgName}`` to the actions.
    - Awaits `installUvTool("ruff")`.
    - Walks through each checker in the active typecheckers:
      - If the checker is "pyright" or the checker is "basedpyright" or the checker is "ty" or the checker is "mypy", awaits `installUvTool(checker)`.
    - If `ctx.verifyModesByTarget.get("python")?.has("crosshair")`, awaits `installUvTool("crosshair", "crosshair-tool")`.
    - If `ctx.verifyModesByTarget.get("python")?.has("audit")`, awaits `installUvTool("pip-audit")`.
- When `ctx.targets.includes("solidity")`:
  - When `!findBinary("forge", foundryDirs)`:
    - Calls `findBinary("foundryup", foundryDirs)`.
    - When the foundryup bin exists:
      - Awaits `runInstall(foundryupBin, [], resolvedRoot)`.
      - If `res.ok`, appends "foundryup" to the actions.
  - Calls `findBinary("uv", [...pythonDirs, ...foundryDirs])`.
  - Calls `ctx.verifyModesByTarget.get("solidity")`.
  - When the uv bin exists and `solVerify?.has("halmos")` and `!findBinary("halmos", foundryDirs)`:
    - Awaits `runInstall(uvBin, ["tool", "install", "halmos"], resolvedRoot)`.
    - If `res.ok`, appends "uv tool install halmos" to the actions.
  - When the uv bin exists and `solVerify?.has("slither")` or `solVerify?.has("audit")` and `!findBinary("slither", foundryDirs)`:
    - Awaits `runInstall(uvBin, ["tool", "install", "slither-analyzer"], resolvedRoot)`.
    - If `res.ok`, appends "uv tool install slither-analyzer" to the actions.
- Returns the actions.

*Source: [doctor.ts:1338–1453](../../../../packages/vibestack/src/doctor.ts#L1338-L1453)*

### `checkPolyglotToolchainExtras(root, options?)`

*Takes `root` (text) and optional `options` (`TargetToolchainCheckOptions`); asynchronously returns list of `DoctorCheck`.*

- Calls `resolveToolchainEnv(root, options)`.
- Calls `polyglotBinDirs(resolvedRoot, ctx)`.
- Sets the checks to an empty list.
- Helper **`probeOptional(name, bin, extraDirs, missingDetail, missingStatus)`:**
  - Calls `findBinary(bin, extraDirs)`.
  - When the found exists:
    - Awaits `readVersion(found, ["--version"], resolvedRoot)`.
    - Appends an object containing `name`, `detail`, `ver`, and `found` to the checks.
  - Otherwise:
    - Appends an object containing `name` and `detail` to the checks.
- Calls `readRawVerifyModes(resolvedRoot)`.
- When `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Calls `ctx.targets.includes("rust")`.
  - Calls `findBinary("cargo", cargoDirs)`.
  - Calls `findBinary("cargo-clippy", cargoDirs)`.
  - Sets the clippy version to `await readVersion(cargoBin, ["clippy", "--version"], resolvedRoot)` when the cargo bin exists, otherwise `cli…`.
  - Appends `clippyVersion ? { name: "clippy", status: "ok", detail: `${…` to the checks.
  - Calls `findBinary("rustfmt", cargoDirs)`.
  - Sets the rustfmt version to `await readVersion(cargoBin, ["fmt", "--version"], resolvedRoot)` when the cargo bin exists, otherwise `rustfm…`.
  - Appends `rustfmtVersion ? { name: "rustfmt", status: "ok", detail: `…` to the checks.
  - Sets the rust dirs to `[...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get("solana") ?? [])]`.
  - Calls `Boolean( ctx.verifyModesByTarget.get("rust")?.has("audit") || ctx.verifyModesByTarget.g…`.
  - Calls `projectHasFileInDirs(resolvedRoot, rustDirs, ".config/nextest.toml")`.
  - If the options' include optional nextest is not false or the has nextest config exists, awaits `probeOptional("cargo-nextest", "cargo-nextest", cargoDirs, "cargo-nextest not found (op…`.
  - Calls `projectHasFileInDirs(resolvedRoot, rustDirs, "deny.toml")`.
  - Sets the deny required to whether the has deny toml exists and the ctx's rust audit skipped is missing.
  - If the has audit verify exists, awaits `probeOptional( "cargo-audit", "cargo-audit", cargoDirs, 'cargo-audit not found (require…`.
  - If the has audit verify exists or the deny required exists, awaits `probeOptional( "cargo-deny", "cargo-deny", cargoDirs, denyRequired ? "deny.toml require…`.
- When `ctx.targets.includes("solidity")`:
  - Calls `ctx.verifyModesByTarget.get("solidity")`.
  - Sets the wants audit to whether `solVerify?.has("audit")` or the raw verify modes already contains "audit".
  - If `solVerify?.has("slither")` or the raw verify modes already contains "slither" or the wants audit exists, awaits `probeOptional("slither", "slither", foundryDirs, 'slither not found (required when veri…`.
  - If `solVerify?.has("aderyn")` or the raw verify modes already contains "aderyn" or the wants audit exists, awaits `probeOptional("aderyn", "aderyn", foundryDirs, 'aderyn not found (required when verify …`.
- When `ctx.targets.includes("solana")`:
  - Sets the solana dirs to `ctx.dirsByTarget.get("solana")` (falling back to an empty list).
  - If the raw verify modes already contains "trident" or `projectHasFileInDirs(resolvedRoot, solanaDirs, "trident-tests")` or `projectHasFileInDirs(resolvedRoot, sola…`, awaits `probeOptional("trident", "trident", cargoDirs, 'trident not found (install via `cargo i…`.
  - If `projectHasFileInDirs(resolvedRoot, solanaDirs, "codama.json")`, awaits `probeOptional("codama", "codama", cargoDirs, "codama CLI not found (install via `pnpm a…`.
- When `ctx.targets.includes("swift")`:
  - Sets the swift dirs to `ctx.dirsByTarget.get("swift")` (falling back to an empty list).
  - If `projectHasFileInDirs(resolvedRoot, swiftDirs, ".swiftlint.yml")`, awaits `probeOptional("swiftlint", "swiftlint", [], "swiftlint not found (recommended when .swi…`.
  - Awaits `probeOptional("swift-format", "swift-format", [], "swift-format not found (optional Swi…`.
- When `ctx.targets.includes("kotlin")`:
  - Sets the kotlin dirs to `ctx.dirsByTarget.get("kotlin")` (falling back to an empty list).
  - If `projectHasFileInDirs(resolvedRoot, kotlinDirs, "detekt.yml")`, awaits `probeOptional("detekt", "detekt", [], "detekt not found (recommended when detekt.yml is…`.
  - Awaits `probeOptional("ktlint", "ktlint", [], "ktlint not found (optional Kotlin linter/formatt…`.
- When `ctx.targets.includes("python")`:
  - If `ctx.pythonUsesTy`, awaits `probeOptional( "ty", "ty", pythonDirs, 'ty not found (required when stages.types="ty"; …`.
  - Sets the py dirs to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
  - If `projectHasFileInDirs(resolvedRoot, [...pyDirs], "gen/_vibestack.semgrep.yml")`, awaits `probeOptional("semgrep", "semgrep", pythonDirs, "semgrep not found (optional Python sec…`.
  - Walks through each directory in `[...pyDirs].sort()`:
    - Builds a temporary path alongside the destination.
    - When `fs.existsSync(pyproject)`:
      - Sets the text to nothing (`undefined`).
      - Tries to updates the text to `fs.readFileSync(pyproject, "utf8")`; if that fails, skips to the next iteration.
      - Calls `detectPythonWebFrameworks(text)`.
      - When the frameworks' length is at least 2:
        - Sets the direction to path.relative(resolvedRoot, pyproject).split(path.sep).join("/") || "pyproject.toml.
        - Appends an object containing `name`, `status`, `detail`, and `rel` to the checks.
- When `ctx.hasWebOwner` and the ctx's has node project is missing:
  - Calls `findBinary("bombadil", [path.join(os.homedir(), ".local", "bin")])`.
  - If the bombadil bin is missing, appends an object containing `name`, `status`, and `detail` to the checks.
- Returns the checks.

*Source: [doctor.ts:1455–1615](../../../../packages/vibestack/src/doctor.ts#L1455-L1615)*

### `checkPolyglotLintConfigs(root)`

*Takes `root` (text); returns optional `DoctorCheck`.*

- Resolves path from `root`.
- Calls `resolveActiveTargetContext(resolvedRoot)`.
- Sets the problems to an empty list.
- When `ctx.targets.includes("python")`:
  - Sets the py dirs to `new Set<string>([...(ctx.dirsByTarget.get("python") ?? []), resolvedRoot])`.
  - Walks through each directory in `[...pyDirs].sort()`:
    - Builds a temporary path alongside the destination.
    - When `fs.existsSync(pyrightPath)`:
      - Joins `path.relative(resolvedRoot, pyrightPath).split(path.sep)` with "/".
      - Tries the following:
        - Parses `fs.readFileSync(pyrightPath, "utf8")` as JSON.
        - If the parsed's type checking mode is "off" or the parsed's type checking mode is "basic", appends ``${rel} sets typeCheckingMode=${JSON.stringify(parsed.typeC…` to the problems.
        - Walks through each key in `["ignore", "exclude"] as const`:
          - Sets the list to the entry for the key in parsed.
          - If the list is an array and `list.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen(?:\/\*?\*?)?$/.test(entry.trim()))`, appends ``${rel} ${key}s gen/ from typechecking`` to the problems.
        On failure:
          - Appends ``${rel} is not valid JSON`` to the problems.
    - Builds a temporary path alongside the destination.
    - When `fs.existsSync(pyprojectPath)`:
      - Joins `path.relative(resolvedRoot, pyprojectPath).split(path.sep)` with "/".
      - Tries the following:
        - Reads file `pyprojectPath`.
        - If `/\[tool\.pyright\][\s\S]*?typeCheckingMode\s*=\s*["'](?:off|basic)["']/.test(text)`, appends ``${rel} lowers [tool.pyright] typeCheckingMode below "stric…` to the problems.
        On failure: handles it with ``.
- When `ctx.targets.includes("rust")` or `ctx.targets.includes("solana")`:
  - Sets the rust dirs to `new Set<string>([...(ctx.dirsByTarget.get("rust") ?? []), ...(ctx.dirsByTarget.get(…`.
  - Sets the seen to `new Set<string>()`.
  - Walks through each directory in `[...rustDirs].sort()`:
    - Walks through each issue in `auditCargoTomlLints(dir)`:
      - Resolves path from `dir` / `issue.file`.
      - Sets the key to ``${abs}:${issue.line}:${issue.message}``.
      - When `!(seen.has(key))`:
        - Adds the key to the seen.
        - Joins `path.relative(resolvedRoot, abs).split(path.sep)` with "/".
        - Appends ``${rel}: ${issue.message}`` to the problems.
- Returns nothing (`undefined`) when the problems is empty, otherwise returns an object containing `name`, `status`, and `detail`.

*Source: [doctor.ts:1617–1677](../../../../packages/vibestack/src/doctor.ts#L1617-L1677)*

### `checkVibestackVersion(root, options?)`

*Takes `root` (text) and optional `options` (`{ cacheFile?: string; env?: Readonly<Record<string, string …`); asynchronously returns optional `DoctorCheck`.*

```mermaid
flowchart TD
    s1(["checkVibestackVersion"])
    s2["Set environment"]
    s1 --> s2
    s3["detectProjectVibestack(root)"]
    s2 --> s3
    s4{"the info's mode is authoring or the info's …?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"info.isLocalLink and the environment's vibe…?"}
    s4 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8{"should skip version check for the environme…?"}
    s6 --> s8
    s9["Return { name: version, status: ok, detail:…"]
    s8 -- "Yes" --> s9
    s10["Set latest"]
    s8 --> s10
    s11{"the latest is missing?"}
    s10 --> s11
    s12["Return { name: version, status: ok, detail:…"]
    s11 -- "Yes" --> s12
    s13["classifyVersionDrift(info.version, latest, { …"]
    s11 --> s13
    s14{"the drift is ok?"}
    s13 --> s14
    s15["Return { name: version, status: ok, detail:…"]
    s14 -- "Yes" --> s15
    s16{"the drift is major?"}
    s14 --> s16
    s17["Return { name: version, status: warn, detai…"]
    s16 -- "Yes" --> s17
    s18(["Return { name: version, status: warn, deta…"])
    s16 --> s18
```

- Sets the environment to the options' environment (falling back to the process' environment).
- Calls `detectProjectVibestack(root)`.
- Returns nothing (`undefined`) if the info's mode is "authoring" or the info's mode is "none" or the info's version is missing.
- Returns nothing (`undefined`) if `info.isLocalLink` and the environment's vibestack check version is not "1" and the environment's vibestack latest version is missing.
- Returns an object containing `name`, `status`, and `detail` if should skip version check for the environment.
- Sets the latest to `parseSemver(env.VIBESTACK_LATEST_VERSION)?.raw` when `env.VIBESTACK_LATEST_VERSION`, otherwise `awa…`.
- Returns an object containing `name`, `status`, and `detail` if the latest is missing.
- Calls `classifyVersionDrift(info.version, latest, { movingLatestUrl: info.movingLatestUrl })`.
- Returns an object containing `name`, `status`, and `detail` if the drift is "ok".
- Returns an object containing `name`, `status`, `detail`, and `info` when the drift is "major", otherwise returns an object containing `name`, `status`, `detail`, and `info`.

*Source: [doctor.ts:1679–1704](../../../../packages/vibestack/src/doctor.ts#L1679-L1704)*

### `doctor(root, options?)`

*Takes `root` (text) and optional `options` (`DoctorOptions`); asynchronously returns `DoctorReport`.*

- Parses `process.versions.node.split(".")[0]` as a number.
- Sets the node check to whether the node major is at least `MIN_NODE ? { name: "node", status: "ok", detail: `v${process.versions.…`.
- Tries the following:
  - Calls `loadConfig(root)`.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Calls `cmdHint(fs.existsSync(path.join(root, "package.json")), "doctor")`.
    - Returns an object containing `ok`, `checks`, `name`, `status`, and `detail`.
- Calls `resolveActiveTargetContext(root)`.
- Sets the has node to the target ctx's has node project.
- Sets the install to options.install ?? "none.
- Sets the install dafny to install !== "none.
- Sets the install all to install === "all.
- If the install all exists, awaits `installPolyglotToolchains(root)`.
- Runs `hasNode ? checkPnpm(root, true) : Promise.resolve(undefined)` and `checkDafny(installDafny, hasNode)` and `checkQuint(root, installAll, hasNode)` and `targetCtx.hasWebOwner ? checkChromium(root, installAll, has…` and `checkTargetToolchains(root)` and `checkPolyglotToolchainExtras(root, { includeOptionalNextest…` and `checkWorktrees(root, hasNode)` and `installDafny ? Promise.resolve(undefined) : checkSolver(has…` and `hasNode ? checkLint(root) : Promise.resolve(undefined)` and `checkVibestackVersion(root)` concurrently.
- Sets the solver check to the initial solver check (falling back to `await checkSolver(hasNode)`).
- Calls `checkAlchemy(root)`.
- Calls `checkWorktreeHook(root)`.
- Calls `checkToolGuard(root)`.
- Calls `checkPolyglotLintConfigs(root)`.
- Sets the checks to `[ nodeCheck, ...(versionCheck ? [versionCheck] : []), ...(pnpmCheck ? [pnpmCheck] :…`.
- Finds the entry in the checks whose status matches "fail".
- Sets the recover to `!installAll && [dafnyCheck, quintCheck, chromiumCheck].some((c) => c && c.status !=…`.
- Helper **`run(args)`** — Returns ``\`${cmdHint(hasNode, args)}\```.
- Sets the next to whether the failed's name is "node" or the failed's name is `"pnpm" ? `repair ${failed.name} as show…`.
- Returns `{ ok: !failed, checks, next }`.

*Source: [doctor.ts:1706–1781](../../../../packages/vibestack/src/doctor.ts#L1706-L1781)*

### `formatDoctorReport(report)`

*Takes `report` (`DoctorReport`); returns text.*

Sets the icon to `{ ok: "✓", warn: "!", fail: "✗" }`, transforms each item of the report's checks, if `report.next`, appends "" to the lines, and joins `lines` with "\n".

*Source: [doctor.ts:1783–1788](../../../../packages/vibestack/src/doctor.ts#L1783-L1788)*
