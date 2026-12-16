# version-check.ts

*Source: [packages/vibestack/src/version-check.ts](../../../../packages/vibestack/src/version-check.ts) · TypeScript · rev `f1eed943c0cf`*

## Types & Contracts

- **`ParsedSemver`** *(interface)* — readonly `major: number`, readonly `minor: number`, readonly `patch: number`, readonly `prerelease?: string`, readonly `raw: string` · [version-check.ts:18–24](../../../../packages/vibestack/src/version-check.ts#L18-L24)
- **`VersionDriftKind`** *(type)* — "ok" | "minor-or-patch" | "major" | "moving-latest-url" · [version-check.ts:26](../../../../packages/vibestack/src/version-check.ts#L26)
- **`VersionDriftOptions`** *(interface)* — readonly `movingLatestUrl?: boolean`, readonly `zeroVerMajor?: boolean`, readonly `allowMajor?: number` · [version-check.ts:28–32](../../../../packages/vibestack/src/version-check.ts#L28-L32)
- **`ProjectVibestackInfo`** *(interface)* — readonly `mode: "authoring" | "installed" | "vendored" | "none"`, readonly `version?: string`, readonly `specifier?: string`, readonly `isLocalLink: boolean`, readonly `movingLatestUrl: boolean` · [version-check.ts:34–40](../../../../packages/vibestack/src/version-check.ts#L34-L40)
- **`VersionCacheEntry`** *(interface)* — readonly `latest?: string`, readonly `checkedAt?: number`, readonly `failedAt?: number` · [version-check.ts:42–46](../../../../packages/vibestack/src/version-check.ts#L42-L46)
- **`ResolveLatestVersionOptions`** *(interface)* — readonly `cacheFile?: string`, readonly `env?: Readonly<Record<string, string | undefined>>`, readonly `now?: number`, readonly `allowNetwork?: boolean` · [version-check.ts:48–53](../../../../packages/vibestack/src/version-check.ts#L48-L53)

## Behavior

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

*Source: [version-check.ts:7](../../../../packages/vibestack/src/version-check.ts#L7)*

### `parseSemver(version)`

*Takes `version` (`string`); returns `ParsedSemver | undefined`.*

- Calls `SEMVER_RE.exec(version.trim())` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Calls `Number(match[1])` (as `major`).
- Calls `Number(match[2])` (as `minor`).
- Calls `Number(match[3])` (as `patch`).
- Returns `undefined` if `!Number.isSafeInteger(major)` or `!Number.isSafeInteger(minor)` or `!Number.isSafeInteger(patch)`.
- Sets `prerelease` to `match[4]`.
- Sets `bare` to ``${major}.${minor}.${patch}${prerelease ? `-${prerelease}` : ""}``.
- Returns `{ major, minor, patch, ...(prerelease ? { prerelease } : {}), raw: bare }`.

*Source: [version-check.ts:55–65](../../../../packages/vibestack/src/version-check.ts#L55-L65)*

### `comparePrerelease(a, b)`

*Takes `a` (`string | undefined`) and `b` (`string | undefined`); returns `0 | 1 | -1`.*

- Returns `0` if `a` is `b`.
- Returns `1` if `a` is missing.
- Returns `-1` if `b` is missing.
- Calls `a.split(".")` (as `pa`).
- Calls `b.split(".")` (as `pb`).
- Calls `Math.max(pa.length, pb.length)` (as `len`).
- **For let i = 0; i < len; i++:**
  - Sets `ia` to `pa[i]`.
  - Sets `ib` to `pb[i]`.
  - Returns `-1` if `ia` is missing.
  - Returns `1` if `ib` is missing.
  - If `ia` is `ib`, skips to the next iteration.
  - Sets `na` to `Number(ia)` when `/^\d+$/.test(ia)`, otherwise `undefined`.
  - Sets `nb` to `Number(ib)` when `/^\d+$/.test(ib)`, otherwise `undefined`.
  - Returns `na < nb ? -1 : 1` if `na` is present and `nb` is present.
  - Returns `-1` if `na` is present.
  - Returns `1` if `nb` is present.
  - Returns `ia < ib ? -1 : 1`.
- Returns `0`.

*Source: [version-check.ts:67–88](../../../../packages/vibestack/src/version-check.ts#L67-L88)*

### `compareSemver(a, b)`

*Takes `a` (`ParsedSemver`) and `b` (`ParsedSemver`); returns `0 | 1 | -1`.*

Returns `a.major < b.major ? -1 : 1` if `a.major` is not `b.major`, returns `a.minor < b.minor ? -1 : 1` if `a.minor` is not `b.minor`, returns `a.patch < b.patch ? -1 : 1` if `a.patch` is not `b.patch`, and returns the result of `comparePrerelease(a.prerelease, b.prerelease)`.

*Source: [version-check.ts:90–95](../../../../packages/vibestack/src/version-check.ts#L90-L95)*

### `isMovingLatestTarballUrl(specifier)`

*Takes `specifier` (`string | undefined`); returns `boolean`.*

Returns `typeof specifier === "string" && MOVING_LATEST_URL_RE.test(specifier.trim())`.

*Source: [version-check.ts:97–99](../../../../packages/vibestack/src/version-check.ts#L97-L99)*

### `classifyVersionDrift(current, latest, options?)`

*Takes `current` (`string`), `latest` (`string`), and optional `options` (`VersionDriftOptions`); returns `VersionDriftKind`.*

- Calls `parseSemver(current)` (as `cur`).
- Calls `parseSemver(latest)` (as `lat`).
- Returns `"ok"` if `cur` is missing or false or `lat` is missing or false.
- Returns `"moving-latest-url"` if `options.movingLatestUrl`.
- Returns `"ok"` if `compareSemver(cur, lat)` is at least `0`.
- Sets `isMajorBehind` to `options.zeroVerMajor ? (cur.major === 0 ? lat.major > 0 || lat.minor > cur.minor : …`.
- **If** `isMajorBehind`:
  - Returns `"ok"` if `options.allowMajor` is present and `cur.major` is `options.allowMajor`.
  - Returns `"major"`.
- Returns `"minor-or-patch"`.

*Source: [version-check.ts:101–119](../../../../packages/vibestack/src/version-check.ts#L101-L119)*

### `readJsonRecord(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns `undefined` if `!fs.existsSync(filePath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))` (as `parsed`).
  - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string…`.
  **On failure:**
    - Returns `undefined`.

*Source: [version-check.ts:121–131](../../../../packages/vibestack/src/version-check.ts#L121-L131)*

### `readWorkspaceCatalogVibestack(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Returns `undefined` if `!fs.existsSync(wsFile)`.
- **Tries the following:**
  - Calls `fs.readFileSync(wsFile, "utf8").split(/\r?\n/)` (as `lines`).
  - Sets `inCatalog` to `false`.
  - **For each `raw` in `lines`:**
    - Calls `raw.replace(/\s+#.*$/, "")` (as `line`).
    - **If** `/^[^\s#]/.test(line)`:
      - Updates `inCatalog = /^catalog:\s*$/.test(line)`.
      - Skips to the next iteration.
    - If `inCatalog` is missing or false, skips to the next iteration.
    - Calls `/^\s+["']?vibestack["']?:\s*["']?([^"'\s]+)["']?\s*$/.exec(line)` (as `match`).
    - Returns `match[1]` if `match?.[1]`.
  **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [version-check.ts:133–153](../../../../packages/vibestack/src/version-check.ts#L133-L153)*

### `readPackageVibestackSpecifier(root, pkg)`

*Takes `root` (`string`) and `pkg` (`Record<string, unknown> | undefined`); returns `string | undefined`.*

- Returns `undefined` if `pkg` is missing or false.
- **For each `field` in `["devDependencies", "dependencies"] as const`:**
  - Sets `group` to `pkg[field]`.
  - **If** `group` and `group` is an object and `!Array.isArray(group)`:
    - Sets `value` to `(group as Record<string, unknown>).vibestack`.
    - **If** `value` is a string and `value.trim()`:
      - Calls `value.trim()` (as `trimmed`).
      - Returns `readWorkspaceCatalogVibestack(root) ?? trimmed` if `trimmed` is "catalog:".
      - Returns `trimmed`.
- Returns `undefined`.

*Source: [version-check.ts:155–169](../../../../packages/vibestack/src/version-check.ts#L155-L169)*

### `resolveInstalledVibestackVersion(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Calls `path.join(root, "package.json")` (as `pkgJsonPath`).
- Sets `candidates` to `[]`.
- **If** `fs.existsSync(pkgJsonPath)`:
  - Tries to appends `createRequire(pkgJsonPath).resolve("vibestack/package.json")` to `candidates`; if that fails, handles it with ``.
- Appends `path.join(root, "node_modules", "vibestack", "package.json")` to `candidates`.
- **For each `candidate` in `candidates`:**
  - Calls `readJsonRecord(candidate)` (as `installed`).
  - Returns `parseSemver(installed.version)!.raw` if `installed?.name` is "vibestack" and `installed.version` is a string and `parseSemver(installed.version)`.
- Returns `undefined`.

*Source: [version-check.ts:171–189](../../../../packages/vibestack/src/version-check.ts#L171-L189)*

### `readManifestVersion(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Calls `readJsonRecord(path.join(root, ".agents", ".vibestack-manifest.json"))` (as `manifest`), returns `parseSemver(manifest.version)?.raw` if `typeof manifest?.version` is "string", and returns `undefined`.

*Source: [version-check.ts:191–197](../../../../packages/vibestack/src/version-check.ts#L191-L197)*

### `detectProjectVibestack(root)`

*Takes `root` (`string`); returns `ProjectVibestackInfo`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `readJsonRecord(path.join(resolvedRoot, "packages", "vibestack", "package.json"))` (as `authoringPkg`).
- Returns `{ mode: "authoring", isLocalLink: true, movingLatestUrl: false }` if `authoringPkg?.name` is "vibestack".
- Calls `readJsonRecord(path.join(resolvedRoot, "package.json"))` (as `rootPkg`).
- Calls `readPackageVibestackSpecifier(resolvedRoot, rootPkg)` (as `specifier`).
- Sets `isLocalLink` to `typeof specifier === "string" && /^(?:file:|link:|workspace:)/i.test(specifier)`.
- Calls `isMovingLatestTarballUrl(specifier)` (as `movingLatestUrl`).
- Calls `resolveInstalledVibestackVersion(resolvedRoot)` (as `installedVersion`).
- Returns `{ mode: "installed", version: installedVersion, ...(specifier ? { specifier } : {}), isLo…` if `installedVersion`.
- **If** `fs.existsSync(path.join(resolvedRoot, "vibestack", "spec.ts"))`:
  - Calls `readJsonRecord(path.join(resolvedRoot, "vibestack.json"))` (as `config`).
  - Calls `path.join(resolvedRoot, "vibestack", "VERSION")` (as `versionFile`).
  - Sets `fileVersion` to `fs.existsSync(versionFile) ? parseSemver(fs.readFileSync(versionFile, "utf8"))?.raw…`.
  - Sets `configVersion` to `typeof config?.vibestackVersion === "string" ? parseSemver(config.vibestackVersion)…`.
  - Sets `rootVersion` to `rootPkg?.name === "vibestack" && typeof rootPkg.version === "string" ? parseSemver(…`.
  - Sets `version` to `readManifestVersion(resolvedRoot) ?? configVersion ?? fileVersion ?? rootVersion`.
  - Returns `{ mode: "vendored", ...(version ? { version } : {}), ...(specifier ? { specifier } : {}),…`.
- Calls `readManifestVersion(resolvedRoot)` (as `manifestVersion`).
- Returns `{ mode: "installed", version: manifestVersion, ...(specifier ? { specifier } : {}), isLoc…` if `manifestVersion`.
- Returns `{ mode: "none", ...(specifier ? { specifier } : {}), isLocalLink, movingLatestUrl }`.

*Source: [version-check.ts:199–234](../../../../packages/vibestack/src/version-check.ts#L199-L234)*

### `defaultVersionCachePath(env?)`

*Takes optional `env` (`Readonly<Record<string, string | undefined>>`); returns `string`.*

Sets `base` to `env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache")`, then returns the result of `path.join(base, "vibestack", "latest-release.json")`.

*Source: [version-check.ts:236–239](../../../../packages/vibestack/src/version-check.ts#L236-L239)*

### `readVersionCache(cacheFile?)`

*Takes optional `cacheFile` (`string`); returns `VersionCacheEntry | undefined`.*

- Calls `readJsonRecord(cacheFile)` (as `parsed`).
- Returns `undefined` if `parsed` is missing or false.
- Sets `latest` to `parseSemver(parsed.latest)?.raw` when `parsed.latest` is a string, otherwise `undefined`.
- Sets `checkedAt` to `typeof parsed.checkedAt === "number" && Number.isFinite(parsed.checkedAt) ? parsed.…`.
- Sets `failedAt` to `typeof parsed.failedAt === "number" && Number.isFinite(parsed.failedAt) ? parsed.fa…`.
- Returns `undefined` if `latest` is missing or false and `checkedAt` is missing and `failedAt` is missing.
- Returns `{ ...(latest ? { latest } : {}), ...(checkedAt !== undefined ? { checkedAt } : {}), ...(f…`.

*Source: [version-check.ts:241–253](../../../../packages/vibestack/src/version-check.ts#L241-L253)*

### `writeVersionCache(cacheFile, entry)`

*Takes `cacheFile` (`string`) and `entry` (`VersionCacheEntry`).*

- **Tries the following:**
  - Calls `fs.mkdirSync(path.dirname(cacheFile), { recursive: true })`.
  - Sets `temp` to ``${cacheFile}.${process.pid}.${Date.now()}.tmp``.
  - Calls `fs.writeFileSync(temp, `${JSON.stringify(entry, null, 2)}\n`, "utf8")`.
  - Calls `fs.renameSync(temp, cacheFile)`.
  **On failure:** handles it with ``.

*Source: [version-check.ts:255–264](../../../../packages/vibestack/src/version-check.ts#L255-L264)*

### `parseTagFromUrl(url)`

*Takes `url` (`string`); returns `string | undefined`.*

Sets `tag` to `RELEASE_TAG_PATH_RE.exec(url)?.[1]`, then returns `tag ? parseSemver(tag)?.raw : undefined`.

*Source: [version-check.ts:266–269](../../../../packages/vibestack/src/version-check.ts#L266-L269)*

### `fetchLatestReleaseVersion(timeoutMs?)`

*Takes optional `timeoutMs` (`number`); asynchronously returns `Promise<string>`.*

- Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "manual", signal: AbortSignal.tim…` (as `response`).
- Calls `response.headers.get("location")` (as `location`).
- **If** `location`:
  - Calls `parseTagFromUrl(location)` (as `fromHeader`).
  - Returns `fromHeader` if `fromHeader`.
- Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "follow", signal: AbortSignal.tim…` (as `followed`).
- Calls `parseTagFromUrl(followed.url)` (as `fromUrl`).
- Returns `fromUrl` if `fromUrl`.
- Throws `Error`.

*Source: [version-check.ts:271–290](../../../../packages/vibestack/src/version-check.ts#L271-L290)*

### `refreshVersionCache(cacheFile?, timeoutMs?)`

*Takes optional `cacheFile` (`string`) and optional `timeoutMs` (`number`); asynchronously returns `Promise<string | undefined>`.*

- Calls `readVersionCache(cacheFile)` (as `existing`).
- **Tries the following:**
  - Awaits `fetchLatestReleaseVersion(timeoutMs)` (as `latest`).
  - Calls `writeVersionCache(cacheFile, { latest, checkedAt: Date.now() })`.
  - Returns `latest`.
  **On failure:**
    - Calls `writeVersionCache(cacheFile, { ...(existing?.latest ? { latest: existing.latest } : {})…`.
    - Returns `existing?.latest`.

*Source: [version-check.ts:292–309](../../../../packages/vibestack/src/version-check.ts#L292-L309)*

### `shouldSkipVersionCheck(env?)`

*Takes optional `env` (`Readonly<Record<string, string | undefined>>`); returns `boolean`.*

- Returns `true` if `env.VIBESTACK_SKIP_VERSION_CHECK` is "1" or `env.VIBESTACK_OFFLINE` is "1".
- Returns `false` if `env.VIBESTACK_LATEST_VERSION`.
- Sets `inCi` to `env.CI === "true" || env.CI === "1" || env.GITHUB_ACTIONS === "true"`.
- Returns `true` if `inCi` and `env.VIBESTACK_CHECK_VERSION` is not "1".
- Returns `false`.

*Source: [version-check.ts:311–317](../../../../packages/vibestack/src/version-check.ts#L311-L317)*

### `resolveLatestVersionSync(options?)`

*Takes optional `options` (`ResolveLatestVersionOptions`); returns `string | undefined`.*

- Sets `env` to `options.env ?? process.env`.
- Returns `undefined` if `shouldSkipVersionCheck(env)`.
- Sets `override` to `env.VIBESTACK_LATEST_VERSION`.
- Returns `parseSemver(override)?.raw` if `override`.
- Sets `cacheFile` to `options.cacheFile ?? defaultVersionCachePath(env)`.
- Sets `now` to `options.now ?? Date.now()`.
- Calls `readVersionCache(cacheFile)` (as `cached`).
- Returns `cached.latest` if `cached?.latest` and `cached.checkedAt` is present and `now - cached.checkedAt` is below `POSITIVE_TTL_MS`.
- Returns `cached.latest` if `cached?.failedAt` is not `undefined` and `now - cached.failedAt` is below `NEGATIVE_TTL_MS`.
- Returns `cached?.latest` if `options.allowNetwork` is `false`.
- **If** `cached?.latest`:
  - **Tries the following:**
    - Calls `spawn(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cacheFile, …` (as `child`).
    - Calls `child.unref()`.
    **On failure:** handles it with ``.
  - Returns `cached.latest`.
- **Tries the following:**
  - Calls `execFileSync(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cach…`.
  **On failure:**
    - Calls `writeVersionCache(cacheFile, { failedAt: now })`.
    - Returns `undefined`.
- Returns `readVersionCache(cacheFile)?.latest`.

*Source: [version-check.ts:352–395](../../../../packages/vibestack/src/version-check.ts#L352-L395)*

### `formatVersionDiagnostic(drift, info, latest)`

*Takes `drift` (`Exclude<VersionDriftKind, "ok">`), `info` (`ProjectVibestackInfo`), and `latest` (`string`); returns `string`.*

- Sets `current` to `info.version ?? "unknown"`.
- Returns ``Vibestack ${current} is pinned via the moving \`releases/latest/download/vibestack.tgz\`…` if `drift` is "moving-latest-url".
- **If** `drift` is "minor-or-patch":
  - Returns ``Vendored Vibestack ${current} is behind the latest release ${latest} (minor/point update…` if `info.mode` is "vendored".
  - Returns ``Vibestack ${current} is behind the latest release ${latest} (minor/point update required…`.
- Sets `curMajor` to `parseSemver(current)?.major ?? 0`.
- Returns ``Vibestack ${current} is behind major release ${latest}. Review breaking changes at ${GIT…`.

*Source: [version-check.ts:397–414](../../../../packages/vibestack/src/version-check.ts#L397-L414)*
