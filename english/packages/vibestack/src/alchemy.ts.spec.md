# alchemy.ts

*Source: [packages/vibestack/src/alchemy.ts](../../../../packages/vibestack/src/alchemy.ts) · TypeScript · rev `174dc109263f`*

## Data Shapes & Contracts

### `ResolveStageOptions` *(Data Shape)* · [alchemy.ts:17–22](../../../../packages/vibestack/src/alchemy.ts#L17-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stage** | text | optional, read-only |
| **mode** | "dev" or "test" | optional, read-only |
| **cwd** | text | optional, read-only |
| **env** | `Readonly<Record<string, string` or `undefined>>` | optional, read-only |

### `StageGuardInput` *(Data Shape)* · [alchemy.ts:24–31](../../../../packages/vibestack/src/alchemy.ts#L24-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **resourceIds** | `Readonly<Record<string, string` or `undefined>>` | optional, read-only |
| **domains** | list of text | optional, read-only |
| **productionIds** | list of text | optional, read-only |
| **productionDomains** | list of text | optional, read-only |
| **allowProduction** | yes/no flag | optional, read-only |
| **requireProductionOptIn** | yes/no flag | optional, read-only |

### `StageGuardError` *(Class)* · [alchemy.ts:33–43](../../../../packages/vibestack/src/alchemy.ts#L33-L43)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stage** | text | required, read-only |
| **violations** | list of text | required, read-only |

### `HashedAssetDirectory` *(Data Shape)* · [alchemy.ts:45–51](../../../../packages/vibestack/src/alchemy.ts#L45-L51)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **directory** | text | required, read-only |
| **path** | text | required, read-only |
| **hash** | text | required, read-only |
| **fileCount** | number | required, read-only |
| **totalBytes** | number | required, read-only |

### `EndpointCheck` *(Data Shape)* · [alchemy.ts:53–65](../../../../packages/vibestack/src/alchemy.ts#L53-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **method** | "GET", "HEAD", or "POST" | optional, read-only |
| **headers** | `Readonly<Record<string, string>>` | optional, read-only |
| **body** | text | optional, read-only |
| **redirect** | `RequestRedirect` | optional, read-only |
| **timeoutMs** | number | optional, read-only |
| **expectedStatus** | number or list of number | optional, read-only |
| **expectedHeaders** | `Readonly<Record<string, string` or `RegExp>>` | optional, read-only |
| **bodyIncludes** | list of text | optional, read-only |
| **expectJson** | function returning yes/no flag or text | optional, read-only |
| **expectedCommitSha** | text | optional, read-only |

### `HyperdriveRefOptions` *(Data Shape)* · [alchemy.ts:67–74](../../../../packages/vibestack/src/alchemy.ts#L67-L74)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **hyperdriveId** | text | required, read-only |
| **accountId** | text | optional, read-only |
| **dev** | `TDev` | optional, read-only |
| **asOutput** | `<T>(value: T) => unknown` | required, read-only |
| **isConnectionLookup** | function returning `value is TResult` | required, read-only |

### `VerifyDeploymentOptions` *(Data Shape)* · [alchemy.ts:76–86](../../../../packages/vibestack/src/alchemy.ts#L76-L86)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **maxAttempts** | number | optional, read-only |
| **initialDelayMs** | number | optional, read-only |
| **maxDelayMs** | number | optional, read-only |
| **timeoutMs** | number | optional, read-only |
| **commitSha** | text | optional, read-only |
| **assetHash** | text | optional, read-only |
| **throwOnFailure** | yes/no flag | optional, read-only |
| **fetch** | same type as `globalThis.fetch` | optional, read-only |
| **sleep** | function returning async completion | optional, read-only |

### `EndpointProbeResult` *(Data Shape)* · [alchemy.ts:88–96](../../../../packages/vibestack/src/alchemy.ts#L88-L96)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | required, read-only |
| **method** | text | required, read-only |
| **ok** | yes/no flag | required, read-only |
| **status** | number | required, read-only |
| **attempts** | number | required, read-only |
| **durationMs** | number | required, read-only |
| **error** | text | optional, read-only |

### `DeploymentReceipt` *(Data Shape)* · [alchemy.ts:98–105](../../../../packages/vibestack/src/alchemy.ts#L98-L105)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **baseUrl** | text | required, read-only |
| **verifiedAt** | text | required, read-only |
| **commitSha** | text | optional, read-only |
| **assetHash** | text | optional, read-only |
| **probes** | list of `EndpointProbeResult` | required, read-only |

### `DeploymentVerificationError` *(Class)* · [alchemy.ts:107–118](../../../../packages/vibestack/src/alchemy.ts#L107-L118)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **receipt** | `DeploymentReceipt` | required, read-only |

### `BucketReadResult` *(Data Shape)* · [alchemy.ts:124–127](../../../../packages/vibestack/src/alchemy.ts#L124-L127)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **text** | text | required, read-only |
| **version** | text | required, read-only |

### `R2BucketClient` *(Data Shape)* · [alchemy.ts:129–136](../../../../packages/vibestack/src/alchemy.ts#L129-L136)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **listKeys** | function returning async list of text | required, read-only |
| **listChildren** | function returning async list of text | required, read-only |
| **read** | function returning `Promise<BucketReadResult` or `undefined>` | required, read-only |
| **write** | function returning `Promis…` | required, read-only |
| **delete** | function returning async completion | required, read-only |
| **deleteMany** | function returning async completion | required, read-only |

### `WorkerOnlyProvidersOptions` *(Data Shape)* · [alchemy.ts:161–165](../../../../packages/vibestack/src/alchemy.ts#L161-L165)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **from** | text or `URL` | optional, read-only |
| **localOnly** | yes/no flag | optional, read-only |
| **includeCommands** | yes/no flag | optional, read-only |

### `ResolveAlchemyStateOptions` *(Data Shape)* · [alchemy.ts:167–171](../../../../packages/vibestack/src/alchemy.ts#L167-L171)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **from** | text or `URL` | optional, read-only |
| **env** | `Readonly<Record<string, string` or `undefined>>` | optional, read-only |
| **defaultPrefix** | text | optional, read-only |

### `R2RequestError` *(Class)* · [alchemy.ts:173–181](../../../../packages/vibestack/src/alchemy.ts#L173-L181)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | optional, read-only |

### `BucketErrorInput` *(Data Shape)* · [alchemy.ts:183–187](../../../../packages/vibestack/src/alchemy.ts#L183-L187)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **message** | text | required, read-only |
| **cause** | `Error` | optional, read-only |
| **status** | number | optional, read-only |

### `BucketEffectAdapter` *(Data Shape)* · [alchemy.ts:189–195](../../../../packages/vibestack/src/alchemy.ts#L189-L195)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tryPromise** | `<A>(options: { readonly try: () => Promise<A>; readonly catch: (cause: …` | required, read-only |
| **makeError** | function returning `E` | required, read-only |

### `AlchemyBucketObjects` *(Data Shape)* · [alchemy.ts:197–204](../../../../packages/vibestack/src/alchemy.ts#L197-L204)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **listKeys** | function returning `Effect<readonly string[], E>` | required, read-only |
| **listChildren** | function returning `Effect<readonly string[], E>` | required, read-only |
| **read** | function returning `Effect<BucketReadResult` or `undefined, E>` | required, read-only |
| **write** | function returning `Effect…` | required, read-only |
| **delete** | function returning `Effect<void, E>` | required, read-only |
| **deleteMany** | function returning `Effect<void, E>` | required, read-only |

### `R2Transport` *(Data Shape)* · [alchemy.ts:734–745](../../../../packages/vibestack/src/alchemy.ts#L734-L745)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required, read-only |
| **list** | function returning `Promise<{ readonly keys: string…` | required, read-only |
| **sendObject** | `(options: { readonly method: "GET" \| "PUT" \| "DELETE"; readonly key: st…` | required, read-only |
| **deleteBatch** | function returning async yes/no flag | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`StageTarget`** | type | `{ readonly kind: "dev"; readonly stage: `dev_${string}`; readonly user: string; readonl… \| { readonly kind: "test"; readonly stage: `test_${string}`; readonly user: string; reado… \| { readonly kind: "preview"; readonly stage: `pr-${number}`; readonly pr: number } \| { readonly kind: "staging"; readonly stage: "staging" } \| { readonly kind: "production"; readonly stage: "production" }` | [alchemy.ts:10–15](../../../../packages/vibestack/src/alchemy.ts#L10-L15) |
| **`BucketWriteCondition`** | type | `{ readonly ifAbsent: true } \| { readonly ifVersion: string }` | [alchemy.ts:120–122](../../../../packages/vibestack/src/alchemy.ts#L120-L122) |
| **`R2BucketConfig`** | type | `{ readonly kind: "s3"; readonly accountId: string; readonly bucket: string; readonly ac… \| { readonly kind: "api"; readonly accountId: string; readonly bucket: string; readonly a…` | [alchemy.ts:138–159](../../../../packages/vibestack/src/alchemy.ts#L138-L159) |
| **`BoundedJsonResult`** | type | `{ readonly ok: true; readonly value: T } \| { readonly ok: false; readonly status: 400 \| 413; readonly error: string }` | [alchemy.ts:1223–1225](../../../../packages/vibestack/src/alchemy.ts#L1223-L1225) |

## Behavior

### `sanitizeSlug(raw, fallback, maxLen?)`

*Takes `raw` (text), `fallback` (text), and optional `maxLen` (number); returns text.*

Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9-]+/g, "-") .replace(/-+/g, "-") .replace(…`, then returns whether the cleaned's length exceeds `0 ? cleaned : fallback`.

*Source: [alchemy.ts:211–221](../../../../packages/vibestack/src/alchemy.ts#L211-L221)*

### `resolveUserSlug(env)`

*Takes `env` (`Readonly<Record<string, string` or `undefined>>`); returns text.*

Sets the raw to `env.USER ?? env.USERNAME ?? (() => { try { return os.userInfo().username; } catch {…`, then delegates to `sanitizeSlug(raw, "dev", 20)`.

*Source: [alchemy.ts:223–232](../../../../packages/vibestack/src/alchemy.ts#L223-L232)*

### `resolveWorktreeSlug(cwd)`

*Takes `cwd` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveWorktreeSlug"])
    s2["Resolves path from cwd"]
    s1 --> s2
    s3["For ; ;"]
    s2 --> s3
    s4["sanitizeSlug(path.basename(path.resolve(cwd))…"]
    s3 --> s4
```

- Resolves path from `cwd`.
- For ; ; :
  - If `fs.existsSync(path.join(dir, ".git"))`, delegates to `sanitizeSlug(path.basename(dir), "repo", 24)`.
  - Gets the parent directory of `dir`.
  - If the parent is the directory, exits the loop.
  - Updates the directory to the parent.
- Delegates to `sanitizeSlug(path.basename(path.resolve(cwd)), "repo", 24)`.

*Source: [alchemy.ts:234–245](../../../../packages/vibestack/src/alchemy.ts#L234-L245)*

### `parseExplicitStage(raw, defaultUser, defaultWorktree)`

*Takes `raw` (text), `defaultUser` (text), and `defaultWorktree` (text); returns `StageTarget`.*

```mermaid
flowchart TD
    s1(["parseExplicitStage"])
    s2["raw.trim().toLowerCase()"]
    s1 --> s2
    s3{"the trimmed is prod or the trimmed is produ…?"}
    s2 --> s3
    s4["Return { kind: production, stage: productio…"]
    s3 -- "Yes" --> s4
    s5{"the trimmed is staging?"}
    s3 --> s5
    s6["Return { kind: staging, stage: staging }"]
    s5 -- "Yes" --> s6
    s7["/^pr-(\d+)$/.exec(trimmed)"]
    s5 --> s7
    s8{"the pr match exists?"}
    s7 --> s8
    s9["Number(prMatch[1])"]
    s8 -- "Yes" --> s9
    s10{"the trimmed starts with test_?"}
    s8 --> s10
    s11["trimmed.slice(test_.length)"]
    s10 -- "Yes" --> s11
    s12{"the trimmed starts with dev_?"}
    s10 --> s12
    s13["trimmed.slice(dev_.length)"]
    s12 -- "Yes" --> s13
    s14["sanitizeSlug(trimmed, defaultWorktree, 32)"]
    s12 --> s14
    s15(["Return { kind: dev, stage: dev_${defaultUs…"])
    s14 --> s15
```

- Calls `raw.trim().toLowerCase()`.
- Returns a `"production"` record with `stage` if the trimmed is "prod" or the trimmed is "production".
- Returns a `"staging"` record with `stage` if the trimmed is "staging".
- Calls `/^pr-(\d+)$/.exec(trimmed)`.
- When the pr match exists:
  - Parses `prMatch[1]` as a number.
  - Returns a `"preview"` record with `stage`, `pr` and `pr` if the pr is safe integer and the pr exceeds 0.
- When the trimmed starts with "test_":
  - Calls `trimmed.slice("test_".length)`.
  - Splits `rest` on "_".
  - Calls `sanitizeSlug(userPart, defaultUser, 20)`.
  - Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)`.
  - Returns a `"test"` record with `stage`, `user`, `worktree` and `user`.
- When the trimmed starts with "dev_":
  - Calls `trimmed.slice("dev_".length)`.
  - Splits `rest` on "_".
  - Calls `sanitizeSlug(userPart, defaultUser, 20)`.
  - Calls `sanitizeSlug(wtParts.join("_"), defaultWorktree, 24)`.
  - Returns a `"dev"` record with `stage`, `user`, `worktree` and `user`.
- Calls `sanitizeSlug(trimmed, defaultWorktree, 32)`.
- Returns a `"dev"` record with `stage`, `defaultUser`, `slug`, `user` and `worktree`.

*Source: [alchemy.ts:247–278](../../../../packages/vibestack/src/alchemy.ts#L247-L278)*

### `resolveStage(options?)`

*Takes optional `options` (`ResolveStageOptions`); returns `StageTarget`.*

```mermaid
flowchart TD
    s1(["resolveStage"])
    s2["Set environment"]
    s1 --> s2
    s3["Set working directory"]
    s2 --> s3
    s4["resolveUserSlug(env)"]
    s3 --> s4
    s5["resolveWorktreeSlug(cwd)"]
    s4 --> s5
    s6["Set explicit"]
    s5 --> s6
    s7{"the explicit exists and explicit.trim().len…?"}
    s6 --> s7
    s8["parseExplicitStage(explicit, user, worktree)"]
    s7 -- "Yes" --> s8
    s9{"the options' mode is test?"}
    s7 --> s9
    s10["Return { kind: test, stage: test_${user}_${…"]
    s9 -- "Yes" --> s10
    s11{"the environment's github event name is pull…?"}
    s9 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13(["Return { kind: dev, stage: dev_${user}_${w…"])
    s11 --> s13
```

- Sets the environment to the options' environment (falling back to the process' environment).
- Sets the working directory to the options' working directory (falling back to `process.cwd()`).
- Calls `resolveUserSlug(env)`.
- Calls `resolveWorktreeSlug(cwd)`.
- Sets the explicit to the options' stage (falling back to whether `(options.mode` is `"test" ? env.ALCHEMY_TEST_STAGE : env.ALCHEMY_ST…`).
- If the explicit exists and `explicit.trim().length` exceeds 0, delegates to `parseExplicitStage(explicit, user, worktree)`.
- Returns a `"test"` record with `stage`, `user`, `worktree` and `user` if the options' mode is "test".
- When the environment's github event name is "pull_request":
  - Sets the pr raw to the environment's pr number (falling back to `env.GITHUB_REF?.match(/^refs\/pull\/(\d+)\//)?.[1]`).
  - Sets the pr to `Number(prRaw)` when the pr raw exists, otherwise `NaN`.
  - Returns a `"preview"` record with `stage`, `pr` and `pr` if the pr is safe integer and the pr exceeds 0.
- Returns a `"dev"` record with `stage`, `user`, `worktree` and `user`.

*Source: [alchemy.ts:280–300](../../../../packages/vibestack/src/alchemy.ts#L280-L300)*

### `normalizeHost(raw)`

*Takes `raw` (text); returns text.*

- Calls `raw.trim().toLowerCase()`.
- Returns "" if the trimmed is missing.
- Tries the following:
  - Sets the parsed to `new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)`.
  - Delegates to `parsed.hostname.replace(/\.+$/, "")`.
  On failure:
    - Delegates to `trimmed .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "") .replace(/\/.*$/, "") .replace(/:\d+$/…`.

*Source: [alchemy.ts:302–315](../../../../packages/vibestack/src/alchemy.ts#L302-L315)*

### `matchesProductionDomain(candidate, forbidden)`

*Takes `candidate` (text) and `forbidden` (set of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["matchesProductionDomain"])
    s2{"the forbidden already contains the candidate?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["For each pattern in forbidden"]
    s2 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Returns true if the forbidden already contains the candidate.
- Walks through each pattern in the forbidden:
  - When the pattern starts with "*.":
    - Calls `pattern.slice(1)`.
    - Returns true if the candidate ends with suffix and the candidate's length exceeds the suffix's length.
- Returns false.

*Source: [alchemy.ts:317–326](../../../../packages/vibestack/src/alchemy.ts#L317-L326)*

### `assertStageGuard(target, input)`

*Takes `target` (`StageTarget`) and `input` (`StageGuardInput`).*

```mermaid
flowchart TD
    s1(["assertStageGuard"])
    s2["Set violations"]
    s1 --> s2
    s3{"the target is a production?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"the violations is non-empty?"}
    s3 --> s5
    s6["Fail: StageGuardError (target.stage, violat…"]
    s5 -- "Yes" --> s6
```

- Sets the violations to an empty list.
- When the target is a production:
  - If the input's allow production is false or `input.requireProductionOptIn` and the input's allow production is not true, appends "production deploy requires explicit allowProduction opt-in" to the violations.
- Otherwise:
  - Sets the forbidden IDs to `new Set((input.productionIds ?? []).map((id) => id.trim()).filter(Boolean))`.
  - Walks through each entry (`name` and `value`) in `Object.entries(input.resourceIds ?? {})`:
    - If the value exists and `forbiddenIds.has(value.trim())`, appends ``non-production stage "${target.stage}" references producti…` to the violations.
  - Sets the forbidden domains to `new Set((input.productionDomains ?? []).map(normalizeHost).filter(Boolean))`.
  - Walks through each domain in `input.domains ?? []`:
    - Calls `normalizeHost(domain)`.
    - If the normalized exists and `matchesProductionDomain(normalized, forbiddenDomains)`, appends ``non-production stage "${target.stage}" binds production do…` to the violations.
- Throws `StageGuardError` (`target.stage, violations`) if the violations is non-empty.

*Source: [alchemy.ts:328–352](../../../../packages/vibestack/src/alchemy.ts#L328-L352)*

### `compareCodePoints(a, b)`

*Takes `a` (text) and `b` (text); returns number.*

Returns whether `a < b ? -1 : a > b ? 1 : 0`.

*Source: [alchemy.ts:354–356](../../../../packages/vibestack/src/alchemy.ts#L354-L356)*

### `collectAssetFiles(rootDir, relDir?, out?)`

*Takes `rootDir` (text), optional `relDir` (text), and optional `out` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectAssetFiles"])
    s2["Set current"]
    s1 --> s2
    s3["Sorts fs.readdirSync(current, { withFileTypes…"]
    s2 --> s3
    s4["For each entry in entries"]
    s3 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Sets the current to `path.join(rootDir, relDir)` when the direction directory exists, otherwise the root directory.
- Sorts `fs.readdirSync(current, { withFileTypes: true })`.
- Walks through each entry in the entries:
  - When its name is not ".DS_Store":
    - Sets the direction to ``${relDir}/${entry.name}`` when the direction directory exists, otherwise its name.
    - When `entry.isDirectory()`:
      - If `!(ASSET_SKIP_DIRS.has(entry.name))`, calls `collectAssetFiles(rootDir, rel, out)`.
    - Otherwise:
      - If `entry.isFile()`, appends the direction to the out.
- Returns the out.

*Source: [alchemy.ts:358–372](../../../../packages/vibestack/src/alchemy.ts#L358-L372)*

### `hashAssetDirectory(dir)`

*Takes `dir` (text); returns `HashedAssetDirectory`.*

```mermaid
flowchart TD
    s1(["hashAssetDirectory"])
    s2["Resolves path from dir"]
    s1 --> s2
    s3{"!fs.existsSync(absDir) or !fs.statSync(absD…?"}
    s2 --> s3
    s4["Fail: an error (Asset directory does not ex…"]
    s3 -- "Yes" --> s4
    s5["collectAssetFiles(absDir)"]
    s3 --> s5
    s6{"the files is empty?"}
    s5 --> s6
    s7["Fail: an error (Asset directory is empty: $…"]
    s6 -- "Yes" --> s7
    s8["createHash(sha256)"]
    s6 --> s8
    s9["Buffer.allocUnsafe(ASSET_HASH_CHUNK_BYTES)"]
    s8 --> s9
    s10["Set total bytes"]
    s9 --> s10
    s11["For each rel in files"]
    s10 --> s11
    s12["hasher.digest(hex)"]
    s11 --> s12
    s13(["Return { directory: absDir, path: absDir, …"])
    s12 --> s13
```

- Resolves path from `dir`.
- Throws an error (`Asset directory does not exist: ${absDir}`) if `!fs.existsSync(absDir)` or `!fs.statSync(absDir).isDirectory()`.
- Calls `collectAssetFiles(absDir)`.
- Throws an error (`Asset directory is empty: ${absDir}`) if the files is empty.
- Calls `createHash("sha256")`.
- Calls `Buffer.allocUnsafe(ASSET_HASH_CHUNK_BYTES)`.
- Sets the total bytes to 0.
- Walks through each direction in the files:
  - Calls `fs.openSync(path.join(absDir, rel), "r")`.
  - Runs with guaranteed cleanup:
    - Sets the size to `fs.fstatSync(fd).size`.
    - Updates `totalBytes += size`.
    - Calls `hasher.update(`${rel}\0${String(size)}\0`)`.
    - For ; ; :
      - Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, null)`.
      - If the read is 0, exits the loop.
      - Calls `hasher.update(read === chunk.byteLength ? chunk : chunk.subarray(0, read))`.
    - Calls `hasher.update("\0")`.
    Always afterwards: calls `fs.closeSync(fd)`.
- Calls `hasher.digest("hex")`.
- Returns an object containing `directory`, `path`, `hash`, and `totalBytes`.

*Source: [alchemy.ts:374–404](../../../../packages/vibestack/src/alchemy.ts#L374-L404)*

### `resolveProbeUrl(baseUrl, targetPath)`

*Takes `baseUrl` (text) and `targetPath` (text); returns text.*

Returns the target path if `/^https?:\/\//i.test(targetPath)`, sets the normalized base to the base URL when the base URL ends with "/", otherwise ``${baseUrl}/``, sets the normalized path to `targetPath.slice(1)` when the target path starts with "/", otherwise the target path, and delegates to `new URL(normalizedPath, normalizedBase).toString()`.

*Source: [alchemy.ts:406–411](../../../../packages/vibestack/src/alchemy.ts#L406-L411)*

### `matchesStatus(status, expected)`

*Takes `status` (number) and `expected` (number or list of number); returns yes/no flag.*

Returns whether the status is 200 when the expected is missing, otherwise returns whether `typeof expected === "number" ? status === expected : expected.includes(status)`.

*Source: [alchemy.ts:413–416](../../../../packages/vibestack/src/alchemy.ts#L413-L416)*

### `extractCommitSha(headers, parsedJson)`

*Takes `headers` (`Headers`) and `parsedJson`; returns optional text.*

```mermaid
flowchart TD
    s1(["extractCommitSha"])
    s2["Set header sha"]
    s1 --> s2
    s3{"the header sha exists and headerSha.trim().…?"}
    s2 --> s3
    s4["Trims whitespace from headerSha"]
    s3 -- "Yes" --> s4
    s5{"the parsed JSON is an object and the parsed…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return undefined"])
    s5 --> s7
```

- Sets the header sha to `headers.get("x-commit-sha")` (falling back to `headers.get("x-git-sha")`).
- If the header sha exists and `headerSha.trim().length` exceeds 0, trims whitespace from `headerSha`.
- When the parsed JSON is an object and the parsed JSON is set and the parsed JSON is not an array:
  - Sets the record to the parsed JSON.
  - Walks through each key in `["commitSha", "commit", "sha"]`:
    - Sets the value to the entry for the key in record.
    - If the value is a string and `value.trim().length` exceeds 0, trims whitespace from `value`.
- Returns nothing (`undefined`).

*Source: [alchemy.ts:418–429](../../../../packages/vibestack/src/alchemy.ts#L418-L429)*

### `validateProbeResponse(check, status, headers, bodyText, defaultCommitSha)`

*Takes `check` (`EndpointCheck`), `status` (number), `headers` (`Headers`), `bodyText` (text), and `defaultCommitSha` (optional text); returns optional text.*

```mermaid
flowchart TD
    s1(["validateProbeResponse"])
    s2{"!matchesStatus(status, check.expectedStatus)?"}
    s1 --> s2
    s3["Return expected HTTP ${String(check.expecte…"]
    s2 -- "Yes" --> s3
    s4["For each [name, expected] in Object.entries(c…"]
    s2 --> s4
    s5["For each needle in check.bodyIncludes ?? []"]
    s4 --> s5
    s6["Set expected sha"]
    s5 --> s6
    s7["Set parsed JSON"]
    s6 --> s7
    s8["Set needs JSON"]
    s7 --> s8
    s9{"the needs JSON exists?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11{"check.expectJson?"}
    s9 --> s11
    s12["check.expectJson(parsedJson)"]
    s11 -- "Yes" --> s12
    s13{"the expected sha exists?"}
    s11 --> s13
    s14["extractCommitSha(headers, parsedJson)"]
    s13 -- "Yes" --> s14
    s15(["Return undefined"])
    s13 --> s15
```

- Returns ``expected HTTP ${String(check.expectedStatus ?? 200)}, got ${String(status)}`` if `!matchesStatus(status, check.expectedStatus)`.
- Walks through each entry (`name` and `expected`) in `Object.entries(check.expectedHeaders ?? {})`:
  - Looks up the name in the headers.
  - Returns ``missing expected header "${name}"`` if the actual is not set.
  - Returns ``header "${name}" value "${actual}" did not match ${String(expected)}`` if `typeof expected === "string" ? !actual.includes(expected) : !expected.test(actual)`.
- Walks through each needle in `check.bodyIncludes ?? []`:
  - Returns ``response body did not contain "${needle}"`` if `!bodyText.includes(needle)`.
- Sets the expected sha to the check's expected commit sha (falling back to `(check.expectJson ? defaultCommitSha : undefined)`).
- Sets the parsed JSON to nothing (`undefined`).
- Sets the needs JSON to whether the check's expect JSON is present or `(expectedSha` is not `undefined && headers.get("conten…`.
- When the needs JSON exists:
  - Tries to updates the parsed JSON to `JSON.parse(bodyText) as unknown`; if that fails, returns ``response body is not valid JSON: ${error instanceof Error ? error.message : String(error…`.
- When `check.expectJson`:
  - Calls `check.expectJson(parsedJson)`.
  - Returns typeof verdict === "string" ? verdict : "JSON predicate returned false if the verdict is not true.
- When the expected sha exists:
  - Calls `extractCommitSha(headers, parsedJson)`.
  - Calls `Boolean( actualSha && (actualSha.startsWith(expectedSha) || (actualSha.length >= 7 && e…`.
  - Returns ``expected commit SHA "${expectedSha}", got "${actualSha ?? "none"}"`` if the sha matches is missing.
- Returns nothing (`undefined`).

*Source: [alchemy.ts:431–480](../../../../packages/vibestack/src/alchemy.ts#L431-L480)*

### `defaultSleep(ms)`

*Takes `ms` (number).*

Returns `new Promise((resolve) => { globalThis.setTimeout(resolve, ms); })`.

*Source: [alchemy.ts:482–486](../../../../packages/vibestack/src/alchemy.ts#L482-L486)*

### `probeOnce(url, check, fetchFn, timeoutMs, defaultCommitSha)`

*Takes `url` (text), `check` (`EndpointCheck`), `fetchFn` (same type as `globalThis.fetch`), `timeoutMs` (number), and `defaultCommitSha` (optional text); asynchronously returns `{ readonly ok: boolean; readonly status: number; readonly retryable: boolean; readonly error?: string; }`.*

```mermaid
flowchart TD
    s1(["probeOnce"])
    s2["Set method"]
    s1 --> s2
    s3["takes the larger of 100 and check.timeoutMs ?…"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Sets the method to check.method ?? "GET.
- Takes the larger of `100` and `check.timeoutMs ?? timeoutMs`.
- Tries the following:
  - Awaits `fetchFn(url, { method, headers: check.headers, body: check.body, ...(check.redirect !==…`.
  - Sets the body text to "".
  - When the method is "HEAD":
    - Awaits `cancelBody(response)`.
  - Otherwise:
    - Updates the body text to `await response.text()`.
  - Calls `validateProbeResponse(check, response.status, response.headers, bodyText, defaultCommit…`.
  - Returns an object containing `ok`, `status`, and `retryable` if the mismatch is missing.
  - Sets the retryable to whether `(RETRYABLE_STATUSES.has(response.status) && !matchesStatus(response.status, check.e…`.
  - Returns an object containing `ok`, `status`, and `retryable`.
  If `error (error)` occurs:
    - Returns an object containing `ok`, `status`, `retryable`, and `error`.

*Source: [alchemy.ts:488–525](../../../../packages/vibestack/src/alchemy.ts#L488-L525)*

### `verifyDeploymentEndpoints(baseUrl, endpoints, options?)`

*Takes `baseUrl` (text), `endpoints` (list of `EndpointCheck`), and optional `options` (`VerifyDeploymentOptions`); asynchronously returns `DeploymentReceipt`.*

- Sets the fetch function to the options' fetch (falling back to the global this' fetch).
- Sets the sleep function to the options' sleep (falling back to the default sleep).
- Takes the larger of `1` and `options.maxAttempts ?? 6`.
- Takes the larger of `0` and `options.initialDelayMs ?? 500`.
- Takes the larger of `initialDelayMs` and `options.maxDelayMs ?? 8_000`.
- Takes the larger of `100` and `options.timeoutMs ?? 10_000`.
- Runs `endpoints.map(async (check): Promise<EndpointProbeResult> =…` concurrently.
- Sets the receipt to an object containing `ok` and `baseUrl`.
- Throws `DeploymentVerificationError` (`receipt`) if the receipt's ok is missing and the options' throw on failure is not false.
- Returns the receipt.

*Source: [alchemy.ts:527–587](../../../../packages/vibestack/src/alchemy.ts#L527-L587)*

### `sha256Hex(value)`

*Takes `value` (text or `Uint8Array`); returns text.*

Delegates to `createHash("sha256").update(value).digest("hex")`.

*Source: [alchemy.ts:589–591](../../../../packages/vibestack/src/alchemy.ts#L589-L591)*

### `hmacSha256(key, value)`

*Takes `key` (text or `Uint8Array`) and `value` (text); returns `Buffer`.*

Delegates to `createHmac("sha256", key).update(value).digest()`.

*Source: [alchemy.ts:593–595](../../../../packages/vibestack/src/alchemy.ts#L593-L595)*

### `encodeRfc3986(value)`

*Takes `value` (text); returns text.*

Delegates to `encodeURIComponent(value).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16)…`.

*Source: [alchemy.ts:597–599](../../../../packages/vibestack/src/alchemy.ts#L597-L599)*

### `encodeS3Path(bucket, key?)`

*Takes `bucket` (text) and optional `key` (text); returns text.*

Calls `encodeRfc3986(bucket)`, then returns ``/${encodedBucket}`` when the key is missing, otherwise returns ``/${encodedBucket}/${key.split("/").map(encodeRfc3986).join("/")}``.

*Source: [alchemy.ts:601–605](../../../../packages/vibestack/src/alchemy.ts#L601-L605)*

### `canonicalQueryString(params)`

*Takes `params` (list of `[string, string]`); returns text.*

Joins `params
    .map(([key, val]): [string, string] => [encodeRfc3986(key), encodeRfc3986(val)])
    .sort(([aKey, aVal], [bKey, bVal]) => compareCodePoints(aKey, bKey) || compareCodePoints(aVal, bVal))
    .map(([key, val]) => `${key}=${val}`)` with "&".

*Source: [alchemy.ts:607–613](../../../../packages/vibestack/src/alchemy.ts#L607-L613)*

### `decodeXmlEntities(raw)`

*Takes `raw` (text); returns text.*

Delegates to `raw.replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|(lt|gt|quot|apos|amp));/g, (full, hex?: string…`.

*Source: [alchemy.ts:615–631](../../../../packages/vibestack/src/alchemy.ts#L615-L631)*

### `xmlTagPattern(tag)`

*Takes `tag` (text); returns `RegExp`.*

- Looks up the tag in the xml tag pattern cache.
- When the pattern is missing:
  - Updates the pattern to `new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g")`.
  - Saves the tag in the xml tag pattern cache.
- Updates `pattern.lastIndex = 0`.
- Returns the pattern.

*Source: [alchemy.ts:634–642](../../../../packages/vibestack/src/alchemy.ts#L634-L642)*

### `escapeXml(value)`

*Takes `value` (text); returns text.*

Delegates to `value .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repl…`.

*Source: [alchemy.ts:644–651](../../../../packages/vibestack/src/alchemy.ts#L644-L651)*

### `extractXmlTagValues(xml, tag)`

*Takes `xml` (text) and `tag` (text); returns list of text.*

- Sets the matches to an empty list.
- Walks through each match in `xml.matchAll(xmlTagPattern(tag))`:
  - If `match[1]` is not undefined, appends `decodeXmlEntities(match[1])` to the matches.
- Returns the matches.

*Source: [alchemy.ts:653–659](../../../../packages/vibestack/src/alchemy.ts#L653-L659)*

### `extractXmlBlocks(xml, tag)`

*Takes `xml` (text) and `tag` (text); returns list of text.*

- Sets the blocks to an empty list.
- Walks through each match in `xml.matchAll(xmlTagPattern(tag))`:
  - If `match[1]` is not undefined, appends `match[1]` to the blocks.
- Returns the blocks.

*Source: [alchemy.ts:661–667](../../../../packages/vibestack/src/alchemy.ts#L661-L667)*

### `sigV4SigningKey(secretAccessKey, dateStamp, region, service)`

*Takes `secretAccessKey` (text), `dateStamp` (text), `region` (text), and `service` (text); returns `Buffer`.*

```mermaid
flowchart TD
    s1(["sigV4SigningKey"])
    s2["Set cache key"]
    s1 --> s2
    s3["sigV4KeyCache.get(cacheKey)"]
    s2 --> s3
    s4{"the cached exists?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["hmacSha256(AWS4${secretAccessKey}, dateStamp)"]
    s4 --> s6
    s7["hmacSha256(kDate, region)"]
    s6 --> s7
    s8["hmacSha256(kRegion, service)"]
    s7 --> s8
    s9["hmacSha256(kService, aws4_request)"]
    s8 --> s9
    s10{"the sig v4 key cache's size is at least 32?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Stores cacheKey → kSigning in sigV4KeyCache"]
    s10 --> s12
    s13(["Return kSigning"])
    s12 --> s13
```

- Sets the cache key to ``${dateStamp}\0${region}\0${service}\0${secretAccessKey}``.
- Looks up the cache key in the sig v4 key cache.
- Returns the cached if the cached exists.
- Calls `hmacSha256(`AWS4${secretAccessKey}`, dateStamp)`.
- Calls `hmacSha256(kDate, region)`.
- Calls `hmacSha256(kRegion, service)`.
- Calls `hmacSha256(kService, "aws4_request")`.
- When the sig v4 key cache's size is at least 32:
  - Sets the oldest to `sigV4KeyCache.keys().next().value`.
  - If the oldest is present, removes the oldest from the sig v4 key cache.
- Saves the cache key in the sig v4 key cache.
- Returns the k signing.

*Source: [alchemy.ts:670–684](../../../../packages/vibestack/src/alchemy.ts#L670-L684)*

### `formatAmzDate(now)`

*Takes `now` (`Date`); returns `{ readonly amzDate: string; readonly dateStamp: string; }`.*

Calls `now.toISOString().replace(/[:-]|\.\d{3}/g, "")`, then returns `{ amzDate: iso, dateStamp: iso.slice(0, 8) }`.

*Source: [alchemy.ts:686–689](../../../../packages/vibestack/src/alchemy.ts#L686-L689)*

### `signS3Request(options)`

*Takes `options` (`{ readonly method: string; readonly host: string; readonly …`); returns map from text to text.*

- Calls `formatAmzDate(options.now ?? new Date())`.
- Sets the region to "auto".
- Sets the service to "s3".
- Sets the all headers to `{ host: options.host, "x-amz-content-sha256": options.payloadHash, "x-amz-date": am…`.
- Walks through each entry (`key` and `value`) in `Object.entries(options.extraHeaders ?? {})`:
  - Updates `allHeaders[key.toLowerCase()] = value.trim().replace(/[ \t]+/g, " ")`.
- Sorts `Object.keys(allHeaders)`.
- Joins `sortedNames.map((name) => `${name}:${allHeaders[name]}\n`)` with "".
- Joins `sortedNames` with ";".
- Joins `[
    options.method,
    options.canonicalUri,
    options.query,
    canonicalHeaders,
    signedHeaders,
    options.payloadHash,
  ]` with "\n".
- Sets the credential scope to ``${dateStamp}/${region}/${service}/aws4_request``.
- Joins `["AWS4-HMAC-SHA256", amzDate, credentialScope, sha256Hex(canonicalRequest)]` with "\n".
- Calls `sigV4SigningKey(options.secretAccessKey, dateStamp, region, service)`.
- Calls `createHmac("sha256", kSigning).update(stringToSign).digest("hex")`.
- Returns `{ ...allHeaders, authorization: `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${cre…`.

*Source: [alchemy.ts:691–732](../../../../packages/vibestack/src/alchemy.ts#L691-L732)*

### `cancelBody(response)`

*Takes `response` (`Response`).*

- Tries to await `response.body?.cancel()`; if that fails, returns.

*Source: [alchemy.ts:747–753](../../../../packages/vibestack/src/alchemy.ts#L747-L753)*

### `runWithConcurrency(items, limit, work)`

*Takes `items` (list of `T`), `limit` (number), and `work` (function returning async completion).*

- Sets the next to 0.
- Helper **`worker()`:**
  - While the next is below the items' length:
    - Sets the index to `next++`.
    - Awaits `work(items[index]!)`.
- Runs `Array.from({ length: Math.min(limit, items.length) }, worke…` concurrently.

*Source: [alchemy.ts:755–764](../../../../packages/vibestack/src/alchemy.ts#L755-L764)*

### `buildR2BucketClient(transport)`

*Takes `transport` (`R2Transport`); returns `R2BucketClient`.*

- **`listKeys(prefix)`** — Returns `(await transport.list(prefix)).keys`.
- **`listChildren(prefix)`:**
  - Sets the normalized to ``${prefix}/`` when the prefix is non-empty and the prefix does not end with "/", otherwise the prefix.
  - Awaits `transport.list(normalized, "/")`.
  - Filters `children.map((entry) => entry.slice(normalized.length).replace(/\/$/, ""))` to items `Boolean`.
- **`read(key)`:**
  - Awaits `transport.sendObject({ method: "GET", key })`.
  - When the response's status is 404:
    - Awaits `cancelBody(response)`.
    - Returns nothing (`undefined`).
  - When the response's ok is missing:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `response.text()`.
  - Returns `{ text, version: response.headers.get("etag") ?? sha256Hex(text) }`.
- **`write(key, body, condition)`:**
  - Sets the headers to `{ "content-type": "application/json; charset=utf-8" }`.
  - Calls `Boolean(condition && "ifAbsent" in condition)`.
  - When the is create only exists:
    - Updates `headers["if-none-match"] = "*"`.
  - Otherwise:
    - If the condition exists and `"ifVersion" in condition`, updates `headers["if-match"] = condition.ifVersion`.
  - Awaits `transport.sendObject({ method: "PUT", key, body, headers, retryNetworkErrors: !isCreate…`.
  - When the condition exists and the response's status is 412 or the response's status is 409:
    - Awaits `cancelBody(response)`.
    - Returns nothing (`undefined`).
  - When the response's ok is missing:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `cancelBody(response)`.
  - Returns `response.headers.get("etag")` (falling back to `sha256Hex(body)`).
- **`delete(key, ifVersion)`:**
  - Sets the headers to `{ "if-match": ifVersion }` when the if version exists, otherwise nothing (`undefined`).
  - Awaits `transport.sendObject({ method: "DELETE", key, headers })`.
  - When the response's status is 404 or the if version exists and the response's status is 412 or the response's status is 409:
    - Awaits `cancelBody(response)`.
    - Returns.
  - When the response's ok is missing:
    - Awaits `cancelBody(response)`.
    - Throws `R2RequestError`.
  - Awaits `cancelBody(response)`.
- **`deleteMany(keys)`:**
  - Returns if the keys' length is missing.
  - When `transport.deleteBatch`:
    - Sets the chunks to an empty list.
    - For let i = 0; i < keys.length; i += 1000:
      - Appends `keys.slice(i, i + 1000)` to the chunks.
    - Awaits `transport.deleteBatch(chunks[0]!)`.
    - When the first handled is missing:
      - Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.
      - Returns.
    - If the chunks' length exceeds 1, awaits `runWithConcurrency(chunks.slice(1), 4, async (chunk) => { const handled = await transpo…`.
  - Otherwise:
    - Awaits `runWithConcurrency(keys, 10, (key) => this.delete(key))`.

*Source: [alchemy.ts:766–840](../../../../packages/vibestack/src/alchemy.ts#L766-L840)*

### `fetchWithR2Retry(send, maxRetries, retryNetworkErrors?)`

*Takes `send` (function returning async `Response`), `maxRetries` (number), and optional `retryNetworkErrors` (yes/no flag); asynchronously returns `Response`.*

- Takes the larger of `1` and `maxRetries + 1`.
- For let attempt = 1; ; attempt += 1:
  - Tries the following:
    - Awaits `send()`.
    - Returns the response if the attempt is at least the attempts or the r2 retryable statuses (`R2_RETRYABLE_STATUSES`) does not contain the response's status.
    - Awaits `cancelBody(response)`.
    If `error (error)` occurs:
      - Throws `error` if the retry network errors is missing or the attempt is at least the attempts.
  - Takes the smaller of `2_000` and `150 * 2 ** (attempt - 1)`.
  - Awaits `defaultSleep(Math.round(baseDelay * (0.75 + Math.random() * 0.5)))`.

*Source: [alchemy.ts:842–859](../../../../packages/vibestack/src/alchemy.ts#L842-L859)*

### `createS3R2Client(config)`

*Takes `config` (`Extract<R2BucketConfig, { readonly kind: "s3" }>`); returns `R2BucketClient`.*

- Sets the fetch function to the config's fetch (falling back to the global this' fetch).
- Takes the larger of `100` and `config.timeoutMs ?? 30_000`.
- Takes the larger of `0` and `config.maxRetries ?? 2`.
- Sets the endpoint to `new URL(config.endpoint ?? `https://${config.accountId}.r2.cloudflarestorage.com`)`.
- Strips trailing slashes from the endpoint's pathname.
- Helper **`request(options)`:**
  - Sets the canonical URI to ``${endpointPrefix}${encodeS3Path(config.bucket, options.key)}``.
  - Sets the query string to `canonicalQueryString(options.query)` when `options.query`, otherwise "".
  - Calls `sha256Hex(options.body ?? "")`.
  - Sets the URL to ``${endpoint.origin}${canonicalUri}${queryString ? `?${queryString}` : ""}``.
  - Delegates to `fetchWithR2Retry(() => { const signed = signS3Request({ method: options.method, host: e…`.
- Delegates to `buildR2BucketClient({ label: "R2 S3", async list(prefix, delimiter) { const keys: strin…`.

*Source: [alchemy.ts:861–950](../../../../packages/vibestack/src/alchemy.ts#L861-L950)*

### `createApiR2Client(config)`

*Takes `config` (`Extract<R2BucketConfig, { readonly kind: "api" }>`); returns `R2BucketClient`.*

- Sets the fetch function to the config's fetch (falling back to the global this' fetch).
- Takes the larger of `100` and `config.timeoutMs ?? 30_000`.
- Takes the larger of `0` and `config.maxRetries ?? 2`.
- Calls `(config.baseUrl ?? "https://api.cloudflare.com/client/v4").replace(/\/+$/, "")`.
- Sets the objects base to ``${baseUrl}/accounts/${encodeURIComponent(config.accountId)}/r2/buckets/${encodeURI…`.
- Sets the authentication header to `{ authorization: `Bearer ${config.apiToken}` }`.
- Helper **`encodeKeyPath(key)`** — Joins `key.split("/").map(encodeURIComponent)` with "/".
- Delegates to `buildR2BucketClient({ label: "Cloudflare R2 API", async list(prefix, delimiter) { const…`.

*Source: [alchemy.ts:952–1013](../../../../packages/vibestack/src/alchemy.ts#L952-L1013)*

### `createR2BucketClient(config)`

*Takes `config` (`R2BucketConfig`); returns `R2BucketClient`.*

- Branches on the config's kind:
  When `"s3"`:
    - Delegates to `createS3R2Client(config)`.
  When `"api"`:
    - Delegates to `createApiR2Client(config)`.
  Default:
    - Sets the exhaustive to the config.
    - Throws an error (`Unsupported R2BucketConfig: ${String(_exhaustive)}`).

*Source: [alchemy.ts:1015–1026](../../../../packages/vibestack/src/alchemy.ts#L1015-L1026)*

### `makeR2BucketObjects(config, adapter)`

*Takes `config` (`R2BucketConfig`) and `adapter` (`BucketEffectAdapter<E>`); returns `AlchemyBucketObjects<E>`.*

- Calls `createR2BucketClient(config)`.
- Helper **`toError(operation, cause)`:**
  - Sets the status to the cause's status when `cause instanceof R2RequestError`, otherwise nothing (`undefined`).
  - Sets the message to the cause's message when `cause instanceof Error`, otherwise ``R2 ${operation} failed: ${String(cause)}``.
  - Delegates to `adapter.makeError({ message, ...(cause instanceof Error ? { cause } : {}), ...(status !…`.
- **`listKeys(prefix)`** — Delegates to `adapter.tryPromise({ try: () => client.listKeys(prefix), catch: (cause) => toError("lis…`.
- **`listChildren(prefix)`** — Delegates to `adapter.tryPromise({ try: () => client.listChildren(prefix), catch: (cause) => toError(…`.
- **`read(key)`** — Delegates to `adapter.tryPromise({ try: () => client.read(key), catch: (cause) => toError("read", cau…`.
- **`write(key, body, condition)`** — Delegates to `adapter.tryPromise({ try: () => client.write(key, body, condition), catch: (cause) => t…`.
- **`delete(key, ifVersion)`** — Delegates to `adapter.tryPromise({ try: () => client.delete(key, ifVersion), catch: (cause) => toErro…`.
- **`deleteMany(keys)`** — Delegates to `adapter.tryPromise({ try: () => client.deleteMany(keys), catch: (cause) => toError("del…`.

*Source: [alchemy.ts:1028–1050](../../../../packages/vibestack/src/alchemy.ts#L1028-L1050)*

### `HYPERDRIVE_LOOKUP_TYPE_ID`

*Returns same type as `HYPERDRIVE_LOOKUP_TYPE_ID`.*

Calls `Symbol.for("alchemy/Cloudflare/Hyperdrive/ConnectionLookup")`.

*Source: [alchemy.ts:1052](../../../../packages/vibestack/src/alchemy.ts#L1052)*

### `createHyperdriveRef(options)`

*Takes `options` (`HyperdriveRefOptions<TDev, TResult>`); returns `TResult`.*

```mermaid
flowchart TD
    s1(["createHyperdriveRef"])
    s2["Trims whitespace from options.id"]
    s1 --> s2
    s3{"the ID is missing?"}
    s2 --> s3
    s4["Fail: an error (Hyperdrive reference requir…"]
    s3 -- "Yes" --> s4
    s5["Trims whitespace from options.hyperdriveId"]
    s3 --> s5
    s6{"the hyperdrive ID is missing?"}
    s5 --> s6
    s7["Fail: an error (Hyperdrive reference ${id} …"]
    s6 -- "Yes" --> s7
    s8["Set reference"]
    s6 --> s8
    s9{"the reference is not a connection lookup?"}
    s8 --> s9
    s10["Fail: an error (Invalid Hyperdrive lookup r…"]
    s9 -- "Yes" --> s10
    s11(["Return ref"])
    s9 --> s11
```

- Trims whitespace from `options.id`.
- Throws an error ("Hyperdrive reference requires a non-empty id") if the ID is missing.
- Trims whitespace from `options.hyperdriveId`.
- Throws an error (`Hyperdrive reference "${id}" requires a non-empty hyperdriveId`) if the hyperdrive ID is missing.
- Sets the reference to an object containing `Type` and `LogicalId`.
- Throws an error (`Invalid Hyperdrive lookup reference for "${id}"`) if the reference is not a connection lookup.
- Returns the reference.

*Source: [alchemy.ts:1054–1074](../../../../packages/vibestack/src/alchemy.ts#L1054-L1074)*

### `loadFromOrigin(from)`

*Takes `from` (text or `URL`); returns function returning async any value.*

Sets the origin to the from (falling back to `pathToFileURL(path.join(process.cwd(), "package.json"))`), calls `createRequire(origin)`, and returns `(specifier: string) => import(pathToFileURL(req.resolve(specifier)).href)`.

*Source: [alchemy.ts:1076–1080](../../../../packages/vibestack/src/alchemy.ts#L1076-L1080)*

### `workerOnlyProviders(options?)`

*Takes optional `options` (`WorkerOnlyProvidersOptions`); asynchronously returns `Layer<ROut, never, never>`.*

```mermaid
flowchart TD
    s1(["workerOnlyProviders"])
    s2["loadFromOrigin(options.from)"]
    s1 --> s2
    s3{"options.localOnly?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["concurrent"]
    s3 --> s5
    s6["Runs CredentialsMod.fromAuthProvider() then a…"]
    s5 --> s6
    s7["class CloudflareProviders extends ProviderMod…"]
    s6 --> s7
    s8["Runs LayerMod.effect(CloudflareProviders, Pro…"]
    s7 --> s8
    s9{"CommandMod exists?"}
    s8 --> s9
    s10["layer = layer.pipe(LayerMod.provideMerge(Co…"]
    s9 -- "Yes" --> s10
    s11["Runs layer then applies LayerMod.provideMerge…"]
    s9 --> s11
```

- Calls `loadFromOrigin(options.from)`.
- When `options.localOnly`:
  - Runs `load("effect/Layer")` and `load("alchemy/Provider")` and `load("alchemy/Local/ProviderLayer")` and `load("@alchemy.run/cloudflare/Workers/Worker")` and `load("@alchemy.run/cloudflare/Workers/LocalWorkerProvider")` and `load("@alchemy.run/cloudflare/LocalRuntime")` and `load("@alchemy.run/cloudflare/CloudflareEnvironment")` and `load("@alchemy.run/cloudflare/Auth/AuthProvider")` and `load("alchemy/Auth/Credentials")` and `load("alchemy/Auth/Profile")` and `load("alchemy/Random")` and `options.includeCommands ? load("alchemy/Command") : Promise…` concurrently.
  - Runs `CfEnvMod.fromProfile()` through `LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive)`.
  - Runs `LocalWorkerMod.LocalWorkerProvider()` through `LayerMod.provide(LocalRuntimeMod.localRuntimeServices())`.
  - Calls `ProviderLayerMod.dual(WorkerMod.Worker, { local: () => localWorkerLayer, live: () => La…`.
  - Reads `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}`.
  - Runs `LayerMod.effect(CloudflareProviders, ProviderMod.…` through `LayerMod.provide(dualWorkerProvider) → LayerMod.provideMerge(RandomMod.RandomProvider()) → LayerMod.provideMerge(cfEnvLive)`.
  - If `CommandMod` exists, updates the layer to `layer.pipe(LayerMod.provideMerge(CommandMod.providers()))`.
  - Runs `layer` through `LayerMod.orDie`.
- Runs `load("effect/Layer")` and `load("alchemy/Provider")` and `load("@alchemy.run/cloudflare/Workers/Worker")` and `load("@alchemy.run/cloudflare/Workers/WorkerProvider")` and `load("@alchemy.run/cloudflare/Credentials")` and `load("@alchemy.run/cloudflare/CloudflareEnvironment")` and `load("@alchemy.run/cloudflare/Access")` and `load("@alchemy.run/cloudflare/Auth/AuthProvider")` and `load("alchemy/Auth/Credentials")` and `load("alchemy/Auth/Profile")` and `load("alchemy/Util/Http1Dispatcher")` and `load("alchemy/Random")` and `options.includeCommands ? load("alchemy/Command") : Promise…` concurrently.
- Runs `CredentialsMod.fromAuthProvider()` through `LayerMod.provideMerge(CfEnvMod.fromProfile()) → LayerMod.provideMerge(AuthMod.CloudflareAuth) → LayerMod.provideMerge(AccessMod.AccessLive) → LayerMod.provideMerge(ProfStoreMod.ProfileStoreLive) → LayerMod.provideMerge(CredsStoreMod.CredentialsStoreLive) → LayerMod.provideMerge(Http1Mod.Http1FetchHttpClient)`.
- Reads `class CloudflareProviders extends ProviderMod.ProviderCollection()("Cloudflare") {}`.
- Runs `LayerMod.effect(CloudflareProviders, ProviderMod.…` through `LayerMod.provide(WorkerProviderMod.WorkerProvider()) → LayerMod.provideMerge(RandomMod.RandomProvider())`.
- If `CommandMod` exists, updates the layer to `layer.pipe(LayerMod.provideMerge(CommandMod.providers()))`.
- Runs `layer` through `LayerMod.provideMerge(apiLive) → LayerMod.orDie`.

*Source: [alchemy.ts:1082–1164](../../../../packages/vibestack/src/alchemy.ts#L1082-L1164)*

### `resolveAlchemyStateLayer(options?)`

*Takes optional `options` (`ResolveAlchemyStateOptions`); asynchronously returns `Layer<TState, never, never>`.*

- Sets the environment to the options' environment (falling back to the process' environment).
- Calls `loadFromOrigin(options.from)`.
- When the environment's alchemy state store is "cloudflare":
  - Awaits `load("@alchemy.run/cloudflare/StateStore")`.
  - Delegates to `StateStoreMod.state({ ...(env.CLOUDFLARE_ACCOUNT_ID ? { accountId: env.CLOUDFLARE_ACCOU…`.
- Sets the bucket to the environment's r2 state bucket.
- Sets the account ID to the environment's cloudflare account ID.
- Sets the access key ID to the environment's r2 state access key ID.
- Sets the secret access key to the environment's r2 state secret access key.
- When the bucket exists and the account ID exists and the access key ID exists and the secret access key exists:
  - Runs `load("effect/Effect")` and `load("effect/Layer")` and `load("effect/Scope")` and `load("alchemy/State/BucketState")` and `load("alchemy/State/State")` concurrently.
  - Calls `makeR2BucketObjects( { kind: "s3", accountId, bucket, accessKeyId, secretAccessKey }, {…`.
  - Delegates to `LayerMod.effect( StateMod.State, EffectMod.gen(function* () { const context = yield* Ef…`.
- Awaits `load("alchemy/State/LocalState")`.
- Delegates to `LocalStateMod.localState()`.

*Source: [alchemy.ts:1166–1218](../../../../packages/vibestack/src/alchemy.ts#L1166-L1218)*

### `boundedJsonBody(request, maxBytes?)`

Read and parse a JSON Request body with a strict byte cap, cancelling the stream immediately on overflow.

*Takes `request` (`Request`) and optional `maxBytes` (number); asynchronously returns `BoundedJsonResult<T>`.*

```mermaid
flowchart TD
    s1(["boundedJsonBody"])
    s2["takes the larger of 1 and maxBytes"]
    s1 --> s2
    s3["request.headers.get(content-length)"]
    s2 --> s3
    s4{"the declared is set?"}
    s3 --> s4
    s5["Number(declared)"]
    s4 -- "Yes" --> s5
    s6{"the request's body is missing?"}
    s4 --> s6
    s7["Return { ok: false, status: 400, error: JSO…"]
    s6 -- "Yes" --> s7
    s8["Set decoder"]
    s6 --> s8
    s9["request.body.getReader()"]
    s8 --> s9
    s10["Set received"]
    s9 --> s10
    s11["Set text"]
    s10 --> s11
    s12["Protected scope + error handlers"]
    s11 --> s12
```

- Takes the larger of `1` and `maxBytes`.
- Calls `request.headers.get("content-length")`.
- When the declared is set:
  - Parses the declared as a number.
  - When the parsed length is a valid number exceeding the limit:
    - Awaits `request.body?.cancel()`.
    - Returns an object containing `ok`, `status`, `error`, and `limit`.
- Returns an object containing `ok`, `status`, and `error` if the request's body is missing.
- Sets the decoder to `new TextDecoder("utf-8", { fatal: true })`.
- Calls `request.body.getReader()`.
- Sets the received to 0.
- Sets the text to "".
- Tries the following:
  - Awaits `reader.read()`.
  - While the step's done is missing:
    - Updates `received += step.value.byteLength`.
    - When the received exceeds the limit:
      - Awaits `reader.cancel()`.
      - Returns an object containing `ok`, `status`, `error`, and `limit`.
    - Updates `text += decoder.decode(step.value, { stream: true })`.
    - Updates the step to `await reader.read()`.
  - Updates `text += decoder.decode()`.
  - Returns `{ ok: true, value: JSON.parse(text) as T }`.
  On failure:
    - Awaits `reader.cancel().catch(() => undefined)`.
    - Returns an object containing `ok`, `status`, and `error`.
  Always afterwards: calls `reader.releaseLock()`.

*Source: [alchemy.ts:1228–1267](../../../../packages/vibestack/src/alchemy.ts#L1228-L1267)*

### `DEFAULT_SECURITY_HEADERS`

| Key | Value |
| :--- | :--- |
| `X-Content-Type-Options` | "nosniff" |
| `X-Frame-Options` | "DENY" |
| `Referrer-Policy` | "strict-origin-when-cross-origin" |
| `Permissions-Policy` | "camera=(), microphone=(), geolocation=()" |

*Source: [alchemy.ts:1269–1274](../../../../packages/vibestack/src/alchemy.ts#L1269-L1274)*

### `securityHeaders(overrides?)`

Baseline defensive HTTP response headers for Worker responses, merged with optional overrides.

*Takes optional `overrides` (`Readonly<Record<string, string>>`); returns map from text to text.*

Returns `overrides ? { ...DEFAULT_SECURITY_HEADERS, ...overrides } : { ...DEFAULT_SECURITY_HEADERS…`.

*Source: [alchemy.ts:1277–1279](../../../../packages/vibestack/src/alchemy.ts#L1277-L1279)*

### `constantTimeTokenEqual(provided, expected)`

Constant-time bearer/API token comparison via SHA-256 digests and XOR accumulation (Web Crypto compatible).

*Takes `provided` (text) and `expected` (text); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["constantTimeTokenEqual"])
    s2{"the provided is missing or the expected is …?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["concurrent"]
    s2 --> s4
    s5["Set a"]
    s4 --> s5
    s6["Set b"]
    s5 --> s6
    s7{"the a's length is not the b's length?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["Set diff"]
    s7 --> s9
    s10["For let i = 0; i a.length; i++"]
    s9 --> s10
    s11(["Return diff === 0"])
    s10 --> s11
```

- Returns false if the provided is missing or the expected is missing.
- Runs `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…` and `globalThis.crypto.subtle.digest("SHA-256", WORKER_TEXT_ENCO…` concurrently.
- Sets `a` to `new Uint8Array(left)`.
- Sets `b` to `new Uint8Array(right)`.
- Returns false if the a's length is not the b's length.
- Sets the diff to 0.
- For let i = 0; i < a.length; i++:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [alchemy.ts:1282–1294](../../../../packages/vibestack/src/alchemy.ts#L1282-L1294)*
