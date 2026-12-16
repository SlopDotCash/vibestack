# Module Specification: `cli.ts`

- **Source:** `packages/create-vibestack/src/cli.ts` (TypeScript, rev `836ad978a09b`)
- **Coverage:** 44 explained · 0 partial · 0 opaque (44 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Repository` | \| { readonly kind: "made" } \| { readonly kind: "enclosing"; readonly root: string } \| { readonly kind: "none" } | `cli.ts:L85-L88` |
| interface | `VibestackRunner` | readonly `bin: string`, readonly `prefixArgs: readonly string[]`, readonly `label: string` | `cli.ts:L118-L122` |
| type | `DevServes` | "studio-and-app" \| "studio" \| "app" \| "none" | `cli.ts:L290` |

## Behaviors

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`cli.ts:L33-L35`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/cli.ts:33-35` (offsets `1106..1256`, hash `63fadc97fdd5`)

</details>

### `readPackageVersion` (function)

- **Inputs:** `packageRoot: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"))`.
2. **If** `isRecord(raw) && typeof raw.version === "string" && raw.version.length > 0`:
   1. Returns `raw.version`.
3. Returns `"0.2.0"`.

<details>
<summary>Details & Provenance (`cli.ts:L37-L43`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/cli.ts:37-43` (offsets `1258..1548`, hash `afe1e44c21b8`)

</details>

### `refuseOlderNode` (function)

- **Inputs:** `version: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `Number(version.split(".")[0]) >= MIN_NODE`:
   1. Returns `void`.
2. **Throws** `new Error(`Vibestack needs Node ${MIN_NODE} or later, and this is Node ${versio…`.

<details>
<summary>Details & Provenance (`cli.ts:L45-L48`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/cli.ts:45-48` (offsets `1550..1872`, hash `61a37fb8b6e5`)

</details>

### `validateTargetDir` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!fs.existsSync(targetDir)`:
   1. Calls `fs.mkdirSync(path.dirname(targetDir), { recursive: true })`.
   2. Calls `fs.mkdirSync(targetDir)`.
   3. Returns `true`.
2. Stores as `stats`: Calls `fs.statSync(targetDir)`.
3. **If** `!stats.isDirectory()`:
   1. **Throws** `new Error(`Target path exists and is not a directory: ${targetDir}`)`.
4. **If** `fs.readdirSync(targetDir).length > 0`:
   1. **Throws** `new Error(`Target directory is not empty: ${targetDir}`)`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`cli.ts:L50-L64`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/cli.ts:50-64` (offsets `1874..2369`, hash `654d42406559`)

</details>

### `generatesBosTypes` (function)

- **Author intent (jsdoc):** Whether `targetDir` is an everything.dev app whose UI's API types `bos types gen` writes (types:gen).
- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!fs.existsSync(path.join(targetDir, "bos.app.ts"))`:
   1. Returns `false`.
2. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(path.join(targetDir, "package.json"), "utf8"))`.
3. Returns `isRecord(parsed) && isRecord(parsed.scripts) && typeof parsed.scripts["types:gen"] === "s…`.

<details>
<summary>Details & Provenance (`cli.ts:L67-L71`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/cli.ts:67-71` (offsets `2480..2817`, hash `ecf5453b6bc6`)

</details>

### `runCommandAsync` (function)

- **Inputs:** `bin: string`, `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(...commandSpec(bin, args), { cwd, stdio: "inherit", shell: THROUGH_SHELL })`.
2. Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

<details>
<summary>Details & Provenance (`cli.ts:L73-L79`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/create-vibestack/src/cli.ts:73-79` (offsets `2819..3174`, hash `2c633d6e1f29`)

</details>

### `runPnpmAsync` (function)

- **Inputs:** `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Returns result of: Calls `runCommandAsync("pnpm", args, cwd)`.

<details>
<summary>Details & Provenance (`cli.ts:L81-L83`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/create-vibestack/src/cli.ts:81-83` (offsets `3176..3301`, hash `8a3bb049b0a2`)

</details>

### `initRepository` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `Repository`

**Execution sequence:**
1. Stores as `enclosing`: Calls `spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: targetDir, encoding: "utf8", …`.
2. **If** `enclosing.error`:
   1. Returns `{ kind: "none" }`.
3. **If** `enclosing.status === 0`:
   1. Returns `{ kind: "enclosing", root: enclosing.stdout.trim() }`.
4. Returns `spawnSync("git", ["init", "--quiet"], { cwd: targetDir, stdio: "ignore" }).status === 0 ?…`.

<details>
<summary>Details & Provenance (`cli.ts:L90-L95`, status: explained)</summary>

- Raw return type: `Repository`
- Source span: `packages/create-vibestack/src/cli.ts:90-95` (offsets `3441..3921`, hash `3cb91090b7c5`)

</details>

### `enclosingRepositoryCi` (function)

- **Inputs:** `targetDir: string`, `repository: Repository`, `hasNodeManifest: boolean`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. **If** `repository.kind !== "enclosing"`:
   1. Returns `[]`.
2. Stores as `project`: Calls `path.relative(repository.root, fs.realpathSync(targetDir))`.
3. Sets `command` to `hasNodeManifest ? `${INSTALL_TOOLS_COMMAND} and pnpm check --frozen` : "vibestack d…`.
4. Sets `guidance` to ``have that repository's CI run ${command} in ${shellWord(project)}.``.
5. Sets `enclosing` to ``This project is inside the git repository at ${repository.root}``.
6. Returns `fs.existsSync(path.join(targetDir, ".github/workflows/check.yml")) ? [`${enclosing}, and …`.

<details>
<summary>Details & Provenance (`cli.ts:L97-L106`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/create-vibestack/src/cli.ts:97-106` (offsets `3923..4792`, hash `d421b770d00e`)

</details>

### `commitProject` (function)

- **Inputs:** `targetDir: string`, `projectName: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `git` to `(args: readonly string[]) => spawnSync("git", args, { cwd: targetDir, encoding: "ut…`.
2. Stores as `failed`: Calls `[["add", "--all"], ["commit", "--quiet", "--message", `Create ${projectName} with creat…`.
3. **If** `failed`:
   1. Calls `process.stderr.write(`\nWarning: git could not make the project's first commit: ${faile…`.

<details>
<summary>Details & Provenance (`cli.ts:L108-L116`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/cli.ts:108-116` (offsets `4794..5377`, hash `6de182a581dc`)

</details>

### `resolveVibestackCommand` (function)

- **Inputs:** `version: string`
- **Contract (declared/inferred):** Returns `VibestackRunner | undefined`

**Execution sequence:**
1. Stores as `vibestackVersion`: Calls `vibestackPackageSpec(version)`.
2. **If** `commandExists("vibestack")`:
   1. Returns `{ bin: "vibestack", prefixArgs: [], label: "vibestack" }`.
3. **If** `commandExists("pnpm")`:
   1. Returns `{ bin: "pnpm", prefixArgs: ["dlx", `--package=${vibestackVersion}`, "vibestack"], label: …`.
4. **If** `commandExists("npx")`:
   1. Returns `{ bin: "npx", prefixArgs: ["--yes", "--package", vibestackVersion, "vibestack"], label: `…`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`cli.ts:L124-L144`, status: explained)</summary>

- Raw return type: `VibestackRunner | undefined`
- Source span: `packages/create-vibestack/src/cli.ts:124-144` (offsets `5502..6216`, hash `1337ae9a03d4`)

</details>

### `parseWorkspaceMembers` (function)

- **Inputs:** `cargoToml: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `workspaceSection` to `/(?:^|\n)\[workspace\]([\s\S]*?)(?=\n\[|$)/.exec(cargoToml)?.[1]`.
2. **If** `!workspaceSection`:
   1. Returns `[]`.
3. Stores as `membersMatch`: Calls `/\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(workspaceSection)`.
4. **If** `!membersMatch`:
   1. Returns `[]`.
5. Returns result of: Calls `[...membersMatch[1]!.matchAll(/"([^"]+)"|'([^']+)'/g)] .map((m) => (m[1] ?? m[2] ?? "")…`.

<details>
<summary>Details & Provenance (`cli.ts:L146-L154`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/create-vibestack/src/cli.ts:146-154` (offsets `6218..6716`, hash `b3dfc3801751`)

</details>

### `matchesWorkspaceMember` (function)

- **Inputs:** `crateDir: string`, `memberPatterns: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `crateDir.replace(/^\.\//, "").replace(/\/+$/, "")`.
2. **Loops (for-of)** over `const pattern of memberPatterns`:
   1. **If** `pattern === normalized`:
      1. Returns `true`.
   2. **If** `pattern.includes("*")`:
      1. Stores as `escaped`: Calls `pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")`.
      2. **If** `new RegExp(`^${escaped}$`).test(normalized)`:
         1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`cli.ts:L156-L166`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/cli.ts:156-166` (offsets `6718..7194`, hash `dc16580762a5`)

</details>

### `discoverCargoManifests` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `rootCargoPath`: Calls `path.join(targetDir, "Cargo.toml")`.
2. Stores as `hasRootCargo`: Calls `fs.existsSync(rootCargoPath)`.
3. Sets `workspaceMembers` to `hasRootCargo ? parseWorkspaceMembers(fs.readFileSync(rootCargoPath, "utf8")) : []`.
4. Sets `candidates` to `[]`.
5. Sets `addIfExists` to `(rel: string): void => { if (fs.existsSync(path.join(targetDir, rel)) && !candidate…`.
6. Calls `addIfExists("Cargo.toml")`.
7. Calls `addIfExists("apps/api/Cargo.toml")`.
8. Calls `addIfExists("src-tauri/Cargo.toml")`.
9. **Loops (for-of)** over `const parent of ["crates", "programs"]`:
   1. Stores as `parentAbs`: Calls `path.join(targetDir, parent)`.
   2. **If** `!fs.existsSync(parentAbs) || !fs.statSync(parentAbs).isDirectory()`:
      1. **[Opaque expression]** `continue;` (`cli.ts:L188`).
   3. Stores as `entries`: Calls `fs.readdirSync(parentAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(…`.
   4. **Loops (for-of)** over `const entry of entries`:
      1. **If** `entry.isDirectory()`:
         1. Calls `addIfExists(`${parent}/${entry.name}/Cargo.toml`)`.
10. Returns result of: Calls `candidates.filter((rel) => { if (rel === "Cargo.toml" || workspaceMembers.length === 0)…`.

<details>
<summary>Details & Provenance (`cli.ts:L168-L202`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/cli.ts:168-202` (offsets `7196..8482`, hash `eeedae61ab5f`)

</details>

### `runEcosystemSetup` (function)

- **Inputs:** `bin: string`, `args: readonly string[]`, `cwd: string`, `label: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `status`: Awaits `runCommandAsync(bin, args, cwd)`.
   2. **If** `status !== 0`:
      1. Calls `process.stderr.write(`\nWarning: ${label} exited with status ${status}.\nRetry later wi…`.
   **On failure** (`any exception`):
      1. Calls `process.stderr.write(`\nWarning: ${bin} is not installed; skipping ${label}.\n`)`.

<details>
<summary>Details & Provenance (`cli.ts:L204-L213`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/cli.ts:204-213` (offsets `8484..8910`, hash `beab4e9168ff`)

</details>

### `installNonNodeEcosystems` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **Loops (for-of)** over `const rel of discoverCargoManifests(targetDir)`:
   1. Stores as `manifest`: Calls `path.join(targetDir, rel)`.
   2. Awaits `runEcosystemSetup("cargo", ["fetch", "--manifest-path", manifest], targetDir, `cargo fe…`.
2. **Loops (for-of)** over `const rel of [".", "apps/api"]`:
   1. **If** `fs.existsSync(path.join(targetDir, rel, "pyproject.toml"))`:
      1. Stores as `cwd`: Calls `path.join(targetDir, rel)`.
      2. Awaits `runEcosystemSetup("uv", ["sync"], cwd, rel === "." ? "uv sync" : `uv sync (in ${rel})`)`.
3. **Loops (for-of)** over `const rel of [".", "contracts"]`:
   1. **If** `fs.existsSync(path.join(targetDir, rel, "foundry.toml"))`:
      1. Stores as `cwd`: Calls `path.join(targetDir, rel)`.
      2. Awaits `runEcosystemSetup("forge", ["install", "--no-git"], cwd, rel === "." ? "forge install" …`.

<details>
<summary>Details & Provenance (`cli.ts:L215-L232`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/cli.ts:215-232` (offsets `8912..9788`, hash `cf3c7d3ddd38`)

</details>

### `installAndSetup` (function)

- **Inputs:** `command: CreateCommand`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `{ targetDir, vibestackVersion }` to `command`.
2. Stores as `hasNodeManifest`: Calls `fs.existsSync(path.join(targetDir, "package.json"))`.
3. **If** `hasNodeManifest`:
   1. Stores as `hasWorkspace`: Calls `fs.existsSync(path.join(targetDir, "pnpm-workspace.yaml"))`.
   2. Sets `installArgs` to `["install", "--no-frozen-lockfile", ...(hasWorkspace ? [] : ["--ignore-workspace"])]`.
   3. Sets `install` to `async (): Promise<void> => { const installStatus = await runPnpmAsync(installArgs, …`.
   4. Sets `manifest` to `(): string => fs.readFileSync(path.join(targetDir, "package.json"), "utf8")`.
   5. Awaits `install()`.
   6. Stores as `installedManifest`: Calls `manifest()`.
   7. Stores as `initStatus`: Awaits `runPnpmAsync(INIT, targetDir)`.
   8. **If** `initStatus !== 0`:
      1. **Throws** `new Error(`${INIT_COMMAND} exited with status ${initStatus}.`)`.
   9. **If** `manifest() !== installedManifest`:
      1. Awaits `install()`.
   10. **If** `generatesBosTypes(targetDir)`:
      1. Stores as `typesStatus`: Awaits `runPnpmAsync(BOS_TYPES, targetDir)`.
      2. **If** `typesStatus !== 0`:
         1. Calls `process.stderr.write(`\nWarning: ${BOS_TYPES_COMMAND} exited with status ${typesStatus}…`.
   11. Stores as `hasTokens`: Calls `fs.existsSync(path.join(targetDir, "packages", "design-system", "tokens.json"))`.
   12. Sets `buildTokens` to `["--filter", `${workspacePackagePrefix(command)}design-system`, "build"]`.
   13. Stores as `[tokensStatus, toolsStatus]`: **Runs concurrently**: `hasTokens ? runPnpmAsync(buildTokens, targetDir) : Promise.…`, `runPnpmAsync(INSTALL_TOOLS, targetDir)`
   14. **If** `tokensStatus !== 0`:
      1. **Throws** `new Error(`pnpm ${buildTokens.join(" ")} exited with status ${tokensStatus}.`)`.
   15. **If** `toolsStatus !== 0`:
      1. Calls `process.stderr.write(`\nWarning: ${INSTALL_TOOLS_COMMAND} exited with status ${toolsSta…`.
   **Otherwise:**
      1. Stores as `runner`: Calls `resolveVibestackCommand(vibestackVersion)`.
      2. **If** `runner`:
         1. Awaits `runEcosystemSetup(runner.bin, [...runner.prefixArgs, "init", "--yes"], targetDir, `${ru…`.
         2. Awaits `runEcosystemSetup(runner.bin, [...runner.prefixArgs, "doctor", "--install"], targetDir,…`.
         **Otherwise:**
            1. Calls `process.stderr.write( `\nWarning: vibestack, pnpm, and npx were not found on PATH; skip…`.
4. Awaits `installNonNodeEcosystems(targetDir)`.

<details>
<summary>Details & Provenance (`cli.ts:L234-L288`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/cli.ts:234-288` (offsets `9790..12594`, hash `c2de8424a892`)

</details>

### `devServes` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `DevServes`

**Execution sequence:**
1. Stores as `pkgPath`: Calls `path.join(targetDir, "package.json")`.
2. **If** `!fs.existsSync(pkgPath)`:
   1. Returns `"none"`.
3. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
4. Sets `dev` to `isRecord(parsed) && isRecord(parsed.scripts) ? parsed.scripts.dev : undefined`.
5. **If** `typeof dev !== "string"`:
   1. Returns `"none"`.
6. Stores as `studio`: Calls `/\/\/#studio\b|\b(?:spec|vibestack) studio\b|\bvibestack-studio\b/.test(dev)`.
7. **If** `!studio`:
   1. Returns `"app"`.
8. Returns `/\bturbo run dev\b/.test(dev) ? "studio-and-app" : "studio"`.

<details>
<summary>Details & Provenance (`cli.ts:L292-L301`, status: explained)</summary>

- Raw return type: `DevServes`
- Source span: `packages/create-vibestack/src/cli.ts:292-301` (offsets `12660..13219`, hash `22a5ae85117e`)

</details>

### `PACKAGE_ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `PACKAGE_ROOT`: Calls `path.dirname(path.dirname(fileURLToPath(import.meta.url)))`.

<details>
<summary>Details & Provenance (`cli.ts:L303`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/src/cli.ts:303-303` (offsets `13221..13301`, hash `19ba7ec8dbc5`)

</details>

### `PACKAGE_VERSION` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `PACKAGE_VERSION`: Calls `readPackageVersion(PACKAGE_ROOT)`.

<details>
<summary>Details & Provenance (`cli.ts:L304`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/cli.ts:304-304` (offsets `13302..13359`, hash `ea0714ce3607`)

</details>

### `shellWord` (function)

- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^[\w./:@+-]+$/.test(word) ? word : `"${word.replace(/[\\"$`]/g, "\\$&")}"``.

<details>
<summary>Details & Provenance (`cli.ts:L314-L316`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/cli.ts:314-316` (offsets `14180..14310`, hash `9bced70af825`)

</details>

### `printNextSteps` (function)

- **Inputs:** `command: CreateCommand`, `serves: DevServes`, `repository: Repository`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `hasNodeManifest`: Calls `fs.existsSync(path.join(command.targetDir, "package.json"))`.
2. Sets `{ run, says }` to `SERVES[serves]`.
3. Sets `runner` to `hasNodeManifest ? "pnpm exec vibestack" : resolveVibestackCommand(command.vibestack…`.
4. Sets `check` to `hasNodeManifest ? "pnpm check" : `${runner} check``.
5. Sets `noInstallSteps` to `hasNodeManifest ? [ " pnpm install", ` ${INIT_COMMAND}`, " pnpm install", ...(gener…`.
6. Sets `lines` to `[ "", `Created ${command.projectName} in ${command.targetDir}`, "", "Next steps:", …`.
7. Calls `process.stdout.write(lines.join("\n"))`.

<details>
<summary>Details & Provenance (`cli.ts:L320-L363`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/cli.ts:320-363` (offsets `14388..16588`, hash `22ee3639b751`)

</details>

### `confirmDev` (function)

- **Inputs:** `serves: DevServes`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `!process.stdin.isTTY || !process.stdout.isTTY || process.env.CI`:
   1. Returns `false`.
2. Stores as `prompt`: Calls `readline.createInterface({ input: process.stdin, output: process.stdout })`.
3. Sets `stop` to `new AbortController()`.
4. Calls `prompt.once("SIGINT", () => stop.abort())`.
5. Calls `prompt.once("close", () => stop.abort())`.
6. Sets `question` to ``\nStart ${SERVES[serves].starts} now? (Y/n) ``.
7. Stores as `answer`: Awaits `prompt.question(question, { signal: stop.signal }).catch(() => "n")`.
8. Closes `prompt`.
9. Returns result of: Calls `/^(y|yes)?$/i.test(answer.trim())`.

<details>
<summary>Details & Provenance (`cli.ts:L365-L375`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/create-vibestack/src/cli.ts:365-375` (offsets `16590..17182`, hash `3d84ae3ea995`)

</details>

### `wantsDev` (function)

- **Inputs:** `command: CreateCommand`, `serves: DevServes`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `serves === "none"`:
   1. **If** `command.dev === "start"`:
      1. Calls `process.stderr.write("--dev: the project has no dev script to start.\n")`.
      2. Mutates state: process.exitCode = 1.
   2. Returns `false`.
2. **Matches** `command.dev`:
   **When** `"start"`:
      1. Returns `true`.
   **When** `"skip"`:
      1. Returns `false`.
   **When** `"ask"`:
      1. Returns `command.install && confirmDev(serves)`.
   **When** `default`:
      1. Sets `_exhaustive` to `command.dev`.
      2. **Throws** `new Error(`Unhandled dev choice: ${String(_exhaustive)}`)`.

<details>
<summary>Details & Provenance (`cli.ts:L377-L397`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/create-vibestack/src/cli.ts:377-397` (offsets `17184..17779`, hash `9b8b3997b04f`)

</details>

### `runDev` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Calls `process.stdout.write(`\nRunning pnpm dev in ${targetDir}; Ctrl-C stops it.\n\n`)`.
2. Sets `stopped` to `false`.
3. Calls `process.on("SIGINT", () => { stopped = true; })`.
4. Stores as `child`: Calls `spawn(...commandSpec("pnpm", ["dev"]), { cwd: targetDir, stdio: "inherit", shell: THROU…`.
5. Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

<details>
<summary>Details & Provenance (`cli.ts:L399-L410`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/create-vibestack/src/cli.ts:399-410` (offsets `17781..18292`, hash `9478decb2c97`)

</details>

### `main` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `targetsRoot` to `process.env[TARGETS_DIR_ENV]?.trim() || undefined`.
2. Sets `parseOptions` to `{ packageRoot: PACKAGE_ROOT, ...(targetsRoot ? { targetsRoot } : {}), }`.
3. Stores as `discoveredTargets`: Calls `discoverDirectoryTargets(parseOptions)`.
4. Stores as `usage`: Calls `formatUsage(discoveredTargets)`.
5. Stores as `command`: Calls `parseArgs(process.argv.slice(2), process.cwd(), PACKAGE_VERSION, parseOptions)`.
6. **Matches** `command.kind`:
   **When** `"help"`:
      1. Calls `process.stdout.write(usage)`.
      2. Returns `void`.
   **When** `"version"`:
      1. Calls `process.stdout.write(`${PACKAGE_VERSION}\n`)`.
      2. Returns `void`.
   **When** `"error"`:
      1. Calls `process.stderr.write(`Error: ${command.message}\n\n${usage}`)`.
      2. Mutates state: process.exitCode = 1.
      3. Returns `void`.
   **When** `"create"`:
      1. Calls `refuseOlderNode(process.versions.node)`.
      2. Stores as `createdTarget`: Calls `validateTargetDir(command.targetDir)`.
      3. Stores as `composed`: Awaits `composeProject(command, PACKAGE_ROOT, PACKAGE_VERSION).catch((error: unknown) => { if (…`.
      4. **If** `composed.externalKit`:
         1. Calls `process.stdout.write( `Verified external kit ${composed.externalKit.specifier} (${compo…`.
      5. Stores as `repository`: Calls `initRepository(command.targetDir)`.
      6. **If** `command.install`:
         1. Awaits `installAndSetup(command)`.
      7. **If** `repository.kind === "made"`:
         1. Calls `commitProject(command.targetDir, command.projectName)`.
      8. Stores as `serves`: Calls `devServes(command.targetDir)`.
      9. Calls `printNextSteps(command, serves, repository)`.
      10. **If** `await wantsDev(command, serves)`:
         1. Mutates state: process.exitCode = await runDev(command.targetDir).
      11. Returns `void`.
   **When** `default`:
      1. Sets `_exhaustive` to `command`.
      2. **Throws** `new Error(`Unhandled command: ${String(_exhaustive)}`)`.

<details>
<summary>Details & Provenance (`cli.ts:L412-L462`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/cli.ts:412-462` (offsets `18294..20240`, hash `929fd7fdff61`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Awaits `main().catch((error: unknown) => { const message = error instanceof Error ? error.messa…`.

<details>
<summary>Details & Provenance (`cli.ts:L464-L468`, status: explained)</summary>

- Source span: `packages/create-vibestack/src/cli.ts:464-468` (offsets `20242..20431`, hash `4d1ab1d39065`)

</details>
