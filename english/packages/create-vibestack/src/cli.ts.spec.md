# cli.ts

*Source: [packages/create-vibestack/src/cli.ts](../../../../packages/create-vibestack/src/cli.ts) · TypeScript · rev `836ad978a09b`*

## Types & Contracts

- **`Repository`** *(type)* — { readonly kind: "made" } | { readonly kind: "enclosing"; readonly root: string } | { readonly kind: "none" } · [cli.ts:85–88](../../../../packages/create-vibestack/src/cli.ts#L85-L88)
- **`VibestackRunner`** *(interface)* — readonly `bin: string`, readonly `prefixArgs: readonly string[]`, readonly `label: string` · [cli.ts:118–122](../../../../packages/create-vibestack/src/cli.ts#L118-L122)
- **`DevServes`** *(type)* — "studio-and-app" | "studio" | "app" | "none" · [cli.ts:290](../../../../packages/create-vibestack/src/cli.ts#L290)

## Behavior

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [cli.ts:33–35](../../../../packages/create-vibestack/src/cli.ts#L33-L35)*

### `readPackageVersion(packageRoot)`

*Takes `packageRoot` (`string`); returns `string`.*

Calls `JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"))`, then returns the raw's version when `isRecord(raw)` and the raw's version is a string and the raw's version is non-empty, otherwise returns "0.2.0".

*Source: [cli.ts:37–43](../../../../packages/create-vibestack/src/cli.ts#L37-L43)*

### `refuseOlderNode(version)`

*Takes `version` (`string`).*

Returns if `Number(version.split(".")[0])` is at least the minimum node (`MIN_NODE`), then throws an error.

*Source: [cli.ts:45–48](../../../../packages/create-vibestack/src/cli.ts#L45-L48)*

### `validateTargetDir(targetDir)`

*Takes `targetDir` (`string`); returns `boolean`.*

- When `!fs.existsSync(targetDir)`:
  - Calls `fs.mkdirSync(path.dirname(targetDir), { recursive: true })`.
  - Calls `fs.mkdirSync(targetDir)`.
  - Returns true.
- Calls `fs.statSync(targetDir)`.
- Throws an error (`Target path exists and is not a directory: ${targetDir}`) if `!stats.isDirectory()`.
- Throws an error (`Target directory is not empty: ${targetDir}`) if `fs.readdirSync(targetDir).length` exceeds 0.
- Returns false.

*Source: [cli.ts:50–64](../../../../packages/create-vibestack/src/cli.ts#L50-L64)*

### `generatesBosTypes(targetDir)`

Whether `targetDir` is an everything.dev app whose UI's API types `bos types gen` writes (types:gen).

*Takes `targetDir` (`string`); returns `boolean`.*

Returns false if `!fs.existsSync(path.join(targetDir, "bos.app.ts"))`, calls `JSON.parse(fs.readFileSync(path.join(targetDir, "package.json"), "utf8"))`, and returns whether `isRecord(parsed)` and `isRecord(parsed.scripts)` and `typeof parsed.scripts["types:gen"]` is `"s…`.

*Source: [cli.ts:67–71](../../../../packages/create-vibestack/src/cli.ts#L67-L71)*

### `runCommandAsync(bin, args, cwd)`

*Takes `bin` (`string`), `args` (`readonly string[]`), and `cwd` (`string`); returns `Promise<number>`.*

Calls `spawn(...commandSpec(bin, args), { cwd, stdio: "inherit", shell: THROUGH_SHELL })`, then returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

*Source: [cli.ts:73–79](../../../../packages/create-vibestack/src/cli.ts#L73-L79)*

### `runPnpmAsync(args, cwd)`

*Takes `args` (`readonly string[]`) and `cwd` (`string`); returns `Promise<number>`.*

Delegates to `runCommandAsync("pnpm", args, cwd)`.

*Source: [cli.ts:81–83](../../../../packages/create-vibestack/src/cli.ts#L81-L83)*

### `initRepository(targetDir)`

*Takes `targetDir` (`string`); returns `Repository`.*

Calls `spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: targetDir, encoding: "utf8", …`, returns `{ kind: "none" }` if `enclosing.error`, and returns `{ kind: "enclosing", root: enclosing.stdout.trim() }` when the enclosing's status is 0, otherwise returns whether `spawnSync("git", ["init", "--quiet"], { cwd: targetDir, stdio: "ignore" }).status` is `0 ?…`.

*Source: [cli.ts:90–95](../../../../packages/create-vibestack/src/cli.ts#L90-L95)*

### `enclosingRepositoryCi(targetDir, repository, hasNodeManifest)`

*Takes `targetDir` (`string`), `repository` (`Repository`), and `hasNodeManifest` (`boolean`); returns `readonly string[]`.*

- Returns an empty list if the repository is not an enclosing.
- Calls `path.relative(repository.root, fs.realpathSync(targetDir))`.
- Sets the command to ``${INSTALL_TOOLS_COMMAND} and pnpm check --frozen`` when the has node manifest exists, otherwise vibestack d….
- Sets the guidance to ``have that repository's CI run ${command} in ${shellWord(project)}.``.
- Sets the enclosing to ``This project is inside the git repository at ${repository.root}``.
- Returns `fs.existsSync(path.join(targetDir, ".github/workflows/check.yml")) ? [`${enclosing}, and …`.

*Source: [cli.ts:97–106](../../../../packages/create-vibestack/src/cli.ts#L97-L106)*

### `commitProject(targetDir, projectName)`

*Takes `targetDir` (`string`) and `projectName` (`string`).*

Sets the git to `(args: readonly string[]) => spawnSync("git", args, { cwd: targetDir, encoding: "ut…`, finds the matching item in `[["add", "--all"], ["commit", "--quiet", "--message", `Create ${projectName} with create-vibestack`]]
    .map((args) => git(args))` ((result) => result.status !== 0), and if the failed exists, calls `process.stderr.write(`\nWarning: git could not make the project's first commit: ${faile…`.

*Source: [cli.ts:108–116](../../../../packages/create-vibestack/src/cli.ts#L108-L116)*

### `resolveVibestackCommand(version)`

*Takes `version` (`string`); returns `VibestackRunner | undefined`.*

Calls `vibestackPackageSpec(version)`, returns `{ bin: "vibestack", prefixArgs: [], label: "vibestack" }` if `commandExists("vibestack")`, returns `{ bin: "pnpm", prefixArgs: ["dlx", `--package=${vibestackVersion}`, "vibestack"], label: …` if `commandExists("pnpm")`, and returns `{ bin: "npx", prefixArgs: ["--yes", "--package", vibestackVersion, "vibestack"], label: `…` when `commandExists("npx")`, otherwise returns nothing (`undefined`).

*Source: [cli.ts:124–144](../../../../packages/create-vibestack/src/cli.ts#L124-L144)*

### `parseWorkspaceMembers(cargoToml)`

*Takes `cargoToml` (`string`); returns `readonly string[]`.*

- Sets the workspace section to `/(?:^|\n)\[workspace\]([\s\S]*?)(?=\n\[|$)/.exec(cargoToml)?.[1]`.
- Returns an empty list if the workspace section is missing.
- Calls `/\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(workspaceSection)`.
- Returns an empty list if the members match is missing.
- Delegates to `[...membersMatch[1]!.matchAll(/"([^"]+)"|'([^']+)'/g)] .map((m) => (m[1] ?? m[2] ?? "")…`.

*Source: [cli.ts:146–154](../../../../packages/create-vibestack/src/cli.ts#L146-L154)*

### `matchesWorkspaceMember(crateDir, memberPatterns)`

*Takes `crateDir` (`string`) and `memberPatterns` (`readonly string[]`); returns `boolean`.*

- Calls `crateDir.replace(/^\.\//, "").replace(/\/+$/, "")`.
- Walks through each pattern in the member patterns:
  - Returns true if the pattern is the normalized.
  - When `pattern.includes("*")`:
    - Calls `pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")`.
    - Returns true if `new RegExp(`^${escaped}$`).test(normalized)`.
- Returns false.

*Source: [cli.ts:156–166](../../../../packages/create-vibestack/src/cli.ts#L156-L166)*

### `discoverCargoManifests(targetDir)`

*Takes `targetDir` (`string`); returns `string[]`.*

- Calls `path.join(targetDir, "Cargo.toml")`.
- Calls `fs.existsSync(rootCargoPath)`.
- Sets the workspace members to `parseWorkspaceMembers(fs.readFileSync(rootCargoPath, "utf8"))` when the has root cargo exists, otherwise an empty list.
- Sets the candidates to an empty list.
- Sets the add if exists to `(rel: string): void => { if (fs.existsSync(path.join(targetDir, rel)) && !candidate…`.
- Calls `addIfExists("Cargo.toml")`.
- Calls `addIfExists("apps/api/Cargo.toml")`.
- Calls `addIfExists("src-tauri/Cargo.toml")`.
- Walks through each parent in `["crates", "programs"]`:
  - Calls `path.join(targetDir, parent)`.
  - When `fs.existsSync(parentAbs)` or `!fs.statSync(parentAbs).isDirectory()`:
    - Calls `fs.readdirSync(parentAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(…`.
    - Walks through each entry in the entries:
      - If `entry.isDirectory()`, calls `addIfExists(`${parent}/${entry.name}/Cargo.toml`)`.
- Delegates to `candidates.filter((rel) => { if (rel === "Cargo.toml" || workspaceMembers.length === 0)…`.

*Source: [cli.ts:168–202](../../../../packages/create-vibestack/src/cli.ts#L168-L202)*

### `runEcosystemSetup(bin, args, cwd, label)`

*Takes `bin` (`string`), `args` (`readonly string[]`), `cwd` (`string`), and `label` (`string`).*

- Tries the following:
  - Awaits `runCommandAsync(bin, args, cwd)`.
  - If the status is not 0, calls `process.stderr.write(`\nWarning: ${label} exited with status ${status}.\nRetry later wi…`.
  On failure:
    - Calls `process.stderr.write(`\nWarning: ${bin} is not installed; skipping ${label}.\n`)`.

*Source: [cli.ts:204–213](../../../../packages/create-vibestack/src/cli.ts#L204-L213)*

### `installNonNodeEcosystems(targetDir)`

*Takes `targetDir` (`string`).*

- Walks through each direction in `discoverCargoManifests(targetDir)`:
  - Calls `path.join(targetDir, rel)`.
  - Awaits `runEcosystemSetup("cargo", ["fetch", "--manifest-path", manifest], targetDir, `cargo fe…`.
- Walks through each direction in `[".", "apps/api"]`:
  - When `fs.existsSync(path.join(targetDir, rel, "pyproject.toml"))`:
    - Calls `path.join(targetDir, rel)`.
    - Awaits `runEcosystemSetup("uv", ["sync"], cwd, rel === "." ? "uv sync" : `uv sync (in ${rel})`)`.
- Walks through each direction in `[".", "contracts"]`:
  - When `fs.existsSync(path.join(targetDir, rel, "foundry.toml"))`:
    - Calls `path.join(targetDir, rel)`.
    - Awaits `runEcosystemSetup("forge", ["install", "--no-git"], cwd, rel === "." ? "forge install" …`.

*Source: [cli.ts:215–232](../../../../packages/create-vibestack/src/cli.ts#L215-L232)*

### `installAndSetup(command)`

*Takes `command` (`CreateCommand`).*

- Sets `{ targetDir, vibestackVersion }` to the command.
- Calls `fs.existsSync(path.join(targetDir, "package.json"))`.
- When the has node manifest exists:
  - Calls `fs.existsSync(path.join(targetDir, "pnpm-workspace.yaml"))`.
  - Sets the install arguments to `["install", "--no-frozen-lockfile", ...(hasWorkspace ? [] : ["--ignore-workspace"])]`.
  - Sets the install to `async (): Promise<void> => { const installStatus = await runPnpmAsync(installArgs, …`.
  - Sets the manifest to `(): string => fs.readFileSync(path.join(targetDir, "package.json"), "utf8")`.
  - Awaits `install()`.
  - Calls `manifest()`.
  - Awaits `runPnpmAsync(INIT, targetDir)`.
  - Throws an error (`${INIT_COMMAND} exited with status ${initStatus}.`) if the init status is not 0.
  - If `manifest()` is not the installed manifest, awaits `install()`.
  - When `generatesBosTypes(targetDir)`:
    - Awaits `runPnpmAsync(BOS_TYPES, targetDir)`.
    - If the types status is not 0, calls `process.stderr.write(`\nWarning: ${BOS_TYPES_COMMAND} exited with status ${typesStatus}…`.
  - Calls `fs.existsSync(path.join(targetDir, "packages", "design-system", "tokens.json"))`.
  - Sets the build tokens to `["--filter", `${workspacePackagePrefix(command)}design-system`, "build"]`.
  - Runs `hasTokens ? runPnpmAsync(buildTokens, targetDir) : Promise.…` and `runPnpmAsync(INSTALL_TOOLS, targetDir)` concurrently.
  - Throws an error (`pnpm ${buildTokens.join(" ")} exited with status ${tokensStatus}.`) if the tokens status is not 0.
  - If the tools status is not 0, calls `process.stderr.write(`\nWarning: ${INSTALL_TOOLS_COMMAND} exited with status ${toolsSta…`.
- Otherwise:
  - Calls `resolveVibestackCommand(vibestackVersion)`.
  - When the runner exists:
    - Awaits `runEcosystemSetup(runner.bin, [...runner.prefixArgs, "init", "--yes"], targetDir, `${ru…`.
    - Awaits `runEcosystemSetup(runner.bin, [...runner.prefixArgs, "doctor", "--install"], targetDir,…`.
  - Otherwise:
    - Calls `process.stderr.write( `\nWarning: vibestack, pnpm, and npx were not found on PATH; skip…`.
- Awaits `installNonNodeEcosystems(targetDir)`.

*Source: [cli.ts:234–288](../../../../packages/create-vibestack/src/cli.ts#L234-L288)*

### `devServes(targetDir)`

*Takes `targetDir` (`string`); returns `DevServes`.*

- Calls `path.join(targetDir, "package.json")`.
- Returns "none" if `!fs.existsSync(pkgPath)`.
- Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
- Sets the dev to the parsed's scripts dev when `isRecord(parsed)` and `isRecord(parsed.scripts)`, otherwise nothing (`undefined`).
- Returns "none" if the dev is not a string.
- Calls `/\/\/#studio\b|\b(?:spec|vibestack) studio\b|\bvibestack-studio\b/.test(dev)`.
- Returns "app" when the studio is missing, otherwise returns /\bturbo run dev\b/.test(dev) ? "studio-and-app" : "studio.

*Source: [cli.ts:292–301](../../../../packages/create-vibestack/src/cli.ts#L292-L301)*

### `PACKAGE_ROOT`

Calls `path.dirname(path.dirname(fileURLToPath(import.meta.url)))`.

*Source: [cli.ts:303](../../../../packages/create-vibestack/src/cli.ts#L303)*

### `PACKAGE_VERSION`

*Returns `string`.*

Calls `readPackageVersion(PACKAGE_ROOT)`.

*Source: [cli.ts:304](../../../../packages/create-vibestack/src/cli.ts#L304)*

### `shellWord(word)`

*Takes `word` (`string`); returns `string`.*

Returns `/^[\w./:@+-]+$/.test(word) ? word : `"${word.replace(/[\\"$`]/g, "\\$&")}"``.

*Source: [cli.ts:314–316](../../../../packages/create-vibestack/src/cli.ts#L314-L316)*

### `printNextSteps(command, serves, repository)`

*Takes `command` (`CreateCommand`), `serves` (`DevServes`), and `repository` (`Repository`).*

- Calls `fs.existsSync(path.join(command.targetDir, "package.json"))`.
- Sets `{ run, says }` to the entry for the serves in SERVES.
- Sets the runner to "pnpm exec vibestack" when the has node manifest exists, otherwise `resolveVibestackCommand(command.vibestack…`.
- Sets the check to "pnpm check" when the has node manifest exists, otherwise ``${runner} check``.
- Sets the no install steps to `hasNodeManifest ? [ " pnpm install", ` ${INIT_COMMAND}`, " pnpm install", ...(gener…`.
- Sets the lines to `[ "", `Created ${command.projectName} in ${command.targetDir}`, "", "Next steps:", …`.
- Calls `process.stdout.write(lines.join("\n"))`.

*Source: [cli.ts:320–363](../../../../packages/create-vibestack/src/cli.ts#L320-L363)*

### `confirmDev(serves)`

*Takes `serves` (`DevServes`); asynchronously returns `Promise<boolean>`.*

- Returns false if the process's stdin is tty is missing or the process's stdout is tty is missing or `process.env.CI`.
- Calls `readline.createInterface({ input: process.stdin, output: process.stdout })`.
- Sets the stop to `new AbortController()`.
- Calls `prompt.once("SIGINT", () => stop.abort())`.
- Calls `prompt.once("close", () => stop.abort())`.
- Sets the question to ``\nStart ${SERVES[serves].starts} now? (Y/n) ``.
- Awaits `prompt.question(question, { signal: stop.signal }).catch(() => "n")`.
- Closes the prompt.
- Delegates to `/^(y|yes)?$/i.test(answer.trim())`.

*Source: [cli.ts:365–375](../../../../packages/create-vibestack/src/cli.ts#L365-L375)*

### `wantsDev(command, serves)`

*Takes `command` (`CreateCommand`) and `serves` (`DevServes`); asynchronously returns `Promise<boolean>`.*

- When the serves is "none":
  - When the command's dev is "start":
    - Calls `process.stderr.write("--dev: the project has no dev script to start.\n")`.
    - Updates `process.exitCode = 1`.
  - Returns false.
- Branches on the command's dev:
  When `"start"`:
    - Returns true.
  When `"skip"`:
    - Returns false.
  When `"ask"`:
    - Returns whether `command.install` and `confirmDev(serves)`.
  Default:
    - Sets the exhaustive to the command's dev.
    - Throws an error (`Unhandled dev choice: ${String(_exhaustive)}`).

*Source: [cli.ts:377–397](../../../../packages/create-vibestack/src/cli.ts#L377-L397)*

### `runDev(targetDir)`

*Takes `targetDir` (`string`); returns `Promise<number>`.*

- Calls `process.stdout.write(`\nRunning pnpm dev in ${targetDir}; Ctrl-C stops it.\n\n`)`.
- Sets the stopped to false.
- Calls `process.on("SIGINT", () => { stopped = true; })`.
- Calls `spawn(...commandSpec("pnpm", ["dev"]), { cwd: targetDir, stdio: "inherit", shell: THROU…`.
- Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

*Source: [cli.ts:399–410](../../../../packages/create-vibestack/src/cli.ts#L399-L410)*

### `main()`

- Sets the targets root to whether `process.env[TARGETS_DIR_ENV]?.trim()` or undefined exists.
- Sets the parse options to `{ packageRoot: PACKAGE_ROOT, ...(targetsRoot ? { targetsRoot } : {}), }`.
- Calls `discoverDirectoryTargets(parseOptions)`.
- Calls `formatUsage(discoveredTargets)`.
- Calls `parseArgs(process.argv.slice(2), process.cwd(), PACKAGE_VERSION, parseOptions)`.
- Branches on the command's kind:
  When `"help"`:
    - Calls `process.stdout.write(usage)`.
    - Returns.
  When `"version"`:
    - Calls `process.stdout.write(`${PACKAGE_VERSION}\n`)`.
    - Returns.
  When `"error"`:
    - Calls `process.stderr.write(`Error: ${command.message}\n\n${usage}`)`.
    - Updates `process.exitCode = 1`.
    - Returns.
  When `"create"`:
    - Calls `refuseOlderNode(process.versions.node)`.
    - Calls `validateTargetDir(command.targetDir)`.
    - Awaits `composeProject(command, PACKAGE_ROOT, PACKAGE_VERSION).catch((error: unknown) => { if (…`.
    - If `composed.externalKit`, calls `process.stdout.write( `Verified external kit ${composed.externalKit.specifier} (${compo…`.
    - Calls `initRepository(command.targetDir)`.
    - If `command.install`, awaits `installAndSetup(command)`.
    - If the repository is a made, calls `commitProject(command.targetDir, command.projectName)`.
    - Calls `devServes(command.targetDir)`.
    - Calls `printNextSteps(command, serves, repository)`.
    - If `await wantsDev(command, serves)`, updates `process.exitCode = await runDev(command.targetDir)`.
    - Returns.
  Default:
    - Sets the exhaustive to the command.
    - Throws an error (`Unhandled command: ${String(_exhaustive)}`).

*Source: [cli.ts:412–462](../../../../packages/create-vibestack/src/cli.ts#L412-L462)*

### `(module top-level)`

Awaits `main().catch((error: unknown) => { const message = error instanceof Error ? error.messa…`.

*Source: [cli.ts:464–468](../../../../packages/create-vibestack/src/cli.ts#L464-L468)*
