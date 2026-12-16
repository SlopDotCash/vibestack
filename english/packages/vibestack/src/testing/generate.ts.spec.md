# generate.ts

*Source: [packages/vibestack/src/testing/generate.ts](../../../../../packages/vibestack/src/testing/generate.ts) · TypeScript · rev `673190f3f638`*

## Overview

```mermaid
flowchart LR
    ownsAdapter["ownsAdapter"]
    specTree["specTree"]
    posix["posix"]
    generationFingerprint["generationFingerprint"]
    VERSION["VERSION"]
    readCachedResult["readCachedResult"]
    generateTests["generateTests"]
    isFixture["isFixture"]
    pruneEmptySubdirs["pruneEmptySubdirs"]
    resolveTestingSpecifier["resolveTestingSpecifier"]
    Generated["Generated"]
    ensureBustHook["ensureBustHook"]
    main["main"]
    ownsAdapter --> specTree
    ownsAdapter --> posix
    generationFingerprint --> VERSION
    readCachedResult --> posix
    generateTests --> posix
    generateTests --> isFixture
    generateTests --> ownsAdapter
    generateTests --> pruneEmptySubdirs
    generateTests --> resolveTestingSpecifier
    generateTests --> readCachedResult
    generateTests --> Generated
    generateTests --> VERSION
    generateTests --> ensureBustHook
    main --> generateTests
```

## Data Shapes & Contracts

### `Skipped` *(Data Shape)* · [generate.ts:15](../../../../../packages/vibestack/src/testing/generate.ts#L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **export** | text | required |
| **reason** | text | required |

### `Generated` *(Data Shape)* · [generate.ts:16](../../../../../packages/vibestack/src/testing/generate.ts#L16)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **written** | list of text | required |
| **unchanged** | list of text | required |
| **removed** | list of text | required |
| **skipped** | list of `Skipped` | required |

### `ManifestFileEntry` *(Data Shape)* · [generate.ts:18](../../../../../packages/vibestack/src/testing/generate.ts#L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **source** | text | required |
| **hash** | text | required |
| **tests** | number | required |
| **size** | number | optional |

### `Manifest` *(Data Shape)* · [generate.ts:19](../../../../../packages/vibestack/src/testing/generate.ts#L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **generator** | number | required |
| **inputHash** | text | optional |
| **files** | map from text to `ManifestFileEntry` | required |
| **skipped** | list of `Skipped` | required |

## Behavior

### `VERSION`

*Returns `1`.*

Sets the version (`VERSION`) to 1.

*Source: [generate.ts:12](../../../../../packages/vibestack/src/testing/generate.ts#L12)*

### `posix(file)`

*Takes `file` (text); returns text.*

Joins `file.split(path.sep)` with "/".

*Source: [generate.ts:21](../../../../../packages/vibestack/src/testing/generate.ts#L21)*

### `isFixture(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `/(?:^|\/)test\/fixtures?\//.test(file)`.

*Source: [generate.ts:22](../../../../../packages/vibestack/src/testing/generate.ts#L22)*

### `nativeImport(url)`

*Takes `url` (text); asynchronously returns map from text to any value.*

- When the native importer is missing:
  - Sets the loader to "data:text/javascript,export default (target) => import(target)".
  - Updates the native importer to `((await import(loader)) as { default: (target: string) => P…`.
- Delegates to `nativeImporter(url)`.

*Source: [generate.ts:30–36](../../../../../packages/vibestack/src/testing/generate.ts#L30-L36)*

### `insideRoot(roots, file)`

*Takes `roots` (list of text) and `file` (text); returns yes/no flag.*

- Walks through each directory in the roots:
  - Computes relative path from `dir` to `file`.
  - Returns true if the direction is not "" and the direction does not start with ".." and the direction is not absolute and `!/(?:^|[/\\])node_modules(?:[/\\]|$)/.test(rel)`.
- Returns false.

*Source: [generate.ts:38–44](../../../../../packages/vibestack/src/testing/generate.ts#L38-L44)*

### `ensureBustHook()`

Returns if the bust hook registered exists, updates the bust hook registered to true, and calls `registerHooks({ resolve(specifier, context, nextResolve) { const resolved = nextResolve…`.

*Source: [generate.ts:46–64](../../../../../packages/vibestack/src/testing/generate.ts#L46-L64)*

### `resolveTestingSpecifier(root)`

*Takes `root` (text); returns optional text.*

- Tries the following:
  - Calls `createRequire(path.join(root, "package.json")).resolve("vibestack/testing")`.
  - Returns "vibestack/testing".
  On failure:
    - Returns nothing (`undefined`).

*Source: [generate.ts:66–73](../../../../../packages/vibestack/src/testing/generate.ts#L66-L73)*

### `specTree(dir)`

The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).

*Takes `dir` (text); returns optional text.*

- For let at = dir; ; at = path.dirname(at):
  - Returns the at if `fs.existsSync(path.join(at, loadConfig(at).spec.dir))`.
  - Returns nothing (`undefined`) if `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(at, f)))` or the at is `path.dirname(at)`.

*Source: [generate.ts:79–84](../../../../../packages/vibestack/src/testing/generate.ts#L79-L84)*

### `ownsAdapter(root)`

Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.

*Takes `root` (text); returns function returning yes/no flag.*

Calls `specTree(root)` (The spec tree a package's gen/ is generated from: its own, or else the nearest above it in its workspace or repository, whose generation mirrors into it the modules of the areas it owns (units.ts, `mirrorGen`).), returns `() => true` if the tree is missing, calls `posix(path.relative(tree, root))`, and returns `(source) => (owner(tree, source) ?? "") === at`.

*Source: [generate.ts:91–96](../../../../../packages/vibestack/src/testing/generate.ts#L91-L96)*

### `generationFingerprint(root, testingPackage, testingEntry, adapters)`

*Takes `root` (text), `testingPackage` (optional text), `testingEntry` (text), and `adapters` (list of text); returns `{ hash?: string; hasVibe: boolean; }`.*

```mermaid
flowchart TD
    s1(["generationFingerprint"])
    s2["createHash(sha256).update(JSON.stringify([ ge…"]
    s1 --> s2
    s3["Set has vibe"]
    s2 --> s3
    s4["Set link found"]
    s3 --> s4
    s5["Set updateFile(abs, label)"]
    s4 --> s5
    s6["Set scanFiles(from, list)"]
    s5 --> s6
    s7["workspacePackages(root)"]
    s6 --> s7
    s8["For each { directory: from, name } in workspa…"]
    s7 --> s8
    s9{"the link found is missing?"}
    s8 --> s9
    s10["packageManager(root)"]
    s9 -- "Yes" --> s10
    s11(["Return { hash: linkFound ? undefined : has…"])
    s9 --> s11
```

- Calls `createHash("sha256").update(JSON.stringify([ "gen-tests-v3", VERSION, process.versions.…`.
- Sets the has vibe to false.
- Sets the link found to false.
- Helper **`updateFile(abs, label)`** — Calls `hash.update(`${label}\0${fileDigest(abs)}\0`)`.
- Helper **`scanFiles(from, list)`:**
  - Walks through each file in the list:
    - If `/\.vibex?$/.test(file)`, updates the has vibe to true.
    - Returns true if the link found exists and the has vibe exists.
    - If the link found is missing, calls `updateFile(path.join(from, file), file)`.
  - Returns false.
- Calls `workspacePackages(root)`.
- Walks through each item in the workspaces:
  - Calls `readManifest(from)`.
  - If `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies].some((deps) => Object.values(deps ?? {}).some((vers…`, updates the link found to true.
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets the own to name === "..
  - Helper **`keep(file)`** — Returns whether `/\.(?:[cm]?[jt]sx?|vibex?|json)$/.test(file)` and `!/(?:^|\/)\.|\.d(?:\.vibe)?\.[cm]?ts$/.te…`.
  - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, own ? packageFiles(from, keep) : dependencyFiles(from, keep))`.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(genDir)`:
    - Sorts `fs.readdirSync(genDir, { withFileTypes: true })
        .filter((e) => e.isFile() && !e.name.endsWith(".qnt"))
        .map((e) => `gen/${e.name}`)`.
    - Returns `{ hash: undefined, hasVibe: true }` if `scanFiles(from, top)`.
- When the link found is missing:
  - Calls `packageManager(root)`.
  - If the lock exists, calls `hash.update(`__lock__\0${lockSliceDigest(lock, workspaces.map((w) => w.directory))}\0`)`.
- Returns an object containing `hash` and `hasVibe`.

*Source: [generate.ts:98–142](../../../../../packages/vibestack/src/testing/generate.ts#L98-L142)*

### `readCachedResult(out, manifestFile, inputHash)`

*Takes `out` (text), `manifestFile` (text), and `inputHash` (optional text); returns optional `Generated`.*

```mermaid
flowchart TD
    s1(["readCachedResult"])
    s2{"the input hash is missing or !fs.existsSync…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set saved"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6{"the saved's generator is not the version (V…?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8{"saved.skipped.some((entry) = entry.export =…?"}
    s6 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10["Sorts Object.keys(saved.files)"]
    s8 --> s10
    s11["Sorts fs.globSync(**/*.test.ts, { cwd: out })…"]
    s10 --> s11
    s12{"the actual's length is not the expected's l…?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["For each file in expected"]
    s12 --> s14
    s15(["Return { written: [], unchanged: expected,…"])
    s14 --> s15
```

- Returns nothing (`undefined`) if the input hash is missing or `!fs.existsSync(manifestFile)`.
- Sets the saved to nothing (`undefined`).
- Tries to updates the saved to `JSON.parse(fs.readFileSync(manifestFile, "utf8")) as Manife…`; if that fails, returns nothing (`undefined`).
- Returns nothing (`undefined`) if the saved's generator is not the version (`VERSION`) or the saved's input hash is not the input hash or the saved's files is missing or the saved's skipped is not an array.
- Returns nothing (`undefined`) if `saved.skipped.some((entry) => entry.export === "*")`.
- Sorts `Object.keys(saved.files)`.
- Sorts `fs.globSync("**/*.test.ts", { cwd: out }).map(posix)`.
- Returns nothing (`undefined`) if the actual's length is not the expected's length or `actual.some((file, index) => file !== expected[index])`.
- Walks through each file in the expected:
  - Calls `fs.statSync(path.join(out, file), { throwIfNoEntry: false })`.
  - Sets the entry to `saved.files[file]`.
  - Returns nothing (`undefined`) if `!stat?.isFile()` or the entry's size is present and the stat's size is not the entry's size.
- Returns an object containing `written`, `unchanged`, `removed`, and `skipped`.

*Source: [generate.ts:144–163](../../../../../packages/vibestack/src/testing/generate.ts#L144-L163)*

### `pruneEmptySubdirs(rootDir, current)`

*Takes `rootDir` (text) and `current` (text).*

- For let dir = current; dir !== rootDir && dir.starts…; dir = path.dirname(dir):
  - Tries the following:
    - If `fs.readdirSync(dir).length` exceeds 0, exits the loop.
    - Calls `fs.rmdirSync(dir)`.
    On failure:
      - Exits the loop.

*Source: [generate.ts:165–174](../../../../../packages/vibestack/src/testing/generate.ts#L165-L174)*

### `generateTests(packageDir, preGlobbedSources?)`

*Takes `packageDir` (text) and optional `preGlobbedSources` (list of text); asynchronously returns `Generated`.*

- Resolves path from `packageDir`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Helper **`glob(pattern)`** — Sorts `fs.globSync(pattern, { cwd: root }).map(posix).filter((file) => !isFixture(file))`.
- Sets the sources to `[...preGlobbedSources]` when the pre globbed sources exists, otherwise `glob("src/**/*.{schema,contract}.{ts,v…`.
- Calls `ownsAdapter(root)` (Whether the package in `root` tests the adapter generated from `source`: the package that owns its spec's area does (util.ts, `owner`), and the spec tree's root tests those of no owner. A copy in any other gen/, as the root's of each owner's area, is that package's to test.).
- Calls `(() => { const byModule = new Map<string, string>(); for (const file of glob("gen/*.eff…`.
- Calls `adapterFiles.flatMap((file) => { const text = fs.readFileSync(path.join(root, file), "u…`.
- Filters `glob("gen/*.store.ts")` to items where `{ const text = fs.readFileSync(path.join(root, fi…`.
- When the sources' length is missing and the adapters' length is missing and the store files' length is missing:
  - Sets the result to an object containing `written`, `unchanged`, `removed`, and `skipped`.
  - When `fs.existsSync(out)`:
    - Walks through each file in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:
      - Builds a temporary path alongside the destination.
      - Calls `fs.rmSync(full)`.
      - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      - Appends the file to the result's removed.
    - Sets the empty manifest to ``${JSON.stringify({ generator: VERSION, files: {}, skipped: [] }, null, 2)}\n``.
    - If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not the empty manifest, calls `writeWhole(manifestFile, emptyManifest)`.
  - Returns the result.
- Calls `resolveTestingSpecifier(root)`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the owned to `[...adapters.map((adapter) => adapter.file), ...storeFiles]`.
- Sets `{ hash: inputHash, hasVibe }` to `currentCheckMemo() ? generationFingerprint(root, testingPackage, testingEntry, owne…`.
- Calls `readCachedResult(out, manifestFile, inputHash)`.
- Returns the cached if the cached exists.
- Sets the result to an object containing `written`, `unchanged`, `removed`, and `skipped`.
- Sets the files to `new Map<string, ManifestFileEntry>()`.
- Helper **`emit(file, source, hash, tests, lines)`:**
  - Builds a temporary path alongside the destination.
  - Helper **`from(to)`** — Delegates to `posix(path.relative(path.dirname(target), to))`.
  - Joins `[`// Generated by vibestack/testing/generate.ts v${VERSION} from ${source} (sha256 ${hash}); do not edit.`, ...lines(from), ""]` with "\n".
  - Saves the file in the files.
  - Returns `void result.unchanged.push(file)` if `fs.existsSync(target)` and `fs.readFileSync(target, "utf8")` is the text.
  - Calls `writeWhole(target, text)`.
  - Appends the file to the result's written.
- Helper **`importing(from, what, file)`** — Returns ``import ${what} from ${JSON.stringify(from(file))};``.
- Helper **`importingTesting(from, what)`** — Returns `testingPackage ? `import ${what} from ${JSON.stringify(testingPackage)};` : importing(fro…`.
- When `sources.length`:
  - When the has vibe exists:
    - Sets the register to nothing (`undefined`).
    - Tries to updates the register to `createRequire(path.join(root, "package.json")).resolve("vib…`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND")`.
    - If the register exists, awaits `import(pathToFileURL(register).href)`.
  - Awaits `import("effect")`.
  - Sets the properties module to nothing (`undefined`).
  - Helper **`arbitraryOf(schema, skip)`:**
    - Tries the following:
      - Calls `Effect.runSync(Arbitrary.sampleEffect(Arbitrary.schema(schema), { count: 1, seed: 1 }).…`.
      - Returns true.
      If `error (error)` occurs:
        - Calls `skip(`no value can be generated for it: ${error instanceof Error ? error.message : Stri…`.
        - Returns false.
  - Calls `ensureBustHook()`.
  - Sets the cache bust to ``${inputHash ?? Date.now()}-${++bustSeq}``.
  - Calls `(() => { try { return fs.realpathSync(root); } catch { return root; } })()`.
  - Sets the roots to `[root, ...(realRoot !== root ? [realRoot] : [])]`.
  - Saves the cache bust in the bust roots.
  - Sets the loaded sources to nothing (`undefined`).
  - Runs with guaranteed cleanup:
    - Updates the loaded sources to `await Promise.all(sources.map(async (source) => { const has…`.
    Always afterwards: removes the cache bust from the bust roots.
  - Walks through each item in the loaded sources:
    - Helper **`skip(name, reason)`** — Returns `void result.skipped.push({ file: source, export: name, reason })`.
    - When the module is missing:
      - Calls `skip("*", `the module does not load: ${error instanceof Error ? error.message : String(…`.
      - Skips to the next iteration.
    - Sorts `Object.keys(module)`.
    - Sets the test file to ``${source.replace(/\.\w+$/, "")}.test.ts``.
    - Helper **`subject(from)`** — Delegates to `importing(from, "* as subject", path.join(root, source))`.
    - When `/\.schema\.\w+$/.test(source)`:
      - Filters the names to items where the entry for the name in module is a schema and `arbitraryO…`.
      - When the schemas' length is missing:
        - Calls `skip("*", names.some((name) => EffectSchema.isSchema(module[name])) ? "no value can be …`.
      - Otherwise:
        - Calls `emit(testFile, source, hash, schemas.length * 2, (from) => [ `import { describe } from …`.
    - Otherwise:
      - Updates `propertiesModule ??= await import("./properties.ts")`.
      - Sets `{ declared, isContract }` to the properties module.
      - Filters the names to items where the entry for the name in module is a contract.
      - Calls `contracts.flatMap((name) => { const properties = Object.entries(declared(module[name] a…`.
      - When the tests' length is missing:
        - Calls `skip("*", contracts.length ? "no contract it exports declares a property" : "the module…`.
      - Otherwise:
        - Calls `emit(testFile, source, hash, tests.length, (from) => [ `import { describe } from "vites…`.
- Walks through each item in the adapters:
  - Calls `emit(`${file.replace(/\.(?:ts|vibe)$/, "")}.test.ts`, file, fileDigest(path.join(root, …`.
- Walks through each file in the store files:
  - Calls `emit(`${file.replace(/\.ts$/, "")}.test.ts`, file, fileDigest(path.join(root, file)).sl…`.
- When `fs.existsSync(out)`:
  - Walks through each file in `fs.globSync("**/*.test.ts", { cwd: out }).map(posix).sort()`:
    - When `!(files.has(file))`:
      - Builds a temporary path alongside the destination.
      - Calls `fs.rmSync(full)`.
      - Calls `pruneEmptySubdirs(out, path.dirname(full))`.
      - Appends the file to the result's removed.
- Walks through each list in `[result.written, result.unchanged]`:
  - Sorts `list`.
- Sets the manifest to ``${JSON.stringify({ generator: VERSION, ...(inputHash ? { inputHash } : {}), files:…`.
- If `!fs.existsSync(manifestFile)` or `fs.readFileSync(manifestFile, "utf8")` is not the manifest, calls `writeWhole(manifestFile, manifest)`.
- Returns the result.

*Source: [generate.ts:176–342](../../../../../packages/vibestack/src/testing/generate.ts#L176-L342)*

### `main(packageDir?, preGlobbedSources?)`

*Takes optional `packageDir` (text) and optional `preGlobbedSources` (list of text).*

- Awaits `generateTests(packageDir, preGlobbedSources)`.
- Helper **`said(s)`** — Returns whether `` ${s.file}${s.export` is "*" ? "" : `, ${s.export}`}: ${s.reason}`.
- Filters the skipped to items whose export matches "*".
- Filters the skipped to items where its export is not "*".
- Throws an error if `modules.length`.
- Calls `console.log(`generated tests: ${written.length} written, ${unchanged.length} unchanged,…`.
- Walks through each `s` in the exports:
  - Calls `console.log(said(s))`.

*Source: [generate.ts:344–351](../../../../../packages/vibestack/src/testing/generate.ts#L344-L351)*
