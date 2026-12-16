# config.ts

*Source: [packages/vibestack/src/config.ts](../../../../packages/vibestack/src/config.ts) · TypeScript · rev `a480dd23d644`*

## Types & Contracts

- **`VibestackMode`** *(type)* — "vibelang" | "typescript" | "specs-only" · [config.ts:4](../../../../packages/vibestack/src/config.ts#L4)
- **`TargetLang`** *(type)* — "vibelang" | "ts" | "rust" | "python" | "solidity" | "solana" | "swift" | "kotlin" | "specs-only" · [config.ts:5](../../../../packages/vibestack/src/config.ts#L5)
- **`TsRuntime`** *(type)* — "effect" | "plain" · [config.ts:6](../../../../packages/vibestack/src/config.ts#L6)
- **`OwnerRuntimeDefault`** *(type)* — TsRuntime | "legacy-ts" · [config.ts:7](../../../../packages/vibestack/src/config.ts#L7)
- **`TypesStageMode`** *(type)* — "auto" | "vibelang" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "swift" | "kotlin" | "gradle" | "skip" · [config.ts:8](../../../../packages/vibestack/src/config.ts#L8)
- **`TestsStageMode`** *(type)* — "auto" | "vitest" | "cargo" | "pytest" | "forge" | "swift" | "kotlin" | "gradle" | "custom" | "skip" · [config.ts:9](../../../../packages/vibestack/src/config.ts#L9)
- **`ExploreStageMode`** *(type)* — "auto" | "skip" · [config.ts:10](../../../../packages/vibestack/src/config.ts#L10)
- **`VerifyStageMode`** *(type)* — "none" | "kani" | "verus" | "halmos" | "kontrol" | "slither" | "aderyn" | "audit" | "crosshair" | "custom" · [config.ts:11](../../../../packages/vibestack/src/config.ts#L11)
- **`FormatStageMode`** *(type)* — "auto" | "skip" · [config.ts:12](../../../../packages/vibestack/src/config.ts#L12)
- **`AuditStageMode`** *(type)* — "auto" | "skip" · [config.ts:13](../../../../packages/vibestack/src/config.ts#L13)
- **`OwnerFacesConfig`** *(interface)* — `effect?: boolean`, `store?: boolean`, `react?: boolean`, `uniffi?: boolean`, `hypothesis?: boolean`, `proptest?: boolean` · [config.ts:15–22](../../../../packages/vibestack/src/config.ts#L15-L22)
- **`OwnerExploreConfig`** *(interface)* — `command?: string`, `url?: string`, `page?: string`, `spec?: string`, `readyPath?: string` · [config.ts:24–30](../../../../packages/vibestack/src/config.ts#L24-L30)
- **`OwnerStagesConfig`** *(interface)* — `types?: TypesStageMode`, `tests?: TestsStageMode`, `explore?: ExploreStageMode`, `verify?: VerifyStageMode`, `format?: FormatStageMode`, `audit?: AuditStageMode` · [config.ts:32–39](../../../../packages/vibestack/src/config.ts#L32-L39)
- **`VibestackStagesConfig`** *(type)* — OwnerStagesConfig · [config.ts:41](../../../../packages/vibestack/src/config.ts#L41)
- **`DriverConfig`** *(interface)* — `command: string`, `timeoutMs?: number`, `cache?: boolean`, `keys?: string[]`, `probeRaw?: boolean`, `cwd?: string` · [config.ts:43–50](../../../../packages/vibestack/src/config.ts#L43-L50)
- **`OwnerDriverEntry`** *(type)* — string | DriverConfig · [config.ts:52](../../../../packages/vibestack/src/config.ts#L52)
- **`OwnerTargetConfig`** *(interface)* — `dir: string`, `lang?: TargetLang`, `targets?: TargetLang[]`, `runtime?: TsRuntime`, `faces?: OwnerFacesConfig`, `stages?: OwnerStagesConfig`, `drivers?: Record<string, OwnerDriverEntry>`, `explore?: OwnerExploreConfig`, `verify?: VerifyStageMode`, `testCommand?: string`, `verifyCommand?: string` · [config.ts:54–66](../../../../packages/vibestack/src/config.ts#L54-L66)
- **`VibestackDefaultsConfig`** *(interface)* — `lang?: TargetLang`, `runtime?: TsRuntime`, `faces?: OwnerFacesConfig`, `stages?: OwnerStagesConfig` · [config.ts:68–73](../../../../packages/vibestack/src/config.ts#L68-L73)
- **`VibestackStudioConfig`** *(interface)* — `dev?: string`, `build?: string`, `check?: string` · [config.ts:75–79](../../../../packages/vibestack/src/config.ts#L75-L79)
- **`VibestackSpecConfig`** *(interface)* — `dir?: string`, `exclude?: string[]`, `owners?: Record<string, string | OwnerTargetConfig>` · [config.ts:81–85](../../../../packages/vibestack/src/config.ts#L81-L85)
- **`VibestackConfig`** *(interface)* — `mode?: VibestackMode`, `defaults?: VibestackDefaultsConfig`, `spec?: VibestackSpecConfig`, `cacheDir?: string`, `stages?: OwnerStagesConfig`, `drivers?: Record<string, OwnerDriverEntry>`, `explore?: OwnerExploreConfig`, `studio?: VibestackStudioConfig`, `signOff?: boolean`, `remote?: Record<string, unknown>` · [config.ts:87–98](../../../../packages/vibestack/src/config.ts#L87-L98)
- **`ResolvedDriverConfig`** *(interface)* — `command: string`, `timeoutMs: number`, `cache: boolean`, `keys?: string[]`, `probeRaw: boolean`, `cwd: string` · [config.ts:100–107](../../../../packages/vibestack/src/config.ts#L100-L107)
- **`ResolvedOwnerConfig`** *(interface)* — `area: string`, `dir: string`, `lang: TargetLang`, `targets: TargetLang[]`, `runtime: TsRuntime`, `faces: { effect: boolean; store: boolean; react: boolean | "auto"; uniffi: boo…`, `stages: { types: Exclude<TypesStageMode, "auto">; tests: Exclude<TestsStageMode…`, `drivers: Record<string, ResolvedDriverConfig>`, `explore?: OwnerExploreConfig`, `testCommand?: string`, `verifyCommand?: string` · [config.ts:109–135](../../../../packages/vibestack/src/config.ts#L109-L135)
- **`ResolvedVibestackConfig`** *(interface)* — `mode: VibestackMode`, `defaults: { lang: TargetLang; runtime: TsRuntime; }`, `spec: { dir: string; exclude: string[]; owners: Record<string, string>; owner…`, `rootOwner: ResolvedOwnerConfig`, `cacheDir: string`, `stages: { types: TypesStageMode; tests: TestsStageMode; explore: ExploreStageMo…`, `explore?: OwnerExploreConfig`, `studio: VibestackStudioConfig`, `signOff: boolean` · [config.ts:137–162](../../../../packages/vibestack/src/config.ts#L137-L162)
- **`WorkspaceGlobs`** *(interface)* — readonly `include: readonly string[]`, readonly `exclude: readonly string[]` · [config.ts:936–939](../../../../packages/vibestack/src/config.ts#L936-L939)

## Behavior

### `CITED_SPEC_PATH`

The path of a spec under the spec directory as a citation names it, which parse.ts's badSpecName admits: the lint passes a citation only in the shape the citation scanner reads.

*Returns `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`.*

Sets the cited spec path (`CITED_SPEC_PATH`) to "(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md".

*Source: [config.ts:165](../../../../packages/vibestack/src/config.ts#L165)*

### `OWNER_MANIFEST_FILES`

*Returns `readonly ["package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "Package.swift", "build.gradle.kts", "build.gradle"]`.*

Sets the owner manifest files (`OWNER_MANIFEST_FILES`) to `[ "package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "P…`.

*Source: [config.ts:167–176](../../../../packages/vibestack/src/config.ts#L167-L176)*

### `detectOwnerLang(dir)`

*Takes `dir` (`string`); returns `TargetLang | undefined`.*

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

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [config.ts:209–211](../../../../packages/vibestack/src/config.ts#L209-L211)*

### `normalizeRelativeDir(value, field, source)`

*Takes `value`, `field` (`string`), and `source` (`string`); returns `string`.*

- Throws an error (`${source}: ${field} must be a non-empty relative path`) if the value is not a string or `!value.trim()` or `value.includes("\0")`.
- Calls `value.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
- Calls `posix.split("/")`.
- Throws an error (`${source}: ${field} must stay within the project root`) if the posix is missing or the posix starts with "/" or `/^[A-Za-z]:/.test(posix)` or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns the posix.

*Source: [config.ts:213–223](../../../../packages/vibestack/src/config.ts#L213-L223)*

### `normalizeDriverCwd(value, field, source)`

*Takes `value`, `field` (`string`), and `source` (`string`); returns `string`.*

Throws an error (`${source}: ${field} must be a relative path`) if the value is not a string or `!value.trim()` or `value.includes("\0")`, calls `value.trim().replaceAll("\\", "/")`, returns "." if the trimmed is "." or the trimmed is "./", and delegates to `normalizeRelativeDir(trimmed, field, source)`.

*Source: [config.ts:225–232](../../../../packages/vibestack/src/config.ts#L225-L232)*

### `validateOwnerDir(value, field, source, specDir?)`

*Takes `value`, `field` (`string`), `source` (`string`), and optional `specDir` (`string`); returns `string`.*

- When the value is a string:
  - Calls `value.trim().replaceAll("\\", "/")`.
  - Returns "" if the trimmed is "." or the trimmed is "./".
- Calls `normalizeRelativeDir(value, field, source)`.
- Calls `dir.split("/")`.
- Throws an error (`${source}: ${field} contains an invalid path segment: ${dir}`) if `segments.some((seg) => !OWNER_SEGMENT.test(seg))`.
- Throws an error (`${source}: ${field} cannot point to reserved directory ${dir}`) if the reserved owner roots (`RESERVED_OWNER_ROOTS`) already contains the first item in the segments or the directory is the spec directory or the directory starts with `${specDir}/` or the spec directory starts with `${dir}/`.
- Returns the directory.

*Source: [config.ts:234–248](../../../../packages/vibestack/src/config.ts#L234-L248)*

### `readJsonFile(file)`

*Takes `file` (`string`).*

- Tries to delegates to `JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, throws an error.

*Source: [config.ts:250–256](../../../../packages/vibestack/src/config.ts#L250-L256)*

### `parseNonEmptyString(value, field, source)`

*Takes `value`, `field` (`string`), and `source` (`string`); returns `string`.*

Throws an error (`${source}: ${field} must be a non-empty string`) if the value is not a string or `!value.trim()`, then delegates to `value.trim()`.

*Source: [config.ts:258–263](../../../../packages/vibestack/src/config.ts#L258-L263)*

### `parseTargetLang(value, field, source)`

*Takes `value`, `field` (`string`), and `source` (`string`); returns `TargetLang`.*

Throws an error (`${source}: ${field} must be one of ${[...TARGET_LANGS].join(", ")}`) if the value is not a string or the target langs (`TARGET_LANGS`) does not contain the value, then returns the value.

*Source: [config.ts:265–270](../../../../packages/vibestack/src/config.ts#L265-L270)*

### `parseTsRuntime(value, field, source)`

*Takes `value`, `field` (`string`), and `source` (`string`); returns `TsRuntime`.*

Throws an error (`${source}: ${field} must be "effect" or "plain"`) if the value is not a string or the ts runtimes (`TS_RUNTIMES`) does not contain the value, then returns the value.

*Source: [config.ts:272–277](../../../../packages/vibestack/src/config.ts#L272-L277)*

### `parseFaces(raw, field, source)`

*Takes `raw`, `field` (`string`), and `source` (`string`); returns `OwnerFacesConfig`.*

- Throws an error (`${source}: ${field} must be an object`) if `!isRecord(raw)`.
- Sets the faces to an empty object.
- Walks through each key in `["effect", "store", "react", "uniffi", "hypothesis", "propt…`:
  - When the entry for the key in raw is not undefined:
    - Throws an error (`${source}: ${field}.${key} must be true or false`) if `typeof raw[key]` is not "boolean".
    - Updates `faces[key] = raw[key]`.
- Returns the faces.

*Source: [config.ts:279–289](../../../../packages/vibestack/src/config.ts#L279-L289)*

### `parseExplore(raw, field, source)`

*Takes `raw`, `field` (`string`), and `source` (`string`); returns `OwnerExploreConfig`.*

- Throws an error (`${source}: ${field} must be an object`) if `!isRecord(raw)`.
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

*Takes `raw`, `field` (`string`), and `source` (`string`); returns `OwnerStagesConfig`.*

- Throws an error (`${source}: ${field} must be an object`) if `!isRecord(raw)`.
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

*Takes `raw`, `field` (`string`), and `source` (`string`); returns `Record<string, OwnerDriverEntry>`.*

- Throws an error (`${source}: ${field} must be an object`) if `!isRecord(raw)`.
- Sets the drivers to an empty object.
- For each `[name, entry]` in `Object.entries(raw)`:
  - Sets the entry field to ``${field}.${name}``.
  - When the entry is a string:
    - Updates `drivers[name] = parseNonEmptyString(entry, entryField, source)`.
    - Skips to the next iteration.
  - Throws an error if `!isRecord(entry)`.
  - Sets the config to `{ command: parseNonEmptyString(entry.command, `${entryField}.command`, source), }`.
  - When the entry's timeout milliseconds is present:
    - Throws an error if the entry's timeout milliseconds is not a number or the entry's timeout milliseconds is not a valid number or the entry's timeout milliseconds is at most 0 or the entry's timeout milliseconds exceeds the maximum driver timeout milliseconds (`MAX_DRIVER_TIMEOUT_MS`).
    - Updates `cfg.timeoutMs = entry.timeoutMs`.
  - When the entry's cache is present:
    - Throws an error (`${source}: ${entryField}.cache must be true or false`) if the entry's cache is not a boolean.
    - Updates `cfg.cache = entry.cache`.
  - When the entry's keys is present:
    - Throws an error (`${source}: ${entryField}.keys must be a non-empty array of strings`) if `!Array.isArray(entry.keys)` or the entry's keys length is missing or `entry.keys.some((k) => typeof k !== "string" || !k.trim())`.
    - Updates `cfg.keys = entry.keys.map((k) => k.trim())`.
  - When the entry's probe raw is present:
    - Throws an error (`${source}: ${entryField}.probeRaw must be true or false`) if the entry's probe raw is not a boolean.
    - Updates `cfg.probeRaw = entry.probeRaw`.
  - If the entry's working directory is present, updates `cfg.cwd = normalizeDriverCwd(entry.cwd, `${entryField}.cwd`, source)`.
  - Updates `drivers[name] = cfg`.
- Returns the drivers.

*Source: [config.ts:366–407](../../../../packages/vibestack/src/config.ts#L366-L407)*

### `assertNoOwnerOverlap(entries)`

*Takes `entries` (`readonly { area: string; dir: string; origin: string }[]`).*

- For let i = 0; i < entries.length; i++:
  - For let j = i + 1; j < entries.length; j++:
    - Sets the a to the entry for the i in entries.
    - Sets the b to the entry for the j in entries.
    - Throws an error (`${b.origin} assigns ${b.dir || "."} to more than one spec area`) if the a's directory is the b's directory.
    - Throws an error if `a.dir` and `b.dir` and the a's directory starts with `${b.dir}/` or the b's directory starts with `${a.dir}/`.

*Source: [config.ts:409–422](../../../../packages/vibestack/src/config.ts#L409-L422)*

### `parseOwnersRecord(value, field, source, specDir)`

*Takes `value`, `field` (`string`), `source` (`string`), and `specDir` (`string`); returns `Record<string, OwnerTargetConfig>`.*

- Throws an error (`${source}: ${field} must map spec areas to workspace directories`) if `!isRecord(value)`.
- Sets the owners to an empty object.
- Sets the declared to an empty list.
- For each `[area, entry]` in `Object.entries(value)`:
  - Throws an error (`${source}: ${field}.${area} is not a valid spec area name`) if `!SPEC_AREA.test(area)`.
  - Sets the entry field to ``${field}.${area}``.
  - Sets the parsed to nothing (`undefined`).
  - When the entry is a string:
    - Updates the parsed to `{ dir: validateOwnerDir(entry, entryField, source, specDir)…`.
  - Otherwise:
    - When `isRecord(entry)`:
      - Calls `validateOwnerDir(entry.dir, `${entryField}.dir`, source, specDir)`.
      - Updates the parsed to `{ dir }`.
      - If the entry's language is present, updates `parsed.lang = parseTargetLang(entry.lang, `${entryField}.lang`, source)`.
      - When the entry's targets is present:
        - Throws an error if `!Array.isArray(entry.targets)` or the entry's targets length is missing.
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
  - Appends `{ area, dir: parsed.dir, origin: `${source}: ${field}` }` to the declared.
  - Updates `owners[area] = parsed`.
- Calls `assertNoOwnerOverlap(declared)`.
- Returns the owners.

*Source: [config.ts:424–474](../../../../packages/vibestack/src/config.ts#L424-L474)*

### `parseRawConfig(raw, source)`

*Takes `raw` and `source` (`string`); returns `VibestackConfig`.*

- Throws an error (`${source}: configuration must be a JSON object`) if `!isRecord(raw)`.
- Sets the parsed to an empty object.
- When the raw's mode is present:
  - Throws an error if the raw's mode is not a string or the modes (`MODES`) does not contain the raw's mode.
  - Updates `parsed.mode = raw.mode as VibestackMode`.
- When the raw's defaults is present:
  - Throws an error (`${source}: defaults must be an object`) if `!isRecord(raw.defaults)`.
  - Sets the defaults to an empty object.
  - If the raw's defaults language is present, updates `defaults.lang = parseTargetLang(raw.defaults.lang, "defaults.lang", source)`.
  - If the raw's defaults runtime is present, updates `defaults.runtime = parseTsRuntime(raw.defaults.runtime, "defaults.runtime", so…`.
  - If the raw's defaults faces is present, updates `defaults.faces = parseFaces(raw.defaults.faces, "defaults.faces", source)`.
  - If the raw's defaults stages is present, updates `defaults.stages = parseStages(raw.defaults.stages, "defaults.stages", source)`.
  - Updates `parsed.defaults = defaults`.
- If the raw's cache directory is present, updates `parsed.cacheDir = normalizeRelativeDir(raw.cacheDir, "cacheDir", source)`.
- When the raw's spec is present:
  - Throws an error (`${source}: spec must be an object`) if `!isRecord(raw.spec)`.
  - Sets the spec to an empty object.
  - If the raw's spec directory is present, updates `spec.dir = normalizeRelativeDir(raw.spec.dir, "spec.dir", source)`.
  - Sets the spec directory to spec.dir ?? "spec.
  - When the raw's spec exclude is present:
    - Throws an error (`${source}: spec.exclude must be an array of relative paths`) if `!Array.isArray(raw.spec.exclude)` or `raw.spec.exclude.some((entry) => typeof entry !== "string")`.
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
  - Throws an error (`${source}: studio must be an object`) if `!isRecord(raw.studio)`.
  - Sets the studio to an empty object.
  - Walks through each key in `["dev", "build", "check"] as const`:
    - If `raw.studio[key]` is not undefined, updates `studio[key] = parseNonEmptyString(raw.studio[key], `studio.${key}`, sourc…`.
  - Updates `parsed.studio = studio`.
- When the raw's remote is present:
  - Throws an error (`${source}: remote must be an object`) if `!isRecord(raw.remote)`.
  - Updates `parsed.remote = raw.remote`.
- Returns the parsed.

*Source: [config.ts:476–539](../../../../packages/vibestack/src/config.ts#L476-L539)*

### `EXPLICIT_PROBE_RAW_FALSE`

*Returns `typeof EXPLICIT_PROBE_RAW_FALSE`.*

Calls `Symbol("explicitProbeRawFalse")`.

*Source: [config.ts:541](../../../../packages/vibestack/src/config.ts#L541)*

### `isProbeRawExplicitlyDisabled(cfg)`

*Takes `cfg` (`ResolvedDriverConfig`); returns `boolean`.*

Delegates to `Boolean((cfg as ResolvedDriverConfig & { [EXPLICIT_PROBE_RAW_FALSE]?: boolean })[EXPLIC…`.

*Source: [config.ts:543–545](../../../../packages/vibestack/src/config.ts#L543-L545)*

### `resolveDrivers(entries)`

*Takes `entries` (`Record<string, OwnerDriverEntry> | undefined`); returns `Record<string, ResolvedDriverConfig>`.*

- Returns an empty object if the entries is missing.
- Sets the resolved to an empty object.
- For each `[name, entry]` in `Object.entries(entries)`:
  - When the entry is a string:
    - Updates `resolved[name] = { command: entry, timeoutMs: DEFAULT_DRIVER_TIMEOUT_MS, cac…`.
  - Otherwise:
    - Sets the config to `{ command: entry.command, timeoutMs: entry.timeoutMs ?? DEFAULT_DRIVER_TIMEOUT_MS, …`.
    - If the entry's probe raw is false, calls `Object.defineProperty(cfg, EXPLICIT_PROBE_RAW_FALSE, { value: true, enumerable: false })`.
    - Updates `resolved[name] = cfg`.
- Returns the resolved.

*Source: [config.ts:547–575](../../../../packages/vibestack/src/config.ts#L547-L575)*

### `ownerPackage(dir)`

*Takes `dir` (`string`); returns `Record<string, unknown>`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
  - Returns `isRecord(pkg) ? pkg : {}`.
  On failure:
    - Returns an empty object.

*Source: [config.ts:577–584](../../../../packages/vibestack/src/config.ts#L577-L584)*

### `declaresEffect(pkg)`

*Takes `pkg` (`Record<string, unknown>`); returns `boolean`.*

Delegates to `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]…`.

*Source: [config.ts:586–589](../../../../packages/vibestack/src/config.ts#L586-L589)*

### `pkgUsesVitest(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `ownerPackage(dir)`, returns true if `isRecord(pkg.scripts)` and the package's scripts test is a string and `/\bvitest\b/.test(pkg.scripts.test)`, and returns true when `isRecord(pkg.dependencies)` and `"vitest" in pkg.dependencies`, otherwise returns whether `isRecord(pkg.devDependencies)` and `"vitest" in pkg.devDependencies`.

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

*Takes `lang` (`TargetLang`) and `absDir` (`string`); returns `"swift" | "kotlin" | "cargo" | "forge" | "gradle" | "skip" | "vitest" | "pytest" | "custom"`.*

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

*Takes `resolvedRoot` (`string`), `area` (`string`), `dir` (`string`), `ownerCfg` (`Partial<OwnerTargetConfig> | undefined`), `defaultLang` (`TargetLang`), `defaultRuntime` (`OwnerRuntimeDefault`), `defaultFaces` (`OwnerFacesConfig | undefined`), `defaultStages` (`OwnerStagesConfig | undefined`), and `allowDetect` (`boolean`); returns `ResolvedOwnerConfig`.*

- Sets the abs directory to `path.join(resolvedRoot, dir)` when the directory exists, otherwise the resolved root.
- Sets the detected to `detectOwnerLang(absDir)` when the allow detect exists and the default language is not "specs-only", otherwise nothing (`undefined`).
- Sets the language to `ownerCfg?.lang ?? detected ?? defaultLang`.
- Sets the targets to whether `[...new Set<TargetLang>([lang, ...(ownerCfg?.targets ?? [])])]`.
- Sets the configured runtime to `ownerCfg?.runtime ?? defaultRuntime`.
- Sets the runtime to the configured runtime when the configured runtime is not "legacy-ts", otherwise whether the language is "ts" and `ownerCfg?.…`.
- Sets the is ts like to lang === "vibelang" || lang === "ts.
- Sets the default effect to whether the language is "vibelang" or the language is "ts" and the runtime is "effect".
- Sets the default store to lang === "ts" && runtime === "plain.
- Sets the default react to "auto" when the is ts like exists, otherwise false.
- Sets the faces to `{ effect: ownerCfg?.faces?.effect ?? defaultFaces?.effect ?? defaultEffect, store: …`.
- Sets the explore to `ownerCfg?.explore`.
- Sets the raw types to ownerCfg?.stages?.types ?? defaultStages?.types ?? "auto.
- Sets the raw tests to ownerCfg?.stages?.tests ?? defaultStages?.tests ?? "auto.
- Sets the raw explore to `ownerCfg?.stages?.explore ?? defaultStages?.explore`.
- Sets the raw verify to ownerCfg?.stages?.verify ?? ownerCfg?.verify ?? defaultStages?.verify ?? "none.
- Sets the raw format to `ownerCfg?.stages?.format ?? defaultStages?.format`.
- Sets the raw audit to `ownerCfg?.stages?.audit ?? defaultStages?.audit`.
- Sets the stages to whether `{ types: rawTypes === "auto" ? defaultTypesFor(lang) : rawTypes, tests: rawTests ==…`.
- Returns `{ area, dir, lang, targets, runtime, faces, stages, drivers: resolveDrivers(ownerCfg?.dri…`.

*Source: [config.ts:631–697](../../../../packages/vibestack/src/config.ts#L631-L697)*

### `statStamp(file)`

*Takes `file` (`string`); returns `string`.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns s ? `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}` : ".

*Source: [config.ts:710–713](../../../../packages/vibestack/src/config.ts#L710-L713)*

### `ownerStampsFor(resolvedRoot, owners)`

*Takes `resolvedRoot` (`string`) and `owners` (`Record<string, string>`); returns `string`.*

Calls `Object.values(owners)`, returns "" if the dirs' length is missing, and delegates to `dirs.sort().map((dir) => { const abs = path.join(resolvedRoot, dir); return `${dir}=${O…`.

*Source: [config.ts:715–722](../../../../packages/vibestack/src/config.ts#L715-L722)*

### `readProjectConfig(root)`

*Takes `root` (`string`); returns `{ pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string; }`.*

- Calls `path.join(root, "vibestack.json")`.
- Calls `path.join(root, "package.json")`.
- Sets the package to `readJsonFile(packageFile)` when `fs.existsSync(packageFile)`, otherwise nothing (`undefined`).
- Sets the package record to the package when `isRecord(pkg)`, otherwise an empty object.
- Returns `{ pkgRecord, rawConfig: parseRawConfig(readJsonFile(configFile), "vibestack.json"), confi…` if `fs.existsSync(configFile)`.
- Sets the config source to "package.json#vibestack".
- Returns whether `{ pkgRecord, rawConfig: pkgRecord.vibestack` is `undefined ? {} : parseRawConfig(pkgRecord…`.

*Source: [config.ts:724–732](../../../../packages/vibestack/src/config.ts#L724-L732)*

### `projectStamp(root)`

*Takes `root` (`string`); returns `string`.*

Returns ``${statStamp(path.join(root, "vibestack.json"))}|${statStamp(path.join(root, "package.jso…`.

*Source: [config.ts:734–736](../../../../packages/vibestack/src/config.ts#L734-L736)*

### `loadConfigEntry(root)`

*Takes `root` (`string`); returns `{ config: ResolvedVibestackConfig; explicitSignOff: boolean; }`.*

- Calls `path.resolve(root)`.
- Calls `projectStamp(resolvedRoot)`.
- Looks up the resolved root in the config cache.
- Returns the cached if the cached exists and the cached's stamp is the stamp and the cached's owner stamp is `ownerStampsFor(resolvedRoot, cached.config.spec.owners)`.
- Calls `readProjectConfig(resolvedRoot)`.
- Sets the spec directory to rawConfig.spec?.dir ?? "spec.
- Sets the exclude to `rawConfig.spec?.exclude ?? []`.
- Sets the package owners to whether the package record's spec owners is not `undefined ? parseOwnersRecord(pkgRecord.specOwners, "specO…`.
- Sets the config owners to an empty object.
- When `rawConfig.spec?.owners`:
  - For each `[area, entry]` in `Object.entries(rawConfig.spec.owners)`:
    - Updates `configOwners[area] = typeof entry === "string" ? { dir: entry } : entry`.
- Sets the merged owners to `{ ...pkgOwners, ...configOwners }`.
- Calls `Object.entries(mergedOwners).map(([area, entry]) => ({ area, dir: entry.dir, origin: Ob…`.
- Calls `assertNoOwnerOverlap(overlapChecks)`.
- Sets the explicit default language to `rawConfig.defaults?.lang`.
- Sets the mode to whether `rawConfig.mode ?? ( explicitDefaultLang === undefined || explicitDefaultLang === "v…`.
- Sets the default language to whether `explicitDefaultLang ?? ( mode === "specs-only" ? "specs-only" : mode === "typescrip…`.
- Sets the legacy type script to whether the raw config's mode is "typescript" and the explicit default language is missing.
- Sets the default runtime to whether `rawConfig.defaults?.runtime ?? (legacyTypeScript && !declaresEffect(pkgRecord) ? "l…`.
- Sets the default faces to `rawConfig.defaults?.faces`.
- Sets the default stages to `{ ...(rawConfig.defaults?.stages ?? {}), ...(rawConfig.stages ?? {}), }`.
- Finds the entry in `Object.entries(mergedOwners)` `([, entry]) => entry.dir === ""`.
- Sets the root target to `explicitRootEntry ? { ...explicitRootEntry[1], drivers: { ...(rawConfig.drivers ?? …`.
- Calls `resolveOwnerConfig( resolvedRoot, explicitRootEntry ? explicitRootEntry[0] : "", "", ro…`.
- Sets the owners to an empty object.
- Sets the owner configs to an empty object.
- For each `[area, entry]` in `Object.entries(mergedOwners)`:
  - Updates `owners[area] = entry.dir`.
  - Updates `ownerConfigs[area] = entry.dir === "" ? rootOwner : resolveOwnerConfig( resolved…`.
- Sets the cache directory to rawConfig.cacheDir ?? ".spec-cache.
- Sets the resolved to whether `{ mode, defaults: { lang: defaultLang, runtime: defaultRuntime` is `"legacy-ts" ? "p…`.
- If the config cache does not contain the resolved root and the config cache's size is at least the config cache limit (`CONFIG_CACHE_LIMIT`), removes `configCache.keys().next().value!` from the config cache.
- Sets the entry to whether `{ stamp, explicitSignOff: rawConfig.signOff` is not `undefined, ownerStamp: ownerStampsF…`.
- Saves the resolved root in the config cache.
- Returns the entry.

*Source: [config.ts:738–864](../../../../packages/vibestack/src/config.ts#L738-L864)*

### `choosesSignOff(root)`

Whether the project chose sign-off rather than taking the default.

*Takes `root` (`string`); returns `boolean`.*

Returns `loadConfigEntry(root).explicitSignOff`.

*Source: [config.ts:867](../../../../packages/vibestack/src/config.ts#L867)*

### `loadConfig(root)`

*Takes `root` (`string`); returns `ResolvedVibestackConfig`.*

Returns `loadConfigEntry(root).config`.

*Source: [config.ts:869–871](../../../../packages/vibestack/src/config.ts#L869-L871)*

### `ownerConfigsFor(root, dirs)`

*Takes `root` (`string`) and `dirs` (`readonly string[]`); returns `Map<string, ResolvedOwnerConfig>`.*

- Calls `path.resolve(root)`.
- Calls `loadConfig(resolvedRoot)`.
- Sets the declared to `new Map(Object.values(config.spec.ownerConfigs).map((cfg) => [cfg.dir, cfg]))`.
- Saves "" in the declared.
- Returns `new Map(dirs.map((dir) => { const normalized = normalizeOwnerPrefix(dir); return [dir, de…`.

*Source: [config.ts:873–882](../../../../packages/vibestack/src/config.ts#L873-L882)*

### `normalizeOwnerPrefix(dirPrefix)`

*Takes `dirPrefix` (`string`); returns `string`.*

Calls `dirPrefix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`, then returns whether the raw is `"." ? "" : raw`.

*Source: [config.ts:884–887](../../../../packages/vibestack/src/config.ts#L884-L887)*

### `ownerConfigFor(root, dirPrefix)`

*Takes `root` (`string`) and `dirPrefix` (`string`); returns `ResolvedOwnerConfig`.*

- Calls `path.resolve(root)`.
- Calls `loadConfig(resolvedRoot)`.
- Calls `normalizeOwnerPrefix(dirPrefix)`.
- Returns the config's root owner if the normalized is missing.
- Walks through each owner config in `Object.values(config.spec.ownerConfigs)`:
  - Returns the owner config if its directory is the normalized.
- Delegates to `conventionalOwner(resolvedRoot, config, normalized)`.

*Source: [config.ts:889–898](../../../../packages/vibestack/src/config.ts#L889-L898)*

### `conventionalOwner(resolvedRoot, config, normalized)`

*Takes `resolvedRoot` (`string`), `config` (`ResolvedVibestackConfig`), and `normalized` (`string`); returns `ResolvedOwnerConfig`.*

Looks up the resolved root in the config cache, then delegates to `resolveOwnerConfig( resolvedRoot, path.posix.basename(normalized), normalized, undefine…`.

*Source: [config.ts:900–913](../../../../packages/vibestack/src/config.ts#L900-L913)*

### `isExcludedSpecPath(relPosixPath, specConfig)`

*Takes `relPosixPath` (`string`) and `specConfig` (`Pick<ResolvedVibestackConfig["spec"], "dir" | "exclude">`); returns `boolean`.*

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

*Takes `root` (`string`); returns `string`.*

Calls `path.resolve(root)`, looks up the resolved in the config cache, sets the config to the cached's config when the cached exists and the cached's stamp is `projectStamp(resolved)`, otherwise `loadConfig(reso…`, and delegates to `path.join(root, cfg.cacheDir)`.

*Source: [config.ts:929–934](../../../../packages/vibestack/src/config.ts#L929-L934)*

### `scanYamlUnquoted(text, onChar)`

*Takes `text` (`string`) and `onChar` (`(ch: string, index: number) => boolean | void`).*

- Sets the quote to nothing (`undefined`).
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the quote is '"':
    - When the ch is "\\":
      - Increments the i.
    - Otherwise:
      - If the ch is '"', updates the quote to nothing (`undefined`).
  - Otherwise:
    - When the quote is "'":
      - When the ch is "'" and the next entry in the text is "'":
        - Increments the i.
      - Otherwise:
        - If the ch is "'", updates the quote to nothing (`undefined`).
    - Otherwise:
      - When the ch is "'" or the ch is '"':
        - Updates the quote to the ch.
      - Otherwise:
        - Returns if `onChar(ch, i)` is true.

*Source: [config.ts:941–957](../../../../packages/vibestack/src/config.ts#L941-L957)*

### `stripYamlComment(line)`

*Takes `line` (`string`); returns `string`.*

Sets the cut to the line's length, calls `scanYamlUnquoted(line, (ch, i) => { if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]…`, and delegates to `line.slice(0, cut)`.

*Source: [config.ts:959–968](../../../../packages/vibestack/src/config.ts#L959-L968)*

### `unquoteYamlScalar(raw)`

*Takes `raw` (`string`); returns `string`.*

- Calls `raw.trim()`.
- When the trimmed's length is at least 2:
  - If the trimmed starts with "'" and the trimmed ends with "'", delegates to `trimmed.slice(1, -1).replace(/''/g, "'")`.
  - If the trimmed starts with '"' and the trimmed ends with '"', delegates to `trimmed.slice(1, -1)`.
- Returns the trimmed.

*Source: [config.ts:970–981](../../../../packages/vibestack/src/config.ts#L970-L981)*

### `findFlowClose(flowBuffer)`

*Takes `flowBuffer` (`string`); returns `number`.*

Sets the found to -1, calls `scanYamlUnquoted(flowBuffer, (ch, i) => { if (i > 0 && ch === "]") { found = i; return …`, and returns the found.

*Source: [config.ts:983–992](../../../../packages/vibestack/src/config.ts#L983-L992)*

### `splitYamlFlowItems(flowBody)`

*Takes `flowBody` (`string`); returns `string[]`.*

- Sets the items to an empty list.
- Sets the start to 0.
- Calls `scanYamlUnquoted(flowBody, (ch, i) => { if (ch === ",") { const piece = unquoteYamlScal…`.
- Calls `unquoteYamlScalar(flowBody.slice(start))`.
- If the tail exists, appends the tail to the items.
- Returns the items.

*Source: [config.ts:994–1007](../../../../packages/vibestack/src/config.ts#L994-L1007)*

### `parsePnpmWorkspacePackages(yamlText)`

*Takes `yamlText` (`string`); returns `string[] | undefined`.*

- Calls `yamlText.split(/\r?\n/)`.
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
      - Calls `header[1]!.trim()`.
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
    - Calls `line.trim()`.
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

*Takes `rawPatterns` (`readonly string[]`); returns `WorkspaceGlobs`.*

- Sets the include to an empty list.
- Sets the exclude to an empty list.
- Sets the seen include to whether `new Set<string>()`.
- Sets the seen exclude to whether `new Set<string>()`.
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

*Takes `root` (`string`); returns `WorkspaceGlobs`.*

- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(yamlPath)`:
  - Calls `parsePnpmWorkspacePackages(fs.readFileSync(yamlPath, "utf8"))`.
  - If the parsed is present, delegates to `normalizeWorkspacePatterns(parsed)`.
- Calls `path.join(root, "package.json")`.
- When `fs.existsSync(rootPkgPath)`:
  - Tries the following:
    - Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))`.
    - Sets the raw to the root package's workspaces when `Array.isArray(rootPkg.workspaces)`, otherwise whether `rootPkg.workspaces` and `type…`.
    - Delegates to `normalizeWorkspacePatterns(raw.filter((item): item is string => typeof item === "string…`.
    On failure:
      - Returns `{ include: [], exclude: [] }`.
- Returns `{ include: [], exclude: [] }`.

*Source: [config.ts:1085–1106](../../../../packages/vibestack/src/config.ts#L1085-L1106)*

### `workspaceMemberDirs(root)`

*Takes `root` (`string`); returns `string[]`.*

- Calls `workspaceGlobs(root)`.
- If the globs' include is empty, delegates to `["apps", "packages"].flatMap((container) => { const containerDir = path.join(root, cont…`.
- Calls `globs.include.map((pat) => `${pat}/package.json`)`.
- Sets the exclude patterns to `[ ...WORKSPACE_SCAN_EXCLUDES, "package.json", ...globs.exclude.flatMap((pat) => [`$…`.
- Calls `fs.globSync(manifestPatterns, { cwd: root, exclude: excludePatterns }) .map((rel) => re…`.
- Delegates to `[...new Set(found)].sort((a, b) => a.localeCompare(b))`.

*Source: [config.ts:1120–1144](../../../../packages/vibestack/src/config.ts#L1120-L1144)*

### `parseTomlSectionStringArray(text, sectionRe, key)`

*Takes `text` (`string`), `sectionRe` (`RegExp`), and `key` (`string`); returns `string[]`.*

- Calls `text.split(/\r?\n/)`.
- Sets the in section to false.
- Sets the collecting to false.
- Sets the buf to "".
- Sets the key re to `new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`)`.
- Walks through each raw line in the lines:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - Calls `line.trim()`.
  - When the collecting is missing and `/^\[[^\]]+\]$/.test(trimmed)`:
    - Updates the in section to `sectionRe.test(trimmed)`.
    - Skips to the next iteration.
  - When the in section exists:
    - When the collecting is missing:
      - Calls `keyRe.exec(line)`.
      - When the m exists:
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

*Takes `root` (`string`) and `pattern` (`string`); returns `string[]`.*

- Calls `pattern.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
- Returns an empty list if the norm is missing.
- Returns `["."]` if the norm is ".".
- Returns an empty list if the norm starts with "/" or `/^[A-Za-z]:/.test(norm)`.
- Calls `norm.split("/").filter(Boolean)`.
- Returns an empty list if `parts.some((part) => part === "..")`.
- Calls `path.resolve(root)`.
- Sets the within root to `(candidateAbs: string): boolean => { const rel = path.relative(rootAbs, candidateAb…`.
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
        - Calls `path.resolve(rootAbs, candidate)`.
        - If `withinRoot(candAbs)` and `fs.statSync(candAbs, { throwIfNoEntry: false })?.isDirectory()`, appends the candidate to the next.
      - Otherwise:
        - Sets the entries to nothing (`undefined`).
        - Tries to updates the entries to `fs.readdirSync(base, { withFileTypes: true })`; if that fails, skips to the next iteration.
        - Walks through each entry in the entries:
          - When `entry.isDirectory()` or its name starts with "." or its name is "target" or `!re!.test(entry.name)`:
            - Sets the candidate to ``${rel}/${entry.name}`` when the direction exists, otherwise its name.
            - Calls `path.resolve(rootAbs, candidate)`.
            - If `withinRoot(candAbs)`, appends the candidate to the next.
  - Updates the frontier to the next.
  - If the frontier's length is missing, exits the loop.
- Returns the frontier.

*Source: [config.ts:1181–1220](../../../../packages/vibestack/src/config.ts#L1181-L1220)*

### `cargoWorkspaceMemberDirs(dir)`

*Takes `dir` (`string`); returns `Set<string>`.*

- Calls `path.join(dir, "Cargo.toml")`.
- Returns `new Set()` if `!fs.existsSync(manifestPath)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(manifestPath, "utf8")`; if that fails, returns `new Set()`.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "members")`.
- Returns `new Set()` if the member patterns' length is missing.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "exclude")`.
- Sets the excluded to whether `new Set<string>(["gen"])`.
- Walks through each pat in the exclude patterns:
  - Walks through each hit in `expandWorkspacePattern(dir, pat)`:
    - Adds the hit to the excluded.
- Sets the members to whether `new Set<string>()`.
- Walks through each pat in the member patterns:
  - Walks through each hit in `expandWorkspacePattern(dir, pat)`:
    - If the excluded does not contain the hit, adds the hit to the members.
- Returns the members.

*Source: [config.ts:1222–1241](../../../../packages/vibestack/src/config.ts#L1222-L1241)*
