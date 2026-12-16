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

Sets `DEFAULT_MANIFEST_PATH` to `"emulators/manifest.json"`.

*Source: [registry.ts:21](../../../../../packages/vibestack/src/emulate/registry.ts#L21)*

### `normalizeRelPosix(file)`

*Takes `file` (`string`); returns `string`.*

Returns the result of `file.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.

*Source: [registry.ts:81–83](../../../../../packages/vibestack/src/emulate/registry.ts#L81-L83)*

### `validateEntry(raw, index, source)`

*Takes `raw`, `index` (`number`), and `source` (`string`); returns `EmulatorEntry`.*

- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Sets `rec` to `raw`.
- Throws `Error` if `rec.service` is not a string or `!rec.service.trim()`.
- Throws `Error` if `rec.kind` is not a string or `VALID_KINDS` does not contain `rec.kind`.
- Throws `Error` if `rec.provider` is not a string or `VALID_PROVIDERS` does not contain `rec.provider`.
- Throws `Error` if `rec.baseUrlEnv` is not a string.
- Throws `Error` if `!Array.isArray(rec.files)` or `rec.files.some((f) => typeof f !== "string")`.
- Throws `Error` if `rec.status` is not a string or `VALID_STATUSES` does not contain `rec.status`.
- Throws `Error` if `rec.contractHash` is not a string.
- Sets `verifiedEndpoints` to `Array.isArray(rec.verifiedEndpoints) ? rec.verifiedEndpoints.filter((ep): ep is str…`.
- Sets `startCommand` to `undefined`.
- **If** `rec.startCommand` is present:
  - Throws `Error` if `rec.startCommand` is not a string or `!rec.startCommand.trim()`.
  - Updates `startCommand = rec.startCommand.trim()`.
- Sets `port` to `undefined`.
- **If** `rec.port` is present:
  - Throws `Error` if `rec.port` is not a number or `!Number.isInteger(rec.port)` or `rec.port` is below `1` or `rec.port` exceeds `65535`.
  - Updates `port = rec.port`.
- Sets `healthPath` to `undefined`.
- **If** `rec.healthPath` is present:
  - Throws `Error` if `rec.healthPath` is not a string or `!rec.healthPath.trim()`.
  - Calls `rec.healthPath.trim()` (as `trimmedHealth`).
  - Updates `healthPath = trimmedHealth.startsWith("/") ? trimmedHealth : `/${trimmed…`.
- Returns `{ service: rec.service.trim(), kind: rec.kind as EmulatorKind, provider: rec.provider as …`.

*Source: [registry.ts:85–154](../../../../../packages/vibestack/src/emulate/registry.ts#L85-L154)*

### `normalizeOptionalStringList(raw, fieldName, source, transform)`

*Takes `raw`, `fieldName` (`string`), `source` (`string`), and `transform` (`(item: string) => string`); returns `readonly string[] | undefined`.*

Returns `undefined` if `raw` is missing, throws `Error` if `!Array.isArray(raw)` or `raw.some((item) => typeof item !== "string")`, calls `[...new Set(raw.map((item) => transform(item.trim())).filter(Boolean))].sort()` (as `normalized`), and returns `normalized.length > 0 ? normalized : undefined`.

*Source: [registry.ts:156–168](../../../../../packages/vibestack/src/emulate/registry.ts#L156-L168)*

### `loadManifest(root, manifestPath?)`

Load and validate `emulators/manifest.json` (returning an empty manifest if absent).

*Takes `root` (`string`) and optional `manifestPath` (`string`); returns `EmulatorManifest`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Returns `{ version: 1, entries: [] }` if `!fs.existsSync(fullPath)`.
- Calls `JSON.parse(fs.readFileSync(fullPath, "utf8"))` (as `raw`).
- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Sets `rec` to `raw`.
- Throws `Error` if `rec.version` is not `1`.
- Throws `Error` if `!Array.isArray(rec.entries)`.
- Calls `normalizeOptionalStringList(rec.ignoreHosts, "ignoreHosts", manifestPath, (h) => h.toLo…` (as `ignoreHosts`).
- Calls `normalizeOptionalStringList(rec.ignoreDirs, "ignoreDirs", manifestPath, normalizeRelPos…` (as `ignoreDirs`).
- Returns `{ version: 1, entries: rec.entries.map((entry, idx) => validateEntry(entry, idx, manifest…`.

*Source: [registry.ts:171–195](../../../../../packages/vibestack/src/emulate/registry.ts#L171-L195)*

### `saveManifest(root, manifest, manifestPath?)`

Atomically write `emulators/manifest.json` with deterministically sorted entries.

*Takes `root` (`string`), `manifest` (`EmulatorManifest`), and optional `manifestPath` (`string`); returns `string`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Sets `ignoreHosts` to `manifest.ignoreHosts ? [...new Set(manifest.ignoreHosts.map((h) => h.trim().toLower…`.
- Sets `ignoreDirs` to `manifest.ignoreDirs ? [...new Set(manifest.ignoreDirs.map((d) => normalizeRelPosix(…`.
- Sets `sorted` to `{ version: 1, entries: [...manifest.entries].sort((a, b) => a.service.localeCompare…`.
- Calls `saveJsonAtomic(fullPath, sorted)`.
- Returns `fullPath`.

*Source: [registry.ts:198–214](../../../../../packages/vibestack/src/emulate/registry.ts#L198-L214)*

### `upsertManifestEntry(manifest, entry)`

Return a new manifest with `entry` inserted or replacing the existing entry for `entry.service`.

*Takes `manifest` (`EmulatorManifest`) and `entry` (`EmulatorEntry`); returns `EmulatorManifest`.*

Calls `manifest.entries.filter((e) => e.service !== entry.service)` (as `filtered`), appends `entry` to `filtered`, calls `filtered.sort((a, b) => a.service.localeCompare(b.service))`, and returns `{ version: 1, entries: filtered, ...(manifest.ignoreHosts ? { ignoreHosts: manifest.ignor…`.

*Source: [registry.ts:217–227](../../../../../packages/vibestack/src/emulate/registry.ts#L217-L227)*

### `resolveSafeContractPath(resolvedRoot, rel)`

*Takes `resolvedRoot` (`string`) and `rel` (`string`); returns `string`.*

- Throws `Error` if `path.isAbsolute(rel)`.
- Sets `canonicalRoot` to `fs.realpathSync(resolvedRoot)` when `fs.existsSync(resolvedRoot)`, otherwise `resolvedRoot`.
- Calls `path.resolve(canonicalRoot, rel)` (as `abs`).
- Calls `path.relative(canonicalRoot, abs)` (as `relative`).
- Throws `Error` if `relative` is "" or `relative` starts with `".."` or `path.isAbsolute(relative)`.
- **If** `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)` (as `realAbs`).
  - Calls `path.relative(canonicalRoot, realAbs)` (as `realRel`).
  - Throws `Error` if `realRel` is "" or `realRel` starts with `".."` or `path.isAbsolute(realRel)`.
  - Returns `realAbs`.
- Calls `fs.lstatSync(abs, { throwIfNoEntry: false })` (as `lstat`).
- **If** `lstat?.isSymbolicLink()`:
  - Calls `path.resolve(path.dirname(abs), fs.readlinkSync(abs))` (as `target`).
  - Calls `path.relative(canonicalRoot, target)` (as `targetRel`).
  - Throws `Error` if `targetRel` is "" or `targetRel` starts with `".."` or `path.isAbsolute(targetRel)`.
- Returns `abs`.

*Source: [registry.ts:229–256](../../../../../packages/vibestack/src/emulate/registry.ts#L229-L256)*

### `inspectContractFiles(root, files)`

*Takes `root` (`string`) and `files` (`readonly string[]`); returns `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update("vibestack-emulator-contract-v1\0")`.
- Calls `[...new Set(files.map(normalizeRelPosix))].sort()` (as `normalized`).
- Sets `missingFiles` to `[]`.
- **For each `rel` in `normalized`:**
  - Calls `resolveSafeContractPath(resolvedRoot, rel)` (as `abs`).
  - Calls `hash.update(`F:${rel}\0`)`.
  - Calls `fs.statSync(abs, { throwIfNoEntry: false })` (as `stat`).
  - **If** `stat?.isFile()`:
    - Calls `hash.update(fs.readFileSync(abs))`.
  - **Otherwise:**
    - Appends `rel` to `missingFiles`.
    - Calls `hash.update("<missing>")`.
  - Calls `hash.update("\0")`.
- Returns `{ contractHash: hash.digest("hex"), missingFiles }`.

*Source: [registry.ts:258–280](../../../../../packages/vibestack/src/emulate/registry.ts#L258-L280)*

### `computeContractHash(root, files)`

Compute deterministic SHA-256 hash over an emulator's source/fixture files relative to `root`.

*Takes `root` (`string`) and `files` (`readonly string[]`); returns `string`.*

Returns `inspectContractFiles(root, files).contractHash`.

*Source: [registry.ts:283–285](../../../../../packages/vibestack/src/emulate/registry.ts#L283-L285)*

### `resolveManifestStatus(root, manifest, manifestPath?)`

Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.

*Takes `root` (`string`), `manifest` (`EmulatorManifest`), and optional `manifestPath` (`string`); returns `ResolvedManifestStatus`.*

- Calls `path.resolve(root, manifestPath)` (as `fullPath`).
- Calls `fs.existsSync(fullPath)` (as `exists`).
- Sets `verified` to `0`.
- Sets `unverified` to `0`.
- Sets `stale` to `0`.
- Calls `manifest.entries.map((entry) => { const { contractHash: currentContractHash, missingFil…` (as `entries`).
- Returns `{ manifestPath: normalizeRelPosix(manifestPath), exists, entries, summary: { total: entri…`.

*Source: [registry.ts:292–351](../../../../../packages/vibestack/src/emulate/registry.ts#L292-L351)*

### `inferPythonOutboundClient(modPath, imported?)`

*Takes `modPath` (`string`) and optional `imported` (`string`); returns `string | undefined`.*

- Returns `"urllib.request"` if `modPath` is "urllib.request" or `modPath` starts with `"urllib.request."`.
- Returns `"urllib.request"` if `modPath` is "urllib" and `imported` and `/\brequest\b/.test(imported)`.
- Sets `top` to `modPath.split(".")[0]`.
- Returns `top` if `PYTHON_HTTP_CLIENTS` already contains `top`.
- Returns `undefined`.

*Source: [registry.ts:543–549](../../../../../packages/vibestack/src/emulate/registry.ts#L543-L549)*

### `normalizeServiceSlug(raw)`

*Takes `raw` (`string`); returns `string`.*

Returns the result of `raw .toLowerCase() .replaceAll("_", "-") .replace(/[^a-z0-9-]+/g, "-") .replace(/^-+|-+…`.

*Source: [registry.ts:560–566](../../../../../packages/vibestack/src/emulate/registry.ts#L560-L566)*

### `inferServiceFromSdk(specifier)`

*Takes `specifier` (`string`); returns `string | undefined`.*

- Returns `undefined` if `specifier` starts with `"."` or `specifier` starts with `"/"` or `specifier` starts with `"node:"`.
- Calls `specifier.split("/")` (as `parts`).
- Sets `pkgName` to ``${parts[0]}/${parts[1]}`` when `specifier` starts with `"@"` and `parts.length` is at least `2`, otherwise `parts[…`.
- Returns `KNOWN_SDK_TO_SERVICE[pkgName]` if `Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)`.
- Returns `"aws"` if `pkgName` starts with `"@aws-sdk/"`.
- Returns `"github"` if `pkgName` starts with `"@octokit/"`.
- Returns `undefined`.

*Source: [registry.ts:568–576](../../../../../packages/vibestack/src/emulate/registry.ts#L568-L576)*

### `inferServiceFromRustCrate(crateName)`

*Takes `crateName` (`string`); returns `string | undefined`.*

Returns `RUST_SDK_TO_SERVICE[crateName]` if `Object.hasOwn(RUST_SDK_TO_SERVICE, crateName)`, returns `"aws"` if `crateName` starts with `"aws_sdk_"`, and returns `undefined`.

*Source: [registry.ts:578–582](../../../../../packages/vibestack/src/emulate/registry.ts#L578-L582)*

### `inferServiceFromPythonModule(modPath)`

*Takes `modPath` (`string`); returns `string | undefined`.*

- Returns `PYTHON_SDK_TO_SERVICE[modPath]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPath)`.
- Calls `modPath.split(".")` (as `segments`).
- **If** `segments.length` is at least `2`:
  - Sets `two` to ``${segments[0]}.${segments[1]}``.
  - Returns `PYTHON_SDK_TO_SERVICE[two]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, two)`.
- Sets `top` to `segments[0]`.
- Returns `PYTHON_SDK_TO_SERVICE[top]` if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)`.
- Returns `undefined`.

*Source: [registry.ts:584–594](../../../../../packages/vibestack/src/emulate/registry.ts#L584-L594)*

### `inferServiceFromKotlinImport(importPath)`

*Takes `importPath` (`string`); returns `string | undefined`.*

- **For each `[prefix, service]` in `KOTLIN_SDK_PREFIX_TO_SERVICE`:**
  - Returns `service` if `importPath` is `prefix` or `importPath` starts with ``${prefix}.``.
- Returns `undefined`.

*Source: [registry.ts:596–601](../../../../../packages/vibestack/src/emulate/registry.ts#L596-L601)*

### `inferHttpClientFromKotlinImport(importPath)`

*Takes `importPath` (`string`); returns `string | undefined`.*

Returns `"okhttp3"` if `importPath` is "okhttp3" or `importPath` starts with `"okhttp3."`, returns `"ktor"` if `importPath` is "io.ktor.client" or `importPath` starts with `"io.ktor.client."`, returns `"retrofit2"` if `importPath` is "retrofit2" or `importPath` starts with `"retrofit2."`, and returns `undefined`.

*Source: [registry.ts:603–608](../../../../../packages/vibestack/src/emulate/registry.ts#L603-L608)*

### `isReservedRfc2606Host(lowerHost)`

*Takes `lowerHost` (`string`); returns `boolean`.*

Returns `lowerHost === "invalid" || lowerHost.endsWith(".invalid") || lowerHost === "example" || l…`.

*Source: [registry.ts:612–630](../../../../../packages/vibestack/src/emulate/registry.ts#L612-L630)*

### `isIgnoredHost(lowerHost, ignoreHosts)`

*Takes `lowerHost` (`string`) and `ignoreHosts` (`readonly string[]`); returns `boolean`.*

- **For each `pattern` in `ignoreHosts`:**
  - Sets `clean` to `pattern.slice(2)` when `pattern` starts with `"*."`, otherwise `pattern`.
  - If `clean` is missing or false, skips to the next iteration.
  - Returns `true` if `lowerHost` is `clean` or `lowerHost` ends with ``.${clean}``.
- Returns `false`.

*Source: [registry.ts:632–639](../../../../../packages/vibestack/src/emulate/registry.ts#L632-L639)*

### `isIgnoredDir(relPath, ignoreDirs)`

*Takes `relPath` (`string`) and `ignoreDirs` (`readonly string[]`); returns `boolean`.*

- Calls `normalizeRelPosix(relPath)` (as `norm`).
- **For each `dir` in `ignoreDirs`:**
  - Returns `true` if `norm` is `dir` or `norm` starts with ``${dir}/``.
- Returns `false`.

*Source: [registry.ts:641–647](../../../../../packages/vibestack/src/emulate/registry.ts#L641-L647)*

### `inferServiceFromHost(hostname, pathname, ignoreHosts)`

*Takes `hostname` (`string`), `pathname` (`string`), and `ignoreHosts` (`readonly string[]`); returns `string | undefined`.*

- Calls `hostname.toLowerCase()` (as `lower`).
- Returns `undefined` if `IGNORED_URL_HOSTS` already contains `lower` or `isReservedRfc2606Host(lower)` or `isIgnoredHost(lower, ignoreHosts)`.
- Returns `"google-maps"` if `lower` is "maps.googleapis.com" or `lower` ends with `"googleapis.com"` and `pathname.includes("/maps")`.
- **For each `[regex, service]` in `KNOWN_HOST_TO_SERVICE`:**
  - Returns `service` if `regex.test(lower)`.
- Calls `lower.split(".").filter(Boolean)` (as `labels`).
- **If** `labels.length` is at least `2`:
  - Sets `core` to `labels[labels.length - 2]`.
  - If `core` and `core` is not "co" and `core` is not "com", returns the result of `normalizeServiceSlug(core)`.
- Returns the result of `normalizeServiceSlug(lower)`.

*Source: [registry.ts:649–664](../../../../../packages/vibestack/src/emulate/registry.ts#L649-L664)*

### `inferServiceFromEnv(envVar)`

*Takes `envVar` (`string`); returns `string`.*

Calls `envVar .replace(/^(?:VITE|NEXT_PUBLIC|PUBLIC)_/, "") .replace( /_(?:API_KEY|BASE_URL|AP…` (as `stripped`), then returns the result of `normalizeServiceSlug(stripped)`.

*Source: [registry.ts:666–674](../../../../../packages/vibestack/src/emulate/registry.ts#L666-L674)*

### `parsePnpmWorkspaceGlobs(root)`

*Takes `root` (`string`); returns `{ readonly includes: string[]; readonly excludes: string[]; } | undefined`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Returns `undefined` if `!fs.existsSync(wsFile)`.
- Calls `fs.readFileSync(wsFile, "utf8")` (as `content`).
- Sets `includes` to `[]`.
- Sets `excludes` to `[]`.
- Sets `inPackages` to `false`.
- **For each `rawLine` in `content.split(/\r?\n/)`:**
  - Calls `rawLine.replace(/#.*$/, "")` (as `noComment`).
  - If `!noComment.trim()`, skips to the next iteration.
  - **If** `/^\s*packages\s*:\s*$/.test(noComment)`:
    - Updates `inPackages = true`.
    - Skips to the next iteration.
  - **If** `inPackages`:
    - **If** `!/^\s/.test(noComment)`:
      - Updates `inPackages = false`.
      - Skips to the next iteration.
    - Calls `/^\s*-\s*(.+?)\s*$/.exec(noComment)` (as `itemMatch`).
    - If `itemMatch` is missing or false, skips to the next iteration.
    - Calls `itemMatch[1]!.trim()` (as `val`).
    - If `val` starts with `"'"` and `val` ends with `"'"` or `val` starts with `'"'` and `val` ends with `'"'`, updates `val = val.slice(1, -1)`.
    - Updates `val = val.trim()`.
    - If `val` is missing or false, skips to the next iteration.
    - **If** `val` starts with `"!"`:
      - Appends `normalizeRelPosix(val.slice(1))` to `excludes`.
    - **Otherwise:**
      - Appends `normalizeRelPosix(val)` to `includes`.
- Returns `includes.length > 0 ? { includes, excludes } : undefined`.

*Source: [registry.ts:676–708](../../../../../packages/vibestack/src/emulate/registry.ts#L676-L708)*

### `expandWorkspacePattern(root, pattern)`

*Takes `root` (`string`) and `pattern` (`string`); returns `string[]`.*

- Calls `normalizeRelPosix(pattern)` (as `clean`).
- Returns `[]` if `clean` is missing or false.
- **If** `!clean.includes("*")` and `!clean.includes("?")` and `!clean.includes("[")`:
  - Calls `path.join(root, clean)` (as `full`).
  - Returns `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() ? [clean] : []`.
- Sets `results` to `[]`.
- **Tries the following:**
  - **For each `match` in `fs.globSync(clean, { cwd: root })`:**
    - Calls `normalizeRelPosix(match)` (as `norm`).
    - If `norm` is missing or false, skips to the next iteration.
    - If `norm.split("/").some((seg) => SKIP_DIR_NAMES.has(seg))`, skips to the next iteration.
    - If `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, appends `norm` to `results`.
  **On failure:**
    - Returns `[]`.
- Returns the result of `results.sort()`.

*Source: [registry.ts:710–731](../../../../../packages/vibestack/src/emulate/registry.ts#L710-L731)*

### `readPnpmWorkspaceDirs(root)`

*Takes `root` (`string`); returns `string[] | undefined`.*

- Calls `parsePnpmWorkspaceGlobs(root)` (as `ws`).
- Returns `undefined` if `ws` is missing or false.
- Sets `excluded` to `new Set<string>()`.
- **For each `pat` in `ws.excludes`:**
  - **For each `expanded` in `expandWorkspacePattern(root, pat)`:**
    - Calls `excluded.add(expanded)`.
- Sets `isExcluded` to `(pkgDir: string): boolean => { if (excluded.has(pkgDir)) return true; for (const ex…`.
- Sets `dirs` to `new Set<string>()`.
- **For each `pat` in `ws.includes`:**
  - **For each `pkgDir` in `expandWorkspacePattern(root, pat)`:**
    - If `!isExcluded(pkgDir)`, calls `dirs.add(pkgDir)`.
- Returns the result of `[...dirs].sort()`.

*Source: [registry.ts:733–754](../../../../../packages/vibestack/src/emulate/registry.ts#L733-L754)*

### `parseFoundrySrcDir(root)`

*Takes `root` (`string`); returns `string`.*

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

*Takes `root` (`string`); returns `string[]`.*

- Sets `modules` to `[]`.
- **For each `name` in `["settings.gradle.kts", "settings.gradle"]`:**
  - Calls `path.join(root, name)` (as `filePath`).
  - If `!fs.existsSync(filePath)`, skips to the next iteration.
  - **Tries the following:**
    - Calls `fs.readFileSync(filePath, "utf8")` (as `text`).
    - **For each `callMatch` in `text.matchAll(/\binclude\s*(?:\(([^)]*)\)|([^\r\n]+))/g)`:**
      - Sets `argList` to `callMatch[1] ?? callMatch[2] ?? ""`.
      - **For each `strMatch` in `argList.matchAll(/["']([^"']+)["']/g)`:**
        - Calls `strMatch[1]!.trim().replace(/^:+/, "")` (as `raw`).
        - If `raw` is missing or false, skips to the next iteration.
        - Calls `normalizeRelPosix(raw.replaceAll(":", "/"))` (as `rel`).
        - If `rel` and `rel` does not start with `".."`, appends `rel` to `modules`.
    **On failure:** handles it with ``.
- Returns `[...new Set(modules)]`.

*Source: [registry.ts:767–786](../../../../../packages/vibestack/src/emulate/registry.ts#L767-L786)*

### `hasDirectPythonFiles(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

- **Tries the following:**
  - **For each `entry` in `fs.readdirSync(dirPath, { withFileTypes: true })`:**
    - Returns `true` if `entry.isFile()` and `entry.name` ends with `".py"`.
  **On failure:** handles it with ``.
- Returns `false`.

*Source: [registry.ts:788–795](../../../../../packages/vibestack/src/emulate/registry.ts#L788-L795)*

### `discoverSrcDirs(root, ignoreDirs)`

*Takes `root` (`string`) and `ignoreDirs` (`readonly string[]`); returns `string[]`.*

- Sets `dirs` to `new Set<string>()`.
- Sets `candidate` to `(rel: string): void => { const norm = normalizeRelPosix(rel); if (!norm || isIgnore…`.
- Sets `addPolyglotDirCandidates` to `(baseRel: string): void => { const prefix = baseRel ? `${normalizeRelPosix(baseRel)…`.
- Calls `addPolyglotDirCandidates("")`.
- **Tries the following:**
  - Calls `loadConfig(root)` (as `cfg`).
  - **For each `ownerDir` in `Object.values(cfg.spec.owners)`:**
    - Calls `addPolyglotDirCandidates(ownerDir)`.
  **On failure:** handles it with ``.
- **For each `gradleMod` in `parseGradleIncludedModules(root)`:**
  - Calls `candidate(`${gradleMod}/src/main`)`.
- Calls `readPnpmWorkspaceDirs(root)` (as `wsDirs`).
- **If** `wsDirs`:
  - **For each `pkgDir` in `wsDirs`:**
    - If `!isIgnoredDir(pkgDir, ignoreDirs)`, calls `candidate(`${pkgDir}/src`)`.
- **Otherwise:**
  - **For each `group` in `["apps", "packages"]`:**
    - Calls `path.join(root, group)` (as `groupPath`).
    - If `!fs.statSync(groupPath, { throwIfNoEntry: false })?.isDirectory()`, skips to the next iteration.
    - **For each `entry` in `fs.readdirSync(groupPath, { withFileTypes: true })`:**
      - If `entry.isDirectory()`, calls `candidate(`${group}/${entry.name}/src`)`.
- Returns the result of `[...dirs].sort()`.

*Source: [registry.ts:797–892](../../../../../packages/vibestack/src/emulate/registry.ts#L797-L892)*

### `walkSourceFiles(root, relDir, ignoreDirs, out)`

*Takes `root` (`string`), `relDir` (`string`), `ignoreDirs` (`readonly string[]`), and `out` (`string[]`).*

- Calls `normalizeRelPosix(relDir)` (as `normDir`).
- Returns if `isIgnoredDir(normDir, ignoreDirs)`.
- Calls `path.resolve(root, normDir)` (as `fullDir`).
- Returns if `!fs.existsSync(fullDir)`.
- **For each `entry` in `fs.readdirSync(fullDir, { withFileTypes: true })`:**
  - If `SKIP_DIR_NAMES` already contains `entry.name`, skips to the next iteration.
  - Calls `normalizeRelPosix(path.posix.join(normDir, entry.name))` (as `childRel`).
  - **If** `entry.isDirectory()`:
    - If `entry.name` is "test" or `entry.name` is "tests" or `entry.name` is "__tests__", skips to the next iteration.
    - If `isIgnoredDir(childRel, ignoreDirs)`, skips to the next iteration.
    - Calls `walkSourceFiles(root, childRel, ignoreDirs, out)`.
  - **Otherwise:**
    - If `entry.isFile()` and `SOURCE_FILE_RE.test(entry.name)` and `entry.name` does not end with `".d.ts"` and `!SKIP_FIXTURE_FILE_RE.test(entry.name)`, appends `childRel` to `out`.

*Source: [registry.ts:894–915](../../../../../packages/vibestack/src/emulate/registry.ts#L894-L915)*

### `isPythonDocstringPrefix(prefixOut)`

*Takes `prefixOut` (`string`); returns `boolean`.*

Calls `prefixOut.trim()` (as `trimmed`), then returns `trimmed === "" || /^[rRuUbBfF]{1,2}$/.test(trimmed)`.

*Source: [registry.ts:917–920](../../../../../packages/vibestack/src/emulate/registry.ts#L917-L920)*

### `stripPythonCommentsPreservingLines(content)`

*Takes `content` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)` (as `rawLines`).
- Sets `result` to `[]`.
- Sets `tripleQuote` to `undefined`.
- Sets `tripleIsDocstring` to `false`.
- Sets `tripleIsRaw` to `false`.
- **For each `rawLine` in `rawLines`:**
  - Sets `out` to `""`.
  - Sets `singleQuote` to `undefined`.
  - Sets `singleIsRaw` to `false`.
  - Sets `escaped` to `false`.
  - **For let i = 0; i < rawLine.length; i += 1:**
    - Sets `ch` to `rawLine[i]`.
    - **If** `tripleQuote`:
      - **If** `escaped`:
        - Updates `escaped = false`.
        - If `tripleIsDocstring` is missing or false, updates `out += ch`.
        - Skips to the next iteration.
      - **If** `tripleIsRaw` is missing or false and `ch` is "\\":
        - Updates `escaped = true`.
        - If `tripleIsDocstring` is missing or false, updates `out += ch`.
        - Skips to the next iteration.
      - **If** `rawLine` starts with `tripleQuote, i`:
        - **If** `tripleIsDocstring` is missing or false:
          - Updates `out += tripleQuote`.
        - **Otherwise:**
          - Updates `out += " "`.
        - Updates `i += 2`.
        - Updates `tripleQuote = undefined`.
        - Updates `tripleIsDocstring = false`.
        - Updates `tripleIsRaw = false`.
        - Skips to the next iteration.
      - If `tripleIsDocstring` is missing or false, updates `out += ch`.
      - Skips to the next iteration.
    - **If** `singleQuote`:
      - Updates `out += ch`.
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Skips to the next iteration.
      - **If** `singleIsRaw` is missing or false and `ch` is "\\":
        - Updates `escaped = true`.
        - Skips to the next iteration.
      - **If** `ch` is `singleQuote`:
        - Updates `singleQuote = undefined`.
        - Updates `singleIsRaw = false`.
      - Skips to the next iteration.
    - If `ch` is "#", exits the loop.
    - **If** `ch` is '"' or `ch` is "'" and `rawLine.startsWith(ch.repeat(3), i)`:
      - Calls `rawLine.slice(Math.max(0, i - 2), i)` (as `prevSlice`).
      - Sets `isRaw` to `/[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates `tripleQuote = (ch === '"' ? '"""' : "'''")`.
      - Updates `tripleIsDocstring = isPythonDocstringPrefix(out)`.
      - Updates `tripleIsRaw = isRaw`.
      - **If** `tripleIsDocstring`:
        - Updates `out = ""`.
      - **Otherwise:**
        - Updates `out += tripleQuote`.
      - Updates `i += 2`.
      - Skips to the next iteration.
    - **If** `ch` is '"' or `ch` is "'":
      - Calls `rawLine.slice(Math.max(0, i - 2), i)` (as `prevSlice`).
      - Updates `singleIsRaw = /[rR]$/.test(prevSlice) || /[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates `singleQuote = ch`.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - Updates `out += ch`.
  - Appends `out` to `result`.
- Returns `result`.

*Source: [registry.ts:922–1011](../../../../../packages/vibestack/src/emulate/registry.ts#L922-L1011)*

### `matchRustRawStringStart(line, idx)`

*Takes `line` (`string`) and `idx` (`number`); returns `{ hashes: number; quoteIdx: number; } | undefined`.*

- Sets `ch` to `line[idx]`.
- Returns `undefined` if `ch` is not "r".
- **If** `idx` exceeds `0` and `/[A-Za-z0-9_]/.test(line[idx - 1]!)`:
  - Sets `prev` to `line[idx - 1]`.
  - Sets `beforePrev` to `line[idx - 2]` when `idx` exceeds `1`, otherwise `undefined`.
  - Returns `undefined` if `!((prev === "b" || prev === "c") && (!beforePrev || !/[A-Za-z0-9_]/.test(beforePrev)))`.
- Sets `j` to `idx + 1`.
- **For j < line.length && line[j] === "#":**
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` if `line[j]` is '"'.
- Returns `undefined`.

*Source: [registry.ts:1013–1029](../../../../../packages/vibestack/src/emulate/registry.ts#L1013-L1029)*

### `matchCharLiteralEnd(line, idx)`

*Takes `line` (`string`) and `idx` (`number`); returns `number | undefined`.*

- Returns `undefined` if `line[idx]` is not "'".
- Sets `next` to `line[idx + 1]`.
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

*Takes `content` (`string`) and `ext` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)` (as `rawLines`).
- Sets `result` to `[]`.
- Sets `blockDepth` to `0`.
- Sets `rustRawHashes` to `undefined`.
- Sets `tripleDoubleQuote` to `false`.
- Sets `isRust` to `ext === ".rs"`.
- Sets `isSwiftOrKotlin` to `ext === ".swift" || ext === ".kt"`.
- **For each `rawLine` in `rawLines`:**
  - Sets `out` to `""`.
  - Sets `inDoubleQuote` to `false`.
  - Sets `escaped` to `false`.
  - **For let i = 0; i < rawLine.length; i += 1:**
    - Sets `ch` to `rawLine[i]`.
    - Sets `next` to `rawLine[i + 1]`.
    - **If** `blockDepth` exceeds `0`:
      - **If** `ch` is "/" and `next` is "*":
        - Updates `blockDepth += 1`.
        - Updates `i += 1`.
      - **Otherwise:**
        - **If** `ch` is "*" and `next` is "/":
          - Updates `blockDepth -= 1`.
          - Updates `i += 1`.
          - If `blockDepth` is `0`, updates `out += " "`.
      - Skips to the next iteration.
    - **If** `rustRawHashes` is present:
      - Updates `out += ch`.
      - **If** `ch` is '"':
        - Sets `matched` to `true`.
        - **For let h = 0; h < rustRawHashes; h += 1:**
          - **If** `rawLine[i + 1 + h]` is not "#":
            - Updates `matched = false`.
            - Exits the loop.
        - **If** `matched`:
          - Updates `out += "#".repeat(rustRawHashes)`.
          - Updates `i += rustRawHashes`.
          - Updates `rustRawHashes = undefined`.
      - Skips to the next iteration.
    - **If** `tripleDoubleQuote`:
      - Updates `out += ch`.
      - **If** `rawLine` starts with `'"""', i`:
        - Updates `out += '""'`.
        - Updates `i += 2`.
        - Updates `tripleDoubleQuote = false`.
      - Skips to the next iteration.
    - **If** `inDoubleQuote`:
      - Updates `out += ch`.
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Skips to the next iteration.
      - **If** `ch` is "\\":
        - Updates `escaped = true`.
        - Skips to the next iteration.
      - If `ch` is '"', updates `inDoubleQuote = false`.
      - Skips to the next iteration.
    - If `ch` is "/" and `next` is "/", exits the loop.
    - **If** `ch` is "/" and `next` is "*":
      - Updates `blockDepth += 1`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - **If** `isRust` and `ch` is "r":
      - Calls `matchRustRawStringStart(rawLine, i)` (as `rawStart`).
      - **If** `rawStart`:
        - Updates `out += rawLine.slice(i, rawStart.quoteIdx + 1)`.
        - Updates `i = rawStart.quoteIdx`.
        - Updates `rustRawHashes = rawStart.hashes`.
        - Skips to the next iteration.
    - **If** `isSwiftOrKotlin` and `rawLine` starts with `'"""', i`:
      - Updates `out += '"""'`.
      - Updates `i += 2`.
      - Updates `tripleDoubleQuote = true`.
      - Skips to the next iteration.
    - **If** `ch` is '"':
      - Updates `inDoubleQuote = true`.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - **If** `ch` is "'" and `isRust` or `ext` is ".kt":
      - Calls `matchCharLiteralEnd(rawLine, i)` (as `end`).
      - **If** `end` is present:
        - Updates `out += rawLine.slice(i, end + 1)`.
        - Updates `i = end`.
        - Skips to the next iteration.
    - Updates `out += ch`.
  - Appends `out` to `result`.
- Returns `result`.

*Source: [registry.ts:1048–1170](../../../../../packages/vibestack/src/emulate/registry.ts#L1048-L1170)*

### `stripCommentsPreservingLines(content, ext?)`

Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.

*Takes `content` (`string`) and optional `ext` (`string`); returns `string[]`.*

- Calls `ext.toLowerCase()` (as `lowerExt`).
- If `lowerExt` is ".py", returns the result of `stripPythonCommentsPreservingLines(content)`.
- If `lowerExt` is ".rs" or `lowerExt` is ".swift" or `lowerExt` is ".kt", returns the result of `stripNestedCStyleCommentsPreservingLines(content, lowerExt)`.
- Sets `out` to `""`.
- Sets `state` to `"code"`.
- Sets `inRegexCharClass` to `false`.
- Sets `braceDepth` to `0`.
- Sets `templateDepths` to `[]`.
- Sets `canStartRegex` to `true`.
- **For let i = 0; i < content.length; i += 1:**
  - Sets `ch` to `content[i]`.
  - Sets `next` to `content[i + 1]`.
  - **If** `state` is "line-comment":
    - **If** `ch` is "\n":
      - Updates `out += "\n"`.
      - Updates `state = "code"`.
    - Skips to the next iteration.
  - **If** `state` is "block-comment":
    - **If** `ch` is "*" and `next` is "/":
      - Updates `out += " "`.
      - Updates `i += 1`.
      - Updates `state = "code"`.
    - **Otherwise:**
      - If `ch` is "\n", updates `out += "\n"`.
    - Skips to the next iteration.
  - **If** `state` is "single" or `state` is "double" or `state` is "template":
    - **If** `ch` is "\\" and `i + 1` is below `content.length`:
      - **If** `next` is "\r" and `content[i + 2]` is "\n":
        - Updates `out += "\\\n"`.
        - Updates `i += 2`.
      - **Otherwise:**
        - Updates `out += ch + next`.
        - Updates `i += 1`.
      - Skips to the next iteration.
    - **If** `state` is "template":
      - **If** `ch` is "`":
        - Updates `out += ch`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = false`.
        - Skips to the next iteration.
      - **If** `ch` is "$" and `next` is "{":
        - Updates `out += "${"`.
        - Updates `i += 1`.
        - Appends `braceDepth` to `templateDepths`.
        - Updates `braceDepth += 1`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = true`.
        - Skips to the next iteration.
    - **Otherwise:**
      - Sets `delim` to `"'"` when `state` is "single", otherwise `'"'`.
      - **If** `ch` is `delim`:
        - Updates `out += ch`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = false`.
        - Skips to the next iteration.
      - **If** `ch` is "\n":
        - Updates `out += "\n"`.
        - Updates `state = "code"`.
        - Updates `canStartRegex = true`.
        - Skips to the next iteration.
    - If `ch` is not "\r", updates `out += ch`.
    - Skips to the next iteration.
  - **If** `state` is "regex":
    - **If** `ch` is "\\" and `i + 1` is below `content.length` and `next` is not "\n" and `next` is not "\r":
      - Updates `out += ch + next`.
      - Updates `i += 1`.
      - Skips to the next iteration.
    - **If** `ch` is "[":
      - Updates `inRegexCharClass = true`.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - **If** `ch` is "]":
      - Updates `inRegexCharClass = false`.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - **If** `ch` is "/" and `inRegexCharClass` is missing or false:
      - Updates `out += ch`.
      - Updates `state = "code"`.
      - Updates `canStartRegex = false`.
      - Skips to the next iteration.
    - **If** `ch` is "\n":
      - Updates `inRegexCharClass = false`.
      - Updates `out += "\n"`.
      - Updates `state = "code"`.
      - Updates `canStartRegex = true`.
      - Skips to the next iteration.
    - If `ch` is not "\r", updates `out += ch`.
    - Skips to the next iteration.
  - If `ch` is "\r", skips to the next iteration.
  - **If** `ch` is "/" and `next` is "/":
    - Updates `state = "line-comment"`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `next` is "*":
    - Updates `state = "block-comment"`.
    - Updates `out += " "`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `canStartRegex`:
    - Updates `state = "regex"`.
    - Updates `inRegexCharClass = false`.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is "'":
    - Updates `state = "single"`.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is '"':
    - Updates `state = "double"`.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is "`":
    - Updates `state = "template"`.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is "{":
    - Updates `braceDepth += 1`.
    - Updates `out += ch`.
    - Updates `canStartRegex = true`.
    - Skips to the next iteration.
  - **If** `ch` is "}":
    - Updates `braceDepth = Math.max(0, braceDepth - 1)`.
    - Updates `out += ch`.
    - **If** `templateDepths` is non-empty and `templateDepths[templateDepths.length - 1]` is `braceDepth`:
      - Calls `templateDepths.pop()`.
      - Updates `state = "template"`.
    - **Otherwise:**
      - Updates `canStartRegex = true`.
    - Skips to the next iteration.
  - **If** `/[A-Za-z_$]/.test(ch)`:
    - Sets `end` to `i + 1`.
    - **For end < content.length && /[A-Za-z0-9_$]/.test(content[end]!):**
      - Updates `end += 1`.
    - Calls `content.slice(i, end)` (as `word`).
    - Updates `out += word`.
    - Updates `i = end - 1`.
    - Updates `canStartRegex = REGEX_PRECEDING_KEYWORDS.has(word)`.
    - Skips to the next iteration.
  - **If** `/[0-9]/.test(ch)`:
    - Sets `end` to `i + 1`.
    - **For end < content.length && /[0-9A-Za-z_.]/.test(content[end]!):**
      - Updates `end += 1`.
    - Updates `out += content.slice(i, end)`.
    - Updates `i = end - 1`.
    - Updates `canStartRegex = false`.
    - Skips to the next iteration.
  - **If** `/\s/.test(ch)`:
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is ")" or `ch` is "]":
    - Updates `out += ch`.
    - Updates `canStartRegex = false`.
    - Skips to the next iteration.
  - **If** `ch` is "+" and `next` is "+" or `ch` is "-" and `next` is "-":
    - Updates `out += ch + next`.
    - Updates `i += 1`.
    - Updates `canStartRegex = false`.
    - Skips to the next iteration.
  - Updates `out += ch`.
  - Updates `canStartRegex = true`.
- Returns the result of `out.split("\n")`.

*Source: [registry.ts:1192–1395](../../../../../packages/vibestack/src/emulate/registry.ts#L1192-L1395)*

### `entryCoversService(entry, service, refs)`

*Takes `entry` (`ResolvedEmulatorEntry`), `service` (`string`), and `refs` (`readonly ExternalServiceReference[]`); returns `boolean`.*

- Calls `normalizeServiceSlug(entry.service)` (as `entrySlug`).
- Returns `true` if `entrySlug` is `service`.
- **If** `entry.baseUrlEnv`:
  - Returns `true` if `inferServiceFromEnv(entry.baseUrlEnv)` is `service`.
  - **For each `ref` in `refs`:**
    - Returns `true` if `ref.kind` is "env" and `ref.value` is `entry.baseUrlEnv`.
- Returns `false`.

*Source: [registry.ts:1397–1407](../../../../../packages/vibestack/src/emulate/registry.ts#L1397-L1407)*

### `auditExternalServices(root, options?)`

Scan workspace source files across TS/JS/VibeLang/Rust/Python/Solidity/Swift/Kotlin for external URLs, `*_API_KEY`/`*_BASE_URL` env patterns, external SDK imports, and generic HTTP clients, cross-referencing against `emulators/manifest.json` to flag uncovered external services.

*Takes `root` (`string`) and optional `options` (`AuditExternalServicesOptions`); returns `ExternalServiceAudit`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `manifestPath` to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
- Calls `loadManifest(resolvedRoot, manifestPath)` — Load and validate `emulators/manifest.json` (returning an empty manifest if absent). (as `manifestData`).
- Calls `resolveManifestStatus(resolvedRoot, manifestData, manifestPath)` — Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`. (as `resolvedManifest`).
- Sets `ignoreHosts` to `[ ...(manifestData.ignoreHosts ?? []), ...(options?.ignoreHosts ?? []).map((h) => h…`.
- Sets `ignoreDirs` to `[ ...(manifestData.ignoreDirs ?? []), ...(options?.ignoreDirs ?? []).map((d) => nor…`.
- Sets `scanDirs` to `[...options.scanDirs]` when `options?.scanDirs`, otherwise `discoverSrcDirs(resolvedRoot, ignoreDir…`.
- Sets `rawFiles` to `[]`.
- **For each `dir` in `scanDirs`:**
  - Calls `walkSourceFiles(resolvedRoot, dir, ignoreDirs, rawFiles)`.
- Calls `[...new Set(rawFiles)].sort()` (as `files`).
- Sets `byService` to `new Map<string, ExternalServiceReference[]>()`.
- Sets `httpClients` to `[]`.
- Sets `fileHttpClients` to `new Map<string, Set<string>>()`.
- Sets `fileServices` to `new Map<string, Set<string>>()`.
- Sets `fileHasBaseUrlEnv` to `new Set<string>()`.
- Sets `record` to `(ref: ExternalServiceReference): void => { const list = byService.get(ref.service) …`.
- Sets `recordHttpClient` to `(client: string, value: string, file: string, line: number): void => { if (!httpCli…`.
- **For each `relFile` in `files`:**
  - Calls `path.extname(relFile).toLowerCase()` (as `ext`).
  - Calls `fs.readFileSync(path.join(resolvedRoot, relFile), "utf8")` (as `content`).
  - Calls `stripCommentsPreservingLines(content, ext)` — Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers. (as `lines`).
  - **For let i = 0; i < lines.length; i += 1:**
    - Sets `line` to `lines[i]`.
    - If `!line.trim()`, skips to the next iteration.
    - Sets `lineNo` to `i + 1`.
    - **If** `ext` is ".rs":
      - **If** `line.includes("use ")` or `line.includes("extern ")`:
        - Updates `RUST_USE_OR_EXTERN_RE.lastIndex = 0`.
        - **For each `match` in `line.matchAll(RUST_USE_OR_EXTERN_RE)`:**
          - Sets `crateName` to `match[1]`.
          - Calls `inferServiceFromRustCrate(crateName)` (as `service`).
          - If `service`, calls `record({ kind: "sdk", service, value: crateName, file: relFile, line: lineNo })`.
          - If `RUST_HTTP_CLIENTS` already contains `crateName`, calls `recordHttpClient(crateName, crateName, relFile, lineNo)`.
      - **If** `line.includes("::")`:
        - Updates `RUST_QUALIFIED_HTTP_RE.lastIndex = 0`.
        - **For each `match` in `line.matchAll(RUST_QUALIFIED_HTTP_RE)`:**
          - Sets `client` to `match[1]`.
          - Calls `recordHttpClient(client, `${client}::`, relFile, lineNo)`.
    - **Otherwise:**
      - **If** `ext` is ".py":
        - Sets `effectiveLine` to `line`.
        - **If** `/^\s*(?:from\s+[A-Za-z0-9_.]+\s+import\b|import\s+)/.test(line)`:
          - Sets `openParens` to `(line.match(/\(/g)?.length ?? 0) - (line.match(/\)/g)?.length ?? 0)`.
          - Sets `needsContinuation` to `openParens > 0 || line.trimEnd().endsWith("\\")`.
          - Sets `nextIdx` to `i`.
          - Sets `joinedParts` to `[line.trimEnd().replace(/\\$/, "")]`.
          - **For needsContinuation && nextIdx + 1 < lines.length:**
            - Updates `nextIdx += 1`.
            - Sets `cont` to `lines[nextIdx]`.
            - Updates `openParens += (cont.match(/\(/g)?.length ?? 0) - (cont.match(/\)/g)?.leng…`.
            - Appends `cont.trim().replace(/\\$/, "")` to `joinedParts`.
            - Updates `needsContinuation = openParens > 0 || cont.trimEnd().endsWith("\\")`.
          - Updates `effectiveLine = joinedParts.join(" ").replace(/[()]/g, " ")`.
          - Updates `i = nextIdx`.
        - Calls `PY_FROM_IMPORT_RE.exec(effectiveLine)` (as `fromMatch`).
        - **If** `fromMatch`:
          - Sets `modPath` to `fromMatch[1]`.
          - Sets `imported` to `fromMatch[2]`.
          - Calls `inferServiceFromPythonModule(modPath)` (as `service`).
          - If `service` is missing or false and `modPath` is "google" and `/\bgenai\b/.test(imported)`, updates `service = "google-ai"`.
          - If `service`, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
          - Calls `inferPythonOutboundClient(modPath, imported)` (as `pyClient`).
          - If `pyClient`, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
        - **Otherwise:**
          - Calls `PY_IMPORT_RE.exec(effectiveLine)` (as `impMatch`).
          - **If** `impMatch`:
            - **For each `rawPart` in `impMatch[1]!.split(",")`:**
              - Calls `rawPart.trim().split(/\s+as\s+/i, 1)[0]?.trim()` (as `modPath`).
              - If `modPath` is missing or false, skips to the next iteration.
              - Calls `inferServiceFromPythonModule(modPath)` (as `service`).
              - If `service`, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
              - Calls `inferPythonOutboundClient(modPath)` (as `pyClient`).
              - If `pyClient`, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
      - **Otherwise:**
        - **If** `ext` is ".swift":
          - Calls `SWIFT_IMPORT_RE.exec(line)` (as `swiftMatch`).
          - **If** `swiftMatch`:
            - Sets `mod` to `swiftMatch[1]`.
            - If `Object.hasOwn(SWIFT_SDK_TO_SERVICE, mod)`, calls `record({ kind: "sdk", service: SWIFT_SDK_TO_SERVICE[mod]!, value: mod, file: relFile, l…`.
          - **If** `line.includes("URLSession")`:
            - Updates `SWIFT_HTTP_RE.lastIndex = 0`.
            - **For each `match` in `line.matchAll(SWIFT_HTTP_RE)`:**
              - Calls `recordHttpClient("URLSession", match[1]!, relFile, lineNo)`.
        - **Otherwise:**
          - **If** `ext` is ".kt":
            - Calls `KOTLIN_IMPORT_RE.exec(line)` (as `ktMatch`).
            - **If** `ktMatch`:
              - Sets `impPath` to `ktMatch[1]`.
              - Calls `inferServiceFromKotlinImport(impPath)` (as `service`).
              - If `service`, calls `record({ kind: "sdk", service, value: impPath, file: relFile, line: lineNo })`.
              - Calls `inferHttpClientFromKotlinImport(impPath)` (as `httpClient`).
              - If `httpClient`, calls `recordHttpClient(httpClient, impPath, relFile, lineNo)`.
            - **If** `line.includes("OkHttpClient")`:
              - Updates `KOTLIN_HTTP_RE.lastIndex = 0`.
              - **For each `match` in `line.matchAll(KOTLIN_HTTP_RE)`:**
                - Calls `recordHttpClient("okhttp3", match[1]!, relFile, lineNo)`.
          - **Otherwise:**
            - **If** `line.includes("from")` or `line.includes("import")` or `line.includes("require")`:
              - Updates `IMPORT_SPECIFIER_RE.lastIndex = 0`.
              - **For each `match` in `line.matchAll(IMPORT_SPECIFIER_RE)`:**
                - Sets `specifier` to `match[1]`.
                - Calls `inferServiceFromSdk(specifier)` (as `service`).
                - If `service`, calls `record({ kind: "sdk", service, value: specifier, file: relFile, line: lineNo })`.
    - **If** `line.includes("://")`:
      - Updates `URL_LITERAL_RE.lastIndex = 0`.
      - **For each `match` in `line.matchAll(URL_LITERAL_RE)`:**
        - Sets `rawUrl` to `match[1]`.
        - Calls `rawUrl.indexOf("://")` (as `schemeEnd`).
        - Sets `authority` to `schemeEnd >= 0 ? rawUrl.slice(schemeEnd + 3).split(/[/?#]/, 1)[0] ?? "" : ""`.
        - If `authority` is missing or false or `/[{}$\\]/.test(authority)`, skips to the next iteration.
        - **Tries the following:**
          - Sets `parsed` to `new URL(rawUrl.replace(/\$\{[^}]+\}|\{[^}]*\}/g, "placeholder"))`.
          - Calls `inferServiceFromHost(parsed.hostname, parsed.pathname, ignoreHosts)` (as `service`).
          - If `service`, calls `record({ kind: "url", service, value: rawUrl, file: relFile, line: lineNo })`.
          **On failure:** handles it with ``.
    - **If** `line.includes("_")`:
      - Updates `ENV_PATTERN_RE.lastIndex = 0`.
      - **For each `match` in `line.matchAll(ENV_PATTERN_RE)`:**
        - Sets `envName` to `match[1]`.
        - If `BASE_URL_ENV_RE.test(envName)`, calls `fileHasBaseUrlEnv.add(relFile)`.
        - Calls `inferServiceFromEnv(envName)` (as `service`).
        - If `service` and `service` is not "app" and `service` is not "vite" and `service` is not "public" and `service` is not "node", calls `record({ kind: "env", service, value: envName, file: relFile, line: lineNo })`.
- Sets `services` to `[]`.
- **For each `service` in `[...byService.keys()].sort()`:**
  - Calls `byService.get(service)` (as `references`).
  - Finds the matching item in `resolvedManifest.entries` ((entry) => entryCoversService(entry, service, references)) (as `manifestEntry`).
  - Appends `{ service, covered: manifestEntry !== undefined, ...(manife…` to `services`.
- Calls `services.filter((s) => s.covered)` (as `covered`).
- Calls `services.filter((s) => !s.covered)` (as `uncovered`).
- Sets `coveredServiceSet` to `new Set(covered.map((s) => s.service))`.
- Sets `warnings` to `[]`.
- **For each `[relFile, clients]` in `[...fileHttpClients.entries()].sort(([a], [b]) => a.localeC…`:**
  - If `fileHasBaseUrlEnv` already contains `relFile`, skips to the next iteration.
  - Calls `fileServices.get(relFile)` (as `referencedServices`).
  - Sets `hasCoveredService` to `referencedServices ? [...referencedServices].some((svc) => coveredServiceSet.has(sv…`.
  - If `hasCoveredService`, skips to the next iteration.
  - Appends ``${relFile}: imports generic HTTP client (${[...clients].so…` to `warnings`.
- Returns `{ ok: uncovered.length === 0, root: resolvedRoot, scannedFiles: files.length, manifest: r…`.

*Source: [registry.ts:1414–1646](../../../../../packages/vibestack/src/emulate/registry.ts#L1414-L1646)*

### `toFetchHandler(target)`

*Takes `target` (`EmulateServiceInput`); returns `FetchEmulatorLike`.*

Returns `{ fetch: target }` if `target` is a function, then returns `target`.

*Source: [registry.ts:1676–1681](../../../../../packages/vibestack/src/emulate/registry.ts#L1676-L1681)*

### `writeFetchResponse(fetchRes, outgoing)`

*Takes `fetchRes` (`Response`) and `outgoing` (`ServerResponse`).*

- Returns if `outgoing.writableEnded` or `outgoing.destroyed`.
- Sets `headers` to `{ ...CORS_HEADERS }`.
- Sets `setCookies` to `typeof fetchRes.headers.getSetCookie === "function" ? fetchRes.headers.getSetCookie…`.
- Calls `fetchRes.headers.forEach((value, key) => { const lower = key.toLowerCase(); if (lower =…`.
- If `setCookies` is non-empty, updates `headers["set-cookie"] = setCookies`.
- **If** `fetchRes.status` is `204` or `fetchRes.status` is `304` or `fetchRes.body` is null:
  - Calls `outgoing.writeHead(fetchRes.status, headers)`.
  - Calls `outgoing.end()`.
  - Returns.
- Calls `outgoing.writeHead(fetchRes.status, headers)`.
- Calls `outgoing.flushHeaders()`.
- Calls `fetchRes.body.getReader()` (as `reader`).
- Sets `onClose` to `(): void => { void reader.cancel().catch(() => undefined); }`.
- Calls `outgoing.once("close", onClose)`.
- **Runs with guaranteed cleanup:**
  - **For !outgoing.writableEnded && !outgoing.destroyed:**
    - Awaits `reader.read()` (as `{ done, value }`).
    - If `done`, exits the loop.
    - **If** `value` and `value.byteLength` exceeds `0`:
      - Calls `outgoing.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))` (as `canContinue`).
      - If `canContinue` is missing or false and `outgoing.writableEnded` is missing or false and `outgoing.destroyed` is missing or false, reads `new Promise<void>((resolve) => { const doneWait = (): void => { outgoing.off("drain…`.
  **Always afterwards:**
    - Calls `outgoing.off("close", onClose)`.
    - If `outgoing.writableEnded` is missing or false and `outgoing.destroyed` is missing or false, calls `outgoing.end()`.

*Source: [registry.ts:1683–1736](../../../../../packages/vibestack/src/emulate/registry.ts#L1683-L1736)*

### `toWebRequest(parsed, origin)`

*Takes `parsed` (`ParsedRequest`) and `origin` (`string`); returns `Request`.*

- Sets `effectiveOrigin` to ``http://${parsed.headers.host}`` when `parsed.headers.host`, otherwise `origin`.
- Sets `url` to `new URL(parsed.url.pathname + parsed.url.search, effectiveOrigin)`.
- Sets `headers` to `new Headers()`.
- **For each `[k, v]` in `Object.entries(parsed.headers)`:**
  - If `k` is "host" or `k` is "content-length", skips to the next iteration.
  - Saves `k` in `headers`.
- Saves `"x-vibestack-namespace"` in `headers`.
- Sets `hasBody` to `parsed.method !== "GET" && parsed.method !== "HEAD" && parsed.rawBytes.byteLength >…`.
- Returns `new Request(url.toString(), { method: parsed.method, headers, ...(hasBody ? { body: new U…`.

*Source: [registry.ts:1738–1753](../../../../../packages/vibestack/src/emulate/registry.ts#L1738-L1753)*

### `wrapEmulateService(config)`

Wrap a `vercel-labs/emulate` (`@emulators/core`) or standard Web Fetch emulator handler inside Vibestack's loopback HTTP server, adding `/__control/*`, `FaultArmory`, `RequestLog`, and namespace headers.

*Takes `config` (`WrapEmulateServiceOptions`); asynchronously returns `Promise<WrappedEmulateService>`.*

- Calls `toFetchHandler(config.target)` (as `handler`).
- Sets `serviceName` to `config.service || handler.name || "emulate-service"`.
- Sets `boundOrigin` to ``http://${config.options?.host ?? "127.0.0.1"}:${config.options?.port ?? 0}``.
- Awaits `createEmulatorServer<{ readonly service: string; readonly requests: number }>({ options…` (as `running`).
- Updates `boundOrigin = running.origin`.
- Returns `{ ...running, service: serviceName, }`.

*Source: [registry.ts:1759–1784](../../../../../packages/vibestack/src/emulate/registry.ts#L1759-L1784)*
