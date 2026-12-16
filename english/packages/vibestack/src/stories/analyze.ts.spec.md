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

Calls `Symbol("dynamic")`.

*Source: [analyze.ts:11](../../../../../packages/vibestack/src/stories/analyze.ts#L11)*

### `packageOf(dir, observe?)`

The package a directory belongs to: the nearest `package.json` above it.

*Takes `dir` (`string`) and optional `observe` (`(file: string) => void`); returns `{ name: string; dir: string; }`.*

Builds a temporary path alongside the destination, calls `observe?.(file)`, and returns `{ name: JSON.parse(readFileSync(file, "utf8")).name ?? basename(dir), dir }` when `existsSync(file)`, otherwise returns whether `dirname(dir)` is `dir ? { name: basename(dir), dir } : packageOf(dirname(dir), observe)`.

*Source: [analyze.ts:68–73](../../../../../packages/vibestack/src/stories/analyze.ts#L68-L73)*

### `componentSpec(own, observe?)`

*Takes `own` (`string`) and optional `observe` (`(file: string) => void`); returns `{ root?: string; specDir: string; }`.*

- Walks through each directory in `ancestors(own)`:
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - When `existsSync(manifest)` and `!existsSync(config)` and `!existsSync(join(dir, "spec"))`:
    - Calls `observe?.(manifest)`.
    - Calls `observe?.(config)`.
    - Sets the spec directory to `loadConfig(dir).spec.dir`.
    - Returns `{ root: dir, specDir }` if `existsSync(join(dir, specDir))` or `existsSync(config)`.
- Returns `{ specDir: "spec" }`.

*Source: [analyze.ts:75–86](../../../../../packages/vibestack/src/stories/analyze.ts#L75-L86)*

### `modelFile(abs, spec, observe?, ownDir?)`

The generated module of `spec`: in the component's own package, or, for a shared package such as a component library, in the spec's owner, else the root's (SPEC.md, "One spec tree").

*Takes `abs` (`string`), `spec` (`string`), optional `observe` (`(file: string) => void`), and optional `ownDir` (`string`); returns `string | undefined`.*

- Sets the own to `ownDir ?? packageOf(dirname(abs)).dir`.
- Calls `componentSpec(own, observe)`.
- Updates the spec to `spec.replace(/^\.\//, "")`.
- Returns nothing (`undefined`) if the spec does not start with specDir + "/" or the spec does not end with ".md".
- Sets the name to nothing (`undefined`).
- Tries to updates the name to specName(spec, specDir) + ".ts; if that fails, returns nothing (`undefined`).
- When the root exists:
  - Builds a temporary path alongside the destination.
  - Calls `observe?.(source)`.
  - Returns nothing (`undefined`) if `!statSync(source, { throwIfNoEntry: false })?.isFile()` or `isExcludedSpecPath(spec, loadConfig(root).spec)`.
- Sets the directory to whether the root exists and `owner(root, spec, observe)`.
- Sets the candidates to whether `[join(own, "gen", name), ...(root && dir ? [join(root, dir, "gen", name)] : []), ..…`.
- Finds the entry in the candidates where `{ observe?.(file); return existsSync(file); }`.

*Source: [analyze.ts:92–110](../../../../../packages/vibestack/src/stories/analyze.ts#L92-L110)*

### `ancestors(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Returns whether `dirname(dir)` is `dir ? [dir] : [dir, ...ancestors(dirname(dir))]`.

*Source: [analyze.ts:111](../../../../../packages/vibestack/src/stories/analyze.ts#L111)*

### `modelTags(text)`

*Takes `text` (`string`); returns `string[]`.*

Returns `[...new Set([...text.matchAll(/@model\s+(\S+)/g)].map((m) => m[1]))]`.

*Source: [analyze.ts:112](../../../../../packages/vibestack/src/stories/analyze.ts#L112)*

### `isComponentSource(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns whether the file ends with ".tsx" and `!skippedSource.test(file)`.

*Source: [analyze.ts:115](../../../../../packages/vibestack/src/stories/analyze.ts#L115)*

### `sources(root, globs)`

The component files the globs name, sorted: never tests, stories, metadata or anything installed.

*Takes `root` (`string`) and `globs` (`string[]`); returns `string[]`.*

Delegates to `globSync(globs, { cwd: root, exclude: EXCLUDED_DIRS }).map((file) => file.replaceAll("\…`.

*Source: [analyze.ts:120–122](../../../../../packages/vibestack/src/stories/analyze.ts#L120-L122)*

### `compare(a, b)`

Plain order of text, the same on every machine.

*Takes `a` (`string`) and `b` (`string`); returns `number`.*

Returns whether `Number(a > b) - Number(a < b)`.

*Source: [analyze.ts:125](../../../../../packages/vibestack/src/stories/analyze.ts#L125)*

### `sibling(abs, name, kind)`

Where `<name>.meta.ts(x)` or `<name>.stories.ts(x)` would stand beside a component.

*Takes `abs` (`string`), `name` (`string`), and `kind` (`"meta" | "stories"`); returns `any[]`.*

Delegates to `["tsx", "ts"].map((ext) => join(dirname(abs), `${name}.${kind}.${ext}`))`.

*Source: [analyze.ts:128](../../../../../packages/vibestack/src/stories/analyze.ts#L128)*

### `beside(abs, names, sourceText?)`

The files beside a component that change its stories, present or not: metadata, hand-written stories, its model.

*Takes `abs` (`string`), `names` (`string[]`), and optional `sourceText` (`string`); returns `string[]`.*

Sets the content to `sourceText ?? (existsSync(abs) ? readFileSync(abs, "utf8") : undefined)`, sets the models to `content ? [...new Set(modelTags(content).flatMap((spec) => { const file = modelFile…`, and returns `[...names.flatMap((name) => [...sibling(abs, name, "meta"), ...sibling(abs, name, "storie…`.

*Source: [analyze.ts:131–138](../../../../../packages/vibestack/src/stories/analyze.ts#L131-L138)*

### `programs(root, configs, configLookups)`

*Takes `root` (`string`), `configs` (`Map<string, string | undefined>`), and `configLookups` (`Lookup[]`); returns `(files: string[], reset: boolean, readSource?: (file: string) => string | undefined, valid?: (lookup: Lookup) => boolean) => { program: any; imports: Map<string, Imports>; }`.*

- Calls `tsApi()`.
- Sets the direction to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
- Sets the fail to `(problem: TS.Diagnostic) => { throw new Error(ts.flattenDiagnosticMessageText(probl…`.
- Sets the given to `ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, { ...ts.sys, o…`.
- Sets the options to `{ ...given, jsx: given.jsx ?? ts.JsxEmit.ReactJSX, noEmit: true, skipLibCheck: true…`.
- Calls `ts.createCompilerHost(options, true)`.
- Sets the parse to the host's get source file.
- Sets the parsed to whether `new Map<string, { stamp: string; file: TS.SourceFile | undefined }>()`.
- Updates `host.getSourceFile = (name, ...rest) => { const stat = statSync(name, { bigint: …`.
- Sets the imports to whether `new Map<string, Imports>()`.
- Sets the installed to `(file: string) => /(^|[\\/])node_modules([\\/]|$)/.test(file)`.
- Sets the links to whether `new Map<string, string | undefined>()`.
- Calls `ts.createModuleResolutionCache(host.getCurrentDirectory(), host.getCanonicalFileName, o…`.
- Sets the project module cache to whether `new Map` is below `string, { result: TS.ResolvedModuleWithFailedLookupLocations; deps: string[…`.
- Sets the active valid to nothing (`undefined`).
- Sets the active read to nothing (`undefined`).
- Updates `host.resolveModuleNameLiterals = (literals, from, redirected, options, source) => { const de…`.
- Sets the last to nothing (`undefined`).
- Updates the active read to the read source.
- Updates the active valid to the valid.
- When the reset exists or the valid is missing:
  - Calls `links.clear()`.
  - Calls `projectModuleCache.clear()`.
  - Updates the module cache to `ts.createModuleResolutionCache(host.getCurrentDirectory(), …`.
- If the reset exists, calls `imports.clear()`.
- Calls `[...new Set(files.map(dirname))].flatMap((dir) => readdirSync(dir).filter((name) => /\.…`.
- Calls `files.flatMap((file) => beside(file, [], readSource?.(file)).filter((input) => input.en…`.
- Updates the last to `ts.createProgram({ rootNames: [...new Set([...files, ...met…`.
- Returns `{ program: last, imports }`.

*Source: [analyze.ts:147–298](../../../../../packages/vibestack/src/stories/analyze.ts#L147-L298)*

### `key(ts, name)`

*Takes `ts` (`typeof TS`) and `name` (`TS.PropertyName`).*

Returns whether `ts.isIdentifier(name)` or `ts.isStringLiteralLike(name)` or `ts.isNumericLiteral(name) ? name…`.

*Source: [analyze.ts:300](../../../../../packages/vibestack/src/stories/analyze.ts#L300)*

### `declared(ts, file, name)`

*Takes `ts` (`typeof TS`), `file` (`TS.SourceFile`), and `name` (`string`).*

Finds the entry in `file.statements.flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.declarations] : []))` where `d.name.getText()` is the name.

*Source: [analyze.ts:301–302](../../../../../packages/vibestack/src/stories/analyze.ts#L301-L302)*

### `exported(ts, s)`

*Takes `ts` (`typeof TS`) and `s` (`TS.Statement`).*

Returns `ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.Export…`.

*Source: [analyze.ts:303](../../../../../packages/vibestack/src/stories/analyze.ts#L303)*

### `bare(ts, node)`

*Takes `ts` (`typeof TS`) and `node` (`TS.Expression`); returns `TS.Expression`.*

- While `ts.isParenthesizedExpression(node)` or `ts.isAsExpression(nod…`:
  - Updates the node to the node's expression.
- Returns the node.

*Source: [analyze.ts:305–308](../../../../../packages/vibestack/src/stories/analyze.ts#L305-L308)*

### `literal(ts, given, seen?)`

*Takes `ts` (`typeof TS`), `given` (`TS.Expression | undefined`), and optional `seen` (`Set<TS.Node>`).*

- Returns nothing (`undefined`) if the given is missing.
- Calls `bare(ts, given)`.
- Returns the dynamic if the seen already contains the node.
- Returns the node's text if `ts.isStringLiteralLike(node)`.
- If `ts.isNumericLiteral(node)`, parses the node's text as a number.
- Returns whether the node's kind is the ts's syntax kind true keyword if the node's kind is the ts's syntax kind true keyword or the node's kind is the ts's syntax kind false keyword.
- Returns nothing (`null`) if the node's kind is the ts's syntax kind null keyword.
- When `ts.isPrefixUnaryExpression(node)` and the node's operator is the ts's syntax kind minus token:
  - Adds the node to the seen.
  - Calls `literal(ts, node.operand, seen)`.
  - Removes the node from the seen.
  - Returns whether `typeof n` is `"number" ? -n : dynamic`.
- When `ts.isArrayLiteralExpression(node)`:
  - Adds the node to the seen.
  - Calls `node.elements.map((el) => literal(ts, el, seen))`.
  - Removes the node from the seen.
  - Returns `items.includes(dynamic) ? dynamic : items`.
- When `ts.isObjectLiteralExpression(node)`:
  - Adds the node to the seen.
  - Calls `Object.fromEntries( node.properties.flatMap((p): [PropertyKey, unknown][] => { const na…`.
  - Removes the node from the seen.
  - Returns the result.
- Returns the dynamic if `!ts.isIdentifier(node)`.
- Sets the named to `declared(ts, node.getSourceFile(), node.text)?.initializer`.
- Returns whether the node's text is `"undefined" ? undefined : dynamic` if the named is missing.
- Adds the node to the seen.
- Calls `literal(ts, named, seen)`.
- Removes the node from the seen.
- Returns the resolved.

*Source: [analyze.ts:310–348](../../../../../packages/vibestack/src/stories/analyze.ts#L310-L348)*

### `record(value)`

*Takes `value`; returns `Values`.*

Returns whether the value exists and the value is an object and `!Array.isArray(value) ? (value as Values) : {}`.

*Source: [analyze.ts:350](../../../../../packages/vibestack/src/stories/analyze.ts#L350)*

### `records(value)`

*Takes `value`; returns `{ [k: string]: Values; }`.*

Delegates to `Object.fromEntries(Object.entries(record(value)).map(([name, v]) => [name, record(v)]))`.

*Source: [analyze.ts:351](../../../../../packages/vibestack/src/stories/analyze.ts#L351)*

### `readMeta(ts, checker, file)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), and `file` (`TS.SourceFile`); returns `Meta | undefined`.*

- Sets the node to `declared(ts, file, "meta")?.initializer`.
- Sets the object to whether the node exists and `bare(ts, node)`.
- Returns nothing (`undefined`) if the object is missing or `!ts.isObjectLiteralExpression(object)`.
- Calls `record(literal(ts, object))`.
- Finds the entry in the object's properties where `p.name` and `key(ts, p.name)` is "schema".
- Sets the covered to whether the schema exists and `checker.getTypeAtLocation(schema).getProperty("Type")`.
- Returns `{ file: file.fileName, args: record(meta.args), examples: records(meta.examples), states:…`.

*Source: [analyze.ts:355–374](../../../../../packages/vibestack/src/stories/analyze.ts#L355-L374)*

### `readManual(ts, built, file)`

*Takes `ts` (`typeof TS`), `built` (`TS.Program`), and `file` (`string`); returns `Manual`.*

Sets the source to `built.getSourceFile(file) ?? ts.createSourceFile(file, readFileSync(file, "utf8"), …`, calls `record(literal(ts, source.statements.find(ts.isExportAssignment)?.expression))`, calls `source.statements.flatMap((s) => (!exported(ts, s) ? [] : ts.isVariableStatement(s) ? s…`, and returns whether `{ file, id: typeof main.id === "string" ? main.id : undefined, title: typeof main.title =…`.

*Source: [analyze.ts:376–381](../../../../../packages/vibestack/src/stories/analyze.ts#L376-L381)*

### `readModel(ts, checker, file, spec)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), `file` (`TS.SourceFile`), and `spec` (`string`); returns `{ model: Model; state: TS.Type; } | undefined`.*

- Calls `checker.getSymbolAtLocation(file)`.
- Returns if the namespace is missing.
- Sets the exports to `new Map(checker.getExportsOfModule(namespace).map((s) => [s.name, s]))`.
- Looks up "initial" in the exports.
- Looks up "Event" in the exports.
- Returns nothing (`undefined`) if the initial is missing.
- Calls `checker.getTypeOfSymbol(initial)`.
- Sets the events to `checker.getDeclaredTypeOfSymbol(event)` when the event exists, otherwise nothing (`undefined`).
- Calls `(events?.isUnion() ? events.types : events ? [events] : []).flatMap((t) => { const tag …`.
- Returns `{ model: { spec, module: basename(file.fileName, ".ts"), state: checker.typeToString(stat…`.

*Source: [analyze.ts:383–398](../../../../../packages/vibestack/src/stories/analyze.ts#L383-L398)*

### `shape(ts, checker, type, text)`

*Takes `ts` (`typeof TS`), `checker` (`TS.TypeChecker`), `type` (`TS.Type`), and `text` (`string`); returns `Pick<Prop, "kind" | "options">`.*

- Calls `checker.getNonNullableType(type)`.
- Sets the parts to the whole's types when `whole.isUnion()`, otherwise `[whole]`.
- Sets the all to `(flags: TS.TypeFlags) => parts.every((t) => t.flags & flags)`.
- Returns `{ kind: "unknown" }` if `type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)`.
- Returns `{ kind: "function" }` if `whole.getCallSignatures().length`.
- Returns `{ kind: "array" }` if `checker.isArrayType(whole)` or `checker.isTupleType(whole)`.
- Returns `{ kind: "node" }` if `parts.some((t) => /^(ReactElement|ReactPortal|Element)$/.test((t.aliasSymbol ?? t.symbol)?.name ?? ""))`.
- Returns `{ kind: "boolean" }` if `all(ts.TypeFlags.BooleanLike)` and `(parts.some((t) => Boolean(t.flags & ts.TypeFlags.Boolean)) || (parts.some((t) => checker.typeToString(t) …`.
- When `all(ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral)`:
  - Calls `parts.map((t) => (t.isLiteral() ? (t.value as string | number) : checker.typeToString(t…`.
  - Sets the at to `(option: unknown) => { const found = new RegExp(`(?<![\\w-])${String(option).replac…`.
  - Returns `{ kind: "union", options: options.sort((a, b) => at(a) - at(b) || (typeof a === "number" …`.
- Returns `{ kind: "number" }` if `all(ts.TypeFlags.NumberLike)`.
- Returns `{ kind: "string" }` when `all(ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike)`, otherwise returns `{ kind: all(ts.TypeFlags.Object | ts.TypeFlags.Intersection) ? "object" : "unknown" }`.

*Source: [analyze.ts:400–421](../../../../../packages/vibestack/src/stories/analyze.ts#L400-L421)*

### `body(ts, decl)`

*Takes `ts` (`typeof TS`) and `decl` (`TS.Declaration`).*

- Sets the node to the decl's initializer when `ts.isVariableDeclaration(decl)`, otherwise the decl.
- While the node exists and `ts.isExpression(node)`:
  - Calls `bare(ts, node)`.
  - When `!ts.isCallExpression(unwrapped)`:
    - Updates the node to the unwrapped.
    - Exits the loop.
  - Updates the node to `unwrapped.arguments[0]`.
- Returns whether the node exists and `(ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFun…`.

*Source: [analyze.ts:423–434](../../../../../packages/vibestack/src/stories/analyze.ts#L423-L434)*

### `readCitations(ts, file, specDir)`

*Takes `ts` (`typeof TS`), `file` (`TS.SourceFile`), and `specDir` (`string`); returns `(decl: TS.Declaration) => { spec: string; heading: string; }[]`.*

- Calls `fileCitationSpans(file.fileName, file.text, specDir)`.
- Sets the header to `file.statements[0]?.getStart(file) ?? 0`.
- Sets the statement to `ts.findAncestor(decl, ts.isStatement) ?? decl`.
- Sets the citations to whether `new Map<string, { spec: string; heading: string }>()`.
- For each `{ start, citation: { spec, he…` in `spans`:
  - If `!(start >= header && (start < statement.pos || start >= statement.end))`, updates `Stores ``${spec}\0${heading}`` → `{ spec, heading }` in `citations``.
- Returns `[...citations.values()]`.

*Source: [analyze.ts:438–450](../../../../../packages/vibestack/src/stories/analyze.ts#L438-L450)*

### `genUses(ts, file)`

*Takes `ts` (`typeof TS`) and `file` (`TS.SourceFile`); returns `string[]`.*

- Sets the names to whether `new Set<string>()`.
- Walks through each statement in the file's statements:
  - When `ts.isImportDeclaration(statement)` or `!ts.isStringLiteral(statement.moduleSpecifier)`:
    - When `GEN_MODULE.test(statement.moduleSpecifier.text)`:
      - Sets the clause to its import clause.
      - When the clause exists or `clause.isTypeOnly`:
        - If `clause.name`, adds the clause's name text to the names.
        - Sets the bindings to the clause's named bindings.
        - When the bindings exists:
          - When `ts.isNamespaceImport(bindings)`:
            - Adds the bindings's name text to the names.
          - Otherwise:
            - Walks through each element in the bindings' elements:
              - If its is type only is missing, adds `element.propertyName?.text ?? element.name.text` to the names.
- Delegates to `[...names].sort(compare)`.

*Source: [analyze.ts:452–466](../../../../../packages/vibestack/src/stories/analyze.ts#L452-L466)*

### `jsxChildren(ts, decl, self, specDir, citations)`

*Takes `ts` (`typeof TS`), `decl` (`TS.Declaration`), `self` (`string`), `specDir` (`string`), and `citations` (`NonNullable<Found["citations"]>`); returns `string[]`.*

- Sets the root to `body(ts, decl)?.body`.
- Returns an empty list if the root is missing.
- Sets the names to whether `new Set<string>()`.
- Sets the visit to `(node: TS.Node) => { if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement…`.
- Calls `visit(root)`.
- Delegates to `[...names].sort(compare)`.

*Source: [analyze.ts:468–491](../../../../../packages/vibestack/src/stories/analyze.ts#L468-L491)*

### `variantDefaults(ts, decl)`

*Takes `ts` (`typeof TS`) and `decl` (`TS.Node | undefined`); returns `Values`.*

Sets the call to `decl && ts.findAncestor(decl, (n): n is TS.CallExpression => ts.isCallExpression(n)…`, then delegates to `record(record(literal(ts, call?.arguments[1])).defaultVariants)`.

*Source: [analyze.ts:493–496](../../../../../packages/vibestack/src/stories/analyze.ts#L493-L496)*

### `STATE`

*Returns `RegExp`.*

Sets the state (`STATE`) to `/^(disabled|loading|error|invalid)$/`.

*Source: [analyze.ts:498](../../../../../packages/vibestack/src/stories/analyze.ts#L498)*

### `analyze(built, abs)`

*Takes `built` (`TS.Program`) and `abs` (`string`); returns `Found[]`.*

- Calls `tsApi()`.
- Calls `built.getTypeChecker()`.
- Calls `built.getSourceFile(abs)`.
- Sets the module to whether the file exists and `checker.getSymbolAtLocation(file)`.
- Returns an empty list if the file is missing or the module is missing.
- Sets the own to `(d: TS.Declaration) => !built.isSourceFileFromExternalLibrary(d.getSourceFile()) &&…`.
- Calls `packageOf(dirname(abs))` (The package a directory belongs to: the nearest `package.json` above it.).
- Calls `componentSpec(pkg.dir)`.
- Sets the gens to whether `new Map<string, TS.SourceFile | undefined>()`.
- Sets the gen for to `(spec: string) => { if (!gens.has(spec)) { const model = modelFile(abs, spec, undef…`.
- Calls `readCitations(ts, file, specDir)`.
- Calls `genUses(ts, file)`.
- Calls `checker.getExportsOfModule(module).flatMap((exportOf): Found[] => { const symbol = expo…`.
- Calls `basename(abs).replace(/\.tsx?$/, "")`.
- Returns `found.some((c) => c.name === whole) ? found.map((c) => (c.name === whole ? c : { ...c, pa…`.

*Source: [analyze.ts:500–589](../../../../../packages/vibestack/src/stories/analyze.ts#L500-L589)*
