# registry.ts

*Source: [packages/vibestack/src/emulate/registry.ts](../../../../../packages/vibestack/src/emulate/registry.ts) · TypeScript · rev `e12dcfdc461d`*

## Data Shapes & Contracts

### `EmulatorEntry` *(Data Shape)* · [registry.ts:28–44](../../../../../packages/vibestack/src/emulate/registry.ts#L28-L44)

Single emulated external service entry recorded in `emulators/manifest.json`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |
| **kind** | `EmulatorKind` | required, read-only |
| **provider** | `EmulatorProvider` | required, read-only |
| **baseUrlEnv** | text | required, read-only |
| **docsUrl** | text | optional, read-only |
| **files** | list of text | required, read-only |
| **status** | `EmulatorVerificationStatus` | required, read-only |
| **contractHash** | text | required, read-only |
| **verifiedAt** | text | optional, read-only |
| **verifiedEndpoints** | list of text | optional, read-only |
| **capturesDir** | text | optional, read-only |
| **notes** | text | optional, read-only |
| **startCommand** | text | optional, read-only |
| **port** | number | optional, read-only |
| **healthPath** | text | optional, read-only |

### `EmulatorManifest` *(Data Shape)* · [registry.ts:47–54](../../../../../packages/vibestack/src/emulate/registry.ts#L47-L54)

Root manifest schema persisted at `emulators/manifest.json`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required, read-only |
| **entries** | list of `EmulatorEntry` | required, read-only |
| **ignoreHosts** | list of text | optional, read-only |
| **ignoreDirs** | list of text | optional, read-only |

### `ResolvedEmulatorEntry` *(Data Shape)* · [registry.ts:57–62](../../../../../packages/vibestack/src/emulate/registry.ts#L57-L62)

Entry decorated with live hash resolution and staleness diagnostics.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **currentContractHash** | text | required, read-only |
| **effectiveStatus** | `EmulatorVerificationStatus` | required, read-only |
| **missingFiles** | list of text | required, read-only |
| **reason** | text | optional, read-only |

### `ResolvedManifestStatus` *(Data Shape)* · [registry.ts:65–75](../../../../../packages/vibestack/src/emulate/registry.ts#L65-L75)

Summary of resolved verification statuses across all manifest entries.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manifestPath** | text | required, read-only |
| **exists** | yes/no flag | required, read-only |
| **entries** | list of `ResolvedEmulatorEntry` | required, read-only |
| **summary** | `{ readonly total: number; readonly verified: number; readonly unverifie…` | required, read-only |

### `ExternalServiceReference` *(Data Shape)* · [registry.ts:358–364](../../../../../packages/vibestack/src/emulate/registry.ts#L358-L364)

Single external-service reference discovered in source code.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | "url", "env", "sdk", or "http-client" | required, read-only |
| **service** | text | required, read-only |
| **value** | text | required, read-only |
| **file** | text | required, read-only |
| **line** | number | required, read-only |

### `AuditedExternalService` *(Data Shape)* · [registry.ts:367–372](../../../../../packages/vibestack/src/emulate/registry.ts#L367-L372)

Aggregated external service finding cross-referenced against `emulators/manifest.json`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |
| **covered** | yes/no flag | required, read-only |
| **manifestEntry** | `ResolvedEmulatorEntry` | optional, read-only |
| **references** | list of `ExternalServiceReference` | required, read-only |

### `ExternalServiceAudit` *(Data Shape)* · [registry.ts:375–385](../../../../../packages/vibestack/src/emulate/registry.ts#L375-L385)

Full result returned by {@link auditExternalServices}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **root** | text | required, read-only |
| **scannedFiles** | number | required, read-only |
| **manifest** | `ResolvedManifestStatus` | required, read-only |
| **services** | list of `AuditedExternalService` | required, read-only |
| **covered** | list of `AuditedExternalService` | required, read-only |
| **uncovered** | list of `AuditedExternalService` | required, read-only |
| **httpClients** | list of `ExternalServiceReference` | required, read-only |
| **warnings** | list of text | required, read-only |

### `AuditExternalServicesOptions` *(Data Shape)* · [registry.ts:388–396](../../../../../packages/vibestack/src/emulate/registry.ts#L388-L396)

Options for {@link auditExternalServices}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manifestPath** | text | optional, read-only |
| **scanDirs** | list of text | optional, read-only |
| **ignoreHosts** | list of text | optional, read-only |
| **ignoreDirs** | list of text | optional, read-only |

### `FetchEmulatorLike` *(Data Shape)* · [registry.ts:1653–1659](../../../../../packages/vibestack/src/emulate/registry.ts#L1653-L1659)

Minimal Fetch-compatible handler interface matching `@emulators/core` and Web Fetch emulators.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | optional, read-only |
| **fetch** | `Response` or async `Response` | required |
| **reset** | nothing or async completion | optional |
| **snapshot** | any value or async any value | optional |
| **restore** | nothing or async completion | optional |

### `WrapEmulateServiceOptions` *(Data Shape)* · [registry.ts:1665–1669](../../../../../packages/vibestack/src/emulate/registry.ts#L1665-L1669)

Options for {@link wrapEmulateService}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |
| **target** | `EmulateServiceInput` | required, read-only |
| **options** | `EmulatorOptions` | optional, read-only |

### `WrappedEmulateService` *(Data Shape)* · [registry.ts:1672–1674](../../../../../packages/vibestack/src/emulate/registry.ts#L1672-L1674)

Running Vibestack-wrapped server over an external Fetch/`vercel-labs/emulate` handler.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **service** | text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`EmulatorKind`** | type | `"http" \| "website" \| "ws" \| "grpc" \| "llm" \| "voice" \| "image" \| "maps" \| "custom"` | [registry.ts:23](../../../../../packages/vibestack/src/emulate/registry.ts#L23) |
| **`EmulatorProvider`** | type | "emulate-builtin", "vibestack-custom", "local-model", or "canned-fixture" | [registry.ts:24](../../../../../packages/vibestack/src/emulate/registry.ts#L24) |
| **`EmulatorVerificationStatus`** | type | "verified", "unverified", or "stale" | [registry.ts:25](../../../../../packages/vibestack/src/emulate/registry.ts#L25) |
| **`EmulateServiceInput`** | type | Function or object accepted by {@link wrapEmulateService}. (function returning `Response` or `Promise<Response>)` or `FetchEmulatorLike`) | [registry.ts:1662](../../../../../packages/vibestack/src/emulate/registry.ts#L1662) |

## Behavior

### `DEFAULT_MANIFEST_PATH`

Default manifest location relative to project root.

*Returns `"emulators/manifest.json"`.*

Sets the default manifest path (`DEFAULT_MANIFEST_PATH`) to "emulators/manifest.json".

*Source: [registry.ts:21](../../../../../packages/vibestack/src/emulate/registry.ts#L21)*

### `normalizeRelPosix(file)`

*Takes `file` (text); returns text.*

Delegates to `file.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.

*Source: [registry.ts:81–83](../../../../../packages/vibestack/src/emulate/registry.ts#L81-L83)*

### `validateEntry(raw, index, source)`

*Takes `raw`, `index` (number), and `source` (text); returns `EmulatorEntry`.*

```mermaid
flowchart TD
    s1(["validateEntry"])
    s2{"the raw is not an object or the raw is not …?"}
    s1 --> s2
    s3["Fail: an error (${source}: entries[${index}…"]
    s2 -- "Yes" --> s3
    s4["Set rec"]
    s2 --> s4
    s5{"the rec's service is not a string or !rec.s…?"}
    s4 --> s5
    s6["Fail: an error (${source}: entries[${index}…"]
    s5 -- "Yes" --> s6
    s7{"the rec's kind is not a string or the valid…?"}
    s5 --> s7
    s8["Fail: an error"]
    s7 -- "Yes" --> s8
    s9{"the rec's provider is not a string or the v…?"}
    s7 --> s9
    s10["Fail: an error"]
    s9 -- "Yes" --> s10
    s11{"the rec's base URL environment is not a str…?"}
    s9 --> s11
    s12["Fail: an error (${source}: entries[${index}…"]
    s11 -- "Yes" --> s12
    s13{"the rec's files is not an array or rec.file…?"}
    s11 --> s13
    s14["Fail: an error (${source}: entries[${index}…"]
    s13 -- "Yes" --> s14
    s15{"the rec's status is not a string or the val…?"}
    s13 --> s15
    s16["Fail: an error"]
    s15 -- "Yes" --> s16
    s17{"the rec's contract hash is not a string?"}
    s15 --> s17
    s18["Fail: an error (${source}: entries[${index}…"]
    s17 -- "Yes" --> s18
    s19["Set verified endpoints"]
    s17 --> s19
    s20["Set start command"]
    s19 --> s20
    s21{"the rec's start command is present?"}
    s20 --> s21
    s22["Handle branch"]
    s21 -- "Yes" --> s22
    s23["Set port"]
    s21 --> s23
    s24{"the rec's port is present?"}
    s23 --> s24
    s25["Handle branch"]
    s24 -- "Yes" --> s25
```

- Throws an error (`${source}: entries[${index}] must be an object`) if the raw is not an object or the raw is not set or the raw is an array.
- Sets the rec to the raw.
- Throws an error (`${source}: entries[${index}].service must be a non-empty string`) if the rec's service is not a string or `!rec.service.trim()`.
- Throws an error if the rec's kind is not a string or the valid kinds (`VALID_KINDS`) does not contain the rec's kind.
- Throws an error if the rec's provider is not a string or the valid providers (`VALID_PROVIDERS`) does not contain the rec's provider.
- Throws an error (`${source}: entries[${index}].baseUrlEnv must be a string`) if the rec's base URL environment is not a string.
- Throws an error (`${source}: entries[${index}].files must be a string array`) if the rec's files is not an array or `rec.files.some((f) => typeof f !== "string")`.
- Throws an error if the rec's status is not a string or the valid statuses (`VALID_STATUSES`) does not contain the rec's status.
- Throws an error (`${source}: entries[${index}].contractHash must be a string`) if the rec's contract hash is not a string.
- Sets the verified endpoints to `Array.isArray(rec.verifiedEndpoints) ? rec.verifiedEndpoints.filter((ep): ep is str…`.
- Sets the start command to nothing (`undefined`).
- When the rec's start command is present:
  - Throws an error if the rec's start command is not a string or `!rec.startCommand.trim()`.
  - Updates the start command to `rec.startCommand.trim()`.
- Sets the port to nothing (`undefined`).
- When the rec's port is present:
  - Throws an error if the rec's port is not a number or the rec's port is not an integer or the rec's port is below 1 or the rec's port exceeds 65535.
  - Updates the port to the rec's port.
- Sets the health path to nothing (`undefined`).
- When the rec's health path is present:
  - Throws an error (`${source}: entries[${index}].healthPath must be a non-empty string`) if the rec's health path is not a string or `!rec.healthPath.trim()`.
  - Trims whitespace from `rec.healthPath`.
  - Updates the health path to `trimmedHealth.startsWith("/") ? trimmedHealth : `/${trimmed…`.
- Returns an object containing `service` and `provider`.

*Source: [registry.ts:85–154](../../../../../packages/vibestack/src/emulate/registry.ts#L85-L154)*

### `normalizeOptionalStringList(raw, fieldName, source, transform)`

*Takes `raw`, `fieldName` (text), `source` (text), and `transform` (function returning text); returns optional list of text.*

Returns nothing (`undefined`) if the raw is missing, throws an error (`${source}: ${fieldName} must be a string array`) if the raw is not an array or `raw.some((item) => typeof item !== "string")`, sorts `[...new Set(raw.map((item) => transform(item.trim())).filter(Boolean))]`, and returns whether the normalized's length exceeds `0 ? normalized : undefined`.

*Source: [registry.ts:156–168](../../../../../packages/vibestack/src/emulate/registry.ts#L156-L168)*

### `loadManifest(root, manifestPath?)`

Load and validate `emulators/manifest.json` (returning an empty manifest if absent).

*Takes `root` (text) and optional `manifestPath` (text); returns `EmulatorManifest`.*

```mermaid
flowchart TD
    s1(["loadManifest"])
    s2["Resolves path from root / manifestPath"]
    s1 --> s2
    s3{"!fs.existsSync(fullPath)?"}
    s2 --> s3
    s4["Return { version: 1, entries: [] }"]
    s3 -- "Yes" --> s4
    s5["Parses fs.readFileSync(fullPath, utf8) as JSON"]
    s3 --> s5
    s6{"the raw is not an object or the raw is not …?"}
    s5 --> s6
    s7["Fail: an error (${manifestPath}: manifest m…"]
    s6 -- "Yes" --> s7
    s8["Set rec"]
    s6 --> s8
    s9{"the rec's version is not 1?"}
    s8 --> s9
    s10["Fail: an error"]
    s9 -- "Yes" --> s10
    s11{"the rec's entries is not an array?"}
    s9 --> s11
    s12["Fail: an error (${manifestPath}: entries mu…"]
    s11 -- "Yes" --> s12
    s13["normalizeOptionalStringList(rec.ignoreHosts, …"]
    s11 --> s13
    s14["normalizeOptionalStringList(rec.ignoreDirs, i…"]
    s13 --> s14
    s15(["Return { version: 1, entries: rec.entries.…"])
    s14 --> s15
```

- Resolves path from `root` / `manifestPath`.
- Returns `{ version: 1, entries: [] }` if `!fs.existsSync(fullPath)`.
- Parses `fs.readFileSync(fullPath, "utf8")` as JSON.
- Throws an error (`${manifestPath}: manifest must be a JSON object`) if the raw is not an object or the raw is not set or the raw is an array.
- Sets the rec to the raw.
- Throws an error if the rec's version is not 1.
- Throws an error (`${manifestPath}: entries must be an array`) if the rec's entries is not an array.
- Calls `normalizeOptionalStringList(rec.ignoreHosts, "ignoreHosts", manifestPath, (h) => h.toLo…`.
- Calls `normalizeOptionalStringList(rec.ignoreDirs, "ignoreDirs", manifestPath, normalizeRelPos…`.
- Returns an object containing `version`, `entries`, and `idx`.

*Source: [registry.ts:171–195](../../../../../packages/vibestack/src/emulate/registry.ts#L171-L195)*

### `saveManifest(root, manifest, manifestPath?)`

Atomically write `emulators/manifest.json` with deterministically sorted entries.

*Takes `root` (text), `manifest` (`EmulatorManifest`), and optional `manifestPath` (text); returns text.*

- Resolves path from `root` / `manifestPath`.
- Sets the ignore hosts to `manifest.ignoreHosts ? [...new Set(manifest.ignoreHosts.map((h) => h.trim().toLower…`.
- Sets the ignore dirs to `manifest.ignoreDirs ? [...new Set(manifest.ignoreDirs.map((d) => normalizeRelPosix(…`.
- Sets the sorted to an object containing `version` and `entries`.
- Calls `saveJsonAtomic(fullPath, sorted)`.
- Returns the full path.

*Source: [registry.ts:198–214](../../../../../packages/vibestack/src/emulate/registry.ts#L198-L214)*

### `upsertManifestEntry(manifest, entry)`

Return a new manifest with `entry` inserted or replacing the existing entry for `entry.service`.

*Takes `manifest` (`EmulatorManifest`) and `entry` (`EmulatorEntry`); returns `EmulatorManifest`.*

Filters the manifest's entries to items where its service is not the entry's service, appends the entry to the filtered, sorts `filtered`, and returns an object containing `version`, `entries`, and `ignoreHosts`.

*Source: [registry.ts:217–227](../../../../../packages/vibestack/src/emulate/registry.ts#L217-L227)*

### `resolveSafeContractPath(resolvedRoot, rel)`

*Takes `resolvedRoot` (text) and `rel` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveSafeContractPath"])
    s2{"the direction is absolute?"}
    s1 --> s2
    s3["Fail: an error (Emulator contract file must…"]
    s2 -- "Yes" --> s3
    s4["Set canonical root"]
    s2 --> s4
    s5["Resolves path from canonicalRoot / rel"]
    s4 --> s5
    s6["Computes relative path from canonicalRoot to …"]
    s5 --> s6
    s7{"the relative is or the relative starts with…?"}
    s6 --> s7
    s8["Fail: an error (Emulator contract file esca…"]
    s7 -- "Yes" --> s8
    s9{"fs.existsSync(abs)?"}
    s7 --> s9
    s10["fs.realpathSync(abs)"]
    s9 -- "Yes" --> s10
    s11["fs.lstatSync(abs, { throwIfNoEntry: false })"]
    s9 --> s11
    s12{"lstat?.isSymbolicLink()?"}
    s11 --> s12
    s13["Resolves path from path.dirname(abs) / fs.r…"]
    s12 -- "Yes" --> s13
    s14(["Return abs"])
    s12 --> s14
```

- Throws an error (`Emulator contract file must be relative to project root: ${rel}`) if the direction is absolute.
- Sets the canonical root to `fs.realpathSync(resolvedRoot)` when `fs.existsSync(resolvedRoot)`, otherwise the resolved root.
- Resolves path from `canonicalRoot` / `rel`.
- Computes relative path from `canonicalRoot` to `abs`.
- Throws an error (`Emulator contract file escapes project root: ${rel}`) if the relative is "" or the relative starts with ".." or the relative is absolute.
- When `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)`.
  - Computes relative path from `canonicalRoot` to `realAbs`.
  - Throws an error (`Emulator contract file escapes project root via symlink: ${rel}`) if the real direction is "" or the real direction starts with ".." or the real direction is absolute.
  - Returns the real abs.
- Calls `fs.lstatSync(abs, { throwIfNoEntry: false })`.
- When `lstat?.isSymbolicLink()`:
  - Resolves path from `path.dirname(abs)` / `fs.readlinkSync(abs)`.
  - Computes relative path from `canonicalRoot` to `target`.
  - Throws an error (`Emulator contract file escapes project root via symlink: ${rel}`) if the target direction is "" or the target direction starts with ".." or the target direction is absolute.
- Returns the abs.

*Source: [registry.ts:229–256](../../../../../packages/vibestack/src/emulate/registry.ts#L229-L256)*

### `inspectContractFiles(root, files)`

*Takes `root` (text) and `files` (list of text); returns `{ readonly contractHash: string; readonly missingFiles: readonly string[]; }`.*

- Resolves path from `root`.
- Calls `createHash("sha256")`.
- Calls `hash.update("vibestack-emulator-contract-v1\0")`.
- Sorts `[...new Set(files.map(normalizeRelPosix))]`.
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
- Returns an object containing `contractHash` and `missingFiles`.

*Source: [registry.ts:258–280](../../../../../packages/vibestack/src/emulate/registry.ts#L258-L280)*

### `computeContractHash(root, files)`

Compute deterministic SHA-256 hash over an emulator's source/fixture files relative to `root`.

*Takes `root` (text) and `files` (list of text); returns text.*

Returns `inspectContractFiles(root, files).contractHash`.

*Source: [registry.ts:283–285](../../../../../packages/vibestack/src/emulate/registry.ts#L283-L285)*

### `resolveManifestStatus(root, manifest, manifestPath?)`

Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.

*Takes `root` (text), `manifest` (`EmulatorManifest`), and optional `manifestPath` (text); returns `ResolvedManifestStatus`.*

- Resolves path from `root` / `manifestPath`.
- Checks whether `fullPath` exists.
- Sets the verified to 0.
- Sets the unverified to 0.
- Sets the stale to 0.
- Transforms each item of the manifest's entries.
- Returns an object containing `manifestPath`, `exists`, `summary`, and `total`.

*Source: [registry.ts:292–351](../../../../../packages/vibestack/src/emulate/registry.ts#L292-L351)*

### `RUST_SDK_TO_SERVICE`

| Key | Value |
| :--- | :--- |
| `async_openai` | "openai" |
| `anthropic_sdk` | "anthropic" |
| `async_stripe` | "stripe" |
| `octocrab` | "github" |
| `slack_morphism` | "slack" |
| `teloxide` | "telegram" |

*Source: [registry.ts:502–509](../../../../../packages/vibestack/src/emulate/registry.ts#L502-L509)*

### `PYTHON_SDK_TO_SERVICE`

| Key | Value |
| :--- | :--- |
| `openai` | "openai" |
| `anthropic` | "anthropic" |
| `google.genai` | "google-ai" |
| `stripe` | "stripe" |
| `slack_sdk` | "slack" |
| `twilio` | "twilio" |
| `resend` | "resend" |
| `boto3` | "aws" |
| `botocore` | "aws" |
| `github` | "github" |
| `cartesia` | "cartesia" |
| `elevenlabs` | "elevenlabs" |
| `deepgram` | "deepgram" |
| `sendgrid` | "sendgrid" |

*Source: [registry.ts:511–526](../../../../../packages/vibestack/src/emulate/registry.ts#L511-L526)*

### `SWIFT_SDK_TO_SERVICE`

| Key | Value |
| :--- | :--- |
| `Stripe` | "stripe" |
| `StripePaymentSheet` | "stripe" |
| `OpenAI` | "openai" |

*Source: [registry.ts:528–532](../../../../../packages/vibestack/src/emulate/registry.ts#L528-L532)*

### `inferPythonOutboundClient(modPath, imported?)`

*Takes `modPath` (text) and optional `imported` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["inferPythonOutboundClient"])
    s2{"the mod path is urllib.request or the mod p…?"}
    s1 --> s2
    s3["Return urllib.request"]
    s2 -- "Yes" --> s3
    s4{"the mod path is urllib and the imported exi…?"}
    s2 --> s4
    s5["Return urllib.request"]
    s4 -- "Yes" --> s5
    s6["Set top"]
    s4 --> s6
    s7{"the python HTTP clients (PYTHON_HTTP_CLIENT…?"}
    s6 --> s7
    s8["Return top"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

Returns "urllib.request" if the mod path is "urllib.request" or the mod path starts with "urllib.request.", returns "urllib.request" if the mod path is "urllib" and the imported exists and `/\brequest\b/.test(imported)`, sets the top to `modPath.split(".")[0]`, and returns the top when the python HTTP clients (`PYTHON_HTTP_CLIENTS`) already contains the top, otherwise returns nothing (`undefined`).

*Source: [registry.ts:543–549](../../../../../packages/vibestack/src/emulate/registry.ts#L543-L549)*

### `normalizeServiceSlug(raw)`

*Takes `raw` (text); returns text.*

Delegates to `raw .toLowerCase() .replaceAll("_", "-") .replace(/[^a-z0-9-]+/g, "-") .replace(/^-+|-+…`.

*Source: [registry.ts:560–566](../../../../../packages/vibestack/src/emulate/registry.ts#L560-L566)*

### `inferServiceFromSdk(specifier)`

*Takes `specifier` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["inferServiceFromSdk"])
    s2{"the specifier starts with . or the specifie…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Splits specifier on /"]
    s2 --> s4
    s5["Set package name"]
    s4 --> s5
    s6{"Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)?"}
    s5 --> s6
    s7["Return KNOWN_SDK_TO_SERVICE[pkgName]"]
    s6 -- "Yes" --> s7
    s8{"the package name starts with @aws-sdk/?"}
    s6 --> s8
    s9["Return aws"]
    s8 -- "Yes" --> s9
    s10{"the package name starts with @octokit/?"}
    s8 --> s10
    s11["Return github"]
    s10 -- "Yes" --> s11
    s12(["Return undefined"])
    s10 --> s12
```

- Returns nothing (`undefined`) if the specifier starts with "." or the specifier starts with "/" or the specifier starts with "node:".
- Splits `specifier` on "/".
- Sets the package name to ``${parts[0]}/${parts[1]}`` when the specifier starts with "@" and the parts' length is at least 2, otherwise `parts[…`.
- Returns the entry for the package name in KNOWN_SDK_TO_SERVICE if `Object.hasOwn(KNOWN_SDK_TO_SERVICE, pkgName)`.
- Returns "aws" if the package name starts with "@aws-sdk/".
- Returns "github" when the package name starts with "@octokit/", otherwise returns nothing (`undefined`).

*Source: [registry.ts:568–576](../../../../../packages/vibestack/src/emulate/registry.ts#L568-L576)*

### `inferServiceFromRustCrate(crateName)`

*Takes `crateName` (text); returns optional text.*

Returns the entry for the crate name in RUST_SDK_TO_SERVICE if `Object.hasOwn(RUST_SDK_TO_SERVICE, crateName)`, then returns "aws" when the crate name starts with "aws_sdk_", otherwise returns nothing (`undefined`).

*Source: [registry.ts:578–582](../../../../../packages/vibestack/src/emulate/registry.ts#L578-L582)*

### `inferServiceFromPythonModule(modPath)`

*Takes `modPath` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["inferServiceFromPythonModule"])
    s2{"Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPat…?"}
    s1 --> s2
    s3["Return PYTHON_SDK_TO_SERVICE[modPath]"]
    s2 -- "Yes" --> s3
    s4["Splits modPath on ."]
    s2 --> s4
    s5{"the segments' length is at least 2?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set top"]
    s5 --> s7
    s8{"Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)?"}
    s7 --> s8
    s9["Return PYTHON_SDK_TO_SERVICE[top]"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

- Returns the entry for the mod path in PYTHON_SDK_TO_SERVICE if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, modPath)`.
- Splits `modPath` on ".".
- When the segments' length is at least 2:
  - Sets the two to ``${segments[0]}.${segments[1]}``.
  - Returns the entry for the two in PYTHON_SDK_TO_SERVICE if `Object.hasOwn(PYTHON_SDK_TO_SERVICE, two)`.
- Sets the top to the first item in the segments.
- Returns the entry for the top in PYTHON_SDK_TO_SERVICE when `Object.hasOwn(PYTHON_SDK_TO_SERVICE, top)`, otherwise returns nothing (`undefined`).

*Source: [registry.ts:584–594](../../../../../packages/vibestack/src/emulate/registry.ts#L584-L594)*

### `inferServiceFromKotlinImport(importPath)`

*Takes `importPath` (text); returns optional text.*

- Walks through each entry (`prefix` and `service`) in the kotlin sdk prefix to service (`KOTLIN_SDK_PREFIX_TO_SERVICE`):
  - Returns the service if the import path is the prefix or the import path starts with `${prefix}.`.
- Returns nothing (`undefined`).

*Source: [registry.ts:596–601](../../../../../packages/vibestack/src/emulate/registry.ts#L596-L601)*

### `inferHttpClientFromKotlinImport(importPath)`

*Takes `importPath` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["inferHttpClientFromKotlinImport"])
    s2{"the import path is okhttp3 or the import pa…?"}
    s1 --> s2
    s3["Return okhttp3"]
    s2 -- "Yes" --> s3
    s4{"the import path is io.ktor.client or the im…?"}
    s2 --> s4
    s5["Return ktor"]
    s4 -- "Yes" --> s5
    s6{"the import path is retrofit2 or the import …?"}
    s4 --> s6
    s7["Return retrofit2"]
    s6 -- "Yes" --> s7
    s8(["Return undefined"])
    s6 --> s8
```

Returns "okhttp3" if the import path is "okhttp3" or the import path starts with "okhttp3.", returns "ktor" if the import path is "io.ktor.client" or the import path starts with "io.ktor.client.", and returns "retrofit2" when the import path is "retrofit2" or the import path starts with "retrofit2.", otherwise returns nothing (`undefined`).

*Source: [registry.ts:603–608](../../../../../packages/vibestack/src/emulate/registry.ts#L603-L608)*

### `isReservedRfc2606Host(lowerHost)`

*Takes `lowerHost` (text); returns yes/no flag.*

Returns whether the lower host is "invalid" or the lower host ends with ".invalid" or the lower host is "example" or `l…`.

*Source: [registry.ts:612–630](../../../../../packages/vibestack/src/emulate/registry.ts#L612-L630)*

### `isIgnoredHost(lowerHost, ignoreHosts)`

*Takes `lowerHost` (text) and `ignoreHosts` (list of text); returns yes/no flag.*

- Walks through each pattern in the ignore hosts:
  - Sets the clean to `pattern.slice(2)` when the pattern starts with "*.", otherwise the pattern.
  - If the clean exists, returns true if the lower host is the clean or the lower host ends with `.${clean}`.
- Returns false.

*Source: [registry.ts:632–639](../../../../../packages/vibestack/src/emulate/registry.ts#L632-L639)*

### `isIgnoredDir(relPath, ignoreDirs)`

*Takes `relPath` (text) and `ignoreDirs` (list of text); returns yes/no flag.*

- Calls `normalizeRelPosix(relPath)`.
- Walks through each directory in the ignore dirs:
  - Returns true if the norm is the directory or the norm starts with `${dir}/`.
- Returns false.

*Source: [registry.ts:641–647](../../../../../packages/vibestack/src/emulate/registry.ts#L641-L647)*

### `inferServiceFromHost(hostname, pathname, ignoreHosts)`

*Takes `hostname` (text), `pathname` (text), and `ignoreHosts` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["inferServiceFromHost"])
    s2["hostname.toLowerCase()"]
    s1 --> s2
    s3{"the ignored URL hosts (IGNORED_URL_HOSTS) a…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the lower is maps.googleapis.com or the low…?"}
    s3 --> s5
    s6["Return google-maps"]
    s5 -- "Yes" --> s6
    s7["For each [regex, service] in KNOWN_HOST_TO_SE…"]
    s5 --> s7
    s8["Filters lower.split(.) (Boolean)"]
    s7 --> s8
    s9{"the labels' length is at least 2?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["normalizeServiceSlug(lower)"]
    s9 --> s11
```

- Calls `hostname.toLowerCase()`.
- Returns nothing (`undefined`) if the ignored URL hosts (`IGNORED_URL_HOSTS`) already contains the lower or the lower is reserved rfc2606 host or `isIgnoredHost(lower, ignoreHosts)`.
- Returns "google-maps" if the lower is "maps.googleapis.com" or the lower ends with "googleapis.com" and `pathname.includes("/maps")`.
- Walks through each entry (`regex` and `service`) in the known host to service (`KNOWN_HOST_TO_SERVICE`):
  - Returns the service if `regex.test(lower)`.
- Filters `lower.split(".")` to items `Boolean`.
- When the labels' length is at least 2:
  - Sets the core to `labels[labels.length - 2]`.
  - If the core exists and the core is not "co" and the core is not "com", delegates to `normalizeServiceSlug(core)`.
- Delegates to `normalizeServiceSlug(lower)`.

*Source: [registry.ts:649–664](../../../../../packages/vibestack/src/emulate/registry.ts#L649-L664)*

### `inferServiceFromEnv(envVar)`

*Takes `envVar` (text); returns text.*

Calls `envVar .replace(/^(?:VITE|NEXT_PUBLIC|PUBLIC)_/, "") .replace( /_(?:API_KEY|BASE_URL|AP…`, then delegates to `normalizeServiceSlug(stripped)`.

*Source: [registry.ts:666–674](../../../../../packages/vibestack/src/emulate/registry.ts#L666-L674)*

### `parsePnpmWorkspaceGlobs(root)`

*Takes `root` (text); returns optional `{ readonly includes: string[]; readonly excludes: string[]; }`.*

```mermaid
flowchart TD
    s1(["parsePnpmWorkspaceGlobs"])
    s2["Builds path from root / pnpm-workspace.yaml"]
    s1 --> s2
    s3{"!fs.existsSync(wsFile)?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Reads file wsFile"]
    s3 --> s5
    s6["Set includes"]
    s5 --> s6
    s7["Set excludes"]
    s6 --> s7
    s8["Set in packages"]
    s7 --> s8
    s9["For each rawLine in content.split(/\r?\n/)"]
    s8 --> s9
    s10(["Return includes.length 0 ? { includes, exc…"])
    s9 --> s10
```

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(wsFile)`.
- Reads file `wsFile`.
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
        - Trims whitespace from `itemMatch[1]!`.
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

*Takes `root` (text) and `pattern` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["expandWorkspacePattern"])
    s2["normalizeRelPosix(pattern)"]
    s1 --> s2
    s3{"the clean is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5{"!clean.includes(*) and !clean.includes(?) a…?"}
    s3 --> s5
    s6["Builds path from root / clean"]
    s5 -- "Yes" --> s6
    s7["Set results"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["Sorts results"]
    s8 --> s9
```

- Calls `normalizeRelPosix(pattern)`.
- Returns an empty list if the clean is missing.
- When `!clean.includes("*")` and `!clean.includes("?")` and `!clean.includes("[")`:
  - Builds a temporary path alongside the destination.
  - Returns `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() ? [clean] : []`.
- Sets the results to an empty list.
- Tries the following:
  - Walks through each match in `fs.globSync(clean, { cwd: root })`:
    - Calls `normalizeRelPosix(match)`.
    - If the norm exists, if `!(norm.split("/").some((seg) => SKIP_DIR_NAMES.has(seg)))`, if `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, appends the norm to the results.
  On failure:
    - Returns an empty list.
- Sorts `results`.

*Source: [registry.ts:710–731](../../../../../packages/vibestack/src/emulate/registry.ts#L710-L731)*

### `readPnpmWorkspaceDirs(root)`

*Takes `root` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["readPnpmWorkspaceDirs"])
    s2["parsePnpmWorkspaceGlobs(root)"]
    s1 --> s2
    s3{"the ws is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set excluded"]
    s3 --> s5
    s6["For each pat in ws.excludes"]
    s5 --> s6
    s7["Set isExcluded(pkgDir)"]
    s6 --> s7
    s8["Set dirs"]
    s7 --> s8
    s9["For each pat in ws.includes"]
    s8 --> s9
    s10["Sorts [...dirs]"]
    s9 --> s10
```

- Calls `parsePnpmWorkspaceGlobs(root)`.
- Returns nothing (`undefined`) if the ws is missing.
- Sets the excluded to `new Set<string>()`.
- Walks through each pat in the ws' excludes:
  - Walks through each expanded in `expandWorkspacePattern(root, pat)`:
    - Adds the expanded to the excluded.
- Helper **`isExcluded(pkgDir)`:**
  - Returns true if the excluded already contains the package directory.
  - Walks through each ex in the excluded:
    - Returns true if the package directory starts with `${ex}/`.
  - Returns false.
- Sets the dirs to `new Set<string>()`.
- Walks through each pat in the ws' includes:
  - Walks through each package directory in `expandWorkspacePattern(root, pat)`:
    - If the package directory is not excluded, adds the package directory to the dirs.
- Sorts `[...dirs]`.

*Source: [registry.ts:733–754](../../../../../packages/vibestack/src/emulate/registry.ts#L733-L754)*

### `parseFoundrySrcDir(root)`

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["parseFoundrySrcDir"])
    s2["Builds path from root / foundry.toml"]
    s1 --> s2
    s3{"!fs.existsSync(foundryPath)?"}
    s2 --> s3
    s4["Return src"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
    s6(["Return src"])
    s5 --> s6
```

- Builds a temporary path alongside the destination.
- Returns "src" if `!fs.existsSync(foundryPath)`.
- Tries the following:
  - Reads file `foundryPath`.
  - Calls `/^\s*src\s*=\s*["']([^"']+)["']/m.exec(text)`.
  - If `match?.[1]?.trim()`, delegates to `normalizeRelPosix(match[1].trim())`.
  On failure: handles it with ``.
- Returns "src".

*Source: [registry.ts:756–765](../../../../../packages/vibestack/src/emulate/registry.ts#L756-L765)*

### `parseGradleIncludedModules(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["parseGradleIncludedModules"])
    s2["Set modules"]
    s1 --> s2
    s3["For each name in [settings.gradle.kts, settin…"]
    s2 --> s3
    s4(["Return [...new Set(modules)]"])
    s3 --> s4
```

- Sets the modules to an empty list.
- Walks through each name in `["settings.gradle.kts", "settings.gradle"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(filePath)`:
    - Tries the following:
      - Reads file `filePath`.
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

*Takes `dirPath` (text); returns yes/no flag.*

- Tries the following:
  - Walks through each entry in `fs.readdirSync(dirPath, { withFileTypes: true })`:
    - Returns true if `entry.isFile()` and its name ends with ".py".
  On failure: handles it with ``.
- Returns false.

*Source: [registry.ts:788–795](../../../../../packages/vibestack/src/emulate/registry.ts#L788-L795)*

### `discoverSrcDirs(root, ignoreDirs)`

*Takes `root` (text) and `ignoreDirs` (list of text); returns list of text.*

- Sets the dirs to `new Set<string>()`.
- Helper **`candidate(rel)`:**
  - Calls `normalizeRelPosix(rel)`.
  - Returns if the norm is missing or `isIgnoredDir(norm, ignoreDirs)`.
  - Builds a temporary path alongside the destination.
  - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()`, adds the norm to the dirs.
- Helper **`addPolyglotDirCandidates(baseRel)`:**
  - Sets the prefix to ``${normalizeRelPosix(baseRel)}/`` when the base direction exists, otherwise "".
  - Sets the abs base to `path.join(root, baseRel)` when the base direction exists, otherwise the root.
  - Returns if `!fs.statSync(absBase, { throwIfNoEntry: false })?.isDirectory()`.
  - Sets the before to the dirs' size.
  - When `fs.existsSync(path.join(absBase, "foundry.toml"))`:
    - Calls `candidate(`${prefix}${parseFoundrySrcDir(absBase)}`)`.
  - Otherwise:
    - Calls `candidate(`${prefix}src`)`.
  - Calls `candidate(`${prefix}Sources`)`.
  - Calls `candidate(`${prefix}app/src/main/kotlin`)`.
  - Calls `candidate(`${prefix}app/src/main/java`)`.
  - Calls `candidate(`${prefix}src/main/kotlin`)`.
  - Calls `candidate(`${prefix}src/main/java`)`.
  - Calls `candidate(`${prefix}src/main`)`.
  - When `fs.existsSync(path.join(absBase, "Cargo.toml"))`:
    - Tries the following:
      - Reads file `path.join(absBase, "Cargo.toml")`.
      - Calls `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members")`.
      - Walks through each pat in the members:
        - Walks through each member directory in `expandWorkspacePattern(absBase, pat)`:
          - Sets the direction member to ``${prefix}${memberDir}``.
          - If `!(isIgnoredDir(relMember, ignoreDirs))`, calls `candidate(`${relMember}/src`)`.
      On failure: handles it with ``.
  - When `fs.existsSync(path.join(absBase, "pyproject.toml"))`:
    - Tries the following:
      - Reads file `path.join(absBase, "pyproject.toml")`.
      - Walks through each package in `[ ...parseTomlStringArray(pyText, /^\[tool\.hatch\.build\.t…`:
        - Calls `candidate(`${prefix}${pkg}`)`.
      On failure: handles it with ``.
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(absBase, { withFileTypes: true })`:
        - If `entry.isDirectory()` or the skip directory names (`SKIP_DIR_NAMES`) already contains its name, if `!(entry.name === "test" || entry.name === "tests" || entry.name === "spec" || entry.name === "emulators")`, if `fs.existsSync(path.join(absBase, entry.name, "__init__.py"))`, calls `candidate(`${prefix}${entry.name}`)`.
      On failure: handles it with ``.
  - If the dirs' size is the before and the base direction exists and the abs base has direct python files, calls `candidate(baseRel)`.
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
    - Builds a temporary path alongside the destination.
    - When `fs.statSync(groupPath, { throwIfNoEntry: false })?.isDirectory()`:
      - Walks through each entry in `fs.readdirSync(groupPath, { withFileTypes: true })`:
        - If `entry.isDirectory()`, calls `candidate(`${group}/${entry.name}/src`)`.
- Sorts `[...dirs]`.

*Source: [registry.ts:797–892](../../../../../packages/vibestack/src/emulate/registry.ts#L797-L892)*

### `walkSourceFiles(root, relDir, ignoreDirs, out)`

*Takes `root` (text), `relDir` (text), `ignoreDirs` (list of text), and `out` (list of text).*

```mermaid
flowchart TD
    s1(["walkSourceFiles"])
    s2["normalizeRelPosix(relDir)"]
    s1 --> s2
    s3{"isIgnoredDir(normDir, ignoreDirs)?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Resolves path from root / normDir"]
    s3 --> s5
    s6{"!fs.existsSync(fullDir)?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["For each entry in fs.readdirSync(fullDir, { w…"]
    s6 --> s8
```

- Calls `normalizeRelPosix(relDir)`.
- Returns if `isIgnoredDir(normDir, ignoreDirs)`.
- Resolves path from `root` / `normDir`.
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

*Takes `prefixOut` (text); returns yes/no flag.*

Trims whitespace from `prefixOut`, then returns whether the trimmed is "" or `/^[rRuUbBfF]{1,2}$/.test(trimmed)`.

*Source: [registry.ts:917–920](../../../../../packages/vibestack/src/emulate/registry.ts#L917-L920)*

### `stripPythonCommentsPreservingLines(content)`

*Takes `content` (text); returns list of text.*

- Splits `content` on /\r?\n/.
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
    - Sets the ch to the entry for `i` in rawLine.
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

*Takes `line` (text) and `idx` (number); returns optional `{ hashes: number; quoteIdx: number; }`.*

```mermaid
flowchart TD
    s1(["matchRustRawStringStart"])
    s2["Set ch"]
    s1 --> s2
    s3{"the ch is not r?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the index exceeds 0 and /[A-Za-z0-9_]/.test…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set j"]
    s5 --> s7
    s8["For j line.length && line[j] === #"]
    s7 --> s8
    s9{"the entry for j in line is ''?"}
    s8 --> s9
    s10["Return { hashes: j - idx - 1, quoteIdx: j }"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Sets the ch to the entry for the index in line.
- Returns nothing (`undefined`) if the ch is not "r".
- When the index exceeds 0 and `/[A-Za-z0-9_]/.test(line[idx - 1]!)`:
  - Sets the previous to the previous entry in the line.
  - Sets the before previous to `line[idx - 2]` when the index exceeds 1, otherwise nothing (`undefined`).
  - Returns nothing (`undefined`) if `!((prev === "b" || prev === "c") && (!beforePrev || !/[A-Za-z0-9_]/.test(beforePrev)))`.
- Sets `j` to `idx + 1`.
- While `j` is below the line's length and the entry for `j` in line is "#":
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` when the entry for `j` in line is '"', otherwise returns nothing (`undefined`).

*Source: [registry.ts:1013–1029](../../../../../packages/vibestack/src/emulate/registry.ts#L1013-L1029)*

### `matchCharLiteralEnd(line, idx)`

*Takes `line` (text) and `idx` (number); returns optional number.*

```mermaid
flowchart TD
    s1(["matchCharLiteralEnd"])
    s2{"the entry for the index in line is not '?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set next"]
    s2 --> s4
    s5{"the next is missing or the next is '?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7{"the next is \\?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9{"line[idx + 2] is '?"}
    s7 --> s9
    s10["Return idx + 2"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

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

*Takes `content` (text) and `ext` (text); returns list of text.*

- Splits `content` on /\r?\n/.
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
    - Sets the ch to the entry for `i` in rawLine.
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
        - Updates `i` to the raw start's quote index.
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
        - Updates `i` to the end.
        - Skips to the next iteration.
    - Updates `out += ch`.
  - Appends the out to the result.
- Returns the result.

*Source: [registry.ts:1048–1170](../../../../../packages/vibestack/src/emulate/registry.ts#L1048-L1170)*

### `stripCommentsPreservingLines(content, ext?)`

Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.

*Takes `content` (text) and optional `ext` (text); returns list of text.*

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
  - Sets the ch to the entry for `i` in content.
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
      - Updates `i` to `end - 1`.
      - Updates the can start regex to `REGEX_PRECEDING_KEYWORDS.has(word)`.
      - Skips to the next iteration.
    - When `/[0-9]/.test(ch)`:
      - Sets the end to `i + 1`.
      - While the end is below the content's length and `/[0-9A-Za-z_.]/.test(content[end]!)`:
        - Updates `end += 1`.
      - Updates `out += content.slice(i, end)`.
      - Updates `i` to `end - 1`.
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
- Splits `out` on "\n".

*Source: [registry.ts:1192–1395](../../../../../packages/vibestack/src/emulate/registry.ts#L1192-L1395)*

### `entryCoversService(entry, service, refs)`

*Takes `entry` (`ResolvedEmulatorEntry`), `service` (text), and `refs` (list of `ExternalServiceReference`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["entryCoversService"])
    s2["normalizeServiceSlug(entry.service)"]
    s1 --> s2
    s3{"the entry slug is the service?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"entry.baseUrlEnv?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return false"])
    s5 --> s7
```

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

*Takes `root` (text) and optional `options` (`AuditExternalServicesOptions`); returns `ExternalServiceAudit`.*

- Resolves path from `root`.
- Sets the manifest path to `options?.manifestPath` (falling back to the default manifest path (`DEFAULT_MANIFEST_PATH`)).
- Calls `loadManifest(resolvedRoot, manifestPath)` (Load and validate `emulators/manifest.json` (returning an empty manifest if absent).).
- Calls `resolveManifestStatus(resolvedRoot, manifestData, manifestPath)` (Resolve every manifest entry against current files on disk. Any `"verified"` entry whose current `contractHash` differs from its stored `contractHash` (or whose referenced files are missing) automatically resolves to `"stale"`.).
- Sets the ignore hosts to `[ ...(manifestData.ignoreHosts ?? []), ...(options?.ignoreHosts ?? []).map((h) => h…`.
- Sets the ignore dirs to `[ ...(manifestData.ignoreDirs ?? []), ...(options?.ignoreDirs ?? []).map((d) => nor…`.
- Sets the scan dirs to `[...options.scanDirs]` when `options?.scanDirs`, otherwise `discoverSrcDirs(resolvedRoot, ignoreDir…`.
- Sets the raw files to an empty list.
- Walks through each directory in the scan dirs:
  - Calls `walkSourceFiles(resolvedRoot, dir, ignoreDirs, rawFiles)`.
- Sorts `[...new Set(rawFiles)]`.
- Sets the by service to `new Map<string, ExternalServiceReference[]>()`.
- Sets the HTTP clients to an empty list.
- Sets the file HTTP clients to `new Map<string, Set<string>>()`.
- Sets the file services to `new Map<string, Set<string>>()`.
- Sets the file has base URL environment to `new Set<string>()`.
- Helper **`record(ref)`:**
  - Sets the list to `byService.get(ref.service)` (falling back to an empty list).
  - When `!list.some((item) => item.kind === ref.kind && item.value === ref.value && item.file === ref.file && item.line === ref.line)`:
    - Appends the reference to the list.
    - Saves the reference's service in the by service.
  - Looks up the reference's file in the file services.
  - When the svcs is missing:
    - Updates the svcs to `new Set()`.
    - Saves the reference's file in the file services.
  - Adds the reference's service to the svcs.
- Helper **`recordHttpClient(client, value, file, line)`:**
  - If `!httpClients.some((item) => item.service === client && item.file === file && item.line === line)`, appends a `"http-client"` record with `service`, `value` and `line` to the HTTP clients.
  - Looks up the file in the file HTTP clients.
  - When the set is missing:
    - Updates the set to `new Set()`.
    - Saves the file in the file HTTP clients.
  - Adds the client to the set.
- Walks through each direction file in the files:
  - Calls `path.extname(relFile).toLowerCase()`.
  - Reads file `path.join(resolvedRoot, relFile)`.
  - Calls `stripCommentsPreservingLines(content, ext)` (Strip line and block comments (and Python docstrings) while preserving 1-to-1 line numbers.).
  - For let i = 0; i < lines.length; i += 1:
    - Sets the line to the entry for `i` in lines.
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
            - Sets the next index to `i`.
            - Sets the joined parts to `[line.trimEnd().replace(/\\$/, "")]`.
            - While the needs continuation exists and `nextIdx + 1` is below the lines' length:
              - Updates `nextIdx += 1`.
              - Sets the cont to the entry for the next index in lines.
              - Updates `openParens += (cont.match(/\(/g)?.length ?? 0) - (cont.match(/\)/g)?.leng…`.
              - Appends `cont.trim().replace(/\\$/, "")` to the joined parts.
              - Updates the needs continuation to whether the open parens exceeds 0 or `cont.trimEnd().endsWith("\\")`.
            - Updates the effective line to `joinedParts.join(" ").replace(/[()]/g, " ")`.
            - Updates `i` to the next index.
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
                - Trims whitespace from `rawPart.trim().split(/\s+as\s+/i, 1)[0]`.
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
  - Appends `{ service, covered: manifestEntry !== undefined, ...(manife…` to the services.
- Filters the services to items where `s.covered`.
- Filters the services to items where its covered is missing.
- Sets the covered service set to `new Set(covered.map((s) => s.service))`.
- Sets the warnings to an empty list.
- Walks through each entry (`relFile` and `clients`) in `[...fileHttpClients.entries()].sort(([a], [b]) => a.localeC…`:
  - When `!(fileHasBaseUrlEnv.has(relFile))`:
    - Looks up the direction file in the file services.
    - Sets the has covered service to `referencedServices ? [...referencedServices].some((svc) => coveredServiceSet.has(sv…`.
    - If `!(hasCoveredService)`, appends ``${relFile}: imports generic HTTP client (${[...clients].so…` to the warnings.
- Returns an object containing `ok`, `root`, `scannedFiles`, and `manifest`.

*Source: [registry.ts:1414–1646](../../../../../packages/vibestack/src/emulate/registry.ts#L1414-L1646)*

### `toFetchHandler(target)`

*Takes `target` (`EmulateServiceInput`); returns `FetchEmulatorLike`.*

Returns `{ fetch: target }` when the target is a function, otherwise returns the target.

*Source: [registry.ts:1676–1681](../../../../../packages/vibestack/src/emulate/registry.ts#L1676-L1681)*

### `writeFetchResponse(fetchRes, outgoing)`

*Takes `fetchRes` (`Response`) and `outgoing` (`ServerResponse`).*

```mermaid
flowchart TD
    s1(["writeFetchResponse"])
    s2{"outgoing.writableEnded or outgoing.destroyed?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set headers"]
    s2 --> s4
    s5["Set set cookies"]
    s4 --> s5
    s6["fetchRes.headers.forEach((value, key) = { con…"]
    s5 --> s6
    s7{"the set cookies is non-empty?"}
    s6 --> s7
    s8["headers[set-cookie] = setCookies"]
    s7 -- "Yes" --> s8
    s9{"the fetch response's status is 204 or the f…?"}
    s7 --> s9
    s10["outgoing.writeHead(fetchRes.status, headers)"]
    s9 -- "Yes" --> s10
    s11["outgoing.writeHead(fetchRes.status, headers)"]
    s9 --> s11
    s12["outgoing.flushHeaders()"]
    s11 --> s12
    s13["fetchRes.body.getReader()"]
    s12 --> s13
    s14["Set onClose()"]
    s13 --> s14
    s15["outgoing.once(close, onClose)"]
    s14 --> s15
    s16["Guaranteed cleanup block"]
    s15 --> s16
```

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
- Helper **`onClose()`** — Reads `void reader.cancel().catch(() => undefined)`.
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

*Takes `parsed` (`ParsedRequest`) and `origin` (text); returns `Request`.*

- Sets the effective origin to ``http://${parsed.headers.host}`` when `parsed.headers.host`, otherwise the origin.
- Sets the URL to `new URL(parsed.url.pathname + parsed.url.search, effectiveOrigin)`.
- Sets the headers to `new Headers()`.
- Walks through each entry (`k` and `v`) in `Object.entries(parsed.headers)`:
  - If `!(k === "host" || k === "content-length")`, saves `k` in the headers.
- Saves "x-vibestack-namespace" in the headers.
- Sets the has body to whether the parsed's method is not "GET" and the parsed's method is not "HEAD" and the parsed's raw bytes byte length exceeds `…`.
- Returns `new Request(url.toString(), { method: parsed.method, headers, ...(hasBody ? { body: new U…`.

*Source: [registry.ts:1738–1753](../../../../../packages/vibestack/src/emulate/registry.ts#L1738-L1753)*

### `wrapEmulateService(config)`

Wrap a `vercel-labs/emulate` (`@emulators/core`) or standard Web Fetch emulator handler inside Vibestack's loopback HTTP server, adding `/__control/*`, `FaultArmory`, `RequestLog`, and namespace headers.

*Takes `config` (`WrapEmulateServiceOptions`); asynchronously returns `WrappedEmulateService`.*

- Calls `toFetchHandler(config.target)`.
- Sets the service name to config.service || handler.name || "emulate-service.
- Sets the bound origin to ``http://${config.options?.host ?? "127.0.0.1"}:${config.options?.port ?? 0}``.
- Awaits `createEmulatorServer<{ readonly service: string; readonly requests: number }>({ options…`.
- Updates the bound origin to the running's origin.
- Returns `{ ...running, service: serviceName, }`.

*Source: [registry.ts:1759–1784](../../../../../packages/vibestack/src/emulate/registry.ts#L1759-L1784)*
