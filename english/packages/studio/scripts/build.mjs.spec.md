# Module Specification: `build.mjs`

- **Source:** `packages/studio/scripts/build.mjs` (TypeScript, rev `2df1d680be0d`)
- **Coverage:** 25 explained · 0 partial · 7 opaque (32 declarations)

## Behaviors

### `execFileAsync` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `execFileAsync`: Calls `promisify(execFile)`.

<details>
<summary>Details & Provenance (`build.mjs:L11`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:11-11` (offsets `362..404`, hash `4b3b772732d0`)

</details>

### `studioDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `studioDir`: Calls `path.resolve(import.meta.dirname, "..")`.

<details>
<summary>Details & Provenance (`build.mjs:L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:13-13` (offsets `406..464`, hash `bda9866c1c98`)

</details>

### `packagesDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `packagesDir`: Calls `path.resolve(studioDir, "..")`.

<details>
<summary>Details & Provenance (`build.mjs:L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:14-14` (offsets `465..515`, hash `d58857122dc9`)

</details>

### `distDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `distDir`: Calls `path.join(studioDir, "dist")`.

<details>
<summary>Details & Provenance (`build.mjs:L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:15-15` (offsets `516..561`, hash `a259f0333c4b`)

</details>

### `pageDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `pageDir`: Calls `path.join(distDir, "page")`.

<details>
<summary>Details & Provenance (`build.mjs:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:16-16` (offsets `562..605`, hash `efe23d8ab79c`)

</details>

### `serverOut` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `serverOut`: Calls `path.join(distDir, "server.mjs")`.

<details>
<summary>Details & Provenance (`build.mjs:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:17-17` (offsets `606..657`, hash `59d170aaacad`)

</details>

### `scratchDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `scratchDir`: Calls `path.join(studioDir, ".vibe", "server-build")`.

<details>
<summary>Details & Provenance (`build.mjs:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:18-18` (offsets `658..723`, hash `3261fb947b43`)

</details>

### `compiledOutDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `compiledOutDir`: Calls `path.join(scratchDir, "out")`.

<details>
<summary>Details & Provenance (`build.mjs:L19`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:19-19` (offsets `724..776`, hash `811f75479de8`)

</details>

### `declarationsDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `declarationsDir`: Calls `path.join(scratchDir, "declarations")`.

<details>
<summary>Details & Provenance (`build.mjs:L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:20-20` (offsets `777..839`, hash `0e507ed77449`)

</details>

### `buildTsconfig` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buildTsconfig`: Calls `path.join(scratchDir, "tsconfig.json")`.

<details>
<summary>Details & Provenance (`build.mjs:L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:21-21` (offsets `840..901`, hash `9dc3296639c0`)

</details>

### `requireFromStudio` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `requireFromStudio`: Calls `createRequire(path.join(studioDir, "package.json"))`.

<details>
<summary>Details & Provenance (`build.mjs:L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:22-22` (offsets `902..980`, hash `256e7e6e002e`)

</details>

### `resolveVibelangBin` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `pkgPath`: Calls `requireFromStudio.resolve("vibelang/package.json")`.
2. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
3. Sets `rel` to `typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.vibelang`.
4. **If** `!rel`:
   1. **Throws** `new Error(`vibelang package at ${pkgPath} declares no bin entry`)`.
5. Returns result of: Calls `path.resolve(path.dirname(pkgPath), rel)`.

<details>
<summary>Details & Provenance (`build.mjs:L24-L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:24-30` (offsets `982..1354`, hash `7bfcbd4941dd`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(distDir, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L32`, status: explained)</summary>

- Source span: `packages/studio/scripts/build.mjs:32-32` (offsets `1356..1399`, hash `c06b002718b3`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(scratchDir, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L33`, status: explained)</summary>

- Source span: `packages/studio/scripts/build.mjs:33-33` (offsets `1400..1446`, hash `fc3aac28a1fe`)

</details>

### `pruneStaleCompiled` (function)

- **Inputs:** `dir: any`, `rootDir: any`, `sourceExts: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `void`.
2. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
   1. Stores as `abs`: Calls `path.join(dir, entry.name)`.
   2. **If** `entry.isDirectory()`:
      1. Calls `pruneStaleCompiled(abs, rootDir, sourceExts)`.
      2. **If** `fs.readdirSync(abs).length === 0`:
         1. Calls `fs.rmdirSync(abs)`.
      3. **[Opaque expression]** `continue;` (`build.mjs:L42`).
   3. **If** `!/\.(?:js|d\.ts|js\.map|d\.ts\.map)$/.test(entry.name)`:
      1. **[Opaque expression]** `continue;` (`build.mjs:L44`).
   4. Stores as `rel`: Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts(?:\.map)?|\.js(?:\.map)?)$/, "")`.
   5. **If** `!sourceExts.some((ext) => fs.existsSync(path.join(packagesDir, rel + ext)))`:
      1. Calls `fs.rmSync(abs, { force: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L35-L50`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/scripts/build.mjs:35-50` (offsets `1448..2130`, hash `aaaa9a770744`)

</details>

### `copyStdSpecs` (function)

- **Inputs:** `srcDir: any`, `destDir: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.rmSync(destDir, { recursive: true, force: true })`.
2. Calls `fs.cpSync(srcDir, destDir, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L52-L55`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/scripts/build.mjs:52-55` (offsets `2132..2281`, hash `48ec7def1323`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `pruneStaleCompiled(compiledOutDir, compiledOutDir, [".ts", ".tsx", ".vibe", ".vibex"])`.

<details>
<summary>Details & Provenance (`build.mjs:L57`, status: explained)</summary>

- Source span: `packages/studio/scripts/build.mjs:57-57` (offsets `2283..2370`, hash `77d431aa7895`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `pruneStaleCompiled(declarationsDir, declarationsDir, [".vibe", ".vibex", ".ts", ".tsx"])`.

<details>
<summary>Details & Provenance (`build.mjs:L58`, status: explained)</summary>

- Source span: `packages/studio/scripts/build.mjs:58-58` (offsets `2371..2460`, hash `0fbc94bf735e`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!fs.existsSync(buildTsconfig) || fs.readFileSync(buildTsconfig, "utf8") !== tsconfigText) { fs.…` (`build.mjs:L85-L87`).

<details>
<summary>Details & Provenance (`build.mjs:L85-L87`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:85-87` (offsets `3142..3288`, hash `0c72b7028057`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (stdout) process.stdout.write(stdout);` (`build.mjs:L93`).

<details>
<summary>Details & Provenance (`build.mjs:L93`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:93-93` (offsets `3455..3496`, hash `d78b63dccbe7`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (stderr) process.stderr.write(stderr);` (`build.mjs:L94`).

<details>
<summary>Details & Provenance (`build.mjs:L94`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:94-94` (offsets `3497..3538`, hash `d9fe239ddd4e`)

</details>

### `mainEntry` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `mainEntry`: Calls `path.join(compiledOutDir, "studio", "src", "main.js")`.

<details>
<summary>Details & Provenance (`build.mjs:L96`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:96-96` (offsets `3540..3612`, hash `a879f33b5df9`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!fs.existsSync(mainEntry)) { throw new Error(`Expected compiled Studio entry at ${mainEntry}`);…` (`build.mjs:L97-L99`).

<details>
<summary>Details & Provenance (`build.mjs:L97-L99`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:97-99` (offsets `3613..3716`, hash `baf6b143cb21`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `process.env.STUDIO_VIBE_OUT = compiledOutDir` (`build.mjs:L101`).

<details>
<summary>Details & Provenance (`build.mjs:L101`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:101-101` (offsets `3718..3763`, hash `fc6575e5b2b3`)

</details>

### `buildPageTask` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `viteBuild({ configFile: path.join(studioDir, "vite.config.ts") })`.
2. Calls `verifyPageFiles(pageDir)`.

<details>
<summary>Details & Provenance (`build.mjs:L103-L106`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/scripts/build.mjs:103-106` (offsets `3765..3906`, hash `5f59299d4721`)

</details>

### `buildServerTask` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `esbuild({ entryPoints: [mainEntry], nodePaths: [path.join(packagesDir, "vibestack", "no…`.
2. Calls `fs.chmodSync(serverOut, 0o755)`.

<details>
<summary>Details & Provenance (`build.mjs:L108-L132`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/scripts/build.mjs:108-132` (offsets `3908..4619`, hash `ffa28f1d7460`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **Runs concurrently**: `buildPageTask()`, `buildServerTask()`

<details>
<summary>Details & Provenance (`build.mjs:L134`, status: explained)</summary>

- Source span: `packages/studio/scripts/build.mjs:134-134` (offsets `4621..4677`, hash `803781b7d283`)

</details>

### `stdSource` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `stdSource`: Calls `path.join(packagesDir, "vibestack", "src", "std")`.

<details>
<summary>Details & Provenance (`build.mjs:L135`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/scripts/build.mjs:135-135` (offsets `4678..4746`, hash `6584e22fc941`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (fs.existsSync(stdSource)) { copyStdSpecs(stdSource, path.join(distDir, "std")); }` (`build.mjs:L136-L138`).

<details>
<summary>Details & Provenance (`build.mjs:L136-L138`, status: opaque)</summary>

- Source span: `packages/studio/scripts/build.mjs:136-138` (offsets `4747..4834`, hash `f153f35f4f35`)

</details>
