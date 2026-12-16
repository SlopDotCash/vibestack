# Module Specification: `alchemy.ts`

- **Source:** `packages/vibestack/src/alchemy.ts` (TypeScript, rev `174dc109263f`)
- **Coverage:** 78 explained · 1 partial · 0 opaque (79 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `StageTarget` | \| { readonly kind: "dev"; readonly stage: `dev_${string}`; readonly user: string; readonly worktree: string } \| { reado… | `alchemy.ts:L10-L15` |
| export interface | `ResolveStageOptions` | readonly `stage?: string`, readonly `mode?: "dev" \| "test"`, readonly `cwd?: string`, readonly `env?: Readonly<Record<string, string \| undefined>>` | `alchemy.ts:L17-L22` |
| export interface | `StageGuardInput` | readonly `resourceIds?: Readonly<Record<string, string \| undefined>>`, readonly `domains?: readonly string[]`, readonly `productionIds?: readonly string[]`, readonly `productionDomains?: readonly string[]`, readonly `allowProduction?: boolean`, readonly `requireProductionOptIn?: boolean` | `alchemy.ts:L24-L31` |
| export class | `StageGuardError` | extends Error | `alchemy.ts:L33-L43` |
| export interface | `HashedAssetDirectory` | readonly `directory: string`, readonly `path: string`, readonly `hash: string`, readonly `fileCount: number`, readonly `totalBytes: number` | `alchemy.ts:L45-L51` |
| export interface | `EndpointCheck` | readonly `path: string`, readonly `method?: "GET" \| "HEAD" \| "POST"`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: string`, readonly `redirect?: RequestRedirect`, readonly `timeoutMs?: number`, readonly `expectedStatus?: number \| readonly number[]`, readonly `expectedHeaders?: Readonly<Record<string, string \| RegExp>>`, readonly `bodyIncludes?: readonly string[]`, readonly `expectJson?: (parsed: unknown) => boolean \| string`, readonly `expectedCommitSha?: string` | `alchemy.ts:L53-L65` |
| export interface | `HyperdriveRefOptions` | readonly `id: string`, readonly `hyperdriveId: string`, readonly `accountId?: string`, readonly `dev?: TDev`, readonly `asOutput: <T>(value: T) => unknown`, readonly `isConnectionLookup: (value: unknown) => value is TResult` | `alchemy.ts:L67-L74` |
| export interface | `VerifyDeploymentOptions` | readonly `maxAttempts?: number`, readonly `initialDelayMs?: number`, readonly `maxDelayMs?: number`, readonly `timeoutMs?: number`, readonly `commitSha?: string`, readonly `assetHash?: string`, readonly `throwOnFailure?: boolean`, readonly `fetch?: typeof globalThis.fetch`, readonly `sleep?: (ms: number) => Promise<void>` | `alchemy.ts:L76-L86` |
| export interface | `EndpointProbeResult` | readonly `url: string`, readonly `method: string`, readonly `ok: boolean`, readonly `status: number`, readonly `attempts: number`, readonly `durationMs: number`, readonly `error?: string` | `alchemy.ts:L88-L96` |
| export interface | `DeploymentReceipt` | readonly `ok: boolean`, readonly `baseUrl: string`, readonly `verifiedAt: string`, readonly `commitSha?: string`, readonly `assetHash?: string`, readonly `probes: readonly EndpointProbeResult[]` | `alchemy.ts:L98-L105` |
| export class | `DeploymentVerificationError` | extends Error | `alchemy.ts:L107-L118` |
| export type | `BucketWriteCondition` | \| { readonly ifAbsent: true } \| { readonly ifVersion: string } | `alchemy.ts:L120-L122` |
| export interface | `BucketReadResult` | readonly `text: string`, readonly `version: string` | `alchemy.ts:L124-L127` |
| export interface | `R2BucketClient` | readonly `listKeys: (prefix: string) => Promise<readonly string[]>`, readonly `listChildren: (prefix: string) => Promise<readonly string[]>`, readonly `read: (key: string) => Promise<BucketReadResult \| undefined>`, readonly `write: (key: string, body: string, condition?: BucketWriteCondition) => Promis…`, readonly `delete: (key: string, ifVersion?: string) => Promise<void>`, readonly `deleteMany: (keys: readonly string[]) => Promise<void>` | `alchemy.ts:L129-L136` |
| export type | `R2BucketConfig` | \| { readonly kind: "s3"; readonly accountId: string; readonly bucket: string; readonly accessKeyId: string; readonly se… | `alchemy.ts:L138-L159` |
| export interface | `WorkerOnlyProvidersOptions` | readonly `from?: string \| URL`, readonly `localOnly?: boolean`, readonly `includeCommands?: boolean` | `alchemy.ts:L161-L165` |
| export interface | `ResolveAlchemyStateOptions` | readonly `from?: string \| URL`, readonly `env?: Readonly<Record<string, string \| undefined>>`, readonly `defaultPrefix?: string` | `alchemy.ts:L167-L171` |
| export class | `R2RequestError` | extends Error | `alchemy.ts:L173-L181` |
| export interface | `BucketErrorInput` | readonly `message: string`, readonly `cause?: Error`, readonly `status?: number` | `alchemy.ts:L183-L187` |
| export interface | `BucketEffectAdapter` | readonly `tryPromise: <A>(options: { readonly try: () => Promise<A>; readonly catch: (cause: …`, readonly `makeError: (input: BucketErrorInput) => E` | `alchemy.ts:L189-L195` |
| export interface | `AlchemyBucketObjects` | readonly `listKeys: (prefix: string) => Effect<readonly string[], E>`, readonly `listChildren: (prefix: string) => Effect<readonly string[], E>`, readonly `read: (key: string) => Effect<BucketReadResult \| undefined, E>`, readonly `write: (key: string, body: string, condition?: BucketWriteCondition) => Effect…`, readonly `delete: (key: string, ifVersion?: string) => Effect<void, E>`, readonly `deleteMany: (keys: readonly string[]) => Effect<void, E>` | `alchemy.ts:L197-L204` |
| interface | `R2Transport` | readonly `label: string`, readonly `list: (prefix: string, delimiter?: string) => Promise<{ readonly keys: string…`, readonly `sendObject: (options: { readonly method: "GET" \| "PUT" \| "DELETE"; readonly key: st…`, readonly `deleteBatch?: (keys: readonly string[]) => Promise<boolean>` | `alchemy.ts:L734-L745` |
| export type | `BoundedJsonResult` | \| { readonly ok: true; readonly value: T } \| { readonly ok: false; readonly status: 400 \| 413; readonly error: string } | `alchemy.ts:L1223-L1225` |

## Behaviors

### `sanitizeSlug` (function)

- **Inputs:** `raw: string`, `fallback: string`, `maxLen: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cleaned`: Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9-]+/g, "-") .replace(/-+/g, "-") .replace(…`.
2. Returns `cleaned.length > 0 ? cleaned : fallback`.

<details>
<summary>Details & Provenance (`alchemy.ts:L211-L221`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:211-221` (offsets `7129..7445`, hash `b1d8b466d6e9`)

</details>

### `resolveUserSlug` (function)

- **Inputs:** `env: Readonly<Record<string, string | undefined>>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `raw` to `env.USER ?? env.USERNAME ?? (() => { try { return os.userInfo().username; } catch {…`.
2. Returns result of: Calls `sanitizeSlug(raw, "dev", 20)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L223-L232`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:223-232` (offsets `7447..7719`, hash `94a58760019b`)

</details>

### `resolveWorktreeSlug` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `dir`: Calls `path.resolve(cwd)`.
2. **Loops (for)** over `; ; `:
   1. **If** `fs.existsSync(path.join(dir, ".git"))`:
      1. Returns result of: Calls `sanitizeSlug(path.basename(dir), "repo", 24)`.
   2. Stores as `parent`: Calls `path.dirname(dir)`.
   3. **If** `parent === dir`:
      1. **[Opaque expression]** `break;` (`alchemy.ts:L241`).
   4. Mutates state: dir = parent.
3. Returns result of: Calls `sanitizeSlug(path.basename(path.resolve(cwd)), "repo", 24)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L234-L245`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:234-245` (offsets `7721..8092`, hash `a62bc40e23d2`)

</details>

### `parseExplicitStage` (function)

- **Inputs:** `raw: string`, `defaultUser: string`, `defaultWorktree: string`
- **Contract (declared/inferred):** Returns `StageTarget`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim().toLowerCase()`.
2. **If** `trimmed === "prod" || trimmed === "production"`:
   1. Returns `{ kind: "production", stage: "production" }`.
3. **If** `trimmed === "staging"`:
   1. Returns `{ kind: "staging", stage: "staging" }`.
4. Stores as `prMatch`: Calls `/^pr-(\d+)$/.exec(trimmed)`.
5. **If** `prMatch`:
   1. Stores as `pr`: Calls `Number(prMatch[1])`.
   2. **If** `Number.isSafeInteger(pr) && pr > 0`:
      1. Returns `{ kind: "preview", stage: `pr-${pr}`, pr }`.
6. **If** `trimmed.startsWith("test_")`:
   1. Stores as `rest`: Calls `trimmed.slice("test_".length)`.
   2. Stores as `[userPart = defaultUser, ...wtParts]`: Calls `rest.split("_")`.
   3. Stores as `user`: Calls `sanitizeSlug(userPart, defaultUser, 20)`.
   4. Stores as `worktree`: Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)`.
   5. Returns `{ kind: "test", stage: `test_${user}_${worktree}`, user, worktree }`.
7. **If** `trimmed.startsWith("dev_")`:
   1. Stores as `rest`: Calls `trimmed.slice("dev_".length)`.
   2. Stores as `[userPart = defaultUser, ...wtParts]`: Calls `rest.split("_")`.
   3. Stores as `user`: Calls `sanitizeSlug(userPart, defaultUser, 20)`.
   4. Stores as `worktree`: Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)`.
   5. Returns `{ kind: "dev", stage: `dev_${user}_${worktree}`, user, worktree }`.
8. Stores as `slug`: Calls `sanitizeSlug(trimmed, defaultWorktree, 32)`.
9. Returns `{ kind: "dev", stage: `dev_${defaultUser}_${slug}`, user: defaultUser, worktree: slug }`.

<details>
<summary>Details & Provenance (`alchemy.ts:L247-L278`, status: explained)</summary>

- Raw return type: `StageTarget`
- Source span: `packages/vibestack/src/alchemy.ts:247-278` (offsets `8094..9542`, hash `3f2123291015`)

</details>

### `resolveStage` (exported function)

- **Inputs:** `options: ResolveStageOptions`
- **Contract (declared/inferred):** Returns `StageTarget`

**Execution sequence:**
1. Sets `env` to `options.env ?? process.env`.
2. Sets `cwd` to `options.cwd ?? process.cwd()`.
3. Stores as `user`: Calls `resolveUserSlug(env)`.
4. Stores as `worktree`: Calls `resolveWorktreeSlug(cwd)`.
5. Sets `explicit` to `options.stage ?? (options.mode === "test" ? env.ALCHEMY_TEST_STAGE : env.ALCHEMY_ST…`.
6. **If** `explicit && explicit.trim().length > 0`:
   1. Returns result of: Calls `parseExplicitStage(explicit, user, worktree)`.
7. **If** `options.mode === "test"`:
   1. Returns `{ kind: "test", stage: `test_${user}_${worktree}`, user, worktree }`.
8. **If** `env.GITHUB_EVENT_NAME === "pull_request"`:
   1. Sets `prRaw` to `env.PR_NUMBER ?? env.GITHUB_REF?.match(/^refs\/pull\/(\d+)\//)?.[1]`.
   2. Sets `pr` to `prRaw ? Number(prRaw) : NaN`.
   3. **If** `Number.isSafeInteger(pr) && pr > 0`:
      1. Returns `{ kind: "preview", stage: `pr-${pr}`, pr }`.
9. Returns `{ kind: "dev", stage: `dev_${user}_${worktree}`, user, worktree }`.

<details>
<summary>Details & Provenance (`alchemy.ts:L280-L300`, status: explained)</summary>

- Raw return type: `StageTarget`
- Source span: `packages/vibestack/src/alchemy.ts:280-300` (offsets `9544..10496`, hash `03d8c6406fe9`)

</details>

### `normalizeHost` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim().toLowerCase()`.
2. **If** `!trimmed`:
   1. Returns `""`.
3. **Runs protected scope** with failure handling:
   1. Sets `parsed` to `new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)`.
   2. Returns result of: Calls `parsed.hostname.replace(/\.+$/, "")`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `trimmed .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "") .replace(/\/.*$/, "") .replace(/:\d+$/…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L302-L315`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:302-315` (offsets `10498..10941`, hash `b27e649288f1`)

</details>

### `matchesProductionDomain` (function)

- **Inputs:** `candidate: string`, `forbidden: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `forbidden.has(candidate)`:
   1. Returns `true`.
2. **Loops (for-of)** over `const pattern of forbidden`:
   1. **If** `pattern.startsWith("*.")`:
      1. Stores as `suffix`: Calls `pattern.slice(1)`.
      2. **If** `candidate.endsWith(suffix) && candidate.length > suffix.length`:
         1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`alchemy.ts:L317-L326`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/alchemy.ts:317-326` (offsets `10943..11309`, hash `0b3b1b52a13f`)

</details>

### `assertStageGuard` (exported function)

- **Inputs:** `target: StageTarget`, `input: StageGuardInput`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `violations` to `[]`.
2. **If** `target.kind === "production"`:
   1. **If** `input.allowProduction === false || (input.requireProductionOptIn && input.allow…`:
      1. Calls `violations.push("production deploy requires explicit allowProduction opt-in")`.
   **Otherwise:**
      1. Sets `forbiddenIds` to `new Set((input.productionIds ?? []).map((id) => id.trim()).filter(Boolean))`.
      2. **Loops (for-of)** over `const [name, value] of Object.entries(input.resourceIds ?? {})`:
         1. **If** `value && forbiddenIds.has(value.trim())`:
            1. Calls `violations.push(`non-production stage "${target.stage}" references production resource …`.
      3. Sets `forbiddenDomains` to `new Set((input.productionDomains ?? []).map(normalizeHost).filter(Boolean))`.
      4. **Loops (for-of)** over `const domain of input.domains ?? []`:
         1. Stores as `normalized`: Calls `normalizeHost(domain)`.
         2. **If** `normalized && matchesProductionDomain(normalized, forbiddenDomains)`:
            1. Calls `violations.push(`non-production stage "${target.stage}" binds production domain "${doma…`.
3. **If** `violations.length > 0`:
   1. **Throws** `new StageGuardError(target.stage, violations)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L328-L352`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/alchemy.ts:328-352` (offsets `11311..12546`, hash `96738e43081e`)

</details>

### `compareCodePoints` (function)

- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `a < b ? -1 : a > b ? 1 : 0`.

<details>
<summary>Details & Provenance (`alchemy.ts:L354-L356`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/alchemy.ts:354-356` (offsets `12548..12645`, hash `aeee99270226`)

</details>

### `collectAssetFiles` (function)

- **Inputs:** `rootDir: string`, `relDir: string`, `out: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `current` to `relDir ? path.join(rootDir, relDir) : rootDir`.
2. Stores as `entries`: Calls `fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => compareCodePoints(a.nam…`.
3. **Loops (for-of)** over `const entry of entries`:
   1. **If** `entry.name === ".DS_Store"`:
      1. **[Opaque expression]** `continue;` (`alchemy.ts:L362`).
   2. Sets `rel` to `relDir ? `${relDir}/${entry.name}` : entry.name`.
   3. **If** `entry.isDirectory()`:
      1. **If** `ASSET_SKIP_DIRS.has(entry.name)`:
         1. **[Opaque expression]** `continue;` (`alchemy.ts:L365`).
      2. Calls `collectAssetFiles(rootDir, rel, out)`.
      **Otherwise:**
         1. **If** `entry.isFile()`:
            1. Calls `out.push(rel)`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`alchemy.ts:L358-L372`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/alchemy.ts:358-372` (offsets `12647..13270`, hash `decc28e9c134`)

</details>

### `hashAssetDirectory` (exported function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `HashedAssetDirectory`

**Execution sequence:**
1. Stores as `absDir`: Calls `path.resolve(dir)`.
2. **If** `!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()`:
   1. **Throws** `new Error(`Asset directory does not exist: ${absDir}`)`.
3. Stores as `files`: Calls `collectAssetFiles(absDir)`.
4. **If** `files.length === 0`:
   1. **Throws** `new Error(`Asset directory is empty: ${absDir}`)`.
5. Stores as `hasher`: Calls `createHash("sha256")`.
6. Stores as `chunk`: Calls `Buffer.allocUnsafe(ASSET_HASH_CHUNK_BYTES)`.
7. Sets `totalBytes` to `0`.
8. **Loops (for-of)** over `const rel of files`:
   1. Stores as `fd`: Calls `fs.openSync(path.join(absDir, rel), "r")`.
   2. **Ensures cleanup afterwards** around:
      1. Sets `size` to `fs.fstatSync(fd).size`.
      2. Mutates state: totalBytes += size.
      3. Calls `hasher.update(`${rel}\0${String(size)}\0`)`.
      4. **Loops (for)** over `; ; `:
         1. Stores as `read`: Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, null)`.
         2. **If** `read === 0`:
            1. **[Opaque expression]** `break;` (`alchemy.ts:L394`).
         3. Calls `hasher.update(read === chunk.byteLength ? chunk : chunk.subarray(0, read))`.
      5. Calls `hasher.update("\0")`.
      **Always afterwards (finally):**
         1. Calls `fs.closeSync(fd)`.
9. Stores as `hash`: Calls `hasher.digest("hex")`.
10. Returns `{ directory: absDir, path: absDir, hash, fileCount: files.length, totalBytes }`.

<details>
<summary>Details & Provenance (`alchemy.ts:L374-L404`, status: explained)</summary>

- Raw return type: `HashedAssetDirectory`
- Source span: `packages/vibestack/src/alchemy.ts:374-404` (offsets `13272..14406`, hash `7d5b6dabba70`)

</details>

### `resolveProbeUrl` (function)

- **Inputs:** `baseUrl: string`, `targetPath: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `/^https?:\/\//i.test(targetPath)`:
   1. Returns `targetPath`.
2. Sets `normalizedBase` to `baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/``.
3. Sets `normalizedPath` to `targetPath.startsWith("/") ? targetPath.slice(1) : targetPath`.
4. Returns result of: Calls `new URL(normalizedPath, normalizedBase).toString()`.

<details>
<summary>Details & Provenance (`alchemy.ts:L406-L411`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:406-411` (offsets `14408..14763`, hash `070c7af3a4a6`)

</details>

### `matchesStatus` (function)

- **Inputs:** `status: number`, `expected: number | readonly number[] | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `expected === undefined`:
   1. Returns `status === 200`.
2. Returns `typeof expected === "number" ? status === expected : expected.includes(status)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L413-L416`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/alchemy.ts:413-416` (offsets `14765..15008`, hash `894cdec58053`)

</details>

### `extractCommitSha` (function)

- **Inputs:** `headers: Headers`, `parsedJson: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `headerSha` to `headers.get("x-commit-sha") ?? headers.get("x-git-sha")`.
2. **If** `headerSha && headerSha.trim().length > 0`:
   1. Returns result of: Calls `headerSha.trim()`.
3. **If** `typeof parsedJson === "object" && parsedJson !== null && !Array.isArray(parsedJ…`:
   1. Sets `record` to `parsedJson`.
   2. **Loops (for-of)** over `const key of ["commitSha", "commit", "sha"]`:
      1. Sets `value` to `record[key]`.
      2. **If** `typeof value === "string" && value.trim().length > 0`:
         1. Returns result of: Calls `value.trim()`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`alchemy.ts:L418-L429`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/alchemy.ts:418-429` (offsets `15010..15603`, hash `4583c35ee4ad`)

</details>

### `validateProbeResponse` (function)

- **Inputs:** `check: EndpointCheck`, `status: number`, `headers: Headers`, `bodyText: string`, `defaultCommitSha: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!matchesStatus(status, check.expectedStatus)`:
   1. Returns ``expected HTTP ${String(check.expectedStatus ?? 200)}, got ${String(status)}``.
2. **Loops (for-of)** over `const [name, expected] of Object.entries(check.expectedHeaders ?? {})`:
   1. Stores as `actual`: Calls `headers.get(name)`.
   2. **If** `actual === null`:
      1. Returns ``missing expected header "${name}"``.
   3. **If** `typeof expected === "string" ? !actual.includes(expected) : !expected.test(actu…`:
      1. Returns ``header "${name}" value "${actual}" did not match ${String(expected)}``.
3. **Loops (for-of)** over `const needle of check.bodyIncludes ?? []`:
   1. **If** `!bodyText.includes(needle)`:
      1. Returns ``response body did not contain "${needle}"``.
4. Sets `expectedSha` to `check.expectedCommitSha ?? (check.expectJson ? defaultCommitSha : undefined)`.
5. Sets `parsedJson` to `undefined`.
6. Sets `needsJson` to `check.expectJson !== undefined || (expectedSha !== undefined && headers.get("conten…`.
7. **If** `needsJson`:
   1. **Runs protected scope** with failure handling:
      1. Mutates state: parsedJson = JSON.parse(bodyText) as unknown.
      **On failure** (`error (error)`):
         1. Returns ``response body is not valid JSON: ${error instanceof Error ? error.message : String(error…`.
8. **If** `check.expectJson`:
   1. Stores as `verdict`: Calls `check.expectJson(parsedJson)`.
   2. **If** `verdict !== true`:
      1. Returns `typeof verdict === "string" ? verdict : "JSON predicate returned false"`.
9. **If** `expectedSha`:
   1. Stores as `actualSha`: Calls `extractCommitSha(headers, parsedJson)`.
   2. Stores as `shaMatches`: Calls `Boolean( actualSha && (actualSha.startsWith(expectedSha) || (actualSha.length >= 7 && e…`.
   3. **If** `!shaMatches`:
      1. Returns ``expected commit SHA "${expectedSha}", got "${actualSha ?? "none"}"``.
10. Returns `undefined`.

<details>
<summary>Details & Provenance (`alchemy.ts:L431-L480`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/alchemy.ts:431-480` (offsets `15605..17539`, hash `79f5071c77e4`)

</details>

### `defaultSleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { globalThis.setTimeout(resolve, ms); })`.

<details>
<summary>Details & Provenance (`alchemy.ts:L482-L486`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/alchemy.ts:482-486` (offsets `17541..17675`, hash `c51eb973210f`)

</details>

### `probeOnce` (function)

- **Inputs:** `url: string`, `check: EndpointCheck`, `fetchFn: typeof globalThis.fetch`, `timeoutMs: number`, `defaultCommitSha: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: boolean; readonly status: number; readonly retryable: boolean; readonly error?: string; }>`

**Execution sequence:**
1. Sets `method` to `check.method ?? "GET"`.
2. Stores as `effectiveTimeoutMs`: Calls `Math.max(100, check.timeoutMs ?? timeoutMs)`.
3. **Runs protected scope** with failure handling:
   1. Stores as `response`: Awaits `fetchFn(url, { method, headers: check.headers, body: check.body, ...(check.redirect !==…`.
   2. Sets `bodyText` to `""`.
   3. **If** `method === "HEAD"`:
      1. Awaits `cancelBody(response)`.
      **Otherwise:**
         1. Mutates state: bodyText = await response.text().
   4. Stores as `mismatch`: Calls `validateProbeResponse(check, response.status, response.headers, bodyText, defaultCommit…`.
   5. **If** `!mismatch`:
      1. Returns `{ ok: true, status: response.status, retryable: false }`.
   6. Sets `retryable` to `(RETRYABLE_STATUSES.has(response.status) && !matchesStatus(response.status, check.e…`.
   7. Returns `{ ok: false, status: response.status, retryable, error: mismatch }`.
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, status: 0, retryable: true, error: error instanceof Error ? error.message : …`.

<details>
<summary>Details & Provenance (`alchemy.ts:L488-L525`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: boolean; readonly status: number; readonly retryable: boolean; readonly error?: string; }>`
- Source span: `packages/vibestack/src/alchemy.ts:488-525` (offsets `17677..19102`, hash `f498b04dff77`)

</details>

### `verifyDeploymentEndpoints` (exported function)

- **Inputs:** `baseUrl: string`, `endpoints: readonly EndpointCheck[]`, `options: VerifyDeploymentOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DeploymentReceipt>`

**Execution sequence:**
1. Sets `fetchFn` to `options.fetch ?? globalThis.fetch`.
2. Sets `sleepFn` to `options.sleep ?? defaultSleep`.
3. Stores as `maxAttempts`: Calls `Math.max(1, options.maxAttempts ?? 6)`.
4. Stores as `initialDelayMs`: Calls `Math.max(0, options.initialDelayMs ?? 500)`.
5. Stores as `maxDelayMs`: Calls `Math.max(initialDelayMs, options.maxDelayMs ?? 8_000)`.
6. Stores as `timeoutMs`: Calls `Math.max(100, options.timeoutMs ?? 10_000)`.
7. Stores as `probes`: **Runs concurrently**: `endpoints.map(async (check): Promise<EndpointProbeResult> =…`
8. Sets `receipt` to `{ ok: probes.every((probe) => probe.ok), baseUrl, verifiedAt: new Date().toISOStrin…`.
9. **If** `!receipt.ok && options.throwOnFailure !== false`:
   1. **Throws** `new DeploymentVerificationError(receipt)`.
10. Returns `receipt`.

<details>
<summary>Details & Provenance (`alchemy.ts:L527-L587`, status: explained)</summary>

- Raw return type: `Promise<DeploymentReceipt>`
- Source span: `packages/vibestack/src/alchemy.ts:527-587` (offsets `19104..21345`, hash `fd23ad2a159d`)

</details>

### `sha256Hex` (function)

- **Inputs:** `value: string | Uint8Array`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(value).digest("hex")`.

<details>
<summary>Details & Provenance (`alchemy.ts:L589-L591`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:589-591` (offsets `21347..21464`, hash `b10073d1c812`)

</details>

### `hmacSha256` (function)

- **Inputs:** `key: string | Uint8Array`, `value: string`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Returns result of: Calls `createHmac("sha256", key).update(value).digest()`.

<details>
<summary>Details & Provenance (`alchemy.ts:L593-L595`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/alchemy.ts:593-595` (offsets `21466..21597`, hash `b53739baac14`)

</details>

### `encodeRfc3986` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `encodeURIComponent(value).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16)…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L597-L599`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:597-599` (offsets `21599..21763`, hash `e3b69b09c350`)

</details>

### `encodeS3Path` (function)

- **Inputs:** `bucket: string`, `key?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `encodedBucket`: Calls `encodeRfc3986(bucket)`.
2. **If** `!key`:
   1. Returns ``/${encodedBucket}``.
3. Returns ``/${encodedBucket}/${key.split("/").map(encodeRfc3986).join("/")}``.

<details>
<summary>Details & Provenance (`alchemy.ts:L601-L605`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:601-605` (offsets `21765..21992`, hash `a501b0b26851`)

</details>

### `canonicalQueryString` (function)

- **Inputs:** `params: readonly [string, string][]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `params .map(([key, val]): [string, string] => [encodeRfc3986(key), encodeRfc3986(val)])…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L607-L613`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:607-613` (offsets `21994..22337`, hash `a520eff79b2b`)

</details>

### `decodeXmlEntities` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `raw.replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|(lt|gt|quot|apos|amp));/g, (full, hex?: string…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L615-L631`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:615-631` (offsets `22339..22997`, hash `e12918fcbfe0`)

</details>

### `xmlTagPattern` (function)

- **Inputs:** `tag: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Stores as `pattern`: Calls `xmlTagPatternCache.get(tag)`.
2. **If** `!pattern`:
   1. Mutates state: pattern = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g").
   2. Mutates state: Stores `tag` → `pattern` in `xmlTagPatternCache`.
3. Mutates state: pattern.lastIndex = 0.
4. Returns `pattern`.

<details>
<summary>Details & Provenance (`alchemy.ts:L634-L642`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/alchemy.ts:634-642` (offsets `23053..23316`, hash `662a2c022111`)

</details>

### `escapeXml` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `value .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repl…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L644-L651`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/alchemy.ts:644-651` (offsets `23318..23529`, hash `67822279c4f6`)

</details>

### `extractXmlTagValues` (function)

- **Inputs:** `xml: string`, `tag: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `matches` to `[]`.
2. **Loops (for-of)** over `const match of xml.matchAll(xmlTagPattern(tag))`:
   1. **If** `match[1] !== undefined`:
      1. Calls `matches.push(decodeXmlEntities(match[1]))`.
3. Returns `matches`.

<details>
<summary>Details & Provenance (`alchemy.ts:L653-L659`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/alchemy.ts:653-659` (offsets `23531..23786`, hash `294ad68f1dd2`)

</details>

### `extractXmlBlocks` (function)

- **Inputs:** `xml: string`, `tag: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `blocks` to `[]`.
2. **Loops (for-of)** over `const match of xml.matchAll(xmlTagPattern(tag))`:
   1. **If** `match[1] !== undefined`:
      1. Calls `blocks.push(match[1])`.
3. Returns `blocks`.

<details>
<summary>Details & Provenance (`alchemy.ts:L661-L667`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/alchemy.ts:661-667` (offsets `23788..24018`, hash `6f6e62ad1322`)

</details>

### `sigV4SigningKey` (function)

- **Inputs:** `secretAccessKey: string`, `dateStamp: string`, `region: string`, `service: string`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `cacheKey` to ``${dateStamp}\0${region}\0${service}\0${secretAccessKey}``.
2. Stores as `cached`: Calls `sigV4KeyCache.get(cacheKey)`.
3. **If** `cached`:
   1. Returns `cached`.
4. Stores as `kDate`: Calls `hmacSha256(`AWS4${secretAccessKey}`, dateStamp)`.
5. Stores as `kRegion`: Calls `hmacSha256(kDate, region)`.
6. Stores as `kService`: Calls `hmacSha256(kRegion, service)`.
7. Stores as `kSigning`: Calls `hmacSha256(kService, "aws4_request")`.
8. **If** `sigV4KeyCache.size >= 32`:
   1. Sets `oldest` to `sigV4KeyCache.keys().next().value`.
   2. **If** `oldest !== undefined`:
      1. Mutates state: Removes `oldest` from `sigV4KeyCache`.
9. Mutates state: Stores `cacheKey` → `kSigning` in `sigV4KeyCache`.
10. Returns `kSigning`.

<details>
<summary>Details & Provenance (`alchemy.ts:L670-L684`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/alchemy.ts:670-684` (offsets `24069..24763`, hash `67c06a9e52fc`)

</details>

### `formatAmzDate` (function)

- **Inputs:** `now: Date`
- **Contract (declared/inferred):** Returns `{ readonly amzDate: string; readonly dateStamp: string; }`

**Execution sequence:**
1. Stores as `iso`: Calls `now.toISOString().replace(/[:-]|\.\d{3}/g, "")`.
2. Returns `{ amzDate: iso, dateStamp: iso.slice(0, 8) }`.

<details>
<summary>Details & Provenance (`alchemy.ts:L686-L689`, status: explained)</summary>

- Raw return type: `{ readonly amzDate: string; readonly dateStamp: string; }`
- Source span: `packages/vibestack/src/alchemy.ts:686-689` (offsets `24765..24977`, hash `4a2146c67195`)

</details>

### `signS3Request` (function)

- **Inputs:** `options: { readonly method: string; readonly host: strin…`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Stores as `{ amzDate, dateStamp }`: Calls `formatAmzDate(options.now ?? new Date())`.
2. Sets `region` to `"auto"`.
3. Sets `service` to `"s3"`.
4. Sets `allHeaders` to `{ host: options.host, "x-amz-content-sha256": options.payloadHash, "x-amz-date": am…`.
5. **Loops (for-of)** over `const [key, value] of Object.entries(options.extraHeaders ?? {})`:
   1. Mutates state: allHeaders[key.toLowerCase()] = value.trim().replace(/[ \t]+/g, " ").
6. Stores as `sortedNames`: Calls `Object.keys(allHeaders).sort()`.
7. Stores as `canonicalHeaders`: Calls `sortedNames.map((name) => `${name}:${allHeaders[name]}\n`).join("")`.
8. Stores as `signedHeaders`: Calls `sortedNames.join(";")`.
9. Stores as `canonicalRequest`: Calls `[ options.method, options.canonicalUri, options.query, canonicalHeaders, signedHeaders,…`.
10. Sets `credentialScope` to ``${dateStamp}/${region}/${service}/aws4_request``.
11. Stores as `stringToSign`: Calls `["AWS4-HMAC-SHA256", amzDate, credentialScope, sha256Hex(canonicalRequest)].join("\n")`.
12. Stores as `kSigning`: Calls `sigV4SigningKey(options.secretAccessKey, dateStamp, region, service)`.
13. Stores as `signature`: Calls `createHmac("sha256", kSigning).update(stringToSign).digest("hex")`.
14. Returns `{ ...allHeaders, authorization: `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${cre…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L691-L732`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/alchemy.ts:691-732` (offsets `24979..26685`, hash `1f0a6501d791`)

</details>

### `cancelBody` (function)

- **Inputs:** `response: Response`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Awaits `response.body?.cancel()`.
   **On failure** (`any exception`):
      1. Returns `void`.

<details>
<summary>Details & Provenance (`alchemy.ts:L747-L753`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/alchemy.ts:747-753` (offsets `27199..27334`, hash `09170139b6f5`)

</details>

### `runWithConcurrency` (function)

- **Inputs:** `items: readonly T[]`, `limit: number`, `work: (item: T) => Promise<void>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `next` to `0`.
2. Sets `worker` to `async () => { while (next < items.length) { const index = next++; await work(items[…`.
3. **Runs concurrently**: `Array.from({ length: Math.min(limit, items.length) }, worke…`

<details>
<summary>Details & Provenance (`alchemy.ts:L755-L764`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/alchemy.ts:755-764` (offsets `27336..27698`, hash `42d3d01744f9`)

</details>

### `buildR2BucketClient` (function)

- **Inputs:** `transport: R2Transport`
- **Contract (declared/inferred):** Returns `R2BucketClient`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `listKeys(prefix)`:
      1. Returns `(await transport.list(prefix)).keys`.
   **Method** `listChildren(prefix)`:
      1. Sets `normalized` to `prefix.length > 0 && !prefix.endsWith("/") ? `${prefix}/` : prefix`.
      2. Stores as `{ children }`: Awaits `transport.list(normalized, "/")`.
      3. Returns result of: Calls `children.map((entry) => entry.slice(normalized.length).replace(/\/$/, "")).filter(Boole…`.
   **Method** `read(key)`:
      1. Stores as `response`: Awaits `transport.sendObject({ method: "GET", key })`.
      2. **If** `response.status === 404`:
         1. Awaits `cancelBody(response)`.
         2. Returns `undefined`.
      3. **If** `!response.ok`:
         1. Awaits `cancelBody(response)`.
         2. **Throws** `new R2RequestError(`${transport.label} read "${key}" failed (HTTP ${String(resp…`.
      4. Stores as `text`: Awaits `response.text()`.
      5. Returns `{ text, version: response.headers.get("etag") ?? sha256Hex(text) }`.
   **Method** `write(key, body, condition)`:
      1. Sets `headers` to `{ "content-type": "application/json; charset=utf-8" }`.
      2. Stores as `isCreateOnly`: Calls `Boolean(condition && "ifAbsent" in condition)`.
      3. **If** `isCreateOnly`:
         1. Mutates state: headers["if-none-match"] = "*".
         **Otherwise:**
            1. **If** `condition && "ifVersion" in condition`:
               1. Mutates state: headers["if-match"] = condition.ifVersion.
      4. Stores as `response`: Awaits `transport.sendObject({ method: "PUT", key, body, headers, retryNetworkErrors: !isCreate…`.
      5. **If** `condition && (response.status === 412 || response.status === 409)`:
         1. Awaits `cancelBody(response)`.
         2. Returns `undefined`.
      6. **If** `!response.ok`:
         1. Awaits `cancelBody(response)`.
         2. **Throws** `new R2RequestError(`${transport.label} write "${key}" failed (HTTP ${String(res…`.
      7. Awaits `cancelBody(response)`.
      8. Returns `response.headers.get("etag") ?? sha256Hex(body)`.
   **Method** `delete(key, ifVersion)`:
      1. Sets `headers` to `ifVersion ? { "if-match": ifVersion } : undefined`.
      2. Stores as `response`: Awaits `transport.sendObject({ method: "DELETE", key, headers })`.
      3. **If** `response.status === 404 || (ifVersion && (response.status === 412 || response.s…`:
         1. Awaits `cancelBody(response)`.
         2. Returns `void`.
      4. **If** `!response.ok`:
         1. Awaits `cancelBody(response)`.
         2. **Throws** `new R2RequestError(`${transport.label} delete "${key}" failed (HTTP ${String(re…`.
      5. Awaits `cancelBody(response)`.
   **Method** `deleteMany(keys)`:
      1. **If** `!keys.length`:
         1. Returns `void`.
      2. **If** `transport.deleteBatch`:
         1. Sets `chunks` to `[]`.
         2. **Loops (for)** over `let i = 0; i < keys.length; i += 1000`:
            1. Calls `chunks.push(keys.slice(i, i + 1000))`.
         3. Stores as `firstHandled`: Awaits `transport.deleteBatch(chunks[0]!)`.
         4. **If** `!firstHandled`:
            1. Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.
            2. Returns `void`.
         5. **If** `chunks.length > 1`:
            1. Awaits `runWithConcurrency(chunks.slice(1), 4, async (chunk) => { const handled = await transpo…`.
         **Otherwise:**
            1. Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.

<details>
<summary>Details & Provenance (`alchemy.ts:L766-L840`, status: explained)</summary>

- Raw return type: `R2BucketClient`
- Source span: `packages/vibestack/src/alchemy.ts:766-840` (offsets `27700..31081`, hash `6bbb50f0cc6d`)

</details>

### `fetchWithR2Retry` (function)

- **Inputs:** `send: () => Promise<Response>`, `maxRetries: number`, `retryNetworkErrors: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Response>`

**Execution sequence:**
1. Stores as `attempts`: Calls `Math.max(1, maxRetries + 1)`.
2. **Loops (for)** over `let attempt = 1; ; attempt += 1`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `response`: Awaits `send()`.
      2. **If** `attempt >= attempts || !R2_RETRYABLE_STATUSES.has(response.status)`:
         1. Returns `response`.
      3. Awaits `cancelBody(response)`.
      **On failure** (`error (error)`):
         1. **If** `!retryNetworkErrors || attempt >= attempts`:
            1. **Throws** `error`.
   2. Stores as `baseDelay`: Calls `Math.min(2_000, 150 * 2 ** (attempt - 1))`.
   3. Awaits `defaultSleep(Math.round(baseDelay * (0.75 + Math.random() * 0.5)))`.

<details>
<summary>Details & Provenance (`alchemy.ts:L842-L859`, status: explained)</summary>

- Raw return type: `Promise<Response>`
- Source span: `packages/vibestack/src/alchemy.ts:842-859` (offsets `31083..31732`, hash `ebadb7b058bf`)

</details>

### `createS3R2Client` (function)

- **Inputs:** `config: Extract<R2BucketConfig, { readonly kind: "s3" }>`
- **Contract (declared/inferred):** Returns `R2BucketClient`

**Execution sequence:**
1. Sets `fetchFn` to `config.fetch ?? globalThis.fetch`.
2. Stores as `timeoutMs`: Calls `Math.max(100, config.timeoutMs ?? 30_000)`.
3. Stores as `maxRetries`: Calls `Math.max(0, config.maxRetries ?? 2)`.
4. Sets `endpoint` to `new URL(config.endpoint ?? `https://${config.accountId}.r2.cloudflarestorage.com`)`.
5. Stores as `endpointPrefix`: Calls `endpoint.pathname.replace(/\/+$/, "")`.
6. **Defines helper** `request(options)`:
   1. Sets `canonicalUri` to ``${endpointPrefix}${encodeS3Path(config.bucket, options.key)}``.
   2. Sets `queryString` to `options.query ? canonicalQueryString(options.query) : ""`.
   3. Stores as `payloadHash`: Calls `sha256Hex(options.body ?? "")`.
   4. Sets `url` to ``${endpoint.origin}${canonicalUri}${queryString ? `?${queryString}` : ""}``.
   5. Returns result of: Calls `fetchWithR2Retry(() => { const signed = signS3Request({ method: options.method, host: e…`.
7. Returns result of: Calls `buildR2BucketClient({ label: "R2 S3", async list(prefix, delimiter) { const keys: strin…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L861-L950`, status: explained)</summary>

- Raw return type: `R2BucketClient`
- Source span: `packages/vibestack/src/alchemy.ts:861-950` (offsets `31734..35875`, hash `6c42aba9f4d8`)

</details>

### `createApiR2Client` (function)

- **Inputs:** `config: Extract<R2BucketConfig, { readonly kind: "api" …`
- **Contract (declared/inferred):** Returns `R2BucketClient`

**Execution sequence:**
1. Sets `fetchFn` to `config.fetch ?? globalThis.fetch`.
2. Stores as `timeoutMs`: Calls `Math.max(100, config.timeoutMs ?? 30_000)`.
3. Stores as `maxRetries`: Calls `Math.max(0, config.maxRetries ?? 2)`.
4. Stores as `baseUrl`: Calls `(config.baseUrl ?? "https://api.cloudflare.com/client/v4").replace(/\/+$/, "")`.
5. Sets `objectsBase` to ``${baseUrl}/accounts/${encodeURIComponent(config.accountId)}/r2/buckets/${encodeURI…`.
6. Sets `authHeader` to `{ authorization: `Bearer ${config.apiToken}` }`.
7. Sets `encodeKeyPath` to `(key: string) => key.split("/").map(encodeURIComponent).join("/")`.
8. Returns result of: Calls `buildR2BucketClient({ label: "Cloudflare R2 API", async list(prefix, delimiter) { const…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L952-L1013`, status: explained)</summary>

- Raw return type: `R2BucketClient`
- Source span: `packages/vibestack/src/alchemy.ts:952-1013` (offsets `35877..38765`, hash `42ec60512fec`)

</details>

### `createR2BucketClient` (exported function)

- **Inputs:** `config: R2BucketConfig`
- **Contract (declared/inferred):** Returns `R2BucketClient`

**Execution sequence:**
1. **Matches** `config.kind`:
   **When** `"s3"`:
      1. Returns result of: Calls `createS3R2Client(config)`.
   **When** `"api"`:
      1. Returns result of: Calls `createApiR2Client(config)`.
   **When** `default`:
      1. Sets `_exhaustive` to `config`.
      2. **Throws** `new Error(`Unsupported R2BucketConfig: ${String(_exhaustive)}`)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1015-L1026`, status: explained)</summary>

- Raw return type: `R2BucketClient`
- Source span: `packages/vibestack/src/alchemy.ts:1015-1026` (offsets `38767..39125`, hash `5680d4f9782d`)

</details>

### `makeR2BucketObjects` (exported function)

- **Inputs:** `config: R2BucketConfig`, `adapter: BucketEffectAdapter<E>`
- **Contract (declared/inferred):** Returns `AlchemyBucketObjects<E>`

**Execution sequence:**
1. Stores as `client`: Calls `createR2BucketClient(config)`.
2. Sets `toError` to `(operation: string, cause: unknown): E => { const status = cause instanceof R2Reque…`.
3. **Implements service methods:**
   **Method** `listKeys(prefix)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.listKeys(prefix), catch: (cause) => toError("lis…`.
   **Method** `listChildren(prefix)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.listChildren(prefix), catch: (cause) => toError(…`.
   **Method** `read(key)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.read(key), catch: (cause) => toError("read", cau…`.
   **Method** `write(key, body, condition)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.write(key, body, condition), catch: (cause) => t…`.
   **Method** `delete(key, ifVersion)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.delete(key, ifVersion), catch: (cause) => toErro…`.
   **Method** `deleteMany(keys)`:
      1. Returns result of: Calls `adapter.tryPromise({ try: () => client.deleteMany(keys), catch: (cause) => toError("del…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1028-L1050`, status: explained)</summary>

- Raw return type: `AlchemyBucketObjects<E>`
- Source span: `packages/vibestack/src/alchemy.ts:1028-1050` (offsets `39127..40546`, hash `1ee7e69fd734`)

</details>

### `HYPERDRIVE_LOOKUP_TYPE_ID` (exported value)

- **Contract (declared/inferred):** Returns `typeof HYPERDRIVE_LOOKUP_TYPE_ID`

**Execution sequence:**
1. Stores as `HYPERDRIVE_LOOKUP_TYPE_ID`: Calls `Symbol.for("alchemy/Cloudflare/Hyperdrive/ConnectionLookup")`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1052`, status: explained)</summary>

- Raw return type: `typeof HYPERDRIVE_LOOKUP_TYPE_ID`
- Source span: `packages/vibestack/src/alchemy.ts:1052-1052` (offsets `40548..40650`, hash `e7e505b653c0`)

</details>

### `createHyperdriveRef` (exported function)

- **Inputs:** `options: HyperdriveRefOptions<TDev, TResult>`
- **Contract (declared/inferred):** Returns `TResult`

**Execution sequence:**
1. Stores as `id`: Calls `options.id.trim()`.
2. **If** `!id`:
   1. **Throws** `new Error("Hyperdrive reference requires a non-empty id")`.
3. Stores as `hyperdriveId`: Calls `options.hyperdriveId.trim()`.
4. **If** `!hyperdriveId`:
   1. **Throws** `new Error(`Hyperdrive reference "${id}" requires a non-empty hyperdriveId`)`.
5. Sets `ref` to `{ [HYPERDRIVE_LOOKUP_TYPE_ID]: true, Type: "Cloudflare.Hyperdrive", LogicalId: id, …`.
6. **If** `!options.isConnectionLookup(ref)`:
   1. **Throws** `new Error(`Invalid Hyperdrive lookup reference for "${id}"`)`.
7. Returns `ref`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1054-L1074`, status: explained)</summary>

- Raw return type: `TResult`
- Source span: `packages/vibestack/src/alchemy.ts:1054-1074` (offsets `40652..41491`, hash `658973a9c396`)

</details>

### `loadFromOrigin` (function)

- **Inputs:** `from: string | URL | undefined`
- **Contract (declared/inferred):** Returns `(specifier: string) => Promise<any>`

**Execution sequence:**
1. Sets `origin` to `from ?? pathToFileURL(path.join(process.cwd(), "package.json"))`.
2. Stores as `req`: Calls `createRequire(origin)`.
3. Returns `(specifier: string) => import(pathToFileURL(req.resolve(specifier)).href)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1076-L1080`, status: explained)</summary>

- Raw return type: `(specifier: string) => Promise<any>`
- Source span: `packages/vibestack/src/alchemy.ts:1076-1080` (offsets `41493..41792`, hash `cc496a24e5ac`)

</details>

### `workerOnlyProviders` (exported function)

- **Inputs:** `options: WorkerOnlyProvidersOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Layer<ROut, never, never>>`

**Execution sequence:**
1. Stores as `load`: Calls `loadFromOrigin(options.from)`.
2. **If** `options.localOnly`:
   1. Stores as `[LayerMod, ProviderMod, ProviderLayerMo…`: **Runs concurrently**: `load("effect/Layer")`, `load("alchemy/Provider")`, `load("alchemy/Local/ProviderLayer")`, `load("@alchemy.run/cloudflare/Workers/Worker")`, `load("@alchemy.run/cloudflare/Workers/LocalWorkerProvider")`, `load("@alchemy.run/cloudflare/LocalRuntime")`, `load("@alchemy.run/cloudflare/CloudflareEnvironment")`, `load("@alchemy.run/cloudflare/Auth/AuthProvider")`, `load("alchemy/Auth/Credentials")`, `load("alchemy/Auth/Profile")`, `load("alchemy/Random")`, `options.includeCommands ? load("alchemy/Command") : Promise…`
   2. Stores as `cfEnvLive`: Runs CfEnvMod.fromProfile() then applies LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive).
   3. Stores as `localWorkerLayer`: Runs LocalWorkerMod.LocalWorkerProvider() then applies LayerMod.provide(LocalRuntimeMod.localRuntimeServices()).
   4. Stores as `dualWorkerProvider`: Calls `ProviderLayerMod.dual(WorkerMod.Worker, { local: () => localWorkerLayer, live: () => La…`.
   5. **[Opaque expression]** `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}` (`alchemy.ts:L1111`).
   6. Stores as `layer`: Runs LayerMod.effect(CloudflareProviders, ProviderMod.… then applies LayerMod.provide(dualWorkerProvider) → LayerMod.provideMerge(RandomMod.RandomProvider()) → LayerMod.provideMerge(cfEnvLive).
   7. **If** `CommandMod`:
      1. Mutates state: layer = layer.pipe(LayerMod.provideMerge(CommandMod.providers())).
   8. Returns result of: Runs layer then applies LayerMod.orDie.
3. Stores as `[ LayerMod, ProviderMod, WorkerMod, Wor…`: **Runs concurrently**: `load("effect/Layer")`, `load("alchemy/Provider")`, `load("@alchemy.run/cloudflare/Workers/Worker")`, `load("@alchemy.run/cloudflare/Workers/WorkerProvider")`, `load("@alchemy.run/cloudflare/Credentials")`, `load("@alchemy.run/cloudflare/CloudflareEnvironment")`, `load("@alchemy.run/cloudflare/Access")`, `load("@alchemy.run/cloudflare/Auth/AuthProvider")`, `load("alchemy/Auth/Credentials")`, `load("alchemy/Auth/Profile")`, `load("alchemy/Util/Http1Dispatcher")`, `load("alchemy/Random")`, `options.includeCommands ? load("alchemy/Command") : Promise…`
4. Stores as `apiLive`: Runs CredentialsMod.fromAuthProvider() then applies LayerMod.provideMerge(CfEnvMod.fromProfile()) → LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(AccessMod.AccessLive) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive) → LayerMod.provideMerge(Http1Mod.Http1FetchHttpClient).
5. **[Opaque expression]** `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}` (`alchemy.ts:L1157`).
6. Stores as `layer`: Runs LayerMod.effect(CloudflareProviders, ProviderMod.… then applies LayerMod.provide(WorkerProviderMod.WorkerProvider()) → LayerMod.provideMerge(RandomMod.RandomProvider()).
7. **If** `CommandMod`:
   1. Mutates state: layer = layer.pipe(LayerMod.provideMerge(CommandMod.providers())).
8. Returns result of: Runs layer then applies LayerMod.provideMerge(apiLive) → LayerMod.orDie.

<details>
<summary>Details & Provenance (`alchemy.ts:L1082-L1164`, status: partial)</summary>

- Raw return type: `Promise<Layer<ROut, never, never>>`
- Source span: `packages/vibestack/src/alchemy.ts:1082-1164` (offsets `41794..45596`, hash `7fa56d2ddec2`)

</details>

### `resolveAlchemyStateLayer` (exported function)

- **Inputs:** `options: ResolveAlchemyStateOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Layer<TState, never, never>>`

**Execution sequence:**
1. Sets `env` to `options.env ?? process.env`.
2. Stores as `load`: Calls `loadFromOrigin(options.from)`.
3. **If** `env.ALCHEMY_STATE_STORE === "cloudflare"`:
   1. Stores as `StateStoreMod`: Awaits `load("@alchemy.run/cloudflare/StateStore")`.
   2. Returns result of: Calls `StateStoreMod.state({ ...(env.CLOUDFLARE_ACCOUNT_ID ? { accountId: env.CLOUDFLARE_ACCOU…`.
4. Sets `bucket` to `env.R2_STATE_BUCKET`.
5. Sets `accountId` to `env.CLOUDFLARE_ACCOUNT_ID`.
6. Sets `accessKeyId` to `env.R2_STATE_ACCESS_KEY_ID`.
7. Sets `secretAccessKey` to `env.R2_STATE_SECRET_ACCESS_KEY`.
8. **If** `bucket && accountId && accessKeyId && secretAccessKey`:
   1. Stores as `[EffectMod, LayerMod, ScopeMod, BucketS…`: **Runs concurrently**: `load("effect/Effect")`, `load("effect/Layer")`, `load("effect/Scope")`, `load("alchemy/State/BucketState")`, `load("alchemy/State/State")`
   2. Stores as `objects`: Calls `makeR2BucketObjects( { kind: "s3", accountId, bucket, accessKeyId, secretAccessKey }, {…`.
   3. Returns result of: Calls `LayerMod.effect( StateMod.State, EffectMod.gen(function* () { const context = yield* Ef…`.
9. Stores as `LocalStateMod`: Awaits `load("alchemy/State/LocalState")`.
10. Returns result of: Calls `LocalStateMod.localState()`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1166-L1218`, status: explained)</summary>

- Raw return type: `Promise<Layer<TState, never, never>>`
- Source span: `packages/vibestack/src/alchemy.ts:1166-1218` (offsets `45598..47684`, hash `3e1a81111bc8`)

</details>

### `boundedJsonBody` (exported function)

- **Author intent (jsdoc):** Read and parse a JSON Request body with a strict byte cap, cancelling the stream immediately on overflow.
- **Inputs:** `request: Request`, `maxBytes: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<BoundedJsonResult<T>>`

**Execution sequence:**
1. Stores as `limit`: Calls `Math.max(1, maxBytes)`.
2. Stores as `declared`: Calls `request.headers.get("content-length")`.
3. **If** `declared !== null`:
   1. Stores as `parsedLength`: Calls `Number(declared)`.
   2. **If** `Number.isFinite(parsedLength) && parsedLength > limit`:
      1. Awaits `request.body?.cancel()`.
      2. Returns `{ ok: false, status: 413, error: `Request body exceeds ${limit} bytes` }`.
4. **If** `!request.body`:
   1. Returns `{ ok: false, status: 400, error: "JSON body is required" }`.
5. Sets `decoder` to `new TextDecoder("utf-8", { fatal: true })`.
6. Stores as `reader`: Calls `request.body.getReader()`.
7. Sets `received` to `0`.
8. Sets `text` to `""`.
9. **Runs protected scope** with failure handling:
   1. Stores as `step`: Awaits `reader.read()`.
   2. **Loops (while)** over `!step.done`:
      1. Mutates state: received += step.value.byteLength.
      2. **If** `received > limit`:
         1. Awaits `reader.cancel()`.
         2. Returns `{ ok: false, status: 413, error: `Request body exceeds ${limit} bytes` }`.
      3. Mutates state: text += decoder.decode(step.value, { stream: true }).
      4. Mutates state: step = await reader.read().
   3. Mutates state: text += decoder.decode().
   4. Returns `{ ok: true, value: JSON.parse(text) as T }`.
   **On failure** (`any exception`):
      1. Awaits `reader.cancel().catch(() => undefined)`.
      2. Returns `{ ok: false, status: 400, error: "Invalid JSON body" }`.
   **Always afterwards (finally):**
      1. Calls `reader.releaseLock()`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1228-L1267`, status: explained)</summary>

- Raw return type: `Promise<BoundedJsonResult<T>>`
- Source span: `packages/vibestack/src/alchemy.ts:1228-1267` (offsets `48065..49445`, hash `77b72b4469ab`)

</details>

### `securityHeaders` (exported function)

- **Author intent (jsdoc):** Baseline defensive HTTP response headers for Worker responses, merged with optional overrides.
- **Inputs:** `overrides?: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `overrides ? { ...DEFAULT_SECURITY_HEADERS, ...overrides } : { ...DEFAULT_SECURITY_HEADERS…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1277-L1279`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/alchemy.ts:1277-1279` (offsets `49814..50021`, hash `3bca99d58085`)

</details>

### `constantTimeTokenEqual` (exported function)

- **Author intent (jsdoc):** Constant-time bearer/API token comparison via SHA-256 digests and XOR accumulation (Web Crypto compatible).
- **Inputs:** `provided: string`, `expected: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `!provided || !expected`:
   1. Returns `false`.
2. Stores as `[left, right]`: **Runs concurrently**: `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…`, `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…`
3. Sets `a` to `new Uint8Array(left)`.
4. Sets `b` to `new Uint8Array(right)`.
5. **If** `a.length !== b.length`:
   1. Returns `false`.
6. Sets `diff` to `0`.
7. **Loops (for)** over `let i = 0; i < a.length; i++`:
   1. Mutates state: diff |= a[i]! ^ b[i]!.
8. Returns `diff === 0`.

<details>
<summary>Details & Provenance (`alchemy.ts:L1282-L1294`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/alchemy.ts:1282-1294` (offsets `50138..50715`, hash `2abf5ed0077b`)

</details>
