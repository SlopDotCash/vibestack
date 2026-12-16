# build.mjs

*Source: [packages/studio/scripts/build.mjs](../../../../packages/studio/scripts/build.mjs) · TypeScript · rev `2df1d680be0d`*

## Overview

```mermaid
flowchart LR
    packagesDir["packagesDir"]
    studioDir["studioDir"]
    distDir["distDir"]
    pageDir["pageDir"]
    serverOut["serverOut"]
    scratchDir["scratchDir"]
    compiledOutDir["compiledOutDir"]
    declarationsDir["declarationsDir"]
    buildTsconfig["buildTsconfig"]
    tsconfig["tsconfig"]
    requireFromStudio["requireFromStudio"]
    resolveVibelangBin["resolveVibelangBin"]
    mainEntry["mainEntry"]
    buildPageTask["buildPageTask"]
    buildServerTask["buildServerTask"]
    stdSource["stdSource"]
    packagesDir --> studioDir
    distDir --> studioDir
    pageDir --> distDir
    serverOut --> distDir
    scratchDir --> studioDir
    compiledOutDir --> scratchDir
    declarationsDir --> scratchDir
    buildTsconfig --> scratchDir
    buildTsconfig --> tsconfig
    requireFromStudio --> studioDir
    resolveVibelangBin --> requireFromStudio
    mainEntry --> compiledOutDir
    buildPageTask --> studioDir
    buildPageTask --> pageDir
    buildServerTask --> packagesDir
    buildServerTask --> mainEntry
    buildServerTask --> serverOut
    stdSource --> packagesDir
```

## Behavior

### `execFileAsync`

Calls `promisify(execFile)`.

*Source: [build.mjs:11](../../../../packages/studio/scripts/build.mjs#L11)*

### `studioDir`

Resolves path from `import.meta.dirname` / `".."`.

*Source: [build.mjs:13](../../../../packages/studio/scripts/build.mjs#L13)*

### `packagesDir`

Resolves path from `studioDir` / `".."`.

*Source: [build.mjs:14](../../../../packages/studio/scripts/build.mjs#L14)*

### `distDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:15](../../../../packages/studio/scripts/build.mjs#L15)*

### `pageDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:16](../../../../packages/studio/scripts/build.mjs#L16)*

### `serverOut`

Builds a temporary path alongside the destination.

*Source: [build.mjs:17](../../../../packages/studio/scripts/build.mjs#L17)*

### `scratchDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:18](../../../../packages/studio/scripts/build.mjs#L18)*

### `compiledOutDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:19](../../../../packages/studio/scripts/build.mjs#L19)*

### `declarationsDir`

Builds a temporary path alongside the destination.

*Source: [build.mjs:20](../../../../packages/studio/scripts/build.mjs#L20)*

### `buildTsconfig`

Builds a temporary path alongside the destination.

*Source: [build.mjs:21](../../../../packages/studio/scripts/build.mjs#L21)*

### `requireFromStudio`

Calls `createRequire(path.join(studioDir, "package.json"))`.

*Source: [build.mjs:22](../../../../packages/studio/scripts/build.mjs#L22)*

### `resolveVibelangBin()`

- Calls `requireFromStudio.resolve("vibelang/package.json")`.
- Parses `fs.readFileSync(pkgPath, "utf8")` as JSON.
- Sets the direction to the package's bin when the package's bin is a string, otherwise `pkg.bin?.vibelang`.
- Throws an error (`vibelang package at ${pkgPath} declares no bin entry`) if the direction is missing.
- Resolves path from `path.dirname(pkgPath)` / `rel`.

*Source: [build.mjs:24–30](../../../../packages/studio/scripts/build.mjs#L24-L30)*

### `(module top-level)`

Creates directory `distDir`.

*Source: [build.mjs:32](../../../../packages/studio/scripts/build.mjs#L32)*

### `(module top-level)`

Creates directory `scratchDir`.

*Source: [build.mjs:33](../../../../packages/studio/scripts/build.mjs#L33)*

### `pruneStaleCompiled(dir, rootDir, sourceExts)`

*Takes `dir`, `rootDir`, and `sourceExts`.*

```mermaid
flowchart TD
    s1(["pruneStaleCompiled"])
    s2{"!fs.existsSync(dir)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["For each entry in fs.readdirSync(dir, { withF…"]
    s2 --> s4
```

- Returns if `!fs.existsSync(dir)`.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Builds a temporary path alongside the destination.
  - When `entry.isDirectory()`:
    - Calls `pruneStaleCompiled(abs, rootDir, sourceExts)`.
    - If `fs.readdirSync(abs).length` is 0, calls `fs.rmdirSync(abs)`.
    - Skips to the next iteration.
  - When `/\.(?:js|d\.ts|js\.map|d\.ts\.map)$/.test(entry.name)`:
    - Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts(?:\.map)?|\.js(?:\.map)?)$/, "")`.
    - If `!sourceExts.some((ext) => fs.existsSync(path.join(packagesDir, rel + ext)))`, calls `fs.rmSync(abs, { force: true })`.

*Source: [build.mjs:35–50](../../../../packages/studio/scripts/build.mjs#L35-L50)*

### `copyStdSpecs(srcDir, destDir)`

*Takes `srcDir` and `destDir`.*

Calls `fs.rmSync(destDir, { recursive: true, force: true })`, then calls `fs.cpSync(srcDir, destDir, { recursive: true })`.

*Source: [build.mjs:52–55](../../../../packages/studio/scripts/build.mjs#L52-L55)*

### `(module top-level)`

Calls `pruneStaleCompiled(compiledOutDir, compiledOutDir, [".ts", ".tsx", ".vibe", ".vibex"])`.

*Source: [build.mjs:57](../../../../packages/studio/scripts/build.mjs#L57)*

### `(module top-level)`

Calls `pruneStaleCompiled(declarationsDir, declarationsDir, [".vibe", ".vibex", ".ts", ".tsx"])`.

*Source: [build.mjs:58](../../../../packages/studio/scripts/build.mjs#L58)*

### `tsconfig`

| Key | Value |
| :--- | :--- |
| `compilerOptions` | { target: "es2023", module: "nodenext", strict: true, incremental: … |
| `include` | [ path.join(studioDir, "src", "main.vibe"), path.join(studioDir, "g… |
| `vibe` | { sidecarDir: declarationsDir, } |

*Source: [build.mjs:60–83](../../../../packages/studio/scripts/build.mjs#L60-L83)*

### `(module top-level)`

If `!fs.existsSync(buildTsconfig)` or `fs.readFileSync(buildTsconfig, "utf8")` is not the tsconfig text, writes file `buildTsconfig`.

*Source: [build.mjs:85–87](../../../../packages/studio/scripts/build.mjs#L85-L87)*

### `(module top-level)`

If the stdout exists, calls `process.stdout.write(stdout)`.

*Source: [build.mjs:93](../../../../packages/studio/scripts/build.mjs#L93)*

### `(module top-level)`

If the stderr exists, calls `process.stderr.write(stderr)`.

*Source: [build.mjs:94](../../../../packages/studio/scripts/build.mjs#L94)*

### `mainEntry`

Builds a temporary path alongside the destination.

*Source: [build.mjs:96](../../../../packages/studio/scripts/build.mjs#L96)*

### `(module top-level)`

Throws an error (`Expected compiled Studio entry at ${mainEntry}`) if `!fs.existsSync(mainEntry)`.

*Source: [build.mjs:97–99](../../../../packages/studio/scripts/build.mjs#L97-L99)*

### `(module top-level)`

Reads `process.env.STUDIO_VIBE_OUT = compiledOutDir`.

*Source: [build.mjs:101](../../../../packages/studio/scripts/build.mjs#L101)*

### `buildPageTask()`

Awaits `viteBuild({ configFile: path.join(studioDir, "vite.config.ts") })`, then calls `verifyPageFiles(pageDir)`.

*Source: [build.mjs:103–106](../../../../packages/studio/scripts/build.mjs#L103-L106)*

### `buildServerTask()`

Awaits `esbuild({ entryPoints: [mainEntry], nodePaths: [path.join(packagesDir, "vibestack", "no…`, then calls `fs.chmodSync(serverOut, 0o755)`.

*Source: [build.mjs:108–132](../../../../packages/studio/scripts/build.mjs#L108-L132)*

### `(module top-level)`

Runs `buildPageTask()` and `buildServerTask()` concurrently.

*Source: [build.mjs:134](../../../../packages/studio/scripts/build.mjs#L134)*

### `stdSource`

Builds a temporary path alongside the destination.

*Source: [build.mjs:135](../../../../packages/studio/scripts/build.mjs#L135)*

### `(module top-level)`

If `fs.existsSync(stdSource)`, calls `copyStdSpecs(stdSource, path.join(distDir, "std"))`.

*Source: [build.mjs:136–138](../../../../packages/studio/scripts/build.mjs#L136-L138)*
