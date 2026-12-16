# compose.ts

*Source: [packages/create-vibestack/src/compose.ts](../../../../packages/create-vibestack/src/compose.ts) · TypeScript · rev `ca0c69f87b89`*

## Types & Contracts

- **`ComposeProjectOptions`** *(interface)* — readonly `unpacker?: LoadExternalTargetOptions["unpacker"]`, readonly `bosInit?: BosInitRunner` · [compose.ts:605–609](../../../../packages/create-vibestack/src/compose.ts#L605-L609)
- **`ComposeResult`** *(interface)* — readonly `externalKit?: ExternalKitResult`, readonly `resolvedVibestackVersion: string` · [compose.ts:611–614](../../../../packages/create-vibestack/src/compose.ts#L611-L614)

## Behavior

### `execFileAsync`

Calls `promisify(execFile)` (as `execFileAsync`).

*Source: [compose.ts:37](../../../../packages/create-vibestack/src/compose.ts#L37)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [compose.ts:41–43](../../../../packages/create-vibestack/src/compose.ts#L41-L43)*

### `parseJsonText(label, text)`

*Takes `label` (`string`) and `text` (`string`).*

- **Tries the following:**
  - Returns the result of `JSON.parse(text)`.
  **If `error (error)` occurs:**
    - Sets `detail` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
    - Throws `Error`.

*Source: [compose.ts:45–52](../../../../packages/create-vibestack/src/compose.ts#L45-L52)*

### `parseJsonFile(filePath)`

*Takes `filePath` (`string`).*

Returns the result of `parseJsonText(filePath, fs.readFileSync(filePath, "utf8"))`.

*Source: [compose.ts:54–56](../../../../packages/create-vibestack/src/compose.ts#L54-L56)*

### `parseJsonObjectFile(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown>`.*

Calls `parseJsonFile(filePath)` (as `parsed`), throws `Error` if `!isRecord(parsed)`, and returns `parsed`.

*Source: [compose.ts:58–64](../../../../packages/create-vibestack/src/compose.ts#L58-L64)*

### `parseJsonObjectText(label, text)`

*Takes `label` (`string`) and `text` (`string`); returns `Record<string, unknown>`.*

Calls `parseJsonText(label, text)` (as `parsed`), throws `Error` if `!isRecord(parsed)`, and returns `parsed`.

*Source: [compose.ts:66–72](../../../../packages/create-vibestack/src/compose.ts#L66-L72)*

### `isAuthoringRepoPin(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `spec.trim()` (as `trimmed`), then returns `/^(?:file|link|workspace):/i.test(trimmed) || trimmed.startsWith(".") || trimmed.startsWi…`.

*Source: [compose.ts:74–77](../../../../packages/create-vibestack/src/compose.ts#L74-L77)*

### `formatYamlScalar(value)`

*Takes `value` (`string`); returns `string`.*

If `/[:\s#"'{}[\],&*?|>!%@`]/.test(value)`, returns the result of `JSON.stringify(value)`, then returns `value`.

*Source: [compose.ts:79–84](../../../../packages/create-vibestack/src/compose.ts#L79-L84)*

### `unquoteYamlScalar(raw)`

*Takes `raw` (`string`); returns `string | undefined`.*

- Calls `raw.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` is missing or false.
- **If** `trimmed` starts with `'"'`:
  - Calls `/^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed)` (as `match`).
  - Returns `undefined` if `match` is missing or false.
  - **Tries the following:**
    - Calls `JSON.parse(`"${match[1] ?? ""}"`)` (as `parsed`).
    - Returns `typeof parsed === "string" ? parsed : undefined`.
    **On failure:**
      - Returns `undefined`.
- **If** `trimmed` starts with `"'"`:
  - Calls `/^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed)` (as `match`).
  - Returns `undefined` if `match` is missing or false.
  - Returns the result of `(match[1] ?? "").replaceAll("''", "'")`.
- Calls `trimmed.replace(/\s+#.*$/, "").trim()` (as `unquoted`).
- Returns `unquoted.length > 0 ? unquoted : undefined`.

*Source: [compose.ts:86–106](../../../../packages/create-vibestack/src/compose.ts#L86-L106)*

### `readCatalogVibestackVersion(yamlText)`

*Takes `yamlText` (`string`); returns `string | undefined`.*

- Sets `inCatalog` to `false`.
- **For each `line` in `yamlText.split(/\r?\n/)`:**
  - **If** `inCatalog` is missing or false:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates `inCatalog = true`.
    - Skips to the next iteration.
  - Calls `line.trim()` (as `trimmed`).
  - If `trimmed` is missing or false or `trimmed` starts with `"#"`, skips to the next iteration.
  - If `/^\S/.test(line)`, exits the loop.
  - Calls `/^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line)` (as `match`).
  - If `match?.[1]` is not `undefined`, returns the result of `unquoteYamlScalar(match[1])`.
- Returns `undefined`.

*Source: [compose.ts:108–126](../../../../packages/create-vibestack/src/compose.ts#L108-L126)*

### `updateWorkspaceCatalogVibestack(yamlText, vibestackVersion, useCatalog)`

*Takes `yamlText` (`string`), `vibestackVersion` (`string`), and `useCatalog` (`boolean`); returns `string`.*

- Calls `yamlText.split(/\r?\n/)` (as `lines`).
- Calls `/\r?\n$/.test(yamlText)` (as `hasTrailingNewline`).
- Sets `eol` to `"\r\n"` when `yamlText.includes("\r\n")`, otherwise `"\n"`.
- If `hasTrailingNewline` and `lines[lines.length - 1]` is "", calls `lines.pop()`.
- Sets `inCatalog` to `false`.
- Sets `out` to `[]`.
- **For each `line` in `lines`:**
  - **If** `inCatalog` is missing or false:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates `inCatalog = true`.
    - Appends `line` to `out`.
    - Skips to the next iteration.
  - Calls `line.trim()` (as `trimmed`).
  - **If** `trimmed` is missing or false or `trimmed` starts with `"#"`:
    - Appends `line` to `out`.
    - Skips to the next iteration.
  - **If** `/^\S/.test(line)`:
    - Updates `inCatalog = false`.
    - Appends `line` to `out`.
    - Skips to the next iteration.
  - Calls `/^(\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*)(.+)$/.exec(line)` (as `match`).
  - **If** `match?.[1]` is not `undefined` and `match[2]` is not `undefined`:
    - If `useCatalog` is missing or false, skips to the next iteration.
    - **If** `unquoteYamlScalar(match[2])` is `vibestackVersion`:
      - Appends `line` to `out`.
    - **Otherwise:**
      - Appends ``${match[1]}${formatYamlScalar(vibestackVersion)}`` to `out`.
    - Skips to the next iteration.
  - Appends `line` to `out`.
- Returns `out.join(eol) + (hasTrailingNewline ? eol : "")`.

*Source: [compose.ts:128–174](../../../../packages/create-vibestack/src/compose.ts#L128-L174)*

### `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`

*Takes `targetLabel` (`string`), `pkgJson` (`Record<string, unknown> | undefined`), and `workspaceYaml` (`string | undefined`); returns `string | undefined`.*

- Returns `undefined` if `pkgJson` is missing or false.
- Sets `rawSpecs` to `[]`.
- **For each `field` in `["dependencies", "devDependencies"] as const`:**
  - Sets `group` to `pkgJson[field]`.
  - If `isRecord(group)` and `group.vibestack` is a string, appends `group.vibestack.trim()` to `rawSpecs`.
- Returns `undefined` if `rawSpecs` is empty.
- Sets `resolved` to `undefined`.
- **For each `spec` in `rawSpecs`:**
  - Sets `effective` to `spec`.
  - **If** `effective` is "catalog:":
    - If `workspaceYaml` is missing, skips to the next iteration.
    - Calls `readCatalogVibestackVersion(workspaceYaml)` (as `catalogSpec`).
    - If `catalogSpec` is missing, skips to the next iteration.
    - Updates `effective = catalogSpec`.
  - Throws `Error` if `isAuthoringRepoPin(effective)`.
  - If `resolved` is missing and `effective` is non-empty, updates `resolved = effective`.
- Returns `resolved`.

*Source: [compose.ts:176–210](../../../../packages/create-vibestack/src/compose.ts#L176-L210)*

### `resolveTargetVibestackVersion(targetLabel, explicitVibestackVersion, defaultVersion, pkgJson, workspaceYaml)`

*Takes `targetLabel` (`string`), `explicitVibestackVersion` (`string | undefined`), `defaultVersion` (`string`), `pkgJson` (`Record<string, unknown> | undefined`), and `workspaceYaml` (`string | undefined`); returns `string`.*

Returns `explicitVibestackVersion` if `explicitVibestackVersion` is present, calls `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)` (as `targetPin`), and returns `targetPin ?? releaseTarball("vibestack", defaultVersion)`.

*Source: [compose.ts:212–224](../../../../packages/create-vibestack/src/compose.ts#L212-L224)*

### `copyDirectory(srcDir, destDir, options)`

*Takes `srcDir` (`string`), `destDir` (`string`), and `options` (`{ readonly skipLockfile: boolean }`).*

- Sets `files` to `[]`.
- Sets `collect` to `(fromDir: string, toDir: string): void => { for (const entry of fs.readdirSync(from…`.
- Calls `collect(srcDir, destDir)`.
- Calls `fs.mkdirSync(destDir, { recursive: true })`.
- Sets `createdDirs` to `new Set<string>([destDir])`.
- **For each `item` in `files`:**
  - Calls `path.dirname(item.destPath)` (as `dir`).
  - **If** `createdDirs` does not contain `dir`:
    - Calls `fs.mkdirSync(dir, { recursive: true })`.
    - Calls `createdDirs.add(dir)`.
- Sets `concurrency` to `16`.
- Sets `nextIndex` to `0`.
- Sets `worker` to `async (): Promise<void> => { while (nextIndex < files.length) { const item = files[…`.
- Runs `Array.from({ length: Math.min(concurrency, files.length) },…` concurrently.

*Source: [compose.ts:226–272](../../../../packages/create-vibestack/src/compose.ts#L226-L272)*

### `resolveTemplateDir(packageRoot)`

*Takes `packageRoot` (`string`); returns `string`.*

- Sets `candidates` to `[ path.join(packageRoot, "template"), path.resolve(packageRoot, "..", "..", "templa…`.
- **For each `candidate` in `candidates`:**
  - Returns `candidate` if `fs.existsSync(path.join(candidate, "package.json"))`.
- Throws `Error`.

*Source: [compose.ts:274–285](../../../../packages/create-vibestack/src/compose.ts#L274-L285)*

### `detectTarFlavor()`

*Asynchronously returns `Promise<"bsd" | "gnu" | "other">`.*

- **Tries the following:**
  - Awaits `execFileAsync("tar", ["--version"], { encoding: "utf8" })` (as `{ stdout, stderr }`).
  - Sets `text` to ``${stdout}\n${stderr}``.
  - Returns `"bsd"` if `/bsdtar/i.test(text)`.
  - Returns `"gnu"` if `/GNU tar/i.test(text)`.
  **On failure:**
    - Returns `"other"`.
- Returns `"other"`.

*Source: [compose.ts:287–297](../../../../packages/create-vibestack/src/compose.ts#L287-L297)*

### `extractExampleStream(body, name, targetDir, flavor)`

*Takes `body` (`ReadableStream<Uint8Array>`), `name` (`ExampleName`), `targetDir` (`string`), and `flavor` (`"bsd" | "gnu"`).*

- Sets `args` to `flavor === "bsd" ? ["-xzf", "-", "--strip-components=3", "-C", targetDir, `--includ…`.
- Calls `spawn("tar", args, { stdio: ["pipe", "ignore", "pipe"] })` (as `child`).
- Sets `stderr` to `""`.
- Calls `child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString("utf8"); })`.
- Sets `exitPromise` to `new Promise<number>((resolve, reject) => { child.once("error", reject); child.once(…`.
- Calls `pipeline( Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), child.stdin…` (as `streamPromise`).
- Runs `exitPromise` and `streamPromise` concurrently (as `[status]`).
- Throws `Error` if `status` is not `0`.
- Throws `Error` if `fs.readdirSync(targetDir).length` is `0`.

*Source: [compose.ts:299–326](../../../../packages/create-vibestack/src/compose.ts#L299-L326)*

### `downloadExampleFromGitHub(name, version, targetDir)`

*Takes `name` (`ExampleName`), `version` (`string`), and `targetDir` (`string`).*

- Sets `urls` to `[ `https://github.com/lalalune/vibestack/archive/refs/tags/v${version}.tar.gz`, "ht…`.
- Calls `detectTarFlavor()` (as `flavorPromise`).
- Sets `response` to `undefined`.
- **For each `url` in `urls`:**
  - Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) })` (as `attempt`).
  - **If** `attempt.ok`:
    - Updates `response = attempt`.
    - Exits the loop.
  - Awaits `attempt.body?.cancel().catch(() => {})`.
- Throws `Error` if `response` is missing or false.
- Sets `flavor` to `flavorPromise`.
- **If** `flavor` is not "other" and `response.body`:
  - Awaits `extractExampleStream(response.body, name, targetDir, flavor)`.
  - Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
  - Returns.
- Calls `Buffer.from(await response.arrayBuffer())` (as `archiveBytes`).
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-"))` (as `tmpDir`).
- Calls `path.join(tmpDir, "vibestack.tar.gz")` (as `tarballPath`).
- **Runs with guaranteed cleanup:**
  - Calls `fs.writeFileSync(tarballPath, archiveBytes)`.
  - Calls `spawnSync("tar", ["-tzf", tarballPath], { encoding: "utf8" })` (as `listed`).
  - Throws `Error` if `listed.status` is not `0`.
  - Finds the matching item in `listed.stdout.split("\n")` ((line) => line.includes(`/examples/${name}/`)) (as `firstEntry`).
  - Throws `Error` if `firstEntry` is missing or false.
  - Sets `archiveRoot` to `firstEntry.split("/", 1)[0]`.
  - Throws `Error` if `archiveRoot` is missing or false.
  - Sets `member` to ``${archiveRoot}/examples/${name}``.
  - Calls `spawnSync("tar", ["-xzf", tarballPath, "--strip-components=3", "-C", targetDir, member]…` (as `extracted`).
  - Throws `Error` if `extracted.status` is not `0`.
  - Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
  **Always afterwards:** calls `fs.rmSync(tmpDir, { recursive: true, force: true })`.

*Source: [compose.ts:328–381](../../../../packages/create-vibestack/src/compose.ts#L328-L381)*

### `populateFromTemplateOrExample(source, packageRoot, pkgVersion, targetDir)`

*Takes `source` (`ProjectSource`), `packageRoot` (`string`), `pkgVersion` (`string`), and `targetDir` (`string`).*

- Calls `resolveTemplateDir(packageRoot)` (as `templateDir`).
- **If** `source.kind` is "template":
  - Awaits `copyDirectory(templateDir, targetDir, { skipLockfile: false })`.
  - Returns.
- Calls `path.resolve(packageRoot, "..", "..", "examples", source.name)` (as `localExampleDir`).
- Calls `TARGET_MANIFEST_FILES.some((file) => fs.existsSync(path.join(localExampleDir, file)))` (as `hasLocalManifest`).
- **If** `hasLocalManifest`:
  - Awaits `copyDirectory(localExampleDir, targetDir, { skipLockfile: true })`.
- **Otherwise:**
  - Awaits `downloadExampleFromGitHub(source.name, pkgVersion, targetDir)`.
- **If** `fs.existsSync(path.join(targetDir, "package.json"))`:
  - **For each `file` in `EVERY_PROJECT_FROM_TEMPLATE`:**
    - Calls `fs.mkdirSync(path.dirname(path.join(targetDir, file)), { recursive: true })`.
    - Calls `fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file))`.

*Source: [compose.ts:383–407](../../../../packages/create-vibestack/src/compose.ts#L383-L407)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [compose.ts:409–411](../../../../packages/create-vibestack/src/compose.ts#L409-L411)*

### `requireProjectPackagePath(relative, field)`

*Takes `relative` (`string`) and `field` (`string`); returns `string`.*

Calls `relative.replaceAll("\\", "/")` (as `normalized`), throws `Error` if `normalized.includes("\0")` or `normalized` starts with `"/"` or `/^[A-Za-z]:/.test(normalized)` or `normalized.split("/").includes("..")`, and returns `relative`.

*Source: [compose.ts:413–419](../../../../packages/create-vibestack/src/compose.ts#L413-L419)*

### `configuredOwnerPackageDirs(config)`

*Takes `config` (`Record<string, unknown>`); returns `string[]`.*

Returns `[]` if `!isRecord(config.spec)` or `!isRecord(config.spec.owners)`, then returns the result of `Object.values(config.spec.owners).flatMap((owner) => { const dir = typeof owner === "st…`.

*Source: [compose.ts:421–427](../../../../packages/create-vibestack/src/compose.ts#L421-L427)*

### `parseWorkspacePatterns(yamlText)`

*Takes `yamlText` (`string`); returns `string[]`.*

- Sets `patterns` to `[]`.
- Sets `inPackages` to `false`.
- **For each `rawLine` in `yamlText.split(/\r?\n/)`:**
  - Calls `rawLine.replace(/#.*$/, "")` (as `line`).
  - **If** `inPackages` is missing or false:
    - Calls `/^packages\s*:(.*)$/.exec(line)` (as `match`).
    - If `match` is missing or false, skips to the next iteration.
    - Updates `inPackages = true`.
    - Sets `rest` to `match[1]?.trim() ?? ""`.
    - **If** `rest` starts with `"["` and `rest` ends with `"]"`:
      - **For each `item` in `rest.slice(1, -1).split(",")`:**
        - Calls `item.trim().replace(/^['"]|['"]$/g, "")` (as `clean`).
        - If `clean` and `clean` does not start with `"!"`, appends `clean` to `patterns`.
      - Exits the loop.
    - Skips to the next iteration.
  - If `!line.trim()`, skips to the next iteration.
  - If `/^\S/.test(line)`, exits the loop.
  - Calls `/^\s*-\s*(.+)$/.exec(line)` (as `item`).
  - **If** `item?.[1]`:
    - Calls `item[1].trim().replace(/^['"]|['"]$/g, "")` (as `clean`).
    - If `clean` and `clean` does not start with `"!"`, appends `clean` to `patterns`.
- Returns the result of `patterns.map((pattern) => requireProjectPackagePath(pattern, "Workspace package pattern…`.

*Source: [compose.ts:429–457](../../../../packages/create-vibestack/src/compose.ts#L429-L457)*

### `discoverWorkspacePackageDirs(targetDir)`

*Takes `targetDir` (`string`); returns `string[]`.*

- Calls `fs.realpathSync(targetDir)` (as `root`).
- Sets `dirs` to `new Set<string>()`.
- Sets `addManifest` to `(relative: string) => { const manifest = path.resolve(root, relative); if (!fs.exis…`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `workspacePath`).
- **If** `fs.existsSync(workspacePath)`:
  - Calls `parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"))` (as `patterns`).
  - **For each `pattern` in `patterns`:**
    - Calls `pattern.replace(/\/+$/, "")` (as `normalized`).
    - Calls `fs.globSync(`${normalized}/package.json`, { cwd: root, exclude: ["**/node_modules/**", …` (as `matched`).
    - **For each `relManifest` in `matched`:**
      - Calls `addManifest(relManifest)`.
- Calls `path.join(root, "vibestack.json")` (as `configPath`).
- **If** `fs.existsSync(configPath)`:
  - **For each `dir` in `configuredOwnerPackageDirs(parseJsonObjectFile(configPath))`:**
    - Calls `addManifest(path.join(dir, "package.json"))`.
- Returns the result of `[...dirs].sort()`.

*Source: [compose.ts:459–491](../../../../packages/create-vibestack/src/compose.ts#L459-L491)*

### `preflightDirectoryTarget(sourceDir, targetName, explicitVibestackVersion, pkgVersion)`

*Takes `sourceDir` (`string`), `targetName` (`string`), `explicitVibestackVersion` (`string | undefined`), and `pkgVersion` (`string`); returns `string`.*

- Calls `path.join(sourceDir, "package.json")` (as `pkgPath`).
- Sets `rootPkg` to `parseJsonObjectFile(pkgPath)` when `fs.existsSync(pkgPath)`, otherwise `undefined`.
- **For each `relDir` in `discoverWorkspacePackageDirs(sourceDir)`:**
  - Calls `path.join(sourceDir, relDir, "package.json")` (as `memberPkgPath`).
  - If `fs.existsSync(memberPkgPath)`, calls `parseJsonObjectFile(memberPkgPath)`.
- Calls `path.join(sourceDir, "pnpm-workspace.yaml")` (as `workspacePath`).
- Sets `workspaceYaml` to `fs.readFileSync(workspacePath, "utf8")` when `fs.existsSync(workspacePath)`, otherwise `undefined`.
- Returns the result of `resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg…`.

*Source: [compose.ts:493–510](../../../../packages/create-vibestack/src/compose.ts#L493-L510)*

### `preflightExternalKit(staged, specifier, explicitVibestackVersion, pkgVersion)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`), `specifier` (`string`), `explicitVibestackVersion` (`string | undefined`), and `pkgVersion` (`string`); returns `string`.*

- Calls `staged.get("package.json")` (as `pkgBytes`).
- Sets `rootPkg` to `pkgBytes !== undefined ? parseJsonObjectText(`${specifier}:package.json`, pkgBytes.…`.
- Calls `staged.get("vibestack.json")` (as `configBytes`).
- If `configBytes` is present, calls `configuredOwnerPackageDirs(parseJsonObjectText(`${specifier}:vibestack.json`, configByt…`.
- Calls `staged.get("pnpm-workspace.yaml")` (as `workspaceBytes`).
- Calls `workspaceBytes?.toString("utf8")` (as `workspaceYaml`).
- If `workspaceYaml` is present, calls `parseWorkspacePatterns(workspaceYaml)`.
- Returns the result of `resolveTargetVibestackVersion(specifier, explicitVibestackVersion, pkgVersion, rootPkg,…`.

*Source: [compose.ts:512–528](../../../../packages/create-vibestack/src/compose.ts#L512-L528)*

### `rewriteManifest(pkgPath, vibestackVersion, replaceCatalog, projectName?)`

*Takes `pkgPath` (`string`), `vibestackVersion` (`string`), `replaceCatalog` (`boolean`), and optional `projectName` (`string`).*

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `parseJsonObjectFile(pkgPath)` (as `parsed`).
- Sets `changed` to `false`.
- **If** `projectName` is present and `parsed.name` is not `projectName`:
  - Updates `parsed.name = projectName`.
  - Updates `changed = true`.
- **For each `field` in `["dependencies", "devDependencies"] as const`:**
  - Sets `group` to `parsed[field]`.
  - **If** `isRecord(group)` and `group.vibestack` is a string and `replaceCatalog` or `group.vibestack` is not "catalog:" and `group.vibestack` is not `vibesta…`:
    - Updates `group.vibestack = vibestackVersion`.
    - Updates `changed = true`.
- If `changed`, calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [compose.ts:530–558](../../../../packages/create-vibestack/src/compose.ts#L530-L558)*

### `applyProjectCustomizations(targetDir, projectName, vibestackVersion, mode)`

*Takes `targetDir` (`string`), `projectName` (`string`), `vibestackVersion` (`string`), and `mode` (`ProjectMode | undefined`).*

- Calls `isCatalogAllowedVersion(vibestackVersion)` (as `useCatalog`).
- Calls `path.join(targetDir, "package.json")` (as `rootPkgPath`).
- If `fs.existsSync(rootPkgPath)`, calls `rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName)`.
- **For each `relDir` in `discoverWorkspacePackageDirs(targetDir)`:**
  - Calls `rewriteManifest(path.join(targetDir, relDir, "package.json"), vibestackVersion, !useCat…`.
- Calls `path.join(targetDir, "pnpm-workspace.yaml")` (as `workspacePath`).
- **If** `fs.existsSync(workspacePath)`:
  - Calls `fs.readFileSync(workspacePath, "utf8")` (as `current`).
  - Calls `updateWorkspaceCatalogVibestack(current, vibestackVersion, useCatalog)` (as `updated`).
  - If `updated` is not `current`, calls `fs.writeFileSync(workspacePath, updated)`.
- Calls `path.join(targetDir, "README.md")` (as `readmePath`).
- **If** `fs.existsSync(readmePath)`:
  - Calls `fs.readFileSync(readmePath, "utf8")` (as `current`).
  - Calls `current.replaceAll("my-vibestack-app", projectName)` (as `updated`).
  - If `updated` is not `current`, calls `fs.writeFileSync(readmePath, updated)`.
- **If** `mode` is present:
  - Calls `path.join(targetDir, "vibestack.json")` (as `configPath`).
  - **If** `fs.existsSync(configPath)`:
    - Calls `parseJsonObjectFile(configPath)` (as `existing`).
    - Calls `fs.writeFileSync(configPath, `${JSON.stringify({ ...existing, mode }, null, 2)}\n`)`.
  - **Otherwise:**
    - Calls `fs.writeFileSync(configPath, `${JSON.stringify({ mode }, null, 2)}\n`)`.

*Source: [compose.ts:560–603](../../../../packages/create-vibestack/src/compose.ts#L560-L603)*

### `renderWorkspaceScope(dir, packagePrefix)`

*Takes `dir` (`string`) and `packagePrefix` (`string`).*

- **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
  - If `excludedEntry(entry.name)`, skips to the next iteration.
  - Calls `path.join(dir, entry.name)` (as `file`).
  - **If** `entry.isDirectory()`:
    - Calls `renderWorkspaceScope(file, packagePrefix)`.
  - **Otherwise:**
    - **If** `entry.isFile()`:
      - Calls `fs.readFileSync(file)` (as `bytes`).
      - If `bytes.includes(TEMPLATE_PACKAGE_PREFIX)` and `!bytes.includes(0)` and `isUtf8(bytes)`, calls `fs.writeFileSync(file, bytes.toString("utf8").replaceAll(TEMPLATE_PACKAGE_PREFIX, packa…`.

*Source: [compose.ts:616–629](../../../../packages/create-vibestack/src/compose.ts#L616-L629)*

### `composeProject(plan, packageRoot, pkgVersion, options?)`

*Takes `plan` (`ScaffoldPlan`), `packageRoot` (`string`), `pkgVersion` (`string`), and optional `options` (`ComposeProjectOptions`); asynchronously returns `Promise<ComposeResult>`.*

- **If** `plan.source.kind` is "example":
  - Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
  - Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
  - If `!fs.existsSync(path.join(plan.targetDir, "package.json"))`, calls `writeFiles(plan.targetDir, { ".github/workflows/check.yml": baseCheckWorkflow({ node: f…`.
  - Calls `applyCapacitorModule(plan.targetDir, plan)`.
  - Calls `applyAlchemyModule(plan.targetDir, plan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, plan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
  - Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.
- **If** `plan.target.kind` is "directory":
  - Calls `preflightDirectoryTarget( plan.target.dir, plan.target.name, plan.explicitVibestackVers…` (as `resolvedVersion`).
  - Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
  - Awaits `copyDirectory(plan.target.dir, plan.targetDir, { skipLockfile: true })`.
  - Sets `effectivePlan` to `plan` when `resolvedVersion` is `plan.vibestackVersion`, otherwise `{ ...plan, vibestackVersion: res…`.
  - Calls `applyCapacitorModule(plan.targetDir, effectivePlan)`.
  - Calls `applyAlchemyModule(plan.targetDir, effectivePlan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, effectivePlan)`.
  - Calls `applyWeb3Addons(plan.targetDir, effectivePlan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ resolvedVibestackVersion: resolvedVersion }`.
- **If** `plan.target.kind` is "external":
  - Sets `resolvedVersion` to `plan.vibestackVersion`.
  - Calls `loadExternalTarget(plan.target.specifier, plan.targetDir, { allowExternal: plan.allowEx…` (as `externalKit`).
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ externalKit, resolvedVibestackVersion: resolvedVersion }`.
- Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
- Sets `targetName` to `plan.target.name`.
- **Branches on `targetName`:**
  **When `"standard"`:**
    - Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
  **When `"specs-only"`:**
    - Calls `scaffoldSpecsOnly(plan)`.
  **When `"ts-web"`:**
  **When `"ts-api"`:**
    - Calls `scaffoldTypeScript(plan)`.
  **When `"everything-dev"`:**
    - Awaits `scaffoldEverythingDev(plan, options?.bosInit ? { bosInit: options.bosInit } : {})`.
  **When `"rust"`:**
    - Calls `scaffoldRust(plan)`.
  **When `"python"`:**
    - Calls `scaffoldPython(plan)`.
  **When `"hybrid-rust-ts"`:**
    - Calls `scaffoldHybrid(plan, "rust")`.
  **When `"hybrid-python-ts"`:**
    - Calls `scaffoldHybrid(plan, "python")`.
  **When `"evm"`:**
    - Calls `scaffoldEvm(plan)`.
  **When `"solana"`:**
    - Calls `scaffoldSolana(plan)`.
  **When `"tauri"`:**
    - Calls `scaffoldTauri(plan)`.
  **When `"native-uniffi"`:**
    - Calls `scaffoldNativeUniffi(plan)`.
  **Default:**
    - Sets `_exhaustive` to `targetName`.
    - Throws `Error` (``Unhandled target: ${String(_exhaustive)}``).
- Calls `applyCapacitorModule(plan.targetDir, plan)`.
- Calls `applyAlchemyModule(plan.targetDir, plan)`.
- Calls `applyDesignSystemModule(plan.targetDir, plan)`.
- Calls `applyWeb3Addons(plan.targetDir, plan)`.
- Calls `workspacePackagePrefix(plan)` (as `packagePrefix`).
- If `targetName` is "standard" and `packagePrefix` is not `TEMPLATE_PACKAGE_PREFIX`, calls `renderWorkspaceScope(plan.targetDir, packagePrefix)`.
- Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
- Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.

*Source: [compose.ts:631–753](../../../../packages/create-vibestack/src/compose.ts#L631-L753)*
