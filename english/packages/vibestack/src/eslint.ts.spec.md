# Module Specification: `eslint.ts`

- **Source:** `packages/vibestack/src/eslint.ts` (TypeScript, rev `9277e52b2def`)
- **Coverage:** 297 explained · 0 partial · 0 opaque (297 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `SourcePos` | readonly `line: number`, readonly `column: number` | `eslint.ts:L16-L19` |
| interface | `SourceLoc` | readonly `start: SourcePos`, readonly `end: SourcePos` | `eslint.ts:L21-L24` |
| interface | `EslintComment` | readonly `value: string`, readonly `loc: SourceLoc` | `eslint.ts:L26-L29` |
| interface | `EslintParser` | readonly `meta?: { readonly name?: string; readonly version?: string }`, `parseForESLint: { readonly ast: { readonly comments?: readonly EslintComment[]; readonl…` | `eslint.ts:L31-L37` |
| export interface | `FlatConfig` | `name?: string \| undefined`, `basePath?: string \| undefined`, `files?: (string \| string[])[] \| undefined`, `ignores?: string[] \| undefined`, `language?: string \| undefined`, `linterOptions?: object \| undefined`, `languageOptions?: { parser?: object \| undefined parserOptions?: object \| undefined } \| un…`, `plugins?: object \| undefined`, `settings?: object \| undefined`, `rules?: object \| undefined` — *Intent: Minimal structural shape of an ESLint flat-config entry.* | `eslint.ts:L40-L54` |
| export interface | `WorkspaceBarrelsOptions` | readonly `root: string`, readonly `allowExports?: Readonly<Record<string, readonly string[]>>`, readonly `allowImports?: Readonly<Record<string, readonly string[]>>` — *Intent: Options for {@link withWorkspaceBarrels}.* | `eslint.ts:L57-L64` |
| type | `RelPath` | string & { readonly __brand: "RelPath" } | `eslint.ts:L66` |
| type | `PackageName` | string & { readonly __brand: "PackageName" } | `eslint.ts:L67` |
| type | `Subpath` | string & { readonly __brand: "Subpath" } | `eslint.ts:L68` |
| type | `SubpathSpecifier` | string & { readonly __brand: "SubpathSpecifier" } | `eslint.ts:L69` |
| type | `JsonNode` | \| { readonly kind: "object"; readonly properties: readonly JsonProperty[]; readonly loc: SourceLoc } \| { readonly kind:… | `eslint.ts:L71-L75` |
| interface | `JsonProperty` | readonly `key: string`, readonly `keyLoc: SourceLoc`, readonly `value: JsonNode` | `eslint.ts:L77-L81` |
| type | `ExportsField` | \| { readonly kind: "absent" } \| { readonly kind: "barrel"; readonly loc: SourceLoc } \| { readonly kind: "subpath-map"; … | `eslint.ts:L83-L87` |
| type | `SubpathVerdict` | \| { readonly kind: "barrel" } \| { readonly kind: "blocked" } \| { readonly kind: "asset" } \| { readonly kind: "forbidden… | `eslint.ts:L89-L93` |
| interface | `WorkspaceGlobs` | readonly `include: readonly string[]`, readonly `exclude: readonly string[]` | `eslint.ts:L95-L98` |
| interface | `WorkspacePackage` | readonly `name: PackageName`, readonly `manifestPath: RelPath`, readonly `allowedAssetSubpaths: ReadonlySet<Subpath>` | `eslint.ts:L100-L104` |
| interface | `WorkspaceIndex` | readonly `root: string`, readonly `manifestFiles: readonly string[]`, readonly `manifestIgnores: readonly string[]`, readonly `packages: ReadonlyMap<PackageName, WorkspacePackage>` | `eslint.ts:L106-L111` |
| interface | `NormalizedRatchet` | readonly `exports: ReadonlyMap<RelPath, ReadonlySet<Subpath>>`, readonly `imports: ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifier>>` | `eslint.ts:L113-L116` |
| interface | `AstNode` | readonly `type: string`, readonly `loc: SourceLoc` | `eslint.ts:L118-L122` |
| interface | `LintContext` | readonly `cwd: string`, readonly `filename: string`, readonly `sourceCode: { readonly parserServices?: { readonly manifest?: JsonNode } }`, `report: void` | `eslint.ts:L124-L129` |
| interface | `TargetLeaves` | readonly `valid: boolean`, readonly `runtimeTargets: readonly string[]`, readonly `typeTargets: readonly string[]`, readonly `hasNull: boolean` | `eslint.ts:L469-L474` |
| export interface | `VibestackEslintPlugins` | `js?: unknown`, `tseslint?: unknown`, `vibelang?: unknown`, `react?: unknown`, `reactHooks?: unknown`, `refresh?: unknown`, `boundaries?: unknown`, `tailwind?: unknown` | `eslint.ts:L1021-L1030` |
| export interface | `VibestackVersionCheckOptions` | readonly `major?: "notice" \| "warn" \| "off"`, readonly `zeroVerMajor?: boolean`, readonly `allowMajor?: number`, readonly `cacheFile?: string`, readonly `env?: Readonly<Record<string, string \| undefined>>` | `eslint.ts:L1032-L1038` |
| export interface | `VibestackConfigOptions` | `root: string`, `plugins: VibestackEslintPlugins`, `design?: string`, `tsx?: string[]`, `own?: string[]`, `untyped?: string[]`, `ignores?: string[]`, `uiPackage?: string`, `commented?: Record<string, number>`, `scheduled?: Record<string, number>`, `allowExports?: Record<string, readonly string[]>`, `allowImports?: Record<string, readonly string[]>`, `versionCheck?: boolean \| VibestackVersionCheckOptions`, `extra?: readonly FlatConfig[]` | `eslint.ts:L1040-L1055` |
| type | `SqlFile` | { numeric: (v: any) => boolean; typed: boolean; fixed: (v: any) => boolean; quoted: (v: any) => boolean; resolve: (v: a… — *Intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.* | `eslint.ts:L1121` |
| type | `Visitors` | Record<string, (node: any) => void> | `eslint.ts:L1780` |
| interface | `CodeSettings` | `commented: Record<string, number>`, `scheduled: Record<string, number>`, `uiPackage: string` — *Intent: The options vibestackConfig gives code/comments and code/effects, which the rules hold to whatever a later config entry passes them.* | `eslint.ts:L2227` |
| type | `GenModule` | { names: Set<string>; fields: Map<string, Map<string, string>> } — *Intent: What a generated module declares: its secret types, and the fields of each of its interfaces with the type each is written with.* | `eslint.ts:L2774` |
| type | `KeyPath` | (string \| number)[] — *Intent: The path of keys a part of a value is read by: a property's name, an element's index, or `...` for what a rest takes.* | `eslint.ts:L2818` |

## Behaviors

### `toPosix` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `filePath.split(sep).join("/")`.

<details>
<summary>Details & Provenance (`eslint.ts:L153-L155`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:153-155` (offsets `5255..5340`, hash `9c1b33d7c4e9`)

</details>

### `canonicalPath` (function)

- **Inputs:** `targetPath: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `abs`: Resolves absolute path from `targetPath`.
2. Stores as `cached`: Calls `canonicalPathCache.get(abs)`.
3. **If** `cached !== undefined`:
   1. Returns `cached`.
4. **If** `existsSync(abs)`:
   1. Stores as `real`: Calls `realpathSync(abs)`.
   2. **If** `canonicalPathCache.size > 10_000`:
      1. Calls `canonicalPathCache.clear()`.
   3. Mutates state: Stores `abs` → `real` in `canonicalPathCache`.
   4. Returns `real`.
5. Stores as `current`: Calls `dirname(abs)`.
6. Sets `tail` to `[basename(abs)]`.
7. **Loops (while)** over `!existsSync(current)`:
   1. Stores as `parent`: Calls `dirname(current)`.
   2. **If** `parent === current`:
      1. Returns `abs`.
   3. Calls `tail.unshift(basename(current))`.
   4. Mutates state: current = parent.
8. Stores as `resolved`: Calls `canonicalDirCache.get(current)`.
9. **If** `resolved === undefined`:
   1. Mutates state: resolved = realpathSync(current).
   2. **If** `canonicalDirCache.size > 10_000`:
      1. Calls `canonicalDirCache.clear()`.
   3. Mutates state: Stores `current` → `resolved` in `canonicalDirCache`.
10. Returns result of: Builds path from `resolved` / `...tail`.

<details>
<summary>Details & Provenance (`eslint.ts:L159-L184`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:159-184` (offsets `5447..6314`, hash `7d02c50cb9b9`)

</details>

### `relativePosixPath` (function)

- **Inputs:** `canonicalRoot: string`, `cwd: string`, `filename: string`
- **Contract (declared/inferred):** Returns `RelPath | undefined`

**Execution sequence:**
1. **If** `!filename || filename === "<input>" || filename === "<text>"`:
   1. Returns `undefined`.
2. Stores as `fileAbs`: Calls `canonicalPath(resolve(cwd, filename))`.
3. Stores as `rel`: Calls `toPosix(posix.relative(toPosix(canonicalRoot), toPosix(fileAbs)))`.
4. **If** `!rel || rel.startsWith("../") || rel === ".." || posix.isAbsolute(rel)`:
   1. Returns `undefined`.
5. Returns `rel`.

<details>
<summary>Details & Provenance (`eslint.ts:L186-L192`, status: explained)</summary>

- Raw return type: `RelPath | undefined`
- Source span: `packages/vibestack/src/eslint.ts:186-192` (offsets `6316..6761`, hash `f4731219d01c`)

</details>

### `hasExtension` (function)

- **Inputs:** `target: string`, `extensions: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `lower`: Calls `target.toLowerCase()`.
2. Stores as `slash`: Calls `lower.lastIndexOf("/")`.
3. Sets `base` to `slash >= 0 ? lower.slice(slash + 1) : lower`.
4. Returns result of: Calls `extensions.some((ext) => base.length > ext.length && base.endsWith(ext))`.

<details>
<summary>Details & Provenance (`eslint.ts:L194-L199`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:194-199` (offsets `6763..7061`, hash `f706eeeff3b0`)

</details>

### `parseJsonDocument` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ readonly root: JsonNode; readonly end: SourcePos; }`

**Execution sequence:**
1. Sets `len` to `text.length`.
2. Sets `i` to `len > 0 && text.charCodeAt(0) === 0xfeff ? 1 : 0`.
3. Sets `line` to `1`.
4. Sets `lineStart` to `0`.
5. Sets `pos` to `(): SourcePos => ({ line, column: i - lineStart })`.
6. Sets `fail` to `(message: string, at: SourcePos = pos()): never => { throw Object.assign(new Syntax…`.
7. Sets `skipWs` to `(): void => { while (i < len) { const code = text.charCodeAt(i) if (code === 0x20 |…`.
8. Sets `parseString` to `(): { readonly kind: "string"; readonly value: string; readonly loc: SourceLoc } =>…`.
9. Sets `parseNumber` to `(): JsonNode => { const start = pos() const numStart = i if (text[i] === "-") i++ i…`.
10. Sets `parseLiteral` to `(word: string, literalValue: boolean | null): JsonNode => { const start = pos() if …`.
11. Sets `parseArray` to `(): JsonNode => { const start = pos() i++ skipWs() const elements: JsonNode[] = [] …`.
12. Sets `parseObject` to `(): JsonNode => { const start = pos() i++ skipWs() const properties: JsonProperty[]…`.
13. Sets `parseValue` to `(): JsonNode => { if (i >= len) fail("Unexpected end of JSON input") const ch = tex…`.
14. Calls `skipWs()`.
15. Stores as `root`: Calls `parseValue()`.
16. Calls `skipWs()`.
17. **If** `i < len`:
   1. Calls `fail("Unexpected trailing token in JSON")`.
18. Returns `{ root, end: pos() }`.

<details>
<summary>Details & Provenance (`eslint.ts:L201-L383`, status: explained)</summary>

- Raw return type: `{ readonly root: JsonNode; readonly end: SourcePos; }`
- Source span: `packages/vibestack/src/eslint.ts:201-383` (offsets `7063..13095`, hash `48a21f1aa249`)

</details>

### `parsePackageSpecifier` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `{ readonly pkg: PackageName; readonly subpath: Subpath | null; } | null`

**Execution sequence:**
1. Stores as `clean`: Calls `raw.replace(/[?#].*$/, "")`.
2. **If** `!clean || clean.startsWith(".") || clean.startsWith("/") || clean.startsWith("#…`:
   1. Returns `null`.
3. Stores as `parts`: Calls `clean.split("/")`.
4. **If** `clean.startsWith("@")`:
   1. **If** `parts.length < 2 || !parts[0] || !parts[1]`:
      1. Returns `null`.
   2. Sets `pkg` to ``${parts[0]}/${parts[1]}``.
   3. **If** `parts.length === 2`:
      1. Returns `{ pkg, subpath: null }`.
   4. Returns `{ pkg, subpath: `./${parts.slice(2).join("/")}` as Subpath }`.
5. Sets `pkg` to `parts[0]`.
6. **If** `parts.length === 1`:
   1. Returns `{ pkg, subpath: null }`.
7. Returns `{ pkg, subpath: `./${parts.slice(1).join("/")}` as Subpath }`.

<details>
<summary>Details & Provenance (`eslint.ts:L385-L400`, status: explained)</summary>

- Raw return type: `{ readonly pkg: PackageName; readonly subpath: Subpath | null; } | null`
- Source span: `packages/vibestack/src/eslint.ts:385-400` (offsets `13097..13895`, hash `e3764e37f587`)

</details>

### `normalizeRelPath` (function)

- **Inputs:** `raw: string`, `label: string`
- **Contract (declared/inferred):** Returns `RelPath`

**Execution sequence:**
1. **If** `!raw || raw.includes("\\") || raw.startsWith("./") || raw.startsWith("/") || ra…`:
   1. **Throws** `new Error(`withWorkspaceBarrels: ${label} key ${JSON.stringify(raw)} must be a …`.
2. Returns `raw`.

<details>
<summary>Details & Provenance (`eslint.ts:L402-L407`, status: explained)</summary>

- Raw return type: `RelPath`
- Source span: `packages/vibestack/src/eslint.ts:402-407` (offsets `13897..14250`, hash `9c8336fe8dab`)

</details>

### `parseOptions` (function)

- **Inputs:** `options: WorkspaceBarrelsOptions`
- **Contract (declared/inferred):** Returns `{ readonly root: string; readonly ratchet: NormalizedRatchet; }`

**Execution sequence:**
1. **If** `!options || typeof options.root !== "string" || !options.root.trim()`:
   1. **Throws** `new Error("withWorkspaceBarrels: options.root must be a non-empty workspace roo…`.
2. Stores as `root`: Calls `canonicalPath(options.root)`.
3. Sets `exportsMap` to `new Map<RelPath, ReadonlySet<Subpath>>()`.
4. **Loops (for-of)** over `const [rawKey, rawList] of Object.entries(options.allowExports ?? {})`:
   1. Stores as `key`: Calls `normalizeRelPath(rawKey, "allowExports")`.
   2. **If** `!key.endsWith("/package.json")`:
      1. **Throws** `new Error(`withWorkspaceBarrels: allowExports key ${JSON.stringify(rawKey)} mus…`.
   3. **If** `!Array.isArray(rawList) || rawList.length === 0`:
      1. **Throws** `new Error(`withWorkspaceBarrels: allowExports[${JSON.stringify(rawKey)}] must b…`.
   4. Sets `entries` to `new Set<Subpath>()`.
   5. **Loops (for-of)** over `const item of rawList`:
      1. **If** `typeof item !== "string" || item === "." || !item.startsWith("./")`:
         1. **Throws** `new Error(`withWorkspaceBarrels: allowExports[${JSON.stringify(rawKey)}] entry …`.
      2. Calls `entries.add(item as Subpath)`.
   6. Mutates state: Stores `key` → `entries` in `exportsMap`.
5. Sets `importsMap` to `new Map<RelPath, ReadonlySet<SubpathSpecifier>>()`.
6. **Loops (for-of)** over `const [rawKey, rawList] of Object.entries(options.allowImports ?? {})`:
   1. Stores as `key`: Calls `normalizeRelPath(rawKey, "allowImports")`.
   2. **If** `!Array.isArray(rawList) || rawList.length === 0`:
      1. **Throws** `new Error(`withWorkspaceBarrels: allowImports[${JSON.stringify(rawKey)}] must b…`.
   3. Sets `entries` to `new Set<SubpathSpecifier>()`.
   4. **Loops (for-of)** over `const item of rawList`:
      1. Sets `parsed` to `typeof item === "string" ? parsePackageSpecifier(item) : null`.
      2. **If** `!parsed || parsed.subpath === null`:
         1. **Throws** `new Error(`withWorkspaceBarrels: allowImports[${JSON.stringify(rawKey)}] entry …`.
      3. Calls `entries.add(item.replace(/[?#].*$/, "") as SubpathSpecifier)`.
   5. Mutates state: Stores `key` → `entries` in `importsMap`.
7. Returns `{ root, ratchet: { exports: exportsMap, imports: importsMap } }`.

<details>
<summary>Details & Provenance (`eslint.ts:L409-L452`, status: explained)</summary>

- Raw return type: `{ readonly root: string; readonly ratchet: NormalizedRatchet; }`
- Source span: `packages/vibestack/src/eslint.ts:409-452` (offsets `14252..16519`, hash `db7396f3c9a3`)

</details>

### `parseWorkspaceGlobs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `WorkspaceGlobs`

**Execution sequence:**
1. Returns result of: Calls `workspaceGlobs(root)`.

<details>
<summary>Details & Provenance (`eslint.ts:L454-L456`, status: explained)</summary>

- Raw return type: `WorkspaceGlobs`
- Source span: `packages/vibestack/src/eslint.ts:454-456` (offsets `16521..16613`, hash `bd7914c2cab8`)

</details>

### `classifyExportsField` (function)

- **Inputs:** `node: JsonNode | undefined`
- **Contract (declared/inferred):** Returns `ExportsField`

**Execution sequence:**
1. **If** `!node`:
   1. Returns `{ kind: "absent" }`.
2. **If** `node.kind === "string" || node.kind === "array"`:
   1. Returns `{ kind: "barrel", loc: node.loc }`.
3. **If** `node.kind !== "object"`:
   1. Returns `{ kind: "invalid", loc: node.loc }`.
4. **If** `node.properties.length === 0`:
   1. Returns `{ kind: "subpath-map", loc: node.loc, entries: [] }`.
5. Sets `dotCount` to `node.properties.filter((p) => p.key.startsWith(".")).length`.
6. **If** `dotCount === 0`:
   1. Returns `{ kind: "barrel", loc: node.loc }`.
7. **If** `dotCount !== node.properties.length`:
   1. Returns `{ kind: "invalid", loc: node.loc }`.
8. Returns `{ kind: "subpath-map", loc: node.loc, entries: node.properties }`.

<details>
<summary>Details & Provenance (`eslint.ts:L458-L467`, status: explained)</summary>

- Raw return type: `ExportsField`
- Source span: `packages/vibestack/src/eslint.ts:458-467` (offsets `16615..17293`, hash `9ebf9e5b1e1b`)

</details>

### `collectCompositeLeaves` (function)

- **Inputs:** `items: readonly { readonly value: JsonNode; readonly t…`
- **Contract (declared/inferred):** Returns `TargetLeaves`

**Execution sequence:**
1. **If** `items.length === 0`:
   1. Returns `{ valid: false, runtimeTargets: [], typeTargets: [], hasNull: false }`.
2. Sets `runtimeTargets` to `[]`.
3. Sets `typeTargets` to `[]`.
4. Sets `valid` to `true`.
5. Sets `hasNull` to `false`.
6. **Loops (for-of)** over `const item of items`:
   1. Stores as `sub`: Calls `collectTargetLeaves(item.value, item.types)`.
   2. **If** `!sub.valid`:
      1. Mutates state: valid = false.
   3. Calls `runtimeTargets.push(...sub.runtimeTargets)`.
   4. Calls `typeTargets.push(...sub.typeTargets)`.
   5. **If** `sub.hasNull`:
      1. Mutates state: hasNull = true.
7. Returns `{ valid, runtimeTargets, typeTargets, hasNull }`.

<details>
<summary>Details & Provenance (`eslint.ts:L476-L490`, status: explained)</summary>

- Raw return type: `TargetLeaves`
- Source span: `packages/vibestack/src/eslint.ts:476-490` (offsets `17464..18112`, hash `bb30a43af100`)

</details>

### `collectTargetLeaves` (function)

- **Inputs:** `node: JsonNode`, `underTypes: boolean`
- **Contract (declared/inferred):** Returns `TargetLeaves`

**Execution sequence:**
1. **If** `node.kind === "string"`:
   1. Returns `underTypes ? { valid: true, runtimeTargets: [], typeTargets: [node.value], hasNull: false…`.
2. **If** `node.kind === "primitive" && node.value === null`:
   1. Returns `{ valid: true, runtimeTargets: [], typeTargets: [], hasNull: true }`.
3. **If** `node.kind === "array"`:
   1. Returns result of: Calls `collectCompositeLeaves(node.elements.map((value) => ({ value, types: underTypes })))`.
4. **If** `node.kind === "object"`:
   1. Returns result of: Calls `collectCompositeLeaves(node.properties.map((prop) => ({ value: prop.value, types: under…`.
5. Returns `{ valid: false, runtimeTargets: [], typeTargets: [], hasNull: false }`.

<details>
<summary>Details & Provenance (`eslint.ts:L492-L508`, status: explained)</summary>

- Raw return type: `TargetLeaves`
- Source span: `packages/vibestack/src/eslint.ts:492-508` (offsets `18114..18949`, hash `100ff56aae80`)

</details>

### `classifySubpathEntry` (function)

- **Inputs:** `prop: JsonProperty`
- **Contract (declared/inferred):** Returns `SubpathVerdict`

**Execution sequence:**
1. **If** `prop.key === "."`:
   1. Returns `{ kind: "barrel" }`.
2. Stores as `leaves`: Calls `collectTargetLeaves(prop.value, false)`.
3. **If** `leaves.valid && leaves.hasNull && leaves.runtimeTargets.length === 0 && leaves.…`:
   1. Returns `{ kind: "blocked" }`.
4. **If** `prop.key.includes("*")`:
   1. Returns `{ kind: "forbidden", reason: "wildcard", loc: prop.keyLoc }`.
5. **If** `!hasExtension(prop.key, ASSET_EXTENSIONS)`:
   1. Returns `{ kind: "forbidden", reason: "code-subpath", loc: prop.keyLoc }`.
6. **If** `!leaves.valid || leaves.runtimeTargets.length === 0`:
   1. Returns `{ kind: "forbidden", reason: "non-asset-target", loc: prop.value.loc }`.
7. Stores as `runtimeOk`: Calls `leaves.runtimeTargets.every((target) => hasExtension(target, ASSET_EXTENSIONS))`.
8. Stores as `typesOk`: Calls `leaves.typeTargets.every((target) => hasExtension(target, ASSET_EXTENSIONS) || hasExten…`.
9. **If** `!runtimeOk || !typesOk`:
   1. Returns `{ kind: "forbidden", reason: "non-asset-target", loc: prop.value.loc }`.
10. Returns `{ kind: "asset" }`.

<details>
<summary>Details & Provenance (`eslint.ts:L510-L531`, status: explained)</summary>

- Raw return type: `SubpathVerdict`
- Source span: `packages/vibestack/src/eslint.ts:510-531` (offsets `18951..20044`, hash `9b035e53b15e`)

</details>

### `isVendoredToolchain` (function)

- **Inputs:** `rootNode: JsonNode`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `rootNode.kind !== "object"`:
   1. Returns `false`.
2. Sets `name` to `undefined`.
3. Sets `hasSpecBin` to `false`.
4. **Loops (for-of)** over `const prop of rootNode.properties`:
   1. **If** `prop.key === "name" && prop.value.kind === "string"`:
      1. Mutates state: name = prop.value.value.
   2. **If** `prop.key === "bin" && prop.value.kind === "object"`:
      1. Mutates state: hasSpecBin = prop.value.properties.some((b) => b.key === "spec").
5. Returns `name === "vibestack" && hasSpecBin`.

<details>
<summary>Details & Provenance (`eslint.ts:L533-L544`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:533-544` (offsets `20046..20526`, hash `7b88f241670c`)

</details>

### `discoverWorkspace` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `WorkspaceIndex`

**Execution sequence:**
1. Stores as `globs`: Calls `parseWorkspaceGlobs(root)`.
2. Stores as `manifestFiles`: Calls `globs.include.map((pat) => `${pat}/package.json`)`.
3. Sets `manifestIgnores` to `["package.json", ...globs.exclude.flatMap((pat) => [`${pat}/package.json`, `${pat}/…`.
4. Sets `packages` to `new Map<PackageName, WorkspacePackage>()`.
5. **If** `manifestFiles.length === 0`:
   1. Returns `{ root, manifestFiles, manifestIgnores, packages }`.
6. Stores as `found`: Calls `globSync(manifestFiles, { cwd: root, exclude: [...DEFAULT_SCAN_EXCLUDES, ...manifestIgn…`.
7. **Loops (for-of)** over `const rel of found`:
   1. **If** `rel === "package.json"`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L562`).
   2. Stores as `dirRel`: Calls `rel.slice(0, -"/package.json".length)`.
   3. **If** `globs.exclude.some((pat) => matchesGlob(dirRel, pat))`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L564`).
   4. Sets `doc` to `undefined`.
   5. **Runs protected scope** with failure handling:
      1. Mutates state: doc = parseJsonDocument(readFileSync(join(root, rel), "utf8")).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue` (`eslint.ts:L570`).
   6. **If** `doc.root.kind !== "object"`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L572`).
   7. **If** `isVendoredToolchain(doc.root)`:
      1. Calls `manifestIgnores.push(rel)`.
      2. **[Opaque expression]** `continue` (`eslint.ts:L575`).
   8. Sets `pkgName` to `undefined`.
   9. Sets `exportsNode` to `undefined`.
   10. **Loops (for-of)** over `const prop of doc.root.properties`:
      1. **If** `prop.key === "name" && prop.value.kind === "string" && prop.value.value`:
         1. Mutates state: pkgName = prop.value.value as PackageName.
         **Otherwise:**
            1. **If** `prop.key === "exports"`:
               1. Mutates state: exportsNode = prop.value.
   11. **If** `!pkgName`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L587`).
   12. Sets `allowedAssets` to `new Set<Subpath>()`.
   13. Stores as `classified`: Calls `classifyExportsField(exportsNode)`.
   14. **If** `classified.kind === "subpath-map"`:
      1. **Loops (for-of)** over `const entry of classified.entries`:
         1. **If** `classifySubpathEntry(entry).kind === "asset"`:
            1. Calls `allowedAssets.add(entry.key as Subpath)`.
   15. Mutates state: Stores `pkgName` → `{ name: pkgName, manifestPath: rel as RelPath, …` in `packages`.
8. Returns `{ root, manifestFiles, manifestIgnores, packages }`.

<details>
<summary>Details & Provenance (`eslint.ts:L546-L606`, status: explained)</summary>

- Raw return type: `WorkspaceIndex`
- Source span: `packages/vibestack/src/eslint.ts:546-606` (offsets `20528..22547`, hash `0038d975ec63`)

</details>

### `extractStaticString` (function)

- **Inputs:** `node: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!node || typeof node !== "object"`:
   1. Returns `undefined`.
2. Sets `ast` to `node`.
3. **If** `ast.type === "Literal" && typeof ast.value === "string"`:
   1. Returns `ast.value`.
4. **If** `ast.type === "TemplateLiteral"`:
   1. Sets `expressions` to `ast.expressions`.
   2. Sets `quasis` to `ast.quasis`.
   3. **If** `expressions?.length === 0 && quasis?.length === 1`:
      1. Returns `quasis[0].value?.cooked ?? quasis[0].value?.raw`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L608-L620`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:608-620` (offsets `22549..23178`, hash `48f86dbc8aba`)

</details>

### `extractDynamicPrefix` (function)

- **Inputs:** `node: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!node || typeof node !== "object"`:
   1. Returns `undefined`.
2. Sets `ast` to `node`.
3. **If** `ast.type === "TemplateLiteral"`:
   1. Sets `quasis` to `ast.quasis`.
   2. **If** `quasis && quasis.length > 0`:
      1. Returns `quasis[0].value?.cooked ?? quasis[0].value?.raw`.
4. **If** `ast.type === "BinaryExpression" && ast.operator === "+"`:
   1. Returns `extractStaticString(ast.left) ?? extractDynamicPrefix(ast.left)`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L622-L633`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:622-633` (offsets `23180..23764`, hash `e8adc2d8319a`)

</details>

### `memberPropName` (function)

- **Inputs:** `node: AstNode`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!node.computed`:
   1. Sets `prop` to `node.property`.
   2. Returns `prop?.type === "Identifier" ? (prop.name as string) : undefined`.
2. Returns result of: Calls `extractStaticString(node.property)`.

<details>
<summary>Details & Provenance (`eslint.ts:L635-L641`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:635-641` (offsets `23766..24029`, hash `89570397f933`)

</details>

### `isModuleCall` (function)

- **Inputs:** `node: AstNode`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `node.optional`:
   1. Returns `false`.
2. Sets `callee` to `node.callee`.
3. **If** `!callee`:
   1. Returns `false`.
4. **If** `callee.type === "Identifier" && callee.name === "require"`:
   1. Returns `true`.
5. **If** `callee.type !== "MemberExpression" || callee.optional`:
   1. Returns `false`.
6. **If** `memberPropName(callee) !== "resolve"`:
   1. Returns `false`.
7. Sets `obj` to `callee.object`.
8. **If** `!obj`:
   1. Returns `false`.
9. **If** `obj.type === "Identifier" && obj.name === "require"`:
   1. Returns `true`.
10. **If** `obj.type === "MetaProperty"`:
   1. Sets `meta` to `obj.meta`.
   2. Sets `prop` to `obj.property`.
   3. Returns `meta?.name === "import" && prop?.name === "meta"`.
11. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L643-L659`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:643-659` (offsets `24031..24805`, hash `f02e6d699644`)

</details>

### `checkManifestExports` (function)

- **Inputs:** `rootNode: JsonNode`, `allowed: ReadonlySet<Subpath> | undefined`
- **Contract (declared/inferred):** Returns `{ readonly loc: SourceLoc; readonly message: string; }[]`

**Execution sequence:**
1. Sets `issues` to `[]`.
2. **If** `rootNode.kind !== "object"`:
   1. Returns `issues`.
3. Sets `exportNodes` to `[]`.
4. Sets `hasMainOrModule` to `false`.
5. **Loops (for-of)** over `const prop of rootNode.properties`:
   1. **If** `prop.key === "exports"`:
      1. Calls `exportNodes.push(prop.value)`.
      **Otherwise:**
         1. **If** `prop.key === "publishConfig" && prop.value.kind === "object"`:
            1. **Loops (for-of)** over `const pubProp of prop.value.properties`:
               1. **If** `pubProp.key === "exports"`:
                  1. Calls `exportNodes.push(pubProp.value)`.
            **Otherwise:**
               1. **If** `(prop.key === "main" || prop.key === "module") && prop.value.kind === "string" …`:
                  1. Mutates state: hasMainOrModule = true.
6. Sets `usedAllowed` to `new Set<Subpath>()`.
7. **Loops (for-of)** over `const exportNode of exportNodes`:
   1. Stores as `classified`: Calls `classifyExportsField(exportNode)`.
   2. **If** `classified.kind === "invalid"`:
      1. Calls `issues.push({ loc: classified.loc, message: 'Package "exports" must be a root entry str…`.
      2. **[Opaque expression]** `continue` (`eslint.ts:L684`).
   3. **If** `classified.kind !== "subpath-map"`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L686`).
   4. **If** `classified.entries.length === 0`:
      1. Calls `issues.push({ loc: classified.loc, message: 'Empty "exports" object: expose a root barr…`.
      2. **[Opaque expression]** `continue` (`eslint.ts:L689`).
   5. Sets `hasRootBarrel` to `false`.
   6. Sets `hasAnyCodeSubpath` to `false`.
   7. **Loops (for-of)** over `const entry of classified.entries`:
      1. Stores as `verdict`: Calls `classifySubpathEntry(entry)`.
      2. **If** `verdict.kind === "barrel"`:
         1. Mutates state: hasRootBarrel = true.
         **Otherwise:**
            1. **If** `verdict.kind === "forbidden"`:
               1. Mutates state: hasAnyCodeSubpath = true.
               2. **If** `allowed?.has(entry.key as Subpath)`:
                  1. Calls `usedAllowed.add(entry.key as Subpath)`.
                  **Otherwise:**
                     1. Sets `hint` to `verdict.reason === "non-asset-target" ? `Non-barrel export "${entry.key}" points to…`.
                     2. Calls `issues.push({ loc: verdict.loc, message: hint })`.
   8. **If** `!hasRootBarrel && !hasAnyCodeSubpath && hasMainOrModule`:
      1. Calls `issues.push({ loc: classified.loc, message: 'Package defines "main"/"module" alongside …`.
8. **Loops (for-of)** over `const entry of allowed ?? []`:
   1. **If** `!usedAllowed.has(entry)`:
      1. Calls `issues.push({ loc: rootNode.loc, message: `Stale allowExports entry "${entry}" is no lo…`.
9. Returns `issues`.

<details>
<summary>Details & Provenance (`eslint.ts:L661-L725`, status: explained)</summary>

- Raw return type: `{ readonly loc: SourceLoc; readonly message: string; }[]`
- Source span: `packages/vibestack/src/eslint.ts:661-725` (offsets `24807..27750`, hash `31e6e9508320`)

</details>

### `createExportsRule` (function)

- **Inputs:** `canonicalRoot: string`, `ratchet: ReadonlyMap<RelPath, ReadonlySet<Subpath>>`
- **Contract (declared/inferred):** Returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { Program(): void; }; }`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `create(context)`:
      1. **Implements service methods:**
         **Method** `Program()`:
            1. Sets `manifest` to `context.sourceCode.parserServices?.manifest`.
            2. **If** `!manifest`:
               1. Returns `void`.
            3. Sets `rel` to `ratchet.size > 0 ? relativePosixPath(canonicalRoot, context.cwd, context.filename) …`.
            4. Sets `allowed` to `rel ? ratchet.get(rel) : undefined`.
            5. **Loops (for-of)** over `const problem of checkManifestExports(manifest, allowed)`:
               1. Calls `context.report({ loc: problem.loc, message: problem.message })`.

<details>
<summary>Details & Provenance (`eslint.ts:L727-L744`, status: explained)</summary>

- Raw return type: `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { Program(): void; }; }`
- Source span: `packages/vibestack/src/eslint.ts:727-744` (offsets `27752..28464`, hash `aac2748bf7ae`)

</details>

### `createNoSubpathImportsRule` (function)

- **Inputs:** `index: WorkspaceIndex`, `ratchet: ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifi…`
- **Contract (declared/inferred):** Returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { ImportDeclaration: (node: AstNode) => void; ExportNamedDeclaration: (node: AstNode) => void; ExportA…`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `create(context)`:
      1. Sets `rel` to `ratchet.size > 0 ? relativePosixPath(index.root, context.cwd, context.filename) : u…`.
      2. Sets `allowed` to `rel ? ratchet.get(rel) : undefined`.
      3. Sets `usedAllowed` to `new Set<SubpathSpecifier>()`.
      4. Sets `checkStatic` to `(node: AstNode, rawSpecifier: string): void => { const parsed = parsePackageSpecifi…`.
      5. Sets `checkArgument` to `(argNode: unknown): void => { const staticSpec = extractStaticString(argNode) if (s…`.
      6. Sets `checkSource` to `(source: unknown): void => { const spec = extractStaticString(source) if (spec !== …`.
      7. **Implements service methods:**
         **Method** `ImportDeclaration(node)`:
            1. Returns result of: Calls `checkSource(node.source)`.
         **Method** `ExportNamedDeclaration(node)`:
            1. **If** `node.source`:
               1. Calls `checkSource(node.source)`.
         **Method** `ExportAllDeclaration(node)`:
            1. Returns result of: Calls `checkSource(node.source)`.
         **Method** `ImportExpression(node)`:
            1. Returns result of: Calls `checkArgument(node.source)`.
         **Method** `CallExpression(node)`:
            1. Sets `args` to `node.arguments`.
            2. **If** `args && args.length > 0 && isModuleCall(node)`:
               1. Calls `checkArgument(args[0])`.
         **Method** `TSExternalModuleReference(node)`:
            1. Returns result of: Calls `checkSource(node.expression)`.
         **Method** `TSImportType(node)`:
            1. Sets `arg` to `node.argument`.
            2. Calls `checkSource(node.source ?? arg?.literal ?? node.argument)`.
         **Method** `"Program:exit"(node)`:
            1. **Loops (for-of)** over `const entry of allowed ?? []`:
               1. **If** `!usedAllowed.has(entry)`:
                  1. Calls `context.report({ node, message: `Stale allowImports entry "${entry}" is no longer impor…`.

<details>
<summary>Details & Provenance (`eslint.ts:L746-L818`, status: explained)</summary>

- Raw return type: `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { ImportDeclaration: (node: AstNode) => void; ExportNamedDeclaration: (node: AstNode) => void; ExportA…`
- Source span: `packages/vibestack/src/eslint.ts:746-818` (offsets `28466..31845`, hash `5035aba0f349`)

</details>

### `createManifestParser` (function)

- **Contract (declared/inferred):** Returns `EslintParser`

**Execution sequence:**
1. Sets `parser` to `{ meta: { name: "vibestack/manifest-json", version: "1.0.0" }, parseForESLint(text:…`.
2. Calls `protectedParsers.add(parser)`.
3. Returns `parser`.

<details>
<summary>Details & Provenance (`eslint.ts:L820-L848`, status: explained)</summary>

- Raw return type: `EslintParser`
- Source span: `packages/vibestack/src/eslint.ts:820-848` (offsets `31847..32650`, hash `6b9124164f6c`)

</details>

### `findForbiddenInlineDisable` (function)

- **Inputs:** `comments: readonly EslintComment[]`
- **Contract (declared/inferred):** Returns `EslintComment | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const comment of comments`:
   1. Stores as `trimmed`: Calls `comment.value.trim()`.
   2. Stores as `disableMatch`: Calls `/^eslint-disable(?:-next-line|-line)?(?:\s+([\s\S]*))?$/.exec(trimmed)`.
   3. **If** `disableMatch`:
      1. Stores as `rest`: Calls `(disableMatch[1] ?? "").replace(/(?:^|\s+)--(?:[\s\S]*)$/, "").trim()`.
      2. **If** `!rest`:
         1. Returns `comment`.
      3. Stores as `rules`: Calls `rest.split(/[\s,]+/).filter(Boolean)`.
      4. **If** `rules.length === 0 || rules.some((rule) => rule.startsWith("barrel/"))`:
         1. Returns `comment`.
      5. **[Opaque expression]** `continue` (`eslint.ts:L859`).
   4. **If** `/^eslint\s+[\s\S]*$/i.test(trimmed) && /(?:^|[\s,{])["']?barrel\//.test(trimmed)`:
      1. Returns `comment`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L850-L866`, status: explained)</summary>

- Raw return type: `EslintComment | undefined`
- Source span: `packages/vibestack/src/eslint.ts:850-866` (offsets `32652..33389`, hash `f392c7acd1bf`)

</details>

### `assertNoForbiddenInlineDisable` (function)

- **Inputs:** `comments: readonly EslintComment[] | undefined`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `forbidden`: Calls `findForbiddenInlineDisable(comments ?? [])`.
2. **If** `forbidden`:
   1. **Throws** `Object.assign( new SyntaxError("Inline eslint-disable cannot suppress barrel/* …`.

<details>
<summary>Details & Provenance (`eslint.ts:L868-L876`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:868-876` (offsets `33391..33786`, hash `cf8b6bbedbe1`)

</details>

### `guardBarrelDisable` (function)

- **Inputs:** `parser: EslintParser`
- **Contract (declared/inferred):** Returns `EslintParser`

**Execution sequence:**
1. **If** `protectedParsers.has(parser)`:
   1. Returns `parser`.
2. Stores as `existing`: Calls `guardedParsers.get(parser)`.
3. **If** `existing`:
   1. Returns `existing`.
4. Sets `wrapped` to `{ meta: { name: `${parser.meta?.name ?? "parser"} with barrel/inline`, version: par…`.
5. Mutates state: Stores `parser` → `wrapped` in `guardedParsers`.
6. Calls `protectedParsers.add(wrapped)`.
7. Returns `wrapped`.

<details>
<summary>Details & Provenance (`eslint.ts:L878-L897`, status: explained)</summary>

- Raw return type: `EslintParser`
- Source span: `packages/vibestack/src/eslint.ts:878-897` (offsets `33788..34440`, hash `1148fef67eff`)

</details>

### `isGlobalIgnore` (function)

- **Inputs:** `entry: FlatConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Array.isArray(entry.ignores) && Object.keys(entry).every((key) => GLOBAL_IGNORE_KEYS.has(…`.

<details>
<summary>Details & Provenance (`eslint.ts:L899-L901`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:899-901` (offsets `34442..34601`, hash `b8d07aa3e65c`)

</details>

### `targetsPackageJson` (function)

- **Inputs:** `files: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `typeof files === "string"`:
   1. Returns result of: Calls `files.includes("package.json")`.
2. **If** `Array.isArray(files)`:
   1. Returns result of: Calls `files.some((item) => targetsPackageJson(item))`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L903-L907`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:903-907` (offsets `34603..34827`, hash `8465dce77c20`)

</details>

### `isEslintParser` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && "parseForESLint" in value && typeof value.…`.

<details>
<summary>Details & Provenance (`eslint.ts:L909-L911`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:909-911` (offsets `34829..35023`, hash `ce05a940d6e0`)

</details>

### `createDefaultJsGuardedParser` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `EslintParser | undefined`

**Execution sequence:**
1. Sets `espree` to `undefined`.
2. **Loops (for-of)** over `const anchor of [join(root, "package.json"), import.meta.url]`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `eslintPkg`: Calls `createRequire(anchor).resolve("eslint/package.json")`.
      2. Mutates state: espree = createRequire(eslintPkg)("espree") as typeof espree.
      3. **[Opaque expression]** `break` (`eslint.ts:L922`).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue` (`eslint.ts:L924`).
3. **If** `!espree`:
   1. Returns `undefined`.
4. Sets `parser` to `{ meta: { name: "espree with barrel/inline", version: espree.version ?? "1.0.0" }, …`.
5. Calls `protectedParsers.add(parser)`.
6. Returns `parser`.

<details>
<summary>Details & Provenance (`eslint.ts:L913-L947`, status: explained)</summary>

- Raw return type: `EslintParser | undefined`
- Source span: `packages/vibestack/src/eslint.ts:913-947` (offsets `35025..36271`, hash `d3e1ea7801f1`)

</details>

### `withWorkspaceBarrels` (exported function)

- **Inputs:** `config: readonly T[]`, `options: WorkspaceBarrelsOptions`
- **Contract (declared/inferred):** Returns `T[]`

**Execution sequence:**
1. Stores as `{ root, ratchet }`: Calls `parseOptions(options)`.
2. Stores as `workspace`: Calls `discoverWorkspace(root)`.
3. Stores as `manifestParser`: Calls `createManifestParser()`.
4. Sets `barrelPlugin` to `{ rules: { exports: createExportsRule(workspace.root, ratchet.exports), "no-subpath…`.
5. Stores as `transformed`: Calls `config.map((entry) => { if (isGlobalIgnore(entry)) return entry const next: FlatConfig …`.
6. Stores as `defaultJsParser`: Calls `createDefaultJsGuardedParser(root)`.
7. **If** `defaultJsParser`:
   1. Stores as `firstNonIgnore`: Calls `transformed.findIndex((entry) => !isGlobalIgnore(entry))`.
   2. Sets `defaultGuard` to `{ name: "vibestack/barrel-default-js-guard", files: ["**/*.{js,mjs,cjs,jsx}"], igno…`.
   3. **If** `firstNonIgnore < 0`:
      1. Calls `transformed.push(defaultGuard as unknown as T)`.
      **Otherwise:**
         1. Calls `transformed.splice(firstNonIgnore, 0, defaultGuard as unknown as T)`.
8. Sets `importsEntry` to `{ name: "vibestack/barrel-imports", files: ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vi…`.
9. Calls `transformed.push(importsEntry as unknown as T)`.
10. **If** `workspace.manifestFiles.length > 0`:
   1. Sets `exportsEntry` to `{ name: "vibestack/barrel-exports", files: [...workspace.manifestFiles], ignores: […`.
   2. Calls `transformed.push(exportsEntry as unknown as T)`.
11. Returns `transformed`.

<details>
<summary>Details & Provenance (`eslint.ts:L949-L1019`, status: explained)</summary>

- Raw return type: `T[]`
- Source span: `packages/vibestack/src/eslint.ts:949-1019` (offsets `36273..38754`, hash `d831bf9b543e`)

</details>

### `STACK_IMPORT_PATTERNS` (exported value)

- **Contract (declared/inferred):** Returns `{ regex: string; message: string; }[]`

**Execution sequence:**
1. Sets `STACK_IMPORT_PATTERNS` to `[ { regex: `^(?:@(?:${BANNED_SCOPES.join("|")})/|(?:${BANNED_PACKAGES.join("|")})(?…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1075-L1078`, status: explained)</summary>

- Raw return type: `{ regex: string; message: string; }[]`
- Source span: `packages/vibestack/src/eslint.ts:1075-1078` (offsets `40583..40906`, hash `0cf80cfa7592`)

</details>

### `escapeRegex` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

<details>
<summary>Details & Provenance (`eslint.ts:L1080`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:1080-1080` (offsets `40908..40983`, hash `74d796242f27`)

</details>

### `citedReFor` (function)

- **Inputs:** `specDir: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `citation` to ``${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}, "(?:[^"]|"(?=[^\\s"';),\`])[^"]*")+"``.
2. Returns `new RegExp(String.raw`^\s*${citation}(?:; ${citation})*\s*$`)`.

<details>
<summary>Details & Provenance (`eslint.ts:L1081-L1084`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/eslint.ts:1081-1084` (offsets `40984..41202`, hash `005dbee425f2`)

</details>

### `directivesFor` (function)

- **Inputs:** `specDir: string`
- **Contract (declared/inferred):** Returns `Record<string, RegExp[]>`

**Execution sequence:**
1. Stores as `cited`: Calls `citedReFor(specDir)`.
2. Returns `{ Line: [cited, SUPPRESSION_RE, /^@ (?:backend|requires|ensures|invariant|decreases|asser…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1090-L1097`, status: explained)</summary>

- Raw return type: `Record<string, RegExp[]>`
- Source span: `packages/vibestack/src/eslint.ts:1090-1097` (offsets `41732..42161`, hash `70b3ce67aaa8`)

</details>

### `createGuardedParser` (function)

- **Inputs:** `parser: EslintParser`
- **Contract (declared/inferred):** Returns `EslintParser`

**Execution sequence:**
1. Sets `wrapped` to `{ meta: { name: `${parser.meta?.name ?? "parser"} with code/inline`, version: parse…`.
2. Calls `protectedParsers.add(wrapped)`.
3. Returns `wrapped`.

<details>
<summary>Details & Provenance (`eslint.ts:L1100-L1118`, status: explained)</summary>

- Raw return type: `EslintParser`
- Source span: `packages/vibestack/src/eslint.ts:1100-1118` (offsets `42248..43210`, hash `87bdf6ff283e`)

</details>

### `unwrapped` (function)

- **Author intent (jsdoc):** An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.
- **Inputs:** `n: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `/^TS(?:As|Satisfies|NonNull)Expression$/.test(n?.type ?? "") ? unwrapped(n.expression) : n`.

<details>
<summary>Details & Provenance (`eslint.ts:L1123`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1123-1123` (offsets `43642..43767`, hash `4b1cfaf22c24`)

</details>

### `definitionOf` (function)

- **Author intent (jsdoc):** The one definition of the name an identifier reads, if it has exactly one.
- **Inputs:** `n: any`, `sourceCode: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `defs` to `variableOf(sourceCode, n)?.defs`.
2. Returns `defs?.length === 1 ? defs[0] : undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L1125-L1128`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1125-1128` (offsets `43850..44005`, hash `65aab870f76a`)

</details>

### `mutates` (function)

- **Author intent (jsdoc):** Whether a read of a name changes what it holds: an element or property assigned, updated or deleted, or a method that changes an array.
- **Inputs:** `ref: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `member` to `ref.identifier.parent`.
2. **If** `member?.type !== "MemberExpression" || member.object !== ref.identifier`:
   1. Returns `false`.
3. Sets `up` to `member.parent`.
4. Returns `(up?.type === "AssignmentExpression" && up.left === member) || up?.type === "UpdateExpres…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1132-L1138`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1132-1138` (offsets `44289..44785`, hash `94814f194eb4`)

</details>

### `constValue` (function)

- **Author intent (jsdoc):** What a `const` named by an identifier holds, followed through other such names, unless the code changes it after; any other expression is itself.
- **Inputs:** `n: any`, `sourceCode: any`, `depth: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `variable` to `n?.type === "Identifier" && depth < 4 ? variableOf(sourceCode, n) : undefined`.
2. Sets `def` to `variable?.defs.length === 1 ? variable.defs[0] : undefined`.
3. Returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1140-L1144`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1140-1144` (offsets `44939..45401`, hash `af652d59e2ab`)

</details>

### `annotationOf` (function)

- **Author intent (jsdoc):** A type written for a name: its own annotation, or, for a name taken out of an annotated object pattern, `{ limit }: { limit: number }`, that property's.
- **Inputs:** `name: any`, `sourceCode: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `name?.typeAnnotation`:
   1. Returns `name.typeAnnotation.typeAnnotation`.
2. Sets `property` to `name?.parent?.type === "AssignmentPattern" && name.parent.left === name ? name.pare…`.
3. Sets `pattern` to `property?.type === "Property" && !property.computed ? property.parent : undefined`.
4. Returns `pattern?.type === "ObjectPattern" ? memberAnnotation(pattern.typeAnnotation?.typeAnnotati…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1146-L1151`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1146-1151` (offsets `45562..46089`, hash `6fb8c08db8c7`)

</details>

### `memberAnnotation` (function)

- **Author intent (jsdoc):** The type a type gives a property: a member of an object type, or of a type alias or interface the file declares where the reference can see it, in a module or namespace too, its merged declarations together.
- **Inputs:** `type: any`, `key: string | undefined`, `sourceCode: any`, `depth: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!type || key === undefined || depth > 4`:
   1. Returns `undefined`.
2. **If** `type.type === "TSTypeReference" && type.typeName?.type === "Identifier"`:
   1. Stores as `scoped`: Calls `(variableOf(sourceCode, type.typeName)?.defs ?? []).map((def: any) => def.node)`.
   2. Stores as `declared`: Calls `(scoped.length ? scoped : sourceCode.ast.body.map((s: any) => s.type === "ExportNamedDe…`.
   3. Stores as `alias`: Calls `declared.find((s: any) => s.type === "TSTypeAliasDeclaration")`.
   4. Returns `alias ? memberAnnotation(alias.typeAnnotation, key, sourceCode, depth + 1) : declared.len…`.
3. Sets `member` to `type.type === "TSTypeLiteral" ? type.members.find((m: any) => m.type === "TSPropert…`.
4. Returns `member?.typeAnnotation?.typeAnnotation`.

<details>
<summary>Details & Provenance (`eslint.ts:L1153-L1165`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1153-1165` (offsets `46305..47496`, hash `ec79a49951d5`)

</details>

### `writtenType` (function)

- **Author intent (jsdoc):** The type written for what an expression reads: a name's annotation, or a property of an annotated object, `opts.limit`.
- **Inputs:** `n: any`, `sourceCode: any`, `depth: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `depth > 4`:
   1. Returns `undefined`.
2. **If** `n?.type === "Identifier"`:
   1. Stores as `def`: Calls `definitionOf(n, sourceCode)`. *(callee intent: The one definition of the name an identifier reads, if it has exactly one.)*
   2. Returns `def?.type === "Variable" || def?.type === "Parameter" ? annotationOf(def.name, sourceCode…`.
3. Returns `n?.type === "MemberExpression" && !n.computed ? memberAnnotation(writtenType(unwrapped(n.…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1167-L1174`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1167-1174` (offsets `47624..48095`, hash `1b5f8d2793eb`)

</details>

### `numberType` (function)

- **Author intent (jsdoc):** A type annotation of a number: `number`, `bigint`, a number literal, or a union of these with null or undefined.
- **Inputs:** `type: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/^TS(?:Number|BigInt)Keyword$/.test(type?.type ?? "") || (type?.type === "TSLiteralType" …`.

<details>
<summary>Details & Provenance (`eslint.ts:L1176-L1178`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1176-1178` (offsets `48216..48555`, hash `2c00fe0cbfa0`)

</details>

### `numberBySyntax` (function)

- **Author intent (jsdoc):** Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these.
- **Inputs:** `v: any`, `sourceCode: any`, `depth: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `n`: Calls `unwrapped(v)`. *(callee intent: An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.)*
2. **If** `depth > 4 || !n`:
   1. Returns `false`.
3. **If** `n.type === "Literal"`:
   1. Returns `typeof n.value === "number" || typeof n.value === "bigint"`.
4. **If** `n.type === "UnaryExpression"`:
   1. Returns result of: Calls `/^[-+~]$/.test(n.operator)`.
5. **If** `n.type === "UpdateExpression"`:
   1. Returns `true`.
6. **If** `n.type === "BinaryExpression"`:
   1. Returns `n.operator !== "+" ? /^(?:[-*/%&|^]|\*\*|<<|>>>?)$/.test(n.operator) : numberBySyntax(n.l…`.
7. **If** `n.type === "ChainExpression"`:
   1. Returns result of: Calls `numberBySyntax(n.expression, sourceCode, depth + 1)`. *(callee intent: Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these.)*
8. **If** `n.type === "LogicalExpression"`:
   1. Returns `numberBySyntax(n.right, sourceCode, depth + 1) && (n.operator === "&&" || numberBySyntax(…`.
9. **If** `n.type === "MemberExpression"`:
   1. Returns `(!n.computed && n.property?.name === "length") || numberType(writtenType(n, sourceCode))`.
10. **If** `n.type === "CallExpression"`:
   1. Sets `callee` to `n.callee`.
   2. Returns `(callee?.type === "Identifier" && /^(?:Number|parseInt|parseFloat)$/.test(callee.name)) |…`.
11. **If** `n.type !== "Identifier"`:
   1. Returns `false`.
12. Stores as `def`: Calls `definitionOf(n, sourceCode)`. *(callee intent: The one definition of the name an identifier reads, if it has exactly one.)*
13. **If** `def?.type !== "Variable" && def?.type !== "Parameter"`:
   1. Returns `false`.
14. Returns `numberType(annotationOf(def.name, sourceCode)) || (def.type === "Variable" && def.parent?…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1180-L1200`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1180-1200` (offsets `48869..50618`, hash `4b1702365529`)

</details>

### `driverQuoted` (function)

- **Author intent (jsdoc):** A value a driver quotes for SQL, `conn.escape(id)` or `client.escapeLiteral(id)`; an `escape` of anything else, such as an HTML or URL escape, quotes nothing.
- **Inputs:** `v: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `callee` to `v?.type === "CallExpression" ? v.callee : undefined`.
2. Sets `receiver` to `callee?.type === "MemberExpression" && !callee.computed && QUOTES.test(callee.prope…`.
3. Returns result of: Calls `DRIVER.test(receiver?.type === "Identifier" ? receiver.name : receiver?.type === "Membe…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1206-L1210`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1206-1210` (offsets `51267..51697`, hash `040b27dc6b22`)

</details>

### `importedModule` (function)

- **Author intent (jsdoc):** The file and text of the module a relative import names, tried as written and with the extensions a project's sources take.
- **Inputs:** `from: string`, `source: string`
- **Contract (declared/inferred):** Returns `{ file: string; text: string; } | undefined`

**Execution sequence:**
1. Stores as `base`: Resolves absolute path from `dirname(from)`.
2. **If** `moduleCache.has(base)`:
   1. Returns result of: Calls `moduleCache.get(base)`.
3. Sets `found` to `undefined`.
4. **Loops (for-of)** over `const candidate of [base, ...[".vibe", ".ts", ".vibex", ".tsx", ".mt…`:
   1. **Runs protected scope** with failure handling:
      1. **If** `statSync(candidate).isFile()`:
         1. Mutates state: found = { file: candidate, text: readFileSync(candidate, "utf8") }.
         2. **[Opaque expression]** `break` (`eslint.ts:L1218`).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue` (`eslint.ts:L1218`).
5. **If** `moduleCache.size > 1000`:
   1. Calls `moduleCache.clear()`.
6. Mutates state: Stores `base` → `found` in `moduleCache`.
7. Returns `found`.

<details>
<summary>Details & Provenance (`eslint.ts:L1213-L1223`, status: explained)</summary>

- Raw return type: `{ file: string; text: string; } | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1213-1223` (offsets `51911..52605`, hash `9bfdd4700f4f`)

</details>

### `importedLiteral` (function)

- **Author intent (jsdoc):** Whether a name is imported from a module of the project's own that exports it as a `const` given a string with nothing spliced in, which a file linted without types cannot see: `T` of `import { T } from "./x.vibe"`, or `X.T` of `import * as X`.
- **Inputs:** `v: any`, `context: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `named` to `v?.type === "Identifier" ? definitionOf(v, context.sourceCode) : undefined`.
2. Sets `space` to `v?.type === "MemberExpression" && v.object?.type === "Identifier" ? definitionOf(v.…`.
3. Sets `property` to `v?.computed ? (typeof v.property?.value === "string" ? v.property.value : undefined…`.
4. Sets `[def, name]` to `named?.type === "ImportBinding" && named.node?.type === "ImportSpecifier" ? [named,…`.
5. Sets `source` to `def?.parent?.source?.value`.
6. **If** `typeof source !== "string" || !/^\.\.?\//.test(source) || typeof name !== "stri…`:
   1. Returns `false`.
7. Returns result of: Calls `exportsLiteral(importedModule(context.filename, source), name, 0)`. *(callee intent: Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.)*

<details>
<summary>Details & Provenance (`eslint.ts:L1230-L1239`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1230-1239` (offsets `53053..54014`, hash `e3bff4b7a15b`)

</details>

### `exportsLiteral` (function)

- **Author intent (jsdoc):** Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.
- **Inputs:** `module: { file: string; text: string } | undefined`, `name: string`, `depth: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!module || depth > 3`:
   1. Returns `false`.
2. Stores as `escaped`: Calls `name.replaceAll("$", "\\$")`.
3. **If** `new RegExp(`^export\\s+const\\s+${escaped}\\s*(?::\\s*string\\s*)?=\\s*(?:"(?:[…`:
   1. Returns `true`.
4. **Loops (for-of)** over `const [, list = "", source = ""] of module.text.matchAll(/^export\s*\{([^}]*)\}\s*fro…`:
   1. Sets `original` to `list.split(",").map((entry) => /^\s*(type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.ex…`.
   2. **If** `original`:
      1. Returns result of: Calls `exportsLiteral(importedModule(module.file, source), original, depth + 1)`. *(callee intent: Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.)*
5. **If** `new RegExp(`^export\\b[^\\n]*\\b${escaped}\\b`, "m").test(module.text)`:
   1. Returns `false`.
6. Returns result of: Calls `[...module.text.matchAll(/^export\s*\*\s*from\s*["'](\.\.?\/[^"']+)["']/gm)].some(([, s…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1241-L1251`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1241-1251` (offsets `54189..55305`, hash `d07fe145773b`)

</details>

### `importQuoted` (function)

- **Author intent (jsdoc):** A value quoted by a quoting function imported from a driver's module under any local name; an `escape` from anywhere else quotes nothing.
- **Inputs:** `v: any`, `sourceCode: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `callee`: Calls `unwrapped(v?.type === "CallExpression" ? v.callee : undefined)`. *(callee intent: An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.)*
2. Sets `def` to `callee?.type === "Identifier" ? definitionOf(callee, sourceCode) : undefined`.
3. Returns `def?.type === "ImportBinding" && def.node?.type === "ImportSpecifier" && DRIVER_MODULE.te…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1255-L1260`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1255-1260` (offsets `55657..56102`, hash `19aac420e23f`)

</details>

### `sqlFile` (function)

- **Author intent (jsdoc):** What the SQL check knows of the file a rule is linting.
- **Inputs:** `context: any`
- **Contract (declared/inferred):** Returns `SqlFile`

**Execution sequence:**
1. Sets `sourceCode` to `context.sourceCode`.
2. Sets `services` to `sourceCode.parserServices`.
3. Stores as `checker`: Calls `services?.program?.getTypeChecker()`.
4. Sets `map` to `services?.esTreeNodeToTSNodeMap`.
5. Sets `typeOf` to `(v: any) => checker && map?.has(v) ? checker.getTypeAtLocation(map.get(v)) : undefi…`.
6. Sets `scalars` to `checker ? [checker.getNumberType(), checker.getBigIntType(), checker.getBooleanType…`.
7. Sets `file` to `{ typed: Boolean(checker && map), resolve: (v) => constValue(v, sourceCode), quoted…`.
8. Returns `file`.

<details>
<summary>Details & Provenance (`eslint.ts:L1262-L1290`, status: explained)</summary>

- Raw return type: `SqlFile`
- Source span: `packages/vibestack/src/eslint.ts:1262-1290` (offsets `56166..57884`, hash `4fdf537c00d5`)

</details>

### `fromIndex` (function)

- **Author intent (jsdoc):** Whether an expression is a number: one made from the item's index, `i` or `i + 1`, or one the type checker calls a number, `offset + i`.
- **Inputs:** `v: any`, `index: string | undefined`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `(v?.type === "Literal" && typeof v.value === "number") || (v?.type === "Identifier" && in…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1292-L1295`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1292-1295` (offsets `58029..58397`, hash `154e36600863`)

</details>

### `numbered` (function)

- **Author intent (jsdoc):** A numbered placeholder's template: `` `?${i + 1}` `` or `` `$${i + 1}` ``, optionally cast, `` `$${i + 1}::uuid` ``, with the comma that parts it from the next before or after it, `` `, $${i + 3}` ``.
- **Inputs:** `v: any`, `index: string | undefined`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `first` to `v.quasis[0]?.value.cooked ?? ""`.
2. Sets `last` to `v.quasis.at(-1)?.value.cooked ?? ""`.
3. **If** `v.expressions.length === 0`:
   1. Returns result of: Calls `LONE.test(first)`.
4. Stores as `lead`: Calls `/^(\s*,\s*)?[?$]$/.exec(first)`.
5. Stores as `tail`: Calls `/^(?:::[A-Za-z_]\w*(?:\[\])?)?(\s*,\s*)?$/.exec(last)`.
6. Returns `Boolean(lead && tail && !(lead[1] && tail[1])) && v.quasis.slice(1, -1).every((quasi: any…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1301-L1306`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1301-1306` (offsets `58863..59396`, hash `875e7dfad922`)

</details>

### `question` (function)

- **Author intent (jsdoc):** A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.
- **Inputs:** `v: any`, `index: string | undefined`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `(v?.type === "Literal" && typeof v.value === "string" && LONE.test(v.value)) || (v?.type …`.

<details>
<summary>Details & Provenance (`eslint.ts:L1308-L1311`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1308-1311` (offsets `59641..60207`, hash `d28e4148756e`)

</details>

### `returned` (function)

- **Author intent (jsdoc):** What a function returns: its body, or the argument of its one return statement.
- **Inputs:** `made: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `!/^(?:Arrow)?Function(?:Expression)?$/.test(made?.type ?? "") || made.body === undefined …`.

<details>
<summary>Details & Provenance (`eslint.ts:L1313-L1315`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1313-1315` (offsets `60295..60605`, hash `451f1b36c26d`)

</details>

### `makesQuestion` (function)

- **Author intent (jsdoc):** A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else.
- **Inputs:** `made: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `param` to `made?.params?.[1]`.
2. Sets `counts` to `param?.type === "Identifier" && (file.typed ? file.numeric(param) : /^(?:TSNumberKe…`.
3. Returns result of: Calls `question(returned(made), counts ? param.name : undefined, file)`. *(callee intent: A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.)*

<details>
<summary>Details & Provenance (`eslint.ts:L1317-L1321`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1317-1321` (offsets `60814..61142`, hash `b4a6ef5cbf73`)

</details>

### `literalSeparator` (function)

- **Author intent (jsdoc):** A separator that adds no SQL of its own: none, a string, or a template with no values.
- **Inputs:** `n: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `n === undefined || (n.type === "Literal" && typeof n.value === "string") || (n.type === "…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1323`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1323-1323` (offsets `61237..61410`, hash `e61fb22d172e`)

</details>

### `methodOf` (function)

- **Author intent (jsdoc):** The method a call makes on an object, `slice` in `marks.slice(1)`.
- **Inputs:** `n: any`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `n?.type === "CallExpression" && n.callee?.type === "MemberExpression" && !n.callee.comput…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1327`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1327-1327` (offsets `61630..61808`, hash `0f79636aeb86`)

</details>

### `placeholders` (function)

- **Author intent (jsdoc):** A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one.
- **Inputs:** `v: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `n`: Calls `file.resolve(v)`. *(callee intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.)*
2. Stores as `method`: Calls `methodOf(n)`. *(callee intent: The method a call makes on an object, `slice` in `marks.slice(1)`.)*
3. **If** `method !== undefined && /^(?:slice|substring|substr)$/.test(method)`:
   1. Returns result of: Calls `placeholders(n.callee.object, file)`. *(callee intent: A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one.)*
4. **If** `method === "repeat"`:
   1. Stores as `unit`: Calls `file.resolve(n.callee.object)`. *(callee intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.)*
   2. Returns `unit?.type === "Literal" && typeof unit.value === "string" && REPEATED.test(unit.value)`.
5. **If** `method !== "join" || n.arguments.length > 1 || !literalSeparator(file.resolve(n…`:
   1. Returns `false`.
6. Stores as `list`: Calls `file.resolve(n.callee.object)`. *(callee intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.)*
7. **If** `list?.type === "ArrayExpression"`:
   1. Returns `list.elements.length > 0 && list.elements.every((element: any) => question(element, undef…`.
8. **If** `list?.type !== "CallExpression"`:
   1. Returns `false`.
9. Sets `[first, second]` to `list.arguments ?? []`.
10. Stores as `made`: Calls `methodOf(list)`. *(callee intent: The method a call makes on an object, `slice` in `marks.slice(1)`.)*
11. **If** `made === "fill"`:
   1. Returns result of: Calls `question(first, undefined, file)`. *(callee intent: A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.)*
12. **If** `made === "from" && list.callee.object?.name === "Array"`:
   1. Returns result of: Calls `makesQuestion(second, file)`. *(callee intent: A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else.)*
13. Returns `made === "map" && makesQuestion(first, file)`.

<details>
<summary>Details & Provenance (`eslint.ts:L1329-L1346`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1329-1346` (offsets `62052..63119`, hash `5b11510e9d52`)

</details>

### `placeholderLike` (function)

- **Author intent (jsdoc):** An expression that starts a placeholder, `"?"`, `` `$${…}` `` or `"?" + …`, whatever numbers it.
- **Inputs:** `v: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `(v?.type === "Literal" && (v.value === "?" || v.value === "$")) || (v?.type === "Template…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1348-L1350`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1348-1350` (offsets `63224..63518`, hash `1c4c28e478b7`)

</details>

### `listFault` (function)

- **Author intent (jsdoc):** What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them.
- **Inputs:** `v: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `n`: Calls `file.resolve(v)`. *(callee intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.)*
2. **If** `methodOf(n) !== "join"`:
   1. Returns `undefined`.
3. Stores as `list`: Calls `file.resolve(n.callee.object)`. *(callee intent: What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.)*
4. Stores as `made`: Calls `methodOf(list)`. *(callee intent: The method a call makes on an object, `slice` in `marks.slice(1)`.)*
5. Sets `items` to `list?.type === "ArrayExpression" ? list.elements : made === "fill" ? [list.argument…`.
6. **If** `!items.length || !items.every(placeholderLike)`:
   1. Returns `undefined`.
7. **If** `n.arguments.length > 1 || !literalSeparator(file.resolve(n.arguments[0]))`:
   1. Returns `"join the placeholders with a literal separator, such as \",\""`.
8. Returns `file.typed ? "number the placeholders from the index or a number" : "number the placehold…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1352-L1362`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1352-1362` (offsets `63639..64461`, hash `9fee9aff5df4`)

</details>

### `sqlParts` (function)

- **Author intent (jsdoc):** The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds.
- **Inputs:** `node: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `{ sql: string; parts: { sql: string; value: any; }[]; } | undefined`

**Execution sequence:**
1. **If** `node?.type !== "TemplateLiteral" && (node?.type !== "BinaryExpression" || node.…`:
   1. Returns `undefined`.
2. Sets `parts` to `[]`.
3. Sets `sql` to `""`.
4. Sets `walk` to `(n: any, depth: number): void => { const held = depth < 4 ? file.resolve(n) : n if …`.
5. Calls `walk(node, 0)`.
6. Returns `{ sql, parts }`.

<details>
<summary>Details & Provenance (`eslint.ts:L1366-L1380`, status: explained)</summary>

- Raw return type: `{ sql: string; parts: { sql: string; value: any; }[]; } | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1366-1380` (offsets `64746..65860`, hash `03c8faf04f20`)

</details>

### `valueParen` (function)

- **Author intent (jsdoc):** Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position.
- **Inputs:** `before: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `/(?:\bVALUES|\bIN|\)\s*,)\s*$/i.test(before) || VALUE_POSITION.test(before)`:
   1. Returns `true`.
2. Stores as `call`: Calls `/([A-Za-z_]\w*)\s*$/.exec(before)`.
3. **If** `call && NAMES_BEFORE.test(call[1]!)`:
   1. Returns `false`.
4. Sets `outer` to `call ? before.slice(0, call.index) : before`.
5. Returns `VALUE_POSITION.test(outer) || (/\(\s*$/.test(outer) && valueParen(outer.replace(/\(\s*$/,…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1390-L1396`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1390-1396` (offsets `67210..67648`, hash `4d635e021bc7`)

</details>

### `flat` (function)

- **Author intent (jsdoc):** Text with what sits in nested parentheses taken out.
- **Inputs:** `sql: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `sql`.
2. **Loops (for)** over `let inner = out.replace(/\([^…; inner !== out; inner = out.replace(/\([^()]*…`:
   1. Mutates state: out = inner.
3. Returns `out`.

<details>
<summary>Details & Provenance (`eslint.ts:L1398-L1402`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:1398-1402` (offsets `67709..67897`, hash `d2a9671b8ee9`)

</details>

### `inValueList` (function)

- **Author intent (jsdoc):** Whether a value after a comma is data: a later argument of a function that takes data there, a row that already binds a placeholder, or inside parentheses that hold data, not a select, order or column list.
- **Inputs:** `sql: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!/,\s*$/.test(sql)`:
   1. Returns `false`.
2. **Loops (for)** over `let i = sql.length - 1, depth…; i >= 0; i--`:
   1. **If** `sql[i] === ")"`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `sql[i] === "(" && depth-- === 0`:
            1. Stores as `head`: Calls `sql.slice(0, i)`.
            2. **If** `/^\s*SELECT\b/i.test(sql.slice(i + 1))`:
               1. Returns `false`.
            3. **If** `DATA_ARGS.test(/([A-Za-z_]\w*)\s*$/.exec(head)?.[1] ?? "")`:
               1. Returns `true`.
            4. **If** `/(?:^|[(,]|\b(?:WHERE|AND|OR|NOT|WHEN|THEN|ELSE|HAVING))\s*$/i.test(head) && BO…`:
               1. Returns `true`.
            5. Returns result of: Calls `valueParen(head)`. *(callee intent: Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position.)*
3. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L1404-L1417`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1404-1417` (offsets `68112..68707`, hash `53eed2b912d0`)

</details>

### `openQuote` (function)

- **Author intent (jsdoc):** The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped.
- **Inputs:** `sql: string`
- **Contract (declared/inferred):** Returns `{ quote: string; at: number; } | undefined`

**Execution sequence:**
1. Sets `quote` to `""`.
2. Sets `at` to `-1`.
3. **Loops (for)** over `let i = 0; i < sql.length; i++`:
   1. Sets `c` to `sql[i]`.
   2. **If** `quote`:
      1. **If** `c === quote`:
         1. Mutates state: quote = "".
      **Otherwise:**
         1. **If** `c === "'" || c === "\""`:
            1. Mutates state: quote = c.
            2. Mutates state: at = i.
            **Otherwise:**
               1. **If** `sql.startsWith("--", i) || sql.startsWith("/*", i)`:
                  1. Stores as `end`: Calls `sql.indexOf(c === "-" ? "\n" : "*/", i + 2)`.
                  2. **If** `end < 0`:
                     1. Returns `undefined`.
                  3. Mutates state: i = end + (c === "-" ? 0 : 1).
4. Returns `quote ? { quote, at } : undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L1419-L1436`, status: explained)</summary>

- Raw return type: `{ quote: string; at: number; } | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1419-1436` (offsets `68827..69379`, hash `559e32b17974`)

</details>

### `dataAt` (function)

- **Author intent (jsdoc):** Whether a value lands as data, after the SQL written before it: anywhere in a quoted string; a value right after another, or after the `?` or `$` of a placeholder its type checker cannot number, lands where that one does, one written onto other text where that text does, and one in `"…"` where the quotes do.
- **Inputs:** `before: string`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `open`: Calls `openQuote(before)`. *(callee intent: The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped.)*
2. **If** `open?.quote === "'"`:
   1. Returns `true`.
3. Sets `head` to `open ? before.slice(0, open.at) : before`.
4. Stores as `sql`: Calls `head.replace(file.typed ? /(?:\uE000|[?$])+$/ : /\uE000+$/, "").replace(GLUED, "").repl…`.
5. Returns `VALUE_POSITION.test(sql) || inValueList(sql) || (/\(\s*$/.test(sql) && valueParen(sql.rep…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1440-L1446`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1440-1446` (offsets `69829..70294`, hash `a6bad91d26a5`)

</details>

### `startsStatement` (function)

- **Author intent (jsdoc):** Whether SQL text starts a statement, its first keyword written in one case: `SELECT` or `select`, not the `Select` of a sentence.
- **Inputs:** `sql: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `text`: Calls `sql.replace(LEADING, "")`.
2. Sets `word` to `/^\(?\s*([A-Za-z]+)/.exec(text)?.[1] ?? ""`.
3. Returns `(word === word.toUpperCase() || word === word.toLowerCase()) && STATEMENT.test(text)`.

<details>
<summary>Details & Provenance (`eslint.ts:L1454-L1458`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1454-1458` (offsets `71937..72182`, hash `86dc03629cbd`)

</details>

### `safeAt` (function)

- **Author intent (jsdoc):** Whether a value spliced after the SQL written before it is safe there: fixed by the code, or quoted by a driver where it adds the quotes itself.
- **Inputs:** `before: string`, `value: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `file.fixed(value) || (file.quoted(value) && !openQuote(before))`.

<details>
<summary>Details & Provenance (`eslint.ts:L1460`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1460-1460` (offsets `72335..72469`, hash `551bf6c74520`)

</details>

### `sqlAdvice` (function)

- **Author intent (jsdoc):** What to write instead of a value spliced into SQL, after the SQL written before it.
- **Inputs:** `before: string`, `value: any`, `file: SqlFile`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `said` to `"SQL built by interpolation runs what the value says"`.
2. Stores as `list`: Calls `listFault(value, file)`. *(callee intent: What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them.)*
3. **If** `list`:
   1. Returns ``${said}: ${list}.``.
4. Stores as `statement`: Calls `before.slice(before.lastIndexOf(";") + 1).replace(LEADING, "").replace(/^\(\s*/, "")`.
5. **If** `/^SET\s+(?:\w+\s+)?@/i.test(statement)`:
   1. Returns ``${said}: MySQL's SET takes ? bindings, so write SET @name = ? and pass the value as a bi…`.
6. **If** `/^SET\b/i.test(statement)`:
   1. Returns ``${said}: in Postgres SET takes no bindings, so run select set_config('name', $1, true) w…`.
7. **If** `/^PRAGMA\b/i.test(statement)`:
   1. Returns ``${said}, and PRAGMA takes no bindings: splice a number or a value from a fixed list of l…`.
8. **If** `UNBOUND.test(statement)`:
   1. Returns ``${said}, and this statement takes no bindings: quote the value with the driver's escapeL…`.
9. Returns ``${said}: write placeholders (? or $1) and pass the values as bindings.``.

<details>
<summary>Details & Provenance (`eslint.ts:L1464-L1474`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:1464-1474` (offsets `72727..74008`, hash `0bae45147af6`)

</details>

### `sqlCheck` (function)

- **Author intent (jsdoc):** Reports, for a call that runs SQL text, the first value spliced into it where it lands as data: `prepare`, `exec` on a database, or a driver's query, run or unsafe given text that starts a statement.
- **Inputs:** `context: any`
- **Contract (declared/inferred):** Returns `(node: any, first: any) => void`

**Execution sequence:**
1. Stores as `file`: Calls `sqlFile(context)`. *(callee intent: What the SQL check knows of the file a rule is linting.)*
2. Sets `reported` to `new WeakSet<object>()`.
3. Sets `callee` to `node.callee`.
4. Sets `method` to `callee.property?.name`.
5. Sets `receiver` to `callee.object?.type === "Identifier" ? callee.object.name : callee.object?.property…`.
6. Stores as `parsed`: Calls `sqlParts(file.resolve(first), file)`. *(callee intent: The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds.)*
7. **If** `!parsed || !(method === "prepare" || (method === "exec" && /sql|db|database/i.t…`:
   1. Returns `void`.
8. Stores as `injected`: Calls `parsed.parts.find(({ sql, value }) => !safeAt(sql, value, file) && dataAt(sql, file) &&…`.
9. **If** `!injected || reported.has(injected.value)`:
   1. Returns `void`.
10. Calls `reported.add(injected.value)`.
11. Calls `context.report({ node: injected.value, message: sqlAdvice(injected.sql, injected.value,…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1476-L1490`, status: explained)</summary>

- Raw return type: `(node: any, first: any) => void`
- Source span: `packages/vibestack/src/eslint.ts:1476-1490` (offsets `74216..75117`, hash `9d28c1d08d09`)

</details>

### `unwrap` (function)

- **Author intent (jsdoc):** An expression without the type-only wrappers around it.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `SEE_THROUGH.test(node?.type ?? "") ? unwrap(node.expression) : node`.

<details>
<summary>Details & Provenance (`eslint.ts:L1499`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1499-1499` (offsets `75815..75917`, hash `0c37730abd79`)

</details>

### `calleeName` (function)

- **Author intent (jsdoc):** The name a call is made by: `f` in `f()` and `x.f()`.
- **Inputs:** `callee: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `(callee?.type === "MemberExpression" ? (callee.computed ? undefined : callee.property?.na…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1501`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:1501-1501` (offsets `75979..76137`, hash `d30bef325c3e`)

</details>

### `callsOn` (function)

- **Author intent (jsdoc):** Whether `up` calls method `names` on `e`: `e.then(…)` for /^then$/.
- **Inputs:** `up: any`, `e: any`, `names: RegExp`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `up?.type === "MemberExpression" && up.object === e && !up.computed && names.test(up.prope…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1503-L1504`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1503-1504` (offsets `76213..76448`, hash `1421d1698e40`)

</details>

### `named` (function)

- **Author intent (jsdoc):** A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through.
- **Inputs:** `node: any`, `names: RegExp`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `at`: Calls `unwrap(node)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. Stores as `object`: Calls `unwrap(at?.object)`. *(callee intent: An expression without the type-only wrappers around it.)*
3. Returns `at?.type === "Identifier" ? names.test(at.name) : at?.type === "MemberExpression" && !at.…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1506-L1511`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1506-1511` (offsets `76564..76911`, hash `ab07aae1f39c`)

</details>

### `variableAt` (function)

- **Author intent (jsdoc):** The variable a name refers to where it stands, or undefined for a global that no file declares.
- **Inputs:** `sourceCode: any`, `id: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Loops (for)** over `let scope = sourceCode.getSco…; scope; scope = scope.upper`:
   1. Stores as `variable`: Calls `scope.set.get(id.name)`.
   2. **If** `variable`:
      1. Returns `variable.defs.length > 0 ? variable : undefined`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L1513-L1519`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1513-1519` (offsets `77015..77286`, hash `b6a14039a37a`)

</details>

### `known` (function)

- **Author intent (jsdoc):** The string an expression always holds: a string, a template or `+` chain of them, or a `const` given one; with `loose`, a template's other values read as empty.
- **Inputs:** `sourceCode: any`, `node: any`, `loose: boolean`, `depth: number`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `at`: Calls `unwrap(node)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. **If** `at?.type === "Literal"`:
   1. Returns `typeof at.value === "string" ? at.value : undefined`.
3. **If** `at?.type === "TemplateLiteral"`:
   1. Stores as `values`: Calls `at.expressions.map((value: any) => known(sourceCode, value, false, depth + 1) ?? (loose…`.
   2. Returns `values.includes(undefined) ? undefined : at.quasis.map((quasi: any, i: number) => (quasi.…`.
4. **If** `at?.type === "BinaryExpression" && at.operator === "+"`:
   1. Sets `[left, right]` to `[known(sourceCode, at.left, false, depth + 1), known(sourceCode, at.right, false, d…`.
   2. Returns `left === undefined || right === undefined ? undefined : left + right`.
5. **If** `at?.type !== "Identifier" || depth > 8`:
   1. Returns `undefined`.
6. Sets `defs` to `variableAt(sourceCode, at)?.defs ?? []`.
7. Sets `def` to `defs.length === 1 ? defs[0] : undefined`.
8. Returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1521-L1536`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1521-1536` (offsets `77455..78593`, hash `ff9b2cb43a61`)

</details>

### `omitted` (function)

- **Author intent (jsdoc):** Whether an argument is left out: missing, `undefined` or `void 0`.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `node === undefined || (node.type === "Identifier" && node.name === "undefined" && !variab…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1538-L1539`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1538-1539` (offsets `78668..78941`, hash `3f6478824f25`)

</details>

### `readsOf` (function)

- **Author intent (jsdoc):** Where a name is read, when it is given its value once.
- **Inputs:** `sourceCode: any`, `declaration: any`, `id: any`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Stores as `variable`: Calls `sourceCode.getDeclaredVariables(declaration).find((v: any) => v.identifiers.includes(id…`.
2. **If** `!variable || variable.references.filter((r: any) => r.isWrite()).length > 1`:
   1. Returns `[]`.
3. Returns result of: Calls `variable.references.filter((r: any) => r.isRead() && r.identifier !== id).map((r: any) …`.

<details>
<summary>Details & Provenance (`eslint.ts:L1541-L1545`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/eslint.ts:1541-1545` (offsets `79004..79393`, hash `1b7b5f44acc6`)

</details>

### `functionReads` (function)

- **Author intent (jsdoc):** Where a function declared or kept in a `const`, directly or through `useCallback`, is read; undefined when it is exported or nowhere read, so its callers are unknown.
- **Inputs:** `sourceCode: any`, `fn: any`
- **Contract (declared/inferred):** Returns `any[] | undefined`

**Execution sequence:**
1. Sets `held` to `fn`.
2. **If** `fn.type !== "FunctionDeclaration" && fn.parent?.type === "CallExpression" && fn…`:
   1. Mutates state: held = fn.parent.
3. Sets `at` to `fn.type === "FunctionDeclaration" ? fn : held.parent`.
4. Sets `id` to `at?.type === "FunctionDeclaration" ? at.id : at?.type === "VariableDeclarator" && a…`.
5. **If** `!id || /^Export/.test((at.type === "VariableDeclarator" ? at.parent?.parent : a…`:
   1. Returns `undefined`.
6. Stores as `reads`: Calls `readsOf(sourceCode, at, id)`. *(callee intent: Where a name is read, when it is given its value once.)*
7. Returns `reads.length > 0 ? reads : undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L1547-L1555`, status: explained)</summary>

- Raw return type: `any[] | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1547-1555` (offsets `79568..80288`, hash `bac722ec9bb5`)

</details>

### `testedHere` (function)

- **Author intent (jsdoc):** Whether a value is tested: negated, compared, a condition, or the left side of `&&`, `||` or `??`.
- **Inputs:** `up: any`, `e: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `(up?.type === "UnaryExpression" && up.operator !== "void") || up?.type === "BinaryExpress…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1557-L1558`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1557-1558` (offsets `80395..80701`, hash `2cc841b985de`)

</details>

### `usedHere` (function)

- **Author intent (jsdoc):** Whether a value has a method or property used on it, other than its opener cleared.
- **Inputs:** `up: any`, `e: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `up?.type === "MemberExpression" && up.object === e && !up.computed && !callsOn(up, e, /^(…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1560-L1561`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1560-1561` (offsets `80793..81063`, hash `cb03e667d7cf`)

</details>

### `valueFlow` (function)

- **Author intent (jsdoc):** Where a value goes once it is made: whether it is thrown away, and whether it reaches a test or a use. Both follow it through type-only wrappers, `await`, the value of `&&`, `||`, `??`, `?:` and `,`, promise steps, and the callers of a function that returns it, by name too.
- **Inputs:** `context: any`
- **Contract (declared/inferred):** Returns `{ dropped: (e: any, one?: boolean) => boolean; reaches: (e: any, end: (up: any, e: any) => boolean) => boolean; }`

**Execution sequence:**
1. Sets `sourceCode` to `context.sourceCode`.
2. Sets `services` to `sourceCode.parserServices`.
3. Stores as `checker`: Calls `services?.program?.getTypeChecker()`.
4. Sets `followed` to `new Set<any>()`.
5. Sets `resolving` to `new Set<any>()`.
6. Sets `handlerProperty` to `(member: any): boolean => { if (!checker || !services.esTreeNodeToTSNodeMap?.has(me…`.
7. Sets `slotDrops` to `(fn: any): boolean => { const caller = fn.parent if (caller?.type === "JSXExpressio…`.
8. Sets `returnDropped` to `(fn: any): boolean => { if (slotDrops(fn)) return true const reads = functionReads(…`.
9. Sets `dropped` to `(e: any, one = true): boolean => { const up = e.parent if (up?.type === "Expression…`.
10. Sets `returns` to `(fn: any, end: (up: any, e: any) => boolean): boolean => { const caller = fn.parent…`.
11. Sets `reaches` to `(e: any, end: (up: any, e: any) => boolean): boolean => { const up = e.parent if (e…`.
12. Returns `{ dropped, reaches }`.

<details>
<summary>Details & Provenance (`eslint.ts:L1568-L1672`, status: explained)</summary>

- Raw return type: `{ dropped: (e: any, one?: boolean) => boolean; reaches: (e: any, end: (up: any, e: any) => boolean) => boolean; }`
- Source span: `packages/vibestack/src/eslint.ts:1568-1672` (offsets `81357..88413`, hash `cd8bab26e302`)

</details>

### `opensWindow` (function)

- **Author intent (jsdoc):** Whether a call is the browser's `window.open`: `open`, `window.open`, `self.open` or `globalThis.open`, none of them a name the file declares.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `callee`: Calls `unwrap(node.callee)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. **If** `callee?.type === "Identifier"`:
   1. Returns `callee.name === "open" && !variableAt(sourceCode, callee)`.
3. **If** `callee?.type !== "MemberExpression" || callee.computed || callee.property?.name…`:
   1. Returns `false`.
4. Stores as `object`: Calls `unwrap(callee.object)`. *(callee intent: An expression without the type-only wrappers around it.)*
5. Returns `object?.type === "Identifier" ? /^(?:window|globalThis|self)$/.test(object.name) && !vari…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1674-L1680`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1674-1680` (offsets `88564..89070`, hash `1146a6f7d014`)

</details>

### `featuresOf` (function)

- **Author intent (jsdoc):** The features a `window.open` call passes; undefined when a part not known could be a feature, where a template's part not after `=` is not known.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `at`: Calls `unwrap(node)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. Sets `whole` to `at?.type !== "TemplateLiteral" || at.expressions.every((value: any, i: number) => /…`.
3. Returns `whole ? known(sourceCode, node, true) : undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L1682-L1686`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1682-1686` (offsets `89224..89570`, hash `9eb05c71a537`)

</details>

### `checkWindowOpen` (function)

- **Author intent (jsdoc):** The `window.open` hazards: a window that can navigate this page thrown away, and noopener with a test or use of the window it makes null.
- **Inputs:** `context: any`, `flow: ReturnType<typeof valueFlow>`, `node: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `sourceCode` to `context.sourceCode`.
2. Sets `args` to `node.arguments ?? []`.
3. **If** `!opensWindow(sourceCode, node) || args.slice(0, 3).some((a: any) => a.type === …`:
   1. Returns `void`.
4. Sets `[url, target, given]` to `args`.
5. **If** `/^_(?:self|parent|top)$/.test(known(sourceCode, target, true) ?? "")`:
   1. Returns `void`.
6. Sets `third` to `omitted(sourceCode, given) ? undefined : given`.
7. Stores as `severed`: Calls `/noopener|noreferrer/.test(third === undefined ? "" : known(sourceCode, third, true) ??…`.
8. Sets `features` to `third === undefined ? "" : featuresOf(sourceCode, third)`.
9. Stores as `tested`: Calls `flow.reaches(node, testedHere)`.
10. Stores as `used`: Calls `flow.reaches(node, usedHere)`.
11. Sets `blank` to `url === undefined || /^(?:about:blank)?$/.test(known(sourceCode, url) ?? "-")`.
12. **If** `blank && flow.reaches(node, (up, e) => usedHere(up, e) && up.property?.name ===…`:
   1. Returns `void`.
13. Sets `keep` to `"keep the window it returns, test it, and set its opener to null unless the popup p…`.
14. **If** `severed && (tested || used)`:
   1. Calls `context.report({ node: third, message: tested ? `window.open with "noopener" or "norefe…`.
   **Otherwise:**
      1. **If** `features !== undefined && !severed && flow.dropped(node)`:
         1. Sets `add` to `third === undefined || features === "" ? "pass \"noopener,noreferrer\" as its third…`.
         2. Stores as `callee`: Calls `unwrap(node.callee)`. *(callee intent: An expression without the type-only wrappers around it.)*
         3. Calls `context.report({ node: callee.type === "Identifier" ? callee : callee.property, message…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1688-L1716`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:1688-1716` (offsets `89716..92290`, hash `39d531b2c888`)

</details>

### `heldValue` (function)

- **Author intent (jsdoc):** The expression a value is, or the one a `const` given it once holds.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `at`: Calls `unwrap(node)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. **If** `at?.type !== "Identifier"`:
   1. Returns `at`.
3. Sets `defs` to `variableAt(sourceCode, at)?.defs ?? []`.
4. Sets `def` to `defs.length === 1 ? defs[0] : undefined`.
5. Returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1718-L1724`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1718-1724` (offsets `92367..92752`, hash `5e8a88929715`)

</details>

### `frameWindow` (function)

- **Author intent (jsdoc):** Whether an expression is the window of a frame's parent, opener or top: read off the global object, kept in a `const` or destructured from it under any name, or one of several tried in turn.
- **Inputs:** `context: any`, `node: any`, `depth: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `at`: Calls `unwrap(node)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. **If** `at?.type === "LogicalExpression" && depth > 0`:
   1. Returns `frameWindow(context, at.left, depth - 1) || frameWindow(context, at.right, depth - 1)`.
3. **If** `at?.type === "MemberExpression" && !at.computed && FRAME_WINDOWS.test(at.proper…`:
   1. Returns `globalPart(context, at.object) === "global"`.
4. **If** `at?.type !== "Identifier"`:
   1. Returns `false`.
5. Sets `bound` to `depth > 0 && !isGlobal(context, at) ? constBinding(context, at) : undefined`.
6. **If** `bound && !bound.defaulted && bound.key === undefined && frameWindow(context, bo…`:
   1. Returns `true`.
7. **If** `bound && !bound.defaulted && bound.key !== undefined && FRAME_WINDOWS.test(boun…`:
   1. Returns `true`.
8. Returns result of: Calls `named(at, FRAME_WINDOWS)`. *(callee intent: A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through.)*

<details>
<summary>Details & Provenance (`eslint.ts:L1728-L1737`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1728-1737` (offsets `93050..93891`, hash `8edaf1cdee12`)

</details>

### `checkPostMessage` (function)

- **Author intent (jsdoc):** A message posted to `"*"` from a frame or popup, which any page that embeds or opened it reads; `"*"` as the fallback of `||` or `??` posts there whenever the first is missing.
- **Inputs:** `context: any`, `node: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `callee`: Calls `unwrap(node.callee)`. *(callee intent: An expression without the type-only wrappers around it.)*
2. **If** `callee?.type !== "MemberExpression" || callee.computed || callee.property?.name…`:
   1. Returns `void`.
3. Sets `tried` to `(value: any, depth = 0): any[] => { const at = heldValue(context.sourceCode, value)…`.
4. Stores as `given`: Calls `heldValue(context.sourceCode, node.arguments?.[1])`. *(callee intent: The expression a value is, or the one a `const` given it once holds.)*
5. Sets `origin` to `given?.type === "ObjectExpression" ? given.properties.find((p: any) => p.type === "…`.
6. Stores as `any`: Calls `tried(origin).find((candidate) => known(context.sourceCode, candidate) === "*")`.
7. **If** `any`:
   1. Calls `context.report({ node: any, message: "postMessage to \"*\" hands the message to whateve…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1739-L1752`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:1739-1752` (offsets `94076..95097`, hash `4b5a8184380c`)

</details>

### `said` (function)

- **Author intent (jsdoc):** The text an argument spells out, its unknown parts read as empty.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `node?.type === "BinaryExpression" && node.operator === "+" ? said(sourceCode, node.left) …`.

<details>
<summary>Details & Provenance (`eslint.ts:L1756-L1757`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:1756-1757` (offsets `95278..95490`, hash `bf0513377e95`)

</details>

### `makesError` (function)

- **Author intent (jsdoc):** Whether a call or `new` makes an error: its callee is a constructor named for one, `Error`, `…Error` or `…Exception`, not a function such as `setError` that only takes one.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/^(?:NewExpression|CallExpression)$/.test(node?.type ?? "") && /^(?:[A-Z]\w*)?(?:Error|Ex…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1759`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1759-1759` (offsets `95671..95843`, hash `c756a298a363`)

</details>

### `namedStub` (function)

- **Author intent (jsdoc):** Whether a `new` makes an error whose class's name says it is not implemented, whatever its message: `NotImplementedError`, `Unimplemented`.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `node?.type === "NewExpression" && /^(?:Not(?:Yet)?Implemented|Unimplemented)(?:Error|Exce…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1761`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1761-1761` (offsets `95991..96161`, hash `c663de9c7f4e`)

</details>

### `stubbed` (function)

- **Author intent (jsdoc):** Whether a node fails as a stub: an error made with a message saying it is not implemented or of a class named for one, `Effect.die` or `Effect.fail` with one, or such a message thrown.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `node.type === "ThrowStatement"`:
   1. Stores as `thrown`: Calls `unwrap(node.argument)`. *(callee intent: An expression without the type-only wrappers around it.)*
   2. Returns `!makesError(thrown) && !namedStub(thrown) && STUB.test(said(sourceCode, /^(?:NewExpressio…`.
2. Sets `callee` to `node.callee`.
3. Sets `effect` to `node.type === "CallExpression" && callee?.type === "MemberExpression" && !callee.co…`.
4. Returns `namedStub(node) || ((effect || makesError(node)) && STUB.test(said(sourceCode, node.argum…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1763-L1771`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1763-1771` (offsets `96354..97046`, hash `544bdaac3e28`)

</details>

### `windowEval` (function)

- **Author intent (jsdoc):** Whether a member reads `eval` from the window, `window.eval` or `top["eval"]`, outside what no-eval sees.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `(node.computed ? node.property?.value : node.property?.name) !== "eval"`:
   1. Returns `false`.
2. Stores as `object`: Calls `unwrap(node.object)`. *(callee intent: An expression without the type-only wrappers around it.)*
3. Sets `frames` to `/^(?:window|self|top|parent|frames)$/`.
4. Returns `object?.type === "Identifier" ? frames.test(object.name) && !variableAt(sourceCode, objec…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1773-L1778`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1773-1778` (offsets `97160..97532`, hash `6467a094fb8e`)

</details>

### `mergeVisitors` (function)

- **Author intent (jsdoc):** Visitors joined: where two handle the same node, both run.
- **Inputs:** `all: Visitors[]`
- **Contract (declared/inferred):** Returns `Visitors`

**Execution sequence:**
1. Sets `merged` to `{}`.
2. **Loops (for-of)** over `const visitors of all`:
   1. **Loops (for-of)** over `const [key, visit] of Object.entries(visitors)`:
      1. Sets `before` to `merged[key]`.
      2. Mutates state: merged[key] = before ? (node) => { before(node); visit(node) } : visit.
3. Returns `merged`.

<details>
<summary>Details & Provenance (`eslint.ts:L1782-L1789`, status: explained)</summary>

- Raw return type: `Visitors`
- Source span: `packages/vibestack/src/eslint.ts:1782-1789` (offsets `97652..97952`, hash `fe6f577e99d9`)

</details>

### `variableOf` (function)

- **Author intent (jsdoc):** The variable a name reads, found from where it is read outward.
- **Inputs:** `sourceCode: any`, `name: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `scope`: Calls `sourceCode.getScope(name)`.
2. **Loops (while)** over `scope && !scope.set.has(name.name)`:
   1. Mutates state: scope = scope.upper.
3. Returns result of: Calls `scope?.set.get(name.name)`.

<details>
<summary>Details & Provenance (`eslint.ts:L1791-L1795`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1791-1795` (offsets `98024..98223`, hash `755c5f1b99f0`)

</details>

### `isGlobal` (function)

- **Author intent (jsdoc):** Whether a name reads the global of that name: nothing in the file declares it.
- **Inputs:** `context: any`, `name: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `variable`: Calls `variableOf(context.sourceCode, name)`. *(callee intent: The variable a name reads, found from where it is read outward.)*
2. Returns `!variable || variable.defs.length === 0`.

<details>
<summary>Details & Provenance (`eslint.ts:L1797-L1800`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1797-1800` (offsets `98310..98473`, hash `022293fab5b5`)

</details>

### `constBinding` (function)

- **Author intent (jsdoc):** The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.
- **Inputs:** `context: any`, `name: any`, `except?: any`
- **Contract (declared/inferred):** Returns `{ init: any; key?: string; defaulted?: boolean; } | undefined`

**Execution sequence:**
1. Sets `variable` to `name?.type === "Identifier" ? variableOf(context.sourceCode, name) : undefined`.
2. Sets `def` to `variable?.defs.length === 1 ? variable.defs[0] : undefined`.
3. **If** `def?.type !== "Variable" || !def.node.init`:
   1. Returns `undefined`.
4. **If** `def.parent?.kind !== "const" && variable.references.some((reference: any) => re…`:
   1. Returns `undefined`.
5. **If** `def.node.id === def.name`:
   1. Returns `{ init: def.node.init }`.
6. Sets `property` to `def.node.id.type === "ObjectPattern" && def.node.id.properties.find((p: any) => p.t…`.
7. Sets `key` to `property && (property.computed ? extractStaticString(property.key) : property.key?.…`.
8. Returns `key ? { init: def.node.init, key, defaulted: property.value?.type === "AssignmentPattern"…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1805-L1814`, status: explained)</summary>

- Raw return type: `{ init: any; key?: string; defaulted?: boolean; } | undefined`
- Source span: `packages/vibestack/src/eslint.ts:1805-1814` (offsets `98660..99697`, hash `83e5bef8684c`)

</details>

### `bare` (function)

- **Author intent (jsdoc):** An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `/^(?:TSNonNullExpression|TSAsExpression|TSSatisfiesExpression|TSTypeAssertion|ChainExpres…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1816`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:1816-1816` (offsets `99782..99965`, hash `43ac337d6a47`)

</details>

### `schedulingVisitors` (function)

- **Author intent (jsdoc):** Timers reached other than by name: a computed or quoted key, `Reflect.get`, a class component's lifecycle, `scheduler.wait` of node:timers/promises however it is imported or destructured.
- **Inputs:** `found: any[]`
- **Contract (declared/inferred):** Returns `Visitors`

**Execution sequence:**
1. Sets `schedulers` to `new Set<string>()`.
2. Sets `modules` to `new Set<string>()`.
3. Sets `banned` to `(key: any) => { const message = BANNED_SCHEDULING.get(extractStaticString(key) ?? "…`.
4. **Implements service methods:**
   **Method** `ImportDeclaration(node)`:
      1. **If** `!/^(?:node:)?timers\/promises$/.test(node.source?.value ?? "")`:
         1. Returns `void`.
      2. **Loops (for-of)** over `const specifier of node.specifiers ?? []`:
         1. **If** `specifier.type !== "ImportSpecifier"`:
            1. Calls `modules.add(specifier.local.name)`.
            **Otherwise:**
               1. **If** `(specifier.imported?.name ?? specifier.imported?.value) === "scheduler"`:
                  1. Calls `schedulers.add(specifier.local.name)`.
   **Method** `MemberExpression(node)`:
      1. **If** `node.computed`:
         1. Calls `banned(node.property)`.
      2. Sets `object` to `node.object`.
      3. **If** `memberPropName(node) === "wait" && ((object?.type === "Identifier" && scheduler…`:
         1. Calls `found.push({ node: node.property, message: TIMER_MSG })`.
   **Method** `CallExpression(node)`:
      1. Sets `callee` to `node.callee`.
      2. **If** `callee?.type === "MemberExpression" && callee.object?.type === "Identifier" && …`:
         1. Calls `banned(node.arguments?.[1])`.
   **Method** `"ObjectPattern > Property"(node)`:
      1. **If** `node.computed || node.key?.type !== "Identifier"`:
         1. Calls `banned(node.key)`.
   **Method** `VariableDeclarator(node)`:
      1. Sets `init` to `node.init?.type === "AwaitExpression" ? node.init.argument : bare(node.init)`.
      2. Sets `timers` to `(init?.type === "ImportExpression" && /^(?:node:)?timers\/promises$/.test(extractSt…`.
      3. Sets `scheduler` to `(init?.type === "Identifier" && schedulers.has(init.name)) || (init?.type === "Memb…`.
      4. **If** `node.id?.type === "Identifier" && timers`:
         1. Calls `modules.add(node.id.name)`.
      5. **If** `node.id?.type === "Identifier" && scheduler`:
         1. Calls `schedulers.add(node.id.name)`.
      6. **If** `node.id?.type !== "ObjectPattern" || !(timers || scheduler)`:
         1. Returns `void`.
      7. **Loops (for-of)** over `const property of node.id.properties`:
         1. Sets `key` to `property.type === "Property" ? (property.computed ? extractStaticString(property.ke…`.
         2. **If** `timers && key === "scheduler" && property.value?.type === "Identifier"`:
            1. Calls `schedulers.add(property.value.name)`.
         3. **If** `scheduler && key === "wait"`:
            1. Calls `found.push({ node: property.key, message: TIMER_MSG })`.
   **Method** `"MethodDefinition, PropertyDefinition"(node)`:
      1. Sets `name` to `!node.computed && node.key?.type === "Identifier" ? node.key.name : extractStaticSt…`.
      2. **If** `!node.static && LIFECYCLE.test(name ?? "") && node.parent?.parent?.superClass`:
         1. Calls `found.push({ node: node.key, message: EFFECT_HOOK_MSG })`.

<details>
<summary>Details & Provenance (`eslint.ts:L1827-L1875`, status: explained)</summary>

- Raw return type: `Visitors`
- Source span: `packages/vibestack/src/eslint.ts:1827-1875` (offsets `100989..104102`, hash `df52068164f6`)

</details>

### `workspaceNames` (function)

- **Author intent (jsdoc):** The names of the packages of the workspace: what a test imports by one of them is the project's own code.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Stores as `names`: Calls `workspaceNamesCache.get(root)`.
2. **If** `!names`:
   1. Mutates state: names = new Set().
   2. **Loops (for-of)** over `const dir of workspaceMemberDirs(root)`:
      1. **Runs protected scope** with failure handling:
         1. Sets `name` to `(JSON.parse(readFileSync(join(root, dir, "package.json"), "utf8")) as { name?: unkn…`.
         2. **If** `typeof name === "string"`:
            1. Calls `names.add(name)`.
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue` (`eslint.ts:L1894`).
   3. Mutates state: Stores `root` → `names` in `workspaceNamesCache`.
3. Returns `names`.

<details>
<summary>Details & Provenance (`eslint.ts:L1886-L1899`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/eslint.ts:1886-1899` (offsets `105048..105513`, hash `2906218557a5`)

</details>

### `ownModule` (function)

- **Author intent (jsdoc):** Whether a module a test names is the project's own: a path, a `#` import, or a package of the workspace.
- **Inputs:** `specifier: any`, `own: Set<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `source`: Calls `bare(specifier?.type === "ImportExpression" ? specifier.source : specifier)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
2. Sets `named` to `extractStaticString(source) ?? extractDynamicPrefix(source) ?? ""`.
3. Sets `pkg` to `named.startsWith("@") ? named.split("/").slice(0, 2).join("/") : named.split("/")[0…`.
4. Returns `/^(?:\.\.?)?\/|^#/.test(named) || own.has(pkg)`.

<details>
<summary>Details & Provenance (`eslint.ts:L1901-L1906`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1901-1906` (offsets `105626..106025`, hash `6575fdcab6f7`)

</details>

### `calleeChain` (function)

- **Author intent (jsdoc):** The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each.
- **Inputs:** `callee: any`
- **Contract (declared/inferred):** Returns `{ root: any; links: { name: string | undefined; args?: any[]; }[]; }`

**Execution sequence:**
1. Sets `links` to `[]`.
2. Stores as `at`: Calls `bare(callee)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
3. Sets `args` to `undefined`.
4. **Loops (for)** over `; ; `:
   1. **If** `at?.type === "CallExpression"`:
      1. Mutates state: args = at.arguments.
      2. Mutates state: at = bare(at.callee).
      3. **[Opaque expression]** `continue` (`eslint.ts:L1913`).
   2. **If** `at?.type !== "MemberExpression"`:
      1. **[Opaque expression]** `break` (`eslint.ts:L1914`).
   3. Calls `links.unshift({ name: memberPropName(at), ...(args ? { args } : {}) })`.
   4. Mutates state: args = undefined.
   5. Mutates state: at = bare(at.object).
5. Returns `{ root: at, links }`.

<details>
<summary>Details & Provenance (`eslint.ts:L1908-L1920`, status: explained)</summary>

- Raw return type: `{ root: any; links: { name: string | undefined; args?: any[]; }[]; }`
- Source span: `packages/vibestack/src/eslint.ts:1908-1920` (offsets `106154..106690`, hash `08a467b6f30c`)

</details>

### `unconditional` (function)

- **Author intent (jsdoc):** Whether a skip runs whatever happens: no argument, a note alone, or `true` first.
- **Inputs:** `args: any[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `first` to `args[0] === undefined ? undefined : bare(args[0])`.
2. Returns `first === undefined || (first.type === "Literal" && (first.value === true || typeof first…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1922-L1925`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1922-1925` (offsets `106780..107076`, hash `1675ef2df262`)

</details>

### `atOnce` (function)

- **Author intent (jsdoc):** Whether a call runs as soon as the function it is in does: its body, a statement of its body, or what that statement returns.
- **Inputs:** `node: any`, `fn: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `statement` to `node.parent?.type === "ReturnStatement" || node.parent?.type === "ExpressionStateme…`.
2. Returns `fn.body === node || (Boolean(statement) && statement.parent?.type === "BlockStatement" &&…`.

<details>
<summary>Details & Provenance (`eslint.ts:L1927-L1930`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:1927-1930` (offsets `107210..107525`, hash `7c1d7bf819cf`)

</details>

### `testsVisitors` (function)

- **Author intent (jsdoc):** What a test file may not do: compare a snapshot, mock the project's own code, skip a test or leave one unwritten, run on node:test.
- **Inputs:** `context: any`, `root: string`
- **Contract (declared/inferred):** Returns `Visitors`

**Execution sequence:**
1. Sets `vis` to `new Set(["vi", "vitest"])`.
2. Sets `viSpaces` to `new Set<string>()`.
3. Sets `runners` to `new Set<string>()`.
4. Sets `layers` to `new Set<string>()`.
5. Sets `ownImports` to `new Set<string>()`.
6. Stores as `own`: Calls `workspaceNames(root)`. *(callee intent: The names of the packages of the workspace: what a test imports by one of them is the project's own code.)*
7. Sets `ownCode` to `(specifier: any) => ownModule(specifier, own) && !/(^|[\\/])test[\\/]/.test(relativ…`.
8. Sets `runner` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type !== "Identi…`.
9. Sets `isVi` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type === "Member…`.
10. Sets `viMethod` to `(callee: any): string | undefined => { const at = bare(callee) if (at?.type === "Me…`.
11. Sets `ownValue` to `(node: any, depth = 3): boolean => { const at = node?.type === "AwaitExpression" ? …`.
12. Sets `skipsAtOnce` to `(node: any) => { if (!unconditional(node.arguments ?? [])) return false let fn = no…`.
13. **Implements service methods:**
   **Method** `ImportDeclaration(node)`:
      1. Sets `source` to `node.source?.value`.
      2. **If** `source === "node:test"`:
         1. Calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
      3. **Loops (for-of)** over `const specifier of node.specifiers ?? []`:
         1. Sets `imported` to `specifier.imported?.name ?? specifier.imported?.value`.
         2. **If** `TEST_LIBRARIES.test(source ?? "") && specifier.type !== "ImportSpecifier"`:
            1. Calls `viSpaces.add(specifier.local.name)`.
         3. **If** `TEST_LIBRARIES.test(source ?? "") && specifier.type === "ImportSpecifier"`:
            1. **If** `imported === "vi" || imported === "vitest"`:
               1. Calls `vis.add(specifier.local.name)`.
            2. **If** `RUNNERS.test(imported ?? "")`:
               1. Calls `runners.add(specifier.local.name)`.
            3. **If** `imported === "layer"`:
               1. Calls `layers.add(specifier.local.name)`.
         4. **If** `ownCode(node.source)`:
            1. Calls `ownImports.add(specifier.local.name)`.
   **Method** `ImportExpression(node)`:
      1. **If** `extractStaticString(node.source) === "node:test"`:
         1. Calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
   **Method** `CallExpression(node)`:
      1. Stores as `callee`: Calls `bare(node.callee)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
      2. Sets `name` to `callee?.type === "MemberExpression" ? memberPropName(callee) : undefined`.
      3. **If** `name && SNAPSHOT_MATCHERS.has(name)`:
         1. Calls `context.report({ node: callee.property, message: `No snapshots or screenshots: assert w…`.
      4. Sets `[first]` to `node.arguments ?? []`.
      5. Stores as `method`: Calls `viMethod(node.callee)`.
      6. **If** `/^(?:mock|doMock|importMock)$/.test(method ?? "") && ownModule(first, own)`:
         1. Calls `context.report({ node: first.type === "ImportExpression" ? first.source : first, messag…`.
      7. **If** `method === "spyOn" && ownValue(first)`:
         1. Calls `context.report({ node: first, message: MOCK_MSG })`.
      8. **If** `skipsAtOnce(node)`:
         1. Calls `context.report({ node, message: SKIP_MSG })`.
      9. **If** `node.parent?.type === "CallExpression" && node.parent.callee === node`:
         1. Returns `void`.
      10. Stores as `chain`: Calls `calleeChain(node.callee)`. *(callee intent: The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each.)*
      11. **If** `!runner(chain.root)`:
         1. Returns `void`.
      12. Sets `constant` to `(link: { name: string | undefined; args?: any[] }, value: boolean) => link.args?.le…`.
      13. Stores as `skipped`: Calls `chain.links.find((link) => link.name === "skip" || link.name === "todo" || (link.name =…`.
      14. **If** `skipped`:
         1. Calls `context.report({ node: node.callee, message: skipped.name === "todo" ? TODO_MSG : SKIP_…`.
         **Otherwise:**
            1. **If** `node.arguments.length === 1 && extractStaticString(node.arguments[0]) !== undef…`:
               1. Calls `context.report({ node, message: TODO_MSG })`.

<details>
<summary>Details & Provenance (`eslint.ts:L1932-L2030`, status: explained)</summary>

- Raw return type: `Visitors`
- Source span: `packages/vibestack/src/eslint.ts:1932-2030` (offsets `107665..114375`, hash `62886f354c2a`)

</details>

### `nothing` (function)

- **Author intent (jsdoc):** Whether an expression is no value: `undefined`, `void 0`, `null` or `""`.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `at`: Calls `bare(node)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
2. Returns `(at?.type === "Identifier" && at.name === "undefined") || (at?.type === "Literal" && (at.…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2036-L2039`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2036-2039` (offsets `114767..115030`, hash `e4dba48e21cd`)

</details>

### `pipedInto` (function)

- **Author intent (jsdoc):** The stage a call is in a pipe of: what flows into it, `x` of `x.pipe(stage)` or of `pipe(x, stage)`.
- **Inputs:** `call: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `pipe` to `call.parent`.
2. **If** `pipe?.type !== "CallExpression" || !pipe.arguments.includes(call)`:
   1. Returns `undefined`.
3. Stores as `callee`: Calls `bare(pipe.callee)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
4. Returns `callee?.type === "MemberExpression" && memberPropName(callee) === "pipe" ? callee.object …`.

<details>
<summary>Details & Provenance (`eslint.ts:L2041-L2046`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:2041-2046` (offsets `115139..115550`, hash `c25eae1e8ec2`)

</details>

### `succeeded` (function)

- **Author intent (jsdoc):** What a fallback function gives: `"dev"` of `() => Config.succeed("dev")`.
- **Inputs:** `context: any`, `fn: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `body` to `/Function/.test(fn?.type ?? "") ? bare(fn.body) : undefined`.
2. Returns `body?.type === "CallExpression" && /^(?:Config|Effect)\.succeed$/.test(dottedName(context…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2048-L2051`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:2048-2051` (offsets `115632..115912`, hash `e64dcafd9ba0`)

</details>

### `secretsVisitors` (function)

- **Author intent (jsdoc):** A known default for a secret read from the environment, and a secret that `import.meta.env` would compile into the page.
- **Inputs:** `context: any`
- **Contract (declared/inferred):** Returns `Visitors`

**Execution sequence:**
1. Stores as `inTest`: Calls `/(^|[\\/])test[\\/]|\.(?:test|spec)\.[^\\/]+$|(?:^|[\\/])(?:vitest|test)\.setup\.[^\\/]…`.
2. Sets `keyOf` to `(member: any): string | undefined => member.computed ? extractStaticString(member.p…`.
3. Sets `keyName` to `(property: any): string | undefined => property.computed ? extractStaticString(prop…`.
4. Sets `metaPart` to `(node: any, depth = 3): "meta" | "env" | undefined => { const at = bare(node) if (a…`.
5. Sets `patternPart` to `(pattern: any): "meta" | "env" | undefined => { const parent = pattern.parent if (p…`.
6. Sets `envObject` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type === "Member…`.
7. Sets `envSecret` to `(node: any, depth = 3, except?: any): string | undefined => { const at = bare(node)…`.
8. Sets `tested` to `(test: any, except?: any): { name: string; set: boolean } | undefined => { const at…`.
9. Sets `noDefault` to `(name: string | undefined, fallback: any) => { if (inTest || name === undefined) re…`.
10. Sets `configSecret` to `(node: any): string | undefined => { const at = bare(node) const callee = at?.type …`.
11. Sets `vite` to `(name: unknown) => typeof name === "string" && /^VITE_/.test(name) && SECRET_NAME.t…`.
12. **Implements service methods:**
   **Method** `MemberExpression(node)`:
      1. **If** `vite(keyOf(node)) && metaPart(node.object) === "env"`:
         1. Calls `context.report({ node: node.property, message: VITE_SECRET_MSG })`.
   **Method** `ObjectPattern(node)`:
      1. **If** `patternPart(node) === "env"`:
         1. **Loops (for-of)** over `const property of node.properties`:
            1. **If** `property.type === "Property" && vite(keyName(property))`:
               1. Calls `context.report({ node: property.key, message: VITE_SECRET_MSG })`.
   **Method** `LogicalExpression(node)`:
      1. **If** `node.operator === "??" || node.operator === "||"`:
         1. Calls `noDefault(envSecret(node.left), node.right)`.
   **Method** `AssignmentExpression(node)`:
      1. **If** `node.operator === "??=" || node.operator === "||="`:
         1. Calls `noDefault(envSecret(node.left, 3, node.left), node.right)`.
   **Method** `IfStatement(node)`:
      1. Sets `only` to `node.consequent?.type === "BlockStatement" && node.consequent.body.length === 1 ? n…`.
      2. Sets `assigned` to `only?.type === "ExpressionStatement" ? bare(only.expression) : undefined`.
      3. **If** `assigned?.type !== "AssignmentExpression" || assigned.operator !== "=" || node.…`:
         1. Returns `void`.
      4. Stores as `test`: Calls `tested(node.test, assigned.left)`.
      5. **If** `test && !test.set && envSecret(assigned.left, 3, assigned.left) === test.name`:
         1. Calls `noDefault(test.name, assigned.right)`.
   **Method** `ConditionalExpression(node)`:
      1. Stores as `test`: Calls `tested(node.test)`.
      2. **If** `test && envSecret(test.set ? node.consequent : node.alternate) === test.name`:
         1. Calls `noDefault(test.name, test.set ? node.alternate : node.consequent)`.
   **Method** `CallExpression(node)`:
      1. Stores as `name`: Calls `dottedName(context, node.callee)`. *(callee intent: What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log.)*
      2. **If** `name !== "Config.withDefault" && name !== "Config.orElse"`:
         1. Returns `void`.
      3. Sets `[first, second]` to `node.arguments`.
      4. Sets `fallback` to `second ?? first`.
      5. Calls `noDefault(configSecret(second ? first : pipedInto(node)), name === "Config.orElse" ? su…`.
   **Method** `VariableDeclarator(node)`:
      1. **If** `node.id?.type !== "ObjectPattern" || !envObject(node.init)`:
         1. Returns `void`.
      2. **Loops (for-of)** over `const property of node.id.properties`:
         1. Sets `name` to `property.type === "Property" ? keyName(property) : undefined`.
         2. **If** `property.value?.type === "AssignmentPattern" && typeof name === "string" && SEC…`:
            1. Calls `noDefault(name, property.value.right)`.

<details>
<summary>Details & Provenance (`eslint.ts:L2053-L2167`, status: explained)</summary>

- Raw return type: `Visitors`
- Source span: `packages/vibestack/src/eslint.ts:2053-2167` (offsets `116041..123988`, hash `0edbda197b2b`)

</details>

### `quietConsoleRead` (function)

- **Author intent (jsdoc):** Whether a read of `console` emits no call to it: a member read, which no-console judges, a type, or a test's spy, which silences or watches it.
- **Inputs:** `read: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `at` to `read`.
2. **Loops (while)** over `at.parent?.type === "TSQualifiedName" && at.parent.left ===…`:
   1. Mutates state: at = at.parent.
3. Sets `parent` to `at.parent`.
4. **If** `at !== read`:
   1. Returns `parent?.type === "TSTypeQuery" || parent?.type === "TSTypeReference"`.
5. Returns `(parent?.type === "MemberExpression" && parent.object === read) || parent?.type === "TSTy…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2172-L2179`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2172-2179` (offsets `124283..125003`, hash `988baa72e492`)

</details>

### `globalPart` (function)

- **Author intent (jsdoc):** What an expression is of the global object: the global itself, its console, or neither, through `const` aliases, destructuring, `as`, `!` and Reflect.get.
- **Inputs:** `context: any`, `node: any`, `depth: number`
- **Contract (declared/inferred):** Returns `"global" | "console" | undefined`

**Execution sequence:**
1. Stores as `at`: Calls `bare(node)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
2. Sets `part` to `(base: "global" | "console" | undefined, key: string | undefined) => base !== "glob…`.
3. **If** `at?.type === "Identifier"`:
   1. **If** `isGlobal(context, at)`:
      1. Returns `GLOBAL_OBJECT.test(at.name) ? "global" : at.name === "console" ? "console" : undefined`.
   2. Sets `bound` to `depth > 0 ? constBinding(context, at) : undefined`.
   3. Returns `!bound || bound.defaulted ? undefined : bound.key === undefined ? globalPart(context, bou…`.
4. **If** `at?.type === "MemberExpression"`:
   1. Returns result of: Calls `part(globalPart(context, at.object, depth), memberPropName(at))`.
5. Sets `reflect` to `at?.type === "CallExpression" && at.callee?.type === "MemberExpression" && at.calle…`.
6. Returns `reflect ? part(globalPart(context, at.arguments[0], depth), extractStaticString(at.argume…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2181-L2192`, status: explained)</summary>

- Raw return type: `"global" | "console" | undefined`
- Source span: `packages/vibestack/src/eslint.ts:2181-2192` (offsets `125166..126341`, hash `b60d8cb0be39`)

</details>

### `stackImport` (function)

- **Author intent (jsdoc):** A library outside the stack loaded with `import()`, which no-restricted-imports does not read.
- **Inputs:** `context: any`, `node: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `source`: Calls `extractStaticString(node.source)`.
2. Sets `outside` to `source === undefined ? undefined : STACK_IMPORT_PATTERNS.find((pattern) => new RegE…`.
3. **If** `outside`:
   1. Calls `context.report({ node: node.source, message: outside.message })`.

<details>
<summary>Details & Provenance (`eslint.ts:L2220-L2224`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:2220-2224` (offsets `128159..128473`, hash `f6ae59bfcdb4`)

</details>

### `sameCounts` (function)

- **Author intent (jsdoc):** Whether two ratchet maps allow the same counts for the same files.
- **Inputs:** `a: Record<string, number>`, `b: Record<string, number>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([file, count]…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2230-L2231`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2230-2231` (offsets `128805..129032`, hash `8dca9af84acd`)

</details>

### `createCodePlugin` (function)

- **Inputs:** `root: string`, `settings: CodeSettings`
- **Contract (declared/inferred):** Returns `{ rules: { comments: { meta: { type: "problem"; schema: { type: string; properties: { jsdoc: { type: string; }; left: { type: string; additionalProperties: { type: string; minimum…`

**Execution sequence:**
1. Stores as `canonicalRoot`: Calls `canonicalPath(root)`.
2. Stores as `specDir`: Calls `(() => { try { return loadConfig(canonicalRoot).spec.dir } catch { return "spec" } })()`.
3. Stores as `codeDirectives`: Calls `directivesFor(specDir)`.
4. Sets `withinFunction` to `(node: AstNode | undefined): boolean => Boolean(node) && (/Function/.test(String(no…`.
5. Sets `documented` to `(context: any) => { const rel = relativePosixPath(canonicalRoot, context.cwd, conte…`.
6. Sets `isDocComment` to `(context: any, comment: any) => documented(context) && comment.type === "Block" && …`.
7. Sets `leftSchema` to `{ type: "object", additionalProperties: { type: "integer", minimum: 1 } }`.
8. Sets `reportOptions` to `(context: any, node: AstNode, kind: "commented" | "scheduled") => { const given = c…`.
9. Sets `reportIfExcess` to `(context: any, node: AstNode, found: any[], kind: "commented" | "scheduled") => { r…`.
10. Sets `commentsRule` to `{ meta: { type: "problem" as const, schema: [{ type: "object", properties: { jsdoc:…`.
11. Sets `effectsRule` to `{ meta: { type: "problem" as const, schema: [{ type: "object", properties: { left: …`.
12. Sets `testsRule` to `{ meta: { type: "problem" as const, schema: [] }, create: (context: any) => /(^|[\\…`.
13. Sets `secretsRule` to `{ meta: { type: "problem" as const, schema: [] }, create: secretsVisitors }`.
14. Sets `text` to `(node: any): string | undefined => node?.type === "Literal" && typeof node.value ==…`.
15. Sets `hazardsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const inTe…`.
16. Returns `{ rules: { comments: commentsRule, effects: effectsRule, tests: testsRule, secrets: secre…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2233-L2354`, status: explained)</summary>

- Raw return type: `{ rules: { comments: { meta: { type: "problem"; schema: { type: string; properties: { jsdoc: { type: string; }; left: { type: string; additionalProperties: { type: string; minimum…`
- Source span: `packages/vibestack/src/eslint.ts:2233-2354` (offsets `129034..136405`, hash `3abdc39c049a`)

</details>

### `isRuntime` (function)

- **Author intent (jsdoc):** Whether an import names a copy of the machine runtime, under any extension it resolves by: the rules hold every spelling to them.
- **Inputs:** `source: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof source === "string" && /(?:^|\/)_machine(?:\.[cm]?[jt]s)?$/.test(source)`.

<details>
<summary>Details & Provenance (`eslint.ts:L2357`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2357-2357` (offsets `136544..136680`, hash `f176336f6498`)

</details>

### `isGenerated` (function)

- **Author intent (jsdoc):** Whether an import is of a generated module, whose `Valid…` types are checks.
- **Inputs:** `source: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof source === "string" && /(?:^|\/)gen\/[^/]+$/.test(source)`.

<details>
<summary>Details & Provenance (`eslint.ts:L2367`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2367-2367` (offsets `137271..137385`, hash `68b73b321e64`)

</details>

### `packageOf` (function)

- **Author intent (jsdoc):** The directory of the package a file is in: the nearest above it with a package.json.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `start`: Calls `dirname(file)`.
2. Stores as `cached`: Calls `packageOfCache.get(start)`.
3. **If** `cached !== undefined`:
   1. Returns `cached`.
4. **Loops (for)** over `let dir = start; ; dir = dirname(dir)`:
   1. **If** `existsSync(join(dir, "package.json")) || dir === dirname(dir)`:
      1. **If** `packageOfCache.size > 10_000`:
         1. Calls `packageOfCache.clear()`.
      2. Mutates state: Stores `start` → `dir` in `packageOfCache`.
      3. Returns `dir`.

<details>
<summary>Details & Provenance (`eslint.ts:L2390-L2401`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:2390-2401` (offsets `139543..139953`, hash `719c249e5d4c`)

</details>

### `isPackageGenFile` (function)

- **Inputs:** `base: string`, `cwd: string`, `filename: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rel`: Calls `relativePosixPath(base, cwd, filename)`.
2. **If** `rel && /^(?:(?:apps|packages)\/[^/]+\/)?gen\//.test(rel)`:
   1. Returns `true`.
3. **If** `!filename || filename === "<input>" || filename === "<text>"`:
   1. Returns `false`.
4. Stores as `fileAbs`: Calls `canonicalPath(resolve(cwd, filename))`.
5. Stores as `pkgDir`: Calls `packageOf(fileAbs)`. *(callee intent: The directory of the package a file is in: the nearest above it with a package.json.)*
6. **If** `!existsSync(join(pkgDir, "package.json"))`:
   1. Returns `false`.
7. Stores as `pkgRel`: Calls `toPosix(posix.relative(toPosix(pkgDir), toPosix(fileAbs)))`.
8. Returns result of: Calls `pkgRel.startsWith("gen/")`.

<details>
<summary>Details & Provenance (`eslint.ts:L2403-L2412`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2403-2412` (offsets `139955..140513`, hash `fda634d0a252`)

</details>

### `createRuntimeTypeMatcher` (function)

- **Inputs:** `checker: any`, `symbolNames: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `(type: any, maxDepth: number) => boolean`

**Execution sequence:**
1. Sets `memo` to `new Map<object, Map<number, boolean>>()`.
2. Sets `visiting` to `new Set<object>()`.
3. Sets `inspect` to `(type: any, depth: number): boolean => { if (!type || typeof type !== "object") ret…`.
4. Returns `inspect`.

<details>
<summary>Details & Provenance (`eslint.ts:L2418-L2462`, status: explained)</summary>

- Raw return type: `(type: any, maxDepth: number) => boolean`
- Source span: `packages/vibestack/src/eslint.ts:2418-2462` (offsets `140702..142461`, hash `f799ec50c502`)

</details>

### `writtenDefinite` (function)

- **Author intent (jsdoc):** Whether a declaration marked definite has the `!` written before its type, as a parser that marks a loop's binding definite, VibeLang's `for try`, does not.
- **Inputs:** `sourceCode: any`, `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `annotation` to `node.typeAnnotation ?? node.id?.typeAnnotation`.
2. Returns `annotation !== undefined && annotation !== null && sourceCode.getTokenBefore(annotation)?…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2474-L2477`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2474-2477` (offsets `143387..143636`, hash `4b52207c9eae`)

</details>

### `underLooseCasts` (function)

- **Author intent (jsdoc):** The value under casts to unknown or any, which pass a value through to a type it does not fit.
- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `inner` to `node`.
2. **Loops (while)** over `(inner?.type === "TSAsExpression" || inner?.type === "TSTyp…`:
   1. Mutates state: inner = inner.expression.
3. Returns `inner`.

<details>
<summary>Details & Provenance (`eslint.ts:L2483-L2487`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:2483-2487` (offsets `143856..144094`, hash `dc2c53e6114e`)

</details>

### `fieldsCastHides` (function)

- **Author intent (jsdoc):** The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object.
- **Inputs:** `checker: any`, `literal: any`, `target: any`, `spreads: readonly any[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `literal.isUnion?.()`:
   1. Returns `[...new Set((literal.types as any[]).flatMap((part) => fieldsCastHides(checker, part, tar…`.
2. Sets `loose` to `checker.getAnyType().flags | checker.getUnknownType().flags`.
3. Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags`.
4. **If** `(literal.flags & loose) || spreads.some((spread) => (spread.flags & loose) || s…`:
   1. Returns `[]`.
5. Stores as `members`: Calls `(target.isUnion?.() ? target.types : [target]).filter((member: any) => !(member.flags &…`.
6. Sets `fewest` to `undefined`.
7. **Loops (for-of)** over `const member of members`:
   1. **If** `(member.flags & loose) || member.isTypeParameter?.()`:
      1. Returns `[]`.
   2. Stores as `missing`: Calls `(checker.getPropertiesOfType(member) as any[]) .filter((field) => !(field.flags & OPTIO…`.
   3. **If** `missing.length === 0`:
      1. Returns `[]`.
   4. **If** `!fewest || missing.length < fewest.length`:
      1. Mutates state: fewest = missing.
8. Returns `fewest ?? []`.

<details>
<summary>Details & Provenance (`eslint.ts:L2490-L2506`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/eslint.ts:2490-2506` (offsets `144327..145519`, hash `99a4ba0cd517`)

</details>

### `hiddenFields` (function)

- **Author intent (jsdoc):** The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to.
- **Inputs:** `checker: any`, `map: any`, `node: any`, `target: any`, `prefix: string`, `depth: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `value`: Calls `underLooseCasts(node)`. *(callee intent: The value under casts to unknown or any, which pass a value through to a type it does not fit.)*
2. Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags`.
3. Sets `present` to `target.isUnion?.() ? (target.types as any[]).filter((member) => !(member.flags & nu…`.
4. Sets `type` to `present.length === 1 ? present[0] : target`.
5. **If** `depth > 4`:
   1. Returns `[]`.
6. **If** `value?.type === "ArrayExpression"`:
   1. Stores as `tuple`: Calls `checker.isTupleType(type)`.
   2. **If** `!tuple && !checker.isArrayType(type)`:
      1. Returns `[]`.
   3. Stores as `[element]`: Calls `checker.getTypeArguments(type)`.
   4. Returns `[...new Set((value.elements as any[]).flatMap((item, index) => { const of = tuple ? check…`.
7. **If** `value?.type !== "ObjectExpression" || value.properties.length === 0 || !map.has…`:
   1. Returns `[]`.
8. Stores as `spreads`: Calls `value.properties.filter((p: any) => p.type === "SpreadElement" && map.has(p.argument)).…`.
9. Stores as `missing`: Calls `fieldsCastHides(checker, checker.getTypeAtLocation(map.get(value)), type, spreads)`. *(callee intent: The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object.)*
10. **If** `missing.length > 0`:
   1. Returns result of: Calls `missing.map((field) => `${prefix}${field}`)`.
11. Returns result of: Calls `(value.properties as any[]).flatMap((property) => { const key = property.type !== "Prop…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2509-L2533`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/eslint.ts:2509-2533` (offsets `145702..147537`, hash `38d5499facec`)

</details>

### `dropsNullish` (function)

- **Author intent (jsdoc):** Whether a cast drops null or undefined from a value that may hold one, as a `!` does, without a check: the value, less null and undefined, already fits the target. A target that may itself hold undefined, a type parameter left open, passes only when `member` says the value is not a collection read or is one its collection was checked for.
- **Inputs:** `checker: any`, `from: any`, `target: any`, `member: boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `loose` to `checker.getAnyType().flags | checker.getUnknownType().flags`.
2. Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags | checker.getVoidTyp…`.
3. Sets `members` to `(type: any): any[] => type.isUnion?.() ? type.types : [type]`.
4. Sets `open` to `(member: any) => { if (!member.isTypeParameter?.() && !(member.objectType && member…`.
5. **If** `(from.flags & loose) || members(target).some((part) => (part.flags & (loose | n…`:
   1. Returns `false`.
6. Sets `[absent, present]` to `[members(from).filter((member) => member.flags & nullish), members(from).filter((me…`.
7. Returns `absent.length > 0 && present.length > 0 && checker.isTypeAssignableTo(checker.getNonNulla…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2540-L2552`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2540-2552` (offsets `147897..149014`, hash `9551c427eef0`)

</details>

### `collectionRead` (function)

- **Author intent (jsdoc):** The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`.
- **Inputs:** `value: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `callee` to `value?.type === "CallExpression" ? value.callee : undefined`.
2. Returns `callee?.type === "MemberExpression" && !callee.computed && COLLECTION_READS.has(callee.pr…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2557-L2560`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:2557-2560` (offsets `149248..149502`, hash `197f4452c5f8`)

</details>

### `membershipChecked` (function)

- **Author intent (jsdoc):** Whether a collection read is checked where it is made: `c.get(k)` where `c.has(k)` holds, or `c.pop()`, `c.shift()`, `c.at(0)` or `c.at(-1)` where `c.length` is above zero. It holds on the branch of an `if`, a `?:`, an `&&` or an `||` whose test implies it, in the body of a `while` or `for` whose test does, or after an earlier `if` whose test implies it does not and whose branch leaves with return, throw, continue or break, or fills the collection with `c.set(k, …)` or `c.push(…)`, when no code that runs between takes from that collection: a delete, clear, pop, shift or splice of it or a length set on it, there or in a function called there, and not in a string, a comment or a function only kept for later.
- **Inputs:** `sourceCode: any`, `node: any`, `value: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `callee`: Calls `collectionRead(value)`. *(callee intent: The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`.)*
2. Sets `squash` to `(text: string) => text.replace(/\s+/g, "")`.
3. Sets `[name, args]` to `[callee?.property.name, (value?.arguments ?? []).map((arg: any) => squash(sourceCod…`.
4. Sets `keyed` to `name === "get" && args.length === 1`.
5. Sets `end` to `(name === "pop" || name === "shift") && args.length === 0 || name === "at" && (args…`.
6. **If** `!keyed && !end`:
   1. Returns `false`.
7. Stores as `object`: Calls `squash(sourceCode.getText(callee.object))`.
8. Sets `same` to `(at: any) => squash(sourceCode.getText(at)) === object`.
9. Sets `call` to `(at: any, method: RegExp) => at?.type === "CallExpression" && at.callee.type === "M…`.
10. Sets `length` to `(at: any) => at?.type === "MemberExpression" && !at.computed && at.property.name ==…`.
11. Sets `ZERO` to `{ ">": [0, true], "!==": [0, true], "!=": [0, true], ">=": [1, true], "===": [0, fa…`.
12. Sets `polarity` to `(test: any): boolean | undefined => { if (keyed) return call(test, /^has$/) && test…`.
13. Sets `says` to `(test: any, outcome: boolean): boolean | undefined => { if (test.type === "TSNonNul…`.
14. Sets `takes` to `(from: number) => { const to = node.range[0], methods = keyed ? /^(?:delete|clear)$…`.
15. Sets `fills` to `(statement: any): boolean => statement?.type === "BlockStatement" ? statement.body.…`.
16. Sets `leaves` to `(statement: any): boolean => /^(?:Return|Throw|Continue|Break)Statement$/.test(stat…`.
17. **Loops (for)** over `let at = node, parent = node.…; parent; at = parent, parent = parent.…`:
   1. Sets `loop` to `(parent.type === "WhileStatement" || parent.type === "ForStatement") && at === pare…`.
   2. Sets `test` to `loop ? parent.test : parent.type === "IfStatement" || parent.type === "ConditionalE…`.
   3. Sets `outcome` to `loop ? true : parent.type === "LogicalExpression" ? { "&&": true, "||": false }[par…`.
   4. **If** `test && test !== at && outcome !== undefined && says(test, outcome) === true &&…`:
      1. Returns `true`.
   5. **If** `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(parent.type)`:
      1. Returns `false`.
   6. Sets `body` to `parent.type === "BlockStatement" || parent.type === "Program" ? parent.body : paren…`.
   7. **If** `body?.slice(0, body.indexOf(at)).some((statement: any) => statement.type === "I…`:
      1. Returns `true`.
18. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L2570-L2632`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2570-2632` (offsets `150246..156240`, hash `d4eab9b79435`)

</details>

### `checkedOutside` (function)

- **Author intent (jsdoc):** Whether a value cast inside a callback was checked by a condition around the callback: `if (x !== undefined) run(() => x as T)`.
- **Inputs:** `sourceCode: any`, `node: any`, `value: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `text`: Calls `sourceCode.getText(value)`.
2. Sets `mentions` to `new RegExp(`(?:^|[^\\w$.])${text.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&")}(?![\\w$])`)`.
3. Sets `inner` to `false`.
4. **Loops (for)** over `let at = node.parent; at; at = at.parent`:
   1. **If** `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(at.type)`:
      1. **If** `inner && at.type === "FunctionDeclaration"`:
         1. Returns `false`.
      2. Mutates state: inner = true.
      3. **[Opaque expression]** `continue` (`eslint.ts:L2640`).
   2. **If** `!inner`:
      1. **[Opaque expression]** `continue` (`eslint.ts:L2641`).
   3. Sets `test` to `at.type === "IfStatement" || at.type === "ConditionalExpression" ? at.test : at.typ…`.
   4. **If** `test && mentions.test(sourceCode.getText(test))`:
      1. Returns `true`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L2635-L2646`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2635-2646` (offsets `156378..157116`, hash `df2bd67c2be3`)

</details>

### `reportCast` (function)

- **Author intent (jsdoc):** Reports a cast that hides what a value lacks: null or undefined it may hold, dropped without a check, or a required field an object literal does not have. A cast to a proof, a checked value or a secret is machine/casts' to answer.
- **Inputs:** `context: any`, `node: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `services` to `context.sourceCode.parserServices`.
2. Stores as `checker`: Calls `services?.program?.getTypeChecker()`.
3. Sets `map` to `services?.esTreeNodeToTSNodeMap`.
4. Sets `target` to `node.typeAnnotation`.
5. **If** `!checker || !map?.has(target) || LOOSE_CAST.test(target.type)`:
   1. Returns `void`.
6. Stores as `written`: Calls `context.sourceCode.getText(target)`.
7. **If** `written === "const"`:
   1. Returns `void`.
8. Stores as `value`: Calls `underLooseCasts(node.expression)`. *(callee intent: The value under casts to unknown or any, which pass a value through to a type it does not fit.)*
9. Stores as `targetType`: Calls `checker.getTypeFromTypeNode(map.get(target))`.
10. Sets `from` to `map.has(value) ? checker.getTypeAtLocation(map.get(value)) : undefined`.
11. **If** `from && dropsNullish(checker, from, targetType, !collectionRead(value) || membe…`:
   1. Sets `remedy` to `checkedOutside(context.sourceCode, node, value) ? "the check around the callback do…`.
   2. Calls `context.report({ node, message: `This cast to ${written} claims the value is there with…`.
   3. Returns `void`.
12. **If** `/\bSecret[A-Z0-9_]/.test(written) || [RUNTIME_BRAND_SYMBOLS, RUNTIME_CHECKED_SY…`:
   1. Returns `void`.
13. **If** `map.has(value) && checker.isTypeAssignableTo(checker.getTypeAtLocation(map.get(…`:
   1. Returns `void`.
14. Stores as `missing`: Calls `hiddenFields(checker, map, value, targetType, "", 0)`. *(callee intent: The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to.)*
15. **If** `missing.length === 0`:
   1. Returns `void`.
16. Sets `named` to `missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(", ")} and ${missi…`.
17. Calls `context.report({ node, message: `This cast to ${written} hides that the object has no $…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2649-L2675`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:2649-2675` (offsets `157356..159651`, hash `d08651b5d4c0`)

</details>

### `isRequireRuntime` (function)

- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `node?.type === "CallExpression" && !node.optional && node.callee?.type === "Identifier" &…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2677-L2683`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2677-2683` (offsets `159653..159904`, hash `afd97f071ddd`)

</details>

### `runtimeImportNamed` (function)

- **Inputs:** `node: any`, `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `isRuntime(node.source?.value) && (node.specifiers ?? []).find((specifier: any) => specifi…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2685-L2686`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:2685-2686` (offsets `159906..160151`, hash `87d9dd728755`)

</details>

### `runtimeImportNamespaces` (function)

- **Inputs:** `node: any`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `isRuntime(node.source?.value) ? (node.specifiers ?? []).filter((specifier: any) => specif…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2688-L2690`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/eslint.ts:2688-2690` (offsets `160153..160404`, hash `32b3acf69ed1`)

</details>

### `createMachineOnlyRule` (function)

- **Inputs:** `canonicalRoot: string | undefined`, `what: string`, `where: (base: string, cwd: string, filename: string) =…`, `message: string`
- **Contract (declared/inferred):** Returns `{ meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?: undefined; ImportE…`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `create(context)`:
      1. Sets `base` to `canonicalRoot ?? canonicalPath(context.cwd)`.
      2. **If** `where(base, context.cwd, context.filename)`:
         1. Returns `{}`.
      3. Sets `spaces` to `new Set<string>()`.
      4. **Implements service methods:**
         **Method** `ImportDeclaration(node)`:
            1. Stores as `named`: Calls `runtimeImportNamed(node, what)`.
            2. **If** `named`:
               1. Calls `context.report({ node: named, message })`.
            3. **Loops (for-of)** over `const name of runtimeImportNamespaces(node)`:
               1. Calls `spaces.add(name)`.
         **Method** `ExportNamedDeclaration(node)`:
            1. **If** `!isRuntime(node.source?.value)`:
               1. Returns `void`.
            2. **Loops (for-of)** over `const specifier of node.specifiers ?? []`:
               1. **If** `specifier.type === "ExportSpecifier" && (specifier.local?.name ?? specifier.loc…`:
                  1. Calls `context.report({ node: specifier, message })`.
         **Method** `ExportAllDeclaration(node)`:
            1. **If** `isRuntime(node.source?.value)`:
               1. Calls `context.report({ node, message })`.
         **Method** `ImportExpression(node)`:
            1. **If** `isRuntime(extractStaticString(node.source))`:
               1. Calls `context.report({ node, message })`.
         **Method** `CallExpression(node)`:
            1. **If** `isRequireRuntime(node)`:
               1. Calls `context.report({ node, message })`.
         **Method** `VariableDeclarator(node)`:
            1. **If** `node.init?.type !== "Identifier" || !spaces.has(node.init.name)`:
               1. Returns `void`.
            2. **If** `node.id?.type === "Identifier"`:
               1. Calls `spaces.add(node.id.name)`.
               2. Returns `void`.
            3. **If** `node.id?.type !== "ObjectPattern"`:
               1. Returns `void`.
            4. **Loops (for-of)** over `const prop of node.id.properties ?? []`:
               1. Sets `key` to `prop.type === "Property" ? (prop.computed ? (prop.key?.type === "Literal" ? String(…`.
               2. **If** `key === what`:
                  1. Calls `context.report({ node: prop, message })`.
         **Method** `MemberExpression(node)`:
            1. **If** `node.object?.type === "Identifier" && spaces.has(node.object.name) && memberPro…`:
               1. Calls `context.report({ node, message })`.

<details>
<summary>Details & Provenance (`eslint.ts:L2692-L2738`, status: explained)</summary>

- Raw return type: `{ meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?: undefined; ImportE…`
- Source span: `packages/vibestack/src/eslint.ts:2692-2738` (offsets `160406..162602`, hash `50d4101978de`)

</details>

### `importedName` (function)

- **Author intent (jsdoc):** What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console.
- **Inputs:** `def: any`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `source` to `def?.type === "ImportBinding" ? def.parent?.source?.value : undefined`.
2. Sets `module` to `source === "effect" ? "" : /^(?:node:)?console$/.test(source ?? "") ? "console" : /…`.
3. **If** `module === undefined`:
   1. Returns `undefined`.
4. Sets `imported` to `def.node.type === "ImportSpecifier" ? def.node.imported?.name ?? def.node.imported?…`.
5. Returns `imported === undefined ? module || undefined : module ? `${module}.${imported}` : imported`.

<details>
<summary>Details & Provenance (`eslint.ts:L2741-L2747`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:2741-2747` (offsets `162808..163360`, hash `1ee489516121`)

</details>

### `dottedName` (function)

- **Author intent (jsdoc):** What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log.
- **Inputs:** `context: any`, `node: any`, `seen: Set<unknown>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `at`: Calls `bare(node)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
2. **If** `at?.type === "Identifier"`:
   1. Sets `def` to `variableOf(context.sourceCode, at)?.defs[0]`.
   2. Stores as `imported`: Calls `importedName(def)`. *(callee intent: What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console.)*
   3. **If** `imported`:
      1. Returns `imported`.
   4. Sets `declarator` to `def?.type === "Variable" && def.node.parent?.kind === "const" && def.node.init && !…`.
   5. **If** `!declarator`:
      1. Returns `at.name`.
   6. Calls `seen.add(declarator)`.
   7. **If** `declarator.id === def.name`:
      1. Returns `/^(?:Identifier|MemberExpression|ChainExpression)$/.test(declarator.init.type) ? dottedNa…`.
   8. Stores as `bound`: Calls `constBinding(context, at)`. *(callee intent: The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.)*
   9. Sets `object` to `bound?.key !== undefined && !bound.defaulted ? dottedName(context, bound.init, seen…`.
   10. Returns `object ? (/^(?:globalThis|window|self)$/.test(object) ? bound!.key : `${object}.${bound!.…`.
3. Sets `object` to `at?.type === "MemberExpression" ? dottedName(context, at.object, seen) : undefined`.
4. Sets `property` to `object && memberPropName(at)`.
5. Returns `property && (/^(?:globalThis|window|self)$/.test(object) ? property : `${object}.${proper…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2749-L2766`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/eslint.ts:2749-2766` (offsets `163576..164785`, hash `4483f2221b32`)

</details>

### `speaks` (function)

- **Author intent (jsdoc):** Whether a callee speaks what it is given: a log, an annotation, a defect, String, or an error the platform prints, called with or without `new`.
- **Inputs:** `context: any`, `callee: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `name` to `dottedName(context, callee) ?? ""`.
2. Stores as `at`: Calls `bare(callee)`. *(callee intent: An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.)*
3. Returns `SPOKEN.test(name) || (BUILTIN_ERRORS.test(name) && (at?.type !== "Identifier" || at.name …`.

<details>
<summary>Details & Provenance (`eslint.ts:L2768-L2772`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2768-2772` (offsets `164938..165205`, hash `c328e5555d7e`)

</details>

### `fieldsOf` (function)

- **Author intent (jsdoc):** The fields of a one-line interface body, `name: SecretName; sent: number`, split where no bracket is open.
- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `fields` to `new Map<string, string>()`.
2. Sets `depth` to `0`.
3. Sets `start` to `0`.
4. **Loops (for)** over `let i = 0; i <= body.length; i++`:
   1. Sets `c` to `body[i]`.
   2. **If** `c === "{" || c === "(" || c === "[" || c === "<"`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `c === "}" || c === ")" || c === "]" || c === ">"`:
            1. Mutates state: Decrements `depth`.
            **Otherwise:**
               1. **If** `(c === ";" && depth === 0) || i === body.length`:
                  1. Stores as `field`: Calls `/^\s*(?:readonly\s+)?(\w+)\??\s*:\s*([\s\S]*?)\s*$/.exec(body.slice(start, i))`.
                  2. **If** `field`:
                     1. Mutates state: Stores `field[1]!` → `field[2]!` in `fields`.
                  3. Mutates state: start = i + 1.
5. Returns `fields`.

<details>
<summary>Details & Provenance (`eslint.ts:L2777-L2792`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/eslint.ts:2777-2792` (offsets `165617..166212`, hash `7b682b4f3116`)

</details>

### `genModule` (function)

- **Author intent (jsdoc):** What the generated module a file imports declares, read from its gen/<name>.ts; nothing when that cannot be read.
- **Inputs:** `file: string`, `source: string`
- **Contract (declared/inferred):** Returns `GenModule | undefined`

**Execution sequence:**
1. Sets `target` to ``${resolve(dirname(file), source).replace(/\.effect\.vibe$|\.[cm]?[jt]s$|\.vibe$/, …`.
2. **Runs protected scope** with failure handling:
   1. Sets `mtime` to `statSync(target).mtimeMs`.
   2. Stores as `cached`: Calls `genModuleCache.get(target)`.
   3. **If** `cached?.mtime === mtime`:
      1. Returns `cached.module`.
   4. Stores as `text`: Calls `readFileSync(target, "utf8")`.
   5. Sets `names` to `new Set([...text.matchAll(/^export type (\w+) = Secret</gm)].map((match) => match[1…`.
   6. Sets `fields` to `new Map([...text.matchAll(/^export interface (\w+) \{(.*)\}\s*$/gm)].map((match) =>…`.
   7. Sets `module` to `{ names, fields }`.
   8. Mutates state: Stores `target` → `{ mtime, module }` in `genModuleCache`.
   9. Returns `module`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`eslint.ts:L2794-L2809`, status: explained)</summary>

- Raw return type: `GenModule | undefined`
- Source span: `packages/vibestack/src/eslint.ts:2794-2809` (offsets `166334..167113`, hash `ad058165175d`)

</details>

### `boundIn` (function)

- **Author intent (jsdoc):** Where a name in a pattern is bound: the type written on it or on the pattern it is in, or, without one, the outermost pattern; and the keys it is read by from there.
- **Inputs:** `name: any`
- **Contract (declared/inferred):** Returns `{ type?: any; top: any; path: KeyPath; }`

**Execution sequence:**
1. Sets `path` to `[]`.
2. Sets `at` to `name`.
3. **Loops (for)** over `; ; `:
   1. **If** `at.typeAnnotation`:
      1. Returns `{ type: at.typeAnnotation, top: at, path }`.
   2. Sets `parent` to `at.parent`.
   3. **If** `parent?.type === "AssignmentPattern" && parent.left === at`:
      1. Mutates state: at = parent.
      **Otherwise:**
         1. **If** `parent?.type === "RestElement"`:
            1. **If** `parent.parent?.type === "ObjectPattern" || parent.parent?.type === "ArrayPatter…`:
               1. Calls `path.unshift("...")`.
            2. Mutates state: at = parent.
            **Otherwise:**
               1. **If** `parent?.type === "Property" && parent.value === at && parent.parent?.type === "…`:
                  1. Sets `key` to `parent.computed ? extractStaticString(parent.key) : parent.key?.name ?? parent.key?…`.
                  2. **If** `key === undefined`:
                     1. Returns `{ top: at, path: ["?"] }`.
                  3. Calls `path.unshift(String(key))`.
                  4. Mutates state: at = parent.parent.
                  **Otherwise:**
                     1. **If** `parent?.type === "ArrayPattern"`:
                        1. Calls `path.unshift(parent.elements.indexOf(at))`.
                        2. Mutates state: at = parent.
                        **Otherwise:**
                           1. Returns `{ top: at, path }`.

<details>
<summary>Details & Provenance (`eslint.ts:L2820-L2840`, status: explained)</summary>

- Raw return type: `{ type?: any; top: any; path: KeyPath; }`
- Source span: `packages/vibestack/src/eslint.ts:2820-2840` (offsets `168192..169181`, hash `e91bf71b97fd`)

</details>

### `syntacticSecrets` (function)

- **Author intent (jsdoc):** Where a file has no types, as a `.vibe` file has not, what holds a secret by what it says: a name declared with a type its generated module declares secret, or a part of one read by its field or its index, a field of a state its generated module declares with one, a name bound to one by a declaration never assigned again, a value decoded through `Schemas.Secret…`, and a list or a record of one.
- **Inputs:** `context: any`
- **Contract (declared/inferred):** Returns `{ holds: (node: any) => boolean; holdsAt: (node: any, path: KeyPath) => boolean; visitors: Visitors; }`

**Execution sequence:**
1. Sets `imports` to `new Map<string, { module: GenModule | undefined; name: string }>()`.
2. Sets `spaces` to `new Map<string, GenModule | undefined>()`.
3. Sets `schemas` to `new Map<string, GenModule | undefined>()`.
4. Sets `aliases` to `new Map<string, any>()`.
5. Sets `interfaces` to `new Map<string, any>()`.
6. Sets `secret` to `(module: GenModule | undefined, name: string | undefined) => name !== undefined && …`.
7. Sets `genText` to `(module: GenModule, text: string, path: KeyPath, depth: number): boolean => { const…`.
8. Sets `genAt` to `(module: GenModule | undefined, name: string, path: KeyPath, depth = 4): boolean =>…`.
9. Sets `members` to `(list: any[], path: KeyPath, depth: number): boolean => { if (path.length === 0) re…`.
10. Sets `element` to `(type: any, path: KeyPath, depth: number): boolean => path.length === 0 || typeof p…`.
11. Sets `secretAt` to `(type: any, path: KeyPath, depth = 4): boolean => { if (depth < 0) return false swi…`.
12. Sets `schemaOf` to `(node: any): boolean => { if (node?.type !== "MemberExpression") return false const…`.
13. Sets `decoder` to `(call: any): boolean => call?.type === "CallExpression" && call.callee?.type === "M…`.
14. Sets `unwrapped` to `(node: any): any => node?.type === "AwaitExpression" || (node?.type === "YieldExpre…`.
15. Sets `decoded` to `(init: any, depth = 3): boolean => { const at = bare(unwrapped(init)) if (at?.type …`.
16. Sets `valueAt` to `(node: any, path: KeyPath, depth: number): boolean => { const at = unwrapped(node) …`.
17. Sets `holds` to `(node: any): boolean => valueAt(node, [], 3)`.
18. Sets `holdsAt` to `(node: any, path: KeyPath): boolean => valueAt(node, path, 3)`.
19. Sets `declare` to `(node: any) => { const declared = node?.type === "ExportNamedDeclaration" ? node.de…`.
20. Sets `visitors` to `{ Program(node) { for (const statement of node.body ?? []) declare(statement) }, }`.
21. Returns `{ holds, holdsAt, visitors }`.

<details>
<summary>Details & Provenance (`eslint.ts:L2847-L2978`, status: explained)</summary>

- Raw return type: `{ holds: (node: any) => boolean; holdsAt: (node: any, path: KeyPath) => boolean; visitors: Visitors; }`
- Source span: `packages/vibestack/src/eslint.ts:2847-2978` (offsets `169600..179805`, hash `01c8d1d059ab`)

</details>

### `typeArgumentsOf` (function)

- **Author intent (jsdoc):** The type arguments of a generic type, `[A, E, R]` of an `Effect<A, E, R>`; none of another type.
- **Inputs:** `checker: any`, `type: any`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns `checker.getTypeArguments && type?.objectFlags & 4 ? [...checker.getTypeArguments(type)] :…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2981`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/eslint.ts:2981-2981` (offsets `179911..180063`, hash `be9687227d55`)

</details>

### `parameterTypes` (function)

- **Author intent (jsdoc):** The types of the parameters of the functions a contextual type allows, as `sink` sees them.
- **Inputs:** `checker: any`, `type: any`, `at: any`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns result of: Calls `(type ? (type.isUnion?.() ? type.types : [type]) : []) .flatMap((member: any) => checke…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2983-L2985`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/eslint.ts:2983-2985` (offsets `180163..180508`, hash `694084072639`)

</details>

### `pipeStage` (function)

- **Author intent (jsdoc):** Whether a call is a stage of a pipe, `x.pipe(stage)` or `pipe(x, stage)`.
- **Inputs:** `call: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `pipe` to `call.parent`.
2. Returns `pipe?.type === "CallExpression" && pipe.arguments.includes(call) && /^(?:pipe|.*\.pipe)$/…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2987-L2990`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2987-2990` (offsets `180590..180863`, hash `8b1f9b1c1908`)

</details>

### `sinkTakesSecret` (function)

- **Author intent (jsdoc):** Whether a function given as a value, a log or String, is called with a secret: what the call it is given to passes it, or, in a pipe, the value that flows into its stage, the `A` of an `Effect<A, E, R>` and never the failure or the services it needs. `Effect.orDie` speaks the failure, the `E`, as a defect.
- **Inputs:** `checker: any`, `services: any`, `secretIn: (type: any, depth: number) => boolean`, `call: any`, `sink: any`, `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `at`: Calls `services.esTreeNodeToTSNodeMap.get(sink)`.
2. Stores as `given`: Calls `parameterTypes(checker, checker.getContextualType(at), at)`. *(callee intent: The types of the parameters of the functions a contextual type allows, as `sink` sees them.)*
3. **If** `name === "Effect.orDie"`:
   1. Returns result of: Calls `given.some((type: any) => secretIn(typeArgumentsOf(checker, type)[1], 3))`.
4. **If** `given.some((type: any) => secretIn(type, 3))`:
   1. Returns `true`.
5. **If** `!pipeStage(call) || !given.every((type: any) => type.flags & 3)`:
   1. Returns `false`.
6. Returns result of: Calls `parameterTypes(checker, checker.getContextualType(services.esTreeNodeToTSNodeMap.get(ca…`.

<details>
<summary>Details & Provenance (`eslint.ts:L2996-L3005`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:2996-3005` (offsets `181189..181965`, hash `66dfb44318ff`)

</details>

### `createMachinePlugin` (function)

- **Author intent (jsdoc):** What only the types cannot hold the machine runtime to, which each package imports from its own gen/_machine.ts (units.ts). A proof is made by generated code alone, and a sender by a module named `*.auth.*` alone; neither a proof, a receipt nor a sender is asserted with `as`; `parseSender`, which reads the sender a stored log recorded, is never given what a request carried; what a `declassifyTo<Sink>` function releases is named in a module named `*.egress.*` alone, and goes there into its sink alone; and a package imports no other package's copy, whose proofs and senders its own would not accept.
- **Inputs:** `root?: string`
- **Contract (declared/inferred):** Returns `{ rules: { proofs: { meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?:…`

**Execution sequence:**
1. Sets `canonicalRoot` to `root ? canonicalPath(root) : undefined`.
2. Sets `within` to `(node: any, visit: (inner: any) => boolean): boolean => { if (!node || typeof node.…`.
3. Stores as `proofsRule`: Calls `createMachineOnlyRule(canonicalRoot, "prove", (base, cwd, filename) => isPackageGenFile…`.
4. Stores as `sendersRule`: Calls `createMachineOnlyRule(canonicalRoot, "authenticated", (base, cwd, filename) => { const …`.
5. Sets `castsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const bran…`.
6. Sets `requestsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const from…`.
7. Sets `egressRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const base…`.
8. Sets `ownRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const refu…`.
9. Returns `{ rules: { proofs: proofsRule, senders: sendersRule, casts: castsRule, requests: requests…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3015-L3257`, status: explained)</summary>

- Raw return type: `{ rules: { proofs: { meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?:…`
- Source span: `packages/vibestack/src/eslint.ts:3015-3257` (offsets `182597..202580`, hash `2dadda4b2b88`)

</details>

### `machineRules` (exported function)

- **Author intent (jsdoc):** The machine rules on `files`: what `vibestackConfig` applies to every script, for a project that writes its own config.
- **Inputs:** `files: string[]`, `root?: string`
- **Contract (declared/inferred):** Returns `FlatConfig`

**Execution sequence:**
1. Returns `{ files, plugins: { machine: createMachinePlugin(root) }, rules: { "machine/proofs": "err…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3260-L3266`, status: explained)</summary>

- Raw return type: `FlatConfig`
- Source span: `packages/vibestack/src/eslint.ts:3260-3266` (offsets `202709..203040`, hash `8027bedb51a8`)

</details>

### `asConfigArray` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `FlatConfig[]`

**Execution sequence:**
1. **If** `!value`:
   1. Returns `[]`.
2. Returns `Array.isArray(value) ? value as FlatConfig[] : [value as FlatConfig]`.

<details>
<summary>Details & Provenance (`eslint.ts:L3268-L3271`, status: explained)</summary>

- Raw return type: `FlatConfig[]`
- Source span: `packages/vibestack/src/eslint.ts:3268-3271` (offsets `203042..203200`, hash `c4a715908906`)

</details>

### `mergeSettings` (function)

- **Inputs:** `base: Record<string, unknown> | undefined`, `extra: Record<string, unknown> | undefined`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `!extra`:
   1. Returns `base`.
2. **If** `!base`:
   1. Returns `extra`.
3. Sets `merged` to `{ ...base }`.
4. **Loops (for-of)** over `const [key, value] of Object.entries(extra)`:
   1. Sets `existing` to `merged[key]`.
   2. **If** `existing && typeof existing === "object" && !Array.isArray(existing) && value &…`:
      1. Mutates state: merged[key] = { ...(existing as Record<string, unknown>), ...(value as Re….
      **Otherwise:**
         1. Mutates state: merged[key] = value.
5. Returns `merged`.

<details>
<summary>Details & Provenance (`eslint.ts:L3273-L3289`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/eslint.ts:3273-3289` (offsets `203202..203864`, hash `f1cd9adcdce7`)

</details>

### `scopeEntries` (function)

- **Inputs:** `entries: readonly FlatConfig[]`, `files: string[]`, `extra: Partial<FlatConfig>`
- **Contract (declared/inferred):** Returns `FlatConfig[]`

**Execution sequence:**
1. Returns result of: Calls `entries.map((entry) => { const mergedSettings = mergeSettings( entry.settings as Record…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3291-L3305`, status: explained)</summary>

- Raw return type: `FlatConfig[]`
- Source span: `packages/vibestack/src/eslint.ts:3291-3305` (offsets `203866..204470`, hash `e8f4efa16c71`)

</details>

### `createReactEntries` (function)

- **Inputs:** `react: any`, `reactHooks: any`, `ignores: string[]`
- **Contract (declared/inferred):** Returns `FlatConfig[]`

**Execution sequence:**
1. Stores as `reactConfigs`: Calls `asConfigArray(react?.configs?.["recommended-type-checked"])`.
2. Sets `hooksConfigs` to `reactHooks ? [{ plugins: { "react-hooks": reactHooks }, rules: CLASSIC_HOOK_RULES }…`.
3. Sets `combined` to `[...reactConfigs, ...hooksConfigs]`.
4. Stores as `reactRulesObj`: Calls `reactConfigs.reduce<Record<string, unknown>>((acc, c) => ({ ...acc, ...(c.rules ?? {}) …`.
5. Sets `deduped` to `reactHooks ? Object.fromEntries( (["rules-of-hooks", "exhaustive-deps"] as const) .…`.
6. Returns result of: Calls `scopeEntries(combined, ["**/*.tsx"], { ...(ignores.length ? { ignores } : {}), rules: d…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3312-L3327`, status: explained)</summary>

- Raw return type: `FlatConfig[]`
- Source span: `packages/vibestack/src/eslint.ts:3312-3327` (offsets `204595..205449`, hash `29a87a73d66b`)

</details>

### `createVibestackVersionPlugin` (function)

- **Contract (declared/inferred):** Returns `{ rules: { version: { meta: { type: "problem"; schema: { type: string; properties: { current: { type: string; }; latest: { type: string; }; mode: { type: string; }; movingLatestUr…`

**Execution sequence:**
1. Sets `evaluate` to `(context: any) => { const raw = (context.options?.[0] ?? {}) as { current?: string …`.
2. Sets `reportAtTop` to `(context: any, node: AstNode, message: string) => { context.report({ node, loc: { s…`.
3. Sets `versionRule` to `{ meta: { type: "problem" as const, schema: VERSION_RULE_SCHEMA }, create(context: …`.
4. Sets `majorVersionRule` to `{ meta: { type: "suggestion" as const, schema: VERSION_RULE_SCHEMA }, create(contex…`.
5. Returns `{ rules: { version: versionRule, "major-version": majorVersionRule } }`.

<details>
<summary>Details & Provenance (`eslint.ts:L3346-L3410`, status: explained)</summary>

- Raw return type: `{ rules: { version: { meta: { type: "problem"; schema: { type: string; properties: { current: { type: string; }; latest: { type: string; }; mode: { type: string; }; movingLatestUr…`
- Source span: `packages/vibestack/src/eslint.ts:3346-3410` (offsets `205962..208396`, hash `d2dddfb30ecd`)

</details>

### `createVersionEntries` (function)

- **Inputs:** `root: string`, `versionCheck: boolean | VibestackVersionCheckOptions | undefi…`, `tsPlugin: any`
- **Contract (declared/inferred):** Returns `FlatConfig[]`

**Execution sequence:**
1. **If** `versionCheck === false`:
   1. Returns `[]`.
2. Stores as `info`: Calls `detectProjectVibestack(root)`.
3. **If** `info.mode === "authoring" || info.mode === "none" || !info.version`:
   1. Returns `[]`.
4. Sets `opts` to `typeof versionCheck === "object" ? versionCheck : {}`.
5. Sets `env` to `opts.env ?? process.env`.
6. **If** `info.isLocalLink && env.VIBESTACK_CHECK_VERSION !== "1" && !env.VIBESTACK_LATES…`:
   1. Returns `[]`.
7. Sets `majorMode` to `opts.major ?? "notice"`.
8. Stores as `latest`: Calls `resolveLatestVersionSync({ ...(opts.cacheFile ? { cacheFile: opts.cacheFile } : {}), en…`.
9. Sets `ruleOptions` to `{ current: info.version, latest: latest ?? "", mode: info.mode, movingLatestUrl: in…`.
10. Sets `rules` to `{ "vibestack/version": ["error", ruleOptions], ...(majorMode === "warn" ? { "vibest…`.
11. Sets `entry` to `{ name: "vibestack/version", files: ESLINT_CONFIG_FILES, plugins: { vibestack: crea…`.
12. **If** `tsPlugin?.parser && isEslintParser(tsPlugin.parser)`:
   1. Mutates state: entry.languageOptions = { parser: createGuardedParser(tsPlugin.parser), parserOptio….
13. Returns `[entry]`.

<details>
<summary>Details & Provenance (`eslint.ts:L3412-L3453`, status: explained)</summary>

- Raw return type: `FlatConfig[]`
- Source span: `packages/vibestack/src/eslint.ts:3412-3453` (offsets `208398..210065`, hash `e3e1be9a5612`)

</details>

### `scopeToTsx` (function)

- **Inputs:** `patterns: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const pattern of patterns`:
   1. **If** `pattern.endsWith("/**")`:
      1. Calls `out.push(`${pattern}/*.tsx`)`.
      **Otherwise:**
         1. **If** `pattern.endsWith("/**/*")`:
            1. Calls `out.push(`${pattern}.tsx`)`.
            **Otherwise:**
               1. **If** `/\.\{[^}]*\}$/.test(pattern)`:
                  1. Calls `out.push(pattern.replace(/\.\{[^}]*\}$/, ".tsx"))`.
                  **Otherwise:**
                     1. **If** `/\.[a-z]+$/i.test(pattern)`:
                        1. **If** `pattern.endsWith(".tsx")`:
                           1. Calls `out.push(pattern)`.
                        **Otherwise:**
                           1. Calls `out.push(`${pattern.replace(/\/+$/, "")}/**/*.tsx`)`.
3. Returns `[...new Set(out)]`.

<details>
<summary>Details & Provenance (`eslint.ts:L3460-L3470`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/eslint.ts:3460-3470` (offsets `210353..210885`, hash `f1c894f075e8`)

</details>

### `jsxName` (function)

- **Author intent (jsdoc):** The name of a JSX element or attribute as written: `a`, `Popover.Trigger`, `aria-label`.
- **Inputs:** `name: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `name?.type === "JSXMemberExpression"`:
   1. Returns ``${jsxName(name.object)}.${name.property.name}``.
2. **If** `name?.type === "JSXNamespacedName"`:
   1. Returns ``${name.namespace.name}:${name.name.name}``.
3. Returns `name?.type === "JSXIdentifier" ? name.name : ""`.

<details>
<summary>Details & Provenance (`eslint.ts:L3484-L3488`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:3484-3488` (offsets `211807..212094`, hash `98bd1856266c`)

</details>

### `jsxAttribute` (function)

- **Author intent (jsdoc):** The attribute of a JSX element with this name.
- **Inputs:** `element: any`, `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `element.openingElement.attributes.find((attribute: any) => attribute.type === "JSXAttri…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3491-L3493`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/eslint.ts:3491-3493` (offsets `212150..212347`, hash `044d50edaf37`)

</details>

### `namesControl` (function)

- **Author intent (jsdoc):** Whether JSX children give a screen reader something to say: text, an expression, an image with alt text, a labelled element, or a component that may render text and is no icon. Nothing under aria-hidden counts.
- **Inputs:** `children: readonly any[]`, `icons: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `children.some((child) => { if (child.type === "JSXText") return /\S/.test(child.value) …`.

<details>
<summary>Details & Provenance (`eslint.ts:L3496-L3510`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:3496-3510` (offsets `212567..213598`, hash `090549706b9a`)

</details>

### `namedElsewhere` (function)

- **Author intent (jsdoc):** Whether a button or link takes its name from elsewhere: as the slot child of asChild, as children passed as a prop, or as an element passed in a prop, which the component fills with its own children or a translation.
- **Inputs:** `element: any`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `parent` to `element.parent`.
2. **If** `parent?.type === "JSXElement" && jsxAttribute(parent, "asChild")`:
   1. Returns `true`.
3. **If** `parent?.type === "Property" && parent.value === element && !parent.computed && …`:
   1. Returns `true`.
4. **Loops (for)** over `let up = parent; up; up = up.parent`:
   1. **If** `up.type === "JSXAttribute"`:
      1. Returns `true`.
   2. **If** `!["JSXExpressionContainer", "ObjectExpression", "ArrayExpression", "Property"].…`:
      1. Returns `false`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`eslint.ts:L3513-L3522`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/eslint.ts:3513-3522` (offsets `213824..214373`, hash `98528cad570f`)

</details>

### `scopeToCn` (function)

- **Inputs:** `patterns: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const pattern of patterns`:
   1. **If** `pattern.endsWith("/**")`:
      1. Calls `out.push(`${pattern}/cn.ts`)`.
      **Otherwise:**
         1. **If** `pattern.endsWith("/**/*")`:
            1. Calls `out.push(`${pattern.slice(0, -1)}cn.ts`)`.
            **Otherwise:**
               1. **If** `/\/\*\*\/\*\.\{[^}]*\}$/.test(pattern)`:
                  1. Calls `out.push(pattern.replace(/\/\*\*\/\*\.\{[^}]*\}$/, "/**/cn.ts"))`.
                  **Otherwise:**
                     1. **If** `!/\.[a-z]+$/i.test(pattern)`:
                        1. Calls `out.push(`${pattern.replace(/\/+$/, "")}/**/cn.ts`)`.
3. Returns `[...new Set(out)]`.

<details>
<summary>Details & Provenance (`eslint.ts:L3550-L3559`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/eslint.ts:3550-3559` (offsets `215812..216322`, hash `ea4d325ec103`)

</details>

### `vibePattern` (function)

- **Author intent (jsdoc):** The `.vibe` and `.vibex` files beside what an `own` pattern names.
- **Inputs:** `pattern: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `pattern.endsWith("/**") ? `${pattern}/*.{vibe,vibex}` : pattern.endsWith("/**/*") ? `${pa…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3562-L3566`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/eslint.ts:3562-3566` (offsets `216398..216777`, hash `f62ec57a5da9`)

</details>

### `refuseWeakened` (function)

- **Author intent (jsdoc):** Refuses an `extra` entry that sets one of those rules to anything but an error.
- **Inputs:** `extra: readonly FlatConfig[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const entry of extra`:
   1. **Loops (for-of)** over `const [rule, setting] of Object.entries((entry?.rules ?? {}) as Record<str…`:
      1. Sets `severity` to `Array.isArray(setting) ? setting[0] : setting`.
      2. **If** `UNWEAKENED.test(rule) && severity !== "error" && severity !== 2`:
         1. **Throws** `new Error(`vibestackConfig: extra sets ${rule} to ${JSON.stringify(severity)}. …`.

<details>
<summary>Details & Provenance (`eslint.ts:L3570-L3577`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/eslint.ts:3570-3577` (offsets `217079..217675`, hash `dab0b927135a`)

</details>

### `vibestackConfig` (exported function)

- **Author intent (jsdoc):** Reusable ESLint flat-config preset for Vibestack repositories. Consumers pass the ESLint plugins installed in their own project, keeping `eslint.config.js` concise while enforcing stack rules, workspace boundaries, design-system tokens, code discipline, and barrel-only exports.
- **Inputs:** `options: VibestackConfigOptions`
- **Contract (declared/inferred):** Returns `FlatConfig[]`

**Execution sequence:**
1. Sets `{ root, plugins, design, extra = [] }` to `options`.
2. Calls `refuseWeakened(extra)`. *(callee intent: Refuses an `extra` entry that sets one of those rules to anything but an error.)*
3. Sets `tsx` to `options.tsx ?? ["packages/ui/**/*.{ts,tsx}", "apps/**/*.{ts,tsx}"]`.
4. Sets `own` to `options.own ?? ["apps/**", "packages/**"]`.
5. Sets `uiPackage` to `options.uiPackage ?? "packages/ui"`.
6. Sets `untyped` to `options.untyped ?? ["*.{js,ts}", "**/alchemy.run.ts", "**/deploy/**", "**/.storyboo…`.
7. Sets `commented` to `options.commented ?? {}`.
8. Sets `scheduled` to `options.scheduled ?? {}`.
9. Sets `jsPlugin` to `plugins.js`.
10. Sets `tsPlugin` to `plugins.tseslint`.
11. Sets `vibeParser` to `plugins.vibelang`.
12. Sets `genIgnores` to `[...new Set(["gen/", "apps/*/gen/", "packages/*/gen/", ...workspaceMemberDirs(root)…`.
13. Sets `entries` to `[ { ignores: [...DEFAULT_IGNORES, ...genIgnores, ...(options.ignores ?? [])] }, { l…`.
14. Sets `generalRules` to `{ "no-restricted-imports": ["error", { patterns: STACK_IMPORT_PATTERNS }], "no-rege…`.
15. Sets `generalEntry` to `{ files: CODE_FILES, rules: generalRules }`.
16. **If** `plugins.boundaries`:
   1. Mutates state: generalEntry.plugins = { boundaries: plugins.boundaries }.
   2. Mutates state: generalEntry.settings = { "boundaries/elements": [{ type: "package", pattern: ["pac….
   3. Mutates state: generalRules["boundaries/dependencies"] = ["error", { default: "disallow", policies: [{ from: { eleme….
   4. Mutates state: generalRules["boundaries/no-unknown-dep… = "error".
17. Calls `entries.push(generalEntry)`.
18. Calls `entries.push({ files: TS_FILES, languageOptions: { parserOptions: { projectService: tru…`.
19. Calls `entries.push({ ignores: ["**/test/**"], rules: { "max-lines-per-function": ["error", { …`.
20. **If** `vibeParser`:
   1. Stores as `disableTyped`: Calls `asConfigArray(tsPlugin?.configs?.disableTypeChecked)`.
   2. Calls `entries.push(...scopeEntries(disableTyped.length ? disableTyped : [{}], ["**/*.{vibe,vi…`.
21. Sets `noReact` to `{ regex: "^react(?:-dom)?(?:/|$)", message: "Domain, contract, driver and shell cod…`.
22. Sets `noEmulator` to `{ regex: "^vibestack/emulate(?:/|$)", message: `An emulator stands in for a service…`.
23. Sets `shellFiles` to `["**/*.{schema,contract}.ts", "**/test/drivers/**", "**/*.vibe"]`.
24. Sets `appSource` to `["apps/*/src/**", "**/apps/*/src/**"]`.
25. Sets `cliSource` to `["apps/cli/src/**", "**/apps/cli/src/**"]`.
26. Calls `entries.push( { files: shellFiles, rules: { "no-restricted-imports": ["error", { patter…`.
27. **If** `plugins.react || plugins.reactHooks`:
   1. Calls `entries.push(...createReactEntries(plugins.react, plugins.reactHooks, untyped))`.
28. **If** `tsPlugin?.configs?.disableTypeChecked && untyped.length`:
   1. Calls `entries.push(...scopeEntries(asConfigArray(tsPlugin.configs.disableTypeChecked), untype…`.
29. **If** `plugins.refresh && own.length`:
   1. Stores as `refreshFiles`: Calls `scopeToTsx(own)`.
   2. **If** `refreshFiles.length`:
      1. Calls `entries.push(...scopeEntries(asConfigArray((plugins.refresh as any)?.configs?.vite), re…`.
30. **If** `design && plugins.tailwind`:
   1. Stores as `tokensFile`: Builds path from `root` / `design` / `"tokens.json"`.
   2. **If** `existsSync(tokensFile)`:
      1. Stores as `tokens`: Calls `parseTokens(JSON.parse(readFileSync(tokensFile, "utf8")))`.
      2. Stores as `dsConfigs`: Calls `designSystem({ tailwind: plugins.tailwind, tokens, entryPoint: join(root, design, "gene…`.
      3. Stores as `tsxOnly`: Calls `scopeToTsx(tsx)`.
      4. Sets `tailwindFiles` to `[...new Set([...tsxOnly, ...scopeToCn(tsx)])]`.
      5. **Loops (for-of)** over `const entry of dsConfigs as unknown as FlatConfig[]`:
         1. Sets `onlyTsx` to `Array.isArray(entry.files) && entry.files.length > 0 && entry.files.every((pattern)…`.
         2. Sets `scopedFiles` to `onlyTsx ? tsxOnly : tailwindFiles`.
         3. **If** `scopedFiles.length === 0`:
            1. **[Opaque expression]** `continue` (`eslint.ts:L3690`).
         4. Calls `entries.push(...scopeEntries([entry], scopedFiles, onlyTsx ? {} : { ignores: TAILWIND_I…`.
31. **If** `uiPackage && tsx.length`:
   1. Calls `entries.push({ files: tsx, ignores: [`${uiPackage}/**`], plugins: { a11y: { rules: { na…`.
32. Calls `entries.push(...extra)`.
33. Calls `entries.push(machineRules([...TS_FILES, ...(vibeParser ? ["**/*.{vibe,vibex}"] : [])], …`.
34. **If** `own.length`:
   1. Stores as `codePlugin`: Calls `createCodePlugin(root, { commented, scheduled, uiPackage })`.
   2. Sets `ownVibe` to `vibeParser ? own.map(vibePattern) : []`.
   3. **If** `tsPlugin?.parser && isEslintParser(tsPlugin.parser)`:
      1. Calls `entries.push({ files: own, ignores: ["**/*.{vibe,vibex}"], languageOptions: { parser: c…`.
   4. **If** `vibeParser`:
      1. Calls `entries.push({ files: ownVibe, languageOptions: { parser: createGuardedParser(vibeParse…`.
   5. Calls `entries.push({ files: [...new Set([...own, ...ownVibe])], plugins: { code: codePlugin }…`.
   6. **If** `uiPackage`:
      1. Calls `entries.push({ files: [`${uiPackage}/src/components/**`], ignores: ["**/*.meta.tsx"], r…`.
35. Calls `entries.push(...createVersionEntries(root, options.versionCheck, tsPlugin))`.
36. Returns result of: Calls `withWorkspaceBarrels(entries, { root, allowExports: options.allowExports, allowImports:…`.

<details>
<summary>Details & Provenance (`eslint.ts:L3584-L3727`, status: explained)</summary>

- Raw return type: `FlatConfig[]`
- Source span: `packages/vibestack/src/eslint.ts:3584-3727` (offsets `217973..226658`, hash `1e12db03025d`)

</details>
