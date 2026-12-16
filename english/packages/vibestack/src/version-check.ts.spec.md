# version-check.ts

*Source: [packages/vibestack/src/version-check.ts](../../../../packages/vibestack/src/version-check.ts) · TypeScript · rev `f1eed943c0cf`*

## Overview

```mermaid
flowchart LR
    compareSemver["compareSemver"]
    comparePrerelease["comparePrerelease"]
    classifyVersionDrift["classifyVersionDrift"]
    parseSemver["parseSemver"]
    resolveInstalledVibestackVersion["resolveInstalledVibestackVersion"]
    readJsonRecord["readJsonRecord"]
    readManifestVersion["readManifestVersion"]
    detectProjectVibestack["detectProjectVibestack"]
    readPackageVibestackSpecifier["readPackageVibestackSpecifier"]
    isMovingLatestTarballUrl["isMovingLatestTarballUrl"]
    readVersionCache["readVersionCache"]
    fetchLatestReleaseVersion["fetchLatestReleaseVersion"]
    parseTagFromUrl["parseTagFromUrl"]
    refreshVersionCache["refreshVersionCache"]
    writeVersionCache["writeVersionCache"]
    resolveLatestVersionSync["resolveLatestVersionSync"]
    compareSemver --> comparePrerelease
    classifyVersionDrift --> parseSemver
    resolveInstalledVibestackVersion --> readJsonRecord
    readManifestVersion --> readJsonRecord
    detectProjectVibestack --> readJsonRecord
    detectProjectVibestack --> readPackageVibestackSpecifier
    detectProjectVibestack --> isMovingLatestTarballUrl
    detectProjectVibestack --> resolveInstalledVibestackVersion
    detectProjectVibestack --> readManifestVersion
    readVersionCache --> readJsonRecord
    fetchLatestReleaseVersion --> parseTagFromUrl
    refreshVersionCache --> readVersionCache
    refreshVersionCache --> fetchLatestReleaseVersion
    refreshVersionCache --> writeVersionCache
    resolveLatestVersionSync --> readVersionCache
    resolveLatestVersionSync --> writeVersionCache
```

## Data Shapes & Contracts

### `ParsedSemver` *(Data Shape)* · [version-check.ts:18–24](../../../../packages/vibestack/src/version-check.ts#L18-L24)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **major** | number | required, read-only |
| **minor** | number | required, read-only |
| **patch** | number | required, read-only |
| **prerelease** | text | optional, read-only |
| **raw** | text | required, read-only |

### `VersionDriftOptions` *(Data Shape)* · [version-check.ts:28–32](../../../../packages/vibestack/src/version-check.ts#L28-L32)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **movingLatestUrl** | yes/no flag | optional, read-only |
| **zeroVerMajor** | yes/no flag | optional, read-only |
| **allowMajor** | number | optional, read-only |

### `ProjectVibestackInfo` *(Data Shape)* · [version-check.ts:34–40](../../../../packages/vibestack/src/version-check.ts#L34-L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | "authoring", "installed", "vendored", or "none" | required, read-only |
| **version** | text | optional, read-only |
| **specifier** | text | optional, read-only |
| **isLocalLink** | yes/no flag | required, read-only |
| **movingLatestUrl** | yes/no flag | required, read-only |

### `VersionCacheEntry` *(Data Shape)* · [version-check.ts:42–46](../../../../packages/vibestack/src/version-check.ts#L42-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **latest** | text | optional, read-only |
| **checkedAt** | number | optional, read-only |
| **failedAt** | number | optional, read-only |

### `ResolveLatestVersionOptions` *(Data Shape)* · [version-check.ts:48–53](../../../../packages/vibestack/src/version-check.ts#L48-L53)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cacheFile** | text | optional, read-only |
| **env** | `Readonly<Record<string, string` or `undefined>>` | optional, read-only |
| **now** | number | optional, read-only |
| **allowNetwork** | yes/no flag | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`VersionDriftKind`** | type | "ok", "minor-or-patch", "major", or "moving-latest-url" | [version-check.ts:26](../../../../packages/vibestack/src/version-check.ts#L26) |

## Behavior

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets the github releases base (`GITHUB_RELEASES_BASE`) to "https://github.com/lalalune/vibestack/releases".

*Source: [version-check.ts:7](../../../../packages/vibestack/src/version-check.ts#L7)*

### `parseSemver(version)`

*Takes `version` (text); returns optional `ParsedSemver`.*

- Calls `SEMVER_RE.exec(version.trim())`.
- Returns nothing (`undefined`) if the match is missing.
- Parses `match[1]` as a number.
- Parses `match[2]` as a number.
- Parses `match[3]` as a number.
- Returns nothing (`undefined`) if the major is not safe integer or the minor is not safe integer or the patch is not safe integer.
- Sets the prerelease to `match[4]`.
- Sets the bare to ``${major}.${minor}.${patch}${prerelease ? `-${prerelease}` : ""}``.
- Returns an object containing `major`, `patch`, `prerelease`, and `raw`.

*Source: [version-check.ts:55–65](../../../../packages/vibestack/src/version-check.ts#L55-L65)*

### `comparePrerelease(a, b)`

*Takes `a` (optional text) and `b` (optional text); returns `0` or `1` or `-1`.*

```mermaid
flowchart TD
    s1(["comparePrerelease"])
    s2{"a is b?"}
    s1 --> s2
    s3["Return 0"]
    s2 -- "Yes" --> s3
    s4{"a is missing?"}
    s2 --> s4
    s5["Return 1"]
    s4 -- "Yes" --> s5
    s6{"b is missing?"}
    s4 --> s6
    s7["Return -1"]
    s6 -- "Yes" --> s7
    s8["Splits a on ."]
    s6 --> s8
    s9["Splits b on ."]
    s8 --> s9
    s10["takes the larger of pa.length and pb.length"]
    s9 --> s10
    s11["For let i = 0; i len; i++"]
    s10 --> s11
    s12(["Return 0"])
    s11 --> s12
```

- Returns 0 if `a` is `b`.
- Returns 1 if `a` is missing.
- Returns -1 if `b` is missing.
- Splits `a` on ".".
- Splits `b` on ".".
- Takes the larger of `pa.length` and `pb.length`.
- For let i = 0; i < len; i++:
  - Sets the ia to the entry for `i` in pa.
  - Sets the ib to the entry for `i` in pb.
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

*Takes `a` (`ParsedSemver`) and `b` (`ParsedSemver`); returns `0` or `1` or `-1`.*

```mermaid
flowchart TD
    s1(["compareSemver"])
    s2{"the a's major is not the b's major?"}
    s1 --> s2
    s3["Return a.major b.major ? -1 : 1"]
    s2 -- "Yes" --> s3
    s4{"the a's minor is not the b's minor?"}
    s2 --> s4
    s5["Return a.minor b.minor ? -1 : 1"]
    s4 -- "Yes" --> s5
    s6{"the a's patch is not the b's patch?"}
    s4 --> s6
    s7["Return a.patch b.patch ? -1 : 1"]
    s6 -- "Yes" --> s7
    s8["comparePrerelease(a.prerelease, b.prerelease)"]
    s6 --> s8
```

Returns whether the a's major is below `b.major ? -1 : 1` if the a's major is not the b's major, returns whether the a's minor is below `b.minor ? -1 : 1` if the a's minor is not the b's minor, returns whether the a's patch is below `b.patch ? -1 : 1` if the a's patch is not the b's patch, and delegates to `comparePrerelease(a.prerelease, b.prerelease)`.

*Source: [version-check.ts:90–95](../../../../packages/vibestack/src/version-check.ts#L90-L95)*

### `isMovingLatestTarballUrl(specifier)`

*Takes `specifier` (optional text); returns yes/no flag.*

Returns whether the specifier is a string and `MOVING_LATEST_URL_RE.test(specifier.trim())`.

*Source: [version-check.ts:97–99](../../../../packages/vibestack/src/version-check.ts#L97-L99)*

### `classifyVersionDrift(current, latest, options?)`

*Takes `current` (text), `latest` (text), and optional `options` (`VersionDriftOptions`); returns `VersionDriftKind`.*

```mermaid
flowchart TD
    s1(["classifyVersionDrift"])
    s2["parseSemver(current)"]
    s1 --> s2
    s3["parseSemver(latest)"]
    s2 --> s3
    s4{"the cur is missing or the lat is missing?"}
    s3 --> s4
    s5["Return ok"]
    s4 -- "Yes" --> s5
    s6{"options.movingLatestUrl?"}
    s4 --> s6
    s7["Return moving-latest-url"]
    s6 -- "Yes" --> s7
    s8{"compareSemver(cur, lat) is at least 0?"}
    s6 --> s8
    s9["Return ok"]
    s8 -- "Yes" --> s9
    s10["Set is major behind"]
    s8 --> s10
    s11{"the is major behind exists?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13(["Return minor-or-patch"])
    s11 --> s13
```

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

*Takes `filePath` (text); returns optional map from text to any value.*

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Parses `fs.readFileSync(filePath, "utf8")` as JSON.
  - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [version-check.ts:121–131](../../../../packages/vibestack/src/version-check.ts#L121-L131)*

### `readWorkspaceCatalogVibestack(root)`

*Takes `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readWorkspaceCatalogVibestack"])
    s2["Builds path from root / pnpm-workspace.yaml"]
    s1 --> s2
    s3{"!fs.existsSync(wsFile)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(wsFile)`.
- Tries the following:
  - Splits `fs.readFileSync(wsFile, "utf8")` on /\r?\n/.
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

*Takes `root` (text) and `pkg` (optional map from text to any value); returns optional text.*

```mermaid
flowchart TD
    s1(["readPackageVibestackSpecifier"])
    s2{"the package is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["For each field in [devDependencies, dependenc…"]
    s2 --> s4
    s5(["Return undefined"])
    s4 --> s5
```

- Returns nothing (`undefined`) if the package is missing.
- Walks through each field in `["devDependencies", "dependencies"] as const`:
  - Sets the group to the entry for the field in pkg.
  - When the group exists and the group is an object and the group is not an array:
    - Sets the value to `(group as Record<string, unknown>).vibestack`.
    - When the value is a string and `value.trim()`:
      - Trims whitespace from `value`.
      - Returns `readWorkspaceCatalogVibestack(root)` (falling back to the trimmed) when the trimmed is "catalog:", otherwise returns the trimmed.
- Returns nothing (`undefined`).

*Source: [version-check.ts:155–169](../../../../packages/vibestack/src/version-check.ts#L155-L169)*

### `resolveInstalledVibestackVersion(root)`

*Takes `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveInstalledVibestackVersion"])
    s2["Builds path from root / package.json"]
    s1 --> s2
    s3["Set candidates"]
    s2 --> s3
    s4{"fs.existsSync(pkgJsonPath)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Appends path.join(root, node_modules, vibesta…"]
    s4 --> s6
    s7["For each candidate in candidates"]
    s6 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- Builds a temporary path alongside the destination.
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

*Takes `root` (text); returns optional text.*

Calls `readJsonRecord(path.join(root, ".agents", ".vibestack-manifest.json"))`, then returns `parseSemver(manifest.version)?.raw` when `typeof manifest?.version` is "string", otherwise returns nothing (`undefined`).

*Source: [version-check.ts:191–197](../../../../packages/vibestack/src/version-check.ts#L191-L197)*

### `detectProjectVibestack(root)`

*Takes `root` (text); returns `ProjectVibestackInfo`.*

```mermaid
flowchart TD
    s1(["detectProjectVibestack"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["readJsonRecord(path.join(resolvedRoot, packag…"]
    s2 --> s3
    s4{"the authoring package's name is vibestack?"}
    s3 --> s4
    s5["Return { mode: authoring, isLocalLink: true…"]
    s4 -- "Yes" --> s5
    s6["readJsonRecord(path.join(resolvedRoot, packag…"]
    s4 --> s6
    s7["readPackageVibestackSpecifier(resolvedRoot, r…"]
    s6 --> s7
    s8["Set is local link"]
    s7 --> s8
    s9["isMovingLatestTarballUrl(specifier)"]
    s8 --> s9
    s10["resolveInstalledVibestackVersion(resolvedRoot)"]
    s9 --> s10
    s11{"the installed version exists?"}
    s10 --> s11
    s12["Return { mode: installed, version: installe…"]
    s11 -- "Yes" --> s12
    s13{"fs.existsSync(path.join(resolvedRoot, vibes…?"}
    s11 --> s13
    s14["readJsonRecord(path.join(resolvedRoot, vibe…"]
    s13 -- "Yes" --> s14
    s15["readManifestVersion(resolvedRoot)"]
    s13 --> s15
    s16{"the manifest version exists?"}
    s15 --> s16
    s17["Return { mode: installed, version: manifest…"]
    s16 -- "Yes" --> s17
    s18(["Return { mode: none, ...(specifier ? { spe…"])
    s16 --> s18
```

- Resolves path from `root`.
- Calls `readJsonRecord(path.join(resolvedRoot, "packages", "vibestack", "package.json"))`.
- Returns an object containing `mode`, `isLocalLink`, and `movingLatestUrl` if the authoring package's name is "vibestack".
- Calls `readJsonRecord(path.join(resolvedRoot, "package.json"))`.
- Calls `readPackageVibestackSpecifier(resolvedRoot, rootPkg)`.
- Sets the is local link to whether the specifier is a string and `/^(?:file:|link:|workspace:)/i.test(specifier)`.
- Calls `isMovingLatestTarballUrl(specifier)`.
- Calls `resolveInstalledVibestackVersion(resolvedRoot)`.
- Returns an object containing `mode`, `version`, and `specifier` if the installed version exists.
- When `fs.existsSync(path.join(resolvedRoot, "vibestack", "spec.ts"))`:
  - Calls `readJsonRecord(path.join(resolvedRoot, "vibestack.json"))`.
  - Builds a temporary path alongside the destination.
  - Sets the file version to `fs.existsSync(versionFile) ? parseSemver(fs.readFileSync(versionFile, "utf8"))?.raw…`.
  - Sets the config version to whether `typeof config?.vibestackVersion` is `"string" ? parseSemver(config.vibestackVersion)…`.
  - Sets the root version to whether the root package's name is "vibestack" and `typeof rootPkg.version` is `"string" ? parseSemver(…`.
  - Sets the version to `readManifestVersion(resolvedRoot) ?? configVersion ?? fileVersion ?? rootVersion`.
  - Returns an object containing `mode`, `version`, and `specifier`.
- Calls `readManifestVersion(resolvedRoot)`.
- Returns an object containing `mode`, `version`, and `specifier` when the manifest version exists, otherwise returns an object containing `mode`, `specifier`, and `isLocalLink`.

*Source: [version-check.ts:199–234](../../../../packages/vibestack/src/version-check.ts#L199-L234)*

### `defaultVersionCachePath(env?)`

*Takes optional `env` (`Readonly<Record<string, string` or `undefined>>`); returns text.*

Sets the base to whether `env.XDG_CACHE_HOME` or `path.join(os.homedir(), ".cache")`, then builds a temporary path alongside the destination.

*Source: [version-check.ts:236–239](../../../../packages/vibestack/src/version-check.ts#L236-L239)*

### `readVersionCache(cacheFile?)`

*Takes optional `cacheFile` (text); returns optional `VersionCacheEntry`.*

- Calls `readJsonRecord(cacheFile)`.
- Returns nothing (`undefined`) if the parsed is missing.
- Sets the latest to `parseSemver(parsed.latest)?.raw` when the parsed's latest is a string, otherwise nothing (`undefined`).
- Sets the checked at to whether the parsed's checked at is a number and `Number.isFinite(parsed.checkedAt) ? parsed.…`.
- Sets the failed at to whether the parsed's failed at is a number and `Number.isFinite(parsed.failedAt) ? parsed.fa…`.
- Returns nothing (`undefined`) when the latest is missing and the checked at is missing and the failed at is missing, otherwise returns an object containing `latest` and `checkedAt`.

*Source: [version-check.ts:241–253](../../../../packages/vibestack/src/version-check.ts#L241-L253)*

### `writeVersionCache(cacheFile, entry)`

*Takes `cacheFile` (text) and `entry` (`VersionCacheEntry`).*

- Tries the following:
  - Creates directory `path.dirname(cacheFile)`.
  - Sets the temp to ``${cacheFile}.${process.pid}.${Date.now()}.tmp``.
  - Writes file `temp`.
  - Calls `fs.renameSync(temp, cacheFile)`.
  On failure: handles it with ``.

*Source: [version-check.ts:255–264](../../../../packages/vibestack/src/version-check.ts#L255-L264)*

### `parseTagFromUrl(url)`

*Takes `url` (text); returns optional text.*

Sets the tag to `RELEASE_TAG_PATH_RE.exec(url)?.[1]`, then returns `tag ? parseSemver(tag)?.raw : undefined`.

*Source: [version-check.ts:266–269](../../../../packages/vibestack/src/version-check.ts#L266-L269)*

### `fetchLatestReleaseVersion(timeoutMs?)`

*Takes optional `timeoutMs` (number); asynchronously returns text.*

```mermaid
flowchart TD
    s1(["fetchLatestReleaseVersion"])
    s2["fetch(LATEST_RELEASE_URL, { method: HEAD, red…"]
    s1 --> s2
    s3["response.headers.get(location)"]
    s2 --> s3
    s4{"the location exists?"}
    s3 --> s4
    s5["parseTagFromUrl(location)"]
    s4 -- "Yes" --> s5
    s6["fetch(LATEST_RELEASE_URL, { method: HEAD, red…"]
    s4 --> s6
    s7["parseTagFromUrl(followed.url)"]
    s6 --> s7
    s8{"the from URL exists?"}
    s7 --> s8
    s9["Return fromUrl"]
    s8 -- "Yes" --> s9
    s10["Fail: an error"]
    s8 --> s10
```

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

*Takes optional `cacheFile` (text) and optional `timeoutMs` (number); asynchronously returns optional text.*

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

*Takes optional `env` (`Readonly<Record<string, string` or `undefined>>`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["shouldSkipVersionCheck"])
    s2{"the environment's vibestack skip version ch…?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"env.VIBESTACK_LATEST_VERSION?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["Set in ci"]
    s4 --> s6
    s7{"the in ci exists and the environment's vibe…?"}
    s6 --> s7
    s8["Return true"]
    s7 -- "Yes" --> s8
    s9(["Return false"])
    s7 --> s9
```

Returns true if the environment's vibestack skip version check is "1" or the environment's vibestack offline is "1", returns false if `env.VIBESTACK_LATEST_VERSION`, sets the in ci to env.CI === "true" || env.CI === "1" || env.GITHUB_ACTIONS === "true, and returns true when the in ci exists and the environment's vibestack check version is not "1", otherwise returns false.

*Source: [version-check.ts:311–317](../../../../packages/vibestack/src/version-check.ts#L311-L317)*

### `resolveLatestVersionSync(options?)`

*Takes optional `options` (`ResolveLatestVersionOptions`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveLatestVersionSync"])
    s2["Set environment"]
    s1 --> s2
    s3{"should skip version check for the environme…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set override"]
    s3 --> s5
    s6{"the override exists?"}
    s5 --> s6
    s7["Return parseSemver(override)?.raw"]
    s6 -- "Yes" --> s7
    s8["Set cache file"]
    s6 --> s8
    s9["Set now"]
    s8 --> s9
    s10["readVersionCache(cacheFile)"]
    s9 --> s10
    s11{"cached?.latest and the cached's checked at …?"}
    s10 --> s11
    s12["Return cached.latest"]
    s11 -- "Yes" --> s12
    s13{"the cached's failed at is not undefined and…?"}
    s11 --> s13
    s14["Return cached.latest"]
    s13 -- "Yes" --> s14
    s15{"the options' allow network is false?"}
    s13 --> s15
    s16["Return cached?.latest"]
    s15 -- "Yes" --> s16
    s17{"cached?.latest?"}
    s15 --> s17
    s18["Handle branch"]
    s17 -- "Yes" --> s18
    s19["Protected scope + error handlers"]
    s17 --> s19
    s20(["Return readVersionCache(cacheFile)?.latest"])
    s19 --> s20
```

- Sets the environment to the options' environment (falling back to the process' environment).
- Returns nothing (`undefined`) if should skip version check for the environment.
- Sets the override to the environment's vibestack latest version.
- Returns `parseSemver(override)?.raw` if the override exists.
- Sets the cache file to the options' cache file (falling back to `defaultVersionCachePath(env)`).
- Sets the now to the options' now (falling back to `Date.now()`).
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

*Takes `drift` (`Exclude<VersionDriftKind, "ok">`), `info` (`ProjectVibestackInfo`), and `latest` (text); returns text.*

```mermaid
flowchart TD
    s1(["formatVersionDiagnostic"])
    s2["Set current"]
    s1 --> s2
    s3{"the drift is moving-latest-url?"}
    s2 --> s3
    s4["Return Vibestack ${current} is pinned via t…"]
    s3 -- "Yes" --> s4
    s5{"the drift is minor-or-patch?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set cur major"]
    s5 --> s7
    s8(["Return Vibestack ${current} is behind majo…"])
    s7 --> s8
```

- Sets the current to info.version ?? "unknown.
- Returns ``Vibestack ${current} is pinned via the moving \`releases/latest/download/vibestack.tgz\`…` if the drift is "moving-latest-url".
- If the drift is "minor-or-patch", returns ``Vendored Vibestack ${current} is behind the latest release ${latest} (minor/point update…` when the info's mode is "vendored", otherwise returns ``Vibestack ${current} is behind the latest release ${latest} (minor/point update required…`.
- Sets the cur major to `parseSemver(current)?.major` (falling back to 0).
- Returns ``Vibestack ${current} is behind major release ${latest}. Review breaking changes at ${GIT…`.

*Source: [version-check.ts:397–414](../../../../packages/vibestack/src/version-check.ts#L397-L414)*
