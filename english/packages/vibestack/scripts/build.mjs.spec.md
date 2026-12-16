# build.mjs

*Source: [packages/vibestack/scripts/build.mjs](../../../../packages/vibestack/scripts/build.mjs) · TypeScript · rev `fe47c45c1c8c`*

## Behavior

### `pkgRoot`

Calls `path.resolve(import.meta.dirname, "..")` (as `pkgRoot`).

*Source: [build.mjs:7](../../../../packages/vibestack/scripts/build.mjs#L7)*

### `repoRoot`

Calls `path.resolve(pkgRoot, "../..")` (as `repoRoot`).

*Source: [build.mjs:8](../../../../packages/vibestack/scripts/build.mjs#L8)*

### `srcDir`

Calls `path.join(pkgRoot, "src")` (as `srcDir`).

*Source: [build.mjs:9](../../../../packages/vibestack/scripts/build.mjs#L9)*

### `distDir`

Calls `path.join(pkgRoot, "dist")` (as `distDir`).

*Source: [build.mjs:10](../../../../packages/vibestack/scripts/build.mjs#L10)*

### `cacheDir`

Calls `path.join(pkgRoot, ".cache")` (as `cacheDir`).

*Source: [build.mjs:11](../../../../packages/vibestack/scripts/build.mjs#L11)*

### `stageDist`

Calls `path.join(cacheDir, "dist-stage")` (as `stageDist`).

*Source: [build.mjs:12](../../../../packages/vibestack/scripts/build.mjs#L12)*

### `buildInfo`

Calls `path.join(cacheDir, "build.tsbuildinfo")` (as `buildInfo`).

*Source: [build.mjs:13](../../../../packages/vibestack/scripts/build.mjs#L13)*

### `assetsDir`

Calls `path.join(pkgRoot, "assets")` (as `assetsDir`).

*Source: [build.mjs:14](../../../../packages/vibestack/scripts/build.mjs#L14)*

### `tscBin`

Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")` (as `tscBin`).

*Source: [build.mjs:16](../../../../packages/vibestack/scripts/build.mjs#L16)*

### `filesEqual(a, b)`

*Takes `a` and `b`.*

Calls `fs.statSync(b, { throwIfNoEntry: false })` (as `statB`), returns `false` if `!statB?.isFile()` or `fs.statSync(a).size` is not `statB.size`, and returns the result of `fs.readFileSync(a).equals(fs.readFileSync(b))`.

*Source: [build.mjs:18–22](../../../../packages/vibestack/scripts/build.mjs#L18-L22)*

### `syncFile(from, to)`

*Takes `from` and `to`.*

Calls `fs.mkdirSync(path.dirname(to), { recursive: true })`, then if `!filesEqual(from, to)`, calls `fs.copyFileSync(from, to)`.

*Source: [build.mjs:24–29](../../../../packages/vibestack/scripts/build.mjs#L24-L29)*

### `collectFiles(rootDir, filter?, rel?, out?)`

*Takes `rootDir`, optional `filter` (`() => boolean`), optional `rel` (`string`), and optional `out` (`Map<any, any>`); returns `Map<any, any>`.*

- Returns `out` if `!fs.existsSync(rootDir)`.
- **For each `entry` in `fs.readdirSync(rootDir, { withFileTypes: true })`:**
  - Calls `path.join(rootDir, entry.name)` (as `srcPath`).
  - If `!filter(srcPath, entry)`, skips to the next iteration.
  - Sets `nextRel` to `path.join(rel, entry.name)` when `rel`, otherwise `entry.name`.
  - **If** `entry.isDirectory()`:
    - Calls `collectFiles(srcPath, filter, nextRel, out)`.
  - **Otherwise:**
    - If `entry.isFile()`, saves `nextRel` in `out`.
- Returns `out`.

*Source: [build.mjs:31–44](../../../../packages/vibestack/scripts/build.mjs#L31-L44)*

### `pruneExtras(targetDir, expected, rel?)`

*Takes `targetDir`, `expected`, and optional `rel` (`string`).*

- Returns if `!fs.existsSync(targetDir)`.
- **For each `entry` in `fs.readdirSync(targetDir, { withFileTypes: true })`:**
  - Sets `nextRel` to `path.join(rel, entry.name)` when `rel`, otherwise `entry.name`.
  - Calls `path.join(targetDir, entry.name)` (as `full`).
  - **If** `entry.isDirectory()`:
    - Calls `pruneExtras(full, expected, nextRel)`.
    - If `fs.readdirSync(full).length` is `0`, calls `fs.rmdirSync(full)`.
  - **Otherwise:**
    - If `expected` does not contain `nextRel`, calls `fs.rmSync(full, { force: true })`.

*Source: [build.mjs:46–58](../../../../packages/vibestack/scripts/build.mjs#L46-L58)*

### `syncTree(filesMap, destDir)`

*Takes `filesMap` and `destDir`.*

- Calls `fs.mkdirSync(destDir, { recursive: true })`.
- **For each `[rel, srcPath]` in `filesMap`:**
  - Calls `syncFile(srcPath, path.join(destDir, rel))`.
- Calls `pruneExtras(destDir, filesMap)`.

*Source: [build.mjs:60–66](../../../../packages/vibestack/scripts/build.mjs#L60-L66)*

### `pruneStaleStageOutputs(dir, rel?)`

*Takes `dir` and optional `rel` (`string`).*

- Returns if `!fs.existsSync(dir)`.
- **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
  - Sets `nextRel` to `path.join(rel, entry.name)` when `rel`, otherwise `entry.name`.
  - Calls `path.join(dir, entry.name)` (as `full`).
  - **If** `entry.isDirectory()`:
    - Calls `pruneStaleStageOutputs(full, nextRel)`.
    - If `fs.readdirSync(full).length` is `0`, calls `fs.rmdirSync(full)`.
  - **Otherwise:**
    - **If** `entry.name` ends with `".js"` or `entry.name` ends with `".d.ts"`:
      - Calls `nextRel.replace(/(?:\.d\.ts|\.js)$/, ".ts")` (as `stem`).
      - If `!fs.existsSync(path.join(srcDir, stem))`, calls `fs.rmSync(full, { force: true })`.

*Source: [build.mjs:68–83](../../../../packages/vibestack/scripts/build.mjs#L68-L83)*

### `(module top-level)`

Calls `fs.mkdirSync(stageDist, { recursive: true })`.

*Source: [build.mjs:85](../../../../packages/vibestack/scripts/build.mjs#L85)*

### `(module top-level)`

Calls `pruneStaleStageOutputs(stageDist)`.

*Source: [build.mjs:86](../../../../packages/vibestack/scripts/build.mjs#L86)*

### `(module top-level)`

Calls `execFileSync( process.execPath, [ tscBin, "-p", path.join(pkgRoot, "tsconfig.build.json…`.

*Source: [build.mjs:88–101](../../../../packages/vibestack/scripts/build.mjs#L88-L101)*

### `distFiles`

*Returns `Map<any, any>`.*

Calls `collectFiles(stageDist)` (as `distFiles`).

*Source: [build.mjs:103](../../../../packages/vibestack/scripts/build.mjs#L103)*

### `(module top-level)`

Saves `path.join("proof", "lib.dfy")` in `distFiles`.

*Source: [build.mjs:104](../../../../packages/vibestack/scripts/build.mjs#L104)*

### `(ForOfStatement)()`

Reads `for (const source of ["conformance.ts", "machine.ts"]) distFiles.set(source, path.join(srcDir, sour…`.

*Source: [build.mjs:105](../../../../packages/vibestack/scripts/build.mjs#L105)*

### `(ForOfStatement)()`

Reads `for (const asset of ["bootstrap.sh", "shim.sh"]) distFiles.set(path.join("remote", asset), path.joi…`.

*Source: [build.mjs:106](../../../../packages/vibestack/scripts/build.mjs#L106)*

### `(ForOfStatement)()`

Reads `for (const [rel, srcPath] of collectFiles(path.join(srcDir, "std"))) { distFiles.set(path.join("std…`.

*Source: [build.mjs:107–109](../../../../packages/vibestack/scripts/build.mjs#L107-L109)*

### `(module top-level)`

Calls `syncTree(distFiles, distDir)`.

*Source: [build.mjs:110](../../../../packages/vibestack/scripts/build.mjs#L110)*

### `specOut`

Calls `path.join(distDir, "spec.js")` (as `specOut`).

*Source: [build.mjs:112](../../../../packages/vibestack/scripts/build.mjs#L112)*

### `(IfStatement)()`

Reads `if ((fs.statSync(specOut).mode & 0o777) !== 0o755) { fs.chmodSync(specOut, 0o755); }`.

*Source: [build.mjs:113–115](../../../../packages/vibestack/scripts/build.mjs#L113-L115)*

### `syncFromRepo()`

- Calls `path.join(repoRoot, ".agents/skills")` (as `canonicalSkills`).
- Returns if `!fs.existsSync(canonicalSkills)`.
- Calls `path.join(assetsDir, "skills")` (as `targetSkills`).
- Calls `collectFiles(canonicalSkills, (source) => path.basename(source) !== ".DS_Store")` (as `skillFiles`).
- Calls `syncTree(skillFiles, targetSkills)`.
- **For each `[from, to]` in `[ [path.join(repoRoot, ".agents/claude-settings.json"), pat…`:**
  - If `fs.existsSync(from)`, calls `syncFile(from, to)`.

*Source: [build.mjs:117–135](../../../../packages/vibestack/scripts/build.mjs#L117-L135)*

### `(module top-level)`

Calls `syncFromRepo()`.

*Source: [build.mjs:137](../../../../packages/vibestack/scripts/build.mjs#L137)*
