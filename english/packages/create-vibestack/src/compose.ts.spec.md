# compose.ts

*Source: [packages/create-vibestack/src/compose.ts](../../../../packages/create-vibestack/src/compose.ts) · TypeScript · rev `ca0c69f87b89`*

## Data Shapes & Contracts

### `ComposeProjectOptions` *(Data Shape)* · [compose.ts:605–609](../../../../packages/create-vibestack/src/compose.ts#L605-L609)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **unpacker** | `LoadExternalTargetOptions["unpacker"]` | optional, read-only |
| **bosInit** | `BosInitRunner` | optional, read-only |

### `ComposeResult` *(Data Shape)* · [compose.ts:611–614](../../../../packages/create-vibestack/src/compose.ts#L611-L614)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **externalKit** | `ExternalKitResult` | optional, read-only |
| **resolvedVibestackVersion** | text | required, read-only |

## Behavior

### `execFileAsync`

Calls `promisify(execFile)`.

*Source: [compose.ts:37](../../../../packages/create-vibestack/src/compose.ts#L37)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [compose.ts:41–43](../../../../packages/create-vibestack/src/compose.ts#L41-L43)*

### `parseJsonText(label, text)`

*Takes `label` (text) and `text` (text).*

- Tries the following:
  - Parses `text` as JSON.
  If `error (error)` occurs:
    - Sets the detail to the error's message when `error instanceof Error`, otherwise `String(error)`.
    - Throws an error.

*Source: [compose.ts:45–52](../../../../packages/create-vibestack/src/compose.ts#L45-L52)*

### `parseJsonFile(filePath)`

*Takes `filePath` (text).*

Delegates to `parseJsonText(filePath, fs.readFileSync(filePath, "utf8"))`.

*Source: [compose.ts:54–56](../../../../packages/create-vibestack/src/compose.ts#L54-L56)*

### `parseJsonObjectFile(filePath)`

*Takes `filePath` (text); returns map from text to any value.*

Calls `parseJsonFile(filePath)`, throws an error (`Invalid JSON in ${filePath}: expected a JSON object.`) if the parsed is not a record, and returns the parsed.

*Source: [compose.ts:58–64](../../../../packages/create-vibestack/src/compose.ts#L58-L64)*

### `parseJsonObjectText(label, text)`

*Takes `label` (text) and `text` (text); returns map from text to any value.*

Calls `parseJsonText(label, text)`, throws an error (`Invalid JSON in ${label}: expected a JSON object.`) if the parsed is not a record, and returns the parsed.

*Source: [compose.ts:66–72](../../../../packages/create-vibestack/src/compose.ts#L66-L72)*

### `isAuthoringRepoPin(spec)`

*Takes `spec` (text); returns yes/no flag.*

Trims whitespace from `spec`, then returns whether `/^(?:file|link|workspace):/i.test(trimmed)` or the trimmed starts with "." or `trimmed.startsWi…`.

*Source: [compose.ts:74–77](../../../../packages/create-vibestack/src/compose.ts#L74-L77)*

### `formatYamlScalar(value)`

*Takes `value` (text); returns text.*

If `/[:\s#"'{}[\],&*?|>!%@`]/.test(value)`, serializes `value` to JSON, then returns the value.

*Source: [compose.ts:79–84](../../../../packages/create-vibestack/src/compose.ts#L79-L84)*

### `unquoteYamlScalar(raw)`

*Takes `raw` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["unquoteYamlScalar"])
    s2["Trims whitespace from raw"]
    s1 --> s2
    s3{"the trimmed is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the trimmed starts with ''?"}
    s3 --> s5
    s6["/^((?:\\./[^\\])*)(?:\s*#.*)?$/.exec(trimme…"]
    s5 -- "Yes" --> s6
    s7{"the trimmed starts with '?"}
    s5 --> s7
    s8["/^'((?:''/[^'])*)'(?:\s*#.*)?$/.exec(trimme…"]
    s7 -- "Yes" --> s8
    s9["Trims whitespace from trimmed.replace(/\s+#.*…"]
    s7 --> s9
    s10(["Return unquoted.length 0 ? unquoted : unde…"])
    s9 --> s10
```

- Trims whitespace from `raw`.
- Returns nothing (`undefined`) if the trimmed is missing.
- When the trimmed starts with '"':
  - Calls `/^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed)`.
  - Returns nothing (`undefined`) if the match is missing.
  - Tries the following:
    - Parses ``"${match[1] ?? ""}"`` as JSON.
    - Returns whether `typeof parsed` is `"string" ? parsed : undefined`.
    On failure:
      - Returns nothing (`undefined`).
- When the trimmed starts with "'":
  - Calls `/^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed)`.
  - Returns nothing (`undefined`) if the match is missing.
  - Delegates to `(match[1] ?? "").replaceAll("''", "'")`.
- Trims whitespace from `trimmed.replace(/\s+#.*$/, "")`.
- Returns whether the unquoted's length exceeds `0 ? unquoted : undefined`.

*Source: [compose.ts:86–106](../../../../packages/create-vibestack/src/compose.ts#L86-L106)*

### `readCatalogVibestackVersion(yamlText)`

*Takes `yamlText` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readCatalogVibestackVersion"])
    s2["Set in catalog"]
    s1 --> s2
    s3["For each line in yamlText.split(/\r?\n/)"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Sets the in catalog to false.
- Walks through each line in `yamlText.split(/\r?\n/)`:
  - When the in catalog is missing:
    - If `/^catalog\s*:\s*(?:#.*)?$/.test(line)`, updates the in catalog to true.
    - Skips to the next iteration.
  - Trims whitespace from `line`.
  - When the trimmed exists or the trimmed starts with "#":
    - If `/^\S/.test(line)`, exits the loop.
    - Calls `/^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line)`.
    - If `match?.[1]` is not undefined, delegates to `unquoteYamlScalar(match[1])`.
- Returns nothing (`undefined`).

*Source: [compose.ts:108–126](../../../../packages/create-vibestack/src/compose.ts#L108-L126)*

### `updateWorkspaceCatalogVibestack(yamlText, vibestackVersion, useCatalog)`

*Takes `yamlText` (text), `vibestackVersion` (text), and `useCatalog` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["updateWorkspaceCatalogVibestack"])
    s2["Splits yamlText on /\r?\n/"]
    s1 --> s2
    s3["/\r?\n$/.test(yamlText)"]
    s2 --> s3
    s4["Set eol"]
    s3 --> s4
    s5{"the has trailing newline exists and lines[l…?"}
    s4 --> s5
    s6["lines.pop()"]
    s5 -- "Yes" --> s6
    s7["Set in catalog"]
    s5 --> s7
    s8["Set out"]
    s7 --> s8
    s9["For each line in lines"]
    s8 --> s9
    s10(["Return out.join(eol) + (hasTrailingNewline…"])
    s9 --> s10
```

- Splits `yamlText` on /\r?\n/.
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
  - Trims whitespace from `line`.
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

*Takes `targetLabel` (text), `pkgJson` (optional map from text to any value), and `workspaceYaml` (optional text); returns optional text.*

```mermaid
flowchart TD
    s1(["extractTargetVibestackPin"])
    s2{"the package JSON is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set raw specs"]
    s2 --> s4
    s5["For each field in [dependencies, devDependenc…"]
    s4 --> s5
    s6{"the raw specs is empty?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set resolved"]
    s6 --> s8
    s9["For each spec in rawSpecs"]
    s8 --> s9
    s10(["Return resolved"])
    s9 --> s10
```

- Returns nothing (`undefined`) if the package JSON is missing.
- Sets the raw specs to an empty list.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - Sets the group to the entry for the field in pkgJson.
  - If the group is a record and the group's vibestack is a string, appends `group.vibestack.trim()` to the raw specs.
- Returns nothing (`undefined`) if the raw specs is empty.
- Sets the resolved to nothing (`undefined`).
- Walks through each spec in the raw specs:
  - Sets the effective to the spec.
  - When the effective is "catalog:":
    - When the workspace yaml is present:
      - Calls `readCatalogVibestackVersion(workspaceYaml)`.
      - If the catalog spec is present, updates the effective to the catalog spec.
  - Throws an error if the effective is authoring repository pin.
  - If the resolved is missing and the effective is non-empty, updates the resolved to the effective.
- Returns the resolved.

*Source: [compose.ts:176–210](../../../../packages/create-vibestack/src/compose.ts#L176-L210)*

### `resolveTargetVibestackVersion(targetLabel, explicitVibestackVersion, defaultVersion, pkgJson, workspaceYaml)`

*Takes `targetLabel` (text), `explicitVibestackVersion` (optional text), `defaultVersion` (text), `pkgJson` (optional map from text to any value), and `workspaceYaml` (optional text); returns text.*

Returns the explicit vibestack version if the explicit vibestack version is present, calls `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`, and returns the target pin (falling back to `releaseTarball("vibestack", defaultVersion)`).

*Source: [compose.ts:212–224](../../../../packages/create-vibestack/src/compose.ts#L212-L224)*

### `copyDirectory(srcDir, destDir, options)`

*Takes `srcDir` (text), `destDir` (text), and `options` (`{ readonly skipLockfile: boolean }`).*

```mermaid
flowchart TD
    s1(["copyDirectory"])
    s2["Set files"]
    s1 --> s2
    s3["Set collect(fromDir, toDir)"]
    s2 --> s3
    s4["collect(srcDir, destDir)"]
    s3 --> s4
    s5["Creates directory destDir"]
    s4 --> s5
    s6["Set created dirs"]
    s5 --> s6
    s7["For each item in files"]
    s6 --> s7
    s8["Set concurrency"]
    s7 --> s8
    s9["Set next index"]
    s8 --> s9
    s10["Set worker()"]
    s9 --> s10
    s11["concurrent"]
    s10 --> s11
```

- Sets the files to an empty list.
- Helper **`collect(fromDir, toDir)`:**
  - Walks through each entry in `fs.readdirSync(fromDir, { withFileTypes: true })`:
    - When `!(excludedEntry(entry.name))`:
      - When `options.skipLockfile` and its name is not "pnpm-lock.yaml":
        - Builds a temporary path alongside the destination.
        - Sets the dest name to ".gitignore" when its name is "_gitignore", otherwise its name.
        - Builds a temporary path alongside the destination.
        - When `entry.isDirectory()`:
          - Calls `collect(srcPath, destPath)`.
        - Otherwise:
          - If `entry.isFile()`, appends `srcPath` and `destPath` to the files.
- Calls `collect(srcDir, destDir)`.
- Creates directory `destDir`.
- Sets the created dirs to `new Set<string>([destDir])`.
- Walks through each item in the files:
  - Gets the parent directory of `item.destPath`.
  - When the created dirs does not contain the directory:
    - Creates directory `dir`.
    - Adds the directory to the created dirs.
- Sets the concurrency to 16.
- Sets the next index to 0.
- Helper **`worker()`:**
  - While the next index is below the files' length:
    - Sets the item to `files[nextIndex++]`.
    - If the item is missing, exits the loop.
    - Awaits `fs.promises.copyFile(item.srcPath, item.destPath, fs.constants.COPYFILE_FICLONE)`.
    - Awaits `fs.promises.stat(item.srcPath)`.
    - If `(mode & 0o111)` is not 0, enforces `item.destPath` permissions on the filesystem's promises.
- Runs `Array.from({ length: Math.min(concurrency, files.length) },…` concurrently.

*Source: [compose.ts:226–272](../../../../packages/create-vibestack/src/compose.ts#L226-L272)*

### `resolveTemplateDir(packageRoot)`

*Takes `packageRoot` (text); returns text.*

- Sets the candidates to `[ path.join(packageRoot, "template"), path.resolve(packageRoot, "..", "..", "templa…`.
- Walks through each candidate in the candidates:
  - Returns the candidate if `fs.existsSync(path.join(candidate, "package.json"))`.
- Throws an error ("Bundled template directory could not be found.").

*Source: [compose.ts:274–285](../../../../packages/create-vibestack/src/compose.ts#L274-L285)*

### `detectTarFlavor()`

*Asynchronously returns "bsd", "gnu", or "other".*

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

*Takes `body` (`ReadableStream<Uint8Array>`), `name` (`ExampleName`), `targetDir` (text), and `flavor` ("bsd" or "gnu").*

- Sets the arguments to whether `flavor === "bsd" ? ["-xzf", "-", "--strip-components=3", "-C", targetDir, `--includ…`.
- Calls `spawn("tar", args, { stdio: ["pipe", "ignore", "pipe"] })`.
- Sets the stderr to "".
- Helper **`child.stderr.on("data")`** — Updates `stderr += chunk.toString("utf8")`.
- Sets the exit promise to `new Promise<number>((resolve, reject) => { child.once("error", reject); child.once(…`.
- Calls `pipeline( Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), child.stdin…`.
- Runs `exitPromise` and `streamPromise` concurrently.
- Throws an error (`Failed to extract example "${name}": ${stderr.trim()}`) if the status is not 0.
- Throws an error (`Example "${name}" was not found in the downloaded archive.`) if `fs.readdirSync(targetDir).length` is 0.

*Source: [compose.ts:299–326](../../../../packages/create-vibestack/src/compose.ts#L299-L326)*

### `downloadExampleFromGitHub(name, version, targetDir)`

*Takes `name` (`ExampleName`), `version` (text), and `targetDir` (text).*

```mermaid
flowchart TD
    s1(["downloadExampleFromGitHub"])
    s2["Set urls"]
    s1 --> s2
    s3["detectTarFlavor()"]
    s2 --> s3
    s4["Set response"]
    s3 --> s4
    s5["For each url in urls"]
    s4 --> s5
    s6{"the response is missing?"}
    s5 --> s6
    s7["Fail: an error (Failed to download example …"]
    s6 -- "Yes" --> s7
    s8["Set flavor"]
    s6 --> s8
    s9{"the flavor is not other and response.body?"}
    s8 --> s9
    s10["extractExampleStream(response.body, name, t…"]
    s9 -- "Yes" --> s10
    s11["Buffer.from(await response.arrayBuffer())"]
    s9 --> s11
    s12["fs.mkdtempSync(path.join(os.tmpdir(), create-…"]
    s11 --> s12
    s13["Builds path from tmpDir / vibestack.tar.gz"]
    s12 --> s13
    s14["Guaranteed cleanup block"]
    s13 --> s14
```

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
- Builds a temporary path alongside the destination.
- Runs with guaranteed cleanup:
  - Writes file `tarballPath`.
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

*Takes `source` (`ProjectSource`), `packageRoot` (text), `pkgVersion` (text), and `targetDir` (text).*

```mermaid
flowchart TD
    s1(["populateFromTemplateOrExample"])
    s2["resolveTemplateDir(packageRoot)"]
    s1 --> s2
    s3{"the source is a template?"}
    s2 --> s3
    s4["copyDirectory(templateDir, targetDir, { ski…"]
    s3 -- "Yes" --> s4
    s5["Resolves path from packageRoot / .. / .. / ex…"]
    s3 --> s5
    s6["Checks whether any item in TARGET_MANIFEST_FI…"]
    s5 --> s6
    s7{"the has local manifest exists?"}
    s6 --> s7
    s8["copyDirectory(localExampleDir, targetDir, {…"]
    s7 -- "Yes" --> s8
    s9{"fs.existsSync(path.join(targetDir, package.…?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
```

- Calls `resolveTemplateDir(packageRoot)`.
- When the source is a template:
  - Awaits `copyDirectory(templateDir, targetDir, { skipLockfile: false })`.
  - Returns.
- Resolves path from `packageRoot` / `".."` / `".."` / `"examples"` / `source.name`.
- Checks whether any item in the target manifest files (`TARGET_MANIFEST_FILES`) satisfies `fs.existsSync(path.join(localExampleDir, file))`.
- When the has local manifest exists:
  - Awaits `copyDirectory(localExampleDir, targetDir, { skipLockfile: true })`.
- Otherwise:
  - Awaits `downloadExampleFromGitHub(source.name, pkgVersion, targetDir)`.
- When `fs.existsSync(path.join(targetDir, "package.json"))`:
  - Walks through each file in the every project from template (`EVERY_PROJECT_FROM_TEMPLATE`):
    - Creates directory `path.dirname(path.join(targetDir, file))`.
    - Calls `fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file))`.

*Source: [compose.ts:383–407](../../../../packages/create-vibestack/src/compose.ts#L383-L407)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec` (text); returns yes/no flag.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [compose.ts:409–411](../../../../packages/create-vibestack/src/compose.ts#L409-L411)*

### `requireProjectPackagePath(relative, field)`

*Takes `relative` (text) and `field` (text); returns text.*

Calls `relative.replaceAll("\\", "/")`, throws an error if `normalized.includes("\0")` or the normalized starts with "/" or `/^[A-Za-z]:/.test(normalized)` or `normalized.split("/").includes("..")`, and returns the relative.

*Source: [compose.ts:413–419](../../../../packages/create-vibestack/src/compose.ts#L413-L419)*

### `configuredOwnerPackageDirs(config)`

*Takes `config` (map from text to any value); returns list of text.*

Returns an empty list if the config's spec is not a record or the config's spec owners is not a record, then delegates to `Object.values(config.spec.owners).flatMap((owner) => { const dir = typeof owner === "st…`.

*Source: [compose.ts:421–427](../../../../packages/create-vibestack/src/compose.ts#L421-L427)*

### `parseWorkspacePatterns(yamlText)`

*Takes `yamlText` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["parseWorkspacePatterns"])
    s2["Set patterns"]
    s1 --> s2
    s3["Set in packages"]
    s2 --> s3
    s4["For each rawLine in yamlText.split(/\r?\n/)"]
    s3 --> s4
    s5["Maps each item of patterns ((pattern) = requi…"]
    s4 --> s5
```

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
- Transforms each item of the patterns.

*Source: [compose.ts:429–457](../../../../packages/create-vibestack/src/compose.ts#L429-L457)*

### `discoverWorkspacePackageDirs(targetDir)`

*Takes `targetDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverWorkspacePackageDirs"])
    s2["fs.realpathSync(targetDir)"]
    s1 --> s2
    s3["Set dirs"]
    s2 --> s3
    s4["Set addManifest(relative)"]
    s3 --> s4
    s5["Builds path from root / pnpm-workspace.yaml"]
    s4 --> s5
    s6{"fs.existsSync(workspacePath)?"}
    s5 --> s6
    s7["parseWorkspacePatterns(fs.readFileSync(work…"]
    s6 -- "Yes" --> s7
    s8["Builds path from root / vibestack.json"]
    s6 --> s8
    s9{"fs.existsSync(configPath)?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["Sorts [...dirs]"]
    s9 --> s11
```

- Calls `fs.realpathSync(targetDir)`.
- Sets the dirs to `new Set<string>()`.
- Helper **`addManifest(relative)`:**
  - Resolves path from `root` / `relative`.
  - Returns if `!fs.existsSync(manifest)`.
  - Computes relative path from `root` to `fs.realpathSync(manifest)`.
  - Calls `requireProjectPackagePath(resolved, "Workspace package")`.
  - Gets the parent directory of `relative`.
  - If the directory is not ".", adds the directory to the dirs.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(workspacePath)`:
  - Calls `parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"))`.
  - Walks through each pattern in the patterns:
    - Strips trailing slashes from the pattern.
    - Calls `fs.globSync(`${normalized}/package.json`, { cwd: root, exclude: ["**/node_modules/**", …`.
    - Walks through each direction manifest in the matched:
      - Calls `addManifest(relManifest)`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(configPath)`:
  - Walks through each directory in `configuredOwnerPackageDirs(parseJsonObjectFile(configPath))`:
    - Calls `addManifest(path.join(dir, "package.json"))`.
- Sorts `[...dirs]`.

*Source: [compose.ts:459–491](../../../../packages/create-vibestack/src/compose.ts#L459-L491)*

### `preflightDirectoryTarget(sourceDir, targetName, explicitVibestackVersion, pkgVersion)`

*Takes `sourceDir` (text), `targetName` (text), `explicitVibestackVersion` (optional text), and `pkgVersion` (text); returns text.*

- Builds a temporary path alongside the destination.
- Sets the root package to `parseJsonObjectFile(pkgPath)` when `fs.existsSync(pkgPath)`, otherwise nothing (`undefined`).
- Walks through each direction directory in `discoverWorkspacePackageDirs(sourceDir)`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(memberPkgPath)`, calls `parseJsonObjectFile(memberPkgPath)`.
- Builds a temporary path alongside the destination.
- Sets the workspace yaml to `fs.readFileSync(workspacePath, "utf8")` when `fs.existsSync(workspacePath)`, otherwise nothing (`undefined`).
- Delegates to `resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg…`.

*Source: [compose.ts:493–510](../../../../packages/create-vibestack/src/compose.ts#L493-L510)*

### `preflightExternalKit(staged, specifier, explicitVibestackVersion, pkgVersion)`

*Takes `staged` (`ReadonlyMap<string, Buffer>`), `specifier` (text), `explicitVibestackVersion` (optional text), and `pkgVersion` (text); returns text.*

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

*Takes `pkgPath` (text), `vibestackVersion` (text), `replaceCatalog` (yes/no flag), and optional `projectName` (text).*

```mermaid
flowchart TD
    s1(["rewriteManifest"])
    s2{"!fs.existsSync(pkgPath)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["parseJsonObjectFile(pkgPath)"]
    s2 --> s4
    s5["Set changed"]
    s4 --> s5
    s6{"the project name is set and the parsed's na…?"}
    s5 --> s6
    s7["parsed.name = projectName"]
    s6 -- "Yes" --> s7
    s8["For each field in [dependencies, devDependenc…"]
    s6 --> s8
    s9{"the changed exists?"}
    s8 --> s9
    s10["Writes file pkgPath"]
    s9 -- "Yes" --> s10
```

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `parseJsonObjectFile(pkgPath)`.
- Sets the changed to false.
- When the project name is set and the parsed's name is not the project name:
  - Updates `parsed.name = projectName`.
  - Updates the changed to true.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - Sets the group to the entry for the field in parsed.
  - When the group is a record and the group's vibestack is a string and the replace catalog exists or the group's vibestack is not "catalog:" and the group's vibestack is not `vibesta…`:
    - Updates `group.vibestack = vibestackVersion`.
    - Updates the changed to true.
- If the changed exists, writes file `pkgPath`.

*Source: [compose.ts:530–558](../../../../packages/create-vibestack/src/compose.ts#L530-L558)*

### `applyProjectCustomizations(targetDir, projectName, vibestackVersion, mode)`

*Takes `targetDir` (text), `projectName` (text), `vibestackVersion` (text), and `mode` (optional `ProjectMode`).*

```mermaid
flowchart TD
    s1(["applyProjectCustomizations"])
    s2["isCatalogAllowedVersion(vibestackVersion)"]
    s1 --> s2
    s3["Builds path from targetDir / package.json"]
    s2 --> s3
    s4{"fs.existsSync(rootPkgPath)?"}
    s3 --> s4
    s5["rewriteManifest(rootPkgPath, vibestackVersi…"]
    s4 -- "Yes" --> s5
    s6["For each relDir in discoverWorkspacePackageDi…"]
    s4 --> s6
    s7["Builds path from targetDir / pnpm-workspace.y…"]
    s6 --> s7
    s8{"fs.existsSync(workspacePath)?"}
    s7 --> s8
    s9["Reads file workspacePath"]
    s8 -- "Yes" --> s9
    s10["Builds path from targetDir / README.md"]
    s8 --> s10
    s11{"fs.existsSync(readmePath)?"}
    s10 --> s11
    s12["Reads file readmePath"]
    s11 -- "Yes" --> s12
    s13{"the mode is present?"}
    s11 --> s13
    s14["Builds path from targetDir / vibestack.json"]
    s13 -- "Yes" --> s14
```

- Calls `isCatalogAllowedVersion(vibestackVersion)`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(rootPkgPath)`, calls `rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName)`.
- Walks through each direction directory in `discoverWorkspacePackageDirs(targetDir)`:
  - Calls `rewriteManifest(path.join(targetDir, relDir, "package.json"), vibestackVersion, !useCat…`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(workspacePath)`:
  - Reads file `workspacePath`.
  - Calls `updateWorkspaceCatalogVibestack(current, vibestackVersion, useCatalog)`.
  - If the updated is not the current, writes file `workspacePath`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(readmePath)`:
  - Reads file `readmePath`.
  - Calls `current.replaceAll("my-vibestack-app", projectName)`.
  - If the updated is not the current, writes file `readmePath`.
- When the mode is present:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(configPath)`:
    - Calls `parseJsonObjectFile(configPath)`.
    - Writes file `configPath`.
  - Otherwise:
    - Writes file `configPath`.

*Source: [compose.ts:560–603](../../../../packages/create-vibestack/src/compose.ts#L560-L603)*

### `renderWorkspaceScope(dir, packagePrefix)`

*Takes `dir` (text) and `packagePrefix` (text).*

- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - When `!(excludedEntry(entry.name))`:
    - Builds a temporary path alongside the destination.
    - When `entry.isDirectory()`:
      - Calls `renderWorkspaceScope(file, packagePrefix)`.
    - Otherwise:
      - When `entry.isFile()`:
        - Reads file `file`.
        - If `bytes.includes(TEMPLATE_PACKAGE_PREFIX)` and `!bytes.includes(0)` and the bytes is an UTF-8, writes file `file`.

*Source: [compose.ts:616–629](../../../../packages/create-vibestack/src/compose.ts#L616-L629)*

### `composeProject(plan, packageRoot, pkgVersion, options?)`

*Takes `plan` (`ScaffoldPlan`), `packageRoot` (text), `pkgVersion` (text), and optional `options` (`ComposeProjectOptions`); asynchronously returns `ComposeResult`.*

```mermaid
flowchart TD
    s1(["composeProject"])
    s2{"the plan's source kind is example?"}
    s1 --> s2
    s3["Creates directory plan.targetDir"]
    s2 -- "Yes" --> s3
    s4{"the plan's target kind is directory?"}
    s2 --> s4
    s5["preflightDirectoryTarget( plan.target.dir, …"]
    s4 -- "Yes" --> s5
    s6{"the plan's target kind is external?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Creates directory plan.targetDir"]
    s6 --> s8
    s9["Set target name"]
    s8 --> s9
    s10["match"]
    s9 --> s10
    s11["applyCapacitorModule(plan.targetDir, plan)"]
    s10 --> s11
    s12["applyAlchemyModule(plan.targetDir, plan)"]
    s11 --> s12
    s13["applyDesignSystemModule(plan.targetDir, plan)"]
    s12 --> s13
    s14["applyWeb3Addons(plan.targetDir, plan)"]
    s13 --> s14
    s15["workspacePackagePrefix(plan)"]
    s14 --> s15
    s16{"the target name is standard and the package…?"}
    s15 --> s16
    s17["renderWorkspaceScope(plan.targetDir, packag…"]
    s16 -- "Yes" --> s17
    s18["applyProjectCustomizations(plan.targetDir, pl…"]
    s16 --> s18
    s19(["Return { resolvedVibestackVersion: plan.vi…"])
    s18 --> s19
```

- When the plan's source kind is "example":
  - Creates directory `plan.targetDir`.
  - Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
  - If `!fs.existsSync(path.join(plan.targetDir, "package.json"))`, calls `writeFiles(plan.targetDir, { ".github/workflows/check.yml": baseCheckWorkflow({ node: f…`.
  - Calls `applyCapacitorModule(plan.targetDir, plan)`.
  - Calls `applyAlchemyModule(plan.targetDir, plan)`.
  - Calls `applyDesignSystemModule(plan.targetDir, plan)`.
  - Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
  - Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.
- When the plan's target kind is "directory":
  - Calls `preflightDirectoryTarget( plan.target.dir, plan.target.name, plan.explicitVibestackVers…`.
  - Creates directory `plan.targetDir`.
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
- Creates directory `plan.targetDir`.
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
