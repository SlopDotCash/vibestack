# registry.ts

*Source: [packages/vibestack/src/emulate/registry.ts](../../../../../packages/vibestack/src/emulate/registry.ts) · TypeScript · rev `e12dcfdc461d`*

## Types & Contracts

- **`EmulatorKind`** *(type)* — "http" | "website" | "ws" | "grpc" | "llm" | "voice" | "image" | "maps" | "custom" · [registry.ts:23](../../../../../packages/vibestack/src/emulate/registry.ts#L23)
- **`EmulatorProvider`** *(type)* — "emulate-builtin" | "vibestack-custom" | "local-model" | "canned-fixture" · [registry.ts:24](../../../../../packages/vibestack/src/emulate/registry.ts#L24)
- **`EmulatorVerificationStatus`** *(type)* — "verified" | "unverified" | "stale" · [registry.ts:25](../../../../../packages/vibestack/src/emulate/registry.ts#L25)
- **`EmulatorEntry`** *(interface)* — Single emulated external service entry recorded in `emulators/manifest.json`. (readonly `service: string`, readonly `kind: EmulatorKind`, readonly `provider: EmulatorProvider`, readonly `baseUrlEnv: string`, readonly `docsUrl?: string`, readonly `files: readonly string[]`, readonly `status: EmulatorVerificationStatus`, readonly `contractHash: string`, readonly `verifiedAt?: string`, readonly `verifiedEndpoints?: readonly string[]`, readonly `capturesDir?: string`, readonly `notes?: string`, readonly `startCommand?: string`, readonly `port?: number`, readonly `healthPath?: string`) · [registry.ts:28–44](../../../../../packages/vibestack/src/emulate/registry.ts#L28-L44)
- **`EmulatorManifest`** *(interface)* — Root manifest schema persisted at `emulators/manifest.json`. (readonly `version: 1`, readonly `entries: readonly EmulatorEntry[]`, readonly `ignoreHosts?: readonly string[]`, readonly `ignoreDirs?: readonly string[]`) · [registry.ts:47–54](../../../../../packages/vibestack/src/emulate/registry.ts#L47-L54)
- **`ResolvedEmulatorEntry`** *(interface)* — Entry decorated with live hash resolution and staleness diagnostics. (readonly `currentContractHash: string`, readonly `effectiveStatus: EmulatorVerificationStatus`, readonly `missingFiles: readonly string[]`, readonly `reason?: string`) · [registry.ts:57–62](../../../../../packages/vibestack/src/emulate/registry.ts#L57-L62)
- **`ResolvedManifestStatus`** *(interface)* — Summary of resolved verification statuses across all manifest entries. (readonly `manifestPath: string`, readonly `exists: boolean`, readonly `entries: readonly ResolvedEmulatorEntry[]`, readonly `summary: { readonly total: number; readonly verified: number; readonly unverifie…`) · [registry.ts:65–75](../../../../../packages/vibestack/src/emulate/registry.ts#L65-L75)
- **`ExternalServiceReference`** *(interface)* — Single external-service reference discovered in source code. (readonly `kind: "url" | "env" | "sdk" | "http-client"`, readonly `service: string`, readonly `value: string`, readonly `file: string`, readonly `line: number`) · [registry.ts:358–364](../../../../../packages/vibestack/src/emulate/registry.ts#L358-L364)
- **`AuditedExternalService`** *(interface)* — Aggregated external service finding cross-referenced against `emulators/manifest.json`. (readonly `service: string`, readonly `covered: boolean`, readonly `manifestEntry?: ResolvedEmulatorEntry`, readonly `references: readonly ExternalServiceReference[]`) · [registry.ts:367–372](../../../../../packages/vibestack/src/emulate/registry.ts#L367-L372)
- **`ExternalServiceAudit`** *(interface)* — Full result returned by {@link auditExternalServices}. (readonly `ok: boolean`, readonly `root: string`, readonly `scannedFiles: number`, readonly `manifest: ResolvedManifestStatus`, readonly `services: readonly AuditedExternalService[]`, readonly `covered: readonly AuditedExternalService[]`, readonly `uncovered: readonly AuditedExternalService[]`, readonly `httpClients: readonly ExternalServiceReference[]`, readonly `warnings: readonly string[]`) · [registry.ts:375–385](../../../../../packages/vibestack/src/emulate/registry.ts#L375-L385)
- **`AuditExternalServicesOptions`** *(interface)* — Options for {@link auditExternalServices}. (readonly `manifestPath?: string`, readonly `scanDirs?: readonly string[]`, readonly `ignoreHosts?: readonly string[]`, readonly `ignoreDirs?: readonly string[]`) · [registry.ts:388–396](../../../../../packages/vibestack/src/emulate/registry.ts#L388-L396)
- **`FetchEmulatorLike`** *(interface)* — Minimal Fetch-compatible handler interface matching `@emulators/core` and Web Fetch emulators. (readonly `name?: string`, `fetch: Response | Promise<Response>`, `reset?: void | Promise<void>`, `snapshot?: unknown | Promise<unknown>`, `restore?: void | Promise<void>`) · [registry.ts:1653–1659](../../../../../packages/vibestack/src/emulate/registry.ts#L1653-L1659)
- **`EmulateServiceInput`** *(type)* — Function or object accepted by {@link wrapEmulateService}. (((request: Request) => Response | Promise<Response>) | FetchEmulatorLike) · [registry.ts:1662](../../../../../packages/vibestack/src/emulate/registry.ts#L1662)
- **`WrapEmulateServiceOptions`** *(interface)* — Options for {@link wrapEmulateService}. (readonly `service: string`, readonly `target: EmulateServiceInput`, readonly `options?: EmulatorOptions`) · [registry.ts:1665–1669](../../../../../packages/vibestack/src/emulate/registry.ts#L1665-L1669)
- **`WrappedEmulateService`** *(interface)* — Running Vibestack-wrapped server over an external Fetch/`vercel-labs/emulate` handler. (readonly `service: string`) · [registry.ts:1672–1674](../../../../../packages/vibestack/src/emulate/registry.ts#L1672-L1674)

## Behavior

### `DEFAULT_MANIFEST_PATH`

Default manifest location relative to project root.

*Returns `"emulators/manifest.json"`.*

Computes `DEFAULT_MANIFEST_PATH` as `"emulators/manifest.json"`.

*Source: [registry.ts:21](../../../../../packages/vibestack/src/emulate/registry.ts#L21)*

### `normalizeRelPosix(file)`

*Takes `file: string`; returns `string`.*

Returns the result of `file.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.

*Source: [registry.ts:81–83](../../../../../packages/vibestack/src/emulate/registry.ts#L81-L83)*

### `validateEntry(raw, index, source)`

*Takes `index: number`, `source: string`; returns `EmulatorEntry`.*

- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Computes `rec` as `raw`.
- Throws `Error` if `rec.service` is not a string or `!rec.service.trim()`.
- Throws `Error` if `rec.kind` is not a string or `VALID_KINDS` does not contain `rec.kind`.
- Throws `Error` if `rec.provider` is not a string or `VALID_PROVIDERS` does not contain `rec.provider`.
- Throws `Error` if `rec.baseUrlEnv` is not a string.
- Throws `Error` if `!Array.isArray(rec.files)` or `rec.files.some((f) => typeof f !== "string")`.
- Throws `Error` if `rec.status` is not a string or `VALID_STATUSES` does not contain `rec.status`.
- Throws `Error` if `rec.contractHash` is not a string.
- Computes `verifiedEndpoints` as `Array.isArray(rec.verifiedEndpoints) ? rec.verifiedEndpoints.filter((ep): ep is str…`.
- Computes `startCommand` as `undefined`.
- **If** `rec.startCommand` is present:
  - Throws `Error` if `rec.startCommand` is not a string or `!rec.startCommand.trim()`.
  - Updates `startCommand = rec.startCommand.trim()`.
- Computes `port` as `undefined`.
- **If** `rec.port` is present:
  - Throws `Error` if `rec.port` is not a number or `!Number.isInteger(rec.port)` or `rec.port` is below `1` or `rec.port` exceeds `65535`.
  - Updates `port = rec.port`.
- Computes `healthPath` as `undefined`.
- **If** `rec.healthPath` is present:
  - Throws `Error` if `rec.healthPath` is not a string or `!rec.healthPath.trim()`.
  - Calls `rec.healthPath.trim()` (as `trimmedHealth`).
  - Updates `healthPath = trimmedHealth.startsWith("/") ? trimmedHealth : `/${trimmed…`.
- Returns `{ service: rec.service.trim(), kind: rec.kind as EmulatorKind, provider: rec.provider as …`.

*Source: [registry.ts:85–154](../../../../../packages/vibestack/src/emulate/registry.ts#L85-L154)*

### `normalizeOptionalStringList(raw, fieldName, source, transform)`

*Takes `fieldName: string`, `source: string`, `transform: (item: string) => string`; returns `readonly string[] | undefined`.*

Returns `undefined` if `raw` is missing, throws `Error` if `!Array.isArray(raw)` or `raw.some((item) => typeof item !== "string")`, calls `[...new Set(raw.map((item) => transform(item.trim())).filter(Boolean))].sort()` (as `normalized`), and returns `normalized.length > 0 ? normalized : undefined`.

*Source: [registry.ts:156–168](../../../../../packages/vibestack/src/emulate/registry.ts#L156-L168)*

### `loadManifest(root, manifestPath)`

Load and validate `emulators/manifest.json` (returning an empty manifest if absent).

*Takes `root: string`, `manifestPath: string`; returns `EmulatorManifest`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Returns `{ version: 1, entries: [] }` if `!fs.existsSync(fullPath)`.
- Calls `JSON.parse(fs.readFileSync(fullPath, "utf8"))` (as `raw`).
- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Computes `rec` as `raw`.
- Throws `Error` if `rec.version` is not `1`.
- Throws `Error` if `!Array.isArray(rec.entries)`.
- Calls `normalizeOptionalStringList(rec.ignoreHosts, "ignoreHosts", manifestPath, (h) => h.toLo…` (as `ignoreHosts`).
- Calls `normalizeOptionalStringList(rec.ignoreDirs, "ignoreDirs", manifestPath, normalizeRelPos…` (as `ignoreDirs`).
- Returns `{ version: 1, entries: rec.entries.map((entry, idx) => validateEntry(entry, idx, manifest…`.

*Source: [registry.ts:171–195](../../../../../packages/vibestack/src/emulate/registry.ts#L171-L195)*

### `saveManifest(root, manifest, manifestPath)`

Atomically write `emulators/manifest.json` with deterministically sorted entries.

*Takes `root: string`, `manifest: EmulatorManifest`, `manifestPath: string`; returns `string`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Computes `ignoreHosts` as `manifest.ignoreHosts ? [...new Set(manifest.ignoreHosts.map((h) => h.trim().toLower…`.
- Computes `ignoreDirs` as `manifest.ignoreDirs ? [...new Set(manifest.ignoreDirs.map((d) => normalizeRelPosix(…`.
- Computes `sorted` as `{ version: 1, entries: [...manifest.entries].sort((a, b) => a.service.localeCompare…`.
- Calls `saveJsonAtomic(fullPath, sorted)`.
- Returns `fullPath`.

*Source: [registry.ts:198–214](../../../../../packages/vibestack/src/emulate/registry.ts#L198-L214)*

### `upsertManifestEntry(manifest, entry)`

Return a new manifest with `entry` inserted or replacing the existing entry for `entry.service`.

*Takes `manifest: EmulatorManifest`, `entry: EmulatorEntry`; returns `EmulatorManifest`.*

Calls `manifest.entries.filter((e) => e.service !== entry.service)` (as `filtered`), calls `filtered.push(entry)`, calls `filtered.sort((a, b) => a.service.localeCompare(b.service))`, and returns `{ version: 1, entries: filtered, ...(manifest.ignoreHosts ? { ignoreHosts: manifest.ignor…`.

*Source: [registry.ts:217–227](../../../../../packages/vibestack/src/emulate/registry.ts#L217-L227)*

### `resolveSafeContractPath(resolvedRoot, rel)`

*Takes `resolvedRoot: string`, `rel: string`; returns `string`.*

- Throws `Error` if `path.isAbsolute(rel)`.
- Computes `canonicalRoot` as `fs.existsSync(resolvedRoot) ? fs.realpathSync(resolvedRoot) : resolvedRoot`.
- Calls `path.resolve(canonicalRoot, rel)` (as `abs`).
- Calls `path.relative(canonicalRoot, abs)` (as `relative`).
- Throws `Error` if `relative` is "" or `relative.startsWith("..")` or `path.isAbsolute(relative)`.
- **If** `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)` (as `realAbs`).
  - Calls `path.relative(canonicalRoot, realAbs)` (as `realRel`).
  - Throws `Error` if `realRel` is "" or `realRel.startsWith("..")` or `path.isAbsolute(realRel)`.
  - Returns `realAbs`.
- Calls `fs.lstatSync(abs, { throwIfNoEntry: false })` (as `lstat`).
- **If** `lstat?.isSymbolicLink()`:
  - Calls `path.resolve(path.dirname(abs), fs.readlinkSync(abs))` (as `target`).
  - Calls `path.relative(canonicalRoot, target)` (as `targetRel`).
  - Throws `Error` if `targetRel` is "" or `targetRel.startsWith("..")` or `path.isAbsolute(targetRel)`.
- Returns `abs`.

*Source: [registry.ts:229–256](../../../../../packages/vibestack/src/emulate/registry.ts#L229-L256)*

### `inspectContractFiles(root, files)`

*Takes `root: string`, `files: readonly string[]`; returns `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update("vibestack-emulator-contract-v1\0")`.
- Calls `[...new Set(files.map(normalizeRelPosix))].sort()` (as `normalized`).
- Computes `missingFiles` as `[]`.
- **For const rel of normalized:**
  - Calls `resolveSafeContractPath(resolvedRoot, rel)` (as `abs`).
  - Calls `hash.update(`F:${rel}\0`)`.
  - Calls `fs.statSync(abs, { throwIfNoEntry: false })` (as `stat`).
  - **If** `stat?.isFile()`:
    - Calls `hash.update(fs.readFileSync(abs))`.
  - **Otherwise:**
    - Calls `missingFiles.push(rel)`.
    - Calls `hash.update("<missing>")`.
  - Calls `hash.update("\0")`.
- Returns `{ contractHash: hash.digest("hex"), missingFiles }`.

*Source: [registry.ts:258–280](../../../../../packages/vibestack/src/emulate/registry.ts#L258-L280)*

### `computeContractHash(root, files)`

Compute deterministic SHA-256 hash over an emulator's source/fixture files relative to `root`.

*Takes `root: string`, `files: readonly string[]`; returns `string`.*

Returns `inspectContractFiles(root, files).contractHash`.

*Source: [registry.ts:283–285](../../../../../packages/vibestack/src/emulate/registry.ts#L283-L285)*

### `resolveManifestStatus(root, manifest, manifestPath)`

Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.

*Takes `root: string`, `manifest: EmulatorManifest`, `manifestPath: string`; returns `ResolvedManifestStatus`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Calls `fs.existsSync(fullPath)` (as `exists`).
- Computes `verified` as `0`.
- Computes `unverified` as `0`.
- Computes `stale` as `0`.
- Calls `manifest.entries.map((entry) => { const { contractHash: currentContractHash, missingFil…` (as `entries`).
- Returns `{ manifestPath: normalizeRelPosix(manifestPath), exists, entries, summary: { total: entri…`.

*Source: [registry.ts:292–351](../../../../../packages/vibestack/src/emulate/registry.ts#L292-L351)*

### `inferPythonOutboundClient(modPath, imported?)`

*Takes `modPath: string`, `imported: string`; returns `string | undefined`.*

- Returns `"urllib.request"` if `modPath` is "urllib.request" or `modPath.startsWith("urllib.request.")`.
- Returns `"urllib.request"` if `modPath` is "urllib" and `imported` and `/\brequest\b/.test(imported)`.
- Computes `top` as `modPath.split(".")[0]`.
- Returns `top` if `PYTHON_HTTP_CLIENTS` already contains `top`.
- Returns `undefined`.

*Source: [registry.ts:543–549](../../../../../packages/vibestack/src/emulate/registry.ts#L543-L549)*

### `normalizeServiceSlug(raw)`

*Takes `raw: string`; returns `string`.*

Returns the result of `raw .toLowerCase() .replaceAll("_", "-") .replace(/[^a-z0-9-]+/g, "-") .replace(/^-+|-+…`.

*Source: [registry.ts:560–566](../../../../../packages/vibestack/src/emulate/registry.ts#L560-L566)*

### `inferServiceFromSdk(specifier)`

*Takes `specifier: string`; returns `string | undefined`.*

- Returns `undefined` if `specifier.startsWith(".")` or `specifier.startsWith("/")` or `specifier.startsWith("node:")`.
- Calls `specifier.split("/")` (as `parts`).
- Computes `pkgName` as `specifier.startsWith("@") && parts.length >= 2 ? `${parts[0]}/${parts[1]}` : parts[…`.
- Returns `KNOWN_SDK_TO_SERVICE[pkgName]` if `Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)`.
- Returns `"aws"` if `pkgName.startsWith("@aws-sdk/")`.
- Returns `"github"` if `pkgName.startsWith("@octokit/")`.
- Returns `undefined`.

*Source: [registry.ts:568–576](../../../../../packages/vibestack/src/emulate/registry.ts#L568-L576)*

### `inferServiceFromRustCrate(crateName)`

*Takes `crateName: string`; returns `string | undefined`.*

Returns `RUST_SDK_TO_SERVICE[crateName]` if `Object.hasOwn(RUST_SDK_TO_SERVICE, crateName)`, returns `"aws"` if `crateName.startsWith("aws_sdk_")`, and returns `undefined`.

*Source: [registry.ts:578–582](../../../../../packages/vibestack/src/emulate/registry.ts#L578-L582)*

### `inferServiceFromPythonModule(modPath)`

*Takes `modPath: string`; returns `string | undefined`.*

- Returns `PYTHON_SDK_TO_SERVICE[modPath]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPath)`.
- Calls `modPath.split(".")` (as `segments`).
- **If** `segments.length` is at least `2`:
  - Computes `two` as ``${segments[0]}.${segments[1]}``.
  - Returns `PYTHON_SDK_TO_SERVICE[two]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, two)`.
- Computes `top` as `segments[0]`.
- Returns `PYTHON_SDK_TO_SERVICE[top]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)`.
- Returns `undefined`.

*Source: [registry.ts:584–594](../../../../../packages/vibestack/src/emulate/registry.ts#L584-L594)*

### `inferServiceFromKotlinImport(importPath)`

*Takes `importPath: string`; returns `string | undefined`.*

- **For const [prefix, service] of KOTLIN_SDK_PREFIX_TO_SERVICE:**
  - Returns `service` if `importPath` is `prefix` or `importPath.startsWith(`${prefix}.`)`.
- Returns `undefined`.

*Source: [registry.ts:596–601](../../../../../packages/vibestack/src/emulate/registry.ts#L596-L601)*

### `inferHttpClientFromKotlinImport(importPath)`

*Takes `importPath: string`; returns `string | undefined`.*

Returns `"okhttp3"` if `importPath` is "okhttp3" or `importPath.startsWith("okhttp3.")`, returns `"ktor"` if `importPath` is "io.ktor.client" or `importPath.startsWith("io.ktor.client.")`, returns `"retrofit2"` if `importPath` is "retrofit2" or `importPath.startsWith("retrofit2.")`, and returns `undefined`.

*Source: [registry.ts:603–608](../../../../../packages/vibestack/src/emulate/registry.ts#L603-L608)*

### `isReservedRfc2606Host(lowerHost)`

*Takes `lowerHost: string`; returns `boolean`.*

Returns `lowerHost === "invalid" || lowerHost.endsWith(".invalid") || lowerHost === "example" || l…`.

*Source: [registry.ts:612–630](../../../../../packages/vibestack/src/emulate/registry.ts#L612-L630)*

### `isIgnoredHost(lowerHost, ignoreHosts)`

*Takes `lowerHost: string`, `ignoreHosts: readonly string[]`; returns `boolean`.*

- **For const pattern of ignoreHosts:**
  - Computes `clean` as `pattern.startsWith("*.") ? pattern.slice(2) : pattern`.
  - If `clean` is missing or false, reads `continue;`.
  - Returns `true` if `lowerHost` is `clean` or `lowerHost.endsWith(`.${clean}`)`.
- Returns `false`.

*Source: [registry.ts:632–639](../../../../../packages/vibestack/src/emulate/registry.ts#L632-L639)*

### `isIgnoredDir(relPath, ignoreDirs)`

*Takes `relPath: string`, `ignoreDirs: readonly string[]`; returns `boolean`.*

- Calls `normalizeRelPosix(relPath)` (as `norm`).
- **For const dir of ignoreDirs:**
  - Returns `true` if `norm` is `dir` or `norm.startsWith(`${dir}/`)`.
- Returns `false`.

*Source: [registry.ts:641–647](../../../../../packages/vibestack/src/emulate/registry.ts#L641-L647)*

### `inferServiceFromHost(hostname, pathname, ignoreHosts)`

*Takes `hostname: string`, `pathname: string`, `ignoreHosts: readonly string[]`; returns `string | undefined`.*

- Calls `hostname.toLowerCase()` (as `lower`).
- Returns `undefined` if `IGNORED_URL_HOSTS` already contains `lower` or `isReservedRfc2606Host(lower)` or `isIgnoredHost(lower, ignoreHosts)`.
- Returns `"google-maps"` if `lower` is "maps.googleapis.com" or `lower.endsWith("googleapis.com")` and `pathname.includes("/maps")`.
- **For const [regex, service] of KNOWN_HOST_TO_SERVICE:**
  - Returns `service` if `regex.test(lower)`.
- Calls `lower.split(".").filter(Boolean)` (as `labels`).
- **If** `labels.length` is at least `2`:
  - Computes `core` as `labels[labels.length - 2]`.
  - If `core` and `core` is not "co" and `core` is not "com", returns the result of `normalizeServiceSlug(core)`.
- Returns the result of `normalizeServiceSlug(lower)`.

*Source: [registry.ts:649–664](../../../../../packages/vibestack/src/emulate/registry.ts#L649-L664)*

### `inferServiceFromEnv(envVar)`

*Takes `envVar: string`; returns `string`.*

Calls `envVar .replace(/^(?:VITE|NEXT_PUBLIC|PUBLIC)_/, "") .replace( /_(?:API_KEY|BASE_URL|AP…` (as `stripped`), then returns the result of `normalizeServiceSlug(stripped)`.

*Source: [registry.ts:666–674](../../../../../packages/vibestack/src/emulate/registry.ts#L666-L674)*

### `parsePnpmWorkspaceGlobs(root)`

*Takes `root: string`; returns `{ readonly includes: string[]; readonly excludes: string[]; } | undefined`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Returns `undefined` if `!fs.existsSync(wsFile)`.
- Calls `fs.readFileSync(wsFile, "utf8")` (as `content`).
- Computes `includes` as `[]`.
- Computes `excludes` as `[]`.
- Computes `inPackages` as `false`.
- **For const rawLine of content.split(/\r?\n/):**
  - Calls `rawLine.replace(/#.*$/, "")` (as `noComment`).
  - If `!noComment.trim()`, reads `continue;`.
  - **If** `/^\s*packages\s*:\s*$/.test(noComment)`:
    - Updates `inPackages = true`.
    - Reads `continue;`.
  - **If** `inPackages`:
    - **If** `!/^\s/.test(noComment)`:
      - Updates `inPackages = false`.
      - Reads `continue;`.
    - Calls `/^\s*-\s*(.+?)\s*$/.exec(noComment)` (as `itemMatch`).
    - If `itemMatch` is missing or false, reads `continue;`.
    - Calls `itemMatch[1]!.trim()` (as `val`).
    - If `val.startsWith("'")` and `val.endsWith("'")` or `val.startsWith('"')` and `val.endsWith('"')`, updates `val = val.slice(1, -1)`.
    - Updates `val = val.trim()`.
    - If `val` is missing or false, reads `continue;`.
    - **If** `val.startsWith("!")`:
      - Calls `excludes.push(normalizeRelPosix(val.slice(1)))`.
    - **Otherwise:**
      - Calls `includes.push(normalizeRelPosix(val))`.
- Returns `includes.length > 0 ? { includes, excludes } : undefined`.

*Source: [registry.ts:676–708](../../../../../packages/vibestack/src/emulate/registry.ts#L676-L708)*

### `expandWorkspacePattern(root, pattern)`

*Takes `root: string`, `pattern: string`; returns `string[]`.*

- Calls `normalizeRelPosix(pattern)` (as `clean`).
- Returns `[]` if `clean` is missing or false.
- **If** `!clean.includes("*")` and `!clean.includes("?")` and `!clean.includes("[")`:
  - Calls `path.join(root, clean)` (as `full`).
  - Returns `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() ? [clean] : []`.
- Computes `results` as `[]`.
- **Tries the following:**
  - **For const match of fs.globSync(clean, { cwd: root }):**
    - Calls `normalizeRelPosix(match)` (as `norm`).
    - If `norm` is missing or false, reads `continue;`.
    - If `norm.split("/").some((seg) => SKIP_DIR_NAMES.has(seg))`, reads `continue;`.
    - If `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, calls `results.push(norm)`.
  **On failure:**
    - Returns `[]`.
- Returns the result of `results.sort()`.

*Source: [registry.ts:710–731](../../../../../packages/vibestack/src/emulate/registry.ts#L710-L731)*

### `readPnpmWorkspaceDirs(root)`

*Takes `root: string`; returns `string[] | undefined`.*

- Calls `parsePnpmWorkspaceGlobs(root)` (as `ws`).
- Returns `undefined` if `ws` is missing or false.
- Computes `excluded` as `new Set<string>()`.
- **For const pat of ws.excludes:**
  - **For const expanded of expandWorkspacePattern(root, pat):**
    - Calls `excluded.add(expanded)`.
- Computes `isExcluded` as `(pkgDir: string): boolean => { if (excluded.has(pkgDir)) return true; for (const ex…`.
- Computes `dirs` as `new Set<string>()`.
- **For const pat of ws.includes:**
  - **For const pkgDir of expandWorkspacePattern(root, pat):**
    - If `!isExcluded(pkgDir)`, calls `dirs.add(pkgDir)`.
- Returns the result of `[...dirs].sort()`.

*Source: [registry.ts:733–754](../../../../../packages/vibestack/src/emulate/registry.ts#L733-L754)*

### `parseFoundrySrcDir(root)`

*Takes `root: string`; returns `string`.*

- Calls `path.join(root, "foundry.toml")` (as `foundryPath`).
- Returns `"src"` if `!fs.existsSync(foundryPath)`.
- **Tries the following:**
  - Calls `fs.readFileSync(foundryPath, "utf8")` (as `text`).
  - Calls `/^\s*src\s*=\s*["']([^"']+)["']/m.exec(text)` (as `match`).
  - If `match?.[1]?.trim()`, returns the result of `normalizeRelPosix(match[1].trim())`.
  **On failure:** handles it with ``.
- Returns `"src"`.

*Source: [registry.ts:756–765](../../../../../packages/vibestack/src/emulate/registry.ts#L756-L765)*

### `parseGradleIncludedModules(root)`

*Takes `root: string`; returns `string[]`.*

- Computes `modules` as `[]`.
- **For const name of ["settings.gradle.kts", "settings.gradle"]:**
  - Calls `path.join(root, name)` (as `filePath`).
  - If `!fs.existsSync(filePath)`, reads `continue;`.
  - **Tries the following:**
    - Calls `fs.readFileSync(filePath, "utf8")` (as `text`).
    - **For const callMatch of text.matchAll(/\binclude\s*(?:\(([^)]*)\)|([^\r\n…:**
      - Computes `argList` as `callMatch[1] ?? callMatch[2] ?? ""`.
      - **For const strMatch of argList.matchAll(/["']([^"']+)["']/g):**
        - Calls `strMatch[1]!.trim().replace(/^:+/, "")` (as `raw`).
        - If `raw` is missing or false, reads `continue;`.
        - Calls `normalizeRelPosix(raw.replaceAll(":", "/"))` (as `rel`).
        - If `rel` and `!rel.startsWith("..")`, calls `modules.push(rel)`.
    **On failure:** handles it with ``.
- Returns `[...new Set(modules)]`.

*Source: [registry.ts:767–786](../../../../../packages/vibestack/src/emulate/registry.ts#L767-L786)*

### `hasDirectPythonFiles(dirPath)`

*Takes `dirPath: string`; returns `boolean`.*

- **Tries the following:**
  - **For const entry of fs.readdirSync(dirPath, { withFileTypes: true }):**
    - Returns `true` if `entry.isFile()` and `entry.name.endsWith(".py")`.
  **On failure:** handles it with ``.
- Returns `false`.

*Source: [registry.ts:788–795](../../../../../packages/vibestack/src/emulate/registry.ts#L788-L795)*

### `discoverSrcDirs(root, ignoreDirs)`

*Takes `root: string`, `ignoreDirs: readonly string[]`; returns `string[]`.*

- Computes `dirs` as `new Set<string>()`.
- Computes `candidate` as `(rel: string): void => { const norm = normalizeRelPosix(rel); if (!norm || isIgnore…`.
- Computes `addPolyglotDirCandidates` as `(baseRel: string): void => { const prefix = baseRel ? `${normalizeRelPosix(baseRel)…`.
- Calls `addPolyglotDirCandidates("")`.
- **Tries the following:**
  - Calls `loadConfig(root)` (as `cfg`).
  - **For const ownerDir of Object.values(cfg.spec.owners):**
    - Calls `addPolyglotDirCandidates(ownerDir)`.
  **On failure:** handles it with ``.
- **For const gradleMod of parseGradleIncludedModules(root):**
  - Calls `candidate(`${gradleMod}/src/main`)`.
- Calls `readPnpmWorkspaceDirs(root)` (as `wsDirs`).
- **If** `wsDirs`:
  - **For const pkgDir of wsDirs:**
    - If `!isIgnoredDir(pkgDir, ignoreDirs)`, calls `candidate(`${pkgDir}/src`)`.
- **Otherwise:**
  - **For const group of ["apps", "packages"]:**
    - Calls `path.join(root, group)` (as `groupPath`).
    - If `!fs.statSync(groupPath, { throwIfNoEntry: false })?.isDirectory()`, reads `continue;`.
    - **For const entry of fs.readdirSync(groupPath, { withFileTypes: true }):**
      - If `entry.isDirectory()`, calls `candidate(`${group}/${entry.name}/src`)`.
- Returns the result of `[...dirs].sort()`.

*Source: [registry.ts:797–892](../../../../../packages/vibestack/src/emulate/registry.ts#L797-L892)*

### `walkSourceFiles(root, relDir, ignoreDirs, out)`

*Takes `root: string`, `relDir: string`, `ignoreDirs: readonly string[]`, `out: string[]`.*

- Calls `normalizeRelPosix(relDir)` (as `normDir`).
- Returns if `isIgnoredDir(normDir, ignoreDirs)`.
- Calls `path.resolve(root, normDir)` (as `fullDir`).
- Returns if `!fs.existsSync(fullDir)`.
- **For const entry of fs.readdirSync(fullDir, { withFileTypes: true }):**
  - If `SKIP_DIR_NAMES` already contains `entry.name`, reads `continue;`.
  - Calls `normalizeRelPosix(path.posix.join(normDir, entry.name))` (as `childRel`).
  - **If** `entry.isDirectory()`:
    - If `entry.name` is "test" or `entry.name` is "tests" or `entry.name` is "__tests__", reads `continue;`.
    - If `isIgnoredDir(childRel, ignoreDirs)`, reads `continue;`.
    - Calls `walkSourceFiles(root, childRel, ignoreDirs, out)`.
  - **Otherwise:**
    - If `entry.isFile()` and `SOURCE_FILE_RE.test(entry.name)` and `!entry.name.endsWith(".d.ts")` and `!SKIP_FIXTURE_FILE_RE.test(entry.name)`, calls `out.push(childRel)`.

*Source: [registry.ts:894–915](../../../../../packages/vibestack/src/emulate/registry.ts#L894-L915)*

### `isPythonDocstringPrefix(prefixOut)`

*Takes `prefixOut: string`; returns `boolean`.*

Calls `prefixOut.trim()` (as `trimmed`), then returns `trimmed === "" || /^[rRuUbBfF]{1,2}$/.test(trimmed)`.

*Source: [registry.ts:917–920](../../../../../packages/vibestack/src/emulate/registry.ts#L917-L920)*

### `stripPythonCommentsPreservingLines(content)`

*Takes `content: string`; returns `string[]`.*

- Calls `content.split(/\r?\n/)` (as `rawLines`).
- Computes `result` as `[]`.
- Computes `tripleQuote` as `undefined`.
- Computes `tripleIsDocstring` as `false`.
- Computes `tripleIsRaw` as `false`.
- **For const rawLine of rawLines:**
  - Computes `out` as `""`.
  - Computes `singleQuote` as `undefined`.
  - Computes `singleIsRaw` as `false`.
  - Computes `escaped` as `false`.
  - **For let i = 0; i < rawLine.length; i += 1:**
    - Computes `ch` as `rawLine[i]`.
    - **If** `tripleQuote`:
      - **If** `escaped`:
        - Updates `escaped = false`.
        - If `tripleIsDocstring` is missing or false, updates `out += ch`.
        - Reads `continue;`.
      - **If** `tripleIsRaw` is missing or false and `ch` is "\\":
        - Updates `escaped = true`.
        - If `tripleIsDocstring` is missing or false, updates `out += ch`.
        - Reads `continue;`.
      - **If** `rawLine.startsWith(tripleQuote, i)`:
        - **If** `tripleIsDocstring` is missing or false:
          - Updates `out += tripleQuote`.
        - **Otherwise:**
          - Updates `out += " "`.
        - Updates `i += 2`.
        - Updates `tripleQuote = undefined`.
        - Updates `tripleIsDocstring = false`.
        - Updates `tripleIsRaw = false`.
        - Reads `continue;`.
      - If `tripleIsDocstring` is missing or false, updates `out += ch`.
      - Reads `continue;`.
    - **If** `singleQuote`:
      - Updates `out += ch`.
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Reads `continue;`.
      - **If** `singleIsRaw` is missing or false and `ch` is "\\":
        - Updates `escaped = true`.
        - Reads `continue;`.
      - **If** `ch` is `singleQuote`:
        - Updates `singleQuote = undefined`.
        - Updates `singleIsRaw = false`.
      - Reads `continue;`.
    - If `ch` is "#", reads `break;`.
    - **If** `ch` is '"' or `ch` is "'" and `rawLine.startsWith(ch.repeat(3), i)`:
      - Calls `rawLine.slice(Math.max(0, i - 2), i)` (as `prevSlice`).
      - Computes `isRaw` as `/[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates `tripleQuote = (ch === '"' ? '"""' : "'''")`.
      - Updates `tripleIsDocstring = isPythonDocstringPrefix(out)`.
      - Updates `tripleIsRaw = isRaw`.
      - **If** `tripleIsDocstring`:
        - Updates `out = ""`.
      - **Otherwise:**
        - Updates `out += tripleQuote`.
      - Updates `i += 2`.
      - Reads `continue;`.
    - **If** `ch` is '"' or `ch` is "'":
      - Calls `rawLine.slice(Math.max(0, i - 2), i)` (as `prevSlice`).
      - Updates `singleIsRaw = /[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates `singleQuote = ch`.
      - Updates `out += ch`.
      - Reads `continue;`.
    - Updates `out += ch`.
  - Calls `result.push(out)`.
- Returns `result`.

*Source: [registry.ts:922–1011](../../../../../packages/vibestack/src/emulate/registry.ts#L922-L1011)*

### `matchRustRawStringStart(line, idx)`

*Takes `line: string`, `idx: number`; returns `{ hashes: number; quoteIdx: number; } | undefined`.*

- Computes `ch` as `line[idx]`.
- Returns `undefined` if `ch` is not "r".
- **If** `idx` exceeds `0` and `/[A-Za-z0-9_]/.test(line[idx - 1]!)`:
  - Computes `prev` as `line[idx - 1]`.
  - Computes `beforePrev` as `idx > 1 ? line[idx - 2] : undefined`.
  - Returns `undefined` if `!((prev === "b" || prev === "c") && (!beforePrev || !/[A-Za-z0-9_]/.test(beforePrev)))`.
- Computes `j` as `idx + 1`.
- **For j < line.length && line[j] === "#":**
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` if `line[j]` is '"'.
- Returns `undefined`.

*Source: [registry.ts:1013–1029](../../../../../packages/vibestack/src/emulate/registry.ts#L1013-L1029)*

### `matchCharLiteralEnd(line, idx)`

*Takes `line: string`, `idx: number`; returns `number | undefined`.*

- Returns `undefined` if `line[idx]` is not "'".
- Computes `next` as `line[idx + 1]`.
- Returns `undefined` if `next` is missing or false or `next` is "'".
- **If** `next` is "\\":
  - **If** `line[idx + 2]` is "u" and `line[idx + 3]` is "{":
    - Calls `line.indexOf("}", idx + 4)` (as `closeBrace`).
    - Returns `closeBrace + 1` if `closeBrace` exceeds `0` and `line[closeBrace + 1]` is "'".
  - Returns `idx + 5` if `line[idx + 2]` is "x" and `line[idx + 5]` is "'".
  - Returns `idx + 3` if `line[idx + 2]` and `line[idx + 3]` is "'".
  - Returns `undefined`.
- Returns `idx + 2` if `line[idx + 2]` is "'".
- Returns `undefined`.

*Source: [registry.ts:1031–1046](../../../../../packages/vibestack/src/emulate/registry.ts#L1031-L1046)*

### `stripNestedCStyleCommentsPreservingLines(content, ext)`

*Takes `content: string`, `ext: string`; returns `string[]`.*

- Calls `content.split(/\r?\n/)` (as `rawLines`).
- Computes `result` as `[]`.
- Computes `blockDepth` as `0`.
- Computes `rustRawHashes` as `undefined`.
- Computes `tripleDoubleQuote` as `false`.
- Computes `isRust` as `ext === ".rs"`.
- Computes `isSwiftOrKotlin` as `ext === ".swift" || ext === ".kt"`.
- **For const rawLine of rawLines:**
  - Computes `out` as `""`.
  - Computes `inDoubleQuote` as `false`.
  - Computes `escaped` as `false`.
  - **For let i = 0; i < rawLine.length; i += 1:**
    - Computes `ch` as `rawLine[i]`.
    - Computes `next` as `rawLine[i + 1]`.
    - **If** `blockDepth` exceeds `0`:
      - **If** `ch` is "/" and `next` is "*":
        - Updates `blockDepth += 1`.
        - Updates `i += 1`.
      - **Otherwise:**
        - **If** `ch` is "*" and `next` is "/":
          - Updates `blockDepth -= 1`.
          - Updates `i += 1`.
          - If `blockDepth` is `0`, updates `out += " "`.
      - Reads `continue;`.
    - **If** `rustRawHashes` is present:
      - Updates `out += ch`.
      - **If** `ch` is '"':
        - Computes `matched` as `true`.
        - **For let h = 0; h < rustRawHashes; h += 1:**
          - **If** `rawLine[i + 1 + h]` is not "#":
            - Updates `matched = false`.
            - Reads `break;`.
        - **If** `matched`:
          - Updates `out += "#".repeat(rustRawHashes)`.
          - Updates `i += rustRawHashes`.
          - Updates `rustRawHashes = undefined`.
      - Reads `continue;`.
    - **If** `tripleDoubleQuote`:
      - Updates `out += ch`.
      - **If** `rawLine.startsWith('"""', i)`:
        - Updates `out += '""'`.
        - Updates `i += 2`.
        - Updates `tripleDoubleQuote = false`.
      - Reads `continue;`.
    - **If** `inDoubleQuote`:
      - Updates `out += ch`.
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Reads `continue;`.
      - **If** `ch` is "\\":
        - Updates `escaped = true`.
        - Reads `continue;`.
      - If `ch` is '"', updates `inDoubleQuote = false`.
      - Reads `continue;`.
    - If `ch` is "/" and `next` is "/", reads `break;`.
    - **If** `ch` is "/" and `next` is "*":
      - Updates `blockDepth += 1`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Reads `continue;`.
    - **If** `isRust` and `ch` is "r":
      - Calls `matchRustRawStringStart(rawLine, i)` (as `rawStart`).
      - **If** `rawStart`:
        - Updates `out += rawLine.slice(i, rawStart.quoteIdx + 1)`.
        - Updates `i = rawStart.quoteIdx`.
        - Updates `rustRawHashes = rawStart.hashes`.
        - Reads `continue;`.
    - **If** `isSwiftOrKotlin` and `rawLine.startsWith('"""', i)`:
      - Updates `out += '"""'`.
      - Updates `i += 2`.
      - Updates `tripleDoubleQuote = true`.
      - Reads `continue;`.
    - **If** `ch` is '"':
      - Updates `inDoubleQuote = true`.
      - Updates `out += ch`.
      - Reads `continue;`.
    - **If** `ch` is "'" and `isRust` or `ext` is ".kt":
      - Calls `matchCharLiteralEnd(rawLine, i)` (as `end`).
      - **If** `end` is present:
        - Updates `out += rawLine.slice(i, end + 1)`.
        - Updates `i = end`.
        - Reads `continue;`.
    - Updates `out += ch`.
  - Calls `result.push(out)`.
- Returns `result`.

*Source: [registry.ts:1048–1170](../../../../../packages/vibestack/src/emulate/registry.ts#L1048-L1170)*

### `stripCommentsPreservingLines(content, ext)`

Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.

*Takes `content: string`, `ext: string`; returns `string[]`.*

- Calls `ext.toLowerCase()` (as `lowerExt`).
- If `lowerExt` is ".py", returns the result of `stripPythonCommentsPreservingLines(content)`.
- If `lowerExt` is ".rs" or `lowerExt` is ".swift" or `lowerExt` is ".kt", returns the result of `stripNestedCStyleCommentsPreservingLines(content, lowerExt)`.
- Computes `out` as `""`.
- Computes `state` as `"code"`.
- Computes `inRegexCharClass` as `false`.
- Computes `braceDepth` as `0`.
- Computes `templateDepths` as `[]`.
- Computes `canStartRegex` as `true`.
- **For let i = 0; i < content.length; i += 1:**
  - Computes `ch` as `content[i]`.
  - Computes `next` as `content[i + 1]`.
  - **If** `state` is "line-comment":
    - **If** `ch` is "\n":
      - Updates `out += "\n"`.
      - Updates `state = "code"`.
    - Reads `continue;`.
  - **If** `state` is "block-comment":
    - **If** `ch` is "*" and `next` is "/":
      - Updates `out += " "`.
      - Updates `i += 1`.
      - Updates `state = "code"`.
    - **Otherwise:**
      - If `ch` is "\n", updates `out += "\n"`.
    - Reads `continue;`.
  - **If** `state` is "single" or `state` is "double" or `state` is "template":
    - **If** `ch` is "\\" and `i + 1` is below `content.length`:
      - **If** `next` is "\r" and `content[i + 2]` is "\n":
        - Updates `out += "\\\n"`.
        - Updates `i += 2`.
      - **Otherwise:**
        - Updates `out += ch + next`.
        - Updates `i += 1`.
      - Reads `continue;`.
    - **If** `state` is "template":
      - **If** `ch` is "`":
        - Updates `out += ch`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = false`.
        - Reads `continue;`.
      - **If** `ch` is "$" and `next` is "{":
        - Updates `out += "${"`.
        - Updates `i += 1`.
        - Calls `templateDepths.push(braceDepth)`.
        - Updates `braceDepth += 1`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = true`.
        - Reads `continue;`.
    - **Otherwise:**
      - Computes `delim` as `state === "single" ? "'" : '"'`.
      - **If** `ch` is `delim`:
        - Updates `out += ch`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = false`.
        - Reads `continue;`.
      - **If** `ch` is "\n":
        - Updates `out += "\n"`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = true`.
        - Reads `continue;`.
    - If `ch` is not "\r", updates `out += ch`.
    - Reads `continue;`.
  - **If** `state` is "regex":
    - **If** `ch` is "\\" and `i + 1` is below `content.length` and `next` is not "\n" and `next` is not "\r":
      - Updates `out += ch + next`.
      - Updates `i += 1`.
      - Reads `continue;`.
    - **If** `ch` is "[":
      - Updates `inRegexCharClass = true`.
      - Updates `out += ch`.
      - Reads `continue;`.
    - **If** `ch` is "]":
      - Updates `inRegexCharClass = false`.
      - Updates `out += ch`.
      - Reads `continue;`.
    - **If** `ch` is "/" and `inRegexCharClass` is missing or false:
      - Updates `out += ch`.
      - Updates `state = "code"`.
      - Updates `canStartRegex = false`.
      - Reads `continue;`.
    - **If** `ch` is "\n":
      - Updates `inRegexCharClass = false`.
      - Updates `out += "\n"`.
      - Updates `state = "code"`.
      - Updates `canStartRegex = true`.
      - Reads `continue;`.
    - If `ch` is not "\r", updates `out += ch`.
    - Reads `continue;`.
  - If `ch` is "\r", reads `continue;`.
  - **If** `ch` is "/" and `next` is "/":
    - Updates `state = "line-comment"`.
    - Updates `i += 1`.
    - Reads `continue;`.
  - **If** `ch` is "/" and `next` is "*":
    - Updates `state = "block-comment"`.
    - Updates `out += " "`.
    - Updates `i += 1`.
    - Reads `continue;`.
  - **If** `ch` is "/" and `canStartRegex`:
    - Updates `state = "regex"`.
    - Updates `inRegexCharClass = false`.
    - Updates `out += ch`.
    - Reads `continue;`.
  - **If** `ch` is "'":
    - Updates `state = "single"`.
    - Updates `out += ch`.
    - Reads `continue;`.
  - **If** `ch` is '"':
    - Updates `state = "double"`.
    - Updates `out += ch`.
    - Reads `continue;`.
  - **If** `ch` is "`":
    - Updates `state = "template"`.
    - Updates `out += ch`.
    - Reads `continue;`.
  - **If** `ch` is "{":
    - Updates `braceDepth += 1`.
    - Updates `out += ch`.
    - Updates `canStartRegex = true`.
    - Reads `continue;`.
  - **If** `ch` is "}":
    - Updates `braceDepth = Math.max(0, braceDepth - 1)`.
    - Updates `out += ch`.
    - **If** `templateDepths` is non-empty and `templateDepths[templateDepths.length - 1]` is `braceDepth`:
      - Calls `templateDepths.pop()`.
      - Updates `state = "template"`.
    - **Otherwise:**
      - Updates `canStartRegex = true`.
    - Reads `continue;`.
  - **If** `/[A-Za-z_$]/.test(ch)`:
    - Computes `end` as `i + 1`.
    - **For end < content.length && /[A-Za-z0-9_$]/.test(content[end]!):**
      - Updates `end += 1`.
    - Calls `content.slice(i, end)` (as `word`).
    - Updates `out += word`.
    - Updates `i = end - 1`.
    - Updates `canStartRegex = REGEX_PRECEDING_KEYWORDS.has(word)`.
    - Reads `continue;`.
  - **If** `/[0-9]/.test(ch)`:
    - Computes `end` as `i + 1`.
    - **For end < content.length && /[0-9A-Za-z_.]/.test(content[end]!):**
      - Updates `end += 1`.
    - Updates `out += content.slice(i, end)`.
    - Updates `i = end - 1`.
    - Updates `canStartRegex = false`.
    - Reads `continue;`.
  - **If** `/\s/.test(ch)`:
    - Updates `out += ch`.
    - Reads `continue;`.
  - **If** `ch` is ")" or `ch` is "]":
    - Updates `out += ch`.
    - Updates `canStartRegex = false`.
    - Reads `continue;`.
  - **If** `ch` is "+" and `next` is "+" or `ch` is "-" and `next` is "-":
    - Updates `out += ch + next`.
    - Updates `i += 1`.
    - Updates `canStartRegex = false`.
    - Reads `continue;`.
  - Updates `out += ch`.
  - Updates `canStartRegex = true`.
- Returns the result of `out.split("\n")`.

*Source: [registry.ts:1192–1395](../../../../../packages/vibestack/src/emulate/registry.ts#L1192-L1395)*

### `entryCoversService(entry, service, refs)`

*Takes `entry: ResolvedEmulatorEntry`, `service: string`, `refs: readonly ExternalServiceReference[]`; returns `boolean`.*

- Calls `normalizeServiceSlug(entry.service)` (as `entrySlug`).
- Returns `true` if `entrySlug` is `service`.
- **If** `entry.baseUrlEnv`:
  - Returns `true` if `inferServiceFromEnv(entry.baseUrlEnv)` is `service`.
  - **For const ref of refs:**
    - Returns `true` if `ref.kind` is "env" and `ref.value` is `entry.baseUrlEnv`.
- Returns `false`.

*Source: [registry.ts:1397–1407](../../../../../packages/vibestack/src/emulate/registry.ts#L1397-L1407)*

### `auditExternalServices(root, options?)`

Scan workspace source files across TS/JS/VibeLang/Rust/Python/Solidity/Swift/Kotlin for external URLs, `*_API_KEY`/`*_BASE_URL` env patterns, external SDK imports, and generic HTTP clients, cross-referencing against `emulators/manifest.json` to flag uncovered external services.

*Takes `root: string`, `options: AuditExternalServicesOptions`; returns `ExternalServiceAudit`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Computes `manifestPath` as `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
- Calls `loadManifest(resolvedRoot, manifestPath)` — Load and validate `emulators/manifest.json` (returning an empty manifest if absent). (as `manifestData`).
- Calls `resolveManifestStatus(resolvedRoot, manifestData, manifestPath)` — Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`. (as `resolvedManifest`).
- Computes `ignoreHosts` as `[ ...(manifestData.ignoreHosts ?? []), ...(options?.ignoreHosts ?? []).map((h) => h…`.
- Computes `ignoreDirs` as `[ ...(manifestData.ignoreDirs ?? []), ...(options?.ignoreDirs ?? []).map((d) => nor…`.
- Computes `scanDirs` as `options?.scanDirs ? [...options.scanDirs] : discoverSrcDirs(resolvedRoot, ignoreDir…`.
- Computes `rawFiles` as `[]`.
- **For const dir of scanDirs:**
  - Calls `walkSourceFiles(resolvedRoot, dir, ignoreDirs, rawFiles)`.
- Calls `[...new Set(rawFiles)].sort()` (as `files`).
- Computes `byService` as `new Map<string, ExternalServiceReference[]>()`.
- Computes `httpClients` as `[]`.
- Computes `fileHttpClients` as `new Map<string, Set<string>>()`.
- Computes `fileServices` as `new Map<string, Set<string>>()`.
- Computes `fileHasBaseUrlEnv` as `new Set<string>()`.
- Computes `record` as `(ref: ExternalServiceReference): void => { const list = byService.get(ref.service) …`.
- Computes `recordHttpClient` as `(client: string, value: string, file: string, line: number): void => { if (!httpCli…`.
- **For const relFile of files:**
  - Calls `path.extname(relFile).toLowerCase()` (as `ext`).
  - Calls `fs.readFileSync(path.join(resolvedRoot, relFile), "utf8")` (as `content`).
  - Calls `stripCommentsPreservingLines(content, ext)` — Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers. (as `lines`).
  - **For let i = 0; i < lines.length; i += 1:**
    - Computes `line` as `lines[i]`.
    - If `!line.trim()`, reads `continue;`.
    - Computes `lineNo` as `i + 1`.
    - **If** `ext` is ".rs":
      - **If** `line.includes("use ")` or `line.includes("extern ")`:
        - Updates `RUST_USE_OR_EXTERN_RE.lastIndex = 0`.
        - **For const match of line.matchAll(RUST_USE_OR_EXTERN_RE):**
          - Computes `crateName` as `match[1]`.
          - Calls `inferServiceFromRustCrate(crateName)` (as `service`).
          - If `service`, calls `record({ kind: "sdk", service, value: crateName, file: relFile, line: lineNo })`.
          - If `RUST_HTTP_CLIENTS` already contains `crateName`, calls `recordHttpClient(crateName, crateName, relFile, lineNo)`.
      - **If** `line.includes("::")`:
        - Updates `RUST_QUALIFIED_HTTP_RE.lastIndex = 0`.
        - **For const match of line.matchAll(RUST_QUALIFIED_HTTP_RE):**
          - Computes `client` as `match[1]`.
          - Calls `recordHttpClient(client, `${client}::`, relFile, lineNo)`.
    - **Otherwise:**
      - **If** `ext` is ".py":
        - Computes `effectiveLine` as `line`.
        - **If** `/^\s*(?:from\s+[A-Za-z0-9_.]+\s+import\b|import\s+)/.test(line)`:
          - Computes `openParens` as `(line.match(/\(/g)?.length ?? 0) - (line.match(/\)/g)?.length ?? 0)`.
          - Computes `needsContinuation` as `openParens > 0 || line.trimEnd().endsWith("\\")`.
          - Computes `nextIdx` as `i`.
          - Computes `joinedParts` as `[line.trimEnd().replace(/\\$/, "")]`.
          - **For needsContinuation && nextIdx + 1 < lines.length:**
            - Updates `nextIdx += 1`.
            - Computes `cont` as `lines[nextIdx]`.
            - Updates `openParens += (cont.match(/\(/g)?.length ?? 0) - (cont.match(/\)/g)?.leng…`.
            - Calls `joinedParts.push(cont.trim().replace(/\\$/, ""))`.
            - Updates `needsContinuation = openParens > 0 || cont.trimEnd().endsWith("\\")`.
          - Updates `effectiveLine = joinedParts.join(" ").replace(/[()]/g, " ")`.
          - Updates `i = nextIdx`.
        - Calls `PY_FROM_IMPORT_RE.exec(effectiveLine)` (as `fromMatch`).
        - **If** `fromMatch`:
          - Computes `modPath` as `fromMatch[1]`.
          - Computes `imported` as `fromMatch[2]`.
          - Calls `inferServiceFromPythonModule(modPath)` (as `service`).
          - If `service` is missing or false and `modPath` is "google" and `/\bgenai\b/.test(imported)`, updates `service = "google-ai"`.
          - If `service`, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
          - Calls `inferPythonOutboundClient(modPath, imported)` (as `pyClient`).
          - If `pyClient`, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
        - **Otherwise:**
          - Calls `PY_IMPORT_RE.exec(effectiveLine)` (as `impMatch`).
          - **If** `impMatch`:
            - **For const rawPart of impMatch[1]!.split(","):**
              - Calls `rawPart.trim().split(/\s+as\s+/i, 1)[0]?.trim()` (as `modPath`).
              - If `modPath` is missing or false, reads `continue;`.
              - Calls `inferServiceFromPythonModule(modPath)` (as `service`).
              - If `service`, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
              - Calls `inferPythonOutboundClient(modPath)` (as `pyClient`).
              - If `pyClient`, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
      - **Otherwise:**
        - **If** `ext` is ".swift":
          - Calls `SWIFT_IMPORT_RE.exec(line)` (as `swiftMatch`).
          - **If** `swiftMatch`:
            - Computes `mod` as `swiftMatch[1]`.
            - If `Object.hasOwn(SWIFT_SDK_TO_SERVICE, mod)`, calls `record({ kind: "sdk", service: SWIFT_SDK_TO_SERVICE[mod]!, value: mod, file: relFile, l…`.
          - **If** `line.includes("URLSession")`:
            - Updates `SWIFT_HTTP_RE.lastIndex = 0`.
            - **For const match of line.matchAll(SWIFT_HTTP_RE):**
              - Calls `recordHttpClient("URLSession", match[1]!, relFile, lineNo)`.
        - **Otherwise:**
          - **If** `ext` is ".kt":
            - Calls `KOTLIN_IMPORT_RE.exec(line)` (as `ktMatch`).
            - **If** `ktMatch`:
              - Computes `impPath` as `ktMatch[1]`.
              - Calls `inferServiceFromKotlinImport(impPath)` (as `service`).
              - If `service`, calls `record({ kind: "sdk", service, value: impPath, file: relFile, line: lineNo })`.
              - Calls `inferHttpClientFromKotlinImport(impPath)` (as `httpClient`).
              - If `httpClient`, calls `recordHttpClient(httpClient, impPath, relFile, lineNo)`.
            - **If** `line.includes("OkHttpClient")`:
              - Updates `KOTLIN_HTTP_RE.lastIndex = 0`.
              - **For const match of line.matchAll(KOTLIN_HTTP_RE):**
                - Calls `recordHttpClient("okhttp3", match[1]!, relFile, lineNo)`.
          - **Otherwise:**
            - **If** `line.includes("from")` or `line.includes("import")` or `line.includes("require")`:
              - Updates `IMPORT_SPECIFIER_RE.lastIndex = 0`.
              - **For const match of line.matchAll(IMPORT_SPECIFIER_RE):**
                - Computes `specifier` as `match[1]`.
                - Calls `inferServiceFromSdk(specifier)` (as `service`).
                - If `service`, calls `record({ kind: "sdk", service, value: specifier, file: relFile, line: lineNo })`.
    - **If** `line.includes("://")`:
      - Updates `URL_LITERAL_RE.lastIndex = 0`.
      - **For const match of line.matchAll(URL_LITERAL_RE):**
        - Computes `rawUrl` as `match[1]`.
        - Calls `rawUrl.indexOf("://")` (as `schemeEnd`).
        - Computes `authority` as `schemeEnd >= 0 ? rawUrl.slice(schemeEnd + 3).split(/[/?#]/, 1)[0] ?? "" : ""`.
        - If `authority` is missing or false or `/[{}$\\]/.test(authority)`, reads `continue;`.
        - **Tries the following:**
          - Computes `parsed` as `new URL(rawUrl.replace(/\$\{[^}]+\}|\{[^}]*\}/g, "placeholder"))`.
          - Calls `inferServiceFromHost(parsed.hostname, parsed.pathname, ignoreHosts)` (as `service`).
          - If `service`, calls `record({ kind: "url", service, value: rawUrl, file: relFile, line: lineNo })`.
          **On failure:** handles it with ``.
    - **If** `line.includes("_")`:
      - Updates `ENV_PATTERN_RE.lastIndex = 0`.
      - **For const match of line.matchAll(ENV_PATTERN_RE):**
        - Computes `envName` as `match[1]`.
        - If `BASE_URL_ENV_RE.test(envName)`, calls `fileHasBaseUrlEnv.add(relFile)`.
        - Calls `inferServiceFromEnv(envName)` (as `service`).
        - If `service` and `service` is not "app" and `service` is not "vite" and `service` is not "public" and `service` is not "node", calls `record({ kind: "env", service, value: envName, file: relFile, line: lineNo })`.
- Computes `services` as `[]`.
- **For const service of [...byService.keys()].sort():**
  - Calls `byService.get(service)` (as `references`).
  - Calls `resolvedManifest.entries.find((entry) => entryCoversService(entry, service, references))` (as `manifestEntry`).
  - Calls `services.push({ service, covered: manifestEntry !== undefined, ...(manifestEntry ? { ma…`.
- Calls `services.filter((s) => s.covered)` (as `covered`).
- Calls `services.filter((s) => !s.covered)` (as `uncovered`).
- Computes `coveredServiceSet` as `new Set(covered.map((s) => s.service))`.
- Computes `warnings` as `[]`.
- **For const [relFile, clients] of [...fileHttpClients.entries()].sort(([a], [b]) =>…:**
  - If `fileHasBaseUrlEnv` already contains `relFile`, reads `continue;`.
  - Calls `fileServices.get(relFile)` (as `referencedServices`).
  - Computes `hasCoveredService` as `referencedServices ? [...referencedServices].some((svc) => coveredServiceSet.has(sv…`.
  - If `hasCoveredService`, reads `continue;`.
  - Calls `warnings.push( `${relFile}: imports generic HTTP client (${[...clients].sort().join(", …`.
- Returns `{ ok: uncovered.length === 0, root: resolvedRoot, scannedFiles: files.length, manifest: r…`.

*Source: [registry.ts:1414–1646](../../../../../packages/vibestack/src/emulate/registry.ts#L1414-L1646)*

### `toFetchHandler(target)`

*Takes `target: EmulateServiceInput`; returns `FetchEmulatorLike`.*

Returns `{ fetch: target }` if `target` is a function, then returns `target`.

*Source: [registry.ts:1676–1681](../../../../../packages/vibestack/src/emulate/registry.ts#L1676-L1681)*

### `writeFetchResponse(fetchRes, outgoing)`

*Takes `fetchRes: Response`, `outgoing: ServerResponse`.*

- Returns if `outgoing.writableEnded` or `outgoing.destroyed`.
- Computes `headers` as `{ ...CORS_HEADERS }`.
- Computes `setCookies` as `typeof fetchRes.headers.getSetCookie === "function" ? fetchRes.headers.getSetCookie…`.
- Calls `fetchRes.headers.forEach((value, key) => { const lower = key.toLowerCase(); if (lower =…`.
- If `setCookies` is non-empty, updates `headers["set-cookie"] = setCookies`.
- **If** `fetchRes.status` is `204` or `fetchRes.status` is `304` or `fetchRes.body` is null:
  - Calls `outgoing.writeHead(fetchRes.status, headers)`.
  - Calls `outgoing.end()`.
  - Returns.
- Calls `outgoing.writeHead(fetchRes.status, headers)`.
- Calls `outgoing.flushHeaders()`.
- Calls `fetchRes.body.getReader()` (as `reader`).
- Computes `onClose` as `(): void => { void reader.cancel().catch(() => undefined); }`.
- Calls `outgoing.once("close", onClose)`.
- **Runs with guaranteed cleanup:**
  - **For !outgoing.writableEnded && !outgoing.destroyed:**
    - Awaits `reader.read()` (as `{ done, value }`).
    - If `done`, reads `break;`.
    - **If** `value` and `value.byteLength` exceeds `0`:
      - Calls `outgoing.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))` (as `canContinue`).
      - If `canContinue` is missing or false and `outgoing.writableEnded` is missing or false and `outgoing.destroyed` is missing or false, reads `new Promise<void>((resolve) => { const doneWait = (): void => { outgoing.off("drain…`.
  **Always afterwards:**
    - Calls `outgoing.off("close", onClose)`.
    - If `outgoing.writableEnded` is missing or false and `outgoing.destroyed` is missing or false, calls `outgoing.end()`.

*Source: [registry.ts:1683–1736](../../../../../packages/vibestack/src/emulate/registry.ts#L1683-L1736)*

### `toWebRequest(parsed, origin)`

*Takes `parsed: ParsedRequest`, `origin: string`; returns `Request`.*

- Computes `effectiveOrigin` as `parsed.headers.host ? `http://${parsed.headers.host}` : origin`.
- Computes `url` as `new URL(parsed.url.pathname + parsed.url.search, effectiveOrigin)`.
- Computes `headers` as `new Headers()`.
- **For const [k, v] of Object.entries(parsed.headers):**
  - If `k` is "host" or `k` is "content-length", reads `continue;`.
  - Saves `k` in `headers`.
- Saves `"x-vibestack-namespace"` in `headers`.
- Computes `hasBody` as `parsed.method !== "GET" && parsed.method !== "HEAD" && parsed.rawBytes.byteLength >…`.
- Returns `new Request(url.toString(), { method: parsed.method, headers, ...(hasBody ? { body: new U…`.

*Source: [registry.ts:1738–1753](../../../../../packages/vibestack/src/emulate/registry.ts#L1738-L1753)*

### `wrapEmulateService(config)`

Wrap a `vercel-labs/emulate` (`@emulators/core`) or standard Web Fetch emulator handler inside Vibestack's loopback HTTP server, adding `/__control/*`, `FaultArmory`, `RequestLog`, and namespace headers.

*Takes `config: WrapEmulateServiceOptions`; asynchronously returns `Promise<WrappedEmulateService>`.*

- Calls `toFetchHandler(config.target)` (as `handler`).
- Computes `serviceName` as `config.service || handler.name || "emulate-service"`.
- Computes `boundOrigin` as ``http://${config.options?.host ?? "127.0.0.1"}:${config.options?.port ?? 0}``.
- Awaits `createEmulatorServer<{ readonly service: string; readonly requests: number }>({ options…` (as `running`).
- Updates `boundOrigin = running.origin`.
- Returns `{ ...running, service: serviceName, }`.

*Source: [registry.ts:1759–1784](../../../../../packages/vibestack/src/emulate/registry.ts#L1759-L1784)*
