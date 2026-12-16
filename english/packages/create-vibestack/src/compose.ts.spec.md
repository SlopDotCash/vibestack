# compose.ts

*Source: [packages/create-vibestack/src/compose.ts](../../../../packages/create-vibestack/src/compose.ts) · TypeScript · rev `ca0c69f87b89`*

## Types & Contracts

- **`ComposeProjectOptions`** *(interface)* — readonly `unpacker?: LoadExternalTargetOptions["unpacker"]`, readonly `bosInit?: BosInitRunner` · [compose.ts:605–609](../../../../packages/create-vibestack/src/compose.ts#L605-L609)
- **`ComposeResult`** *(interface)* — readonly `externalKit?: ExternalKitResult`, readonly `resolvedVibestackVersion: string` · [compose.ts:611–614](../../../../packages/create-vibestack/src/compose.ts#L611-L614)

## Behavior

### `execFileAsync`

Calls `promisify(execFile)`.

*Source: [compose.ts:37](../../../../packages/create-vibestack/src/compose.ts#L37)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [compose.ts:41–43](../../../../packages/create-vibestack/src/compose.ts#L41-L43)*

### `parseJsonText(label, text)`

*Takes `label` (`string`) and `text` (`string`).*

- Tries the following:
  - Delegates to `JSON.parse(text)`.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Throws an error.

*Source: [compose.ts:45–52](../../../../packages/create-vibestack/src/compose.ts#L45-L52)*

### `parseJsonFile(filePath)`

*Takes `filePath` (`string`).*

Delegates to `parseJsonText(filePath, fs.readFileSync(filePath, "utf8"))`.

*Source: [compose.ts:54–56](../../../../packages/create-vibestack/src/compose.ts#L54-L56)*

### `parseJsonObjectFile(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown>`.*

Calls `parseJsonFile(filePath)`, throws an error (`Invalid JSON in ${filePath}: expected a JSON object.`) if `!isRecord(parsed)`, and returns the parsed.

*Source: [compose.ts:58–64](../../../../packages/create-vibestack/src/compose.ts#L58-L64)*

### `parseJsonObjectText(label, text)`

*Takes `label` (`string`) and `text` (`string`); returns `Record<string, unknown>`.*

Calls `parseJsonText(label, text)`, throws an error (`Invalid JSON in ${label}: expected a JSON object.`) if `!isRecord(parsed)`, and returns the parsed.

*Source: [compose.ts:66–72](../../../../packages/create-vibestack/src/compose.ts#L66-L72)*

### `isAuthoringRepoPin(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `spec.trim()`, then returns whether `/^(?:file|link|workspace):/i.test(trimmed)` or the trimmed starts with "." or `trimmed.startsWi…`.

*Source: [compose.ts:74–77](../../../../packages/create-vibestack/src/compose.ts#L74-L77)*

### `formatYamlScalar(value)`

*Takes `value` (`string`); returns `string`.*

If `/[:\s#"'{}[\],&*?|>!%@`]/.test(value)`, delegates to `JSON.stringify(value)`, then returns the value.

*Source: [compose.ts:79–84](../../../../packages/create-vibestack/src/compose.ts#L79-L84)*

### `unquoteYamlScalar(raw)`

*Takes `raw` (`string`); returns `string | undefined`.*

- Calls `raw.trim()`.
- Returns nothing (`undefined`) if the trimmed is missing.
- When the trimmed starts with '"':
  - Calls `/^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed)`.
  - Returns nothing (`undefined`) if the match is missing.
  - Tries the following:
    - Calls `JSON.parse(`"${match[1] ?? ""}"`)`.
    - Returns whether `typeof parsed` is `"string" ? parsed : undefined`.
    On failure:
      - Returns nothing (`undefined`).
- When the trimmed starts with "'":
  - Calls `/^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed)`.
  - Returns nothing (`undefined`) if the match is missing.
  - Delegates to `(match[1] ?? "").replaceAll("''", "'")`.
- Calls `trimmed.replace(/\s+#.*$/, "").trim()`.
- Returns whether the unquoted's length exceeds `0 ? unquoted : undefined`.

*Source: [compose.ts:86–106](../../../../packages/create-vibestack/src/compose.ts#L86-L106)*

### `readCatalogVibestackVersion(yamlText)`

*Takes `yamlText` (`string`); returns `string | undefined`.*

- Sets the in catalog to false.
- Walks through each line in `yamlText.split(/\r?\n/)`:
  - When the in catalog is missing:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates the in catalog to true.
    - Skips to the next iteration.
  - Calls `line.trim()`.
  - When the trimmed exists or the trimmed starts with "#":
    - If `/^\S/.test(line)`, exits the loop.
    - Calls `/^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line)`.
    - If `match?.[1]` is not undefined, delegates to `unquoteYamlScalar(match[1])`.
- Returns nothing (`undefined`).

*Source: [compose.ts:108–126](../../../../packages/create-vibestack/src/compose.ts#L108-L126)*

### `updateWorkspaceCatalogVibestack(yamlText, vibestackVersion, useCatalog)`

*Takes `yamlText` (`string`), `vibestackVersion` (`string`), and `useCatalog` (`boolean`); returns `string`.*

- Calls `yamlText.split(/\r?\n/)`.
- Calls `/\r?\n$/.test(yamlText)`.
- Sets the eol to "\r\n" when `yamlText.includes("\r\n")`, otherwise "\n".
- If the has trailing newline exists and `lines[lines.length - 1]` is "", calls `lines.pop()`.
- Sets the in catalog to false.
- Sets the out to an empty list.
- Walks through each line in the lines:
  - When the in catalog is missing:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates the in catalog to true.
    - Appends the line to the out.
    - Skips to the next iteration.
  - Calls `line.trim()`.
  - When the trimmed is missing or the trimmed starts with "#":
    - Appends the line to the out.
    - Skips to the next iteration.
  - When `/^\S/.test(line)`:
    - Updates the in catalog to false.
    - Appends the line to the out.
    - Skips to the next iteration.
  - Calls `/^(\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*)(.+)$/.exec(line)`.
  - When `match?.[1]` is not undefined and `match[2]` is not undefined:
    - When the use catalog exists:
      - When `unquoteYamlScalar(match[2])` is the vibestack version:
        - Appends the line to the out.
      - Otherwise:
        - Appends ``${match[1]}${formatYamlScalar(vibestackVersion)}`` to the out.
      - Skips to the next iteration.
  - Appends the line to the out.
- Returns `out.join(eol) + (hasTrailingNewline ? eol : "")`.

*Source: [compose.ts:128–174](../../../../packages/create-vibestack/src/compose.ts#L128-L174)*

### `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`

*Takes `targetLabel` (`string`), `pkgJson` (`Record<string, unknown> | undefined`), and `workspaceYaml` (`string | undefined`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the package JSON is missing.
- Sets the raw specs to an empty list.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - Sets the group to the entry for the field in pkgJson.
  - If `isRecord(group)` and the group's vibestack is a string, appends `group.vibestack.trim()` to the raw specs.
- Returns nothing (`undefined`) if the raw specs is empty.
- Sets the resolved to nothing (`undefined`).
- Walks through each spec in the raw specs:
  - Sets the effective to the spec.
  - When the effective is "catalog:":
    - When the workspace yaml is present:
      - Calls `readCatalogVibestackVersion(workspaceYaml)`.
      - If the catalog spec is present, updates the effective to the catalog spec.
  - Throws an error if `isAuthoringRepoPin(effective)`.
  - If the resolved is missing and the effective is non-empty, updates the resolved to the effective.
- Returns the resolved.

*Source: [compose.ts:176–210](../../../../packages/create-vibestack/src/compose.ts#L176-L210)*

### `resolveTargetVibestackVersion(targetLabel, explicitVibestackVersion, defaultVersion, pkgJson, workspaceYaml)`

*Takes `targetLabel` (`string`), `explicitVibestackVersion` (`string | undefined`), `defaultVersion` (`string`), `pkgJson` (`Record<string, unknown> | undefined`), and `workspaceYaml` (`string | undefined`); returns `string`.*

Returns the explicit vibestack version if the explicit vibestack version is present, calls `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`, and returns `targetPin ?? releaseTarball("vibestack", defaultVersion)`.

*Source: [compose.ts:212–224](../../../../packages/create-vibestack/src/compose.ts#L212-L224)*

### `copyDirectory(srcDir, destDir, options)`

*Takes `srcDir` (`string`), `destDir` (`string`), and `options` (`{ readonly skipLockfile: boolean }`).*

- Sets the files to an empty list.
- Sets the collect to `(fromDir: string, toDir: string): void => { for (const entry of fs.readdirSync(from…`.
- Calls `collect(srcDir, destDir)`.
- Calls `fs.mkdirSync(destDir, { recursive: true })`.
- Sets the created dirs to whether `new Set<string>([destDir])`.
- Walks through each item in the files:
  - Calls `path.dirname(item.destPath)`.
  - When the created dirs does not contain the directory:
    - Calls `fs.mkdirSync(dir, { recursive: true })`.
    - Adds the directory to the created dirs.
- Sets the concurrency to 16.
- Sets the next index to 0.
- Sets the worker to `async (): Promise<void> => { while (nextIndex < files.length) { const item = files[…`.
- Runs `Array.from({ length: Math.min(concurrency, files.length) },…` concurrently.

*Source: [compose.ts:226–272](../../../../packages/create-vibestack/src/compose.ts#L226-L272)*

### `resolveTemplateDir(packageRoot)`

*Takes `packageRoot` (`string`); returns `string`.*

- Sets the candidates to `[ path.join(packageRoot, "template"), path.resolve(packageRoot, "..", "..", "templa…`.
- Walks through each candidate in the candidates:
  - Returns the candidate if `fs.existsSync(path.join(candidate, "package.json"))`.
- Throws an error ("Bundled template directory could not be found.").

*Source: [compose.ts:274–285](../../../../packages/create-vibestack/src/compose.ts#L274-L285)*

### `detectTarFlavor()`

*Asynchronously returns `Promise<"bsd" | "gnu" | "other">`.*

- Tries the following:
  - Awaits `execFileAsync("tar", ["--version"], { encoding: "utf8" })`.
  - Sets the text to ``${stdout}\n${stderr}``.
  - Returns "bsd" if `/bsdtar/i.test(text)`.
  - Returns "gnu" if `/GNU tar/i.test(text)`.
  On failure:
    - Returns "other".
- Returns "other".

*Source: [compose.ts:287–297](../../../../packages/create-vibestack/src/compose.ts#L287-L297)*

### `extractExampleStream(body, name, targetDir, flavor)`

*Takes `body` (`ReadableStream<Uint8Array>`), `name` (`ExampleName`), `targetDir` (`string`), and `flavor` (`"bsd" | "gnu"`).*

- Sets the arguments to whether `flavor === "bsd" ? ["-xzf", "-", "--strip-components=3", "-C", targetDir, `--includ…`.
- Calls `spawn("tar", args, { stdio: ["pipe", "ignore", "pipe"] })`.
- Sets the stderr to "".
- Calls `child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString("utf8"); })`.
- Sets the exit promise to `new Promise<number>((resolve, reject) => { child.once("error", reject); child.once(…`.
- Calls `pipeline( Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), child.stdin…`.
- Runs `exitPromise` and `streamPromise` concurrently.
- Throws an error (`Failed to extract example "${name}": ${stderr.trim()}`) if the status is not 0.
- Throws an error (`Example "${name}" was not found in the downloaded archive.`) if `fs.readdirSync(targetDir).length` is 0.

*Source: [compose.ts:299–326](../../../../packages/create-vibestack/src/compose.ts#L299-L326)*

### `downloadExampleFromGitHub(name, version, targetDir)`

*Takes `name` (`ExampleName`), `version` (`string`), and `targetDir` (`string`).*

- Sets the urls to `[ `https://github.com/lalalune/vibestack/archive/refs/tags/v${version}.tar.gz`, "ht…`.
- Calls `detectTarFlavor()`.
- Sets the response to nothing (`undefined`).
- Walks through each URL in the urls:
  - Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) })`.
  - When `attempt.ok`:
    - Updates the response to the attempt.
    - Exits the loop.
  - Awaits `attempt.body?.cancel().catch(() => {})`.
- Throws an error (`Failed to download example "${name}" from GitHub.`) if the response is missing.
- Sets the flavor to the flavor promise.
- When the flavor is not "other" and `response.body`:
  - Awaits `extractExampleStream(response.body, name, targetDir, flavor)`.
  - Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
  - Returns.
- Calls `Buffer.from(await response.arrayBuffer())`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-"))`.
- Calls `path.join(tmpDir, "vibestack.tar.gz")`.
- Runs with guaranteed cleanup:
  - Calls `fs.writeFileSync(tarballPath, archiveBytes)`.
  - Calls `spawnSync("tar", ["-tzf", tarballPath], { encoding: "utf8" })`.
  - Throws an error (`Failed to read downloaded archive: ${listed.stderr.trim()}`) if the listed's status is not 0.
  - Finds the entry in `listed.stdout.split("\n")` where `line.includes(`/examples/${name}/`)`.
  - Throws an error (`Example "${name}" was not found in the downloaded archive.`) if the first entry is missing.
  - Sets the archive root to `firstEntry.split("/", 1)[0]`.
  - Throws an error (`Unexpected archive layout for example "${name}".`) if the archive root is missing.
  - Sets the member to ``${archiveRoot}/examples/${name}``.
  - Calls `spawnSync("tar", ["-xzf", tarballPath, "--strip-components=3", "-C", targetDir, member]…`.
  - Throws an error (`Failed to extract example "${name}": ${extracted.stderr.trim()}`) if the extracted's status is not 0.
  - Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
  Always afterwards: calls `fs.rmSync(tmpDir, { recursive: true, force: true })`.

*Source: [compose.ts:328–381](../../../../packages/create-vibestack/src/compose.ts#L328-L381)*

### `populateFromTemplateOrExample(source, packageRoot, pkgVersion, targetDir)`

*Takes `source` (`ProjectSource`), `packageRoot` (`string`), `pkgVersion` (`string`), and `targetDir` (`string`).*

- Calls `resolveTemplateDir(packageRoot)`.
- When the source is a template:
  - Awaits `copyDirectory(templateDir, targetDir, { skipLockfile: false })`.
  - Returns.
- Calls `path.resolve(packageRoot, "..", "..", "examples", source.name)`.
- Calls `TARGET_MANIFEST_FILES.some((file) => fs.existsSync(path.join(localExampleDir, file)))`.
- When the has local manifest exists:
  - Awaits `copyDirectory(localExampleDir, targetDir, { skipLockfile: true })`.
- Otherwise:
  - Awaits `downloadExampleFromGitHub(source.name, pkgVersion, targetDir)`.
- When `fs.existsSync(path.join(targetDir, "package.json"))`:
  - Walks through each file in the every project from template (`EVERY_PROJECT_FROM_TEMPLATE`):
    - Calls `fs.mkdirSync(path.dirname(path.join(targetDir, file)), { recursive: true })`.
    - Calls `fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file))`.

*Source: [compose.ts:383–407](../../../../packages/create-vibestack/src/compose.ts#L383-L407)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [compose.ts:409–411](../../../../packages/create-vibestack/src/compose.ts#L409-L411)*

### `requireProjectPackagePath(relative, field)`

*Takes `relative` (`string`) and `field` (`string`); returns `string`.*

Calls `relative.replaceAll("\\", "/")`, throws an error if `normalized.includes("\0")` or the normalized starts with "/" or `/^[A-Za-z]:/.test(normalized)` or `normalized.split("/").includes("..")`, and returns the relative.

*Source: [compose.ts:413–419](../../../../packages/create-vibestack/src/compose.ts#L413-L419)*

### `configuredOwnerPackageDirs(config)`

*Takes `config` (`Record<string, unknown>`); returns `string[]`.*

Returns an empty list if `!isRecord(config.spec)` or `!isRecord(config.spec.owners)`, then delegates to `Object.values(config.spec.owners).flatMap((owner) => { const dir = typeof owner === "st…`.

*Source: [compose.ts:421–427](../../../../packages/create-vibestack/src/compose.ts#L421-L427)*

### `parseWorkspacePatterns(yamlText)`

*Takes `yamlText` (`string`); returns `string[]`.*

- Sets the patterns to an empty list.
- Sets the in packages to false.
- Walks through each raw line in `yamlText.split(/\r?\n/)`:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - When the in packages is missing:
    - Calls `/^packages\s*:(.*)$/.exec(line)`.
    - When the match exists:
      - Updates the in packages to true.
      - Sets the rest to match[1]?.trim() ?? ".
      - When the rest starts with "[" and the rest ends with "]":
        - Walks through each item in `rest.slice(1, -1).split(",")`:
          - Calls `item.trim().replace(/^['"]|['"]$/g, "")`.
          - If the clean exists and the clean does not start with "!", appends the clean to the patterns.
        - Exits the loop.
      - Skips to the next iteration.
  - When `line.trim()`:
    - If `/^\S/.test(line)`, exits the loop.
    - Calls `/^\s*-\s*(.+)$/.exec(line)`.
    - When `item?.[1]`:
      - Calls `item[1].trim().replace(/^['"]|['"]$/g, "")`.
      - If the clean exists and the clean does not start with "!", appends the clean to the patterns.
- Delegates to `patterns.map((pattern) => requireProjectPackagePath(pattern, "Workspace package pattern…`.

*Source: [compose.ts:429–457](../../../../packages/create-vibestack/src/compose.ts#L429-L457)*

### `discoverWorkspacePackageDirs(targetDir)`

*Takes `targetDir` (`string`); returns `string[]`.*

- Calls `fs.realpathSync(targetDir)`.
- Sets the dirs to whether `new Set<string>()`.
- Sets the add manifest to `(relative: string) => { const manifest = path.resolve(root, relative); if (!fs.exis…`.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(workspacePath)`:
  - Calls `parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"))`.
  - Walks through each pattern in the patterns:
    - Strips trailing slashes from the pattern.
    - Calls `fs.globSync(`${normalized}/package.json`, { cwd: root, exclude: ["**/node_modules/**", …`.
    - Walks through each direction manifest in the matched:
      - Calls `addManifest(relManifest)`.
- Calls `path.join(root, "vibestack.json")`.
- When `fs.existsSync(configPath)`:
  - Walks through each directory in `configuredOwnerPackageDirs(parseJsonObjectFile(configPath))`:
    - Calls `addManifest(path.join(dir, "package.json"))`.
- Delegates to `[...dirs].sort()`.

*Source: [compose.ts:459–491](../../../../packages/create-vibestack/src/compose.ts#L459-L491)*

### `preflightDirectoryTarget(sourceDir, targetName, explicitVibestackVersion, pkgVersion)`

*Takes `sourceDir` (`string`), `targetName` (`string`), `explicitVibestackVersion` (`string | undefined`), and `pkgVersion` (`string`); returns `string`.*

- Calls `path.join(sourceDir, "package.json")`.
- Sets the root package to `parseJsonObjectFile(pkgPath)` when `fs.existsSync(pkgPath)`, otherwise nothing (`undefined`).
- Walks through each direction directory in `discoverWorkspacePackageDirs(sourceDir)`:
  - Calls `path.join(sourceDir, relDir, "package.json")`.
  - If `fs.existsSync(memberPkgPath)`, calls `parseJsonObjectFile(memberPkgPath)`.
- Calls `path.join(sourceDir, "pnpm-workspace.yaml")`.
- Sets the workspace yaml to `fs.readFileSync(workspacePath, "utf8")` when `fs.existsSync(workspacePath)`, otherwise nothing (`undefined`).
- Delegates to `resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg…`.

*Source: [compose.ts:493–510](../../../../packages/create-vibestack/src/compose.ts#L493-L510)*

### `preflightExternalKit(staged, specifier, explicitVibestackVersion, pkgVersion)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`), `specifier` (`string`), `explicitVibestackVersion` (`string | undefined`), and `pkgVersion` (`string`); returns `string`.*

- Looks up "package.json" in the staged.
- Sets the root package to whether the package bytes is not `undefined ? parseJsonObjectText(`${specifier}:package.json`, pkgBytes.…`.
- Looks up "vibestack.json" in the staged.
- If the config bytes is present, calls `configuredOwnerPackageDirs(parseJsonObjectText(`${specifier}:vibestack.json`, configByt…`.
- Looks up "pnpm-workspace.yaml" in the staged.
- Calls `workspaceBytes?.toString("utf8")`.
- If the workspace yaml is present, calls `parseWorkspacePatterns(workspaceYaml)`.
- Delegates to `resolveTargetVibestackVersion(specifier, explicitVibestackVersion, pkgVersion, rootPkg,…`.

*Source: [compose.ts:512–528](../../../../packages/create-vibestack/src/compose.ts#L512-L528)*

### `rewriteManifest(pkgPath, vibestackVersion, replaceCatalog, projectName?)`

*Takes `pkgPath` (`string`), `vibestackVersion` (`string`), `replaceCatalog` (`boolean`), and optional `projectName` (`string`).*

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `parseJsonObjectFile(pkgPath)`.
- Sets the changed to false.
- When the project name is set and the parsed's name is not the project name:
  - Updates `parsed.name = projectName`.
  - Updates the changed to true.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - Sets the group to the entry for the field in parsed.
  - When `isRecord(group)` and the group's vibestack is a string and the replace catalog exists or the group's vibestack is not "catalog:" and the group's vibestack is not `vibesta…`:
    - Updates `group.vibestack = vibestackVersion`.
    - Updates the changed to true.
- If the changed exists, calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [compose.ts:530–558](../../../../packages/create-vibestack/src/compose.ts#L530-L558)*

### `applyProjectCustomizations(targetDir, projectName, vibestackVersion, mode)`

*Takes `targetDir` (`string`), `projectName` (`string`), `vibestackVersion` (`string`), and `mode` (`ProjectMode | undefined`).*

- Calls `isCatalogAllowedVersion(vibestackVersion)`.
- Calls `path.join(targetDir, "package.json")`.
- If `fs.existsSync(rootPkgPath)`, calls `rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName)`.
- Walks through each direction directory in `discoverWorkspacePackageDirs(targetDir)`:
  - Calls `rewriteManifest(path.join(targetDir, relDir, "package.json"), vibestackVersion, !useCat…`.
- Calls `path.join(targetDir, "pnpm-workspace.yaml")`.
- When `fs.existsSync(workspacePath)`:
  - Calls `fs.readFileSync(workspacePath, "utf8")`.
  - Calls `updateWorkspaceCatalogVibestack(current, vibestackVersion, useCatalog)`.
  - If the updated is not the current, calls `fs.writeFileSync(workspacePath, updated)`.
- Calls `path.join(targetDir, "README.md")`.
- When `fs.existsSync(readmePath)`:
  - Calls `fs.readFileSync(readmePath, "utf8")`.
  - Calls `current.replaceAll("my-vibestack-app", projectName)`.
  - If the updated is not the current, calls `fs.writeFileSync(readmePath, updated)`.
- When the mode is present:
  - Calls `path.join(targetDir, "vibestack.json")`.
  - When `fs.existsSync(configPath)`:
    - Calls `parseJsonObjectFile(configPath)`.
    - Calls `fs.writeFileSync(configPath, `${JSON.stringify({ ...existing, mode }, null, 2)}\n`)`.
  - Otherwise:
    - Calls `fs.writeFileSync(configPath, `${JSON.stringify({ mode }, null, 2)}\n`)`.

*Source: [compose.ts:560–603](../../../../packages/create-vibestack/src/compose.ts#L560-L603)*

### `renderWorkspaceScope(dir, packagePrefix)`

*Takes `dir` (`string`) and `packagePrefix` (`string`).*

- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - When `!(excludedEntry(entry.name))`:
    - Calls `path.join(dir, entry.name)`.
    - When `entry.isDirectory()`:
      - Calls `renderWorkspaceScope(file, packagePrefix)`.
    - Otherwise:
      - When `entry.isFile()`:
        - Calls `fs.readFileSync(file)`.
        - If `bytes.includes(TEMPLATE_PACKAGE_PREFIX)` and `!bytes.includes(0)` and `isUtf8(bytes)`, calls `fs.writeFileSync(file, bytes.toString("utf8").replaceAll(TEMPLATE_PACKAGE_PREFIX, packa…`.

*Source: [compose.ts:616–629](../../../../packages/create-vibestack/src/compose.ts#L616-L629)*

### `composeProject(plan, packageRoot, pkgVersion, options?)`

*Takes `plan` (`ScaffoldPlan`), `packageRoot` (`string`), `pkgVersion` (`string`), and optional `options` (`ComposeProjectOptions`); asynchronously returns `Promise<ComposeResult>`.*

- When the plan's source kind is "example":
  - Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
  - Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
  - If `!fs.existsSync(path.join(plan.targetDir, "package.json"))`, calls `writeFiles(plan.targetDir, { ".github/workflows/check.yml": baseCheckWorkflow({ node: f…`.
  - Calls `applyCapacitorModule(plan.targetDir, plan)`.
  - Calls `applyAlchemyModule(plan.targetDir, plan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, plan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
  - Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.
- When the plan's target kind is "directory":
  - Calls `preflightDirectoryTarget( plan.target.dir, plan.target.name, plan.explicitVibestackVers…`.
  - Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
  - Awaits `copyDirectory(plan.target.dir, plan.targetDir, { skipLockfile: true })`.
  - Sets the effective plan to the plan when the resolved version is the plan's vibestack version, otherwise `{ ...plan, vibestackVersion: res…`.
  - Calls `applyCapacitorModule(plan.targetDir, effectivePlan)`.
  - Calls `applyAlchemyModule(plan.targetDir, effectivePlan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, effectivePlan)`.
  - Calls `applyWeb3Addons(plan.targetDir, effectivePlan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ resolvedVibestackVersion: resolvedVersion }`.
- When the plan's target kind is "external":
  - Sets the resolved version to the plan's vibestack version.
  - Calls `loadExternalTarget(plan.target.specifier, plan.targetDir, { allowExternal: plan.allowEx…`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ externalKit, resolvedVibestackVersion: resolvedVersion }`.
- Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
- Sets the target name to the plan's target name.
- Branches on the target name:
  When `"standard"`:
    - Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
  When `"specs-only"`:
    - Calls `scaffoldSpecsOnly(plan)`.
  When `"ts-web"`:
  When `"ts-api"`:
    - Calls `scaffoldTypeScript(plan)`.
  When `"everything-dev"`:
    - Awaits `scaffoldEverythingDev(plan, options?.bosInit ? { bosInit: options.bosInit } : {})`.
  When `"rust"`:
    - Calls `scaffoldRust(plan)`.
  When `"python"`:
    - Calls `scaffoldPython(plan)`.
  When `"hybrid-rust-ts"`:
    - Calls `scaffoldHybrid(plan, "rust")`.
  When `"hybrid-python-ts"`:
    - Calls `scaffoldHybrid(plan, "python")`.
  When `"evm"`:
    - Calls `scaffoldEvm(plan)`.
  When `"solana"`:
    - Calls `scaffoldSolana(plan)`.
  When `"tauri"`:
    - Calls `scaffoldTauri(plan)`.
  When `"native-uniffi"`:
    - Calls `scaffoldNativeUniffi(plan)`.
  Default:
    - Sets the exhaustive to the target name.
    - Throws an error (`Unhandled target: ${String(_exhaustive)}`).
- Calls `applyCapacitorModule(plan.targetDir, plan)`.
- Calls `applyAlchemyModule(plan.targetDir, plan)`.
- Calls `applyDesignSystemModule(plan.targetDir, plan)`.
- Calls `applyWeb3Addons(plan.targetDir, plan)`.
- Calls `workspacePackagePrefix(plan)`.
- If the target name is "standard" and the package prefix is not the template package prefix (`TEMPLATE_PACKAGE_PREFIX`), calls `renderWorkspaceScope(plan.targetDir, packagePrefix)`.
- Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
- Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.

*Source: [compose.ts:631–753](../../../../packages/create-vibestack/src/compose.ts#L631-L753)*
