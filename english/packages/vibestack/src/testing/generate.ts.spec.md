# Module Specification: `generate.ts`

- **Source:** `packages/vibestack/src/testing/generate.ts` (TypeScript, rev `673190f3f638`)
- **Coverage:** 22 explained · 2 partial · 0 opaque (24 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Skipped` | `file: string`, `export: string`, `reason: string` | `generate.ts:L15` |
| export interface | `Generated` | `written: string[]`, `unchanged: string[]`, `removed: string[]`, `skipped: Skipped[]` | `generate.ts:L16` |
| interface | `ManifestFileEntry` | `source: string`, `hash: string`, `tests: number`, `size?: number` | `generate.ts:L18` |
| interface | `Manifest` | `generator: number`, `inputHash?: string`, `files: Record<string, ManifestFileEntry>`, `skipped: Skipped[]` | `generate.ts:L19` |

## Behaviors

### `VERSION` (exported value)

- **Contract (declared/inferred):** Returns `1`

**Execution sequence:**
1. Sets `VERSION` to `1`.

<details>
<summary>Details & Provenance (`generate.ts:L12`, status: explained)</summary>

- Raw return type: `1`
- Source span: `packages/vibestack/src/testing/generate.ts:12-12` (offsets `591..616`, hash `f619f7b5b32c`)

</details>

### `posix` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `file.split(path.sep).join("/")`.

<details>
<summary>Details & Provenance (`generate.ts:L21`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/generate.ts:21-21` (offsets `1055..1118`, hash `45dd6c0a5588`)

</details>

### `isFixture` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/(?:^|\/)test\/fixtures?\//.test(file)`.

<details>
<summary>Details & Provenance (`generate.ts:L22`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/generate.ts:22-22` (offsets `1119..1194`, hash `19d453a9ce95`)

</details>

### `nativeImport` (function)

- **Inputs:** `url: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Record<string, unknown>>`

**Execution sequence:**
1. **If** `!nativeImporter`:
   1. Sets `loader` to `"data:text/javascript,export default (target) => import(target)"`.
   2. Mutates state: nativeImporter = ((await import(loader)) as { default: (target: string) => P….
2. Returns result of: Calls `nativeImporter(url)`.

<details>
<summary>Details & Provenance (`generate.ts:L30-L36`, status: explained)</summary>

- Raw return type: `Promise<Record<string, unknown>>`
- Source span: `packages/vibestack/src/testing/generate.ts:30-36` (offsets `1424..1770`, hash `2843f76b488e`)

</details>

### `insideRoot` (function)

- **Inputs:** `roots: readonly string[]`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const dir of roots`:
   1. Stores as `rel`: Calls `path.relative(dir, file)`.
   2. **If** `rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel) && !/(?:^|[/\\])no…`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`generate.ts:L38-L44`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/generate.ts:38-44` (offsets `1772..2069`, hash `00011d3d1f94`)

</details>

### `ensureBustHook` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `bustHookRegistered`:
   1. Returns `void`.
2. Mutates state: bustHookRegistered = true.
3. Calls `registerHooks({ resolve(specifier, context, nextResolve) { const resolved = nextResolve…`.

<details>
<summary>Details & Provenance (`generate.ts:L46-L64`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/testing/generate.ts:46-64` (offsets `2071..2879`, hash `9ed0ece4aeaa`)

</details>

### `resolveTestingSpecifier` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `createRequire(path.join(root, "package.json")).resolve("vibestack/testing")`.
   2. Returns `"vibestack/testing"`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`generate.ts:L66-L73`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/generate.ts:66-73` (offsets `2881..3110`, hash `6eae33fa560b`)

</details>

### `specTree` (function)

- **Author intent (jsdoc):** The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let at = dir; ; at = path.dirname(at)`:
   1. **If** `fs.existsSync(path.join(at, loadConfig(at).spec.dir))`:
      1. Returns `at`.
   2. **If** `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(at, f))) ||…`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`generate.ts:L79-L84`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/generate.ts:79-84` (offsets `3337..3648`, hash `f7d237b9b7ce`)

</details>

### `ownsAdapter` (function)

- **Author intent (jsdoc):** Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `(source: string) => boolean`

**Execution sequence:**
1. Stores as `tree`: Calls `specTree(root)`. *(callee intent: The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).)*
2. **If** `!tree`:
   1. Returns `() => true`.
3. Stores as `at`: Calls `posix(path.relative(tree, root))`.
4. Returns `(source) => (owner(tree, source) ?? "") === at`.

<details>
<summary>Details & Provenance (`generate.ts:L91-L96`, status: explained)</summary>

- Raw return type: `(source: string) => boolean`
- Source span: `packages/vibestack/src/testing/generate.ts:91-96` (offsets `3942..4176`, hash `85d4e6ebf9ed`)

</details>

### `generationFingerprint` (function)

- **Inputs:** `root: string`, `testingPackage: string | undefined`, `testingEntry: string`, `adapters: readonly string[]`
- **Contract (declared/inferred):** Returns `{ hash?: string; hasVibe: boolean; }`

**Execution sequence:**
1. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify([ "gen-tests-v3", VERSION, process.versions.…`.
2. Sets `hasVibe` to `false`.
3. Sets `linkFound` to `false`.
4. Sets `updateFile` to `(abs: string, label: string) => { hash.update(`${label}\0${fileDigest(abs)}\0`); }`.
5. Sets `scanFiles` to `(from: string, list: readonly string[]): boolean => { for (const file of list) { if…`.
6. Stores as `workspaces`: Calls `workspacePackages(root)`.
7. **Loops (for-of)** over `const { directory: from, name } of workspaces`:
   1. Stores as `pkg`: Calls `readManifest(from)`.
   2. **If** `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDepen…`:
      1. Mutates state: linkFound = true.
   3. Calls `hash.update(JSON.stringify(name))`.
   4. Sets `own` to `name === "."`.
   5. Sets `keep` to `(file: string) => /\.(?:[cm]?[jt]sx?|vibex?|json)$/.test(file) && !/(?:^|\/)\.|\.d(…`.
   6. **If** `scanFiles(from, own ? packageFiles(from, keep) : dependencyFiles(from, keep))`:
      1. Returns `{ hash: undefined, hasVibe: true }`.
   7. Stores as `genDir`: Calls `path.join(from, "gen")`.
   8. **If** `fs.existsSync(genDir)`:
      1. Stores as `top`: Calls `fs.readdirSync(genDir, { withFileTypes: true }) .filter((e) => e.isFile() && !e.name.en…`.
      2. **If** `scanFiles(from, top)`:
         1. Returns `{ hash: undefined, hasVibe: true }`.
8. **If** `!linkFound`:
   1. Stores as `{ lock }`: Calls `packageManager(root)`.
   2. **If** `lock`:
      1. Calls `hash.update(`__lock__\0${lockSliceDigest(lock, workspaces.map((w) => w.directory))}\0`)`.
9. Returns `{ hash: linkFound ? undefined : hash.digest("hex"), hasVibe }`.

<details>
<summary>Details & Provenance (`generate.ts:L98-L142`, status: explained)</summary>

- Raw return type: `{ hash?: string; hasVibe: boolean; }`
- Source span: `packages/vibestack/src/testing/generate.ts:98-142` (offsets `4178..6487`, hash `17cd904a4ae4`)

</details>

### `readCachedResult` (function)

- **Inputs:** `out: string`, `manifestFile: string`, `inputHash: string | undefined`
- **Contract (declared/inferred):** Returns `Generated | undefined`

**Execution sequence:**
1. **If** `!inputHash || !fs.existsSync(manifestFile)`:
   1. Returns `undefined`.
2. Sets `saved` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: saved = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Manife….
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. **If** `saved.generator !== VERSION || saved.inputHash !== inputHash || !saved.files ||…`:
   1. Returns `undefined`.
5. **If** `saved.skipped.some((entry) => entry.export === "*")`:
   1. Returns `undefined`.
6. Stores as `expected`: Calls `Object.keys(saved.files).sort()`.
7. Stores as `actual`: Calls `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`.
8. **If** `actual.length !== expected.length || actual.some((file, index) => file !== expe…`:
   1. Returns `undefined`.
9. **Loops (for-of)** over `const file of expected`:
   1. Stores as `stat`: Calls `fs.statSync(path.join(out, file), { throwIfNoEntry: false })`.
   2. Sets `entry` to `saved.files[file]`.
   3. **If** `!stat?.isFile() || (entry.size !== undefined && stat.size !== entry.size)`:
      1. Returns `undefined`.
10. Returns `{ written: [], unchanged: expected, removed: [], skipped: saved.skipped }`.

<details>
<summary>Details & Provenance (`generate.ts:L144-L163`, status: explained)</summary>

- Raw return type: `Generated | undefined`
- Source span: `packages/vibestack/src/testing/generate.ts:144-163` (offsets `6489..7616`, hash `de40698e9ea4`)

</details>

### `pruneEmptySubdirs` (function)

- **Inputs:** `rootDir: string`, `current: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for)** over `let dir = current; dir !== rootDir && dir.starts…; dir = path.dirname(dir)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `fs.readdirSync(dir).length > 0`:
         1. **[Opaque expression]** `break;` (`generate.ts:L168`).
      2. Calls `fs.rmdirSync(dir)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `break;` (`generate.ts:L171`).

<details>
<summary>Details & Provenance (`generate.ts:L165-L174`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/testing/generate.ts:165-174` (offsets `7618..7911`, hash `847efaf2a21b`)

</details>

### `generateTests` (exported function)

- **Inputs:** `packageDir: string`, `preGlobbedSources?: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Generated>`

**Execution sequence:**
1. Stores as `root`: Calls `path.resolve(packageDir)`.
2. Stores as `out`: Calls `path.join(root, OUT)`.
3. Stores as `manifestFile`: Calls `path.join(out, "manifest.json")`.
4. Sets `glob` to `(pattern: string) => fs.globSync(pattern, { cwd: root }).map(posix).filter((file) =…`.
5. Sets `sources` to `preGlobbedSources ? [...preGlobbedSources] : glob("src/**/*.{schema,contract}.{ts,v…`.
6. Stores as `owns`: Calls `ownsAdapter(root)`. *(callee intent: Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.)*
7. Stores as `adapterFiles`: Calls `(() => { const byModule = new Map<string, string>(); for (const file of glob("gen/*.eff…`.
8. Stores as `adapters`: Calls `adapterFiles.flatMap((file) => { const text = fs.readFileSync(path.join(root, file), "u…`.
9. Stores as `storeFiles`: Calls `glob("gen/*.store.ts").filter((file) => { const text = fs.readFileSync(path.join(root, …`.
10. **If** `!sources.length && !adapters.length && !storeFiles.length`:
   1. Sets `result` to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
   2. **If** `fs.existsSync(out)`:
      1. **Loops (for-of)** over `const file of fs.globSync("**/*.test.ts", { cwd: out }).map(pos…`:
         1. Stores as `full`: Calls `path.join(out, file)`.
         2. Calls `fs.rmSync(full)`.
         3. Calls `pruneEmptySubdirs(out, path.dirname(full))`.
         4. Calls `result.removed.push(file)`.
      2. Sets `emptyManifest` to ``${JSON.stringify({ generator: VERSION, files: {}, skipped: [] }, null, 2)}\n``.
      3. **If** `!fs.existsSync(manifestFile) || fs.readFileSync(manifestFile, "utf8") !== empty…`:
         1. Calls `writeWhole(manifestFile, emptyManifest)`.
   3. Returns `result`.
11. Stores as `testingPackage`: Calls `resolveTestingSpecifier(root)`.
12. Stores as `testingEntry`: Calls `path.join(import.meta.dirname, `index${path.extname(import.meta.filename)}`)`.
13. Stores as `plainPropertiesEntry`: Calls `path.join(import.meta.dirname, `plain-properties${path.extname(import.meta.filename)}`)`.
14. Sets `owned` to `[...adapters.map((adapter) => adapter.file), ...storeFiles]`.
15. Sets `{ hash: inputHash, hasVibe }` to `currentCheckMemo() ? generationFingerprint(root, testingPackage, testingEntry, owne…`.
16. Stores as `cached`: Calls `readCachedResult(out, manifestFile, inputHash)`.
17. **If** `cached`:
   1. Returns `cached`.
18. Sets `result` to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
19. Sets `files` to `new Map<string, ManifestFileEntry>()`.
20. Sets `emit` to `(file: string, source: string, hash: string, tests: number, lines: (from: From) => …`.
21. **[Opaque expression]** `type From = (file: string) => string;` (`generate.ts:L240`).
22. Sets `importing` to `(from: From, what: string, file: string) => `import ${what} from ${JSON.stringify(f…`.
23. Sets `importingTesting` to `(from: From, what: string) => testingPackage ? `import ${what} from ${JSON.stringif…`.
24. **If** `sources.length`:
   1. **If** `hasVibe`:
      1. Sets `register` to `undefined`.
      2. **Runs protected scope** with failure handling:
         1. Mutates state: register = createRequire(path.join(root, "package.json")).resolve("vib….
         **On failure** (`error (error)`):
            1. **If** `!(error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND…`:
               1. **Throws** `error`.
      3. **If** `register`:
         1. Awaits `import(pathToFileURL(register).href)`.
   2. Stores as `{ Arbitrary, Effect, Schema: EffectSche…`: Awaits `import("effect")`.
   3. Sets `propertiesModule` to `undefined`.
   4. Sets `arbitraryOf` to `(schema: Schema.Schema<unknown>, skip: (reason: string) => void) => { try { Effect.…`.
   5. Calls `ensureBustHook()`.
   6. Sets `cacheBust` to ``${inputHash ?? Date.now()}-${++bustSeq}``.
   7. Stores as `realRoot`: Calls `(() => { try { return fs.realpathSync(root); } catch { return root; } })()`.
   8. Sets `roots` to `[root, ...(realRoot !== root ? [realRoot] : [])]`.
   9. Mutates state: Stores `cacheBust` → `roots` in `bustRoots`.
   10. Sets `loadedSources` to `undefined`.
   11. **Ensures cleanup afterwards** around:
      1. Mutates state: loadedSources = await Promise.all(sources.map(async (source) => { const has….
      **Always afterwards (finally):**
         1. Mutates state: Removes `cacheBust` from `bustRoots`.
   12. **Loops (for-of)** over `const { source, hash, module, error… of loadedSources`:
      1. Sets `skip` to `(name: string, reason: string) => void result.skipped.push({ file: source, export: …`.
      2. **If** `!module`:
         1. Calls `skip("*", `the module does not load: ${error instanceof Error ? error.message : String(…`.
         2. **[Opaque expression]** `continue;` (`generate.ts:L290`).
      3. Stores as `names`: Calls `Object.keys(module).sort()`.
      4. Sets `testFile` to ``${source.replace(/\.\w+$/, "")}.test.ts``.
      5. Sets `subject` to `(from: From) => importing(from, "* as subject", path.join(root, source))`.
      6. **If** `/\.schema\.\w+$/.test(source)`:
         1. Stores as `schemas`: Calls `names.filter((name) => EffectSchema.isSchema(module[name]) && arbitraryOf(module[name] …`.
         2. **If** `!schemas.length`:
            1. Calls `skip("*", names.some((name) => EffectSchema.isSchema(module[name])) ? "no value can be …`.
            **Otherwise:**
               1. Calls `emit(testFile, source, hash, schemas.length * 2, (from) => [ `import { describe } from …`.
         **Otherwise:**
            1. Mutates state: propertiesModule ??= await import("./properties.ts").
            2. Sets `{ declared, isContract }` to `propertiesModule`.
            3. Stores as `contracts`: Calls `names.filter((name) => isContract(module[name]))`.
            4. Stores as `tests`: Calls `contracts.flatMap((name) => { const properties = Object.entries(declared(module[name] a…`.
            5. **If** `!tests.length`:
               1. Calls `skip("*", contracts.length ? "no contract it exports declares a property" : "the module…`.
               **Otherwise:**
                  1. Calls `emit(testFile, source, hash, tests.length, (from) => [ `import { describe } from "vites…`.
25. **Loops (for-of)** over `const { file, schemas } of adapters`:
   1. Calls `emit(`${file.replace(/\.(?:ts|vibe)$/, "")}.test.ts`, file, fileDigest(path.join(root, …`.
26. **Loops (for-of)** over `const file of storeFiles`:
   1. Calls `emit(`${file.replace(/\.ts$/, "")}.test.ts`, file, fileDigest(path.join(root, file)).sl…`.
27. **If** `fs.existsSync(out)`:
   1. **Loops (for-of)** over `const file of fs.globSync("**/*.test.ts", { cwd: out }).map(pos…`:
      1. **If** `files.has(file)`:
         1. **[Opaque expression]** `continue;` (`generate.ts:L332`).
      2. Stores as `full`: Calls `path.join(out, file)`.
      3. Calls `fs.rmSync(full)`.
      4. Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      5. Calls `result.removed.push(file)`.
28. **Loops (for-of)** over `const list of [result.written, result.unchanged]`:
   1. Calls `list.sort()`.
29. Sets `manifest` to ``${JSON.stringify({ generator: VERSION, ...(inputHash ? { inputHash } : {}), files:…`.
30. **If** `!fs.existsSync(manifestFile) || fs.readFileSync(manifestFile, "utf8") !== manif…`:
   1. Calls `writeWhole(manifestFile, manifest)`.
31. Returns `result`.

<details>
<summary>Details & Provenance (`generate.ts:L176-L342`, status: partial)</summary>

- Raw return type: `Promise<Generated>`
- Source span: `packages/vibestack/src/testing/generate.ts:176-342` (offsets `7913..18517`, hash `61a6bf761bda`)

</details>

### `main` (exported function)

- **Inputs:** `packageDir: string`, `preGlobbedSources?: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `{ written, unchanged, removed, skipped }`: Awaits `generateTests(packageDir, preGlobbedSources)`.
2. Sets `said` to `(s: Skipped) => ` ${s.file}${s.export === "*" ? "" : `, ${s.export}`}: ${s.reason}``.
3. Stores as `modules`: Calls `skipped.filter((s) => s.export === "*")`.
4. Stores as `exports`: Calls `skipped.filter((s) => s.export !== "*")`.
5. **If** `modules.length`:
   1. **Throws** `new Error(`generated tests: ${modules.length} ${modules.length === 1 ? "module …`.
6. Calls `console.log(`generated tests: ${written.length} written, ${unchanged.length} unchanged,…`.
7. **Loops (for-of)** over `const s of exports`:
   1. Calls `console.log(said(s))`.

<details>
<summary>Details & Provenance (`generate.ts:L344-L351`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/testing/generate.ts:344-351` (offsets `18519..19405`, hash `8e3453de5ce2`)

</details>
