# build.mjs

*Source: [packages/studio/scripts/build.mjs](../../../../packages/studio/scripts/build.mjs) · TypeScript · rev `2df1d680be0d`*

## Behavior

### `execFileAsync`

Calls `promisify(execFile)` (as `execFileAsync`).

*Source: [build.mjs:11](../../../../packages/studio/scripts/build.mjs#L11)*

### `studioDir`

Calls `path.resolve(import.meta.dirname, "..")` (as `studioDir`).

*Source: [build.mjs:13](../../../../packages/studio/scripts/build.mjs#L13)*

### `packagesDir`

Calls `path.resolve(studioDir, "..")` (as `packagesDir`).

*Source: [build.mjs:14](../../../../packages/studio/scripts/build.mjs#L14)*

### `distDir`

Calls `path.join(studioDir, "dist")` (as `distDir`).

*Source: [build.mjs:15](../../../../packages/studio/scripts/build.mjs#L15)*

### `pageDir`

Calls `path.join(distDir, "page")` (as `pageDir`).

*Source: [build.mjs:16](../../../../packages/studio/scripts/build.mjs#L16)*

### `serverOut`

Calls `path.join(distDir, "server.mjs")` (as `serverOut`).

*Source: [build.mjs:17](../../../../packages/studio/scripts/build.mjs#L17)*

### `scratchDir`

Calls `path.join(studioDir, ".vibe", "server-build")` (as `scratchDir`).

*Source: [build.mjs:18](../../../../packages/studio/scripts/build.mjs#L18)*

### `compiledOutDir`

Calls `path.join(scratchDir, "out")` (as `compiledOutDir`).

*Source: [build.mjs:19](../../../../packages/studio/scripts/build.mjs#L19)*

### `declarationsDir`

Calls `path.join(scratchDir, "declarations")` (as `declarationsDir`).

*Source: [build.mjs:20](../../../../packages/studio/scripts/build.mjs#L20)*

### `buildTsconfig`

Calls `path.join(scratchDir, "tsconfig.json")` (as `buildTsconfig`).

*Source: [build.mjs:21](../../../../packages/studio/scripts/build.mjs#L21)*

### `requireFromStudio`

Calls `createRequire(path.join(studioDir, "package.json"))` (as `requireFromStudio`).

*Source: [build.mjs:22](../../../../packages/studio/scripts/build.mjs#L22)*

### `resolveVibelangBin()`

- Calls `requireFromStudio.resolve("vibelang/package.json")` (as `pkgPath`).
- Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))` (as `pkg`).
- Sets `rel` to `pkg.bin` when `pkg.bin` is a string, otherwise `pkg.bin?.vibelang`.
- Throws `Error` if `rel` is missing or false.
- Returns the result of `path.resolve(path.dirname(pkgPath), rel)`.

*Source: [build.mjs:24–30](../../../../packages/studio/scripts/build.mjs#L24-L30)*

### `(module top-level)`

Calls `fs.mkdirSync(distDir, { recursive: true })`.

*Source: [build.mjs:32](../../../../packages/studio/scripts/build.mjs#L32)*

### `(module top-level)`

Calls `fs.mkdirSync(scratchDir, { recursive: true })`.

*Source: [build.mjs:33](../../../../packages/studio/scripts/build.mjs#L33)*

### `pruneStaleCompiled(dir, rootDir, sourceExts)`

*Takes `dir`, `rootDir`, and `sourceExts`.*

- Returns if `!fs.existsSync(dir)`.
- **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
  - Calls `path.join(dir, entry.name)` (as `abs`).
  - **If** `entry.isDirectory()`:
    - Calls `pruneStaleCompiled(abs, rootDir, sourceExts)`.
    - If `fs.readdirSync(abs).length` is `0`, calls `fs.rmdirSync(abs)`.
    - Skips to the next iteration.
  - If `!/\.(?:js|d\.ts|js\.map|d\.ts\.map)$/.test(entry.name)`, skips to the next iteration.
  - Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts(?:\.map)?|\.js(?:\.map)?)$/, "")` (as `rel`).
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

### `(IfStatement)()`

Reads `if (!fs.existsSync(buildTsconfig) || fs.readFileSync(buildTsconfig, "utf8") !== tsconfigText) { fs.…`.

*Source: [build.mjs:85–87](../../../../packages/studio/scripts/build.mjs#L85-L87)*

### `(IfStatement)()`

Reads `if (stdout) process.stdout.write(stdout);`.

*Source: [build.mjs:93](../../../../packages/studio/scripts/build.mjs#L93)*

### `(IfStatement)()`

Reads `if (stderr) process.stderr.write(stderr);`.

*Source: [build.mjs:94](../../../../packages/studio/scripts/build.mjs#L94)*

### `mainEntry`

Calls `path.join(compiledOutDir, "studio", "src", "main.js")` (as `mainEntry`).

*Source: [build.mjs:96](../../../../packages/studio/scripts/build.mjs#L96)*

### `(IfStatement)()`

Reads `if (!fs.existsSync(mainEntry)) { throw new Error(`Expected compiled Studio entry at ${mainEntry}`);…`.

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

Calls `path.join(packagesDir, "vibestack", "src", "std")` (as `stdSource`).

*Source: [build.mjs:135](../../../../packages/studio/scripts/build.mjs#L135)*

### `(IfStatement)()`

Reads `if (fs.existsSync(stdSource)) { copyStdSpecs(stdSource, path.join(distDir, "std")); }`.

*Source: [build.mjs:136–138](../../../../packages/studio/scripts/build.mjs#L136-L138)*
