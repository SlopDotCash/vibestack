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

*Returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [compose.ts:41–43](../../../../packages/create-vibestack/src/compose.ts#L41-L43)*

### `parseJsonText(label, text)`

*Takes `label: string`, `text: string`.*

- **Tries the following:**
  - Returns the result of `JSON.parse(text)`.
  **If `error (error)` occurs:**
    - Computes `detail` as `error instanceof Error ? error.message : String(error)`.
    - Throws `Error`.

*Source: [compose.ts:45–52](../../../../packages/create-vibestack/src/compose.ts#L45-L52)*

### `parseJsonFile(filePath)`

*Takes `filePath: string`.*

Returns the result of `parseJsonText(filePath, fs.readFileSync(filePath, "utf8"))`.

*Source: [compose.ts:54–56](../../../../packages/create-vibestack/src/compose.ts#L54-L56)*

### `parseJsonObjectFile(filePath)`

*Takes `filePath: string`; returns `Record<string, unknown>`.*

Calls `parseJsonFile(filePath)` (as `parsed`), throws `Error` if `!isRecord(parsed)`, and returns `parsed`.

*Source: [compose.ts:58–64](../../../../packages/create-vibestack/src/compose.ts#L58-L64)*

### `parseJsonObjectText(label, text)`

*Takes `label: string`, `text: string`; returns `Record<string, unknown>`.*

Calls `parseJsonText(label, text)` (as `parsed`), throws `Error` if `!isRecord(parsed)`, and returns `parsed`.

*Source: [compose.ts:66–72](../../../../packages/create-vibestack/src/compose.ts#L66-L72)*

### `isAuthoringRepoPin(spec)`

*Takes `spec: string`; returns `boolean`.*

Calls `spec.trim()` (as `trimmed`), then returns `/^(?:file|link|workspace):/i.test(trimmed) || trimmed.startsWith(".") || trimmed.startsWi…`.

*Source: [compose.ts:74–77](../../../../packages/create-vibestack/src/compose.ts#L74-L77)*

### `formatYamlScalar(value)`

*Takes `value: string`; returns `string`.*

If `/[:\s#"'{}[\],&*?|>!%@`]/.test(value)`, returns the result of `JSON.stringify(value)`, then returns `value`.

*Source: [compose.ts:79–84](../../../../packages/create-vibestack/src/compose.ts#L79-L84)*

### `unquoteYamlScalar(raw)`

*Takes `raw: string`; returns `string | undefined`.*

- Calls `raw.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` is missing or false.
- **If** `trimmed.startsWith('"')`:
  - Calls `/^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed)` (as `match`).
  - Returns `undefined` if `match` is missing or false.
  - **Tries the following:**
    - Calls `JSON.parse(`"${match[1] ?? ""}"`)` (as `parsed`).
    - Returns `typeof parsed === "string" ? parsed : undefined`.
    **On failure:**
      - Returns `undefined`.
- **If** `trimmed.startsWith("'")`:
  - Calls `/^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed)` (as `match`).
  - Returns `undefined` if `match` is missing or false.
  - Returns the result of `(match[1] ?? "").replaceAll("''", "'")`.
- Calls `trimmed.replace(/\s+#.*$/, "").trim()` (as `unquoted`).
- Returns `unquoted.length > 0 ? unquoted : undefined`.

*Source: [compose.ts:86–106](../../../../packages/create-vibestack/src/compose.ts#L86-L106)*

### `readCatalogVibestackVersion(yamlText)`

*Takes `yamlText: string`; returns `string | undefined`.*

- Computes `inCatalog` as `false`.
- **For const line of yamlText.split(/\r?\n/):**
  - **If** `inCatalog` is missing or false:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates `inCatalog = true`.
    - Reads `continue;`.
  - Calls `line.trim()` (as `trimmed`).
  - If `trimmed` is missing or false or `trimmed.startsWith("#")`, reads `continue;`.
  - If `/^\S/.test(line)`, reads `break;`.
  - Calls `/^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line)` (as `match`).
  - If `match?.[1]` is not `undefined`, returns the result of `unquoteYamlScalar(match[1])`.
- Returns `undefined`.

*Source: [compose.ts:108–126](../../../../packages/create-vibestack/src/compose.ts#L108-L126)*

### `updateWorkspaceCatalogVibestack(yamlText, vibestackVersion, useCatalog)`

*Takes `yamlText: string`, `vibestackVersion: string`, `useCatalog: boolean`; returns `string`.*

- Calls `yamlText.split(/\r?\n/)` (as `lines`).
- Calls `/\r?\n$/.test(yamlText)` (as `hasTrailingNewline`).
- Computes `eol` as `yamlText.includes("\r\n") ? "\r\n" : "\n"`.
- If `hasTrailingNewline` and `lines[lines.length - 1]` is "", calls `lines.pop()`.
- Computes `inCatalog` as `false`.
- Computes `out` as `[]`.
- **For const line of lines:**
  - **If** `inCatalog` is missing or false:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates `inCatalog = true`.
    - Calls `out.push(line)`.
    - Reads `continue;`.
  - Calls `line.trim()` (as `trimmed`).
  - **If** `trimmed` is missing or false or `trimmed.startsWith("#")`:
    - Calls `out.push(line)`.
    - Reads `continue;`.
  - **If** `/^\S/.test(line)`:
    - Updates `inCatalog = false`.
    - Calls `out.push(line)`.
    - Reads `continue;`.
  - Calls `/^(\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*)(.+)$/.exec(line)` (as `match`).
  - **If** `match?.[1]` is not `undefined` and `match[2]` is not `undefined`:
    - If `useCatalog` is missing or false, reads `continue;`.
    - **If** `unquoteYamlScalar(match[2])` is `vibestackVersion`:
      - Calls `out.push(line)`.
    - **Otherwise:**
      - Calls `out.push(`${match[1]}${formatYamlScalar(vibestackVersion)}`)`.
    - Reads `continue;`.
  - Calls `out.push(line)`.
- Returns `out.join(eol) + (hasTrailingNewline ? eol : "")`.

*Source: [compose.ts:128–174](../../../../packages/create-vibestack/src/compose.ts#L128-L174)*

### `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`

*Takes `targetLabel: string`, `pkgJson: Record<string, unknown> | undefined`, `workspaceYaml: string | undefined`; returns `string | undefined`.*

- Returns `undefined` if `pkgJson` is missing or false.
- Computes `rawSpecs` as `[]`.
- **For const field of ["dependencies", "devDependencies"] as const:**
  - Computes `group` as `pkgJson[field]`.
  - If `isRecord(group)` and `group.vibestack` is a string, calls `rawSpecs.push(group.vibestack.trim())`.
- Returns `undefined` if `rawSpecs` is empty.
- Computes `resolved` as `undefined`.
- **For const spec of rawSpecs:**
  - Computes `effective` as `spec`.
  - **If** `effective` is "catalog:":
    - If `workspaceYaml` is missing, reads `continue;`.
    - Calls `readCatalogVibestackVersion(workspaceYaml)` (as `catalogSpec`).
    - If `catalogSpec` is missing, reads `continue;`.
    - Updates `effective = catalogSpec`.
  - Throws `Error` if `isAuthoringRepoPin(effective)`.
  - If `resolved` is missing and `effective` is non-empty, updates `resolved = effective`.
- Returns `resolved`.

*Source: [compose.ts:176–210](../../../../packages/create-vibestack/src/compose.ts#L176-L210)*

### `resolveTargetVibestackVersion(targetLabel, explicitVibestackVersion, defaultVersion, pkgJson, workspaceYaml)`

*Takes `targetLabel: string`, `explicitVibestackVersion: string | undefined`, `defaultVersion: string`, `pkgJson: Record<string, unknown> | undefined`, `workspaceYaml: string | undefined`; returns `string`.*

Returns `explicitVibestackVersion` if `explicitVibestackVersion` is present, calls `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)` (as `targetPin`), and returns `targetPin ?? releaseTarball("vibestack", defaultVersion)`.

*Source: [compose.ts:212–224](../../../../packages/create-vibestack/src/compose.ts#L212-L224)*

### `copyDirectory(srcDir, destDir, options)`

*Takes `srcDir: string`, `destDir: string`, `options: { readonly skipLockfile: boolean }`.*

- Computes `files` as `[]`.
- Computes `collect` as `(fromDir: string, toDir: string): void => { for (const entry of fs.readdirSync(from…`.
- Calls `collect(srcDir, destDir)`.
- Calls `fs.mkdirSync(destDir, { recursive: true })`.
- Computes `createdDirs` as `new Set<string>([destDir])`.
- **For const item of files:**
  - Calls `path.dirname(item.destPath)` (as `dir`).
  - **If** `createdDirs` does not contain `dir`:
    - Calls `fs.mkdirSync(dir, { recursive: true })`.
    - Calls `createdDirs.add(dir)`.
- Computes `concurrency` as `16`.
- Computes `nextIndex` as `0`.
- Computes `worker` as `async (): Promise<void> => { while (nextIndex < files.length) { const item = files[…`.
- Runs `Array.from({ length: Math.min(concurrency, files.length) },…` concurrently.

*Source: [compose.ts:226–272](../../../../packages/create-vibestack/src/compose.ts#L226-L272)*

### `resolveTemplateDir(packageRoot)`

*Takes `packageRoot: string`; returns `string`.*

- Computes `candidates` as `[ path.join(packageRoot, "template"), path.resolve(packageRoot, "..", "..", "templa…`.
- **For const candidate of candidates:**
  - Returns `candidate` if `fs.existsSync(path.join(candidate, "package.json"))`.
- Throws `Error`.

*Source: [compose.ts:274–285](../../../../packages/create-vibestack/src/compose.ts#L274-L285)*

### `detectTarFlavor()`

*Asynchronously returns `Promise<"bsd" | "gnu" | "other">`.*

- **Tries the following:**
  - Awaits `execFileAsync("tar", ["--version"], { encoding: "utf8" })` (as `{ stdout, stderr }`).
  - Computes `text` as ``${stdout}\n${stderr}``.
  - Returns `"bsd"` if `/bsdtar/i.test(text)`.
  - Returns `"gnu"` if `/GNU tar/i.test(text)`.
  **On failure:**
    - Returns `"other"`.
- Returns `"other"`.

*Source: [compose.ts:287–297](../../../../packages/create-vibestack/src/compose.ts#L287-L297)*

### `extractExampleStream(body, name, targetDir, flavor)`

*Takes `body: ReadableStream<Uint8Array>`, `name: ExampleName`, `targetDir: string`, `flavor: "bsd" | "gnu"`.*

- Computes `args` as `flavor === "bsd" ? ["-xzf", "-", "--strip-components=3", "-C", targetDir, `--includ…`.
- Calls `spawn("tar", args, { stdio: ["pipe", "ignore", "pipe"] })` (as `child`).
- Computes `stderr` as `""`.
- Calls `child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString("utf8"); })`.
- Computes `exitPromise` as `new Promise<number>((resolve, reject) => { child.once("error", reject); child.once(…`.
- Calls `pipeline( Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), child.stdin…` (as `streamPromise`).
- Runs `exitPromise` and `streamPromise` concurrently (as `[status]`).
- Throws `Error` if `status` is not `0`.
- Throws `Error` if `fs.readdirSync(targetDir).length` is `0`.

*Source: [compose.ts:299–326](../../../../packages/create-vibestack/src/compose.ts#L299-L326)*

### `downloadExampleFromGitHub(name, version, targetDir)`

*Takes `name: ExampleName`, `version: string`, `targetDir: string`.*

- Computes `urls` as `[ `https://github.com/lalalune/vibestack/archive/refs/tags/v${version}.tar.gz`, "ht…`.
- Calls `detectTarFlavor()` (as `flavorPromise`).
- Computes `response` as `undefined`.
- **For const url of urls:**
  - Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) })` (as `attempt`).
  - **If** `attempt.ok`:
    - Updates `response = attempt`.
    - Reads `break;`.
  - Awaits `attempt.body?.cancel().catch(() => {})`.
- Throws `Error` if `response` is missing or false.
- Computes `flavor` as `flavorPromise`.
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
  - Calls `listed.stdout.split("\n").find((line) => line.includes(`/examples/${name}/`))` (as `firstEntry`).
  - Throws `Error` if `firstEntry` is missing or false.
  - Computes `archiveRoot` as `firstEntry.split("/", 1)[0]`.
  - Throws `Error` if `archiveRoot` is missing or false.
  - Computes `member` as ``${archiveRoot}/examples/${name}``.
  - Calls `spawnSync("tar", ["-xzf", tarballPath, "--strip-components=3", "-C", targetDir, member]…` (as `extracted`).
  - Throws `Error` if `extracted.status` is not `0`.
  - Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
  **Always afterwards:** calls `fs.rmSync(tmpDir, { recursive: true, force: true })`.

*Source: [compose.ts:328–381](../../../../packages/create-vibestack/src/compose.ts#L328-L381)*

### `populateFromTemplateOrExample(source, packageRoot, pkgVersion, targetDir)`

*Takes `source: ProjectSource`, `packageRoot: string`, `pkgVersion: string`, `targetDir: string`.*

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
  - **For const file of EVERY_PROJECT_FROM_TEMPLATE:**
    - Calls `fs.mkdirSync(path.dirname(path.join(targetDir, file)), { recursive: true })`.
    - Calls `fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file))`.

*Source: [compose.ts:383–407](../../../../packages/create-vibestack/src/compose.ts#L383-L407)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec: string`; returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [compose.ts:409–411](../../../../packages/create-vibestack/src/compose.ts#L409-L411)*

### `requireProjectPackagePath(relative, field)`

*Takes `relative: string`, `field: string`; returns `string`.*

Calls `relative.replaceAll("\\", "/")` (as `normalized`), throws `Error` if `normalized.includes("\0")` or `normalized.startsWith("/")` or `/^[A-Za-z]:/.test(normalized)` or `normalized.split("/").includes("..")`, and returns `relative`.

*Source: [compose.ts:413–419](../../../../packages/create-vibestack/src/compose.ts#L413-L419)*

### `configuredOwnerPackageDirs(config)`

*Takes `config: Record<string, unknown>`; returns `string[]`.*

Returns `[]` if `!isRecord(config.spec)` or `!isRecord(config.spec.owners)`, then returns the result of `Object.values(config.spec.owners).flatMap((owner) => { const dir = typeof owner === "st…`.

*Source: [compose.ts:421–427](../../../../packages/create-vibestack/src/compose.ts#L421-L427)*

### `parseWorkspacePatterns(yamlText)`

*Takes `yamlText: string`; returns `string[]`.*

- Computes `patterns` as `[]`.
- Computes `inPackages` as `false`.
- **For const rawLine of yamlText.split(/\r?\n/):**
  - Calls `rawLine.replace(/#.*$/, "")` (as `line`).
  - **If** `inPackages` is missing or false:
    - Calls `/^packages\s*:(.*)$/.exec(line)` (as `match`).
    - If `match` is missing or false, reads `continue;`.
    - Updates `inPackages = true`.
    - Computes `rest` as `match[1]?.trim() ?? ""`.
    - **If** `rest.startsWith("[")` and `rest.endsWith("]")`:
      - **For const item of rest.slice(1, -1).split(","):**
        - Calls `item.trim().replace(/^['"]|['"]$/g, "")` (as `clean`).
        - If `clean` and `!clean.startsWith("!")`, calls `patterns.push(clean)`.
      - Reads `break;`.
    - Reads `continue;`.
  - If `!line.trim()`, reads `continue;`.
  - If `/^\S/.test(line)`, reads `break;`.
  - Calls `/^\s*-\s*(.+)$/.exec(line)` (as `item`).
  - **If** `item?.[1]`:
    - Calls `item[1].trim().replace(/^['"]|['"]$/g, "")` (as `clean`).
    - If `clean` and `!clean.startsWith("!")`, calls `patterns.push(clean)`.
- Returns the result of `patterns.map((pattern) => requireProjectPackagePath(pattern, "Workspace package pattern…`.

*Source: [compose.ts:429–457](../../../../packages/create-vibestack/src/compose.ts#L429-L457)*

### `discoverWorkspacePackageDirs(targetDir)`

*Takes `targetDir: string`; returns `string[]`.*

- Calls `fs.realpathSync(targetDir)` (as `root`).
- Computes `dirs` as `new Set<string>()`.
- Computes `addManifest` as `(relative: string) => { const manifest = path.resolve(root, relative); if (!fs.exis…`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `workspacePath`).
- **If** `fs.existsSync(workspacePath)`:
  - Calls `parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"))` (as `patterns`).
  - **For const pattern of patterns:**
    - Calls `pattern.replace(/\/+$/, "")` (as `normalized`).
    - Calls `fs.globSync(`${normalized}/package.json`, { cwd: root, exclude: ["**/node_modules/**", …` (as `matched`).
    - **For const relManifest of matched:**
      - Calls `addManifest(relManifest)`.
- Calls `path.join(root, "vibestack.json")` (as `configPath`).
- **If** `fs.existsSync(configPath)`:
  - **For const dir of configuredOwnerPackageDirs(parseJsonObjectFile(co…:**
    - Calls `addManifest(path.join(dir, "package.json"))`.
- Returns the result of `[...dirs].sort()`.

*Source: [compose.ts:459–491](../../../../packages/create-vibestack/src/compose.ts#L459-L491)*

### `preflightDirectoryTarget(sourceDir, targetName, explicitVibestackVersion, pkgVersion)`

*Takes `sourceDir: string`, `targetName: string`, `explicitVibestackVersion: string | undefined`, `pkgVersion: string`; returns `string`.*

- Calls `path.join(sourceDir, "package.json")` (as `pkgPath`).
- Computes `rootPkg` as `fs.existsSync(pkgPath) ? parseJsonObjectFile(pkgPath) : undefined`.
- **For const relDir of discoverWorkspacePackageDirs(sourceDir):**
  - Calls `path.join(sourceDir, relDir, "package.json")` (as `memberPkgPath`).
  - If `fs.existsSync(memberPkgPath)`, calls `parseJsonObjectFile(memberPkgPath)`.
- Calls `path.join(sourceDir, "pnpm-workspace.yaml")` (as `workspacePath`).
- Computes `workspaceYaml` as `fs.existsSync(workspacePath) ? fs.readFileSync(workspacePath, "utf8") : undefined`.
- Returns the result of `resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg…`.

*Source: [compose.ts:493–510](../../../../packages/create-vibestack/src/compose.ts#L493-L510)*

### `preflightExternalKit(staged, specifier, explicitVibestackVersion, pkgVersion)`

*Takes `staged: ReadonlyMap<string, Buffer>`, `specifier: string`, `explicitVibestackVersion: string | undefined`, `pkgVersion: string`; returns `string`.*

- Calls `staged.get("package.json")` (as `pkgBytes`).
- Computes `rootPkg` as `pkgBytes !== undefined ? parseJsonObjectText(`${specifier}:package.json`, pkgBytes.…`.
- Calls `staged.get("vibestack.json")` (as `configBytes`).
- If `configBytes` is present, calls `configuredOwnerPackageDirs(parseJsonObjectText(`${specifier}:vibestack.json`, configByt…`.
- Calls `staged.get("pnpm-workspace.yaml")` (as `workspaceBytes`).
- Calls `workspaceBytes?.toString("utf8")` (as `workspaceYaml`).
- If `workspaceYaml` is present, calls `parseWorkspacePatterns(workspaceYaml)`.
- Returns the result of `resolveTargetVibestackVersion(specifier, explicitVibestackVersion, pkgVersion, rootPkg,…`.

*Source: [compose.ts:512–528](../../../../packages/create-vibestack/src/compose.ts#L512-L528)*

### `rewriteManifest(pkgPath, vibestackVersion, replaceCatalog, projectName?)`

*Takes `pkgPath: string`, `vibestackVersion: string`, `replaceCatalog: boolean`, `projectName: string`.*

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `parseJsonObjectFile(pkgPath)` (as `parsed`).
- Computes `changed` as `false`.
- **If** `projectName` is present and `parsed.name` is not `projectName`:
  - Updates `parsed.name = projectName`.
  - Updates `changed = true`.
- **For const field of ["dependencies", "devDependencies"] as const:**
  - Computes `group` as `parsed[field]`.
  - **If** `isRecord(group)` and `group.vibestack` is a string and `replaceCatalog` or `group.vibestack` is not "catalog:" and `group.vibestack` is not `vibesta…`:
    - Updates `group.vibestack = vibestackVersion`.
    - Updates `changed = true`.
- If `changed`, calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [compose.ts:530–558](../../../../packages/create-vibestack/src/compose.ts#L530-L558)*

### `applyProjectCustomizations(targetDir, projectName, vibestackVersion, mode)`

*Takes `targetDir: string`, `projectName: string`, `vibestackVersion: string`, `mode: ProjectMode | undefined`.*

- Calls `isCatalogAllowedVersion(vibestackVersion)` (as `useCatalog`).
- Calls `path.join(targetDir, "package.json")` (as `rootPkgPath`).
- If `fs.existsSync(rootPkgPath)`, calls `rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName)`.
- **For const relDir of discoverWorkspacePackageDirs(targetDir):**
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

*Takes `dir: string`, `packagePrefix: string`.*

- **For const entry of fs.readdirSync(dir, { withFileTypes: true }):**
  - If `excludedEntry(entry.name)`, reads `continue;`.
  - Calls `path.join(dir, entry.name)` (as `file`).
  - **If** `entry.isDirectory()`:
    - Calls `renderWorkspaceScope(file, packagePrefix)`.
  - **Otherwise:**
    - **If** `entry.isFile()`:
      - Calls `fs.readFileSync(file)` (as `bytes`).
      - If `bytes.includes(TEMPLATE_PACKAGE_PREFIX)` and `!bytes.includes(0)` and `isUtf8(bytes)`, calls `fs.writeFileSync(file, bytes.toString("utf8").replaceAll(TEMPLATE_PACKAGE_PREFIX, packa…`.

*Source: [compose.ts:616–629](../../../../packages/create-vibestack/src/compose.ts#L616-L629)*

### `composeProject(plan, packageRoot, pkgVersion, options?)`

*Takes `plan: ScaffoldPlan`, `packageRoot: string`, `pkgVersion: string`, `options: ComposeProjectOptions`; asynchronously returns `Promise<ComposeResult>`.*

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
  - Computes `effectivePlan` as `resolvedVersion === plan.vibestackVersion ? plan : { ...plan, vibestackVersion: res…`.
  - Calls `applyCapacitorModule(plan.targetDir, effectivePlan)`.
  - Calls `applyAlchemyModule(plan.targetDir, effectivePlan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, effectivePlan)`.
  - Calls `applyWeb3Addons(plan.targetDir, effectivePlan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ resolvedVibestackVersion: resolvedVersion }`.
- **If** `plan.target.kind` is "external":
  - Computes `resolvedVersion` as `plan.vibestackVersion`.
  - Calls `loadExternalTarget(plan.target.specifier, plan.targetDir, { allowExternal: plan.allowEx…` (as `externalKit`).
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
  - Returns `{ externalKit, resolvedVibestackVersion: resolvedVersion }`.
- Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
- Computes `targetName` as `plan.target.name`.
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
    - Computes `_exhaustive` as `targetName`.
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
