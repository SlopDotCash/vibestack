# package.ts

*Source: [packages/vibestack/src/package.ts](../../../../packages/vibestack/src/package.ts) · TypeScript · rev `38961b121a5e`*

## Types & Contracts

- **`PackageStep`** *(interface)* — readonly `target: string`, readonly `owner: string`, readonly `label: string`, readonly `kind: "command" | "verify-manifest"`, readonly `command?: string`, readonly `args?: readonly string[]`, readonly `env?: Readonly<Record<string, string>>`, readonly `cwd: string`, readonly `expectedArtifacts?: readonly string[]`, readonly `manifestPath?: string` · [package.ts:9–20](../../../../packages/vibestack/src/package.ts#L9-L20)
- **`PackageStepResult`** *(interface)* — readonly `step: PackageStep`, readonly `ok: boolean`, readonly `skipped?: boolean`, readonly `exitCode: number`, readonly `durationMs: number`, readonly `artifacts: readonly string[]`, readonly `output?: string` · [package.ts:22–30](../../../../packages/vibestack/src/package.ts#L22-L30)
- **`PackageReport`** *(interface)* — readonly `ok: boolean`, readonly `root: string`, readonly `dryRun: boolean`, readonly `steps: readonly PackageStepResult[]` · [package.ts:32–37](../../../../packages/vibestack/src/package.ts#L32-L37)
- **`PlanPackageOptions`** *(interface)* — readonly `owner?: string`, readonly `target?: string`, readonly `hasBin?: (name: string) => boolean` · [package.ts:39–43](../../../../packages/vibestack/src/package.ts#L39-L43)
- **`RunPackageOptions`** *(interface)* — readonly `dryRun?: boolean`, readonly `runCommand?: (step: PackageStep) => Promise<{ ok: boolean; exitCode: number; output:…` · [package.ts:45–48](../../../../packages/vibestack/src/package.ts#L45-L48)
- **`OwnerCandidate`** *(interface)* — readonly `owner: string`, readonly `cwd: string`, readonly `lang?: string` · [package.ts:146–150](../../../../packages/vibestack/src/package.ts#L146-L150)

## Behavior

### `isFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

Delegates to `Boolean(fs.statSync(filePath, { throwIfNoEntry: false })?.isFile())`.

*Source: [package.ts:52](../../../../packages/vibestack/src/package.ts#L52)*

### `isDir(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

Delegates to `Boolean(fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory())`.

*Source: [package.ts:53](../../../../packages/vibestack/src/package.ts#L53)*

### `findBosAppManifests(dir)`

*Takes `dir` (`string`); returns `string[]`.*

- Sets the found to an empty list.
- Walks through each direction in `["bos.app.ts", path.join("apps", "app", "bos.app.ts")]`:
  - Calls `path.join(dir, rel)`.
  - If `isFile(candidate)`, appends the candidate to the found.
- Calls `path.join(dir, "plugins")`.
- When `isDir(pluginsDir)`:
  - Walks through each entry in `fs.readdirSync(pluginsDir, { withFileTypes: true }).sort((a…`:
    - When `entry.isDirectory()`:
      - Calls `path.join(pluginsDir, entry.name, "src", "bos.app.ts")`.
      - If `isFile(candidate)`, appends the candidate to the found.
- Returns the found.

*Source: [package.ts:55–70](../../../../packages/vibestack/src/package.ts#L55-L70)*

### `findSolidityDeployScripts(cwd)`

*Takes `cwd` (`string`); returns `string[]`.*

Calls `path.join(cwd, "script")`, returns an empty list if `!isDir(scriptDir)`, and delegates to `fs.readdirSync(scriptDir) .filter((name) => name.endsWith(".s.sol") && isFile(path.join…`.

*Source: [package.ts:72–79](../../../../packages/vibestack/src/package.ts#L72-L79)*

### `cargoIsWorkspace(cwd)`

*Takes `cwd` (`string`); returns `boolean`.*

- Calls `path.join(cwd, "Cargo.toml")`.
- Returns false if `!isFile(manifest)`.
- Tries to delegates to `/^\s*\[workspace\]/m.test(fs.readFileSync(manifest, "utf8"))`; if that fails, returns false.

*Source: [package.ts:81–89](../../../../packages/vibestack/src/package.ts#L81-L89)*

### `resolveCargoTargetRoot(cwd, resolvedRoot)`

*Takes `cwd` (`string`) and `resolvedRoot` (`string`); returns `string`.*

- Calls `process.env.CARGO_TARGET_DIR?.trim()`.
- If the environment target exists, delegates to `path.resolve(cwd, envTarget)`.
- For let cur = path.resolve(cwd); ; cur = path.dirname(cur):
  - If `cargoIsWorkspace(cur)`, delegates to `path.join(cur, "target")`.
  - If the cur is the resolved root or `path.dirname(cur)` is the cur, exits the loop.
- Delegates to `path.join(cwd, "target")`.

*Source: [package.ts:91–99](../../../../packages/vibestack/src/package.ts#L91-L99)*

### `cargoArtifactPattern(cwd, resolvedRoot, subPattern)`

*Takes `cwd` (`string`), `resolvedRoot` (`string`), and `subPattern` (`string`); returns `string`.*

Calls `resolveCargoTargetRoot(cwd, resolvedRoot)`, calls `path.relative(cwd, targetDir).replaceAll(path.sep, "/")`, and returns ``${targetDir.replaceAll(path.sep, "/")}/${subPattern}`` when the direction is missing or the direction starts with ".." or `path.isAbsolute(rel)`, otherwise returns ``${rel}/${subPattern}``.

*Source: [package.ts:101–108](../../../../packages/vibestack/src/package.ts#L101-L108)*

### `findAnchorRootForOwner(cwd, resolvedRoot, lang?)`

*Takes `cwd` (`string`), `resolvedRoot` (`string`), and optional `lang` (`string`); returns `string | undefined`.*

- Returns the working directory if `isFile(path.join(cwd, "Anchor.toml"))`.
- When the language is "solana":
  - For let cur = path.resolve(cwd); ; cur = path.dirname(cur):
    - Returns the cur if `isFile(path.join(cur, "Anchor.toml"))`.
    - If the cur is the resolved root or `path.dirname(cur)` is the cur, exits the loop.
- Returns nothing (`undefined`).

*Source: [package.ts:110–119](../../../../packages/vibestack/src/package.ts#L110-L119)*

### `resolveSimpleArtifactPattern(cwd, pattern)`

*Takes `cwd` (`string`) and `pattern` (`string`); returns `string[]`.*

- Calls `path.isAbsolute(pattern)`.
- Calls `pattern.replaceAll("\\", "/")`.
- When `!norm.includes("*")`:
  - Sets the full to the pattern when the is abs exists, otherwise `path.join(cwd, norm)`.
  - Returns `fs.existsSync(full) ? [norm] : []`.
- Calls `path.posix.dirname(norm)`.
- Calls `path.posix.basename(norm)`.
- Sets the abs directory to the directory part when the is abs exists, otherwise whether the directory part is `"." ? cwd : path.join(cwd, dirPart)`.
- Returns an empty list if `!isDir(absDir)`.
- Sets the regex to `new RegExp(`^${filePart.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")…`.
- Delegates to `fs.readdirSync(absDir) .filter((name) => regex.test(name)) .sort() .map((name) => (dirP…`.

*Source: [package.ts:121–137](../../../../packages/vibestack/src/package.ts#L121-L137)*

### `findUniffiPackageScript(cwd)`

*Takes `cwd` (`string`); returns `string | undefined`.*

- Walks through each direction in `["scripts/package-uniffi.sh", "scripts/package-native.sh"]`:
  - Returns the direction if `isFile(path.join(cwd, rel))`.
- Returns nothing (`undefined`).

*Source: [package.ts:139–144](../../../../packages/vibestack/src/package.ts#L139-L144)*

### `collectOwnerCandidates(resolvedRoot, config?)`

*Takes `resolvedRoot` (`string`) and optional `config` (`ResolvedVibestackConfig`); returns `OwnerCandidate[]`.*

- Sets the candidates to an empty list.
- Sets the seen working directory to whether `new Set<string>()`.
- Sets the add to `(owner: string, cwd: string, lang?: string) => { const abs = path.resolve(cwd); if …`.
- When the config exists:
  - For each `[area, cfg]` in `Object.entries(config.spec.ownerConfigs).sort(([a], [b]) =>…`:
    - Calls `add(area, cfg.dir ? path.join(resolvedRoot, cfg.dir) : resolvedRoot, cfg.lang)`.
- Calls `add(".", resolvedRoot, config?.rootOwner.lang)`.
- Returns the candidates.

*Source: [package.ts:152–168](../../../../packages/vibestack/src/package.ts#L152-L168)*

### `planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode)`

*Takes `owner` (`string`), `cwd` (`string`), `resolvedRoot` (`string`), and `nativeMode` (`ReturnType<typeof detectNativeMode>`); returns `PackageStep[]`.*

- Returns `[{ target: "capacitor", owner, label: "pnpm exec cap sync (production)", kind: "command",…` if the native mode is "capacitor".
- Returns `[{ target: "tauri", owner, label: "cargo tauri build", kind: "command", command: "cargo",…` if the native mode is "tauri".
- Returns an empty list if the native mode is not "uniffi".
- Sets the crate directory to `findUniffiCrateDir(cwd) ?? cwd`.
- Sets the feature arguments to `["--features", "uniffi"]` when `cargoHasUniffiFeature(crateDir)`, otherwise an empty list.
- Sets the steps to `[{ target: "uniffi", owner, label: "cargo build --release (uniffi)", kind: "command…`.
- Calls `findUniffiPackageScript(cwd)`.
- If the package script exists, appends `{ target: "uniffi", owner, label: `verify ${pkgScript} (XCF…` to the steps.
- Returns the steps.

*Source: [package.ts:170–224](../../../../packages/vibestack/src/package.ts#L170-L224)*

### `planPackage(root, opts?)`

*Takes `root` (`string`) and optional `opts` (`PlanPackageOptions`); returns `PackageStep[]`.*

- Calls `path.resolve(root)`.
- Sets the has bin to `opts.hasBin ?? ((name: string) => Boolean(onPath(name)))`.
- Sets the config to nothing (`undefined`).
- Tries to updates the config to `loadConfig(resolvedRoot)`; if that fails, updates the config to nothing (`undefined`).
- Sets the raw steps to an empty list.
- Calls `findBosAppManifests(resolvedRoot)`.
- Sets the has everything dev to whether the bos manifests at root is non-empty.
- Calls `collectOwnerCandidates(resolvedRoot, config)`.
- For each `{ owner, cwd, lang }` in `candidates`:
  - Calls `detectNativeMode(cwd)`.
  - Appends `...planNativeShellSteps(owner, cwd, resolvedRoot, nativeMod…` to the raw steps.
  - Sets the bos manifests to the bos manifests at root when the working directory is the resolved root, otherwise `findBosAppManifests(cwd)`.
  - When the bos manifests is non-empty:
    - If `isFile(path.join(resolvedRoot, "package.json"))`, appends `{ target: "everything-dev", owner, label: "pnpm run build (…` to the raw steps.
    - Walks through each manifest path in the bos manifests:
      - Calls `path.relative(resolvedRoot, manifestPath).split(path.sep).join("/")`.
      - Appends `{ target: "everything-dev", owner, label: `verify ${rel}`, …` to the raw steps.
  - Calls `findAnchorRootForOwner(cwd, resolvedRoot, lang)`.
  - Calls `Boolean(anchorRoot)`.
  - Calls `isFile(path.join(cwd, "foundry.toml"))`.
  - Calls `isFile(path.join(cwd, "Cargo.toml"))`.
  - Calls `isFile(path.join(cwd, "pyproject.toml"))`.
  - Calls `isFile(path.join(cwd, "Package.swift"))`.
  - Sets the has gradle to whether `isFile(path.join(cwd, "build.gradle.kts"))` or `isFile(path.join(cwd, "build.gradle")…`.
  - Calls `isFile(path.join(cwd, "package.json"))`.
  - When the has anchor exists and the anchor root exists:
    - When `hasBin("anchor")`:
      - Appends `{ target: "solana", owner, label: "anchor build", kind: "co…` to the raw steps.
    - Otherwise:
      - When `hasBin("cargo-build-sbf")`:
        - Appends `{ target: "solana", owner, label: "cargo build-sbf", kind: …` to the raw steps.
      - Otherwise:
        - Appends `{ target: "solana", owner, label: "cargo build --release", …` to the raw steps.
  - Otherwise:
    - When the has cargo exists and the native mode is not "tauri" and the native mode is not "uniffi":
      - Calls `cargoIsWorkspace(cwd)`.
      - Calls `isFile(path.join(cwd, "Cargo.lock"))`.
      - Appends `{ target: "rust", owner, label: "cargo build --release", ki…` to the raw steps.
  - If the has swift package exists, appends `{ target: "swift", owner, label: "swift build -c release", …` to the raw steps.
  - When the has gradle exists:
    - Sets the wrapper name to "gradlew.bat" when the process' platform is "win32", otherwise "gradlew".
    - Calls `isFile(path.join(cwd, wrapperName))`.
    - Appends `{ target: "kotlin", owner, label: hasWrapper ? `./${wrapper…` to the raw steps.
  - When the has pyproject exists:
    - Calls `hasBin("uv")`.
    - Appends `{ target: "python", owner, label: useUv ? "uv build" : "pyt…` to the raw steps.
  - When the has foundry exists:
    - Appends `{ target: "solidity", owner, label: "forge build --sizes", …` to the raw steps.
    - Walks through each direction script in `findSolidityDeployScripts(cwd)`:
      - Appends `{ target: "solidity", owner, label: `forge script dry-run (…` to the raw steps.
  - When the has everything dev is missing and the has anchor is missing and the has foundry is missing and the has cargo is missing and the has pyproject is missing and the has swift package is missing and the has gradle is missing and the native mode is "web":
    - Sets the studio build to `config?.studio.build` when the working directory is the resolved root, otherwise nothing (`undefined`).
    - Sets the scripts to `packageScripts(cwd)` when the has package JSON exists, otherwise an empty object.
    - Sets the js target to "vibelang" when the language is "vibelang", otherwise "ts".
    - Calls `isFile(path.join(cwd, "alchemy.run.ts"))`.
    - Sets the alchemy note to " (deploy: pnpm exec alchemy deploy)" when the has alchemy exists, otherwise "".
    - When the studio build exists:
      - Calls `parseCommandString(studioBuild)`.
      - If the parsed exists, appends `{ target: jsTarget, owner, label: `${studioBuild}${alchemyN…` to the raw steps.
    - Otherwise:
      - If `scripts.build`, appends `{ target: jsTarget, owner, label: `pnpm run build${alchemyN…` to the raw steps.
  - Calls `path.join(cwd, "Dockerfile")`.
  - When `isFile(dockerfilePath)`:
    - Sets the direction to whether `path.relative(resolvedRoot, dockerfilePath).split(path.sep).join("/")` or `"Dockerfil…`.
    - Appends `{ target: "docker", owner, label: `verify ${rel}`, kind: "v…` to the raw steps.
- Sets the deduped to an empty list.
- Sets the seen key to whether `new Set<string>()`.
- Walks through each step in the raw steps:
  - When `opts.owner` and its owner is the opts' owner:
    - When `opts.target` and its target is the opts' target:
      - Calls `JSON.stringify([step.kind, step.command ?? "", step.args ?? [], step.cwd, step.manifest…`.
      - When `!(seenKey.has(key))`:
        - Adds the key to the seen key.
        - Appends the step to the deduped.
- Returns the deduped.

*Source: [package.ts:226–459](../../../../packages/vibestack/src/package.ts#L226-L459)*

### `verifyManifestStep(step)`

*Takes `step` (`PackageStep`); asynchronously returns `Promise<{ ok: boolean; output: string; artifacts: string[]; }>`.*

- Sets the file to the step's manifest path.
- Returns `{ ok: false, output: `manifest not found: ${file ?? "(missing)"}`, artifacts: [] }` if the file is missing or `!isFile(file)`.
- Sets the direction to whether `path.relative(step.cwd, file).split(path.sep).join("/")` or `path.basename(file)`.
- When `path.basename(file)` is "Dockerfile":
  - Calls `fs.readFileSync(file, "utf8")`.
  - Returns `{ ok: false, output: `${rel}: missing FROM instruction`, artifacts: [] }` when `!/^\s*FROM\s+\S+/m.test(text)`, otherwise returns `{ ok: true, output: `Dockerfile valid (${rel})`, artifacts: [rel] }`.
- When the file ends with ".sh":
  - Calls `fs.readFileSync(file, "utf8")`.
  - Returns `{ ok: false, output: `${rel}: empty packaging script`, artifacts: [] }` when `!text.trim()`, otherwise returns `{ ok: true, output: `packaging script present (${rel})`, artifacts: [rel] }`.
- Tries the following:
  - Awaits `import(`${pathToFileURL(file).href}?t=${String(Date.now())}`)`.
  - Sets the app to `mod.bosApp ?? mod.default`.
  - Returns `{ ok: false, output: `${rel}: expected exported bosApp object`, artifacts: [] }` if the app is missing or the app is not an object.
  - Returns `{ ok: false, output: `${rel}: bosApp.id must be a non-empty string`, artifacts: [] }` if the app's ID is not a string or `!app.id.trim()`.
  - Returns `{ ok: false, output: `${rel}: bosApp.contract must be an object`, artifacts: [] }` if the app's contract is missing or the app's contract is not an object.
  - Sets the has mounts to whether `Array.isArray(app.mounts)` and the app's mounts is non-empty or `(typeof app.mountRoute` is `…`.
  - Returns `{ ok: false, output: `${rel}: bosApp must declare non-empty mounts or mountRoute`, artifa…` when the has mounts is missing, otherwise returns `{ ok: true, output: `bosApp "${app.id}" verified`, artifacts: [rel] }`.
  If `error (error)` occurs:
    - Returns `{ ok: false, output: `${rel}: ${error instanceof Error ? error.message : String(error)}`,…`.

*Source: [package.ts:461–503](../../../../packages/vibestack/src/package.ts#L461-L503)*

### `runPackage(root, opts?)`

*Takes `root` (`string`) and optional `opts` (`RunPackageOptions`); asynchronously returns `Promise<PackageReport>`.*

- Calls `path.resolve(root)`.
- Calls `Boolean(opts.dryRun)`.
- Calls `planPackage(resolvedRoot, opts)`.
- Returns `{ ok: true, root: resolvedRoot, dryRun: true, steps: plan.map((step) => ({ step, ok: true…` if the dry run exists.
- Sets the results to an empty list.
- Walks through each step in the plan:
  - Calls `performance.now()`.
  - When it is a verify-manifest:
    - Awaits `verifyManifestStep(step)`.
    - Calls `Math.round(performance.now() - started)`.
    - Appends `{ step, ok: verified.ok, exitCode: verified.ok ? 0 : 1, dur…` to the results.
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
    - Updates the exit code to `res.status ?? 1`.
    - Updates the output to ``${res.stdout}\n${res.stderr}`.trim()`.
    - If `res.stopped`, updates the output to ``${res.stopped}\n${output}`.trim()`.
  - Sets the artifacts to whether the ok exists and `step.expectedArtifacts?.length ? [...new Set(step.expectedArtifacts.flatMap((…`.
  - Sets the missing expected to whether the ok exists and `Boolean(step.expectedArtifacts?.length)` and the artifacts is empty.
  - Sets the step ok to whether the ok exists and the missing expected is missing.
  - Calls `Math.round(performance.now() - started)`.
  - Appends whether `{ step, ok: stepOk, exitCode: stepOk ? 0 : (exitCode || 1),…` to the results.
  - If the step ok is missing, exits the loop.
- Returns `{ ok: results.every((r) => r.ok), root: resolvedRoot, dryRun: false, steps: results, }`.

*Source: [package.ts:505–586](../../../../packages/vibestack/src/package.ts#L505-L586)*

### `runPackageCommand(argv, cwd?)`

*Takes `argv` (`readonly string[]`) and optional `cwd`; asynchronously returns `Promise<number>`.*

- When `argv.includes("-h")` or `argv.includes("--help")`:
  - Calls `console.log(PACKAGE_USAGE)`.
  - Returns 0.
- Sets the JSON to false.
- Sets the dry run to false.
- Sets the owner to nothing (`undefined`).
- Sets the target to nothing (`undefined`).
- Sets the directory to nothing (`undefined`).
- For let i = 0; i < argv.length; i++:
  - Sets the argument to the entry for the i in argv.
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
- Calls `path.resolve(cwd, dir ?? ".")`.
- When `!isDir(targetRoot)`:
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
