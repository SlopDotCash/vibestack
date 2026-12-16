# eslint.ts

*Source: [packages/vibestack/src/eslint.ts](../../../../packages/vibestack/src/eslint.ts) · TypeScript · rev `9277e52b2def`*

## Types & Contracts

- **`SourcePos`** *(interface)* — readonly `line: number`, readonly `column: number` · [eslint.ts:16–19](../../../../packages/vibestack/src/eslint.ts#L16-L19)
- **`SourceLoc`** *(interface)* — readonly `start: SourcePos`, readonly `end: SourcePos` · [eslint.ts:21–24](../../../../packages/vibestack/src/eslint.ts#L21-L24)
- **`EslintComment`** *(interface)* — readonly `value: string`, readonly `loc: SourceLoc` · [eslint.ts:26–29](../../../../packages/vibestack/src/eslint.ts#L26-L29)
- **`EslintParser`** *(interface)* — readonly `meta?: { readonly name?: string; readonly version?: string }`, `parseForESLint: { readonly ast: { readonly comments?: readonly EslintComment[]; readonl…` · [eslint.ts:31–37](../../../../packages/vibestack/src/eslint.ts#L31-L37)
- **`FlatConfig`** *(interface)* — Minimal structural shape of an ESLint flat-config entry. (`name?: string | undefined`, `basePath?: string | undefined`, `files?: (string | string[])[] | undefined`, `ignores?: string[] | undefined`, `language?: string | undefined`, `linterOptions?: object | undefined`, `languageOptions?: { parser?: object | undefined parserOptions?: object | undefined } | un…`, `plugins?: object | undefined`, `settings?: object | undefined`, `rules?: object | undefined`) · [eslint.ts:40–54](../../../../packages/vibestack/src/eslint.ts#L40-L54)
- **`WorkspaceBarrelsOptions`** *(interface)* — Options for {@link withWorkspaceBarrels}. (readonly `root: string`, readonly `allowExports?: Readonly<Record<string, readonly string[]>>`, readonly `allowImports?: Readonly<Record<string, readonly string[]>>`) · [eslint.ts:57–64](../../../../packages/vibestack/src/eslint.ts#L57-L64)
- **`RelPath`** *(type)* — string & { readonly __brand: "RelPath" } · [eslint.ts:66](../../../../packages/vibestack/src/eslint.ts#L66)
- **`PackageName`** *(type)* — string & { readonly __brand: "PackageName" } · [eslint.ts:67](../../../../packages/vibestack/src/eslint.ts#L67)
- **`Subpath`** *(type)* — string & { readonly __brand: "Subpath" } · [eslint.ts:68](../../../../packages/vibestack/src/eslint.ts#L68)
- **`SubpathSpecifier`** *(type)* — string & { readonly __brand: "SubpathSpecifier" } · [eslint.ts:69](../../../../packages/vibestack/src/eslint.ts#L69)
- **`JsonNode`** *(type)* — { readonly kind: "object"; readonly properties: readonly JsonProperty[]; readonly loc: … | { readonly kind: "array"; readonly elements: readonly JsonNode[]; readonly loc: SourceL… | { readonly kind: "string"; readonly value: string; readonly loc: SourceLoc } | { readonly kind: "primitive"; readonly value: number | boolean | null; readonly loc: So… · [eslint.ts:71–75](../../../../packages/vibestack/src/eslint.ts#L71-L75)
- **`JsonProperty`** *(interface)* — readonly `key: string`, readonly `keyLoc: SourceLoc`, readonly `value: JsonNode` · [eslint.ts:77–81](../../../../packages/vibestack/src/eslint.ts#L77-L81)
- **`ExportsField`** *(type)* — { readonly kind: "absent" } | { readonly kind: "barrel"; readonly loc: SourceLoc } | { readonly kind: "subpath-map"; readonly loc: SourceLoc; readonly entries: readonly Jso… | { readonly kind: "invalid"; readonly loc: SourceLoc } · [eslint.ts:83–87](../../../../packages/vibestack/src/eslint.ts#L83-L87)
- **`SubpathVerdict`** *(type)* — { readonly kind: "barrel" } | { readonly kind: "blocked" } | { readonly kind: "asset" } | { readonly kind: "forbidden"; readonly reason: "wildcard" | "code-subpath" | "non-asset… · [eslint.ts:89–93](../../../../packages/vibestack/src/eslint.ts#L89-L93)
- **`WorkspaceGlobs`** *(interface)* — readonly `include: readonly string[]`, readonly `exclude: readonly string[]` · [eslint.ts:95–98](../../../../packages/vibestack/src/eslint.ts#L95-L98)
- **`WorkspacePackage`** *(interface)* — readonly `name: PackageName`, readonly `manifestPath: RelPath`, readonly `allowedAssetSubpaths: ReadonlySet<Subpath>` · [eslint.ts:100–104](../../../../packages/vibestack/src/eslint.ts#L100-L104)
- **`WorkspaceIndex`** *(interface)* — readonly `root: string`, readonly `manifestFiles: readonly string[]`, readonly `manifestIgnores: readonly string[]`, readonly `packages: ReadonlyMap<PackageName, WorkspacePackage>` · [eslint.ts:106–111](../../../../packages/vibestack/src/eslint.ts#L106-L111)
- **`NormalizedRatchet`** *(interface)* — readonly `exports: ReadonlyMap<RelPath, ReadonlySet<Subpath>>`, readonly `imports: ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifier>>` · [eslint.ts:113–116](../../../../packages/vibestack/src/eslint.ts#L113-L116)
- **`AstNode`** *(interface)* — readonly `type: string`, readonly `loc: SourceLoc` · [eslint.ts:118–122](../../../../packages/vibestack/src/eslint.ts#L118-L122)
- **`LintContext`** *(interface)* — readonly `cwd: string`, readonly `filename: string`, readonly `sourceCode: { readonly parserServices?: { readonly manifest?: JsonNode } }`, `report: void` · [eslint.ts:124–129](../../../../packages/vibestack/src/eslint.ts#L124-L129)
- **`TargetLeaves`** *(interface)* — readonly `valid: boolean`, readonly `runtimeTargets: readonly string[]`, readonly `typeTargets: readonly string[]`, readonly `hasNull: boolean` · [eslint.ts:469–474](../../../../packages/vibestack/src/eslint.ts#L469-L474)
- **`VibestackEslintPlugins`** *(interface)* — `js?: unknown`, `tseslint?: unknown`, `vibelang?: unknown`, `react?: unknown`, `reactHooks?: unknown`, `refresh?: unknown`, `boundaries?: unknown`, `tailwind?: unknown` · [eslint.ts:1021–1030](../../../../packages/vibestack/src/eslint.ts#L1021-L1030)
- **`VibestackVersionCheckOptions`** *(interface)* — readonly `major?: "notice" | "warn" | "off"`, readonly `zeroVerMajor?: boolean`, readonly `allowMajor?: number`, readonly `cacheFile?: string`, readonly `env?: Readonly<Record<string, string | undefined>>` · [eslint.ts:1032–1038](../../../../packages/vibestack/src/eslint.ts#L1032-L1038)
- **`VibestackConfigOptions`** *(interface)* — `root: string`, `plugins: VibestackEslintPlugins`, `design?: string`, `tsx?: string[]`, `own?: string[]`, `untyped?: string[]`, `ignores?: string[]`, `uiPackage?: string`, `commented?: Record<string, number>`, `scheduled?: Record<string, number>`, `allowExports?: Record<string, readonly string[]>`, `allowImports?: Record<string, readonly string[]>`, `versionCheck?: boolean | VibestackVersionCheckOptions`, `extra?: readonly FlatConfig[]` · [eslint.ts:1040–1055](../../../../packages/vibestack/src/eslint.ts#L1040-L1055)
- **`SqlFile`** *(type)* — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. ({ numeric: (v: any) => boolean; typed: boolean; fixed: (v: any) => boolean; quoted: (v: any) => boolean; resolve: (v: any) => any }) · [eslint.ts:1121](../../../../packages/vibestack/src/eslint.ts#L1121)
- **`Visitors`** *(type)* — Record<string, (node: any) => void> · [eslint.ts:1780](../../../../packages/vibestack/src/eslint.ts#L1780)
- **`CodeSettings`** *(interface)* — The options vibestackConfig gives code/comments and code/effects, which the rules hold to whatever a later config entry passes them. (`commented: Record<string, number>`, `scheduled: Record<string, number>`, `uiPackage: string`) · [eslint.ts:2227](../../../../packages/vibestack/src/eslint.ts#L2227)
- **`GenModule`** *(type)* — What a generated module declares: its secret types, and the fields of each of its interfaces with the type each is written with. ({ names: Set<string>; fields: Map<string, Map<string, string>> }) · [eslint.ts:2774](../../../../packages/vibestack/src/eslint.ts#L2774)
- **`KeyPath`** *(type)* — The path of keys a part of a value is read by: a property's name, an element's index, or `...` for what a rest takes. ((string | number)[]) · [eslint.ts:2818](../../../../packages/vibestack/src/eslint.ts#L2818)

## Behavior

### `toPosix(filePath)`

*Takes `filePath` (`string`); returns `string`.*

Returns the result of `filePath.split(sep).join("/")`.

*Source: [eslint.ts:153–155](../../../../packages/vibestack/src/eslint.ts#L153-L155)*

### `canonicalPath(targetPath)`

*Takes `targetPath` (`string`); returns `string`.*

- Resolves absolute path from `targetPath` (as `abs`).
- Calls `canonicalPathCache.get(abs)` (as `cached`).
- Returns `cached` if `cached` is present.
- **If** `existsSync(abs)`:
  - Calls `realpathSync(abs)` (as `real`).
  - If `canonicalPathCache.size` exceeds `10_000`, calls `canonicalPathCache.clear()`.
  - Saves `abs` in `canonicalPathCache`.
  - Returns `real`.
- Calls `dirname(abs)` (as `current`).
- Sets `tail` to `[basename(abs)]`.
- **For !existsSync(current):**
  - Calls `dirname(current)` (as `parent`).
  - Returns `abs` if `parent` is `current`.
  - Calls `tail.unshift(basename(current))`.
  - Updates `current = parent`.
- Calls `canonicalDirCache.get(current)` (as `resolved`).
- **If** `resolved` is missing:
  - Updates `resolved = realpathSync(current)`.
  - If `canonicalDirCache.size` exceeds `10_000`, calls `canonicalDirCache.clear()`.
  - Saves `current` in `canonicalDirCache`.
- Builds path from `resolved` / `...tail`.

*Source: [eslint.ts:159–184](../../../../packages/vibestack/src/eslint.ts#L159-L184)*

### `relativePosixPath(canonicalRoot, cwd, filename)`

*Takes `canonicalRoot` (`string`), `cwd` (`string`), and `filename` (`string`); returns `RelPath | undefined`.*

- Returns `undefined` if `filename` is missing or false or `filename === "<input>"` or `filename === "<text>"`.
- Calls `canonicalPath(resolve(cwd, filename))` (as `fileAbs`).
- Calls `toPosix(posix.relative(toPosix(canonicalRoot), toPosix(fileAbs)))` (as `rel`).
- Returns `undefined` if `rel` is missing or false or `rel` starts with `"../"` or `rel` is ".." or `posix.isAbsolute(rel)`.
- Returns `rel`.

*Source: [eslint.ts:186–192](../../../../packages/vibestack/src/eslint.ts#L186-L192)*

### `hasExtension(target, extensions)`

*Takes `target` (`string`) and `extensions` (`readonly string[]`); returns `boolean`.*

Calls `target.toLowerCase()` (as `lower`), calls `lower.lastIndexOf("/")` (as `slash`), sets `base` to `lower.slice(slash + 1)` when `slash` is at least `0`, otherwise `lower`, and returns the result of `extensions.some((ext) => base.length > ext.length && base.endsWith(ext))`.

*Source: [eslint.ts:194–199](../../../../packages/vibestack/src/eslint.ts#L194-L199)*

### `parseJsonDocument(text)`

*Takes `text` (`string`); returns `{ readonly root: JsonNode; readonly end: SourcePos; }`.*

- Sets `len` to `text.length`.
- Sets `i` to `1` when `len` exceeds `0` and `text.charCodeAt(0)` is `0xfeff`, otherwise `0`.
- Sets `line` to `1`.
- Sets `lineStart` to `0`.
- Sets `pos` to `(): SourcePos => ({ line, column: i - lineStart })`.
- Sets `fail` to `(message: string, at: SourcePos = pos()): never => { throw Object.assign(new Syntax…`.
- Sets `skipWs` to `(): void => { while (i < len) { const code = text.charCodeAt(i) if (code === 0x20 |…`.
- Sets `parseString` to `(): { readonly kind: "string"; readonly value: string; readonly loc: SourceLoc } =>…`.
- Sets `parseNumber` to `(): JsonNode => { const start = pos() const numStart = i if (text[i] === "-") i++ i…`.
- Sets `parseLiteral` to `(word: string, literalValue: boolean | null): JsonNode => { const start = pos() if …`.
- Sets `parseArray` to `(): JsonNode => { const start = pos() i++ skipWs() const elements: JsonNode[] = [] …`.
- Sets `parseObject` to `(): JsonNode => { const start = pos() i++ skipWs() const properties: JsonProperty[]…`.
- Sets `parseValue` to `(): JsonNode => { if (i >= len) fail("Unexpected end of JSON input") const ch = tex…`.
- Calls `skipWs()`.
- Calls `parseValue()` (as `root`).
- Calls `skipWs()`.
- If `i` is below `len`, calls `fail("Unexpected trailing token in JSON")`.
- Returns `{ root, end: pos() }`.

*Source: [eslint.ts:201–383](../../../../packages/vibestack/src/eslint.ts#L201-L383)*

### `parsePackageSpecifier(raw)`

*Takes `raw` (`string`); returns `{ readonly pkg: PackageName; readonly subpath: Subpath | null; } | null`.*

- Calls `raw.replace(/[?#].*$/, "")` (as `clean`).
- Returns `null` if `clean` is missing or false or `clean` starts with `"."` or `clean` starts with `"/"` or `clean` starts with `"#"` or `/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(clean)`.
- Calls `clean.split("/")` (as `parts`).
- **If** `clean` starts with `"@"`:
  - Returns `null` if `parts.length` is below `2` or `!parts[0]` or `!parts[1]`.
  - Sets `pkg` to ``${parts[0]}/${parts[1]}``.
  - Returns `{ pkg, subpath: null }` if `parts.length` is `2`.
  - Returns `{ pkg, subpath: `./${parts.slice(2).join("/")}` as Subpath }`.
- Sets `pkg` to `parts[0]`.
- Returns `{ pkg, subpath: null }` if `parts.length` is `1`.
- Returns `{ pkg, subpath: `./${parts.slice(1).join("/")}` as Subpath }`.

*Source: [eslint.ts:385–400](../../../../packages/vibestack/src/eslint.ts#L385-L400)*

### `normalizeRelPath(raw, label)`

*Takes `raw` (`string`) and `label` (`string`); returns `RelPath`.*

Throws `Error` if `raw` is missing or false or `raw.includes("\\")` or `raw` starts with `"./"` or `raw` starts with `"/"` or `raw` is "." or `raw.split("/").includes("..")`, then returns `raw`.

*Source: [eslint.ts:402–407](../../../../packages/vibestack/src/eslint.ts#L402-L407)*

### `parseOptions(options)`

*Takes `options` (`WorkspaceBarrelsOptions`); returns `{ readonly root: string; readonly ratchet: NormalizedRatchet; }`.*

- Throws `Error` if `options` is missing or false or `options.root` is not a string or `!options.root.trim()`.
- Calls `canonicalPath(options.root)` (as `root`).
- Sets `exportsMap` to `new Map<RelPath, ReadonlySet<Subpath>>()`.
- **For each `[rawKey, rawList]` in `Object.entries(options.allowExports ?? {})`:**
  - Calls `normalizeRelPath(rawKey, "allowExports")` (as `key`).
  - Throws `Error` if `key` does not end with `"/package.json"`.
  - Throws `Error` if `!Array.isArray(rawList)` or `rawList` is empty.
  - Sets `entries` to `new Set<Subpath>()`.
  - **For each `item` in `rawList`:**
    - Throws `Error` if `item` is not a string or `item` is "." or `item` does not start with `"./"`.
    - Calls `entries.add(item as Subpath)`.
  - Saves `key` in `exportsMap`.
- Sets `importsMap` to `new Map<RelPath, ReadonlySet<SubpathSpecifier>>()`.
- **For each `[rawKey, rawList]` in `Object.entries(options.allowImports ?? {})`:**
  - Calls `normalizeRelPath(rawKey, "allowImports")` (as `key`).
  - Throws `Error` if `!Array.isArray(rawList)` or `rawList` is empty.
  - Sets `entries` to `new Set<SubpathSpecifier>()`.
  - **For each `item` in `rawList`:**
    - Sets `parsed` to `parsePackageSpecifier(item)` when `item` is a string, otherwise `null`.
    - Throws `Error` if `parsed` is missing or false or `parsed.subpath` is null.
    - Calls `entries.add(item.replace(/[?#].*$/, "") as SubpathSpecifier)`.
  - Saves `key` in `importsMap`.
- Returns `{ root, ratchet: { exports: exportsMap, imports: importsMap } }`.

*Source: [eslint.ts:409–452](../../../../packages/vibestack/src/eslint.ts#L409-L452)*

### `parseWorkspaceGlobs(root)`

*Takes `root` (`string`); returns `WorkspaceGlobs`.*

Returns the result of `workspaceGlobs(root)`.

*Source: [eslint.ts:454–456](../../../../packages/vibestack/src/eslint.ts#L454-L456)*

### `classifyExportsField(node)`

*Takes `node` (`JsonNode | undefined`); returns `ExportsField`.*

- Returns `{ kind: "absent" }` if `node` is missing or false.
- Returns `{ kind: "barrel", loc: node.loc }` if `node.kind` is "string" or `node.kind` is "array".
- Returns `{ kind: "invalid", loc: node.loc }` if `node.kind` is not "object".
- Returns `{ kind: "subpath-map", loc: node.loc, entries: [] }` if `node.properties` is empty.
- Sets `dotCount` to `node.properties.filter((p) => p.key.startsWith(".")).length`.
- Returns `{ kind: "barrel", loc: node.loc }` if `dotCount` is `0`.
- Returns `{ kind: "invalid", loc: node.loc }` if `dotCount` is not `node.properties.length`.
- Returns `{ kind: "subpath-map", loc: node.loc, entries: node.properties }`.

*Source: [eslint.ts:458–467](../../../../packages/vibestack/src/eslint.ts#L458-L467)*

### `collectCompositeLeaves(items)`

*Takes `items` (`readonly { readonly value: JsonNode; readonly types: boolea…`); returns `TargetLeaves`.*

- Returns `{ valid: false, runtimeTargets: [], typeTargets: [], hasNull: false }` if `items` is empty.
- Sets `runtimeTargets` to `[]`.
- Sets `typeTargets` to `[]`.
- Sets `valid` to `true`.
- Sets `hasNull` to `false`.
- **For each `item` in `items`:**
  - Calls `collectTargetLeaves(item.value, item.types)` (as `sub`).
  - If `sub.valid` is missing or false, updates `valid = false`.
  - Appends `...sub.runtimeTargets` to `runtimeTargets`.
  - Appends `...sub.typeTargets` to `typeTargets`.
  - If `sub.hasNull`, updates `hasNull = true`.
- Returns `{ valid, runtimeTargets, typeTargets, hasNull }`.

*Source: [eslint.ts:476–490](../../../../packages/vibestack/src/eslint.ts#L476-L490)*

### `collectTargetLeaves(node, underTypes)`

*Takes `node` (`JsonNode`) and `underTypes` (`boolean`); returns `TargetLeaves`.*

- Returns `underTypes ? { valid: true, runtimeTargets: [], typeTargets: [node.value], hasNull: false…` if `node.kind` is "string".
- Returns `{ valid: true, runtimeTargets: [], typeTargets: [], hasNull: true }` if `node.kind` is "primitive" and `node.value` is null.
- If `node.kind` is "array", returns the result of `collectCompositeLeaves(node.elements.map((value) => ({ value, types: underTypes })))`.
- If `node.kind` is "object", returns the result of `collectCompositeLeaves(node.properties.map((prop) => ({ value: prop.value, types: under…`.
- Returns `{ valid: false, runtimeTargets: [], typeTargets: [], hasNull: false }`.

*Source: [eslint.ts:492–508](../../../../packages/vibestack/src/eslint.ts#L492-L508)*

### `classifySubpathEntry(prop)`

*Takes `prop` (`JsonProperty`); returns `SubpathVerdict`.*

- Returns `{ kind: "barrel" }` if `prop.key` is ".".
- Calls `collectTargetLeaves(prop.value, false)` (as `leaves`).
- Returns `{ kind: "blocked" }` if `leaves.valid` and `leaves.hasNull` and `leaves.runtimeTargets` is empty and `leaves.typeTargets` is empty.
- Returns `{ kind: "forbidden", reason: "wildcard", loc: prop.keyLoc }` if `prop.key.includes("*")`.
- Returns `{ kind: "forbidden", reason: "code-subpath", loc: prop.keyLoc }` if `!hasExtension(prop.key, ASSET_EXTENSIONS)`.
- Returns `{ kind: "forbidden", reason: "non-asset-target", loc: prop.value.loc }` if `leaves.valid` is missing or false or `leaves.runtimeTargets` is empty.
- Calls `leaves.runtimeTargets.every((target) => hasExtension(target, ASSET_EXTENSIONS))` (as `runtimeOk`).
- Calls `leaves.typeTargets.every((target) => hasExtension(target, ASSET_EXTENSIONS) || hasExten…` (as `typesOk`).
- Returns `{ kind: "forbidden", reason: "non-asset-target", loc: prop.value.loc }` if `runtimeOk` is missing or false or `typesOk` is missing or false.
- Returns `{ kind: "asset" }`.

*Source: [eslint.ts:510–531](../../../../packages/vibestack/src/eslint.ts#L510-L531)*

### `isVendoredToolchain(rootNode)`

*Takes `rootNode` (`JsonNode`); returns `boolean`.*

- Returns `false` if `rootNode.kind` is not "object".
- Sets `name` to `undefined`.
- Sets `hasSpecBin` to `false`.
- **For each `prop` in `rootNode.properties`:**
  - If `prop.key` is "name" and `prop.value.kind` is "string", updates `name = prop.value.value`.
  - If `prop.key` is "bin" and `prop.value.kind` is "object", updates `hasSpecBin = prop.value.properties.some((b) => b.key === "spec")`.
- Returns `name === "vibestack" && hasSpecBin`.

*Source: [eslint.ts:533–544](../../../../packages/vibestack/src/eslint.ts#L533-L544)*

### `discoverWorkspace(root)`

*Takes `root` (`string`); returns `WorkspaceIndex`.*

- Calls `parseWorkspaceGlobs(root)` (as `globs`).
- Calls `globs.include.map((pat) => `${pat}/package.json`)` (as `manifestFiles`).
- Sets `manifestIgnores` to `["package.json", ...globs.exclude.flatMap((pat) => [`${pat}/package.json`, `${pat}/…`.
- Sets `packages` to `new Map<PackageName, WorkspacePackage>()`.
- Returns `{ root, manifestFiles, manifestIgnores, packages }` if `manifestFiles` is empty.
- Calls `globSync(manifestFiles, { cwd: root, exclude: [...DEFAULT_SCAN_EXCLUDES, ...manifestIgn…` (as `found`).
- **For each `rel` in `found`:**
  - If `rel` is "package.json", skips to the next iteration.
  - Calls `rel.slice(0, -"/package.json".length)` (as `dirRel`).
  - If `globs.exclude.some((pat) => matchesGlob(dirRel, pat))`, skips to the next iteration.
  - Sets `doc` to `undefined`.
  - Tries to updates `doc = parseJsonDocument(readFileSync(join(root, rel), "utf8"))`; if that fails, skips to the next iteration.
  - If `doc.root.kind` is not "object", skips to the next iteration.
  - **If** `isVendoredToolchain(doc.root)`:
    - Appends `rel` to `manifestIgnores`.
    - Skips to the next iteration.
  - Sets `pkgName` to `undefined`.
  - Sets `exportsNode` to `undefined`.
  - **For each `prop` in `doc.root.properties`:**
    - **If** `prop.key` is "name" and `prop.value.kind` is "string" and `prop.value.value`:
      - Updates `pkgName = prop.value.value as PackageName`.
    - **Otherwise:**
      - If `prop.key` is "exports", updates `exportsNode = prop.value`.
  - If `pkgName` is missing or false, skips to the next iteration.
  - Sets `allowedAssets` to `new Set<Subpath>()`.
  - Calls `classifyExportsField(exportsNode)` (as `classified`).
  - **If** `classified.kind` is "subpath-map":
    - **For each `entry` in `classified.entries`:**
      - If `classifySubpathEntry(entry).kind` is "asset", calls `allowedAssets.add(entry.key as Subpath)`.
  - Saves `pkgName` in `packages`.
- Returns `{ root, manifestFiles, manifestIgnores, packages }`.

*Source: [eslint.ts:546–606](../../../../packages/vibestack/src/eslint.ts#L546-L606)*

### `extractStaticString(node)`

*Takes `node`; returns `string | undefined`.*

- Returns `undefined` if `node` is missing or false or `node` is not an object.
- Sets `ast` to `node`.
- Returns `ast.value` if `ast.type` is "Literal" and `ast.value` is a string.
- **If** `ast.type` is "TemplateLiteral":
  - Sets `expressions` to `ast.expressions`.
  - Sets `quasis` to `ast.quasis`.
  - Returns `quasis[0].value?.cooked ?? quasis[0].value?.raw` if `expressions?.length` is `0` and `quasis?.length` is `1`.
- Returns `undefined`.

*Source: [eslint.ts:608–620](../../../../packages/vibestack/src/eslint.ts#L608-L620)*

### `extractDynamicPrefix(node)`

*Takes `node`; returns `string | undefined`.*

- Returns `undefined` if `node` is missing or false or `node` is not an object.
- Sets `ast` to `node`.
- **If** `ast.type` is "TemplateLiteral":
  - Sets `quasis` to `ast.quasis`.
  - Returns `quasis[0].value?.cooked ?? quasis[0].value?.raw` if `quasis` and `quasis` is non-empty.
- Returns `extractStaticString(ast.left) ?? extractDynamicPrefix(ast.left)` if `ast.type` is "BinaryExpression" and `ast.operator` is "+".
- Returns `undefined`.

*Source: [eslint.ts:622–633](../../../../packages/vibestack/src/eslint.ts#L622-L633)*

### `memberPropName(node)`

*Takes `node` (`AstNode`); returns `string | undefined`.*

- **If** `node.computed` is missing or false:
  - Sets `prop` to `node.property`.
  - Returns `prop?.type === "Identifier" ? (prop.name as string) : undefined`.
- Returns the result of `extractStaticString(node.property)`.

*Source: [eslint.ts:635–641](../../../../packages/vibestack/src/eslint.ts#L635-L641)*

### `isModuleCall(node)`

*Takes `node` (`AstNode`); returns `boolean`.*

- Returns `false` if `node.optional`.
- Sets `callee` to `node.callee`.
- Returns `false` if `callee` is missing or false.
- Returns `true` if `callee.type` is "Identifier" and `callee.name` is "require".
- Returns `false` if `callee.type` is not "MemberExpression" or `callee.optional`.
- Returns `false` if `memberPropName(callee)` is not "resolve".
- Sets `obj` to `callee.object`.
- Returns `false` if `obj` is missing or false.
- Returns `true` if `obj.type` is "Identifier" and `obj.name` is "require".
- **If** `obj.type` is "MetaProperty":
  - Sets `meta` to `obj.meta`.
  - Sets `prop` to `obj.property`.
  - Returns `meta?.name === "import" && prop?.name === "meta"`.
- Returns `false`.

*Source: [eslint.ts:643–659](../../../../packages/vibestack/src/eslint.ts#L643-L659)*

### `checkManifestExports(rootNode, allowed)`

*Takes `rootNode` (`JsonNode`) and `allowed` (`ReadonlySet<Subpath> | undefined`); returns `{ readonly loc: SourceLoc; readonly message: string; }[]`.*

- Sets `issues` to `[]`.
- Returns `issues` if `rootNode.kind` is not "object".
- Sets `exportNodes` to `[]`.
- Sets `hasMainOrModule` to `false`.
- **For each `prop` in `rootNode.properties`:**
  - **If** `prop.key` is "exports":
    - Appends `prop.value` to `exportNodes`.
  - **Otherwise:**
    - **If** `prop.key` is "publishConfig" and `prop.value.kind` is "object":
      - **For each `pubProp` in `prop.value.properties`:**
        - If `pubProp.key` is "exports", appends `pubProp.value` to `exportNodes`.
    - **Otherwise:**
      - If `prop.key` is "main" or `prop.key` is "module" and `prop.value.kind` is "string" and `prop.value.value.trim().length` exceeds `0`, updates `hasMainOrModule = true`.
- Sets `usedAllowed` to `new Set<Subpath>()`.
- **For each `exportNode` in `exportNodes`:**
  - Calls `classifyExportsField(exportNode)` (as `classified`).
  - **If** `classified.kind` is "invalid":
    - Appends `{ loc: classified.loc, message: 'Package "exports" must be …` to `issues`.
    - Skips to the next iteration.
  - If `classified.kind` is not "subpath-map", skips to the next iteration.
  - **If** `classified.entries` is empty:
    - Appends `{ loc: classified.loc, message: 'Empty "exports" object: ex…` to `issues`.
    - Skips to the next iteration.
  - Sets `hasRootBarrel` to `false`.
  - Sets `hasAnyCodeSubpath` to `false`.
  - **For each `entry` in `classified.entries`:**
    - Calls `classifySubpathEntry(entry)` (as `verdict`).
    - **If** `verdict.kind` is "barrel":
      - Updates `hasRootBarrel = true`.
    - **Otherwise:**
      - **If** `verdict.kind` is "forbidden":
        - Updates `hasAnyCodeSubpath = true`.
        - **If** `allowed?.has(entry.key as Subpath)`:
          - Calls `usedAllowed.add(entry.key as Subpath)`.
        - **Otherwise:**
          - Sets `hint` to `verdict.reason === "non-asset-target" ? `Non-barrel export "${entry.key}" points to…`.
          - Appends `{ loc: verdict.loc, message: hint }` to `issues`.
  - If `hasRootBarrel` is missing or false and `hasAnyCodeSubpath` is missing or false and `hasMainOrModule`, appends `{ loc: classified.loc, message: 'Package defines "main"/"mo…` to `issues`.
- **For each `entry` in `allowed ?? []`:**
  - If `usedAllowed` does not contain `entry`, appends `{ loc: rootNode.loc, message: `Stale allowExports entry "${…` to `issues`.
- Returns `issues`.

*Source: [eslint.ts:661–725](../../../../packages/vibestack/src/eslint.ts#L661-L725)*

### `createExportsRule(canonicalRoot, ratchet)`

*Takes `canonicalRoot` (`string`) and `ratchet` (`ReadonlyMap<RelPath, ReadonlySet<Subpath>>`); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { Program(): void; }; }`.*

- **`create(context)`:**
  - **`Program()`:**
    - Sets `manifest` to `context.sourceCode.parserServices?.manifest`.
    - Returns if `manifest` is missing or false.
    - Sets `rel` to `ratchet.size > 0 ? relativePosixPath(canonicalRoot, context.cwd, context.filename) …`.
    - Sets `allowed` to `ratchet.get(rel)` when `rel`, otherwise `undefined`.
    - **For each `problem` in `checkManifestExports(manifest, allowed)`:**
      - Calls `context.report({ loc: problem.loc, message: problem.message })`.

*Source: [eslint.ts:727–744](../../../../packages/vibestack/src/eslint.ts#L727-L744)*

### `createNoSubpathImportsRule(index, ratchet)`

*Takes `index` (`WorkspaceIndex`) and `ratchet` (`ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifier>>`); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { ImportDeclaration: (node: AstNode) => void; ExportNamedDeclaration: (node: AstNode) => void; ExportA…`.*

- **`create(context)`:**
  - Sets `rel` to `relativePosixPath(index.root, context.cwd, context.filename)` when `ratchet.size` exceeds `0`, otherwise `u…`.
  - Sets `allowed` to `ratchet.get(rel)` when `rel`, otherwise `undefined`.
  - Sets `usedAllowed` to `new Set<SubpathSpecifier>()`.
  - Sets `checkStatic` to `(node: AstNode, rawSpecifier: string): void => { const parsed = parsePackageSpecifi…`.
  - Sets `checkArgument` to `(argNode: unknown): void => { const staticSpec = extractStaticString(argNode) if (s…`.
  - Sets `checkSource` to `(source: unknown): void => { const spec = extractStaticString(source) if (spec !== …`.
  - **`ImportDeclaration(node)`** — Returns the result of `checkSource(node.source)`.
  - **`ExportNamedDeclaration(node)`** — If `node.source`, calls `checkSource(node.source)`.
  - **`ExportAllDeclaration(node)`** — Returns the result of `checkSource(node.source)`.
  - **`ImportExpression(node)`** — Returns the result of `checkArgument(node.source)`.
  - **`CallExpression(node)`** — Sets `args` to `node.arguments`, then if `args` and `args` is non-empty and `isModuleCall(node)`, calls `checkArgument(args[0])`.
  - **`TSExternalModuleReference(node)`** — Returns the result of `checkSource(node.expression)`.
  - **`TSImportType(node)`** — Sets `arg` to `node.argument`, then calls `checkSource(node.source ?? arg?.literal ?? node.argument)`.
  - **`"Program:exit"(node)`:**
    - **For each `entry` in `allowed ?? []`:**
      - If `usedAllowed` does not contain `entry`, calls `context.report({ node, message: `Stale allowImports entry "${entry}" is no longer impor…`.

*Source: [eslint.ts:746–818](../../../../packages/vibestack/src/eslint.ts#L746-L818)*

### `createManifestParser()`

*Returns `EslintParser`.*

Sets `parser` to `{ meta: { name: "vibestack/manifest-json", version: "1.0.0" }, parseForESLint(text:…`, calls `protectedParsers.add(parser)`, and returns `parser`.

*Source: [eslint.ts:820–848](../../../../packages/vibestack/src/eslint.ts#L820-L848)*

### `findForbiddenInlineDisable(comments)`

*Takes `comments` (`readonly EslintComment[]`); returns `EslintComment | undefined`.*

- **For each `comment` in `comments`:**
  - Calls `comment.value.trim()` (as `trimmed`).
  - Calls `/^eslint-disable(?:-next-line|-line)?(?:\s+([\s\S]*))?$/.exec(trimmed)` (as `disableMatch`).
  - **If** `disableMatch`:
    - Calls `(disableMatch[1] ?? "").replace(/(?:^|\s+)--(?:[\s\S]*)$/, "").trim()` (as `rest`).
    - Returns `comment` if `rest` is missing or false.
    - Calls `rest.split(/[\s,]+/).filter(Boolean)` (as `rules`).
    - Returns `comment` if `rules` is empty or `rules.some((rule) => rule.startsWith("barrel/"))`.
    - Skips to the next iteration.
  - Returns `comment` if `/^eslint\s+[\s\S]*$/i.test(trimmed)` and `/(?:^|[\s,{])["']?barrel\//.test(trimmed)`.
- Returns `undefined`.

*Source: [eslint.ts:850–866](../../../../packages/vibestack/src/eslint.ts#L850-L866)*

### `assertNoForbiddenInlineDisable(comments)`

*Takes `comments` (`readonly EslintComment[] | undefined`).*

Calls `findForbiddenInlineDisable(comments ?? [])` (as `forbidden`), then throws `Object.assign( new SyntaxError("Inline eslint-disable cannot suppress barrel/* …` if `forbidden`.

*Source: [eslint.ts:868–876](../../../../packages/vibestack/src/eslint.ts#L868-L876)*

### `guardBarrelDisable(parser)`

*Takes `parser` (`EslintParser`); returns `EslintParser`.*

- Returns `parser` if `protectedParsers` already contains `parser`.
- Calls `guardedParsers.get(parser)` (as `existing`).
- Returns `existing` if `existing`.
- Sets `wrapped` to `{ meta: { name: `${parser.meta?.name ?? "parser"} with barrel/inline`, version: par…`.
- Saves `parser` in `guardedParsers`.
- Calls `protectedParsers.add(wrapped)`.
- Returns `wrapped`.

*Source: [eslint.ts:878–897](../../../../packages/vibestack/src/eslint.ts#L878-L897)*

### `isGlobalIgnore(entry)`

*Takes `entry` (`FlatConfig`); returns `boolean`.*

Returns `Array.isArray(entry.ignores) && Object.keys(entry).every((key) => GLOBAL_IGNORE_KEYS.has(…`.

*Source: [eslint.ts:899–901](../../../../packages/vibestack/src/eslint.ts#L899-L901)*

### `targetsPackageJson(files)`

*Takes `files`; returns `boolean`.*

If `files` is a string, returns the result of `files.includes("package.json")`, if `Array.isArray(files)`, returns the result of `files.some((item) => targetsPackageJson(item))`, and returns `false`.

*Source: [eslint.ts:903–907](../../../../packages/vibestack/src/eslint.ts#L903-L907)*

### `isEslintParser(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && "parseForESLint" in value && typeof value.…`.

*Source: [eslint.ts:909–911](../../../../packages/vibestack/src/eslint.ts#L909-L911)*

### `createDefaultJsGuardedParser(root)`

*Takes `root` (`string`); returns `EslintParser | undefined`.*

- Sets `espree` to `undefined`.
- **For each `anchor` in `[join(root, "package.json"), import.meta.url]`:**
  - **Tries the following:**
    - Calls `createRequire(anchor).resolve("eslint/package.json")` (as `eslintPkg`).
    - Updates `espree = createRequire(eslintPkg)("espree") as typeof espree`.
    - Exits the loop.
    **On failure:**
      - Skips to the next iteration.
- Returns `undefined` if `espree` is missing or false.
- Sets `parser` to `{ meta: { name: "espree with barrel/inline", version: espree.version ?? "1.0.0" }, …`.
- Calls `protectedParsers.add(parser)`.
- Returns `parser`.

*Source: [eslint.ts:913–947](../../../../packages/vibestack/src/eslint.ts#L913-L947)*

### `withWorkspaceBarrels(config, options)`

*Takes `config` (`readonly T[]`) and `options` (`WorkspaceBarrelsOptions`); returns `T[]`.*

- Calls `parseOptions(options)` (as `{ root, ratchet }`).
- Calls `discoverWorkspace(root)` (as `workspace`).
- Calls `createManifestParser()` (as `manifestParser`).
- Sets `barrelPlugin` to `{ rules: { exports: createExportsRule(workspace.root, ratchet.exports), "no-subpath…`.
- Calls `config.map((entry) => { if (isGlobalIgnore(entry)) return entry const next: FlatConfig …` (as `transformed`).
- Calls `createDefaultJsGuardedParser(root)` (as `defaultJsParser`).
- **If** `defaultJsParser`:
  - Finds the index in `transformed` ((entry) => !isGlobalIgnore(entry)) (as `firstNonIgnore`).
  - Sets `defaultGuard` to `{ name: "vibestack/barrel-default-js-guard", files: ["**/*.{js,mjs,cjs,jsx}"], igno…`.
  - **If** `firstNonIgnore` is below `0`:
    - Appends `defaultGuard as unknown as T` to `transformed`.
  - **Otherwise:**
    - Calls `transformed.splice(firstNonIgnore, 0, defaultGuard as unknown as T)`.
- Sets `importsEntry` to `{ name: "vibestack/barrel-imports", files: ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vi…`.
- Appends `importsEntry as unknown as T` to `transformed`.
- **If** `workspace.manifestFiles` is non-empty:
  - Sets `exportsEntry` to `{ name: "vibestack/barrel-exports", files: [...workspace.manifestFiles], ignores: […`.
  - Appends `exportsEntry as unknown as T` to `transformed`.
- Returns `transformed`.

*Source: [eslint.ts:949–1019](../../../../packages/vibestack/src/eslint.ts#L949-L1019)*

### `STACK_IMPORT_PATTERNS`

*Returns `{ regex: string; message: string; }[]`.*

Sets `STACK_IMPORT_PATTERNS` to `[ { regex: `^(?:@(?:${BANNED_SCOPES.join("|")})/|(?:${BANNED_PACKAGES.join("|")})(?…`.

*Source: [eslint.ts:1075–1078](../../../../packages/vibestack/src/eslint.ts#L1075-L1078)*

### `escapeRegex(s)`

*Takes `s` (`string`); returns `string`.*

Returns the result of `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [eslint.ts:1080](../../../../packages/vibestack/src/eslint.ts#L1080)*

### `citedReFor(specDir)`

*Takes `specDir` (`string`); returns `RegExp`.*

Sets `citation` to ``${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}, "(?:[^"]|"(?=[^\\s"';),\`])[^"]*")+"``, then returns `new RegExp(String.raw`^\s*${citation}(?:; ${citation})*\s*$`)`.

*Source: [eslint.ts:1081–1084](../../../../packages/vibestack/src/eslint.ts#L1081-L1084)*

### `directivesFor(specDir)`

*Takes `specDir` (`string`); returns `Record<string, RegExp[]>`.*

Calls `citedReFor(specDir)` (as `cited`), then returns `{ Line: [cited, SUPPRESSION_RE, /^@ (?:backend|requires|ensures|invariant|decreases|asser…`.

*Source: [eslint.ts:1090–1097](../../../../packages/vibestack/src/eslint.ts#L1090-L1097)*

### `createGuardedParser(parser)`

*Takes `parser` (`EslintParser`); returns `EslintParser`.*

Sets `wrapped` to `{ meta: { name: `${parser.meta?.name ?? "parser"} with code/inline`, version: parse…`, calls `protectedParsers.add(wrapped)`, and returns `wrapped`.

*Source: [eslint.ts:1100–1118](../../../../packages/vibestack/src/eslint.ts#L1100-L1118)*

### `unwrapped(n)`

An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.

*Takes `n`.*

Returns `/^TS(?:As|Satisfies|NonNull)Expression$/.test(n?.type ?? "") ? unwrapped(n.expression) : n`.

*Source: [eslint.ts:1123](../../../../packages/vibestack/src/eslint.ts#L1123)*

### `definitionOf(n, sourceCode)`

The one definition of the name an identifier reads, if it has exactly one.

*Takes `n` and `sourceCode`.*

Sets `defs` to `variableOf(sourceCode, n)?.defs`, then returns `defs?.length === 1 ? defs[0] : undefined`.

*Source: [eslint.ts:1125–1128](../../../../packages/vibestack/src/eslint.ts#L1125-L1128)*

### `mutates(ref)`

Whether a read of a name changes what it holds: an element or property assigned, updated or deleted, or a method that changes an array.

*Takes `ref`; returns `boolean`.*

Sets `member` to `ref.identifier.parent`, returns `false` if `member?.type` is not "MemberExpression" or `member.object` is not `ref.identifier`, sets `up` to `member.parent`, and returns `(up?.type === "AssignmentExpression" && up.left === member) || up?.type === "UpdateExpres…`.

*Source: [eslint.ts:1132–1138](../../../../packages/vibestack/src/eslint.ts#L1132-L1138)*

### `constValue(n, sourceCode, depth?)`

What a `const` named by an identifier holds, followed through other such names, unless the code changes it after; any other expression is itself.

*Takes `n`, `sourceCode`, and optional `depth` (`number`).*

Sets `variable` to `variableOf(sourceCode, n)` when `n?.type` is "Identifier" and `depth` is below `4`, otherwise `undefined`, sets `def` to `variable.defs[0]` when `variable?.defs.length` is `1`, otherwise `undefined`, and returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

*Source: [eslint.ts:1140–1144](../../../../packages/vibestack/src/eslint.ts#L1140-L1144)*

### `annotationOf(name, sourceCode)`

A type written for a name: its own annotation, or, for a name taken out of an annotated object pattern, `{ limit }: { limit: number }`, that property's.

*Takes `name` and `sourceCode`.*

Returns `name.typeAnnotation.typeAnnotation` if `name?.typeAnnotation`, sets `property` to `name?.parent?.type === "AssignmentPattern" && name.parent.left === name ? name.pare…`, sets `pattern` to `property.parent` when `property?.type` is "Property" and `property.computed` is missing or false, otherwise `undefined`, and returns `pattern?.type === "ObjectPattern" ? memberAnnotation(pattern.typeAnnotation?.typeAnnotati…`.

*Source: [eslint.ts:1146–1151](../../../../packages/vibestack/src/eslint.ts#L1146-L1151)*

### `memberAnnotation(type, key, sourceCode, depth?)`

The type a type gives a property: a member of an object type, or of a type alias or interface the file declares where the reference can see it, in a module or namespace too, its merged declarations together.

*Takes `type`, `key` (`string | undefined`), `sourceCode`, and optional `depth` (`number`).*

- Returns `undefined` if `type` is missing or false or `key` is missing or `depth` exceeds `4`.
- **If** `type.type` is "TSTypeReference" and `type.typeName?.type` is "Identifier":
  - Calls `(variableOf(sourceCode, type.typeName)?.defs ?? []).map((def: any) => def.node)` (as `scoped`).
  - Calls `(scoped.length ? scoped : sourceCode.ast.body.map((s: any) => s.type === "ExportNamedDe…` (as `declared`).
  - Finds the matching item in `declared` ((s: any) => s.type === "TSTypeAliasDeclaration") (as `alias`).
  - Returns `alias ? memberAnnotation(alias.typeAnnotation, key, sourceCode, depth + 1) : declared.len…`.
- Sets `member` to `type.type === "TSTypeLiteral" ? type.members.find((m: any) => m.type === "TSPropert…`.
- Returns `member?.typeAnnotation?.typeAnnotation`.

*Source: [eslint.ts:1153–1165](../../../../packages/vibestack/src/eslint.ts#L1153-L1165)*

### `writtenType(n, sourceCode, depth?)`

The type written for what an expression reads: a name's annotation, or a property of an annotated object, `opts.limit`.

*Takes `n`, `sourceCode`, and optional `depth` (`number`).*

- Returns `undefined` if `depth` exceeds `4`.
- **If** `n?.type` is "Identifier":
  - Calls `definitionOf(n, sourceCode)` — The one definition of the name an identifier reads, if it has exactly one. (as `def`).
  - Returns `def?.type === "Variable" || def?.type === "Parameter" ? annotationOf(def.name, sourceCode…`.
- Returns `n?.type === "MemberExpression" && !n.computed ? memberAnnotation(writtenType(unwrapped(n.…`.

*Source: [eslint.ts:1167–1174](../../../../packages/vibestack/src/eslint.ts#L1167-L1174)*

### `numberType(type)`

A type annotation of a number: `number`, `bigint`, a number literal, or a union of these with null or undefined.

*Takes `type`; returns `boolean`.*

Returns `/^TS(?:Number|BigInt)Keyword$/.test(type?.type ?? "") || (type?.type === "TSLiteralType" …`.

*Source: [eslint.ts:1176–1178](../../../../packages/vibestack/src/eslint.ts#L1176-L1178)*

### `numberBySyntax(v, sourceCode, depth?)`

Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these.

*Takes `v`, `sourceCode`, and optional `depth` (`number`); returns `boolean`.*

- Calls `unwrapped(v)` — An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`. (as `n`).
- Returns `false` if `depth` exceeds `4` or `n` is missing or false.
- Returns `typeof n.value === "number" || typeof n.value === "bigint"` if `n.type` is "Literal".
- If `n.type` is "UnaryExpression", returns the result of `/^[-+~]$/.test(n.operator)`.
- Returns `true` if `n.type` is "UpdateExpression".
- Returns `n.operator !== "+" ? /^(?:[-*/%&|^]|\*\*|<<|>>>?)$/.test(n.operator) : numberBySyntax(n.l…` if `n.type` is "BinaryExpression".
- If `n.type` is "ChainExpression", returns the result of `numberBySyntax(n.expression, sourceCode, depth + 1)` — Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these..
- Returns `numberBySyntax(n.right, sourceCode, depth + 1) && (n.operator === "&&" || numberBySyntax(…` if `n.type` is "LogicalExpression".
- Returns `(!n.computed && n.property?.name === "length") || numberType(writtenType(n, sourceCode))` if `n.type` is "MemberExpression".
- **If** `n.type` is "CallExpression":
  - Sets `callee` to `n.callee`.
  - Returns `(callee?.type === "Identifier" && /^(?:Number|parseInt|parseFloat)$/.test(callee.name)) |…`.
- Returns `false` if `n.type` is not "Identifier".
- Calls `definitionOf(n, sourceCode)` — The one definition of the name an identifier reads, if it has exactly one. (as `def`).
- Returns `false` if `def?.type` is not "Variable" and `def?.type` is not "Parameter".
- Returns `numberType(annotationOf(def.name, sourceCode)) || (def.type === "Variable" && def.parent?…`.

*Source: [eslint.ts:1180–1200](../../../../packages/vibestack/src/eslint.ts#L1180-L1200)*

### `driverQuoted(v)`

A value a driver quotes for SQL, `conn.escape(id)` or `client.escapeLiteral(id)`; an `escape` of anything else, such as an HTML or URL escape, quotes nothing.

*Takes `v`; returns `boolean`.*

Sets `callee` to `v.callee` when `v?.type` is "CallExpression", otherwise `undefined`, sets `receiver` to `callee?.type === "MemberExpression" && !callee.computed && QUOTES.test(callee.prope…`, and returns the result of `DRIVER.test(receiver?.type === "Identifier" ? receiver.name : receiver?.type === "Membe…`.

*Source: [eslint.ts:1206–1210](../../../../packages/vibestack/src/eslint.ts#L1206-L1210)*

### `importedModule(from, source)`

The file and text of the module a relative import names, tried as written and with the extensions a project's sources take.

*Takes `from` (`string`) and `source` (`string`); returns `{ file: string; text: string; } | undefined`.*

- Resolves absolute path from `dirname(from)` (as `base`).
- If `moduleCache` already contains `base`, returns the result of `moduleCache.get(base)`.
- Sets `found` to `undefined`.
- **For each `candidate` in `[base, ...[".vibe", ".ts", ".vibex", ".tsx", ".mts", ".js",…`:**
  - **Tries the following:**
    - **If** `statSync(candidate).isFile()`:
      - Updates `found = { file: candidate, text: readFileSync(candidate, "utf8") }`.
      - Exits the loop.
    **On failure:**
      - Skips to the next iteration.
- If `moduleCache.size` exceeds `1000`, calls `moduleCache.clear()`.
- Saves `base` in `moduleCache`.
- Returns `found`.

*Source: [eslint.ts:1213–1223](../../../../packages/vibestack/src/eslint.ts#L1213-L1223)*

### `importedLiteral(v, context)`

Whether a name is imported from a module of the project's own that exports it as a `const` given a string with nothing spliced in, which a file linted without types cannot see: `T` of `import { T } from "./x.vibe"`, or `X.T` of `import * as X`.

*Takes `v` and `context`; returns `boolean`.*

- Sets `named` to `definitionOf(v, context.sourceCode)` when `v?.type` is "Identifier", otherwise `undefined`.
- Sets `space` to `v?.type === "MemberExpression" && v.object?.type === "Identifier" ? definitionOf(v.…`.
- Sets `property` to `v?.computed ? (typeof v.property?.value === "string" ? v.property.value : undefined…`.
- Sets `[def, name]` to `named?.type === "ImportBinding" && named.node?.type === "ImportSpecifier" ? [named,…`.
- Sets `source` to `def?.parent?.source?.value`.
- Returns `false` if `source` is not a string or `!/^\.\.?\//.test(source)` or `name` is not a string or `!/^[\w$]+$/.test(name)`.
- Returns the result of `exportsLiteral(importedModule(context.filename, source), name, 0)` — Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own..

*Source: [eslint.ts:1230–1239](../../../../packages/vibestack/src/eslint.ts#L1230-L1239)*

### `exportsLiteral(module, name, depth)`

Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.

*Takes `module` (`{ file: string; text: string } | undefined`), `name` (`string`), and `depth` (`number`); returns `boolean`.*

- Returns `false` if `module` is missing or false or `depth` exceeds `3`.
- Calls `name.replaceAll("$", "\\$")` (as `escaped`).
- Returns `true` if `new RegExp(`^export\\s+const\\s+${escaped}\\s*(?::\\s*string\\s*)?=\\s*(?:"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`$\\\\]*\`…`.
- **For each `[, list = "", source = ""]` in `module.text.matchAll(/^export\s*\{([^}]*)\}\s*from\s*["'](\…`:**
  - Sets `original` to `list.split(",").map((entry) => /^\s*(type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.ex…`.
  - If `original`, returns the result of `exportsLiteral(importedModule(module.file, source), original, depth + 1)` — Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own..
- Returns `false` if `new RegExp(`^export\\b[^\\n]*\\b${escaped}\\b`, "m").test(module.text)`.
- Returns the result of `[...module.text.matchAll(/^export\s*\*\s*from\s*["'](\.\.?\/[^"']+)["']/gm)].some(([, s…`.

*Source: [eslint.ts:1241–1251](../../../../packages/vibestack/src/eslint.ts#L1241-L1251)*

### `importQuoted(v, sourceCode)`

A value quoted by a quoting function imported from a driver's module under any local name; an `escape` from anywhere else quotes nothing.

*Takes `v` and `sourceCode`; returns `boolean`.*

Calls `unwrapped(v?.type === "CallExpression" ? v.callee : undefined)` — An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`. (as `callee`), sets `def` to `definitionOf(callee, sourceCode)` when `callee?.type` is "Identifier", otherwise `undefined`, and returns `def?.type === "ImportBinding" && def.node?.type === "ImportSpecifier" && DRIVER_MODULE.te…`.

*Source: [eslint.ts:1255–1260](../../../../packages/vibestack/src/eslint.ts#L1255-L1260)*

### `sqlFile(context)`

What the SQL check knows of the file a rule is linting.

*Takes `context`; returns `SqlFile`.*

- Sets `sourceCode` to `context.sourceCode`.
- Sets `services` to `sourceCode.parserServices`.
- Calls `services?.program?.getTypeChecker()` (as `checker`).
- Sets `map` to `services?.esTreeNodeToTSNodeMap`.
- Sets `typeOf` to `checker.getTypeAtLocation(map.get(v))` when `(v: any) => checker` and `map?.has(v)`, otherwise `undefi…`.
- Sets `scalars` to `checker ? [checker.getNumberType(), checker.getBigIntType(), checker.getBooleanType…`.
- Sets `file` to `{ typed: Boolean(checker && map), resolve: (v) => constValue(v, sourceCode), quoted…`.
- Returns `file`.

*Source: [eslint.ts:1262–1290](../../../../packages/vibestack/src/eslint.ts#L1262-L1290)*

### `fromIndex(v, index, file)`

Whether an expression is a number: one made from the item's index, `i` or `i + 1`, or one the type checker calls a number, `offset + i`.

*Takes `v`, `index` (`string | undefined`), and `file` (`SqlFile`); returns `boolean`.*

Returns `(v?.type === "Literal" && typeof v.value === "number") || (v?.type === "Identifier" && in…`.

*Source: [eslint.ts:1292–1295](../../../../packages/vibestack/src/eslint.ts#L1292-L1295)*

### `numbered(v, index, file)`

A numbered placeholder's template: `` `?${i + 1}` `` or `` `$${i + 1}` ``, optionally cast, `` `$${i + 1}::uuid` ``, with the comma that parts it from the next before or after it, `` `, $${i + 3}` ``.

*Takes `v`, `index` (`string | undefined`), and `file` (`SqlFile`); returns `boolean`.*

- Sets `first` to `v.quasis[0]?.value.cooked ?? ""`.
- Sets `last` to `v.quasis.at(-1)?.value.cooked ?? ""`.
- If `v.expressions` is empty, returns the result of `LONE.test(first)`.
- Calls `/^(\s*,\s*)?[?$]$/.exec(first)` (as `lead`).
- Calls `/^(?:::[A-Za-z_]\w*(?:\[\])?)?(\s*,\s*)?$/.exec(last)` (as `tail`).
- Returns `Boolean(lead && tail && !(lead[1] && tail[1])) && v.quasis.slice(1, -1).every((quasi: any…`.

*Source: [eslint.ts:1301–1306](../../../../packages/vibestack/src/eslint.ts#L1301-L1306)*

### `question(v, index, file)`

A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.

*Takes `v`, `index` (`string | undefined`), and `file` (`SqlFile`); returns `boolean`.*

Returns `(v?.type === "Literal" && typeof v.value === "string" && LONE.test(v.value)) || (v?.type …`.

*Source: [eslint.ts:1308–1311](../../../../packages/vibestack/src/eslint.ts#L1308-L1311)*

### `returned(made)`

What a function returns: its body, or the argument of its one return statement.

*Takes `made`.*

Returns `!/^(?:Arrow)?Function(?:Expression)?$/.test(made?.type ?? "") || made.body === undefined …`.

*Source: [eslint.ts:1313–1315](../../../../packages/vibestack/src/eslint.ts#L1313-L1315)*

### `makesQuestion(made, file)`

A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else.

*Takes `made` and `file` (`SqlFile`); returns `boolean`.*

Sets `param` to `made?.params?.[1]`, sets `counts` to `param?.type === "Identifier" && (file.typed ? file.numeric(param) : /^(?:TSNumberKe…`, and returns the result of `question(returned(made), counts ? param.name : undefined, file)` — A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.

*Source: [eslint.ts:1317–1321](../../../../packages/vibestack/src/eslint.ts#L1317-L1321)*

### `literalSeparator(n)`

A separator that adds no SQL of its own: none, a string, or a template with no values.

*Takes `n`; returns `boolean`.*

Returns `n === undefined || (n.type === "Literal" && typeof n.value === "string") || (n.type === "…`.

*Source: [eslint.ts:1323](../../../../packages/vibestack/src/eslint.ts#L1323)*

### `methodOf(n)`

The method a call makes on an object, `slice` in `marks.slice(1)`.

*Takes `n`; returns `string | undefined`.*

Returns `n?.type === "CallExpression" && n.callee?.type === "MemberExpression" && !n.callee.comput…`.

*Source: [eslint.ts:1327](../../../../packages/vibestack/src/eslint.ts#L1327)*

### `placeholders(v, file)`

A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one.

*Takes `v` and `file` (`SqlFile`); returns `boolean`.*

- Calls `file.resolve(v)` — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (as `n`).
- Calls `methodOf(n)` — The method a call makes on an object, `slice` in `marks.slice(1)`. (as `method`).
- If `method` is present and `/^(?:slice|substring|substr)$/.test(method)`, returns the result of `placeholders(n.callee.object, file)` — A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one..
- **If** `method` is "repeat":
  - Calls `file.resolve(n.callee.object)` — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (as `unit`).
  - Returns `unit?.type === "Literal" && typeof unit.value === "string" && REPEATED.test(unit.value)`.
- Returns `false` if `method` is not "join" or `n.arguments.length` exceeds `1` or `!literalSeparator(file.resolve(n.arguments[0]))`.
- Calls `file.resolve(n.callee.object)` — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (as `list`).
- Returns `list.elements.length > 0 && list.elements.every((element: any) => question(element, undef…` if `list?.type` is "ArrayExpression".
- Returns `false` if `list?.type` is not "CallExpression".
- Sets `[first, second]` to `list.arguments ?? []`.
- Calls `methodOf(list)` — The method a call makes on an object, `slice` in `marks.slice(1)`. (as `made`).
- If `made` is "fill", returns the result of `question(first, undefined, file)` — A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``..
- If `made` is "from" and `list.callee.object?.name` is "Array", returns the result of `makesQuestion(second, file)` — A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else..
- Returns `made === "map" && makesQuestion(first, file)`.

*Source: [eslint.ts:1329–1346](../../../../packages/vibestack/src/eslint.ts#L1329-L1346)*

### `placeholderLike(v)`

An expression that starts a placeholder, `"?"`, `` `$${…}` `` or `"?" + …`, whatever numbers it.

*Takes `v`; returns `boolean`.*

Returns `(v?.type === "Literal" && (v.value === "?" || v.value === "$")) || (v?.type === "Template…`.

*Source: [eslint.ts:1348–1350](../../../../packages/vibestack/src/eslint.ts#L1348-L1350)*

### `listFault(v, file)`

What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them.

*Takes `v` and `file` (`SqlFile`); returns `string | undefined`.*

- Calls `file.resolve(v)` — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (as `n`).
- Returns `undefined` if `methodOf(n)` is not "join".
- Calls `file.resolve(n.callee.object)` — What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (as `list`).
- Calls `methodOf(list)` — The method a call makes on an object, `slice` in `marks.slice(1)`. (as `made`).
- Sets `items` to `list.elements` when `list?.type` is "ArrayExpression", otherwise `made === "fill" ? [list.argument…`.
- Returns `undefined` if `items.length` is missing or false or `!items.every(placeholderLike)`.
- Returns `"join the placeholders with a literal separator, such as \",\""` if `n.arguments.length` exceeds `1` or `!literalSeparator(file.resolve(n.arguments[0]))`.
- Returns `file.typed ? "number the placeholders from the index or a number" : "number the placehold…`.

*Source: [eslint.ts:1352–1362](../../../../packages/vibestack/src/eslint.ts#L1352-L1362)*

### `sqlParts(node, file)`

The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds.

*Takes `node` and `file` (`SqlFile`); returns `{ sql: string; parts: { sql: string; value: any; }[]; } | undefined`.*

- Returns `undefined` if `node?.type` is not "TemplateLiteral" and `node?.type` is not "BinaryExpression" or `node.operator` is not "+".
- Sets `parts` to `[]`.
- Sets `sql` to `""`.
- Sets `walk` to `(n: any, depth: number): void => { const held = depth < 4 ? file.resolve(n) : n if …`.
- Calls `walk(node, 0)`.
- Returns `{ sql, parts }`.

*Source: [eslint.ts:1366–1380](../../../../packages/vibestack/src/eslint.ts#L1366-L1380)*

### `valueParen(before)`

Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position.

*Takes `before` (`string`); returns `boolean`.*

- Returns `true` if `/(?:\bVALUES|\bIN|\)\s*,)\s*$/i.test(before)` or `VALUE_POSITION.test(before)`.
- Calls `/([A-Za-z_]\w*)\s*$/.exec(before)` (as `call`).
- Returns `false` if `call` and `NAMES_BEFORE.test(call[1]!)`.
- Sets `outer` to `before.slice(0, call.index)` when `call`, otherwise `before`.
- Returns `VALUE_POSITION.test(outer) || (/\(\s*$/.test(outer) && valueParen(outer.replace(/\(\s*$/,…`.

*Source: [eslint.ts:1390–1396](../../../../packages/vibestack/src/eslint.ts#L1390-L1396)*

### `flat(sql)`

Text with what sits in nested parentheses taken out.

*Takes `sql` (`string`); returns `string`.*

- Sets `out` to `sql`.
- **For let inner = out.replace(/\([^…; inner !== out; inner = out.replace(/\([^()]*…:**
  - Updates `out = inner`.
- Returns `out`.

*Source: [eslint.ts:1398–1402](../../../../packages/vibestack/src/eslint.ts#L1398-L1402)*

### `inValueList(sql)`

Whether a value after a comma is data: a later argument of a function that takes data there, a row that already binds a placeholder, or inside parentheses that hold data, not a select, order or column list.

*Takes `sql` (`string`); returns `boolean`.*

- Returns `false` if `!/,\s*$/.test(sql)`.
- **For let i = sql.length - 1, depth…; i >= 0; i--:**
  - **If** `sql[i]` is ")":
    - Increments `depth`.
  - **Otherwise:**
    - **If** `sql[i]` is "(" and `depth--` is `0`:
      - Calls `sql.slice(0, i)` (as `head`).
      - Returns `false` if `/^\s*SELECT\b/i.test(sql.slice(i + 1))`.
      - Returns `true` if `DATA_ARGS.test(/([A-Za-z_]\w*)\s*$/.exec(head)?.[1] ?? "")`.
      - Returns `true` if `/(?:^|[(,]|\b(?:WHERE|AND|OR|NOT|WHEN|THEN|ELSE|HAVING))\s*$/i.test(head) && BOUND.test(flat(sql.slice(i + 1)))`.
      - Returns the result of `valueParen(head)` — Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position..
- Returns `false`.

*Source: [eslint.ts:1404–1417](../../../../packages/vibestack/src/eslint.ts#L1404-L1417)*

### `openQuote(sql)`

The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped.

*Takes `sql` (`string`); returns `{ quote: string; at: number; } | undefined`.*

- Sets `quote` to `""`.
- Sets `at` to `-1`.
- **For let i = 0; i < sql.length; i++:**
  - Sets `c` to `sql[i]`.
  - **If** `quote`:
    - If `c` is `quote`, updates `quote = ""`.
  - **Otherwise:**
    - **If** `c` is "'" or `c` is "\"":
      - Updates `quote = c`.
      - Updates `at = i`.
    - **Otherwise:**
      - **If** `sql` starts with `"--", i` or `sql` starts with `"/*", i`:
        - Calls `sql.indexOf(c === "-" ? "\n" : "*/", i + 2)` (as `end`).
        - Returns `undefined` if `end` is below `0`.
        - Updates `i = end + (c === "-" ? 0 : 1)`.
- Returns `quote ? { quote, at } : undefined`.

*Source: [eslint.ts:1419–1436](../../../../packages/vibestack/src/eslint.ts#L1419-L1436)*

### `dataAt(before, file)`

Whether a value lands as data, after the SQL written before it: anywhere in a quoted string; a value right after another, or after the `?` or `$` of a placeholder its type checker cannot number, lands where that one does, one written onto other text where that text does, and one in `"…"` where the quotes do.

*Takes `before` (`string`) and `file` (`SqlFile`); returns `boolean`.*

- Calls `openQuote(before)` — The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped. (as `open`).
- Returns `true` if `open?.quote` is "'".
- Sets `head` to `before.slice(0, open.at)` when `open`, otherwise `before`.
- Calls `head.replace(file.typed ? /(?:\uE000|[?$])+$/ : /\uE000+$/, "").replace(GLUED, "").repl…` (as `sql`).
- Returns `VALUE_POSITION.test(sql) || inValueList(sql) || (/\(\s*$/.test(sql) && valueParen(sql.rep…`.

*Source: [eslint.ts:1440–1446](../../../../packages/vibestack/src/eslint.ts#L1440-L1446)*

### `startsStatement(sql)`

Whether SQL text starts a statement, its first keyword written in one case: `SELECT` or `select`, not the `Select` of a sentence.

*Takes `sql` (`string`); returns `boolean`.*

Calls `sql.replace(LEADING, "")` (as `text`), sets `word` to `/^\(?\s*([A-Za-z]+)/.exec(text)?.[1] ?? ""`, and returns `(word === word.toUpperCase() || word === word.toLowerCase()) && STATEMENT.test(text)`.

*Source: [eslint.ts:1454–1458](../../../../packages/vibestack/src/eslint.ts#L1454-L1458)*

### `safeAt(before, value, file)`

Whether a value spliced after the SQL written before it is safe there: fixed by the code, or quoted by a driver where it adds the quotes itself.

*Takes `before` (`string`), `value`, and `file` (`SqlFile`); returns `boolean`.*

Returns `file.fixed(value) || (file.quoted(value) && !openQuote(before))`.

*Source: [eslint.ts:1460](../../../../packages/vibestack/src/eslint.ts#L1460)*

### `sqlAdvice(before, value, file)`

What to write instead of a value spliced into SQL, after the SQL written before it.

*Takes `before` (`string`), `value`, and `file` (`SqlFile`); returns `string`.*

- Sets `said` to `"SQL built by interpolation runs what the value says"`.
- Calls `listFault(value, file)` — What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them. (as `list`).
- Returns ``${said}: ${list}.`` if `list`.
- Calls `before.slice(before.lastIndexOf(";") + 1).replace(LEADING, "").replace(/^\(\s*/, "")` (as `statement`).
- Returns ``${said}: MySQL's SET takes ? bindings, so write SET @name = ? and pass the value as a bi…` if `/^SET\s+(?:\w+\s+)?@/i.test(statement)`.
- Returns ``${said}: in Postgres SET takes no bindings, so run select set_config('name', $1, true) w…` if `/^SET\b/i.test(statement)`.
- Returns ``${said}, and PRAGMA takes no bindings: splice a number or a value from a fixed list of l…` if `/^PRAGMA\b/i.test(statement)`.
- Returns ``${said}, and this statement takes no bindings: quote the value with the driver's escapeL…` if `UNBOUND.test(statement)`.
- Returns ``${said}: write placeholders (? or $1) and pass the values as bindings.``.

*Source: [eslint.ts:1464–1474](../../../../packages/vibestack/src/eslint.ts#L1464-L1474)*

### `sqlCheck(context)`

Reports, for a call that runs SQL text, the first value spliced into it where it lands as data: `prepare`, `exec` on a database, or a driver's query, run or unsafe given text that starts a statement.

*Takes `context`; returns `(node: any, first: any) => void`.*

- Calls `sqlFile(context)` — What the SQL check knows of the file a rule is linting. (as `file`).
- Sets `reported` to `new WeakSet<object>()`.
- Sets `callee` to `node.callee`.
- Sets `method` to `callee.property?.name`.
- Sets `receiver` to `callee.object.name` when `callee.object?.type` is "Identifier", otherwise `callee.object?.property…`.
- Calls `sqlParts(file.resolve(first), file)` — The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds. (as `parsed`).
- Returns if `parsed` is missing or false or `!(method === "prepare" || (method === "exec" && /sql|db|database/i.test(receiver ?? "")) || (RUNS_SQL.test(method ?? "") && star…`.
- Finds the matching item in `parsed.parts` (({ sql, value }) => !safeAt(sql, value, file) && dataAt(sql…) (as `injected`).
- Returns if `injected` is missing or false or `reported` already contains `injected.value`.
- Calls `reported.add(injected.value)`.
- Calls `context.report({ node: injected.value, message: sqlAdvice(injected.sql, injected.value,…`.

*Source: [eslint.ts:1476–1490](../../../../packages/vibestack/src/eslint.ts#L1476-L1490)*

### `unwrap(node)`

An expression without the type-only wrappers around it.

*Takes `node`.*

Returns `SEE_THROUGH.test(node?.type ?? "") ? unwrap(node.expression) : node`.

*Source: [eslint.ts:1499](../../../../packages/vibestack/src/eslint.ts#L1499)*

### `calleeName(callee)`

The name a call is made by: `f` in `f()` and `x.f()`.

*Takes `callee`; returns `string`.*

Returns `(callee?.type === "MemberExpression" ? (callee.computed ? undefined : callee.property?.na…`.

*Source: [eslint.ts:1501](../../../../packages/vibestack/src/eslint.ts#L1501)*

### `callsOn(up, e, names)`

Whether `up` calls method `names` on `e`: `e.then(…)` for /^then$/.

*Takes `up`, `e`, and `names` (`RegExp`); returns `boolean`.*

Returns `up?.type === "MemberExpression" && up.object === e && !up.computed && names.test(up.prope…`.

*Source: [eslint.ts:1503–1504](../../../../packages/vibestack/src/eslint.ts#L1503-L1504)*

### `named(node, names)`

A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through.

*Takes `node` and `names` (`RegExp`); returns `boolean`.*

Calls `unwrap(node)` — An expression without the type-only wrappers around it. (as `at`), calls `unwrap(at?.object)` — An expression without the type-only wrappers around it. (as `object`), and returns `at?.type === "Identifier" ? names.test(at.name) : at?.type === "MemberExpression" && !at.…`.

*Source: [eslint.ts:1506–1511](../../../../packages/vibestack/src/eslint.ts#L1506-L1511)*

### `variableAt(sourceCode, id)`

The variable a name refers to where it stands, or undefined for a global that no file declares.

*Takes `sourceCode` and `id`.*

- **For let scope = sourceCode.getSco…; scope; scope = scope.upper:**
  - Calls `scope.set.get(id.name)` (as `variable`).
  - Returns `variable.defs.length > 0 ? variable : undefined` if `variable`.
- Returns `undefined`.

*Source: [eslint.ts:1513–1519](../../../../packages/vibestack/src/eslint.ts#L1513-L1519)*

### `known(sourceCode, node, loose?, depth?)`

The string an expression always holds: a string, a template or `+` chain of them, or a `const` given one; with `loose`, a template's other values read as empty.

*Takes `sourceCode`, `node`, optional `loose` (`boolean`), and optional `depth` (`number`); returns `string | undefined`.*

- Calls `unwrap(node)` — An expression without the type-only wrappers around it. (as `at`).
- Returns `typeof at.value === "string" ? at.value : undefined` if `at?.type` is "Literal".
- **If** `at?.type` is "TemplateLiteral":
  - Calls `at.expressions.map((value: any) => known(sourceCode, value, false, depth + 1) ?? (loose…` (as `values`).
  - Returns `values.includes(undefined) ? undefined : at.quasis.map((quasi: any, i: number) => (quasi.…`.
- **If** `at?.type` is "BinaryExpression" and `at.operator` is "+":
  - Sets `[left, right]` to `[known(sourceCode, at.left, false, depth + 1), known(sourceCode, at.right, false, d…`.
  - Returns `left === undefined || right === undefined ? undefined : left + right`.
- Returns `undefined` if `at?.type` is not "Identifier" or `depth` exceeds `8`.
- Sets `defs` to `variableAt(sourceCode, at)?.defs ?? []`.
- Sets `def` to `defs[0]` when `defs.length` is `1`, otherwise `undefined`.
- Returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

*Source: [eslint.ts:1521–1536](../../../../packages/vibestack/src/eslint.ts#L1521-L1536)*

### `omitted(sourceCode, node)`

Whether an argument is left out: missing, `undefined` or `void 0`.

*Takes `sourceCode` and `node`; returns `boolean`.*

Returns `node === undefined || (node.type === "Identifier" && node.name === "undefined" && !variab…`.

*Source: [eslint.ts:1538–1539](../../../../packages/vibestack/src/eslint.ts#L1538-L1539)*

### `readsOf(sourceCode, declaration, id)`

Where a name is read, when it is given its value once.

*Takes `sourceCode`, `declaration`, and `id`; returns `any[]`.*

Finds the matching item in `sourceCode.getDeclaredVariables(declaration)` ((v: any) => v.identifiers.includes(id)) (as `variable`), returns `[]` if `variable` is missing or false or `variable.references.filter((r: any) => r.isWrite()).length > 1`, and returns the result of `variable.references.filter((r: any) => r.isRead() && r.identifier !== id).map((r: any) …`.

*Source: [eslint.ts:1541–1545](../../../../packages/vibestack/src/eslint.ts#L1541-L1545)*

### `functionReads(sourceCode, fn)`

Where a function declared or kept in a `const`, directly or through `useCallback`, is read; undefined when it is exported or nowhere read, so its callers are unknown.

*Takes `sourceCode` and `fn`; returns `any[] | undefined`.*

- Sets `held` to `fn`.
- If `fn.type` is not "FunctionDeclaration" and `fn.parent?.type` is "CallExpression" and `fn.parent.arguments[0]` is `fn` and `KEEPS_CALLBACK.test(calleeNam…`, updates `held = fn.parent`.
- Sets `at` to `fn` when `fn.type` is "FunctionDeclaration", otherwise `held.parent`.
- Sets `id` to `at.id` when `at?.type` is "FunctionDeclaration", otherwise `at?.type === "VariableDeclarator" && a…`.
- Returns `undefined` if `id` is missing or false or `/^Export/.test((at.type` is `"VariableDeclarator" ? at.parent?.parent : at.parent)?.type ?? "")`.
- Calls `readsOf(sourceCode, at, id)` — Where a name is read, when it is given its value once. (as `reads`).
- Returns `reads.length > 0 ? reads : undefined`.

*Source: [eslint.ts:1547–1555](../../../../packages/vibestack/src/eslint.ts#L1547-L1555)*

### `testedHere(up, e)`

Whether a value is tested: negated, compared, a condition, or the left side of `&&`, `||` or `??`.

*Takes `up` and `e`; returns `boolean`.*

Returns `(up?.type === "UnaryExpression" && up.operator !== "void") || up?.type === "BinaryExpress…`.

*Source: [eslint.ts:1557–1558](../../../../packages/vibestack/src/eslint.ts#L1557-L1558)*

### `usedHere(up, e)`

Whether a value has a method or property used on it, other than its opener cleared.

*Takes `up` and `e`; returns `boolean`.*

Returns `up?.type === "MemberExpression" && up.object === e && !up.computed && !callsOn(up, e, /^(…`.

*Source: [eslint.ts:1560–1561](../../../../packages/vibestack/src/eslint.ts#L1560-L1561)*

### `valueFlow(context)`

Where a value goes once it is made: whether it is thrown away, and whether it reaches a test or a use. Both follow it through type-only wrappers, `await`, the value of `&&`, `||`, `??`, `?:` and `,`, promise steps, and the callers of a function that returns it, by name too.

*Takes `context`; returns `{ dropped: (e: any, one?: boolean) => boolean; reaches: (e: any, end: (up: any, e: any) => boolean) => boolean; }`.*

- Sets `sourceCode` to `context.sourceCode`.
- Sets `services` to `sourceCode.parserServices`.
- Calls `services?.program?.getTypeChecker()` (as `checker`).
- Sets `followed` to `new Set<any>()`.
- Sets `resolving` to `new Set<any>()`.
- Sets `handlerProperty` to `(member: any): boolean => { if (!checker || !services.esTreeNodeToTSNodeMap?.has(me…`.
- Sets `slotDrops` to `(fn: any): boolean => { const caller = fn.parent if (caller?.type === "JSXExpressio…`.
- Sets `returnDropped` to `(fn: any): boolean => { if (slotDrops(fn)) return true const reads = functionReads(…`.
- Sets `dropped` to `(e: any, one = true): boolean => { const up = e.parent if (up?.type === "Expression…`.
- Sets `returns` to `(fn: any, end: (up: any, e: any) => boolean): boolean => { const caller = fn.parent…`.
- Sets `reaches` to `(e: any, end: (up: any, e: any) => boolean): boolean => { const up = e.parent if (e…`.
- Returns `{ dropped, reaches }`.

*Source: [eslint.ts:1568–1672](../../../../packages/vibestack/src/eslint.ts#L1568-L1672)*

### `opensWindow(sourceCode, node)`

Whether a call is the browser's `window.open`: `open`, `window.open`, `self.open` or `globalThis.open`, none of them a name the file declares.

*Takes `sourceCode` and `node`; returns `boolean`.*

- Calls `unwrap(node.callee)` — An expression without the type-only wrappers around it. (as `callee`).
- Returns `callee.name === "open" && !variableAt(sourceCode, callee)` if `callee?.type` is "Identifier".
- Returns `false` if `callee?.type` is not "MemberExpression" or `callee.computed` or `callee.property?.name` is not "open".
- Calls `unwrap(callee.object)` — An expression without the type-only wrappers around it. (as `object`).
- Returns `object?.type === "Identifier" ? /^(?:window|globalThis|self)$/.test(object.name) && !vari…`.

*Source: [eslint.ts:1674–1680](../../../../packages/vibestack/src/eslint.ts#L1674-L1680)*

### `featuresOf(sourceCode, node)`

The features a `window.open` call passes; undefined when a part not known could be a feature, where a template's part not after `=` is not known.

*Takes `sourceCode` and `node`; returns `string | undefined`.*

Calls `unwrap(node)` — An expression without the type-only wrappers around it. (as `at`), sets `whole` to `at?.type !== "TemplateLiteral" || at.expressions.every((value: any, i: number) => /…`, and returns `whole ? known(sourceCode, node, true) : undefined`.

*Source: [eslint.ts:1682–1686](../../../../packages/vibestack/src/eslint.ts#L1682-L1686)*

### `checkWindowOpen(context, flow, node)`

The `window.open` hazards: a window that can navigate this page thrown away, and noopener with a test or use of the window it makes null.

*Takes `context`, `flow` (`ReturnType<typeof valueFlow>`), and `node`.*

- Sets `sourceCode` to `context.sourceCode`.
- Sets `args` to `node.arguments ?? []`.
- Returns if `!opensWindow(sourceCode, node)` or `args.slice(0, 3).some((a: any) => a.type === "SpreadElement")`.
- Sets `[url, target, given]` to `args`.
- Returns if `/^_(?:self|parent|top)$/.test(known(sourceCode, target, true) ?? "")`.
- Sets `third` to `undefined` when `omitted(sourceCode, given)`, otherwise `given`.
- Calls `/noopener|noreferrer/.test(third === undefined ? "" : known(sourceCode, third, true) ??…` (as `severed`).
- Sets `features` to `""` when `third` is missing, otherwise `featuresOf(sourceCode, third)`.
- Calls `flow.reaches(node, testedHere)` (as `tested`).
- Calls `flow.reaches(node, usedHere)` (as `used`).
- Sets `blank` to `url === undefined || /^(?:about:blank)?$/.test(known(sourceCode, url) ?? "-")`.
- Returns if `blank` and `flow.reaches(node, (up, e) => usedHere(up, e) && up.property?.name === "document")`.
- Sets `keep` to `"keep the window it returns, test it, and set its opener to null unless the popup p…`.
- **If** `severed` and `tested` or `used`:
  - Calls `context.report({ node: third, message: tested ? `window.open with "noopener" or "norefe…`.
- **Otherwise:**
  - **If** `features` is present and `severed` is missing or false and `flow.dropped(node)`:
    - Sets `add` to `third === undefined || features === "" ? "pass \"noopener,noreferrer\" as its third…`.
    - Calls `unwrap(node.callee)` — An expression without the type-only wrappers around it. (as `callee`).
    - Calls `context.report({ node: callee.type === "Identifier" ? callee : callee.property, message…`.

*Source: [eslint.ts:1688–1716](../../../../packages/vibestack/src/eslint.ts#L1688-L1716)*

### `heldValue(sourceCode, node)`

The expression a value is, or the one a `const` given it once holds.

*Takes `sourceCode` and `node`.*

- Calls `unwrap(node)` — An expression without the type-only wrappers around it. (as `at`).
- Returns `at` if `at?.type` is not "Identifier".
- Sets `defs` to `variableAt(sourceCode, at)?.defs ?? []`.
- Sets `def` to `defs[0]` when `defs.length` is `1`, otherwise `undefined`.
- Returns `def?.type === "Variable" && def.parent?.kind === "const" && def.node.id?.type === "Identi…`.

*Source: [eslint.ts:1718–1724](../../../../packages/vibestack/src/eslint.ts#L1718-L1724)*

### `frameWindow(context, node, depth?)`

Whether an expression is the window of a frame's parent, opener or top: read off the global object, kept in a `const` or destructured from it under any name, or one of several tried in turn.

*Takes `context`, `node`, and optional `depth` (`number`); returns `boolean`.*

- Calls `unwrap(node)` — An expression without the type-only wrappers around it. (as `at`).
- Returns `frameWindow(context, at.left, depth - 1) || frameWindow(context, at.right, depth - 1)` if `at?.type` is "LogicalExpression" and `depth` exceeds `0`.
- Returns `globalPart(context, at.object) === "global"` if `at?.type` is "MemberExpression" and `at.computed` is missing or false and `FRAME_WINDOWS.test(at.property?.name ?? "")`.
- Returns `false` if `at?.type` is not "Identifier".
- Sets `bound` to `constBinding(context, at)` when `depth` exceeds `0` and `!isGlobal(context, at)`, otherwise `undefined`.
- Returns `true` if `bound` and `bound.defaulted` is missing or false and `bound.key` is missing and `frameWindow(context, bound.init, depth - 1)`.
- Returns `true` if `bound` and `bound.defaulted` is missing or false and `bound.key` is present and `FRAME_WINDOWS.test(bound.key)` and `globalPart(context, bound.init)` is "global".
- Returns the result of `named(at, FRAME_WINDOWS)` — A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through..

*Source: [eslint.ts:1728–1737](../../../../packages/vibestack/src/eslint.ts#L1728-L1737)*

### `checkPostMessage(context, node)`

A message posted to `"*"` from a frame or popup, which any page that embeds or opened it reads; `"*"` as the fallback of `||` or `??` posts there whenever the first is missing.

*Takes `context` and `node`.*

- Calls `unwrap(node.callee)` — An expression without the type-only wrappers around it. (as `callee`).
- Returns if `callee?.type` is not "MemberExpression" or `callee.computed` or `callee.property?.name` is not "postMessage" or `!frameWindow(context, callee.object)`.
- Sets `tried` to `(value: any, depth = 0): any[] => { const at = heldValue(context.sourceCode, value)…`.
- Calls `heldValue(context.sourceCode, node.arguments?.[1])` — The expression a value is, or the one a `const` given it once holds. (as `given`).
- Sets `origin` to `given?.type === "ObjectExpression" ? given.properties.find((p: any) => p.type === "…`.
- Finds the matching item in `tried(origin)` ((candidate) => known(context.sourceCode, candidate) === "*") (as `any`).
- If `any`, calls `context.report({ node: any, message: "postMessage to \"*\" hands the message to whateve…`.

*Source: [eslint.ts:1739–1752](../../../../packages/vibestack/src/eslint.ts#L1739-L1752)*

### `said(sourceCode, node)`

The text an argument spells out, its unknown parts read as empty.

*Takes `sourceCode` and `node`; returns `string`.*

Returns `node?.type === "BinaryExpression" && node.operator === "+" ? said(sourceCode, node.left) …`.

*Source: [eslint.ts:1756–1757](../../../../packages/vibestack/src/eslint.ts#L1756-L1757)*

### `makesError(node)`

Whether a call or `new` makes an error: its callee is a constructor named for one, `Error`, `…Error` or `…Exception`, not a function such as `setError` that only takes one.

*Takes `node`; returns `boolean`.*

Returns `/^(?:NewExpression|CallExpression)$/.test(node?.type ?? "") && /^(?:[A-Z]\w*)?(?:Error|Ex…`.

*Source: [eslint.ts:1759](../../../../packages/vibestack/src/eslint.ts#L1759)*

### `namedStub(node)`

Whether a `new` makes an error whose class's name says it is not implemented, whatever its message: `NotImplementedError`, `Unimplemented`.

*Takes `node`; returns `boolean`.*

Returns `node?.type === "NewExpression" && /^(?:Not(?:Yet)?Implemented|Unimplemented)(?:Error|Exce…`.

*Source: [eslint.ts:1761](../../../../packages/vibestack/src/eslint.ts#L1761)*

### `stubbed(sourceCode, node)`

Whether a node fails as a stub: an error made with a message saying it is not implemented or of a class named for one, `Effect.die` or `Effect.fail` with one, or such a message thrown.

*Takes `sourceCode` and `node`; returns `boolean`.*

- **If** `node.type` is "ThrowStatement":
  - Calls `unwrap(node.argument)` — An expression without the type-only wrappers around it. (as `thrown`).
  - Returns `!makesError(thrown) && !namedStub(thrown) && STUB.test(said(sourceCode, /^(?:NewExpressio…`.
- Sets `callee` to `node.callee`.
- Sets `effect` to `node.type === "CallExpression" && callee?.type === "MemberExpression" && !callee.co…`.
- Returns `namedStub(node) || ((effect || makesError(node)) && STUB.test(said(sourceCode, node.argum…`.

*Source: [eslint.ts:1763–1771](../../../../packages/vibestack/src/eslint.ts#L1763-L1771)*

### `windowEval(sourceCode, node)`

Whether a member reads `eval` from the window, `window.eval` or `top["eval"]`, outside what no-eval sees.

*Takes `sourceCode` and `node`; returns `boolean`.*

Returns `false` if `(node.computed ? node.property?.value : node.property?.name)` is not "eval", calls `unwrap(node.object)` — An expression without the type-only wrappers around it. (as `object`), sets `frames` to `/^(?:window|self|top|parent|frames)$/`, and returns `object?.type === "Identifier" ? frames.test(object.name) && !variableAt(sourceCode, objec…`.

*Source: [eslint.ts:1773–1778](../../../../packages/vibestack/src/eslint.ts#L1773-L1778)*

### `mergeVisitors(all)`

Visitors joined: where two handle the same node, both run.

*Takes `all` (`Visitors[]`); returns `Visitors`.*

- Sets `merged` to `{}`.
- **For each `visitors` in `all`:**
  - **For each `[key, visit]` in `Object.entries(visitors)`:**
    - Sets `before` to `merged[key]`.
    - Updates `merged[key] = before ? (node) => { before(node); visit(node) } : visit`.
- Returns `merged`.

*Source: [eslint.ts:1782–1789](../../../../packages/vibestack/src/eslint.ts#L1782-L1789)*

### `variableOf(sourceCode, name)`

The variable a name reads, found from where it is read outward.

*Takes `sourceCode` and `name`.*

- Calls `sourceCode.getScope(name)` (as `scope`).
- **For scope && !scope.set.has(name.name):**
  - Updates `scope = scope.upper`.
- Returns the result of `scope?.set.get(name.name)`.

*Source: [eslint.ts:1791–1795](../../../../packages/vibestack/src/eslint.ts#L1791-L1795)*

### `isGlobal(context, name)`

Whether a name reads the global of that name: nothing in the file declares it.

*Takes `context` and `name`; returns `boolean`.*

Calls `variableOf(context.sourceCode, name)` — The variable a name reads, found from where it is read outward. (as `variable`), then returns `!variable || variable.defs.length === 0`.

*Source: [eslint.ts:1797–1800](../../../../packages/vibestack/src/eslint.ts#L1797-L1800)*

### `constBinding(context, name, except?)`

The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.

*Takes `context`, `name`, and optional `except`; returns `{ init: any; key?: string; defaulted?: boolean; } | undefined`.*

- Sets `variable` to `variableOf(context.sourceCode, name)` when `name?.type` is "Identifier", otherwise `undefined`.
- Sets `def` to `variable.defs[0]` when `variable?.defs.length` is `1`, otherwise `undefined`.
- Returns `undefined` if `def?.type` is not "Variable" or `def.node.init` is missing or false.
- Returns `undefined` if `def.parent?.kind` is not "const" and `variable.references.some((reference: any) => reference.isWrite() && !reference.init && reference.identifier…`.
- Returns `{ init: def.node.init }` if `def.node.id` is `def.name`.
- Sets `property` to `def.node.id.type === "ObjectPattern" && def.node.id.properties.find((p: any) => p.t…`.
- Sets `key` to `property && (property.computed ? extractStaticString(property.key) : property.key?.…`.
- Returns `key ? { init: def.node.init, key, defaulted: property.value?.type === "AssignmentPattern"…`.

*Source: [eslint.ts:1805–1814](../../../../packages/vibestack/src/eslint.ts#L1805-L1814)*

### `bare(node)`

An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.

*Takes `node`.*

Returns `/^(?:TSNonNullExpression|TSAsExpression|TSSatisfiesExpression|TSTypeAssertion|ChainExpres…`.

*Source: [eslint.ts:1816](../../../../packages/vibestack/src/eslint.ts#L1816)*

### `schedulingVisitors(found)`

Timers reached other than by name: a computed or quoted key, `Reflect.get`, a class component's lifecycle, `scheduler.wait` of node:timers/promises however it is imported or destructured.

*Takes `found` (`any[]`); returns `Visitors`.*

- Sets `schedulers` to `new Set<string>()`.
- Sets `modules` to `new Set<string>()`.
- Sets `banned` to `(key: any) => { const message = BANNED_SCHEDULING.get(extractStaticString(key) ?? "…`.
- **`ImportDeclaration(node)`:**
  - Returns if `!/^(?:node:)?timers\/promises$/.test(node.source?.value ?? "")`.
  - **For each `specifier` in `node.specifiers ?? []`:**
    - **If** `specifier.type` is not "ImportSpecifier":
      - Calls `modules.add(specifier.local.name)`.
    - **Otherwise:**
      - If `(specifier.imported?.name ?? specifier.imported?.value)` is "scheduler", calls `schedulers.add(specifier.local.name)`.
- **`MemberExpression(node)`:**
  - If `node.computed`, calls `banned(node.property)`.
  - Sets `object` to `node.object`.
  - If `memberPropName(node)` is "wait" and `((object?.type === "Identifier" && schedulers.has(object.name)) || (object?.type === "MemberExpression" …`, appends `{ node: node.property, message: TIMER_MSG }` to `found`.
- **`CallExpression(node)`** — Sets `callee` to `node.callee`, then if `callee?.type` is "MemberExpression" and `callee.object?.type` is "Identifier" and `callee.object.name` is "Reflect" and `memberPropName(callee) =…`, calls `banned(node.arguments?.[1])`.
- **`"ObjectPattern > Property"(node)`** — If `node.computed` or `node.key?.type` is not "Identifier", calls `banned(node.key)`.
- **`VariableDeclarator(node)`:**
  - Sets `init` to `node.init.argument` when `node.init?.type` is "AwaitExpression", otherwise `bare(node.init)`.
  - Sets `timers` to `(init?.type === "ImportExpression" && /^(?:node:)?timers\/promises$/.test(extractSt…`.
  - Sets `scheduler` to `(init?.type === "Identifier" && schedulers.has(init.name)) || (init?.type === "Memb…`.
  - If `node.id?.type` is "Identifier" and `timers`, calls `modules.add(node.id.name)`.
  - If `node.id?.type` is "Identifier" and `scheduler`, calls `schedulers.add(node.id.name)`.
  - Returns if `node.id?.type` is not "ObjectPattern" or `!(timers || scheduler)`.
  - **For each `property` in `node.id.properties`:**
    - Sets `key` to `property.type === "Property" ? (property.computed ? extractStaticString(property.ke…`.
    - If `timers` and `key` is "scheduler" and `property.value?.type` is "Identifier", calls `schedulers.add(property.value.name)`.
    - If `scheduler` and `key` is "wait", appends `{ node: property.key, message: TIMER_MSG }` to `found`.
- **`"MethodDefinition, PropertyDefinition"(node)`** — Sets `name` to `node.key.name` when `node.computed` is missing or false and `node.key?.type` is "Identifier", otherwise `extractStaticSt…`, then if `node.static` is missing or false and `LIFECYCLE.test(name ?? "")` and `node.parent?.parent?.superClass`, appends `{ node: node.key, message: EFFECT_HOOK_MSG }` to `found`.

*Source: [eslint.ts:1827–1875](../../../../packages/vibestack/src/eslint.ts#L1827-L1875)*

### `workspaceNames(root)`

The names of the packages of the workspace: what a test imports by one of them is the project's own code.

*Takes `root` (`string`); returns `Set<string>`.*

- Calls `workspaceNamesCache.get(root)` (as `names`).
- **If** `names` is missing or false:
  - Updates `names = new Set()`.
  - **For each `dir` in `workspaceMemberDirs(root)`:**
    - **Tries the following:**
      - Sets `name` to `(JSON.parse(readFileSync(join(root, dir, "package.json"), "utf8")) as { name?: unkn…`.
      - If `name` is a string, calls `names.add(name)`.
      **On failure:**
        - Skips to the next iteration.
  - Saves `root` in `workspaceNamesCache`.
- Returns `names`.

*Source: [eslint.ts:1886–1899](../../../../packages/vibestack/src/eslint.ts#L1886-L1899)*

### `ownModule(specifier, own)`

Whether a module a test names is the project's own: a path, a `#` import, or a package of the workspace.

*Takes `specifier` and `own` (`Set<string>`); returns `boolean`.*

Calls `bare(specifier?.type === "ImportExpression" ? specifier.source : specifier)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `source`), sets `named` to `extractStaticString(source) ?? extractDynamicPrefix(source) ?? ""`, sets `pkg` to `named.split("/").slice(0, 2).join("/")` when `named` starts with `"@"`, otherwise `named.split("/")[0…`, and returns `/^(?:\.\.?)?\/|^#/.test(named) || own.has(pkg)`.

*Source: [eslint.ts:1901–1906](../../../../packages/vibestack/src/eslint.ts#L1901-L1906)*

### `calleeChain(callee)`

The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each.

*Takes `callee`; returns `{ root: any; links: { name: string | undefined; args?: any[]; }[]; }`.*

- Sets `links` to `[]`.
- Calls `bare(callee)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `at`).
- Sets `args` to `undefined`.
- **For ; ; :**
  - **If** `at?.type` is "CallExpression":
    - Updates `args = at.arguments`.
    - Updates `at = bare(at.callee)`.
    - Skips to the next iteration.
  - If `at?.type` is not "MemberExpression", exits the loop.
  - Calls `links.unshift({ name: memberPropName(at), ...(args ? { args } : {}) })`.
  - Updates `args = undefined`.
  - Updates `at = bare(at.object)`.
- Returns `{ root: at, links }`.

*Source: [eslint.ts:1908–1920](../../../../packages/vibestack/src/eslint.ts#L1908-L1920)*

### `unconditional(args)`

Whether a skip runs whatever happens: no argument, a note alone, or `true` first.

*Takes `args` (`any[]`); returns `boolean`.*

Sets `first` to `undefined` when `args[0]` is `undefined`, otherwise `bare(args[0])`, then returns `first === undefined || (first.type === "Literal" && (first.value === true || typeof first…`.

*Source: [eslint.ts:1922–1925](../../../../packages/vibestack/src/eslint.ts#L1922-L1925)*

### `atOnce(node, fn)`

Whether a call runs as soon as the function it is in does: its body, a statement of its body, or what that statement returns.

*Takes `node` and `fn`; returns `boolean`.*

Sets `statement` to `node.parent?.type === "ReturnStatement" || node.parent?.type === "ExpressionStateme…`, then returns `fn.body === node || (Boolean(statement) && statement.parent?.type === "BlockStatement" &&…`.

*Source: [eslint.ts:1927–1930](../../../../packages/vibestack/src/eslint.ts#L1927-L1930)*

### `testsVisitors(context, root)`

What a test file may not do: compare a snapshot, mock the project's own code, skip a test or leave one unwritten, run on node:test.

*Takes `context` and `root` (`string`); returns `Visitors`.*

- Sets `vis` to `new Set(["vi", "vitest"])`.
- Sets `viSpaces` to `new Set<string>()`.
- Sets `runners` to `new Set<string>()`.
- Sets `layers` to `new Set<string>()`.
- Sets `ownImports` to `new Set<string>()`.
- Calls `workspaceNames(root)` — The names of the packages of the workspace: what a test imports by one of them is the project's own code. (as `own`).
- Sets `ownCode` to `(specifier: any) => ownModule(specifier, own) && !/(^|[\\/])test[\\/]/.test(relativ…`.
- Sets `runner` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type !== "Identi…`.
- Sets `isVi` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type === "Member…`.
- Sets `viMethod` to `(callee: any): string | undefined => { const at = bare(callee) if (at?.type === "Me…`.
- Sets `ownValue` to `(node: any, depth = 3): boolean => { const at = node?.type === "AwaitExpression" ? …`.
- Sets `skipsAtOnce` to `(node: any) => { if (!unconditional(node.arguments ?? [])) return false let fn = no…`.
- **`ImportDeclaration(node)`:**
  - Sets `source` to `node.source?.value`.
  - If `source` is "node:test", calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
  - **For each `specifier` in `node.specifiers ?? []`:**
    - Sets `imported` to `specifier.imported?.name ?? specifier.imported?.value`.
    - If `TEST_LIBRARIES.test(source ?? "")` and `specifier.type` is not "ImportSpecifier", calls `viSpaces.add(specifier.local.name)`.
    - **If** `TEST_LIBRARIES.test(source ?? "")` and `specifier.type` is "ImportSpecifier":
      - If `imported` is "vi" or `imported` is "vitest", calls `vis.add(specifier.local.name)`.
      - If `RUNNERS.test(imported ?? "")`, calls `runners.add(specifier.local.name)`.
      - If `imported` is "layer", calls `layers.add(specifier.local.name)`.
    - If `ownCode(node.source)`, calls `ownImports.add(specifier.local.name)`.
- **`ImportExpression(node)`** — If `extractStaticString(node.source)` is "node:test", calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
- **`CallExpression(node)`:**
  - Calls `bare(node.callee)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `callee`).
  - Sets `name` to `memberPropName(callee)` when `callee?.type` is "MemberExpression", otherwise `undefined`.
  - If `name` and `SNAPSHOT_MATCHERS` already contains `name`, calls `context.report({ node: callee.property, message: `No snapshots or screenshots: assert w…`.
  - Sets `[first]` to `node.arguments ?? []`.
  - Calls `viMethod(node.callee)` (as `method`).
  - If `/^(?:mock|doMock|importMock)$/.test(method ?? "")` and `ownModule(first, own)`, calls `context.report({ node: first.type === "ImportExpression" ? first.source : first, messag…`.
  - If `method` is "spyOn" and `ownValue(first)`, calls `context.report({ node: first, message: MOCK_MSG })`.
  - If `skipsAtOnce(node)`, calls `context.report({ node, message: SKIP_MSG })`.
  - Returns if `node.parent?.type` is "CallExpression" and `node.parent.callee` is `node`.
  - Calls `calleeChain(node.callee)` — The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each. (as `chain`).
  - Returns if `!runner(chain.root)`.
  - Sets `constant` to `(link: { name: string | undefined; args?: any[] }, value: boolean) => link.args?.le…`.
  - Finds the matching item in `chain.links` ((link) => link.name === "skip" || link.name === "todo" || (…) (as `skipped`).
  - **If** `skipped`:
    - Calls `context.report({ node: node.callee, message: skipped.name === "todo" ? TODO_MSG : SKIP_…`.
  - **Otherwise:**
    - If `node.arguments.length` is `1` and `extractStaticString(node.arguments[0])` is not `undefined` and `!chain.links.some((link) => link.args || /^(?:extend…`, calls `context.report({ node, message: TODO_MSG })`.

*Source: [eslint.ts:1932–2030](../../../../packages/vibestack/src/eslint.ts#L1932-L2030)*

### `nothing(node)`

Whether an expression is no value: `undefined`, `void 0`, `null` or `""`.

*Takes `node`; returns `boolean`.*

Calls `bare(node)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `at`), then returns `(at?.type === "Identifier" && at.name === "undefined") || (at?.type === "Literal" && (at.…`.

*Source: [eslint.ts:2036–2039](../../../../packages/vibestack/src/eslint.ts#L2036-L2039)*

### `pipedInto(call)`

The stage a call is in a pipe of: what flows into it, `x` of `x.pipe(stage)` or of `pipe(x, stage)`.

*Takes `call`.*

Sets `pipe` to `call.parent`, returns `undefined` if `pipe?.type` is not "CallExpression" or `!pipe.arguments.includes(call)`, calls `bare(pipe.callee)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `callee`), and returns `callee?.type === "MemberExpression" && memberPropName(callee) === "pipe" ? callee.object …`.

*Source: [eslint.ts:2041–2046](../../../../packages/vibestack/src/eslint.ts#L2041-L2046)*

### `succeeded(context, fn)`

What a fallback function gives: `"dev"` of `() => Config.succeed("dev")`.

*Takes `context` and `fn`.*

Sets `body` to `bare(fn.body)` when `/Function/.test(fn?.type ?? "")`, otherwise `undefined`, then returns `body?.type === "CallExpression" && /^(?:Config|Effect)\.succeed$/.test(dottedName(context…`.

*Source: [eslint.ts:2048–2051](../../../../packages/vibestack/src/eslint.ts#L2048-L2051)*

### `secretsVisitors(context)`

A known default for a secret read from the environment, and a secret that `import.meta.env` would compile into the page.

*Takes `context`; returns `Visitors`.*

- Calls `/(^|[\\/])test[\\/]|\.(?:test|spec)\.[^\\/]+$|(?:^|[\\/])(?:vitest|test)\.setup\.[^\\/]…` (as `inTest`).
- Sets `keyOf` to `(member: any): string | undefined => member.computed ? extractStaticString(member.p…`.
- Sets `keyName` to `(property: any): string | undefined => property.computed ? extractStaticString(prop…`.
- Sets `metaPart` to `(node: any, depth = 3): "meta" | "env" | undefined => { const at = bare(node) if (a…`.
- Sets `patternPart` to `(pattern: any): "meta" | "env" | undefined => { const parent = pattern.parent if (p…`.
- Sets `envObject` to `(node: any, depth = 3): boolean => { const at = bare(node) if (at?.type === "Member…`.
- Sets `envSecret` to `(node: any, depth = 3, except?: any): string | undefined => { const at = bare(node)…`.
- Sets `tested` to `(test: any, except?: any): { name: string; set: boolean } | undefined => { const at…`.
- Sets `noDefault` to `(name: string | undefined, fallback: any) => { if (inTest || name === undefined) re…`.
- Sets `configSecret` to `(node: any): string | undefined => { const at = bare(node) const callee = at?.type …`.
- Sets `vite` to `(name: unknown) => typeof name === "string" && /^VITE_/.test(name) && SECRET_NAME.t…`.
- **`MemberExpression(node)`** — If `vite(keyOf(node))` and `metaPart(node.object)` is "env", calls `context.report({ node: node.property, message: VITE_SECRET_MSG })`.
- **`ObjectPattern(node)`:**
  - **If** `patternPart(node)` is "env":
    - **For each `property` in `node.properties`:**
      - If `property.type` is "Property" and `vite(keyName(property))`, calls `context.report({ node: property.key, message: VITE_SECRET_MSG })`.
- **`LogicalExpression(node)`** — If `node.operator` is "??" or `node.operator` is "||", calls `noDefault(envSecret(node.left), node.right)`.
- **`AssignmentExpression(node)`** — If `node.operator === "??="` or `node.operator === "||="`, calls `noDefault(envSecret(node.left, 3, node.left), node.right)`.
- **`IfStatement(node)`:**
  - Sets `only` to `node.consequent?.type === "BlockStatement" && node.consequent.body.length === 1 ? n…`.
  - Sets `assigned` to `bare(only.expression)` when `only?.type` is "ExpressionStatement", otherwise `undefined`.
  - Returns if `assigned?.type` is not "AssignmentExpression" or `assigned.operator !== "="` or `node.alternate`.
  - Calls `tested(node.test, assigned.left)` (as `test`).
  - If `test` and `test.set` is missing or false and `envSecret(assigned.left, 3, assigned.left)` is `test.name`, calls `noDefault(test.name, assigned.right)`.
- **`ConditionalExpression(node)`** — Calls `tested(node.test)` (as `test`), then if `test` and `envSecret(test.set ? node.consequent : node.alternate)` is `test.name`, calls `noDefault(test.name, test.set ? node.alternate : node.consequent)`.
- **`CallExpression(node)`:**
  - Calls `dottedName(context, node.callee)` — What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log. (as `name`).
  - Returns if `name` is not "Config.withDefault" and `name` is not "Config.orElse".
  - Sets `[first, second]` to `node.arguments`.
  - Sets `fallback` to `second ?? first`.
  - Calls `noDefault(configSecret(second ? first : pipedInto(node)), name === "Config.orElse" ? su…`.
- **`VariableDeclarator(node)`:**
  - Returns if `node.id?.type` is not "ObjectPattern" or `!envObject(node.init)`.
  - **For each `property` in `node.id.properties`:**
    - Sets `name` to `keyName(property)` when `property.type` is "Property", otherwise `undefined`.
    - If `property.value?.type` is "AssignmentPattern" and `name` is a string and `SECRET_NAME.test(name)`, calls `noDefault(name, property.value.right)`.

*Source: [eslint.ts:2053–2167](../../../../packages/vibestack/src/eslint.ts#L2053-L2167)*

### `quietConsoleRead(read)`

Whether a read of `console` emits no call to it: a member read, which no-console judges, a type, or a test's spy, which silences or watches it.

*Takes `read`; returns `boolean`.*

- Sets `at` to `read`.
- **For at.parent?.type === "TSQualifiedName" && at.parent.left ===…:**
  - Updates `at = at.parent`.
- Sets `parent` to `at.parent`.
- Returns `parent?.type === "TSTypeQuery" || parent?.type === "TSTypeReference"` if `at` is not `read`.
- Returns `(parent?.type === "MemberExpression" && parent.object === read) || parent?.type === "TSTy…`.

*Source: [eslint.ts:2172–2179](../../../../packages/vibestack/src/eslint.ts#L2172-L2179)*

### `globalPart(context, node, depth?)`

What an expression is of the global object: the global itself, its console, or neither, through `const` aliases, destructuring, `as`, `!` and Reflect.get.

*Takes `context`, `node`, and optional `depth` (`number`); returns `"global" | "console" | undefined`.*

- Calls `bare(node)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `at`).
- Sets `part` to `(base: "global" | "console" | undefined, key: string | undefined) => base !== "glob…`.
- **If** `at?.type` is "Identifier":
  - Returns `GLOBAL_OBJECT.test(at.name) ? "global" : at.name === "console" ? "console" : undefined` if `isGlobal(context, at)`.
  - Sets `bound` to `constBinding(context, at)` when `depth` exceeds `0`, otherwise `undefined`.
  - Returns `!bound || bound.defaulted ? undefined : bound.key === undefined ? globalPart(context, bou…`.
- If `at?.type` is "MemberExpression", returns the result of `part(globalPart(context, at.object, depth), memberPropName(at))`.
- Sets `reflect` to `at?.type === "CallExpression" && at.callee?.type === "MemberExpression" && at.calle…`.
- Returns `reflect ? part(globalPart(context, at.arguments[0], depth), extractStaticString(at.argume…`.

*Source: [eslint.ts:2181–2192](../../../../packages/vibestack/src/eslint.ts#L2181-L2192)*

### `stackImport(context, node)`

A library outside the stack loaded with `import()`, which no-restricted-imports does not read.

*Takes `context` and `node`.*

Calls `extractStaticString(node.source)` (as `source`), sets `outside` to `undefined` when `source` is missing, otherwise `STACK_IMPORT_PATTERNS.find((pattern) => new RegE…`, and if `outside`, calls `context.report({ node: node.source, message: outside.message })`.

*Source: [eslint.ts:2220–2224](../../../../packages/vibestack/src/eslint.ts#L2220-L2224)*

### `sameCounts(a?, b?)`

Whether two ratchet maps allow the same counts for the same files.

*Takes optional `a` (`Record<string, number>`) and optional `b` (`Record<string, number>`); returns `boolean`.*

Returns `Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([file, count]…`.

*Source: [eslint.ts:2230–2231](../../../../packages/vibestack/src/eslint.ts#L2230-L2231)*

### `createCodePlugin(root, settings)`

*Takes `root` (`string`) and `settings` (`CodeSettings`); returns `{ rules: { comments: { meta: { type: "problem"; schema: { type: string; properties: { jsdoc: { type: string; }; left: { type: string; additionalProperties: { type: string; minimum…`.*

- Calls `canonicalPath(root)` (as `canonicalRoot`).
- Calls `(() => { try { return loadConfig(canonicalRoot).spec.dir } catch { return "spec" } })()` (as `specDir`).
- Calls `directivesFor(specDir)` (as `codeDirectives`).
- Sets `withinFunction` to `(node: AstNode | undefined): boolean => Boolean(node) && (/Function/.test(String(no…`.
- Sets `documented` to `(context: any) => { const rel = relativePosixPath(canonicalRoot, context.cwd, conte…`.
- Sets `isDocComment` to `(context: any, comment: any) => documented(context) && comment.type === "Block" && …`.
- Sets `leftSchema` to `{ type: "object", additionalProperties: { type: "integer", minimum: 1 } }`.
- Sets `reportOptions` to `(context: any, node: AstNode, kind: "commented" | "scheduled") => { const given = c…`.
- Sets `reportIfExcess` to `(context: any, node: AstNode, found: any[], kind: "commented" | "scheduled") => { r…`.
- Sets `commentsRule` to `{ meta: { type: "problem" as const, schema: [{ type: "object", properties: { jsdoc:…`.
- Sets `effectsRule` to `{ meta: { type: "problem" as const, schema: [{ type: "object", properties: { left: …`.
- Sets `testsRule` to `{ meta: { type: "problem" as const, schema: [] }, create: (context: any) => /(^|[\\…`.
- Sets `secretsRule` to `{ meta: { type: "problem" as const, schema: [] }, create: secretsVisitors }`.
- Sets `text` to `(node: any): string | undefined => node?.type === "Literal" && typeof node.value ==…`.
- Sets `hazardsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const inTe…`.
- Returns `{ rules: { comments: commentsRule, effects: effectsRule, tests: testsRule, secrets: secre…`.

*Source: [eslint.ts:2233–2354](../../../../packages/vibestack/src/eslint.ts#L2233-L2354)*

### `isRuntime(source)`

Whether an import names a copy of the machine runtime, under any extension it resolves by: the rules hold every spelling to them.

*Takes `source`; returns `boolean`.*

Returns `typeof source === "string" && /(?:^|\/)_machine(?:\.[cm]?[jt]s)?$/.test(source)`.

*Source: [eslint.ts:2357](../../../../packages/vibestack/src/eslint.ts#L2357)*

### `isGenerated(source)`

Whether an import is of a generated module, whose `Valid…` types are checks.

*Takes `source`; returns `boolean`.*

Returns `typeof source === "string" && /(?:^|\/)gen\/[^/]+$/.test(source)`.

*Source: [eslint.ts:2367](../../../../packages/vibestack/src/eslint.ts#L2367)*

### `packageOf(file)`

The directory of the package a file is in: the nearest above it with a package.json.

*Takes `file` (`string`); returns `string`.*

- Calls `dirname(file)` (as `start`).
- Calls `packageOfCache.get(start)` (as `cached`).
- Returns `cached` if `cached` is present.
- **For let dir = start; ; dir = dirname(dir):**
  - **If** `existsSync(join(dir, "package.json"))` or `dir` is `dirname(dir)`:
    - If `packageOfCache.size` exceeds `10_000`, calls `packageOfCache.clear()`.
    - Saves `start` in `packageOfCache`.
    - Returns `dir`.

*Source: [eslint.ts:2390–2401](../../../../packages/vibestack/src/eslint.ts#L2390-L2401)*

### `isPackageGenFile(base, cwd, filename)`

*Takes `base` (`string`), `cwd` (`string`), and `filename` (`string`); returns `boolean`.*

- Calls `relativePosixPath(base, cwd, filename)` (as `rel`).
- Returns `true` if `rel` and `/^(?:(?:apps|packages)\/[^/]+\/)?gen\//.test(rel)`.
- Returns `false` if `filename` is missing or false or `filename === "<input>"` or `filename === "<text>"`.
- Calls `canonicalPath(resolve(cwd, filename))` (as `fileAbs`).
- Calls `packageOf(fileAbs)` — The directory of the package a file is in: the nearest above it with a package.json. (as `pkgDir`).
- Returns `false` if `!existsSync(join(pkgDir, "package.json"))`.
- Calls `toPosix(posix.relative(toPosix(pkgDir), toPosix(fileAbs)))` (as `pkgRel`).
- Returns the result of `pkgRel.startsWith("gen/")`.

*Source: [eslint.ts:2403–2412](../../../../packages/vibestack/src/eslint.ts#L2403-L2412)*

### `createRuntimeTypeMatcher(checker, symbolNames)`

*Takes `checker` and `symbolNames` (`ReadonlySet<string>`); returns `(type: any, maxDepth: number) => boolean`.*

Sets `memo` to `new Map<object, Map<number, boolean>>()`, sets `visiting` to `new Set<object>()`, sets `inspect` to `(type: any, depth: number): boolean => { if (!type || typeof type !== "object") ret…`, and returns `inspect`.

*Source: [eslint.ts:2418–2462](../../../../packages/vibestack/src/eslint.ts#L2418-L2462)*

### `writtenDefinite(sourceCode, node)`

Whether a declaration marked definite has the `!` written before its type, as a parser that marks a loop's binding definite, VibeLang's `for try`, does not.

*Takes `sourceCode` and `node`; returns `boolean`.*

Sets `annotation` to `node.typeAnnotation ?? node.id?.typeAnnotation`, then returns `annotation !== undefined && annotation !== null && sourceCode.getTokenBefore(annotation)?…`.

*Source: [eslint.ts:2474–2477](../../../../packages/vibestack/src/eslint.ts#L2474-L2477)*

### `underLooseCasts(node)`

The value under casts to unknown or any, which pass a value through to a type it does not fit.

*Takes `node`.*

- Sets `inner` to `node`.
- **For (inner?.type === "TSAsExpression" || inner?.type === "TSTyp…:**
  - Updates `inner = inner.expression`.
- Returns `inner`.

*Source: [eslint.ts:2483–2487](../../../../packages/vibestack/src/eslint.ts#L2483-L2487)*

### `fieldsCastHides(checker, literal, target, spreads)`

The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object.

*Takes `checker`, `literal`, `target`, and `spreads` (`readonly any[]`); returns `string[]`.*

- Returns `[...new Set((literal.types as any[]).flatMap((part) => fieldsCastHides(checker, part, tar…` if `literal.isUnion?.()`.
- Sets `loose` to `checker.getAnyType().flags | checker.getUnknownType().flags`.
- Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags`.
- Returns `[]` if `literal.flags & loose` or `spreads.some((spread) => (spread.flags & loose) || spread.isTypeParameter?.())`.
- Calls `(target.isUnion?.() ? target.types : [target]).filter((member: any) => !(member.flags &…` (as `members`).
- Sets `fewest` to `undefined`.
- **For each `member` in `members`:**
  - Returns `[]` if `member.flags & loose` or `member.isTypeParameter?.()`.
  - Calls `(checker.getPropertiesOfType(member) as any[]) .filter((field) => !(field.flags & OPTIO…` (as `missing`).
  - Returns `[]` if `missing` is empty.
  - If `fewest` is missing or false or `missing.length` is below `fewest.length`, updates `fewest = missing`.
- Returns `fewest ?? []`.

*Source: [eslint.ts:2490–2506](../../../../packages/vibestack/src/eslint.ts#L2490-L2506)*

### `hiddenFields(checker, map, node, target, prefix, depth)`

The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to.

*Takes `checker`, `map`, `node`, `target`, `prefix` (`string`), and `depth` (`number`); returns `string[]`.*

- Calls `underLooseCasts(node)` — The value under casts to unknown or any, which pass a value through to a type it does not fit. (as `value`).
- Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags`.
- Sets `present` to `target.isUnion?.() ? (target.types as any[]).filter((member) => !(member.flags & nu…`.
- Sets `type` to `present[0]` when `present.length` is `1`, otherwise `target`.
- Returns `[]` if `depth` exceeds `4`.
- **If** `value?.type` is "ArrayExpression":
  - Calls `checker.isTupleType(type)` (as `tuple`).
  - Returns `[]` if `tuple` is missing or false and `!checker.isArrayType(type)`.
  - Calls `checker.getTypeArguments(type)` (as `[element]`).
  - Returns `[...new Set((value.elements as any[]).flatMap((item, index) => { const of = tuple ? check…`.
- Returns `[]` if `value?.type` is not "ObjectExpression" or `value.properties` is empty or `map` does not contain `value`.
- Calls `value.properties.filter((p: any) => p.type === "SpreadElement" && map.has(p.argument)).…` (as `spreads`).
- Calls `fieldsCastHides(checker, checker.getTypeAtLocation(map.get(value)), type, spreads)` — The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object. (as `missing`).
- If `missing` is non-empty, returns the result of `missing.map((field) => `${prefix}${field}`)`.
- Returns the result of `(value.properties as any[]).flatMap((property) => { const key = property.type !== "Prop…`.

*Source: [eslint.ts:2509–2533](../../../../packages/vibestack/src/eslint.ts#L2509-L2533)*

### `dropsNullish(checker, from, target, member?)`

Whether a cast drops null or undefined from a value that may hold one, as a `!` does, without a check: the value, less null and undefined, already fits the target. A target that may itself hold undefined, a type parameter left open, passes only when `member` says the value is not a collection read or is one its collection was checked for.

*Takes `checker`, `from`, `target`, and optional `member` (`boolean`); returns `boolean`.*

- Sets `loose` to `checker.getAnyType().flags | checker.getUnknownType().flags`.
- Sets `nullish` to `checker.getNullType().flags | checker.getUndefinedType().flags | checker.getVoidTyp…`.
- Sets `members` to `type.types` when `(type: any): any[] => type.isUnion?.()`, otherwise `[type]`.
- Sets `open` to `(member: any) => { if (!member.isTypeParameter?.() && !(member.objectType && member…`.
- Returns `false` if `from.flags & loose` or `members(target).some((part) => (part.flags & (loose | nullish)) || (member && open(part)))`.
- Sets `[absent, present]` to `[members(from).filter((member) => member.flags & nullish), members(from).filter((me…`.
- Returns `absent.length > 0 && present.length > 0 && checker.isTypeAssignableTo(checker.getNonNulla…`.

*Source: [eslint.ts:2540–2552](../../../../packages/vibestack/src/eslint.ts#L2540-L2552)*

### `collectionRead(value)`

The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`.

*Takes `value`.*

Sets `callee` to `value.callee` when `value?.type` is "CallExpression", otherwise `undefined`, then returns `callee?.type === "MemberExpression" && !callee.computed && COLLECTION_READS.has(callee.pr…`.

*Source: [eslint.ts:2557–2560](../../../../packages/vibestack/src/eslint.ts#L2557-L2560)*

### `membershipChecked(sourceCode, node, value)`

Whether a collection read is checked where it is made: `c.get(k)` where `c.has(k)` holds, or `c.pop()`, `c.shift()`, `c.at(0)` or `c.at(-1)` where `c.length` is above zero. It holds on the branch of an `if`, a `?:`, an `&&` or an `||` whose test implies it, in the body of a `while` or `for` whose test does, or after an earlier `if` whose test implies it does not and whose branch leaves with return, throw, continue or break, or fills the collection with `c.set(k, …)` or `c.push(…)`, when no code that runs between takes from that collection: a delete, clear, pop, shift or splice of it or a length set on it, there or in a function called there, and not in a string, a comment or a function only kept for later.

*Takes `sourceCode`, `node`, and `value`; returns `boolean`.*

- Calls `collectionRead(value)` — The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`. (as `callee`).
- Sets `squash` to `(text: string) => text.replace(/\s+/g, "")`.
- Sets `[name, args]` to `[callee?.property.name, (value?.arguments ?? []).map((arg: any) => squash(sourceCod…`.
- Sets `keyed` to `name === "get" && args.length === 1`.
- Sets `end` to `(name === "pop" || name === "shift") && args.length === 0 || name === "at" && (args…`.
- Returns `false` if `keyed` is missing or false and `end` is missing or false.
- Calls `squash(sourceCode.getText(callee.object))` (as `object`).
- Sets `same` to `(at: any) => squash(sourceCode.getText(at)) === object`.
- Sets `call` to `(at: any, method: RegExp) => at?.type === "CallExpression" && at.callee.type === "M…`.
- Sets `length` to `(at: any) => at?.type === "MemberExpression" && !at.computed && at.property.name ==…`.
- Sets `ZERO` to `{ ">": [0, true], "!==": [0, true], "!=": [0, true], ">=": [1, true], "===": [0, fa…`.
- Sets `polarity` to `(test: any): boolean | undefined => { if (keyed) return call(test, /^has$/) && test…`.
- Sets `says` to `(test: any, outcome: boolean): boolean | undefined => { if (test.type === "TSNonNul…`.
- Sets `takes` to `(from: number) => { const to = node.range[0], methods = keyed ? /^(?:delete|clear)$…`.
- Sets `fills` to `(statement: any): boolean => statement?.type === "BlockStatement" ? statement.body.…`.
- Sets `leaves` to `(statement: any): boolean => /^(?:Return|Throw|Continue|Break)Statement$/.test(stat…`.
- **For let at = node, parent = node.…; parent; at = parent, parent = parent.…:**
  - Sets `loop` to `(parent.type === "WhileStatement" || parent.type === "ForStatement") && at === pare…`.
  - Sets `test` to `parent.test` when `loop`, otherwise `parent.type === "IfStatement" || parent.type === "ConditionalE…`.
  - Sets `outcome` to `true` when `loop`, otherwise `parent.type === "LogicalExpression" ? { "&&": true, "||": false }[par…`.
  - Returns `true` if `test` and `test` is not `at` and `outcome` is present and `says(test, outcome)` is `true` and `!takes(test.range[1])`.
  - Returns `false` if `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(parent.type)`.
  - Sets `body` to `parent.body` when `parent.type` is "BlockStatement" or `parent.type` is "Program", otherwise `paren…`.
  - Returns `true` if `body?.slice(0, body.indexOf(at)).some((statement: any) => statement.type === "IfStatement" && says(statement.test, false) === true && (leav…`.
- Returns `false`.

*Source: [eslint.ts:2570–2632](../../../../packages/vibestack/src/eslint.ts#L2570-L2632)*

### `checkedOutside(sourceCode, node, value)`

Whether a value cast inside a callback was checked by a condition around the callback: `if (x !== undefined) run(() => x as T)`.

*Takes `sourceCode`, `node`, and `value`; returns `boolean`.*

- Calls `sourceCode.getText(value)` (as `text`).
- Sets `mentions` to `new RegExp(`(?:^|[^\\w$.])${text.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&")}(?![\\w$])`)`.
- Sets `inner` to `false`.
- **For let at = node.parent; at; at = at.parent:**
  - **If** `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(at.type)`:
    - Returns `false` if `inner` and `at.type` is "FunctionDeclaration".
    - Updates `inner = true`.
    - Skips to the next iteration.
  - If `inner` is missing or false, skips to the next iteration.
  - Sets `test` to `at.test` when `at.type` is "IfStatement" or `at.type` is "ConditionalExpression", otherwise `at.typ…`.
  - Returns `true` if `test` and `mentions.test(sourceCode.getText(test))`.
- Returns `false`.

*Source: [eslint.ts:2635–2646](../../../../packages/vibestack/src/eslint.ts#L2635-L2646)*

### `reportCast(context, node)`

Reports a cast that hides what a value lacks: null or undefined it may hold, dropped without a check, or a required field an object literal does not have. A cast to a proof, a checked value or a secret is machine/casts' to answer.

*Takes `context` and `node`.*

- Sets `services` to `context.sourceCode.parserServices`.
- Calls `services?.program?.getTypeChecker()` (as `checker`).
- Sets `map` to `services?.esTreeNodeToTSNodeMap`.
- Sets `target` to `node.typeAnnotation`.
- Returns if `checker` is missing or false or `!map?.has(target)` or `LOOSE_CAST.test(target.type)`.
- Calls `context.sourceCode.getText(target)` (as `written`).
- Returns if `written` is "const".
- Calls `underLooseCasts(node.expression)` — The value under casts to unknown or any, which pass a value through to a type it does not fit. (as `value`).
- Calls `checker.getTypeFromTypeNode(map.get(target))` (as `targetType`).
- Sets `from` to `checker.getTypeAtLocation(map.get(value))` when `map` already contains `value`, otherwise `undefined`.
- **If** `from` and `dropsNullish(checker, from, targetType, !collectionRead(value) || membershipChecked(context.sourceCode, node, value))`:
  - Sets `remedy` to `checkedOutside(context.sourceCode, node, value) ? "the check around the callback do…`.
  - Calls `context.report({ node, message: `This cast to ${written} claims the value is there with…`.
  - Returns.
- Returns if `/\bSecret[A-Z0-9_]/.test(written)` or `[RUNTIME_BRAND_SYMBOLS, RUNTIME_CHECKED_SYMBOLS, RUNTIME_SECRET_SYMBOLS].some((symbols) => createRunti…`.
- Returns if `map` already contains `value` and `checker.isTypeAssignableTo(checker.getTypeAtLocation(map.get(value)), targetType)`.
- Calls `hiddenFields(checker, map, value, targetType, "", 0)` — The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to. (as `missing`).
- Returns if `missing` is empty.
- Sets `named` to `missing[0]` when `missing.length` is `1`, otherwise ``${missing.slice(0, -1).join(", ")} and ${missi…`.
- Calls `context.report({ node, message: `This cast to ${written} hides that the object has no $…`.

*Source: [eslint.ts:2649–2675](../../../../packages/vibestack/src/eslint.ts#L2649-L2675)*

### `isRequireRuntime(node)`

*Takes `node`; returns `boolean`.*

Returns `node?.type === "CallExpression" && !node.optional && node.callee?.type === "Identifier" &…`.

*Source: [eslint.ts:2677–2683](../../../../packages/vibestack/src/eslint.ts#L2677-L2683)*

### `runtimeImportNamed(node, name)`

*Takes `node` and `name` (`string`).*

Returns `isRuntime(node.source?.value) && (node.specifiers ?? []).find((specifier: any) => specifi…`.

*Source: [eslint.ts:2685–2686](../../../../packages/vibestack/src/eslint.ts#L2685-L2686)*

### `runtimeImportNamespaces(node)`

*Takes `node`; returns `string[]`.*

Returns `isRuntime(node.source?.value) ? (node.specifiers ?? []).filter((specifier: any) => specif…`.

*Source: [eslint.ts:2688–2690](../../../../packages/vibestack/src/eslint.ts#L2688-L2690)*

### `createMachineOnlyRule(canonicalRoot, what, where, message)`

*Takes `canonicalRoot` (`string | undefined`), `what` (`string`), `where` (`(base: string, cwd: string, filename: string) => boolean`), and `message` (`string`); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?: undefined; ImportE…`.*

- **`create(context)`:**
  - Sets `base` to `canonicalRoot ?? canonicalPath(context.cwd)`.
  - Returns `{}` if `where(base, context.cwd, context.filename)`.
  - Sets `spaces` to `new Set<string>()`.
  - **`ImportDeclaration(node)`:**
    - Calls `runtimeImportNamed(node, what)` (as `named`).
    - If `named`, calls `context.report({ node: named, message })`.
    - **For each `name` in `runtimeImportNamespaces(node)`:**
      - Calls `spaces.add(name)`.
  - **`ExportNamedDeclaration(node)`:**
    - Returns if `!isRuntime(node.source?.value)`.
    - **For each `specifier` in `node.specifiers ?? []`:**
      - If `specifier.type` is "ExportSpecifier" and `(specifier.local?.name ?? specifier.local?.value)` is `what`, calls `context.report({ node: specifier, message })`.
  - **`ExportAllDeclaration(node)`** — If `isRuntime(node.source?.value)`, calls `context.report({ node, message })`.
  - **`ImportExpression(node)`** — If `isRuntime(extractStaticString(node.source))`, calls `context.report({ node, message })`.
  - **`CallExpression(node)`** — If `isRequireRuntime(node)`, calls `context.report({ node, message })`.
  - **`VariableDeclarator(node)`:**
    - Returns if `node.init?.type` is not "Identifier" or `spaces` does not contain `node.init.name`.
    - **If** `node.id?.type` is "Identifier":
      - Calls `spaces.add(node.id.name)`.
      - Returns.
    - Returns if `node.id?.type` is not "ObjectPattern".
    - **For each `prop` in `node.id.properties ?? []`:**
      - Sets `key` to `prop.type === "Property" ? (prop.computed ? (prop.key?.type === "Literal" ? String(…`.
      - If `key` is `what`, calls `context.report({ node: prop, message })`.
  - **`MemberExpression(node)`** — If `node.object?.type` is "Identifier" and `spaces` already contains `node.object.name` and `memberPropName(node)` is `what`, calls `context.report({ node, message })`.

*Source: [eslint.ts:2692–2738](../../../../packages/vibestack/src/eslint.ts#L2692-L2738)*

### `importedName(def)`

What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console.

*Takes `def`; returns `string | undefined`.*

- Sets `source` to `def.parent?.source?.value` when `def?.type` is "ImportBinding", otherwise `undefined`.
- Sets `module` to `""` when `source` is "effect", otherwise `/^(?:node:)?console$/.test(source ?? "") ? "console" : /…`.
- Returns `undefined` if `module` is missing.
- Sets `imported` to `def.node.type === "ImportSpecifier" ? def.node.imported?.name ?? def.node.imported?…`.
- Returns `imported === undefined ? module || undefined : module ? `${module}.${imported}` : imported`.

*Source: [eslint.ts:2741–2747](../../../../packages/vibestack/src/eslint.ts#L2741-L2747)*

### `dottedName(context, node, seen?)`

What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log.

*Takes `context`, `node`, and optional `seen` (`Set<unknown>`); returns `string | undefined`.*

- Calls `bare(node)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `at`).
- **If** `at?.type` is "Identifier":
  - Sets `def` to `variableOf(context.sourceCode, at)?.defs[0]`.
  - Calls `importedName(def)` — What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console. (as `imported`).
  - Returns `imported` if `imported`.
  - Sets `declarator` to `def?.type === "Variable" && def.node.parent?.kind === "const" && def.node.init && !…`.
  - Returns `at.name` if `declarator` is missing or false.
  - Calls `seen.add(declarator)`.
  - Returns `/^(?:Identifier|MemberExpression|ChainExpression)$/.test(declarator.init.type) ? dottedNa…` if `declarator.id` is `def.name`.
  - Calls `constBinding(context, at)` — The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from. (as `bound`).
  - Sets `object` to `bound?.key !== undefined && !bound.defaulted ? dottedName(context, bound.init, seen…`.
  - Returns `object ? (/^(?:globalThis|window|self)$/.test(object) ? bound!.key : `${object}.${bound!.…`.
- Sets `object` to `dottedName(context, at.object, seen)` when `at?.type` is "MemberExpression", otherwise `undefined`.
- Sets `property` to `object && memberPropName(at)`.
- Returns `property && (/^(?:globalThis|window|self)$/.test(object) ? property : `${object}.${proper…`.

*Source: [eslint.ts:2749–2766](../../../../packages/vibestack/src/eslint.ts#L2749-L2766)*

### `speaks(context, callee)`

Whether a callee speaks what it is given: a log, an annotation, a defect, String, or an error the platform prints, called with or without `new`.

*Takes `context` and `callee`; returns `boolean`.*

Sets `name` to `dottedName(context, callee) ?? ""`, calls `bare(callee)` — An expression without what only the types see: `!`, `as`, `satisfies`, `?.`. (as `at`), and returns `SPOKEN.test(name) || (BUILTIN_ERRORS.test(name) && (at?.type !== "Identifier" || at.name …`.

*Source: [eslint.ts:2768–2772](../../../../packages/vibestack/src/eslint.ts#L2768-L2772)*

### `fieldsOf(body)`

The fields of a one-line interface body, `name: SecretName; sent: number`, split where no bracket is open.

*Takes `body` (`string`); returns `Map<string, string>`.*

- Sets `fields` to `new Map<string, string>()`.
- Sets `depth` to `0`.
- Sets `start` to `0`.
- **For let i = 0; i <= body.length; i++:**
  - Sets `c` to `body[i]`.
  - **If** `c` is "{" or `c` is "(" or `c` is "[" or `c === "<"`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `c` is "}" or `c` is ")" or `c` is "]" or `c === ">"`:
      - Decrements `depth`.
    - **Otherwise:**
      - **If** `c` is ";" and `depth` is `0` or `i` is `body.length`:
        - Calls `/^\s*(?:readonly\s+)?(\w+)\??\s*:\s*([\s\S]*?)\s*$/.exec(body.slice(start, i))` (as `field`).
        - If `field`, saves `field[1]!` in `fields`.
        - Updates `start = i + 1`.
- Returns `fields`.

*Source: [eslint.ts:2777–2792](../../../../packages/vibestack/src/eslint.ts#L2777-L2792)*

### `genModule(file, source)`

What the generated module a file imports declares, read from its gen/<name>.ts; nothing when that cannot be read.

*Takes `file` (`string`) and `source` (`string`); returns `GenModule | undefined`.*

- Sets `target` to ``${resolve(dirname(file), source).replace(/\.effect\.vibe$|\.[cm]?[jt]s$|\.vibe$/, …`.
- **Tries the following:**
  - Sets `mtime` to `statSync(target).mtimeMs`.
  - Calls `genModuleCache.get(target)` (as `cached`).
  - Returns `cached.module` if `cached?.mtime` is `mtime`.
  - Calls `readFileSync(target, "utf8")` (as `text`).
  - Sets `names` to `new Set([...text.matchAll(/^export type (\w+) = Secret</gm)].map((match) => match[1…`.
  - Sets `fields` to `new Map([...text.matchAll(/^export interface (\w+) \{(.*)\}\s*$/gm)].map((match) =>…`.
  - Sets `module` to `{ names, fields }`.
  - Saves `target` in `genModuleCache`.
  - Returns `module`.
  **On failure:**
    - Returns `undefined`.

*Source: [eslint.ts:2794–2809](../../../../packages/vibestack/src/eslint.ts#L2794-L2809)*

### `boundIn(name)`

Where a name in a pattern is bound: the type written on it or on the pattern it is in, or, without one, the outermost pattern; and the keys it is read by from there.

*Takes `name`; returns `{ type?: any; top: any; path: KeyPath; }`.*

- Sets `path` to `[]`.
- Sets `at` to `name`.
- **For ; ; :**
  - Returns `{ type: at.typeAnnotation, top: at, path }` if `at.typeAnnotation`.
  - Sets `parent` to `at.parent`.
  - **If** `parent?.type` is "AssignmentPattern" and `parent.left` is `at`:
    - Updates `at = parent`.
  - **Otherwise:**
    - **If** `parent?.type` is "RestElement":
      - If `parent.parent?.type` is "ObjectPattern" or `parent.parent?.type` is "ArrayPattern", calls `path.unshift("...")`.
      - Updates `at = parent`.
    - **Otherwise:**
      - **If** `parent?.type` is "Property" and `parent.value` is `at` and `parent.parent?.type` is "ObjectPattern":
        - Sets `key` to `extractStaticString(parent.key)` when `parent.computed`, otherwise `parent.key?.name ?? parent.key?…`.
        - Returns `{ top: at, path: ["?"] }` if `key` is missing.
        - Calls `path.unshift(String(key))`.
        - Updates `at = parent.parent`.
      - **Otherwise:**
        - **If** `parent?.type` is "ArrayPattern":
          - Calls `path.unshift(parent.elements.indexOf(at))`.
          - Updates `at = parent`.
        - **Otherwise:**
          - Returns `{ top: at, path }`.

*Source: [eslint.ts:2820–2840](../../../../packages/vibestack/src/eslint.ts#L2820-L2840)*

### `syntacticSecrets(context)`

Where a file has no types, as a `.vibe` file has not, what holds a secret by what it says: a name declared with a type its generated module declares secret, or a part of one read by its field or its index, a field of a state its generated module declares with one, a name bound to one by a declaration never assigned again, a value decoded through `Schemas.Secret…`, and a list or a record of one.

*Takes `context`; returns `{ holds: (node: any) => boolean; holdsAt: (node: any, path: KeyPath) => boolean; visitors: Visitors; }`.*

- Sets `imports` to `new Map<string, { module: GenModule | undefined; name: string }>()`.
- Sets `spaces` to `new Map<string, GenModule | undefined>()`.
- Sets `schemas` to `new Map<string, GenModule | undefined>()`.
- Sets `aliases` to `new Map<string, any>()`.
- Sets `interfaces` to `new Map<string, any>()`.
- Sets `secret` to `(module: GenModule | undefined, name: string | undefined) => name !== undefined && …`.
- Sets `genText` to `(module: GenModule, text: string, path: KeyPath, depth: number): boolean => { const…`.
- Sets `genAt` to `(module: GenModule | undefined, name: string, path: KeyPath, depth = 4): boolean =>…`.
- Sets `members` to `(list: any[], path: KeyPath, depth: number): boolean => { if (path.length === 0) re…`.
- Sets `element` to `(type: any, path: KeyPath, depth: number): boolean => path.length === 0 || typeof p…`.
- Sets `secretAt` to `(type: any, path: KeyPath, depth = 4): boolean => { if (depth < 0) return false swi…`.
- Sets `schemaOf` to `(node: any): boolean => { if (node?.type !== "MemberExpression") return false const…`.
- Sets `decoder` to `(call: any): boolean => call?.type === "CallExpression" && call.callee?.type === "M…`.
- Sets `unwrapped` to `(node: any): any => node?.type === "AwaitExpression" || (node?.type === "YieldExpre…`.
- Sets `decoded` to `(init: any, depth = 3): boolean => { const at = bare(unwrapped(init)) if (at?.type …`.
- Sets `valueAt` to `(node: any, path: KeyPath, depth: number): boolean => { const at = unwrapped(node) …`.
- Sets `holds` to `(node: any): boolean => valueAt(node, [], 3)`.
- Sets `holdsAt` to `(node: any, path: KeyPath): boolean => valueAt(node, path, 3)`.
- Sets `declare` to `(node: any) => { const declared = node?.type === "ExportNamedDeclaration" ? node.de…`.
- Sets `visitors` to `{ Program(node) { for (const statement of node.body ?? []) declare(statement) }, }`.
- Returns `{ holds, holdsAt, visitors }`.

*Source: [eslint.ts:2847–2978](../../../../packages/vibestack/src/eslint.ts#L2847-L2978)*

### `typeArgumentsOf(checker, type)`

The type arguments of a generic type, `[A, E, R]` of an `Effect<A, E, R>`; none of another type.

*Takes `checker` and `type`; returns `any[]`.*

Returns `checker.getTypeArguments && type?.objectFlags & 4 ? [...checker.getTypeArguments(type)] :…`.

*Source: [eslint.ts:2981](../../../../packages/vibestack/src/eslint.ts#L2981)*

### `parameterTypes(checker, type, at)`

The types of the parameters of the functions a contextual type allows, as `sink` sees them.

*Takes `checker`, `type`, and `at`; returns `any[]`.*

Returns the result of `(type ? (type.isUnion?.() ? type.types : [type]) : []) .flatMap((member: any) => checke…`.

*Source: [eslint.ts:2983–2985](../../../../packages/vibestack/src/eslint.ts#L2983-L2985)*

### `pipeStage(call)`

Whether a call is a stage of a pipe, `x.pipe(stage)` or `pipe(x, stage)`.

*Takes `call`; returns `boolean`.*

Sets `pipe` to `call.parent`, then returns `pipe?.type === "CallExpression" && pipe.arguments.includes(call) && /^(?:pipe|.*\.pipe)$/…`.

*Source: [eslint.ts:2987–2990](../../../../packages/vibestack/src/eslint.ts#L2987-L2990)*

### `sinkTakesSecret(checker, services, secretIn, call, sink, name)`

Whether a function given as a value, a log or String, is called with a secret: what the call it is given to passes it, or, in a pipe, the value that flows into its stage, the `A` of an `Effect<A, E, R>` and never the failure or the services it needs. `Effect.orDie` speaks the failure, the `E`, as a defect.

*Takes `checker`, `services`, `secretIn` (`(type: any, depth: number) => boolean`), `call`, `sink`, and `name` (`string`); returns `boolean`.*

- Calls `services.esTreeNodeToTSNodeMap.get(sink)` (as `at`).
- Calls `parameterTypes(checker, checker.getContextualType(at), at)` — The types of the parameters of the functions a contextual type allows, as `sink` sees them. (as `given`).
- If `name` is "Effect.orDie", returns the result of `given.some((type: any) => secretIn(typeArgumentsOf(checker, type)[1], 3))`.
- Returns `true` if `given.some((type: any) => secretIn(type, 3))`.
- Returns `false` if `!pipeStage(call)` or `!given.every((type: any) => type.flags & 3)`.
- Returns the result of `parameterTypes(checker, checker.getContextualType(services.esTreeNodeToTSNodeMap.get(ca…`.

*Source: [eslint.ts:2996–3005](../../../../packages/vibestack/src/eslint.ts#L2996-L3005)*

### `createMachinePlugin(root?)`

What only the types cannot hold the machine runtime to, which each package imports from its own gen/_machine.ts (units.ts). A proof is made by generated code alone, and a sender by a module named `*.auth.*` alone; neither a proof, a receipt nor a sender is asserted with `as`; `parseSender`, which reads the sender a stored log recorded, is never given what a request carried; what a `declassifyTo<Sink>` function releases is named in a module named `*.egress.*` alone, and goes there into its sink alone; and a package imports no other package's copy, whose proofs and senders its own would not accept.

*Takes optional `root` (`string`); returns `{ rules: { proofs: { meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?:…`.*

- Sets `canonicalRoot` to `canonicalPath(root)` when `root`, otherwise `undefined`.
- Sets `within` to `(node: any, visit: (inner: any) => boolean): boolean => { if (!node || typeof node.…`.
- Calls `createMachineOnlyRule(canonicalRoot, "prove", (base, cwd, filename) => isPackageGenFile…` (as `proofsRule`).
- Calls `createMachineOnlyRule(canonicalRoot, "authenticated", (base, cwd, filename) => { const …` (as `sendersRule`).
- Sets `castsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const bran…`.
- Sets `requestsRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const from…`.
- Sets `egressRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const base…`.
- Sets `ownRule` to `{ meta: { type: "problem" as const, schema: [] }, create(context: any) { const refu…`.
- Returns `{ rules: { proofs: proofsRule, senders: sendersRule, casts: castsRule, requests: requests…`.

*Source: [eslint.ts:3015–3257](../../../../packages/vibestack/src/eslint.ts#L3015-L3257)*

### `machineRules(files, root?)`

The machine rules on `files`: what `vibestackConfig` applies to every script, for a project that writes its own config.

*Takes `files` (`string[]`) and optional `root` (`string`); returns `FlatConfig`.*

Returns `{ files, plugins: { machine: createMachinePlugin(root) }, rules: { "machine/proofs": "err…`.

*Source: [eslint.ts:3260–3266](../../../../packages/vibestack/src/eslint.ts#L3260-L3266)*

### `asConfigArray(value)`

*Takes `value`; returns `FlatConfig[]`.*

Returns `[]` if `value` is missing or false, then returns `Array.isArray(value) ? value as FlatConfig[] : [value as FlatConfig]`.

*Source: [eslint.ts:3268–3271](../../../../packages/vibestack/src/eslint.ts#L3268-L3271)*

### `mergeSettings(base, extra)`

*Takes `base` (`Record<string, unknown> | undefined`) and `extra` (`Record<string, unknown> | undefined`); returns `Record<string, unknown> | undefined`.*

- Returns `base` if `extra` is missing or false.
- Returns `extra` if `base` is missing or false.
- Sets `merged` to `{ ...base }`.
- **For each `[key, value]` in `Object.entries(extra)`:**
  - Sets `existing` to `merged[key]`.
  - **If** `existing` and `existing` is an object and `!Array.isArray(existing)` and `value` and `value` is an object and `!Array.isArray(value)`:
    - Updates `merged[key] = { ...(existing as Record<string, unknown>), ...(value as Re…`.
  - **Otherwise:**
    - Updates `merged[key] = value`.
- Returns `merged`.

*Source: [eslint.ts:3273–3289](../../../../packages/vibestack/src/eslint.ts#L3273-L3289)*

### `scopeEntries(entries, files, extra?)`

*Takes `entries` (`readonly FlatConfig[]`), `files` (`string[]`), and optional `extra` (`Partial<FlatConfig>`); returns `FlatConfig[]`.*

Returns the result of `entries.map((entry) => { const mergedSettings = mergeSettings( entry.settings as Record…`.

*Source: [eslint.ts:3291–3305](../../../../packages/vibestack/src/eslint.ts#L3291-L3305)*

### `createReactEntries(react, reactHooks, ignores?)`

*Takes `react`, `reactHooks`, and optional `ignores` (`string[]`); returns `FlatConfig[]`.*

- Calls `asConfigArray(react?.configs?.["recommended-type-checked"])` (as `reactConfigs`).
- Sets `hooksConfigs` to `reactHooks ? [{ plugins: { "react-hooks": reactHooks }, rules: CLASSIC_HOOK_RULES }…`.
- Sets `combined` to `[...reactConfigs, ...hooksConfigs]`.
- Calls `reactConfigs.reduce<Record<string, unknown>>((acc, c) => ({ ...acc, ...(c.rules ?? {}) …` (as `reactRulesObj`).
- Sets `deduped` to `reactHooks ? Object.fromEntries( (["rules-of-hooks", "exhaustive-deps"] as const) .…`.
- Returns the result of `scopeEntries(combined, ["**/*.tsx"], { ...(ignores.length ? { ignores } : {}), rules: d…`.

*Source: [eslint.ts:3312–3327](../../../../packages/vibestack/src/eslint.ts#L3312-L3327)*

### `createVibestackVersionPlugin()`

*Returns `{ rules: { version: { meta: { type: "problem"; schema: { type: string; properties: { current: { type: string; }; latest: { type: string; }; mode: { type: string; }; movingLatestUr…`.*

- Sets `evaluate` to `(context: any) => { const raw = (context.options?.[0] ?? {}) as { current?: string …`.
- Sets `reportAtTop` to `(context: any, node: AstNode, message: string) => { context.report({ node, loc: { s…`.
- Sets `versionRule` to `{ meta: { type: "problem" as const, schema: VERSION_RULE_SCHEMA }, create(context: …`.
- Sets `majorVersionRule` to `{ meta: { type: "suggestion" as const, schema: VERSION_RULE_SCHEMA }, create(contex…`.
- Returns `{ rules: { version: versionRule, "major-version": majorVersionRule } }`.

*Source: [eslint.ts:3346–3410](../../../../packages/vibestack/src/eslint.ts#L3346-L3410)*

### `createVersionEntries(root, versionCheck, tsPlugin)`

*Takes `root` (`string`), `versionCheck` (`boolean | VibestackVersionCheckOptions | undefined`), and `tsPlugin`; returns `FlatConfig[]`.*

- Returns `[]` if `versionCheck` is `false`.
- Calls `detectProjectVibestack(root)` (as `info`).
- Returns `[]` if `info.mode` is "authoring" or `info.mode` is "none" or `info.version` is missing or false.
- Sets `opts` to `versionCheck` when `versionCheck` is an object, otherwise `{}`.
- Sets `env` to `opts.env ?? process.env`.
- Returns `[]` if `info.isLocalLink` and `env.VIBESTACK_CHECK_VERSION` is not "1" and `env.VIBESTACK_LATEST_VERSION` is missing or false.
- Sets `majorMode` to `opts.major ?? "notice"`.
- Calls `resolveLatestVersionSync({ ...(opts.cacheFile ? { cacheFile: opts.cacheFile } : {}), en…` (as `latest`).
- Sets `ruleOptions` to `{ current: info.version, latest: latest ?? "", mode: info.mode, movingLatestUrl: in…`.
- Sets `rules` to `{ "vibestack/version": ["error", ruleOptions], ...(majorMode === "warn" ? { "vibest…`.
- Sets `entry` to `{ name: "vibestack/version", files: ESLINT_CONFIG_FILES, plugins: { vibestack: crea…`.
- If `tsPlugin?.parser` and `isEslintParser(tsPlugin.parser)`, updates `entry.languageOptions = { parser: createGuardedParser(tsPlugin.parser), parserOptio…`.
- Returns `[entry]`.

*Source: [eslint.ts:3412–3453](../../../../packages/vibestack/src/eslint.ts#L3412-L3453)*

### `scopeToTsx(patterns)`

*Takes `patterns` (`readonly string[]`); returns `string[]`.*

- Sets `out` to `[]`.
- **For each `pattern` in `patterns`:**
  - **If** `pattern` ends with `"/**"`:
    - Appends ``${pattern}/*.tsx`` to `out`.
  - **Otherwise:**
    - **If** `pattern` ends with `"/**/*"`:
      - Appends ``${pattern}.tsx`` to `out`.
    - **Otherwise:**
      - **If** `/\.\{[^}]*\}$/.test(pattern)`:
        - Appends `pattern.replace(/\.\{[^}]*\}$/, ".tsx")` to `out`.
      - **Otherwise:**
        - **If** `/\.[a-z]+$/i.test(pattern)`:
          - If `pattern` ends with `".tsx"`, appends `pattern` to `out`.
        - **Otherwise:**
          - Appends ``${pattern.replace(/\/+$/, "")}/**/*.tsx`` to `out`.
- Returns `[...new Set(out)]`.

*Source: [eslint.ts:3460–3470](../../../../packages/vibestack/src/eslint.ts#L3460-L3470)*

### `jsxName(name)`

The name of a JSX element or attribute as written: `a`, `Popover.Trigger`, `aria-label`.

*Takes `name`; returns `string`.*

Returns ``${jsxName(name.object)}.${name.property.name}`` if `name?.type` is "JSXMemberExpression", returns ``${name.namespace.name}:${name.name.name}`` if `name?.type` is "JSXNamespacedName", and returns `name?.type === "JSXIdentifier" ? name.name : ""`.

*Source: [eslint.ts:3484–3488](../../../../packages/vibestack/src/eslint.ts#L3484-L3488)*

### `jsxAttribute(element, name)`

The attribute of a JSX element with this name.

*Takes `element` and `name` (`string`).*

Finds the matching item in `element.openingElement.attributes` ((attribute: any) => attribute.type === "JSXAttribute" && js…).

*Source: [eslint.ts:3491–3493](../../../../packages/vibestack/src/eslint.ts#L3491-L3493)*

### `namesControl(children, icons)`

Whether JSX children give a screen reader something to say: text, an expression, an image with alt text, a labelled element, or a component that may render text and is no icon. Nothing under aria-hidden counts.

*Takes `children` (`readonly any[]`) and `icons` (`ReadonlySet<string>`); returns `boolean`.*

Returns the result of `children.some((child) => { if (child.type === "JSXText") return /\S/.test(child.value) …`.

*Source: [eslint.ts:3496–3510](../../../../packages/vibestack/src/eslint.ts#L3496-L3510)*

### `namedElsewhere(element)`

Whether a button or link takes its name from elsewhere: as the slot child of asChild, as children passed as a prop, or as an element passed in a prop, which the component fills with its own children or a translation.

*Takes `element`; returns `boolean`.*

- Sets `parent` to `element.parent`.
- Returns `true` if `parent?.type` is "JSXElement" and `jsxAttribute(parent, "asChild")`.
- Returns `true` if `parent?.type` is "Property" and `parent.value` is `element` and `parent.computed` is missing or false and `(parent.key.name ?? parent.key.value)` is "children".
- **For let up = parent; up; up = up.parent:**
  - Returns `true` if `up.type` is "JSXAttribute".
  - Returns `false` if `!["JSXExpressionContainer", "ObjectExpression", "ArrayExpression", "Property"].includes(up.type)`.
- Returns `false`.

*Source: [eslint.ts:3513–3522](../../../../packages/vibestack/src/eslint.ts#L3513-L3522)*

### `scopeToCn(patterns)`

*Takes `patterns` (`readonly string[]`); returns `string[]`.*

- Sets `out` to `[]`.
- **For each `pattern` in `patterns`:**
  - **If** `pattern` ends with `"/**"`:
    - Appends ``${pattern}/cn.ts`` to `out`.
  - **Otherwise:**
    - **If** `pattern` ends with `"/**/*"`:
      - Appends ``${pattern.slice(0, -1)}cn.ts`` to `out`.
    - **Otherwise:**
      - **If** `/\/\*\*\/\*\.\{[^}]*\}$/.test(pattern)`:
        - Appends `pattern.replace(/\/\*\*\/\*\.\{[^}]*\}$/, "/**/cn.ts")` to `out`.
      - **Otherwise:**
        - If `!/\.[a-z]+$/i.test(pattern)`, appends ``${pattern.replace(/\/+$/, "")}/**/cn.ts`` to `out`.
- Returns `[...new Set(out)]`.

*Source: [eslint.ts:3550–3559](../../../../packages/vibestack/src/eslint.ts#L3550-L3559)*

### `vibePattern(pattern)`

The `.vibe` and `.vibex` files beside what an `own` pattern names.

*Takes `pattern` (`string`); returns `string`.*

Returns `pattern.endsWith("/**") ? `${pattern}/*.{vibe,vibex}` : pattern.endsWith("/**/*") ? `${pa…`.

*Source: [eslint.ts:3562–3566](../../../../packages/vibestack/src/eslint.ts#L3562-L3566)*

### `refuseWeakened(extra)`

Refuses an `extra` entry that sets one of those rules to anything but an error.

*Takes `extra` (`readonly FlatConfig[]`).*

- **For each `entry` in `extra`:**
  - **For each `[rule, setting]` in `Object.entries((entry?.rules ?? {}) as Record<string, unkno…`:**
    - Sets `severity` to `setting[0]` when `Array.isArray(setting)`, otherwise `setting`.
    - Throws `Error` if `UNWEAKENED.test(rule)` and `severity` is not "error" and `severity` is not `2`.

*Source: [eslint.ts:3570–3577](../../../../packages/vibestack/src/eslint.ts#L3570-L3577)*

### `vibestackConfig(options)`

Reusable ESLint flat-config preset for Vibestack repositories. Consumers pass the ESLint plugins installed in their own project, keeping `eslint.config.js` concise while enforcing stack rules, workspace boundaries, design-system tokens, code discipline, and barrel-only exports.

*Takes `options` (`VibestackConfigOptions`); returns `FlatConfig[]`.*

- Sets `{ root, plugins, design, extra = [] }` to `options`.
- Calls `refuseWeakened(extra)` — Refuses an `extra` entry that sets one of those rules to anything but an error..
- Sets `tsx` to `options.tsx ?? ["packages/ui/**/*.{ts,tsx}", "apps/**/*.{ts,tsx}"]`.
- Sets `own` to `options.own ?? ["apps/**", "packages/**"]`.
- Sets `uiPackage` to `options.uiPackage ?? "packages/ui"`.
- Sets `untyped` to `options.untyped ?? ["*.{js,ts}", "**/alchemy.run.ts", "**/deploy/**", "**/.storyboo…`.
- Sets `commented` to `options.commented ?? {}`.
- Sets `scheduled` to `options.scheduled ?? {}`.
- Sets `jsPlugin` to `plugins.js`.
- Sets `tsPlugin` to `plugins.tseslint`.
- Sets `vibeParser` to `plugins.vibelang`.
- Sets `genIgnores` to `[...new Set(["gen/", "apps/*/gen/", "packages/*/gen/", ...workspaceMemberDirs(root)…`.
- Sets `entries` to `[ { ignores: [...DEFAULT_IGNORES, ...genIgnores, ...(options.ignores ?? [])] }, { l…`.
- Sets `generalRules` to `{ "no-restricted-imports": ["error", { patterns: STACK_IMPORT_PATTERNS }], "no-rege…`.
- Sets `generalEntry` to `{ files: CODE_FILES, rules: generalRules }`.
- **If** `plugins.boundaries`:
  - Updates `generalEntry.plugins = { boundaries: plugins.boundaries }`.
  - Updates `generalEntry.settings = { "boundaries/elements": [{ type: "package", pattern: ["pac…`.
  - Updates `generalRules["boundaries/dependencies"] = ["error", { default: "disallow", policies: [{ from: { eleme…`.
  - Updates `generalRules["boundaries/no-unknown-dep… = "error"`.
- Appends `generalEntry` to `entries`.
- Appends `{ files: TS_FILES, languageOptions: { parserOptions: { proj…` to `entries`.
- Appends `{ ignores: ["**/test/**"], rules: { "max-lines-per-function…` to `entries`.
- **If** `vibeParser`:
  - Calls `asConfigArray(tsPlugin?.configs?.disableTypeChecked)` (as `disableTyped`).
  - Appends `...scopeEntries(disableTyped.length ? disableTyped : [{}], …` to `entries`.
- Sets `noReact` to `{ regex: "^react(?:-dom)?(?:/|$)", message: "Domain, contract, driver and shell cod…`.
- Sets `noEmulator` to `{ regex: "^vibestack/emulate(?:/|$)", message: `An emulator stands in for a service…`.
- Sets `shellFiles` to `["**/*.{schema,contract}.ts", "**/test/drivers/**", "**/*.vibe"]`.
- Sets `appSource` to `["apps/*/src/**", "**/apps/*/src/**"]`.
- Sets `cliSource` to `["apps/cli/src/**", "**/apps/cli/src/**"]`.
- Appends `{ files: shellFiles, rules: { "no-restricted-imports": ["er…` to `entries`.
- If `plugins.react` or `plugins.reactHooks`, appends `...createReactEntries(plugins.react, plugins.reactHooks, un…` to `entries`.
- If `tsPlugin?.configs?.disableTypeChecked` and `untyped.length`, appends `...scopeEntries(asConfigArray(tsPlugin.configs.disableTypeC…` to `entries`.
- **If** `plugins.refresh` and `own.length`:
  - Calls `scopeToTsx(own)` (as `refreshFiles`).
  - If `refreshFiles.length`, appends `...scopeEntries(asConfigArray((plugins.refresh as any)?.con…` to `entries`.
- **If** `design` and `plugins.tailwind`:
  - Builds path from `root` / `design` / `"tokens.json"` (as `tokensFile`).
  - **If** `existsSync(tokensFile)`:
    - Calls `parseTokens(JSON.parse(readFileSync(tokensFile, "utf8")))` (as `tokens`).
    - Calls `designSystem({ tailwind: plugins.tailwind, tokens, entryPoint: join(root, design, "gene…` (as `dsConfigs`).
    - Calls `scopeToTsx(tsx)` (as `tsxOnly`).
    - Sets `tailwindFiles` to `[...new Set([...tsxOnly, ...scopeToCn(tsx)])]`.
    - **For each `entry` in `dsConfigs as unknown as FlatConfig[]`:**
      - Sets `onlyTsx` to `Array.isArray(entry.files) && entry.files.length > 0 && entry.files.every((pattern)…`.
      - Sets `scopedFiles` to `tsxOnly` when `onlyTsx`, otherwise `tailwindFiles`.
      - If `scopedFiles` is empty, skips to the next iteration.
      - Appends `...scopeEntries([entry], scopedFiles, onlyTsx ? {} : { igno…` to `entries`.
- If `uiPackage` and `tsx.length`, appends `{ files: tsx, ignores: [`${uiPackage}/**`], plugins: { a11y…` to `entries`.
- Appends `...extra` to `entries`.
- Appends `machineRules([...TS_FILES, ...(vibeParser ? ["**/*.{vibe,vi…` to `entries`.
- **If** `own.length`:
  - Calls `createCodePlugin(root, { commented, scheduled, uiPackage })` (as `codePlugin`).
  - Sets `ownVibe` to `own.map(vibePattern)` when `vibeParser`, otherwise `[]`.
  - If `tsPlugin?.parser` and `isEslintParser(tsPlugin.parser)`, appends `{ files: own, ignores: ["**/*.{vibe,vibex}"], languageOptio…` to `entries`.
  - If `vibeParser`, appends `{ files: ownVibe, languageOptions: { parser: createGuardedP…` to `entries`.
  - Appends `{ files: [...new Set([...own, ...ownVibe])], plugins: { cod…` to `entries`.
  - If `uiPackage`, appends `{ files: [`${uiPackage}/src/components/**`], ignores: ["**/…` to `entries`.
- Appends `...createVersionEntries(root, options.versionCheck, tsPlugi…` to `entries`.
- Returns the result of `withWorkspaceBarrels(entries, { root, allowExports: options.allowExports, allowImports:…`.

*Source: [eslint.ts:3584–3727](../../../../packages/vibestack/src/eslint.ts#L3584-L3727)*
