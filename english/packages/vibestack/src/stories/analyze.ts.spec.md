# Module Specification: `analyze.ts`

- **Source:** `packages/vibestack/src/stories/analyze.ts` (TypeScript, rev `61e733ca8c97`)
- **Coverage:** 42 explained · 0 partial · 0 opaque (42 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Prop` | `name: string`, `kind: "boolean" \| "number" \| "string" \| "union" \| "function" \| "node" \| "obje…`, `required: boolean`, `options?: (string \| number \| boolean)[]`, `default?: unknown`, `description?: string` | `analyze.ts:L13-L20` |
| type | `Values` | Record<string, unknown> | `analyze.ts:L21` |
| interface | `Meta` | `file: string`, `args: Values`, `examples: Record<string, Values>`, `states: Record<string, Values>`, `bounds: Values`, `open: boolean`, `schema?: string[]`, `decorator: boolean`, `play: string[]`, `extra: string[]` — *Intent: A `<Component>.meta.ts(x)` as far as it can be read without running it (meta.ts, `ComponentMeta`).* | `analyze.ts:L23-L38` |
| interface | `Manual` | `file: string`, `id?: string`, `title?: string`, `exports: string[]` — *Intent: A hand-written `<Component>.stories.tsx`: its stories replace generated ones of the same name.* | `analyze.ts:L40` |
| interface | `Model` | `spec: string`, `module: string`, `state: string`, `events: string[]`, `file: string`, `prop?: string`, `initial: unknown` | `analyze.ts:L41` |
| export interface | `Found` | `name: string`, `file: string`, `line: number`, `description: string`, `package: string`, `props: Prop[]`, `meta?: Meta`, `manual?: Manual`, `model?: Model`, `unlinked?: string`, `design: string[]`, `inherited: string[]`, `part?: string`, `children?: string[]`, `citations?: { spec: string; heading: string }[]`, `uses?: string[]` | `analyze.ts:L42-L65` |
| export type | `Lookup` | [kind: "file" \| "directory", file: string] \| [kind: "manifest" \| "realpath", file: string, value: string] — *Intent: Builds Programs over a project's components, their metadata and their models. Each reuses what the last one parsed, so a rebuild reads only the files that changed.* | `analyze.ts:L144` |
| interface | `Imports` | `files: string[]`, `lookups: Lookup[]` | `analyze.ts:L145` |

## Behaviors

### `dynamic` (value)

- **Author intent (jsdoc):** A value in a metadata file that only running it would give, such as JSX or a function.
- **Contract (declared/inferred):** Returns `typeof dynamic`

**Execution sequence:**
1. Stores as `dynamic`: Calls `Symbol("dynamic")`.

<details>
<summary>Details & Provenance (`analyze.ts:L11`, status: explained)</summary>

- Raw return type: `typeof dynamic`
- Source span: `packages/vibestack/src/stories/analyze.ts:11-11` (offsets `545..579`, hash `a7929825a283`)

</details>

### `packageOf` (exported function)

- **Author intent (jsdoc):** The package a directory belongs to: the nearest `package.json` above it.
- **Inputs:** `dir: string`, `observe?: (file: string) => void`
- **Contract (declared/inferred):** Returns `{ name: string; dir: string; }`

**Execution sequence:**
1. Stores as `file`: Builds path from `dir` / `"package.json"`.
2. Calls `observe?.(file)`.
3. **If** `existsSync(file)`:
   1. Returns `{ name: JSON.parse(readFileSync(file, "utf8")).name ?? basename(dir), dir }`.
4. Returns `dirname(dir) === dir ? { name: basename(dir), dir } : packageOf(dirname(dir), observe)`.

<details>
<summary>Details & Provenance (`analyze.ts:L68-L73`, status: explained)</summary>

- Raw return type: `{ name: string; dir: string; }`
- Source span: `packages/vibestack/src/stories/analyze.ts:68-73` (offsets `2814..3187`, hash `6436c58517fa`)

</details>

### `componentSpec` (exported function)

- **Inputs:** `own: string`, `observe?: (file: string) => void`
- **Contract (declared/inferred):** Returns `{ root?: string; specDir: string; }`

**Execution sequence:**
1. **Loops (for-of)** over `const dir of ancestors(own)`:
   1. Stores as `manifest`: Builds path from `dir` / `"package.json"`.
   2. Stores as `config`: Builds path from `dir` / `"vibestack.json"`.
   3. **If** `!existsSync(manifest) && !existsSync(config) && !existsSync(join(dir, "spec"))`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L79`).
   4. Calls `observe?.(manifest)`.
   5. Calls `observe?.(config)`.
   6. Sets `specDir` to `loadConfig(dir).spec.dir`.
   7. **If** `existsSync(join(dir, specDir)) || existsSync(config)`:
      1. Returns `{ root: dir, specDir }`.
2. Returns `{ specDir: "spec" }`.

<details>
<summary>Details & Provenance (`analyze.ts:L75-L86`, status: explained)</summary>

- Raw return type: `{ root?: string; specDir: string; }`
- Source span: `packages/vibestack/src/stories/analyze.ts:75-86` (offsets `3189..3758`, hash `29a1fe1fdd44`)

</details>

### `modelFile` (exported function)

- **Author intent (jsdoc):** The generated module of `spec`: in the component's own package, or, for a shared package such as a component library, in the spec's owner, else the root's (SPEC.md, "One spec tree").
- **Inputs:** `abs: string`, `spec: string`, `observe?: (file: string) => void`, `ownDir?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `own` to `ownDir ?? packageOf(dirname(abs)).dir`.
2. Stores as `{ root, specDir }`: Calls `componentSpec(own, observe)`.
3. Mutates state: spec = spec.replace(/^\.\//, "").
4. **If** `!spec.startsWith(specDir + "/") || !spec.endsWith(".md")`:
   1. Returns `undefined`.
5. Sets `name` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: name = specName(spec, specDir) + ".ts".
   **On failure** (`any exception`):
      1. Returns `undefined`.
7. **If** `root`:
   1. Stores as `source`: Builds path from `root` / `spec`.
   2. Calls `observe?.(source)`.
   3. **If** `!statSync(source, { throwIfNoEntry: false })?.isFile() || isExcludedSpecPath(sp…`:
      1. Returns `undefined`.
8. Sets `dir` to `root && owner(root, spec, observe)`.
9. Sets `candidates` to `[join(own, "gen", name), ...(root && dir ? [join(root, dir, "gen", name)] : []), ..…`.
10. Returns result of: Calls `candidates.find((file) => { observe?.(file); return existsSync(file); })`.

<details>
<summary>Details & Provenance (`analyze.ts:L92-L110`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/stories/analyze.ts:92-110` (offsets `3957..4915`, hash `478aaba6736f`)

</details>

### `ancestors` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `dirname(dir) === dir ? [dir] : [dir, ...ancestors(dirname(dir))]`.

<details>
<summary>Details & Provenance (`analyze.ts:L111`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:111-111` (offsets `4916..5028`, hash `c081be0a6c69`)

</details>

### `modelTags` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[...new Set([...text.matchAll(/@model\s+(\S+)/g)].map((m) => m[1]))]`.

<details>
<summary>Details & Provenance (`analyze.ts:L112`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:112-112` (offsets `5029..5141`, hash `85761717becc`)

</details>

### `isComponentSource` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `file.endsWith(".tsx") && !skippedSource.test(file)`.

<details>
<summary>Details & Provenance (`analyze.ts:L115`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/stories/analyze.ts:115-115` (offsets `5242..5344`, hash `67606278f8cf`)

</details>

### `sources` (exported function)

- **Author intent (jsdoc):** The component files the globs name, sorted: never tests, stories, metadata or anything installed.
- **Inputs:** `root: string`, `globs: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `globSync(globs, { cwd: root, exclude: EXCLUDED_DIRS }).map((file) => file.replaceAll("\…`.

<details>
<summary>Details & Provenance (`analyze.ts:L120-L122`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:120-122` (offsets `5602..5842`, hash `f133c429d859`)

</details>

### `compare` (exported function)

- **Author intent (jsdoc):** Plain order of text, the same on every machine.
- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `Number(a > b) - Number(a < b)`.

<details>
<summary>Details & Provenance (`analyze.ts:L125`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/stories/analyze.ts:125-125` (offsets `5899..5978`, hash `dcd5a5a63f2a`)

</details>

### `sibling` (function)

- **Author intent (jsdoc):** Where `<name>.meta.ts(x)` or `<name>.stories.ts(x)` would stand beside a component.
- **Inputs:** `abs: string`, `name: string`, `kind: "meta" | "stories"`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns result of: Calls `["tsx", "ts"].map((ext) => join(dirname(abs), `${name}.${kind}.${ext}`))`.

<details>
<summary>Details & Provenance (`analyze.ts:L128`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:128-128` (offsets `6071..6217`, hash `539a41213f5e`)

</details>

### `beside` (exported function)

- **Author intent (jsdoc):** The files beside a component that change its stories, present or not: metadata, hand-written stories, its model.
- **Inputs:** `abs: string`, `names: string[]`, `sourceText?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `content` to `sourceText ?? (existsSync(abs) ? readFileSync(abs, "utf8") : undefined)`.
2. Sets `models` to `content ? [...new Set(modelTags(content).flatMap((spec) => { const file = modelFile…`.
3. Returns `[...names.flatMap((name) => [...sibling(abs, name, "meta"), ...sibling(abs, name, "storie…`.

<details>
<summary>Details & Provenance (`analyze.ts:L131-L138`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:131-138` (offsets `6339..6795`, hash `eb05b287ab8e`)

</details>

### `programs` (exported function)

- **Inputs:** `root: string`, `configs: Map<string, string | undefined>`, `configLookups: Lookup[]`
- **Contract (declared/inferred):** Returns `(files: string[], reset: boolean, readSource?: (file: string) => string | undefined, valid?: (lookup: Lookup) => boolean) => { program: any; imports: Map<string, Imports>; }`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Sets `rel` to `(file: string) => relative(root, file).replaceAll("\\", "/")`.
3. Sets `fail` to `(problem: TS.Diagnostic) => { throw new Error(ts.flattenDiagnosticMessageText(probl…`.
4. Sets `given` to `ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, { ...ts.sys, o…`.
5. Sets `options` to `{ ...given, jsx: given.jsx ?? ts.JsxEmit.ReactJSX, noEmit: true, skipLibCheck: true…`.
6. Stores as `host`: Calls `ts.createCompilerHost(options, true)`.
7. Sets `parse` to `host.getSourceFile`.
8. Sets `parsed` to `new Map<string, { stamp: string; file: TS.SourceFile | undefined }>()`.
9. Mutates state: host.getSourceFile = (name, ...rest) => { const stat = statSync(name, { bigint: ….
10. Sets `imports` to `new Map<string, Imports>()`.
11. Sets `installed` to `(file: string) => /(^|[\\/])node_modules([\\/]|$)/.test(file)`.
12. Sets `links` to `new Map<string, string | undefined>()`.
13. Stores as `moduleCache`: Calls `ts.createModuleResolutionCache(host.getCurrentDirectory(), host.getCanonicalFileName, o…`.
14. Sets `projectModuleCache` to `new Map<string, { result: TS.ResolvedModuleWithFailedLookupLocations; deps: string[…`.
15. Sets `activeValid` to `undefined`.
16. Sets `activeRead` to `undefined`.
17. Mutates state: host.resolveModuleNameLiterals = (literals, from, redirected, options, source) => { const de….
18. Sets `last` to `undefined`.
19. Mutates state: activeRead = readSource.
20. Mutates state: activeValid = valid.
21. **If** `reset || !valid`:
   1. Calls `links.clear()`.
   2. Calls `projectModuleCache.clear()`.
   3. Mutates state: moduleCache = ts.createModuleResolutionCache(host.getCurrentDirectory(), ….
22. **If** `reset`:
   1. Calls `imports.clear()`.
23. Stores as `metas`: Calls `[...new Set(files.map(dirname))].flatMap((dir) => readdirSync(dir).filter((name) => /\.…`.
24. Stores as `models`: Calls `files.flatMap((file) => beside(file, [], readSource?.(file)).filter((input) => input.en…`.
25. Mutates state: last = ts.createProgram({ rootNames: [...new Set([...files, ...met….
26. Returns `{ program: last, imports }`.

<details>
<summary>Details & Provenance (`analyze.ts:L147-L298`, status: explained)</summary>

- Raw return type: `(files: string[], reset: boolean, readSource?: (file: string) => string | undefined, valid?: (lookup: Lookup) => boolean) => { program: any; imports: Map<string, Imports>; }`
- Source span: `packages/vibestack/src/stories/analyze.ts:147-298` (offsets `7161..14513`, hash `0d3de7cce646`)

</details>

### `key` (function)

- **Inputs:** `ts: typeof TS`, `name: TS.PropertyName`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `ts.isIdentifier(name) || ts.isStringLiteralLike(name) || ts.isNumericLiteral(name) ? name…`.

<details>
<summary>Details & Provenance (`analyze.ts:L300`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/analyze.ts:300-300` (offsets `14515..14678`, hash `ff56dc8b6d66`)

</details>

### `declared` (function)

- **Inputs:** `ts: typeof TS`, `file: TS.SourceFile`, `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `file.statements.flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.decla…`.

<details>
<summary>Details & Provenance (`analyze.ts:L301-L302`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/analyze.ts:301-302` (offsets `14679..14894`, hash `811f236b211e`)

</details>

### `exported` (function)

- **Inputs:** `ts: typeof TS`, `s: TS.Statement`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.Export…`.

<details>
<summary>Details & Provenance (`analyze.ts:L303`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/analyze.ts:303-303` (offsets `14895..15046`, hash `9f398aa0d5ef`)

</details>

### `bare` (function)

- **Inputs:** `ts: typeof TS`, `node: TS.Expression`
- **Contract (declared/inferred):** Returns `TS.Expression`

**Execution sequence:**
1. **Loops (while)** over `ts.isParenthesizedExpression(node) || ts.isAsExpression(nod…`:
   1. Mutates state: node = node.expression.
2. Returns `node`.

<details>
<summary>Details & Provenance (`analyze.ts:L305-L308`, status: explained)</summary>

- Raw return type: `TS.Expression`
- Source span: `packages/vibestack/src/stories/analyze.ts:305-308` (offsets `15048..15293`, hash `cf9d7fc7ded1`)

</details>

### `literal` (function)

- **Inputs:** `ts: typeof TS`, `given: TS.Expression | undefined`, `seen: Set<TS.Node>`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `!given`:
   1. Returns `undefined`.
2. Stores as `node`: Calls `bare(ts, given)`.
3. **If** `seen.has(node)`:
   1. Returns `dynamic`.
4. **If** `ts.isStringLiteralLike(node)`:
   1. Returns `node.text`.
5. **If** `ts.isNumericLiteral(node)`:
   1. Returns result of: Calls `Number(node.text)`.
6. **If** `node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKey…`:
   1. Returns `node.kind === ts.SyntaxKind.TrueKeyword`.
7. **If** `node.kind === ts.SyntaxKind.NullKeyword`:
   1. Returns `null`.
8. **If** `ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken`:
   1. Calls `seen.add(node)`.
   2. Stores as `n`: Calls `literal(ts, node.operand, seen)`.
   3. Mutates state: Removes `node` from `seen`.
   4. Returns `typeof n === "number" ? -n : dynamic`.
9. **If** `ts.isArrayLiteralExpression(node)`:
   1. Calls `seen.add(node)`.
   2. Stores as `items`: Calls `node.elements.map((el) => literal(ts, el, seen))`.
   3. Mutates state: Removes `node` from `seen`.
   4. Returns `items.includes(dynamic) ? dynamic : items`.
10. **If** `ts.isObjectLiteralExpression(node)`:
   1. Calls `seen.add(node)`.
   2. Stores as `result`: Calls `Object.fromEntries( node.properties.flatMap((p): [PropertyKey, unknown][] => { const na…`.
   3. Mutates state: Removes `node` from `seen`.
   4. Returns `result`.
11. **If** `!ts.isIdentifier(node)`:
   1. Returns `dynamic`.
12. Sets `named` to `declared(ts, node.getSourceFile(), node.text)?.initializer`.
13. **If** `!named`:
   1. Returns `node.text === "undefined" ? undefined : dynamic`.
14. Calls `seen.add(node)`.
15. Stores as `resolved`: Calls `literal(ts, named, seen)`.
16. Mutates state: Removes `node` from `seen`.
17. Returns `resolved`.

<details>
<summary>Details & Provenance (`analyze.ts:L310-L348`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/stories/analyze.ts:310-348` (offsets `15295..17036`, hash `56a55197f208`)

</details>

### `record` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Values`

**Execution sequence:**
1. Returns `value && typeof value === "object" && !Array.isArray(value) ? (value as Values) : {}`.

<details>
<summary>Details & Provenance (`analyze.ts:L350`, status: explained)</summary>

- Raw return type: `Values`
- Source span: `packages/vibestack/src/stories/analyze.ts:350-350` (offsets `17038..17168`, hash `a4e92d542695`)

</details>

### `records` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `{ [k: string]: Values; }`

**Execution sequence:**
1. Returns result of: Calls `Object.fromEntries(Object.entries(record(value)).map(([name, v]) => [name, record(v)]))`.

<details>
<summary>Details & Provenance (`analyze.ts:L351`, status: explained)</summary>

- Raw return type: `{ [k: string]: Values; }`
- Source span: `packages/vibestack/src/stories/analyze.ts:351-351` (offsets `17169..17293`, hash `89d709f52c05`)

</details>

### `readMeta` (function)

- **Inputs:** `ts: typeof TS`, `checker: TS.TypeChecker`, `file: TS.SourceFile`
- **Contract (declared/inferred):** Returns `Meta | undefined`

**Execution sequence:**
1. Sets `node` to `declared(ts, file, "meta")?.initializer`.
2. Sets `object` to `node && bare(ts, node)`.
3. **If** `!object || !ts.isObjectLiteralExpression(object)`:
   1. Returns `undefined`.
4. Stores as `meta`: Calls `record(literal(ts, object))`.
5. Stores as `schema`: Calls `object.properties.find((p) => p.name && key(ts, p.name) === "schema")`.
6. Sets `covered` to `schema && checker.getTypeAtLocation(schema).getProperty("Type")`.
7. Returns `{ file: file.fileName, args: record(meta.args), examples: records(meta.examples), states:…`.

<details>
<summary>Details & Provenance (`analyze.ts:L355-L374`, status: explained)</summary>

- Raw return type: `Meta | undefined`
- Source span: `packages/vibestack/src/stories/analyze.ts:355-374` (offsets `17384..18367`, hash `0bfb5b332584`)

</details>

### `readManual` (function)

- **Inputs:** `ts: typeof TS`, `built: TS.Program`, `file: string`
- **Contract (declared/inferred):** Returns `Manual`

**Execution sequence:**
1. Sets `source` to `built.getSourceFile(file) ?? ts.createSourceFile(file, readFileSync(file, "utf8"), …`.
2. Stores as `main`: Calls `record(literal(ts, source.statements.find(ts.isExportAssignment)?.expression))`.
3. Stores as `names`: Calls `source.statements.flatMap((s) => (!exported(ts, s) ? [] : ts.isVariableStatement(s) ? s…`.
4. Returns `{ file, id: typeof main.id === "string" ? main.id : undefined, title: typeof main.title =…`.

<details>
<summary>Details & Provenance (`analyze.ts:L376-L381`, status: explained)</summary>

- Raw return type: `Manual`
- Source span: `packages/vibestack/src/stories/analyze.ts:376-381` (offsets `18369..19054`, hash `974616197953`)

</details>

### `readModel` (function)

- **Inputs:** `ts: typeof TS`, `checker: TS.TypeChecker`, `file: TS.SourceFile`, `spec: string`
- **Contract (declared/inferred):** Returns `{ model: Model; state: TS.Type; } | undefined`

**Execution sequence:**
1. Stores as `namespace`: Calls `checker.getSymbolAtLocation(file)`.
2. **If** `!namespace`:
   1. Returns `void`.
3. Sets `exports` to `new Map(checker.getExportsOfModule(namespace).map((s) => [s.name, s]))`.
4. Stores as `initial`: Calls `exports.get("initial")`.
5. Stores as `event`: Calls `exports.get("Event")`.
6. **If** `!initial`:
   1. Returns `undefined`.
7. Stores as `state`: Calls `checker.getTypeOfSymbol(initial)`.
8. Sets `events` to `event ? checker.getDeclaredTypeOfSymbol(event) : undefined`.
9. Stores as `names`: Calls `(events?.isUnion() ? events.types : events ? [events] : []).flatMap((t) => { const tag …`.
10. Returns `{ model: { spec, module: basename(file.fileName, ".ts"), state: checker.typeToString(stat…`.

<details>
<summary>Details & Provenance (`analyze.ts:L383-L398`, status: explained)</summary>

- Raw return type: `{ model: Model; state: TS.Type; } | undefined`
- Source span: `packages/vibestack/src/stories/analyze.ts:383-398` (offsets `19056..20068`, hash `15dc0bcb6ef4`)

</details>

### `shape` (function)

- **Inputs:** `ts: typeof TS`, `checker: TS.TypeChecker`, `type: TS.Type`, `text: string`
- **Contract (declared/inferred):** Returns `Pick<Prop, "kind" | "options">`

**Execution sequence:**
1. Stores as `whole`: Calls `checker.getNonNullableType(type)`.
2. Sets `parts` to `whole.isUnion() ? whole.types : [whole]`.
3. Sets `all` to `(flags: TS.TypeFlags) => parts.every((t) => t.flags & flags)`.
4. **If** `type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)`:
   1. Returns `{ kind: "unknown" }`.
5. **If** `whole.getCallSignatures().length`:
   1. Returns `{ kind: "function" }`.
6. **If** `checker.isArrayType(whole) || checker.isTupleType(whole)`:
   1. Returns `{ kind: "array" }`.
7. **If** `parts.some((t) => /^(ReactElement|ReactPortal|Element)$/.test((t.aliasSymbol ??…`:
   1. Returns `{ kind: "node" }`.
8. **If** `all(ts.TypeFlags.BooleanLike) && (parts.some((t) => Boolean(t.flags & ts.TypeFl…`:
   1. Returns `{ kind: "boolean" }`.
9. **If** `all(ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.Bool…`:
   1. Stores as `options`: Calls `parts.map((t) => (t.isLiteral() ? (t.value as string | number) : checker.typeToString(t…`.
   2. Sets `at` to `(option: unknown) => { const found = new RegExp(`(?<![\\w-])${String(option).replac…`.
   3. Returns `{ kind: "union", options: options.sort((a, b) => at(a) - at(b) || (typeof a === "number" …`.
10. **If** `all(ts.TypeFlags.NumberLike)`:
   1. Returns `{ kind: "number" }`.
11. **If** `all(ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike)`:
   1. Returns `{ kind: "string" }`.
12. Returns `{ kind: all(ts.TypeFlags.Object | ts.TypeFlags.Intersection) ? "object" : "unknown" }`.

<details>
<summary>Details & Provenance (`analyze.ts:L400-L421`, status: explained)</summary>

- Raw return type: `Pick<Prop, "kind" | "options">`
- Source span: `packages/vibestack/src/stories/analyze.ts:400-421` (offsets `20070..21866`, hash `ff2409d6f51d`)

</details>

### `body` (function)

- **Inputs:** `ts: typeof TS`, `decl: TS.Declaration`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `node` to `ts.isVariableDeclaration(decl) ? decl.initializer : decl`.
2. **Loops (while)** over `node && ts.isExpression(node)`:
   1. Stores as `unwrapped`: Calls `bare(ts, node)`.
   2. **If** `!ts.isCallExpression(unwrapped)`:
      1. Mutates state: node = unwrapped.
      2. **[Opaque expression]** `break;` (`analyze.ts:L429`).
   3. Mutates state: node = unwrapped.arguments[0].
3. Returns `node && (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFun…`.

<details>
<summary>Details & Provenance (`analyze.ts:L423-L434`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/analyze.ts:423-434` (offsets `21868..22429`, hash `1feb946f135f`)

</details>

### `readCitations` (function)

- **Inputs:** `ts: typeof TS`, `file: TS.SourceFile`, `specDir: string`
- **Contract (declared/inferred):** Returns `(decl: TS.Declaration) => { spec: string; heading: string; }[]`

**Execution sequence:**
1. Stores as `spans`: Calls `fileCitationSpans(file.fileName, file.text, specDir)`.
2. Sets `header` to `file.statements[0]?.getStart(file) ?? 0`.
3. Sets `statement` to `ts.findAncestor(decl, ts.isStatement) ?? decl`.
4. Sets `citations` to `new Map<string, { spec: string; heading: string }>()`.
5. **Loops (for-of)** over `const { start, citation: { spec, he… of spans`:
   1. **If** `start >= header && (start < statement.pos || start >= statement.end)`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L445`).
   2. Mutates state: Stores ``${spec}\0${heading}`` → `{ spec, heading }` in `citations`.
6. Returns `[...citations.values()]`.

<details>
<summary>Details & Provenance (`analyze.ts:L438-L450`, status: explained)</summary>

- Raw return type: `(decl: TS.Declaration) => { spec: string; heading: string; }[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:438-450` (offsets `22495..23150`, hash `143a3d3d7bde`)

</details>

### `genUses` (function)

- **Inputs:** `ts: typeof TS`, `file: TS.SourceFile`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `names` to `new Set<string>()`.
2. **Loops (for-of)** over `const statement of file.statements`:
   1. **If** `!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpeci…`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L455`).
   2. **If** `!GEN_MODULE.test(statement.moduleSpecifier.text)`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L456`).
   3. Sets `clause` to `statement.importClause`.
   4. **If** `!clause || clause.isTypeOnly`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L458`).
   5. **If** `clause.name`:
      1. Calls `names.add(clause.name.text)`.
   6. Sets `bindings` to `clause.namedBindings`.
   7. **If** `!bindings`:
      1. **[Opaque expression]** `continue;` (`analyze.ts:L461`).
   8. **If** `ts.isNamespaceImport(bindings)`:
      1. Calls `names.add(bindings.name.text)`.
      **Otherwise:**
         1. **Loops (for-of)** over `const element of bindings.elements`:
            1. **If** `!element.isTypeOnly`:
               1. Calls `names.add(element.propertyName?.text ?? element.name.text)`.
3. Returns result of: Calls `[...names].sort(compare)`.

<details>
<summary>Details & Provenance (`analyze.ts:L452-L466`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:452-466` (offsets `23152..23928`, hash `6ef0620caad2`)

</details>

### `jsxChildren` (function)

- **Inputs:** `ts: typeof TS`, `decl: TS.Declaration`, `self: string`, `specDir: string`, `citations: NonNullable<Found["citations"]>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `root` to `body(ts, decl)?.body`.
2. **If** `!root`:
   1. Returns `[]`.
3. Sets `names` to `new Set<string>()`.
4. Sets `visit` to `(node: TS.Node) => { if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement…`.
5. Calls `visit(root)`.
6. Returns result of: Calls `[...names].sort(compare)`.

<details>
<summary>Details & Provenance (`analyze.ts:L468-L491`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:468-491` (offsets `23930..25241`, hash `8f9d3d242db5`)

</details>

### `variantDefaults` (function)

- **Inputs:** `ts: typeof TS`, `decl: TS.Node | undefined`
- **Contract (declared/inferred):** Returns `Values`

**Execution sequence:**
1. Sets `call` to `decl && ts.findAncestor(decl, (n): n is TS.CallExpression => ts.isCallExpression(n)…`.
2. Returns result of: Calls `record(record(literal(ts, call?.arguments[1])).defaultVariants)`.

<details>
<summary>Details & Provenance (`analyze.ts:L493-L496`, status: explained)</summary>

- Raw return type: `Values`
- Source span: `packages/vibestack/src/stories/analyze.ts:493-496` (offsets `25243..25532`, hash `f5599a642e01`)

</details>

### `STATE` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `STATE` to `/^(disabled|loading|error|invalid)$/`.

<details>
<summary>Details & Provenance (`analyze.ts:L498`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/stories/analyze.ts:498-498` (offsets `25534..25592`, hash `e2b419286e31`)

</details>

### `analyze` (exported function)

- **Inputs:** `built: TS.Program`, `abs: string`
- **Contract (declared/inferred):** Returns `Found[]`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Stores as `checker`: Calls `built.getTypeChecker()`.
3. Stores as `file`: Calls `built.getSourceFile(abs)`.
4. Sets `module` to `file && checker.getSymbolAtLocation(file)`.
5. **If** `!file || !module`:
   1. Returns `[]`.
6. Sets `own` to `(d: TS.Declaration) => !built.isSourceFileFromExternalLibrary(d.getSourceFile()) &&…`.
7. Stores as `pkg`: Calls `packageOf(dirname(abs))`. *(callee intent: The package a directory belongs to: the nearest `package.json` above it.)*
8. Stores as `{ specDir }`: Calls `componentSpec(pkg.dir)`.
9. Sets `gens` to `new Map<string, TS.SourceFile | undefined>()`.
10. Sets `genFor` to `(spec: string) => { if (!gens.has(spec)) { const model = modelFile(abs, spec, undef…`.
11. Stores as `citationsOf`: Calls `readCitations(ts, file, specDir)`.
12. Stores as `uses`: Calls `genUses(ts, file)`.
13. Stores as `found`: Calls `checker.getExportsOfModule(module).flatMap((exportOf): Found[] => { const symbol = expo…`.
14. Stores as `whole`: Calls `basename(abs).replace(/\.tsx?$/, "")`.
15. Returns `found.some((c) => c.name === whole) ? found.map((c) => (c.name === whole ? c : { ...c, pa…`.

<details>
<summary>Details & Provenance (`analyze.ts:L500-L589`, status: explained)</summary>

- Raw return type: `Found[]`
- Source span: `packages/vibestack/src/stories/analyze.ts:500-589` (offsets `25594..31112`, hash `d989d191484a`)

</details>
