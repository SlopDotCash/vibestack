# Module Specification: `package.ts`

- **Source:** `packages/vibestack/src/package.ts` (TypeScript, rev `38961b121a5e`)
- **Coverage:** 23 explained · 0 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PackageStep` | readonly `target: string`, readonly `owner: string`, readonly `label: string`, readonly `kind: "command" \| "verify-manifest"`, readonly `command?: string`, readonly `args?: readonly string[]`, readonly `env?: Readonly<Record<string, string>>`, readonly `cwd: string`, readonly `expectedArtifacts?: readonly string[]`, readonly `manifestPath?: string` | `package.ts:L9-L20` |
| export interface | `PackageStepResult` | readonly `step: PackageStep`, readonly `ok: boolean`, readonly `skipped?: boolean`, readonly `exitCode: number`, readonly `durationMs: number`, readonly `artifacts: readonly string[]`, readonly `output?: string` | `package.ts:L22-L30` |
| export interface | `PackageReport` | readonly `ok: boolean`, readonly `root: string`, readonly `dryRun: boolean`, readonly `steps: readonly PackageStepResult[]` | `package.ts:L32-L37` |
| export interface | `PlanPackageOptions` | readonly `owner?: string`, readonly `target?: string`, readonly `hasBin?: (name: string) => boolean` | `package.ts:L39-L43` |
| export interface | `RunPackageOptions` | readonly `dryRun?: boolean`, readonly `runCommand?: (step: PackageStep) => Promise<{ ok: boolean; exitCode: number; output:…` | `package.ts:L45-L48` |
| interface | `OwnerCandidate` | readonly `owner: string`, readonly `cwd: string`, readonly `lang?: string` | `package.ts:L146-L150` |

## Behaviors

### `isFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Boolean(fs.statSync(filePath, { throwIfNoEntry: false })?.isFile())`.

<details>
<summary>Details & Provenance (`package.ts:L52`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/package.ts:52-52` (offsets `1635..1749`, hash `bf68692fedad`)

</details>

### `isDir` (function)

- **Inputs:** `dirPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Boolean(fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory())`.

<details>
<summary>Details & Provenance (`package.ts:L53`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/package.ts:53-53` (offsets `1750..1866`, hash `aedcbaee4ae8`)

</details>

### `findBosAppManifests` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. **Loops (for-of)** over `const rel of ["bos.app.ts", path.join("apps", "app", "bos.app.…`:
   1. Stores as `candidate`: Calls `path.join(dir, rel)`.
   2. **If** `isFile(candidate)`:
      1. Calls `found.push(candidate)`.
3. Stores as `pluginsDir`: Calls `path.join(dir, "plugins")`.
4. **If** `isDir(pluginsDir)`:
   1. **Loops (for-of)** over `const entry of fs.readdirSync(pluginsDir, { withFileTypes: true …`:
      1. **If** `!entry.isDirectory()`:
         1. **[Opaque expression]** `continue;` (`package.ts:L64`).
      2. Stores as `candidate`: Calls `path.join(pluginsDir, entry.name, "src", "bos.app.ts")`.
      3. **If** `isFile(candidate)`:
         1. Calls `found.push(candidate)`.
5. Returns `found`.

<details>
<summary>Details & Provenance (`package.ts:L55-L70`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/package.ts:55-70` (offsets `1868..2527`, hash `59aa47ae4afd`)

</details>

### `findSolidityDeployScripts` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `scriptDir`: Calls `path.join(cwd, "script")`.
2. **If** `!isDir(scriptDir)`:
   1. Returns `[]`.
3. Returns result of: Calls `fs.readdirSync(scriptDir) .filter((name) => name.endsWith(".s.sol") && isFile(path.join…`.

<details>
<summary>Details & Provenance (`package.ts:L72-L79`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/package.ts:72-79` (offsets `2529..2842`, hash `325b53352c72`)

</details>

### `cargoIsWorkspace` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `manifest`: Calls `path.join(cwd, "Cargo.toml")`.
2. **If** `!isFile(manifest)`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `/^\s*\[workspace\]/m.test(fs.readFileSync(manifest, "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`package.ts:L81-L89`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/package.ts:81-89` (offsets `2844..3098`, hash `6a0d679401e2`)

</details>

### `resolveCargoTargetRoot` (function)

- **Inputs:** `cwd: string`, `resolvedRoot: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `envTarget`: Calls `process.env.CARGO_TARGET_DIR?.trim()`.
2. **If** `envTarget`:
   1. Returns result of: Calls `path.resolve(cwd, envTarget)`.
3. **Loops (for)** over `let cur = path.resolve(cwd); ; cur = path.dirname(cur)`:
   1. **If** `cargoIsWorkspace(cur)`:
      1. Returns result of: Calls `path.join(cur, "target")`.
   2. **If** `cur === resolvedRoot || path.dirname(cur) === cur`:
      1. **[Opaque expression]** `break;` (`package.ts:L96`).
4. Returns result of: Calls `path.join(cwd, "target")`.

<details>
<summary>Details & Provenance (`package.ts:L91-L99`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/package.ts:91-99` (offsets `3100..3524`, hash `59e7c5d4f089`)

</details>

### `cargoArtifactPattern` (function)

- **Inputs:** `cwd: string`, `resolvedRoot: string`, `subPattern: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `targetDir`: Calls `resolveCargoTargetRoot(cwd, resolvedRoot)`.
2. Stores as `rel`: Calls `path.relative(cwd, targetDir).replaceAll(path.sep, "/")`.
3. **If** `!rel || rel.startsWith("..") || path.isAbsolute(rel)`:
   1. Returns ``${targetDir.replaceAll(path.sep, "/")}/${subPattern}``.
4. Returns ``${rel}/${subPattern}``.

<details>
<summary>Details & Provenance (`package.ts:L101-L108`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/package.ts:101-108` (offsets `3526..3922`, hash `0ca702a913be`)

</details>

### `findAnchorRootForOwner` (function)

- **Inputs:** `cwd: string`, `resolvedRoot: string`, `lang?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `isFile(path.join(cwd, "Anchor.toml"))`:
   1. Returns `cwd`.
2. **If** `lang === "solana"`:
   1. **Loops (for)** over `let cur = path.resolve(cwd); ; cur = path.dirname(cur)`:
      1. **If** `isFile(path.join(cur, "Anchor.toml"))`:
         1. Returns `cur`.
      2. **If** `cur === resolvedRoot || path.dirname(cur) === cur`:
         1. **[Opaque expression]** `break;` (`package.ts:L115`).
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`package.ts:L110-L119`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/package.ts:110-119` (offsets `3924..4339`, hash `e4df6b8dd76a`)

</details>

### `resolveSimpleArtifactPattern` (function)

- **Inputs:** `cwd: string`, `pattern: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `isAbs`: Calls `path.isAbsolute(pattern)`.
2. Stores as `norm`: Calls `pattern.replaceAll("\\", "/")`.
3. **If** `!norm.includes("*")`:
   1. Sets `full` to `isAbs ? pattern : path.join(cwd, norm)`.
   2. Returns `fs.existsSync(full) ? [norm] : []`.
4. Stores as `dirPart`: Calls `path.posix.dirname(norm)`.
5. Stores as `filePart`: Calls `path.posix.basename(norm)`.
6. Sets `absDir` to `isAbs ? dirPart : (dirPart === "." ? cwd : path.join(cwd, dirPart))`.
7. **If** `!isDir(absDir)`:
   1. Returns `[]`.
8. Sets `regex` to `new RegExp(`^${filePart.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")…`.
9. Returns result of: Calls `fs.readdirSync(absDir) .filter((name) => regex.test(name)) .sort() .map((name) => (dirP…`.

<details>
<summary>Details & Provenance (`package.ts:L121-L137`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/package.ts:121-137` (offsets `4341..5113`, hash `82e0e8fa51f3`)

</details>

### `findUniffiPackageScript` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const rel of ["scripts/package-uniffi.sh", "scripts/package-na…`:
   1. **If** `isFile(path.join(cwd, rel))`:
      1. Returns `rel`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`package.ts:L139-L144`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/package.ts:139-144` (offsets `5115..5339`, hash `eb53e77ca1ac`)

</details>

### `collectOwnerCandidates` (function)

- **Inputs:** `resolvedRoot: string`, `config?: ResolvedVibestackConfig`
- **Contract (declared/inferred):** Returns `OwnerCandidate[]`

**Execution sequence:**
1. Sets `candidates` to `[]`.
2. Sets `seenCwd` to `new Set<string>()`.
3. Sets `add` to `(owner: string, cwd: string, lang?: string) => { const abs = path.resolve(cwd); if …`.
4. **If** `config`:
   1. **Loops (for-of)** over `const [area, cfg] of Object.entries(config.spec.ownerConfigs).sort(([a…`:
      1. Calls `add(area, cfg.dir ? path.join(resolvedRoot, cfg.dir) : resolvedRoot, cfg.lang)`.
5. Calls `add(".", resolvedRoot, config?.rootOwner.lang)`.
6. Returns `candidates`.

<details>
<summary>Details & Provenance (`package.ts:L152-L168`, status: explained)</summary>

- Raw return type: `OwnerCandidate[]`
- Source span: `packages/vibestack/src/package.ts:152-168` (offsets `5447..6154`, hash `a839c85548af`)

</details>

### `planNativeShellSteps` (function)

- **Inputs:** `owner: string`, `cwd: string`, `resolvedRoot: string`, `nativeMode: ReturnType<typeof detectNativeMode>`
- **Contract (declared/inferred):** Returns `PackageStep[]`

**Execution sequence:**
1. **If** `nativeMode === "capacitor"`:
   1. Returns `[{ target: "capacitor", owner, label: "pnpm exec cap sync (production)", kind: "command",…`.
2. **If** `nativeMode === "tauri"`:
   1. Returns `[{ target: "tauri", owner, label: "cargo tauri build", kind: "command", command: "cargo",…`.
3. **If** `nativeMode !== "uniffi"`:
   1. Returns `[]`.
4. Sets `crateDir` to `findUniffiCrateDir(cwd) ?? cwd`.
5. Sets `featureArgs` to `cargoHasUniffiFeature(crateDir) ? ["--features", "uniffi"] : []`.
6. Sets `steps` to `[{ target: "uniffi", owner, label: "cargo build --release (uniffi)", kind: "command…`.
7. Stores as `pkgScript`: Calls `findUniffiPackageScript(cwd)`.
8. **If** `pkgScript`:
   1. Calls `steps.push({ target: "uniffi", owner, label: `verify ${pkgScript} (XCFramework/AAR pack…`.
9. Returns `steps`.

<details>
<summary>Details & Provenance (`package.ts:L170-L224`, status: explained)</summary>

- Raw return type: `PackageStep[]`
- Source span: `packages/vibestack/src/package.ts:170-224` (offsets `6156..7616`, hash `e791854b9420`)

</details>

### `planPackage` (exported function)

- **Inputs:** `root: string`, `opts: PlanPackageOptions`
- **Contract (declared/inferred):** Returns `PackageStep[]`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `hasBin` to `opts.hasBin ?? ((name: string) => Boolean(onPath(name)))`.
3. Sets `config` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: config = loadConfig(resolvedRoot).
   **On failure** (`any exception`):
      1. Mutates state: config = undefined.
5. Sets `rawSteps` to `[]`.
6. Stores as `bosManifestsAtRoot`: Calls `findBosAppManifests(resolvedRoot)`.
7. Sets `hasEverythingDev` to `bosManifestsAtRoot.length > 0`.
8. Stores as `candidates`: Calls `collectOwnerCandidates(resolvedRoot, config)`.
9. **Loops (for-of)** over `const { owner, cwd, lang } of candidates`:
   1. Stores as `nativeMode`: Calls `detectNativeMode(cwd)`.
   2. Calls `rawSteps.push(...planNativeShellSteps(owner, cwd, resolvedRoot, nativeMode))`.
   3. Sets `bosManifests` to `cwd === resolvedRoot ? bosManifestsAtRoot : findBosAppManifests(cwd)`.
   4. **If** `bosManifests.length > 0`:
      1. **If** `isFile(path.join(resolvedRoot, "package.json"))`:
         1. Calls `rawSteps.push({ target: "everything-dev", owner, label: "pnpm run build (everything-dev…`.
      2. **Loops (for-of)** over `const manifestPath of bosManifests`:
         1. Stores as `rel`: Calls `path.relative(resolvedRoot, manifestPath).split(path.sep).join("/")`.
         2. Calls `rawSteps.push({ target: "everything-dev", owner, label: `verify ${rel}`, kind: "verify-…`.
   5. Stores as `anchorRoot`: Calls `findAnchorRootForOwner(cwd, resolvedRoot, lang)`.
   6. Stores as `hasAnchor`: Calls `Boolean(anchorRoot)`.
   7. Stores as `hasFoundry`: Calls `isFile(path.join(cwd, "foundry.toml"))`.
   8. Stores as `hasCargo`: Calls `isFile(path.join(cwd, "Cargo.toml"))`.
   9. Stores as `hasPyproject`: Calls `isFile(path.join(cwd, "pyproject.toml"))`.
   10. Stores as `hasSwiftPkg`: Calls `isFile(path.join(cwd, "Package.swift"))`.
   11. Sets `hasGradle` to `isFile(path.join(cwd, "build.gradle.kts")) || isFile(path.join(cwd, "build.gradle")…`.
   12. Stores as `hasPackageJson`: Calls `isFile(path.join(cwd, "package.json"))`.
   13. **If** `hasAnchor && anchorRoot`:
      1. **If** `hasBin("anchor")`:
         1. Calls `rawSteps.push({ target: "solana", owner, label: "anchor build", kind: "command", comman…`.
         **Otherwise:**
            1. **If** `hasBin("cargo-build-sbf")`:
               1. Calls `rawSteps.push({ target: "solana", owner, label: "cargo build-sbf", kind: "command", com…`.
               **Otherwise:**
                  1. Calls `rawSteps.push({ target: "solana", owner, label: "cargo build --release", kind: "command…`.
      **Otherwise:**
         1. **If** `hasCargo && nativeMode !== "tauri" && nativeMode !== "uniffi"`:
            1. Stores as `isWs`: Calls `cargoIsWorkspace(cwd)`.
            2. Stores as `hasLock`: Calls `isFile(path.join(cwd, "Cargo.lock"))`.
            3. Calls `rawSteps.push({ target: "rust", owner, label: "cargo build --release", kind: "command",…`.
   14. **If** `hasSwiftPkg`:
      1. Calls `rawSteps.push({ target: "swift", owner, label: "swift build -c release", kind: "command…`.
   15. **If** `hasGradle`:
      1. Sets `wrapperName` to `process.platform === "win32" ? "gradlew.bat" : "gradlew"`.
      2. Stores as `hasWrapper`: Calls `isFile(path.join(cwd, wrapperName))`.
      3. Calls `rawSteps.push({ target: "kotlin", owner, label: hasWrapper ? `./${wrapperName} assemble…`.
   16. **If** `hasPyproject`:
      1. Stores as `useUv`: Calls `hasBin("uv")`.
      2. Calls `rawSteps.push({ target: "python", owner, label: useUv ? "uv build" : "python3 -m build"…`.
   17. **If** `hasFoundry`:
      1. Calls `rawSteps.push({ target: "solidity", owner, label: "forge build --sizes", kind: "command…`.
      2. **Loops (for-of)** over `const relScript of findSolidityDeployScripts(cwd)`:
         1. Calls `rawSteps.push({ target: "solidity", owner, label: `forge script dry-run (${relScript})`…`.
   18. **If** `!hasEverythingDev && !hasAnchor && !hasFoundry && !hasCargo && !hasPyproject &&…`:
      1. Sets `studioBuild` to `cwd === resolvedRoot ? config?.studio.build : undefined`.
      2. Sets `scripts` to `hasPackageJson ? packageScripts(cwd) : {}`.
      3. Sets `jsTarget` to `lang === "vibelang" ? "vibelang" : "ts"`.
      4. Stores as `hasAlchemy`: Calls `isFile(path.join(cwd, "alchemy.run.ts"))`.
      5. Sets `alchemyNote` to `hasAlchemy ? " (deploy: pnpm exec alchemy deploy)" : ""`.
      6. **If** `studioBuild`:
         1. Stores as `parsed`: Calls `parseCommandString(studioBuild)`.
         2. **If** `parsed`:
            1. Calls `rawSteps.push({ target: jsTarget, owner, label: `${studioBuild}${alchemyNote}`, kind: "…`.
         **Otherwise:**
            1. **If** `scripts.build`:
               1. Calls `rawSteps.push({ target: jsTarget, owner, label: `pnpm run build${alchemyNote}`, kind: "…`.
   19. Stores as `dockerfilePath`: Calls `path.join(cwd, "Dockerfile")`.
   20. **If** `isFile(dockerfilePath)`:
      1. Sets `rel` to `path.relative(resolvedRoot, dockerfilePath).split(path.sep).join("/") || "Dockerfil…`.
      2. Calls `rawSteps.push({ target: "docker", owner, label: `verify ${rel}`, kind: "verify-manifest…`.
10. Sets `deduped` to `[]`.
11. Sets `seenKey` to `new Set<string>()`.
12. **Loops (for-of)** over `const step of rawSteps`:
   1. **If** `opts.owner && step.owner !== opts.owner`:
      1. **[Opaque expression]** `continue;` (`package.ts:L451`).
   2. **If** `opts.target && step.target !== opts.target`:
      1. **[Opaque expression]** `continue;` (`package.ts:L452`).
   3. Stores as `key`: Calls `JSON.stringify([step.kind, step.command ?? "", step.args ?? [], step.cwd, step.manifest…`.
   4. **If** `seenKey.has(key)`:
      1. **[Opaque expression]** `continue;` (`package.ts:L454`).
   5. Calls `seenKey.add(key)`.
   6. Calls `deduped.push(step)`.
13. Returns `deduped`.

<details>
<summary>Details & Provenance (`package.ts:L226-L459`, status: explained)</summary>

- Raw return type: `PackageStep[]`
- Source span: `packages/vibestack/src/package.ts:226-459` (offsets `7618..15393`, hash `241605fbb96c`)

</details>

### `verifyManifestStep` (function)

- **Inputs:** `step: PackageStep`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; output: string; artifacts: string[]; }>`

**Execution sequence:**
1. Sets `file` to `step.manifestPath`.
2. **If** `!file || !isFile(file)`:
   1. Returns `{ ok: false, output: `manifest not found: ${file ?? "(missing)"}`, artifacts: [] }`.
3. Sets `rel` to `path.relative(step.cwd, file).split(path.sep).join("/") || path.basename(file)`.
4. **If** `path.basename(file) === "Dockerfile"`:
   1. Stores as `text`: Calls `fs.readFileSync(file, "utf8")`.
   2. **If** `!/^\s*FROM\s+\S+/m.test(text)`:
      1. Returns `{ ok: false, output: `${rel}: missing FROM instruction`, artifacts: [] }`.
   3. Returns `{ ok: true, output: `Dockerfile valid (${rel})`, artifacts: [rel] }`.
5. **If** `file.endsWith(".sh")`:
   1. Stores as `text`: Calls `fs.readFileSync(file, "utf8")`.
   2. **If** `!text.trim()`:
      1. Returns `{ ok: false, output: `${rel}: empty packaging script`, artifacts: [] }`.
   3. Returns `{ ok: true, output: `packaging script present (${rel})`, artifacts: [rel] }`.
6. **Runs protected scope** with failure handling:
   1. Stores as `mod`: Awaits `import(`${pathToFileURL(file).href}?t=${String(Date.now())}`)`.
   2. Sets `app` to `mod.bosApp ?? mod.default`.
   3. **If** `!app || typeof app !== "object"`:
      1. Returns `{ ok: false, output: `${rel}: expected exported bosApp object`, artifacts: [] }`.
   4. **If** `typeof app.id !== "string" || !app.id.trim()`:
      1. Returns `{ ok: false, output: `${rel}: bosApp.id must be a non-empty string`, artifacts: [] }`.
   5. **If** `!app.contract || typeof app.contract !== "object"`:
      1. Returns `{ ok: false, output: `${rel}: bosApp.contract must be an object`, artifacts: [] }`.
   6. Sets `hasMounts` to `(Array.isArray(app.mounts) && app.mounts.length > 0) || (typeof app.mountRoute === …`.
   7. **If** `!hasMounts`:
      1. Returns `{ ok: false, output: `${rel}: bosApp must declare non-empty mounts or mountRoute`, artifa…`.
   8. Returns `{ ok: true, output: `bosApp "${app.id}" verified`, artifacts: [rel] }`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, output: `${rel}: ${error instanceof Error ? error.message : String(error)}`,…`.

<details>
<summary>Details & Provenance (`package.ts:L461-L503`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; output: string; artifacts: string[]; }>`
- Source span: `packages/vibestack/src/package.ts:461-503` (offsets `15395..17689`, hash `ffb410a65a7d`)

</details>

### `runPackage` (exported function)

- **Inputs:** `root: string`, `opts: RunPackageOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PackageReport>`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `dryRun`: Calls `Boolean(opts.dryRun)`.
3. Stores as `plan`: Calls `planPackage(resolvedRoot, opts)`.
4. **If** `dryRun`:
   1. Returns `{ ok: true, root: resolvedRoot, dryRun: true, steps: plan.map((step) => ({ step, ok: true…`.
5. Sets `results` to `[]`.
6. **Loops (for-of)** over `const step of plan`:
   1. Stores as `started`: Calls `performance.now()`.
   2. **If** `step.kind === "verify-manifest"`:
      1. Stores as `verified`: Awaits `verifyManifestStep(step)`.
      2. Stores as `durationMs`: Calls `Math.round(performance.now() - started)`.
      3. Calls `results.push({ step, ok: verified.ok, exitCode: verified.ok ? 0 : 1, durationMs, artifa…`.
      4. **If** `!verified.ok`:
         1. **[Opaque expression]** `break;` (`package.ts:L540`).
      5. **[Opaque expression]** `continue;` (`package.ts:L541`).
   3. Sets `ok` to `undefined`.
   4. Sets `exitCode` to `undefined`.
   5. Sets `output` to `undefined`.
   6. **If** `opts.runCommand`:
      1. Stores as `res`: Awaits `opts.runCommand(step)`.
      2. Mutates state: ok = res.ok.
      3. Mutates state: exitCode = res.exitCode.
      4. Mutates state: output = res.output.
      **Otherwise:**
         1. Sets `env` to `step.env ? { ...process.env, ...step.env } : process.env`.
         2. Stores as `res`: Awaits `exec(step.command!, [...(step.args ?? [])], step.cwd, env)`.
         3. Mutates state: ok = res.status === 0 && !res.stopped.
         4. Mutates state: exitCode = res.status ?? 1.
         5. Mutates state: output = `${res.stdout}\n${res.stderr}`.trim().
         6. **If** `res.stopped`:
            1. Mutates state: output = `${res.stopped}\n${output}`.trim().
   7. Sets `artifacts` to `ok && step.expectedArtifacts?.length ? [...new Set(step.expectedArtifacts.flatMap((…`.
   8. Sets `missingExpected` to `ok && Boolean(step.expectedArtifacts?.length) && artifacts.length === 0`.
   9. Sets `stepOk` to `ok && !missingExpected`.
   10. Stores as `durationMs`: Calls `Math.round(performance.now() - started)`.
   11. Calls `results.push({ step, ok: stepOk, exitCode: stepOk ? 0 : (exitCode || 1), durationMs, ar…`.
   12. **If** `!stepOk`:
      1. **[Opaque expression]** `break;` (`package.ts:L577`).
7. Returns `{ ok: results.every((r) => r.ok), root: resolvedRoot, dryRun: false, steps: results, }`.

<details>
<summary>Details & Provenance (`package.ts:L505-L586`, status: explained)</summary>

- Raw return type: `Promise<PackageReport>`
- Source span: `packages/vibestack/src/package.ts:505-586` (offsets `17691..20217`, hash `9bc7e0005ff2`)

</details>

### `runPackageCommand` (exported function)

- **Inputs:** `argv: readonly string[]`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. **If** `argv.includes("-h") || argv.includes("--help")`:
   1. Calls `console.log(PACKAGE_USAGE)`.
   2. Returns `0`.
2. Sets `json` to `false`.
3. Sets `dryRun` to `false`.
4. Sets `owner` to `undefined`.
5. Sets `target` to `undefined`.
6. Sets `dir` to `undefined`.
7. **Loops (for)** over `let i = 0; i < argv.length; i++`:
   1. Sets `arg` to `argv[i]`.
   2. **If** `arg === "--"`:
      1. **[Opaque expression]** `continue;` (`package.ts:L601`).
   3. **If** `arg === "--json"`:
      1. Mutates state: json = true.
      2. **[Opaque expression]** `continue;` (`package.ts:L602`).
   4. **If** `arg === "--dry-run"`:
      1. Mutates state: dryRun = true.
      2. **[Opaque expression]** `continue;` (`package.ts:L603`).
   5. **If** `arg === "--owner" || arg.startsWith("--owner=")`:
      1. Mutates state: owner = arg === "--owner" ? argv[++i] : arg.slice("--owner=".length).
      2. **If** `!owner || owner.startsWith("-")`:
         1. Calls `console.error("package: --owner requires a value")`.
         2. Returns `2`.
      3. **[Opaque expression]** `continue;` (`package.ts:L610`).
   6. **If** `arg === "--target" || arg.startsWith("--target=")`:
      1. Mutates state: target = arg === "--target" ? argv[++i] : arg.slice("--target=".leng….
      2. **If** `!target || target.startsWith("-")`:
         1. Calls `console.error("package: --target requires a value")`.
         2. Returns `2`.
      3. **[Opaque expression]** `continue;` (`package.ts:L618`).
   7. **If** `arg.startsWith("-")`:
      1. Calls `console.error(`package: unknown option ${arg}`)`.
      2. Returns `2`.
   8. **If** `dir !== undefined`:
      1. Calls `console.error(`package: unexpected argument ${arg}`)`.
      2. Returns `2`.
   9. Mutates state: dir = arg.
8. Stores as `targetRoot`: Calls `path.resolve(cwd, dir ?? ".")`.
9. **If** `!isDir(targetRoot)`:
   1. Sets `msg` to ``package: not an existing directory: ${targetRoot}``.
   2. **If** `json`:
      1. Calls `console.log(JSON.stringify({ ok: false, root: targetRoot, dryRun, steps: [], error: msg…`.
      **Otherwise:**
         1. Calls `console.error(msg)`.
   3. Returns `2`.
10. Stores as `report`: Awaits `runPackage(targetRoot, { owner, target, dryRun })`.
11. **If** `json`:
   1. Calls `console.log(JSON.stringify(report, null, 2))`.
   **Otherwise:**
      1. **If** `report.steps.length === 0`:
         1. Calls `console.log("no packaging steps detected for this project")`.
         **Otherwise:**
            1. **Loops (for-of)** over `const item of report.steps`:
               1. Sets `icon` to `item.skipped ? "-" : item.ok ? "✓" : "✗"`.
               2. Sets `time` to `item.skipped ? "dry-run" : `${String(item.durationMs)}ms``.
               3. Sets `artifacts` to `item.artifacts.length ? ` [${item.artifacts.join(", ")}]` : ""`.
               4. Calls `console.log(`${icon} ${item.step.target.padEnd(14)} ${item.step.label} (${time})${artif…`.
               5. **If** `!item.ok && item.output`:
                  1. Calls `console.error(item.output)`.
12. Returns `report.ok ? 0 : 1`.

<details>
<summary>Details & Provenance (`package.ts:L588-L654`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/package.ts:588-654` (offsets `20219..22643`, hash `e7476c035a65`)

</details>
