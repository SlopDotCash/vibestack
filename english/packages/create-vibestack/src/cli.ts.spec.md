# cli.ts

*Source: [packages/create-vibestack/src/cli.ts](../../../../packages/create-vibestack/src/cli.ts) · TypeScript · rev `836ad978a09b`*

## Overview

```mermaid
flowchart LR
    runPnpmAsync["runPnpmAsync"]
    runCommandAsync["runCommandAsync"]
    runEcosystemSetup["runEcosystemSetup"]
    installNonNodeEcosystems["installNonNodeEcosystems"]
    installAndSetup["installAndSetup"]
    resolveVibestackCommand["resolveVibestackCommand"]
    PACKAGE_VERSION["PACKAGE_VERSION"]
    readPackageVersion["readPackageVersion"]
    PACKAGE_ROOT["PACKAGE_ROOT"]
    main["main"]
    refuseOlderNode["refuseOlderNode"]
    validateTargetDir["validateTargetDir"]
    initRepository["initRepository"]
    commitProject["commitProject"]
    devServes["devServes"]
    printNextSteps["printNextSteps"]
    runDev["runDev"]
    runPnpmAsync --> runCommandAsync
    runEcosystemSetup --> runCommandAsync
    installNonNodeEcosystems --> runEcosystemSetup
    installAndSetup --> runPnpmAsync
    installAndSetup --> resolveVibestackCommand
    installAndSetup --> runEcosystemSetup
    installAndSetup --> installNonNodeEcosystems
    PACKAGE_VERSION --> readPackageVersion
    PACKAGE_VERSION --> PACKAGE_ROOT
    main --> PACKAGE_VERSION
    main --> refuseOlderNode
    main --> validateTargetDir
    main --> PACKAGE_ROOT
    main --> initRepository
    main --> installAndSetup
    main --> commitProject
    main --> devServes
    main --> printNextSteps
    main --> runDev
```

## Data Shapes & Contracts

### `VibestackRunner` *(Data Shape)* · [cli.ts:118–122](../../../../packages/create-vibestack/src/cli.ts#L118-L122)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **bin** | text | required, read-only |
| **prefixArgs** | list of text | required, read-only |
| **label** | text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Repository`** | type | `{ readonly kind: "made" } \| { readonly kind: "enclosing"; readonly root: string } \| { readonly kind: "none" }` | [cli.ts:85–88](../../../../packages/create-vibestack/src/cli.ts#L85-L88) |
| **`DevServes`** | type | "studio-and-app", "studio", "app", or "none" | [cli.ts:290](../../../../packages/create-vibestack/src/cli.ts#L290) |

## Behavior

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [cli.ts:33–35](../../../../packages/create-vibestack/src/cli.ts#L33-L35)*

### `readPackageVersion(packageRoot)`

*Takes `packageRoot` (text); returns text.*

Parses `fs.readFileSync(path.join(packageRoot, "package.json"), "ut…` as JSON, then returns the raw's version when the raw is a record and the raw's version is a string and the raw's version is non-empty, otherwise returns "0.2.0".

*Source: [cli.ts:37–43](../../../../packages/create-vibestack/src/cli.ts#L37-L43)*

### `refuseOlderNode(version)`

*Takes `version` (text).*

Returns if `Number(version.split(".")[0])` is at least the minimum node (`MIN_NODE`), then throws an error.

*Source: [cli.ts:45–48](../../../../packages/create-vibestack/src/cli.ts#L45-L48)*

### `validateTargetDir(targetDir)`

*Takes `targetDir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["validateTargetDir"])
    s2{"!fs.existsSync(targetDir)?"}
    s1 --> s2
    s3["Creates directory path.dirname(targetDir)"]
    s2 -- "Yes" --> s3
    s4["fs.statSync(targetDir)"]
    s2 --> s4
    s5{"!stats.isDirectory()?"}
    s4 --> s5
    s6["Fail: an error (Target path exists and is n…"]
    s5 -- "Yes" --> s6
    s7{"fs.readdirSync(targetDir).length exceeds 0?"}
    s5 --> s7
    s8["Fail: an error (Target directory is not emp…"]
    s7 -- "Yes" --> s8
    s9(["Return false"])
    s7 --> s9
```

- When `!fs.existsSync(targetDir)`:
  - Creates directory `path.dirname(targetDir)`.
  - Creates directory `targetDir`.
  - Returns true.
- Calls `fs.statSync(targetDir)`.
- Throws an error (`Target path exists and is not a directory: ${targetDir}`) if `!stats.isDirectory()`.
- Throws an error (`Target directory is not empty: ${targetDir}`) if `fs.readdirSync(targetDir).length` exceeds 0.
- Returns false.

*Source: [cli.ts:50–64](../../../../packages/create-vibestack/src/cli.ts#L50-L64)*

### `generatesBosTypes(targetDir)`

Whether `targetDir` is an everything.dev app whose UI's API types `bos types gen` writes (types:gen).

*Takes `targetDir` (text); returns yes/no flag.*

Returns false if `!fs.existsSync(path.join(targetDir, "bos.app.ts"))`, parses `fs.readFileSync(path.join(targetDir, "package.json"), "utf8…` as JSON, and returns whether the parsed is a record and the parsed's scripts is a record and `typeof parsed.scripts["types:gen"]` is `"s…`.

*Source: [cli.ts:67–71](../../../../packages/create-vibestack/src/cli.ts#L67-L71)*

### `runCommandAsync(bin, args, cwd)`

*Takes `bin` (text), `args` (list of text), and `cwd` (text); asynchronously returns number.*

Calls `spawn(...commandSpec(bin, args), { cwd, stdio: "inherit", shell: THROUGH_SHELL })`, then returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

*Source: [cli.ts:73–79](../../../../packages/create-vibestack/src/cli.ts#L73-L79)*

### `runPnpmAsync(args, cwd)`

*Takes `args` (list of text) and `cwd` (text); asynchronously returns number.*

Delegates to `runCommandAsync("pnpm", args, cwd)`.

*Source: [cli.ts:81–83](../../../../packages/create-vibestack/src/cli.ts#L81-L83)*

### `initRepository(targetDir)`

*Takes `targetDir` (text); returns `Repository`.*

Calls `spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: targetDir, encoding: "utf8", …`, returns a `"none"` record if `enclosing.error`, and returns a `"enclosing"` record with `root` when the enclosing's status is 0, otherwise returns whether `spawnSync("git", ["init", "--quiet"], { cwd: targetDir, stdio: "ignore" }).status` is `0 ?…`.

*Source: [cli.ts:90–95](../../../../packages/create-vibestack/src/cli.ts#L90-L95)*

### `enclosingRepositoryCi(targetDir, repository, hasNodeManifest)`

*Takes `targetDir` (text), `repository` (`Repository`), and `hasNodeManifest` (yes/no flag); returns list of text.*

- Returns an empty list if the repository is not an enclosing.
- Computes relative path from `repository.root` to `fs.realpathSync(targetDir)`.
- Sets the command to ``${INSTALL_TOOLS_COMMAND} and pnpm check --frozen`` when the has node manifest exists, otherwise vibestack d….
- Sets the guidance to ``have that repository's CI run ${command} in ${shellWord(project)}.``.
- Sets the enclosing to ``This project is inside the git repository at ${repository.root}``.
- Returns `fs.existsSync(path.join(targetDir, ".github/workflows/check.yml")) ? [`${enclosing}, and …`.

*Source: [cli.ts:97–106](../../../../packages/create-vibestack/src/cli.ts#L97-L106)*

### `commitProject(targetDir, projectName)`

*Takes `targetDir` (text) and `projectName` (text).*

- Helper **`git(args)`** — Delegates to `spawnSync("git", args, { cwd: targetDir, encoding: "utf8", stdio: ["ignore", "ignore", …`.
- Finds the matching item in `[["add", "--all"], ["commit", "--quiet", "--message", `Create ${projectName} with create-vibestack`]]
    .map((args) => git(args))` ((result) => result.status !== 0).
- If the failed exists, calls `process.stderr.write(`\nWarning: git could not make the project's first commit: ${faile…`.

*Source: [cli.ts:108–116](../../../../packages/create-vibestack/src/cli.ts#L108-L116)*

### `resolveVibestackCommand(version)`

*Takes `version` (text); returns optional `VibestackRunner`.*

```mermaid
flowchart TD
    s1(["resolveVibestackCommand"])
    s2["vibestackPackageSpec(version)"]
    s1 --> s2
    s3{"commandExists(vibestack)?"}
    s2 --> s3
    s4["Return { bin: vibestack, prefixArgs: [], la…"]
    s3 -- "Yes" --> s4
    s5{"commandExists(pnpm)?"}
    s3 --> s5
    s6["Return { bin: pnpm, prefixArgs: [dlx, --pac…"]
    s5 -- "Yes" --> s6
    s7{"commandExists(npx)?"}
    s5 --> s7
    s8["Return { bin: npx, prefixArgs: [--yes, --pa…"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

Calls `vibestackPackageSpec(version)`, returns an object containing `bin`, `prefixArgs`, and `label` if `commandExists("vibestack")`, returns an object containing `bin`, `prefixArgs`, `vibestackVersion`, and `label` if `commandExists("pnpm")`, and returns an object containing `bin`, `prefixArgs`, `vibestackVersion`, and `label` when `commandExists("npx")`, otherwise returns nothing (`undefined`).

*Source: [cli.ts:124–144](../../../../packages/create-vibestack/src/cli.ts#L124-L144)*

### `parseWorkspaceMembers(cargoToml)`

*Takes `cargoToml` (text); returns list of text.*

- Sets the workspace section to `/(?:^|\n)\[workspace\]([\s\S]*?)(?=\n\[|$)/.exec(cargoToml)?.[1]`.
- Returns an empty list if the workspace section is missing.
- Calls `/\bmembers\s*=\s*\[([\s\S]*?)\]/.exec(workspaceSection)`.
- Returns an empty list if the members match is missing.
- Filters `[...membersMatch[1]!.matchAll(/"([^"]+)"|'([^']+)'/g)]
    .map((m) => (m[1] ?? m[2] ?? "").replace(/^\.\//, "").replace(/\/+$/, ""))` to items where the entry is non-empty.

*Source: [cli.ts:146–154](../../../../packages/create-vibestack/src/cli.ts#L146-L154)*

### `matchesWorkspaceMember(crateDir, memberPatterns)`

*Takes `crateDir` (text) and `memberPatterns` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["matchesWorkspaceMember"])
    s2["crateDir.replace(/^\.\//, ).replace(/\/+$/, )"]
    s1 --> s2
    s3["For each pattern in memberPatterns"]
    s2 --> s3
    s4(["Return false"])
    s3 --> s4
```

- Calls `crateDir.replace(/^\.\//, "").replace(/\/+$/, "")`.
- Walks through each pattern in the member patterns:
  - Returns true if the pattern is the normalized.
  - When `pattern.includes("*")`:
    - Calls `pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")`.
    - Returns true if `new RegExp(`^${escaped}$`).test(normalized)`.
- Returns false.

*Source: [cli.ts:156–166](../../../../packages/create-vibestack/src/cli.ts#L156-L166)*

### `discoverCargoManifests(targetDir)`

*Takes `targetDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverCargoManifests"])
    s2["Builds path from targetDir / Cargo.toml"]
    s1 --> s2
    s3["Checks whether rootCargoPath exists"]
    s2 --> s3
    s4["Set workspace members"]
    s3 --> s4
    s5["Set candidates"]
    s4 --> s5
    s6["Set addIfExists(rel)"]
    s5 --> s6
    s7["addIfExists(Cargo.toml)"]
    s6 --> s7
    s8["addIfExists(apps/api/Cargo.toml)"]
    s7 --> s8
    s9["addIfExists(src-tauri/Cargo.toml)"]
    s8 --> s9
    s10["For each parent in [crates, programs]"]
    s9 --> s10
    s11["Filters candidates ((rel) = { if (rel === Car…"]
    s10 --> s11
```

- Builds a temporary path alongside the destination.
- Checks whether `rootCargoPath` exists.
- Sets the workspace members to `parseWorkspaceMembers(fs.readFileSync(rootCargoPath, "utf8"))` when the has root cargo exists, otherwise an empty list.
- Sets the candidates to an empty list.
- Helper **`addIfExists(rel)`** — If `fs.existsSync(path.join(targetDir, rel))` and `!candidates.includes(rel)`, appends the direction to the candidates.
- Calls `addIfExists("Cargo.toml")`.
- Calls `addIfExists("apps/api/Cargo.toml")`.
- Calls `addIfExists("src-tauri/Cargo.toml")`.
- Walks through each parent in `["crates", "programs"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(parentAbs)` or `!fs.statSync(parentAbs).isDirectory()`:
    - Sorts `fs.readdirSync(parentAbs, { withFileTypes: true })`.
    - Walks through each entry in the entries:
      - If `entry.isDirectory()`, calls `addIfExists(`${parent}/${entry.name}/Cargo.toml`)`.
- Filters the candidates to items where `{ if (rel` is `"Cargo.toml" || workspaceMembers.len…`.

*Source: [cli.ts:168–202](../../../../packages/create-vibestack/src/cli.ts#L168-L202)*

### `runEcosystemSetup(bin, args, cwd, label)`

*Takes `bin` (text), `args` (list of text), `cwd` (text), and `label` (text).*

- Tries the following:
  - Awaits `runCommandAsync(bin, args, cwd)`.
  - If the status is not 0, calls `process.stderr.write(`\nWarning: ${label} exited with status ${status}.\nRetry later wi…`.
  On failure:
    - Calls `process.stderr.write(`\nWarning: ${bin} is not installed; skipping ${label}.\n`)`.

*Source: [cli.ts:204–213](../../../../packages/create-vibestack/src/cli.ts#L204-L213)*

### `installNonNodeEcosystems(targetDir)`

*Takes `targetDir` (text).*

```mermaid
flowchart TD
    s1(["installNonNodeEcosystems"])
    s2["For each rel in discoverCargoManifests(target…"]
    s1 --> s2
    s3["For each rel in [., apps/api]"]
    s2 --> s3
    s4["For each rel in [., contracts]"]
    s3 --> s4
```

- Walks through each direction in `discoverCargoManifests(targetDir)`:
  - Builds a temporary path alongside the destination.
  - Awaits `runEcosystemSetup("cargo", ["fetch", "--manifest-path", manifest], targetDir, `cargo fe…`.
- Walks through each direction in `[".", "apps/api"]`:
  - When `fs.existsSync(path.join(targetDir, rel, "pyproject.toml"))`:
    - Builds a temporary path alongside the destination.
    - Awaits `runEcosystemSetup("uv", ["sync"], cwd, rel === "." ? "uv sync" : `uv sync (in ${rel})`)`.
- Walks through each direction in `[".", "contracts"]`:
  - When `fs.existsSync(path.join(targetDir, rel, "foundry.toml"))`:
    - Builds a temporary path alongside the destination.
    - Awaits `runEcosystemSetup("forge", ["install", "--no-git"], cwd, rel === "." ? "forge install" …`.

*Source: [cli.ts:215–232](../../../../packages/create-vibestack/src/cli.ts#L215-L232)*

### `installAndSetup(command)`

*Takes `command` (`CreateCommand`).*

```mermaid
flowchart TD
    s1(["installAndSetup"])
    s2["Set { targetDir, vibestackVersion }"]
    s1 --> s2
    s3["Checks whether path.join(targetDir, package.j…"]
    s2 --> s3
    s4{"the has node manifest exists?"}
    s3 --> s4
    s5["Checks whether path.join(targetDir, pnpm-wo…"]
    s4 -- "Yes" --> s5
    s6["installNonNodeEcosystems(targetDir)"]
    s4 --> s6
```

- Sets `{ targetDir, vibestackVersion }` to the command.
- Checks whether `path.join(targetDir, "package.json")` exists.
- When the has node manifest exists:
  - Checks whether `path.join(targetDir, "pnpm-workspace.yaml")` exists.
  - Sets the install arguments to `["install", "--no-frozen-lockfile", ...(hasWorkspace ? [] : ["--ignore-workspace"])]`.
  - Helper **`install()`** — Awaits `runPnpmAsync(installArgs, targetDir)`, then throws an error (`pnpm ${installArgs.join(" ")} exited with status ${installStatus}.`) if the install status is not 0.
  - Helper **`manifest()`** — Reads file `path.join(targetDir, "package.json")`.
  - Awaits `install()`.
  - Calls `manifest()`.
  - Awaits `runPnpmAsync(INIT, targetDir)`.
  - Throws an error (`${INIT_COMMAND} exited with status ${initStatus}.`) if the init status is not 0.
  - If `manifest()` is not the installed manifest, awaits `install()`.
  - When `generatesBosTypes(targetDir)`:
    - Awaits `runPnpmAsync(BOS_TYPES, targetDir)`.
    - If the types status is not 0, calls `process.stderr.write(`\nWarning: ${BOS_TYPES_COMMAND} exited with status ${typesStatus}…`.
  - Checks whether `path.join(targetDir, "packages", "design-system", "tokens.j…` exists.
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

*Takes `targetDir` (text); returns `DevServes`.*

```mermaid
flowchart TD
    s1(["devServes"])
    s2["Builds path from targetDir / package.json"]
    s1 --> s2
    s3{"!fs.existsSync(pkgPath)?"}
    s2 --> s3
    s4["Return none"]
    s3 -- "Yes" --> s4
    s5["Parses fs.readFileSync(pkgPath, utf8) as JSON"]
    s3 --> s5
    s6["Set dev"]
    s5 --> s6
    s7{"the dev is not a string?"}
    s6 --> s7
    s8["Return none"]
    s7 -- "Yes" --> s8
    s9["/\/\/#studio\b/\b(?:spec/vibestack) studio\b/…"]
    s7 --> s9
    s10{"the studio is missing?"}
    s9 --> s10
    s11["Return app"]
    s10 -- "Yes" --> s11
    s12(["Return /\bturbo run dev\b/.test(dev) ? stu…"])
    s10 --> s12
```

- Builds a temporary path alongside the destination.
- Returns "none" if `!fs.existsSync(pkgPath)`.
- Parses `fs.readFileSync(pkgPath, "utf8")` as JSON.
- Sets the dev to the parsed's scripts dev when the parsed is a record and the parsed's scripts is a record, otherwise nothing (`undefined`).
- Returns "none" if the dev is not a string.
- Calls `/\/\/#studio\b|\b(?:spec|vibestack) studio\b|\bvibestack-studio\b/.test(dev)`.
- Returns "app" when the studio is missing, otherwise returns /\bturbo run dev\b/.test(dev) ? "studio-and-app" : "studio.

*Source: [cli.ts:292–301](../../../../packages/create-vibestack/src/cli.ts#L292-L301)*

### `PACKAGE_ROOT`

Gets the parent directory of `path.dirname(fileURLToPath(import.meta.url))`.

*Source: [cli.ts:303](../../../../packages/create-vibestack/src/cli.ts#L303)*

### `PACKAGE_VERSION`

*Returns text.*

Calls `readPackageVersion(PACKAGE_ROOT)`.

*Source: [cli.ts:304](../../../../packages/create-vibestack/src/cli.ts#L304)*

### `SERVES`

| Key | Value |
| :--- | :--- |
| `studio-and-app` | { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} a… |
| `studio` | { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} (… |
| `app` | { run: "pnpm dev", says: `pnpm dev starts the app's dev server. ${S… |
| `none` | { run: STUDIO_ALONE, says: `That serves Studio on ${STUDIO_URL} (or… |

*Source: [cli.ts:307–312](../../../../packages/create-vibestack/src/cli.ts#L307-L312)*

### `shellWord(word)`

*Takes `word` (text); returns text.*

Returns `/^[\w./:@+-]+$/.test(word) ? word : `"${word.replace(/[\\"$`]/g, "\\$&")}"``.

*Source: [cli.ts:314–316](../../../../packages/create-vibestack/src/cli.ts#L314-L316)*

### `printNextSteps(command, serves, repository)`

*Takes `command` (`CreateCommand`), `serves` (`DevServes`), and `repository` (`Repository`).*

- Checks whether `path.join(command.targetDir, "package.json")` exists.
- Sets `{ run, says }` to the entry for the serves in SERVES.
- Sets the runner to "pnpm exec vibestack" when the has node manifest exists, otherwise `resolveVibestackCommand(command.vibestack…`.
- Sets the check to "pnpm check" when the has node manifest exists, otherwise ``${runner} check``.
- Sets the no install steps to `hasNodeManifest ? [ " pnpm install", ` ${INIT_COMMAND}`, " pnpm install", ...(gener…`.
- Sets the lines to `[ "", `Created ${command.projectName} in ${command.targetDir}`, "", "Next steps:", …`.
- Calls `process.stdout.write(lines.join("\n"))`.

*Source: [cli.ts:320–363](../../../../packages/create-vibestack/src/cli.ts#L320-L363)*

### `confirmDev(serves)`

*Takes `serves` (`DevServes`); asynchronously returns yes/no flag.*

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

*Takes `command` (`CreateCommand`) and `serves` (`DevServes`); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["wantsDev"])
    s2{"the serves is none?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["match"]
    s2 --> s4
```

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

*Takes `targetDir` (text); asynchronously returns number.*

- Calls `process.stdout.write(`\nRunning pnpm dev in ${targetDir}; Ctrl-C stops it.\n\n`)`.
- Sets the stopped to false.
- Helper **`process.on("SIGINT")`** — Updates the stopped to true.
- Calls `spawn(...commandSpec("pnpm", ["dev"]), { cwd: targetDir, stdio: "inherit", shell: THROU…`.
- Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", (code,…`.

*Source: [cli.ts:399–410](../../../../packages/create-vibestack/src/cli.ts#L399-L410)*

### `main()`

```mermaid
flowchart TD
    s1(["main"])
    s2["Set targets root"]
    s1 --> s2
    s3["Set parse options"]
    s2 --> s3
    s4["discoverDirectoryTargets(parseOptions)"]
    s3 --> s4
    s5["formatUsage(discoveredTargets)"]
    s4 --> s5
    s6["parseArgs(process.argv.slice(2), process.cwd(…"]
    s5 --> s6
    s7["match"]
    s6 --> s7
```

- Sets the targets root to whether `process.env[TARGETS_DIR_ENV]?.trim()` or undefined exists.
- Sets the parse options to an object containing `packageRoot` and `targetsRoot`.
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
