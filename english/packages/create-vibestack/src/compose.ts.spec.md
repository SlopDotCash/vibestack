# Module Specification: `compose.ts`

- **Source:** `packages/create-vibestack/src/compose.ts` (TypeScript, rev `ca0c69f87b89`)
- **Coverage:** 33 explained · 0 partial · 0 opaque (33 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ComposeProjectOptions` | readonly `unpacker?: LoadExternalTargetOptions["unpacker"]`, readonly `bosInit?: BosInitRunner` | `compose.ts:L605-L609` |
| export interface | `ComposeResult` | readonly `externalKit?: ExternalKitResult`, readonly `resolvedVibestackVersion: string` | `compose.ts:L611-L614` |

## Behaviors

### `execFileAsync` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `execFileAsync`: Calls `promisify(execFile)`.

<details>
<summary>Details & Provenance (`compose.ts:L37`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/src/compose.ts:37-37` (offsets `1606..1648`, hash `4b3b772732d0`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`compose.ts:L41-L43`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/compose.ts:41-43` (offsets `1739..1889`, hash `63fadc97fdd5`)

</details>

### `parseJsonText` (exported function)

- **Inputs:** `label: string`, `text: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(text)`.
   **On failure** (`error (error)`):
      1. Sets `detail` to `error instanceof Error ? error.message : String(error)`.
      2. **Throws** `new Error(`Invalid JSON in ${label}: ${detail}`, { cause: error })`.

<details>
<summary>Details & Provenance (`compose.ts:L45-L52`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/create-vibestack/src/compose.ts:45-52` (offsets `1891..2176`, hash `33ff47f31473`)

</details>

### `parseJsonFile` (exported function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Returns result of: Calls `parseJsonText(filePath, fs.readFileSync(filePath, "utf8"))`.

<details>
<summary>Details & Provenance (`compose.ts:L54-L56`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/create-vibestack/src/compose.ts:54-56` (offsets `2178..2307`, hash `65372ccfdd83`)

</details>

### `parseJsonObjectFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseJsonFile(filePath)`.
2. **If** `!isRecord(parsed)`:
   1. **Throws** `new Error(`Invalid JSON in ${filePath}: expected a JSON object.`)`.
3. Returns `parsed`.

<details>
<summary>Details & Provenance (`compose.ts:L58-L64`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/create-vibestack/src/compose.ts:58-64` (offsets `2309..2551`, hash `e907dc05217f`)

</details>

### `parseJsonObjectText` (function)

- **Inputs:** `label: string`, `text: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseJsonText(label, text)`.
2. **If** `!isRecord(parsed)`:
   1. **Throws** `new Error(`Invalid JSON in ${label}: expected a JSON object.`)`.
3. Returns `parsed`.

<details>
<summary>Details & Provenance (`compose.ts:L66-L72`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/create-vibestack/src/compose.ts:66-72` (offsets `2553..2806`, hash `b8f1be297ac5`)

</details>

### `isAuthoringRepoPin` (exported function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `trimmed`: Calls `spec.trim()`.
2. Returns `/^(?:file|link|workspace):/i.test(trimmed) || trimmed.startsWith(".") || trimmed.startsWi…`.

<details>
<summary>Details & Provenance (`compose.ts:L74-L77`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/compose.ts:74-77` (offsets `2808..3007`, hash `6959e4237881`)

</details>

### `formatYamlScalar` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `/[:\s#"'{}[\],&*?|>!%@`]/.test(value)`:
   1. Returns result of: Calls `JSON.stringify(value)`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`compose.ts:L79-L84`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:79-84` (offsets `3009..3162`, hash `847694e30ace`)

</details>

### `unquoteYamlScalar` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim()`.
2. **If** `!trimmed`:
   1. Returns `undefined`.
3. **If** `trimmed.startsWith('"')`:
   1. Stores as `match`: Calls `/^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed)`.
   2. **If** `!match`:
      1. Returns `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(`"${match[1] ?? ""}"`)`.
      2. Returns `typeof parsed === "string" ? parsed : undefined`.
      **On failure** (`any exception`):
         1. Returns `undefined`.
4. **If** `trimmed.startsWith("'")`:
   1. Stores as `match`: Calls `/^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed)`.
   2. **If** `!match`:
      1. Returns `undefined`.
   3. Returns result of: Calls `(match[1] ?? "").replaceAll("''", "'")`.
5. Stores as `unquoted`: Calls `trimmed.replace(/\s+#.*$/, "").trim()`.
6. Returns `unquoted.length > 0 ? unquoted : undefined`.

<details>
<summary>Details & Provenance (`compose.ts:L86-L106`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/create-vibestack/src/compose.ts:86-106` (offsets `3164..3909`, hash `77c2bfc3ad4d`)

</details>

### `readCatalogVibestackVersion` (exported function)

- **Inputs:** `yamlText: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `inCatalog` to `false`.
2. **Loops (for-of)** over `const line of yamlText.split(/\r?\n/)`:
   1. **If** `!inCatalog`:
      1. **If** `/^catalog\s*:\s*(?:#.*)?$/.test(line)`:
         1. Mutates state: inCatalog = true.
      2. **[Opaque expression]** `continue;` (`compose.ts:L115`).
   2. Stores as `trimmed`: Calls `line.trim()`.
   3. **If** `!trimmed || trimmed.startsWith("#")`:
      1. **[Opaque expression]** `continue;` (`compose.ts:L118`).
   4. **If** `/^\S/.test(line)`:
      1. **[Opaque expression]** `break;` (`compose.ts:L119`).
   5. Stores as `match`: Calls `/^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line)`.
   6. **If** `match?.[1] !== undefined`:
      1. Returns result of: Calls `unquoteYamlScalar(match[1])`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`compose.ts:L108-L126`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/create-vibestack/src/compose.ts:108-126` (offsets `3911..4513`, hash `a3632f0ca867`)

</details>

### `updateWorkspaceCatalogVibestack` (function)

- **Inputs:** `yamlText: string`, `vibestackVersion: string`, `useCatalog: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `lines`: Calls `yamlText.split(/\r?\n/)`.
2. Stores as `hasTrailingNewline`: Calls `/\r?\n$/.test(yamlText)`.
3. Sets `eol` to `yamlText.includes("\r\n") ? "\r\n" : "\n"`.
4. **If** `hasTrailingNewline && lines[lines.length - 1] === ""`:
   1. Calls `lines.pop()`.
5. Sets `inCatalog` to `false`.
6. Sets `out` to `[]`.
7. **Loops (for-of)** over `const line of lines`:
   1. **If** `!inCatalog`:
      1. **If** `/^catalog\s*:\s*(?:#.*)?$/.test(line)`:
         1. Mutates state: inCatalog = true.
      2. Calls `out.push(line)`.
      3. **[Opaque expression]** `continue;` (`compose.ts:L147`).
   2. Stores as `trimmed`: Calls `line.trim()`.
   3. **If** `!trimmed || trimmed.startsWith("#")`:
      1. Calls `out.push(line)`.
      2. **[Opaque expression]** `continue;` (`compose.ts:L152`).
   4. **If** `/^\S/.test(line)`:
      1. Mutates state: inCatalog = false.
      2. Calls `out.push(line)`.
      3. **[Opaque expression]** `continue;` (`compose.ts:L157`).
   5. Stores as `match`: Calls `/^(\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*)(.+)$/.exec(line)`.
   6. **If** `match?.[1] !== undefined && match[2] !== undefined`:
      1. **If** `!useCatalog`:
         1. **[Opaque expression]** `continue;` (`compose.ts:L162`).
      2. **If** `unquoteYamlScalar(match[2]) === vibestackVersion`:
         1. Calls `out.push(line)`.
         **Otherwise:**
            1. Calls `out.push(`${match[1]}${formatYamlScalar(vibestackVersion)}`)`.
      3. **[Opaque expression]** `continue;` (`compose.ts:L169`).
   7. Calls `out.push(line)`.
8. Returns `out.join(eol) + (hasTrailingNewline ? eol : "")`.

<details>
<summary>Details & Provenance (`compose.ts:L128-L174`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:128-174` (offsets `4515..5815`, hash `9626c20c60fa`)

</details>

### `extractTargetVibestackPin` (function)

- **Inputs:** `targetLabel: string`, `pkgJson: Record<string, unknown> | undefined`, `workspaceYaml: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!pkgJson`:
   1. Returns `undefined`.
2. Sets `rawSpecs` to `[]`.
3. **Loops (for-of)** over `const field of ["dependencies", "devDependencies"] as const`:
   1. Sets `group` to `pkgJson[field]`.
   2. **If** `isRecord(group) && typeof group.vibestack === "string"`:
      1. Calls `rawSpecs.push(group.vibestack.trim())`.
4. **If** `rawSpecs.length === 0`:
   1. Returns `undefined`.
5. Sets `resolved` to `undefined`.
6. **Loops (for-of)** over `const spec of rawSpecs`:
   1. Sets `effective` to `spec`.
   2. **If** `effective === "catalog:"`:
      1. **If** `workspaceYaml === undefined`:
         1. **[Opaque expression]** `continue;` (`compose.ts:L195`).
      2. Stores as `catalogSpec`: Calls `readCatalogVibestackVersion(workspaceYaml)`.
      3. **If** `catalogSpec === undefined`:
         1. **[Opaque expression]** `continue;` (`compose.ts:L197`).
      4. Mutates state: effective = catalogSpec.
   3. **If** `isAuthoringRepoPin(effective)`:
      1. **Throws** `new Error( `Target "${targetLabel}" pins vibestack to an authoring-repo-only sp…`.
   4. **If** `resolved === undefined && effective.length > 0`:
      1. Mutates state: resolved = effective.
7. Returns `resolved`.

<details>
<summary>Details & Provenance (`compose.ts:L176-L210`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/create-vibestack/src/compose.ts:176-210` (offsets `5817..7060`, hash `c80215da5a46`)

</details>

### `resolveTargetVibestackVersion` (exported function)

- **Inputs:** `targetLabel: string`, `explicitVibestackVersion: string | undefined`, `defaultVersion: string`, `pkgJson: Record<string, unknown> | undefined`, `workspaceYaml: string | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `explicitVibestackVersion !== undefined`:
   1. Returns `explicitVibestackVersion`.
2. Stores as `targetPin`: Calls `extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml)`.
3. Returns `targetPin ?? releaseTarball("vibestack", defaultVersion)`.

<details>
<summary>Details & Provenance (`compose.ts:L212-L224`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:212-224` (offsets `7062..7544`, hash `1e9879d3d7bc`)

</details>

### `copyDirectory` (exported function)

- **Inputs:** `srcDir: string`, `destDir: string`, `options: { readonly skipLockfile: boolean }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `files` to `[]`.
2. Sets `collect` to `(fromDir: string, toDir: string): void => { for (const entry of fs.readdirSync(from…`.
3. Calls `collect(srcDir, destDir)`.
4. Calls `fs.mkdirSync(destDir, { recursive: true })`.
5. Sets `createdDirs` to `new Set<string>([destDir])`.
6. **Loops (for-of)** over `const item of files`:
   1. Stores as `dir`: Calls `path.dirname(item.destPath)`.
   2. **If** `!createdDirs.has(dir)`:
      1. Calls `fs.mkdirSync(dir, { recursive: true })`.
      2. Calls `createdDirs.add(dir)`.
7. Sets `concurrency` to `16`.
8. Sets `nextIndex` to `0`.
9. Sets `worker` to `async (): Promise<void> => { while (nextIndex < files.length) { const item = files[…`.
10. **Runs concurrently**: `Array.from({ length: Math.min(concurrency, files.length) },…`

<details>
<summary>Details & Provenance (`compose.ts:L226-L272`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/compose.ts:226-272` (offsets `7546..9252`, hash `c907ee943394`)

</details>

### `resolveTemplateDir` (function)

- **Inputs:** `packageRoot: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `candidates` to `[ path.join(packageRoot, "template"), path.resolve(packageRoot, "..", "..", "templa…`.
2. **Loops (for-of)** over `const candidate of candidates`:
   1. **If** `fs.existsSync(path.join(candidate, "package.json"))`:
      1. Returns `candidate`.
3. **Throws** `new Error("Bundled template directory could not be found.")`.

<details>
<summary>Details & Provenance (`compose.ts:L274-L285`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:274-285` (offsets `9254..9643`, hash `d333b63c63c3`)

</details>

### `detectTarFlavor` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<"bsd" | "gnu" | "other">`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `{ stdout, stderr }`: Awaits `execFileAsync("tar", ["--version"], { encoding: "utf8" })`.
   2. Sets `text` to ``${stdout}\n${stderr}``.
   3. **If** `/bsdtar/i.test(text)`:
      1. Returns `"bsd"`.
   4. **If** `/GNU tar/i.test(text)`:
      1. Returns `"gnu"`.
   **On failure** (`any exception`):
      1. Returns `"other"`.
2. Returns `"other"`.

<details>
<summary>Details & Provenance (`compose.ts:L287-L297`, status: explained)</summary>

- Raw return type: `Promise<"bsd" | "gnu" | "other">`
- Source span: `packages/create-vibestack/src/compose.ts:287-297` (offsets `9645..10003`, hash `c83b0b3e834e`)

</details>

### `extractExampleStream` (function)

- **Inputs:** `body: ReadableStream<Uint8Array>`, `name: ExampleName`, `targetDir: string`, `flavor: "bsd" | "gnu"`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `args` to `flavor === "bsd" ? ["-xzf", "-", "--strip-components=3", "-C", targetDir, `--includ…`.
2. Stores as `child`: Calls `spawn("tar", args, { stdio: ["pipe", "ignore", "pipe"] })`.
3. Sets `stderr` to `""`.
4. Calls `child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString("utf8"); })`.
5. Sets `exitPromise` to `new Promise<number>((resolve, reject) => { child.once("error", reject); child.once(…`.
6. Stores as `streamPromise`: Calls `pipeline( Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), child.stdin…`.
7. Stores as `[status]`: **Runs concurrently**: `exitPromise`, `streamPromise`
8. **If** `status !== 0`:
   1. **Throws** `new Error(`Failed to extract example "${name}": ${stderr.trim()}`)`.
9. **If** `fs.readdirSync(targetDir).length === 0`:
   1. **Throws** `new Error(`Example "${name}" was not found in the downloaded archive.`)`.

<details>
<summary>Details & Provenance (`compose.ts:L299-L326`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/compose.ts:299-326` (offsets `10005..11202`, hash `48f50ec4742b`)

</details>

### `downloadExampleFromGitHub` (function)

- **Inputs:** `name: ExampleName`, `version: string`, `targetDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `urls` to `[ `https://github.com/lalalune/vibestack/archive/refs/tags/v${version}.tar.gz`, "ht…`.
2. Stores as `flavorPromise`: Calls `detectTarFlavor()`.
3. Sets `response` to `undefined`.
4. **Loops (for-of)** over `const url of urls`:
   1. Stores as `attempt`: Awaits `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) })`.
   2. **If** `attempt.ok`:
      1. Mutates state: response = attempt.
      2. **[Opaque expression]** `break;` (`compose.ts:L339`).
   3. Awaits `attempt.body?.cancel().catch(() => {})`.
5. **If** `!response`:
   1. **Throws** `new Error(`Failed to download example "${name}" from GitHub.`)`.
6. Sets `flavor` to `flavorPromise`.
7. **If** `flavor !== "other" && response.body`:
   1. Awaits `extractExampleStream(response.body, name, targetDir, flavor)`.
   2. Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
   3. Returns `void`.
8. Stores as `archiveBytes`: Calls `Buffer.from(await response.arrayBuffer())`.
9. Stores as `tmpDir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-"))`.
10. Stores as `tarballPath`: Calls `path.join(tmpDir, "vibestack.tar.gz")`.
11. **Ensures cleanup afterwards** around:
   1. Calls `fs.writeFileSync(tarballPath, archiveBytes)`.
   2. Stores as `listed`: Calls `spawnSync("tar", ["-tzf", tarballPath], { encoding: "utf8" })`.
   3. **If** `listed.status !== 0`:
      1. **Throws** `new Error(`Failed to read downloaded archive: ${listed.stderr.trim()}`)`.
   4. Stores as `firstEntry`: Calls `listed.stdout.split("\n").find((line) => line.includes(`/examples/${name}/`))`.
   5. **If** `!firstEntry`:
      1. **Throws** `new Error(`Example "${name}" was not found in the downloaded archive.`)`.
   6. Sets `archiveRoot` to `firstEntry.split("/", 1)[0]`.
   7. **If** `!archiveRoot`:
      1. **Throws** `new Error(`Unexpected archive layout for example "${name}".`)`.
   8. Sets `member` to ``${archiveRoot}/examples/${name}``.
   9. Stores as `extracted`: Calls `spawnSync("tar", ["-xzf", tarballPath, "--strip-components=3", "-C", targetDir, member]…`.
   10. **If** `extracted.status !== 0`:
      1. **Throws** `new Error(`Failed to extract example "${name}": ${extracted.stderr.trim()}`)`.
   11. Calls `fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true })`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(tmpDir, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`compose.ts:L328-L381`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/compose.ts:328-381` (offsets `11204..13484`, hash `47b3f1a8e2e9`)

</details>

### `populateFromTemplateOrExample` (function)

- **Inputs:** `source: ProjectSource`, `packageRoot: string`, `pkgVersion: string`, `targetDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `templateDir`: Calls `resolveTemplateDir(packageRoot)`.
2. **If** `source.kind === "template"`:
   1. Awaits `copyDirectory(templateDir, targetDir, { skipLockfile: false })`.
   2. Returns `void`.
3. Stores as `localExampleDir`: Calls `path.resolve(packageRoot, "..", "..", "examples", source.name)`.
4. Stores as `hasLocalManifest`: Calls `TARGET_MANIFEST_FILES.some((file) => fs.existsSync(path.join(localExampleDir, file)))`.
5. **If** `hasLocalManifest`:
   1. Awaits `copyDirectory(localExampleDir, targetDir, { skipLockfile: true })`.
   **Otherwise:**
      1. Awaits `downloadExampleFromGitHub(source.name, pkgVersion, targetDir)`.
6. **If** `fs.existsSync(path.join(targetDir, "package.json"))`:
   1. **Loops (for-of)** over `const file of EVERY_PROJECT_FROM_TEMPLATE`:
      1. Calls `fs.mkdirSync(path.dirname(path.join(targetDir, file)), { recursive: true })`.
      2. Calls `fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file))`.

<details>
<summary>Details & Provenance (`compose.ts:L383-L407`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/compose.ts:383-407` (offsets `13486..14508`, hash `692eb7d25f9d`)

</details>

### `isCatalogAllowedVersion` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

<details>
<summary>Details & Provenance (`compose.ts:L409-L411`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/compose.ts:409-411` (offsets `14510..14649`, hash `79869496c5de`)

</details>

### `requireProjectPackagePath` (function)

- **Inputs:** `relative: string`, `field: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `normalized`: Calls `relative.replaceAll("\\", "/")`.
2. **If** `normalized.includes("\0") || normalized.startsWith("/") || /^[A-Za-z]:/.test(no…`:
   1. **Throws** `new Error(`${field} must stay within the project directory: ${JSON.stringify(re…`.
3. Returns `relative`.

<details>
<summary>Details & Provenance (`compose.ts:L413-L419`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:413-419` (offsets `14651..15045`, hash `994116f3806b`)

</details>

### `configuredOwnerPackageDirs` (function)

- **Inputs:** `config: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!isRecord(config.spec) || !isRecord(config.spec.owners)`:
   1. Returns `[]`.
2. Returns result of: Calls `Object.values(config.spec.owners).flatMap((owner) => { const dir = typeof owner === "st…`.

<details>
<summary>Details & Provenance (`compose.ts:L421-L427`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/compose.ts:421-427` (offsets `15047..15474`, hash `47423976fb6e`)

</details>

### `parseWorkspacePatterns` (function)

- **Inputs:** `yamlText: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `patterns` to `[]`.
2. Sets `inPackages` to `false`.
3. **Loops (for-of)** over `const rawLine of yamlText.split(/\r?\n/)`:
   1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "")`.
   2. **If** `!inPackages`:
      1. Stores as `match`: Calls `/^packages\s*:(.*)$/.exec(line)`.
      2. **If** `!match`:
         1. **[Opaque expression]** `continue;` (`compose.ts:L436`).
      3. Mutates state: inPackages = true.
      4. Sets `rest` to `match[1]?.trim() ?? ""`.
      5. **If** `rest.startsWith("[") && rest.endsWith("]")`:
         1. **Loops (for-of)** over `const item of rest.slice(1, -1).split(",")`:
            1. Stores as `clean`: Calls `item.trim().replace(/^['"]|['"]$/g, "")`.
            2. **If** `clean && !clean.startsWith("!")`:
               1. Calls `patterns.push(clean)`.
         2. **[Opaque expression]** `break;` (`compose.ts:L444`).
      6. **[Opaque expression]** `continue;` (`compose.ts:L446`).
   3. **If** `!line.trim()`:
      1. **[Opaque expression]** `continue;` (`compose.ts:L448`).
   4. **If** `/^\S/.test(line)`:
      1. **[Opaque expression]** `break;` (`compose.ts:L449`).
   5. Stores as `item`: Calls `/^\s*-\s*(.+)$/.exec(line)`.
   6. **If** `item?.[1]`:
      1. Stores as `clean`: Calls `item[1].trim().replace(/^['"]|['"]$/g, "")`.
      2. **If** `clean && !clean.startsWith("!")`:
         1. Calls `patterns.push(clean)`.
4. Returns result of: Calls `patterns.map((pattern) => requireProjectPackagePath(pattern, "Workspace package pattern…`.

<details>
<summary>Details & Provenance (`compose.ts:L429-L457`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/compose.ts:429-457` (offsets `15476..16542`, hash `5717228e05fc`)

</details>

### `discoverWorkspacePackageDirs` (exported function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `root`: Calls `fs.realpathSync(targetDir)`.
2. Sets `dirs` to `new Set<string>()`.
3. Sets `addManifest` to `(relative: string) => { const manifest = path.resolve(root, relative); if (!fs.exis…`.
4. Stores as `workspacePath`: Calls `path.join(root, "pnpm-workspace.yaml")`.
5. **If** `fs.existsSync(workspacePath)`:
   1. Stores as `patterns`: Calls `parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"))`.
   2. **Loops (for-of)** over `const pattern of patterns`:
      1. Stores as `normalized`: Calls `pattern.replace(/\/+$/, "")`.
      2. Stores as `matched`: Calls `fs.globSync(`${normalized}/package.json`, { cwd: root, exclude: ["**/node_modules/**", …`.
      3. **Loops (for-of)** over `const relManifest of matched`:
         1. Calls `addManifest(relManifest)`.
6. Stores as `configPath`: Calls `path.join(root, "vibestack.json")`.
7. **If** `fs.existsSync(configPath)`:
   1. **Loops (for-of)** over `const dir of configuredOwnerPackageDirs(parseJsonObjectFile(co…`:
      1. Calls `addManifest(path.join(dir, "package.json"))`.
8. Returns result of: Calls `[...dirs].sort()`.

<details>
<summary>Details & Provenance (`compose.ts:L459-L491`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/compose.ts:459-491` (offsets `16544..17835`, hash `c49260f22392`)

</details>

### `preflightDirectoryTarget` (function)

- **Inputs:** `sourceDir: string`, `targetName: string`, `explicitVibestackVersion: string | undefined`, `pkgVersion: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `pkgPath`: Calls `path.join(sourceDir, "package.json")`.
2. Sets `rootPkg` to `fs.existsSync(pkgPath) ? parseJsonObjectFile(pkgPath) : undefined`.
3. **Loops (for-of)** over `const relDir of discoverWorkspacePackageDirs(sourceDir)`:
   1. Stores as `memberPkgPath`: Calls `path.join(sourceDir, relDir, "package.json")`.
   2. **If** `fs.existsSync(memberPkgPath)`:
      1. Calls `parseJsonObjectFile(memberPkgPath)`.
4. Stores as `workspacePath`: Calls `path.join(sourceDir, "pnpm-workspace.yaml")`.
5. Sets `workspaceYaml` to `fs.existsSync(workspacePath) ? fs.readFileSync(workspacePath, "utf8") : undefined`.
6. Returns result of: Calls `resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg…`.

<details>
<summary>Details & Provenance (`compose.ts:L493-L510`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:493-510` (offsets `17837..18659`, hash `c72d15cc6900`)

</details>

### `preflightExternalKit` (function)

- **Inputs:** `staged: ReadonlyMap<string, Buffer>`, `specifier: string`, `explicitVibestackVersion: string | undefined`, `pkgVersion: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `pkgBytes`: Calls `staged.get("package.json")`.
2. Sets `rootPkg` to `pkgBytes !== undefined ? parseJsonObjectText(`${specifier}:package.json`, pkgBytes.…`.
3. Stores as `configBytes`: Calls `staged.get("vibestack.json")`.
4. **If** `configBytes !== undefined`:
   1. Calls `configuredOwnerPackageDirs(parseJsonObjectText(`${specifier}:vibestack.json`, configByt…`.
5. Stores as `workspaceBytes`: Calls `staged.get("pnpm-workspace.yaml")`.
6. Stores as `workspaceYaml`: Calls `workspaceBytes?.toString("utf8")`.
7. **If** `workspaceYaml !== undefined`:
   1. Calls `parseWorkspacePatterns(workspaceYaml)`.
8. Returns result of: Calls `resolveTargetVibestackVersion(specifier, explicitVibestackVersion, pkgVersion, rootPkg,…`.

<details>
<summary>Details & Provenance (`compose.ts:L512-L528`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/compose.ts:512-528` (offsets `18661..19524`, hash `f191227babbd`)

</details>

### `rewriteManifest` (function)

- **Inputs:** `pkgPath: string`, `vibestackVersion: string`, `replaceCatalog: boolean`, `projectName?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(pkgPath)`:
   1. Returns `void`.
2. Stores as `parsed`: Calls `parseJsonObjectFile(pkgPath)`.
3. Sets `changed` to `false`.
4. **If** `projectName !== undefined && parsed.name !== projectName`:
   1. Mutates state: parsed.name = projectName.
   2. Mutates state: changed = true.
5. **Loops (for-of)** over `const field of ["dependencies", "devDependencies"] as const`:
   1. Sets `group` to `parsed[field]`.
   2. **If** `isRecord(group) && typeof group.vibestack === "string" && (replaceCatalog || gr…`:
      1. Mutates state: group.vibestack = vibestackVersion.
      2. Mutates state: changed = true.
6. **If** `changed`:
   1. Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`compose.ts:L530-L558`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/compose.ts:530-558` (offsets `19526..20350`, hash `8dd4dcfcbf00`)

</details>

### `applyProjectCustomizations` (exported function)

- **Inputs:** `targetDir: string`, `projectName: string`, `vibestackVersion: string`, `mode: ProjectMode | undefined`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `useCatalog`: Calls `isCatalogAllowedVersion(vibestackVersion)`.
2. Stores as `rootPkgPath`: Calls `path.join(targetDir, "package.json")`.
3. **If** `fs.existsSync(rootPkgPath)`:
   1. Calls `rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName)`.
4. **Loops (for-of)** over `const relDir of discoverWorkspacePackageDirs(targetDir)`:
   1. Calls `rewriteManifest(path.join(targetDir, relDir, "package.json"), vibestackVersion, !useCat…`.
5. Stores as `workspacePath`: Calls `path.join(targetDir, "pnpm-workspace.yaml")`.
6. **If** `fs.existsSync(workspacePath)`:
   1. Stores as `current`: Calls `fs.readFileSync(workspacePath, "utf8")`.
   2. Stores as `updated`: Calls `updateWorkspaceCatalogVibestack(current, vibestackVersion, useCatalog)`.
   3. **If** `updated !== current`:
      1. Calls `fs.writeFileSync(workspacePath, updated)`.
7. Stores as `readmePath`: Calls `path.join(targetDir, "README.md")`.
8. **If** `fs.existsSync(readmePath)`:
   1. Stores as `current`: Calls `fs.readFileSync(readmePath, "utf8")`.
   2. Stores as `updated`: Calls `current.replaceAll("my-vibestack-app", projectName)`.
   3. **If** `updated !== current`:
      1. Calls `fs.writeFileSync(readmePath, updated)`.
9. **If** `mode !== undefined`:
   1. Stores as `configPath`: Calls `path.join(targetDir, "vibestack.json")`.
   2. **If** `fs.existsSync(configPath)`:
      1. Stores as `existing`: Calls `parseJsonObjectFile(configPath)`.
      2. Calls `fs.writeFileSync(configPath, `${JSON.stringify({ ...existing, mode }, null, 2)}\n`)`.
      **Otherwise:**
         1. Calls `fs.writeFileSync(configPath, `${JSON.stringify({ mode }, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`compose.ts:L560-L603`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/compose.ts:560-603` (offsets `20352..21957`, hash `06c796497498`)

</details>

### `renderWorkspaceScope` (function)

- **Inputs:** `dir: string`, `packagePrefix: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
   1. **If** `excludedEntry(entry.name)`:
      1. **[Opaque expression]** `continue;` (`compose.ts:L618`).
   2. Stores as `file`: Calls `path.join(dir, entry.name)`.
   3. **If** `entry.isDirectory()`:
      1. Calls `renderWorkspaceScope(file, packagePrefix)`.
      **Otherwise:**
         1. **If** `entry.isFile()`:
            1. Stores as `bytes`: Calls `fs.readFileSync(file)`.
            2. **If** `bytes.includes(TEMPLATE_PACKAGE_PREFIX) && !bytes.includes(0) && isUtf8(bytes)`:
               1. Calls `fs.writeFileSync(file, bytes.toString("utf8").replaceAll(TEMPLATE_PACKAGE_PREFIX, packa…`.

<details>
<summary>Details & Provenance (`compose.ts:L616-L629`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/compose.ts:616-629` (offsets `22341..22949`, hash `d7a26e4b19dc`)

</details>

### `composeProject` (exported function)

- **Inputs:** `plan: ScaffoldPlan`, `packageRoot: string`, `pkgVersion: string`, `options?: ComposeProjectOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ComposeResult>`

**Execution sequence:**
1. **If** `plan.source.kind === "example"`:
   1. Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
   2. Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
   3. **If** `!fs.existsSync(path.join(plan.targetDir, "package.json"))`:
      1. Calls `writeFiles(plan.targetDir, { ".github/workflows/check.yml": baseCheckWorkflow({ node: f…`.
   4. Calls `applyCapacitorModule(plan.targetDir, plan)`.
   5. Calls `applyAlchemyModule(plan.targetDir, plan)`.
   6. Calls `applyDesignSystemModule(plan.targetDir, plan)`.
   7. Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
   8. Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.
2. **If** `plan.target.kind === "directory"`:
   1. Stores as `resolvedVersion`: Calls `preflightDirectoryTarget( plan.target.dir, plan.target.name, plan.explicitVibestackVers…`.
   2. Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
   3. Awaits `copyDirectory(plan.target.dir, plan.targetDir, { skipLockfile: true })`.
   4. Sets `effectivePlan` to `resolvedVersion === plan.vibestackVersion ? plan : { ...plan, vibestackVersion: res…`.
   5. Calls `applyCapacitorModule(plan.targetDir, effectivePlan)`.
   6. Calls `applyAlchemyModule(plan.targetDir, effectivePlan)`.
   7. Calls `applyDesignSystemModule(plan.targetDir, effectivePlan)`.
   8. Calls `applyWeb3Addons(plan.targetDir, effectivePlan)`.
   9. Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
   10. Returns `{ resolvedVibestackVersion: resolvedVersion }`.
3. **If** `plan.target.kind === "external"`:
   1. Sets `resolvedVersion` to `plan.vibestackVersion`.
   2. Stores as `externalKit`: Calls `loadExternalTarget(plan.target.specifier, plan.targetDir, { allowExternal: plan.allowEx…`.
   3. Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode)`.
   4. Returns `{ externalKit, resolvedVibestackVersion: resolvedVersion }`.
4. Calls `fs.mkdirSync(plan.targetDir, { recursive: true })`.
5. Sets `targetName` to `plan.target.name`.
6. **Matches** `targetName`:
   **When** `"standard"`:
      1. Awaits `populateFromTemplateOrExample(plan.source, packageRoot, pkgVersion, plan.targetDir)`.
   **When** `"specs-only"`:
      1. Calls `scaffoldSpecsOnly(plan)`.
   **When** `"ts-web"`:
   **When** `"ts-api"`:
      1. Calls `scaffoldTypeScript(plan)`.
   **When** `"everything-dev"`:
      1. Awaits `scaffoldEverythingDev(plan, options?.bosInit ? { bosInit: options.bosInit } : {})`.
   **When** `"rust"`:
      1. Calls `scaffoldRust(plan)`.
   **When** `"python"`:
      1. Calls `scaffoldPython(plan)`.
   **When** `"hybrid-rust-ts"`:
      1. Calls `scaffoldHybrid(plan, "rust")`.
   **When** `"hybrid-python-ts"`:
      1. Calls `scaffoldHybrid(plan, "python")`.
   **When** `"evm"`:
      1. Calls `scaffoldEvm(plan)`.
   **When** `"solana"`:
      1. Calls `scaffoldSolana(plan)`.
   **When** `"tauri"`:
      1. Calls `scaffoldTauri(plan)`.
   **When** `"native-uniffi"`:
      1. Calls `scaffoldNativeUniffi(plan)`.
   **When** `default`:
      1. Sets `_exhaustive` to `targetName`.
      2. **Throws** `new Error(`Unhandled target: ${String(_exhaustive)}`)`.
7. Calls `applyCapacitorModule(plan.targetDir, plan)`.
8. Calls `applyAlchemyModule(plan.targetDir, plan)`.
9. Calls `applyDesignSystemModule(plan.targetDir, plan)`.
10. Calls `applyWeb3Addons(plan.targetDir, plan)`.
11. Stores as `packagePrefix`: Calls `workspacePackagePrefix(plan)`.
12. **If** `targetName === "standard" && packagePrefix !== TEMPLATE_PACKAGE_PREFIX`:
   1. Calls `renderWorkspaceScope(plan.targetDir, packagePrefix)`.
13. Calls `applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, pla…`.
14. Returns `{ resolvedVibestackVersion: plan.vibestackVersion }`.

<details>
<summary>Details & Provenance (`compose.ts:L631-L753`, status: explained)</summary>

- Raw return type: `Promise<ComposeResult>`
- Source span: `packages/create-vibestack/src/compose.ts:631-753` (offsets `22951..27569`, hash `6d7c73c71986`)

</details>
