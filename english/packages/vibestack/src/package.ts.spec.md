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

*Takes `filePath: string`; returns `boolean`.*

Returns the result of `Boolean(fs.statSync(filePath, { throwIfNoEntry: false })?.isFile())`.

*Source: [package.ts:52](../../../../packages/vibestack/src/package.ts#L52)*

### `isDir(dirPath)`

*Takes `dirPath: string`; returns `boolean`.*

Returns the result of `Boolean(fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory())`.

*Source: [package.ts:53](../../../../packages/vibestack/src/package.ts#L53)*

### `findBosAppManifests(dir)`

*Takes `dir: string`; returns `string[]`.*

- Computes `found` as `[]`.
- **For const rel of ["bos.app.ts", path.join("apps", "app", "bos.app.…:**
  - Calls `path.join(dir, rel)` (as `candidate`).
  - If `isFile(candidate)`, calls `found.push(candidate)`.
- Calls `path.join(dir, "plugins")` (as `pluginsDir`).
- **If** `isDir(pluginsDir)`:
  - **For const entry of fs.readdirSync(pluginsDir, { withFileTypes: true …:**
    - If `!entry.isDirectory()`, reads `continue;`.
    - Calls `path.join(pluginsDir, entry.name, "src", "bos.app.ts")` (as `candidate`).
    - If `isFile(candidate)`, calls `found.push(candidate)`.
- Returns `found`.

*Source: [package.ts:55–70](../../../../packages/vibestack/src/package.ts#L55-L70)*

### `findSolidityDeployScripts(cwd)`

*Takes `cwd: string`; returns `string[]`.*

Calls `path.join(cwd, "script")` (as `scriptDir`), returns `[]` if `!isDir(scriptDir)`, and returns the result of `fs.readdirSync(scriptDir) .filter((name) => name.endsWith(".s.sol") && isFile(path.join…`.

*Source: [package.ts:72–79](../../../../packages/vibestack/src/package.ts#L72-L79)*

### `cargoIsWorkspace(cwd)`

*Takes `cwd: string`; returns `boolean`.*

- Calls `path.join(cwd, "Cargo.toml")` (as `manifest`).
- Returns `false` if `!isFile(manifest)`.
- Tries to returns the result of `/^\s*\[workspace\]/m.test(fs.readFileSync(manifest, "utf8"))`; if that fails, returns `false`.

*Source: [package.ts:81–89](../../../../packages/vibestack/src/package.ts#L81-L89)*

### `resolveCargoTargetRoot(cwd, resolvedRoot)`

*Takes `cwd: string`, `resolvedRoot: string`; returns `string`.*

- Calls `process.env.CARGO_TARGET_DIR?.trim()` (as `envTarget`).
- If `envTarget`, returns the result of `path.resolve(cwd, envTarget)`.
- **For let cur = path.resolve(cwd); ; cur = path.dirname(cur):**
  - If `cargoIsWorkspace(cur)`, returns the result of `path.join(cur, "target")`.
  - If `cur` is `resolvedRoot` or `path.dirname(cur)` is `cur`, reads `break;`.
- Returns the result of `path.join(cwd, "target")`.

*Source: [package.ts:91–99](../../../../packages/vibestack/src/package.ts#L91-L99)*

### `cargoArtifactPattern(cwd, resolvedRoot, subPattern)`

*Takes `cwd: string`, `resolvedRoot: string`, `subPattern: string`; returns `string`.*

Calls `resolveCargoTargetRoot(cwd, resolvedRoot)` (as `targetDir`), calls `path.relative(cwd, targetDir).replaceAll(path.sep, "/")` (as `rel`), returns ``${targetDir.replaceAll(path.sep, "/")}/${subPattern}`` if `rel` is missing or false or `rel.startsWith("..")` or `path.isAbsolute(rel)`, and returns ``${rel}/${subPattern}``.

*Source: [package.ts:101–108](../../../../packages/vibestack/src/package.ts#L101-L108)*

### `findAnchorRootForOwner(cwd, resolvedRoot, lang?)`

*Takes `cwd: string`, `resolvedRoot: string`, `lang: string`; returns `string | undefined`.*

- Returns `cwd` if `isFile(path.join(cwd, "Anchor.toml"))`.
- **If** `lang` is "solana":
  - **For let cur = path.resolve(cwd); ; cur = path.dirname(cur):**
    - Returns `cur` if `isFile(path.join(cur, "Anchor.toml"))`.
    - If `cur` is `resolvedRoot` or `path.dirname(cur)` is `cur`, reads `break;`.
- Returns `undefined`.

*Source: [package.ts:110–119](../../../../packages/vibestack/src/package.ts#L110-L119)*

### `resolveSimpleArtifactPattern(cwd, pattern)`

*Takes `cwd: string`, `pattern: string`; returns `string[]`.*

- Calls `path.isAbsolute(pattern)` (as `isAbs`).
- Calls `pattern.replaceAll("\\", "/")` (as `norm`).
- **If** `!norm.includes("*")`:
  - Computes `full` as `isAbs ? pattern : path.join(cwd, norm)`.
  - Returns `fs.existsSync(full) ? [norm] : []`.
- Calls `path.posix.dirname(norm)` (as `dirPart`).
- Calls `path.posix.basename(norm)` (as `filePart`).
- Computes `absDir` as `isAbs ? dirPart : (dirPart === "." ? cwd : path.join(cwd, dirPart))`.
- Returns `[]` if `!isDir(absDir)`.
- Computes `regex` as `new RegExp(`^${filePart.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")…`.
- Returns the result of `fs.readdirSync(absDir) .filter((name) => regex.test(name)) .sort() .map((name) => (dirP…`.

*Source: [package.ts:121–137](../../../../packages/vibestack/src/package.ts#L121-L137)*

### `findUniffiPackageScript(cwd)`

*Takes `cwd: string`; returns `string | undefined`.*

- **For const rel of ["scripts/package-uniffi.sh", "scripts/package-na…:**
  - Returns `rel` if `isFile(path.join(cwd, rel))`.
- Returns `undefined`.

*Source: [package.ts:139–144](../../../../packages/vibestack/src/package.ts#L139-L144)*

### `collectOwnerCandidates(resolvedRoot, config?)`

*Takes `resolvedRoot: string`, `config: ResolvedVibestackConfig`; returns `OwnerCandidate[]`.*

- Computes `candidates` as `[]`.
- Computes `seenCwd` as `new Set<string>()`.
- Computes `add` as `(owner: string, cwd: string, lang?: string) => { const abs = path.resolve(cwd); if …`.
- **If** `config`:
  - **For const [area, cfg] of Object.entries(config.spec.ownerConfigs).sort(([a…:**
    - Calls `add(area, cfg.dir ? path.join(resolvedRoot, cfg.dir) : resolvedRoot, cfg.lang)`.
- Calls `add(".", resolvedRoot, config?.rootOwner.lang)`.
- Returns `candidates`.

*Source: [package.ts:152–168](../../../../packages/vibestack/src/package.ts#L152-L168)*

### `planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode)`

*Takes `owner: string`, `cwd: string`, `resolvedRoot: string`, `nativeMode: ReturnType<typeof detectNativeMode>`; returns `PackageStep[]`.*

- Returns `[{ target: "capacitor", owner, label: "pnpm exec cap sync (production)", kind: "command",…` if `nativeMode` is "capacitor".
- Returns `[{ target: "tauri", owner, label: "cargo tauri build", kind: "command", command: "cargo",…` if `nativeMode` is "tauri".
- Returns `[]` if `nativeMode` is not "uniffi".
- Computes `crateDir` as `findUniffiCrateDir(cwd) ?? cwd`.
- Computes `featureArgs` as `cargoHasUniffiFeature(crateDir) ? ["--features", "uniffi"] : []`.
- Computes `steps` as `[{ target: "uniffi", owner, label: "cargo build --release (uniffi)", kind: "command…`.
- Calls `findUniffiPackageScript(cwd)` (as `pkgScript`).
- If `pkgScript`, calls `steps.push({ target: "uniffi", owner, label: `verify ${pkgScript} (XCFramework/AAR pack…`.
- Returns `steps`.

*Source: [package.ts:170–224](../../../../packages/vibestack/src/package.ts#L170-L224)*

### `planPackage(root, opts)`

*Takes `root: string`, `opts: PlanPackageOptions`; returns `PackageStep[]`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Computes `hasBin` as `opts.hasBin ?? ((name: string) => Boolean(onPath(name)))`.
- Computes `config` as `undefined`.
- Tries to updates `config = loadConfig(resolvedRoot)`; if that fails, updates `config = undefined`.
- Computes `rawSteps` as `[]`.
- Calls `findBosAppManifests(resolvedRoot)` (as `bosManifestsAtRoot`).
- Computes `hasEverythingDev` as `bosManifestsAtRoot.length > 0`.
- Calls `collectOwnerCandidates(resolvedRoot, config)` (as `candidates`).
- **For const { owner, cwd, lang } of candidates:**
  - Calls `detectNativeMode(cwd)` (as `nativeMode`).
  - Calls `rawSteps.push(...planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode))`.
  - Computes `bosManifests` as `cwd === resolvedRoot ? bosManifestsAtRoot : findBosAppManifests(cwd)`.
  - **If** `bosManifests` is non-empty:
    - If `isFile(path.join(resolvedRoot, "package.json"))`, calls `rawSteps.push({ target: "everything-dev", owner, label: "pnpm run build (everything-dev…`.
    - **For const manifestPath of bosManifests:**
      - Calls `path.relative(resolvedRoot, manifestPath).split(path.sep).join("/")` (as `rel`).
      - Calls `rawSteps.push({ target: "everything-dev", owner, label: `verify ${rel}`, kind: "verify-…`.
  - Calls `findAnchorRootForOwner(cwd, resolvedRoot, lang)` (as `anchorRoot`).
  - Calls `Boolean(anchorRoot)` (as `hasAnchor`).
  - Calls `isFile(path.join(cwd, "foundry.toml"))` (as `hasFoundry`).
  - Calls `isFile(path.join(cwd, "Cargo.toml"))` (as `hasCargo`).
  - Calls `isFile(path.join(cwd, "pyproject.toml"))` (as `hasPyproject`).
  - Calls `isFile(path.join(cwd, "Package.swift"))` (as `hasSwiftPkg`).
  - Computes `hasGradle` as `isFile(path.join(cwd, "build.gradle.kts")) || isFile(path.join(cwd, "build.gradle")…`.
  - Calls `isFile(path.join(cwd, "package.json"))` (as `hasPackageJson`).
  - **If** `hasAnchor` and `anchorRoot`:
    - **If** `hasBin("anchor")`:
      - Calls `rawSteps.push({ target: "solana", owner, label: "anchor build", kind: "command", comman…`.
    - **Otherwise:**
      - **If** `hasBin("cargo-build-sbf")`:
        - Calls `rawSteps.push({ target: "solana", owner, label: "cargo build-sbf", kind: "command", com…`.
      - **Otherwise:**
        - Calls `rawSteps.push({ target: "solana", owner, label: "cargo build --release", kind: "command…`.
  - **Otherwise:**
    - **If** `hasCargo` and `nativeMode` is not "tauri" and `nativeMode` is not "uniffi":
      - Calls `cargoIsWorkspace(cwd)` (as `isWs`).
      - Calls `isFile(path.join(cwd, "Cargo.lock"))` (as `hasLock`).
      - Calls `rawSteps.push({ target: "rust", owner, label: "cargo build --release", kind: "command",…`.
  - If `hasSwiftPkg`, calls `rawSteps.push({ target: "swift", owner, label: "swift build -c release", kind: "command…`.
  - **If** `hasGradle`:
    - Computes `wrapperName` as `process.platform === "win32" ? "gradlew.bat" : "gradlew"`.
    - Calls `isFile(path.join(cwd, wrapperName))` (as `hasWrapper`).
    - Calls `rawSteps.push({ target: "kotlin", owner, label: hasWrapper ? `./${wrapperName} assemble…`.
  - **If** `hasPyproject`:
    - Calls `hasBin("uv")` (as `useUv`).
    - Calls `rawSteps.push({ target: "python", owner, label: useUv ? "uv build" : "python3 -m build"…`.
  - **If** `hasFoundry`:
    - Calls `rawSteps.push({ target: "solidity", owner, label: "forge build --sizes", kind: "command…`.
    - **For const relScript of findSolidityDeployScripts(cwd):**
      - Calls `rawSteps.push({ target: "solidity", owner, label: `forge script dry-run (${relScript})`…`.
  - **If** `hasEverythingDev` is missing or false and `hasAnchor` is missing or false and `hasFoundry` is missing or false and `hasCargo` is missing or false and `hasPyproject` is missing or false and `hasSwiftPkg` is missing or false and `hasGradle` is missing or false and `nativeMode` is "web":
    - Computes `studioBuild` as `cwd === resolvedRoot ? config?.studio.build : undefined`.
    - Computes `scripts` as `hasPackageJson ? packageScripts(cwd) : {}`.
    - Computes `jsTarget` as `lang === "vibelang" ? "vibelang" : "ts"`.
    - Calls `isFile(path.join(cwd, "alchemy.run.ts"))` (as `hasAlchemy`).
    - Computes `alchemyNote` as `hasAlchemy ? " (deploy: pnpm exec alchemy deploy)" : ""`.
    - **If** `studioBuild`:
      - Calls `parseCommandString(studioBuild)` (as `parsed`).
      - If `parsed`, calls `rawSteps.push({ target: jsTarget, owner, label: `${studioBuild}${alchemyNote}`, kind: "…`.
    - **Otherwise:**
      - If `scripts.build`, calls `rawSteps.push({ target: jsTarget, owner, label: `pnpm run build${alchemyNote}`, kind: "…`.
  - Calls `path.join(cwd, "Dockerfile")` (as `dockerfilePath`).
  - **If** `isFile(dockerfilePath)`:
    - Computes `rel` as `path.relative(resolvedRoot, dockerfilePath).split(path.sep).join("/") || "Dockerfil…`.
    - Calls `rawSteps.push({ target: "docker", owner, label: `verify ${rel}`, kind: "verify-manifest…`.
- Computes `deduped` as `[]`.
- Computes `seenKey` as `new Set<string>()`.
- **For const step of rawSteps:**
  - If `opts.owner` and `step.owner` is not `opts.owner`, reads `continue;`.
  - If `opts.target` and `step.target` is not `opts.target`, reads `continue;`.
  - Calls `JSON.stringify([step.kind, step.command ?? "", step.args ?? [], step.cwd, step.manifest…` (as `key`).
  - If `seenKey` already contains `key`, reads `continue;`.
  - Calls `seenKey.add(key)`.
  - Calls `deduped.push(step)`.
- Returns `deduped`.

*Source: [package.ts:226–459](../../../../packages/vibestack/src/package.ts#L226-L459)*

### `verifyManifestStep(step)`

*Takes `step: PackageStep`; asynchronously returns `Promise<{ ok: boolean; output: string; artifacts: string[]; }>`.*

- Computes `file` as `step.manifestPath`.
- Returns `{ ok: false, output: `manifest not found: ${file ?? "(missing)"}`, artifacts: [] }` if `file` is missing or false or `!isFile(file)`.
- Computes `rel` as `path.relative(step.cwd, file).split(path.sep).join("/") || path.basename(file)`.
- **If** `path.basename(file)` is "Dockerfile":
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - Returns `{ ok: false, output: `${rel}: missing FROM instruction`, artifacts: [] }` if `!/^\s*FROM\s+\S+/m.test(text)`.
  - Returns `{ ok: true, output: `Dockerfile valid (${rel})`, artifacts: [rel] }`.
- **If** `file.endsWith(".sh")`:
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - Returns `{ ok: false, output: `${rel}: empty packaging script`, artifacts: [] }` if `!text.trim()`.
  - Returns `{ ok: true, output: `packaging script present (${rel})`, artifacts: [rel] }`.
- **Tries the following:**
  - Awaits `import(`${pathToFileURL(file).href}?t=${String(Date.now())}`)` (as `mod`).
  - Computes `app` as `mod.bosApp ?? mod.default`.
  - Returns `{ ok: false, output: `${rel}: expected exported bosApp object`, artifacts: [] }` if `app` is missing or false or `app` is not an object.
  - Returns `{ ok: false, output: `${rel}: bosApp.id must be a non-empty string`, artifacts: [] }` if `app.id` is not a string or `!app.id.trim()`.
  - Returns `{ ok: false, output: `${rel}: bosApp.contract must be an object`, artifacts: [] }` if `app.contract` is missing or false or `app.contract` is not an object.
  - Computes `hasMounts` as `(Array.isArray(app.mounts) && app.mounts.length > 0) || (typeof app.mountRoute === …`.
  - Returns `{ ok: false, output: `${rel}: bosApp must declare non-empty mounts or mountRoute`, artifa…` if `hasMounts` is missing or false.
  - Returns `{ ok: true, output: `bosApp "${app.id}" verified`, artifacts: [rel] }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, output: `${rel}: ${error instanceof Error ? error.message : String(error)}`,…`.

*Source: [package.ts:461–503](../../../../packages/vibestack/src/package.ts#L461-L503)*

### `runPackage(root, opts)`

*Takes `root: string`, `opts: RunPackageOptions`; asynchronously returns `Promise<PackageReport>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `Boolean(opts.dryRun)` (as `dryRun`).
- Calls `planPackage(resolvedRoot, opts)` (as `plan`).
- Returns `{ ok: true, root: resolvedRoot, dryRun: true, steps: plan.map((step) => ({ step, ok: true…` if `dryRun`.
- Computes `results` as `[]`.
- **For const step of plan:**
  - Calls `performance.now()` (as `started`).
  - **If** `step.kind` is "verify-manifest":
    - Awaits `verifyManifestStep(step)` (as `verified`).
    - Calls `Math.round(performance.now() - started)` (as `durationMs`).
    - Calls `results.push({ step, ok: verified.ok, exitCode: verified.ok ? 0 : 1, durationMs, artifa…`.
    - If `verified.ok` is missing or false, reads `break;`.
    - Reads `continue;`.
  - Computes `ok` as `undefined`.
  - Computes `exitCode` as `undefined`.
  - Computes `output` as `undefined`.
  - **If** `opts.runCommand`:
    - Awaits `opts.runCommand(step)` (as `res`).
    - Updates `ok = res.ok`.
    - Updates `exitCode = res.exitCode`.
    - Updates `output = res.output`.
  - **Otherwise:**
    - Computes `env` as `step.env ? { ...process.env, ...step.env } : process.env`.
    - Awaits `exec(step.command!, [...(step.args ?? [])], step.cwd, env)` (as `res`).
    - Updates `ok = res.status === 0 && !res.stopped`.
    - Updates `exitCode = res.status ?? 1`.
    - Updates `output = `${res.stdout}\n${res.stderr}`.trim()`.
    - If `res.stopped`, updates `output = `${res.stopped}\n${output}`.trim()`.
  - Computes `artifacts` as `ok && step.expectedArtifacts?.length ? [...new Set(step.expectedArtifacts.flatMap((…`.
  - Computes `missingExpected` as `ok && Boolean(step.expectedArtifacts?.length) && artifacts.length === 0`.
  - Computes `stepOk` as `ok && !missingExpected`.
  - Calls `Math.round(performance.now() - started)` (as `durationMs`).
  - Calls `results.push({ step, ok: stepOk, exitCode: stepOk ? 0 : (exitCode || 1), durationMs, ar…`.
  - If `stepOk` is missing or false, reads `break;`.
- Returns `{ ok: results.every((r) => r.ok), root: resolvedRoot, dryRun: false, steps: results, }`.

*Source: [package.ts:505–586](../../../../packages/vibestack/src/package.ts#L505-L586)*

### `runPackageCommand(argv, cwd)`

*Takes `argv: readonly string[]`; asynchronously returns `Promise<number>`.*

- **If** `argv.includes("-h")` or `argv.includes("--help")`:
  - Calls `console.log(PACKAGE_USAGE)`.
  - Returns `0`.
- Computes `json` as `false`.
- Computes `dryRun` as `false`.
- Computes `owner` as `undefined`.
- Computes `target` as `undefined`.
- Computes `dir` as `undefined`.
- **For let i = 0; i < argv.length; i++:**
  - Computes `arg` as `argv[i]`.
  - If `arg` is "--", reads `continue;`.
  - **If** `arg` is "--json":
    - Updates `json = true`.
    - Reads `continue;`.
  - **If** `arg` is "--dry-run":
    - Updates `dryRun = true`.
    - Reads `continue;`.
  - **If** `arg` is "--owner" or `arg.startsWith("--owner=")`:
    - Updates `owner = arg === "--owner" ? argv[++i] : arg.slice("--owner=".length)`.
    - **If** `owner` is missing or false or `owner.startsWith("-")`:
      - Calls `console.error("package: --owner requires a value")`.
      - Returns `2`.
    - Reads `continue;`.
  - **If** `arg` is "--target" or `arg.startsWith("--target=")`:
    - Updates `target = arg === "--target" ? argv[++i] : arg.slice("--target=".leng…`.
    - **If** `target` is missing or false or `target.startsWith("-")`:
      - Calls `console.error("package: --target requires a value")`.
      - Returns `2`.
    - Reads `continue;`.
  - **If** `arg.startsWith("-")`:
    - Calls `console.error(`package: unknown option ${arg}`)`.
    - Returns `2`.
  - **If** `dir` is present:
    - Calls `console.error(`package: unexpected argument ${arg}`)`.
    - Returns `2`.
  - Updates `dir = arg`.
- Calls `path.resolve(cwd, dir ?? ".")` (as `targetRoot`).
- **If** `!isDir(targetRoot)`:
  - Computes `msg` as ``package: not an existing directory: ${targetRoot}``.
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
    - **For const item of report.steps:**
      - Computes `icon` as `item.skipped ? "-" : item.ok ? "✓" : "✗"`.
      - Computes `time` as `item.skipped ? "dry-run" : `${String(item.durationMs)}ms``.
      - Computes `artifacts` as `item.artifacts.length ? ` [${item.artifacts.join(", ")}]` : ""`.
      - Calls `console.log(`${icon} ${item.step.target.padEnd(14)} ${item.step.label} (${time})${artif…`.
      - If `item.ok` is missing or false and `item.output`, calls `console.error(item.output)`.
- Returns `report.ok ? 0 : 1`.

*Source: [package.ts:588–654](../../../../packages/vibestack/src/package.ts#L588-L654)*
