# build.mjs

*Source: [packages/create-vibestack/scripts/build.mjs](../../../../packages/create-vibestack/scripts/build.mjs) · TypeScript · rev `70505896ed00`*

## Overview

```mermaid
flowchart LR
    syncDirectory["syncDirectory"]
    srcDir["srcDir"]
    pkgDir["pkgDir"]
    distDir["distDir"]
    cacheDir["cacheDir"]
    buildInfo["buildInfo"]
    bundledTemplateDir["bundledTemplateDir"]
    sourceTemplateDir["sourceTemplateDir"]
    bundledTargetsDir["bundledTargetsDir"]
    sourceTargetsDir["sourceTargetsDir"]
    syncDirectory --> srcDir
    srcDir --> pkgDir
    distDir --> pkgDir
    cacheDir --> pkgDir
    buildInfo --> cacheDir
    bundledTemplateDir --> pkgDir
    sourceTemplateDir --> pkgDir
    bundledTargetsDir --> pkgDir
    sourceTargetsDir --> pkgDir
```

## Behavior

### `syncDirectory(srcDir, destDir, options?)`

*Takes `srcDir`, `destDir`, and optional `options` (`{}`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["syncDirectory"])
    s2["Set { mapName = (name) = name }"]
    s1 --> s2
    s3["Set keep"]
    s2 --> s3
    s4["Set ensured directory"]
    s3 --> s4
    s5["For each entry in fs.readdirSync(srcDir, { wi…"]
    s4 --> s5
    s6{"the keep's size is 0?"}
    s5 --> s6
    s7["fs.rmSync(destDir, { recursive: true, force…"]
    s6 -- "Yes" --> s7
    s8{"fs.existsSync(destDir)?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return true"])
    s8 --> s10
```

- Sets `{ mapName = (name) => name }` to the options.
- Sets the keep to `new Set()`.
- Sets the ensured directory to false.
- Walks through each entry in `fs.readdirSync(srcDir, { withFileTypes: true })`:
  - When `!(excludedEntry(entry.name))`:
    - Builds a temporary path alongside the destination.
    - Calls `mapName(entry.name)`.
    - Builds a temporary path alongside the destination.
    - When `entry.isDirectory()`:
      - When `syncDirectory(srcPath, destPath, options)`:
        - Adds the dest name to the keep.
        - Updates the ensured directory to true.
    - Otherwise:
      - When `entry.isFile()`:
        - When the ensured directory is missing:
          - Creates directory `destDir`.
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

Resolves path from `import.meta.dirname` / `".."`.

*Source: [build.mjs:51](../../../../packages/create-vibestack/scripts/build.mjs#L51)*

### `srcDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:52](../../../../packages/create-vibestack/scripts/build.mjs#L52)*

### `distDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:53](../../../../packages/create-vibestack/scripts/build.mjs#L53)*

### `cacheDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:54](../../../../packages/create-vibestack/scripts/build.mjs#L54)*

### `buildInfo`

Builds a temporary path alongside the destination.

*Source: [build.mjs:55](../../../../packages/create-vibestack/scripts/build.mjs#L55)*

### `bundledTemplateDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:56](../../../../packages/create-vibestack/scripts/build.mjs#L56)*

### `sourceTemplateDir`

Resolves path from `pkgDir` / `".."` / `".."` / `"template"`.

*Source: [build.mjs:57](../../../../packages/create-vibestack/scripts/build.mjs#L57)*

### `bundledTargetsDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:58](../../../../packages/create-vibestack/scripts/build.mjs#L58)*

### `sourceTargetsDir`

Resolves path from `pkgDir` / `".."` / `".."` / `"targets"`.

*Source: [build.mjs:59](../../../../packages/create-vibestack/scripts/build.mjs#L59)*

### `tscBin`

Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")`.

*Source: [build.mjs:60](../../../../packages/create-vibestack/scripts/build.mjs#L60)*

### `removeOrphanedOutputs(dir, rootDir)`

*Takes `dir` and `rootDir`.*

- Walks through each item in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Builds a temporary path alongside the destination.
  - When `item.isDirectory()`:
    - Calls `removeOrphanedOutputs(abs, rootDir)`.
    - If `fs.readdirSync(abs).length` is 0, calls `fs.rmdirSync(abs)`.
    - Skips to the next iteration.
  - When `/\.(?:js|d\.ts)$/.test(item.name)`:
    - Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts|\.js)$/, ".ts")`.
    - If `!fs.existsSync(path.join(srcDir, sourceRel))`, calls `fs.rmSync(abs, { force: true })`.

*Source: [build.mjs:62–74](../../../../packages/create-vibestack/scripts/build.mjs#L62-L74)*

### `(module top-level)`

Creates directory `distDir`.

*Source: [build.mjs:76](../../../../packages/create-vibestack/scripts/build.mjs#L76)*

### `(module top-level)`

Creates directory `cacheDir`.

*Source: [build.mjs:77](../../../../packages/create-vibestack/scripts/build.mjs#L77)*

### `(module top-level)`

Calls `removeOrphanedOutputs(distDir, distDir)`.

*Source: [build.mjs:78](../../../../packages/create-vibestack/scripts/build.mjs#L78)*

### `(module top-level)`

Throws an error (`Starter template directory not found: ${sourceTemplateDir}`) if `!fs.existsSync(sourceTemplateDir)`.

*Source: [build.mjs:80–82](../../../../packages/create-vibestack/scripts/build.mjs#L80-L82)*

### `runTsc()`

*Asynchronously returns any value.*

Returns `new Promise((resolve, reject) => { const child = spawn( process.execPath, [ tscBin, "-p",…`.

*Source: [build.mjs:84–104](../../../../packages/create-vibestack/scripts/build.mjs#L84-L104)*

### `(module top-level)`

Runs `runTsc().then(() => { const cliOut = path.join(distDir, "cl…` and `Promise.resolve().then(() => { syncDirectory(sourceTemplate…` and `Promise.resolve().then(() => { if (fs.existsSync(sourceTarg…` concurrently.

*Source: [build.mjs:106–127](../../../../packages/create-vibestack/scripts/build.mjs#L106-L127)*
