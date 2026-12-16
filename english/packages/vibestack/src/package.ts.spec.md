# package.ts

*Source: [packages/vibestack/src/package.ts](../../../../packages/vibestack/src/package.ts) · TypeScript · rev `38961b121a5e`*

## Overview

```mermaid
flowchart LR
    findSolidityDeployScripts["findSolidityDeployScripts"]
    isFile["isFile"]
    cargoArtifactPattern["cargoArtifactPattern"]
    resolveCargoTargetRoot["resolveCargoTargetRoot"]
    planNativeShellSteps["planNativeShellSteps"]
    findUniffiPackageScript["findUniffiPackageScript"]
    planPackage["planPackage"]
    findBosAppManifests["findBosAppManifests"]
    collectOwnerCandidates["collectOwnerCandidates"]
    findAnchorRootForOwner["findAnchorRootForOwner"]
    cargoIsWorkspace["cargoIsWorkspace"]
    runPackage["runPackage"]
    verifyManifestStep["verifyManifestStep"]
    runPackageCommand["runPackageCommand"]
    findSolidityDeployScripts --> isFile
    cargoArtifactPattern --> resolveCargoTargetRoot
    planNativeShellSteps --> findUniffiPackageScript
    planPackage --> findBosAppManifests
    planPackage --> collectOwnerCandidates
    planPackage --> planNativeShellSteps
    planPackage --> findAnchorRootForOwner
    planPackage --> isFile
    planPackage --> cargoIsWorkspace
    runPackage --> planPackage
    runPackage --> verifyManifestStep
    runPackageCommand --> runPackage
```

## Data Shapes & Contracts

### `PackageStep` *(Data Shape)* · [package.ts:9–20](../../../../packages/vibestack/src/package.ts#L9-L20)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **target** | text | required, read-only |
| **owner** | text | required, read-only |
| **label** | text | required, read-only |
| **kind** | "command" or "verify-manifest" | required, read-only |
| **command** | text | optional, read-only |
| **args** | list of text | optional, read-only |
| **env** | `Readonly<Record<string, string>>` | optional, read-only |
| **cwd** | text | required, read-only |
| **expectedArtifacts** | list of text | optional, read-only |
| **manifestPath** | text | optional, read-only |

### `PackageStepResult` *(Data Shape)* · [package.ts:22–30](../../../../packages/vibestack/src/package.ts#L22-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **step** | `PackageStep` | required, read-only |
| **ok** | yes/no flag | required, read-only |
| **skipped** | yes/no flag | optional, read-only |
| **exitCode** | number | required, read-only |
| **durationMs** | number | required, read-only |
| **artifacts** | list of text | required, read-only |
| **output** | text | optional, read-only |

### `PackageReport` *(Data Shape)* · [package.ts:32–37](../../../../packages/vibestack/src/package.ts#L32-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **root** | text | required, read-only |
| **dryRun** | yes/no flag | required, read-only |
| **steps** | list of `PackageStepResult` | required, read-only |

### `PlanPackageOptions` *(Data Shape)* · [package.ts:39–43](../../../../packages/vibestack/src/package.ts#L39-L43)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **owner** | text | optional, read-only |
| **target** | text | optional, read-only |
| **hasBin** | function returning yes/no flag | optional, read-only |

### `RunPackageOptions` *(Data Shape)* · [package.ts:45–48](../../../../packages/vibestack/src/package.ts#L45-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dryRun** | yes/no flag | optional, read-only |
| **runCommand** | function returning `Promise<{ ok: boolean; exitCode: number; output:…` | optional, read-only |

### `OwnerCandidate` *(Data Shape)* · [package.ts:146–150](../../../../packages/vibestack/src/package.ts#L146-L150)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **owner** | text | required, read-only |
| **cwd** | text | required, read-only |
| **lang** | text | optional, read-only |

## Behavior

### `isFile(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

Delegates to `Boolean(fs.statSync(filePath, { throwIfNoEntry: false })?.isFile())`.

*Source: [package.ts:52](../../../../packages/vibestack/src/package.ts#L52)*

### `isDir(dirPath)`

*Takes `dirPath` (text); returns yes/no flag.*

Delegates to `Boolean(fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory())`.

*Source: [package.ts:53](../../../../packages/vibestack/src/package.ts#L53)*

### `findBosAppManifests(dir)`

*Takes `dir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["findBosAppManifests"])
    s2["Set found"]
    s1 --> s2
    s3["For each rel in [bos.app.ts, path.join(apps, …"]
    s2 --> s3
    s4["Builds path from dir / plugins"]
    s3 --> s4
    s5{"the plugins directory is a directory?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return found"])
    s5 --> s7
```

- Sets the found to an empty list.
- Walks through each direction in `["bos.app.ts", path.join("apps", "app", "bos.app.ts")]`:
  - Builds a temporary path alongside the destination.
  - If the candidate is a file, appends the candidate to the found.
- Builds a temporary path alongside the destination.
- When the plugins directory is a directory:
  - Walks through each entry in `fs.readdirSync(pluginsDir, { withFileTypes: true }).sort((a…`:
    - When `entry.isDirectory()`:
      - Builds a temporary path alongside the destination.
      - If the candidate is a file, appends the candidate to the found.
- Returns the found.

*Source: [package.ts:55–70](../../../../packages/vibestack/src/package.ts#L55-L70)*

### `findSolidityDeployScripts(cwd)`

*Takes `cwd` (text); returns list of text.*

Builds a temporary path alongside the destination, returns an empty list if the script directory is not a directory, and transforms each item of `fs.readdirSync(scriptDir)
    .filter((name) => name.endsWith(".s.sol") && isFile(path.join(scriptDir, name)))
    .sort()`.

*Source: [package.ts:72–79](../../../../packages/vibestack/src/package.ts#L72-L79)*

### `cargoIsWorkspace(cwd)`

*Takes `cwd` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Returns false if the manifest is not a file.
- Tries to delegates to `/^\s*\[workspace\]/m.test(fs.readFileSync(manifest, "utf8"))`; if that fails, returns false.

*Source: [package.ts:81–89](../../../../packages/vibestack/src/package.ts#L81-L89)*

### `resolveCargoTargetRoot(cwd, resolvedRoot)`

*Takes `cwd` (text) and `resolvedRoot` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveCargoTargetRoot"])
    s2["Trims whitespace from process.env.CARGO_TARGE…"]
    s1 --> s2
    s3{"the environment target exists?"}
    s2 --> s3
    s4["Resolves path from cwd / envTarget"]
    s3 -- "Yes" --> s4
    s5["For let cur = path.resolve(cwd); ; cur = path…"]
    s3 --> s5
    s6["Builds path from cwd / target"]
    s5 --> s6
```

- Trims whitespace from `process.env.CARGO_TARGET_DIR`.
- If the environment target exists, resolves path from `cwd` / `envTarget`.
- For let cur = path.resolve(cwd); ; cur = path.dirname(cur):
  - If `cargoIsWorkspace(cur)`, builds a temporary path alongside the destination.
  - If the cur is the resolved root or `path.dirname(cur)` is the cur, exits the loop.
- Builds a temporary path alongside the destination.

*Source: [package.ts:91–99](../../../../packages/vibestack/src/package.ts#L91-L99)*

### `cargoArtifactPattern(cwd, resolvedRoot, subPattern)`

*Takes `cwd` (text), `resolvedRoot` (text), and `subPattern` (text); returns text.*

Calls `resolveCargoTargetRoot(cwd, resolvedRoot)`, calls `path.relative(cwd, targetDir).replaceAll(path.sep, "/")`, and returns ``${targetDir.replaceAll(path.sep, "/")}/${subPattern}`` when the direction is missing or the direction starts with ".." or the direction is absolute, otherwise returns ``${rel}/${subPattern}``.

*Source: [package.ts:101–108](../../../../packages/vibestack/src/package.ts#L101-L108)*

### `findAnchorRootForOwner(cwd, resolvedRoot, lang?)`

*Takes `cwd` (text), `resolvedRoot` (text), and optional `lang` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findAnchorRootForOwner"])
    s2{"isFile(path.join(cwd, Anchor.toml))?"}
    s1 --> s2
    s3["Return cwd"]
    s2 -- "Yes" --> s3
    s4{"the language is solana?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return undefined"])
    s4 --> s6
```

- Returns the working directory if `isFile(path.join(cwd, "Anchor.toml"))`.
- When the language is "solana":
  - For let cur = path.resolve(cwd); ; cur = path.dirname(cur):
    - Returns the cur if `isFile(path.join(cur, "Anchor.toml"))`.
    - If the cur is the resolved root or `path.dirname(cur)` is the cur, exits the loop.
- Returns nothing (`undefined`).

*Source: [package.ts:110–119](../../../../packages/vibestack/src/package.ts#L110-L119)*

### `resolveSimpleArtifactPattern(cwd, pattern)`

*Takes `cwd` (text) and `pattern` (text); returns list of text.*

- Calls `path.isAbsolute(pattern)`.
- Calls `pattern.replaceAll("\\", "/")`.
- When `!norm.includes("*")`:
  - Sets the full to the pattern when the is abs exists, otherwise `path.join(cwd, norm)`.
  - Returns `fs.existsSync(full) ? [norm] : []`.
- Calls `path.posix.dirname(norm)`.
- Calls `path.posix.basename(norm)`.
- Sets the abs directory to the directory part when the is abs exists, otherwise whether the directory part is `"." ? cwd : path.join(cwd, dirPart)`.
- Returns an empty list if the abs directory is not a directory.
- Sets the regex to `new RegExp(`^${filePart.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")…`.
- Transforms each item of `fs.readdirSync(absDir)
    .filter((name) => regex.test(name))
    .sort()`.

*Source: [package.ts:121–137](../../../../packages/vibestack/src/package.ts#L121-L137)*

### `findUniffiPackageScript(cwd)`

*Takes `cwd` (text); returns optional text.*

- Walks through each direction in `["scripts/package-uniffi.sh", "scripts/package-native.sh"]`:
  - Returns the direction if `isFile(path.join(cwd, rel))`.
- Returns nothing (`undefined`).

*Source: [package.ts:139–144](../../../../packages/vibestack/src/package.ts#L139-L144)*

### `collectOwnerCandidates(resolvedRoot, config?)`

*Takes `resolvedRoot` (text) and optional `config` (`ResolvedVibestackConfig`); returns list of `OwnerCandidate`.*

```mermaid
flowchart TD
    s1(["collectOwnerCandidates"])
    s2["Set candidates"]
    s1 --> s2
    s3["Set seen working directory"]
    s2 --> s3
    s4["Set add(owner, cwd, lang)"]
    s3 --> s4
    s5{"the config exists?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["add(., resolvedRoot, config?.rootOwner.lang)"]
    s5 --> s7
    s8(["Return candidates"])
    s7 --> s8
```

- Sets the candidates to an empty list.
- Sets the seen working directory to `new Set<string>()`.
- Helper **`add(owner, cwd, lang)`:**
  - Resolves path from `cwd`.
  - Returns if the seen working directory already contains the abs or the abs is not a directory.
  - Adds the abs to the seen working directory.
  - Appends `{ owner, cwd: abs, lang }` to the candidates.
- When the config exists:
  - Walks through each entry (`area` and `cfg`) in `Object.entries(config.spec.ownerConfigs).sort(([a], [b]) =>…`:
    - Calls `add(area, cfg.dir ? path.join(resolvedRoot, cfg.dir) : resolvedRoot, cfg.lang)`.
- Calls `add(".", resolvedRoot, config?.rootOwner.lang)`.
- Returns the candidates.

*Source: [package.ts:152–168](../../../../packages/vibestack/src/package.ts#L152-L168)*

### `planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode)`

*Takes `owner` (text), `cwd` (text), `resolvedRoot` (text), and `nativeMode` (`ReturnType<typeof detectNativeMode>`); returns list of `PackageStep`.*

```mermaid
flowchart TD
    s1(["planNativeShellSteps"])
    s2{"the native mode is capacitor?"}
    s1 --> s2
    s3["Return [{ target: capacitor, owner, label: …"]
    s2 -- "Yes" --> s3
    s4{"the native mode is tauri?"}
    s2 --> s4
    s5["Return [{ target: tauri, owner, label: carg…"]
    s4 -- "Yes" --> s5
    s6{"the native mode is not uniffi?"}
    s4 --> s6
    s7["Return []"]
    s6 -- "Yes" --> s7
    s8["Set crate directory"]
    s6 --> s8
    s9["Set feature arguments"]
    s8 --> s9
    s10["Set steps"]
    s9 --> s10
    s11["findUniffiPackageScript(cwd)"]
    s10 --> s11
    s12{"the package script exists?"}
    s11 --> s12
    s13["Appends { target: uniffi, owner, label: ver…"]
    s12 -- "Yes" --> s13
    s14(["Return steps"])
    s12 --> s14
```

- Returns `[{ target: "capacitor", owner, label: "pnpm exec cap sync (production)", kind: "command",…` if the native mode is "capacitor".
- Returns `[{ target: "tauri", owner, label: "cargo tauri build", kind: "command", command: "cargo",…` if the native mode is "tauri".
- Returns an empty list if the native mode is not "uniffi".
- Sets the crate directory to `findUniffiCrateDir(cwd)` (falling back to the working directory).
- Sets the feature arguments to `["--features", "uniffi"]` when `cargoHasUniffiFeature(crateDir)`, otherwise an empty list.
- Sets the steps to `[{ target: "uniffi", owner, label: "cargo build --release (uniffi)", kind: "command…`.
- Calls `findUniffiPackageScript(cwd)`.
- If the package script exists, appends an object containing `target`, `owner`, and `pkgScript` to the steps.
- Returns the steps.

*Source: [package.ts:170–224](../../../../packages/vibestack/src/package.ts#L170-L224)*

### `planPackage(root, opts?)`

*Takes `root` (text) and optional `opts` (`PlanPackageOptions`); returns list of `PackageStep`.*

- Resolves path from `root`.
- Sets the has bin to the opts' has bin (falling back to `((name: string) => Boolean(onPath(name)))`).
- Sets the config to nothing (`undefined`).
- Tries to updates the config to `loadConfig(resolvedRoot)`; if that fails, updates the config to nothing (`undefined`).
- Sets the raw steps to an empty list.
- Calls `findBosAppManifests(resolvedRoot)`.
- Sets the has everything dev to whether the bos manifests at root is non-empty.
- Calls `collectOwnerCandidates(resolvedRoot, config)`.
- Walks through each item in the candidates:
  - Calls `detectNativeMode(cwd)`.
  - Appends `...planNativeShellSteps(owner, cwd, resolvedRoot, nativeMod…` to the raw steps.
  - Sets the bos manifests to the bos manifests at root when the working directory is the resolved root, otherwise `findBosAppManifests(cwd)`.
  - When the bos manifests is non-empty:
    - If `isFile(path.join(resolvedRoot, "package.json"))`, appends an object containing `target` and `owner` to the raw steps.
    - Walks through each manifest path in the bos manifests:
      - Joins `path.relative(resolvedRoot, manifestPath).split(path.sep)` with "/".
      - Appends an object containing `target`, `owner`, and `rel` to the raw steps.
  - Calls `findAnchorRootForOwner(cwd, resolvedRoot, lang)`.
  - Calls `Boolean(anchorRoot)`.
  - Calls `isFile(path.join(cwd, "foundry.toml"))`.
  - Calls `isFile(path.join(cwd, "Cargo.toml"))`.
  - Calls `isFile(path.join(cwd, "pyproject.toml"))`.
  - Calls `isFile(path.join(cwd, "Package.swift"))`.
  - Sets the has gradle to whether `isFile(path.join(cwd, "build.gradle.kts"))` or `isFile(path.join(cwd, "build.gradle")…`.
  - Calls `isFile(path.join(cwd, "package.json"))`.
  - When the has anchor exists and the anchor root exists:
    - When "anchor" has bin:
      - Appends an object containing `target` and `owner` to the raw steps.
    - Otherwise:
      - When "cargo-build-sbf" has bin:
        - Appends an object containing `target` and `owner` to the raw steps.
      - Otherwise:
        - Appends an object containing `target` and `owner` to the raw steps.
  - Otherwise:
    - When the has cargo exists and the native mode is not "tauri" and the native mode is not "uniffi":
      - Calls `cargoIsWorkspace(cwd)`.
      - Calls `isFile(path.join(cwd, "Cargo.lock"))`.
      - Appends an object containing `target` and `owner` to the raw steps.
  - If the has swift package exists, appends an object containing `target` and `owner` to the raw steps.
  - When the has gradle exists:
    - Sets the wrapper name to "gradlew.bat" when the process' platform is "win32", otherwise "gradlew".
    - Calls `isFile(path.join(cwd, wrapperName))`.
    - Appends an object containing `target` and `owner` to the raw steps.
  - When the has pyproject exists:
    - Calls `hasBin("uv")`.
    - Appends an object containing `target` and `owner` to the raw steps.
  - When the has foundry exists:
    - Appends an object containing `target` and `owner` to the raw steps.
    - Walks through each direction script in `findSolidityDeployScripts(cwd)`:
      - Appends an object containing `target` and `owner` to the raw steps.
  - When the has everything dev is missing and the has anchor is missing and the has foundry is missing and the has cargo is missing and the has pyproject is missing and the has swift package is missing and the has gradle is missing and the native mode is "web":
    - Sets the studio build to `config?.studio.build` when the working directory is the resolved root, otherwise nothing (`undefined`).
    - Sets the scripts to `packageScripts(cwd)` when the has package JSON exists, otherwise an empty object.
    - Sets the js target to "vibelang" when the language is "vibelang", otherwise "ts".
    - Calls `isFile(path.join(cwd, "alchemy.run.ts"))`.
    - Sets the alchemy note to " (deploy: pnpm exec alchemy deploy)" when the has alchemy exists, otherwise "".
    - When the studio build exists:
      - Calls `parseCommandString(studioBuild)`.
      - If the parsed exists, appends an object containing `target`, `owner`, and `studioBuild` to the raw steps.
    - Otherwise:
      - If `scripts.build`, appends an object containing `target` and `owner` to the raw steps.
  - Builds a temporary path alongside the destination.
  - When the dockerfile path is a file:
    - Sets the direction to whether `path.relative(resolvedRoot, dockerfilePath).split(path.sep).join("/")` or `"Dockerfil…`.
    - Appends an object containing `target`, `owner`, and `rel` to the raw steps.
- Sets the deduped to an empty list.
- Sets the seen key to `new Set<string>()`.
- Walks through each step in the raw steps:
  - When `opts.owner` and its owner is the opts' owner:
    - When `opts.target` and its target is the opts' target:
      - Serializes `[step.kind, step.command ?? "", step.args ?? [], step.cwd, …` to JSON.
      - When `!(seenKey.has(key))`:
        - Adds the key to the seen key.
        - Appends the step to the deduped.
- Returns the deduped.

*Source: [package.ts:226–459](../../../../packages/vibestack/src/package.ts#L226-L459)*

### `verifyManifestStep(step)`

*Takes `step` (`PackageStep`); asynchronously returns `{ ok: boolean; output: string; artifacts: string[]; }`.*

```mermaid
flowchart TD
    s1(["verifyManifestStep"])
    s2["Set file"]
    s1 --> s2
    s3{"the file is missing or the file is not a fi…?"}
    s2 --> s3
    s4["Return { ok: false, output: manifest not fo…"]
    s3 -- "Yes" --> s4
    s5["Set direction"]
    s3 --> s5
    s6{"path.basename(file) is Dockerfile?"}
    s5 --> s6
    s7["Reads file file"]
    s6 -- "Yes" --> s7
    s8{"the file ends with .sh?"}
    s6 --> s8
    s9["Reads file file"]
    s8 -- "Yes" --> s9
    s10["Protected scope + error handlers"]
    s8 --> s10
```

- Sets the file to the step's manifest path.
- Returns an object containing `ok`, `output`, and `artifacts` if the file is missing or the file is not a file.
- Sets the direction to whether `path.relative(step.cwd, file).split(path.sep).join("/")` or `path.basename(file)`.
- When `path.basename(file)` is "Dockerfile":
  - Reads file `file`.
  - Returns an object containing `ok`, `output`, `rel`, and `artifacts` when `!/^\s*FROM\s+\S+/m.test(text)`, otherwise returns an object containing `ok`, `output`, `rel`, and `artifacts`.
- When the file ends with ".sh":
  - Reads file `file`.
  - Returns an object containing `ok`, `output`, `rel`, and `artifacts` when `!text.trim()`, otherwise returns an object containing `ok`, `output`, `rel`, and `artifacts`.
- Tries the following:
  - Awaits `import(`${pathToFileURL(file).href}?t=${String(Date.now())}`)`.
  - Sets the app to the mod's bos app (falling back to the mod's default).
  - Returns an object containing `ok`, `output`, `rel`, and `artifacts` if the app is missing or the app is not an object.
  - Returns an object containing `ok`, `output`, `rel`, and `artifacts` if the app's ID is not a string or `!app.id.trim()`.
  - Returns an object containing `ok`, `output`, `rel`, and `artifacts` if the app's contract is missing or the app's contract is not an object.
  - Sets the has mounts to whether the app's mounts is an array and the app's mounts is non-empty or `(typeof app.mountRoute` is `…`.
  - Returns an object containing `ok`, `output`, and `rel` when the has mounts is missing, otherwise returns an object containing `ok`, `output`, and `artifacts`.
  If `error (error)` occurs:
    - Returns an object containing `ok`, `output`, and `rel`.

*Source: [package.ts:461–503](../../../../packages/vibestack/src/package.ts#L461-L503)*

### `runPackage(root, opts?)`

*Takes `root` (text) and optional `opts` (`RunPackageOptions`); asynchronously returns `PackageReport`.*

```mermaid
flowchart TD
    s1(["runPackage"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Boolean(opts.dryRun)"]
    s2 --> s3
    s4["planPackage(resolvedRoot, opts)"]
    s3 --> s4
    s5{"the dry run exists?"}
    s4 --> s5
    s6["Return { ok: true, root: resolvedRoot, dryR…"]
    s5 -- "Yes" --> s6
    s7["Set results"]
    s5 --> s7
    s8["For each step in plan"]
    s7 --> s8
    s9(["Return { ok: results.every((r) = r.ok), ro…"])
    s8 --> s9
```

- Resolves path from `root`.
- Calls `Boolean(opts.dryRun)`.
- Calls `planPackage(resolvedRoot, opts)`.
- Returns an object containing `ok`, `root`, `dryRun`, `steps`, and `step` if the dry run exists.
- Sets the results to an empty list.
- Walks through each step in the plan:
  - Calls `performance.now()`.
  - When it is a verify-manifest:
    - Awaits `verifyManifestStep(step)`.
    - Calls `Math.round(performance.now() - started)`.
    - Appends an object containing `step` and `exitCode` to the results.
    - If the verified's ok is missing, exits the loop.
    - Skips to the next iteration.
  - Sets the ok to nothing (`undefined`).
  - Sets the exit code to nothing (`undefined`).
  - Sets the output to nothing (`undefined`).
  - When `opts.runCommand`:
    - Awaits `opts.runCommand(step)`.
    - Updates the ok to the response's ok.
    - Updates the exit code to the response's exit code.
    - Updates the output to the response's output.
  - Otherwise:
    - Sets the environment to `{ ...process.env, ...step.env }` when `step.env`, otherwise the process' environment.
    - Awaits `exec(step.command!, [...(step.args ?? [])], step.cwd, env)`.
    - Updates the ok to whether the response's status is 0 and the response's stopped is missing.
    - Updates the exit code to the response's status (falling back to 1).
    - Updates the output to ``${res.stdout}\n${res.stderr}`.trim()`.
    - If `res.stopped`, updates the output to ``${res.stopped}\n${output}`.trim()`.
  - Sets the artifacts to whether the ok exists and `step.expectedArtifacts?.length ? [...new Set(step.expectedArtifacts.flatMap((…`.
  - Sets the missing expected to whether the ok exists and `Boolean(step.expectedArtifacts?.length)` and the artifacts is empty.
  - Sets the step ok to whether the ok exists and the missing expected is missing.
  - Calls `Math.round(performance.now() - started)`.
  - Appends an object containing `step` and `exitCode` to the results.
  - If the step ok is missing, exits the loop.
- Returns an object containing `ok`, `root`, `dryRun`, and `steps`.

*Source: [package.ts:505–586](../../../../packages/vibestack/src/package.ts#L505-L586)*

### `runPackageCommand(argv, cwd?)`

*Takes `argv` (list of text) and optional `cwd`; asynchronously returns number.*

- When `argv.includes("-h")` or `argv.includes("--help")`:
  - Calls `console.log(PACKAGE_USAGE)`.
  - Returns 0.
- Sets the JSON to false.
- Sets the dry run to false.
- Sets the owner to nothing (`undefined`).
- Sets the target to nothing (`undefined`).
- Sets the directory to nothing (`undefined`).
- For let i = 0; i < argv.length; i++:
  - Sets the argument to the entry for `i` in argv.
  - When the argument is not "--":
    - When the argument is "--json":
      - Updates the JSON to true.
      - Skips to the next iteration.
    - When the argument is "--dry-run":
      - Updates the dry run to true.
      - Skips to the next iteration.
    - When the argument is "--owner" or the argument starts with "--owner=":
      - Updates the owner to whether `arg === "--owner" ? argv[++i] : arg.slice("--owner=".length)`.
      - When the owner is missing or the owner starts with "-":
        - Calls `console.error("package: --owner requires a value")`.
        - Returns 2.
      - Skips to the next iteration.
    - When the argument is "--target" or the argument starts with "--target=":
      - Updates the target to whether `arg === "--target" ? argv[++i] : arg.slice("--target=".leng…`.
      - When the target is missing or the target starts with "-":
        - Calls `console.error("package: --target requires a value")`.
        - Returns 2.
      - Skips to the next iteration.
    - When the argument starts with "-":
      - Calls `console.error(`package: unknown option ${arg}`)`.
      - Returns 2.
    - When the directory is present:
      - Calls `console.error(`package: unexpected argument ${arg}`)`.
      - Returns 2.
    - Updates the directory to the argument.
- Resolves path from `cwd` / `dir ?? "."`.
- When the target root is not a directory:
  - Sets the message to ``package: not an existing directory: ${targetRoot}``.
  - When the JSON exists:
    - Calls `console.log(JSON.stringify({ ok: false, root: targetRoot, dryRun, steps: [], error: msg…`.
  - Otherwise:
    - Calls `console.error(msg)`.
  - Returns 2.
- Awaits `runPackage(targetRoot, { owner, target, dryRun })`.
- When the JSON exists:
  - Calls `console.log(JSON.stringify(report, null, 2))`.
- Otherwise:
  - When the report's steps is empty:
    - Calls `console.log("no packaging steps detected for this project")`.
  - Otherwise:
    - Walks through each item in the report's steps:
      - Sets the icon to "-" when `item.skipped`, otherwise item.ok ? "✓" : "✗.
      - Sets the time to "dry-run" when `item.skipped`, otherwise ``${String(item.durationMs)}ms``.
      - Sets the artifacts to `` [${item.artifacts.join(", ")}]`` when `item.artifacts.length`, otherwise "".
      - Calls `console.log(`${icon} ${item.step.target.padEnd(14)} ${item.step.label} (${time})${artif…`.
      - If its ok is missing and `item.output`, calls `console.error(item.output)`.
- Returns `report.ok ? 0 : 1`.

*Source: [package.ts:588–654](../../../../packages/vibestack/src/package.ts#L588-L654)*
