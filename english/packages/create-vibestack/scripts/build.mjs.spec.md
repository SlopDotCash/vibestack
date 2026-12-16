# build.mjs

*Source: [packages/create-vibestack/scripts/build.mjs](../../../../packages/create-vibestack/scripts/build.mjs) · TypeScript · rev `70505896ed00`*

## Behavior

### `syncDirectory(srcDir, destDir, options?)`

*Takes `srcDir`, `destDir`, and optional `options` (`{}`); returns `boolean`.*

- Sets `{ mapName = (name) => name }` to the options.
- Sets the keep to `new Set()`.
- Sets the ensured directory to false.
- Walks through each entry in `fs.readdirSync(srcDir, { withFileTypes: true })`:
  - When `!(excludedEntry(entry.name))`:
    - Calls `path.join(srcDir, entry.name)`.
    - Calls `mapName(entry.name)`.
    - Calls `path.join(destDir, destName)`.
    - When `entry.isDirectory()`:
      - When `syncDirectory(srcPath, destPath, options)`:
        - Adds the dest name to the keep.
        - Updates the ensured directory to true.
    - Otherwise:
      - When `entry.isFile()`:
        - When the ensured directory is missing:
          - Calls `fs.mkdirSync(destDir, { recursive: true })`.
          - Updates the ensured directory to true.
        - Adds the dest name to the keep.
        - Calls `fs.statSync(destPath, { throwIfNoEntry: false })`.
        - Calls `fs.statSync(srcPath)`.
        - Sets the same to whether the dest stat is present and `destStat.isFile()` and the dest stat's size is the source stat's size and `fs…`.
        - If the same is missing, calls `fs.copyFileSync(srcPath, destPath, fs.constants.COPYFILE_FICLONE)`.
- When the keep's size is 0:
  - Calls `fs.rmSync(destDir, { recursive: true, force: true })`.
  - Returns false.
- When `fs.existsSync(destDir)`:
  - Walks through each existing in `fs.readdirSync(destDir, { withFileTypes: true })`:
    - If the keep does not contain its name, calls `fs.rmSync(path.join(destDir, existing.name), { recursive: true, force: true })`.
- Returns true.

*Source: [build.mjs:8–49](../../../../packages/create-vibestack/scripts/build.mjs#L8-L49)*

### `pkgDir`

Calls `path.resolve(import.meta.dirname, "..")`.

*Source: [build.mjs:51](../../../../packages/create-vibestack/scripts/build.mjs#L51)*

### `srcDir`

Calls `path.join(pkgDir, "src")`.

*Source: [build.mjs:52](../../../../packages/create-vibestack/scripts/build.mjs#L52)*

### `distDir`

Calls `path.join(pkgDir, "dist")`.

*Source: [build.mjs:53](../../../../packages/create-vibestack/scripts/build.mjs#L53)*

### `cacheDir`

Calls `path.join(pkgDir, ".cache")`.

*Source: [build.mjs:54](../../../../packages/create-vibestack/scripts/build.mjs#L54)*

### `buildInfo`

Calls `path.join(cacheDir, "build.tsbuildinfo")`.

*Source: [build.mjs:55](../../../../packages/create-vibestack/scripts/build.mjs#L55)*

### `bundledTemplateDir`

Calls `path.join(pkgDir, "template")`.

*Source: [build.mjs:56](../../../../packages/create-vibestack/scripts/build.mjs#L56)*

### `sourceTemplateDir`

Calls `path.resolve(pkgDir, "..", "..", "template")`.

*Source: [build.mjs:57](../../../../packages/create-vibestack/scripts/build.mjs#L57)*

### `bundledTargetsDir`

Calls `path.join(pkgDir, "targets")`.

*Source: [build.mjs:58](../../../../packages/create-vibestack/scripts/build.mjs#L58)*

### `sourceTargetsDir`

Calls `path.resolve(pkgDir, "..", "..", "targets")`.

*Source: [build.mjs:59](../../../../packages/create-vibestack/scripts/build.mjs#L59)*

### `tscBin`

Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")`.

*Source: [build.mjs:60](../../../../packages/create-vibestack/scripts/build.mjs#L60)*

### `removeOrphanedOutputs(dir, rootDir)`

*Takes `dir` and `rootDir`.*

- Walks through each item in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Calls `path.join(dir, item.name)`.
  - When `item.isDirectory()`:
    - Calls `removeOrphanedOutputs(abs, rootDir)`.
    - If `fs.readdirSync(abs).length` is 0, calls `fs.rmdirSync(abs)`.
    - Skips to the next iteration.
  - When `/\.(?:js|d\.ts)$/.test(item.name)`:
    - Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts|\.js)$/, ".ts")`.
    - If `!fs.existsSync(path.join(srcDir, sourceRel))`, calls `fs.rmSync(abs, { force: true })`.

*Source: [build.mjs:62–74](../../../../packages/create-vibestack/scripts/build.mjs#L62-L74)*

### `(module top-level)`

Calls `fs.mkdirSync(distDir, { recursive: true })`.

*Source: [build.mjs:76](../../../../packages/create-vibestack/scripts/build.mjs#L76)*

### `(module top-level)`

Calls `fs.mkdirSync(cacheDir, { recursive: true })`.

*Source: [build.mjs:77](../../../../packages/create-vibestack/scripts/build.mjs#L77)*

### `(module top-level)`

Calls `removeOrphanedOutputs(distDir, distDir)`.

*Source: [build.mjs:78](../../../../packages/create-vibestack/scripts/build.mjs#L78)*

### `(IfStatement)()`

Reads `if (!fs.existsSync(sourceTemplateDir)) { throw new Error(`Starter template directory not found: ${s…`.

*Source: [build.mjs:80–82](../../../../packages/create-vibestack/scripts/build.mjs#L80-L82)*

### `runTsc()`

*Returns `Promise<any>`.*

Returns `new Promise((resolve, reject) => { const child = spawn( process.execPath, [ tscBin, "-p",…`.

*Source: [build.mjs:84–104](../../../../packages/create-vibestack/scripts/build.mjs#L84-L104)*

### `(module top-level)`

Runs `runTsc().then(() => { const cliOut = path.join(distDir, "cl…` and `Promise.resolve().then(() => { syncDirectory(sourceTemplate…` and `Promise.resolve().then(() => { if (fs.existsSync(sourceTarg…` concurrently.

*Source: [build.mjs:106–127](../../../../packages/create-vibestack/scripts/build.mjs#L106-L127)*
