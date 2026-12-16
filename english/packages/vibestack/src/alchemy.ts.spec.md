# alchemy.ts

*Source: [packages/vibestack/src/alchemy.ts](../../../../packages/vibestack/src/alchemy.ts) · TypeScript · rev `174dc109263f`*

## Types & Contracts

- **`StageTarget`** *(type)* — { readonly kind: "dev"; readonly stage: `dev_${string}`; readonly user: string; readonl… | { readonly kind: "test"; readonly stage: `test_${string}`; readonly user: string; reado… | { readonly kind: "preview"; readonly stage: `pr-${number}`; readonly pr: number } | { readonly kind: "staging"; readonly stage: "staging" } | { readonly kind: "production"; readonly stage: "production" } · [alchemy.ts:10–15](../../../../packages/vibestack/src/alchemy.ts#L10-L15)
- **`ResolveStageOptions`** *(interface)* — readonly `stage?: string`, readonly `mode?: "dev" | "test"`, readonly `cwd?: string`, readonly `env?: Readonly<Record<string, string | undefined>>` · [alchemy.ts:17–22](../../../../packages/vibestack/src/alchemy.ts#L17-L22)
- **`StageGuardInput`** *(interface)* — readonly `resourceIds?: Readonly<Record<string, string | undefined>>`, readonly `domains?: readonly string[]`, readonly `productionIds?: readonly string[]`, readonly `productionDomains?: readonly string[]`, readonly `allowProduction?: boolean`, readonly `requireProductionOptIn?: boolean` · [alchemy.ts:24–31](../../../../packages/vibestack/src/alchemy.ts#L24-L31)
- **`StageGuardError`** *(class)* — extends Error · [alchemy.ts:33–43](../../../../packages/vibestack/src/alchemy.ts#L33-L43)
- **`HashedAssetDirectory`** *(interface)* — readonly `directory: string`, readonly `path: string`, readonly `hash: string`, readonly `fileCount: number`, readonly `totalBytes: number` · [alchemy.ts:45–51](../../../../packages/vibestack/src/alchemy.ts#L45-L51)
- **`EndpointCheck`** *(interface)* — readonly `path: string`, readonly `method?: "GET" | "HEAD" | "POST"`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: string`, readonly `redirect?: RequestRedirect`, readonly `timeoutMs?: number`, readonly `expectedStatus?: number | readonly number[]`, readonly `expectedHeaders?: Readonly<Record<string, string | RegExp>>`, readonly `bodyIncludes?: readonly string[]`, readonly `expectJson?: (parsed: unknown) => boolean | string`, readonly `expectedCommitSha?: string` · [alchemy.ts:53–65](../../../../packages/vibestack/src/alchemy.ts#L53-L65)
- **`HyperdriveRefOptions`** *(interface)* — readonly `id: string`, readonly `hyperdriveId: string`, readonly `accountId?: string`, readonly `dev?: TDev`, readonly `asOutput: <T>(value: T) => unknown`, readonly `isConnectionLookup: (value: unknown) => value is TResult` · [alchemy.ts:67–74](../../../../packages/vibestack/src/alchemy.ts#L67-L74)
- **`VerifyDeploymentOptions`** *(interface)* — readonly `maxAttempts?: number`, readonly `initialDelayMs?: number`, readonly `maxDelayMs?: number`, readonly `timeoutMs?: number`, readonly `commitSha?: string`, readonly `assetHash?: string`, readonly `throwOnFailure?: boolean`, readonly `fetch?: typeof globalThis.fetch`, readonly `sleep?: (ms: number) => Promise<void>` · [alchemy.ts:76–86](../../../../packages/vibestack/src/alchemy.ts#L76-L86)
- **`EndpointProbeResult`** *(interface)* — readonly `url: string`, readonly `method: string`, readonly `ok: boolean`, readonly `status: number`, readonly `attempts: number`, readonly `durationMs: number`, readonly `error?: string` · [alchemy.ts:88–96](../../../../packages/vibestack/src/alchemy.ts#L88-L96)
- **`DeploymentReceipt`** *(interface)* — readonly `ok: boolean`, readonly `baseUrl: string`, readonly `verifiedAt: string`, readonly `commitSha?: string`, readonly `assetHash?: string`, readonly `probes: readonly EndpointProbeResult[]` · [alchemy.ts:98–105](../../../../packages/vibestack/src/alchemy.ts#L98-L105)
- **`DeploymentVerificationError`** *(class)* — extends Error · [alchemy.ts:107–118](../../../../packages/vibestack/src/alchemy.ts#L107-L118)
- **`BucketWriteCondition`** *(type)* — { readonly ifAbsent: true } | { readonly ifVersion: string } · [alchemy.ts:120–122](../../../../packages/vibestack/src/alchemy.ts#L120-L122)
- **`BucketReadResult`** *(interface)* — readonly `text: string`, readonly `version: string` · [alchemy.ts:124–127](../../../../packages/vibestack/src/alchemy.ts#L124-L127)
- **`R2BucketClient`** *(interface)* — readonly `listKeys: (prefix: string) => Promise<readonly string[]>`, readonly `listChildren: (prefix: string) => Promise<readonly string[]>`, readonly `read: (key: string) => Promise<BucketReadResult | undefined>`, readonly `write: (key: string, body: string, condition?: BucketWriteCondition) => Promis…`, readonly `delete: (key: string, ifVersion?: string) => Promise<void>`, readonly `deleteMany: (keys: readonly string[]) => Promise<void>` · [alchemy.ts:129–136](../../../../packages/vibestack/src/alchemy.ts#L129-L136)
- **`R2BucketConfig`** *(type)* — { readonly kind: "s3"; readonly accountId: string; readonly bucket: string; readonly ac… | { readonly kind: "api"; readonly accountId: string; readonly bucket: string; readonly a… · [alchemy.ts:138–159](../../../../packages/vibestack/src/alchemy.ts#L138-L159)
- **`WorkerOnlyProvidersOptions`** *(interface)* — readonly `from?: string | URL`, readonly `localOnly?: boolean`, readonly `includeCommands?: boolean` · [alchemy.ts:161–165](../../../../packages/vibestack/src/alchemy.ts#L161-L165)
- **`ResolveAlchemyStateOptions`** *(interface)* — readonly `from?: string | URL`, readonly `env?: Readonly<Record<string, string | undefined>>`, readonly `defaultPrefix?: string` · [alchemy.ts:167–171](../../../../packages/vibestack/src/alchemy.ts#L167-L171)
- **`R2RequestError`** *(class)* — extends Error · [alchemy.ts:173–181](../../../../packages/vibestack/src/alchemy.ts#L173-L181)
- **`BucketErrorInput`** *(interface)* — readonly `message: string`, readonly `cause?: Error`, readonly `status?: number` · [alchemy.ts:183–187](../../../../packages/vibestack/src/alchemy.ts#L183-L187)
- **`BucketEffectAdapter`** *(interface)* — readonly `tryPromise: <A>(options: { readonly try: () => Promise<A>; readonly catch: (cause: …`, readonly `makeError: (input: BucketErrorInput) => E` · [alchemy.ts:189–195](../../../../packages/vibestack/src/alchemy.ts#L189-L195)
- **`AlchemyBucketObjects`** *(interface)* — readonly `listKeys: (prefix: string) => Effect<readonly string[], E>`, readonly `listChildren: (prefix: string) => Effect<readonly string[], E>`, readonly `read: (key: string) => Effect<BucketReadResult | undefined, E>`, readonly `write: (key: string, body: string, condition?: BucketWriteCondition) => Effect…`, readonly `delete: (key: string, ifVersion?: string) => Effect<void, E>`, readonly `deleteMany: (keys: readonly string[]) => Effect<void, E>` · [alchemy.ts:197–204](../../../../packages/vibestack/src/alchemy.ts#L197-L204)
- **`R2Transport`** *(interface)* — readonly `label: string`, readonly `list: (prefix: string, delimiter?: string) => Promise<{ readonly keys: string…`, readonly `sendObject: (options: { readonly method: "GET" | "PUT" | "DELETE"; readonly key: st…`, readonly `deleteBatch?: (keys: readonly string[]) => Promise<boolean>` · [alchemy.ts:734–745](../../../../packages/vibestack/src/alchemy.ts#L734-L745)
- **`BoundedJsonResult`** *(type)* — { readonly ok: true; readonly value: T } | { readonly ok: false; readonly status: 400 | 413; readonly error: string } · [alchemy.ts:1223–1225](../../../../packages/vibestack/src/alchemy.ts#L1223-L1225)

## Behavior

### `sanitizeSlug(raw, fallback, maxLen?)`

*Takes `raw` (`string`), `fallback` (`string`), and optional `maxLen` (`number`); returns `string`.*

Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9-]+/g, "-") .replace(/-+/g, "-") .replace(…` (as `cleaned`), then returns `cleaned.length > 0 ? cleaned : fallback`.

*Source: [alchemy.ts:211–221](../../../../packages/vibestack/src/alchemy.ts#L211-L221)*

### `resolveUserSlug(env)`

*Takes `env` (`Readonly<Record<string, string | undefined>>`); returns `string`.*

Sets `raw` to `env.USER ?? env.USERNAME ?? (() => { try { return os.userInfo().username; } catch {…`, then returns the result of `sanitizeSlug(raw, "dev", 20)`.

*Source: [alchemy.ts:223–232](../../../../packages/vibestack/src/alchemy.ts#L223-L232)*

### `resolveWorktreeSlug(cwd)`

*Takes `cwd` (`string`); returns `string`.*

- Calls `path.resolve(cwd)` (as `dir`).
- **For ; ; :**
  - If `fs.existsSync(path.join(dir, ".git"))`, returns the result of `sanitizeSlug(path.basename(dir), "repo", 24)`.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, exits the loop.
  - Updates `dir = parent`.
- Returns the result of `sanitizeSlug(path.basename(path.resolve(cwd)), "repo", 24)`.

*Source: [alchemy.ts:234–245](../../../../packages/vibestack/src/alchemy.ts#L234-L245)*

### `parseExplicitStage(raw, defaultUser, defaultWorktree)`

*Takes `raw` (`string`), `defaultUser` (`string`), and `defaultWorktree` (`string`); returns `StageTarget`.*

- Calls `raw.trim().toLowerCase()` (as `trimmed`).
- Returns `{ kind: "production", stage: "production" }` if `trimmed` is "prod" or `trimmed` is "production".
- Returns `{ kind: "staging", stage: "staging" }` if `trimmed` is "staging".
- Calls `/^pr-(\d+)$/.exec(trimmed)` (as `prMatch`).
- **If** `prMatch`:
  - Calls `Number(prMatch[1])` (as `pr`).
  - Returns `{ kind: "preview", stage: `pr-${pr}`, pr }` if `Number.isSafeInteger(pr)` and `pr` exceeds `0`.
- **If** `trimmed` starts with `"test_"`:
  - Calls `trimmed.slice("test_".length)` (as `rest`).
  - Calls `rest.split("_")` (as `[userPart = defaultUser, ...wtParts]`).
  - Calls `sanitizeSlug(userPart, defaultUser, 20)` (as `user`).
  - Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)` (as `worktree`).
  - Returns `{ kind: "test", stage: `test_${user}_${worktree}`, user, worktree }`.
- **If** `trimmed` starts with `"dev_"`:
  - Calls `trimmed.slice("dev_".length)` (as `rest`).
  - Calls `rest.split("_")` (as `[userPart = defaultUser, ...wtParts]`).
  - Calls `sanitizeSlug(userPart, defaultUser, 20)` (as `user`).
  - Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)` (as `worktree`).
  - Returns `{ kind: "dev", stage: `dev_${user}_${worktree}`, user, worktree }`.
- Calls `sanitizeSlug(trimmed, defaultWorktree, 32)` (as `slug`).
- Returns `{ kind: "dev", stage: `dev_${defaultUser}_${slug}`, user: defaultUser, worktree: slug }`.

*Source: [alchemy.ts:247–278](../../../../packages/vibestack/src/alchemy.ts#L247-L278)*

### `resolveStage(options?)`

*Takes optional `options` (`ResolveStageOptions`); returns `StageTarget`.*

- Sets `env` to `options.env ?? process.env`.
- Sets `cwd` to `options.cwd ?? process.cwd()`.
- Calls `resolveUserSlug(env)` (as `user`).
- Calls `resolveWorktreeSlug(cwd)` (as `worktree`).
- Sets `explicit` to `options.stage ?? (options.mode === "test" ? env.ALCHEMY_TEST_STAGE : env.ALCHEMY_ST…`.
- If `explicit` and `explicit.trim().length` exceeds `0`, returns the result of `parseExplicitStage(explicit, user, worktree)`.
- Returns `{ kind: "test", stage: `test_${user}_${worktree}`, user, worktree }` if `options.mode` is "test".
- **If** `env.GITHUB_EVENT_NAME` is "pull_request":
  - Sets `prRaw` to `env.PR_NUMBER ?? env.GITHUB_REF?.match(/^refs\/pull\/(\d+)\//)?.[1]`.
  - Sets `pr` to `Number(prRaw)` when `prRaw`, otherwise `NaN`.
  - Returns `{ kind: "preview", stage: `pr-${pr}`, pr }` if `Number.isSafeInteger(pr)` and `pr` exceeds `0`.
- Returns `{ kind: "dev", stage: `dev_${user}_${worktree}`, user, worktree }`.

*Source: [alchemy.ts:280–300](../../../../packages/vibestack/src/alchemy.ts#L280-L300)*

### `normalizeHost(raw)`

*Takes `raw` (`string`); returns `string`.*

- Calls `raw.trim().toLowerCase()` (as `trimmed`).
- Returns `""` if `trimmed` is missing or false.
- **Tries the following:**
  - Sets `parsed` to `new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)`.
  - Returns the result of `parsed.hostname.replace(/\.+$/, "")`.
  **On failure:**
    - Returns the result of `trimmed .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "") .replace(/\/.*$/, "") .replace(/:\d+$/…`.

*Source: [alchemy.ts:302–315](../../../../packages/vibestack/src/alchemy.ts#L302-L315)*

### `matchesProductionDomain(candidate, forbidden)`

*Takes `candidate` (`string`) and `forbidden` (`ReadonlySet<string>`); returns `boolean`.*

- Returns `true` if `forbidden` already contains `candidate`.
- **For each `pattern` in `forbidden`:**
  - **If** `pattern` starts with `"*."`:
    - Calls `pattern.slice(1)` (as `suffix`).
    - Returns `true` if `candidate` ends with `suffix` and `candidate.length` exceeds `suffix.length`.
- Returns `false`.

*Source: [alchemy.ts:317–326](../../../../packages/vibestack/src/alchemy.ts#L317-L326)*

### `assertStageGuard(target, input)`

*Takes `target` (`StageTarget`) and `input` (`StageGuardInput`).*

- Sets `violations` to `[]`.
- **If** `target.kind` is "production":
  - If `input.allowProduction` is `false` or `input.requireProductionOptIn` and `input.allowProduction` is not `true`, appends `"production deploy requires explicit allowProduction opt-in"` to `violations`.
- **Otherwise:**
  - Sets `forbiddenIds` to `new Set((input.productionIds ?? []).map((id) => id.trim()).filter(Boolean))`.
  - **For each `[name, value]` in `Object.entries(input.resourceIds ?? {})`:**
    - If `value` and `forbiddenIds.has(value.trim())`, appends ``non-production stage "${target.stage}" references producti…` to `violations`.
  - Sets `forbiddenDomains` to `new Set((input.productionDomains ?? []).map(normalizeHost).filter(Boolean))`.
  - **For each `domain` in `input.domains ?? []`:**
    - Calls `normalizeHost(domain)` (as `normalized`).
    - If `normalized` and `matchesProductionDomain(normalized, forbiddenDomains)`, appends ``non-production stage "${target.stage}" binds production do…` to `violations`.
- Throws `StageGuardError` (`target.stage, violations`) if `violations` is non-empty.

*Source: [alchemy.ts:328–352](../../../../packages/vibestack/src/alchemy.ts#L328-L352)*

### `compareCodePoints(a, b)`

*Takes `a` (`string`) and `b` (`string`); returns `number`.*

Returns `a < b ? -1 : a > b ? 1 : 0`.

*Source: [alchemy.ts:354–356](../../../../packages/vibestack/src/alchemy.ts#L354-L356)*

### `collectAssetFiles(rootDir, relDir?, out?)`

*Takes `rootDir` (`string`), optional `relDir` (`string`), and optional `out` (`string[]`); returns `string[]`.*

- Sets `current` to `path.join(rootDir, relDir)` when `relDir`, otherwise `rootDir`.
- Calls `fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => compareCodePoints(a.nam…` (as `entries`).
- **For each `entry` in `entries`:**
  - If `entry.name` is ".DS_Store", skips to the next iteration.
  - Sets `rel` to ``${relDir}/${entry.name}`` when `relDir`, otherwise `entry.name`.
  - **If** `entry.isDirectory()`:
    - If `ASSET_SKIP_DIRS` already contains `entry.name`, skips to the next iteration.
    - Calls `collectAssetFiles(rootDir, rel, out)`.
  - **Otherwise:**
    - If `entry.isFile()`, appends `rel` to `out`.
- Returns `out`.

*Source: [alchemy.ts:358–372](../../../../packages/vibestack/src/alchemy.ts#L358-L372)*

### `hashAssetDirectory(dir)`

*Takes `dir` (`string`); returns `HashedAssetDirectory`.*

- Calls `path.resolve(dir)` (as `absDir`).
- Throws `Error` if `!fs.existsSync(absDir)` or `!fs.statSync(absDir).isDirectory()`.
- Calls `collectAssetFiles(absDir)` (as `files`).
- Throws `Error` (``Asset directory is empty: ${absDir}``) if `files` is empty.
- Calls `createHash("sha256")` (as `hasher`).
- Calls `Buffer.allocUnsafe(ASSET_HASH_CHUNK_BYTES)` (as `chunk`).
- Sets `totalBytes` to `0`.
- **For each `rel` in `files`:**
  - Calls `fs.openSync(path.join(absDir, rel), "r")` (as `fd`).
  - **Runs with guaranteed cleanup:**
    - Sets `size` to `fs.fstatSync(fd).size`.
    - Updates `totalBytes += size`.
    - Calls `hasher.update(`${rel}\0${String(size)}\0`)`.
    - **For ; ; :**
      - Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, null)` (as `read`).
      - If `read` is `0`, exits the loop.
      - Calls `hasher.update(read === chunk.byteLength ? chunk : chunk.subarray(0, read))`.
    - Calls `hasher.update("\0")`.
    **Always afterwards:** calls `fs.closeSync(fd)`.
- Calls `hasher.digest("hex")` (as `hash`).
- Returns `{ directory: absDir, path: absDir, hash, fileCount: files.length, totalBytes }`.

*Source: [alchemy.ts:374–404](../../../../packages/vibestack/src/alchemy.ts#L374-L404)*

### `resolveProbeUrl(baseUrl, targetPath)`

*Takes `baseUrl` (`string`) and `targetPath` (`string`); returns `string`.*

Returns `targetPath` if `/^https?:\/\//i.test(targetPath)`, sets `normalizedBase` to `baseUrl` when `baseUrl` ends with `"/"`, otherwise ``${baseUrl}/``, sets `normalizedPath` to `targetPath.slice(1)` when `targetPath` starts with `"/"`, otherwise `targetPath`, and returns the result of `new URL(normalizedPath, normalizedBase).toString()`.

*Source: [alchemy.ts:406–411](../../../../packages/vibestack/src/alchemy.ts#L406-L411)*

### `matchesStatus(status, expected)`

*Takes `status` (`number`) and `expected` (`number | readonly number[] | undefined`); returns `boolean`.*

Returns `status === 200` if `expected` is missing, then returns `typeof expected === "number" ? status === expected : expected.includes(status)`.

*Source: [alchemy.ts:413–416](../../../../packages/vibestack/src/alchemy.ts#L413-L416)*

### `extractCommitSha(headers, parsedJson)`

*Takes `headers` (`Headers`) and `parsedJson`; returns `string | undefined`.*

- Sets `headerSha` to `headers.get("x-commit-sha") ?? headers.get("x-git-sha")`.
- If `headerSha` and `headerSha.trim().length` exceeds `0`, returns the result of `headerSha.trim()`.
- **If** `parsedJson` is an object and `parsedJson` is not null and `!Array.isArray(parsedJson)`:
  - Sets `record` to `parsedJson`.
  - **For each `key` in `["commitSha", "commit", "sha"]`:**
    - Sets `value` to `record[key]`.
    - If `value` is a string and `value.trim().length` exceeds `0`, returns the result of `value.trim()`.
- Returns `undefined`.

*Source: [alchemy.ts:418–429](../../../../packages/vibestack/src/alchemy.ts#L418-L429)*

### `validateProbeResponse(check, status, headers, bodyText, defaultCommitSha)`

*Takes `check` (`EndpointCheck`), `status` (`number`), `headers` (`Headers`), `bodyText` (`string`), and `defaultCommitSha` (`string | undefined`); returns `string | undefined`.*

- Returns ``expected HTTP ${String(check.expectedStatus ?? 200)}, got ${String(status)}`` if `!matchesStatus(status, check.expectedStatus)`.
- **For each `[name, expected]` in `Object.entries(check.expectedHeaders ?? {})`:**
  - Calls `headers.get(name)` (as `actual`).
  - Returns ``missing expected header "${name}"`` if `actual` is null.
  - Returns ``header "${name}" value "${actual}" did not match ${String(expected)}`` if `typeof expected === "string" ? !actual.includes(expected) : !expected.test(actual)`.
- **For each `needle` in `check.bodyIncludes ?? []`:**
  - Returns ``response body did not contain "${needle}"`` if `!bodyText.includes(needle)`.
- Sets `expectedSha` to `check.expectedCommitSha ?? (check.expectJson ? defaultCommitSha : undefined)`.
- Sets `parsedJson` to `undefined`.
- Sets `needsJson` to `check.expectJson !== undefined || (expectedSha !== undefined && headers.get("conten…`.
- **If** `needsJson`:
  - Tries to updates `parsedJson = JSON.parse(bodyText) as unknown`; if that fails, returns ``response body is not valid JSON: ${error instanceof Error ? error.message : String(error…`.
- **If** `check.expectJson`:
  - Calls `check.expectJson(parsedJson)` (as `verdict`).
  - Returns `typeof verdict === "string" ? verdict : "JSON predicate returned false"` if `verdict` is not `true`.
- **If** `expectedSha`:
  - Calls `extractCommitSha(headers, parsedJson)` (as `actualSha`).
  - Calls `Boolean( actualSha && (actualSha.startsWith(expectedSha) || (actualSha.length >= 7 && e…` (as `shaMatches`).
  - Returns ``expected commit SHA "${expectedSha}", got "${actualSha ?? "none"}"`` if `shaMatches` is missing or false.
- Returns `undefined`.

*Source: [alchemy.ts:431–480](../../../../packages/vibestack/src/alchemy.ts#L431-L480)*

### `defaultSleep(ms)`

*Takes `ms` (`number`).*

Returns `new Promise((resolve) => { globalThis.setTimeout(resolve, ms); })`.

*Source: [alchemy.ts:482–486](../../../../packages/vibestack/src/alchemy.ts#L482-L486)*

### `probeOnce(url, check, fetchFn, timeoutMs, defaultCommitSha)`

*Takes `url` (`string`), `check` (`EndpointCheck`), `fetchFn` (`typeof globalThis.fetch`), `timeoutMs` (`number`), and `defaultCommitSha` (`string | undefined`); asynchronously returns `Promise<{ readonly ok: boolean; readonly status: number; readonly retryable: boolean; readonly error?: string; }>`.*

- Sets `method` to `check.method ?? "GET"`.
- Calls `Math.max(100, check.timeoutMs ?? timeoutMs)` (as `effectiveTimeoutMs`).
- **Tries the following:**
  - Awaits `fetchFn(url, { method, headers: check.headers, body: check.body, ...(check.redirect !==…` (as `response`).
  - Sets `bodyText` to `""`.
  - **If** `method` is "HEAD":
    - Awaits `cancelBody(response)`.
  - **Otherwise:**
    - Updates `bodyText = await response.text()`.
  - Calls `validateProbeResponse(check, response.status, response.headers, bodyText, defaultCommit…` (as `mismatch`).
  - Returns `{ ok: true, status: response.status, retryable: false }` if `mismatch` is missing or false.
  - Sets `retryable` to `(RETRYABLE_STATUSES.has(response.status) && !matchesStatus(response.status, check.e…`.
  - Returns `{ ok: false, status: response.status, retryable, error: mismatch }`.
  **If `error (error)` occurs:**
    - Returns `{ ok: false, status: 0, retryable: true, error: error instanceof Error ? error.message : …`.

*Source: [alchemy.ts:488–525](../../../../packages/vibestack/src/alchemy.ts#L488-L525)*

### `verifyDeploymentEndpoints(baseUrl, endpoints, options?)`

*Takes `baseUrl` (`string`), `endpoints` (`readonly EndpointCheck[]`), and optional `options` (`VerifyDeploymentOptions`); asynchronously returns `Promise<DeploymentReceipt>`.*

- Sets `fetchFn` to `options.fetch ?? globalThis.fetch`.
- Sets `sleepFn` to `options.sleep ?? defaultSleep`.
- Calls `Math.max(1, options.maxAttempts ?? 6)` (as `maxAttempts`).
- Calls `Math.max(0, options.initialDelayMs ?? 500)` (as `initialDelayMs`).
- Calls `Math.max(initialDelayMs, options.maxDelayMs ?? 8_000)` (as `maxDelayMs`).
- Calls `Math.max(100, options.timeoutMs ?? 10_000)` (as `timeoutMs`).
- Runs `endpoints.map(async (check): Promise<EndpointProbeResult> =…` concurrently (as `probes`).
- Sets `receipt` to `{ ok: probes.every((probe) => probe.ok), baseUrl, verifiedAt: new Date().toISOStrin…`.
- Throws `DeploymentVerificationError` (`receipt`) if `receipt.ok` is missing or false and `options.throwOnFailure` is not `false`.
- Returns `receipt`.

*Source: [alchemy.ts:527–587](../../../../packages/vibestack/src/alchemy.ts#L527-L587)*

### `sha256Hex(value)`

*Takes `value` (`string | Uint8Array`); returns `string`.*

Returns the result of `createHash("sha256").update(value).digest("hex")`.

*Source: [alchemy.ts:589–591](../../../../packages/vibestack/src/alchemy.ts#L589-L591)*

### `hmacSha256(key, value)`

*Takes `key` (`string | Uint8Array`) and `value` (`string`); returns `Buffer`.*

Returns the result of `createHmac("sha256", key).update(value).digest()`.

*Source: [alchemy.ts:593–595](../../../../packages/vibestack/src/alchemy.ts#L593-L595)*

### `encodeRfc3986(value)`

*Takes `value` (`string`); returns `string`.*

Returns the result of `encodeURIComponent(value).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16)…`.

*Source: [alchemy.ts:597–599](../../../../packages/vibestack/src/alchemy.ts#L597-L599)*

### `encodeS3Path(bucket, key?)`

*Takes `bucket` (`string`) and optional `key` (`string`); returns `string`.*

Calls `encodeRfc3986(bucket)` (as `encodedBucket`), returns ``/${encodedBucket}`` if `key` is missing or false, and returns ``/${encodedBucket}/${key.split("/").map(encodeRfc3986).join("/")}``.

*Source: [alchemy.ts:601–605](../../../../packages/vibestack/src/alchemy.ts#L601-L605)*

### `canonicalQueryString(params)`

*Takes `params` (`readonly [string, string][]`); returns `string`.*

Returns the result of `params .map(([key, val]): [string, string] => [encodeRfc3986(key), encodeRfc3986(val)])…`.

*Source: [alchemy.ts:607–613](../../../../packages/vibestack/src/alchemy.ts#L607-L613)*

### `decodeXmlEntities(raw)`

*Takes `raw` (`string`); returns `string`.*

Returns the result of `raw.replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|(lt|gt|quot|apos|amp));/g, (full, hex?: string…`.

*Source: [alchemy.ts:615–631](../../../../packages/vibestack/src/alchemy.ts#L615-L631)*

### `xmlTagPattern(tag)`

*Takes `tag` (`string`); returns `RegExp`.*

- Calls `xmlTagPatternCache.get(tag)` (as `pattern`).
- **If** `pattern` is missing or false:
  - Updates `pattern = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g")`.
  - Saves `tag` in `xmlTagPatternCache`.
- Updates `pattern.lastIndex = 0`.
- Returns `pattern`.

*Source: [alchemy.ts:634–642](../../../../packages/vibestack/src/alchemy.ts#L634-L642)*

### `escapeXml(value)`

*Takes `value` (`string`); returns `string`.*

Returns the result of `value .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repl…`.

*Source: [alchemy.ts:644–651](../../../../packages/vibestack/src/alchemy.ts#L644-L651)*

### `extractXmlTagValues(xml, tag)`

*Takes `xml` (`string`) and `tag` (`string`); returns `string[]`.*

- Sets `matches` to `[]`.
- **For each `match` in `xml.matchAll(xmlTagPattern(tag))`:**
  - If `match[1]` is not `undefined`, appends `decodeXmlEntities(match[1])` to `matches`.
- Returns `matches`.

*Source: [alchemy.ts:653–659](../../../../packages/vibestack/src/alchemy.ts#L653-L659)*

### `extractXmlBlocks(xml, tag)`

*Takes `xml` (`string`) and `tag` (`string`); returns `string[]`.*

- Sets `blocks` to `[]`.
- **For each `match` in `xml.matchAll(xmlTagPattern(tag))`:**
  - If `match[1]` is not `undefined`, appends `match[1]` to `blocks`.
- Returns `blocks`.

*Source: [alchemy.ts:661–667](../../../../packages/vibestack/src/alchemy.ts#L661-L667)*

### `sigV4SigningKey(secretAccessKey, dateStamp, region, service)`

*Takes `secretAccessKey` (`string`), `dateStamp` (`string`), `region` (`string`), and `service` (`string`); returns `Buffer`.*

- Sets `cacheKey` to ``${dateStamp}\0${region}\0${service}\0${secretAccessKey}``.
- Calls `sigV4KeyCache.get(cacheKey)` (as `cached`).
- Returns `cached` if `cached`.
- Calls `hmacSha256(`AWS4${secretAccessKey}`, dateStamp)` (as `kDate`).
- Calls `hmacSha256(kDate, region)` (as `kRegion`).
- Calls `hmacSha256(kRegion, service)` (as `kService`).
- Calls `hmacSha256(kService, "aws4_request")` (as `kSigning`).
- **If** `sigV4KeyCache.size` is at least `32`:
  - Sets `oldest` to `sigV4KeyCache.keys().next().value`.
  - If `oldest` is present, removes `oldest` from `sigV4KeyCache`.
- Saves `cacheKey` in `sigV4KeyCache`.
- Returns `kSigning`.

*Source: [alchemy.ts:670–684](../../../../packages/vibestack/src/alchemy.ts#L670-L684)*

### `formatAmzDate(now)`

*Takes `now` (`Date`); returns `{ readonly amzDate: string; readonly dateStamp: string; }`.*

Calls `now.toISOString().replace(/[:-]|\.\d{3}/g, "")` (as `iso`), then returns `{ amzDate: iso, dateStamp: iso.slice(0, 8) }`.

*Source: [alchemy.ts:686–689](../../../../packages/vibestack/src/alchemy.ts#L686-L689)*

### `signS3Request(options)`

*Takes `options` (`{ readonly method: string; readonly host: string; readonly …`); returns `Record<string, string>`.*

- Calls `formatAmzDate(options.now ?? new Date())` (as `{ amzDate, dateStamp }`).
- Sets `region` to `"auto"`.
- Sets `service` to `"s3"`.
- Sets `allHeaders` to `{ host: options.host, "x-amz-content-sha256": options.payloadHash, "x-amz-date": am…`.
- **For each `[key, value]` in `Object.entries(options.extraHeaders ?? {})`:**
  - Updates `allHeaders[key.toLowerCase()] = value.trim().replace(/[ \t]+/g, " ")`.
- Calls `Object.keys(allHeaders).sort()` (as `sortedNames`).
- Calls `sortedNames.map((name) => `${name}:${allHeaders[name]}\n`).join("")` (as `canonicalHeaders`).
- Calls `sortedNames.join(";")` (as `signedHeaders`).
- Calls `[ options.method, options.canonicalUri, options.query, canonicalHeaders, signedHeaders,…` (as `canonicalRequest`).
- Sets `credentialScope` to ``${dateStamp}/${region}/${service}/aws4_request``.
- Calls `["AWS4-HMAC-SHA256", amzDate, credentialScope, sha256Hex(canonicalRequest)].join("\n")` (as `stringToSign`).
- Calls `sigV4SigningKey(options.secretAccessKey, dateStamp, region, service)` (as `kSigning`).
- Calls `createHmac("sha256", kSigning).update(stringToSign).digest("hex")` (as `signature`).
- Returns `{ ...allHeaders, authorization: `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${cre…`.

*Source: [alchemy.ts:691–732](../../../../packages/vibestack/src/alchemy.ts#L691-L732)*

### `cancelBody(response)`

*Takes `response` (`Response`).*

- Tries to await `response.body?.cancel()`; if that fails, returns.

*Source: [alchemy.ts:747–753](../../../../packages/vibestack/src/alchemy.ts#L747-L753)*

### `runWithConcurrency(items, limit, work)`

*Takes `items` (`readonly T[]`), `limit` (`number`), and `work` (`(item: T) => Promise<void>`).*

Sets `next` to `0`, sets `worker` to `async () => { while (next < items.length) { const index = next++; await work(items[…`, and runs `Array.from({ length: Math.min(limit, items.length) }, worke…` concurrently.

*Source: [alchemy.ts:755–764](../../../../packages/vibestack/src/alchemy.ts#L755-L764)*

### `buildR2BucketClient(transport)`

*Takes `transport` (`R2Transport`); returns `R2BucketClient`.*

- **`listKeys(prefix)`** — Returns `(await transport.list(prefix)).keys`.
- **`listChildren(prefix)`:**
  - Sets `normalized` to ``${prefix}/`` when `prefix` is non-empty and `prefix` does not end with `"/"`, otherwise `prefix`.
  - Awaits `transport.list(normalized, "/")` (as `{ children }`).
  - Returns the result of `children.map((entry) => entry.slice(normalized.length).replace(/\/$/, "")).filter(Boole…`.
- **`read(key)`:**
  - Awaits `transport.sendObject({ method: "GET", key })` (as `response`).
  - **If** `response.status` is `404`:
    - Awaits `cancelBody(response)`.
    - Returns `undefined`.
  - **If** `response.ok` is missing or false:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `response.text()` (as `text`).
  - Returns `{ text, version: response.headers.get("etag") ?? sha256Hex(text) }`.
- **`write(key, body, condition)`:**
  - Sets `headers` to `{ "content-type": "application/json; charset=utf-8" }`.
  - Calls `Boolean(condition && "ifAbsent" in condition)` (as `isCreateOnly`).
  - **If** `isCreateOnly`:
    - Updates `headers["if-none-match"] = "*"`.
  - **Otherwise:**
    - If `condition` and `"ifVersion" in condition`, updates `headers["if-match"] = condition.ifVersion`.
  - Awaits `transport.sendObject({ method: "PUT", key, body, headers, retryNetworkErrors: !isCreate…` (as `response`).
  - **If** `condition` and `response.status` is `412` or `response.status` is `409`:
    - Awaits `cancelBody(response)`.
    - Returns `undefined`.
  - **If** `response.ok` is missing or false:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `cancelBody(response)`.
  - Returns `response.headers.get("etag") ?? sha256Hex(body)`.
- **`delete(key, ifVersion)`:**
  - Sets `headers` to `{ "if-match": ifVersion }` when `ifVersion`, otherwise `undefined`.
  - Awaits `transport.sendObject({ method: "DELETE", key, headers })` (as `response`).
  - **If** `response.status` is `404` or `ifVersion` and `response.status` is `412` or `response.status` is `409`:
    - Awaits `cancelBody(response)`.
    - Returns.
  - **If** `response.ok` is missing or false:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `cancelBody(response)`.
- **`deleteMany(keys)`:**
  - Returns if `keys.length` is missing or false.
  - **If** `transport.deleteBatch`:
    - Sets `chunks` to `[]`.
    - **For let i = 0; i < keys.length; i += 1000:**
      - Appends `keys.slice(i, i + 1000)` to `chunks`.
    - Awaits `transport.deleteBatch(chunks[0]!)` (as `firstHandled`).
    - **If** `firstHandled` is missing or false:
      - Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.
      - Returns.
    - If `chunks.length` exceeds `1`, awaits `runWithConcurrency(chunks.slice(1), 4, async (chunk) => { const handled = await transpo…`.
  - **Otherwise:**
    - Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.

*Source: [alchemy.ts:766–840](../../../../packages/vibestack/src/alchemy.ts#L766-L840)*

### `fetchWithR2Retry(send, maxRetries, retryNetworkErrors?)`

*Takes `send` (`() => Promise<Response>`), `maxRetries` (`number`), and optional `retryNetworkErrors` (`boolean`); asynchronously returns `Promise<Response>`.*

- Calls `Math.max(1, maxRetries + 1)` (as `attempts`).
- **For let attempt = 1; ; attempt += 1:**
  - **Tries the following:**
    - Awaits `send()` (as `response`).
    - Returns `response` if `attempt` is at least `attempts` or `R2_RETRYABLE_STATUSES` does not contain `response.status`.
    - Awaits `cancelBody(response)`.
    **If `error (error)` occurs:**
      - Throws `error` if `retryNetworkErrors` is missing or false or `attempt` is at least `attempts`.
  - Calls `Math.min(2_000, 150 * 2 ** (attempt - 1))` (as `baseDelay`).
  - Awaits `defaultSleep(Math.round(baseDelay * (0.75 + Math.random() * 0.5)))`.

*Source: [alchemy.ts:842–859](../../../../packages/vibestack/src/alchemy.ts#L842-L859)*

### `createS3R2Client(config)`

*Takes `config` (`Extract<R2BucketConfig, { readonly kind: "s3" }>`); returns `R2BucketClient`.*

- Sets `fetchFn` to `config.fetch ?? globalThis.fetch`.
- Calls `Math.max(100, config.timeoutMs ?? 30_000)` (as `timeoutMs`).
- Calls `Math.max(0, config.maxRetries ?? 2)` (as `maxRetries`).
- Sets `endpoint` to `new URL(config.endpoint ?? `https://${config.accountId}.r2.cloudflarestorage.com`)`.
- Calls `endpoint.pathname.replace(/\/+$/, "")` (as `endpointPrefix`).
- Helper **`request(options)`:**
  - Sets `canonicalUri` to ``${endpointPrefix}${encodeS3Path(config.bucket, options.key)}``.
  - Sets `queryString` to `canonicalQueryString(options.query)` when `options.query`, otherwise `""`.
  - Calls `sha256Hex(options.body ?? "")` (as `payloadHash`).
  - Sets `url` to ``${endpoint.origin}${canonicalUri}${queryString ? `?${queryString}` : ""}``.
  - Returns the result of `fetchWithR2Retry(() => { const signed = signS3Request({ method: options.method, host: e…`.
- Returns the result of `buildR2BucketClient({ label: "R2 S3", async list(prefix, delimiter) { const keys: strin…`.

*Source: [alchemy.ts:861–950](../../../../packages/vibestack/src/alchemy.ts#L861-L950)*

### `createApiR2Client(config)`

*Takes `config` (`Extract<R2BucketConfig, { readonly kind: "api" }>`); returns `R2BucketClient`.*

- Sets `fetchFn` to `config.fetch ?? globalThis.fetch`.
- Calls `Math.max(100, config.timeoutMs ?? 30_000)` (as `timeoutMs`).
- Calls `Math.max(0, config.maxRetries ?? 2)` (as `maxRetries`).
- Calls `(config.baseUrl ?? "https://api.cloudflare.com/client/v4").replace(/\/+$/, "")` (as `baseUrl`).
- Sets `objectsBase` to ``${baseUrl}/accounts/${encodeURIComponent(config.accountId)}/r2/buckets/${encodeURI…`.
- Sets `authHeader` to `{ authorization: `Bearer ${config.apiToken}` }`.
- Sets `encodeKeyPath` to `(key: string) => key.split("/").map(encodeURIComponent).join("/")`.
- Returns the result of `buildR2BucketClient({ label: "Cloudflare R2 API", async list(prefix, delimiter) { const…`.

*Source: [alchemy.ts:952–1013](../../../../packages/vibestack/src/alchemy.ts#L952-L1013)*

### `createR2BucketClient(config)`

*Takes `config` (`R2BucketConfig`); returns `R2BucketClient`.*

- **Branches on `config.kind`:**
  **When `"s3"`:**
    - Returns the result of `createS3R2Client(config)`.
  **When `"api"`:**
    - Returns the result of `createApiR2Client(config)`.
  **Default:**
    - Sets `_exhaustive` to `config`.
    - Throws `Error`.

*Source: [alchemy.ts:1015–1026](../../../../packages/vibestack/src/alchemy.ts#L1015-L1026)*

### `makeR2BucketObjects(config, adapter)`

*Takes `config` (`R2BucketConfig`) and `adapter` (`BucketEffectAdapter<E>`); returns `AlchemyBucketObjects<E>`.*

- Calls `createR2BucketClient(config)` (as `client`).
- Sets `toError` to `(operation: string, cause: unknown): E => { const status = cause instanceof R2Reque…`.
- **`listKeys(prefix)`** — Returns the result of `adapter.tryPromise({ try: () => client.listKeys(prefix), catch: (cause) => toError("lis…`.
- **`listChildren(prefix)`** — Returns the result of `adapter.tryPromise({ try: () => client.listChildren(prefix), catch: (cause) => toError(…`.
- **`read(key)`** — Returns the result of `adapter.tryPromise({ try: () => client.read(key), catch: (cause) => toError("read", cau…`.
- **`write(key, body, condition)`** — Returns the result of `adapter.tryPromise({ try: () => client.write(key, body, condition), catch: (cause) => t…`.
- **`delete(key, ifVersion)`** — Returns the result of `adapter.tryPromise({ try: () => client.delete(key, ifVersion), catch: (cause) => toErro…`.
- **`deleteMany(keys)`** — Returns the result of `adapter.tryPromise({ try: () => client.deleteMany(keys), catch: (cause) => toError("del…`.

*Source: [alchemy.ts:1028–1050](../../../../packages/vibestack/src/alchemy.ts#L1028-L1050)*

### `HYPERDRIVE_LOOKUP_TYPE_ID`

*Returns `typeof HYPERDRIVE_LOOKUP_TYPE_ID`.*

Calls `Symbol.for("alchemy/Cloudflare/Hyperdrive/ConnectionLookup")` (as `HYPERDRIVE_LOOKUP_TYPE_ID`).

*Source: [alchemy.ts:1052](../../../../packages/vibestack/src/alchemy.ts#L1052)*

### `createHyperdriveRef(options)`

*Takes `options` (`HyperdriveRefOptions<TDev, TResult>`); returns `TResult`.*

- Calls `options.id.trim()` (as `id`).
- Throws `Error` if `id` is missing or false.
- Calls `options.hyperdriveId.trim()` (as `hyperdriveId`).
- Throws `Error` if `hyperdriveId` is missing or false.
- Sets `ref` to `{ [HYPERDRIVE_LOOKUP_TYPE_ID]: true, Type: "Cloudflare.Hyperdrive", LogicalId: id, …`.
- Throws `Error` if `!options.isConnectionLookup(ref)`.
- Returns `ref`.

*Source: [alchemy.ts:1054–1074](../../../../packages/vibestack/src/alchemy.ts#L1054-L1074)*

### `loadFromOrigin(from)`

*Takes `from` (`string | URL | undefined`); returns `(specifier: string) => Promise<any>`.*

Sets `origin` to `from ?? pathToFileURL(path.join(process.cwd(), "package.json"))`, calls `createRequire(origin)` (as `req`), and returns `(specifier: string) => import(pathToFileURL(req.resolve(specifier)).href)`.

*Source: [alchemy.ts:1076–1080](../../../../packages/vibestack/src/alchemy.ts#L1076-L1080)*

### `workerOnlyProviders(options?)`

*Takes optional `options` (`WorkerOnlyProvidersOptions`); asynchronously returns `Promise<Layer<ROut, never, never>>`.*

- Calls `loadFromOrigin(options.from)` (as `load`).
- **If** `options.localOnly`:
  - Runs `load("effect/Layer")` and `load("alchemy/Provider")` and `load("alchemy/Local/ProviderLayer")` and `load("@alchemy.run/cloudflare/Workers/Worker")` and `load("@alchemy.run/cloudflare/Workers/LocalWorkerProvider")` and `load("@alchemy.run/cloudflare/LocalRuntime")` and `load("@alchemy.run/cloudflare/CloudflareEnvironment")` and `load("@alchemy.run/cloudflare/Auth/AuthProvider")` and `load("alchemy/Auth/Credentials")` and `load("alchemy/Auth/Profile")` and `load("alchemy/Random")` and `options.includeCommands ? load("alchemy/Command") : Promise…` concurrently (as `[LayerMod, ProviderMod, ProviderLayerMo…`).
  - Runs `CfEnvMod.fromProfile()` through `LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive)` (as `cfEnvLive`).
  - Runs `LocalWorkerMod.LocalWorkerProvider()` through `LayerMod.provide(LocalRuntimeMod.localRuntimeServices())` (as `localWorkerLayer`).
  - Calls `ProviderLayerMod.dual(WorkerMod.Worker, { local: () => localWorkerLayer, live: () => La…` (as `dualWorkerProvider`).
  - Reads `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}`.
  - Runs `LayerMod.effect(CloudflareProviders, ProviderMod.…` through `LayerMod.provide(dualWorkerProvider) → LayerMod.provideMerge(RandomMod.RandomProvider()) → LayerMod.provideMerge(cfEnvLive)` (as `layer`).
  - If `CommandMod`, updates `layer = layer.pipe(LayerMod.provideMerge(CommandMod.providers()))`.
  - Runs `layer` through `LayerMod.orDie`.
- Runs `load("effect/Layer")` and `load("alchemy/Provider")` and `load("@alchemy.run/cloudflare/Workers/Worker")` and `load("@alchemy.run/cloudflare/Workers/WorkerProvider")` and `load("@alchemy.run/cloudflare/Credentials")` and `load("@alchemy.run/cloudflare/CloudflareEnvironment")` and `load("@alchemy.run/cloudflare/Access")` and `load("@alchemy.run/cloudflare/Auth/AuthProvider")` and `load("alchemy/Auth/Credentials")` and `load("alchemy/Auth/Profile")` and `load("alchemy/Util/Http1Dispatcher")` and `load("alchemy/Random")` and `options.includeCommands ? load("alchemy/Command") : Promise…` concurrently (as `[ LayerMod, ProviderMod, WorkerMod, Wor…`).
- Runs `CredentialsMod.fromAuthProvider()` through `LayerMod.provideMerge(CfEnvMod.fromProfile()) → LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(AccessMod.AccessLive) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive) → LayerMod.provideMerge(Http1Mod.Http1FetchHttpClient)` (as `apiLive`).
- Reads `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}`.
- Runs `LayerMod.effect(CloudflareProviders, ProviderMod.…` through `LayerMod.provide(WorkerProviderMod.WorkerProvider()) → LayerMod.provideMerge(RandomMod.RandomProvider())` (as `layer`).
- If `CommandMod`, updates `layer = layer.pipe(LayerMod.provideMerge(CommandMod.providers()))`.
- Runs `layer` through `LayerMod.provideMerge(apiLive) → LayerMod.orDie`.

*Source: [alchemy.ts:1082–1164](../../../../packages/vibestack/src/alchemy.ts#L1082-L1164)*

### `resolveAlchemyStateLayer(options?)`

*Takes optional `options` (`ResolveAlchemyStateOptions`); asynchronously returns `Promise<Layer<TState, never, never>>`.*

- Sets `env` to `options.env ?? process.env`.
- Calls `loadFromOrigin(options.from)` (as `load`).
- **If** `env.ALCHEMY_STATE_STORE` is "cloudflare":
  - Awaits `load("@alchemy.run/cloudflare/StateStore")` (as `StateStoreMod`).
  - Returns the result of `StateStoreMod.state({ ...(env.CLOUDFLARE_ACCOUNT_ID ? { accountId: env.CLOUDFLARE_ACCOU…`.
- Sets `bucket` to `env.R2_STATE_BUCKET`.
- Sets `accountId` to `env.CLOUDFLARE_ACCOUNT_ID`.
- Sets `accessKeyId` to `env.R2_STATE_ACCESS_KEY_ID`.
- Sets `secretAccessKey` to `env.R2_STATE_SECRET_ACCESS_KEY`.
- **If** `bucket` and `accountId` and `accessKeyId` and `secretAccessKey`:
  - Runs `load("effect/Effect")` and `load("effect/Layer")` and `load("effect/Scope")` and `load("alchemy/State/BucketState")` and `load("alchemy/State/State")` concurrently (as `[EffectMod, LayerMod, ScopeMod, BucketS…`).
  - Calls `makeR2BucketObjects( { kind: "s3", accountId, bucket, accessKeyId, secretAccessKey }, {…` (as `objects`).
  - Returns the result of `LayerMod.effect( StateMod.State, EffectMod.gen(function* () { const context = yield* Ef…`.
- Awaits `load("alchemy/State/LocalState")` (as `LocalStateMod`).
- Returns the result of `LocalStateMod.localState()`.

*Source: [alchemy.ts:1166–1218](../../../../packages/vibestack/src/alchemy.ts#L1166-L1218)*

### `boundedJsonBody(request, maxBytes?)`

Read and parse a JSON Request body with a strict byte cap, cancelling the stream immediately on overflow.

*Takes `request` (`Request`) and optional `maxBytes` (`number`); asynchronously returns `Promise<BoundedJsonResult<T>>`.*

- Calls `Math.max(1, maxBytes)` (as `limit`).
- Calls `request.headers.get("content-length")` (as `declared`).
- **If** `declared` is not null:
  - Calls `Number(declared)` (as `parsedLength`).
  - **If** `parsedLength` is a finite number and `parsedLength` exceeds `limit`:
    - Awaits `request.body?.cancel()`.
    - Returns `{ ok: false, status: 413, error: `Request body exceeds ${limit} bytes` }`.
- Returns `{ ok: false, status: 400, error: "JSON body is required" }` if `request.body` is missing or false.
- Sets `decoder` to `new TextDecoder("utf-8", { fatal: true })`.
- Calls `request.body.getReader()` (as `reader`).
- Sets `received` to `0`.
- Sets `text` to `""`.
- **Tries the following:**
  - Awaits `reader.read()` (as `step`).
  - **For !step.done:**
    - Updates `received += step.value.byteLength`.
    - **If** `received` exceeds `limit`:
      - Awaits `reader.cancel()`.
      - Returns `{ ok: false, status: 413, error: `Request body exceeds ${limit} bytes` }`.
    - Updates `text += decoder.decode(step.value, { stream: true })`.
    - Updates `step = await reader.read()`.
  - Updates `text += decoder.decode()`.
  - Returns `{ ok: true, value: JSON.parse(text) as T }`.
  **On failure:**
    - Awaits `reader.cancel().catch(() => undefined)`.
    - Returns `{ ok: false, status: 400, error: "Invalid JSON body" }`.
  **Always afterwards:** calls `reader.releaseLock()`.

*Source: [alchemy.ts:1228–1267](../../../../packages/vibestack/src/alchemy.ts#L1228-L1267)*

### `securityHeaders(overrides?)`

Baseline defensive HTTP response headers for Worker responses, merged with optional overrides.

*Takes optional `overrides` (`Readonly<Record<string, string>>`); returns `Record<string, string>`.*

Returns `overrides ? { ...DEFAULT_SECURITY_HEADERS, ...overrides } : { ...DEFAULT_SECURITY_HEADERS…`.

*Source: [alchemy.ts:1277–1279](../../../../packages/vibestack/src/alchemy.ts#L1277-L1279)*

### `constantTimeTokenEqual(provided, expected)`

Constant-time bearer/API token comparison via SHA-256 digests and XOR accumulation (Web Crypto compatible).

*Takes `provided` (`string`) and `expected` (`string`); asynchronously returns `Promise<boolean>`.*

- Returns `false` if `provided` is missing or false or `expected` is missing or false.
- Runs `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…` and `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…` concurrently (as `[left, right]`).
- Sets `a` to `new Uint8Array(left)`.
- Sets `b` to `new Uint8Array(right)`.
- Returns `false` if `a.length` is not `b.length`.
- Sets `diff` to `0`.
- **For let i = 0; i < a.length; i++:**
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns `diff === 0`.

*Source: [alchemy.ts:1282–1294](../../../../packages/vibestack/src/alchemy.ts#L1282-L1294)*
