# config.ts

*Source: [packages/vibestack/src/config.ts](../../../../packages/vibestack/src/config.ts) · TypeScript · rev `a480dd23d644`*

## Data Shapes & Contracts

### `OwnerFacesConfig` *(Data Shape)* · [config.ts:15–22](../../../../packages/vibestack/src/config.ts#L15-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **effect** | yes/no flag | optional |
| **store** | yes/no flag | optional |
| **react** | yes/no flag | optional |
| **uniffi** | yes/no flag | optional |
| **hypothesis** | yes/no flag | optional |
| **proptest** | yes/no flag | optional |

### `OwnerExploreConfig` *(Data Shape)* · [config.ts:24–30](../../../../packages/vibestack/src/config.ts#L24-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | optional |
| **url** | text | optional |
| **page** | text | optional |
| **spec** | text | optional |
| **readyPath** | text | optional |

### `OwnerStagesConfig` *(Data Shape)* · [config.ts:32–39](../../../../packages/vibestack/src/config.ts#L32-L39)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **types** | `TypesStageMode` | optional |
| **tests** | `TestsStageMode` | optional |
| **explore** | `ExploreStageMode` | optional |
| **verify** | `VerifyStageMode` | optional |
| **format** | `FormatStageMode` | optional |
| **audit** | `AuditStageMode` | optional |

### `DriverConfig` *(Data Shape)* · [config.ts:43–50](../../../../packages/vibestack/src/config.ts#L43-L50)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required |
| **timeoutMs** | number | optional |
| **cache** | yes/no flag | optional |
| **keys** | list of text | optional |
| **probeRaw** | yes/no flag | optional |
| **cwd** | text | optional |

### `OwnerTargetConfig` *(Data Shape)* · [config.ts:54–66](../../../../packages/vibestack/src/config.ts#L54-L66)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required |
| **lang** | `TargetLang` | optional |
| **targets** | list of `TargetLang` | optional |
| **runtime** | `TsRuntime` | optional |
| **faces** | `OwnerFacesConfig` | optional |
| **stages** | `OwnerStagesConfig` | optional |
| **drivers** | map from text to `OwnerDriverEntry` | optional |
| **explore** | `OwnerExploreConfig` | optional |
| **verify** | `VerifyStageMode` | optional |
| **testCommand** | text | optional |
| **verifyCommand** | text | optional |

### `VibestackDefaultsConfig` *(Data Shape)* · [config.ts:68–73](../../../../packages/vibestack/src/config.ts#L68-L73)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **lang** | `TargetLang` | optional |
| **runtime** | `TsRuntime` | optional |
| **faces** | `OwnerFacesConfig` | optional |
| **stages** | `OwnerStagesConfig` | optional |

### `VibestackStudioConfig` *(Data Shape)* · [config.ts:75–79](../../../../packages/vibestack/src/config.ts#L75-L79)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dev** | text | optional |
| **build** | text | optional |
| **check** | text | optional |

### `VibestackSpecConfig` *(Data Shape)* · [config.ts:81–85](../../../../packages/vibestack/src/config.ts#L81-L85)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | optional |
| **exclude** | list of text | optional |
| **owners** | map from text to text or `OwnerTargetConfig` | optional |

### `VibestackConfig` *(Data Shape)* · [config.ts:87–98](../../../../packages/vibestack/src/config.ts#L87-L98)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `VibestackMode` | optional |
| **defaults** | `VibestackDefaultsConfig` | optional |
| **spec** | `VibestackSpecConfig` | optional |
| **cacheDir** | text | optional |
| **stages** | `OwnerStagesConfig` | optional |
| **drivers** | map from text to `OwnerDriverEntry` | optional |
| **explore** | `OwnerExploreConfig` | optional |
| **studio** | `VibestackStudioConfig` | optional |
| **signOff** | yes/no flag | optional |
| **remote** | map from text to any value | optional |

### `ResolvedDriverConfig` *(Data Shape)* · [config.ts:100–107](../../../../packages/vibestack/src/config.ts#L100-L107)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required |
| **timeoutMs** | number | required |
| **cache** | yes/no flag | required |
| **keys** | list of text | optional |
| **probeRaw** | yes/no flag | required |
| **cwd** | text | required |

### `ResolvedOwnerConfig` *(Data Shape)* · [config.ts:109–135](../../../../packages/vibestack/src/config.ts#L109-L135)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **area** | text | required |
| **dir** | text | required |
| **lang** | `TargetLang` | required |
| **targets** | list of `TargetLang` | required |
| **runtime** | `TsRuntime` | required |
| **faces** | `{ effect: boolean; store: boolean; react: boolean \| "auto"; uniffi: boo…` | required |
| **stages** | `{ types: Exclude<TypesStageMode, "auto">; tests: Exclude<TestsStageMode…` | required |
| **drivers** | map from text to `ResolvedDriverConfig` | required |
| **explore** | `OwnerExploreConfig` | optional |
| **testCommand** | text | optional |
| **verifyCommand** | text | optional |

### `ResolvedVibestackConfig` *(Data Shape)* · [config.ts:137–162](../../../../packages/vibestack/src/config.ts#L137-L162)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `VibestackMode` | required |
| **defaults** | `{ lang: TargetLang; runtime: TsRuntime; }` | required |
| **spec** | `{ dir: string; exclude: string[]; owners: Record<string, string>; owner…` | required |
| **rootOwner** | `ResolvedOwnerConfig` | required |
| **cacheDir** | text | required |
| **stages** | `{ types: TypesStageMode; tests: TestsStageMode; explore: ExploreStageMo…` | required |
| **explore** | `OwnerExploreConfig` | optional |
| **studio** | `VibestackStudioConfig` | required |
| **signOff** | yes/no flag | required |

### `WorkspaceGlobs` *(Data Shape)* · [config.ts:936–939](../../../../packages/vibestack/src/config.ts#L936-L939)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **include** | list of text | required, read-only |
| **exclude** | list of text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`VibestackMode`** | type | "vibelang", "typescript", or "specs-only" | [config.ts:4](../../../../packages/vibestack/src/config.ts#L4) |
| **`TargetLang`** | type | `"vibelang" \| "ts" \| "rust" \| "python" \| "solidity" \| "solana" \| "swift" \| "kotlin" \| "specs-only"` | [config.ts:5](../../../../packages/vibestack/src/config.ts#L5) |
| **`TsRuntime`** | type | "effect" or "plain" | [config.ts:6](../../../../packages/vibestack/src/config.ts#L6) |
| **`OwnerRuntimeDefault`** | type | `TsRuntime` or `"legacy-ts"` | [config.ts:7](../../../../packages/vibestack/src/config.ts#L7) |
| **`TypesStageMode`** | type | `"auto" \| "vibelang" \| "tsc" \| "cargo" \| "pyright" \| "basedpyright" \| "ty" \| "mypy" \| "forge" \| "anchor" \| "swift" \| "kotlin" \| "gradle" \| "skip"` | [config.ts:8](../../../../packages/vibestack/src/config.ts#L8) |
| **`TestsStageMode`** | type | `"auto" \| "vitest" \| "cargo" \| "pytest" \| "forge" \| "swift" \| "kotlin" \| "gradle" \| "custom" \| "skip"` | [config.ts:9](../../../../packages/vibestack/src/config.ts#L9) |
| **`ExploreStageMode`** | type | "auto" or "skip" | [config.ts:10](../../../../packages/vibestack/src/config.ts#L10) |
| **`VerifyStageMode`** | type | `"none" \| "kani" \| "verus" \| "halmos" \| "kontrol" \| "slither" \| "aderyn" \| "audit" \| "crosshair" \| "custom"` | [config.ts:11](../../../../packages/vibestack/src/config.ts#L11) |
| **`FormatStageMode`** | type | "auto" or "skip" | [config.ts:12](../../../../packages/vibestack/src/config.ts#L12) |
| **`AuditStageMode`** | type | "auto" or "skip" | [config.ts:13](../../../../packages/vibestack/src/config.ts#L13) |
| **`VibestackStagesConfig`** | type | `OwnerStagesConfig` | [config.ts:41](../../../../packages/vibestack/src/config.ts#L41) |
| **`OwnerDriverEntry`** | type | text or `DriverConfig` | [config.ts:52](../../../../packages/vibestack/src/config.ts#L52) |

## Behavior

### `CITED_SPEC_PATH`

The path of a spec under the spec directory as a citation names it, which parse.ts's badSpecName admits: the lint passes a citation only in the shape the citation scanner reads.

*Returns `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`.*

Sets the cited spec path (`CITED_SPEC_PATH`) to "(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md".

*Source: [config.ts:165](../../../../packages/vibestack/src/config.ts#L165)*

### `OWNER_MANIFEST_FILES`

*Returns `["package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "Package.swift", "build.gradle.kts", "build.gradle"]`.*

Sets the owner manifest files (`OWNER_MANIFEST_FILES`) to `[ "package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "P…`.

*Source: [config.ts:167–176](../../../../packages/vibestack/src/config.ts#L167-L176)*

### `detectOwnerLang(dir)`

*Takes `dir` (text); returns optional `TargetLang`.*

```mermaid
flowchart TD
    s1(["detectOwnerLang"])
    s2{"fs.existsSync(path.join(dir, Anchor.toml))?"}
    s1 --> s2
    s3["Return solana"]
    s2 -- "Yes" --> s3
    s4{"fs.existsSync(path.join(dir, foundry.toml))?"}
    s2 --> s4
    s5["Return solidity"]
    s4 -- "Yes" --> s5
    s6{"fs.existsSync(path.join(dir, Cargo.toml))?"}
    s4 --> s6
    s7["Return rust"]
    s6 -- "Yes" --> s7
    s8{"fs.existsSync(path.join(dir, pyproject.toml…?"}
    s6 --> s8
    s9["Return python"]
    s8 -- "Yes" --> s9
    s10{"fs.existsSync(path.join(dir, Package.swift))?"}
    s8 --> s10
    s11["Return swift"]
    s10 -- "Yes" --> s11
    s12{"fs.existsSync(path.join(dir, build.gradle.k…?"}
    s10 --> s12
    s13["Return kotlin"]
    s12 -- "Yes" --> s13
    s14(["Return undefined"])
    s12 --> s14
```

- Returns "solana" if `fs.existsSync(path.join(dir, "Anchor.toml"))`.
- Returns "solidity" if `fs.existsSync(path.join(dir, "foundry.toml"))`.
- Returns "rust" if `fs.existsSync(path.join(dir, "Cargo.toml"))`.
- Returns "python" if `fs.existsSync(path.join(dir, "pyproject.toml"))`.
- Returns "swift" if `fs.existsSync(path.join(dir, "Package.swift"))`.
- Returns "kotlin" when `fs.existsSync(path.join(dir, "build.gradle.kts"))` or `fs.existsSync(path.join(dir, "build.gradle"))`, otherwise returns nothing (`undefined`).

*Source: [config.ts:195–203](../../../../packages/vibestack/src/config.ts#L195-L203)*

### `defineConfig(config)`

*Takes `config` (`VibestackConfig`); returns `VibestackConfig`.*

Returns the config.

*Source: [config.ts:205–207](../../../../packages/vibestack/src/config.ts#L205-L207)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [config.ts:209–211](../../../../packages/vibestack/src/config.ts#L209-L211)*

### `normalizeRelativeDir(value, field, source)`

*Takes `value`, `field` (text), and `source` (text); returns text.*

- Throws an error (`${source}: ${field} must be a non-empty relative path`) if the value is not a string or `!value.trim()` or `value.includes("\0")`.
- Calls `value.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
- Splits `posix` on "/".
- Throws an error (`${source}: ${field} must stay within the project root`) if the posix is missing or the posix starts with "/" or `/^[A-Za-z]:/.test(posix)` or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns the posix.

*Source: [config.ts:213–223](../../../../packages/vibestack/src/config.ts#L213-L223)*

### `normalizeDriverCwd(value, field, source)`

*Takes `value`, `field` (text), and `source` (text); returns text.*

Throws an error (`${source}: ${field} must be a relative path`) if the value is not a string or `!value.trim()` or `value.includes("\0")`, calls `value.trim().replaceAll("\\", "/")`, returns "." if the trimmed is "." or the trimmed is "./", and delegates to `normalizeRelativeDir(trimmed, field, source)`.

*Source: [config.ts:225–232](../../../../packages/vibestack/src/config.ts#L225-L232)*

### `validateOwnerDir(value, field, source, specDir?)`

*Takes `value`, `field` (text), `source` (text), and optional `specDir` (text); returns text.*

```mermaid
flowchart TD
    s1(["validateOwnerDir"])
    s2{"the value is a string?"}
    s1 --> s2
    s3["value.trim().replaceAll(\\, /)"]
    s2 -- "Yes" --> s3
    s4["normalizeRelativeDir(value, field, source)"]
    s2 --> s4
    s5["Splits dir on /"]
    s4 --> s5
    s6{"segments.some((seg) = !OWNER_SEGMENT.test(s…?"}
    s5 --> s6
    s7["Fail: an error (${source}: ${field} contain…"]
    s6 -- "Yes" --> s7
    s8{"the reserved owner roots (RESERVED_OWNER_RO…?"}
    s6 --> s8
    s9["Fail: an error (${source}: ${field} cannot …"]
    s8 -- "Yes" --> s9
    s10(["Return dir"])
    s8 --> s10
```

- When the value is a string:
  - Calls `value.trim().replaceAll("\\", "/")`.
  - Returns "" if the trimmed is "." or the trimmed is "./".
- Calls `normalizeRelativeDir(value, field, source)`.
- Splits `dir` on "/".
- Throws an error (`${source}: ${field} contains an invalid path segment: ${dir}`) if `segments.some((seg) => !OWNER_SEGMENT.test(seg))`.
- Throws an error (`${source}: ${field} cannot point to reserved directory ${dir}`) if the reserved owner roots (`RESERVED_OWNER_ROOTS`) already contains the first item in the segments or the directory is the spec directory or the directory starts with `${specDir}/` or the spec directory starts with `${dir}/`.
- Returns the directory.

*Source: [config.ts:234–248](../../../../packages/vibestack/src/config.ts#L234-L248)*

### `readJsonFile(file)`

*Takes `file` (text).*

- Tries to parses `fs.readFileSync(file, "utf8")` as JSON; if that fails, throws an error.

*Source: [config.ts:250–256](../../../../packages/vibestack/src/config.ts#L250-L256)*

### `parseNonEmptyString(value, field, source)`

*Takes `value`, `field` (text), and `source` (text); returns text.*

Throws an error (`${source}: ${field} must be a non-empty string`) if the value is not a string or `!value.trim()`, then trims whitespace from `value`.

*Source: [config.ts:258–263](../../../../packages/vibestack/src/config.ts#L258-L263)*

### `parseTargetLang(value, field, source)`

*Takes `value`, `field` (text), and `source` (text); returns `TargetLang`.*

Throws an error (`${source}: ${field} must be one of ${[...TARGET_LANGS].join(", ")}`) if the value is not a string or the target langs (`TARGET_LANGS`) does not contain the value, then returns the value.

*Source: [config.ts:265–270](../../../../packages/vibestack/src/config.ts#L265-L270)*

### `parseTsRuntime(value, field, source)`

*Takes `value`, `field` (text), and `source` (text); returns `TsRuntime`.*

Throws an error (`${source}: ${field} must be "effect" or "plain"`) if the value is not a string or the ts runtimes (`TS_RUNTIMES`) does not contain the value, then returns the value.

*Source: [config.ts:272–277](../../../../packages/vibestack/src/config.ts#L272-L277)*

### `parseFaces(raw, field, source)`

*Takes `raw`, `field` (text), and `source` (text); returns `OwnerFacesConfig`.*

```mermaid
flowchart TD
    s1(["parseFaces"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Fail: an error (${source}: ${field} must be…"]
    s2 -- "Yes" --> s3
    s4["Set faces"]
    s2 --> s4
    s5["For each key in [effect, store, react, uniffi…"]
    s4 --> s5
    s6(["Return faces"])
    s5 --> s6
```

- Throws an error (`${source}: ${field} must be an object`) if the raw is not a record.
- Sets the faces to an empty object.
- Walks through each key in `["effect", "store", "react", "uniffi", "hypothesis", "propt…`:
  - When the entry for the key in raw is not undefined:
    - Throws an error (`${source}: ${field}.${key} must be true or false`) if `typeof raw[key]` is not "boolean".
    - Updates `faces[key] = raw[key]`.
- Returns the faces.

*Source: [config.ts:279–289](../../../../packages/vibestack/src/config.ts#L279-L289)*

### `parseExplore(raw, field, source)`

*Takes `raw`, `field` (text), and `source` (text); returns `OwnerExploreConfig`.*

```mermaid
flowchart TD
    s1(["parseExplore"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Fail: an error (${source}: ${field} must be…"]
    s2 -- "Yes" --> s3
    s4["Set explore"]
    s2 --> s4
    s5{"the raw's command is present?"}
    s4 --> s5
    s6["explore.command = parseNonEmptyString(raw.c…"]
    s5 -- "Yes" --> s6
    s7{"the raw's URL is present?"}
    s5 --> s7
    s8["parseNonEmptyString(raw.url, ${field}.url, …"]
    s7 -- "Yes" --> s8
    s9{"the raw's page is present?"}
    s7 --> s9
    s10["parseNonEmptyString(raw.page, ${field}.page…"]
    s9 -- "Yes" --> s10
    s11{"the raw's spec is present?"}
    s9 --> s11
    s12["explore.spec = normalizeRelativeDir(raw.spe…"]
    s11 -- "Yes" --> s12
    s13{"the raw's ready path is present?"}
    s11 --> s13
    s14["parseNonEmptyString(raw.readyPath, ${field}…"]
    s13 -- "Yes" --> s14
    s15(["Return explore"])
    s13 --> s15
```

- Throws an error (`${source}: ${field} must be an object`) if the raw is not a record.
- Sets the explore to an empty object.
- If the raw's command is present, updates `explore.command = parseNonEmptyString(raw.command, `${field}.command`, source)`.
- When the raw's URL is present:
  - Calls `parseNonEmptyString(raw.url, `${field}.url`, source)`.
  - Throws an error (`${source}: ${field}.url must be an http:// or https:// URL`) if `!/^https?:\/\/\S+$/.test(url)`.
  - Updates `explore.url = url`.
- When the raw's page is present:
  - Calls `parseNonEmptyString(raw.page, `${field}.page`, source)`.
  - Throws an error (`${source}: ${field}.page must stay within the owner directory`) if `page.includes("\0")` or `page.split("/").includes("..")`.
  - Updates `explore.page = page`.
- If the raw's spec is present, updates `explore.spec = normalizeRelativeDir(raw.spec, `${field}.spec`, source)`.
- When the raw's ready path is present:
  - Calls `parseNonEmptyString(raw.readyPath, `${field}.readyPath`, source)`.
  - Throws an error (`${source}: ${field}.readyPath must start with "/"`) if the ready path does not start with "/" or `readyPath.includes("\0")`.
  - Updates `explore.readyPath = readyPath`.
- Returns the explore.

*Source: [config.ts:291–322](../../../../packages/vibestack/src/config.ts#L291-L322)*

### `parseStages(raw, field, source)`

*Takes `raw`, `field` (text), and `source` (text); returns `OwnerStagesConfig`.*

```mermaid
flowchart TD
    s1(["parseStages"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Fail: an error (${source}: ${field} must be…"]
    s2 -- "Yes" --> s3
    s4["Set stages"]
    s2 --> s4
    s5{"the raw's types is present?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the raw's tests is present?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9{"the raw's explore is present?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11{"the raw's verify is present?"}
    s9 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the raw's format is present?"}
    s11 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15{"the raw's audit is present?"}
    s13 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17(["Return stages"])
    s15 --> s17
```

- Throws an error (`${source}: ${field} must be an object`) if the raw is not a record.
- Sets the stages to an empty object.
- When the raw's types is present:
  - Throws an error if the raw's types is not a string or the types modes (`TYPES_MODES`) does not contain the raw's types.
  - Updates `stages.types = raw.types as TypesStageMode`.
- When the raw's tests is present:
  - Throws an error if the raw's tests is not a string or the tests modes (`TESTS_MODES`) does not contain the raw's tests.
  - Updates `stages.tests = raw.tests as TestsStageMode`.
- When the raw's explore is present:
  - Throws an error (`${source}: ${field}.explore must be one of "auto" or "skip"`) if the raw's explore is not a string or the explore modes (`EXPLORE_MODES`) does not contain the raw's explore.
  - Updates `stages.explore = raw.explore as ExploreStageMode`.
- When the raw's verify is present:
  - Throws an error if the raw's verify is not a string or the verify modes (`VERIFY_MODES`) does not contain the raw's verify.
  - Updates `stages.verify = raw.verify as VerifyStageMode`.
- When the raw's format is present:
  - Throws an error (`${source}: ${field}.format must be one of "auto" or "skip"`) if the raw's format is not a string or the format modes (`FORMAT_MODES`) does not contain the raw's format.
  - Updates `stages.format = raw.format as FormatStageMode`.
- When the raw's audit is present:
  - Throws an error (`${source}: ${field}.audit must be one of "auto" or "skip"`) if the raw's audit is not a string or the audit modes (`AUDIT_MODES`) does not contain the raw's audit.
  - Updates `stages.audit = raw.audit as AuditStageMode`.
- Returns the stages.

*Source: [config.ts:324–364](../../../../packages/vibestack/src/config.ts#L324-L364)*

### `parseDrivers(raw, field, source)`

*Takes `raw`, `field` (text), and `source` (text); returns map from text to `OwnerDriverEntry`.*

```mermaid
flowchart TD
    s1(["parseDrivers"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Fail: an error (${source}: ${field} must be…"]
    s2 -- "Yes" --> s3
    s4["Set drivers"]
    s2 --> s4
    s5["For each [name, entry] in Object.entries(raw)"]
    s4 --> s5
    s6(["Return drivers"])
    s5 --> s6
```

- Throws an error (`${source}: ${field} must be an object`) if the raw is not a record.
- Sets the drivers to an empty object.
- Walks through each entry (`name` and `entry`) in `Object.entries(raw)`:
  - Sets the entry field to ``${field}.${name}``.
  - When the entry is a string:
    - Updates `drivers[name] = parseNonEmptyString(entry, entryField, source)`.
    - Skips to the next iteration.
  - Throws an error if the entry is not a record.
  - Sets the config to an object containing `command` and `entryField`.
  - When the entry's timeout milliseconds is present:
    - Throws an error if the entry's timeout milliseconds is not a number or the entry's timeout milliseconds is not finite or the entry's timeout milliseconds is at most 0 or the entry's timeout milliseconds exceeds the maximum driver timeout milliseconds (`MAX_DRIVER_TIMEOUT_MS`).
    - Updates `cfg.timeoutMs = entry.timeoutMs`.
  - When the entry's cache is present:
    - Throws an error (`${source}: ${entryField}.cache must be true or false`) if the entry's cache is not a boolean.
    - Updates `cfg.cache = entry.cache`.
  - When the entry's keys is present:
    - Throws an error (`${source}: ${entryField}.keys must be a non-empty array of strings`) if the entry's keys is not an array or the entry's keys length is missing or `entry.keys.some((k) => typeof k !== "string" || !k.trim())`.
    - Updates `cfg.keys = entry.keys.map((k) => k.trim())`.
  - When the entry's probe raw is present:
    - Throws an error (`${source}: ${entryField}.probeRaw must be true or false`) if the entry's probe raw is not a boolean.
    - Updates `cfg.probeRaw = entry.probeRaw`.
  - If the entry's working directory is present, updates `cfg.cwd = normalizeDriverCwd(entry.cwd, `${entryField}.cwd`, source)`.
  - Updates `drivers[name] = cfg`.
- Returns the drivers.

*Source: [config.ts:366–407](../../../../packages/vibestack/src/config.ts#L366-L407)*

### `assertNoOwnerOverlap(entries)`

*Takes `entries` (list of `{ area: string; dir: string; origin: string }`).*

- For let i = 0; i < entries.length; i++:
  - For let j = i + 1; j < entries.length; j++:
    - Sets `a` to the entry for `i` in entries.
    - Sets `b` to the entry for `j` in entries.
    - Throws an error (`${b.origin} assigns ${b.dir || "."} to more than one spec area`) if the a's directory is the b's directory.
    - Throws an error if `a.dir` and `b.dir` and the a's directory starts with `${b.dir}/` or the b's directory starts with `${a.dir}/`.

*Source: [config.ts:409–422](../../../../packages/vibestack/src/config.ts#L409-L422)*

### `parseOwnersRecord(value, field, source, specDir)`

*Takes `value`, `field` (text), `source` (text), and `specDir` (text); returns map from text to `OwnerTargetConfig`.*

- Throws an error (`${source}: ${field} must map spec areas to workspace directories`) if the value is not a record.
- Sets the owners to an empty object.
- Sets the declared to an empty list.
- Walks through each entry (`area` and `entry`) in `Object.entries(value)`:
  - Throws an error (`${source}: ${field}.${area} is not a valid spec area name`) if `!SPEC_AREA.test(area)`.
  - Sets the entry field to ``${field}.${area}``.
  - Sets the parsed to nothing (`undefined`).
  - When the entry is a string:
    - Updates the parsed to an object containing `dir` and `entryField`.
  - Otherwise:
    - When the entry is a record:
      - Calls `validateOwnerDir(entry.dir, `${entryField}.dir`, source, specDir)`.
      - Updates the parsed to `{ dir }`.
      - If the entry's language is present, updates `parsed.lang = parseTargetLang(entry.lang, `${entryField}.lang`, source)`.
      - When the entry's targets is present:
        - Throws an error if the entry's targets is not an array or the entry's targets length is missing.
        - Updates `parsed.targets = entry.targets.map((t, idx) => parseTargetLang(t, `${entryFi…`.
      - If the entry's runtime is present, updates `parsed.runtime = parseTsRuntime(entry.runtime, `${entryField}.runtime`, sour…`.
      - If the entry's faces is present, updates `parsed.faces = parseFaces(entry.faces, `${entryField}.faces`, source)`.
      - If the entry's stages is present, updates `parsed.stages = parseStages(entry.stages, `${entryField}.stages`, source)`.
      - If the entry's drivers is present, updates `parsed.drivers = parseDrivers(entry.drivers, `${entryField}.drivers`, source)`.
      - If the entry's explore is present, updates `parsed.explore = parseExplore(entry.explore, `${entryField}.explore`, source)`.
      - When the entry's verify is present:
        - Throws an error if the entry's verify is not a string or the verify modes (`VERIFY_MODES`) does not contain the entry's verify.
        - Updates `parsed.verify = entry.verify as VerifyStageMode`.
      - If the entry's test command is present, updates `parsed.testCommand = parseNonEmptyString(entry.testCommand, `${entryField}.testC…`.
      - If the entry's verify command is present, updates `parsed.verifyCommand = parseNonEmptyString(entry.verifyCommand, `${entryField}.ver…`.
    - Otherwise:
      - Throws an error.
  - Appends an object containing `area`, `origin`, `source`, and `field` to the declared.
  - Updates `owners[area] = parsed`.
- Calls `assertNoOwnerOverlap(declared)`.
- Returns the owners.

*Source: [config.ts:424–474](../../../../packages/vibestack/src/config.ts#L424-L474)*

### `parseRawConfig(raw, source)`

*Takes `raw` and `source` (text); returns `VibestackConfig`.*

- Throws an error (`${source}: configuration must be a JSON object`) if the raw is not a record.
- Sets the parsed to an empty object.
- When the raw's mode is present:
  - Throws an error if the raw's mode is not a string or the modes (`MODES`) does not contain the raw's mode.
  - Updates `parsed.mode = raw.mode as VibestackMode`.
- When the raw's defaults is present:
  - Throws an error (`${source}: defaults must be an object`) if the raw's defaults is not a record.
  - Sets the defaults to an empty object.
  - If the raw's defaults language is present, updates `defaults.lang = parseTargetLang(raw.defaults.lang, "defaults.lang", source)`.
  - If the raw's defaults runtime is present, updates `defaults.runtime = parseTsRuntime(raw.defaults.runtime, "defaults.runtime", so…`.
  - If the raw's defaults faces is present, updates `defaults.faces = parseFaces(raw.defaults.faces, "defaults.faces", source)`.
  - If the raw's defaults stages is present, updates `defaults.stages = parseStages(raw.defaults.stages, "defaults.stages", source)`.
  - Updates `parsed.defaults = defaults`.
- If the raw's cache directory is present, updates `parsed.cacheDir = normalizeRelativeDir(raw.cacheDir, "cacheDir", source)`.
- When the raw's spec is present:
  - Throws an error (`${source}: spec must be an object`) if the raw's spec is not a record.
  - Sets the spec to an empty object.
  - If the raw's spec directory is present, updates `spec.dir = normalizeRelativeDir(raw.spec.dir, "spec.dir", source)`.
  - Sets the spec directory to spec.dir ?? "spec.
  - When the raw's spec exclude is present:
    - Throws an error (`${source}: spec.exclude must be an array of relative paths`) if the raw's spec exclude is not an array or `raw.spec.exclude.some((entry) => typeof entry !== "string")`.
    - Updates `spec.exclude = raw.spec.exclude.map((entry, index) => normalizeRelativeDir…`.
  - If the raw's spec owners is present, updates `spec.owners = parseOwnersRecord(raw.spec.owners, "spec.owners", source, s…`.
  - Updates `parsed.spec = spec`.
- When the raw's sign off is present:
  - Throws an error (`${source}: signOff must be true or false`) if the raw's sign off is not a boolean.
  - Updates `parsed.signOff = raw.signOff`.
- If the raw's stages is present, updates `parsed.stages = parseStages(raw.stages, "stages", source)`.
- If the raw's drivers is present, updates `parsed.drivers = parseDrivers(raw.drivers, "drivers", source)`.
- If the raw's explore is present, updates `parsed.explore = parseExplore(raw.explore, "explore", source)`.
- When the raw's studio is present:
  - Throws an error (`${source}: studio must be an object`) if the raw's studio is not a record.
  - Sets the studio to an empty object.
  - Walks through each key in `["dev", "build", "check"] as const`:
    - If `raw.studio[key]` is not undefined, updates `studio[key] = parseNonEmptyString(raw.studio[key], `studio.${key}`, sourc…`.
  - Updates `parsed.studio = studio`.
- When the raw's remote is present:
  - Throws an error (`${source}: remote must be an object`) if the raw's remote is not a record.
  - Updates `parsed.remote = raw.remote`.
- Returns the parsed.

*Source: [config.ts:476–539](../../../../packages/vibestack/src/config.ts#L476-L539)*

### `EXPLICIT_PROBE_RAW_FALSE`

*Returns same type as `EXPLICIT_PROBE_RAW_FALSE`.*

Calls `Symbol("explicitProbeRawFalse")`.

*Source: [config.ts:541](../../../../packages/vibestack/src/config.ts#L541)*

### `isProbeRawExplicitlyDisabled(cfg)`

*Takes `cfg` (`ResolvedDriverConfig`); returns yes/no flag.*

Delegates to `Boolean((cfg as ResolvedDriverConfig & { [EXPLICIT_PROBE_RAW_FALSE]?: boolean })[EXPLIC…`.

*Source: [config.ts:543–545](../../../../packages/vibestack/src/config.ts#L543-L545)*

### `resolveDrivers(entries)`

*Takes `entries` (optional map from text to `OwnerDriverEntry`); returns map from text to `ResolvedDriverConfig`.*

```mermaid
flowchart TD
    s1(["resolveDrivers"])
    s2{"the entries is missing?"}
    s1 --> s2
    s3["Return {}"]
    s2 -- "Yes" --> s3
    s4["Set resolved"]
    s2 --> s4
    s5["For each [name, entry] in Object.entries(entr…"]
    s4 --> s5
    s6(["Return resolved"])
    s5 --> s6
```

- Returns an empty object if the entries is missing.
- Sets the resolved to an empty object.
- Walks through each entry (`name` and `entry`) in `Object.entries(entries)`:
  - When the entry is a string:
    - Updates `resolved[name] = { command: entry, timeoutMs: DEFAULT_DRIVER_TIMEOUT_MS, cac…`.
  - Otherwise:
    - Sets the config to an object containing `command` and `timeoutMs`.
    - If the entry's probe raw is false, calls `Object.defineProperty(cfg, EXPLICIT_PROBE_RAW_FALSE, { value: true, enumerable: false })`.
    - Updates `resolved[name] = cfg`.
- Returns the resolved.

*Source: [config.ts:547–575](../../../../packages/vibestack/src/config.ts#L547-L575)*

### `ownerPackage(dir)`

*Takes `dir` (text); returns map from text to any value.*

- Tries the following:
  - Parses `fs.readFileSync(path.join(dir, "package.json"), "utf8")` as JSON.
  - Returns `isRecord(pkg) ? pkg : {}`.
  On failure:
    - Returns an empty object.

*Source: [config.ts:577–584](../../../../packages/vibestack/src/config.ts#L577-L584)*

### `declaresEffect(pkg)`

*Takes `pkg` (map from text to any value); returns yes/no flag.*

Checks whether any item in `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]` satisfies the deps is a record and `Object.hasOwn(deps, "effect")`.

*Source: [config.ts:586–589](../../../../packages/vibestack/src/config.ts#L586-L589)*

### `pkgUsesVitest(dir)`

*Takes `dir` (text); returns yes/no flag.*

Calls `ownerPackage(dir)`, returns true if the package's scripts is a record and the package's scripts test is a string and `/\bvitest\b/.test(pkg.scripts.test)`, and returns true when the package's dependencies is a record and `"vitest" in pkg.dependencies`, otherwise returns whether the package's dev dependencies is a record and `"vitest" in pkg.devDependencies`.

*Source: [config.ts:591–596](../../../../packages/vibestack/src/config.ts#L591-L596)*

### `defaultTypesFor(lang)`

*Takes `lang` (`TargetLang`); returns `"vibelang" | "swift" | "kotlin" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "gradle" | "skip"`.*

- When the language is `"vibelang"`, returns "vibelang".
- When the language is `"ts"`, returns "tsc".
- When the language is `"rust"`, returns "cargo".
- When the language is `"python"`, returns "pyright".
- When the language is `"solidity"`, returns "forge".
- When the language is `"solana"`, returns "anchor".
- When the language is `"swift"`, returns "swift".
- When the language is `"kotlin"`, returns "gradle".
- When the language is `"specs-only"`, returns "skip".

*Source: [config.ts:598–610](../../../../packages/vibestack/src/config.ts#L598-L610)*

### `defaultTestsFor(lang, absDir)`

*Takes `lang` (`TargetLang`) and `absDir` (text); returns `"swift" | "kotlin" | "cargo" | "forge" | "gradle" | "skip" | "vitest" | "pytest" | "custom"`.*

- Branches on the language:
  When `"vibelang"`:
    - Returns "vitest".
  When `"ts"`:
    - Returns pkgUsesVitest(absDir) ? "vitest" : "custom.
  When `"rust"`:
  When `"solana"`:
    - Returns "cargo".
  When `"python"`:
    - Returns "pytest".
  When `"solidity"`:
    - Returns "forge".
  When `"swift"`:
    - Returns "swift".
  When `"kotlin"`:
    - Returns "gradle".
  When `"specs-only"`:
    - Returns "skip".

*Source: [config.ts:612–624](../../../../packages/vibestack/src/config.ts#L612-L624)*

### `defaultExploreFor(lang, explore?)`

*Takes `lang` (`TargetLang`) and optional `explore` (`OwnerExploreConfig`); returns `ExploreStageMode`.*

Returns "auto" when `explore?.command` or `explore?.url`, otherwise returns lang === "vibelang" || lang === "ts" ? "auto" : "skip.

*Source: [config.ts:626–629](../../../../packages/vibestack/src/config.ts#L626-L629)*

### `resolveOwnerConfig(resolvedRoot, area, dir, ownerCfg, defaultLang, defaultRuntime, defaultFaces, defaultStages, allowDetect)`

*Takes `resolvedRoot` (text), `area` (text), `dir` (text), `ownerCfg` (optional `Partial<OwnerTargetConfig>`), `defaultLang` (`TargetLang`), `defaultRuntime` (`OwnerRuntimeDefault`), `defaultFaces` (optional `OwnerFacesConfig`), `defaultStages` (optional `OwnerStagesConfig`), and `allowDetect` (yes/no flag); returns `ResolvedOwnerConfig`.*

- Sets the abs directory to `path.join(resolvedRoot, dir)` when the directory exists, otherwise the resolved root.
- Sets the detected to `detectOwnerLang(absDir)` when the allow detect exists and the default language is not "specs-only", otherwise nothing (`undefined`).
- Sets the language to `ownerCfg?.lang ?? detected ?? defaultLang`.
- Sets the targets to `[...new Set<TargetLang>([lang, ...(ownerCfg?.targets ?? [])])]`.
- Sets the configured runtime to `ownerCfg?.runtime` (falling back to the default runtime).
- Sets the runtime to the configured runtime when the configured runtime is not "legacy-ts", otherwise whether the language is "ts" and `ownerCfg?.…`.
- Sets the is ts like to lang === "vibelang" || lang === "ts.
- Sets the default effect to whether the language is "vibelang" or the language is "ts" and the runtime is "effect".
- Sets the default store to lang === "ts" && runtime === "plain.
- Sets the default react to "auto" when the is ts like exists, otherwise false.
- Sets the faces to an object containing `effect` and `store`.
- Sets the explore to `ownerCfg?.explore`.
- Sets the raw types to ownerCfg?.stages?.types ?? defaultStages?.types ?? "auto.
- Sets the raw tests to ownerCfg?.stages?.tests ?? defaultStages?.tests ?? "auto.
- Sets the raw explore to `ownerCfg?.stages?.explore` (falling back to `defaultStages?.explore`).
- Sets the raw verify to ownerCfg?.stages?.verify ?? ownerCfg?.verify ?? defaultStages?.verify ?? "none.
- Sets the raw format to `ownerCfg?.stages?.format` (falling back to `defaultStages?.format`).
- Sets the raw audit to `ownerCfg?.stages?.audit` (falling back to `defaultStages?.audit`).
- Sets the stages to an object containing `types` and `tests`.
- Returns an object containing `area`, `lang`, `runtime`, and `stages`.

*Source: [config.ts:631–697](../../../../packages/vibestack/src/config.ts#L631-L697)*

### `statStamp(file)`

*Takes `file` (text); returns text.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns s ? `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}` : ".

*Source: [config.ts:710–713](../../../../packages/vibestack/src/config.ts#L710-L713)*

### `ownerStampsFor(resolvedRoot, owners)`

*Takes `resolvedRoot` (text) and `owners` (map from text to text); returns text.*

Lists the values of `owners`, returns "" if the dirs' length is missing, and joins `dirs.sort().map((dir) => {
    const abs = path.join(resolvedRoot, dir);
    return `${dir}=${OWNER_MANIFEST_FILES.map((m) => statStamp(path.join(abs, m))).join(",")}`;
  })` with "|".

*Source: [config.ts:715–722](../../../../packages/vibestack/src/config.ts#L715-L722)*

### `readProjectConfig(root)`

*Takes `root` (text); returns `{ pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string; }`.*

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the package to `readJsonFile(packageFile)` when `fs.existsSync(packageFile)`, otherwise nothing (`undefined`).
- Sets the package record to the package when the package is a record, otherwise an empty object.
- Returns `{ pkgRecord, rawConfig: parseRawConfig(readJsonFile(configFile), "vibestack.json"), confi…` if `fs.existsSync(configFile)`.
- Sets the config source to "package.json#vibestack".
- Returns `{ pkgRecord, rawConfig: pkgRecord.vibestack === undefined ? {} : parseRawConfig(pkgRecord…`.

*Source: [config.ts:724–732](../../../../packages/vibestack/src/config.ts#L724-L732)*

### `projectStamp(root)`

*Takes `root` (text); returns text.*

Returns ``${statStamp(path.join(root, "vibestack.json"))}|${statStamp(path.join(root, "package.jso…`.

*Source: [config.ts:734–736](../../../../packages/vibestack/src/config.ts#L734-L736)*

### `loadConfigEntry(root)`

*Takes `root` (text); returns `{ config: ResolvedVibestackConfig; explicitSignOff: boolean; }`.*

```mermaid
flowchart TD
    s1(["loadConfigEntry"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["projectStamp(resolvedRoot)"]
    s2 --> s3
    s4["configCache.get(resolvedRoot)"]
    s3 --> s4
    s5{"the cached exists and the cached's stamp is…?"}
    s4 --> s5
    s6["Return cached"]
    s5 -- "Yes" --> s6
    s7["readProjectConfig(resolvedRoot)"]
    s5 --> s7
    s8["Set spec directory"]
    s7 --> s8
    s9["Set exclude"]
    s8 --> s9
    s10["Set package owners"]
    s9 --> s10
    s11["Set config owners"]
    s10 --> s11
    s12{"rawConfig.spec?.owners?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["Set merged owners"]
    s12 --> s14
    s15["Maps each item of Object.entries(mergedOwners…"]
    s14 --> s15
    s16["assertNoOwnerOverlap(overlapChecks)"]
    s15 --> s16
    s17["Set explicit default language"]
    s16 --> s17
    s18["Set mode"]
    s17 --> s18
    s19["Set default language"]
    s18 --> s19
    s20["Set legacy type script"]
    s19 --> s20
    s21["Set default runtime"]
    s20 --> s21
    s22["Set default faces"]
    s21 --> s22
    s23["Set default stages"]
    s22 --> s23
    s24["Finds the matching item in Object.entries(mer…"]
    s23 --> s24
    s25["Set root target"]
    s24 --> s25
```

- Resolves path from `root`.
- Calls `projectStamp(resolvedRoot)`.
- Looks up the resolved root in the config cache.
- Returns the cached if the cached exists and the cached's stamp is the stamp and the cached's owner stamp is `ownerStampsFor(resolvedRoot, cached.config.spec.owners)`.
- Calls `readProjectConfig(resolvedRoot)`.
- Sets the spec directory to rawConfig.spec?.dir ?? "spec.
- Sets the exclude to `rawConfig.spec?.exclude` (falling back to an empty list).
- Sets the package owners to whether the package record's spec owners is not `undefined ? parseOwnersRecord(pkgRecord.specOwners, "specO…`.
- Sets the config owners to an empty object.
- When `rawConfig.spec?.owners`:
  - Walks through each entry (`area` and `entry`) in `Object.entries(rawConfig.spec.owners)`:
    - Updates `configOwners[area] = typeof entry === "string" ? { dir: entry } : entry`.
- Sets the merged owners to `{ ...pkgOwners, ...configOwners }`.
- Transforms each item of `Object.entries(mergedOwners)`.
- Calls `assertNoOwnerOverlap(overlapChecks)`.
- Sets the explicit default language to `rawConfig.defaults?.lang`.
- Sets the mode to the raw config's mode (falling back to whether `( explicitDefaultLang === undefined || explicitDefaultLang === "v…`).
- Sets the default language to the explicit default language (falling back to whether `( mode === "specs-only" ? "specs-only" : mode === "typescrip…`).
- Sets the legacy type script to whether the raw config's mode is "typescript" and the explicit default language is missing.
- Sets the default runtime to `rawConfig.defaults?.runtime` (falling back to whether `(legacyTypeScript && !declaresEffect(pkgRecord) ? "l…`).
- Sets the default faces to `rawConfig.defaults?.faces`.
- Sets the default stages to `{ ...(rawConfig.defaults?.stages ?? {}), ...(rawConfig.stages ?? {}), }`.
- Finds the entry in `Object.entries(mergedOwners)` `([, entry]) => entry.dir === ""`.
- Sets the root target to `explicitRootEntry ? { ...explicitRootEntry[1], drivers: { ...(rawConfig.drivers ?? …`.
- Calls `resolveOwnerConfig( resolvedRoot, explicitRootEntry ? explicitRootEntry[0] : "", "", ro…`.
- Sets the owners to an empty object.
- Sets the owner configs to an empty object.
- Walks through each entry (`area` and `entry`) in `Object.entries(mergedOwners)`:
  - Updates `owners[area] = entry.dir`.
  - Updates `ownerConfigs[area] = entry.dir === "" ? rootOwner : resolveOwnerConfig( resolved…`.
- Sets the cache directory to rawConfig.cacheDir ?? ".spec-cache.
- Sets the resolved to an object containing `mode`, `lang`, and `runtime`.
- If the config cache does not contain the resolved root and the config cache's size is at least the config cache limit (`CONFIG_CACHE_LIMIT`), removes `configCache.keys().next().value!` from the config cache.
- Sets the entry to an object containing `stamp` and `ownerStamp`.
- Saves the resolved root in the config cache.
- Returns the entry.

*Source: [config.ts:738–864](../../../../packages/vibestack/src/config.ts#L738-L864)*

### `choosesSignOff(root)`

Whether the project chose sign-off rather than taking the default.

*Takes `root` (text); returns yes/no flag.*

Returns `loadConfigEntry(root).explicitSignOff`.

*Source: [config.ts:867](../../../../packages/vibestack/src/config.ts#L867)*

### `loadConfig(root)`

*Takes `root` (text); returns `ResolvedVibestackConfig`.*

Returns `loadConfigEntry(root).config`.

*Source: [config.ts:869–871](../../../../packages/vibestack/src/config.ts#L869-L871)*

### `ownerConfigsFor(root, dirs)`

*Takes `root` (text) and `dirs` (list of text); returns map from text to `ResolvedOwnerConfig`.*

- Resolves path from `root`.
- Calls `loadConfig(resolvedRoot)`.
- Sets the declared to `new Map(Object.values(config.spec.ownerConfigs).map((cfg) => [cfg.dir, cfg]))`.
- Saves "" in the declared.
- Returns `new Map(dirs.map((dir) => { const normalized = normalizeOwnerPrefix(dir); return [dir, de…`.

*Source: [config.ts:873–882](../../../../packages/vibestack/src/config.ts#L873-L882)*

### `normalizeOwnerPrefix(dirPrefix)`

*Takes `dirPrefix` (text); returns text.*

Calls `dirPrefix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`, then returns whether the raw is `"." ? "" : raw`.

*Source: [config.ts:884–887](../../../../packages/vibestack/src/config.ts#L884-L887)*

### `ownerConfigFor(root, dirPrefix)`

*Takes `root` (text) and `dirPrefix` (text); returns `ResolvedOwnerConfig`.*

```mermaid
flowchart TD
    s1(["ownerConfigFor"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["loadConfig(resolvedRoot)"]
    s2 --> s3
    s4["normalizeOwnerPrefix(dirPrefix)"]
    s3 --> s4
    s5{"the normalized is missing?"}
    s4 --> s5
    s6["Return config.rootOwner"]
    s5 -- "Yes" --> s6
    s7["For each ownerCfg in Object.values(config.spe…"]
    s5 --> s7
    s8["conventionalOwner(resolvedRoot, config, norma…"]
    s7 --> s8
```

- Resolves path from `root`.
- Calls `loadConfig(resolvedRoot)`.
- Calls `normalizeOwnerPrefix(dirPrefix)`.
- Returns the config's root owner if the normalized is missing.
- Walks through each owner config in `Object.values(config.spec.ownerConfigs)`:
  - Returns the owner config if its directory is the normalized.
- Delegates to `conventionalOwner(resolvedRoot, config, normalized)`.

*Source: [config.ts:889–898](../../../../packages/vibestack/src/config.ts#L889-L898)*

### `conventionalOwner(resolvedRoot, config, normalized)`

*Takes `resolvedRoot` (text), `config` (`ResolvedVibestackConfig`), and `normalized` (text); returns `ResolvedOwnerConfig`.*

Looks up the resolved root in the config cache, then delegates to `resolveOwnerConfig( resolvedRoot, path.posix.basename(normalized), normalized, undefine…`.

*Source: [config.ts:900–913](../../../../packages/vibestack/src/config.ts#L900-L913)*

### `isExcludedSpecPath(relPosixPath, specConfig)`

*Takes `relPosixPath` (text) and `specConfig` (`Pick<ResolvedVibestackConfig["spec"], "dir"` or `"exclude">`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isExcludedSpecPath"])
    s2{"the spec config's exclude length is missing?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["relPosixPath.replaceAll(\\, /).replace(/^\.\/…"]
    s2 --> s4
    s5["Set prefix"]
    s4 --> s5
    s6["Set within spec"]
    s5 --> s6
    s7["For each excluded in specConfig.exclude"]
    s6 --> s7
    s8(["Return false"])
    s7 --> s8
```

- Returns false if the spec config's exclude length is missing.
- Calls `relPosixPath.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
- Sets the prefix to ``${specConfig.dir}/``.
- Sets the within spec to `normalized.slice(prefix.length)` when the normalized starts with prefix, otherwise the normalized.
- Walks through each excluded in the spec config's exclude:
  - Returns true if the normalized is the excluded or the normalized starts with `${excluded}/`.
  - Returns true if the within spec is the excluded or the within spec starts with `${excluded}/`.
  - Sets the qualified to ``${specConfig.dir}/${excluded}``.
  - Returns true if the normalized is the qualified or the normalized starts with `${qualified}/`.
- Returns false.

*Source: [config.ts:915–927](../../../../packages/vibestack/src/config.ts#L915-L927)*

### `cacheDirectory(root)`

*Takes `root` (text); returns text.*

Resolves path from `root`, looks up the resolved in the config cache, sets the config to the cached's config when the cached exists and the cached's stamp is `projectStamp(resolved)`, otherwise `loadConfig(reso…`, and builds a temporary path alongside the destination.

*Source: [config.ts:929–934](../../../../packages/vibestack/src/config.ts#L929-L934)*

### `scanYamlUnquoted(text, onChar)`

*Takes `text` (text) and `onChar` (function returning yes/no flag or nothing).*

- Sets the quote to nothing (`undefined`).
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the quote is '"':
    - When the ch is "\\":
      - Increments `i`.
    - Otherwise:
      - If the ch is '"', updates the quote to nothing (`undefined`).
  - Otherwise:
    - When the quote is "'":
      - When the ch is "'" and the next entry in the text is "'":
        - Increments `i`.
      - Otherwise:
        - If the ch is "'", updates the quote to nothing (`undefined`).
    - Otherwise:
      - When the ch is "'" or the ch is '"':
        - Updates the quote to the ch.
      - Otherwise:
        - Returns if `onChar(ch, i)` is true.

*Source: [config.ts:941–957](../../../../packages/vibestack/src/config.ts#L941-L957)*

### `stripYamlComment(line)`

*Takes `line` (text); returns text.*

Sets the cut to the line's length, calls `scanYamlUnquoted(line, (ch, i) => { if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]…`, and delegates to `line.slice(0, cut)`.

*Source: [config.ts:959–968](../../../../packages/vibestack/src/config.ts#L959-L968)*

### `unquoteYamlScalar(raw)`

*Takes `raw` (text); returns text.*

```mermaid
flowchart TD
    s1(["unquoteYamlScalar"])
    s2["Trims whitespace from raw"]
    s1 --> s2
    s3{"the trimmed's length is at least 2?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5(["Return trimmed"])
    s3 --> s5
```

- Trims whitespace from `raw`.
- When the trimmed's length is at least 2:
  - If the trimmed starts with "'" and the trimmed ends with "'", delegates to `trimmed.slice(1, -1).replace(/''/g, "'")`.
  - If the trimmed starts with '"' and the trimmed ends with '"', delegates to `trimmed.slice(1, -1)`.
- Returns the trimmed.

*Source: [config.ts:970–981](../../../../packages/vibestack/src/config.ts#L970-L981)*

### `findFlowClose(flowBuffer)`

*Takes `flowBuffer` (text); returns number.*

Sets the found to -1, calls `scanYamlUnquoted(flowBuffer, (ch, i) => { if (i > 0 && ch === "]") { found = i; return …`, and returns the found.

*Source: [config.ts:983–992](../../../../packages/vibestack/src/config.ts#L983-L992)*

### `splitYamlFlowItems(flowBody)`

*Takes `flowBody` (text); returns list of text.*

- Sets the items to an empty list.
- Sets the start to 0.
- Calls `scanYamlUnquoted(flowBody, (ch, i) => { if (ch === ",") { const piece = unquoteYamlScal…`.
- Calls `unquoteYamlScalar(flowBody.slice(start))`.
- If the tail exists, appends the tail to the items.
- Returns the items.

*Source: [config.ts:994–1007](../../../../packages/vibestack/src/config.ts#L994-L1007)*

### `parsePnpmWorkspacePackages(yamlText)`

*Takes `yamlText` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["parsePnpmWorkspacePackages"])
    s2["Splits yamlText on /\r?\n/"]
    s1 --> s2
    s3["Set patterns"]
    s2 --> s3
    s4["Set in packages"]
    s3 --> s4
    s5["Set in flow"]
    s4 --> s5
    s6["Set flow buffer"]
    s5 --> s6
    s7["For each rawLine in lines"]
    s6 --> s7
    s8(["Return inPackages ? patterns : undefined"])
    s7 --> s8
```

- Splits `yamlText` on /\r?\n/.
- Sets the patterns to an empty list.
- Sets the in packages to false.
- Sets the in flow to false.
- Sets the flow buffer to "".
- Walks through each raw line in the lines:
  - Calls `stripYamlComment(rawLine)`.
  - When the in packages is missing:
    - Calls `/^packages\s*:(.*)$/.exec(line)`.
    - When the header exists:
      - Updates the in packages to true.
      - Trims whitespace from `header[1]!`.
      - When the rest starts with "[":
        - Updates the in flow to true.
        - Updates the flow buffer to the rest.
        - Calls `findFlowClose(flowBuffer)`.
        - If the end index is at least 0, delegates to `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
      - Skips to the next iteration.
  - When the in flow exists:
    - Updates `flowBuffer += ` ${line.trim()}``.
    - Calls `findFlowClose(flowBuffer)`.
    - If the end index is at least 0, delegates to `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
    - Skips to the next iteration.
  - When `line.trim()`:
    - If `/^\S/.test(line)`, exits the loop.
    - Trims whitespace from `line`.
    - When the trimmed starts with "[":
      - Updates the in flow to true.
      - Updates the flow buffer to the trimmed.
      - Calls `findFlowClose(flowBuffer)`.
      - If the end index is at least 0, delegates to `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
      - Skips to the next iteration.
    - Calls `/^-\s*(.+)$/.exec(trimmed)`.
    - When the item match exists:
      - Calls `unquoteYamlScalar(itemMatch[1]!)`.
      - If the scalar exists, appends the scalar to the patterns.
- Returns `inPackages ? patterns : undefined`.

*Source: [config.ts:1009–1057](../../../../packages/vibestack/src/config.ts#L1009-L1057)*

### `normalizeWorkspacePatterns(rawPatterns)`

*Takes `rawPatterns` (list of text); returns `WorkspaceGlobs`.*

```mermaid
flowchart TD
    s1(["normalizeWorkspacePatterns"])
    s2["Set include"]
    s1 --> s2
    s3["Set exclude"]
    s2 --> s3
    s4["Set seen include"]
    s3 --> s4
    s5["Set seen exclude"]
    s4 --> s5
    s6["For each raw in rawPatterns"]
    s5 --> s6
    s7(["Return { include, exclude }"])
    s6 --> s7
```

- Sets the include to an empty list.
- Sets the exclude to an empty list.
- Sets the seen include to `new Set<string>()`.
- Sets the seen exclude to `new Set<string>()`.
- Walks through each raw in the raw patterns:
  - Calls `raw.trim().replace(/\\/g, "/")`.
  - Calls `body.startsWith("!")`.
  - If the negated exists, updates the body to `body.slice(1).trim()`.
  - While the body starts with "./":
    - Updates the body to `body.slice(2)`.
  - Updates the body to `body.replace(/\/+$/, "")`.
  - When the body exists or the body is ".":
    - When the negated exists:
      - When the seen exclude does not contain the body:
        - Adds the body to the seen exclude.
        - Appends the body to the exclude.
    - Otherwise:
      - When the seen include does not contain the body:
        - Adds the body to the seen include.
        - Appends the body to the include.
- Returns `include` and `exclude`.

*Source: [config.ts:1059–1083](../../../../packages/vibestack/src/config.ts#L1059-L1083)*

### `workspaceGlobs(root)`

*Takes `root` (text); returns `WorkspaceGlobs`.*

```mermaid
flowchart TD
    s1(["workspaceGlobs"])
    s2["Builds path from root / pnpm-workspace.yaml"]
    s1 --> s2
    s3{"fs.existsSync(yamlPath)?"}
    s2 --> s3
    s4["parsePnpmWorkspacePackages(fs.readFileSync(…"]
    s3 -- "Yes" --> s4
    s5["Builds path from root / package.json"]
    s3 --> s5
    s6{"fs.existsSync(rootPkgPath)?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8(["Return { include: [], exclude: [] }"])
    s6 --> s8
```

- Builds a temporary path alongside the destination.
- When `fs.existsSync(yamlPath)`:
  - Calls `parsePnpmWorkspacePackages(fs.readFileSync(yamlPath, "utf8"))`.
  - If the parsed is present, delegates to `normalizeWorkspacePatterns(parsed)`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(rootPkgPath)`:
  - Tries the following:
    - Parses `fs.readFileSync(rootPkgPath, "utf8")` as JSON.
    - Sets the raw to the root package's workspaces when the root package's workspaces is an array, otherwise whether `rootPkg.workspaces` and `type…`.
    - Delegates to `normalizeWorkspacePatterns(raw.filter((item): item is string => typeof item === "string…`.
    On failure:
      - Returns `{ include: [], exclude: [] }`.
- Returns `{ include: [], exclude: [] }`.

*Source: [config.ts:1085–1106](../../../../packages/vibestack/src/config.ts#L1085-L1106)*

### `workspaceMemberDirs(root)`

*Takes `root` (text); returns list of text.*

- Calls `workspaceGlobs(root)`.
- If the globs' include is empty, delegates to `["apps", "packages"].flatMap((container) => { const containerDir = path.join(root, cont…`.
- Transforms each item of the globs' include.
- Sets the exclude patterns to `[ ...WORKSPACE_SCAN_EXCLUDES, "package.json", ...globs.exclude.flatMap((pat) => [`$…`.
- Filters `fs.globSync(manifestPatterns, { cwd: root, exclude: excludePatterns })
    .map((rel) => rel.split(path.sep).join("/"))
    .filter((rel) => rel.endsWith("/package.json"))
    .map((rel) => rel.slice(0, -"/package.json".length))` to items where `!globs.exclude.some((pat) => path.matchesGlob(d…`.
- Sorts `[...new Set(found)]`.

*Source: [config.ts:1120–1144](../../../../packages/vibestack/src/config.ts#L1120-L1144)*

### `parseTomlSectionStringArray(text, sectionRe, key)`

*Takes `text` (text), `sectionRe` (`RegExp`), and `key` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["parseTomlSectionStringArray"])
    s2["Splits text on /\r?\n/"]
    s1 --> s2
    s3["Set in section"]
    s2 --> s3
    s4["Set collecting"]
    s3 --> s4
    s5["Set buf"]
    s4 --> s5
    s6["Set key re"]
    s5 --> s6
    s7["For each rawLine in lines"]
    s6 --> s7
    s8(["Return []"])
    s7 --> s8
```

- Splits `text` on /\r?\n/.
- Sets the in section to false.
- Sets the collecting to false.
- Sets the buf to "".
- Sets the key re to `new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`)`.
- Walks through each raw line in the lines:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - Trims whitespace from `line`.
  - When the collecting is missing and `/^\[[^\]]+\]$/.test(trimmed)`:
    - Updates the in section to `sectionRe.test(trimmed)`.
    - Skips to the next iteration.
  - When the in section exists:
    - When the collecting is missing:
      - Calls `keyRe.exec(line)`.
      - When `m` exists:
        - Updates the buf to `m[1]`.
        - Updates the collecting to true.
    - Otherwise:
      - Updates `buf += ` ${line}``.
    - When the collecting exists and `buf.includes("]")`:
      - Calls `buf.indexOf("]")`.
      - Calls `buf.slice(0, closeIdx + 1)`.
      - Sets the out to an empty list.
      - Walks through each match in `slice.matchAll(/["']([^"']+)["']/g)`:
        - If `match[1]`, appends `match[1]` to the out.
      - Returns the out.
- Returns an empty list.

*Source: [config.ts:1146–1179](../../../../packages/vibestack/src/config.ts#L1146-L1179)*

### `expandWorkspacePattern(root, pattern)`

*Takes `root` (text) and `pattern` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["expandWorkspacePattern"])
    s2["pattern.trim().replaceAll(\\, /).replace(/^(?…"]
    s1 --> s2
    s3{"the norm is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5{"the norm is .?"}
    s3 --> s5
    s6["Return [.]"]
    s5 -- "Yes" --> s6
    s7{"the norm starts with / or /^[A-Za-z]:/.test…?"}
    s5 --> s7
    s8["Return []"]
    s7 -- "Yes" --> s8
    s9["Filters norm.split(/) (Boolean)"]
    s7 --> s9
    s10{"parts.some((part) = part === ..)?"}
    s9 --> s10
    s11["Return []"]
    s10 -- "Yes" --> s11
    s12["Resolves path from root"]
    s10 --> s12
    s13["Set withinRoot(candidateAbs)"]
    s12 --> s13
    s14["Set frontier"]
    s13 --> s14
    s15["For each part in parts"]
    s14 --> s15
    s16(["Return frontier"])
    s15 --> s16
```

- Calls `pattern.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
- Returns an empty list if the norm is missing.
- Returns `["."]` if the norm is ".".
- Returns an empty list if the norm starts with "/" or `/^[A-Za-z]:/.test(norm)`.
- Filters `norm.split("/")` to items `Boolean`.
- Returns an empty list if `parts.some((part) => part === "..")`.
- Resolves path from `root`.
- Helper **`withinRoot(candidateAbs)`** — Computes relative path from `rootAbs` to `candidateAbs`, then returns whether the direction is not ".." and the direction does not start with `..${path.sep}` and the direction is not absolute.
- Sets the frontier to `[""]`.
- Walks through each part in the parts:
  - Sets the next to an empty list.
  - Calls `part.includes("*")`.
  - Sets the re to `hasWild ? new RegExp(`^${part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*",…`.
  - Walks through each direction in the frontier:
    - Sets the base to `path.resolve(rootAbs, rel)` when the direction exists, otherwise the root abs.
    - When `withinRoot(base)`:
      - When the has wild is missing:
        - Sets the candidate to ``${rel}/${part}`` when the direction exists, otherwise the part.
        - Resolves path from `rootAbs` / `candidate`.
        - If `withinRoot(candAbs)` and `fs.statSync(candAbs, { throwIfNoEntry: false })?.isDirectory()`, appends the candidate to the next.
      - Otherwise:
        - Sets the entries to nothing (`undefined`).
        - Tries to updates the entries to `fs.readdirSync(base, { withFileTypes: true })`; if that fails, skips to the next iteration.
        - Walks through each entry in the entries:
          - When `entry.isDirectory()` or its name starts with "." or its name is "target" or `!re!.test(entry.name)`:
            - Sets the candidate to ``${rel}/${entry.name}`` when the direction exists, otherwise its name.
            - Resolves path from `rootAbs` / `candidate`.
            - If `withinRoot(candAbs)`, appends the candidate to the next.
  - Updates the frontier to the next.
  - If the frontier's length is missing, exits the loop.
- Returns the frontier.

*Source: [config.ts:1181–1220](../../../../packages/vibestack/src/config.ts#L1181-L1220)*

### `cargoWorkspaceMemberDirs(dir)`

*Takes `dir` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["cargoWorkspaceMemberDirs"])
    s2["Builds path from dir / Cargo.toml"]
    s1 --> s2
    s3{"!fs.existsSync(manifestPath)?"}
    s2 --> s3
    s4["Return new Set()"]
    s3 -- "Yes" --> s4
    s5["Set text"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["parseTomlSectionStringArray(text, /^\[workspa…"]
    s6 --> s7
    s8{"the member patterns' length is missing?"}
    s7 --> s8
    s9["Return new Set()"]
    s8 -- "Yes" --> s9
    s10["parseTomlSectionStringArray(text, /^\[workspa…"]
    s8 --> s10
    s11["Set excluded"]
    s10 --> s11
    s12["For each pat in excludePatterns"]
    s11 --> s12
    s13["Set members"]
    s12 --> s13
    s14["For each pat in memberPatterns"]
    s13 --> s14
    s15(["Return members"])
    s14 --> s15
```

- Builds a temporary path alongside the destination.
- Returns `new Set()` if `!fs.existsSync(manifestPath)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(manifestPath, "utf8")`; if that fails, returns `new Set()`.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "members")`.
- Returns `new Set()` if the member patterns' length is missing.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "exclude")`.
- Sets the excluded to `new Set<string>(["gen"])`.
- Walks through each pat in the exclude patterns:
  - Walks through each hit in `expandWorkspacePattern(dir, pat)`:
    - Adds the hit to the excluded.
- Sets the members to `new Set<string>()`.
- Walks through each pat in the member patterns:
  - Walks through each hit in `expandWorkspacePattern(dir, pat)`:
    - If the excluded does not contain the hit, adds the hit to the members.
- Returns the members.

*Source: [config.ts:1222–1241](../../../../packages/vibestack/src/config.ts#L1222-L1241)*
