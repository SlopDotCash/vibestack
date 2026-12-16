# build.mjs

*Source: [packages/vibestack/scripts/build.mjs](../../../../packages/vibestack/scripts/build.mjs) · TypeScript · rev `fe47c45c1c8c`*

## Overview

```mermaid
flowchart LR
    repoRoot["repoRoot"]
    pkgRoot["pkgRoot"]
    srcDir["srcDir"]
    distDir["distDir"]
    cacheDir["cacheDir"]
    stageDist["stageDist"]
    buildInfo["buildInfo"]
    assetsDir["assetsDir"]
    syncTree["syncTree"]
    syncFile["syncFile"]
    pruneExtras["pruneExtras"]
    distFiles["distFiles"]
    collectFiles["collectFiles"]
    specOut["specOut"]
    syncFromRepo["syncFromRepo"]
    repoRoot --> pkgRoot
    srcDir --> pkgRoot
    distDir --> pkgRoot
    cacheDir --> pkgRoot
    stageDist --> cacheDir
    buildInfo --> cacheDir
    assetsDir --> pkgRoot
    syncTree --> syncFile
    syncTree --> pruneExtras
    distFiles --> stageDist
    distFiles --> collectFiles
    specOut --> distDir
    syncFromRepo --> repoRoot
    syncFromRepo --> assetsDir
    syncFromRepo --> collectFiles
    syncFromRepo --> syncTree
    syncFromRepo --> syncFile
```

## Behavior

### `pkgRoot`

Resolves path from `import.meta.dirname` / `".."`.

*Source: [build.mjs:7](../../../../packages/vibestack/scripts/build.mjs#L7)*

### `repoRoot`

Resolves path from `pkgRoot` / `"../.."`.

*Source: [build.mjs:8](../../../../packages/vibestack/scripts/build.mjs#L8)*

### `srcDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:9](../../../../packages/vibestack/scripts/build.mjs#L9)*

### `distDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:10](../../../../packages/vibestack/scripts/build.mjs#L10)*

### `cacheDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:11](../../../../packages/vibestack/scripts/build.mjs#L11)*

### `stageDist`

Builds a temporary path alongside the destination.

*Source: [build.mjs:12](../../../../packages/vibestack/scripts/build.mjs#L12)*

### `buildInfo`

Builds a temporary path alongside the destination.

*Source: [build.mjs:13](../../../../packages/vibestack/scripts/build.mjs#L13)*

### `assetsDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:14](../../../../packages/vibestack/scripts/build.mjs#L14)*

### `tscBin`

Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")`.

*Source: [build.mjs:16](../../../../packages/vibestack/scripts/build.mjs#L16)*

### `filesEqual(a, b)`

*Takes `a` and `b`.*

Calls `fs.statSync(b, { throwIfNoEntry: false })`, returns false if `!statB?.isFile()` or `fs.statSync(a).size` is not the stat b's size, and delegates to `fs.readFileSync(a).equals(fs.readFileSync(b))`.

*Source: [build.mjs:18–22](../../../../packages/vibestack/scripts/build.mjs#L18-L22)*

### `syncFile(from, to)`

*Takes `from` and `to`.*

Creates directory `path.dirname(to)`, then if `!filesEqual(from, to)`, calls `fs.copyFileSync(from, to)`.

*Source: [build.mjs:24–29](../../../../packages/vibestack/scripts/build.mjs#L24-L29)*

### `collectFiles(rootDir, filter?, rel?, out?)`

*Takes `rootDir`, optional `filter` (function returning yes/no flag), optional `rel` (text), and optional `out` (map from any value to any value); returns map from any value to any value.*

```mermaid
flowchart TD
    s1(["collectFiles"])
    s2{"!fs.existsSync(rootDir)?"}
    s1 --> s2
    s3["Return out"]
    s2 -- "Yes" --> s3
    s4["For each entry in fs.readdirSync(rootDir, { w…"]
    s2 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Returns the out if `!fs.existsSync(rootDir)`.
- Walks through each entry in `fs.readdirSync(rootDir, { withFileTypes: true })`:
  - Builds a temporary path alongside the destination.
  - When `filter(srcPath, entry)`:
    - Sets the next direction to `path.join(rel, entry.name)` when the direction exists, otherwise its name.
    - When `entry.isDirectory()`:
      - Calls `collectFiles(srcPath, filter, nextRel, out)`.
    - Otherwise:
      - If `entry.isFile()`, saves the next direction in the out.
- Returns the out.

*Source: [build.mjs:31–44](../../../../packages/vibestack/scripts/build.mjs#L31-L44)*

### `pruneExtras(targetDir, expected, rel?)`

*Takes `targetDir`, `expected`, and optional `rel` (text).*

```mermaid
flowchart TD
    s1(["pruneExtras"])
    s2{"!fs.existsSync(targetDir)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["For each entry in fs.readdirSync(targetDir, {…"]
    s2 --> s4
```

- Returns if `!fs.existsSync(targetDir)`.
- Walks through each entry in `fs.readdirSync(targetDir, { withFileTypes: true })`:
  - Sets the next direction to `path.join(rel, entry.name)` when the direction exists, otherwise its name.
  - Builds a temporary path alongside the destination.
  - When `entry.isDirectory()`:
    - Calls `pruneExtras(full, expected, nextRel)`.
    - If `fs.readdirSync(full).length` is 0, calls `fs.rmdirSync(full)`.
  - Otherwise:
    - If the expected does not contain the next direction, calls `fs.rmSync(full, { force: true })`.

*Source: [build.mjs:46–58](../../../../packages/vibestack/scripts/build.mjs#L46-L58)*

### `syncTree(filesMap, destDir)`

*Takes `filesMap` and `destDir`.*

- Creates directory `destDir`.
- Walks through each entry (`rel` and `srcPath`) in the files map:
  - Calls `syncFile(srcPath, path.join(destDir, rel))`.
- Calls `pruneExtras(destDir, filesMap)`.

*Source: [build.mjs:60–66](../../../../packages/vibestack/scripts/build.mjs#L60-L66)*

### `pruneStaleStageOutputs(dir, rel?)`

*Takes `dir` and optional `rel` (text).*

```mermaid
flowchart TD
    s1(["pruneStaleStageOutputs"])
    s2{"!fs.existsSync(dir)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["For each entry in fs.readdirSync(dir, { withF…"]
    s2 --> s4
```

- Returns if `!fs.existsSync(dir)`.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Sets the next direction to `path.join(rel, entry.name)` when the direction exists, otherwise its name.
  - Builds a temporary path alongside the destination.
  - When `entry.isDirectory()`:
    - Calls `pruneStaleStageOutputs(full, nextRel)`.
    - If `fs.readdirSync(full).length` is 0, calls `fs.rmdirSync(full)`.
  - Otherwise:
    - When its name ends with ".js" or its name ends with ".d.ts":
      - Calls `nextRel.replace(/(?:\.d\.ts|\.js)$/, ".ts")`.
      - If `!fs.existsSync(path.join(srcDir, stem))`, calls `fs.rmSync(full, { force: true })`.

*Source: [build.mjs:68–83](../../../../packages/vibestack/scripts/build.mjs#L68-L83)*

### `(module top-level)`

Creates directory `stageDist`.

*Source: [build.mjs:85](../../../../packages/vibestack/scripts/build.mjs#L85)*

### `(module top-level)`

Calls `pruneStaleStageOutputs(stageDist)`.

*Source: [build.mjs:86](../../../../packages/vibestack/scripts/build.mjs#L86)*

### `(module top-level)`

Calls `execFileSync( process.execPath, [ tscBin, "-p", path.join(pkgRoot, "tsconfig.build.json…`.

*Source: [build.mjs:88–101](../../../../packages/vibestack/scripts/build.mjs#L88-L101)*

### `distFiles`

*Returns map from any value to any value.*

Calls `collectFiles(stageDist)`.

*Source: [build.mjs:103](../../../../packages/vibestack/scripts/build.mjs#L103)*

### `(module top-level)`

Saves `path.join("proof", "lib.dfy")` in the dist files.

*Source: [build.mjs:104](../../../../packages/vibestack/scripts/build.mjs#L104)*

### `(module top-level)`

- Walks through each source in `["conformance.ts", "machine.ts"]`:
  - Saves the source in the dist files.

*Source: [build.mjs:105](../../../../packages/vibestack/scripts/build.mjs#L105)*

### `(module top-level)`

- Walks through each asset in `["bootstrap.sh", "shim.sh"]`:
  - Saves `path.join("remote", asset)` in the dist files.

*Source: [build.mjs:106](../../../../packages/vibestack/scripts/build.mjs#L106)*

### `(module top-level)`

- Walks through each entry (`rel` and `srcPath`) in `collectFiles(path.join(srcDir, "std"))`:
  - Saves `path.join("std", rel)` in the dist files.

*Source: [build.mjs:107–109](../../../../packages/vibestack/scripts/build.mjs#L107-L109)*

### `(module top-level)`

Calls `syncTree(distFiles, distDir)`.

*Source: [build.mjs:110](../../../../packages/vibestack/scripts/build.mjs#L110)*

### `specOut`

Builds a temporary path alongside the destination.

*Source: [build.mjs:112](../../../../packages/vibestack/scripts/build.mjs#L112)*

### `(module top-level)`

If `(fs.statSync(specOut).mode & 0o777)` is not `0o755`, calls `fs.chmodSync(specOut, 0o755)`.

*Source: [build.mjs:113–115](../../../../packages/vibestack/scripts/build.mjs#L113-L115)*

### `syncFromRepo()`

```mermaid
flowchart TD
    s1(["syncFromRepo"])
    s2["Builds path from repoRoot / .agents/skills"]
    s1 --> s2
    s3{"!fs.existsSync(canonicalSkills)?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Builds path from assetsDir / skills"]
    s3 --> s5
    s6["collectFiles(canonicalSkills, (source) = path…"]
    s5 --> s6
    s7["syncTree(skillFiles, targetSkills)"]
    s6 --> s7
    s8["For each [from, to] in [ [path.join(repoRoot,…"]
    s7 --> s8
```

- Builds a temporary path alongside the destination.
- Returns if `!fs.existsSync(canonicalSkills)`.
- Builds a temporary path alongside the destination.
- Calls `collectFiles(canonicalSkills, (source) => path.basename(source) !== ".DS_Store")`.
- Calls `syncTree(skillFiles, targetSkills)`.
- Walks through each entry (`from` and `to`) in `[ [path.join(repoRoot, ".agents/claude-settings.json"), pat…`:
  - If `fs.existsSync(from)`, calls `syncFile(from, to)`.

*Source: [build.mjs:117–135](../../../../packages/vibestack/scripts/build.mjs#L117-L135)*

### `(module top-level)`

Calls `syncFromRepo()`.

*Source: [build.mjs:137](../../../../packages/vibestack/scripts/build.mjs#L137)*
