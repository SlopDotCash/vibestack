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

Returns the result of `Boolean(fs.statSync(filePath, { throwIfNoEntry: false })?.isFile())`.

*Source: [package.ts:52](../../../../packages/vibestack/src/package.ts#L52)*

### `isDir(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

Returns the result of `Boolean(fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory())`.

*Source: [package.ts:53](../../../../packages/vibestack/src/package.ts#L53)*

### `findBosAppManifests(dir)`

*Takes `dir` (`string`); returns `string[]`.*

- Sets `found` to `[]`.
- **For each `rel` in `["bos.app.ts", path.join("apps", "app", "bos.app.ts")]`:**
  - Calls `path.join(dir, rel)` (as `candidate`).
  - If `isFile(candidate)`, appends `candidate` to `found`.
- Calls `path.join(dir, "plugins")` (as `pluginsDir`).
- **If** `isDir(pluginsDir)`:
  - **For each `entry` in `fs.readdirSync(pluginsDir, { withFileTypes: true }).sort((a…`:**
    - If `!entry.isDirectory()`, skips to the next iteration.
    - Calls `path.join(pluginsDir, entry.name, "src", "bos.app.ts")` (as `candidate`).
    - If `isFile(candidate)`, appends `candidate` to `found`.
- Returns `found`.

*Source: [package.ts:55–70](../../../../packages/vibestack/src/package.ts#L55-L70)*

### `findSolidityDeployScripts(cwd)`

*Takes `cwd` (`string`); returns `string[]`.*

Calls `path.join(cwd, "script")` (as `scriptDir`), returns `[]` if `!isDir(scriptDir)`, and returns the result of `fs.readdirSync(scriptDir) .filter((name) => name.endsWith(".s.sol") && isFile(path.join…`.

*Source: [package.ts:72–79](../../../../packages/vibestack/src/package.ts#L72-L79)*

### `cargoIsWorkspace(cwd)`

*Takes `cwd` (`string`); returns `boolean`.*

- Calls `path.join(cwd, "Cargo.toml")` (as `manifest`).
- Returns `false` if `!isFile(manifest)`.
- Tries to returns the result of `/^\s*\[workspace\]/m.test(fs.readFileSync(manifest, "utf8"))`; if that fails, returns `false`.

*Source: [package.ts:81–89](../../../../packages/vibestack/src/package.ts#L81-L89)*

### `resolveCargoTargetRoot(cwd, resolvedRoot)`

*Takes `cwd` (`string`) and `resolvedRoot` (`string`); returns `string`.*

- Calls `process.env.CARGO_TARGET_DIR?.trim()` (as `envTarget`).
- If `envTarget`, returns the result of `path.resolve(cwd, envTarget)`.
- **For let cur = path.resolve(cwd); ; cur = path.dirname(cur):**
  - If `cargoIsWorkspace(cur)`, returns the result of `path.join(cur, "target")`.
  - If `cur` is `resolvedRoot` or `path.dirname(cur)` is `cur`, exits the loop.
- Returns the result of `path.join(cwd, "target")`.

*Source: [package.ts:91–99](../../../../packages/vibestack/src/package.ts#L91-L99)*

### `cargoArtifactPattern(cwd, resolvedRoot, subPattern)`

*Takes `cwd` (`string`), `resolvedRoot` (`string`), and `subPattern` (`string`); returns `string`.*

Calls `resolveCargoTargetRoot(cwd, resolvedRoot)` (as `targetDir`), calls `path.relative(cwd, targetDir).replaceAll(path.sep, "/")` (as `rel`), returns ``${targetDir.replaceAll(path.sep, "/")}/${subPattern}`` if `rel` is missing or false or `rel` starts with `".."` or `path.isAbsolute(rel)`, and returns ``${rel}/${subPattern}``.

*Source: [package.ts:101–108](../../../../packages/vibestack/src/package.ts#L101-L108)*

### `findAnchorRootForOwner(cwd, resolvedRoot, lang?)`

*Takes `cwd` (`string`), `resolvedRoot` (`string`), and optional `lang` (`string`); returns `string | undefined`.*

- Returns `cwd` if `isFile(path.join(cwd, "Anchor.toml"))`.
- **If** `lang` is "solana":
  - **For let cur = path.resolve(cwd); ; cur = path.dirname(cur):**
    - Returns `cur` if `isFile(path.join(cur, "Anchor.toml"))`.
    - If `cur` is `resolvedRoot` or `path.dirname(cur)` is `cur`, exits the loop.
- Returns `undefined`.

*Source: [package.ts:110–119](../../../../packages/vibestack/src/package.ts#L110-L119)*

### `resolveSimpleArtifactPattern(cwd, pattern)`

*Takes `cwd` (`string`) and `pattern` (`string`); returns `string[]`.*

- Calls `path.isAbsolute(pattern)` (as `isAbs`).
- Calls `pattern.replaceAll("\\", "/")` (as `norm`).
- **If** `!norm.includes("*")`:
  - Sets `full` to `pattern` when `isAbs`, otherwise `path.join(cwd, norm)`.
  - Returns `fs.existsSync(full) ? [norm] : []`.
- Calls `path.posix.dirname(norm)` (as `dirPart`).
- Calls `path.posix.basename(norm)` (as `filePart`).
- Sets `absDir` to `dirPart` when `isAbs`, otherwise `(dirPart === "." ? cwd : path.join(cwd, dirPart))`.
- Returns `[]` if `!isDir(absDir)`.
- Sets `regex` to `new RegExp(`^${filePart.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")…`.
- Returns the result of `fs.readdirSync(absDir) .filter((name) => regex.test(name)) .sort() .map((name) => (dirP…`.

*Source: [package.ts:121–137](../../../../packages/vibestack/src/package.ts#L121-L137)*

### `findUniffiPackageScript(cwd)`

*Takes `cwd` (`string`); returns `string | undefined`.*

- **For each `rel` in `["scripts/package-uniffi.sh", "scripts/package-native.sh"]`:**
  - Returns `rel` if `isFile(path.join(cwd, rel))`.
- Returns `undefined`.

*Source: [package.ts:139–144](../../../../packages/vibestack/src/package.ts#L139-L144)*

### `collectOwnerCandidates(resolvedRoot, config?)`

*Takes `resolvedRoot` (`string`) and optional `config` (`ResolvedVibestackConfig`); returns `OwnerCandidate[]`.*

- Sets `candidates` to `[]`.
- Sets `seenCwd` to `new Set<string>()`.
- Sets `add` to `(owner: string, cwd: string, lang?: string) => { const abs = path.resolve(cwd); if …`.
- **If** `config`:
  - **For each `[area, cfg]` in `Object.entries(config.spec.ownerConfigs).sort(([a], [b]) =>…`:**
    - Calls `add(area, cfg.dir ? path.join(resolvedRoot, cfg.dir) : resolvedRoot, cfg.lang)`.
- Calls `add(".", resolvedRoot, config?.rootOwner.lang)`.
- Returns `candidates`.

*Source: [package.ts:152–168](../../../../packages/vibestack/src/package.ts#L152-L168)*

### `planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode)`

*Takes `owner` (`string`), `cwd` (`string`), `resolvedRoot` (`string`), and `nativeMode` (`ReturnType<typeof detectNativeMode>`); returns `PackageStep[]`.*

- Returns `[{ target: "capacitor", owner, label: "pnpm exec cap sync (production)", kind: "command",…` if `nativeMode` is "capacitor".
- Returns `[{ target: "tauri", owner, label: "cargo tauri build", kind: "command", command: "cargo",…` if `nativeMode` is "tauri".
- Returns `[]` if `nativeMode` is not "uniffi".
- Sets `crateDir` to `findUniffiCrateDir(cwd) ?? cwd`.
- Sets `featureArgs` to `["--features", "uniffi"]` when `cargoHasUniffiFeature(crateDir)`, otherwise `[]`.
- Sets `steps` to `[{ target: "uniffi", owner, label: "cargo build --release (uniffi)", kind: "command…`.
- Calls `findUniffiPackageScript(cwd)` (as `pkgScript`).
- If `pkgScript`, appends `{ target: "uniffi", owner, label: `verify ${pkgScript} (XCF…` to `steps`.
- Returns `steps`.

*Source: [package.ts:170–224](../../../../packages/vibestack/src/package.ts#L170-L224)*

### `planPackage(root, opts?)`

*Takes `root` (`string`) and optional `opts` (`PlanPackageOptions`); returns `PackageStep[]`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `hasBin` to `opts.hasBin ?? ((name: string) => Boolean(onPath(name)))`.
- Sets `config` to `undefined`.
- Tries to updates `config = loadConfig(resolvedRoot)`; if that fails, updates `config = undefined`.
- Sets `rawSteps` to `[]`.
- Calls `findBosAppManifests(resolvedRoot)` (as `bosManifestsAtRoot`).
- Sets `hasEverythingDev` to `bosManifestsAtRoot.length > 0`.
- Calls `collectOwnerCandidates(resolvedRoot, config)` (as `candidates`).
- **For each `{ owner, cwd, lang }` in `candidates`:**
  - Calls `detectNativeMode(cwd)` (as `nativeMode`).
  - Appends `...planNativeShellSteps(owner, cwd, resolvedRoot, nativeMod…` to `rawSteps`.
  - Sets `bosManifests` to `bosManifestsAtRoot` when `cwd` is `resolvedRoot`, otherwise `findBosAppManifests(cwd)`.
  - **If** `bosManifests` is non-empty:
    - If `isFile(path.join(resolvedRoot, "package.json"))`, appends `{ target: "everything-dev", owner, label: "pnpm run build (…` to `rawSteps`.
    - **For each `manifestPath` in `bosManifests`:**
      - Calls `path.relative(resolvedRoot, manifestPath).split(path.sep).join("/")` (as `rel`).
      - Appends `{ target: "everything-dev", owner, label: `verify ${rel}`, …` to `rawSteps`.
  - Calls `findAnchorRootForOwner(cwd, resolvedRoot, lang)` (as `anchorRoot`).
  - Calls `Boolean(anchorRoot)` (as `hasAnchor`).
  - Calls `isFile(path.join(cwd, "foundry.toml"))` (as `hasFoundry`).
  - Calls `isFile(path.join(cwd, "Cargo.toml"))` (as `hasCargo`).
  - Calls `isFile(path.join(cwd, "pyproject.toml"))` (as `hasPyproject`).
  - Calls `isFile(path.join(cwd, "Package.swift"))` (as `hasSwiftPkg`).
  - Sets `hasGradle` to `isFile(path.join(cwd, "build.gradle.kts")) || isFile(path.join(cwd, "build.gradle")…`.
  - Calls `isFile(path.join(cwd, "package.json"))` (as `hasPackageJson`).
  - **If** `hasAnchor` and `anchorRoot`:
    - **If** `hasBin("anchor")`:
      - Appends `{ target: "solana", owner, label: "anchor build", kind: "co…` to `rawSteps`.
    - **Otherwise:**
      - **If** `hasBin("cargo-build-sbf")`:
        - Appends `{ target: "solana", owner, label: "cargo build-sbf", kind: …` to `rawSteps`.
      - **Otherwise:**
        - Appends `{ target: "solana", owner, label: "cargo build --release", …` to `rawSteps`.
  - **Otherwise:**
    - **If** `hasCargo` and `nativeMode` is not "tauri" and `nativeMode` is not "uniffi":
      - Calls `cargoIsWorkspace(cwd)` (as `isWs`).
      - Calls `isFile(path.join(cwd, "Cargo.lock"))` (as `hasLock`).
      - Appends `{ target: "rust", owner, label: "cargo build --release", ki…` to `rawSteps`.
  - If `hasSwiftPkg`, appends `{ target: "swift", owner, label: "swift build -c release", …` to `rawSteps`.
  - **If** `hasGradle`:
    - Sets `wrapperName` to `"gradlew.bat"` when `process.platform` is "win32", otherwise `"gradlew"`.
    - Calls `isFile(path.join(cwd, wrapperName))` (as `hasWrapper`).
    - Appends `{ target: "kotlin", owner, label: hasWrapper ? `./${wrapper…` to `rawSteps`.
  - **If** `hasPyproject`:
    - Calls `hasBin("uv")` (as `useUv`).
    - Appends `{ target: "python", owner, label: useUv ? "uv build" : "pyt…` to `rawSteps`.
  - **If** `hasFoundry`:
    - Appends `{ target: "solidity", owner, label: "forge build --sizes", …` to `rawSteps`.
    - **For each `relScript` in `findSolidityDeployScripts(cwd)`:**
      - Appends `{ target: "solidity", owner, label: `forge script dry-run (…` to `rawSteps`.
  - **If** `hasEverythingDev` is missing or false and `hasAnchor` is missing or false and `hasFoundry` is missing or false and `hasCargo` is missing or false and `hasPyproject` is missing or false and `hasSwiftPkg` is missing or false and `hasGradle` is missing or false and `nativeMode` is "web":
    - Sets `studioBuild` to `config?.studio.build` when `cwd` is `resolvedRoot`, otherwise `undefined`.
    - Sets `scripts` to `packageScripts(cwd)` when `hasPackageJson`, otherwise `{}`.
    - Sets `jsTarget` to `"vibelang"` when `lang` is "vibelang", otherwise `"ts"`.
    - Calls `isFile(path.join(cwd, "alchemy.run.ts"))` (as `hasAlchemy`).
    - Sets `alchemyNote` to `" (deploy: pnpm exec alchemy deploy)"` when `hasAlchemy`, otherwise `""`.
    - **If** `studioBuild`:
      - Calls `parseCommandString(studioBuild)` (as `parsed`).
      - If `parsed`, appends `{ target: jsTarget, owner, label: `${studioBuild}${alchemyN…` to `rawSteps`.
    - **Otherwise:**
      - If `scripts.build`, appends `{ target: jsTarget, owner, label: `pnpm run build${alchemyN…` to `rawSteps`.
  - Calls `path.join(cwd, "Dockerfile")` (as `dockerfilePath`).
  - **If** `isFile(dockerfilePath)`:
    - Sets `rel` to `path.relative(resolvedRoot, dockerfilePath).split(path.sep).join("/") || "Dockerfil…`.
    - Appends `{ target: "docker", owner, label: `verify ${rel}`, kind: "v…` to `rawSteps`.
- Sets `deduped` to `[]`.
- Sets `seenKey` to `new Set<string>()`.
- **For each `step` in `rawSteps`:**
  - If `opts.owner` and `step.owner` is not `opts.owner`, skips to the next iteration.
  - If `opts.target` and `step.target` is not `opts.target`, skips to the next iteration.
  - Calls `JSON.stringify([step.kind, step.command ?? "", step.args ?? [], step.cwd, step.manifest…` (as `key`).
  - If `seenKey` already contains `key`, skips to the next iteration.
  - Calls `seenKey.add(key)`.
  - Appends `step` to `deduped`.
- Returns `deduped`.

*Source: [package.ts:226–459](../../../../packages/vibestack/src/package.ts#L226-L459)*

### `verifyManifestStep(step)`

*Takes `step` (`PackageStep`); asynchronously returns `Promise<{ ok: boolean; output: string; artifacts: string[]; }>`.*

- Sets `file` to `step.manifestPath`.
- Returns `{ ok: false, output: `manifest not found: ${file ?? "(missing)"}`, artifacts: [] }` if `file` is missing or false or `!isFile(file)`.
- Sets `rel` to `path.relative(step.cwd, file).split(path.sep).join("/") || path.basename(file)`.
- **If** `path.basename(file)` is "Dockerfile":
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - Returns `{ ok: false, output: `${rel}: missing FROM instruction`, artifacts: [] }` if `!/^\s*FROM\s+\S+/m.test(text)`.
  - Returns `{ ok: true, output: `Dockerfile valid (${rel})`, artifacts: [rel] }`.
- **If** `file` ends with `".sh"`:
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - Returns `{ ok: false, output: `${rel}: empty packaging script`, artifacts: [] }` if `!text.trim()`.
  - Returns `{ ok: true, output: `packaging script present (${rel})`, artifacts: [rel] }`.
- **Tries the following:**
  - Awaits `import(`${pathToFileURL(file).href}?t=${String(Date.now())}`)` (as `mod`).
  - Sets `app` to `mod.bosApp ?? mod.default`.
  - Returns `{ ok: false, output: `${rel}: expected exported bosApp object`, artifacts: [] }` if `app` is missing or false or `app` is not an object.
  - Returns `{ ok: false, output: `${rel}: bosApp.id must be a non-empty string`, artifacts: [] }` if `app.id` is not a string or `!app.id.trim()`.
  - Returns `{ ok: false, output: `${rel}: bosApp.contract must be an object`, artifacts: [] }` if `app.contract` is missing or false or `app.contract` is not an object.
  - Sets `hasMounts` to `(Array.isArray(app.mounts) && app.mounts.length > 0) || (typeof app.mountRoute === …`.
  - Returns `{ ok: false, output: `${rel}: bosApp must declare non-empty mounts or mountRoute`, artifa…` if `hasMounts` is missing or false.
  - Returns `{ ok: true, output: `bosApp "${app.id}" verified`, artifacts: [rel] }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, output: `${rel}: ${error instanceof Error ? error.message : String(error)}`,…`.

*Source: [package.ts:461–503](../../../../packages/vibestack/src/package.ts#L461-L503)*

### `runPackage(root, opts?)`

*Takes `root` (`string`) and optional `opts` (`RunPackageOptions`); asynchronously returns `Promise<PackageReport>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `Boolean(opts.dryRun)` (as `dryRun`).
- Calls `planPackage(resolvedRoot, opts)` (as `plan`).
- Returns `{ ok: true, root: resolvedRoot, dryRun: true, steps: plan.map((step) => ({ step, ok: true…` if `dryRun`.
- Sets `results` to `[]`.
- **For each `step` in `plan`:**
  - Calls `performance.now()` (as `started`).
  - **If** `step.kind` is "verify-manifest":
    - Awaits `verifyManifestStep(step)` (as `verified`).
    - Calls `Math.round(performance.now() - started)` (as `durationMs`).
    - Appends `{ step, ok: verified.ok, exitCode: verified.ok ? 0 : 1, dur…` to `results`.
    - If `verified.ok` is missing or false, exits the loop.
    - Skips to the next iteration.
  - Sets `ok` to `undefined`.
  - Sets `exitCode` to `undefined`.
  - Sets `output` to `undefined`.
  - **If** `opts.runCommand`:
    - Awaits `opts.runCommand(step)` (as `res`).
    - Updates `ok = res.ok`.
    - Updates `exitCode = res.exitCode`.
    - Updates `output = res.output`.
  - **Otherwise:**
    - Sets `env` to `{ ...process.env, ...step.env }` when `step.env`, otherwise `process.env`.
    - Awaits `exec(step.command!, [...(step.args ?? [])], step.cwd, env)` (as `res`).
    - Updates `ok = res.status === 0 && !res.stopped`.
    - Updates `exitCode = res.status ?? 1`.
    - Updates `output = `${res.stdout}\n${res.stderr}`.trim()`.
    - If `res.stopped`, updates `output = `${res.stopped}\n${output}`.trim()`.
  - Sets `artifacts` to `ok && step.expectedArtifacts?.length ? [...new Set(step.expectedArtifacts.flatMap((…`.
  - Sets `missingExpected` to `ok && Boolean(step.expectedArtifacts?.length) && artifacts.length === 0`.
  - Sets `stepOk` to `ok && !missingExpected`.
  - Calls `Math.round(performance.now() - started)` (as `durationMs`).
  - Appends `{ step, ok: stepOk, exitCode: stepOk ? 0 : (exitCode || 1),…` to `results`.
  - If `stepOk` is missing or false, exits the loop.
- Returns `{ ok: results.every((r) => r.ok), root: resolvedRoot, dryRun: false, steps: results, }`.

*Source: [package.ts:505–586](../../../../packages/vibestack/src/package.ts#L505-L586)*

### `runPackageCommand(argv, cwd?)`

*Takes `argv` (`readonly string[]`) and optional `cwd`; asynchronously returns `Promise<number>`.*

- **If** `argv.includes("-h")` or `argv.includes("--help")`:
  - Calls `console.log(PACKAGE_USAGE)`.
  - Returns `0`.
- Sets `json` to `false`.
- Sets `dryRun` to `false`.
- Sets `owner` to `undefined`.
- Sets `target` to `undefined`.
- Sets `dir` to `undefined`.
- **For let i = 0; i < argv.length; i++:**
  - Sets `arg` to `argv[i]`.
  - If `arg` is "--", skips to the next iteration.
  - **If** `arg` is "--json":
    - Updates `json = true`.
    - Skips to the next iteration.
  - **If** `arg` is "--dry-run":
    - Updates `dryRun = true`.
    - Skips to the next iteration.
  - **If** `arg` is "--owner" or `arg` starts with `"--owner="`:
    - Updates `owner = arg === "--owner" ? argv[++i] : arg.slice("--owner=".length)`.
    - **If** `owner` is missing or false or `owner` starts with `"-"`:
      - Calls `console.error("package: --owner requires a value")`.
      - Returns `2`.
    - Skips to the next iteration.
  - **If** `arg` is "--target" or `arg` starts with `"--target="`:
    - Updates `target = arg === "--target" ? argv[++i] : arg.slice("--target=".leng…`.
    - **If** `target` is missing or false or `target` starts with `"-"`:
      - Calls `console.error("package: --target requires a value")`.
      - Returns `2`.
    - Skips to the next iteration.
  - **If** `arg` starts with `"-"`:
    - Calls `console.error(`package: unknown option ${arg}`)`.
    - Returns `2`.
  - **If** `dir` is present:
    - Calls `console.error(`package: unexpected argument ${arg}`)`.
    - Returns `2`.
  - Updates `dir = arg`.
- Calls `path.resolve(cwd, dir ?? ".")` (as `targetRoot`).
- **If** `!isDir(targetRoot)`:
  - Sets `msg` to ``package: not an existing directory: ${targetRoot}``.
  - **If** `json`:
    - Calls `console.log(JSON.stringify({ ok: false, root: targetRoot, dryRun, steps: [], error: msg…`.
  - **Otherwise:**
    - Calls `console.error(msg)`.
  - Returns `2`.
- Awaits `runPackage(targetRoot, { owner, target, dryRun })` (as `report`).
- **If** `json`:
  - Calls `console.log(JSON.stringify(report, null, 2))`.
- **Otherwise:**
  - **If** `report.steps` is empty:
    - Calls `console.log("no packaging steps detected for this project")`.
  - **Otherwise:**
    - **For each `item` in `report.steps`:**
      - Sets `icon` to `"-"` when `item.skipped`, otherwise `item.ok ? "✓" : "✗"`.
      - Sets `time` to `"dry-run"` when `item.skipped`, otherwise ``${String(item.durationMs)}ms``.
      - Sets `artifacts` to `` [${item.artifacts.join(", ")}]`` when `item.artifacts.length`, otherwise `""`.
      - Calls `console.log(`${icon} ${item.step.target.padEnd(14)} ${item.step.label} (${time})${artif…`.
      - If `item.ok` is missing or false and `item.output`, calls `console.error(item.output)`.
- Returns `report.ok ? 0 : 1`.

*Source: [package.ts:588–654](../../../../packages/vibestack/src/package.ts#L588-L654)*
