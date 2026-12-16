# analyze.ts

*Source: [packages/vibestack/src/stories/analyze.ts](../../../../../packages/vibestack/src/stories/analyze.ts) · TypeScript · rev `61e733ca8c97`*

## Types & Contracts

- **`Prop`** *(interface)* — `name: string`, `kind: "boolean" | "number" | "string" | "union" | "function" | "node" | "obje…`, `required: boolean`, `options?: (string | number | boolean)[]`, `default?: unknown`, `description?: string` · [analyze.ts:13–20](../../../../../packages/vibestack/src/stories/analyze.ts#L13-L20)
- **`Values`** *(type)* — Record<string, unknown> · [analyze.ts:21](../../../../../packages/vibestack/src/stories/analyze.ts#L21)
- **`Meta`** *(interface)* — A `<Component>.meta.ts(x)` as far as it can be read without running it (meta.ts, `ComponentMeta`). (`file: string`, `args: Values`, `examples: Record<string, Values>`, `states: Record<string, Values>`, `bounds: Values`, `open: boolean`, `schema?: string[]`, `decorator: boolean`, `play: string[]`, `extra: string[]`) · [analyze.ts:23–38](../../../../../packages/vibestack/src/stories/analyze.ts#L23-L38)
- **`Manual`** *(interface)* — A hand-written `<Component>.stories.tsx`: its stories replace generated ones of the same name. (`file: string`, `id?: string`, `title?: string`, `exports: string[]`) · [analyze.ts:40](../../../../../packages/vibestack/src/stories/analyze.ts#L40)
- **`Model`** *(interface)* — `spec: string`, `module: string`, `state: string`, `events: string[]`, `file: string`, `prop?: string`, `initial: unknown` · [analyze.ts:41](../../../../../packages/vibestack/src/stories/analyze.ts#L41)
- **`Found`** *(interface)* — `name: string`, `file: string`, `line: number`, `description: string`, `package: string`, `props: Prop[]`, `meta?: Meta`, `manual?: Manual`, `model?: Model`, `unlinked?: string`, `design: string[]`, `inherited: string[]`, `part?: string`, `children?: string[]`, `citations?: { spec: string; heading: string }[]`, `uses?: string[]` · [analyze.ts:42–65](../../../../../packages/vibestack/src/stories/analyze.ts#L42-L65)
- **`Lookup`** *(type)* — Builds Programs over a project's components, their metadata and their models. Each reuses what the last one parsed, so a rebuild reads only the files that changed. ([kind: "file" | "directory", file: string] | [kind: "manifest" | "realpath", file: string, value: string]) · [analyze.ts:144](../../../../../packages/vibestack/src/stories/analyze.ts#L144)
- **`Imports`** *(interface)* — `files: string[]`, `lookups: Lookup[]` · [analyze.ts:145](../../../../../packages/vibestack/src/stories/analyze.ts#L145)

## Behavior

### `dynamic`

A value in a metadata file that only running it would give, such as JSX or a function.

*Returns `typeof dynamic`.*

Calls `Symbol("dynamic")` (as `dynamic`).

*Source: [analyze.ts:11](../../../../../packages/vibestack/src/stories/analyze.ts#L11)*

### `packageOf(dir, observe?)`

The package a directory belongs to: the nearest `package.json` above it.

*Takes `dir` (`string`) and optional `observe` (`(file: string) => void`); returns `{ name: string; dir: string; }`.*

Builds path from `dir` / `"package.json"` (as `file`), calls `observe?.(file)`, returns `{ name: JSON.parse(readFileSync(file, "utf8")).name ?? basename(dir), dir }` if `existsSync(file)`, and returns `dirname(dir) === dir ? { name: basename(dir), dir } : packageOf(dirname(dir), observe)`.

*Source: [analyze.ts:68–73](../../../../../packages/vibestack/src/stories/analyze.ts#L68-L73)*

### `componentSpec(own, observe?)`

*Takes `own` (`string`) and optional `observe` (`(file: string) => void`); returns `{ root?: string; specDir: string; }`.*

- **For each `dir` in `ancestors(own)`:**
  - Builds path from `dir` / `"package.json"` (as `manifest`).
  - Builds path from `dir` / `"vibestack.json"` (as `config`).
  - If `!existsSync(manifest)` and `!existsSync(config)` and `!existsSync(join(dir, "spec"))`, skips to the next iteration.
  - Calls `observe?.(manifest)`.
  - Calls `observe?.(config)`.
  - Sets `specDir` to `loadConfig(dir).spec.dir`.
  - Returns `{ root: dir, specDir }` if `existsSync(join(dir, specDir))` or `existsSync(config)`.
- Returns `{ specDir: "spec" }`.

*Source: [analyze.ts:75–86](../../../../../packages/vibestack/src/stories/analyze.ts#L75-L86)*

### `modelFile(abs, spec, observe?, ownDir?)`

The generated module of `spec`: in the component's own package, or, for a shared package such as a component library, in the spec's owner, else the root's (SPEC.md, "One spec tree").

*Takes `abs` (`string`), `spec` (`string`), optional `observe` (`(file: string) => void`), and optional `ownDir` (`string`); returns `string | undefined`.*

- Sets `own` to `ownDir ?? packageOf(dirname(abs)).dir`.
- Calls `componentSpec(own, observe)` (as `{ root, specDir }`).
- Updates `spec = spec.replace(/^\.\//, "")`.
- Returns `undefined` if `spec` does not start with `specDir + "/"` or `spec` does not end with `".md"`.
- Sets `name` to `undefined`.
- Tries to updates `name = specName(spec, specDir) + ".ts"`; if that fails, returns `undefined`.
- **If** `root`:
  - Builds path from `root` / `spec` (as `source`).
  - Calls `observe?.(source)`.
  - Returns `undefined` if `!statSync(source, { throwIfNoEntry: false })?.isFile()` or `isExcludedSpecPath(spec, loadConfig(root).spec)`.
- Sets `dir` to `root && owner(root, spec, observe)`.
- Sets `candidates` to `[join(own, "gen", name), ...(root && dir ? [join(root, dir, "gen", name)] : []), ..…`.
- Finds the matching item in `candidates` ((file) => { observe?.(file); return existsSync(file); }).

*Source: [analyze.ts:92–110](../../../../../packages/vibestack/src/stories/analyze.ts#L92-L110)*

### `ancestors(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Returns `dirname(dir) === dir ? [dir] : [dir, ...ancestors(dirname(dir))]`.

*Source: [analyze.ts:111](../../../../../packages/vibestack/src/stories/analyze.ts#L111)*

### `modelTags(text)`

*Takes `text` (`string`); returns `string[]`.*

Returns `[...new Set([...text.matchAll(/@model\s+(\S+)/g)].map((m) => m[1]))]`.

*Source: [analyze.ts:112](../../../../../packages/vibestack/src/stories/analyze.ts#L112)*

### `isComponentSource(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `file.endsWith(".tsx") && !skippedSource.test(file)`.

*Source: [analyze.ts:115](../../../../../packages/vibestack/src/stories/analyze.ts#L115)*

### `sources(root, globs)`

The component files the globs name, sorted: never tests, stories, metadata or anything installed.

*Takes `root` (`string`) and `globs` (`string[]`); returns `string[]`.*

Returns the result of `globSync(globs, { cwd: root, exclude: EXCLUDED_DIRS }).map((file) => file.replaceAll("\…`.

*Source: [analyze.ts:120–122](../../../../../packages/vibestack/src/stories/analyze.ts#L120-L122)*

### `compare(a, b)`

Plain order of text, the same on every machine.

*Takes `a` (`string`) and `b` (`string`); returns `number`.*

Returns `Number(a > b) - Number(a < b)`.

*Source: [analyze.ts:125](../../../../../packages/vibestack/src/stories/analyze.ts#L125)*

### `sibling(abs, name, kind)`

Where `<name>.meta.ts(x)` or `<name>.stories.ts(x)` would stand beside a component.

*Takes `abs` (`string`), `name` (`string`), and `kind` (`"meta" | "stories"`); returns `any[]`.*

Returns the result of `["tsx", "ts"].map((ext) => join(dirname(abs), `${name}.${kind}.${ext}`))`.

*Source: [analyze.ts:128](../../../../../packages/vibestack/src/stories/analyze.ts#L128)*

### `beside(abs, names, sourceText?)`

The files beside a component that change its stories, present or not: metadata, hand-written stories, its model.

*Takes `abs` (`string`), `names` (`string[]`), and optional `sourceText` (`string`); returns `string[]`.*

Sets `content` to `sourceText ?? (existsSync(abs) ? readFileSync(abs, "utf8") : undefined)`, sets `models` to `content ? [...new Set(modelTags(content).flatMap((spec) => { const file = modelFile…`, and returns `[...names.flatMap((name) => [...sibling(abs, name, "meta"), ...sibling(abs, name, "storie…`.

*Source: [analyze.ts:131–138](../../../../../packages/vibestack/src/stories/analyze.ts#L131-L138)*

### `programs(root, configs, configLookups)`

*Takes `root` (`string`), `configs` (`Map<string, string | undefined>`), and `configLookups` (`Lookup[]`); returns `(files: string[], reset: boolean, readSource?: (file: string) => string | undefined, valid?: (lookup: Lookup) => boolean) => { program: any; imports: Map<string, Imports>; }`.*

- Calls `tsApi()` (as `ts`).
- Sets `rel` to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
- Sets `fail` to `(problem: TS.Diagnostic) => { throw new Error(ts.flattenDiagnosticMessageText(probl…`.
- Sets `given` to `ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, { ...ts.sys, o…`.
- Sets `options` to `{ ...given, jsx: given.jsx ?? ts.JsxEmit.ReactJSX, noEmit: true, skipLibCheck: true…`.
- Calls `ts.createCompilerHost(options, true)` (as `host`).
- Sets `parse` to `host.getSourceFile`.
- Sets `parsed` to `new Map<string, { stamp: string; file: TS.SourceFile | undefined }>()`.
- Updates `host.getSourceFile = (name, ...rest) => { const stat = statSync(name, { bigint: …`.
- Sets `imports` to `new Map<string, Imports>()`.
- Sets `installed` to `(file: string) => /(^|[\\/])node_modules([\\/]|$)/.test(file)`.
- Sets `links` to `new Map<string, string | undefined>()`.
- Calls `ts.createModuleResolutionCache(host.getCurrentDirectory(), host.getCanonicalFileName, o…` (as `moduleCache`).
- Sets `projectModuleCache` to `new Map<string, { result: TS.ResolvedModuleWithFailedLookupLocations; deps: string[…`.
- Sets `activeValid` to `undefined`.
- Sets `activeRead` to `undefined`.
- Updates `host.resolveModuleNameLiterals = (literals, from, redirected, options, source) => { const de…`.
- Sets `last` to `undefined`.
- Updates `activeRead = readSource`.
- Updates `activeValid = valid`.
- **If** `reset` or `valid` is missing or false:
  - Calls `links.clear()`.
  - Calls `projectModuleCache.clear()`.
  - Updates `moduleCache = ts.createModuleResolutionCache(host.getCurrentDirectory(), …`.
- If `reset`, calls `imports.clear()`.
- Calls `[...new Set(files.map(dirname))].flatMap((dir) => readdirSync(dir).filter((name) => /\.…` (as `metas`).
- Calls `files.flatMap((file) => beside(file, [], readSource?.(file)).filter((input) => input.en…` (as `models`).
- Updates `last = ts.createProgram({ rootNames: [...new Set([...files, ...met…`.
- Returns `{ program: last, imports }`.

*Source: [analyze.ts:147–298](../../../../../packages/vibestack/src/stories/analyze.ts#L147-L298)*

### `key(ts, name)`

*Takes `ts` (`typeof TS`) and `name` (`TS.PropertyName`).*

Returns `ts.isIdentifier(name) || ts.isStringLiteralLike(name) || ts.isNumericLiteral(name) ? name…`.

*Source: [analyze.ts:300](../../../../../packages/vibestack/src/stories/analyze.ts#L300)*

### `declared(ts, file, name)`

*Takes `ts` (`typeof TS`), `file` (`TS.SourceFile`), and `name` (`string`).*

Finds the matching item in `file.statements.flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.declarations] : []))` ((d) => d.name.getText() === name).

*Source: [analyze.ts:301–302](../../../../../packages/vibestack/src/stories/analyze.ts#L301-L302)*

### `exported(ts, s)`

*Takes `ts` (`typeof TS`) and `s` (`TS.Statement`).*

Returns `ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.Export…`.

*Source: [analyze.ts:303](../../../../../packages/vibestack/src/stories/analyze.ts#L303)*

### `bare(ts, node)`

*Takes `ts` (`typeof TS`) and `node` (`TS.Expression`); returns `TS.Expression`.*

- **For ts.isParenthesizedExpression(node) || ts.isAsExpression(nod…:**
  - Updates `node = node.expression`.
- Returns `node`.

*Source: [analyze.ts:305–308](../../../../../packages/vibestack/src/stories/analyze.ts#L305-L308)*

### `literal(ts, given, seen?)`

*Takes `ts` (`typeof TS`), `given` (`TS.Expression | undefined`), and optional `seen` (`Set<TS.Node>`).*

- Returns `undefined` if `given` is missing or false.
- Calls `bare(ts, given)` (as `node`).
- Returns `dynamic` if `seen` already contains `node`.
- Returns `node.text` if `ts.isStringLiteralLike(node)`.
- If `ts.isNumericLiteral(node)`, returns the result of `Number(node.text)`.
- Returns `node.kind === ts.SyntaxKind.TrueKeyword` if `node.kind` is `ts.SyntaxKind.TrueKeyword` or `node.kind` is `ts.SyntaxKind.FalseKeyword`.
- Returns `null` if `node.kind` is `ts.SyntaxKind.NullKeyword`.
- **If** `ts.isPrefixUnaryExpression(node)` and `node.operator` is `ts.SyntaxKind.MinusToken`:
  - Calls `seen.add(node)`.
  - Calls `literal(ts, node.operand, seen)` (as `n`).
  - Removes `node` from `seen`.
  - Returns `typeof n === "number" ? -n : dynamic`.
- **If** `ts.isArrayLiteralExpression(node)`:
  - Calls `seen.add(node)`.
  - Calls `node.elements.map((el) => literal(ts, el, seen))` (as `items`).
  - Removes `node` from `seen`.
  - Returns `items.includes(dynamic) ? dynamic : items`.
- **If** `ts.isObjectLiteralExpression(node)`:
  - Calls `seen.add(node)`.
  - Calls `Object.fromEntries( node.properties.flatMap((p): [PropertyKey, unknown][] => { const na…` (as `result`).
  - Removes `node` from `seen`.
  - Returns `result`.
- Returns `dynamic` if `!ts.isIdentifier(node)`.
- Sets `named` to `declared(ts, node.getSourceFile(), node.text)?.initializer`.
- Returns `node.text === "undefined" ? undefined : dynamic` if `named` is missing or false.
- Calls `seen.add(node)`.
- Calls `literal(ts, named, seen)` (as `resolved`).
- Removes `node` from `seen`.
- Returns `resolved`.

*Source: [analyze.ts:310–348](../../../../../packages/vibestack/src/stories/analyze.ts#L310-L348)*

### `record(value)`

*Takes `value`; returns `Values`.*

Returns `value && typeof value === "object" && !Array.isArray(value) ? (value as Values) : {}`.

*Source: [analyze.ts:350](../../../../../packages/vibestack/src/stories/analyze.ts#L350)*

### `records(value)`

*Takes `value`; returns `{ [k: string]: Values; }`.*

Returns the result of `Object.fromEntries(Object.entries(record(value)).map(([name, v]) => [name, record(v)]))`.

*Source: [analyze.ts:351](../../../../../packages/vibestack/src/stories/analyze.ts#L351)*

### `readMeta(ts, checker, file)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), and `file` (`TS.SourceFile`); returns `Meta | undefined`.*

- Sets `node` to `declared(ts, file, "meta")?.initializer`.
- Sets `object` to `node && bare(ts, node)`.
- Returns `undefined` if `object` is missing or false or `!ts.isObjectLiteralExpression(object)`.
- Calls `record(literal(ts, object))` (as `meta`).
- Finds the matching item in `object.properties` ((p) => p.name && key(ts, p.name) === "schema") (as `schema`).
- Sets `covered` to `schema && checker.getTypeAtLocation(schema).getProperty("Type")`.
- Returns `{ file: file.fileName, args: record(meta.args), examples: records(meta.examples), states:…`.

*Source: [analyze.ts:355–374](../../../../../packages/vibestack/src/stories/analyze.ts#L355-L374)*

### `readManual(ts, built, file)`

*Takes `ts` (`typeof TS`), `built` (`TS.Program`), and `file` (`string`); returns `Manual`.*

Sets `source` to `built.getSourceFile(file) ?? ts.createSourceFile(file, readFileSync(file, "utf8"), …`, calls `record(literal(ts, source.statements.find(ts.isExportAssignment)?.expression))` (as `main`), calls `source.statements.flatMap((s) => (!exported(ts, s) ? [] : ts.isVariableStatement(s) ? s…` (as `names`), and returns `{ file, id: typeof main.id === "string" ? main.id : undefined, title: typeof main.title =…`.

*Source: [analyze.ts:376–381](../../../../../packages/vibestack/src/stories/analyze.ts#L376-L381)*

### `readModel(ts, checker, file, spec)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), `file` (`TS.SourceFile`), and `spec` (`string`); returns `{ model: Model; state: TS.Type; } | undefined`.*

- Calls `checker.getSymbolAtLocation(file)` (as `namespace`).
- Returns if `namespace` is missing or false.
- Sets `exports` to `new Map(checker.getExportsOfModule(namespace).map((s) => [s.name, s]))`.
- Calls `exports.get("initial")` (as `initial`).
- Calls `exports.get("Event")` (as `event`).
- Returns `undefined` if `initial` is missing or false.
- Calls `checker.getTypeOfSymbol(initial)` (as `state`).
- Sets `events` to `checker.getDeclaredTypeOfSymbol(event)` when `event`, otherwise `undefined`.
- Calls `(events?.isUnion() ? events.types : events ? [events] : []).flatMap((t) => { const tag …` (as `names`).
- Returns `{ model: { spec, module: basename(file.fileName, ".ts"), state: checker.typeToString(stat…`.

*Source: [analyze.ts:383–398](../../../../../packages/vibestack/src/stories/analyze.ts#L383-L398)*

### `shape(ts, checker, type, text)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), `type` (`TS.Type`), and `text` (`string`); returns `Pick<Prop, "kind" | "options">`.*

- Calls `checker.getNonNullableType(type)` (as `whole`).
- Sets `parts` to `whole.types` when `whole.isUnion()`, otherwise `[whole]`.
- Sets `all` to `(flags: TS.TypeFlags) => parts.every((t) => t.flags & flags)`.
- Returns `{ kind: "unknown" }` if `type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)`.
- Returns `{ kind: "function" }` if `whole.getCallSignatures().length`.
- Returns `{ kind: "array" }` if `checker.isArrayType(whole)` or `checker.isTupleType(whole)`.
- Returns `{ kind: "node" }` if `parts.some((t) => /^(ReactElement|ReactPortal|Element)$/.test((t.aliasSymbol ?? t.symbol)?.name ?? ""))`.
- Returns `{ kind: "boolean" }` if `all(ts.TypeFlags.BooleanLike)` and `(parts.some((t) => Boolean(t.flags & ts.TypeFlags.Boolean)) || (parts.some((t) => checker.typeToString(t) …`.
- **If** `all(ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral)`:
  - Calls `parts.map((t) => (t.isLiteral() ? (t.value as string | number) : checker.typeToString(t…` (as `options`).
  - Sets `at` to `(option: unknown) => { const found = new RegExp(`(?<![\\w-])${String(option).replac…`.
  - Returns `{ kind: "union", options: options.sort((a, b) => at(a) - at(b) || (typeof a === "number" …`.
- Returns `{ kind: "number" }` if `all(ts.TypeFlags.NumberLike)`.
- Returns `{ kind: "string" }` if `all(ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike)`.
- Returns `{ kind: all(ts.TypeFlags.Object | ts.TypeFlags.Intersection) ? "object" : "unknown" }`.

*Source: [analyze.ts:400–421](../../../../../packages/vibestack/src/stories/analyze.ts#L400-L421)*

### `body(ts, decl)`

*Takes `ts` (`typeof TS`) and `decl` (`TS.Declaration`).*

- Sets `node` to `decl.initializer` when `ts.isVariableDeclaration(decl)`, otherwise `decl`.
- **For node && ts.isExpression(node):**
  - Calls `bare(ts, node)` (as `unwrapped`).
  - **If** `!ts.isCallExpression(unwrapped)`:
    - Updates `node = unwrapped`.
    - Exits the loop.
  - Updates `node = unwrapped.arguments[0]`.
- Returns `node && (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFun…`.

*Source: [analyze.ts:423–434](../../../../../packages/vibestack/src/stories/analyze.ts#L423-L434)*

### `readCitations(ts, file, specDir)`

*Takes `ts` (`typeof TS`), `file` (`TS.SourceFile`), and `specDir` (`string`); returns `(decl: TS.Declaration) => { spec: string; heading: string; }[]`.*

- Calls `fileCitationSpans(file.fileName, file.text, specDir)` (as `spans`).
- Sets `header` to `file.statements[0]?.getStart(file) ?? 0`.
- Sets `statement` to `ts.findAncestor(decl, ts.isStatement) ?? decl`.
- Sets `citations` to `new Map<string, { spec: string; heading: string }>()`.
- **For each `{ start, citation: { spec, he…` in `spans`:**
  - If `start` is at least `header` and `start` is below `statement.pos` or `start` is at least `statement.end`, skips to the next iteration.
  - Updates `Stores ``${spec}\0${heading}`` → `{ spec, heading }` in `citations``.
- Returns `[...citations.values()]`.

*Source: [analyze.ts:438–450](../../../../../packages/vibestack/src/stories/analyze.ts#L438-L450)*

### `genUses(ts, file)`

*Takes `ts` (`typeof TS`) and `file` (`TS.SourceFile`); returns `string[]`.*

- Sets `names` to `new Set<string>()`.
- **For each `statement` in `file.statements`:**
  - If `!ts.isImportDeclaration(statement)` or `!ts.isStringLiteral(statement.moduleSpecifier)`, skips to the next iteration.
  - If `!GEN_MODULE.test(statement.moduleSpecifier.text)`, skips to the next iteration.
  - Sets `clause` to `statement.importClause`.
  - If `clause` is missing or false or `clause.isTypeOnly`, skips to the next iteration.
  - If `clause.name`, calls `names.add(clause.name.text)`.
  - Sets `bindings` to `clause.namedBindings`.
  - If `bindings` is missing or false, skips to the next iteration.
  - **If** `ts.isNamespaceImport(bindings)`:
    - Calls `names.add(bindings.name.text)`.
  - **Otherwise:**
    - **For each `element` in `bindings.elements`:**
      - If `element.isTypeOnly` is missing or false, calls `names.add(element.propertyName?.text ?? element.name.text)`.
- Returns the result of `[...names].sort(compare)`.

*Source: [analyze.ts:452–466](../../../../../packages/vibestack/src/stories/analyze.ts#L452-L466)*

### `jsxChildren(ts, decl, self, specDir, citations)`

*Takes `ts` (`typeof TS`), `decl` (`TS.Declaration`), `self` (`string`), `specDir` (`string`), and `citations` (`NonNullable<Found["citations"]>`); returns `string[]`.*

- Sets `root` to `body(ts, decl)?.body`.
- Returns `[]` if `root` is missing or false.
- Sets `names` to `new Set<string>()`.
- Sets `visit` to `(node: TS.Node) => { if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement…`.
- Calls `visit(root)`.
- Returns the result of `[...names].sort(compare)`.

*Source: [analyze.ts:468–491](../../../../../packages/vibestack/src/stories/analyze.ts#L468-L491)*

### `variantDefaults(ts, decl)`

*Takes `ts` (`typeof TS`) and `decl` (`TS.Node | undefined`); returns `Values`.*

Sets `call` to `decl && ts.findAncestor(decl, (n): n is TS.CallExpression => ts.isCallExpression(n)…`, then returns the result of `record(record(literal(ts, call?.arguments[1])).defaultVariants)`.

*Source: [analyze.ts:493–496](../../../../../packages/vibestack/src/stories/analyze.ts#L493-L496)*

### `STATE`

*Returns `RegExp`.*

Sets `STATE` to `/^(disabled|loading|error|invalid)$/`.

*Source: [analyze.ts:498](../../../../../packages/vibestack/src/stories/analyze.ts#L498)*

### `analyze(built, abs)`

*Takes `built` (`TS.Program`) and `abs` (`string`); returns `Found[]`.*

- Calls `tsApi()` (as `ts`).
- Calls `built.getTypeChecker()` (as `checker`).
- Calls `built.getSourceFile(abs)` (as `file`).
- Sets `module` to `file && checker.getSymbolAtLocation(file)`.
- Returns `[]` if `file` is missing or false or `module` is missing or false.
- Sets `own` to `(d: TS.Declaration) => !built.isSourceFileFromExternalLibrary(d.getSourceFile()) &&…`.
- Calls `packageOf(dirname(abs))` — The package a directory belongs to: the nearest `package.json` above it. (as `pkg`).
- Calls `componentSpec(pkg.dir)` (as `{ specDir }`).
- Sets `gens` to `new Map<string, TS.SourceFile | undefined>()`.
- Sets `genFor` to `(spec: string) => { if (!gens.has(spec)) { const model = modelFile(abs, spec, undef…`.
- Calls `readCitations(ts, file, specDir)` (as `citationsOf`).
- Calls `genUses(ts, file)` (as `uses`).
- Calls `checker.getExportsOfModule(module).flatMap((exportOf): Found[] => { const symbol = expo…` (as `found`).
- Calls `basename(abs).replace(/\.tsx?$/, "")` (as `whole`).
- Returns `found.some((c) => c.name === whole) ? found.map((c) => (c.name === whole ? c : { ...c, pa…`.

*Source: [analyze.ts:500–589](../../../../../packages/vibestack/src/stories/analyze.ts#L500-L589)*
