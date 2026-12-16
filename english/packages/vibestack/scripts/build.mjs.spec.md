# Module Specification: `build.mjs`

- **Source:** `packages/vibestack/scripts/build.mjs` (TypeScript, rev `fe47c45c1c8c`)
- **Coverage:** 24 explained · 0 partial · 4 opaque (28 declarations)

## Behaviors

### `pkgRoot` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `pkgRoot`: Calls `path.resolve(import.meta.dirname, "..")`.

<details>
<summary>Details & Provenance (`build.mjs:L7`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:7-7` (offsets `189..245`, hash `3d445137ae49`)

</details>

### `repoRoot` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `repoRoot`: Calls `path.resolve(pkgRoot, "../..")`.

<details>
<summary>Details & Provenance (`build.mjs:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:8-8` (offsets `246..294`, hash `bfee10d91dc3`)

</details>

### `srcDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `srcDir`: Calls `path.join(pkgRoot, "src")`.

<details>
<summary>Details & Provenance (`build.mjs:L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:9-9` (offsets `295..336`, hash `27b1f57d465f`)

</details>

### `distDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `distDir`: Calls `path.join(pkgRoot, "dist")`.

<details>
<summary>Details & Provenance (`build.mjs:L10`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:10-10` (offsets `337..380`, hash `b434ad7fb1cd`)

</details>

### `cacheDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `cacheDir`: Calls `path.join(pkgRoot, ".cache")`.

<details>
<summary>Details & Provenance (`build.mjs:L11`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:11-11` (offsets `381..427`, hash `d3b70ada66fc`)

</details>

### `stageDist` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `stageDist`: Calls `path.join(cacheDir, "dist-stage")`.

<details>
<summary>Details & Provenance (`build.mjs:L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:12-12` (offsets `428..480`, hash `5a57be612e0b`)

</details>

### `buildInfo` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buildInfo`: Calls `path.join(cacheDir, "build.tsbuildinfo")`.

<details>
<summary>Details & Provenance (`build.mjs:L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:13-13` (offsets `481..540`, hash `28e2b81da9f9`)

</details>

### `assetsDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `assetsDir`: Calls `path.join(pkgRoot, "assets")`.

<details>
<summary>Details & Provenance (`build.mjs:L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:14-14` (offsets `541..588`, hash `7c795d8c270a`)

</details>

### `tscBin` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `tscBin`: Calls `createRequire(import.meta.url).resolve("typescript/bin/tsc")`.

<details>
<summary>Details & Provenance (`build.mjs:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:16-16` (offsets `590..666`, hash `9cb39fdc8807`)

</details>

### `filesEqual` (function)

- **Inputs:** `a: any`, `b: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `statB`: Calls `fs.statSync(b, { throwIfNoEntry: false })`.
2. **If** `!statB?.isFile() || fs.statSync(a).size !== statB.size`:
   1. Returns `false`.
3. Returns result of: Calls `fs.readFileSync(a).equals(fs.readFileSync(b))`.

<details>
<summary>Details & Provenance (`build.mjs:L18-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:18-22` (offsets `668..888`, hash `3ab3ebba52c5`)

</details>

### `syncFile` (function)

- **Inputs:** `from: any`, `to: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(to), { recursive: true })`.
2. **If** `!filesEqual(from, to)`:
   1. Calls `fs.copyFileSync(from, to)`.

<details>
<summary>Details & Provenance (`build.mjs:L24-L29`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/scripts/build.mjs:24-29` (offsets `890..1042`, hash `47a2647a2dc6`)

</details>

### `collectFiles` (function)

- **Inputs:** `rootDir: any`, `filter: () => boolean`, `rel: string`, `out: Map<any, any>`
- **Contract (declared/inferred):** Returns `Map<any, any>`

**Execution sequence:**
1. **If** `!fs.existsSync(rootDir)`:
   1. Returns `out`.
2. **Loops (for-of)** over `const entry of fs.readdirSync(rootDir, { withFileTypes: true })`:
   1. Stores as `srcPath`: Calls `path.join(rootDir, entry.name)`.
   2. **If** `!filter(srcPath, entry)`:
      1. **[Opaque expression]** `continue;` (`build.mjs:L35`).
   3. Sets `nextRel` to `rel ? path.join(rel, entry.name) : entry.name`.
   4. **If** `entry.isDirectory()`:
      1. Calls `collectFiles(srcPath, filter, nextRel, out)`.
      **Otherwise:**
         1. **If** `entry.isFile()`:
            1. Mutates state: Stores `nextRel` → `srcPath` in `out`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`build.mjs:L31-L44`, status: explained)</summary>

- Raw return type: `Map<any, any>`
- Source span: `packages/vibestack/scripts/build.mjs:31-44` (offsets `1044..1577`, hash `19ad0a9d0782`)

</details>

### `pruneExtras` (function)

- **Inputs:** `targetDir: any`, `expected: any`, `rel: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(targetDir)`:
   1. Returns `void`.
2. **Loops (for-of)** over `const entry of fs.readdirSync(targetDir, { withFileTypes: true })`:
   1. Sets `nextRel` to `rel ? path.join(rel, entry.name) : entry.name`.
   2. Stores as `full`: Calls `path.join(targetDir, entry.name)`.
   3. **If** `entry.isDirectory()`:
      1. Calls `pruneExtras(full, expected, nextRel)`.
      2. **If** `fs.readdirSync(full).length === 0`:
         1. Calls `fs.rmdirSync(full)`.
      **Otherwise:**
         1. **If** `!expected.has(nextRel)`:
            1. Calls `fs.rmSync(full, { force: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L46-L58`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/scripts/build.mjs:46-58` (offsets `1579..2100`, hash `f2ca7c7881c5`)

</details>

### `syncTree` (function)

- **Inputs:** `filesMap: any`, `destDir: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(destDir, { recursive: true })`.
2. **Loops (for-of)** over `const [rel, srcPath] of filesMap`:
   1. Calls `syncFile(srcPath, path.join(destDir, rel))`.
3. Calls `pruneExtras(destDir, filesMap)`.

<details>
<summary>Details & Provenance (`build.mjs:L60-L66`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/scripts/build.mjs:60-66` (offsets `2102..2317`, hash `0df6c5216826`)

</details>

### `pruneStaleStageOutputs` (function)

- **Inputs:** `dir: any`, `rel: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `void`.
2. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
   1. Sets `nextRel` to `rel ? path.join(rel, entry.name) : entry.name`.
   2. Stores as `full`: Calls `path.join(dir, entry.name)`.
   3. **If** `entry.isDirectory()`:
      1. Calls `pruneStaleStageOutputs(full, nextRel)`.
      2. **If** `fs.readdirSync(full).length === 0`:
         1. Calls `fs.rmdirSync(full)`.
      **Otherwise:**
         1. **If** `entry.name.endsWith(".js") || entry.name.endsWith(".d.ts")`:
            1. Stores as `stem`: Calls `nextRel.replace(/(?:\.d\.ts|\.js)$/, ".ts")`.
            2. **If** `!fs.existsSync(path.join(srcDir, stem))`:
               1. Calls `fs.rmSync(full, { force: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L68-L83`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/scripts/build.mjs:68-83` (offsets `2319..2981`, hash `7fa397f0a65b`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `fs.mkdirSync(stageDist, { recursive: true })`.

<details>
<summary>Details & Provenance (`build.mjs:L85`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:85-85` (offsets `2983..3028`, hash `d194982afc47`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `pruneStaleStageOutputs(stageDist)`.

<details>
<summary>Details & Provenance (`build.mjs:L86`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:86-86` (offsets `3029..3063`, hash `d1201c9fbd57`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `execFileSync( process.execPath, [ tscBin, "-p", path.join(pkgRoot, "tsconfig.build.json…`.

<details>
<summary>Details & Provenance (`build.mjs:L88-L101`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:88-101` (offsets `3065..3309`, hash `7af67df2e7db`)

</details>

### `distFiles` (value)

- **Contract (declared/inferred):** Returns `Map<any, any>`

**Execution sequence:**
1. Stores as `distFiles`: Calls `collectFiles(stageDist)`.

<details>
<summary>Details & Provenance (`build.mjs:L103`, status: explained)</summary>

- Raw return type: `Map<any, any>`
- Source span: `packages/vibestack/scripts/build.mjs:103-103` (offsets `3311..3353`, hash `9e85b85011c1`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Mutates state: Stores `path.join("proof", "lib.dfy")` → `path.join(srcDir, "proof/lib.dfy")` in `distFiles`.

<details>
<summary>Details & Provenance (`build.mjs:L104`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:104-104` (offsets `3354..3435`, hash `b8027ee97d3c`)

</details>

### `(ForOfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `for (const source of ["conformance.ts", "machine.ts"]) distFiles.set(source, path.join(srcDir, sour…` (`build.mjs:L105`).

<details>
<summary>Details & Provenance (`build.mjs:L105`, status: opaque)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:105-105` (offsets `3436..3540`, hash `5e53da2204b1`)

</details>

### `(ForOfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `for (const asset of ["bootstrap.sh", "shim.sh"]) distFiles.set(path.join("remote", asset), path.joi…` (`build.mjs:L106`).

<details>
<summary>Details & Provenance (`build.mjs:L106`, status: opaque)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:106-106` (offsets `3541..3668`, hash `b4e6f8f0d134`)

</details>

### `(ForOfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `for (const [rel, srcPath] of collectFiles(path.join(srcDir, "std"))) { distFiles.set(path.join("std…` (`build.mjs:L107-L109`).

<details>
<summary>Details & Provenance (`build.mjs:L107-L109`, status: opaque)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:107-109` (offsets `3669..3790`, hash `c2baa8a98490`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `syncTree(distFiles, distDir)`.

<details>
<summary>Details & Provenance (`build.mjs:L110`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:110-110` (offsets `3791..3820`, hash `bb645f38202d`)

</details>

### `specOut` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `specOut`: Calls `path.join(distDir, "spec.js")`.

<details>
<summary>Details & Provenance (`build.mjs:L112`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/scripts/build.mjs:112-112` (offsets `3822..3868`, hash `170bbd2651a1`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if ((fs.statSync(specOut).mode & 0o777) !== 0o755) { fs.chmodSync(specOut, 0o755); }` (`build.mjs:L113-L115`).

<details>
<summary>Details & Provenance (`build.mjs:L113-L115`, status: opaque)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:113-115` (offsets `3869..3955`, hash `35871e2115cb`)

</details>

### `syncFromRepo` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `canonicalSkills`: Calls `path.join(repoRoot, ".agents/skills")`.
2. **If** `!fs.existsSync(canonicalSkills)`:
   1. Returns `void`.
3. Stores as `targetSkills`: Calls `path.join(assetsDir, "skills")`.
4. Stores as `skillFiles`: Calls `collectFiles(canonicalSkills, (source) => path.basename(source) !== ".DS_Store")`.
5. Calls `syncTree(skillFiles, targetSkills)`.
6. **Loops (for-of)** over `const [from, to] of [ [path.join(repoRoot, ".agents/claude-settings.j…`:
   1. **If** `fs.existsSync(from)`:
      1. Calls `syncFile(from, to)`.

<details>
<summary>Details & Provenance (`build.mjs:L117-L135`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/scripts/build.mjs:117-135` (offsets `3957..4880`, hash `40917b842bde`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `syncFromRepo()`.

<details>
<summary>Details & Provenance (`build.mjs:L137`, status: explained)</summary>

- Source span: `packages/vibestack/scripts/build.mjs:137-137` (offsets `4882..4897`, hash `e9f6f985cb0d`)

</details>
