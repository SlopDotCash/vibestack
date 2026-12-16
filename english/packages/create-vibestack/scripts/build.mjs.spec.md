# Module Specification: `build.mjs`

- **Source:** `packages/create-vibestack/scripts/build.mjs` (TypeScript, rev `70505896ed00`)
- **Coverage:** 17 explained · 0 partial · 1 opaque (18 declarations)

## Behaviors

### `syncDirectory` (function)

- **Inputs:** `srcDir: any`, `destDir: any`, `options: {}`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `{ mapName = (name) => name }` to `options`.
2. Sets `keep` to `new Set()`.
3. Sets `ensuredDir` to `false`.
4. **Loops (for-of)** over `const entry of fs.readdirSync(srcDir, { withFileTypes: true })`:
   1. **If** `excludedEntry(entry.name)`:
      1. **[Opaque expression]** `continue;` (`build.mjs:L13`).
   2. Stores as `srcPath`: Calls `path.join(srcDir, entry.name)`.
   3. Stores as `destName`: Calls `mapName(entry.name)`.
   4. Stores as `destPath`: Calls `path.join(destDir, destName)`.
   5. **If** `entry.isDirectory()`:
      1. **If** `syncDirectory(srcPath, destPath, options)`:
         1. Calls `keep.add(destName)`.
         2. Mutates state: ensuredDir = true.
      **Otherwise:**
         1. **If** `entry.isFile()`:
            1. **If** `!ensuredDir`:
               1. Calls `fs.mkdirSync(destDir, { recursive: true })`.
               2. Mutates state: ensuredDir = true.
            2. Calls `keep.add(destName)`.
            3. Stores as `destStat`: Calls `fs.statSync(destPath, { throwIfNoEntry: false })`.
            4. Stores as `srcStat`: Calls `fs.statSync(srcPath)`.
            5. Sets `same` to `destStat !== undefined && destStat.isFile() && destStat.size === srcStat.size && fs…`.
            6. **If** `!same`:
               1. Calls `fs.copyFileSync(srcPath, destPath, fs.constants.COPYFILE_FICLONE)`.
5. **If** `keep.size === 0`:
   1. Calls `fs.rmSync(destDir, { recursive: true, force: true })`.
   2. Returns `false`.
6. **If** `fs.existsSync(destDir)`:
   1. **Loops (for-of)** over `const existing of fs.readdirSync(destDir, { withFileTypes: true })`:
      1. **If** `!keep.has(existing.name)`:
         1. Calls `fs.rmSync(path.join(destDir, existing.name), { recursive: true, force: true })`.
7. Returns `true`.

<details>
<summary>Details & Provenance (`build.mjs:L8-L49`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/scripts/build.mjs:8-49` (offsets `234..1743`, hash `f4fe2c3b1fc9`)

</details>

### `pkgDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `pkgDir`: Calls `path.resolve(import.meta.dirname, "..")`.

<details>
<summary>Details & Provenance (`build.mjs:L51`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:51-51` (offsets `1745..1800`, hash `a3bb4c4e78c8`)

</details>

### `srcDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `srcDir`: Calls `path.join(pkgDir, "src")`.

<details>
<summary>Details & Provenance (`build.mjs:L52`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:52-52` (offsets `1801..1841`, hash `bbb730ff70c8`)

</details>

### `distDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `distDir`: Calls `path.join(pkgDir, "dist")`.

<details>
<summary>Details & Provenance (`build.mjs:L53`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:53-53` (offsets `1842..1884`, hash `37f7dbc9ea44`)

</details>

### `cacheDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `cacheDir`: Calls `path.join(pkgDir, ".cache")`.

<details>
<summary>Details & Provenance (`build.mjs:L54`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:54-54` (offsets `1885..1930`, hash `5cc170b37f19`)

</details>

### `buildInfo` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buildInfo`: Calls `path.join(cacheDir, "build.tsbuildinfo")`.

<details>
<summary>Details & Provenance (`build.mjs:L55`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:55-55` (offsets `1931..1990`, hash `28e2b81da9f9`)

</details>

### `bundledTemplateDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `bundledTemplateDir`: Calls `path.join(pkgDir, "template")`.

<details>
<summary>Details & Provenance (`build.mjs:L56`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:56-56` (offsets `1991..2048`, hash `4f6306591ebf`)

</details>

### `sourceTemplateDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `sourceTemplateDir`: Calls `path.resolve(pkgDir, "..", "..", "template")`.

<details>
<summary>Details & Provenance (`build.mjs:L57`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:57-57` (offsets `2049..2120`, hash `705533569177`)

</details>

### `bundledTargetsDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `bundledTargetsDir`: Calls `path.join(pkgDir, "targets")`.

<details>
<summary>Details & Provenance (`build.mjs:L58`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:58-58` (offsets `2121..2176`, hash `581644007542`)

</details>

### `sourceTargetsDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `sourceTargetsDir`: Calls `path.resolve(pkgDir, "..", "..", "targets")`.

<details>
<summary>Details & Provenance (`build.mjs:L59`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:59-59` (offsets `2177..2246`, hash `62b8410c867d`)

</details>

### `tscBin` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `tscBin`: Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")`.

<details>
<summary>Details & Provenance (`build.mjs:L60`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/scripts/build.mjs:60-60` (offsets `2247..2323`, hash `9cb39fdc8807`)

</details>

### `removeOrphanedOutputs` (function)

- **Inputs:** `dir: any`, `rootDir: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const item of fs.readdirSync(dir, { withFileTypes: true })`:
   1. Stores as `abs`: Calls `path.join(dir, item.name)`.
   2. **If** `item.isDirectory()`:
      1. Calls `removeOrphanedOutputs(abs, rootDir)`.
      2. **If** `fs.readdirSync(abs).length === 0`:
         1. Calls `fs.rmdirSync(abs)`.
      3. **[Opaque expression]** `continue;` (`build.mjs:L68`).
   3. **If** `!/\.(?:js|d\.ts)$/.test(item.name)`:
      1. **[Opaque expression]** `continue;` (`build.mjs:L70`).
   4. Stores as `sourceRel`: Calls `path.relative(rootDir, abs).replace(/(?:\.d\.ts|\.js)$/, ".ts")`.
   5. **If** `!fs.existsSync(path.join(srcDir, sourceRel))`:
      1. Calls `fs.rmSync(abs, { force: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L62-L74`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/scripts/build.mjs:62-74` (offsets `2325..2875`, hash `b0e6197103a7`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(distDir, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L76`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/build.mjs:76-76` (offsets `2877..2920`, hash `c06b002718b3`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(cacheDir, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L77`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/build.mjs:77-77` (offsets `2921..2965`, hash `54b5bf198ff3`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `removeOrphanedOutputs(distDir, distDir)`.

<details>
<summary>Details & Provenance (`build.mjs:L78`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/build.mjs:78-78` (offsets `2966..3006`, hash `d89e0924cd64`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!fs.existsSync(sourceTemplateDir)) { throw new Error(`Starter template directory not found: ${s…` (`build.mjs:L80-L82`).

<details>
<summary>Details & Provenance (`build.mjs:L80-L82`, status: opaque)</summary>

- Source span: `packages/create-vibestack/scripts/build.mjs:80-82` (offsets `3008..3131`, hash `6f5b4287de18`)

</details>

### `runTsc` (function)

- **Contract (declared/inferred):** Returns `Promise<any>`

**Execution sequence:**
1. Returns `new Promise((resolve, reject) => { const child = spawn( process.execPath, [ tscBin, "-p",…`.

<details>
<summary>Details & Provenance (`build.mjs:L84-L104`, status: explained)</summary>

- Raw return type: `Promise<any>`
- Source span: `packages/create-vibestack/scripts/build.mjs:84-104` (offsets `3133..3642`, hash `723e0819ebcd`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **Runs concurrently**: `runTsc().then(() => { const cliOut = path.join(distDir, "cl…`, `Promise.resolve().then(() => { syncDirectory(sourceTemplate…`, `Promise.resolve().then(() => { if (fs.existsSync(sourceTarg…`

<details>
<summary>Details & Provenance (`build.mjs:L106-L127`, status: explained)</summary>

- Source span: `packages/create-vibestack/scripts/build.mjs:106-127` (offsets `3644..4382`, hash `38a9954c1069`)

</details>
