# Module Specification: `version-check.ts`

- **Source:** `packages/vibestack/src/version-check.ts` (TypeScript, rev `f1eed943c0cf`)
- **Coverage:** 36 explained · 0 partial · 0 opaque (36 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ParsedSemver` | readonly `major: number`, readonly `minor: number`, readonly `patch: number`, readonly `prerelease?: string`, readonly `raw: string` | `version-check.ts:L18-L24` |
| export type | `VersionDriftKind` | "ok" \| "minor-or-patch" \| "major" \| "moving-latest-url" | `version-check.ts:L26` |
| export interface | `VersionDriftOptions` | readonly `movingLatestUrl?: boolean`, readonly `zeroVerMajor?: boolean`, readonly `allowMajor?: number` | `version-check.ts:L28-L32` |
| export interface | `ProjectVibestackInfo` | readonly `mode: "authoring" \| "installed" \| "vendored" \| "none"`, readonly `version?: string`, readonly `specifier?: string`, readonly `isLocalLink: boolean`, readonly `movingLatestUrl: boolean` | `version-check.ts:L34-L40` |
| export interface | `VersionCacheEntry` | readonly `latest?: string`, readonly `checkedAt?: number`, readonly `failedAt?: number` | `version-check.ts:L42-L46` |
| export interface | `ResolveLatestVersionOptions` | readonly `cacheFile?: string`, readonly `env?: Readonly<Record<string, string \| undefined>>`, readonly `now?: number`, readonly `allowNetwork?: boolean` | `version-check.ts:L48-L53` |

## Behaviors

### `GITHUB_RELEASES_BASE` (exported value)

- **Contract (declared/inferred):** Returns `"https://github.com/lalalune/vibestack/releases"`

**Execution sequence:**
1. Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

<details>
<summary>Details & Provenance (`version-check.ts:L7`, status: explained)</summary>

- Raw return type: `"https://github.com/lalalune/vibestack/releases"`
- Source span: `packages/vibestack/src/version-check.ts:7-7` (offsets `186..271`, hash `48b7991b44a3`)

</details>

### `parseSemver` (exported function)

- **Inputs:** `version: string`
- **Contract (declared/inferred):** Returns `ParsedSemver | undefined`

**Execution sequence:**
1. Stores as `match`: Calls `SEMVER_RE.exec(version.trim())`.
2. **If** `!match`:
   1. Returns `undefined`.
3. Stores as `major`: Calls `Number(match[1])`.
4. Stores as `minor`: Calls `Number(match[2])`.
5. Stores as `patch`: Calls `Number(match[3])`.
6. **If** `!Number.isSafeInteger(major) || !Number.isSafeInteger(minor) || !Number.isSafeI…`:
   1. Returns `undefined`.
7. Sets `prerelease` to `match[4]`.
8. Sets `bare` to ``${major}.${minor}.${patch}${prerelease ? `-${prerelease}` : ""}``.
9. Returns `{ major, minor, patch, ...(prerelease ? { prerelease } : {}), raw: bare }`.

<details>
<summary>Details & Provenance (`version-check.ts:L55-L65`, status: explained)</summary>

- Raw return type: `ParsedSemver | undefined`
- Source span: `packages/vibestack/src/version-check.ts:55-65` (offsets `1723..2294`, hash `ef32604b1686`)

</details>

### `comparePrerelease` (function)

- **Inputs:** `a: string | undefined`, `b: string | undefined`
- **Contract (declared/inferred):** Returns `0 | 1 | -1`

**Execution sequence:**
1. **If** `a === b`:
   1. Returns `0`.
2. **If** `a === undefined`:
   1. Returns `1`.
3. **If** `b === undefined`:
   1. Returns `-1`.
4. Stores as `pa`: Calls `a.split(".")`.
5. Stores as `pb`: Calls `b.split(".")`.
6. Stores as `len`: Calls `Math.max(pa.length, pb.length)`.
7. **Loops (for)** over `let i = 0; i < len; i++`:
   1. Sets `ia` to `pa[i]`.
   2. Sets `ib` to `pb[i]`.
   3. **If** `ia === undefined`:
      1. Returns `-1`.
   4. **If** `ib === undefined`:
      1. Returns `1`.
   5. **If** `ia === ib`:
      1. **[Opaque expression]** `continue;` (`version-check.ts:L79`).
   6. Sets `na` to `/^\d+$/.test(ia) ? Number(ia) : undefined`.
   7. Sets `nb` to `/^\d+$/.test(ib) ? Number(ib) : undefined`.
   8. **If** `na !== undefined && nb !== undefined`:
      1. Returns `na < nb ? -1 : 1`.
   9. **If** `na !== undefined`:
      1. Returns `-1`.
   10. **If** `nb !== undefined`:
      1. Returns `1`.
   11. Returns `ia < ib ? -1 : 1`.
8. Returns `0`.

<details>
<summary>Details & Provenance (`version-check.ts:L67-L88`, status: explained)</summary>

- Raw return type: `0 | 1 | -1`
- Source span: `packages/vibestack/src/version-check.ts:67-88` (offsets `2296..3061`, hash `5ffc9a893fc4`)

</details>

### `compareSemver` (exported function)

- **Inputs:** `a: ParsedSemver`, `b: ParsedSemver`
- **Contract (declared/inferred):** Returns `0 | 1 | -1`

**Execution sequence:**
1. **If** `a.major !== b.major`:
   1. Returns `a.major < b.major ? -1 : 1`.
2. **If** `a.minor !== b.minor`:
   1. Returns `a.minor < b.minor ? -1 : 1`.
3. **If** `a.patch !== b.patch`:
   1. Returns `a.patch < b.patch ? -1 : 1`.
4. Returns result of: Calls `comparePrerelease(a.prerelease, b.prerelease)`.

<details>
<summary>Details & Provenance (`version-check.ts:L90-L95`, status: explained)</summary>

- Raw return type: `0 | 1 | -1`
- Source span: `packages/vibestack/src/version-check.ts:90-95` (offsets `3063..3384`, hash `ce21751c23db`)

</details>

### `isMovingLatestTarballUrl` (exported function)

- **Inputs:** `specifier: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof specifier === "string" && MOVING_LATEST_URL_RE.test(specifier.trim())`.

<details>
<summary>Details & Provenance (`version-check.ts:L97-L99`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/version-check.ts:97-99` (offsets `3386..3557`, hash `72287a50adfe`)

</details>

### `classifyVersionDrift` (exported function)

- **Inputs:** `current: string`, `latest: string`, `options: VersionDriftOptions`
- **Contract (declared/inferred):** Returns `VersionDriftKind`

**Execution sequence:**
1. Stores as `cur`: Calls `parseSemver(current)`.
2. Stores as `lat`: Calls `parseSemver(latest)`.
3. **If** `!cur || !lat`:
   1. Returns `"ok"`.
4. **If** `options.movingLatestUrl`:
   1. Returns `"moving-latest-url"`.
5. **If** `compareSemver(cur, lat) >= 0`:
   1. Returns `"ok"`.
6. Sets `isMajorBehind` to `options.zeroVerMajor ? (cur.major === 0 ? lat.major > 0 || lat.minor > cur.minor : …`.
7. **If** `isMajorBehind`:
   1. **If** `options.allowMajor !== undefined && cur.major === options.allowMajor`:
      1. Returns `"ok"`.
   2. Returns `"major"`.
8. Returns `"minor-or-patch"`.

<details>
<summary>Details & Provenance (`version-check.ts:L101-L119`, status: explained)</summary>

- Raw return type: `VersionDriftKind`
- Source span: `packages/vibestack/src/version-check.ts:101-119` (offsets `3559..4234`, hash `efde5359f8f2`)

</details>

### `readJsonRecord` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(filePath)`:
   1. Returns `undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
   2. Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L121-L131`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/version-check.ts:121-131` (offsets `4236..4626`, hash `f8fed87f4f8c`)

</details>

### `readWorkspaceCatalogVibestack` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
2. **If** `!fs.existsSync(wsFile)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `lines`: Calls `fs.readFileSync(wsFile, "utf8").split(/\r?\n/)`.
   2. Sets `inCatalog` to `false`.
   3. **Loops (for-of)** over `const raw of lines`:
      1. Stores as `line`: Calls `raw.replace(/\s+#.*$/, "")`.
      2. **If** `/^[^\s#]/.test(line)`:
         1. Mutates state: inCatalog = /^catalog:\s*$/.test(line).
         2. **[Opaque expression]** `continue;` (`version-check.ts:L143`).
      3. **If** `!inCatalog`:
         1. **[Opaque expression]** `continue;` (`version-check.ts:L145`).
      4. Stores as `match`: Calls `/^\s+["']?vibestack["']?:\s*["']?([^"'\s]+)["']?\s*$/.exec(line)`.
      5. **If** `match?.[1]`:
         1. Returns `match[1]`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L133-L153`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:133-153` (offsets `4628..5338`, hash `fe725e969004`)

</details>

### `readPackageVibestackSpecifier` (function)

- **Inputs:** `root: string`, `pkg: Record<string, unknown> | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!pkg`:
   1. Returns `undefined`.
2. **Loops (for-of)** over `const field of ["devDependencies", "dependencies"] as const`:
   1. Sets `group` to `pkg[field]`.
   2. **If** `group && typeof group === "object" && !Array.isArray(group)`:
      1. Sets `value` to `(group as Record<string, unknown>).vibestack`.
      2. **If** `typeof value === "string" && value.trim()`:
         1. Stores as `trimmed`: Calls `value.trim()`.
         2. **If** `trimmed === "catalog:"`:
            1. Returns `readWorkspaceCatalogVibestack(root) ?? trimmed`.
         3. Returns `trimmed`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L155-L169`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:155-169` (offsets `5340..5971`, hash `8906057f99c3`)

</details>

### `resolveInstalledVibestackVersion` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `pkgJsonPath`: Calls `path.join(root, "package.json")`.
2. Sets `candidates` to `[]`.
3. **If** `fs.existsSync(pkgJsonPath)`:
   1. **Runs protected scope** with failure handling:
      1. Calls `candidates.push(createRequire(pkgJsonPath).resolve("vibestack/package.json"))`.
      **On failure** (`any exception`): handles via `undefined`.
4. Calls `candidates.push(path.join(root, "node_modules", "vibestack", "package.json"))`.
5. **Loops (for-of)** over `const candidate of candidates`:
   1. Stores as `installed`: Calls `readJsonRecord(candidate)`.
   2. **If** `installed?.name === "vibestack" && typeof installed.version === "string" && par…`:
      1. Returns `parseSemver(installed.version)!.raw`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L171-L189`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:171-189` (offsets `5973..6692`, hash `070b89455072`)

</details>

### `readManifestVersion` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `manifest`: Calls `readJsonRecord(path.join(root, ".agents", ".vibestack-manifest.json"))`.
2. **If** `typeof manifest?.version === "string"`:
   1. Returns `parseSemver(manifest.version)?.raw`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L191-L197`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:191-197` (offsets `6694..6969`, hash `2dd143031f6a`)

</details>

### `detectProjectVibestack` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ProjectVibestackInfo`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `authoringPkg`: Calls `readJsonRecord(path.join(resolvedRoot, "packages", "vibestack", "package.json"))`.
3. **If** `authoringPkg?.name === "vibestack"`:
   1. Returns `{ mode: "authoring", isLocalLink: true, movingLatestUrl: false }`.
4. Stores as `rootPkg`: Calls `readJsonRecord(path.join(resolvedRoot, "package.json"))`.
5. Stores as `specifier`: Calls `readPackageVibestackSpecifier(resolvedRoot, rootPkg)`.
6. Sets `isLocalLink` to `typeof specifier === "string" && /^(?:file:|link:|workspace:)/i.test(specifier)`.
7. Stores as `movingLatestUrl`: Calls `isMovingLatestTarballUrl(specifier)`.
8. Stores as `installedVersion`: Calls `resolveInstalledVibestackVersion(resolvedRoot)`.
9. **If** `installedVersion`:
   1. Returns `{ mode: "installed", version: installedVersion, ...(specifier ? { specifier } : {}), isLo…`.
10. **If** `fs.existsSync(path.join(resolvedRoot, "vibestack", "spec.ts"))`:
   1. Stores as `config`: Calls `readJsonRecord(path.join(resolvedRoot, "vibestack.json"))`.
   2. Stores as `versionFile`: Calls `path.join(resolvedRoot, "vibestack", "VERSION")`.
   3. Sets `fileVersion` to `fs.existsSync(versionFile) ? parseSemver(fs.readFileSync(versionFile, "utf8"))?.raw…`.
   4. Sets `configVersion` to `typeof config?.vibestackVersion === "string" ? parseSemver(config.vibestackVersion)…`.
   5. Sets `rootVersion` to `rootPkg?.name === "vibestack" && typeof rootPkg.version === "string" ? parseSemver(…`.
   6. Sets `version` to `readManifestVersion(resolvedRoot) ?? configVersion ?? fileVersion ?? rootVersion`.
   7. Returns `{ mode: "vendored", ...(version ? { version } : {}), ...(specifier ? { specifier } : {}),…`.
11. Stores as `manifestVersion`: Calls `readManifestVersion(resolvedRoot)`.
12. **If** `manifestVersion`:
   1. Returns `{ mode: "installed", version: manifestVersion, ...(specifier ? { specifier } : {}), isLoc…`.
13. Returns `{ mode: "none", ...(specifier ? { specifier } : {}), isLocalLink, movingLatestUrl }`.

<details>
<summary>Details & Provenance (`version-check.ts:L199-L234`, status: explained)</summary>

- Raw return type: `ProjectVibestackInfo`
- Source span: `packages/vibestack/src/version-check.ts:199-234` (offsets `6971..9065`, hash `751a6d990bc7`)

</details>

### `defaultVersionCachePath` (exported function)

- **Inputs:** `env: Readonly<Record<string, string | undefined>>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `base` to `env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache")`.
2. Returns result of: Calls `path.join(base, "vibestack", "latest-release.json")`.

<details>
<summary>Details & Provenance (`version-check.ts:L236-L239`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/version-check.ts:236-239` (offsets `9067..9317`, hash `1e99a3c5b16c`)

</details>

### `readVersionCache` (exported function)

- **Inputs:** `cacheFile: string`
- **Contract (declared/inferred):** Returns `VersionCacheEntry | undefined`

**Execution sequence:**
1. Stores as `parsed`: Calls `readJsonRecord(cacheFile)`.
2. **If** `!parsed`:
   1. Returns `undefined`.
3. Sets `latest` to `typeof parsed.latest === "string" ? parseSemver(parsed.latest)?.raw : undefined`.
4. Sets `checkedAt` to `typeof parsed.checkedAt === "number" && Number.isFinite(parsed.checkedAt) ? parsed.…`.
5. Sets `failedAt` to `typeof parsed.failedAt === "number" && Number.isFinite(parsed.failedAt) ? parsed.fa…`.
6. **If** `!latest && checkedAt === undefined && failedAt === undefined`:
   1. Returns `undefined`.
7. Returns `{ ...(latest ? { latest } : {}), ...(checkedAt !== undefined ? { checkedAt } : {}), ...(f…`.

<details>
<summary>Details & Provenance (`version-check.ts:L241-L253`, status: explained)</summary>

- Raw return type: `VersionCacheEntry | undefined`
- Source span: `packages/vibestack/src/version-check.ts:241-253` (offsets `9319..10093`, hash `3ead7d648ae5`)

</details>

### `writeVersionCache` (exported function)

- **Inputs:** `cacheFile: string`, `entry: VersionCacheEntry`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(path.dirname(cacheFile), { recursive: true })`.
   2. Sets `temp` to ``${cacheFile}.${process.pid}.${Date.now()}.tmp``.
   3. Calls `fs.writeFileSync(temp, `${JSON.stringify(entry, null, 2)}\n`, "utf8")`.
   4. Calls `fs.renameSync(temp, cacheFile)`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L255-L264`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/version-check.ts:255-264` (offsets `10095..10517`, hash `33d643286d96`)

</details>

### `parseTagFromUrl` (function)

- **Inputs:** `url: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `tag` to `RELEASE_TAG_PATH_RE.exec(url)?.[1]`.
2. Returns `tag ? parseSemver(tag)?.raw : undefined`.

<details>
<summary>Details & Provenance (`version-check.ts:L266-L269`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:266-269` (offsets `10519..10680`, hash `9a4c9699d4d9`)

</details>

### `fetchLatestReleaseVersion` (exported function)

- **Inputs:** `timeoutMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `response`: Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "manual", signal: AbortSignal.tim…`.
2. Stores as `location`: Calls `response.headers.get("location")`.
3. **If** `location`:
   1. Stores as `fromHeader`: Calls `parseTagFromUrl(location)`.
   2. **If** `fromHeader`:
      1. Returns `fromHeader`.
4. Stores as `followed`: Awaits `fetch(LATEST_RELEASE_URL, { method: "HEAD", redirect: "follow", signal: AbortSignal.tim…`.
5. Stores as `fromUrl`: Calls `parseTagFromUrl(followed.url)`.
6. **If** `fromUrl`:
   1. Returns `fromUrl`.
7. **Throws** `new Error(`${LATEST_RELEASE_URL} led to ${followed.url || `status ${followed.st…`.

<details>
<summary>Details & Provenance (`version-check.ts:L271-L290`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/version-check.ts:271-290` (offsets `10682..11441`, hash `f4518e5bc515`)

</details>

### `refreshVersionCache` (exported function)

- **Inputs:** `cacheFile: string`, `timeoutMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `existing`: Calls `readVersionCache(cacheFile)`.
2. **Runs protected scope** with failure handling:
   1. Stores as `latest`: Awaits `fetchLatestReleaseVersion(timeoutMs)`.
   2. Calls `writeVersionCache(cacheFile, { latest, checkedAt: Date.now() })`.
   3. Returns `latest`.
   **On failure** (`any exception`):
      1. Calls `writeVersionCache(cacheFile, { ...(existing?.latest ? { latest: existing.latest } : {})…`.
      2. Returns `existing?.latest`.

<details>
<summary>Details & Provenance (`version-check.ts:L292-L309`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/version-check.ts:292-309` (offsets `11443..12073`, hash `c258223605b8`)

</details>

### `shouldSkipVersionCheck` (exported function)

- **Inputs:** `env: Readonly<Record<string, string | undefined>>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `env.VIBESTACK_SKIP_VERSION_CHECK === "1" || env.VIBESTACK_OFFLINE === "1"`:
   1. Returns `true`.
2. **If** `env.VIBESTACK_LATEST_VERSION`:
   1. Returns `false`.
3. Sets `inCi` to `env.CI === "true" || env.CI === "1" || env.GITHUB_ACTIONS === "true"`.
4. **If** `inCi && env.VIBESTACK_CHECK_VERSION !== "1"`:
   1. Returns `true`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`version-check.ts:L311-L317`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/version-check.ts:311-317` (offsets `12075..12500`, hash `2a700d42a47a`)

</details>

### `resolveLatestVersionSync` (exported function)

- **Inputs:** `options: ResolveLatestVersionOptions`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `env` to `options.env ?? process.env`.
2. **If** `shouldSkipVersionCheck(env)`:
   1. Returns `undefined`.
3. Sets `override` to `env.VIBESTACK_LATEST_VERSION`.
4. **If** `override`:
   1. Returns `parseSemver(override)?.raw`.
5. Sets `cacheFile` to `options.cacheFile ?? defaultVersionCachePath(env)`.
6. Sets `now` to `options.now ?? Date.now()`.
7. Stores as `cached`: Calls `readVersionCache(cacheFile)`.
8. **If** `cached?.latest && cached.checkedAt !== undefined && now - cached.checkedAt < PO…`:
   1. Returns `cached.latest`.
9. **If** `cached?.failedAt !== undefined && now - cached.failedAt < NEGATIVE_TTL_MS`:
   1. Returns `cached.latest`.
10. **If** `options.allowNetwork === false`:
   1. Returns `cached?.latest`.
11. **If** `cached?.latest`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `child`: Calls `spawn(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cacheFile, …`.
      2. Calls `child.unref()`.
      **On failure** (`any exception`): handles via `undefined`.
   2. Returns `cached.latest`.
12. **Runs protected scope** with failure handling:
   1. Calls `execFileSync(process.execPath, ["--input-type=module", "-e", REFRESH_PROBE_SCRIPT, cach…`.
   **On failure** (`any exception`):
      1. Calls `writeVersionCache(cacheFile, { failedAt: now })`.
      2. Returns `undefined`.
13. Returns `readVersionCache(cacheFile)?.latest`.

<details>
<summary>Details & Provenance (`version-check.ts:L352-L395`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/version-check.ts:352-395` (offsets `13747..15183`, hash `cc3c5ed2f711`)

</details>

### `formatVersionDiagnostic` (exported function)

- **Inputs:** `drift: Exclude<VersionDriftKind, "ok">`, `info: ProjectVibestackInfo`, `latest: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `current` to `info.version ?? "unknown"`.
2. **If** `drift === "moving-latest-url"`:
   1. Returns ``Vibestack ${current} is pinned via the moving \`releases/latest/download/vibestack.tgz\`…`.
3. **If** `drift === "minor-or-patch"`:
   1. **If** `info.mode === "vendored"`:
      1. Returns ``Vendored Vibestack ${current} is behind the latest release ${latest} (minor/point update…`.
   2. Returns ``Vibestack ${current} is behind the latest release ${latest} (minor/point update required…`.
4. Sets `curMajor` to `parseSemver(current)?.major ?? 0`.
5. Returns ``Vibestack ${current} is behind major release ${latest}. Review breaking changes at ${GIT…`.

<details>
<summary>Details & Provenance (`version-check.ts:L397-L414`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/version-check.ts:397-414` (offsets `15185..16536`, hash `f8e7ee950c9a`)

</details>
