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

Sets the github releases base (`GITHUB_RELEASES_BASE`) to "https://github.com/lalalune/vibestack/releases".

*Source: [version-check.ts:7](../../../../packages/vibestack/src/version-check.ts#L7)*

### `parseSemver(version)`

*Takes `version` (`string`); returns `ParsedSemver | undefined`.*

- Calls `SEMVER_RE.exec(version.trim())`.
- Returns nothing (`undefined`) if the match is missing.
- Parses `match[1]` as a number.
- Parses `match[2]` as a number.
- Parses `match[3]` as a number.
- Returns nothing (`undefined`) if `!Number.isSafeInteger(major)` or `!Number.isSafeInteger(minor)` or `!Number.isSafeInteger(patch)`.
- Sets the prerelease to `match[4]`.
- Sets the bare to ``${major}.${minor}.${patch}${prerelease ? `-${prerelease}` : ""}``.
- Returns `{ major, minor, patch, ...(prerelease ? { prerelease } : {}), raw: bare }`.

*Source: [version-check.ts:55–65](../../../../packages/vibestack/src/version-check.ts#L55-L65)*

### `comparePrerelease(a, b)`

*Takes `a` (`string | undefined`) and `b` (`string | undefined`); returns `0 | 1 | -1`.*

- Returns 0 if the a is the b.
- Returns 1 if the a is missing.
- Returns -1 if the b is missing.
- Calls `a.split(".")`.
- Calls `b.split(".")`.
- Calls `Math.max(pa.length, pb.length)`.
- For let i = 0; i < len; i++:
  - Sets the ia to the entry for the i in pa.
  - Sets the ib to the entry for the i in pb.
  - Returns -1 if the ia is missing.
  - Returns 1 if the ib is missing.
  - When the ia is not the ib:
    - Sets the na to `Number(ia)` when `/^\d+$/.test(ia)`, otherwise nothing (`undefined`).
    - Sets the nb to `Number(ib)` when `/^\d+$/.test(ib)`, otherwise nothing (`undefined`).
    - Returns whether the na is below `nb ? -1 : 1` if the na is present and the nb is present.
    - Returns -1 if the na is present.
    - Returns 1 when the nb is present, otherwise returns whether the ia is below `ib ? -1 : 1`.
- Returns 0.

*Source: [version-check.ts:67–88](../../../../packages/vibestack/src/version-check.ts#L67-L88)*

### `compareSemver(a, b)`

*Takes `a` (`ParsedSemver`) and `b` (`ParsedSemver`); returns `0 | 1 | -1`.*

Returns whether the a's major is below `b.major ? -1 : 1` if the a's major is not the b's major, returns whether the a's minor is below `b.minor ? -1 : 1` if the a's minor is not the b's minor, returns whether the a's patch is below `b.patch ? -1 : 1` if the a's patch is not the b's patch, and delegates to `comparePrerelease(a.prerelease, b.prerelease)`.

*Source: [version-check.ts:90–95](../../../../packages/vibestack/src/version-check.ts#L90-L95)*

### `isMovingLatestTarballUrl(specifier)`

*Takes `specifier` (`string | undefined`); returns `boolean`.*

Returns whether the specifier is a string and `MOVING_LATEST_URL_RE.test(specifier.trim())`.

*Source: [version-check.ts:97–99](../../../../packages/vibestack/src/version-check.ts#L97-L99)*

### `classifyVersionDrift(current, latest, options?)`

*Takes `current` (`string`), `latest` (`string`), and optional `options` (`VersionDriftOptions`); returns `VersionDriftKind`.*

- Calls `parseSemver(current)`.
- Calls `parseSemver(latest)`.
- Returns "ok" if the cur is missing or the lat is missing.
- Returns "moving-latest-url" if `options.movingLatestUrl`.
- Returns "ok" if `compareSemver(cur, lat)` is at least 0.
- Sets the is major behind to whether `options.zeroVerMajor ? (cur.major === 0 ? lat.major > 0 || lat.minor > cur.minor : …`.
- If the is major behind exists, returns "ok" when the options' allow major is present and the cur's major is the options' allow major, otherwise returns "major".
- Returns "minor-or-patch".

*Source: [version-check.ts:101–119](../../../../packages/vibestack/src/version-check.ts#L101-L119)*

### `readJsonRecord(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
  - Returns whether the parsed exists and the parsed is an object and `!Array.isArray(parsed) ? (parsed as Record<string…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [version-check.ts:121–131](../../../../packages/vibestack/src/version-check.ts#L121-L131)*

### `readWorkspaceCatalogVibestack(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Calls `path.join(root, "pnpm-workspace.yaml")`.
- Returns nothing (`undefined`) if `!fs.existsSync(wsFile)`.
- Tries the following:
  - Calls `fs.readFileSync(wsFile, "utf8").split(/\r?\n/)`.
  - Sets the in catalog to false.
  - Walks through each raw in the lines:
    - Calls `raw.replace(/\s+#.*$/, "")`.
    - When `/^[^\s#]/.test(line)`:
      - Updates the in catalog to `/^catalog:\s*$/.test(line)`.
      - Skips to the next iteration.
    - When the in catalog exists:
      - Calls `/^\s+["']?vibestack["']?:\s*["']?([^"'\s]+)["']?\s*$/.exec(line)`.
      - Returns `match[1]` if `match?.[1]`.
  On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [version-check.ts:133–153](../../../../packages/vibestack/src/version-check.ts#L133-L153)*

### `readPackageVibestackSpecifier(root, pkg)`

*Takes `root` (`string`) and `pkg` (`Record<string, unknown> | undefined`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the package is missing.
- Walks through each field in `["devDependencies", "dependencies"] as const`:
  - Sets the group to the entry for the field in pkg.
  - When the group exists and the group is an object and `!Array.isArray(group)`:
    - Sets the value to whether `(group as Record<string, unknown>).vibestack`.
    - When the value is a string and `value.trim()`:
      - Calls `value.trim()`.
      - Returns `readWorkspaceCatalogVibestack(root) ?? trimmed` when the trimmed is "catalog:", otherwise returns the trimmed.
- Returns nothing (`undefined`).

*Source: [version-check.ts:155–169](../../../../packages/vibestack/src/version-check.ts#L155-L169)*

### `resolveInstalledVibestackVersion(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Calls `path.join(root, "package.json")`.
- Sets the candidates to an empty list.
- When `fs.existsSync(pkgJsonPath)`:
  - Tries to appends `createRequire(pkgJsonPath).resolve("vibestack/package.json")` to the candidates; if that fails, handles it with ``.
- Appends `path.join(root, "node_modules", "vibestack", "package.json")` to the candidates.
- Walks through each candidate in the candidates:
  - Calls `readJsonRecord(candidate)`.
  - Returns `parseSemver(installed.version)!.raw` if the installed's name is "vibestack" and the installed's version is a string and `parseSemver(installed.version)`.
- Returns nothing (`undefined`).

*Source: [version-check.ts:171–189](../../../../packages/vibestack/src/version-check.ts#L171-L189)*

### `readManifestVersion(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Calls `readJsonRecord(path.join(root, ".agents", ".vibestack-manifest.json"))`, then returns `parseSemver(manifest.version)?.raw` when `typeof manifest?.version` is "string", otherwise returns nothing (`undefined`).

*Source: [version-check.ts:191–197](../../../../packages/vibestack/src/version-check.ts#L191-L197)*

### `detectProjectVibestack(root)`

*Takes `root` (`string`); returns `ProjectVibestackInfo`.*

- Calls `path.resolve(root)`.
- Calls `readJsonRecord(path.join(resolvedRoot, "packages", "vibestack", "package.json"))`.
- Returns `{ mode: "authoring", isLocalLink: true, movingLatestUrl: false }` if the authoring package's name is "vibestack".
- Calls `readJsonRecord(path.join(resolvedRoot, "package.json"))`.
- Calls `readPackageVibestackSpecifier(resolvedRoot, rootPkg)`.
- Sets the is local link to whether the specifier is a string and `/^(?:file:|link:|workspace:)/i.test(specifier)`.
- Calls `isMovingLatestTarballUrl(specifier)`.
- Calls `resolveInstalledVibestackVersion(resolvedRoot)`.
- Returns `{ mode: "installed", version: installedVersion, ...(specifier ? { specifier } : {}), isLo…` if the installed version exists.
- When `fs.existsSync(path.join(resolvedRoot, "vibestack", "spec.ts"))`:
  - Calls `readJsonRecord(path.join(resolvedRoot, "vibestack.json"))`.
  - Calls `path.join(resolvedRoot, "vibestack", "VERSION")`.
  - Sets the file version to `fs.existsSync(versionFile) ? parseSemver(fs.readFileSync(versionFile, "utf8"))?.raw…`.
  - Sets the config version to whether `typeof config?.vibestackVersion` is `"string" ? parseSemver(config.vibestackVersion)…`.
  - Sets the root version to whether the root package's name is "vibestack" and `typeof rootPkg.version` is `"string" ? parseSemver(…`.
  - Sets the version to `readManifestVersion(resolvedRoot) ?? configVersion ?? fileVersion ?? rootVersion`.
  - Returns `{ mode: "vendored", ...(version ? { version } : {}), ...(specifier ? { specifier } : {}),…`.
- Calls `readManifestVersion(resolvedRoot)`.
- Returns `{ mode: "installed", version: manifestVersion, ...(specifier ? { specifier } : {}), isLoc…` when the manifest version exists, otherwise returns `{ mode: "none", ...(specifier ? { specifier } : {}), isLocalLink, movingLatestUrl }`.

*Source: [version-check.ts:199–234](../../../../packages/vibestack/src/version-check.ts#L199-L234)*

### `defaultVersionCachePath(env?)`

*Takes optional `env` (`Readonly<Record<string, string | undefined>>`); returns `string`.*

Sets the base to whether `env.XDG_CACHE_HOME` or `path.join(os.homedir(), ".cache")`, then delegates to `path.join(base, "vibestack", "latest-release.json")`.

*Source: [version-check.ts:236–239](../../../../packages/vibestack/src/version-check.ts#L236-L239)*

### `readVersionCache(cacheFile?)`

*Takes optional `cacheFile` (`string`); returns `VersionCacheEntry | undefined`.*

- Calls `readJsonRecord(cacheFile)`.
- Returns nothing (`undefined`) if the parsed is missing.
- Sets the latest to `parseSemver(parsed.latest)?.raw` when the parsed's latest is a string, otherwise nothing (`undefined`).
- Sets the checked at to whether the parsed's checked at is a number and `Number.isFinite(parsed.checkedAt) ? parsed.…`.
- Sets the failed at to whether the parsed's failed at is a number and `Number.isFinite(parsed.failedAt) ? parsed.fa…`.
- Returns nothing (`undefined`) when the latest is missing and the checked at is missing and the failed at is missing, otherwise returns whether `{ ...(latest ? { latest } : {}), ...(checkedAt` is not `undefined ? { checkedAt } : {}), ...(f…`.

*Source: [version-check.ts:241–253](../../../../packages/vibestack/src/version-check.ts#L241-L253)*

### `writeVersionCache(cacheFile, entry)`

*Takes `cacheFile` (`string`) and `entry` (`VersionCacheEntry`).*

- Tries the following:
  - Calls `fs.mkdirSync(path.dirname(cacheFile), { recursive: true })`.
  - Sets the temp to ``${cacheFile}.${process.pid}.${Date.now()}.tmp``.
  - Calls `fs.writeFileSync(temp, `${JSON.stringify(entry, null, 2)}\n`, "utf8")`.
  - Calls `fs.renameSync(temp, cacheFile)`.
  On failure: handles it with ``.

*Source: [version-check.ts:255–264](../../../../packages/vibestack/src/version-check.ts#L255-L264)*

### `parseTagFromUrl(url)`

*Takes `url` (`string`); returns `string | undefined`.*

Sets the tag to `RELEASE_TAG_PATH_RE.exec(url)?.[1]`, then returns `tag ? parseSemver(tag)?.raw : undefined`.

*Source: [version-check.ts:266–269](../../../../packages/vibestack/src/version-check.ts#L266-L269)*

### `fetchLatestReleaseVersion(timeoutMs?)`

*Takes optional `timeoutMs` (`number`); asynchronously returns `Promise<string>`.*

- Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "manual", signal: AbortSignal.tim…`.
- Calls `response.headers.get("location")`.
- When the location exists:
  - Calls `parseTagFromUrl(location)`.
  - Returns the from header if the from header exists.
- Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "follow", signal: AbortSignal.tim…`.
- Calls `parseTagFromUrl(followed.url)`.
- Returns the from URL if the from URL exists.
- Throws an error.

*Source: [version-check.ts:271–290](../../../../packages/vibestack/src/version-check.ts#L271-L290)*

### `refreshVersionCache(cacheFile?, timeoutMs?)`

*Takes optional `cacheFile` (`string`) and optional `timeoutMs` (`number`); asynchronously returns `Promise<string | undefined>`.*

- Calls `readVersionCache(cacheFile)`.
- Tries the following:
  - Awaits `fetchLatestReleaseVersion(timeoutMs)`.
  - Calls `writeVersionCache(cacheFile, { latest, checkedAt: Date.now() })`.
  - Returns the latest.
  On failure:
    - Calls `writeVersionCache(cacheFile, { ...(existing?.latest ? { latest: existing.latest } : {})…`.
    - Returns `existing?.latest`.

*Source: [version-check.ts:292–309](../../../../packages/vibestack/src/version-check.ts#L292-L309)*

### `shouldSkipVersionCheck(env?)`

*Takes optional `env` (`Readonly<Record<string, string | undefined>>`); returns `boolean`.*

Returns true if the environment's vibestack skip version check is "1" or the environment's vibestack offline is "1", returns false if `env.VIBESTACK_LATEST_VERSION`, sets the in ci to env.CI === "true" || env.CI === "1" || env.GITHUB_ACTIONS === "true, and returns true when the in ci exists and the environment's vibestack check version is not "1", otherwise returns false.

*Source: [version-check.ts:311–317](../../../../packages/vibestack/src/version-check.ts#L311-L317)*

### `resolveLatestVersionSync(options?)`

*Takes optional `options` (`ResolveLatestVersionOptions`); returns `string | undefined`.*

- Sets the environment to `options.env ?? process.env`.
- Returns nothing (`undefined`) if `shouldSkipVersionCheck(env)`.
- Sets the override to the environment's vibestack latest version.
- Returns `parseSemver(override)?.raw` if the override exists.
- Sets the cache file to `options.cacheFile ?? defaultVersionCachePath(env)`.
- Sets the now to `options.now ?? Date.now()`.
- Calls `readVersionCache(cacheFile)`.
- Returns the cached's latest if `cached?.latest` and the cached's checked at is present and the now minus the cached's checked at is below the positive ttl milliseconds (`POSITIVE_TTL_MS`).
- Returns the cached's latest if the cached's failed at is not undefined and the now minus the cached's failed at is below the negative ttl milliseconds (`NEGATIVE_TTL_MS`).
- Returns `cached?.latest` if the options' allow network is false.
- When `cached?.latest`:
  - Tries the following:
    - Calls `spawn(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cacheFile, …`.
    - Calls `child.unref()`.
    On failure: handles it with ``.
  - Returns the cached's latest.
- Tries the following:
  - Calls `execFileSync(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cach…`.
  On failure:
    - Calls `writeVersionCache(cacheFile, { failedAt: now })`.
    - Returns nothing (`undefined`).
- Returns `readVersionCache(cacheFile)?.latest`.

*Source: [version-check.ts:352–395](../../../../packages/vibestack/src/version-check.ts#L352-L395)*

### `formatVersionDiagnostic(drift, info, latest)`

*Takes `drift` (`Exclude<VersionDriftKind, "ok">`), `info` (`ProjectVibestackInfo`), and `latest` (`string`); returns `string`.*

- Sets the current to info.version ?? "unknown.
- Returns ``Vibestack ${current} is pinned via the moving \`releases/latest/download/vibestack.tgz\`…` if the drift is "moving-latest-url".
- If the drift is "minor-or-patch", returns ``Vendored Vibestack ${current} is behind the latest release ${latest} (minor/point update…` when the info's mode is "vendored", otherwise returns ``Vibestack ${current} is behind the latest release ${latest} (minor/point update required…`.
- Sets the cur major to `parseSemver(current)?.major ?? 0`.
- Returns ``Vibestack ${current} is behind major release ${latest}. Review breaking changes at ${GIT…`.

*Source: [version-check.ts:397–414](../../../../packages/vibestack/src/version-check.ts#L397-L414)*
