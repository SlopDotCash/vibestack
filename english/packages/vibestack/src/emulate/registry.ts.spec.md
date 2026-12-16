# Module Specification: `registry.ts`

- **Source:** `packages/vibestack/src/emulate/registry.ts` (TypeScript, rev `e12dcfdc461d`)
- **Coverage:** 86 explained · 0 partial · 0 opaque (86 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `EmulatorKind` | "http" \| "website" \| "ws" \| "grpc" \| "llm" \| "voice" \| "image" \| "maps" \| "custom" | `registry.ts:L23` |
| export type | `EmulatorProvider` | "emulate-builtin" \| "vibestack-custom" \| "local-model" \| "canned-fixture" | `registry.ts:L24` |
| export type | `EmulatorVerificationStatus` | "verified" \| "unverified" \| "stale" | `registry.ts:L25` |
| export interface | `EmulatorEntry` | readonly `service: string`, readonly `kind: EmulatorKind`, readonly `provider: EmulatorProvider`, readonly `baseUrlEnv: string`, readonly `docsUrl?: string`, readonly `files: readonly string[]`, readonly `status: EmulatorVerificationStatus`, readonly `contractHash: string`, readonly `verifiedAt?: string`, readonly `verifiedEndpoints?: readonly string[]`, readonly `capturesDir?: string`, readonly `notes?: string`, readonly `startCommand?: string`, readonly `port?: number`, readonly `healthPath?: string` — *Intent: Single emulated external service entry recorded in `emulators/manifest.json`.* | `registry.ts:L28-L44` |
| export interface | `EmulatorManifest` | readonly `version: 1`, readonly `entries: readonly EmulatorEntry[]`, readonly `ignoreHosts?: readonly string[]`, readonly `ignoreDirs?: readonly string[]` — *Intent: Root manifest schema persisted at `emulators/manifest.json`.* | `registry.ts:L47-L54` |
| export interface | `ResolvedEmulatorEntry` | readonly `currentContractHash: string`, readonly `effectiveStatus: EmulatorVerificationStatus`, readonly `missingFiles: readonly string[]`, readonly `reason?: string` — *Intent: Entry decorated with live hash resolution and staleness diagnostics.* | `registry.ts:L57-L62` |
| export interface | `ResolvedManifestStatus` | readonly `manifestPath: string`, readonly `exists: boolean`, readonly `entries: readonly ResolvedEmulatorEntry[]`, readonly `summary: { readonly total: number; readonly verified: number; readonly unverifie…` — *Intent: Summary of resolved verification statuses across all manifest entries.* | `registry.ts:L65-L75` |
| export interface | `ExternalServiceReference` | readonly `kind: "url" \| "env" \| "sdk" \| "http-client"`, readonly `service: string`, readonly `value: string`, readonly `file: string`, readonly `line: number` — *Intent: Single external-service reference discovered in source code.* | `registry.ts:L358-L364` |
| export interface | `AuditedExternalService` | readonly `service: string`, readonly `covered: boolean`, readonly `manifestEntry?: ResolvedEmulatorEntry`, readonly `references: readonly ExternalServiceReference[]` — *Intent: Aggregated external service finding cross-referenced against `emulators/manifest.json`.* | `registry.ts:L367-L372` |
| export interface | `ExternalServiceAudit` | readonly `ok: boolean`, readonly `root: string`, readonly `scannedFiles: number`, readonly `manifest: ResolvedManifestStatus`, readonly `services: readonly AuditedExternalService[]`, readonly `covered: readonly AuditedExternalService[]`, readonly `uncovered: readonly AuditedExternalService[]`, readonly `httpClients: readonly ExternalServiceReference[]`, readonly `warnings: readonly string[]` — *Intent: Full result returned by {@link auditExternalServices}.* | `registry.ts:L375-L385` |
| export interface | `AuditExternalServicesOptions` | readonly `manifestPath?: string`, readonly `scanDirs?: readonly string[]`, readonly `ignoreHosts?: readonly string[]`, readonly `ignoreDirs?: readonly string[]` — *Intent: Options for {@link auditExternalServices}.* | `registry.ts:L388-L396` |
| export interface | `FetchEmulatorLike` | readonly `name?: string`, `fetch: Response \| Promise<Response>`, `reset?: void \| Promise<void>`, `snapshot?: unknown \| Promise<unknown>`, `restore?: void \| Promise<void>` — *Intent: Minimal Fetch-compatible handler interface matching `@emulators/core` and Web Fetch emulators.* | `registry.ts:L1653-L1659` |
| export type | `EmulateServiceInput` | ((request: Request) => Response \| Promise<Response>) \| FetchEmulatorLike — *Intent: Function or object accepted by {@link wrapEmulateService}.* | `registry.ts:L1662` |
| export interface | `WrapEmulateServiceOptions` | readonly `service: string`, readonly `target: EmulateServiceInput`, readonly `options?: EmulatorOptions` — *Intent: Options for {@link wrapEmulateService}.* | `registry.ts:L1665-L1669` |
| export interface | `WrappedEmulateService` | readonly `service: string` — *Intent: Running Vibestack-wrapped server over an external Fetch/`vercel-labs/emulate` handler.* | `registry.ts:L1672-L1674` |

## Behaviors

### `DEFAULT_MANIFEST_PATH` (exported value)

- **Author intent (jsdoc):** Default manifest location relative to project root.
- **Contract (declared/inferred):** Returns `"emulators/manifest.json"`

**Execution sequence:**
1. Sets `DEFAULT_MANIFEST_PATH` to `"emulators/manifest.json"`.

<details>
<summary>Details & Provenance (`registry.ts:L21`, status: explained)</summary>

- Raw return type: `"emulators/manifest.json"`
- Source span: `packages/vibestack/src/emulate/registry.ts:21-21` (offsets `682..745`, hash `e7dbe1c2136c`)

</details>

### `normalizeRelPosix` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `file.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.

<details>
<summary>Details & Provenance (`registry.ts:L81-L83`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:81-83` (offsets `3158..3288`, hash `1075a98c2e5f`)

</details>

### `validateEntry` (function)

- **Inputs:** `raw: unknown`, `index: number`, `source: string`
- **Contract (declared/inferred):** Returns `EmulatorEntry`

**Execution sequence:**
1. **If** `typeof raw !== "object" || raw === null || Array.isArray(raw)`:
   1. **Throws** `new Error(`${source}: entries[${index}] must be an object`)`.
2. Sets `rec` to `raw`.
3. **If** `typeof rec.service !== "string" || !rec.service.trim()`:
   1. **Throws** `new Error(`${source}: entries[${index}].service must be a non-empty string`)`.
4. **If** `typeof rec.kind !== "string" || !VALID_KINDS.has(rec.kind)`:
   1. **Throws** `new Error(`${source}: entries[${index}].kind must be one of ${[...VALID_KINDS].…`.
5. **If** `typeof rec.provider !== "string" || !VALID_PROVIDERS.has(rec.provider)`:
   1. **Throws** `new Error(`${source}: entries[${index}].provider must be one of ${[...VALID_PRO…`.
6. **If** `typeof rec.baseUrlEnv !== "string"`:
   1. **Throws** `new Error(`${source}: entries[${index}].baseUrlEnv must be a string`)`.
7. **If** `!Array.isArray(rec.files) || rec.files.some((f) => typeof f !== "string")`:
   1. **Throws** `new Error(`${source}: entries[${index}].files must be a string array`)`.
8. **If** `typeof rec.status !== "string" || !VALID_STATUSES.has(rec.status)`:
   1. **Throws** `new Error(`${source}: entries[${index}].status must be one of ${[...VALID_STATU…`.
9. **If** `typeof rec.contractHash !== "string"`:
   1. **Throws** `new Error(`${source}: entries[${index}].contractHash must be a string`)`.
10. Sets `verifiedEndpoints` to `Array.isArray(rec.verifiedEndpoints) ? rec.verifiedEndpoints.filter((ep): ep is str…`.
11. Sets `startCommand` to `undefined`.
12. **If** `rec.startCommand !== undefined`:
   1. **If** `typeof rec.startCommand !== "string" || !rec.startCommand.trim()`:
      1. **Throws** `new Error(`${source}: entries[${index}].startCommand must be a non-empty string…`.
   2. Mutates state: startCommand = rec.startCommand.trim().
13. Sets `port` to `undefined`.
14. **If** `rec.port !== undefined`:
   1. **If** `typeof rec.port !== "number" || !Number.isInteger(rec.port) || rec.port < 1 || …`:
      1. **Throws** `new Error(`${source}: entries[${index}].port must be an integer between 1 and 6…`.
   2. Mutates state: port = rec.port.
15. Sets `healthPath` to `undefined`.
16. **If** `rec.healthPath !== undefined`:
   1. **If** `typeof rec.healthPath !== "string" || !rec.healthPath.trim()`:
      1. **Throws** `new Error(`${source}: entries[${index}].healthPath must be a non-empty string`)`.
   2. Stores as `trimmedHealth`: Calls `rec.healthPath.trim()`.
   3. Mutates state: healthPath = trimmedHealth.startsWith("/") ? trimmedHealth : `/${trimmed….
17. Returns `{ service: rec.service.trim(), kind: rec.kind as EmulatorKind, provider: rec.provider as …`.

<details>
<summary>Details & Provenance (`registry.ts:L85-L154`, status: explained)</summary>

- Raw return type: `EmulatorEntry`
- Source span: `packages/vibestack/src/emulate/registry.ts:85-154` (offsets `3290..6693`, hash `fad4867322ad`)

</details>

### `normalizeOptionalStringList` (function)

- **Inputs:** `raw: unknown`, `fieldName: string`, `source: string`, `transform: (item: string) => string`
- **Contract (declared/inferred):** Returns `readonly string[] | undefined`

**Execution sequence:**
1. **If** `raw === undefined`:
   1. Returns `undefined`.
2. **If** `!Array.isArray(raw) || raw.some((item) => typeof item !== "string")`:
   1. **Throws** `new Error(`${source}: ${fieldName} must be a string array`)`.
3. Stores as `normalized`: Calls `[...new Set(raw.map((item) => transform(item.trim())).filter(Boolean))].sort()`.
4. Returns `normalized.length > 0 ? normalized : undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L156-L168`, status: explained)</summary>

- Raw return type: `readonly string[] | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:156-168` (offsets `6695..7216`, hash `eeb6a2183e2c`)

</details>

### `loadManifest` (exported function)

- **Author intent (jsdoc):** Load and validate `emulators/manifest.json` (returning an empty manifest if absent).
- **Inputs:** `root: string`, `manifestPath: string`
- **Contract (declared/inferred):** Returns `EmulatorManifest`

**Execution sequence:**
1. Stores as `fullPath`: Calls `path.resolve(root, manifestPath)`.
2. **If** `!fs.existsSync(fullPath)`:
   1. Returns `{ version: 1, entries: [] }`.
3. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(fullPath, "utf8"))`.
4. **If** `typeof raw !== "object" || raw === null || Array.isArray(raw)`:
   1. **Throws** `new Error(`${manifestPath}: manifest must be a JSON object`)`.
5. Sets `rec` to `raw`.
6. **If** `rec.version !== 1`:
   1. **Throws** `new Error(`${manifestPath}: unsupported manifest version ${String(rec.version)}…`.
7. **If** `!Array.isArray(rec.entries)`:
   1. **Throws** `new Error(`${manifestPath}: entries must be an array`)`.
8. Stores as `ignoreHosts`: Calls `normalizeOptionalStringList(rec.ignoreHosts, "ignoreHosts", manifestPath, (h) => h.toLo…`.
9. Stores as `ignoreDirs`: Calls `normalizeOptionalStringList(rec.ignoreDirs, "ignoreDirs", manifestPath, normalizeRelPos…`.
10. Returns `{ version: 1, entries: rec.entries.map((entry, idx) => validateEntry(entry, idx, manifest…`.

<details>
<summary>Details & Provenance (`registry.ts:L171-L195`, status: explained)</summary>

- Raw return type: `EmulatorManifest`
- Source span: `packages/vibestack/src/emulate/registry.ts:171-195` (offsets `7310..8478`, hash `b57dd80bfefe`)

</details>

### `saveManifest` (exported function)

- **Author intent (jsdoc):** Atomically write `emulators/manifest.json` with deterministically sorted entries.
- **Inputs:** `root: string`, `manifest: EmulatorManifest`, `manifestPath: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `fullPath`: Calls `path.resolve(root, manifestPath)`.
2. Sets `ignoreHosts` to `manifest.ignoreHosts ? [...new Set(manifest.ignoreHosts.map((h) => h.trim().toLower…`.
3. Sets `ignoreDirs` to `manifest.ignoreDirs ? [...new Set(manifest.ignoreDirs.map((d) => normalizeRelPosix(…`.
4. Sets `sorted` to `{ version: 1, entries: [...manifest.entries].sort((a, b) => a.service.localeCompare…`.
5. Calls `saveJsonAtomic(fullPath, sorted)`.
6. Returns `fullPath`.

<details>
<summary>Details & Provenance (`registry.ts:L198-L214`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:198-214` (offsets `8569..9401`, hash `bb4158290756`)

</details>

### `upsertManifestEntry` (exported function)

- **Author intent (jsdoc):** Return a new manifest with `entry` inserted or replacing the existing entry for `entry.service`.
- **Inputs:** `manifest: EmulatorManifest`, `entry: EmulatorEntry`
- **Contract (declared/inferred):** Returns `EmulatorManifest`

**Execution sequence:**
1. Stores as `filtered`: Calls `manifest.entries.filter((e) => e.service !== entry.service)`.
2. Calls `filtered.push(entry)`.
3. Calls `filtered.sort((a, b) => a.service.localeCompare(b.service))`.
4. Returns `{ version: 1, entries: filtered, ...(manifest.ignoreHosts ? { ignoreHosts: manifest.ignor…`.

<details>
<summary>Details & Provenance (`registry.ts:L217-L227`, status: explained)</summary>

- Raw return type: `EmulatorManifest`
- Source span: `packages/vibestack/src/emulate/registry.ts:217-227` (offsets `9507..9985`, hash `2c82b09a6387`)

</details>

### `resolveSafeContractPath` (function)

- **Inputs:** `resolvedRoot: string`, `rel: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `path.isAbsolute(rel)`:
   1. **Throws** `new Error(`Emulator contract file must be relative to project root: ${rel}`)`.
2. Sets `canonicalRoot` to `fs.existsSync(resolvedRoot) ? fs.realpathSync(resolvedRoot) : resolvedRoot`.
3. Stores as `abs`: Calls `path.resolve(canonicalRoot, rel)`.
4. Stores as `relative`: Calls `path.relative(canonicalRoot, abs)`.
5. **If** `relative === "" || relative.startsWith("..") || path.isAbsolute(relative)`:
   1. **Throws** `new Error(`Emulator contract file escapes project root: ${rel}`)`.
6. **If** `fs.existsSync(abs)`:
   1. Stores as `realAbs`: Calls `fs.realpathSync(abs)`.
   2. Stores as `realRel`: Calls `path.relative(canonicalRoot, realAbs)`.
   3. **If** `realRel === "" || realRel.startsWith("..") || path.isAbsolute(realRel)`:
      1. **Throws** `new Error(`Emulator contract file escapes project root via symlink: ${rel}`)`.
   4. Returns `realAbs`.
7. Stores as `lstat`: Calls `fs.lstatSync(abs, { throwIfNoEntry: false })`.
8. **If** `lstat?.isSymbolicLink()`:
   1. Stores as `target`: Calls `path.resolve(path.dirname(abs), fs.readlinkSync(abs))`.
   2. Stores as `targetRel`: Calls `path.relative(canonicalRoot, target)`.
   3. **If** `targetRel === "" || targetRel.startsWith("..") || path.isAbsolute(targetRel)`:
      1. **Throws** `new Error(`Emulator contract file escapes project root via symlink: ${rel}`)`.
9. Returns `abs`.

<details>
<summary>Details & Provenance (`registry.ts:L229-L256`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:229-256` (offsets `9987..11315`, hash `b7729c37abb5`)

</details>

### `inspectContractFiles` (function)

- **Inputs:** `root: string`, `files: readonly string[]`
- **Contract (declared/inferred):** Returns `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `hash`: Calls `createHash("sha256")`.
3. Calls `hash.update("vibestack-emulator-contract-v1\0")`.
4. Stores as `normalized`: Calls `[...new Set(files.map(normalizeRelPosix))].sort()`.
5. Sets `missingFiles` to `[]`.
6. **Loops (for-of)** over `const rel of normalized`:
   1. Stores as `abs`: Calls `resolveSafeContractPath(resolvedRoot, rel)`.
   2. Calls `hash.update(`F:${rel}\0`)`.
   3. Stores as `stat`: Calls `fs.statSync(abs, { throwIfNoEntry: false })`.
   4. **If** `stat?.isFile()`:
      1. Calls `hash.update(fs.readFileSync(abs))`.
      **Otherwise:**
         1. Calls `missingFiles.push(rel)`.
         2. Calls `hash.update("<missing>")`.
   5. Calls `hash.update("\0")`.
7. Returns `{ contractHash: hash.digest("hex"), missingFiles }`.

<details>
<summary>Details & Provenance (`registry.ts:L258-L280`, status: explained)</summary>

- Raw return type: `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`
- Source span: `packages/vibestack/src/emulate/registry.ts:258-280` (offsets `11317..12137`, hash `de3054b5e89f`)

</details>

### `computeContractHash` (exported function)

- **Author intent (jsdoc):** Compute deterministic SHA-256 hash over an emulator's source/fixture files relative to `root`.
- **Inputs:** `root: string`, `files: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `inspectContractFiles(root, files).contractHash`.

<details>
<summary>Details & Provenance (`registry.ts:L283-L285`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:283-285` (offsets `12241..12385`, hash `f505f558621b`)

</details>

### `resolveManifestStatus` (exported function)

- **Author intent (jsdoc):** Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.
- **Inputs:** `root: string`, `manifest: EmulatorManifest`, `manifestPath: string`
- **Contract (declared/inferred):** Returns `ResolvedManifestStatus`

**Execution sequence:**
1. Stores as `fullPath`: Calls `path.resolve(root, manifestPath)`.
2. Stores as `exists`: Calls `fs.existsSync(fullPath)`.
3. Sets `verified` to `0`.
4. Sets `unverified` to `0`.
5. Sets `stale` to `0`.
6. Stores as `entries`: Calls `manifest.entries.map((entry) => { const { contractHash: currentContractHash, missingFil…`.
7. Returns `{ manifestPath: normalizeRelPosix(manifestPath), exists, entries, summary: { total: entri…`.

<details>
<summary>Details & Provenance (`registry.ts:L292-L351`, status: explained)</summary>

- Raw return type: `ResolvedManifestStatus`
- Source span: `packages/vibestack/src/emulate/registry.ts:292-351` (offsets `12632..14409`, hash `0d58a98231d1`)

</details>

### `inferPythonOutboundClient` (function)

- **Inputs:** `modPath: string`, `imported?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `modPath === "urllib.request" || modPath.startsWith("urllib.request.")`:
   1. Returns `"urllib.request"`.
2. **If** `modPath === "urllib" && imported && /\brequest\b/.test(imported)`:
   1. Returns `"urllib.request"`.
3. Sets `top` to `modPath.split(".")[0]`.
4. **If** `PYTHON_HTTP_CLIENTS.has(top)`:
   1. Returns `top`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L543-L549`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:543-549` (offsets `20175..20574`, hash `3c149a7248af`)

</details>

### `normalizeServiceSlug` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `raw .toLowerCase() .replaceAll("_", "-") .replace(/[^a-z0-9-]+/g, "-") .replace(/^-+|-+…`.

<details>
<summary>Details & Provenance (`registry.ts:L560-L566`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:560-566` (offsets `21195..21371`, hash `4be62c04cead`)

</details>

### `inferServiceFromSdk` (function)

- **Inputs:** `specifier: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith(…`:
   1. Returns `undefined`.
2. Stores as `parts`: Calls `specifier.split("/")`.
3. Sets `pkgName` to `specifier.startsWith("@") && parts.length >= 2 ? `${parts[0]}/${parts[1]}` : parts[…`.
4. **If** `Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)`:
   1. Returns `KNOWN_SDK_TO_SERVICE[pkgName]`.
5. **If** `pkgName.startsWith("@aws-sdk/")`:
   1. Returns `"aws"`.
6. **If** `pkgName.startsWith("@octokit/")`:
   1. Returns `"github"`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L568-L576`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:568-576` (offsets `21373..21920`, hash `05f2534aa2c6`)

</details>

### `inferServiceFromRustCrate` (function)

- **Inputs:** `crateName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `Object.hasOwn(RUST_SDK_TO_SERVICE, crateName)`:
   1. Returns `RUST_SDK_TO_SERVICE[crateName]`.
2. **If** `crateName.startsWith("aws_sdk_")`:
   1. Returns `"aws"`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L578-L582`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:578-582` (offsets `21922..22165`, hash `c1c3027bb6cf`)

</details>

### `inferServiceFromPythonModule` (function)

- **Inputs:** `modPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPath)`:
   1. Returns `PYTHON_SDK_TO_SERVICE[modPath]`.
2. Stores as `segments`: Calls `modPath.split(".")`.
3. **If** `segments.length >= 2`:
   1. Sets `two` to ``${segments[0]}.${segments[1]}``.
   2. **If** `Object.hasOwn(PYTHON_SDK_TO_SERVICE, two)`:
      1. Returns `PYTHON_SDK_TO_SERVICE[two]`.
4. Sets `top` to `segments[0]`.
5. **If** `Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)`:
   1. Returns `PYTHON_SDK_TO_SERVICE[top]`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L584-L594`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:584-594` (offsets `22167..22677`, hash `e6a72118bcbc`)

</details>

### `inferServiceFromKotlinImport` (function)

- **Inputs:** `importPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const [prefix, service] of KOTLIN_SDK_PREFIX_TO_SERVICE`:
   1. **If** `importPath === prefix || importPath.startsWith(`${prefix}.`)`:
      1. Returns `service`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L596-L601`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:596-601` (offsets `22679..22936`, hash `64d530d6b961`)

</details>

### `inferHttpClientFromKotlinImport` (function)

- **Inputs:** `importPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `importPath === "okhttp3" || importPath.startsWith("okhttp3.")`:
   1. Returns `"okhttp3"`.
2. **If** `importPath === "io.ktor.client" || importPath.startsWith("io.ktor.client.")`:
   1. Returns `"ktor"`.
3. **If** `importPath === "retrofit2" || importPath.startsWith("retrofit2.")`:
   1. Returns `"retrofit2"`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L603-L608`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:603-608` (offsets `22938..23320`, hash `7efe3f9e9b57`)

</details>

### `isReservedRfc2606Host` (function)

- **Inputs:** `lowerHost: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `lowerHost === "invalid" || lowerHost.endsWith(".invalid") || lowerHost === "example" || l…`.

<details>
<summary>Details & Provenance (`registry.ts:L612-L630`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:612-630` (offsets `23390..24006`, hash `d43114abaa99`)

</details>

### `isIgnoredHost` (function)

- **Inputs:** `lowerHost: string`, `ignoreHosts: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const pattern of ignoreHosts`:
   1. Sets `clean` to `pattern.startsWith("*.") ? pattern.slice(2) : pattern`.
   2. **If** `!clean`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L635`).
   3. **If** `lowerHost === clean || lowerHost.endsWith(`.${clean}`)`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`registry.ts:L632-L639`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:632-639` (offsets `24008..24329`, hash `44a8e62e3734`)

</details>

### `isIgnoredDir` (function)

- **Inputs:** `relPath: string`, `ignoreDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `norm`: Calls `normalizeRelPosix(relPath)`.
2. **Loops (for-of)** over `const dir of ignoreDirs`:
   1. **If** `norm === dir || norm.startsWith(`${dir}/`)`:
      1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`registry.ts:L641-L647`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:641-647` (offsets `24331..24575`, hash `1747ba2fc11e`)

</details>

### `inferServiceFromHost` (function)

- **Inputs:** `hostname: string`, `pathname: string`, `ignoreHosts: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `lower`: Calls `hostname.toLowerCase()`.
2. **If** `IGNORED_URL_HOSTS.has(lower) || isReservedRfc2606Host(lower) || isIgnoredHost(l…`:
   1. Returns `undefined`.
3. **If** `lower === "maps.googleapis.com" || (lower.endsWith("googleapis.com") && pathnam…`:
   1. Returns `"google-maps"`.
4. **Loops (for-of)** over `const [regex, service] of KNOWN_HOST_TO_SERVICE`:
   1. **If** `regex.test(lower)`:
      1. Returns `service`.
5. Stores as `labels`: Calls `lower.split(".").filter(Boolean)`.
6. **If** `labels.length >= 2`:
   1. Sets `core` to `labels[labels.length - 2]`.
   2. **If** `core && core !== "co" && core !== "com"`:
      1. Returns result of: Calls `normalizeServiceSlug(core)`.
7. Returns result of: Calls `normalizeServiceSlug(lower)`.

<details>
<summary>Details & Provenance (`registry.ts:L649-L664`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:649-664` (offsets `24577..25355`, hash `8f70d8303e9a`)

</details>

### `inferServiceFromEnv` (function)

- **Inputs:** `envVar: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `stripped`: Calls `envVar .replace(/^(?:VITE|NEXT_PUBLIC|PUBLIC)_/, "") .replace( /_(?:API_KEY|BASE_URL|AP…`.
2. Returns result of: Calls `normalizeServiceSlug(stripped)`.

<details>
<summary>Details & Provenance (`registry.ts:L666-L674`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:666-674` (offsets `25357..25650`, hash `aecc4f4a6010`)

</details>

### `parsePnpmWorkspaceGlobs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ readonly includes: string[]; readonly excludes: string[]; } | undefined`

**Execution sequence:**
1. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
2. **If** `!fs.existsSync(wsFile)`:
   1. Returns `undefined`.
3. Stores as `content`: Calls `fs.readFileSync(wsFile, "utf8")`.
4. Sets `includes` to `[]`.
5. Sets `excludes` to `[]`.
6. Sets `inPackages` to `false`.
7. **Loops (for-of)** over `const rawLine of content.split(/\r?\n/)`:
   1. Stores as `noComment`: Calls `rawLine.replace(/#.*$/, "")`.
   2. **If** `!noComment.trim()`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L685`).
   3. **If** `/^\s*packages\s*:\s*$/.test(noComment)`:
      1. Mutates state: inPackages = true.
      2. **[Opaque expression]** `continue;` (`registry.ts:L688`).
   4. **If** `inPackages`:
      1. **If** `!/^\s/.test(noComment)`:
         1. Mutates state: inPackages = false.
         2. **[Opaque expression]** `continue;` (`registry.ts:L693`).
      2. Stores as `itemMatch`: Calls `/^\s*-\s*(.+?)\s*$/.exec(noComment)`.
      3. **If** `!itemMatch`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L696`).
      4. Stores as `val`: Calls `itemMatch[1]!.trim()`.
      5. **If** `(val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsW…`:
         1. Mutates state: val = val.slice(1, -1).
      6. Mutates state: val = val.trim().
      7. **If** `!val`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L702`).
      8. **If** `val.startsWith("!")`:
         1. Calls `excludes.push(normalizeRelPosix(val.slice(1)))`.
         **Otherwise:**
            1. Calls `includes.push(normalizeRelPosix(val))`.
8. Returns `includes.length > 0 ? { includes, excludes } : undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L676-L708`, status: explained)</summary>

- Raw return type: `{ readonly includes: string[]; readonly excludes: string[]; } | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:676-708` (offsets `25652..26900`, hash `824619062d7d`)

</details>

### `expandWorkspacePattern` (function)

- **Inputs:** `root: string`, `pattern: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `clean`: Calls `normalizeRelPosix(pattern)`.
2. **If** `!clean`:
   1. Returns `[]`.
3. **If** `!clean.includes("*") && !clean.includes("?") && !clean.includes("[")`:
   1. Stores as `full`: Calls `path.join(root, clean)`.
   2. Returns `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() ? [clean] : []`.
4. Sets `results` to `[]`.
5. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const match of fs.globSync(clean, { cwd: root })`:
      1. Stores as `norm`: Calls `normalizeRelPosix(match)`.
      2. **If** `!norm`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L721`).
      3. **If** `norm.split("/").some((seg) => SKIP_DIR_NAMES.has(seg))`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L722`).
      4. **If** `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`:
         1. Calls `results.push(norm)`.
   **On failure** (`any exception`):
      1. Returns `[]`.
6. Returns result of: Calls `results.sort()`.

<details>
<summary>Details & Provenance (`registry.ts:L710-L731`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:710-731` (offsets `26902..27694`, hash `c2b87d875e48`)

</details>

### `readPnpmWorkspaceDirs` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `ws`: Calls `parsePnpmWorkspaceGlobs(root)`.
2. **If** `!ws`:
   1. Returns `undefined`.
3. Sets `excluded` to `new Set<string>()`.
4. **Loops (for-of)** over `const pat of ws.excludes`:
   1. **Loops (for-of)** over `const expanded of expandWorkspacePattern(root, pat)`:
      1. Calls `excluded.add(expanded)`.
5. Sets `isExcluded` to `(pkgDir: string): boolean => { if (excluded.has(pkgDir)) return true; for (const ex…`.
6. Sets `dirs` to `new Set<string>()`.
7. **Loops (for-of)** over `const pat of ws.includes`:
   1. **Loops (for-of)** over `const pkgDir of expandWorkspacePattern(root, pat)`:
      1. **If** `!isExcluded(pkgDir)`:
         1. Calls `dirs.add(pkgDir)`.
8. Returns result of: Calls `[...dirs].sort()`.

<details>
<summary>Details & Provenance (`registry.ts:L733-L754`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:733-754` (offsets `27696..28435`, hash `fc395ed397bb`)

</details>

### `parseFoundrySrcDir` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `foundryPath`: Calls `path.join(root, "foundry.toml")`.
2. **If** `!fs.existsSync(foundryPath)`:
   1. Returns `"src"`.
3. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(foundryPath, "utf8")`.
   2. Stores as `match`: Calls `/^\s*src\s*=\s*["']([^"']+)["']/m.exec(text)`.
   3. **If** `match?.[1]?.trim()`:
      1. Returns result of: Calls `normalizeRelPosix(match[1].trim())`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `"src"`.

<details>
<summary>Details & Provenance (`registry.ts:L756-L765`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/registry.ts:756-765` (offsets `28437..28859`, hash `bb0da167bbee`)

</details>

### `parseGradleIncludedModules` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `modules` to `[]`.
2. **Loops (for-of)** over `const name of ["settings.gradle.kts", "settings.gradle"]`:
   1. Stores as `filePath`: Calls `path.join(root, name)`.
   2. **If** `!fs.existsSync(filePath)`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L771`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(filePath, "utf8")`.
      2. **Loops (for-of)** over `const callMatch of text.matchAll(/\binclude\s*(?:\(([^)]*)\)|([^\r\n…`:
         1. Sets `argList` to `callMatch[1] ?? callMatch[2] ?? ""`.
         2. **Loops (for-of)** over `const strMatch of argList.matchAll(/["']([^"']+)["']/g)`:
            1. Stores as `raw`: Calls `strMatch[1]!.trim().replace(/^:+/, "")`.
            2. **If** `!raw`:
               1. **[Opaque expression]** `continue;` (`registry.ts:L778`).
            3. Stores as `rel`: Calls `normalizeRelPosix(raw.replaceAll(":", "/"))`.
            4. **If** `rel && !rel.startsWith("..")`:
               1. Calls `modules.push(rel)`.
      **On failure** (`any exception`): handles via `undefined`.
3. Returns `[...new Set(modules)]`.

<details>
<summary>Details & Provenance (`registry.ts:L767-L786`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:767-786` (offsets `28861..29729`, hash `6e792c92b528`)

</details>

### `hasDirectPythonFiles` (function)

- **Inputs:** `dirPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const entry of fs.readdirSync(dirPath, { withFileTypes: true })`:
      1. **If** `entry.isFile() && entry.name.endsWith(".py")`:
         1. Returns `true`.
   **On failure** (`any exception`): handles via `undefined`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`registry.ts:L788-L795`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:788-795` (offsets `29731..29992`, hash `07829bb26a03`)

</details>

### `discoverSrcDirs` (function)

- **Inputs:** `root: string`, `ignoreDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>()`.
2. Sets `candidate` to `(rel: string): void => { const norm = normalizeRelPosix(rel); if (!norm || isIgnore…`.
3. Sets `addPolyglotDirCandidates` to `(baseRel: string): void => { const prefix = baseRel ? `${normalizeRelPosix(baseRel)…`.
4. Calls `addPolyglotDirCandidates("")`.
5. **Runs protected scope** with failure handling:
   1. Stores as `cfg`: Calls `loadConfig(root)`.
   2. **Loops (for-of)** over `const ownerDir of Object.values(cfg.spec.owners)`:
      1. Calls `addPolyglotDirCandidates(ownerDir)`.
   **On failure** (`any exception`): handles via `undefined`.
6. **Loops (for-of)** over `const gradleMod of parseGradleIncludedModules(root)`:
   1. Calls `candidate(`${gradleMod}/src/main`)`.
7. Stores as `wsDirs`: Calls `readPnpmWorkspaceDirs(root)`.
8. **If** `wsDirs`:
   1. **Loops (for-of)** over `const pkgDir of wsDirs`:
      1. **If** `!isIgnoredDir(pkgDir, ignoreDirs)`:
         1. Calls `candidate(`${pkgDir}/src`)`.
   **Otherwise:**
      1. **Loops (for-of)** over `const group of ["apps", "packages"]`:
         1. Stores as `groupPath`: Calls `path.join(root, group)`.
         2. **If** `!fs.statSync(groupPath, { throwIfNoEntry: false })?.isDirectory()`:
            1. **[Opaque expression]** `continue;` (`registry.ts:L885`).
         3. **Loops (for-of)** over `const entry of fs.readdirSync(groupPath, { withFileTypes: true })`:
            1. **If** `entry.isDirectory()`:
               1. Calls `candidate(`${group}/${entry.name}/src`)`.
9. Returns result of: Calls `[...dirs].sort()`.

<details>
<summary>Details & Provenance (`registry.ts:L797-L892`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:797-892` (offsets `29994..33799`, hash `f0ef7065c782`)

</details>

### `walkSourceFiles` (function)

- **Inputs:** `root: string`, `relDir: string`, `ignoreDirs: readonly string[]`, `out: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `normDir`: Calls `normalizeRelPosix(relDir)`.
2. **If** `isIgnoredDir(normDir, ignoreDirs)`:
   1. Returns `void`.
3. Stores as `fullDir`: Calls `path.resolve(root, normDir)`.
4. **If** `!fs.existsSync(fullDir)`:
   1. Returns `void`.
5. **Loops (for-of)** over `const entry of fs.readdirSync(fullDir, { withFileTypes: true })`:
   1. **If** `SKIP_DIR_NAMES.has(entry.name)`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L900`).
   2. Stores as `childRel`: Calls `normalizeRelPosix(path.posix.join(normDir, entry.name))`.
   3. **If** `entry.isDirectory()`:
      1. **If** `entry.name === "test" || entry.name === "tests" || entry.name === "__tests__"`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L903`).
      2. **If** `isIgnoredDir(childRel, ignoreDirs)`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L904`).
      3. Calls `walkSourceFiles(root, childRel, ignoreDirs, out)`.
      **Otherwise:**
         1. **If** `entry.isFile() && SOURCE_FILE_RE.test(entry.name) && !entry.name.endsWith(".d.t…`:
            1. Calls `out.push(childRel)`.

<details>
<summary>Details & Provenance (`registry.ts:L894-L915`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/registry.ts:894-915` (offsets `33801..34744`, hash `f68c9da99d8b`)

</details>

### `isPythonDocstringPrefix` (function)

- **Inputs:** `prefixOut: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `trimmed`: Calls `prefixOut.trim()`.
2. Returns `trimmed === "" || /^[rRuUbBfF]{1,2}$/.test(trimmed)`.

<details>
<summary>Details & Provenance (`registry.ts:L917-L920`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:917-920` (offsets `34746..34908`, hash `415173c2648c`)

</details>

### `stripPythonCommentsPreservingLines` (function)

- **Inputs:** `content: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `rawLines`: Calls `content.split(/\r?\n/)`.
2. Sets `result` to `[]`.
3. Sets `tripleQuote` to `undefined`.
4. Sets `tripleIsDocstring` to `false`.
5. Sets `tripleIsRaw` to `false`.
6. **Loops (for-of)** over `const rawLine of rawLines`:
   1. Sets `out` to `""`.
   2. Sets `singleQuote` to `undefined`.
   3. Sets `singleIsRaw` to `false`.
   4. Sets `escaped` to `false`.
   5. **Loops (for)** over `let i = 0; i < rawLine.length; i += 1`:
      1. Sets `ch` to `rawLine[i]`.
      2. **If** `tripleQuote`:
         1. **If** `escaped`:
            1. Mutates state: escaped = false.
            2. **If** `!tripleIsDocstring`:
               1. Mutates state: out += ch.
            3. **[Opaque expression]** `continue;` (`registry.ts:L942`).
         2. **If** `!tripleIsRaw && ch === "\\"`:
            1. Mutates state: escaped = true.
            2. **If** `!tripleIsDocstring`:
               1. Mutates state: out += ch.
            3. **[Opaque expression]** `continue;` (`registry.ts:L947`).
         3. **If** `rawLine.startsWith(tripleQuote, i)`:
            1. **If** `!tripleIsDocstring`:
               1. Mutates state: out += tripleQuote.
               **Otherwise:**
                  1. Mutates state: out += " ".
            2. Mutates state: i += 2.
            3. Mutates state: tripleQuote = undefined.
            4. Mutates state: tripleIsDocstring = false.
            5. Mutates state: tripleIsRaw = false.
            6. **[Opaque expression]** `continue;` (`registry.ts:L956`).
         4. **If** `!tripleIsDocstring`:
            1. Mutates state: out += ch.
         5. **[Opaque expression]** `continue;` (`registry.ts:L959`).
      3. **If** `singleQuote`:
         1. Mutates state: out += ch.
         2. **If** `escaped`:
            1. Mutates state: escaped = false.
            2. **[Opaque expression]** `continue;` (`registry.ts:L966`).
         3. **If** `!singleIsRaw && ch === "\\"`:
            1. Mutates state: escaped = true.
            2. **[Opaque expression]** `continue;` (`registry.ts:L970`).
         4. **If** `ch === singleQuote`:
            1. Mutates state: singleQuote = undefined.
            2. Mutates state: singleIsRaw = false.
         5. **[Opaque expression]** `continue;` (`registry.ts:L976`).
      4. **If** `ch === "#"`:
         1. **[Opaque expression]** `break;` (`registry.ts:L980`).
      5. **If** `(ch === '"' || ch === "'") && rawLine.startsWith(ch.repeat(3), i)`:
         1. Stores as `prevSlice`: Calls `rawLine.slice(Math.max(0, i - 2), i)`.
         2. Sets `isRaw` to `/[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice)`.
         3. Mutates state: tripleQuote = (ch === '"' ? '"""' : "'''").
         4. Mutates state: tripleIsDocstring = isPythonDocstringPrefix(out).
         5. Mutates state: tripleIsRaw = isRaw.
         6. **If** `tripleIsDocstring`:
            1. Mutates state: out = "".
            **Otherwise:**
               1. Mutates state: out += tripleQuote.
         7. Mutates state: i += 2.
         8. **[Opaque expression]** `continue;` (`registry.ts:L995`).
      6. **If** `ch === '"' || ch === "'"`:
         1. Stores as `prevSlice`: Calls `rawLine.slice(Math.max(0, i - 2), i)`.
         2. Mutates state: singleIsRaw = /[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice).
         3. Mutates state: singleQuote = ch.
         4. Mutates state: out += ch.
         5. **[Opaque expression]** `continue;` (`registry.ts:L1003`).
      7. Mutates state: out += ch.
   6. Calls `result.push(out)`.
7. Returns `result`.

<details>
<summary>Details & Provenance (`registry.ts:L922-L1011`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:922-1011` (offsets `34910..37292`, hash `7feb9415c287`)

</details>

### `matchRustRawStringStart` (function)

- **Inputs:** `line: string`, `idx: number`
- **Contract (declared/inferred):** Returns `{ hashes: number; quoteIdx: number; } | undefined`

**Execution sequence:**
1. Sets `ch` to `line[idx]`.
2. **If** `ch !== "r"`:
   1. Returns `undefined`.
3. **If** `idx > 0 && /[A-Za-z0-9_]/.test(line[idx - 1]!)`:
   1. Sets `prev` to `line[idx - 1]`.
   2. Sets `beforePrev` to `idx > 1 ? line[idx - 2] : undefined`.
   3. **If** `!((prev === "b" || prev === "c") && (!beforePrev || !/[A-Za-z0-9_]/.test(before…`:
      1. Returns `undefined`.
4. Sets `j` to `idx + 1`.
5. **Loops (while)** over `j < line.length && line[j] === "#"`:
   1. Mutates state: j += 1.
6. **If** `line[j] === '"'`:
   1. Returns `{ hashes: j - idx - 1, quoteIdx: j }`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L1013-L1029`, status: explained)</summary>

- Raw return type: `{ hashes: number; quoteIdx: number; } | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:1013-1029` (offsets `37294..37917`, hash `88dbce16bb97`)

</details>

### `matchCharLiteralEnd` (function)

- **Inputs:** `line: string`, `idx: number`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. **If** `line[idx] !== "'"`:
   1. Returns `undefined`.
2. Sets `next` to `line[idx + 1]`.
3. **If** `!next || next === "'"`:
   1. Returns `undefined`.
4. **If** `next === "\\"`:
   1. **If** `line[idx + 2] === "u" && line[idx + 3] === "{"`:
      1. Stores as `closeBrace`: Calls `line.indexOf("}", idx + 4)`.
      2. **If** `closeBrace > 0 && line[closeBrace + 1] === "'"`:
         1. Returns `closeBrace + 1`.
   2. **If** `line[idx + 2] === "x" && line[idx + 5] === "'"`:
      1. Returns `idx + 5`.
   3. **If** `line[idx + 2] && line[idx + 3] === "'"`:
      1. Returns `idx + 3`.
   4. Returns `undefined`.
5. **If** `line[idx + 2] === "'"`:
   1. Returns `idx + 2`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`registry.ts:L1031-L1046`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/emulate/registry.ts:1031-1046` (offsets `37919..38566`, hash `f3a6fbf6d45e`)

</details>

### `stripNestedCStyleCommentsPreservingLines` (function)

- **Inputs:** `content: string`, `ext: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `rawLines`: Calls `content.split(/\r?\n/)`.
2. Sets `result` to `[]`.
3. Sets `blockDepth` to `0`.
4. Sets `rustRawHashes` to `undefined`.
5. Sets `tripleDoubleQuote` to `false`.
6. Sets `isRust` to `ext === ".rs"`.
7. Sets `isSwiftOrKotlin` to `ext === ".swift" || ext === ".kt"`.
8. **Loops (for-of)** over `const rawLine of rawLines`:
   1. Sets `out` to `""`.
   2. Sets `inDoubleQuote` to `false`.
   3. Sets `escaped` to `false`.
   4. **Loops (for)** over `let i = 0; i < rawLine.length; i += 1`:
      1. Sets `ch` to `rawLine[i]`.
      2. Sets `next` to `rawLine[i + 1]`.
      3. **If** `blockDepth > 0`:
         1. **If** `ch === "/" && next === "*"`:
            1. Mutates state: blockDepth += 1.
            2. Mutates state: i += 1.
            **Otherwise:**
               1. **If** `ch === "*" && next === "/"`:
                  1. Mutates state: blockDepth -= 1.
                  2. Mutates state: i += 1.
                  3. **If** `blockDepth === 0`:
                     1. Mutates state: out += " ".
         2. **[Opaque expression]** `continue;` (`registry.ts:L1075`).
      4. **If** `rustRawHashes !== undefined`:
         1. Mutates state: out += ch.
         2. **If** `ch === '"'`:
            1. Sets `matched` to `true`.
            2. **Loops (for)** over `let h = 0; h < rustRawHashes; h += 1`:
               1. **If** `rawLine[i + 1 + h] !== "#"`:
                  1. Mutates state: matched = false.
                  2. **[Opaque expression]** `break;` (`registry.ts:L1085`).
            3. **If** `matched`:
               1. Mutates state: out += "#".repeat(rustRawHashes).
               2. Mutates state: i += rustRawHashes.
               3. Mutates state: rustRawHashes = undefined.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1094`).
      5. **If** `tripleDoubleQuote`:
         1. Mutates state: out += ch.
         2. **If** `rawLine.startsWith('"""', i)`:
            1. Mutates state: out += '""'.
            2. Mutates state: i += 2.
            3. Mutates state: tripleDoubleQuote = false.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1104`).
      6. **If** `inDoubleQuote`:
         1. Mutates state: out += ch.
         2. **If** `escaped`:
            1. Mutates state: escaped = false.
            2. **[Opaque expression]** `continue;` (`registry.ts:L1111`).
         3. **If** `ch === "\\"`:
            1. Mutates state: escaped = true.
            2. **[Opaque expression]** `continue;` (`registry.ts:L1115`).
         4. **If** `ch === '"'`:
            1. Mutates state: inDoubleQuote = false.
         5. **[Opaque expression]** `continue;` (`registry.ts:L1120`).
      7. **If** `ch === "/" && next === "/"`:
         1. **[Opaque expression]** `break;` (`registry.ts:L1124`).
      8. **If** `ch === "/" && next === "*"`:
         1. Mutates state: blockDepth += 1.
         2. Mutates state: i += 1.
         3. Mutates state: out += " ".
         4. **[Opaque expression]** `continue;` (`registry.ts:L1130`).
      9. **If** `isRust && ch === "r"`:
         1. Stores as `rawStart`: Calls `matchRustRawStringStart(rawLine, i)`.
         2. **If** `rawStart`:
            1. Mutates state: out += rawLine.slice(i, rawStart.quoteIdx + 1).
            2. Mutates state: i = rawStart.quoteIdx.
            3. Mutates state: rustRawHashes = rawStart.hashes.
            4. **[Opaque expression]** `continue;` (`registry.ts:L1139`).
      10. **If** `isSwiftOrKotlin && rawLine.startsWith('"""', i)`:
         1. Mutates state: out += '"""'.
         2. Mutates state: i += 2.
         3. Mutates state: tripleDoubleQuote = true.
         4. **[Opaque expression]** `continue;` (`registry.ts:L1147`).
      11. **If** `ch === '"'`:
         1. Mutates state: inDoubleQuote = true.
         2. Mutates state: out += ch.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1153`).
      12. **If** `ch === "'" && (isRust || ext === ".kt")`:
         1. Stores as `end`: Calls `matchCharLiteralEnd(rawLine, i)`.
         2. **If** `end !== undefined`:
            1. Mutates state: out += rawLine.slice(i, end + 1).
            2. Mutates state: i = end.
            3. **[Opaque expression]** `continue;` (`registry.ts:L1161`).
      13. Mutates state: out += ch.
   5. Calls `result.push(out)`.
9. Returns `result`.

<details>
<summary>Details & Provenance (`registry.ts:L1048-L1170`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:1048-1170` (offsets `38568..41493`, hash `731bed4e5a3e`)

</details>

### `stripCommentsPreservingLines` (exported function)

- **Author intent (jsdoc):** Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.
- **Inputs:** `content: string`, `ext: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `lowerExt`: Calls `ext.toLowerCase()`.
2. **If** `lowerExt === ".py"`:
   1. Returns result of: Calls `stripPythonCommentsPreservingLines(content)`.
3. **If** `lowerExt === ".rs" || lowerExt === ".swift" || lowerExt === ".kt"`:
   1. Returns result of: Calls `stripNestedCStyleCommentsPreservingLines(content, lowerExt)`.
4. Sets `out` to `""`.
5. Sets `state` to `"code"`.
6. Sets `inRegexCharClass` to `false`.
7. Sets `braceDepth` to `0`.
8. Sets `templateDepths` to `[]`.
9. Sets `canStartRegex` to `true`.
10. **Loops (for)** over `let i = 0; i < content.length; i += 1`:
   1. Sets `ch` to `content[i]`.
   2. Sets `next` to `content[i + 1]`.
   3. **If** `state === "line-comment"`:
      1. **If** `ch === "\n"`:
         1. Mutates state: out += "\n".
         2. Mutates state: state = "code".
      2. **[Opaque expression]** `continue;` (`registry.ts:L1215`).
   4. **If** `state === "block-comment"`:
      1. **If** `ch === "*" && next === "/"`:
         1. Mutates state: out += " ".
         2. Mutates state: i += 1.
         3. Mutates state: state = "code".
         **Otherwise:**
            1. **If** `ch === "\n"`:
               1. Mutates state: out += "\n".
      2. **[Opaque expression]** `continue;` (`registry.ts:L1226`).
   5. **If** `state === "single" || state === "double" || state === "template"`:
      1. **If** `ch === "\\" && i + 1 < content.length`:
         1. **If** `next === "\r" && content[i + 2] === "\n"`:
            1. Mutates state: out += "\\\n".
            2. Mutates state: i += 2.
            **Otherwise:**
               1. Mutates state: out += ch + next.
               2. Mutates state: i += 1.
         2. **[Opaque expression]** `continue;` (`registry.ts:L1238`).
      2. **If** `state === "template"`:
         1. **If** `ch === "`"`:
            1. Mutates state: out += ch.
            2. Mutates state: state = "code".
            3. Mutates state: canStartRegex = false.
            4. **[Opaque expression]** `continue;` (`registry.ts:L1245`).
         2. **If** `ch === "$" && next === "{"`:
            1. Mutates state: out += "${".
            2. Mutates state: i += 1.
            3. Calls `templateDepths.push(braceDepth)`.
            4. Mutates state: braceDepth += 1.
            5. Mutates state: state = "code".
            6. Mutates state: canStartRegex = true.
            7. **[Opaque expression]** `continue;` (`registry.ts:L1254`).
         **Otherwise:**
            1. Sets `delim` to `state === "single" ? "'" : '"'`.
            2. **If** `ch === delim`:
               1. Mutates state: out += ch.
               2. Mutates state: state = "code".
               3. Mutates state: canStartRegex = false.
               4. **[Opaque expression]** `continue;` (`registry.ts:L1262`).
            3. **If** `ch === "\n"`:
               1. Mutates state: out += "\n".
               2. Mutates state: state = "code".
               3. Mutates state: canStartRegex = true.
               4. **[Opaque expression]** `continue;` (`registry.ts:L1268`).
      3. **If** `ch !== "\r"`:
         1. Mutates state: out += ch.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1272`).
   6. **If** `state === "regex"`:
      1. **If** `ch === "\\" && i + 1 < content.length && next !== "\n" && next !== "\r"`:
         1. Mutates state: out += ch + next.
         2. Mutates state: i += 1.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1279`).
      2. **If** `ch === "["`:
         1. Mutates state: inRegexCharClass = true.
         2. Mutates state: out += ch.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1284`).
      3. **If** `ch === "]"`:
         1. Mutates state: inRegexCharClass = false.
         2. Mutates state: out += ch.
         3. **[Opaque expression]** `continue;` (`registry.ts:L1289`).
      4. **If** `ch === "/" && !inRegexCharClass`:
         1. Mutates state: out += ch.
         2. Mutates state: state = "code".
         3. Mutates state: canStartRegex = false.
         4. **[Opaque expression]** `continue;` (`registry.ts:L1295`).
      5. **If** `ch === "\n"`:
         1. Mutates state: inRegexCharClass = false.
         2. Mutates state: out += "\n".
         3. Mutates state: state = "code".
         4. Mutates state: canStartRegex = true.
         5. **[Opaque expression]** `continue;` (`registry.ts:L1302`).
      6. **If** `ch !== "\r"`:
         1. Mutates state: out += ch.
      7. **[Opaque expression]** `continue;` (`registry.ts:L1305`).
   7. **If** `ch === "\r"`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L1308`).
   8. **If** `ch === "/" && next === "/"`:
      1. Mutates state: state = "line-comment".
      2. Mutates state: i += 1.
      3. **[Opaque expression]** `continue;` (`registry.ts:L1312`).
   9. **If** `ch === "/" && next === "*"`:
      1. Mutates state: state = "block-comment".
      2. Mutates state: out += " ".
      3. Mutates state: i += 1.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1318`).
   10. **If** `ch === "/" && canStartRegex`:
      1. Mutates state: state = "regex".
      2. Mutates state: inRegexCharClass = false.
      3. Mutates state: out += ch.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1324`).
   11. **If** `ch === "'"`:
      1. Mutates state: state = "single".
      2. Mutates state: out += ch.
      3. **[Opaque expression]** `continue;` (`registry.ts:L1329`).
   12. **If** `ch === '"'`:
      1. Mutates state: state = "double".
      2. Mutates state: out += ch.
      3. **[Opaque expression]** `continue;` (`registry.ts:L1334`).
   13. **If** `ch === "`"`:
      1. Mutates state: state = "template".
      2. Mutates state: out += ch.
      3. **[Opaque expression]** `continue;` (`registry.ts:L1339`).
   14. **If** `ch === "{"`:
      1. Mutates state: braceDepth += 1.
      2. Mutates state: out += ch.
      3. Mutates state: canStartRegex = true.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1345`).
   15. **If** `ch === "}"`:
      1. Mutates state: braceDepth = Math.max(0, braceDepth - 1).
      2. Mutates state: out += ch.
      3. **If** `templateDepths.length > 0 && templateDepths[templateDepths.length - 1] === brac…`:
         1. Calls `templateDepths.pop()`.
         2. Mutates state: state = "template".
         **Otherwise:**
            1. Mutates state: canStartRegex = true.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1356`).
   16. **If** `/[A-Za-z_$]/.test(ch)`:
      1. Sets `end` to `i + 1`.
      2. **Loops (while)** over `end < content.length && /[A-Za-z0-9_$]/.test(content[end]!)`:
         1. Mutates state: end += 1.
      3. Stores as `word`: Calls `content.slice(i, end)`.
      4. Mutates state: out += word.
      5. Mutates state: i = end - 1.
      6. Mutates state: canStartRegex = REGEX_PRECEDING_KEYWORDS.has(word).
      7. **[Opaque expression]** `continue;` (`registry.ts:L1365`).
   17. **If** `/[0-9]/.test(ch)`:
      1. Sets `end` to `i + 1`.
      2. **Loops (while)** over `end < content.length && /[0-9A-Za-z_.]/.test(content[end]!)`:
         1. Mutates state: end += 1.
      3. Mutates state: out += content.slice(i, end).
      4. Mutates state: i = end - 1.
      5. Mutates state: canStartRegex = false.
      6. **[Opaque expression]** `continue;` (`registry.ts:L1373`).
   18. **If** `/\s/.test(ch)`:
      1. Mutates state: out += ch.
      2. **[Opaque expression]** `continue;` (`registry.ts:L1377`).
   19. **If** `ch === ")" || ch === "]"`:
      1. Mutates state: out += ch.
      2. Mutates state: canStartRegex = false.
      3. **[Opaque expression]** `continue;` (`registry.ts:L1382`).
   20. **If** `(ch === "+" && next === "+") || (ch === "-" && next === "-")`:
      1. Mutates state: out += ch + next.
      2. Mutates state: i += 1.
      3. Mutates state: canStartRegex = false.
      4. **[Opaque expression]** `continue;` (`registry.ts:L1388`).
   21. Mutates state: out += ch.
   22. Mutates state: canStartRegex = true.
11. Returns result of: Calls `out.split("\n")`.

<details>
<summary>Details & Provenance (`registry.ts:L1192-L1395`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/emulate/registry.ts:1192-1395` (offsets `41815..46803`, hash `cd818d8142f9`)

</details>

### `entryCoversService` (function)

- **Inputs:** `entry: ResolvedEmulatorEntry`, `service: string`, `refs: readonly ExternalServiceReference[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `entrySlug`: Calls `normalizeServiceSlug(entry.service)`.
2. **If** `entrySlug === service`:
   1. Returns `true`.
3. **If** `entry.baseUrlEnv`:
   1. **If** `inferServiceFromEnv(entry.baseUrlEnv) === service`:
      1. Returns `true`.
   2. **Loops (for-of)** over `const ref of refs`:
      1. **If** `ref.kind === "env" && ref.value === entry.baseUrlEnv`:
         1. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`registry.ts:L1397-L1407`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/registry.ts:1397-1407` (offsets `46805..47265`, hash `6d32f620d666`)

</details>

### `auditExternalServices` (exported function)

- **Author intent (jsdoc):** Scan workspace source files across TS/JS/VibeLang/Rust/Python/Solidity/Swift/Kotlin for external URLs, `*_API_KEY`/`*_BASE_URL` env patterns, external SDK imports, and generic HTTP clients, cross-referencing against `emulators/manifest.json` to flag uncovered external services.
- **Inputs:** `root: string`, `options?: AuditExternalServicesOptions`
- **Contract (declared/inferred):** Returns `ExternalServiceAudit`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `manifestPath` to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
3. Stores as `manifestData`: Calls `loadManifest(resolvedRoot, manifestPath)`. *(callee intent: Load and validate `emulators/manifest.json` (returning an empty manifest if absent).)*
4. Stores as `resolvedManifest`: Calls `resolveManifestStatus(resolvedRoot, manifestData, manifestPath)`. *(callee intent: Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.)*
5. Sets `ignoreHosts` to `[ ...(manifestData.ignoreHosts ?? []), ...(options?.ignoreHosts ?? []).map((h) => h…`.
6. Sets `ignoreDirs` to `[ ...(manifestData.ignoreDirs ?? []), ...(options?.ignoreDirs ?? []).map((d) => nor…`.
7. Sets `scanDirs` to `options?.scanDirs ? [...options.scanDirs] : discoverSrcDirs(resolvedRoot, ignoreDir…`.
8. Sets `rawFiles` to `[]`.
9. **Loops (for-of)** over `const dir of scanDirs`:
   1. Calls `walkSourceFiles(resolvedRoot, dir, ignoreDirs, rawFiles)`.
10. Stores as `files`: Calls `[...new Set(rawFiles)].sort()`.
11. Sets `byService` to `new Map<string, ExternalServiceReference[]>()`.
12. Sets `httpClients` to `[]`.
13. Sets `fileHttpClients` to `new Map<string, Set<string>>()`.
14. Sets `fileServices` to `new Map<string, Set<string>>()`.
15. Sets `fileHasBaseUrlEnv` to `new Set<string>()`.
16. Sets `record` to `(ref: ExternalServiceReference): void => { const list = byService.get(ref.service) …`.
17. Sets `recordHttpClient` to `(client: string, value: string, file: string, line: number): void => { if (!httpCli…`.
18. **Loops (for-of)** over `const relFile of files`:
   1. Stores as `ext`: Calls `path.extname(relFile).toLowerCase()`.
   2. Stores as `content`: Calls `fs.readFileSync(path.join(resolvedRoot, relFile), "utf8")`.
   3. Stores as `lines`: Calls `stripCommentsPreservingLines(content, ext)`. *(callee intent: Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.)*
   4. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
      1. Sets `line` to `lines[i]`.
      2. **If** `!line.trim()`:
         1. **[Opaque expression]** `continue;` (`registry.ts:L1472`).
      3. Sets `lineNo` to `i + 1`.
      4. **If** `ext === ".rs"`:
         1. **If** `line.includes("use ") || line.includes("extern ")`:
            1. Mutates state: RUST_USE_OR_EXTERN_RE.lastIndex = 0.
            2. **Loops (for-of)** over `const match of line.matchAll(RUST_USE_OR_EXTERN_RE)`:
               1. Sets `crateName` to `match[1]`.
               2. Stores as `service`: Calls `inferServiceFromRustCrate(crateName)`.
               3. **If** `service`:
                  1. Calls `record({ kind: "sdk", service, value: crateName, file: relFile, line: lineNo })`.
               4. **If** `RUST_HTTP_CLIENTS.has(crateName)`:
                  1. Calls `recordHttpClient(crateName, crateName, relFile, lineNo)`.
         2. **If** `line.includes("::")`:
            1. Mutates state: RUST_QUALIFIED_HTTP_RE.lastIndex = 0.
            2. **Loops (for-of)** over `const match of line.matchAll(RUST_QUALIFIED_HTTP_RE)`:
               1. Sets `client` to `match[1]`.
               2. Calls `recordHttpClient(client, `${client}::`, relFile, lineNo)`.
         **Otherwise:**
            1. **If** `ext === ".py"`:
               1. Sets `effectiveLine` to `line`.
               2. **If** `/^\s*(?:from\s+[A-Za-z0-9_.]+\s+import\b|import\s+)/.test(line)`:
                  1. Sets `openParens` to `(line.match(/\(/g)?.length ?? 0) - (line.match(/\)/g)?.length ?? 0)`.
                  2. Sets `needsContinuation` to `openParens > 0 || line.trimEnd().endsWith("\\")`.
                  3. Sets `nextIdx` to `i`.
                  4. Sets `joinedParts` to `[line.trimEnd().replace(/\\$/, "")]`.
                  5. **Loops (while)** over `needsContinuation && nextIdx + 1 < lines.length`:
                     1. Mutates state: nextIdx += 1.
                     2. Sets `cont` to `lines[nextIdx]`.
                     3. Mutates state: openParens += (cont.match(/\(/g)?.length ?? 0) - (cont.match(/\)/g)?.leng….
                     4. Calls `joinedParts.push(cont.trim().replace(/\\$/, ""))`.
                     5. Mutates state: needsContinuation = openParens > 0 || cont.trimEnd().endsWith("\\").
                  6. Mutates state: effectiveLine = joinedParts.join(" ").replace(/[()]/g, " ").
                  7. Mutates state: i = nextIdx.
               3. Stores as `fromMatch`: Calls `PY_FROM_IMPORT_RE.exec(effectiveLine)`.
               4. **If** `fromMatch`:
                  1. Sets `modPath` to `fromMatch[1]`.
                  2. Sets `imported` to `fromMatch[2]`.
                  3. Stores as `service`: Calls `inferServiceFromPythonModule(modPath)`.
                  4. **If** `!service && modPath === "google" && /\bgenai\b/.test(imported)`:
                     1. Mutates state: service = "google-ai".
                  5. **If** `service`:
                     1. Calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
                  6. Stores as `pyClient`: Calls `inferPythonOutboundClient(modPath, imported)`.
                  7. **If** `pyClient`:
                     1. Calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
                  **Otherwise:**
                     1. Stores as `impMatch`: Calls `PY_IMPORT_RE.exec(effectiveLine)`.
                     2. **If** `impMatch`:
                        1. **Loops (for-of)** over `const rawPart of impMatch[1]!.split(",")`:
                           1. Stores as `modPath`: Calls `rawPart.trim().split(/\s+as\s+/i, 1)[0]?.trim()`.
                           2. **If** `!modPath`:
                              1. **[Opaque expression]** `continue;` (`registry.ts:L1525`).
                           3. Stores as `service`: Calls `inferServiceFromPythonModule(modPath)`.
                           4. **If** `service`:
                              1. Calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
                           5. Stores as `pyClient`: Calls `inferPythonOutboundClient(modPath)`.
                           6. **If** `pyClient`:
                              1. Calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
               **Otherwise:**
                  1. **If** `ext === ".swift"`:
                     1. Stores as `swiftMatch`: Calls `SWIFT_IMPORT_RE.exec(line)`.
                     2. **If** `swiftMatch`:
                        1. Sets `mod` to `swiftMatch[1]`.
                        2. **If** `Object.hasOwn(SWIFT_SDK_TO_SERVICE, mod)`:
                           1. Calls `record({ kind: "sdk", service: SWIFT_SDK_TO_SERVICE[mod]!, value: mod, file: relFile, l…`.
                     3. **If** `line.includes("URLSession")`:
                        1. Mutates state: SWIFT_HTTP_RE.lastIndex = 0.
                        2. **Loops (for-of)** over `const match of line.matchAll(SWIFT_HTTP_RE)`:
                           1. Calls `recordHttpClient("URLSession", match[1]!, relFile, lineNo)`.
                     **Otherwise:**
                        1. **If** `ext === ".kt"`:
                           1. Stores as `ktMatch`: Calls `KOTLIN_IMPORT_RE.exec(line)`.
                           2. **If** `ktMatch`:
                              1. Sets `impPath` to `ktMatch[1]`.
                              2. Stores as `service`: Calls `inferServiceFromKotlinImport(impPath)`.
                              3. **If** `service`:
                                 1. Calls `record({ kind: "sdk", service, value: impPath, file: relFile, line: lineNo })`.
                              4. Stores as `httpClient`: Calls `inferHttpClientFromKotlinImport(impPath)`.
                              5. **If** `httpClient`:
                                 1. Calls `recordHttpClient(httpClient, impPath, relFile, lineNo)`.
                           3. **If** `line.includes("OkHttpClient")`:
                              1. Mutates state: KOTLIN_HTTP_RE.lastIndex = 0.
                              2. **Loops (for-of)** over `const match of line.matchAll(KOTLIN_HTTP_RE)`:
                                 1. Calls `recordHttpClient("okhttp3", match[1]!, relFile, lineNo)`.
                           **Otherwise:**
                              1. **If** `line.includes("from") || line.includes("import") || line.includes("require")`:
                                 1. Mutates state: IMPORT_SPECIFIER_RE.lastIndex = 0.
                                 2. **Loops (for-of)** over `const match of line.matchAll(IMPORT_SPECIFIER_RE)`:
                                    1. Sets `specifier` to `match[1]`.
                                    2. Stores as `service`: Calls `inferServiceFromSdk(specifier)`.
                                    3. **If** `service`:
                                       1. Calls `record({ kind: "sdk", service, value: specifier, file: relFile, line: lineNo })`.
      5. **If** `line.includes("://")`:
         1. Mutates state: URL_LITERAL_RE.lastIndex = 0.
         2. **Loops (for-of)** over `const match of line.matchAll(URL_LITERAL_RE)`:
            1. Sets `rawUrl` to `match[1]`.
            2. Stores as `schemeEnd`: Calls `rawUrl.indexOf("://")`.
            3. Sets `authority` to `schemeEnd >= 0 ? rawUrl.slice(schemeEnd + 3).split(/[/?#]/, 1)[0] ?? "" : ""`.
            4. **If** `!authority || /[{}$\\]/.test(authority)`:
               1. **[Opaque expression]** `continue;` (`registry.ts:L1579`).
            5. **Runs protected scope** with failure handling:
               1. Sets `parsed` to `new URL(rawUrl.replace(/\$\{[^}]+\}|\{[^}]*\}/g, "placeholder"))`.
               2. Stores as `service`: Calls `inferServiceFromHost(parsed.hostname, parsed.pathname, ignoreHosts)`.
               3. **If** `service`:
                  1. Calls `record({ kind: "url", service, value: rawUrl, file: relFile, line: lineNo })`.
               **On failure** (`any exception`): handles via `undefined`.
      6. **If** `line.includes("_")`:
         1. Mutates state: ENV_PATTERN_RE.lastIndex = 0.
         2. **Loops (for-of)** over `const match of line.matchAll(ENV_PATTERN_RE)`:
            1. Sets `envName` to `match[1]`.
            2. **If** `BASE_URL_ENV_RE.test(envName)`:
               1. Calls `fileHasBaseUrlEnv.add(relFile)`.
            3. Stores as `service`: Calls `inferServiceFromEnv(envName)`.
            4. **If** `service && service !== "app" && service !== "vite" && service !== "public" && s…`:
               1. Calls `record({ kind: "env", service, value: envName, file: relFile, line: lineNo })`.
19. Sets `services` to `[]`.
20. **Loops (for-of)** over `const service of [...byService.keys()].sort()`:
   1. Stores as `references`: Calls `byService.get(service)`.
   2. Stores as `manifestEntry`: Calls `resolvedManifest.entries.find((entry) => entryCoversService(entry, service, references))`.
   3. Calls `services.push({ service, covered: manifestEntry !== undefined, ...(manifestEntry ? { ma…`.
21. Stores as `covered`: Calls `services.filter((s) => s.covered)`.
22. Stores as `uncovered`: Calls `services.filter((s) => !s.covered)`.
23. Sets `coveredServiceSet` to `new Set(covered.map((s) => s.service))`.
24. Sets `warnings` to `[]`.
25. **Loops (for-of)** over `const [relFile, clients] of [...fileHttpClients.entries()].sort(([a], [b]) =>…`:
   1. **If** `fileHasBaseUrlEnv.has(relFile)`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L1624`).
   2. Stores as `referencedServices`: Calls `fileServices.get(relFile)`.
   3. Sets `hasCoveredService` to `referencedServices ? [...referencedServices].some((svc) => coveredServiceSet.has(sv…`.
   4. **If** `hasCoveredService`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L1629`).
   5. Calls `warnings.push( `${relFile}: imports generic HTTP client (${[...clients].sort().join(", …`.
26. Returns `{ ok: uncovered.length === 0, root: resolvedRoot, scannedFiles: files.length, manifest: r…`.

<details>
<summary>Details & Provenance (`registry.ts:L1414-L1646`, status: explained)</summary>

- Raw return type: `ExternalServiceAudit`
- Source span: `packages/vibestack/src/emulate/registry.ts:1414-1646` (offsets `47563..57741`, hash `5a74c961175c`)

</details>

### `toFetchHandler` (function)

- **Inputs:** `target: EmulateServiceInput`
- **Contract (declared/inferred):** Returns `FetchEmulatorLike`

**Execution sequence:**
1. **If** `typeof target === "function"`:
   1. Returns `{ fetch: target }`.
2. Returns `target`.

<details>
<summary>Details & Provenance (`registry.ts:L1676-L1681`, status: explained)</summary>

- Raw return type: `FetchEmulatorLike`
- Source span: `packages/vibestack/src/emulate/registry.ts:1676-1681` (offsets `58960..59124`, hash `cbc4eb01e4b7`)

</details>

### `writeFetchResponse` (function)

- **Inputs:** `fetchRes: Response`, `outgoing: ServerResponse`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `outgoing.writableEnded || outgoing.destroyed`:
   1. Returns `void`.
2. Sets `headers` to `{ ...CORS_HEADERS }`.
3. Sets `setCookies` to `typeof fetchRes.headers.getSetCookie === "function" ? fetchRes.headers.getSetCookie…`.
4. Calls `fetchRes.headers.forEach((value, key) => { const lower = key.toLowerCase(); if (lower =…`.
5. **If** `setCookies.length > 0`:
   1. Mutates state: headers["set-cookie"] = setCookies.
6. **If** `fetchRes.status === 204 || fetchRes.status === 304 || fetchRes.body === null`:
   1. Calls `outgoing.writeHead(fetchRes.status, headers)`.
   2. Calls `outgoing.end()`.
   3. Returns `void`.
7. Calls `outgoing.writeHead(fetchRes.status, headers)`.
8. Calls `outgoing.flushHeaders()`.
9. Stores as `reader`: Calls `fetchRes.body.getReader()`.
10. Sets `onClose` to `(): void => { void reader.cancel().catch(() => undefined); }`.
11. Calls `outgoing.once("close", onClose)`.
12. **Ensures cleanup afterwards** around:
   1. **Loops (while)** over `!outgoing.writableEnded && !outgoing.destroyed`:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`registry.ts:L1712`).
      3. **If** `value && value.byteLength > 0`:
         1. Stores as `canContinue`: Calls `outgoing.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))`.
         2. **If** `!canContinue && !outgoing.writableEnded && !outgoing.destroyed`:
            1. **[Opaque expression]** `new Promise<void>((resolve) => { const doneWait = (): void => { outgoing.off("drain…` (`registry.ts:L1716-L1726`).
   **Always afterwards (finally):**
      1. Calls `outgoing.off("close", onClose)`.
      2. **If** `!outgoing.writableEnded && !outgoing.destroyed`:
         1. Calls `outgoing.end()`.

<details>
<summary>Details & Provenance (`registry.ts:L1683-L1736`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/emulate/registry.ts:1683-1736` (offsets `59126..61109`, hash `97d7c3db1396`)

</details>

### `toWebRequest` (function)

- **Inputs:** `parsed: ParsedRequest`, `origin: string`
- **Contract (declared/inferred):** Returns `Request`

**Execution sequence:**
1. Sets `effectiveOrigin` to `parsed.headers.host ? `http://${parsed.headers.host}` : origin`.
2. Sets `url` to `new URL(parsed.url.pathname + parsed.url.search, effectiveOrigin)`.
3. Sets `headers` to `new Headers()`.
4. **Loops (for-of)** over `const [k, v] of Object.entries(parsed.headers)`:
   1. **If** `k === "host" || k === "content-length"`:
      1. **[Opaque expression]** `continue;` (`registry.ts:L1743`).
   2. Mutates state: Stores `k` → `v` in `headers`.
5. Mutates state: Stores `"x-vibestack-namespace"` → `parsed.namespace` in `headers`.
6. Sets `hasBody` to `parsed.method !== "GET" && parsed.method !== "HEAD" && parsed.rawBytes.byteLength >…`.
7. Returns `new Request(url.toString(), { method: parsed.method, headers, ...(hasBody ? { body: new U…`.

<details>
<summary>Details & Provenance (`registry.ts:L1738-L1753`, status: explained)</summary>

- Raw return type: `Request`
- Source span: `packages/vibestack/src/emulate/registry.ts:1738-1753` (offsets `61111..61845`, hash `8cabc9bf2dda`)

</details>

### `wrapEmulateService` (exported function)

- **Author intent (jsdoc):** Wrap a `vercel-labs/emulate` (`@emulators/core`) or standard Web Fetch emulator handler inside Vibestack's loopback HTTP server, adding `/__control/*`, `FaultArmory`, `RequestLog`, and namespace headers.
- **Inputs:** `config: WrapEmulateServiceOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<WrappedEmulateService>`

**Execution sequence:**
1. Stores as `handler`: Calls `toFetchHandler(config.target)`.
2. Sets `serviceName` to `config.service || handler.name || "emulate-service"`.
3. Sets `boundOrigin` to ``http://${config.options?.host ?? "127.0.0.1"}:${config.options?.port ?? 0}``.
4. Stores as `running`: Awaits `createEmulatorServer<{ readonly service: string; readonly requests: number }>({ options…`.
5. Mutates state: boundOrigin = running.origin.
6. Returns `{ ...running, service: serviceName, }`.

<details>
<summary>Details & Provenance (`registry.ts:L1759-L1784`, status: explained)</summary>

- Raw return type: `Promise<WrappedEmulateService>`
- Source span: `packages/vibestack/src/emulate/registry.ts:1759-1784` (offsets `62065..63094`, hash `daf13b253a1c`)

</details>
