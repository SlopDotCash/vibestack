# analyze.ts

*Source: [packages/vibestack/src/stories/analyze.ts](../../../../../packages/vibestack/src/stories/analyze.ts) · TypeScript · rev `61e733ca8c97`*

## Overview

```mermaid
flowchart LR
    modelFile["modelFile"]
    componentSpec["componentSpec"]
    sources["sources"]
    isComponentSource["isComponentSource"]
    programs["programs"]
    beside["beside"]
    literal["literal"]
    bare["bare"]
    records["records"]
    record["record"]
    readMeta["readMeta"]
    key["key"]
    readManual["readManual"]
    exported["exported"]
    body["body"]
    variantDefaults["variantDefaults"]
    analyze["analyze"]
    packageOf["packageOf"]
    readCitations["readCitations"]
    genUses["genUses"]
    Found["Found"]
    modelFile --> componentSpec
    sources --> isComponentSource
    programs --> beside
    literal --> bare
    records --> record
    readMeta --> literal
    readMeta --> record
    readMeta --> key
    readManual --> literal
    readManual --> record
    readManual --> exported
    body --> bare
    variantDefaults --> literal
    variantDefaults --> record
    analyze --> packageOf
    analyze --> componentSpec
    analyze --> modelFile
    analyze --> readCitations
    analyze --> genUses
    analyze --> Found
```

## Data Shapes & Contracts

### `Prop` *(Data Shape)* · [analyze.ts:13–20](../../../../../packages/vibestack/src/stories/analyze.ts#L13-L20)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **kind** | `"boolean" \| "number" \| "string" \| "union" \| "function" \| "node" \| "obje…` | required |
| **required** | yes/no flag | required |
| **options** | `(string \| number \| boolean)[]` | optional |
| **default** | any value | optional |
| **description** | text | optional |

### `Meta` *(Data Shape)* · [analyze.ts:23–38](../../../../../packages/vibestack/src/stories/analyze.ts#L23-L38)

A `<Component>.meta.ts(x)` as far as it can be read without running it (meta.ts, `ComponentMeta`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **args** | `Values` | required |
| **examples** | map from text to `Values` | required |
| **states** | map from text to `Values` | required |
| **bounds** | `Values` | required |
| **open** | yes/no flag | required |
| **schema** | list of text | optional |
| **decorator** | yes/no flag | required |
| **play** | list of text | required |
| **extra** | list of text | required |

### `Manual` *(Data Shape)* · [analyze.ts:40](../../../../../packages/vibestack/src/stories/analyze.ts#L40)

A hand-written `<Component>.stories.tsx`: its stories replace generated ones of the same name.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **id** | text | optional |
| **title** | text | optional |
| **exports** | list of text | required |

### `Model` *(Data Shape)* · [analyze.ts:41](../../../../../packages/vibestack/src/stories/analyze.ts#L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | text | required |
| **module** | text | required |
| **state** | text | required |
| **events** | list of text | required |
| **file** | text | required |
| **prop** | text | optional |
| **initial** | any value | required |

### `Found` *(Data Shape)* · [analyze.ts:42–65](../../../../../packages/vibestack/src/stories/analyze.ts#L42-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **file** | text | required |
| **line** | number | required |
| **description** | text | required |
| **package** | text | required |
| **props** | list of `Prop` | required |
| **meta** | `Meta` | optional |
| **manual** | `Manual` | optional |
| **model** | `Model` | optional |
| **unlinked** | text | optional |
| **design** | list of text | required |
| **inherited** | list of text | required |
| **part** | text | optional |
| **children** | list of text | optional |
| **citations** | list of `{ spec: string; heading: string }` | optional |
| **uses** | list of text | optional |

### `Imports` *(Data Shape)* · [analyze.ts:145](../../../../../packages/vibestack/src/stories/analyze.ts#L145)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of text | required |
| **lookups** | list of `Lookup` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Values`** | type | map from text to any value | [analyze.ts:21](../../../../../packages/vibestack/src/stories/analyze.ts#L21) |
| **`Lookup`** | type | Builds Programs over a project's components, their metadata and their models. Each reuses what the last one parsed, so a rebuild reads only the files that changed. (`[kind: "file" \| "directory", file: string] \| [kind: "manifest" \| "realpath", file: string, value: string]`) | [analyze.ts:144](../../../../../packages/vibestack/src/stories/analyze.ts#L144) |

## Behavior

### `dynamic`

A value in a metadata file that only running it would give, such as JSX or a function.

*Returns same type as `dynamic`.*

Calls `Symbol("dynamic")`.

*Source: [analyze.ts:11](../../../../../packages/vibestack/src/stories/analyze.ts#L11)*

### `packageOf(dir, observe?)`

The package a directory belongs to: the nearest `package.json` above it.

*Takes `dir` (text) and optional `observe` (function returning nothing); returns `{ name: string; dir: string; }`.*

Builds a temporary path alongside the destination, calls `observe?.(file)`, and returns an object containing `name` and `dir` when `existsSync(file)`, otherwise returns whether `dirname(dir)` is `dir ? { name: basename(dir), dir } : packageOf(dirname(dir), observe)`.

*Source: [analyze.ts:68–73](../../../../../packages/vibestack/src/stories/analyze.ts#L68-L73)*

### `componentSpec(own, observe?)`

*Takes `own` (text) and optional `observe` (function returning nothing); returns `{ root?: string; specDir: string; }`.*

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

*Takes `abs` (text), `spec` (text), optional `observe` (function returning nothing), and optional `ownDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["modelFile"])
    s2["Set own"]
    s1 --> s2
    s3["componentSpec(own, observe)"]
    s2 --> s3
    s4["spec = spec.replace(/^\.\//, )"]
    s3 --> s4
    s5{"the spec does not start with specDir + / or…?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set name"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9{"the root exists?"}
    s8 --> s9
    s10["Builds path from root / spec"]
    s9 -- "Yes" --> s10
    s11["Set directory"]
    s9 --> s11
    s12["Set candidates"]
    s11 --> s12
    s13["Finds the matching item in candidates ((file)…"]
    s12 --> s13
```

- Sets the own to the own directory (falling back to `packageOf(dirname(abs)).dir`).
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
- Sets the candidates to `[join(own, "gen", name), ...(root && dir ? [join(root, dir, "gen", name)] : []), ..…`.
- Finds the entry in the candidates where `{ observe?.(file); return existsSync(file); }`.

*Source: [analyze.ts:92–110](../../../../../packages/vibestack/src/stories/analyze.ts#L92-L110)*

### `ancestors(dir)`

*Takes `dir` (text); returns list of text.*

Returns whether `dirname(dir)` is `dir ? [dir] : [dir, ...ancestors(dirname(dir))]`.

*Source: [analyze.ts:111](../../../../../packages/vibestack/src/stories/analyze.ts#L111)*

### `modelTags(text)`

*Takes `text` (text); returns list of text.*

Returns `[...new Set([...text.matchAll(/@model\s+(\S+)/g)].map((m) => m[1]))]`.

*Source: [analyze.ts:112](../../../../../packages/vibestack/src/stories/analyze.ts#L112)*

### `isComponentSource(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether the file ends with ".tsx" and `!skippedSource.test(file)`.

*Source: [analyze.ts:115](../../../../../packages/vibestack/src/stories/analyze.ts#L115)*

### `sources(root, globs)`

The component files the globs name, sorted: never tests, stories, metadata or anything installed.

*Takes `root` (text) and `globs` (list of text); returns list of text.*

Transforms each item of `globSync(globs, { cwd: root, exclude: EXCLUDED_DIRS }).map((file) => file.replaceAll("\\", "/")).filter(isComponentSource).sort()`.

*Source: [analyze.ts:120–122](../../../../../packages/vibestack/src/stories/analyze.ts#L120-L122)*

### `compare(a, b)`

Plain order of text, the same on every machine.

*Takes `a` (text) and `b` (text); returns number.*

Returns whether `Number(a > b) - Number(a < b)`.

*Source: [analyze.ts:125](../../../../../packages/vibestack/src/stories/analyze.ts#L125)*

### `sibling(abs, name, kind)`

Where `<name>.meta.ts(x)` or `<name>.stories.ts(x)` would stand beside a component.

*Takes `abs` (text), `name` (text), and `kind` ("meta" or "stories"); returns list of any value.*

Transforms each item of `["tsx", "ts"]`.

*Source: [analyze.ts:128](../../../../../packages/vibestack/src/stories/analyze.ts#L128)*

### `beside(abs, names, sourceText?)`

The files beside a component that change its stories, present or not: metadata, hand-written stories, its model.

*Takes `abs` (text), `names` (list of text), and optional `sourceText` (text); returns list of text.*

Sets the content to the source text (falling back to `(existsSync(abs) ? readFileSync(abs, "utf8") : undefined)`), sets the models to `content ? [...new Set(modelTags(content).flatMap((spec) => { const file = modelFile…`, and returns `[...names.flatMap((name) => [...sibling(abs, name, "meta"), ...sibling(abs, name, "storie…`.

*Source: [analyze.ts:131–138](../../../../../packages/vibestack/src/stories/analyze.ts#L131-L138)*

### `programs(root, configs, configLookups)`

*Takes `root` (text), `configs` (map from text to optional text), and `configLookups` (list of `Lookup`); returns function returning `string | undefined, valid?: (lookup: Lookup) => boolean) => { program: any; imports: Map<string, Imports>; }`.*

- Calls `tsApi()`.
- Helper **`rel(file)`** — Delegates to `relative(root, file).replaceAll("\\", "/")`.
- Helper **`fail(problem)`** — Throws an error.
- Sets the given to `ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, { ...ts.sys, o…`.
- Sets the options to an object containing `jsx`, `noEmit`, and `skipLibCheck`.
- Calls `ts.createCompilerHost(options, true)`.
- Sets the parse to the host's get source file.
- Sets the parsed to `new Map<string, { stamp: string; file: TS.SourceFile | undefined }>()`.
- Updates `host.getSourceFile = (name, ...rest) => { const stat = statSync(name, { bigint: …`.
- Sets the imports to `new Map<string, Imports>()`.
- Helper **`installed(file)`** — Delegates to `/(^|[\\/])node_modules([\\/]|$)/.test(file)`.
- Sets the links to `new Map<string, string | undefined>()`.
- Calls `ts.createModuleResolutionCache(host.getCurrentDirectory(), host.getCanonicalFileName, o…`.
- Sets the project module cache to `new Map<string, { result: TS.ResolvedModuleWithFailedLookupLocations; deps: string[…`.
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

*Takes `ts` (same type as `TS`) and `name` (`TS.PropertyName`).*

Returns whether the name is an identifier or the name is string literal like or `ts.isNumericLiteral(name) ? name…`.

*Source: [analyze.ts:300](../../../../../packages/vibestack/src/stories/analyze.ts#L300)*

### `declared(ts, file, name)`

*Takes `ts` (same type as `TS`), `file` (`TS.SourceFile`), and `name` (text).*

Finds the entry in `file.statements.flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.declarations] : []))` where `d.name.getText()` is the name.

*Source: [analyze.ts:301–302](../../../../../packages/vibestack/src/stories/analyze.ts#L301-L302)*

### `exported(ts, s)`

*Takes `ts` (same type as `TS`) and `s` (`TS.Statement`).*

Returns `ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.Export…`.

*Source: [analyze.ts:303](../../../../../packages/vibestack/src/stories/analyze.ts#L303)*

### `bare(ts, node)`

*Takes `ts` (same type as `TS`) and `node` (`TS.Expression`); returns `TS.Expression`.*

- While the node is parenthesized expression or `ts.isAsExpression(nod…`:
  - Updates the node to the node's expression.
- Returns the node.

*Source: [analyze.ts:305–308](../../../../../packages/vibestack/src/stories/analyze.ts#L305-L308)*

### `literal(ts, given, seen?)`

*Takes `ts` (same type as `TS`), `given` (optional `TS.Expression`), and optional `seen` (set of `TS.Node`).*

```mermaid
flowchart TD
    s1(["literal"])
    s2{"the given is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["bare(ts, given)"]
    s2 --> s4
    s5{"the seen already contains the node?"}
    s4 --> s5
    s6["Return dynamic"]
    s5 -- "Yes" --> s6
    s7{"the node is string literal like?"}
    s5 --> s7
    s8["Return node.text"]
    s7 -- "Yes" --> s8
    s9{"the node is numeric literal?"}
    s7 --> s9
    s10["Number(node.text)"]
    s9 -- "Yes" --> s10
    s11{"the node's kind is the ts's syntax kind tru…?"}
    s9 --> s11
    s12["Return node.kind === ts.SyntaxKind.TrueKeyw…"]
    s11 -- "Yes" --> s12
    s13{"the node's kind is the ts's syntax kind nul…?"}
    s11 --> s13
    s14["Return null"]
    s13 -- "Yes" --> s14
    s15{"the node is a prefix unary expression and t…?"}
    s13 --> s15
    s16["seen.add(node)"]
    s15 -- "Yes" --> s16
    s17{"the node is an array literal expression?"}
    s15 --> s17
    s18["seen.add(node)"]
    s17 -- "Yes" --> s18
    s19{"the node is an object literal expression?"}
    s17 --> s19
    s20["seen.add(node)"]
    s19 -- "Yes" --> s20
    s21{"the node is not an identifier?"}
    s19 --> s21
    s22["Return dynamic"]
    s21 -- "Yes" --> s22
    s23["Set named"]
    s21 --> s23
    s24{"the named is missing?"}
    s23 --> s24
    s25["Return node.text === undefined ? undefined …"]
    s24 -- "Yes" --> s25
```

- Returns nothing (`undefined`) if the given is missing.
- Calls `bare(ts, given)`.
- Returns the dynamic if the seen already contains the node.
- Returns the node's text if the node is string literal like.
- If the node is numeric literal, parses the node's text as a number.
- Returns whether the node's kind is the ts's syntax kind true keyword if the node's kind is the ts's syntax kind true keyword or the node's kind is the ts's syntax kind false keyword.
- Returns nothing (`null`) if the node's kind is the ts's syntax kind null keyword.
- When the node is a prefix unary expression and the node's operator is the ts's syntax kind minus token:
  - Adds the node to the seen.
  - Calls `literal(ts, node.operand, seen)`.
  - Removes the node from the seen.
  - Returns whether `typeof n` is `"number" ? -n : dynamic`.
- When the node is an array literal expression:
  - Adds the node to the seen.
  - Transforms each item of the node's elements.
  - Removes the node from the seen.
  - Returns `items.includes(dynamic) ? dynamic : items`.
- When the node is an object literal expression:
  - Adds the node to the seen.
  - Calls `Object.fromEntries( node.properties.flatMap((p): [PropertyKey, unknown][] => { const na…`.
  - Removes the node from the seen.
  - Returns the result.
- Returns the dynamic if the node is not an identifier.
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

*Takes `ts` (same type as `TS`), `checker` (`TS.TypeChecker`), and `file` (`TS.SourceFile`); returns optional `Meta`.*

- Sets the node to `declared(ts, file, "meta")?.initializer`.
- Sets the object to whether the node exists and `bare(ts, node)`.
- Returns nothing (`undefined`) if the object is missing or the object is not an object literal expression.
- Calls `record(literal(ts, object))`.
- Finds the entry in the object's properties where `p.name` and `key(ts, p.name)` is "schema".
- Sets the covered to whether the schema exists and `checker.getTypeAtLocation(schema).getProperty("Type")`.
- Returns an object containing `file`, `args`, `examples`, and `states`.

*Source: [analyze.ts:355–374](../../../../../packages/vibestack/src/stories/analyze.ts#L355-L374)*

### `readManual(ts, built, file)`

*Takes `ts` (same type as `TS`), `built` (`TS.Program`), and `file` (text); returns `Manual`.*

Sets the source to `built.getSourceFile(file)` (falling back to `ts.createSourceFile(file, readFileSync(file, "utf8"), …`), calls `record(literal(ts, source.statements.find(ts.isExportAssignment)?.expression))`, calls `source.statements.flatMap((s) => (!exported(ts, s) ? [] : ts.isVariableStatement(s) ? s…`, and returns an object containing `file` and `title`.

*Source: [analyze.ts:376–381](../../../../../packages/vibestack/src/stories/analyze.ts#L376-L381)*

### `readModel(ts, checker, file, spec)`

*Takes `ts` (same type as `TS`), `checker` (`TS.TypeChecker`), `file` (`TS.SourceFile`), and `spec` (text); returns optional `{ model: Model; state: TS.Type; }`.*

- Calls `checker.getSymbolAtLocation(file)`.
- Returns if the namespace is missing.
- Sets the exports to `new Map(checker.getExportsOfModule(namespace).map((s) => [s.name, s]))`.
- Looks up "initial" in the exports.
- Looks up "Event" in the exports.
- Returns nothing (`undefined`) if the initial is missing.
- Calls `checker.getTypeOfSymbol(initial)`.
- Sets the events to `checker.getDeclaredTypeOfSymbol(event)` when the event exists, otherwise nothing (`undefined`).
- Calls `(events?.isUnion() ? events.types : events ? [events] : []).flatMap((t) => { const tag …`.
- Returns an object containing `model`, `spec`, and `state`.

*Source: [analyze.ts:383–398](../../../../../packages/vibestack/src/stories/analyze.ts#L383-L398)*

### `shape(ts, checker, type, text)`

*Takes `ts` (same type as `TS`), `checker` (`TS.TypeChecker`), `type` (`TS.Type`), and `text` (text); returns `Pick<Prop, "kind"` or `"options">`.*

```mermaid
flowchart TD
    s1(["shape"])
    s2["checker.getNonNullableType(type)"]
    s1 --> s2
    s3["Set parts"]
    s2 --> s3
    s4["Set all(flags)"]
    s3 --> s4
    s5{"type.flags & (ts.TypeFlags.Any / ts.TypeFla…?"}
    s4 --> s5
    s6["Return { kind: unknown }"]
    s5 -- "Yes" --> s6
    s7{"whole.getCallSignatures().length?"}
    s5 --> s7
    s8["Return { kind: function }"]
    s7 -- "Yes" --> s8
    s9{"the whole is an array type or the whole is …?"}
    s7 --> s9
    s10["Return { kind: array }"]
    s9 -- "Yes" --> s10
    s11{"parts.some((t) = /^(ReactElement/ReactPorta…?"}
    s9 --> s11
    s12["Return { kind: node }"]
    s11 -- "Yes" --> s12
    s13{"all(ts.TypeFlags.BooleanLike) and (parts.so…?"}
    s11 --> s13
    s14["Return { kind: boolean }"]
    s13 -- "Yes" --> s14
    s15{"all(ts.TypeFlags.StringLiteral / ts.TypeFla…?"}
    s13 --> s15
    s16["Maps each item of parts ((t) = (t.isLiteral…"]
    s15 -- "Yes" --> s16
    s17{"all(ts.TypeFlags.NumberLike)?"}
    s15 --> s17
    s18["Return { kind: number }"]
    s17 -- "Yes" --> s18
    s19{"all(ts.TypeFlags.StringLike / ts.TypeFlags.…?"}
    s17 --> s19
    s20["Return { kind: string }"]
    s19 -- "Yes" --> s20
    s21(["Return { kind: all(ts.TypeFlags.Object / t…"])
    s19 --> s21
```

- Calls `checker.getNonNullableType(type)`.
- Sets the parts to the whole's types when `whole.isUnion()`, otherwise `[whole]`.
- Helper **`all(flags)`** — Checks whether every item in the parts satisfies `t.flags & flags`.
- Returns a `"unknown"` record if `type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)`.
- Returns a `"function"` record if `whole.getCallSignatures().length`.
- Returns a `"array"` record if the whole is an array type or the whole is a tuple type.
- Returns a `"node"` record if `parts.some((t) => /^(ReactElement|ReactPortal|Element)$/.test((t.aliasSymbol ?? t.symbol)?.name ?? ""))`.
- Returns a `"boolean"` record if `all(ts.TypeFlags.BooleanLike)` and `(parts.some((t) => Boolean(t.flags & ts.TypeFlags.Boolean)) || (parts.some((t) => checker.typeToString(t) …`.
- When `all(ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral)`:
  - Transforms each item of the parts.
  - Helper **`at(option)`** — Calls `new RegExp(`(?<![\\w-])${String(option).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-…`, then returns `found ? found.index : Infinity`.
  - Returns a `"union"` record with `options`.
- Returns a `"number"` record if `all(ts.TypeFlags.NumberLike)`.
- Returns a `"string"` record when `all(ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike)`, otherwise returns `{ kind: all(ts.TypeFlags.Object | ts.TypeFlags.Intersection) ? "object" : "unknown" }`.

*Source: [analyze.ts:400–421](../../../../../packages/vibestack/src/stories/analyze.ts#L400-L421)*

### `body(ts, decl)`

*Takes `ts` (same type as `TS`) and `decl` (`TS.Declaration`).*

- Sets the node to the decl's initializer when the decl is variable declaration, otherwise the decl.
- While the node exists and the node is an expression:
  - Calls `bare(ts, node)`.
  - When the unwrapped is not a call expression:
    - Updates the node to the unwrapped.
    - Exits the loop.
  - Updates the node to `unwrapped.arguments[0]`.
- Returns whether the node exists and `(ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFun…`.

*Source: [analyze.ts:423–434](../../../../../packages/vibestack/src/stories/analyze.ts#L423-L434)*

### `readCitations(ts, file, specDir)`

*Takes `ts` (same type as `TS`), `file` (`TS.SourceFile`), and `specDir` (text); returns function returning list of `{ spec: string; heading: string; }`.*

- Calls `fileCitationSpans(file.fileName, file.text, specDir)`.
- Sets the header to `file.statements[0]?.getStart(file)` (falling back to 0).
- Sets the statement to `ts.findAncestor(decl, ts.isStatement)` (falling back to the decl).
- Sets the citations to `new Map<string, { spec: string; heading: string }>()`.
- Walks through each item in the spans:
  - If `!(start >= header && (start < statement.pos || start >= statement.end))`, updates `Stores ``${spec}\0${heading}`` → `{ spec, heading }` in `citations``.
- Returns `[...citations.values()]`.

*Source: [analyze.ts:438–450](../../../../../packages/vibestack/src/stories/analyze.ts#L438-L450)*

### `genUses(ts, file)`

*Takes `ts` (same type as `TS`) and `file` (`TS.SourceFile`); returns list of text.*

```mermaid
flowchart TD
    s1(["genUses"])
    s2["Set names"]
    s1 --> s2
    s3["For each statement in file.statements"]
    s2 --> s3
    s4["Sorts [...names]"]
    s3 --> s4
```

- Sets the names to `new Set<string>()`.
- Walks through each statement in the file's statements:
  - When the statement is an import declaration or its module specifier is not string literal:
    - When `GEN_MODULE.test(statement.moduleSpecifier.text)`:
      - Sets the clause to its import clause.
      - When the clause exists or `clause.isTypeOnly`:
        - If `clause.name`, adds the clause's name text to the names.
        - Sets the bindings to the clause's named bindings.
        - When the bindings exists:
          - When the bindings is a namespace import:
            - Adds the bindings's name text to the names.
          - Otherwise:
            - Walks through each element in the bindings' elements:
              - If its is type only is missing, adds `element.propertyName?.text ?? element.name.text` to the names.
- Sorts `[...names]`.

*Source: [analyze.ts:452–466](../../../../../packages/vibestack/src/stories/analyze.ts#L452-L466)*

### `jsxChildren(ts, decl, self, specDir, citations)`

*Takes `ts` (same type as `TS`), `decl` (`TS.Declaration`), `self` (text), `specDir` (text), and `citations` (`NonNullable<Found["citations"]>`); returns list of text.*

```mermaid
flowchart TD
    s1(["jsxChildren"])
    s2["Set root"]
    s1 --> s2
    s3{"the root is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set names"]
    s3 --> s5
    s6["Set visit(node)"]
    s5 --> s6
    s7["visit(root)"]
    s6 --> s7
    s8["Sorts [...names]"]
    s7 --> s8
```

- Sets the root to `body(ts, decl)?.body`.
- Returns an empty list if the root is missing.
- Sets the names to `new Set<string>()`.
- Helper **`visit(node)`:**
  - When the node is a jsx opening element or the node is a jsx self closing element:
    - Walks through each attribute in the node's attributes properties:
      - When the attribute is a jsx attribute or `attr.name.getText()` is not "data-story":
        - Sets the input to its initializer.
        - Sets the value to the input's expression when the input exists and the input is a jsx expression, otherwise the input.
        - When the value exists or the value is not string literal like:
          - Walks through each item in `fileCitations("data-story", value.text, specDir)`:
            - If the value's text is `${spec}, "${heading}"` and `!citations.some((c) => c.spec === spec && c.heading === heading)`, appends `spec` and `heading` to the citations.
    - Sets the tag to the node's tag name.
    - Sets the name to the tag's text when the tag is an identifier, otherwise whether the tag is a property access expression and `tag.name.te…`.
    - If `/^[A-Z]/.test(name)` and the name is not "Fragment" and the name is not the self, adds the name to the names.
  - Calls `ts.forEachChild(node, visit)`.
- Calls `visit(root)`.
- Sorts `[...names]`.

*Source: [analyze.ts:468–491](../../../../../packages/vibestack/src/stories/analyze.ts#L468-L491)*

### `variantDefaults(ts, decl)`

*Takes `ts` (same type as `TS`) and `decl` (optional `TS.Node`); returns `Values`.*

Sets the call to `decl && ts.findAncestor(decl, (n): n is TS.CallExpression => ts.isCallExpression(n)…`, then delegates to `record(record(literal(ts, call?.arguments[1])).defaultVariants)`.

*Source: [analyze.ts:493–496](../../../../../packages/vibestack/src/stories/analyze.ts#L493-L496)*

### `STATE`

*Returns `RegExp`.*

Sets the state (`STATE`) to `/^(disabled|loading|error|invalid)$/`.

*Source: [analyze.ts:498](../../../../../packages/vibestack/src/stories/analyze.ts#L498)*

### `analyze(built, abs)`

*Takes `built` (`TS.Program`) and `abs` (text); returns list of `Found`.*

- Calls `tsApi()`.
- Calls `built.getTypeChecker()`.
- Calls `built.getSourceFile(abs)`.
- Sets the module to whether the file exists and `checker.getSymbolAtLocation(file)`.
- Returns an empty list if the file is missing or the module is missing.
- Helper **`own(d)`** — Returns whether `!built.isSourceFileFromExternalLibrary(d.getSourceFile())` and `!built.isSourceFileDefaultLi…`.
- Calls `packageOf(dirname(abs))` (The package a directory belongs to: the nearest `package.json` above it.).
- Calls `componentSpec(pkg.dir)`.
- Sets the gens to `new Map<string, TS.SourceFile | undefined>()`.
- Helper **`genFor(spec)`:**
  - When the gens does not contain the spec:
    - Calls `modelFile(abs, spec, undefined, pkg.dir)` (The generated module of `spec`: in the component's own package, or, for a shared package such as a component library, in the spec's owner, else the root's (SPEC.md, "One spec tree").).
    - Saves the spec in the gens.
  - Looks up the spec in the gens.
- Calls `readCitations(ts, file, specDir)`.
- Calls `genUses(ts, file)`.
- Calls `checker.getExportsOfModule(module).flatMap((exportOf): Found[] => { const symbol = expo…`.
- Calls `basename(abs).replace(/\.tsx?$/, "")`.
- Returns `found.some((c) => c.name === whole) ? found.map((c) => (c.name === whole ? c : { ...c, pa…`.

*Source: [analyze.ts:500–589](../../../../../packages/vibestack/src/stories/analyze.ts#L500-L589)*
