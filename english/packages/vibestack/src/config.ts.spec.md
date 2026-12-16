# config.ts

*Source: [packages/vibestack/src/config.ts](../../../../packages/vibestack/src/config.ts) · TypeScript · rev `a480dd23d644`*

## Types & Contracts

- **`VibestackMode`** *(type)* — "vibelang" | "typescript" | "specs-only" · [config.ts:4](../../../../packages/vibestack/src/config.ts#L4)
- **`TargetLang`** *(type)* — "vibelang" | "ts" | "rust" | "python" | "solidity" | "solana" | "swift" | "kotlin" | "specs-only" · [config.ts:5](../../../../packages/vibestack/src/config.ts#L5)
- **`TsRuntime`** *(type)* — "effect" | "plain" · [config.ts:6](../../../../packages/vibestack/src/config.ts#L6)
- **`OwnerRuntimeDefault`** *(type)* — TsRuntime | "legacy-ts" · [config.ts:7](../../../../packages/vibestack/src/config.ts#L7)
- **`TypesStageMode`** *(type)* — "auto" | "vibelang" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "swift" | "ko… · [config.ts:8](../../../../packages/vibestack/src/config.ts#L8)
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

Computes `CITED_SPEC_PATH` as `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`.

*Source: [config.ts:165](../../../../packages/vibestack/src/config.ts#L165)*

### `OWNER_MANIFEST_FILES`

*Returns `readonly ["package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "Package.swift", "build.gradle.kts", "build.gradle"]`.*

Computes `OWNER_MANIFEST_FILES` as `[ "package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "P…`.

*Source: [config.ts:167–176](../../../../packages/vibestack/src/config.ts#L167-L176)*

### `detectOwnerLang(dir)`

*Takes `dir: string`; returns `TargetLang | undefined`.*

- Returns `"solana"` if `fs.existsSync(path.join(dir, "Anchor.toml"))`.
- Returns `"solidity"` if `fs.existsSync(path.join(dir, "foundry.toml"))`.
- Returns `"rust"` if `fs.existsSync(path.join(dir, "Cargo.toml"))`.
- Returns `"python"` if `fs.existsSync(path.join(dir, "pyproject.toml"))`.
- Returns `"swift"` if `fs.existsSync(path.join(dir, "Package.swift"))`.
- Returns `"kotlin"` if `fs.existsSync(path.join(dir, "build.gradle.kts"))` or `fs.existsSync(path.join(dir, "build.gradle"))`.
- Returns `undefined`.

*Source: [config.ts:195–203](../../../../packages/vibestack/src/config.ts#L195-L203)*

### `defineConfig(config)`

*Takes `config: VibestackConfig`; returns `VibestackConfig`.*

Returns `config`.

*Source: [config.ts:205–207](../../../../packages/vibestack/src/config.ts#L205-L207)*

### `isRecord(value)`

*Returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [config.ts:209–211](../../../../packages/vibestack/src/config.ts#L209-L211)*

### `normalizeRelativeDir(value, field, source)`

*Takes `field: string`, `source: string`; returns `string`.*

- Throws `Error` if `value` is not a string or `!value.trim()` or `value.includes("\0")`.
- Calls `value.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")` (as `posix`).
- Calls `posix.split("/")` (as `segments`).
- Throws `Error` if `posix` is missing or false or `posix.startsWith("/")` or `/^[A-Za-z]:/.test(posix)` or `segments.some((seg) => seg === "" || seg === "." || seg === "..")`.
- Returns `posix`.

*Source: [config.ts:213–223](../../../../packages/vibestack/src/config.ts#L213-L223)*

### `normalizeDriverCwd(value, field, source)`

*Takes `field: string`, `source: string`; returns `string`.*

Throws `Error` if `value` is not a string or `!value.trim()` or `value.includes("\0")`, calls `value.trim().replaceAll("\\", "/")` (as `trimmed`), returns `"."` if `trimmed` is "." or `trimmed` is "./", and returns the result of `normalizeRelativeDir(trimmed, field, source)`.

*Source: [config.ts:225–232](../../../../packages/vibestack/src/config.ts#L225-L232)*

### `validateOwnerDir(value, field, source, specDir)`

*Takes `field: string`, `source: string`, `specDir: string`; returns `string`.*

- **If** `value` is a string:
  - Calls `value.trim().replaceAll("\\", "/")` (as `trimmed`).
  - Returns `""` if `trimmed` is "." or `trimmed` is "./".
- Calls `normalizeRelativeDir(value, field, source)` (as `dir`).
- Calls `dir.split("/")` (as `segments`).
- Throws `Error` if `segments.some((seg) => !OWNER_SEGMENT.test(seg))`.
- Throws `Error` if `RESERVED_OWNER_ROOTS` already contains `segments[0]` or `dir` is `specDir` or `dir.startsWith(`${specDir}/`)` or `specDir.startsWith(`${dir}/`)`.
- Returns `dir`.

*Source: [config.ts:234–248](../../../../packages/vibestack/src/config.ts#L234-L248)*

### `readJsonFile(file)`

*Takes `file: string`.*

- Tries to returns the result of `JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, throws `Error`.

*Source: [config.ts:250–256](../../../../packages/vibestack/src/config.ts#L250-L256)*

### `parseNonEmptyString(value, field, source)`

*Takes `field: string`, `source: string`; returns `string`.*

Throws `Error` if `value` is not a string or `!value.trim()`, then returns the result of `value.trim()`.

*Source: [config.ts:258–263](../../../../packages/vibestack/src/config.ts#L258-L263)*

### `parseTargetLang(value, field, source)`

*Takes `field: string`, `source: string`; returns `TargetLang`.*

Throws `Error` if `value` is not a string or `TARGET_LANGS` does not contain `value`, then returns `value`.

*Source: [config.ts:265–270](../../../../packages/vibestack/src/config.ts#L265-L270)*

### `parseTsRuntime(value, field, source)`

*Takes `field: string`, `source: string`; returns `TsRuntime`.*

Throws `Error` if `value` is not a string or `TS_RUNTIMES` does not contain `value`, then returns `value`.

*Source: [config.ts:272–277](../../../../packages/vibestack/src/config.ts#L272-L277)*

### `parseFaces(raw, field, source)`

*Takes `field: string`, `source: string`; returns `OwnerFacesConfig`.*

- Throws `Error` (``${source}: ${field} must be an object``) if `!isRecord(raw)`.
- Computes `faces` as `{}`.
- **For const key of ["effect", "store", "react", "uniffi", "hypothesi…:**
  - **If** `raw[key]` is not `undefined`:
    - Throws `Error` if `typeof raw[key]` is not "boolean".
    - Updates `faces[key] = raw[key]`.
- Returns `faces`.

*Source: [config.ts:279–289](../../../../packages/vibestack/src/config.ts#L279-L289)*

### `parseExplore(raw, field, source)`

*Takes `field: string`, `source: string`; returns `OwnerExploreConfig`.*

- Throws `Error` (``${source}: ${field} must be an object``) if `!isRecord(raw)`.
- Computes `explore` as `{}`.
- If `raw.command` is present, updates `explore.command = parseNonEmptyString(raw.command, `${field}.command`, source)`.
- **If** `raw.url` is present:
  - Calls `parseNonEmptyString(raw.url, `${field}.url`, source)` (as `url`).
  - Throws `Error` if `!/^https?:\/\/\S+$/.test(url)`.
  - Updates `explore.url = url`.
- **If** `raw.page` is present:
  - Calls `parseNonEmptyString(raw.page, `${field}.page`, source)` (as `page`).
  - Throws `Error` if `page.includes("\0")` or `page.split("/").includes("..")`.
  - Updates `explore.page = page`.
- If `raw.spec` is present, updates `explore.spec = normalizeRelativeDir(raw.spec, `${field}.spec`, source)`.
- **If** `raw.readyPath` is present:
  - Calls `parseNonEmptyString(raw.readyPath, `${field}.readyPath`, source)` (as `readyPath`).
  - Throws `Error` if `!readyPath.startsWith("/")` or `readyPath.includes("\0")`.
  - Updates `explore.readyPath = readyPath`.
- Returns `explore`.

*Source: [config.ts:291–322](../../../../packages/vibestack/src/config.ts#L291-L322)*

### `parseStages(raw, field, source)`

*Takes `field: string`, `source: string`; returns `OwnerStagesConfig`.*

- Throws `Error` (``${source}: ${field} must be an object``) if `!isRecord(raw)`.
- Computes `stages` as `{}`.
- **If** `raw.types` is present:
  - Throws `Error` if `raw.types` is not a string or `TYPES_MODES` does not contain `raw.types`.
  - Updates `stages.types = raw.types as TypesStageMode`.
- **If** `raw.tests` is present:
  - Throws `Error` if `raw.tests` is not a string or `TESTS_MODES` does not contain `raw.tests`.
  - Updates `stages.tests = raw.tests as TestsStageMode`.
- **If** `raw.explore` is present:
  - Throws `Error` if `raw.explore` is not a string or `EXPLORE_MODES` does not contain `raw.explore`.
  - Updates `stages.explore = raw.explore as ExploreStageMode`.
- **If** `raw.verify` is present:
  - Throws `Error` if `raw.verify` is not a string or `VERIFY_MODES` does not contain `raw.verify`.
  - Updates `stages.verify = raw.verify as VerifyStageMode`.
- **If** `raw.format` is present:
  - Throws `Error` if `raw.format` is not a string or `FORMAT_MODES` does not contain `raw.format`.
  - Updates `stages.format = raw.format as FormatStageMode`.
- **If** `raw.audit` is present:
  - Throws `Error` if `raw.audit` is not a string or `AUDIT_MODES` does not contain `raw.audit`.
  - Updates `stages.audit = raw.audit as AuditStageMode`.
- Returns `stages`.

*Source: [config.ts:324–364](../../../../packages/vibestack/src/config.ts#L324-L364)*

### `parseDrivers(raw, field, source)`

*Takes `field: string`, `source: string`; returns `Record<string, OwnerDriverEntry>`.*

- Throws `Error` (``${source}: ${field} must be an object``) if `!isRecord(raw)`.
- Computes `drivers` as `{}`.
- **For const [name, entry] of Object.entries(raw):**
  - Computes `entryField` as ``${field}.${name}``.
  - **If** `entry` is a string:
    - Updates `drivers[name] = parseNonEmptyString(entry, entryField, source)`.
    - Reads `continue;`.
  - Throws `Error` if `!isRecord(entry)`.
  - Computes `cfg` as `{ command: parseNonEmptyString(entry.command, `${entryField}.command`, source), }`.
  - **If** `entry.timeoutMs` is present:
    - Throws `Error` if `entry.timeoutMs` is not a number or `entry.timeoutMs` is not finite or `entry.timeoutMs` is at most `0` or `entry.timeoutMs` exceeds `MAX_DRIVER_TIMEOUT_MS`.
    - Updates `cfg.timeoutMs = entry.timeoutMs`.
  - **If** `entry.cache` is present:
    - Throws `Error` if `entry.cache` is not a boolean.
    - Updates `cfg.cache = entry.cache`.
  - **If** `entry.keys` is present:
    - Throws `Error` if `!Array.isArray(entry.keys)` or `entry.keys.length` is missing or false or `entry.keys.some((k) => typeof k !== "string" || !k.trim())`.
    - Updates `cfg.keys = entry.keys.map((k) => k.trim())`.
  - **If** `entry.probeRaw` is present:
    - Throws `Error` if `entry.probeRaw` is not a boolean.
    - Updates `cfg.probeRaw = entry.probeRaw`.
  - If `entry.cwd` is present, updates `cfg.cwd = normalizeDriverCwd(entry.cwd, `${entryField}.cwd`, source)`.
  - Updates `drivers[name] = cfg`.
- Returns `drivers`.

*Source: [config.ts:366–407](../../../../packages/vibestack/src/config.ts#L366-L407)*

### `assertNoOwnerOverlap(entries)`

*Takes `entries: readonly { area: string; dir: string; origin: s…`.*

- **For let i = 0; i < entries.length; i++:**
  - **For let j = i + 1; j < entries.length; j++:**
    - Computes `a` as `entries[i]`.
    - Computes `b` as `entries[j]`.
    - Throws `Error` if `a.dir` is `b.dir`.
    - Throws `Error` if `a.dir` and `b.dir` and `a.dir.startsWith(`${b.dir}/`)` or `b.dir.startsWith(`${a.dir}/`)`.

*Source: [config.ts:409–422](../../../../packages/vibestack/src/config.ts#L409-L422)*

### `parseOwnersRecord(value, field, source, specDir)`

*Takes `field: string`, `source: string`, `specDir: string`; returns `Record<string, OwnerTargetConfig>`.*

- Throws `Error` if `!isRecord(value)`.
- Computes `owners` as `{}`.
- Computes `declared` as `[]`.
- **For const [area, entry] of Object.entries(value):**
  - Throws `Error` if `!SPEC_AREA.test(area)`.
  - Computes `entryField` as ``${field}.${area}``.
  - Computes `parsed` as `undefined`.
  - **If** `entry` is a string:
    - Updates `parsed = { dir: validateOwnerDir(entry, entryField, source, specDir)…`.
  - **Otherwise:**
    - **If** `isRecord(entry)`:
      - Calls `validateOwnerDir(entry.dir, `${entryField}.dir`, source, specDir)` (as `dir`).
      - Updates `parsed = { dir }`.
      - If `entry.lang` is present, updates `parsed.lang = parseTargetLang(entry.lang, `${entryField}.lang`, source)`.
      - **If** `entry.targets` is present:
        - Throws `Error` if `!Array.isArray(entry.targets)` or `entry.targets.length` is missing or false.
        - Updates `parsed.targets = entry.targets.map((t, idx) => parseTargetLang(t, `${entryFi…`.
      - If `entry.runtime` is present, updates `parsed.runtime = parseTsRuntime(entry.runtime, `${entryField}.runtime`, sour…`.
      - If `entry.faces` is present, updates `parsed.faces = parseFaces(entry.faces, `${entryField}.faces`, source)`.
      - If `entry.stages` is present, updates `parsed.stages = parseStages(entry.stages, `${entryField}.stages`, source)`.
      - If `entry.drivers` is present, updates `parsed.drivers = parseDrivers(entry.drivers, `${entryField}.drivers`, source)`.
      - If `entry.explore` is present, updates `parsed.explore = parseExplore(entry.explore, `${entryField}.explore`, source)`.
      - **If** `entry.verify` is present:
        - Throws `Error` if `entry.verify` is not a string or `VERIFY_MODES` does not contain `entry.verify`.
        - Updates `parsed.verify = entry.verify as VerifyStageMode`.
      - If `entry.testCommand` is present, updates `parsed.testCommand = parseNonEmptyString(entry.testCommand, `${entryField}.testC…`.
      - If `entry.verifyCommand` is present, updates `parsed.verifyCommand = parseNonEmptyString(entry.verifyCommand, `${entryField}.ver…`.
    - **Otherwise:**
      - Throws `Error`.
  - Calls `declared.push({ area, dir: parsed.dir, origin: `${source}: ${field}` })`.
  - Updates `owners[area] = parsed`.
- Calls `assertNoOwnerOverlap(declared)`.
- Returns `owners`.

*Source: [config.ts:424–474](../../../../packages/vibestack/src/config.ts#L424-L474)*

### `parseRawConfig(raw, source)`

*Takes `source: string`; returns `VibestackConfig`.*

- Throws `Error` if `!isRecord(raw)`.
- Computes `parsed` as `{}`.
- **If** `raw.mode` is present:
  - Throws `Error` if `raw.mode` is not a string or `MODES` does not contain `raw.mode`.
  - Updates `parsed.mode = raw.mode as VibestackMode`.
- **If** `raw.defaults` is present:
  - Throws `Error` (``${source}: defaults must be an object``) if `!isRecord(raw.defaults)`.
  - Computes `defaults` as `{}`.
  - If `raw.defaults.lang` is present, updates `defaults.lang = parseTargetLang(raw.defaults.lang, "defaults.lang", source)`.
  - If `raw.defaults.runtime` is present, updates `defaults.runtime = parseTsRuntime(raw.defaults.runtime, "defaults.runtime", so…`.
  - If `raw.defaults.faces` is present, updates `defaults.faces = parseFaces(raw.defaults.faces, "defaults.faces", source)`.
  - If `raw.defaults.stages` is present, updates `defaults.stages = parseStages(raw.defaults.stages, "defaults.stages", source)`.
  - Updates `parsed.defaults = defaults`.
- If `raw.cacheDir` is present, updates `parsed.cacheDir = normalizeRelativeDir(raw.cacheDir, "cacheDir", source)`.
- **If** `raw.spec` is present:
  - Throws `Error` (``${source}: spec must be an object``) if `!isRecord(raw.spec)`.
  - Computes `spec` as `{}`.
  - If `raw.spec.dir` is present, updates `spec.dir = normalizeRelativeDir(raw.spec.dir, "spec.dir", source)`.
  - Computes `specDir` as `spec.dir ?? "spec"`.
  - **If** `raw.spec.exclude` is present:
    - Throws `Error` if `!Array.isArray(raw.spec.exclude)` or `raw.spec.exclude.some((entry) => typeof entry !== "string")`.
    - Updates `spec.exclude = raw.spec.exclude.map((entry, index) => normalizeRelativeDir…`.
  - If `raw.spec.owners` is present, updates `spec.owners = parseOwnersRecord(raw.spec.owners, "spec.owners", source, s…`.
  - Updates `parsed.spec = spec`.
- **If** `raw.signOff` is present:
  - Throws `Error` (``${source}: signOff must be true or false``) if `raw.signOff` is not a boolean.
  - Updates `parsed.signOff = raw.signOff`.
- If `raw.stages` is present, updates `parsed.stages = parseStages(raw.stages, "stages", source)`.
- If `raw.drivers` is present, updates `parsed.drivers = parseDrivers(raw.drivers, "drivers", source)`.
- If `raw.explore` is present, updates `parsed.explore = parseExplore(raw.explore, "explore", source)`.
- **If** `raw.studio` is present:
  - Throws `Error` (``${source}: studio must be an object``) if `!isRecord(raw.studio)`.
  - Computes `studio` as `{}`.
  - **For const key of ["dev", "build", "check"] as const:**
    - If `raw.studio[key]` is not `undefined`, updates `studio[key] = parseNonEmptyString(raw.studio[key], `studio.${key}`, sourc…`.
  - Updates `parsed.studio = studio`.
- **If** `raw.remote` is present:
  - Throws `Error` (``${source}: remote must be an object``) if `!isRecord(raw.remote)`.
  - Updates `parsed.remote = raw.remote`.
- Returns `parsed`.

*Source: [config.ts:476–539](../../../../packages/vibestack/src/config.ts#L476-L539)*

### `EXPLICIT_PROBE_RAW_FALSE`

*Returns `typeof EXPLICIT_PROBE_RAW_FALSE`.*

Calls `Symbol("explicitProbeRawFalse")` (as `EXPLICIT_PROBE_RAW_FALSE`).

*Source: [config.ts:541](../../../../packages/vibestack/src/config.ts#L541)*

### `isProbeRawExplicitlyDisabled(cfg)`

*Takes `cfg: ResolvedDriverConfig`; returns `boolean`.*

Returns the result of `Boolean((cfg as ResolvedDriverConfig & { [EXPLICIT_PROBE_RAW_FALSE]?: boolean })[EXPLIC…`.

*Source: [config.ts:543–545](../../../../packages/vibestack/src/config.ts#L543-L545)*

### `resolveDrivers(entries)`

*Takes `entries: Record<string, OwnerDriverEntry> | undefined`; returns `Record<string, ResolvedDriverConfig>`.*

- Returns `{}` if `entries` is missing or false.
- Computes `resolved` as `{}`.
- **For const [name, entry] of Object.entries(entries):**
  - **If** `entry` is a string:
    - Updates `resolved[name] = { command: entry, timeoutMs: DEFAULT_DRIVER_TIMEOUT_MS, cac…`.
  - **Otherwise:**
    - Computes `cfg` as `{ command: entry.command, timeoutMs: entry.timeoutMs ?? DEFAULT_DRIVER_TIMEOUT_MS, …`.
    - If `entry.probeRaw` is `false`, calls `Object.defineProperty(cfg, EXPLICIT_PROBE_RAW_FALSE, { value: true, enumerable: false })`.
    - Updates `resolved[name] = cfg`.
- Returns `resolved`.

*Source: [config.ts:547–575](../../../../packages/vibestack/src/config.ts#L547-L575)*

### `ownerPackage(dir)`

*Takes `dir: string`; returns `Record<string, unknown>`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))` (as `pkg`).
  - Returns `isRecord(pkg) ? pkg : {}`.
  **On failure:**
    - Returns `{}`.

*Source: [config.ts:577–584](../../../../packages/vibestack/src/config.ts#L577-L584)*

### `declaresEffect(pkg)`

*Takes `pkg: Record<string, unknown>`; returns `boolean`.*

Returns the result of `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]…`.

*Source: [config.ts:586–589](../../../../packages/vibestack/src/config.ts#L586-L589)*

### `pkgUsesVitest(dir)`

*Takes `dir: string`; returns `boolean`.*

Calls `ownerPackage(dir)` (as `pkg`), returns `true` if `isRecord(pkg.scripts)` and `pkg.scripts.test` is a string and `/\bvitest\b/.test(pkg.scripts.test)`, returns `true` if `isRecord(pkg.dependencies)` and `"vitest" in pkg.dependencies`, and returns `isRecord(pkg.devDependencies) && "vitest" in pkg.devDependencies`.

*Source: [config.ts:591–596](../../../../packages/vibestack/src/config.ts#L591-L596)*

### `defaultTypesFor(lang)`

*Takes `lang: TargetLang`; returns `"vibelang" | "swift" | "kotlin" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "gradle" | "skip"`.*

- **When `lang` is `"vibelang"`**, returns `"vibelang"`.
- **When `lang` is `"ts"`**, returns `"tsc"`.
- **When `lang` is `"rust"`**, returns `"cargo"`.
- **When `lang` is `"python"`**, returns `"pyright"`.
- **When `lang` is `"solidity"`**, returns `"forge"`.
- **When `lang` is `"solana"`**, returns `"anchor"`.
- **When `lang` is `"swift"`**, returns `"swift"`.
- **When `lang` is `"kotlin"`**, returns `"gradle"`.
- **When `lang` is `"specs-only"`**, returns `"skip"`.

*Source: [config.ts:598–610](../../../../packages/vibestack/src/config.ts#L598-L610)*

### `defaultTestsFor(lang, absDir)`

*Takes `lang: TargetLang`, `absDir: string`; returns `"swift" | "kotlin" | "cargo" | "forge" | "gradle" | "skip" | "vitest" | "pytest" | "custom"`.*

- **Branches on `lang`:**
  **When `"vibelang"`:**
    - Returns `"vitest"`.
  **When `"ts"`:**
    - Returns `pkgUsesVitest(absDir) ? "vitest" : "custom"`.
  **When `"rust"`:**
  **When `"solana"`:**
    - Returns `"cargo"`.
  **When `"python"`:**
    - Returns `"pytest"`.
  **When `"solidity"`:**
    - Returns `"forge"`.
  **When `"swift"`:**
    - Returns `"swift"`.
  **When `"kotlin"`:**
    - Returns `"gradle"`.
  **When `"specs-only"`:**
    - Returns `"skip"`.

*Source: [config.ts:612–624](../../../../packages/vibestack/src/config.ts#L612-L624)*

### `defaultExploreFor(lang, explore?)`

*Takes `lang: TargetLang`, `explore: OwnerExploreConfig`; returns `ExploreStageMode`.*

Returns `"auto"` if `explore?.command` or `explore?.url`, then returns `lang === "vibelang" || lang === "ts" ? "auto" : "skip"`.

*Source: [config.ts:626–629](../../../../packages/vibestack/src/config.ts#L626-L629)*

### `resolveOwnerConfig(resolvedRoot, area, dir, ownerCfg, defaultLang, defaultRuntime, defaultFaces, defaultStages, allowDetect)`

*Takes `resolvedRoot: string`, `area: string`, `dir: string`, `ownerCfg: Partial<OwnerTargetConfig> | undefined`, `defaultLang: TargetLang`, `defaultRuntime: OwnerRuntimeDefault`, `defaultFaces: OwnerFacesConfig | undefined`, `defaultStages: OwnerStagesConfig | undefined`, `allowDetect: boolean`; returns `ResolvedOwnerConfig`.*

- Computes `absDir` as `dir ? path.join(resolvedRoot, dir) : resolvedRoot`.
- Computes `detected` as `allowDetect && defaultLang !== "specs-only" ? detectOwnerLang(absDir) : undefined`.
- Computes `lang` as `ownerCfg?.lang ?? detected ?? defaultLang`.
- Computes `targets` as `[...new Set<TargetLang>([lang, ...(ownerCfg?.targets ?? [])])]`.
- Computes `configuredRuntime` as `ownerCfg?.runtime ?? defaultRuntime`.
- Computes `runtime` as `configuredRuntime !== "legacy-ts" ? configuredRuntime : lang === "ts" && ownerCfg?.…`.
- Computes `isTsLike` as `lang === "vibelang" || lang === "ts"`.
- Computes `defaultEffect` as `lang === "vibelang" || (lang === "ts" && runtime === "effect")`.
- Computes `defaultStore` as `lang === "ts" && runtime === "plain"`.
- Computes `defaultReact` as `isTsLike ? "auto" : false`.
- Computes `faces` as `{ effect: ownerCfg?.faces?.effect ?? defaultFaces?.effect ?? defaultEffect, store: …`.
- Computes `explore` as `ownerCfg?.explore`.
- Computes `rawTypes` as `ownerCfg?.stages?.types ?? defaultStages?.types ?? "auto"`.
- Computes `rawTests` as `ownerCfg?.stages?.tests ?? defaultStages?.tests ?? "auto"`.
- Computes `rawExplore` as `ownerCfg?.stages?.explore ?? defaultStages?.explore`.
- Computes `rawVerify` as `ownerCfg?.stages?.verify ?? ownerCfg?.verify ?? defaultStages?.verify ?? "none"`.
- Computes `rawFormat` as `ownerCfg?.stages?.format ?? defaultStages?.format`.
- Computes `rawAudit` as `ownerCfg?.stages?.audit ?? defaultStages?.audit`.
- Computes `stages` as `{ types: rawTypes === "auto" ? defaultTypesFor(lang) : rawTypes, tests: rawTests ==…`.
- Returns `{ area, dir, lang, targets, runtime, faces, stages, drivers: resolveDrivers(ownerCfg?.dri…`.

*Source: [config.ts:631–697](../../../../packages/vibestack/src/config.ts#L631-L697)*

### `statStamp(file)`

*Takes `file: string`; returns `string`.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `s`), then returns `s ? `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}` : ""`.

*Source: [config.ts:710–713](../../../../packages/vibestack/src/config.ts#L710-L713)*

### `ownerStampsFor(resolvedRoot, owners)`

*Takes `resolvedRoot: string`, `owners: Record<string, string>`; returns `string`.*

Calls `Object.values(owners)` (as `dirs`), returns `""` if `dirs.length` is missing or false, and returns the result of `dirs.sort().map((dir) => { const abs = path.join(resolvedRoot, dir); return `${dir}=${O…`.

*Source: [config.ts:715–722](../../../../packages/vibestack/src/config.ts#L715-L722)*

### `readProjectConfig(root)`

*Takes `root: string`; returns `{ pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string; }`.*

- Calls `path.join(root, "vibestack.json")` (as `configFile`).
- Calls `path.join(root, "package.json")` (as `packageFile`).
- Computes `pkg` as `fs.existsSync(packageFile) ? readJsonFile(packageFile) : undefined`.
- Computes `pkgRecord` as `isRecord(pkg) ? pkg : {}`.
- Returns `{ pkgRecord, rawConfig: parseRawConfig(readJsonFile(configFile), "vibestack.json"), confi…` if `fs.existsSync(configFile)`.
- Computes `configSource` as `"package.json#vibestack"`.
- Returns `{ pkgRecord, rawConfig: pkgRecord.vibestack === undefined ? {} : parseRawConfig(pkgRecord…`.

*Source: [config.ts:724–732](../../../../packages/vibestack/src/config.ts#L724-L732)*

### `projectStamp(root)`

*Takes `root: string`; returns `string`.*

Returns ``${statStamp(path.join(root, "vibestack.json"))}|${statStamp(path.join(root, "package.jso…`.

*Source: [config.ts:734–736](../../../../packages/vibestack/src/config.ts#L734-L736)*

### `loadConfigEntry(root)`

*Takes `root: string`; returns `{ config: ResolvedVibestackConfig; explicitSignOff: boolean; }`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `projectStamp(resolvedRoot)` (as `stamp`).
- Calls `configCache.get(resolvedRoot)` (as `cached`).
- Returns `cached` if `cached` and `cached.stamp` is `stamp` and `cached.ownerStamp` is `ownerStampsFor(resolvedRoot, cached.config.spec.owners)`.
- Calls `readProjectConfig(resolvedRoot)` (as `{ pkgRecord, rawConfig, configSource }`).
- Computes `specDir` as `rawConfig.spec?.dir ?? "spec"`.
- Computes `exclude` as `rawConfig.spec?.exclude ?? []`.
- Computes `pkgOwners` as `pkgRecord.specOwners !== undefined ? parseOwnersRecord(pkgRecord.specOwners, "specO…`.
- Computes `configOwners` as `{}`.
- **If** `rawConfig.spec?.owners`:
  - **For const [area, entry] of Object.entries(rawConfig.spec.owners):**
    - Updates `configOwners[area] = typeof entry === "string" ? { dir: entry } : entry`.
- Computes `mergedOwners` as `{ ...pkgOwners, ...configOwners }`.
- Calls `Object.entries(mergedOwners).map(([area, entry]) => ({ area, dir: entry.dir, origin: Ob…` (as `overlapChecks`).
- Calls `assertNoOwnerOverlap(overlapChecks)`.
- Computes `explicitDefaultLang` as `rawConfig.defaults?.lang`.
- Computes `mode` as `rawConfig.mode ?? ( explicitDefaultLang === undefined || explicitDefaultLang === "v…`.
- Computes `defaultLang` as `explicitDefaultLang ?? ( mode === "specs-only" ? "specs-only" : mode === "typescrip…`.
- Computes `legacyTypeScript` as `rawConfig.mode === "typescript" && explicitDefaultLang === undefined`.
- Computes `defaultRuntime` as `rawConfig.defaults?.runtime ?? (legacyTypeScript && !declaresEffect(pkgRecord) ? "l…`.
- Computes `defaultFaces` as `rawConfig.defaults?.faces`.
- Computes `defaultStages` as `{ ...(rawConfig.defaults?.stages ?? {}), ...(rawConfig.stages ?? {}), }`.
- Calls `Object.entries(mergedOwners).find(([, entry]) => entry.dir === "")` (as `explicitRootEntry`).
- Computes `rootTarget` as `explicitRootEntry ? { ...explicitRootEntry[1], drivers: { ...(rawConfig.drivers ?? …`.
- Calls `resolveOwnerConfig( resolvedRoot, explicitRootEntry ? explicitRootEntry[0] : "", "", ro…` (as `rootOwner`).
- Computes `owners` as `{}`.
- Computes `ownerConfigs` as `{}`.
- **For const [area, entry] of Object.entries(mergedOwners):**
  - Updates `owners[area] = entry.dir`.
  - Updates `ownerConfigs[area] = entry.dir === "" ? rootOwner : resolveOwnerConfig( resolved…`.
- Computes `cacheDir` as `rawConfig.cacheDir ?? ".spec-cache"`.
- Computes `resolved` as `{ mode, defaults: { lang: defaultLang, runtime: defaultRuntime === "legacy-ts" ? "p…`.
- If `configCache` does not contain `resolvedRoot` and `configCache.size` is at least `CONFIG_CACHE_LIMIT`, removes `configCache.keys().next().value!` from `configCache`.
- Computes `entry` as `{ stamp, explicitSignOff: rawConfig.signOff !== undefined, ownerStamp: ownerStampsF…`.
- Saves `resolvedRoot` in `configCache`.
- Returns `entry`.

*Source: [config.ts:738–864](../../../../packages/vibestack/src/config.ts#L738-L864)*

### `choosesSignOff(root)`

Whether the project chose sign-off rather than taking the default.

*Takes `root: string`; returns `boolean`.*

Returns `loadConfigEntry(root).explicitSignOff`.

*Source: [config.ts:867](../../../../packages/vibestack/src/config.ts#L867)*

### `loadConfig(root)`

*Takes `root: string`; returns `ResolvedVibestackConfig`.*

Returns `loadConfigEntry(root).config`.

*Source: [config.ts:869–871](../../../../packages/vibestack/src/config.ts#L869-L871)*

### `ownerConfigsFor(root, dirs)`

*Takes `root: string`, `dirs: readonly string[]`; returns `Map<string, ResolvedOwnerConfig>`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `loadConfig(resolvedRoot)` (as `config`).
- Computes `declared` as `new Map(Object.values(config.spec.ownerConfigs).map((cfg) => [cfg.dir, cfg]))`.
- Saves `""` in `declared`.
- Returns `new Map(dirs.map((dir) => { const normalized = normalizeOwnerPrefix(dir); return [dir, de…`.

*Source: [config.ts:873–882](../../../../packages/vibestack/src/config.ts#L873-L882)*

### `normalizeOwnerPrefix(dirPrefix)`

*Takes `dirPrefix: string`; returns `string`.*

Calls `dirPrefix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")` (as `raw`), then returns `raw === "." ? "" : raw`.

*Source: [config.ts:884–887](../../../../packages/vibestack/src/config.ts#L884-L887)*

### `ownerConfigFor(root, dirPrefix)`

*Takes `root: string`, `dirPrefix: string`; returns `ResolvedOwnerConfig`.*

- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `loadConfig(resolvedRoot)` (as `config`).
- Calls `normalizeOwnerPrefix(dirPrefix)` (as `normalized`).
- Returns `config.rootOwner` if `normalized` is missing or false.
- **For const ownerCfg of Object.values(config.spec.ownerConfigs):**
  - Returns `ownerCfg` if `ownerCfg.dir` is `normalized`.
- Returns the result of `conventionalOwner(resolvedRoot, config, normalized)`.

*Source: [config.ts:889–898](../../../../packages/vibestack/src/config.ts#L889-L898)*

### `conventionalOwner(resolvedRoot, config, normalized)`

*Takes `resolvedRoot: string`, `config: ResolvedVibestackConfig`, `normalized: string`; returns `ResolvedOwnerConfig`.*

Calls `configCache.get(resolvedRoot)` (as `cached`), then returns the result of `resolveOwnerConfig( resolvedRoot, path.posix.basename(normalized), normalized, undefine…`.

*Source: [config.ts:900–913](../../../../packages/vibestack/src/config.ts#L900-L913)*

### `isExcludedSpecPath(relPosixPath, specConfig)`

*Takes `relPosixPath: string`, `specConfig: Pick<ResolvedVibestackConfig["spec"], "dir" | "…`; returns `boolean`.*

- Returns `false` if `specConfig.exclude.length` is missing or false.
- Calls `relPosixPath.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")` (as `normalized`).
- Computes `prefix` as ``${specConfig.dir}/``.
- Computes `withinSpec` as `normalized.startsWith(prefix) ? normalized.slice(prefix.length) : normalized`.
- **For const excluded of specConfig.exclude:**
  - Returns `true` if `normalized` is `excluded` or `normalized.startsWith(`${excluded}/`)`.
  - Returns `true` if `withinSpec` is `excluded` or `withinSpec.startsWith(`${excluded}/`)`.
  - Computes `qualified` as ``${specConfig.dir}/${excluded}``.
  - Returns `true` if `normalized` is `qualified` or `normalized.startsWith(`${qualified}/`)`.
- Returns `false`.

*Source: [config.ts:915–927](../../../../packages/vibestack/src/config.ts#L915-L927)*

### `cacheDirectory(root)`

*Takes `root: string`; returns `string`.*

Calls `path.resolve(root)` (as `resolved`), calls `configCache.get(resolved)` (as `cached`), computes `cfg` as `cached && cached.stamp === projectStamp(resolved) ? cached.config : loadConfig(reso…`, and returns the result of `path.join(root, cfg.cacheDir)`.

*Source: [config.ts:929–934](../../../../packages/vibestack/src/config.ts#L929-L934)*

### `scanYamlUnquoted(text, onChar)`

*Takes `text: string`, `onChar: (ch: string, index: number) => boolean | void`.*

- Computes `quote` as `undefined`.
- **For let i = 0; i < text.length; i++:**
  - Computes `ch` as `text[i]`.
  - **If** `quote` is '"':
    - **If** `ch` is "\\":
      - Increments `i`.
    - **Otherwise:**
      - If `ch` is '"', updates `quote = undefined`.
  - **Otherwise:**
    - **If** `quote` is "'":
      - **If** `ch` is "'" and `text[i + 1]` is "'":
        - Increments `i`.
      - **Otherwise:**
        - If `ch` is "'", updates `quote = undefined`.
    - **Otherwise:**
      - **If** `ch` is "'" or `ch` is '"':
        - Updates `quote = ch`.
      - **Otherwise:**
        - Returns if `onChar(ch, i)` is `true`.

*Source: [config.ts:941–957](../../../../packages/vibestack/src/config.ts#L941-L957)*

### `stripYamlComment(line)`

*Takes `line: string`; returns `string`.*

Computes `cut` as `line.length`, calls `scanYamlUnquoted(line, (ch, i) => { if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]…`, and returns the result of `line.slice(0, cut)`.

*Source: [config.ts:959–968](../../../../packages/vibestack/src/config.ts#L959-L968)*

### `unquoteYamlScalar(raw)`

*Takes `raw: string`; returns `string`.*

- Calls `raw.trim()` (as `trimmed`).
- **If** `trimmed.length` is at least `2`:
  - If `trimmed.startsWith("'")` and `trimmed.endsWith("'")`, returns the result of `trimmed.slice(1, -1).replace(/''/g, "'")`.
  - If `trimmed.startsWith('"')` and `trimmed.endsWith('"')`, returns the result of `trimmed.slice(1, -1)`.
- Returns `trimmed`.

*Source: [config.ts:970–981](../../../../packages/vibestack/src/config.ts#L970-L981)*

### `findFlowClose(flowBuffer)`

*Takes `flowBuffer: string`; returns `number`.*

Computes `found` as `-1`, calls `scanYamlUnquoted(flowBuffer, (ch, i) => { if (i > 0 && ch === "]") { found = i; return …`, and returns `found`.

*Source: [config.ts:983–992](../../../../packages/vibestack/src/config.ts#L983-L992)*

### `splitYamlFlowItems(flowBody)`

*Takes `flowBody: string`; returns `string[]`.*

- Computes `items` as `[]`.
- Computes `start` as `0`.
- Calls `scanYamlUnquoted(flowBody, (ch, i) => { if (ch === ",") { const piece = unquoteYamlScal…`.
- Calls `unquoteYamlScalar(flowBody.slice(start))` (as `tail`).
- If `tail`, calls `items.push(tail)`.
- Returns `items`.

*Source: [config.ts:994–1007](../../../../packages/vibestack/src/config.ts#L994-L1007)*

### `parsePnpmWorkspacePackages(yamlText)`

*Takes `yamlText: string`; returns `string[] | undefined`.*

- Calls `yamlText.split(/\r?\n/)` (as `lines`).
- Computes `patterns` as `[]`.
- Computes `inPackages` as `false`.
- Computes `inFlow` as `false`.
- Computes `flowBuffer` as `""`.
- **For const rawLine of lines:**
  - Calls `stripYamlComment(rawLine)` (as `line`).
  - **If** `inPackages` is missing or false:
    - Calls `/^packages\s*:(.*)$/.exec(line)` (as `header`).
    - If `header` is missing or false, reads `continue;`.
    - Updates `inPackages = true`.
    - Calls `header[1]!.trim()` (as `rest`).
    - **If** `rest.startsWith("[")`:
      - Updates `inFlow = true`.
      - Updates `flowBuffer = rest`.
      - Calls `findFlowClose(flowBuffer)` (as `endIdx`).
      - If `endIdx` is at least `0`, returns the result of `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
    - Reads `continue;`.
  - **If** `inFlow`:
    - Updates `flowBuffer += ` ${line.trim()}``.
    - Calls `findFlowClose(flowBuffer)` (as `endIdx`).
    - If `endIdx` is at least `0`, returns the result of `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
    - Reads `continue;`.
  - If `!line.trim()`, reads `continue;`.
  - If `/^\S/.test(line)`, reads `break;`.
  - Calls `line.trim()` (as `trimmed`).
  - **If** `trimmed.startsWith("[")`:
    - Updates `inFlow = true`.
    - Updates `flowBuffer = trimmed`.
    - Calls `findFlowClose(flowBuffer)` (as `endIdx`).
    - If `endIdx` is at least `0`, returns the result of `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
    - Reads `continue;`.
  - Calls `/^-\s*(.+)$/.exec(trimmed)` (as `itemMatch`).
  - **If** `itemMatch`:
    - Calls `unquoteYamlScalar(itemMatch[1]!)` (as `scalar`).
    - If `scalar`, calls `patterns.push(scalar)`.
- Returns `inPackages ? patterns : undefined`.

*Source: [config.ts:1009–1057](../../../../packages/vibestack/src/config.ts#L1009-L1057)*

### `normalizeWorkspacePatterns(rawPatterns)`

*Takes `rawPatterns: readonly string[]`; returns `WorkspaceGlobs`.*

- Computes `include` as `[]`.
- Computes `exclude` as `[]`.
- Computes `seenInclude` as `new Set<string>()`.
- Computes `seenExclude` as `new Set<string>()`.
- **For const raw of rawPatterns:**
  - Calls `raw.trim().replace(/\\/g, "/")` (as `body`).
  - Calls `body.startsWith("!")` (as `negated`).
  - If `negated`, updates `body = body.slice(1).trim()`.
  - **For body.startsWith("./"):**
    - Updates `body = body.slice(2)`.
  - Updates `body = body.replace(/\/+$/, "")`.
  - If `body` is missing or false or `body` is ".", reads `continue;`.
  - **If** `negated`:
    - **If** `seenExclude` does not contain `body`:
      - Calls `seenExclude.add(body)`.
      - Calls `exclude.push(body)`.
  - **Otherwise:**
    - **If** `seenInclude` does not contain `body`:
      - Calls `seenInclude.add(body)`.
      - Calls `include.push(body)`.
- Returns `{ include, exclude }`.

*Source: [config.ts:1059–1083](../../../../packages/vibestack/src/config.ts#L1059-L1083)*

### `workspaceGlobs(root)`

*Takes `root: string`; returns `WorkspaceGlobs`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `yamlPath`).
- **If** `fs.existsSync(yamlPath)`:
  - Calls `parsePnpmWorkspacePackages(fs.readFileSync(yamlPath, "utf8"))` (as `parsed`).
  - If `parsed` is present, returns the result of `normalizeWorkspacePatterns(parsed)`.
- Calls `path.join(root, "package.json")` (as `rootPkgPath`).
- **If** `fs.existsSync(rootPkgPath)`:
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))` (as `rootPkg`).
    - Computes `raw` as `Array.isArray(rootPkg.workspaces) ? rootPkg.workspaces : rootPkg.workspaces && type…`.
    - Returns the result of `normalizeWorkspacePatterns(raw.filter((item): item is string => typeof item === "string…`.
    **On failure:**
      - Returns `{ include: [], exclude: [] }`.
- Returns `{ include: [], exclude: [] }`.

*Source: [config.ts:1085–1106](../../../../packages/vibestack/src/config.ts#L1085-L1106)*

### `workspaceMemberDirs(root)`

*Takes `root: string`; returns `string[]`.*

- Calls `workspaceGlobs(root)` (as `globs`).
- If `globs.include` is empty, returns the result of `["apps", "packages"].flatMap((container) => { const containerDir = path.join(root, cont…`.
- Calls `globs.include.map((pat) => `${pat}/package.json`)` (as `manifestPatterns`).
- Computes `excludePatterns` as `[ ...WORKSPACE_SCAN_EXCLUDES, "package.json", ...globs.exclude.flatMap((pat) => [`$…`.
- Calls `fs.globSync(manifestPatterns, { cwd: root, exclude: excludePatterns }) .map((rel) => re…` (as `found`).
- Returns the result of `[...new Set(found)].sort((a, b) => a.localeCompare(b))`.

*Source: [config.ts:1120–1144](../../../../packages/vibestack/src/config.ts#L1120-L1144)*

### `parseTomlSectionStringArray(text, sectionRe, key)`

*Takes `text: string`, `sectionRe: RegExp`, `key: string`; returns `string[]`.*

- Calls `text.split(/\r?\n/)` (as `lines`).
- Computes `inSection` as `false`.
- Computes `collecting` as `false`.
- Computes `buf` as `""`.
- Computes `keyRe` as `new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`)`.
- **For const rawLine of lines:**
  - Calls `rawLine.replace(/#.*$/, "")` (as `line`).
  - Calls `line.trim()` (as `trimmed`).
  - **If** `collecting` is missing or false and `/^\[[^\]]+\]$/.test(trimmed)`:
    - Updates `inSection = sectionRe.test(trimmed)`.
    - Reads `continue;`.
  - If `inSection` is missing or false, reads `continue;`.
  - **If** `collecting` is missing or false:
    - Calls `keyRe.exec(line)` (as `m`).
    - If `m` is missing or false, reads `continue;`.
    - Updates `buf = m[1]`.
    - Updates `collecting = true`.
  - **Otherwise:**
    - Updates `buf += ` ${line}``.
  - **If** `collecting` and `buf.includes("]")`:
    - Calls `buf.indexOf("]")` (as `closeIdx`).
    - Calls `buf.slice(0, closeIdx + 1)` (as `slice`).
    - Computes `out` as `[]`.
    - **For const match of slice.matchAll(/["']([^"']+)["']/g):**
      - If `match[1]`, calls `out.push(match[1])`.
    - Returns `out`.
- Returns `[]`.

*Source: [config.ts:1146–1179](../../../../packages/vibestack/src/config.ts#L1146-L1179)*

### `expandWorkspacePattern(root, pattern)`

*Takes `root: string`, `pattern: string`; returns `string[]`.*

- Calls `pattern.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")` (as `norm`).
- Returns `[]` if `norm` is missing or false.
- Returns `["."]` if `norm` is ".".
- Returns `[]` if `norm.startsWith("/")` or `/^[A-Za-z]:/.test(norm)`.
- Calls `norm.split("/").filter(Boolean)` (as `parts`).
- Returns `[]` if `parts.some((part) => part === "..")`.
- Calls `path.resolve(root)` (as `rootAbs`).
- Computes `withinRoot` as `(candidateAbs: string): boolean => { const rel = path.relative(rootAbs, candidateAb…`.
- Computes `frontier` as `[""]`.
- **For const part of parts:**
  - Computes `next` as `[]`.
  - Calls `part.includes("*")` (as `hasWild`).
  - Computes `re` as `hasWild ? new RegExp(`^${part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*",…`.
  - **For const rel of frontier:**
    - Computes `base` as `rel ? path.resolve(rootAbs, rel) : rootAbs`.
    - If `!withinRoot(base)`, reads `continue;`.
    - **If** `hasWild` is missing or false:
      - Computes `candidate` as `rel ? `${rel}/${part}` : part`.
      - Calls `path.resolve(rootAbs, candidate)` (as `candAbs`).
      - If `withinRoot(candAbs)` and `fs.statSync(candAbs, { throwIfNoEntry: false })?.isDirectory()`, calls `next.push(candidate)`.
    - **Otherwise:**
      - Computes `entries` as `undefined`.
      - Tries to updates `entries = fs.readdirSync(base, { withFileTypes: true })`; if that fails, reads `continue;`.
      - **For const entry of entries:**
        - If `!entry.isDirectory()` or `entry.name.startsWith(".")` or `entry.name` is "target" or `!re!.test(entry.name)`, reads `continue;`.
        - Computes `candidate` as `rel ? `${rel}/${entry.name}` : entry.name`.
        - Calls `path.resolve(rootAbs, candidate)` (as `candAbs`).
        - If `withinRoot(candAbs)`, calls `next.push(candidate)`.
  - Updates `frontier = next`.
  - If `frontier.length` is missing or false, reads `break;`.
- Returns `frontier`.

*Source: [config.ts:1181–1220](../../../../packages/vibestack/src/config.ts#L1181-L1220)*

### `cargoWorkspaceMemberDirs(dir)`

*Takes `dir: string`; returns `Set<string>`.*

- Calls `path.join(dir, "Cargo.toml")` (as `manifestPath`).
- Returns `new Set()` if `!fs.existsSync(manifestPath)`.
- Computes `text` as `undefined`.
- Tries to updates `text = fs.readFileSync(manifestPath, "utf8")`; if that fails, returns `new Set()`.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "members")` (as `memberPatterns`).
- Returns `new Set()` if `memberPatterns.length` is missing or false.
- Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "exclude")` (as `excludePatterns`).
- Computes `excluded` as `new Set<string>(["gen"])`.
- **For const pat of excludePatterns:**
  - **For const hit of expandWorkspacePattern(dir, pat):**
    - Calls `excluded.add(hit)`.
- Computes `members` as `new Set<string>()`.
- **For const pat of memberPatterns:**
  - **For const hit of expandWorkspacePattern(dir, pat):**
    - If `excluded` does not contain `hit`, calls `members.add(hit)`.
- Returns `members`.

*Source: [config.ts:1222–1241](../../../../packages/vibestack/src/config.ts#L1222-L1241)*
