# Module Specification: `config.ts`

- **Source:** `packages/vibestack/src/config.ts` (TypeScript, rev `a480dd23d644`)
- **Coverage:** 96 explained · 0 partial · 0 opaque (96 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `VibestackMode` | "vibelang" \| "typescript" \| "specs-only" | `config.ts:L4` |
| export type | `TargetLang` | "vibelang" \| "ts" \| "rust" \| "python" \| "solidity" \| "solana" \| "swift" \| "kotlin" \| "specs-only" | `config.ts:L5` |
| export type | `TsRuntime` | "effect" \| "plain" | `config.ts:L6` |
| type | `OwnerRuntimeDefault` | TsRuntime \| "legacy-ts" | `config.ts:L7` |
| export type | `TypesStageMode` | "auto" \| "vibelang" \| "tsc" \| "cargo" \| "pyright" \| "basedpyright" \| "ty" \| "mypy" \| "forge" \| "anchor" \| "swift" \| "ko… | `config.ts:L8` |
| export type | `TestsStageMode` | "auto" \| "vitest" \| "cargo" \| "pytest" \| "forge" \| "swift" \| "kotlin" \| "gradle" \| "custom" \| "skip" | `config.ts:L9` |
| export type | `ExploreStageMode` | "auto" \| "skip" | `config.ts:L10` |
| export type | `VerifyStageMode` | "none" \| "kani" \| "verus" \| "halmos" \| "kontrol" \| "slither" \| "aderyn" \| "audit" \| "crosshair" \| "custom" | `config.ts:L11` |
| export type | `FormatStageMode` | "auto" \| "skip" | `config.ts:L12` |
| export type | `AuditStageMode` | "auto" \| "skip" | `config.ts:L13` |
| export interface | `OwnerFacesConfig` | `effect?: boolean`, `store?: boolean`, `react?: boolean`, `uniffi?: boolean`, `hypothesis?: boolean`, `proptest?: boolean` | `config.ts:L15-L22` |
| export interface | `OwnerExploreConfig` | `command?: string`, `url?: string`, `page?: string`, `spec?: string`, `readyPath?: string` | `config.ts:L24-L30` |
| export interface | `OwnerStagesConfig` | `types?: TypesStageMode`, `tests?: TestsStageMode`, `explore?: ExploreStageMode`, `verify?: VerifyStageMode`, `format?: FormatStageMode`, `audit?: AuditStageMode` | `config.ts:L32-L39` |
| export type | `VibestackStagesConfig` | OwnerStagesConfig | `config.ts:L41` |
| export interface | `DriverConfig` | `command: string`, `timeoutMs?: number`, `cache?: boolean`, `keys?: string[]`, `probeRaw?: boolean`, `cwd?: string` | `config.ts:L43-L50` |
| export type | `OwnerDriverEntry` | string \| DriverConfig | `config.ts:L52` |
| export interface | `OwnerTargetConfig` | `dir: string`, `lang?: TargetLang`, `targets?: TargetLang[]`, `runtime?: TsRuntime`, `faces?: OwnerFacesConfig`, `stages?: OwnerStagesConfig`, `drivers?: Record<string, OwnerDriverEntry>`, `explore?: OwnerExploreConfig`, `verify?: VerifyStageMode`, `testCommand?: string`, `verifyCommand?: string` | `config.ts:L54-L66` |
| export interface | `VibestackDefaultsConfig` | `lang?: TargetLang`, `runtime?: TsRuntime`, `faces?: OwnerFacesConfig`, `stages?: OwnerStagesConfig` | `config.ts:L68-L73` |
| export interface | `VibestackStudioConfig` | `dev?: string`, `build?: string`, `check?: string` | `config.ts:L75-L79` |
| export interface | `VibestackSpecConfig` | `dir?: string`, `exclude?: string[]`, `owners?: Record<string, string \| OwnerTargetConfig>` | `config.ts:L81-L85` |
| export interface | `VibestackConfig` | `mode?: VibestackMode`, `defaults?: VibestackDefaultsConfig`, `spec?: VibestackSpecConfig`, `cacheDir?: string`, `stages?: OwnerStagesConfig`, `drivers?: Record<string, OwnerDriverEntry>`, `explore?: OwnerExploreConfig`, `studio?: VibestackStudioConfig`, `signOff?: boolean`, `remote?: Record<string, unknown>` | `config.ts:L87-L98` |
| export interface | `ResolvedDriverConfig` | `command: string`, `timeoutMs: number`, `cache: boolean`, `keys?: string[]`, `probeRaw: boolean`, `cwd: string` | `config.ts:L100-L107` |
| export interface | `ResolvedOwnerConfig` | `area: string`, `dir: string`, `lang: TargetLang`, `targets: TargetLang[]`, `runtime: TsRuntime`, `faces: { effect: boolean; store: boolean; react: boolean \| "auto"; uniffi: boo…`, `stages: { types: Exclude<TypesStageMode, "auto">; tests: Exclude<TestsStageMode…`, `drivers: Record<string, ResolvedDriverConfig>`, `explore?: OwnerExploreConfig`, `testCommand?: string`, `verifyCommand?: string` | `config.ts:L109-L135` |
| export interface | `ResolvedVibestackConfig` | `mode: VibestackMode`, `defaults: { lang: TargetLang; runtime: TsRuntime; }`, `spec: { dir: string; exclude: string[]; owners: Record<string, string>; owner…`, `rootOwner: ResolvedOwnerConfig`, `cacheDir: string`, `stages: { types: TypesStageMode; tests: TestsStageMode; explore: ExploreStageMo…`, `explore?: OwnerExploreConfig`, `studio: VibestackStudioConfig`, `signOff: boolean` | `config.ts:L137-L162` |
| export interface | `WorkspaceGlobs` | readonly `include: readonly string[]`, readonly `exclude: readonly string[]` | `config.ts:L936-L939` |

## Behaviors

### `CITED_SPEC_PATH` (exported value)

- **Author intent (jsdoc):** The path of a spec under the spec directory as a citation names it, which parse.ts's badSpecName admits: the lint passes a citation only in the shape the citation scanner reads.
- **Contract (declared/inferred):** Returns `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`

**Execution sequence:**
1. Sets `CITED_SPEC_PATH` to `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`.

<details>
<summary>Details & Provenance (`config.ts:L165`, status: explained)</summary>

- Raw return type: `"(?:[A-Za-z0-9]+\\/)*[A-Za-z0-9]+\\.md"`
- Source span: `packages/vibestack/src/config.ts:165-165` (offsets `4363..4434`, hash `ad6b6ff8b3b5`)

</details>

### `OWNER_MANIFEST_FILES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "Package.swift", "build.gradle.kts", "build.gradle"]`

**Execution sequence:**
1. Sets `OWNER_MANIFEST_FILES` to `[ "package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "P…`.

<details>
<summary>Details & Provenance (`config.ts:L167-L176`, status: explained)</summary>

- Raw return type: `readonly ["package.json", "Anchor.toml", "foundry.toml", "Cargo.toml", "pyproject.toml", "Package.swift", "build.gradle.kts", "build.gradle"]`
- Source span: `packages/vibestack/src/config.ts:167-176` (offsets `4436..4633`, hash `8929c123cda2`)

</details>

### `detectOwnerLang` (exported function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `TargetLang | undefined`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(dir, "Anchor.toml"))`:
   1. Returns `"solana"`.
2. **If** `fs.existsSync(path.join(dir, "foundry.toml"))`:
   1. Returns `"solidity"`.
3. **If** `fs.existsSync(path.join(dir, "Cargo.toml"))`:
   1. Returns `"rust"`.
4. **If** `fs.existsSync(path.join(dir, "pyproject.toml"))`:
   1. Returns `"python"`.
5. **If** `fs.existsSync(path.join(dir, "Package.swift"))`:
   1. Returns `"swift"`.
6. **If** `fs.existsSync(path.join(dir, "build.gradle.kts")) || fs.existsSync(path.join(di…`:
   1. Returns `"kotlin"`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`config.ts:L195-L203`, status: explained)</summary>

- Raw return type: `TargetLang | undefined`
- Source span: `packages/vibestack/src/config.ts:195-203` (offsets `5804..6368`, hash `5b5799b98e1a`)

</details>

### `defineConfig` (exported function)

- **Inputs:** `config: VibestackConfig`
- **Contract (declared/inferred):** Returns `VibestackConfig`

**Execution sequence:**
1. Returns `config`.

<details>
<summary>Details & Provenance (`config.ts:L205-L207`, status: explained)</summary>

- Raw return type: `VibestackConfig`
- Source span: `packages/vibestack/src/config.ts:205-207` (offsets `6370..6461`, hash `e2245146eb25`)

</details>

### `isRecord` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`config.ts:L209-L211`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:209-211` (offsets `6463..6620`, hash `b8a6faa47d98`)

</details>

### `normalizeRelativeDir` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value !== "string" || !value.trim() || value.includes("\0")`:
   1. **Throws** `new Error(`${source}: ${field} must be a non-empty relative path`)`.
2. Stores as `posix`: Calls `value.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
3. Stores as `segments`: Calls `posix.split("/")`.
4. **If** `!posix || posix.startsWith("/") || /^[A-Za-z]:/.test(posix) || segments.some((s…`:
   1. **Throws** `new Error(`${source}: ${field} must stay within the project root`)`.
5. Returns `posix`.

<details>
<summary>Details & Provenance (`config.ts:L213-L223`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:213-223` (offsets `6622..7239`, hash `43f23a65a7c6`)

</details>

### `normalizeDriverCwd` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value !== "string" || !value.trim() || value.includes("\0")`:
   1. **Throws** `new Error(`${source}: ${field} must be a relative path`)`.
2. Stores as `trimmed`: Calls `value.trim().replaceAll("\\", "/")`.
3. **If** `trimmed === "." || trimmed === "./"`:
   1. Returns `"."`.
4. Returns result of: Calls `normalizeRelativeDir(trimmed, field, source)`.

<details>
<summary>Details & Provenance (`config.ts:L225-L232`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:225-232` (offsets `7241..7639`, hash `48db356c0f75`)

</details>

### `validateOwnerDir` (exported function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value === "string"`:
   1. Stores as `trimmed`: Calls `value.trim().replaceAll("\\", "/")`.
   2. **If** `trimmed === "." || trimmed === "./"`:
      1. Returns `""`.
2. Stores as `dir`: Calls `normalizeRelativeDir(value, field, source)`.
3. Stores as `segments`: Calls `dir.split("/")`.
4. **If** `segments.some((seg) => !OWNER_SEGMENT.test(seg))`:
   1. **Throws** `new Error(`${source}: ${field} contains an invalid path segment: ${dir}`)`.
5. **If** `RESERVED_OWNER_ROOTS.has(segments[0]) || dir === specDir || dir.startsWith(`${s…`:
   1. **Throws** `new Error(`${source}: ${field} cannot point to reserved directory ${dir}`)`.
6. Returns `dir`.

<details>
<summary>Details & Provenance (`config.ts:L234-L248`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:234-248` (offsets `7641..8377`, hash `107f25c530de`)

</details>

### `readJsonFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   **On failure** (`error (error)`):
      1. **Throws** `new Error(`${file}: ${(error as Error).message}`, { cause: error })`.

<details>
<summary>Details & Provenance (`config.ts:L250-L256`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/config.ts:250-256` (offsets `8379..8592`, hash `94ebfdb1736e`)

</details>

### `parseNonEmptyString` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value !== "string" || !value.trim()`:
   1. **Throws** `new Error(`${source}: ${field} must be a non-empty string`)`.
2. Returns result of: Calls `value.trim()`.

<details>
<summary>Details & Provenance (`config.ts:L258-L263`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:258-263` (offsets `8594..8831`, hash `faf7f321c7dc`)

</details>

### `parseTargetLang` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `TargetLang`

**Execution sequence:**
1. **If** `typeof value !== "string" || !TARGET_LANGS.has(value)`:
   1. **Throws** `new Error(`${source}: ${field} must be one of ${[...TARGET_LANGS].join(", ")}`)`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`config.ts:L265-L270`, status: explained)</summary>

- Raw return type: `TargetLang`
- Source span: `packages/vibestack/src/config.ts:265-270` (offsets `8833..9108`, hash `4eea930fef5c`)

</details>

### `parseTsRuntime` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `TsRuntime`

**Execution sequence:**
1. **If** `typeof value !== "string" || !TS_RUNTIMES.has(value)`:
   1. **Throws** `new Error(`${source}: ${field} must be "effect" or "plain"`)`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`config.ts:L272-L277`, status: explained)</summary>

- Raw return type: `TsRuntime`
- Source span: `packages/vibestack/src/config.ts:272-277` (offsets `9110..9362`, hash `47f7e3f4d736`)

</details>

### `parseFaces` (function)

- **Inputs:** `raw: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `OwnerFacesConfig`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source}: ${field} must be an object`)`.
2. Sets `faces` to `{}`.
3. **Loops (for-of)** over `const key of ["effect", "store", "react", "uniffi", "hypothesi…`:
   1. **If** `raw[key] !== undefined`:
      1. **If** `typeof raw[key] !== "boolean"`:
         1. **Throws** `new Error(`${source}: ${field}.${key} must be true or false`)`.
      2. Mutates state: faces[key] = raw[key].
4. Returns `faces`.

<details>
<summary>Details & Provenance (`config.ts:L279-L289`, status: explained)</summary>

- Raw return type: `OwnerFacesConfig`
- Source span: `packages/vibestack/src/config.ts:279-289` (offsets `9364..9864`, hash `c60fd2653b1f`)

</details>

### `parseExplore` (function)

- **Inputs:** `raw: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `OwnerExploreConfig`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source}: ${field} must be an object`)`.
2. Sets `explore` to `{}`.
3. **If** `raw.command !== undefined`:
   1. Mutates state: explore.command = parseNonEmptyString(raw.command, `${field}.command`, source).
4. **If** `raw.url !== undefined`:
   1. Stores as `url`: Calls `parseNonEmptyString(raw.url, `${field}.url`, source)`.
   2. **If** `!/^https?:\/\/\S+$/.test(url)`:
      1. **Throws** `new Error(`${source}: ${field}.url must be an http:// or https:// URL`)`.
   3. Mutates state: explore.url = url.
5. **If** `raw.page !== undefined`:
   1. Stores as `page`: Calls `parseNonEmptyString(raw.page, `${field}.page`, source)`.
   2. **If** `page.includes("\0") || page.split("/").includes("..")`:
      1. **Throws** `new Error(`${source}: ${field}.page must stay within the owner directory`)`.
   3. Mutates state: explore.page = page.
6. **If** `raw.spec !== undefined`:
   1. Mutates state: explore.spec = normalizeRelativeDir(raw.spec, `${field}.spec`, source).
7. **If** `raw.readyPath !== undefined`:
   1. Stores as `readyPath`: Calls `parseNonEmptyString(raw.readyPath, `${field}.readyPath`, source)`.
   2. **If** `!readyPath.startsWith("/") || readyPath.includes("\0")`:
      1. **Throws** `new Error(`${source}: ${field}.readyPath must start with "/"`)`.
   3. Mutates state: explore.readyPath = readyPath.
8. Returns `explore`.

<details>
<summary>Details & Provenance (`config.ts:L291-L322`, status: explained)</summary>

- Raw return type: `OwnerExploreConfig`
- Source span: `packages/vibestack/src/config.ts:291-322` (offsets `9866..11196`, hash `f3a59b054e97`)

</details>

### `parseStages` (function)

- **Inputs:** `raw: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `OwnerStagesConfig`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source}: ${field} must be an object`)`.
2. Sets `stages` to `{}`.
3. **If** `raw.types !== undefined`:
   1. **If** `typeof raw.types !== "string" || !TYPES_MODES.has(raw.types)`:
      1. **Throws** `new Error(`${source}: ${field}.types must be one of ${[...TYPES_MODES].join(", …`.
   2. Mutates state: stages.types = raw.types as TypesStageMode.
4. **If** `raw.tests !== undefined`:
   1. **If** `typeof raw.tests !== "string" || !TESTS_MODES.has(raw.tests)`:
      1. **Throws** `new Error(`${source}: ${field}.tests must be one of ${[...TESTS_MODES].join(", …`.
   2. Mutates state: stages.tests = raw.tests as TestsStageMode.
5. **If** `raw.explore !== undefined`:
   1. **If** `typeof raw.explore !== "string" || !EXPLORE_MODES.has(raw.explore)`:
      1. **Throws** `new Error(`${source}: ${field}.explore must be one of "auto" or "skip"`)`.
   2. Mutates state: stages.explore = raw.explore as ExploreStageMode.
6. **If** `raw.verify !== undefined`:
   1. **If** `typeof raw.verify !== "string" || !VERIFY_MODES.has(raw.verify)`:
      1. **Throws** `new Error(`${source}: ${field}.verify must be one of ${[...VERIFY_MODES].join("…`.
   2. Mutates state: stages.verify = raw.verify as VerifyStageMode.
7. **If** `raw.format !== undefined`:
   1. **If** `typeof raw.format !== "string" || !FORMAT_MODES.has(raw.format)`:
      1. **Throws** `new Error(`${source}: ${field}.format must be one of "auto" or "skip"`)`.
   2. Mutates state: stages.format = raw.format as FormatStageMode.
8. **If** `raw.audit !== undefined`:
   1. **If** `typeof raw.audit !== "string" || !AUDIT_MODES.has(raw.audit)`:
      1. **Throws** `new Error(`${source}: ${field}.audit must be one of "auto" or "skip"`)`.
   2. Mutates state: stages.audit = raw.audit as AuditStageMode.
9. Returns `stages`.

<details>
<summary>Details & Provenance (`config.ts:L324-L364`, status: explained)</summary>

- Raw return type: `OwnerStagesConfig`
- Source span: `packages/vibestack/src/config.ts:324-364` (offsets `11198..12980`, hash `7c4e2f221787`)

</details>

### `parseDrivers` (function)

- **Inputs:** `raw: unknown`, `field: string`, `source: string`
- **Contract (declared/inferred):** Returns `Record<string, OwnerDriverEntry>`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source}: ${field} must be an object`)`.
2. Sets `drivers` to `{}`.
3. **Loops (for-of)** over `const [name, entry] of Object.entries(raw)`:
   1. Sets `entryField` to ``${field}.${name}``.
   2. **If** `typeof entry === "string"`:
      1. Mutates state: drivers[name] = parseNonEmptyString(entry, entryField, source).
      2. **[Opaque expression]** `continue;` (`config.ts:L373`).
   3. **If** `!isRecord(entry)`:
      1. **Throws** `new Error(`${source}: ${entryField} must be a command string or driver config o…`.
   4. Sets `cfg` to `{ command: parseNonEmptyString(entry.command, `${entryField}.command`, source), }`.
   5. **If** `entry.timeoutMs !== undefined`:
      1. **If** `typeof entry.timeoutMs !== "number" || !Number.isFinite(entry.timeoutMs) || ent…`:
         1. **Throws** `new Error(`${source}: ${entryField}.timeoutMs must be between 1 and ${MAX_DRIVE…`.
      2. Mutates state: cfg.timeoutMs = entry.timeoutMs.
   6. **If** `entry.cache !== undefined`:
      1. **If** `typeof entry.cache !== "boolean"`:
         1. **Throws** `new Error(`${source}: ${entryField}.cache must be true or false`)`.
      2. Mutates state: cfg.cache = entry.cache.
   7. **If** `entry.keys !== undefined`:
      1. **If** `!Array.isArray(entry.keys) || !entry.keys.length || entry.keys.some((k) => type…`:
         1. **Throws** `new Error(`${source}: ${entryField}.keys must be a non-empty array of strings`)`.
      2. Mutates state: cfg.keys = entry.keys.map((k) => k.trim()).
   8. **If** `entry.probeRaw !== undefined`:
      1. **If** `typeof entry.probeRaw !== "boolean"`:
         1. **Throws** `new Error(`${source}: ${entryField}.probeRaw must be true or false`)`.
      2. Mutates state: cfg.probeRaw = entry.probeRaw.
   9. **If** `entry.cwd !== undefined`:
      1. Mutates state: cfg.cwd = normalizeDriverCwd(entry.cwd, `${entryField}.cwd`, source).
   10. Mutates state: drivers[name] = cfg.
4. Returns `drivers`.

<details>
<summary>Details & Provenance (`config.ts:L366-L407`, status: explained)</summary>

- Raw return type: `Record<string, OwnerDriverEntry>`
- Source span: `packages/vibestack/src/config.ts:366-407` (offsets `12982..14941`, hash `8ae31f25c9ab`)

</details>

### `assertNoOwnerOverlap` (function)

- **Inputs:** `entries: readonly { area: string; dir: string; origin: s…`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < entries.length; i++`:
   1. **Loops (for)** over `let j = i + 1; j < entries.length; j++`:
      1. Sets `a` to `entries[i]`.
      2. Sets `b` to `entries[j]`.
      3. **If** `a.dir === b.dir`:
         1. **Throws** `new Error(`${b.origin} assigns ${b.dir || "."} to more than one spec area`)`.
      4. **If** `a.dir && b.dir && (a.dir.startsWith(`${b.dir}/`) || b.dir.startsWith(`${a.dir}/…`:
         1. **Throws** `new Error(`${b.origin}: overlapping owner directories "${a.dir}" and "${b.dir}"…`.

<details>
<summary>Details & Provenance (`config.ts:L409-L422`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/config.ts:409-422` (offsets `14943..15540`, hash `9a580ea5fb62`)

</details>

### `parseOwnersRecord` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `Record<string, OwnerTargetConfig>`

**Execution sequence:**
1. **If** `!isRecord(value)`:
   1. **Throws** `new Error(`${source}: ${field} must map spec areas to workspace directories`)`.
2. Sets `owners` to `{}`.
3. Sets `declared` to `[]`.
4. **Loops (for-of)** over `const [area, entry] of Object.entries(value)`:
   1. **If** `!SPEC_AREA.test(area)`:
      1. **Throws** `new Error(`${source}: ${field}.${area} is not a valid spec area name`)`.
   2. Sets `entryField` to ``${field}.${area}``.
   3. Sets `parsed` to `undefined`.
   4. **If** `typeof entry === "string"`:
      1. Mutates state: parsed = { dir: validateOwnerDir(entry, entryField, source, specDir)….
      **Otherwise:**
         1. **If** `isRecord(entry)`:
            1. Stores as `dir`: Calls `validateOwnerDir(entry.dir, `${entryField}.dir`, source, specDir)`.
            2. Mutates state: parsed = { dir }.
            3. **If** `entry.lang !== undefined`:
               1. Mutates state: parsed.lang = parseTargetLang(entry.lang, `${entryField}.lang`, source).
            4. **If** `entry.targets !== undefined`:
               1. **If** `!Array.isArray(entry.targets) || !entry.targets.length`:
                  1. **Throws** `new Error(`${source}: ${entryField}.targets must be a non-empty array of target…`.
               2. Mutates state: parsed.targets = entry.targets.map((t, idx) => parseTargetLang(t, `${entryFi….
            5. **If** `entry.runtime !== undefined`:
               1. Mutates state: parsed.runtime = parseTsRuntime(entry.runtime, `${entryField}.runtime`, sour….
            6. **If** `entry.faces !== undefined`:
               1. Mutates state: parsed.faces = parseFaces(entry.faces, `${entryField}.faces`, source).
            7. **If** `entry.stages !== undefined`:
               1. Mutates state: parsed.stages = parseStages(entry.stages, `${entryField}.stages`, source).
            8. **If** `entry.drivers !== undefined`:
               1. Mutates state: parsed.drivers = parseDrivers(entry.drivers, `${entryField}.drivers`, source).
            9. **If** `entry.explore !== undefined`:
               1. Mutates state: parsed.explore = parseExplore(entry.explore, `${entryField}.explore`, source).
            10. **If** `entry.verify !== undefined`:
               1. **If** `typeof entry.verify !== "string" || !VERIFY_MODES.has(entry.verify)`:
                  1. **Throws** `new Error(`${source}: ${entryField}.verify must be one of ${[...VERIFY_MODES].j…`.
               2. Mutates state: parsed.verify = entry.verify as VerifyStageMode.
            11. **If** `entry.testCommand !== undefined`:
               1. Mutates state: parsed.testCommand = parseNonEmptyString(entry.testCommand, `${entryField}.testC….
            12. **If** `entry.verifyCommand !== undefined`:
               1. Mutates state: parsed.verifyCommand = parseNonEmptyString(entry.verifyCommand, `${entryField}.ver….
            **Otherwise:**
               1. **Throws** `new Error(`${source}: ${entryField} must be a relative directory string or owne…`.
   5. Calls `declared.push({ area, dir: parsed.dir, origin: `${source}: ${field}` })`.
   6. Mutates state: owners[area] = parsed.
5. Calls `assertNoOwnerOverlap(declared)`.
6. Returns `owners`.

<details>
<summary>Details & Provenance (`config.ts:L424-L474`, status: explained)</summary>

- Raw return type: `Record<string, OwnerTargetConfig>`
- Source span: `packages/vibestack/src/config.ts:424-474` (offsets `15542..18369`, hash `d8710d1ef1df`)

</details>

### `parseRawConfig` (function)

- **Inputs:** `raw: unknown`, `source: string`
- **Contract (declared/inferred):** Returns `VibestackConfig`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source}: configuration must be a JSON object`)`.
2. Sets `parsed` to `{}`.
3. **If** `raw.mode !== undefined`:
   1. **If** `typeof raw.mode !== "string" || !MODES.has(raw.mode)`:
      1. **Throws** `new Error(`${source}: mode must be one of "vibelang", "typescript", or "specs-o…`.
   2. Mutates state: parsed.mode = raw.mode as VibestackMode.
4. **If** `raw.defaults !== undefined`:
   1. **If** `!isRecord(raw.defaults)`:
      1. **Throws** `new Error(`${source}: defaults must be an object`)`.
   2. Sets `defaults` to `{}`.
   3. **If** `raw.defaults.lang !== undefined`:
      1. Mutates state: defaults.lang = parseTargetLang(raw.defaults.lang, "defaults.lang", source).
   4. **If** `raw.defaults.runtime !== undefined`:
      1. Mutates state: defaults.runtime = parseTsRuntime(raw.defaults.runtime, "defaults.runtime", so….
   5. **If** `raw.defaults.faces !== undefined`:
      1. Mutates state: defaults.faces = parseFaces(raw.defaults.faces, "defaults.faces", source).
   6. **If** `raw.defaults.stages !== undefined`:
      1. Mutates state: defaults.stages = parseStages(raw.defaults.stages, "defaults.stages", source).
   7. Mutates state: parsed.defaults = defaults.
5. **If** `raw.cacheDir !== undefined`:
   1. Mutates state: parsed.cacheDir = normalizeRelativeDir(raw.cacheDir, "cacheDir", source).
6. **If** `raw.spec !== undefined`:
   1. **If** `!isRecord(raw.spec)`:
      1. **Throws** `new Error(`${source}: spec must be an object`)`.
   2. Sets `spec` to `{}`.
   3. **If** `raw.spec.dir !== undefined`:
      1. Mutates state: spec.dir = normalizeRelativeDir(raw.spec.dir, "spec.dir", source).
   4. Sets `specDir` to `spec.dir ?? "spec"`.
   5. **If** `raw.spec.exclude !== undefined`:
      1. **If** `!Array.isArray(raw.spec.exclude) || raw.spec.exclude.some((entry) => typeof ent…`:
         1. **Throws** `new Error(`${source}: spec.exclude must be an array of relative paths`)`.
      2. Mutates state: spec.exclude = raw.spec.exclude.map((entry, index) => normalizeRelativeDir….
   6. **If** `raw.spec.owners !== undefined`:
      1. Mutates state: spec.owners = parseOwnersRecord(raw.spec.owners, "spec.owners", source, s….
   7. Mutates state: parsed.spec = spec.
7. **If** `raw.signOff !== undefined`:
   1. **If** `typeof raw.signOff !== "boolean"`:
      1. **Throws** `new Error(`${source}: signOff must be true or false`)`.
   2. Mutates state: parsed.signOff = raw.signOff.
8. **If** `raw.stages !== undefined`:
   1. Mutates state: parsed.stages = parseStages(raw.stages, "stages", source).
9. **If** `raw.drivers !== undefined`:
   1. Mutates state: parsed.drivers = parseDrivers(raw.drivers, "drivers", source).
10. **If** `raw.explore !== undefined`:
   1. Mutates state: parsed.explore = parseExplore(raw.explore, "explore", source).
11. **If** `raw.studio !== undefined`:
   1. **If** `!isRecord(raw.studio)`:
      1. **Throws** `new Error(`${source}: studio must be an object`)`.
   2. Sets `studio` to `{}`.
   3. **Loops (for-of)** over `const key of ["dev", "build", "check"] as const`:
      1. **If** `raw.studio[key] !== undefined`:
         1. Mutates state: studio[key] = parseNonEmptyString(raw.studio[key], `studio.${key}`, sourc….
   4. Mutates state: parsed.studio = studio.
12. **If** `raw.remote !== undefined`:
   1. **If** `!isRecord(raw.remote)`:
      1. **Throws** `new Error(`${source}: remote must be an object`)`.
   2. Mutates state: parsed.remote = raw.remote.
13. Returns `parsed`.

<details>
<summary>Details & Provenance (`config.ts:L476-L539`, status: explained)</summary>

- Raw return type: `VibestackConfig`
- Source span: `packages/vibestack/src/config.ts:476-539` (offsets `18371..21524`, hash `56ed763f1a9e`)

</details>

### `EXPLICIT_PROBE_RAW_FALSE` (value)

- **Contract (declared/inferred):** Returns `typeof EXPLICIT_PROBE_RAW_FALSE`

**Execution sequence:**
1. Stores as `EXPLICIT_PROBE_RAW_FALSE`: Calls `Symbol("explicitProbeRawFalse")`.

<details>
<summary>Details & Provenance (`config.ts:L541`, status: explained)</summary>

- Raw return type: `typeof EXPLICIT_PROBE_RAW_FALSE`
- Source span: `packages/vibestack/src/config.ts:541-541` (offsets `21526..21591`, hash `778132090d35`)

</details>

### `isProbeRawExplicitlyDisabled` (exported function)

- **Inputs:** `cfg: ResolvedDriverConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Boolean((cfg as ResolvedDriverConfig & { [EXPLICIT_PROBE_RAW_FALSE]?: boolean })[EXPLIC…`.

<details>
<summary>Details & Provenance (`config.ts:L543-L545`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:543-545` (offsets `21593..21795`, hash `1a8f29689385`)

</details>

### `resolveDrivers` (function)

- **Inputs:** `entries: Record<string, OwnerDriverEntry> | undefined`
- **Contract (declared/inferred):** Returns `Record<string, ResolvedDriverConfig>`

**Execution sequence:**
1. **If** `!entries`:
   1. Returns `{}`.
2. Sets `resolved` to `{}`.
3. **Loops (for-of)** over `const [name, entry] of Object.entries(entries)`:
   1. **If** `typeof entry === "string"`:
      1. Mutates state: resolved[name] = { command: entry, timeoutMs: DEFAULT_DRIVER_TIMEOUT_MS, cac….
      **Otherwise:**
         1. Sets `cfg` to `{ command: entry.command, timeoutMs: entry.timeoutMs ?? DEFAULT_DRIVER_TIMEOUT_MS, …`.
         2. **If** `entry.probeRaw === false`:
            1. Calls `Object.defineProperty(cfg, EXPLICIT_PROBE_RAW_FALSE, { value: true, enumerable: false })`.
         3. Mutates state: resolved[name] = cfg.
4. Returns `resolved`.

<details>
<summary>Details & Provenance (`config.ts:L547-L575`, status: explained)</summary>

- Raw return type: `Record<string, ResolvedDriverConfig>`
- Source span: `packages/vibestack/src/config.ts:547-575` (offsets `21797..22797`, hash `29e33c081f53`)

</details>

### `ownerPackage` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
   2. Returns `isRecord(pkg) ? pkg : {}`.
   **On failure** (`any exception`):
      1. Returns `{}`.

<details>
<summary>Details & Provenance (`config.ts:L577-L584`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/vibestack/src/config.ts:577-584` (offsets `22799..23032`, hash `e87580296cec`)

</details>

### `declaresEffect` (function)

- **Inputs:** `pkg: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]…`.

<details>
<summary>Details & Provenance (`config.ts:L586-L589`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:586-589` (offsets `23034..23267`, hash `7d36f642ac97`)

</details>

### `pkgUsesVitest` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `pkg`: Calls `ownerPackage(dir)`.
2. **If** `isRecord(pkg.scripts) && typeof pkg.scripts.test === "string" && /\bvitest\b/.t…`:
   1. Returns `true`.
3. **If** `isRecord(pkg.dependencies) && "vitest" in pkg.dependencies`:
   1. Returns `true`.
4. Returns `isRecord(pkg.devDependencies) && "vitest" in pkg.devDependencies`.

<details>
<summary>Details & Provenance (`config.ts:L591-L596`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:591-596` (offsets `23269..23625`, hash `a4fdd6f5bde3`)

</details>

### `defaultTypesFor` (function)

- **Inputs:** `lang: TargetLang`
- **Contract (declared/inferred):** Returns `"vibelang" | "swift" | "kotlin" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "gradle" | "skip"`

**Execution sequence:**
1. **Matches** `lang`:
   **When** `"vibelang"`:
      1. Returns `"vibelang"`.
   **When** `"ts"`:
      1. Returns `"tsc"`.
   **When** `"rust"`:
      1. Returns `"cargo"`.
   **When** `"python"`:
      1. Returns `"pyright"`.
   **When** `"solidity"`:
      1. Returns `"forge"`.
   **When** `"solana"`:
      1. Returns `"anchor"`.
   **When** `"swift"`:
      1. Returns `"swift"`.
   **When** `"kotlin"`:
      1. Returns `"gradle"`.
   **When** `"specs-only"`:
      1. Returns `"skip"`.

<details>
<summary>Details & Provenance (`config.ts:L598-L610`, status: explained)</summary>

- Raw return type: `"vibelang" | "swift" | "kotlin" | "tsc" | "cargo" | "pyright" | "basedpyright" | "ty" | "mypy" | "forge" | "anchor" | "gradle" | "skip"`
- Source span: `packages/vibestack/src/config.ts:598-610` (offsets `23627..24048`, hash `6b07b8bb9af0`)

</details>

### `defaultTestsFor` (function)

- **Inputs:** `lang: TargetLang`, `absDir: string`
- **Contract (declared/inferred):** Returns `"swift" | "kotlin" | "cargo" | "forge" | "gradle" | "skip" | "vitest" | "pytest" | "custom"`

**Execution sequence:**
1. **Matches** `lang`:
   **When** `"vibelang"`:
      1. Returns `"vitest"`.
   **When** `"ts"`:
      1. Returns `pkgUsesVitest(absDir) ? "vitest" : "custom"`.
   **When** `"rust"`:
   **When** `"solana"`:
      1. Returns `"cargo"`.
   **When** `"python"`:
      1. Returns `"pytest"`.
   **When** `"solidity"`:
      1. Returns `"forge"`.
   **When** `"swift"`:
      1. Returns `"swift"`.
   **When** `"kotlin"`:
      1. Returns `"gradle"`.
   **When** `"specs-only"`:
      1. Returns `"skip"`.

<details>
<summary>Details & Provenance (`config.ts:L612-L624`, status: explained)</summary>

- Raw return type: `"swift" | "kotlin" | "cargo" | "forge" | "gradle" | "skip" | "vitest" | "pytest" | "custom"`
- Source span: `packages/vibestack/src/config.ts:612-624` (offsets `24050..24505`, hash `47363058440f`)

</details>

### `defaultExploreFor` (function)

- **Inputs:** `lang: TargetLang`, `explore?: OwnerExploreConfig`
- **Contract (declared/inferred):** Returns `ExploreStageMode`

**Execution sequence:**
1. **If** `explore?.command || explore?.url`:
   1. Returns `"auto"`.
2. Returns `lang === "vibelang" || lang === "ts" ? "auto" : "skip"`.

<details>
<summary>Details & Provenance (`config.ts:L626-L629`, status: explained)</summary>

- Raw return type: `ExploreStageMode`
- Source span: `packages/vibestack/src/config.ts:626-629` (offsets `24507..24723`, hash `1e099da3313a`)

</details>

### `resolveOwnerConfig` (function)

- **Inputs:** `resolvedRoot: string`, `area: string`, `dir: string`, `ownerCfg: Partial<OwnerTargetConfig> | undefined`, `defaultLang: TargetLang`, `defaultRuntime: OwnerRuntimeDefault`, `defaultFaces: OwnerFacesConfig | undefined`, `defaultStages: OwnerStagesConfig | undefined`, `allowDetect: boolean`
- **Contract (declared/inferred):** Returns `ResolvedOwnerConfig`

**Execution sequence:**
1. Sets `absDir` to `dir ? path.join(resolvedRoot, dir) : resolvedRoot`.
2. Sets `detected` to `allowDetect && defaultLang !== "specs-only" ? detectOwnerLang(absDir) : undefined`.
3. Sets `lang` to `ownerCfg?.lang ?? detected ?? defaultLang`.
4. Sets `targets` to `[...new Set<TargetLang>([lang, ...(ownerCfg?.targets ?? [])])]`.
5. Sets `configuredRuntime` to `ownerCfg?.runtime ?? defaultRuntime`.
6. Sets `runtime` to `configuredRuntime !== "legacy-ts" ? configuredRuntime : lang === "ts" && ownerCfg?.…`.
7. Sets `isTsLike` to `lang === "vibelang" || lang === "ts"`.
8. Sets `defaultEffect` to `lang === "vibelang" || (lang === "ts" && runtime === "effect")`.
9. Sets `defaultStore` to `lang === "ts" && runtime === "plain"`.
10. Sets `defaultReact` to `isTsLike ? "auto" : false`.
11. Sets `faces` to `{ effect: ownerCfg?.faces?.effect ?? defaultFaces?.effect ?? defaultEffect, store: …`.
12. Sets `explore` to `ownerCfg?.explore`.
13. Sets `rawTypes` to `ownerCfg?.stages?.types ?? defaultStages?.types ?? "auto"`.
14. Sets `rawTests` to `ownerCfg?.stages?.tests ?? defaultStages?.tests ?? "auto"`.
15. Sets `rawExplore` to `ownerCfg?.stages?.explore ?? defaultStages?.explore`.
16. Sets `rawVerify` to `ownerCfg?.stages?.verify ?? ownerCfg?.verify ?? defaultStages?.verify ?? "none"`.
17. Sets `rawFormat` to `ownerCfg?.stages?.format ?? defaultStages?.format`.
18. Sets `rawAudit` to `ownerCfg?.stages?.audit ?? defaultStages?.audit`.
19. Sets `stages` to `{ types: rawTypes === "auto" ? defaultTypesFor(lang) : rawTypes, tests: rawTests ==…`.
20. Returns `{ area, dir, lang, targets, runtime, faces, stages, drivers: resolveDrivers(ownerCfg?.dri…`.

<details>
<summary>Details & Provenance (`config.ts:L631-L697`, status: explained)</summary>

- Raw return type: `ResolvedOwnerConfig`
- Source span: `packages/vibestack/src/config.ts:631-697` (offsets `24725..27776`, hash `d458a8b77aa6`)

</details>

### `statStamp` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `s`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. Returns `s ? `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}` : ""`.

<details>
<summary>Details & Provenance (`config.ts:L710-L713`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:710-713` (offsets `28067..28258`, hash `c2a2a39faeae`)

</details>

### `ownerStampsFor` (function)

- **Inputs:** `resolvedRoot: string`, `owners: Record<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `dirs`: Calls `Object.values(owners)`.
2. **If** `!dirs.length`:
   1. Returns `""`.
3. Returns result of: Calls `dirs.sort().map((dir) => { const abs = path.join(resolvedRoot, dir); return `${dir}=${O…`.

<details>
<summary>Details & Provenance (`config.ts:L715-L722`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:715-722` (offsets `28260..28612`, hash `4b5b668ad094`)

</details>

### `readProjectConfig` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string; }`

**Execution sequence:**
1. Stores as `configFile`: Calls `path.join(root, "vibestack.json")`.
2. Stores as `packageFile`: Calls `path.join(root, "package.json")`.
3. Sets `pkg` to `fs.existsSync(packageFile) ? readJsonFile(packageFile) : undefined`.
4. Sets `pkgRecord` to `isRecord(pkg) ? pkg : {}`.
5. **If** `fs.existsSync(configFile)`:
   1. Returns `{ pkgRecord, rawConfig: parseRawConfig(readJsonFile(configFile), "vibestack.json"), confi…`.
6. Sets `configSource` to `"package.json#vibestack"`.
7. Returns `{ pkgRecord, rawConfig: pkgRecord.vibestack === undefined ? {} : parseRawConfig(pkgRecord…`.

<details>
<summary>Details & Provenance (`config.ts:L724-L732`, status: explained)</summary>

- Raw return type: `{ pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string; }`
- Source span: `packages/vibestack/src/config.ts:724-732` (offsets `28614..29335`, hash `327696cbad01`)

</details>

### `projectStamp` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${statStamp(path.join(root, "vibestack.json"))}|${statStamp(path.join(root, "package.jso…`.

<details>
<summary>Details & Provenance (`config.ts:L734-L736`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:734-736` (offsets `29337..29490`, hash `9b27f373f677`)

</details>

### `loadConfigEntry` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ config: ResolvedVibestackConfig; explicitSignOff: boolean; }`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `stamp`: Calls `projectStamp(resolvedRoot)`.
3. Stores as `cached`: Calls `configCache.get(resolvedRoot)`.
4. **If** `cached && cached.stamp === stamp && cached.ownerStamp === ownerStampsFor(resolv…`:
   1. Returns `cached`.
5. Stores as `{ pkgRecord, rawConfig, configSource }`: Calls `readProjectConfig(resolvedRoot)`.
6. Sets `specDir` to `rawConfig.spec?.dir ?? "spec"`.
7. Sets `exclude` to `rawConfig.spec?.exclude ?? []`.
8. Sets `pkgOwners` to `pkgRecord.specOwners !== undefined ? parseOwnersRecord(pkgRecord.specOwners, "specO…`.
9. Sets `configOwners` to `{}`.
10. **If** `rawConfig.spec?.owners`:
   1. **Loops (for-of)** over `const [area, entry] of Object.entries(rawConfig.spec.owners)`:
      1. Mutates state: configOwners[area] = typeof entry === "string" ? { dir: entry } : entry.
11. Sets `mergedOwners` to `{ ...pkgOwners, ...configOwners }`.
12. Stores as `overlapChecks`: Calls `Object.entries(mergedOwners).map(([area, entry]) => ({ area, dir: entry.dir, origin: Ob…`.
13. Calls `assertNoOwnerOverlap(overlapChecks)`.
14. Sets `explicitDefaultLang` to `rawConfig.defaults?.lang`.
15. Sets `mode` to `rawConfig.mode ?? ( explicitDefaultLang === undefined || explicitDefaultLang === "v…`.
16. Sets `defaultLang` to `explicitDefaultLang ?? ( mode === "specs-only" ? "specs-only" : mode === "typescrip…`.
17. Sets `legacyTypeScript` to `rawConfig.mode === "typescript" && explicitDefaultLang === undefined`.
18. Sets `defaultRuntime` to `rawConfig.defaults?.runtime ?? (legacyTypeScript && !declaresEffect(pkgRecord) ? "l…`.
19. Sets `defaultFaces` to `rawConfig.defaults?.faces`.
20. Sets `defaultStages` to `{ ...(rawConfig.defaults?.stages ?? {}), ...(rawConfig.stages ?? {}), }`.
21. Stores as `explicitRootEntry`: Calls `Object.entries(mergedOwners).find(([, entry]) => entry.dir === "")`.
22. Sets `rootTarget` to `explicitRootEntry ? { ...explicitRootEntry[1], drivers: { ...(rawConfig.drivers ?? …`.
23. Stores as `rootOwner`: Calls `resolveOwnerConfig( resolvedRoot, explicitRootEntry ? explicitRootEntry[0] : "", "", ro…`.
24. Sets `owners` to `{}`.
25. Sets `ownerConfigs` to `{}`.
26. **Loops (for-of)** over `const [area, entry] of Object.entries(mergedOwners)`:
   1. Mutates state: owners[area] = entry.dir.
   2. Mutates state: ownerConfigs[area] = entry.dir === "" ? rootOwner : resolveOwnerConfig( resolved….
27. Sets `cacheDir` to `rawConfig.cacheDir ?? ".spec-cache"`.
28. Sets `resolved` to `{ mode, defaults: { lang: defaultLang, runtime: defaultRuntime === "legacy-ts" ? "p…`.
29. **If** `!configCache.has(resolvedRoot) && configCache.size >= CONFIG_CACHE_LIMIT`:
   1. Mutates state: Removes `configCache.keys().next().value!` from `configCache`.
30. Sets `entry` to `{ stamp, explicitSignOff: rawConfig.signOff !== undefined, ownerStamp: ownerStampsF…`.
31. Mutates state: Stores `resolvedRoot` → `entry` in `configCache`.
32. Returns `entry`.

<details>
<summary>Details & Provenance (`config.ts:L738-L864`, status: explained)</summary>

- Raw return type: `{ config: ResolvedVibestackConfig; explicitSignOff: boolean; }`
- Source span: `packages/vibestack/src/config.ts:738-864` (offsets `29492..34146`, hash `abbb7d6df35e`)

</details>

### `choosesSignOff` (exported function)

- **Author intent (jsdoc):** Whether the project chose sign-off rather than taking the default.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `loadConfigEntry(root).explicitSignOff`.

<details>
<summary>Details & Provenance (`config.ts:L867`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:867-867` (offsets `34222..34317`, hash `f6ee516c15d3`)

</details>

### `loadConfig` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ResolvedVibestackConfig`

**Execution sequence:**
1. Returns `loadConfigEntry(root).config`.

<details>
<summary>Details & Provenance (`config.ts:L869-L871`, status: explained)</summary>

- Raw return type: `ResolvedVibestackConfig`
- Source span: `packages/vibestack/src/config.ts:869-871` (offsets `34319..34427`, hash `eff3135b456a`)

</details>

### `ownerConfigsFor` (exported function)

- **Inputs:** `root: string`, `dirs: readonly string[]`
- **Contract (declared/inferred):** Returns `Map<string, ResolvedOwnerConfig>`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `config`: Calls `loadConfig(resolvedRoot)`.
3. Sets `declared` to `new Map(Object.values(config.spec.ownerConfigs).map((cfg) => [cfg.dir, cfg]))`.
4. Mutates state: Stores `""` → `config.rootOwner` in `declared`.
5. Returns `new Map(dirs.map((dir) => { const normalized = normalizeOwnerPrefix(dir); return [dir, de…`.

<details>
<summary>Details & Provenance (`config.ts:L873-L882`, status: explained)</summary>

- Raw return type: `Map<string, ResolvedOwnerConfig>`
- Source span: `packages/vibestack/src/config.ts:873-882` (offsets `34429..34952`, hash `fb90a731e5e8`)

</details>

### `normalizeOwnerPrefix` (function)

- **Inputs:** `dirPrefix: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `raw`: Calls `dirPrefix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
2. Returns `raw === "." ? "" : raw`.

<details>
<summary>Details & Provenance (`config.ts:L884-L887`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:884-887` (offsets `34954..35140`, hash `596ffcba73e4`)

</details>

### `ownerConfigFor` (exported function)

- **Inputs:** `root: string`, `dirPrefix: string`
- **Contract (declared/inferred):** Returns `ResolvedOwnerConfig`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Stores as `config`: Calls `loadConfig(resolvedRoot)`.
3. Stores as `normalized`: Calls `normalizeOwnerPrefix(dirPrefix)`.
4. **If** `!normalized`:
   1. Returns `config.rootOwner`.
5. **Loops (for-of)** over `const ownerCfg of Object.values(config.spec.ownerConfigs)`:
   1. **If** `ownerCfg.dir === normalized`:
      1. Returns `ownerCfg`.
6. Returns result of: Calls `conventionalOwner(resolvedRoot, config, normalized)`.

<details>
<summary>Details & Provenance (`config.ts:L889-L898`, status: explained)</summary>

- Raw return type: `ResolvedOwnerConfig`
- Source span: `packages/vibestack/src/config.ts:889-898` (offsets `35142..35602`, hash `f601c043b9e5`)

</details>

### `conventionalOwner` (function)

- **Inputs:** `resolvedRoot: string`, `config: ResolvedVibestackConfig`, `normalized: string`
- **Contract (declared/inferred):** Returns `ResolvedOwnerConfig`

**Execution sequence:**
1. Stores as `cached`: Calls `configCache.get(resolvedRoot)`.
2. Returns result of: Calls `resolveOwnerConfig( resolvedRoot, path.posix.basename(normalized), normalized, undefine…`.

<details>
<summary>Details & Provenance (`config.ts:L900-L913`, status: explained)</summary>

- Raw return type: `ResolvedOwnerConfig`
- Source span: `packages/vibestack/src/config.ts:900-913` (offsets `35604..36042`, hash `5718379b6399`)

</details>

### `isExcludedSpecPath` (exported function)

- **Inputs:** `relPosixPath: string`, `specConfig: Pick<ResolvedVibestackConfig["spec"], "dir" | "…`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!specConfig.exclude.length`:
   1. Returns `false`.
2. Stores as `normalized`: Calls `relPosixPath.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
3. Sets `prefix` to ``${specConfig.dir}/``.
4. Sets `withinSpec` to `normalized.startsWith(prefix) ? normalized.slice(prefix.length) : normalized`.
5. **Loops (for-of)** over `const excluded of specConfig.exclude`:
   1. **If** `normalized === excluded || normalized.startsWith(`${excluded}/`)`:
      1. Returns `true`.
   2. **If** `withinSpec === excluded || withinSpec.startsWith(`${excluded}/`)`:
      1. Returns `true`.
   3. Sets `qualified` to ``${specConfig.dir}/${excluded}``.
   4. **If** `normalized === qualified || normalized.startsWith(`${qualified}/`)`:
      1. Returns `true`.
6. Returns `false`.

<details>
<summary>Details & Provenance (`config.ts:L915-L927`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/config.ts:915-927` (offsets `36044..36852`, hash `825f2a50699e`)

</details>

### `cacheDirectory` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `resolved`: Calls `path.resolve(root)`.
2. Stores as `cached`: Calls `configCache.get(resolved)`.
3. Sets `cfg` to `cached && cached.stamp === projectStamp(resolved) ? cached.config : loadConfig(reso…`.
4. Returns result of: Calls `path.join(root, cfg.cacheDir)`.

<details>
<summary>Details & Provenance (`config.ts:L929-L934`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:929-934` (offsets `36854..37137`, hash `0fc42f67296a`)

</details>

### `scanYamlUnquoted` (function)

- **Inputs:** `text: string`, `onChar: (ch: string, index: number) => boolean | void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `quote` to `undefined`.
2. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `quote === '"'`:
      1. **If** `ch === "\\"`:
         1. Mutates state: Increments `i`.
         **Otherwise:**
            1. **If** `ch === '"'`:
               1. Mutates state: quote = undefined.
      **Otherwise:**
         1. **If** `quote === "'"`:
            1. **If** `ch === "'" && text[i + 1] === "'"`:
               1. Mutates state: Increments `i`.
               **Otherwise:**
                  1. **If** `ch === "'"`:
                     1. Mutates state: quote = undefined.
            **Otherwise:**
               1. **If** `ch === "'" || ch === '"'`:
                  1. Mutates state: quote = ch.
                  **Otherwise:**
                     1. **If** `onChar(ch, i) === true`:
                        1. Returns `void`.

<details>
<summary>Details & Provenance (`config.ts:L941-L957`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/config.ts:941-957` (offsets `37254..37814`, hash `3be8f739dd9c`)

</details>

### `stripYamlComment` (function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `cut` to `line.length`.
2. Calls `scanYamlUnquoted(line, (ch, i) => { if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]…`.
3. Returns result of: Calls `line.slice(0, cut)`.

<details>
<summary>Details & Provenance (`config.ts:L959-L968`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:959-968` (offsets `37816..38067`, hash `f158050db7e9`)

</details>

### `unquoteYamlScalar` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim()`.
2. **If** `trimmed.length >= 2`:
   1. **If** `trimmed.startsWith("'") && trimmed.endsWith("'")`:
      1. Returns result of: Calls `trimmed.slice(1, -1).replace(/''/g, "'")`.
   2. **If** `trimmed.startsWith('"') && trimmed.endsWith('"')`:
      1. Returns result of: Calls `trimmed.slice(1, -1)`.
3. Returns `trimmed`.

<details>
<summary>Details & Provenance (`config.ts:L970-L981`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/config.ts:970-981` (offsets `38069..38423`, hash `1c1201b8f54d`)

</details>

### `findFlowClose` (function)

- **Inputs:** `flowBuffer: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `found` to `-1`.
2. Calls `scanYamlUnquoted(flowBuffer, (ch, i) => { if (i > 0 && ch === "]") { found = i; return …`.
3. Returns `found`.

<details>
<summary>Details & Provenance (`config.ts:L983-L992`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/config.ts:983-992` (offsets `38425..38636`, hash `9aac00f266a6`)

</details>

### `splitYamlFlowItems` (function)

- **Inputs:** `flowBody: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `items` to `[]`.
2. Sets `start` to `0`.
3. Calls `scanYamlUnquoted(flowBody, (ch, i) => { if (ch === ",") { const piece = unquoteYamlScal…`.
4. Stores as `tail`: Calls `unquoteYamlScalar(flowBody.slice(start))`.
5. **If** `tail`:
   1. Calls `items.push(tail)`.
6. Returns `items`.

<details>
<summary>Details & Provenance (`config.ts:L994-L1007`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/config.ts:994-1007` (offsets `38638..39045`, hash `910aadd5d9fa`)

</details>

### `parsePnpmWorkspacePackages` (exported function)

- **Inputs:** `yamlText: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `lines`: Calls `yamlText.split(/\r?\n/)`.
2. Sets `patterns` to `[]`.
3. Sets `inPackages` to `false`.
4. Sets `inFlow` to `false`.
5. Sets `flowBuffer` to `""`.
6. **Loops (for-of)** over `const rawLine of lines`:
   1. Stores as `line`: Calls `stripYamlComment(rawLine)`.
   2. **If** `!inPackages`:
      1. Stores as `header`: Calls `/^packages\s*:(.*)$/.exec(line)`.
      2. **If** `!header`:
         1. **[Opaque expression]** `continue;` (`config.ts:L1020`).
      3. Mutates state: inPackages = true.
      4. Stores as `rest`: Calls `header[1]!.trim()`.
      5. **If** `rest.startsWith("[")`:
         1. Mutates state: inFlow = true.
         2. Mutates state: flowBuffer = rest.
         3. Stores as `endIdx`: Calls `findFlowClose(flowBuffer)`.
         4. **If** `endIdx >= 0`:
            1. Returns result of: Calls `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
      6. **[Opaque expression]** `continue;` (`config.ts:L1029`).
   3. **If** `inFlow`:
      1. Mutates state: flowBuffer += ` ${line.trim()}`.
      2. Stores as `endIdx`: Calls `findFlowClose(flowBuffer)`.
      3. **If** `endIdx >= 0`:
         1. Returns result of: Calls `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
      4. **[Opaque expression]** `continue;` (`config.ts:L1036`).
   4. **If** `!line.trim()`:
      1. **[Opaque expression]** `continue;` (`config.ts:L1039`).
   5. **If** `/^\S/.test(line)`:
      1. **[Opaque expression]** `break;` (`config.ts:L1040`).
   6. Stores as `trimmed`: Calls `line.trim()`.
   7. **If** `trimmed.startsWith("[")`:
      1. Mutates state: inFlow = true.
      2. Mutates state: flowBuffer = trimmed.
      3. Stores as `endIdx`: Calls `findFlowClose(flowBuffer)`.
      4. **If** `endIdx >= 0`:
         1. Returns result of: Calls `splitYamlFlowItems(flowBuffer.slice(1, endIdx))`.
      5. **[Opaque expression]** `continue;` (`config.ts:L1047`).
   8. Stores as `itemMatch`: Calls `/^-\s*(.+)$/.exec(trimmed)`.
   9. **If** `itemMatch`:
      1. Stores as `scalar`: Calls `unquoteYamlScalar(itemMatch[1]!)`.
      2. **If** `scalar`:
         1. Calls `patterns.push(scalar)`.
7. Returns `inPackages ? patterns : undefined`.

<details>
<summary>Details & Provenance (`config.ts:L1009-L1057`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/config.ts:1009-1057` (offsets `39047..40531`, hash `25a9e62d95a5`)

</details>

### `normalizeWorkspacePatterns` (exported function)

- **Inputs:** `rawPatterns: readonly string[]`
- **Contract (declared/inferred):** Returns `WorkspaceGlobs`

**Execution sequence:**
1. Sets `include` to `[]`.
2. Sets `exclude` to `[]`.
3. Sets `seenInclude` to `new Set<string>()`.
4. Sets `seenExclude` to `new Set<string>()`.
5. **Loops (for-of)** over `const raw of rawPatterns`:
   1. Stores as `body`: Calls `raw.trim().replace(/\\/g, "/")`.
   2. Stores as `negated`: Calls `body.startsWith("!")`.
   3. **If** `negated`:
      1. Mutates state: body = body.slice(1).trim().
   4. **Loops (while)** over `body.startsWith("./")`:
      1. Mutates state: body = body.slice(2).
   5. Mutates state: body = body.replace(/\/+$/, "").
   6. **If** `!body || body === "."`:
      1. **[Opaque expression]** `continue;` (`config.ts:L1071`).
   7. **If** `negated`:
      1. **If** `!seenExclude.has(body)`:
         1. Calls `seenExclude.add(body)`.
         2. Calls `exclude.push(body)`.
      **Otherwise:**
         1. **If** `!seenInclude.has(body)`:
            1. Calls `seenInclude.add(body)`.
            2. Calls `include.push(body)`.
6. Returns `{ include, exclude }`.

<details>
<summary>Details & Provenance (`config.ts:L1059-L1083`, status: explained)</summary>

- Raw return type: `WorkspaceGlobs`
- Source span: `packages/vibestack/src/config.ts:1059-1083` (offsets `40533..41337`, hash `b999424d007f`)

</details>

### `workspaceGlobs` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `WorkspaceGlobs`

**Execution sequence:**
1. Stores as `yamlPath`: Calls `path.join(root, "pnpm-workspace.yaml")`.
2. **If** `fs.existsSync(yamlPath)`:
   1. Stores as `parsed`: Calls `parsePnpmWorkspacePackages(fs.readFileSync(yamlPath, "utf8"))`.
   2. **If** `parsed !== undefined`:
      1. Returns result of: Calls `normalizeWorkspacePatterns(parsed)`.
3. Stores as `rootPkgPath`: Calls `path.join(root, "package.json")`.
4. **If** `fs.existsSync(rootPkgPath)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `rootPkg`: Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))`.
      2. Sets `raw` to `Array.isArray(rootPkg.workspaces) ? rootPkg.workspaces : rootPkg.workspaces && type…`.
      3. Returns result of: Calls `normalizeWorkspacePatterns(raw.filter((item): item is string => typeof item === "string…`.
      **On failure** (`any exception`):
         1. Returns `{ include: [], exclude: [] }`.
5. Returns `{ include: [], exclude: [] }`.

<details>
<summary>Details & Provenance (`config.ts:L1085-L1106`, status: explained)</summary>

- Raw return type: `WorkspaceGlobs`
- Source span: `packages/vibestack/src/config.ts:1085-1106` (offsets `41339..42377`, hash `a163e519271e`)

</details>

### `workspaceMemberDirs` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `globs`: Calls `workspaceGlobs(root)`.
2. **If** `globs.include.length === 0`:
   1. Returns result of: Calls `["apps", "packages"].flatMap((container) => { const containerDir = path.join(root, cont…`.
3. Stores as `manifestPatterns`: Calls `globs.include.map((pat) => `${pat}/package.json`)`.
4. Sets `excludePatterns` to `[ ...WORKSPACE_SCAN_EXCLUDES, "package.json", ...globs.exclude.flatMap((pat) => [`$…`.
5. Stores as `found`: Calls `fs.globSync(manifestPatterns, { cwd: root, exclude: excludePatterns }) .map((rel) => re…`.
6. Returns result of: Calls `[...new Set(found)].sort((a, b) => a.localeCompare(b))`.

<details>
<summary>Details & Provenance (`config.ts:L1120-L1144`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/config.ts:1120-1144` (offsets `42594..43839`, hash `0842fc51b9a7`)

</details>

### `parseTomlSectionStringArray` (function)

- **Inputs:** `text: string`, `sectionRe: RegExp`, `key: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `lines`: Calls `text.split(/\r?\n/)`.
2. Sets `inSection` to `false`.
3. Sets `collecting` to `false`.
4. Sets `buf` to `""`.
5. Sets `keyRe` to `new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`)`.
6. **Loops (for-of)** over `const rawLine of lines`:
   1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "")`.
   2. Stores as `trimmed`: Calls `line.trim()`.
   3. **If** `!collecting && /^\[[^\]]+\]$/.test(trimmed)`:
      1. Mutates state: inSection = sectionRe.test(trimmed).
      2. **[Opaque expression]** `continue;` (`config.ts:L1157`).
   4. **If** `!inSection`:
      1. **[Opaque expression]** `continue;` (`config.ts:L1159`).
   5. **If** `!collecting`:
      1. Stores as `m`: Calls `keyRe.exec(line)`.
      2. **If** `!m`:
         1. **[Opaque expression]** `continue;` (`config.ts:L1162`).
      3. Mutates state: buf = m[1].
      4. Mutates state: collecting = true.
      **Otherwise:**
         1. Mutates state: buf += ` ${line}`.
   6. **If** `collecting && buf.includes("]")`:
      1. Stores as `closeIdx`: Calls `buf.indexOf("]")`.
      2. Stores as `slice`: Calls `buf.slice(0, closeIdx + 1)`.
      3. Sets `out` to `[]`.
      4. **Loops (for-of)** over `const match of slice.matchAll(/["']([^"']+)["']/g)`:
         1. **If** `match[1]`:
            1. Calls `out.push(match[1])`.
      5. Returns `out`.
7. Returns `[]`.

<details>
<summary>Details & Provenance (`config.ts:L1146-L1179`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/config.ts:1146-1179` (offsets `43841..44848`, hash `cd58a51fa547`)

</details>

### `expandWorkspacePattern` (exported function)

- **Inputs:** `root: string`, `pattern: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `norm`: Calls `pattern.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
2. **If** `!norm`:
   1. Returns `[]`.
3. **If** `norm === "."`:
   1. Returns `["."]`.
4. **If** `norm.startsWith("/") || /^[A-Za-z]:/.test(norm)`:
   1. Returns `[]`.
5. Stores as `parts`: Calls `norm.split("/").filter(Boolean)`.
6. **If** `parts.some((part) => part === "..")`:
   1. Returns `[]`.
7. Stores as `rootAbs`: Calls `path.resolve(root)`.
8. Sets `withinRoot` to `(candidateAbs: string): boolean => { const rel = path.relative(rootAbs, candidateAb…`.
9. Sets `frontier` to `[""]`.
10. **Loops (for-of)** over `const part of parts`:
   1. Sets `next` to `[]`.
   2. Stores as `hasWild`: Calls `part.includes("*")`.
   3. Sets `re` to `hasWild ? new RegExp(`^${part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*",…`.
   4. **Loops (for-of)** over `const rel of frontier`:
      1. Sets `base` to `rel ? path.resolve(rootAbs, rel) : rootAbs`.
      2. **If** `!withinRoot(base)`:
         1. **[Opaque expression]** `continue;` (`config.ts:L1200`).
      3. **If** `!hasWild`:
         1. Sets `candidate` to `rel ? `${rel}/${part}` : part`.
         2. Stores as `candAbs`: Calls `path.resolve(rootAbs, candidate)`.
         3. **If** `withinRoot(candAbs) && fs.statSync(candAbs, { throwIfNoEntry: false })?.isDirec…`:
            1. Calls `next.push(candidate)`.
         **Otherwise:**
            1. Sets `entries` to `undefined`.
            2. **Runs protected scope** with failure handling:
               1. Mutates state: entries = fs.readdirSync(base, { withFileTypes: true }).
               **On failure** (`any exception`):
                  1. **[Opaque expression]** `continue;` (`config.ts:L1207`).
            3. **Loops (for-of)** over `const entry of entries`:
               1. **If** `!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "target" |…`:
                  1. **[Opaque expression]** `continue;` (`config.ts:L1209`).
               2. Sets `candidate` to `rel ? `${rel}/${entry.name}` : entry.name`.
               3. Stores as `candAbs`: Calls `path.resolve(rootAbs, candidate)`.
               4. **If** `withinRoot(candAbs)`:
                  1. Calls `next.push(candidate)`.
   5. Mutates state: frontier = next.
   6. **If** `!frontier.length`:
      1. **[Opaque expression]** `break;` (`config.ts:L1217`).
11. Returns `frontier`.

<details>
<summary>Details & Provenance (`config.ts:L1181-L1220`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/config.ts:1181-1220` (offsets `44850..46741`, hash `349147834888`)

</details>

### `cargoWorkspaceMemberDirs` (exported function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Stores as `manifestPath`: Calls `path.join(dir, "Cargo.toml")`.
2. **If** `!fs.existsSync(manifestPath)`:
   1. Returns `new Set()`.
3. Sets `text` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(manifestPath, "utf8").
   **On failure** (`any exception`):
      1. Returns `new Set()`.
5. Stores as `memberPatterns`: Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "members")`.
6. **If** `!memberPatterns.length`:
   1. Returns `new Set()`.
7. Stores as `excludePatterns`: Calls `parseTomlSectionStringArray(text, /^\[workspace\]$/i, "exclude")`.
8. Sets `excluded` to `new Set<string>(["gen"])`.
9. **Loops (for-of)** over `const pat of excludePatterns`:
   1. **Loops (for-of)** over `const hit of expandWorkspacePattern(dir, pat)`:
      1. Calls `excluded.add(hit)`.
10. Sets `members` to `new Set<string>()`.
11. **Loops (for-of)** over `const pat of memberPatterns`:
   1. **Loops (for-of)** over `const hit of expandWorkspacePattern(dir, pat)`:
      1. **If** `!excluded.has(hit)`:
         1. Calls `members.add(hit)`.
12. Returns `members`.

<details>
<summary>Details & Provenance (`config.ts:L1222-L1241`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/config.ts:1222-1241` (offsets `46743..47627`, hash `cfe28cb27ee7`)

</details>
