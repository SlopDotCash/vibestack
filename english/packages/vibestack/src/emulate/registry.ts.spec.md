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

Sets the default manifest path (`DEFAULT_MANIFEST_PATH`) to "emulators/manifest.json".

*Source: [registry.ts:21](../../../../../packages/vibestack/src/emulate/registry.ts#L21)*

### `normalizeRelPosix(file)`

*Takes `file` (`string`); returns `string`.*

Delegates to `file.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.

*Source: [registry.ts:81–83](../../../../../packages/vibestack/src/emulate/registry.ts#L81-L83)*

### `validateEntry(raw, index, source)`

*Takes `raw`, `index` (`number`), and `source` (`string`); returns `EmulatorEntry`.*

- Throws an error (`${source}: entries[${index}] must be an object`) if the raw is not an object or the raw is not set or `Array.isArray(raw)`.
- Sets the rec to the raw.
- Throws an error (`${source}: entries[${index}].service must be a non-empty string`) if the rec's service is not a string or `!rec.service.trim()`.
- Throws an error if the rec's kind is not a string or the valid kinds (`VALID_KINDS`) does not contain the rec's kind.
- Throws an error if the rec's provider is not a string or the valid providers (`VALID_PROVIDERS`) does not contain the rec's provider.
- Throws an error (`${source}: entries[${index}].baseUrlEnv must be a string`) if the rec's base URL environment is not a string.
- Throws an error (`${source}: entries[${index}].files must be a string array`) if `!Array.isArray(rec.files)` or `rec.files.some((f) => typeof f !== "string")`.
- Throws an error if the rec's status is not a string or the valid statuses (`VALID_STATUSES`) does not contain the rec's status.
- Throws an error (`${source}: entries[${index}].contractHash must be a string`) if the rec's contract hash is not a string.
- Sets the verified endpoints to `Array.isArray(rec.verifiedEndpoints) ? rec.verifiedEndpoints.filter((ep): ep is str…`.
- Sets the start command to nothing (`undefined`).
- When the rec's start command is present:
  - Throws an error if the rec's start command is not a string or `!rec.startCommand.trim()`.
  - Updates the start command to `rec.startCommand.trim()`.
- Sets the port to nothing (`undefined`).
- When the rec's port is present:
  - Throws an error if the rec's port is not a number or `!Number.isInteger(rec.port)` or the rec's port is below 1 or the rec's port exceeds 65535.
  - Updates the port to the rec's port.
- Sets the health path to nothing (`undefined`).
- When the rec's health path is present:
  - Throws an error (`${source}: entries[${index}].healthPath must be a non-empty string`) if the rec's health path is not a string or `!rec.healthPath.trim()`.
  - Calls `rec.healthPath.trim()`.
  - Updates the health path to `trimmedHealth.startsWith("/") ? trimmedHealth : `/${trimmed…`.
- Returns `{ service: rec.service.trim(), kind: rec.kind as EmulatorKind, provider: rec.provider as …`.

*Source: [registry.ts:85–154](../../../../../packages/vibestack/src/emulate/registry.ts#L85-L154)*

### `normalizeOptionalStringList(raw, fieldName, source, transform)`

*Takes `raw`, `fieldName` (`string`), `source` (`string`), and `transform` (`(item: string) => string`); returns `readonly string[] | undefined`.*

Returns nothing (`undefined`) if the raw is missing, throws an error (`${source}: ${fieldName} must be a string array`) if `!Array.isArray(raw)` or `raw.some((item) => typeof item !== "string")`, calls `[...new Set(raw.map((item) => transform(item.trim())).filter(Boolean))].sort()`, and returns whether the normalized's length exceeds `0 ? normalized : undefined`.

*Source: [registry.ts:156–168](../../../../../packages/vibestack/src/emulate/registry.ts#L156-L168)*

### `loadManifest(root, manifestPath?)`

Load and validate `emulators/manifest.json` (returning an empty manifest if absent).

*Takes `root` (`string`) and optional `manifestPath` (`string`); returns `EmulatorManifest`.*

- Calls `path.resolve(root, manifestPath)`.
- Returns `{ version: 1, entries: [] }` if `!fs.existsSync(fullPath)`.
- Calls `JSON.parse(fs.readFileSync(fullPath, "utf8"))`.
- Throws an error (`${manifestPath}: manifest must be a JSON object`) if the raw is not an object or the raw is not set or `Array.isArray(raw)`.
- Sets the rec to the raw.
- Throws an error if the rec's version is not 1.
- Throws an error (`${manifestPath}: entries must be an array`) if `!Array.isArray(rec.entries)`.
- Calls `normalizeOptionalStringList(rec.ignoreHosts, "ignoreHosts", manifestPath, (h) => h.toLo…`.
- Calls `normalizeOptionalStringList(rec.ignoreDirs, "ignoreDirs", manifestPath, normalizeRelPos…`.
- Returns `{ version: 1, entries: rec.entries.map((entry, idx) => validateEntry(entry, idx, manifest…`.

*Source: [registry.ts:171–195](../../../../../packages/vibestack/src/emulate/registry.ts#L171-L195)*

### `saveManifest(root, manifest, manifestPath?)`

Atomically write `emulators/manifest.json` with deterministically sorted entries.

*Takes `root` (`string`), `manifest` (`EmulatorManifest`), and optional `manifestPath` (`string`); returns `string`.*

- Calls `path.resolve(root, manifestPath)`.
- Sets the ignore hosts to `manifest.ignoreHosts ? [...new Set(manifest.ignoreHosts.map((h) => h.trim().toLower…`.
- Sets the ignore dirs to `manifest.ignoreDirs ? [...new Set(manifest.ignoreDirs.map((d) => normalizeRelPosix(…`.
- Sets the sorted to `{ version: 1, entries: [...manifest.entries].sort((a, b) => a.service.localeCompare…`.
- Calls `saveJsonAtomic(fullPath, sorted)`.
- Returns the full path.

*Source: [registry.ts:198–214](../../../../../packages/vibestack/src/emulate/registry.ts#L198-L214)*

### `upsertManifestEntry(manifest, entry)`

Return a new manifest with `entry` inserted or replacing the existing entry for `entry.service`.

*Takes `manifest` (`EmulatorManifest`) and `entry` (`EmulatorEntry`); returns `EmulatorManifest`.*

Calls `manifest.entries.filter((e) => e.service !== entry.service)`, appends the entry to the filtered, calls `filtered.sort((a, b) => a.service.localeCompare(b.service))`, and returns `{ version: 1, entries: filtered, ...(manifest.ignoreHosts ? { ignoreHosts: manifest.ignor…`.

*Source: [registry.ts:217–227](../../../../../packages/vibestack/src/emulate/registry.ts#L217-L227)*

### `resolveSafeContractPath(resolvedRoot, rel)`

*Takes `resolvedRoot` (`string`) and `rel` (`string`); returns `string`.*

- Throws an error (`Emulator contract file must be relative to project root: ${rel}`) if `path.isAbsolute(rel)`.
- Sets the canonical root to `fs.realpathSync(resolvedRoot)` when `fs.existsSync(resolvedRoot)`, otherwise the resolved root.
- Calls `path.resolve(canonicalRoot, rel)`.
- Calls `path.relative(canonicalRoot, abs)`.
- Throws an error (`Emulator contract file escapes project root: ${rel}`) if the relative is "" or the relative starts with ".." or `path.isAbsolute(relative)`.
- When `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)`.
  - Calls `path.relative(canonicalRoot, realAbs)`.
  - Throws an error (`Emulator contract file escapes project root via symlink: ${rel}`) if the real direction is "" or the real direction starts with ".." or `path.isAbsolute(realRel)`.
  - Returns the real abs.
- Calls `fs.lstatSync(abs, { throwIfNoEntry: false })`.
- When `lstat?.isSymbolicLink()`:
  - Calls `path.resolve(path.dirname(abs), fs.readlinkSync(abs))`.
  - Calls `path.relative(canonicalRoot, target)`.
  - Throws an error (`Emulator contract file escapes project root via symlink: ${rel}`) if the target direction is "" or the target direction starts with ".." or `path.isAbsolute(targetRel)`.
- Returns the abs.

*Source: [registry.ts:229–256](../../../../../packages/vibestack/src/emulate/registry.ts#L229-L256)*

### `inspectContractFiles(root, files)`

*Takes `root` (`string`) and `files` (`readonly string[]`); returns `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`.*

- Calls `path.resolve(root)`.
- Calls `createHash("sha256")`.
- Calls `hash.update("vibestack-emulator-contract-v1\0")`.
- Calls `[...new Set(files.map(normalizeRelPosix))].sort()`.
- Sets the missing files to an empty list.
- Walks through each direction in the normalized:
  - Calls `resolveSafeContractPath(resolvedRoot, rel)`.
  - Calls `hash.update(`F:${rel}\0`)`.
  - Calls `fs.statSync(abs, { throwIfNoEntry: false })`.
  - When `stat?.isFile()`:
    - Calls `hash.update(fs.readFileSync(abs))`.
  - Otherwise:
    - Appends the direction to the missing files.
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

- Calls `path.resolve(root, manifestPath)`.
- Calls `fs.existsSync(fullPath)`.
- Sets the verified to 0.
- Sets the unverified to 0.
- Sets the stale to 0.
- Calls `manifest.entries.map((entry) => { const { contractHash: currentContractHash, missingFil…`.
- Returns `{ manifestPath: normalizeRelPosix(manifestPath), exists, entries, summary: { total: entri…`.

*Source: [registry.ts:292–351](../../../../../packages/vibestack/src/emulate/registry.ts#L292-L351)*

### `inferPythonOutboundClient(modPath, imported?)`

*Takes `modPath` (`string`) and optional `imported` (`string`); returns `string | undefined`.*

Returns "urllib.request" if the mod path is "urllib.request" or the mod path starts with "urllib.request.", returns "urllib.request" if the mod path is "urllib" and the imported exists and `/\brequest\b/.test(imported)`, sets the top to `modPath.split(".")[0]`, and returns the top when the python HTTP clients (`PYTHON_HTTP_CLIENTS`) already contains the top, otherwise returns nothing (`undefined`).

*Source: [registry.ts:543–549](../../../../../packages/vibestack/src/emulate/registry.ts#L543-L549)*

### `normalizeServiceSlug(raw)`

*Takes `raw` (`string`); returns `string`.*

Delegates to `raw .toLowerCase() .replaceAll("_", "-") .replace(/[^a-z0-9-]+/g, "-") .replace(/^-+|-+…`.

*Source: [registry.ts:560–566](../../../../../packages/vibestack/src/emulate/registry.ts#L560-L566)*

### `inferServiceFromSdk(specifier)`

*Takes `specifier` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the specifier starts with "." or the specifier starts with "/" or the specifier starts with "node:".
- Calls `specifier.split("/")`.
- Sets the package name to ``${parts[0]}/${parts[1]}`` when the specifier starts with "@" and the parts' length is at least 2, otherwise `parts[…`.
- Returns the entry for the package name in KNOWN_SDK_TO_SERVICE if `Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)`.
- Returns "aws" if the package name starts with "@aws-sdk/".
- Returns "github" when the package name starts with "@octokit/", otherwise returns nothing (`undefined`).

*Source: [registry.ts:568–576](../../../../../packages/vibestack/src/emulate/registry.ts#L568-L576)*

### `inferServiceFromRustCrate(crateName)`

*Takes `crateName` (`string`); returns `string | undefined`.*

Returns the entry for the crate name in RUST_SDK_TO_SERVICE if `Object.hasOwn(RUST_SDK_TO_SERVICE, crateName)`, then returns "aws" when the crate name starts with "aws_sdk_", otherwise returns nothing (`undefined`).

*Source: [registry.ts:578–582](../../../../../packages/vibestack/src/emulate/registry.ts#L578-L582)*

### `inferServiceFromPythonModule(modPath)`

*Takes `modPath` (`string`); returns `string | undefined`.*

- Returns the entry for the mod path in PYTHON_SDK_TO_SERVICE if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPath)`.
- Calls `modPath.split(".")`.
- When the segments' length is at least 2:
  - Sets the two to ``${segments[0]}.${segments[1]}``.
  - Returns the entry for the two in PYTHON_SDK_TO_SERVICE if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, two)`.
- Sets the top to the first item in the segments.
- Returns the entry for the top in PYTHON_SDK_TO_SERVICE when `Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)`, otherwise returns nothing (`undefined`).

*Source: [registry.ts:584–594](../../../../../packages/vibestack/src/emulate/registry.ts#L584-L594)*

### `inferServiceFromKotlinImport(importPath)`

*Takes `importPath` (`string`); returns `string | undefined`.*

- For each `[prefix, service]` in `KOTLIN_SDK_PREFIX_TO_SERVICE`:
  - Returns the service if the import path is the prefix or the import path starts with `${prefix}.`.
- Returns nothing (`undefined`).

*Source: [registry.ts:596–601](../../../../../packages/vibestack/src/emulate/registry.ts#L596-L601)*

### `inferHttpClientFromKotlinImport(importPath)`

*Takes `importPath` (`string`); returns `string | undefined`.*

Returns "okhttp3" if the import path is "okhttp3" or the import path starts with "okhttp3.", returns "ktor" if the import path is "io.ktor.client" or the import path starts with "io.ktor.client.", and returns "retrofit2" when the import path is "retrofit2" or the import path starts with "retrofit2.", otherwise returns nothing (`undefined`).

*Source: [registry.ts:603–608](../../../../../packages/vibestack/src/emulate/registry.ts#L603-L608)*

### `isReservedRfc2606Host(lowerHost)`

*Takes `lowerHost` (`string`); returns `boolean`.*

Returns whether the lower host is "invalid" or the lower host ends with ".invalid" or the lower host is "example" or `l…`.

*Source: [registry.ts:612–630](../../../../../packages/vibestack/src/emulate/registry.ts#L612-L630)*

### `isIgnoredHost(lowerHost, ignoreHosts)`

*Takes `lowerHost` (`string`) and `ignoreHosts` (`readonly string[]`); returns `boolean`.*

- Walks through each pattern in the ignore hosts:
  - Sets the clean to `pattern.slice(2)` when the pattern starts with "*.", otherwise the pattern.
  - If the clean exists, returns true if the lower host is the clean or the lower host ends with `.${clean}`.
- Returns false.

*Source: [registry.ts:632–639](../../../../../packages/vibestack/src/emulate/registry.ts#L632-L639)*

### `isIgnoredDir(relPath, ignoreDirs)`

*Takes `relPath` (`string`) and `ignoreDirs` (`readonly string[]`); returns `boolean`.*

- Calls `normalizeRelPosix(relPath)`.
- Walks through each directory in the ignore dirs:
  - Returns true if the norm is the directory or the norm starts with `${dir}/`.
- Returns false.

*Source: [registry.ts:641–647](../../../../../packages/vibestack/src/emulate/registry.ts#L641-L647)*

### `inferServiceFromHost(hostname, pathname, ignoreHosts)`

*Takes `hostname` (`string`), `pathname` (`string`), and `ignoreHosts` (`readonly string[]`); returns `string | undefined`.*

- Calls `hostname.toLowerCase()`.
- Returns nothing (`undefined`) if the ignored URL hosts (`IGNORED_URL_HOSTS`) already contains the lower or `isReservedRfc2606Host(lower)` or `isIgnoredHost(lower, ignoreHosts)`.
- Returns "google-maps" if the lower is "maps.googleapis.com" or the lower ends with "googleapis.com" and `pathname.includes("/maps")`.
- For each `[regex, service]` in `KNOWN_HOST_TO_SERVICE`:
  - Returns the service if `regex.test(lower)`.
- Calls `lower.split(".").filter(Boolean)`.
- When the labels' length is at least 2:
  - Sets the core to `labels[labels.length - 2]`.
  - If the core exists and the core is not "co" and the core is not "com", delegates to `normalizeServiceSlug(core)`.
- Delegates to `normalizeServiceSlug(lower)`.

*Source: [registry.ts:649–664](../../../../../packages/vibestack/src/emulate/registry.ts#L649-L664)*

### `inferServiceFromEnv(envVar)`

*Takes `envVar` (`string`); returns `string`.*

Calls `envVar .replace(/^(?:VITE|NEXT_PUBLIC|PUBLIC)_/, "") .replace( /_(?:API_KEY|BASE_URL|AP…`, then delegates to `normalizeServiceSlug(stripped)`.

*Source: [registry.ts:666–674](../../../../../packages/vibestack/src/emulate/registry.ts#L666-L674)*

### `parsePnpmWorkspaceGlobs(root)`

*Takes `root` (`string`); returns `{ readonly includes: string[]; readonly excludes: string[]; } | undefined`.*

- Calls `path.join(root, "pnpm-workspace.yaml")`.
- Returns nothing (`undefined`) if `!fs.existsSync(wsFile)`.
- Calls `fs.readFileSync(wsFile, "utf8")`.
- Sets the includes to an empty list.
- Sets the excludes to an empty list.
- Sets the in packages to false.
- Walks through each raw line in `content.split(/\r?\n/)`:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - When `noComment.trim()`:
    - When `/^\s*packages\s*:\s*$/.test(noComment)`:
      - Updates the in packages to true.
      - Skips to the next iteration.
    - When the in packages exists:
      - When `!/^\s/.test(noComment)`:
        - Updates the in packages to false.
        - Skips to the next iteration.
      - Calls `/^\s*-\s*(.+?)\s*$/.exec(noComment)`.
      - When the item match exists:
        - Calls `itemMatch[1]!.trim()`.
        - If the value starts with "'" and the value ends with "'" or the value starts with '"' and the value ends with '"', updates the value to `val.slice(1, -1)`.
        - Updates the value to `val.trim()`.
        - When the value exists:
          - When the value starts with "!":
            - Appends `normalizeRelPosix(val.slice(1))` to the excludes.
          - Otherwise:
            - Appends `normalizeRelPosix(val)` to the includes.
- Returns whether the includes' length exceeds `0 ? { includes, excludes } : undefined`.

*Source: [registry.ts:676–708](../../../../../packages/vibestack/src/emulate/registry.ts#L676-L708)*

### `expandWorkspacePattern(root, pattern)`

*Takes `root` (`string`) and `pattern` (`string`); returns `string[]`.*

- Calls `normalizeRelPosix(pattern)`.
- Returns an empty list if the clean is missing.
- When `!clean.includes("*")` and `!clean.includes("?")` and `!clean.includes("[")`:
  - Calls `path.join(root, clean)`.
  - Returns `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() ? [clean] : []`.
- Sets the results to an empty list.
- Tries the following:
  - Walks through each match in `fs.globSync(clean, { cwd: root })`:
    - Calls `normalizeRelPosix(match)`.
    - If the norm exists, if `!(norm.split("/").some((seg) => SKIP_DIR_NAMES.has(seg)))`, if `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, appends the norm to the results.
  On failure:
    - Returns an empty list.
- Delegates to `results.sort()`.

*Source: [registry.ts:710–731](../../../../../packages/vibestack/src/emulate/registry.ts#L710-L731)*

### `readPnpmWorkspaceDirs(root)`

*Takes `root` (`string`); returns `string[] | undefined`.*

- Calls `parsePnpmWorkspaceGlobs(root)`.
- Returns nothing (`undefined`) if the ws is missing.
- Sets the excluded to whether `new Set<string>()`.
- Walks through each pat in the ws' excludes:
  - Walks through each expanded in `expandWorkspacePattern(root, pat)`:
    - Adds the expanded to the excluded.
- Sets the is excluded to `(pkgDir: string): boolean => { if (excluded.has(pkgDir)) return true; for (const ex…`.
- Sets the dirs to whether `new Set<string>()`.
- Walks through each pat in the ws' includes:
  - Walks through each package directory in `expandWorkspacePattern(root, pat)`:
    - If `!isExcluded(pkgDir)`, adds the package directory to the dirs.
- Delegates to `[...dirs].sort()`.

*Source: [registry.ts:733–754](../../../../../packages/vibestack/src/emulate/registry.ts#L733-L754)*

### `parseFoundrySrcDir(root)`

*Takes `root` (`string`); returns `string`.*

- Calls `path.join(root, "foundry.toml")`.
- Returns "src" if `!fs.existsSync(foundryPath)`.
- Tries the following:
  - Calls `fs.readFileSync(foundryPath, "utf8")`.
  - Calls `/^\s*src\s*=\s*["']([^"']+)["']/m.exec(text)`.
  - If `match?.[1]?.trim()`, delegates to `normalizeRelPosix(match[1].trim())`.
  On failure: handles it with ``.
- Returns "src".

*Source: [registry.ts:756–765](../../../../../packages/vibestack/src/emulate/registry.ts#L756-L765)*

### `parseGradleIncludedModules(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets the modules to an empty list.
- Walks through each name in `["settings.gradle.kts", "settings.gradle"]`:
  - Calls `path.join(root, name)`.
  - When `fs.existsSync(filePath)`:
    - Tries the following:
      - Calls `fs.readFileSync(filePath, "utf8")`.
      - Walks through each call match in `text.matchAll(/\binclude\s*(?:\(([^)]*)\)|([^\r\n]+))/g)`:
        - Sets the argument list to callMatch[1] ?? callMatch[2] ?? ".
        - Walks through each string match in `argList.matchAll(/["']([^"']+)["']/g)`:
          - Calls `strMatch[1]!.trim().replace(/^:+/, "")`.
          - When the raw exists:
            - Calls `normalizeRelPosix(raw.replaceAll(":", "/"))`.
            - If the direction exists and the direction does not start with "..", appends the direction to the modules.
      On failure: handles it with ``.
- Returns `[...new Set(modules)]`.

*Source: [registry.ts:767–786](../../../../../packages/vibestack/src/emulate/registry.ts#L767-L786)*

### `hasDirectPythonFiles(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

- Tries the following:
  - Walks through each entry in `fs.readdirSync(dirPath, { withFileTypes: true })`:
    - Returns true if `entry.isFile()` and its name ends with ".py".
  On failure: handles it with ``.
- Returns false.

*Source: [registry.ts:788–795](../../../../../packages/vibestack/src/emulate/registry.ts#L788-L795)*

### `discoverSrcDirs(root, ignoreDirs)`

*Takes `root` (`string`) and `ignoreDirs` (`readonly string[]`); returns `string[]`.*

- Sets the dirs to whether `new Set<string>()`.
- Sets the candidate to `(rel: string): void => { const norm = normalizeRelPosix(rel); if (!norm || isIgnore…`.
- Sets the add polyglot directory candidates to `(baseRel: string): void => { const prefix = baseRel ? `${normalizeRelPosix(baseRel)…`.
- Calls `addPolyglotDirCandidates("")`.
- Tries the following:
  - Calls `loadConfig(root)`.
  - Walks through each owner directory in `Object.values(cfg.spec.owners)`:
    - Calls `addPolyglotDirCandidates(ownerDir)`.
  On failure: handles it with ``.
- Walks through each gradle mod in `parseGradleIncludedModules(root)`:
  - Calls `candidate(`${gradleMod}/src/main`)`.
- Calls `readPnpmWorkspaceDirs(root)`.
- When the ws dirs exists:
  - Walks through each package directory in the ws dirs:
    - If `!isIgnoredDir(pkgDir, ignoreDirs)`, calls `candidate(`${pkgDir}/src`)`.
- Otherwise:
  - Walks through each group in `["apps", "packages"]`:
    - Calls `path.join(root, group)`.
    - When `fs.statSync(groupPath, { throwIfNoEntry: false })?.isDirectory()`:
      - Walks through each entry in `fs.readdirSync(groupPath, { withFileTypes: true })`:
        - If `entry.isDirectory()`, calls `candidate(`${group}/${entry.name}/src`)`.
- Delegates to `[...dirs].sort()`.

*Source: [registry.ts:797–892](../../../../../packages/vibestack/src/emulate/registry.ts#L797-L892)*

### `walkSourceFiles(root, relDir, ignoreDirs, out)`

*Takes `root` (`string`), `relDir` (`string`), `ignoreDirs` (`readonly string[]`), and `out` (`string[]`).*

- Calls `normalizeRelPosix(relDir)`.
- Returns if `isIgnoredDir(normDir, ignoreDirs)`.
- Calls `path.resolve(root, normDir)`.
- Returns if `!fs.existsSync(fullDir)`.
- Walks through each entry in `fs.readdirSync(fullDir, { withFileTypes: true })`:
  - When `!(SKIP_DIR_NAMES.has(entry.name))`:
    - Calls `normalizeRelPosix(path.posix.join(normDir, entry.name))`.
    - When `entry.isDirectory()`:
      - If `!(entry.name === "test" || entry.name === "tests" || entry.name === "__tests__")`, if `!(isIgnoredDir(childRel, ignoreDirs))`, calls `walkSourceFiles(root, childRel, ignoreDirs, out)`.
    - Otherwise:
      - If `entry.isFile()` and `SOURCE_FILE_RE.test(entry.name)` and its name does not end with ".d.ts" and `!SKIP_FIXTURE_FILE_RE.test(entry.name)`, appends the child direction to the out.

*Source: [registry.ts:894–915](../../../../../packages/vibestack/src/emulate/registry.ts#L894-L915)*

### `isPythonDocstringPrefix(prefixOut)`

*Takes `prefixOut` (`string`); returns `boolean`.*

Calls `prefixOut.trim()`, then returns whether the trimmed is "" or `/^[rRuUbBfF]{1,2}$/.test(trimmed)`.

*Source: [registry.ts:917–920](../../../../../packages/vibestack/src/emulate/registry.ts#L917-L920)*

### `stripPythonCommentsPreservingLines(content)`

*Takes `content` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)`.
- Sets the result to an empty list.
- Sets the triple quote to nothing (`undefined`).
- Sets the triple is docstring to false.
- Sets the triple is raw to false.
- Walks through each raw line in the raw lines:
  - Sets the out to "".
  - Sets the single quote to nothing (`undefined`).
  - Sets the single is raw to false.
  - Sets the escaped to false.
  - For let i = 0; i < rawLine.length; i += 1:
    - Sets the ch to the entry for the i in rawLine.
    - When the triple quote exists:
      - When the escaped exists:
        - Updates the escaped to false.
        - If the triple is docstring is missing, updates `out += ch`.
        - Skips to the next iteration.
      - When the triple is raw is missing and the ch is "\\":
        - Updates the escaped to true.
        - If the triple is docstring is missing, updates `out += ch`.
        - Skips to the next iteration.
      - When the raw line starts with tripleQuote, i:
        - When the triple is docstring is missing:
          - Updates `out += tripleQuote`.
        - Otherwise:
          - Updates `out += " "`.
        - Updates `i += 2`.
        - Updates the triple quote to nothing (`undefined`).
        - Updates the triple is docstring to false.
        - Updates the triple is raw to false.
        - Skips to the next iteration.
      - If the triple is docstring is missing, updates `out += ch`.
      - Skips to the next iteration.
    - When the single quote exists:
      - Updates `out += ch`.
      - When the escaped exists:
        - Updates the escaped to false.
        - Skips to the next iteration.
      - When the single is raw is missing and the ch is "\\":
        - Updates the escaped to true.
        - Skips to the next iteration.
      - When the ch is the single quote:
        - Updates the single quote to nothing (`undefined`).
        - Updates the single is raw to false.
      - Skips to the next iteration.
    - If the ch is "#", exits the loop.
    - When the ch is '"' or the ch is "'" and `rawLine.startsWith(ch.repeat(3), i)`:
      - Calls `rawLine.slice(Math.max(0, i - 2), i)`.
      - Sets the is raw to whether `/[rR]$/.test(prevSlice)` or `/[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates the triple quote to whether the ch is '"' ? '"""' : "'''".
      - Updates the triple is docstring to `isPythonDocstringPrefix(out)`.
      - Updates the triple is raw to the is raw.
      - When the triple is docstring exists:
        - Updates the out to "".
      - Otherwise:
        - Updates `out += tripleQuote`.
      - Updates `i += 2`.
      - Skips to the next iteration.
    - When the ch is '"' or the ch is "'":
      - Calls `rawLine.slice(Math.max(0, i - 2), i)`.
      - Updates the single is raw to whether `/[rR]$/.test(prevSlice)` or `/[rR][bBfFuU]$/.test(prevSlice)`.
      - Updates the single quote to the ch.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - Updates `out += ch`.
  - Appends the out to the result.
- Returns the result.

*Source: [registry.ts:922–1011](../../../../../packages/vibestack/src/emulate/registry.ts#L922-L1011)*

### `matchRustRawStringStart(line, idx)`

*Takes `line` (`string`) and `idx` (`number`); returns `{ hashes: number; quoteIdx: number; } | undefined`.*

- Sets the ch to the entry for the index in line.
- Returns nothing (`undefined`) if the ch is not "r".
- When the index exceeds 0 and `/[A-Za-z0-9_]/.test(line[idx - 1]!)`:
  - Sets the previous to the previous entry in the line.
  - Sets the before previous to `line[idx - 2]` when the index exceeds 1, otherwise nothing (`undefined`).
  - Returns nothing (`undefined`) if `!((prev === "b" || prev === "c") && (!beforePrev || !/[A-Za-z0-9_]/.test(beforePrev)))`.
- Sets the j to `idx + 1`.
- While the j is below the line's length and the entry for the j in line is "#":
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` when the entry for the j in line is '"', otherwise returns nothing (`undefined`).

*Source: [registry.ts:1013–1029](../../../../../packages/vibestack/src/emulate/registry.ts#L1013-L1029)*

### `matchCharLiteralEnd(line, idx)`

*Takes `line` (`string`) and `idx` (`number`); returns `number | undefined`.*

- Returns nothing (`undefined`) if the entry for the index in line is not "'".
- Sets the next to the next entry in the line.
- Returns nothing (`undefined`) if the next is missing or the next is "'".
- When the next is "\\":
  - When `line[idx + 2]` is "u" and `line[idx + 3]` is "{":
    - Calls `line.indexOf("}", idx + 4)`.
    - Returns `closeBrace + 1` if the close brace exceeds 0 and the next entry in the line is "'".
  - Returns `idx + 5` if `line[idx + 2]` is "x" and `line[idx + 5]` is "'".
  - Returns `idx + 3` when `line[idx + 2]` and `line[idx + 3]` is "'", otherwise returns nothing (`undefined`).
- Returns `idx + 2` when `line[idx + 2]` is "'", otherwise returns nothing (`undefined`).

*Source: [registry.ts:1031–1046](../../../../../packages/vibestack/src/emulate/registry.ts#L1031-L1046)*

### `stripNestedCStyleCommentsPreservingLines(content, ext)`

*Takes `content` (`string`) and `ext` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)`.
- Sets the result to an empty list.
- Sets the block depth to 0.
- Sets the rust raw hashes to nothing (`undefined`).
- Sets the triple double quote to false.
- Sets the is rust to ext === ".rs.
- Sets the is swift or kotlin to ext === ".swift" || ext === ".kt.
- Walks through each raw line in the raw lines:
  - Sets the out to "".
  - Sets the in double quote to false.
  - Sets the escaped to false.
  - For let i = 0; i < rawLine.length; i += 1:
    - Sets the ch to the entry for the i in rawLine.
    - Sets the next to the next entry in the raw line.
    - When the block depth exceeds 0:
      - When the ch is "/" and the next is "*":
        - Updates `blockDepth += 1`.
        - Updates `i += 1`.
      - Otherwise:
        - When the ch is "*" and the next is "/":
          - Updates `blockDepth -= 1`.
          - Updates `i += 1`.
          - If the block depth is 0, updates `out += " "`.
      - Skips to the next iteration.
    - When the rust raw hashes is present:
      - Updates `out += ch`.
      - When the ch is '"':
        - Sets the matched to true.
        - For let h = 0; h < rustRawHashes; h += 1:
          - When `rawLine[i + 1 + h]` is not "#":
            - Updates the matched to false.
            - Exits the loop.
        - When the matched exists:
          - Updates `out += "#".repeat(rustRawHashes)`.
          - Updates `i += rustRawHashes`.
          - Updates the rust raw hashes to nothing (`undefined`).
      - Skips to the next iteration.
    - When the triple double quote exists:
      - Updates `out += ch`.
      - When the raw line starts with '"""', i:
        - Updates `out += '""'`.
        - Updates `i += 2`.
        - Updates the triple double quote to false.
      - Skips to the next iteration.
    - When the in double quote exists:
      - Updates `out += ch`.
      - When the escaped exists:
        - Updates the escaped to false.
        - Skips to the next iteration.
      - When the ch is "\\":
        - Updates the escaped to true.
        - Skips to the next iteration.
      - If the ch is '"', updates the in double quote to false.
      - Skips to the next iteration.
    - If the ch is "/" and the next is "/", exits the loop.
    - When the ch is "/" and the next is "*":
      - Updates `blockDepth += 1`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - When the is rust exists and the ch is "r":
      - Calls `matchRustRawStringStart(rawLine, i)`.
      - When the raw start exists:
        - Updates `out += rawLine.slice(i, rawStart.quoteIdx + 1)`.
        - Updates the i to the raw start's quote index.
        - Updates the rust raw hashes to the raw start's hashes.
        - Skips to the next iteration.
    - When the is swift or kotlin exists and the raw line starts with '"""', i:
      - Updates `out += '"""'`.
      - Updates `i += 2`.
      - Updates the triple double quote to true.
      - Skips to the next iteration.
    - When the ch is '"':
      - Updates the in double quote to true.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "'" and the is rust exists or the ext is ".kt":
      - Calls `matchCharLiteralEnd(rawLine, i)`.
      - When the end is present:
        - Updates `out += rawLine.slice(i, end + 1)`.
        - Updates the i to the end.
        - Skips to the next iteration.
    - Updates `out += ch`.
  - Appends the out to the result.
- Returns the result.

*Source: [registry.ts:1048–1170](../../../../../packages/vibestack/src/emulate/registry.ts#L1048-L1170)*

### `stripCommentsPreservingLines(content, ext?)`

Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.

*Takes `content` (`string`) and optional `ext` (`string`); returns `string[]`.*

- Calls `ext.toLowerCase()`.
- If the lower ext is ".py", delegates to `stripPythonCommentsPreservingLines(content)`.
- If the lower ext is ".rs" or the lower ext is ".swift" or the lower ext is ".kt", delegates to `stripNestedCStyleCommentsPreservingLines(content, lowerExt)`.
- Sets the out to "".
- Sets the state to "code".
- Sets the in regex char class to false.
- Sets the brace depth to 0.
- Sets the template depths to an empty list.
- Sets the can start regex to true.
- For let i = 0; i < content.length; i += 1:
  - Sets the ch to the entry for the i in content.
  - Sets the next to the next entry in the content.
  - When the state is "line-comment":
    - When the ch is "\n":
      - Updates `out += "\n"`.
      - Updates the state to "code".
    - Skips to the next iteration.
  - When the state is "block-comment":
    - When the ch is "*" and the next is "/":
      - Updates `out += " "`.
      - Updates `i += 1`.
      - Updates the state to "code".
    - Otherwise:
      - If the ch is "\n", updates `out += "\n"`.
    - Skips to the next iteration.
  - When the state is "single" or the state is "double" or the state is "template":
    - When the ch is "\\" and `i + 1` is below the content's length:
      - When the next is "\r" and `content[i + 2]` is "\n":
        - Updates `out += "\\\n"`.
        - Updates `i += 2`.
      - Otherwise:
        - Updates `out += ch + next`.
        - Updates `i += 1`.
      - Skips to the next iteration.
    - When the state is "template":
      - When the ch is "`":
        - Updates `out += ch`.
        - Updates the state to "code".
        - Updates the can start regex to false.
        - Skips to the next iteration.
      - When the ch is "$" and the next is "{":
        - Updates `out += "${"`.
        - Updates `i += 1`.
        - Appends the brace depth to the template depths.
        - Updates `braceDepth += 1`.
        - Updates the state to "code".
        - Updates the can start regex to true.
        - Skips to the next iteration.
    - Otherwise:
      - Sets the delim to "'" when the state is "single", otherwise '"'.
      - When the ch is the delim:
        - Updates `out += ch`.
        - Updates the state to "code".
        - Updates the can start regex to false.
        - Skips to the next iteration.
      - When the ch is "\n":
        - Updates `out += "\n"`.
        - Updates the state to "code".
        - Updates the can start regex to true.
        - Skips to the next iteration.
    - If the ch is not "\r", updates `out += ch`.
    - Skips to the next iteration.
  - When the state is "regex":
    - When the ch is "\\" and `i + 1` is below the content's length and the next is not "\n" and the next is not "\r":
      - Updates `out += ch + next`.
      - Updates `i += 1`.
      - Skips to the next iteration.
    - When the ch is "[":
      - Updates the in regex char class to true.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "]":
      - Updates the in regex char class to false.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "/" and the in regex char class is missing:
      - Updates `out += ch`.
      - Updates the state to "code".
      - Updates the can start regex to false.
      - Skips to the next iteration.
    - When the ch is "\n":
      - Updates the in regex char class to false.
      - Updates `out += "\n"`.
      - Updates the state to "code".
      - Updates the can start regex to true.
      - Skips to the next iteration.
    - If the ch is not "\r", updates `out += ch`.
    - Skips to the next iteration.
  - When the ch is not "\r":
    - When the ch is "/" and the next is "/":
      - Updates the state to "line-comment".
      - Updates `i += 1`.
      - Skips to the next iteration.
    - When the ch is "/" and the next is "*":
      - Updates the state to "block-comment".
      - Updates `out += " "`.
      - Updates `i += 1`.
      - Skips to the next iteration.
    - When the ch is "/" and the can start regex exists:
      - Updates the state to "regex".
      - Updates the in regex char class to false.
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "'":
      - Updates the state to "single".
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is '"':
      - Updates the state to "double".
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "`":
      - Updates the state to "template".
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is "{":
      - Updates `braceDepth += 1`.
      - Updates `out += ch`.
      - Updates the can start regex to true.
      - Skips to the next iteration.
    - When the ch is "}":
      - Updates the brace depth to `Math.max(0, braceDepth - 1)`.
      - Updates `out += ch`.
      - When the template depths is non-empty and `templateDepths[templateDepths.length - 1]` is the brace depth:
        - Calls `templateDepths.pop()`.
        - Updates the state to "template".
      - Otherwise:
        - Updates the can start regex to true.
      - Skips to the next iteration.
    - When `/[A-Za-z_$]/.test(ch)`:
      - Sets the end to `i + 1`.
      - While the end is below the content's length and `/[A-Za-z0-9_$]/.test(content[end]!)`:
        - Updates `end += 1`.
      - Calls `content.slice(i, end)`.
      - Updates `out += word`.
      - Updates the i to `end - 1`.
      - Updates the can start regex to `REGEX_PRECEDING_KEYWORDS.has(word)`.
      - Skips to the next iteration.
    - When `/[0-9]/.test(ch)`:
      - Sets the end to `i + 1`.
      - While the end is below the content's length and `/[0-9A-Za-z_.]/.test(content[end]!)`:
        - Updates `end += 1`.
      - Updates `out += content.slice(i, end)`.
      - Updates the i to `end - 1`.
      - Updates the can start regex to false.
      - Skips to the next iteration.
    - When `/\s/.test(ch)`:
      - Updates `out += ch`.
      - Skips to the next iteration.
    - When the ch is ")" or the ch is "]":
      - Updates `out += ch`.
      - Updates the can start regex to false.
      - Skips to the next iteration.
    - When the ch is "+" and the next is "+" or the ch is "-" and the next is "-":
      - Updates `out += ch + next`.
      - Updates `i += 1`.
      - Updates the can start regex to false.
      - Skips to the next iteration.
    - Updates `out += ch`.
    - Updates the can start regex to true.
- Delegates to `out.split("\n")`.

*Source: [registry.ts:1192–1395](../../../../../packages/vibestack/src/emulate/registry.ts#L1192-L1395)*

### `entryCoversService(entry, service, refs)`

*Takes `entry` (`ResolvedEmulatorEntry`), `service` (`string`), and `refs` (`readonly ExternalServiceReference[]`); returns `boolean`.*

- Calls `normalizeServiceSlug(entry.service)`.
- Returns true if the entry slug is the service.
- When `entry.baseUrlEnv`:
  - Returns true if `inferServiceFromEnv(entry.baseUrlEnv)` is the service.
  - Walks through each reference in the refs:
    - Returns true if it is an env and its value is the entry's base URL environment.
- Returns false.

*Source: [registry.ts:1397–1407](../../../../../packages/vibestack/src/emulate/registry.ts#L1397-L1407)*

### `auditExternalServices(root, options?)`

Scan workspace source files across TS/JS/VibeLang/Rust/Python/Solidity/Swift/Kotlin for external URLs, `*_API_KEY`/`*_BASE_URL` env patterns, external SDK imports, and generic HTTP clients, cross-referencing against `emulators/manifest.json` to flag uncovered external services.

*Takes `root` (`string`) and optional `options` (`AuditExternalServicesOptions`); returns `ExternalServiceAudit`.*

- Calls `path.resolve(root)`.
- Sets the manifest path to `options?.manifestPath ?? DEFAULT_MANIFEST_PATH`.
- Calls `loadManifest(resolvedRoot, manifestPath)` (Load and validate `emulators/manifest.json` (returning an empty manifest if absent).).
- Calls `resolveManifestStatus(resolvedRoot, manifestData, manifestPath)` (Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.).
- Sets the ignore hosts to `[ ...(manifestData.ignoreHosts ?? []), ...(options?.ignoreHosts ?? []).map((h) => h…`.
- Sets the ignore dirs to `[ ...(manifestData.ignoreDirs ?? []), ...(options?.ignoreDirs ?? []).map((d) => nor…`.
- Sets the scan dirs to `[...options.scanDirs]` when `options?.scanDirs`, otherwise `discoverSrcDirs(resolvedRoot, ignoreDir…`.
- Sets the raw files to an empty list.
- Walks through each directory in the scan dirs:
  - Calls `walkSourceFiles(resolvedRoot, dir, ignoreDirs, rawFiles)`.
- Calls `[...new Set(rawFiles)].sort()`.
- Sets the by service to whether `new Map<string, ExternalServiceReference[]>()`.
- Sets the HTTP clients to an empty list.
- Sets the file HTTP clients to whether `new Map<string, Set<string>>()`.
- Sets the file services to whether `new Map<string, Set<string>>()`.
- Sets the file has base URL environment to whether `new Set<string>()`.
- Sets the record to `(ref: ExternalServiceReference): void => { const list = byService.get(ref.service) …`.
- Sets the record HTTP client to `(client: string, value: string, file: string, line: number): void => { if (!httpCli…`.
- Walks through each direction file in the files:
  - Calls `path.extname(relFile).toLowerCase()`.
  - Calls `fs.readFileSync(path.join(resolvedRoot, relFile), "utf8")`.
  - Calls `stripCommentsPreservingLines(content, ext)` (Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.).
  - For let i = 0; i < lines.length; i += 1:
    - Sets the line to the entry for the i in lines.
    - When `line.trim()`:
      - Sets the line no to `i + 1`.
      - When the ext is ".rs":
        - When `line.includes("use ")` or `line.includes("extern ")`:
          - Updates `RUST_USE_OR_EXTERN_RE.lastIndex = 0`.
          - Walks through each match in `line.matchAll(RUST_USE_OR_EXTERN_RE)`:
            - Sets the crate name to `match[1]`.
            - Calls `inferServiceFromRustCrate(crateName)`.
            - If the service exists, calls `record({ kind: "sdk", service, value: crateName, file: relFile, line: lineNo })`.
            - If the rust HTTP clients (`RUST_HTTP_CLIENTS`) already contains the crate name, calls `recordHttpClient(crateName, crateName, relFile, lineNo)`.
        - When `line.includes("::")`:
          - Updates `RUST_QUALIFIED_HTTP_RE.lastIndex = 0`.
          - Walks through each match in `line.matchAll(RUST_QUALIFIED_HTTP_RE)`:
            - Sets the client to `match[1]`.
            - Calls `recordHttpClient(client, `${client}::`, relFile, lineNo)`.
      - Otherwise:
        - When the ext is ".py":
          - Sets the effective line to the line.
          - When `/^\s*(?:from\s+[A-Za-z0-9_.]+\s+import\b|import\s+)/.test(line)`:
            - Sets the open parens to `(line.match(/\(/g)?.length ?? 0) - (line.match(/\)/g)?.length ?? 0)`.
            - Sets the needs continuation to whether the open parens exceeds 0 or `line.trimEnd().endsWith("\\")`.
            - Sets the next index to the i.
            - Sets the joined parts to `[line.trimEnd().replace(/\\$/, "")]`.
            - While the needs continuation exists and `nextIdx + 1` is below the lines' length:
              - Updates `nextIdx += 1`.
              - Sets the cont to the entry for the next index in lines.
              - Updates `openParens += (cont.match(/\(/g)?.length ?? 0) - (cont.match(/\)/g)?.leng…`.
              - Appends `cont.trim().replace(/\\$/, "")` to the joined parts.
              - Updates the needs continuation to whether the open parens exceeds 0 or `cont.trimEnd().endsWith("\\")`.
            - Updates the effective line to `joinedParts.join(" ").replace(/[()]/g, " ")`.
            - Updates the i to the next index.
          - Calls `PY_FROM_IMPORT_RE.exec(effectiveLine)`.
          - When the from match exists:
            - Sets the mod path to `fromMatch[1]`.
            - Sets the imported to `fromMatch[2]`.
            - Calls `inferServiceFromPythonModule(modPath)`.
            - If the service is missing and the mod path is "google" and `/\bgenai\b/.test(imported)`, updates the service to "google-ai".
            - If the service exists, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
            - Calls `inferPythonOutboundClient(modPath, imported)`.
            - If the py client exists, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
          - Otherwise:
            - Calls `PY_IMPORT_RE.exec(effectiveLine)`.
            - When the imp match exists:
              - Walks through each raw part in `impMatch[1]!.split(",")`:
                - Calls `rawPart.trim().split(/\s+as\s+/i, 1)[0]?.trim()`.
                - When the mod path exists:
                  - Calls `inferServiceFromPythonModule(modPath)`.
                  - If the service exists, calls `record({ kind: "sdk", service, value: modPath, file: relFile, line: lineNo })`.
                  - Calls `inferPythonOutboundClient(modPath)`.
                  - If the py client exists, calls `recordHttpClient(pyClient, modPath, relFile, lineNo)`.
        - Otherwise:
          - When the ext is ".swift":
            - Calls `SWIFT_IMPORT_RE.exec(line)`.
            - When the swift match exists:
              - Sets the mod to `swiftMatch[1]`.
              - If `Object.hasOwn(SWIFT_SDK_TO_SERVICE, mod)`, calls `record({ kind: "sdk", service: SWIFT_SDK_TO_SERVICE[mod]!, value: mod, file: relFile, l…`.
            - When `line.includes("URLSession")`:
              - Updates `SWIFT_HTTP_RE.lastIndex = 0`.
              - Walks through each match in `line.matchAll(SWIFT_HTTP_RE)`:
                - Calls `recordHttpClient("URLSession", match[1]!, relFile, lineNo)`.
          - Otherwise:
            - When the ext is ".kt":
              - Calls `KOTLIN_IMPORT_RE.exec(line)`.
              - When the kt match exists:
                - Sets the imp path to `ktMatch[1]`.
                - Calls `inferServiceFromKotlinImport(impPath)`.
                - If the service exists, calls `record({ kind: "sdk", service, value: impPath, file: relFile, line: lineNo })`.
                - Calls `inferHttpClientFromKotlinImport(impPath)`.
                - If the HTTP client exists, calls `recordHttpClient(httpClient, impPath, relFile, lineNo)`.
              - When `line.includes("OkHttpClient")`:
                - Updates `KOTLIN_HTTP_RE.lastIndex = 0`.
                - Walks through each match in `line.matchAll(KOTLIN_HTTP_RE)`:
                  - Calls `recordHttpClient("okhttp3", match[1]!, relFile, lineNo)`.
            - Otherwise:
              - When `line.includes("from")` or `line.includes("import")` or `line.includes("require")`:
                - Updates `IMPORT_SPECIFIER_RE.lastIndex = 0`.
                - Walks through each match in `line.matchAll(IMPORT_SPECIFIER_RE)`:
                  - Sets the specifier to `match[1]`.
                  - Calls `inferServiceFromSdk(specifier)`.
                  - If the service exists, calls `record({ kind: "sdk", service, value: specifier, file: relFile, line: lineNo })`.
      - When `line.includes("://")`:
        - Updates `URL_LITERAL_RE.lastIndex = 0`.
        - Walks through each match in `line.matchAll(URL_LITERAL_RE)`:
          - Sets the raw URL to `match[1]`.
          - Calls `rawUrl.indexOf("://")`.
          - Sets the authority to schemeEnd >= 0 ? rawUrl.slice(schemeEnd + 3).split(/[/?#]/, 1)[0] ?? "" : ".
          - When the authority exists or `/[{}$\\]/.test(authority)`:
            - Tries the following:
              - Sets the parsed to `new URL(rawUrl.replace(/\$\{[^}]+\}|\{[^}]*\}/g, "placeholder"))`.
              - Calls `inferServiceFromHost(parsed.hostname, parsed.pathname, ignoreHosts)`.
              - If the service exists, calls `record({ kind: "url", service, value: rawUrl, file: relFile, line: lineNo })`.
              On failure: handles it with ``.
      - When `line.includes("_")`:
        - Updates `ENV_PATTERN_RE.lastIndex = 0`.
        - Walks through each match in `line.matchAll(ENV_PATTERN_RE)`:
          - Sets the environment name to `match[1]`.
          - If `BASE_URL_ENV_RE.test(envName)`, adds the direction file to the file has base URL environment.
          - Calls `inferServiceFromEnv(envName)`.
          - If the service exists and the service is not "app" and the service is not "vite" and the service is not "public" and the service is not "node", calls `record({ kind: "env", service, value: envName, file: relFile, line: lineNo })`.
- Sets the services to an empty list.
- Walks through each service in `[...byService.keys()].sort()`:
  - Looks up the service in the by service.
  - Finds the entry in the resolved manifest's entries where `entryCoversService(entry, service, references)`.
  - Appends whether `{ service, covered: manifestEntry` is not `undefined, ...(manife…` to the services.
- Calls `services.filter((s) => s.covered)`.
- Calls `services.filter((s) => !s.covered)`.
- Sets the covered service set to `new Set(covered.map((s) => s.service))`.
- Sets the warnings to an empty list.
- For each `[relFile, clients]` in `[...fileHttpClients.entries()].sort(([a], [b]) => a.localeC…`:
  - When `!(fileHasBaseUrlEnv.has(relFile))`:
    - Looks up the direction file in the file services.
    - Sets the has covered service to `referencedServices ? [...referencedServices].some((svc) => coveredServiceSet.has(sv…`.
    - If `!(hasCoveredService)`, appends ``${relFile}: imports generic HTTP client (${[...clients].so…` to the warnings.
- Returns whether `{ ok: uncovered.length` is `0, root: resolvedRoot, scannedFiles: files.length, manifest: r…`.

*Source: [registry.ts:1414–1646](../../../../../packages/vibestack/src/emulate/registry.ts#L1414-L1646)*

### `toFetchHandler(target)`

*Takes `target` (`EmulateServiceInput`); returns `FetchEmulatorLike`.*

Returns `{ fetch: target }` when the target is a function, otherwise returns the target.

*Source: [registry.ts:1676–1681](../../../../../packages/vibestack/src/emulate/registry.ts#L1676-L1681)*

### `writeFetchResponse(fetchRes, outgoing)`

*Takes `fetchRes` (`Response`) and `outgoing` (`ServerResponse`).*

- Returns if `outgoing.writableEnded` or `outgoing.destroyed`.
- Sets the headers to `{ ...CORS_HEADERS }`.
- Sets the set cookies to whether `typeof fetchRes.headers.getSetCookie` is `"function" ? fetchRes.headers.getSetCookie…`.
- Calls `fetchRes.headers.forEach((value, key) => { const lower = key.toLowerCase(); if (lower =…`.
- If the set cookies is non-empty, updates `headers["set-cookie"] = setCookies`.
- When the fetch response's status is 204 or the fetch response's status is 304 or the fetch response's body is not set:
  - Calls `outgoing.writeHead(fetchRes.status, headers)`.
  - Calls `outgoing.end()`.
  - Returns.
- Calls `outgoing.writeHead(fetchRes.status, headers)`.
- Calls `outgoing.flushHeaders()`.
- Calls `fetchRes.body.getReader()`.
- Sets the on close to `(): void => { void reader.cancel().catch(() => undefined); }`.
- Calls `outgoing.once("close", onClose)`.
- Runs with guaranteed cleanup:
  - While the outgoing's writable ended is missing and the outgoing's destroyed is missing:
    - Awaits `reader.read()`.
    - If the done exists, exits the loop.
    - When the value exists and the value's byte length exceeds 0:
      - Calls `outgoing.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))`.
      - If the can continue is missing and the outgoing's writable ended is missing and the outgoing's destroyed is missing, reads `new Promise<void>((resolve) => { const doneWait = (): void => { outgoing.off("drain…`.
  Always afterwards:
    - Calls `outgoing.off("close", onClose)`.
    - If the outgoing's writable ended is missing and the outgoing's destroyed is missing, calls `outgoing.end()`.

*Source: [registry.ts:1683–1736](../../../../../packages/vibestack/src/emulate/registry.ts#L1683-L1736)*

### `toWebRequest(parsed, origin)`

*Takes `parsed` (`ParsedRequest`) and `origin` (`string`); returns `Request`.*

- Sets the effective origin to ``http://${parsed.headers.host}`` when `parsed.headers.host`, otherwise the origin.
- Sets the URL to `new URL(parsed.url.pathname + parsed.url.search, effectiveOrigin)`.
- Sets the headers to `new Headers()`.
- For each `[k, v]` in `Object.entries(parsed.headers)`:
  - If `!(k === "host" || k === "content-length")`, saves the k in the headers.
- Saves "x-vibestack-namespace" in the headers.
- Sets the has body to whether the parsed's method is not "GET" and the parsed's method is not "HEAD" and the parsed's raw bytes byte length exceeds `…`.
- Returns `new Request(url.toString(), { method: parsed.method, headers, ...(hasBody ? { body: new U…`.

*Source: [registry.ts:1738–1753](../../../../../packages/vibestack/src/emulate/registry.ts#L1738-L1753)*

### `wrapEmulateService(config)`

Wrap a `vercel-labs/emulate` (`@emulators/core`) or standard Web Fetch emulator handler inside Vibestack's loopback HTTP server, adding `/__control/*`, `FaultArmory`, `RequestLog`, and namespace headers.

*Takes `config` (`WrapEmulateServiceOptions`); asynchronously returns `Promise<WrappedEmulateService>`.*

- Calls `toFetchHandler(config.target)`.
- Sets the service name to config.service || handler.name || "emulate-service.
- Sets the bound origin to ``http://${config.options?.host ?? "127.0.0.1"}:${config.options?.port ?? 0}``.
- Awaits `createEmulatorServer<{ readonly service: string; readonly requests: number }>({ options…`.
- Updates the bound origin to the running's origin.
- Returns `{ ...running, service: serviceName, }`.

*Source: [registry.ts:1759–1784](../../../../../packages/vibestack/src/emulate/registry.ts#L1759-L1784)*
