# generate.ts

*Source: [packages/vibestack/src/testing/generate.ts](../../../../../packages/vibestack/src/testing/generate.ts) · TypeScript · rev `673190f3f638`*

## Types & Contracts

- **`Skipped`** *(interface)* — `file: string`, `export: string`, `reason: string` · [generate.ts:15](../../../../../packages/vibestack/src/testing/generate.ts#L15)
- **`Generated`** *(interface)* — `written: string[]`, `unchanged: string[]`, `removed: string[]`, `skipped: Skipped[]` · [generate.ts:16](../../../../../packages/vibestack/src/testing/generate.ts#L16)
- **`ManifestFileEntry`** *(interface)* — `source: string`, `hash: string`, `tests: number`, `size?: number` · [generate.ts:18](../../../../../packages/vibestack/src/testing/generate.ts#L18)
- **`Manifest`** *(interface)* — `generator: number`, `inputHash?: string`, `files: Record<string, ManifestFileEntry>`, `skipped: Skipped[]` · [generate.ts:19](../../../../../packages/vibestack/src/testing/generate.ts#L19)

## Behavior

### `VERSION`

*Returns `1`.*

Sets `VERSION` to `1`.

*Source: [generate.ts:12](../../../../../packages/vibestack/src/testing/generate.ts#L12)*

### `posix(file)`

*Takes `file` (`string`); returns `string`.*

Returns the result of `file.split(path.sep).join("/")`.

*Source: [generate.ts:21](../../../../../packages/vibestack/src/testing/generate.ts#L21)*

### `isFixture(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `/(?:^|\/)test\/fixtures?\//.test(file)`.

*Source: [generate.ts:22](../../../../../packages/vibestack/src/testing/generate.ts#L22)*

### `nativeImport(url)`

*Takes `url` (`string`); asynchronously returns `Promise<Record<string, unknown>>`.*

- **If** `nativeImporter` is missing or false:
  - Sets `loader` to `"data:text/javascript,export default (target) => import(target)"`.
  - Updates `nativeImporter = ((await import(loader)) as { default: (target: string) => P…`.
- Returns the result of `nativeImporter(url)`.

*Source: [generate.ts:30–36](../../../../../packages/vibestack/src/testing/generate.ts#L30-L36)*

### `insideRoot(roots, file)`

*Takes `roots` (`readonly string[]`) and `file` (`string`); returns `boolean`.*

- **For each `dir` in `roots`:**
  - Calls `path.relative(dir, file)` (as `rel`).
  - Returns `true` if `rel` is not "" and `rel` does not start with `".."` and `!path.isAbsolute(rel)` and `!/(?:^|[/\\])node_modules(?:[/\\]|$)/.test(rel)`.
- Returns `false`.

*Source: [generate.ts:38–44](../../../../../packages/vibestack/src/testing/generate.ts#L38-L44)*

### `ensureBustHook()`

Returns if `bustHookRegistered`, updates `bustHookRegistered = true`, and calls `registerHooks({ resolve(specifier, context, nextResolve) { const resolved = nextResolve…`.

*Source: [generate.ts:46–64](../../../../../packages/vibestack/src/testing/generate.ts#L46-L64)*

### `resolveTestingSpecifier(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Calls `createRequire(path.join(root, "package.json")).resolve("vibestack/testing")`.
  - Returns `"vibestack/testing"`.
  **On failure:**
    - Returns `undefined`.

*Source: [generate.ts:66–73](../../../../../packages/vibestack/src/testing/generate.ts#L66-L73)*

### `specTree(dir)`

The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).

*Takes `dir` (`string`); returns `string | undefined`.*

- **For let at = dir; ; at = path.dirname(at):**
  - Returns `at` if `fs.existsSync(path.join(at, loadConfig(at).spec.dir))`.
  - Returns `undefined` if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(at, f)))` or `at` is `path.dirname(at)`.

*Source: [generate.ts:79–84](../../../../../packages/vibestack/src/testing/generate.ts#L79-L84)*

### `ownsAdapter(root)`

Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.

*Takes `root` (`string`); returns `(source: string) => boolean`.*

Calls `specTree(root)` — The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`). (as `tree`), returns `() => true` if `tree` is missing or false, calls `posix(path.relative(tree, root))` (as `at`), and returns `(source) => (owner(tree, source) ?? "") === at`.

*Source: [generate.ts:91–96](../../../../../packages/vibestack/src/testing/generate.ts#L91-L96)*

### `generationFingerprint(root, testingPackage, testingEntry, adapters)`

*Takes `root` (`string`), `testingPackage` (`string | undefined`), `testingEntry` (`string`), and `adapters` (`readonly string[]`); returns `{ hash?: string; hasVibe: boolean; }`.*

- Calls `createHash("sha256").update(JSON.stringify([ "gen-tests-v3", VERSION, process.versions.…` (as `hash`).
- Sets `hasVibe` to `false`.
- Sets `linkFound` to `false`.
- Sets `updateFile` to `(abs: string, label: string) => { hash.update(`${label}\0${fileDigest(abs)}\0`); }`.
- Sets `scanFiles` to `(from: string, list: readonly string[]): boolean => { for (const file of list) { if…`.
- Calls `workspacePackages(root)` (as `workspaces`).
- **For each `{ directory: from, name }` in `workspaces`:**
  - Calls `readManifest(from)` (as `pkg`).
  - If `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies].some((deps) => Object.values(deps ?? {}).some((vers…`, updates `linkFound = true`.
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets `own` to `name === "."`.
  - Sets `keep` to `(file: string) => /\.(?:[cm]?[jt]sx?|vibex?|json)$/.test(file) && !/(?:^|\/)\.|\.d(…`.
  - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, own ? packageFiles(from, keep) : dependencyFiles(from, keep))`.
  - Calls `path.join(from, "gen")` (as `genDir`).
  - **If** `fs.existsSync(genDir)`:
    - Calls `fs.readdirSync(genDir, { withFileTypes: true }) .filter((e) => e.isFile() && !e.name.en…` (as `top`).
    - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, top)`.
- **If** `linkFound` is missing or false:
  - Calls `packageManager(root)` (as `{ lock }`).
  - If `lock`, calls `hash.update(`__lock__\0${lockSliceDigest(lock, workspaces.map((w) => w.directory))}\0`)`.
- Returns `{ hash: linkFound ? undefined : hash.digest("hex"), hasVibe }`.

*Source: [generate.ts:98–142](../../../../../packages/vibestack/src/testing/generate.ts#L98-L142)*

### `readCachedResult(out, manifestFile, inputHash)`

*Takes `out` (`string`), `manifestFile` (`string`), and `inputHash` (`string | undefined`); returns `Generated | undefined`.*

- Returns `undefined` if `inputHash` is missing or false or `!fs.existsSync(manifestFile)`.
- Sets `saved` to `undefined`.
- Tries to updates `saved = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Manife…`; if that fails, returns `undefined`.
- Returns `undefined` if `saved.generator` is not `VERSION` or `saved.inputHash` is not `inputHash` or `saved.files` is missing or false or `!Array.isArray(saved.skipped)`.
- Returns `undefined` if `saved.skipped.some((entry) => entry.export === "*")`.
- Calls `Object.keys(saved.files).sort()` (as `expected`).
- Calls `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()` (as `actual`).
- Returns `undefined` if `actual.length` is not `expected.length` or `actual.some((file, index) => file !== expected[index])`.
- **For each `file` in `expected`:**
  - Calls `fs.statSync(path.join(out, file), { throwIfNoEntry: false })` (as `stat`).
  - Sets `entry` to `saved.files[file]`.
  - Returns `undefined` if `!stat?.isFile()` or `entry.size` is present and `stat.size` is not `entry.size`.
- Returns `{ written: [], unchanged: expected, removed: [], skipped: saved.skipped }`.

*Source: [generate.ts:144–163](../../../../../packages/vibestack/src/testing/generate.ts#L144-L163)*

### `pruneEmptySubdirs(rootDir, current)`

*Takes `rootDir` (`string`) and `current` (`string`).*

- **For let dir = current; dir !== rootDir && dir.starts…; dir = path.dirname(dir):**
  - **Tries the following:**
    - If `fs.readdirSync(dir).length` exceeds `0`, exits the loop.
    - Calls `fs.rmdirSync(dir)`.
    **On failure:**
      - Exits the loop.

*Source: [generate.ts:165–174](../../../../../packages/vibestack/src/testing/generate.ts#L165-L174)*

### `generateTests(packageDir, preGlobbedSources?)`

*Takes `packageDir` (`string`) and optional `preGlobbedSources` (`readonly string[]`); asynchronously returns `Promise<Generated>`.*

- Calls `path.resolve(packageDir)` (as `root`).
- Calls `path.join(root, OUT)` (as `out`).
- Calls `path.join(out, "manifest.json")` (as `manifestFile`).
- Sets `glob` to `(pattern: string) => fs.globSync(pattern, { cwd: root }).map(posix).filter((file) =…`.
- Sets `sources` to `[...preGlobbedSources]` when `preGlobbedSources`, otherwise `glob("src/**/*.{schema,contract}.{ts,v…`.
- Calls `ownsAdapter(root)` — Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test. (as `owns`).
- Calls `(() => { const byModule = new Map<string, string>(); for (const file of glob("gen/*.eff…` (as `adapterFiles`).
- Calls `adapterFiles.flatMap((file) => { const text = fs.readFileSync(path.join(root, file), "u…` (as `adapters`).
- Calls `glob("gen/*.store.ts").filter((file) => { const text = fs.readFileSync(path.join(root, …` (as `storeFiles`).
- **If** `sources.length` is missing or false and `adapters.length` is missing or false and `storeFiles.length` is missing or false:
  - Sets `result` to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
  - **If** `fs.existsSync(out)`:
    - **For each `file` in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:**
      - Calls `path.join(out, file)` (as `full`).
      - Calls `fs.rmSync(full)`.
      - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      - Appends `file` to `result.removed`.
    - Sets `emptyManifest` to ``${JSON.stringify({ generator: VERSION, files: {}, skipped: [] }, null, 2)}\n``.
    - If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not `emptyManifest`, calls `writeWhole(manifestFile, emptyManifest)`.
  - Returns `result`.
- Calls `resolveTestingSpecifier(root)` (as `testingPackage`).
- Calls `path.join(import.meta.dirname, `index${path.extname(import.meta.filename)}`)` (as `testingEntry`).
- Calls `path.join(import.meta.dirname, `plain-properties${path.extname(import.meta.filename)}`)` (as `plainPropertiesEntry`).
- Sets `owned` to `[...adapters.map((adapter) => adapter.file), ...storeFiles]`.
- Sets `{ hash: inputHash, hasVibe }` to `currentCheckMemo() ? generationFingerprint(root, testingPackage, testingEntry, owne…`.
- Calls `readCachedResult(out, manifestFile, inputHash)` (as `cached`).
- Returns `cached` if `cached`.
- Sets `result` to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
- Sets `files` to `new Map<string, ManifestFileEntry>()`.
- Sets `emit` to `(file: string, source: string, hash: string, tests: number, lines: (from: From) => …`.
- Reads `type From = (file: string) => string;`.
- Sets `importing` to `(from: From, what: string, file: string) => `import ${what} from ${JSON.stringify(f…`.
- Sets `importingTesting` to `(from: From, what: string) => testingPackage ? `import ${what} from ${JSON.stringif…`.
- **If** `sources.length`:
  - **If** `hasVibe`:
    - Sets `register` to `undefined`.
    - Tries to updates `register = createRequire(path.join(root, "package.json")).resolve("vib…`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND")`.
    - If `register`, awaits `import(pathToFileURL(register).href)`.
  - Awaits `import("effect")` (as `{ Arbitrary, Effect, Schema: EffectSche…`).
  - Sets `propertiesModule` to `undefined`.
  - Sets `arbitraryOf` to `(schema: Schema.Schema<unknown>, skip: (reason: string) => void) => { try { Effect.…`.
  - Calls `ensureBustHook()`.
  - Sets `cacheBust` to ``${inputHash ?? Date.now()}-${++bustSeq}``.
  - Calls `(() => { try { return fs.realpathSync(root); } catch { return root; } })()` (as `realRoot`).
  - Sets `roots` to `[root, ...(realRoot !== root ? [realRoot] : [])]`.
  - Saves `cacheBust` in `bustRoots`.
  - Sets `loadedSources` to `undefined`.
  - **Runs with guaranteed cleanup:**
    - Updates `loadedSources = await Promise.all(sources.map(async (source) => { const has…`.
    **Always afterwards:** removes `cacheBust` from `bustRoots`.
  - **For each `{ source, hash, module, error…` in `loadedSources`:**
    - Sets `skip` to `(name: string, reason: string) => void result.skipped.push({ file: source, export: …`.
    - **If** `module` is missing or false:
      - Calls `skip("*", `the module does not load: ${error instanceof Error ? error.message : String(…`.
      - Skips to the next iteration.
    - Calls `Object.keys(module).sort()` (as `names`).
    - Sets `testFile` to ``${source.replace(/\.\w+$/, "")}.test.ts``.
    - Sets `subject` to `(from: From) => importing(from, "* as subject", path.join(root, source))`.
    - **If** `/\.schema\.\w+$/.test(source)`:
      - Calls `names.filter((name) => EffectSchema.isSchema(module[name]) && arbitraryOf(module[name] …` (as `schemas`).
      - **If** `schemas.length` is missing or false:
        - Calls `skip("*", names.some((name) => EffectSchema.isSchema(module[name])) ? "no value can be …`.
      - **Otherwise:**
        - Calls `emit(testFile, source, hash, schemas.length * 2, (from) => [ `import { describe } from …`.
    - **Otherwise:**
      - Updates `propertiesModule ??= await import("./properties.ts")`.
      - Sets `{ declared, isContract }` to `propertiesModule`.
      - Calls `names.filter((name) => isContract(module[name]))` (as `contracts`).
      - Calls `contracts.flatMap((name) => { const properties = Object.entries(declared(module[name] a…` (as `tests`).
      - **If** `tests.length` is missing or false:
        - Calls `skip("*", contracts.length ? "no contract it exports declares a property" : "the module…`.
      - **Otherwise:**
        - Calls `emit(testFile, source, hash, tests.length, (from) => [ `import { describe } from "vites…`.
- **For each `{ file, schemas }` in `adapters`:**
  - Calls `emit(`${file.replace(/\.(?:ts|vibe)$/, "")}.test.ts`, file, fileDigest(path.join(root, …`.
- **For each `file` in `storeFiles`:**
  - Calls `emit(`${file.replace(/\.ts$/, "")}.test.ts`, file, fileDigest(path.join(root, file)).sl…`.
- **If** `fs.existsSync(out)`:
  - **For each `file` in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:**
    - If `files` already contains `file`, skips to the next iteration.
    - Calls `path.join(out, file)` (as `full`).
    - Calls `fs.rmSync(full)`.
    - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
    - Appends `file` to `result.removed`.
- **For each `list` in `[result.written, result.unchanged]`:**
  - Calls `list.sort()`.
- Sets `manifest` to ``${JSON.stringify({ generator: VERSION, ...(inputHash ? { inputHash } : {}), files:…`.
- If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not `manifest`, calls `writeWhole(manifestFile, manifest)`.
- Returns `result`.

*Source: [generate.ts:176–342](../../../../../packages/vibestack/src/testing/generate.ts#L176-L342)*

### `main(packageDir?, preGlobbedSources?)`

*Takes optional `packageDir` (`string`) and optional `preGlobbedSources` (`readonly string[]`).*

- Awaits `generateTests(packageDir, preGlobbedSources)` (as `{ written, unchanged, removed, skipped }`).
- Sets `said` to `(s: Skipped) => ` ${s.file}${s.export === "*" ? "" : `, ${s.export}`}: ${s.reason}``.
- Calls `skipped.filter((s) => s.export === "*")` (as `modules`).
- Calls `skipped.filter((s) => s.export !== "*")` (as `exports`).
- Throws `Error` if `modules.length`.
- Calls `console.log(`generated tests: ${written.length} written, ${unchanged.length} unchanged,…`.
- **For each `s` in `exports`:**
  - Calls `console.log(said(s))`.

*Source: [generate.ts:344–351](../../../../../packages/vibestack/src/testing/generate.ts#L344-L351)*
