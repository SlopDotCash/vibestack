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

Sets the version (`VERSION`) to 1.

*Source: [generate.ts:12](../../../../../packages/vibestack/src/testing/generate.ts#L12)*

### `posix(file)`

*Takes `file` (`string`); returns `string`.*

Delegates to `file.split(path.sep).join("/")`.

*Source: [generate.ts:21](../../../../../packages/vibestack/src/testing/generate.ts#L21)*

### `isFixture(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `/(?:^|\/)test\/fixtures?\//.test(file)`.

*Source: [generate.ts:22](../../../../../packages/vibestack/src/testing/generate.ts#L22)*

### `nativeImport(url)`

*Takes `url` (`string`); asynchronously returns `Promise<Record<string, unknown>>`.*

- When the native importer is missing:
  - Sets the loader to "data:text/javascript,export default (target) => import(target)".
  - Updates the native importer to `((await import(loader)) as { default: (target: string) => P…`.
- Delegates to `nativeImporter(url)`.

*Source: [generate.ts:30–36](../../../../../packages/vibestack/src/testing/generate.ts#L30-L36)*

### `insideRoot(roots, file)`

*Takes `roots` (`readonly string[]`) and `file` (`string`); returns `boolean`.*

- Walks through each directory in the roots:
  - Calls `path.relative(dir, file)`.
  - Returns true if the direction is not "" and the direction does not start with ".." and `!path.isAbsolute(rel)` and `!/(?:^|[/\\])node_modules(?:[/\\]|$)/.test(rel)`.
- Returns false.

*Source: [generate.ts:38–44](../../../../../packages/vibestack/src/testing/generate.ts#L38-L44)*

### `ensureBustHook()`

Returns if the bust hook registered exists, updates the bust hook registered to true, and calls `registerHooks({ resolve(specifier, context, nextResolve) { const resolved = nextResolve…`.

*Source: [generate.ts:46–64](../../../../../packages/vibestack/src/testing/generate.ts#L46-L64)*

### `resolveTestingSpecifier(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `createRequire(path.join(root, "package.json")).resolve("vibestack/testing")`.
  - Returns "vibestack/testing".
  On failure:
    - Returns nothing (`undefined`).

*Source: [generate.ts:66–73](../../../../../packages/vibestack/src/testing/generate.ts#L66-L73)*

### `specTree(dir)`

The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).

*Takes `dir` (`string`); returns `string | undefined`.*

- For let at = dir; ; at = path.dirname(at):
  - Returns the at if `fs.existsSync(path.join(at, loadConfig(at).spec.dir))`.
  - Returns nothing (`undefined`) if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(at, f)))` or the at is `path.dirname(at)`.

*Source: [generate.ts:79–84](../../../../../packages/vibestack/src/testing/generate.ts#L79-L84)*

### `ownsAdapter(root)`

Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.

*Takes `root` (`string`); returns `(source: string) => boolean`.*

Calls `specTree(root)` (The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).), returns `() => true` if the tree is missing, calls `posix(path.relative(tree, root))`, and returns `(source) => (owner(tree, source) ?? "") === at`.

*Source: [generate.ts:91–96](../../../../../packages/vibestack/src/testing/generate.ts#L91-L96)*

### `generationFingerprint(root, testingPackage, testingEntry, adapters)`

*Takes `root` (`string`), `testingPackage` (`string | undefined`), `testingEntry` (`string`), and `adapters` (`readonly string[]`); returns `{ hash?: string; hasVibe: boolean; }`.*

- Calls `createHash("sha256").update(JSON.stringify([ "gen-tests-v3", VERSION, process.versions.…`.
- Sets the has vibe to false.
- Sets the link found to false.
- Sets the update file to `(abs: string, label: string) => { hash.update(`${label}\0${fileDigest(abs)}\0`); }`.
- Sets the scan files to `(from: string, list: readonly string[]): boolean => { for (const file of list) { if…`.
- Calls `workspacePackages(root)`.
- For each `{ directory: from, name }` in `workspaces`:
  - Calls `readManifest(from)`.
  - If `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies].some((deps) => Object.values(deps ?? {}).some((vers…`, updates the link found to true.
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets the own to name === "..
  - Sets the keep to `(file: string) => /\.(?:[cm]?[jt]sx?|vibex?|json)$/.test(file) && !/(?:^|\/)\.|\.d(…`.
  - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, own ? packageFiles(from, keep) : dependencyFiles(from, keep))`.
  - Calls `path.join(from, "gen")`.
  - When `fs.existsSync(genDir)`:
    - Calls `fs.readdirSync(genDir, { withFileTypes: true }) .filter((e) => e.isFile() && !e.name.en…`.
    - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, top)`.
- When the link found is missing:
  - Calls `packageManager(root)`.
  - If the lock exists, calls `hash.update(`__lock__\0${lockSliceDigest(lock, workspaces.map((w) => w.directory))}\0`)`.
- Returns `{ hash: linkFound ? undefined : hash.digest("hex"), hasVibe }`.

*Source: [generate.ts:98–142](../../../../../packages/vibestack/src/testing/generate.ts#L98-L142)*

### `readCachedResult(out, manifestFile, inputHash)`

*Takes `out` (`string`), `manifestFile` (`string`), and `inputHash` (`string | undefined`); returns `Generated | undefined`.*

- Returns nothing (`undefined`) if the input hash is missing or `!fs.existsSync(manifestFile)`.
- Sets the saved to nothing (`undefined`).
- Tries to updates the saved to `JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Manife…`; if that fails, returns nothing (`undefined`).
- Returns nothing (`undefined`) if the saved's generator is not the version (`VERSION`) or the saved's input hash is not the input hash or the saved's files is missing or `!Array.isArray(saved.skipped)`.
- Returns nothing (`undefined`) if `saved.skipped.some((entry) => entry.export === "*")`.
- Calls `Object.keys(saved.files).sort()`.
- Calls `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`.
- Returns nothing (`undefined`) if the actual's length is not the expected's length or `actual.some((file, index) => file !== expected[index])`.
- Walks through each file in the expected:
  - Calls `fs.statSync(path.join(out, file), { throwIfNoEntry: false })`.
  - Sets the entry to `saved.files[file]`.
  - Returns nothing (`undefined`) if `!stat?.isFile()` or the entry's size is present and the stat's size is not the entry's size.
- Returns `{ written: [], unchanged: expected, removed: [], skipped: saved.skipped }`.

*Source: [generate.ts:144–163](../../../../../packages/vibestack/src/testing/generate.ts#L144-L163)*

### `pruneEmptySubdirs(rootDir, current)`

*Takes `rootDir` (`string`) and `current` (`string`).*

- For let dir = current; dir !== rootDir && dir.starts…; dir = path.dirname(dir):
  - Tries the following:
    - If `fs.readdirSync(dir).length` exceeds 0, exits the loop.
    - Calls `fs.rmdirSync(dir)`.
    On failure:
      - Exits the loop.

*Source: [generate.ts:165–174](../../../../../packages/vibestack/src/testing/generate.ts#L165-L174)*

### `generateTests(packageDir, preGlobbedSources?)`

*Takes `packageDir` (`string`) and optional `preGlobbedSources` (`readonly string[]`); asynchronously returns `Promise<Generated>`.*

- Calls `path.resolve(packageDir)`.
- Calls `path.join(root, OUT)`.
- Calls `path.join(out, "manifest.json")`.
- Sets the glob to `(pattern: string) => fs.globSync(pattern, { cwd: root }).map(posix).filter((file) =…`.
- Sets the sources to `[...preGlobbedSources]` when the pre globbed sources exists, otherwise `glob("src/**/*.{schema,contract}.{ts,v…`.
- Calls `ownsAdapter(root)` (Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.).
- Calls `(() => { const byModule = new Map<string, string>(); for (const file of glob("gen/*.eff…`.
- Calls `adapterFiles.flatMap((file) => { const text = fs.readFileSync(path.join(root, file), "u…`.
- Calls `glob("gen/*.store.ts").filter((file) => { const text = fs.readFileSync(path.join(root, …`.
- When the sources' length is missing and the adapters' length is missing and the store files' length is missing:
  - Sets the result to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
  - When `fs.existsSync(out)`:
    - Walks through each file in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:
      - Calls `path.join(out, file)`.
      - Calls `fs.rmSync(full)`.
      - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      - Appends the file to the result's removed.
    - Sets the empty manifest to ``${JSON.stringify({ generator: VERSION, files: {}, skipped: [] }, null, 2)}\n``.
    - If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not the empty manifest, calls `writeWhole(manifestFile, emptyManifest)`.
  - Returns the result.
- Calls `resolveTestingSpecifier(root)`.
- Calls `path.join(import.meta.dirname, `index${path.extname(import.meta.filename)}`)`.
- Calls `path.join(import.meta.dirname, `plain-properties${path.extname(import.meta.filename)}`)`.
- Sets the owned to `[...adapters.map((adapter) => adapter.file), ...storeFiles]`.
- Sets `{ hash: inputHash, hasVibe }` to `currentCheckMemo() ? generationFingerprint(root, testingPackage, testingEntry, owne…`.
- Calls `readCachedResult(out, manifestFile, inputHash)`.
- Returns the cached if the cached exists.
- Sets the result to `{ written: [], unchanged: [], removed: [], skipped: [] }`.
- Sets the files to whether `new Map<string, ManifestFileEntry>()`.
- Sets the emit to `(file: string, source: string, hash: string, tests: number, lines: (from: From) => …`.
- Reads `type From = (file: string) => string;`.
- Sets the importing to `(from: From, what: string, file: string) => `import ${what} from ${JSON.stringify(f…`.
- Sets the importing testing to `(from: From, what: string) => testingPackage ? `import ${what} from ${JSON.stringif…`.
- When `sources.length`:
  - When the has vibe exists:
    - Sets the register to nothing (`undefined`).
    - Tries to updates the register to `createRequire(path.join(root, "package.json")).resolve("vib…`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND")`.
    - If the register exists, awaits `import(pathToFileURL(register).href)`.
  - Awaits `import("effect")`.
  - Sets the properties module to nothing (`undefined`).
  - Sets the arbitrary of to `(schema: Schema.Schema<unknown>, skip: (reason: string) => void) => { try { Effect.…`.
  - Calls `ensureBustHook()`.
  - Sets the cache bust to ``${inputHash ?? Date.now()}-${++bustSeq}``.
  - Calls `(() => { try { return fs.realpathSync(root); } catch { return root; } })()`.
  - Sets the roots to whether `[root, ...(realRoot` is not `root ? [realRoot] : [])]`.
  - Saves the cache bust in the bust roots.
  - Sets the loaded sources to nothing (`undefined`).
  - Runs with guaranteed cleanup:
    - Updates the loaded sources to `await Promise.all(sources.map(async (source) => { const has…`.
    Always afterwards: removes the cache bust from the bust roots.
  - For each `{ source, hash, module, error…` in `loadedSources`:
    - Sets the skip to `(name: string, reason: string) => void result.skipped.push({ file: source, export: …`.
    - When the module is missing:
      - Calls `skip("*", `the module does not load: ${error instanceof Error ? error.message : String(…`.
      - Skips to the next iteration.
    - Calls `Object.keys(module).sort()`.
    - Sets the test file to ``${source.replace(/\.\w+$/, "")}.test.ts``.
    - Sets the subject to `(from: From) => importing(from, "* as subject", path.join(root, source))`.
    - When `/\.schema\.\w+$/.test(source)`:
      - Calls `names.filter((name) => EffectSchema.isSchema(module[name]) && arbitraryOf(module[name] …`.
      - When the schemas' length is missing:
        - Calls `skip("*", names.some((name) => EffectSchema.isSchema(module[name])) ? "no value can be …`.
      - Otherwise:
        - Calls `emit(testFile, source, hash, schemas.length * 2, (from) => [ `import { describe } from …`.
    - Otherwise:
      - Updates `propertiesModule ??= await import("./properties.ts")`.
      - Sets `{ declared, isContract }` to the properties module.
      - Calls `names.filter((name) => isContract(module[name]))`.
      - Calls `contracts.flatMap((name) => { const properties = Object.entries(declared(module[name] a…`.
      - When the tests' length is missing:
        - Calls `skip("*", contracts.length ? "no contract it exports declares a property" : "the module…`.
      - Otherwise:
        - Calls `emit(testFile, source, hash, tests.length, (from) => [ `import { describe } from "vites…`.
- For each `{ file, schemas }` in `adapters`:
  - Calls `emit(`${file.replace(/\.(?:ts|vibe)$/, "")}.test.ts`, file, fileDigest(path.join(root, …`.
- Walks through each file in the store files:
  - Calls `emit(`${file.replace(/\.ts$/, "")}.test.ts`, file, fileDigest(path.join(root, file)).sl…`.
- When `fs.existsSync(out)`:
  - Walks through each file in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:
    - When `!(files.has(file))`:
      - Calls `path.join(out, file)`.
      - Calls `fs.rmSync(full)`.
      - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      - Appends the file to the result's removed.
- Walks through each list in `[result.written, result.unchanged]`:
  - Calls `list.sort()`.
- Sets the manifest to ``${JSON.stringify({ generator: VERSION, ...(inputHash ? { inputHash } : {}), files:…`.
- If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not the manifest, calls `writeWhole(manifestFile, manifest)`.
- Returns the result.

*Source: [generate.ts:176–342](../../../../../packages/vibestack/src/testing/generate.ts#L176-L342)*

### `main(packageDir?, preGlobbedSources?)`

*Takes optional `packageDir` (`string`) and optional `preGlobbedSources` (`readonly string[]`).*

- Awaits `generateTests(packageDir, preGlobbedSources)`.
- Sets the said to `(s: Skipped) => ` ${s.file}${s.export === "*" ? "" : `, ${s.export}`}: ${s.reason}``.
- Calls `skipped.filter((s) => s.export === "*")`.
- Calls `skipped.filter((s) => s.export !== "*")`.
- Throws an error if `modules.length`.
- Calls `console.log(`generated tests: ${written.length} written, ${unchanged.length} unchanged,…`.
- Walks through each s in the exports:
  - Calls `console.log(said(s))`.

*Source: [generate.ts:344–351](../../../../../packages/vibestack/src/testing/generate.ts#L344-L351)*
