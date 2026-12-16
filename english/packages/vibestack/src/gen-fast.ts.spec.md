# Module Specification: `gen-fast.ts`

- **Source:** `packages/vibestack/src/gen-fast.ts` (TypeScript, rev `18b17795b8dc`)
- **Coverage:** 60 explained · 0 partial · 0 opaque (60 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `GenManifestOutput` | `dir: string`, `entries: [string, string][] \| null` | `gen-fast.ts:L78-L81` |
| interface | `GenManifest` | `version: typeof GEN_MANIFEST_VERSION`, `key: string`, `outputs: GenManifestOutput[]` | `gen-fast.ts:L83-L87` |
| export interface | `Result` | `ok: boolean`, `stage: "model" \| "always" \| "sometimes" \| "replay" \| "types" \| "proof" \| "test…`, `summary: string`, `detail: string`, `where?: string`, `rules?: { file: string; key: string }[]` | `gen-fast.ts:L89-L97` |
| export interface | `CheckManifest` | `version: typeof CHECK_MANIFEST_VERSION`, `root: string`, `toolDir: string`, `envKey: string`, `includeExplore: boolean`, `toolStamps: [string, string][]`, `toolchainStamps: [string, string][]`, `watchedTrees: [string, boolean, [string, string][] \| null][]`, `extraFiles: [string, string][]`, `results: Result[]`, `next: string` | `gen-fast.ts:L99-L111` |

## Behaviors

### `ext` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ext`: Calls `path.extname(import.meta.filename)`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L40`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/gen-fast.ts:40-40` (offsets `1692..1739`, hash `8f2e59eb0824`)

</details>

### `digest` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(text).digest("hex")`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L72`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/gen-fast.ts:72-72` (offsets `3409..3490`, hash `439ae328634b`)

</details>

### `sha` (function)

- **Inputs:** `parts: string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `digest(JSON.stringify(parts))`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L73`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/gen-fast.ts:73-73` (offsets `3491..3557`, hash `c981136b65a1`)

</details>

### `GEN_MANIFEST_VERSION` (exported value)

- **Contract (declared/inferred):** Returns `3`

**Execution sequence:**
1. Sets `GEN_MANIFEST_VERSION` to `3`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L75`, status: explained)</summary>

- Raw return type: `3`
- Source span: `packages/vibestack/src/gen-fast.ts:75-75` (offsets `3559..3597`, hash `0e0ff498b98d`)

</details>

### `CHECK_MANIFEST_VERSION` (exported value)

- **Contract (declared/inferred):** Returns `3`

**Execution sequence:**
1. Sets `CHECK_MANIFEST_VERSION` to `3`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L76`, status: explained)</summary>

- Raw return type: `3`
- Source span: `packages/vibestack/src/gen-fast.ts:76-76` (offsets `3598..3638`, hash `adf7f98ead69`)

</details>

### `rootFilesForLangs` (function)

- **Inputs:** `langs: ReadonlySet<TargetLang>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `files` to `new Set<string>()`.
2. **Loops (for-of)** over `const lang of langs`:
   1. **Loops (for-of)** over `const name of ROOT_FILES_BY_LANG[lang]`:
      1. Calls `files.add(name)`.
3. Returns `[...files]`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L113-L119`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/gen-fast.ts:113-119` (offsets `4565..4793`, hash `cdfb7a7008f8`)

</details>

### `statInfo` (function)

- **Inputs:** `file: string`, `follow: boolean`
- **Contract (declared/inferred):** Returns `{ stamp: string; ctimeMs: number; isFile: boolean; isDir: boolean; isLink: boolean; } | undefined`

**Execution sequence:**
1. Sets `s` to `follow ? fs.statSync(file, { bigint: true, throwIfNoEntry: false }) : fs.lstatSync(…`.
2. **If** `!s`:
   1. Returns `undefined`.
3. Returns `{ stamp: formatStamp(s), ctimeMs: Number(s.ctimeNs) / 1e6, isFile: s.isFile(), isDir: s.i…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L121-L133`, status: explained)</summary>

- Raw return type: `{ stamp: string; ctimeMs: number; isFile: boolean; isDir: boolean; isLink: boolean; } | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:121-133` (offsets `4795..5287`, hash `08f106b99abb`)

</details>

### `stampOf` (function)

- **Inputs:** `file: string`, `follow: boolean`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `info`: Calls `statInfo(file, follow)`.
2. **If** `!info`:
   1. Returns `""`.
3. **If** `clock && info.ctimeMs > clock.maxCtimeMs`:
   1. Mutates state: clock.maxCtimeMs = info.ctimeMs.
4. **If** `info.isLink`:
   1. **Runs protected scope** with failure handling:
      1. Returns ``l:${info.stamp}:${fs.readlinkSync(file)}``.
      **On failure** (`any exception`):
         1. Returns ``l:${info.stamp}``.
5. Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

<details>
<summary>Details & Provenance (`gen-fast.ts:L135-L143`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/gen-fast.ts:135-143` (offsets `5289..5718`, hash `d010bed91295`)

</details>

### `stampEntrySafe` (function)

- **Inputs:** `file: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `info`: Calls `statInfo(file, false)`.
2. **If** `!info`:
   1. Returns `""`.
3. **If** `clock && info.ctimeMs > clock.maxCtimeMs`:
   1. Mutates state: clock.maxCtimeMs = info.ctimeMs.
4. **If** `info.isLink`:
   1. Stores as `target`: Calls `statInfo(file, true)`.
   2. **If** `!target?.isFile`:
      1. Returns `undefined`.
   3. **If** `clock && target.ctimeMs > clock.maxCtimeMs`:
      1. Mutates state: clock.maxCtimeMs = target.ctimeMs.
   4. **Runs protected scope** with failure handling:
      1. Returns ``l:${info.stamp}:${fs.readlinkSync(file)}->${fs.realpathSync(file)}:${target.stamp}``.
      **On failure** (`any exception`):
         1. Returns `undefined`.
5. Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

<details>
<summary>Details & Provenance (`gen-fast.ts:L145-L160`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:145-160` (offsets `5720..6377`, hash `974e7f3f157e`)

</details>

### `snapshotGenDir` (exported function)

- **Inputs:** `dir: string`, `skipRootExtras: boolean`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][] | null`

**Execution sequence:**
1. Stores as `info`: Calls `statInfo(dir, false)`.
2. **If** `!info?.isDir`:
   1. Returns `null`.
3. **If** `clock && info.ctimeMs > clock.maxCtimeMs`:
   1. Mutates state: clock.maxCtimeMs = info.ctimeMs.
4. Stores as `names`: Calls `fs.readdirSync(dir).filter((name) => !skipRootExtras || (name !== "traces" && name !== …`.
5. Returns result of: Calls `names.map((name): [string, string] => [name, stampOf(path.join(dir, name), false, clock…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L162-L168`, status: explained)</summary>

- Raw return type: `[string, string][] | null`
- Source span: `packages/vibestack/src/gen-fast.ts:162-168` (offsets `6379..6883`, hash `f0d9a567b3d7`)

</details>

### `sameManifestOutputs` (exported function)

- **Inputs:** `a: GenManifestOutput[]`, `b: GenManifestOutput[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `a.length !== b.length`:
   1. Returns `false`.
2. **Loops (for)** over `let i = 0; i < a.length; i++`:
   1. **If** `a[i].dir !== b[i].dir`:
      1. Returns `false`.
   2. Sets `ae` to `a[i].entries`.
   3. Sets `be` to `b[i].entries`.
   4. **If** `ae === null || be === null`:
      1. **If** `ae !== be`:
         1. Returns `false`.
      2. **[Opaque expression]** `continue;` (`gen-fast.ts:L176`).
   5. **If** `!sameEntries(ae, be)`:
      1. Returns `false`.
3. Returns `true`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L170-L180`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:170-180` (offsets `6885..7308`, hash `638db9eb2f9f`)

</details>

### `manifestFilesFor` (function)

- **Inputs:** `ownerCfg?: ResolvedOwnerConfig`, `activeLangs?: ReadonlySet<TargetLang>`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `langs` to `ownerCfg?.targets ?? activeLangs`.
2. **If** `!langs`:
   1. Returns `OWNER_MANIFEST_FILES`.
3. Sets `files` to `new Set<string>()`.
4. **Loops (for-of)** over `const lang of langs`:
   1. Sets `manifests` to `POLYGLOT_TARGET_MANIFESTS[lang]`.
   2. **If** `manifests`:
      1. **Loops (for-of)** over `const name of manifests`:
         1. Calls `files.add(name)`.
      **Otherwise:**
         1. **If** `lang === "vibelang" || lang === "ts"`:
            1. Calls `files.add("package.json")`.
5. Returns `files.size > 0 ? [...files].sort() : OWNER_MANIFEST_FILES`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L182-L195`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/gen-fast.ts:182-195` (offsets `7310..7916`, hash `64104c04291d`)

</details>

### `ownerConfigByDir` (function)

- **Inputs:** `specConfig: ResolvedVibestackConfig["spec"]`
- **Contract (declared/inferred):** Returns `Map<string, ResolvedOwnerConfig>`

**Execution sequence:**
1. Sets `byDir` to `new Map<string, ResolvedOwnerConfig>()`.
2. **Loops (for-of)** over `const ownerCfg of Object.values(specConfig.ownerConfigs)`:
   1. Mutates state: Stores `ownerCfg.dir` → `ownerCfg` in `byDir`.
3. Returns `byDir`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L197-L203`, status: explained)</summary>

- Raw return type: `Map<string, ResolvedOwnerConfig>`
- Source span: `packages/vibestack/src/gen-fast.ts:197-203` (offsets `7918..8208`, hash `1212d394c3bb`)

</details>

### `containerDirsOf` (function)

- **Inputs:** `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `containers` to `new Set<string>()`.
2. **Loops (for-of)** over `const dir of Object.values(specConfig.owners)`:
   1. Stores as `slash`: Calls `dir.indexOf("/")`.
   2. **If** `slash > 0`:
      1. Calls `containers.add(dir.slice(0, slash))`.
3. **Loops (for-of)** over `const conventional of ["apps", "packages"]`:
   1. **If** `fs.existsSync(path.join(root, conventional))`:
      1. Calls `containers.add(conventional)`.
4. Returns result of: Calls `[...containers].sort()`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L205-L215`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/gen-fast.ts:205-215` (offsets `8210..8673`, hash `4135c5d9becc`)

</details>

### `hasAnyOwnerManifest` (function)

- **Inputs:** `absDir: string`, `manifests: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `manifests.some((file) => fs.existsSync(path.join(absDir, file)))`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L217-L219`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:217-219` (offsets `8675..8860`, hash `99afa19e1682`)

</details>

### `isUnownedConventionalDir` (function)

- **Inputs:** `root: string`, `dir: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `full`: Calls `path.join(root, dir)`.
2. Returns `Boolean(fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()) && hasAnyOwnerManife…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L221-L226`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:221-226` (offsets `8862..9149`, hash `27c77b503d02`)

</details>

### `fastCodeDirs` (function)

- **Inputs:** `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `specRoot`: Calls `path.join(root, specConfig.dir)`.
2. Sets `claimed` to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
3. Sets `owners` to `new Set<string>()`.
4. **If** `fs.existsSync(specRoot)`:
   1. **Loops (for-of)** over `const name of fs.readdirSync(specRoot)`:
      1. **If** `isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig)`:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L234`).
      2. Stores as `isDeclared`: Calls `Object.hasOwn(specConfig.owners, name)`.
      3. **If** `isDeclared`:
         1. Sets `declared` to `specConfig.owners[name]`.
         2. **If** `!declared`:
            1. **[Opaque expression]** `continue;` (`gen-fast.ts:L238`).
         3. Stores as `full`: Calls `path.join(root, declared)`.
         4. **If** `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() && !fs.existsSync(p…`:
            1. Calls `owners.add(`${declared}/`)`.
         5. **[Opaque expression]** `continue;` (`gen-fast.ts:L243`).
      4. Stores as `candidates`: Calls `[`apps/${name}`, `packages/${name}`].filter((dir) => !claimed.has(dir))`.
      5. Stores as `found`: Calls `candidates.find((dir) => isUnownedConventionalDir(root, dir, specConfig.dir))`.
      6. **If** `found`:
         1. Calls `owners.add(`${found}/`)`.
5. **Loops (for-of)** over `const cfg of Object.values(specConfig.ownerConfigs)`:
   1. **If** `!cfg.dir`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L251`).
   2. Stores as `full`: Calls `path.join(root, cfg.dir)`.
   3. **If** `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory() && !fs.existsSync(p…`:
      1. Calls `owners.add(`${cfg.dir}/`)`.
6. Returns `["", ...[...owners].sort()]`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L228-L258`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/gen-fast.ts:228-258` (offsets `9151..10580`, hash `87f58acf88a7`)

</details>

### `toolDirStamps` (function)

- **Inputs:** `includeLib: boolean`, `activeLangs: ReadonlySet<TargetLang>`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `entries` to `[]`.
2. **Loops (for-of)** over `const dir of TOOL_DIRS`:
   1. Stores as `full`: Calls `path.join(import.meta.dirname, dir)`.
   2. Stores as `dirStamp`: Calls `stampOf(full, true, clock)`.
   3. **If** `!dirStamp`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L265`).
   4. Calls `entries.push([`dir:${dir}`, dirStamp])`.
   5. **Loops (for-of)** over `const name of fs.readdirSync(full).sort()`:
      1. **If** `!name.endsWith(ext)`:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L268`).
      2. Sets `rel` to `dir ? `${dir}/${name}` : name`.
      3. **If** `rel === `selftest${ext}` || rel === `remote-cache${ext}``:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L270`).
      4. Sets `requiredLangs` to `POLYGLOT_TOOL_FILES[rel]`.
      5. **If** `requiredLangs && !requiredLangs.some((lang) => activeLangs.has(lang))`:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L272`).
      6. Calls `entries.push([rel, stampOf(path.join(full, name), true, clock)])`.
3. Stores as `stdDir`: Calls `path.join(import.meta.dirname, "std")`.
4. **If** `fs.existsSync(stdDir)`:
   1. Calls `entries.push(["dir:std", stampOf(stdDir, true, clock)])`.
   2. **Loops (for-of)** over `const name of fs.readdirSync(stdDir, { recursive: true, encodin…`:
      1. Calls `entries.push([`std/${name}`, stampOf(path.join(stdDir, name), true, clock)])`.
5. **If** `includeLib`:
   1. Stores as `lib`: Calls `path.join(import.meta.dirname, "proof", "lib.dfy")`.
   2. Calls `entries.push(["proof/lib.dfy", stampOf(lib, true, clock)])`.
6. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L260-L288`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/gen-fast.ts:260-288` (offsets `10582..12007`, hash `6bbc4e50068c`)

</details>

### `findPackageDir` (function)

- **Inputs:** `realExe: string`, `pkgName: string`, `scopeDir?: string`
- **Contract (declared/inferred):** Returns `{ dir: string; pkg?: Record<string, unknown>; } | undefined`

**Execution sequence:**
1. Stores as `binDir`: Calls `path.dirname(realExe)`.
2. Sets `direct` to `scopeDir ? path.resolve(binDir, "..", scopeDir, pkgName.split("/")[1], "package.jso…`.
3. **If** `fs.existsSync(direct)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `dir`: Calls `fs.realpathSync(path.dirname(direct))`.
      2. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
      3. Returns `{ dir, pkg }`.
      **On failure** (`any exception`): handles via `undefined`.
4. **Loops (for)** over `let dir = binDir; dir !== path.dirname(dir); dir = path.dirname(dir)`:
   1. Stores as `candidate`: Calls `path.join(dir, "package.json")`.
   2. **If** `!fs.existsSync(candidate)`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L304`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(candidate, "utf8"))`.
      2. **If** `pkg.name === pkgName`:
         1. Returns `{ dir, pkg }`.
      **On failure** (`any exception`): handles via `undefined`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L290-L311`, status: explained)</summary>

- Raw return type: `{ dir: string; pkg?: Record<string, unknown>; } | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:290-311` (offsets `12009..13021`, hash `77c3c27da973`)

</details>

### `quintFastStamps` (exported function)

- **Inputs:** `root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `exe`: Calls `findBin("quint", root)`.
2. **If** `!exe`:
   1. Returns `undefined`.
3. Stores as `exeStamp`: Calls `stampOf(exe, false, clock)`.
4. **If** `!exeStamp`:
   1. Returns `undefined`.
5. Sets `realExe` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: realExe = fs.realpathSync(exe).
   **On failure** (`any exception`):
      1. Returns `undefined`.
7. Stores as `realStamp`: Calls `stampOf(realExe, true, clock)`.
8. **If** `!realStamp`:
   1. Returns `undefined`.
9. Sets `stamps` to `[ exe, exeStamp, realExe, realStamp, process.execPath, process.version, process.pla…`.
10. Stores as `found`: Calls `findPackageDir(realExe, "@informalsystems/quint", "@informalsystems")`.
11. **If** `found`:
   1. Stores as `manifestPath`: Calls `path.join(found.dir, "package.json")`.
   2. Calls `stamps.push(manifestPath, stampOf(manifestPath, true, clock))`.
   3. Sets `binField` to `found.pkg?.bin`.
   4. Sets `binEntry` to `typeof binField === "string" ? binField : binField?.quint`.
   5. **If** `typeof binEntry === "string"`:
      1. Stores as `entry`: Calls `path.resolve(found.dir, binEntry)`.
      2. Calls `stamps.push(entry, stampOf(entry, true, clock))`.
   6. Stores as `cliCommands`: Calls `path.join(found.dir, "dist", "src", "cliCommands.js")`.
   7. Calls `stamps.push(cliCommands, stampOf(cliCommands, true, clock))`.
   8. Stores as `binaryManager`: Calls `path.join(found.dir, "dist", "src", "rust", "binaryManager.js")`.
   9. Calls `stamps.push(binaryManager, stampOf(binaryManager, true, clock))`.
12. **Loops (for)** over `let dir = path.dirname(exe); dir !== path.dirname(dir); dir = path.dirname(dir)`:
   1. Sets `modYaml` to `path.basename(dir) === "node_modules" ? path.join(dir, ".modules.yaml") : path.join…`.
   2. **If** `fs.existsSync(modYaml)`:
      1. Calls `stamps.push(modYaml, stampOf(modYaml, true, clock))`.
      2. **[Opaque expression]** `break;` (`gen-fast.ts:L345`).
13. **Loops (for)** over `let dir = path.resolve(root); dir !== path.dirname(dir); dir = path.dirname(dir)`:
   1. Stores as `lock`: Calls `path.join(dir, "pnpm-lock.yaml")`.
   2. **If** `fs.existsSync(lock)`:
      1. Calls `stamps.push(lock, stampOf(lock, true, clock))`.
      2. **[Opaque expression]** `break;` (`gen-fast.ts:L349`).
14. Returns `stamps`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L313-L352`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:313-352` (offsets `13023..15191`, hash `6ee6072c8c53`)

</details>

### `lscFastStamps` (function)

- **Inputs:** `root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. Stores as `exe`: Calls `findBin("lsc", root)`.
2. **If** `!exe`:
   1. Returns `[["lsc", ""]]`.
3. Sets `entries` to `[["lsc:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
4. **Runs protected scope** with failure handling:
   1. Stores as `realExe`: Calls `fs.realpathSync(exe)`.
   2. Calls `entries.push(["lsc:real", `${realExe}|${stampOf(realExe, true, clock)}`])`.
   3. Stores as `found`: Calls `findPackageDir(realExe, "lemmascript")`.
   4. **If** `!found`:
      1. Returns `undefined`.
   5. Stores as `pkgPath`: Calls `path.join(found.dir, "package.json")`.
   6. Calls `entries.push(["lsc:pkg", stampOf(pkgPath, true, clock)])`.
   7. Stores as `distDir`: Calls `path.join(found.dir, "tools", "dist")`.
   8. Calls `entries.push(["lsc:dist-dir", stampOf(distDir, true, clock)])`.
   9. **Loops (for-of)** over `const name of fs.readdirSync(distDir).filter((f) => f.endsWith(…`:
      1. Calls `entries.push([`lsc:dist/${name}`, stampOf(path.join(distDir, name), true, clock)])`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L354-L374`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:354-374` (offsets `15193..16169`, hash `d88cc67eed00`)

</details>

### `findPlaywrightCoreDir` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `req`: Calls `createRequire(import.meta.url)`.
   2. Stores as `pwPkg`: Calls `req.resolve("playwright/package.json")`.
   3. Returns result of: Calls `path.dirname(createRequire(pwPkg).resolve("playwright-core"))`.
   **On failure** (`any exception`): handles via `undefined`.
2. **Loops (for)** over `let dir = path.resolve(root); ; dir = path.dirname(dir)`:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules", "playwright-core")`.
   2. **If** `fs.existsSync(path.join(candidate, "browsers.json"))`:
      1. Returns `candidate`.
   3. **If** `dir === path.dirname(dir)`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L376-L387`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:376-387` (offsets `16171..16736`, hash `11983b8f9623`)

</details>

### `chromiumFastStamps` (function)

- **Inputs:** `root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `entries` to `[]`.
2. Sets `chrome` to `process.env.CHROME`.
3. **If** `chrome`:
   1. Calls `entries.push(["chrome:env", `${chrome}|${stampOf(chrome, true, clock)}`])`.
4. Stores as `pwCoreDir`: Calls `findPlaywrightCoreDir(root)`.
5. **If** `pwCoreDir`:
   1. Stores as `browsers`: Calls `path.join(pwCoreDir, "browsers.json")`.
   2. Calls `entries.push(["pw:browsers.json", `${browsers}|${stampOf(browsers, true, clock)}`])`.
6. Sets `envBrowsers` to `process.env.PLAYWRIGHT_BROWSERS_PATH`.
7. Sets `cacheBase` to `envBrowsers === "0" ? (pwCoreDir ? path.join(pwCoreDir, ".local-browsers") : "") : …`.
8. Calls `entries.push(["pw:cache", `${cacheBase}|${cacheBase ? stampOf(cacheBase, true, clock) :…`.
9. **If** `cacheBase && fs.existsSync(cacheBase)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const name of fs.readdirSync(cacheBase).filter((n) => n.startsW…`:
         1. Calls `entries.push([`pw:${name}`, stampOf(path.join(cacheBase, name), true, clock)])`.
      **On failure** (`any exception`): handles via `undefined`.
10. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L389-L415`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/gen-fast.ts:389-415` (offsets `16738..18190`, hash `a1ea13b52368`)

</details>

### `wrapperDotnet` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `st`: Calls `fs.statSync(file)`.
   2. **If** `!st.isFile() || st.size > 8192`:
      1. Returns `undefined`.
   3. Stores as `text`: Calls `fs.readFileSync(file, "utf8")`.
   4. Stores as `match`: Calls `text.match(/(?:^|[\s"'=])((?:\/|[A-Za-z]:[\\/])[^\s"'`]*?dotnet(?:\.exe)?)(?=[\s"'`]|$)…`.
   5. Returns `match?.[1]`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L417-L427`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:417-427` (offsets `18192..18570`, hash `6e1554935a37`)

</details>

### `dafnyFastStamps` (exported function)

- **Inputs:** `_root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Stores as `exe`: Calls `findDafny()`.
2. **If** `!exe`:
   1. Returns `[["dafny", ""]]`.
3. Sets `entries` to `[["dafny:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
4. **Runs protected scope** with failure handling:
   1. Stores as `realExe`: Calls `fs.realpathSync(exe)`.
   2. Calls `entries.push(["dafny:real", `${realExe}|${stampOf(realExe, true, clock)}`])`.
   3. Stores as `dir`: Calls `path.dirname(realExe)`.
   4. Stores as `dll`: Calls `path.join(dir, "Dafny.dll")`.
   5. Stores as `hasDll`: Calls `fs.existsSync(dll)`.
   6. **If** `hasDll`:
      1. Calls `entries.push(["dafny:dll", stampOf(dll, true, clock)])`.
   7. Stores as `libexecDll`: Calls `path.resolve(dir, "..", "libexec", "Dafny.dll")`.
   8. Stores as `hasLibexec`: Calls `fs.existsSync(libexecDll)`.
   9. **If** `hasLibexec`:
      1. Calls `entries.push(["dafny:libexec", stampOf(libexecDll, true, clock)])`.
   10. Sets `dotnet` to `wrapperDotnet(exe) ?? wrapperDotnet(realExe) ?? ((hasDll || hasLibexec) ? onPath("d…`.
   11. **If** `dotnet`:
      1. Calls `entries.push(["dafny:dotnet", `${dotnet}|${stampOf(dotnet, true, clock)}`])`.
   12. Sets `preferredZ3` to `(name: string) => name.includes("4.12.1") ? 0 : name.includes("4.8.5") ? 1 : 2`.
   13. Stores as `bundledZ3`: Calls `[dir, path.resolve(dir, "..", "libexec")] .map((d) => path.join(d, "z3", "bin")) .filte…`.
   14. Stores as `besideZ3`: Calls `path.join(path.dirname(exe), process.platform === "win32" ? "z3.exe" : "z3")`.
   15. Stores as `besideOk`: Calls `(() => { if (!fs.statSync(besideZ3, { throwIfNoEntry: false })?.isFile()) return false;…`.
   16. Stores as `z3`: Calls `[...bundledZ3, ...(besideOk ? [besideZ3] : []), ...(onPath("z3") ? [onPath("z3")!] : []…`.
   17. **If** `z3`:
      1. Calls `entries.push(["dafny:z3", `${z3}|${stampOf(z3, true, clock)}`])`.
   **On failure** (`any exception`):
      1. Calls `entries.push(["dafny:real", ""])`.
5. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L429-L464`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/gen-fast.ts:429-464` (offsets `18572..20716`, hash `6f0c516c2cf1`)

</details>

### `evaluatorFastStamps` (function)

- **Inputs:** `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `home` to `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
2. **If** `!path.isAbsolute(home)`:
   1. Returns `[["quint-home", home]]`.
3. Stores as `homeStamp`: Calls `stampOf(home, false, clock)`.
4. **If** `!homeStamp`:
   1. Returns `[["quint-home", ""]]`.
5. Sets `entries` to `[["quint-home", `${home}|${homeStamp}`]]`.
6. **Runs protected scope** with failure handling:
   1. Sets `binary` to `process.platform === "win32" ? "quint_evaluator.exe" : "quint_evaluator"`.
   2. **Loops (for-of)** over `const name of fs.readdirSync(home).filter((n) => n.startsWith("…`:
      1. Calls `entries.push([`quint-eval:${name}`, stampOf(path.join(home, name, binary), true, clock)…`.
   **On failure** (`any exception`): handles via `undefined`.
7. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L466-L479`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/gen-fast.ts:466-479` (offsets `20718..21465`, hash `fb3771bda63b`)

</details>

### `binFastStamp` (function)

- **Inputs:** `name: string`, `root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string]`

**Execution sequence:**
1. Stores as `exe`: Calls `findBin(name, root)`.
2. **If** `!exe`:
   1. Returns `[`bin:${name}`, ""]`.
3. Sets `real` to `""`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: real = fs.realpathSync(exe).
   **On failure** (`any exception`): handles via `undefined`.
5. Returns `[`bin:${name}`, `${exe}|${stampOf(exe, false, clock)}|${real}|${real ? stampOf(real, true…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L481-L487`, status: explained)</summary>

- Raw return type: `[string, string]`
- Source span: `packages/vibestack/src/gen-fast.ts:481-487` (offsets `21467..21840`, hash `eacdce4cdeb4`)

</details>

### `specFileStamps` (function)

- **Inputs:** `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(root, specConfig.dir)`.
2. Stores as `rootInfo`: Calls `statInfo(dir, false)`.
3. **If** `!rootInfo || rootInfo.isLink || !rootInfo.isDir`:
   1. Returns `undefined`.
4. **If** `clock && rootInfo.ctimeMs > clock.maxCtimeMs`:
   1. Mutates state: clock.maxCtimeMs = rootInfo.ctimeMs.
5. Sets `entries` to `[]`.
6. Sets `stack` to `[dir]`.
7. **Loops (while)** over `stack.length`:
   1. Stores as `folder`: Calls `stack.pop()`.
   2. **Loops (for-of)** over `const item of fs.readdirSync(folder, { withFileTypes: true })`:
      1. Stores as `full`: Calls `path.join(folder, item.name)`.
      2. Stores as `rel`: Calls `path.relative(root, full).replaceAll(path.sep, "/")`.
      3. **If** `isExcludedSpecPath(rel, specConfig)`:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L501`).
      4. **If** `item.isSymbolicLink()`:
         1. Returns `undefined`.
      5. **If** `item.isDirectory()`:
         1. Calls `stack.push(full)`.
         **Otherwise:**
            1. **If** `item.isFile() && item.name.endsWith(".md")`:
               1. Calls `entries.push([rel, stampOf(full, false, clock)])`.
8. **If** `!entries.length`:
   1. Returns `undefined`.
9. Calls `entries.sort((a, b) => a[0].localeCompare(b[0]))`.
10. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L489-L510`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:489-510` (offsets `21842..22955`, hash `9f9834816910`)

</details>

### `containerStamps` (function)

- **Inputs:** `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`, `activeLangs: ReadonlySet<TargetLang>`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Stores as `byDir`: Calls `ownerConfigByDir(specConfig)`.
3. Sets `candidates` to `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
4. **Loops (for-of)** over `const container of containerDirsOf(root, specConfig)`:
   1. Stores as `dir`: Calls `path.join(root, container)`.
   2. **If** `!fs.existsSync(dir)`:
      1. Calls `out.push([container, ""])`.
      2. **[Opaque expression]** `continue;` (`gen-fast.ts:L523`).
   3. Calls `out.push([container, stampOf(dir, false, clock)])`.
   4. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const item of fs.readdirSync(dir, { withFileTypes: true }).sort…`:
         1. **If** `!item.isDirectory() || SKIP_DIRS.has(item.name)`:
            1. **[Opaque expression]** `continue;` (`gen-fast.ts:L527`).
         2. Calls `candidates.add(`${container}/${item.name}`)`.
      **On failure** (`any exception`): handles via `undefined`.
5. **Loops (for-of)** over `const rel of [...candidates].sort()`:
   1. Stores as `manifests`: Calls `manifestFilesFor(byDir.get(rel), activeLangs)`.
   2. **Loops (for-of)** over `const file of manifests`:
      1. Calls `out.push([`${rel}/${file}`, stampOf(path.join(root, rel, file), true, clock)])`.
   3. Calls `out.push([`${rel}/${specConfig.dir}`, stampOf(path.join(root, rel, specConfig.dir), fal…`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L512-L540`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/gen-fast.ts:512-540` (offsets `22957..24208`, hash `b8b5a6d2f195`)

</details>

### `genManifestInputs` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ key: string; dirs: string[]; maxCtimeMs: number; } | undefined`

**Execution sequence:**
1. Sets `clock` to `{ maxCtimeMs: 0 }`.
2. Stores as `quintStamps`: Calls `quintFastStamps(root, clock)`.
3. **If** `!quintStamps`:
   1. Returns `undefined`.
4. Stores as `config`: Calls `loadConfig(root)`.
5. Stores as `specStamps`: Calls `specFileStamps(root, config.spec, clock)`.
6. **If** `!specStamps`:
   1. Returns `undefined`.
7. Stores as `dirs`: Calls `fastCodeDirs(root, config.spec)`.
8. Stores as `{ langs }`: Calls `activeTargetOwners(root, config, dirs)`.
9. Stores as `byDir`: Calls `ownerConfigByDir(config.spec)`.
10. Sets `ownerStamps` to `[]`.
11. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `cleanDir`: Calls `dir.replace(/\/+$/, "")`.
   2. Sets `ownerCfg` to `cleanDir ? byDir.get(cleanDir) : config.rootOwner`.
   3. **Loops (for-of)** over `const file of manifestFilesFor(ownerCfg, langs)`:
      1. Calls `ownerStamps.push([`${dir}${file}`, stampOf(path.join(root, dir, file), true, clock)])`.
   4. **If** `langs.has("rust")`:
      1. **Loops (for-of)** over `const member of [...cargoWorkspaceMemberDirs(path.join(root, dir)…`:
         1. Stores as `file`: Calls `path.join(root, dir, member, "Cargo.toml")`.
         2. Calls `ownerStamps.push([path.relative(root, file), stampOf(file, true, clock)])`.
12. Stores as `tools`: Calls `toolDirStamps(false, langs, clock)`.
13. Stores as `containers`: Calls `containerStamps(root, config.spec, langs, clock)`.
14. Stores as `rootFiles`: Calls `rootFilesForLangs(langs)`.
15. Sets `configStamps` to `[ ["vibestack.json", stampOf(path.join(root, "vibestack.json"), true, clock)], ...r…`.
16. Stores as `key`: Calls `sha( "gen-manifest-v3", import.meta.dirname, JSON.stringify(tools), JSON.stringify(quin…`.
17. Returns `{ key, dirs, maxCtimeMs: clock.maxCtimeMs }`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L542-L587`, status: explained)</summary>

- Raw return type: `{ key: string; dirs: string[]; maxCtimeMs: number; } | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:542-587` (offsets `24210..26225`, hash `bca5b459c06c`)

</details>

### `writeGenManifest` (exported function)

- **Inputs:** `root: string`, `beforeKey: string`, `startedAtMs: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `after`: Calls `genManifestInputs(root)`.
   2. **If** `!after || after.key !== beforeKey || after.maxCtimeMs >= startedAtMs`:
      1. Returns `void`.
   3. Sets `clock` to `{ maxCtimeMs: 0 }`.
   4. Stores as `outputs`: Calls `after.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), di…`.
   5. Stores as `manifestPath`: Calls `path.join(cacheDirectory(root), "gen-manifest.json")`.
   6. Sets `manifest` to `{ version: GEN_MANIFEST_VERSION, key: after.key, outputs }`.
   7. Calls `writeWhole(manifestPath, JSON.stringify(manifest))`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L589-L599`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/gen-fast.ts:589-599` (offsets `26227..26902`, hash `9dc31376ef70`)

</details>

### `tryFastGen` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `cacheDir` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: cacheDir = cacheDirectory(root).
   **On failure** (`any exception`):
      1. Returns `false`.
3. Stores as `manifestPath`: Calls `path.join(cacheDir, "gen-manifest.json")`.
4. **If** `!fs.existsSync(manifestPath)`:
   1. Returns `false`.
5. Stores as `lockFile`: Calls `path.join(cacheDir, "lock")`.
6. Stores as `release`: Calls `tryLock(lockFile)`.
7. **If** `typeof release === "number"`:
   1. Returns `false`.
8. **Runs protected scope** with failure handling:
   1. Stores as `before`: Calls `genManifestInputs(root)`.
   2. **If** `!before || before.maxCtimeMs >= performance.timeOrigin`:
      1. Returns `false`.
   3. Stores as `saved`: Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
   4. **If** `saved.version !== GEN_MANIFEST_VERSION || saved.key !== before.key || !Array.is…`:
      1. Returns `false`.
   5. Sets `outClock` to `{ maxCtimeMs: 0 }`.
   6. Stores as `actual`: Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…`.
   7. **If** `outClock.maxCtimeMs >= performance.timeOrigin`:
      1. Returns `false`.
   8. Returns result of: Calls `sameManifestOutputs(saved.outputs, actual)`.
   **On failure** (`any exception`):
      1. Returns `false`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L601-L623`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:601-623` (offsets `26904..28002`, hash `d17748c651fc`)

</details>

### `snapshotTree` (function)

- **Inputs:** `dir: string`, `recursive: boolean`, `skipNames: ReadonlySet<string>`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][] | null | undefined`

**Execution sequence:**
1. Stores as `rootInfo`: Calls `statInfo(dir, false)`.
2. **If** `!rootInfo`:
   1. Returns `null`.
3. **If** `rootInfo.isLink || !rootInfo.isDir`:
   1. Returns `undefined`.
4. **If** `clock && rootInfo.ctimeMs > clock.maxCtimeMs`:
   1. Mutates state: clock.maxCtimeMs = rootInfo.ctimeMs.
5. Sets `entries` to `[]`.
6. Sets `walk` to `(folder: string, prefix: string): boolean => { for (const item of fs.readdirSync(fo…`.
7. Returns `walk(dir, "") ? entries : undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L625-L650`, status: explained)</summary>

- Raw return type: `[string, string][] | null | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:625-650` (offsets `28004..29281`, hash `53cd7915969c`)

</details>

### `skipSetFor` (function)

- **Inputs:** `dir: string`, `root: string`
- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. **If** `dir === path.join(root, "gen")`:
   1. Returns `SKIP_ROOT_GEN`.
2. **If** `dir === path.join(root, "gen", "proof")`:
   1. Returns `SKIP_PROOF_SHARED`.
3. Returns `SKIP_NONE`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L656-L660`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/gen-fast.ts:656-660` (offsets `29421..29645`, hash `a42d77c5607a`)

</details>

### `checkEnvKey` (function)

- **Inputs:** `frozen: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `sha( frozen ? "frozen" : "normal", process.execPath, process.version, process.platform,…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L662-L671`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/gen-fast.ts:662-671` (offsets `29647..29898`, hash `be14dd4111a1`)

</details>

### `hasRootOwnedSpec` (function)

- **Inputs:** `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `specRoot`: Calls `path.join(root, specConfig.dir)`.
2. **If** `!fs.existsSync(specRoot)`:
   1. Returns `false`.
3. Sets `claimed` to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
4. **Loops (for-of)** over `const item of fs.readdirSync(specRoot, { withFileTypes: true })`:
   1. **If** `isExcludedSpecPath(`${specConfig.dir}/${item.name}`, specConfig)`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L678`).
   2. **If** `item.isFile() && item.name.endsWith(".md")`:
      1. Returns `true`.
   3. **If** `item.isDirectory()`:
      1. **If** `Object.hasOwn(specConfig.owners, item.name)`:
         1. **If** `!specConfig.owners[item.name]`:
            1. Returns `true`.
         2. **[Opaque expression]** `continue;` (`gen-fast.ts:L683`).
      2. Stores as `hasConventional`: Calls `[`apps/${item.name}`, `packages/${item.name}`].some( (dir) => !claimed.has(dir) && isUn…`.
      3. **If** `!hasConventional`:
         1. Returns `true`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L673-L692`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:673-692` (offsets `29900..30814`, hash `a5a1d8e56587`)

</details>

### `hasSrcIndexHtml` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `srcDir`: Calls `path.join(dir, "src")`.
2. **If** `!fs.existsSync(srcDir)`:
   1. Returns `false`.
3. Sets `stack` to `[srcDir]`.
4. **Loops (while)** over `stack.length`:
   1. Stores as `current`: Calls `stack.pop()`.
   2. Sets `items` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: items = fs.readdirSync(current, { withFileTypes: true }).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L701`).
   4. **Loops (for-of)** over `const item of items`:
      1. **If** `item.isFile() && item.name === "index.html"`:
         1. Returns `true`.
      2. **If** `item.isDirectory() && !SKIP_DIRS.has(item.name)`:
         1. Calls `stack.push(path.join(current, item.name))`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L694-L708`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:694-708` (offsets `30816..31381`, hash `36320b7077de`)

</details>

### `ownerHasExploreSetup` (function)

- **Inputs:** `ownerDir: string`, `owner: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `owner.stages.explore === "skip"`:
   1. Returns `false`.
2. **If** `owner.explore?.command || owner.explore?.url || owner.explore?.page`:
   1. Returns `true`.
3. **If** `fs.existsSync(path.join(ownerDir, "index.html"))`:
   1. Returns `true`.
4. **If** `fs.existsSync(path.join(ownerDir, "test", "bombadil.ts")) || fs.existsSync(path…`:
   1. Returns `true`.
5. **If** `hasSrcIndexHtml(ownerDir)`:
   1. Returns `true`.
6. **If** `owner.lang !== "vibelang" && owner.lang !== "ts"`:
   1. Returns result of: Calls `NON_TS_PAGE_CANDIDATES.some((rel) => fs.existsSync(path.join(ownerDir, rel)))`.
7. Returns `false`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L710-L720`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:710-720` (offsets `31383..32035`, hash `34269bf06dda`)

</details>

### `activeTargetOwners` (function)

- **Inputs:** `root: string`, `config: ResolvedVibestackConfig`, `knownDirs?: readonly string[]`
- **Contract (declared/inferred):** Returns `{ langs: Set<TargetLang>; owners: { lang: TargetLang; relDir: string; absDir: string; }[]; hasExplore: boolean; }`

**Execution sequence:**
1. Sets `langs` to `new Set<TargetLang>()`.
2. Sets `owners` to `[]`.
3. Sets `seen` to `new Set<string>()`.
4. Sets `hasExplore` to `false`.
5. Sets `record` to `(lang: TargetLang, relDir: string) => { langs.add(lang); const key = `${lang}\0${re…`.
6. Stores as `declared`: Calls `Object.values(config.spec.ownerConfigs)`.
7. Stores as `byDir`: Calls `ownerConfigByDir(config.spec)`.
8. Stores as `hasExplicitRoot`: Calls `declared.some((owner) => owner.dir === "")`.
9. Stores as `hasRootManifest`: Calls `hasAnyOwnerManifest(root, manifestFilesFor(config.rootOwner))`.
10. Stores as `hasRootSpec`: Calls `hasRootOwnedSpec(root, config.spec)`.
11. **Loops (for-of)** over `const owner of declared`:
   1. Sets `ownerDir` to `owner.dir ? path.join(root, owner.dir) : root`.
   2. **If** `!hasExplore && ownerHasExploreSetup(ownerDir, owner)`:
      1. Mutates state: hasExplore = true.
   3. **Loops (for-of)** over `const lang of owner.targets`:
      1. Calls `record(lang, owner.dir)`.
12. **Loops (for-of)** over `const dir of knownDirs ?? fastCodeDirs(root, config.spec)`:
   1. Stores as `cleanDir`: Calls `dir.replace(/\/+$/, "")`.
   2. **If** `!cleanDir || byDir.has(cleanDir)`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L752`).
   3. Stores as `ownerCfg`: Calls `ownerConfigFor(root, dir)`.
   4. **If** `!hasExplore && ownerHasExploreSetup(path.join(root, cleanDir), ownerCfg)`:
      1. Mutates state: hasExplore = true.
   5. **Loops (for-of)** over `const lang of ownerCfg.targets`:
      1. Calls `record(lang, cleanDir)`.
13. **If** `declared.length === 0 || hasExplicitRoot || hasRootSpec || hasRootManifest`:
   1. **If** `declared.length === 0`:
      1. Stores as `detected`: Calls `detectOwnerLang(root)`.
      2. **If** `detected`:
         1. Calls `record(detected, "")`.
   2. **If** `!hasExplore && ownerHasExploreSetup(root, config.rootOwner)`:
      1. Mutates state: hasExplore = true.
   3. **Loops (for-of)** over `const lang of config.rootOwner.targets`:
      1. Calls `record(lang, "")`.
14. Returns `{ langs, owners, hasExplore }`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L722-L766`, status: explained)</summary>

- Raw return type: `{ langs: Set<TargetLang>; owners: { lang: TargetLang; relDir: string; absDir: string; }[]; hasExplore: boolean; }`
- Source span: `packages/vibestack/src/gen-fast.ts:722-766` (offsets `32037..34068`, hash `91d85f5e4d77`)

</details>

### `collectToolchainStamps` (function)

- **Inputs:** `root: string`, `includeExplore: boolean`, `active: ReturnType<typeof activeTargetOwners>`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. Stores as `quint`: Calls `quintFastStamps(root, clock)`.
2. **If** `!quint`:
   1. Returns `undefined`.
3. Sets `{ langs, owners, hasExplore }` to `active`.
4. Stores as `hasVibelang`: Calls `langs.has("vibelang")`.
5. Sets `hasTsLike` to `hasVibelang || langs.has("ts")`.
6. Sets `entries` to `[ ["quint", sha(...quint)], ["workspace:members", sha(...workspaceMemberDirs(root))…`.
7. **If** `hasTsLike`:
   1. Stores as `lsc`: Calls `lscFastStamps(root, clock)`.
   2. **If** `!lsc`:
      1. Returns `undefined`.
   3. Calls `entries.push(...lsc)`.
8. Calls `entries.push(...dafnyFastStamps(root, clock))`.
9. **If** `hasVibelang`:
   1. Calls `entries.push(binFastStamp("vibelang", root, clock))`.
10. **If** `hasTsLike`:
   1. Calls `entries.push(binFastStamp("tsc", root, clock))`.
11. **If** `includeExplore && hasExplore`:
   1. Calls `entries.push(["page:environment", pageEnvironment()], binFastStamp("bombadil", root, cl…`.
12. **Loops (for-of)** over `const { lang, relDir, absDir } of owners.sort((a, b) => a.lang.localeCompare(b.lang…`:
   1. **If** `!POLYGLOT_TARGET_MANIFESTS[lang] || !fs.existsSync(absDir)`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L800`).
   2. Calls `entries.push([`target:${lang}:${relDir || "."}:environment`, targetEnvironment(lang)])`.
   3. Stores as `stamps`: Calls `collectTargetFastStamps(lang, absDir, root, clock)`.
   4. **Loops (for-of)** over `const [k, v] of stamps`:
      1. Calls `entries.push([`target:${lang}:${relDir || "."}:${k}`, v])`.
13. Returns `entries`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L768-L809`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:768-809` (offsets `34070..35654`, hash `c9532444ecac`)

</details>

### `collectWatchedTargets` (function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: readonly string[]`, `activeLangs: ReadonlySet<TargetLang>`
- **Contract (declared/inferred):** Returns `{ trees: [string, boolean][]; extra: string[]; }`

**Execution sequence:**
1. Sets `specDir` to `specConfig.dir`.
2. Stores as `byDir`: Calls `ownerConfigByDir(specConfig)`.
3. Stores as `containers`: Calls `containerDirsOf(root, specConfig)`.
4. Sets `containerSet` to `new Set(containers)`.
5. Sets `hasCargoLang` to `activeLangs.has("rust") || activeLangs.has("solana")`.
6. Sets `hasTsLike` to `activeLangs.has("vibelang") || activeLangs.has("ts")`.
7. Sets `trees` to `[]`.
8. Sets `seenTrees` to `new Set<string>()`.
9. Sets `addTree` to `(dir: string, recursive: boolean) => { const abs = path.resolve(dir); const key = `…`.
10. Sets `extra` to `[]`.
11. Sets `seenExtra` to `new Set<string>()`.
12. Sets `addExtra` to `(file: string) => { const abs = path.resolve(file); if (!seenExtra.has(abs)) { seen…`.
13. Calls `addTree(root, false)`.
14. **Loops (for-of)** over `const container of containers`:
   1. Calls `addTree(path.join(root, container), false)`.
15. Calls `addTree(path.join(root, specDir), true)`.
16. Calls `addTree(path.join(root, "prototype"), true)`.
17. Calls `addTree(path.join(root, "gen"), true)`.
18. Calls `addTree(path.join(root, "gen", "proof"), true)`.
19. Sets `rootSpecTop` to `specDir.split("/")[0]`.
20. Sets `declaredOwnerDirs` to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
21. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `base`: Calls `path.join(root, dir)`.
   2. Calls `addTree(base, false)`.
   3. Calls `addExtra(path.join(base, "test", "__traces__", "bombadil"))`.
   4. **If** `dir`:
      1. Calls `addTree(path.join(base, "gen"), true)`.
   5. **If** `fs.existsSync(base)`:
      1. Sets `cargoMembers` to `hasCargoLang ? cargoWorkspaceMemberDirs(base) : new Set<string>()`.
      2. **Loops (for-of)** over `const item of fs.readdirSync(base, { withFileTypes: true }).sor…`:
         1. **If** `!item.isDirectory() || SKIP_DIRS.has(item.name) || item.name === "gen"`:
            1. **[Opaque expression]** `continue;` (`gen-fast.ts:L853`).
         2. **If** `!dir && (containerSet.has(item.name) || item.name === rootSpecTop)`:
            1. **[Opaque expression]** `continue;` (`gen-fast.ts:L854`).
         3. Sets `relFromRoot` to `dir ? `${dir}${item.name}` : item.name`.
         4. Sets `isCargoMember` to `cargoMembers.has(item.name) && !declaredOwnerDirs.has(relFromRoot) && !fs.existsSyn…`.
         5. **If** `!isCargoMember && hasAnyOwnerManifest(path.join(base, item.name))`:
            1. **[Opaque expression]** `continue;` (`gen-fast.ts:L859`).
         6. Calls `addTree(path.join(base, item.name), true)`.
22. Sets `ownerCandidates` to `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
23. **Loops (for-of)** over `const container of containers`:
   1. Stores as `dir`: Calls `path.join(root, container)`.
   2. **If** `!fs.existsSync(dir)`:
      1. **[Opaque expression]** `continue;` (`gen-fast.ts:L867`).
   3. **Loops (for-of)** over `const item of fs.readdirSync(dir, { withFileTypes: true }).sort…`:
      1. **If** `!item.isDirectory() || SKIP_DIRS.has(item.name)`:
         1. **[Opaque expression]** `continue;` (`gen-fast.ts:L869`).
      2. Calls `ownerCandidates.add(`${container}/${item.name}`)`.
24. **Loops (for-of)** over `const candidate of [...ownerCandidates].sort()`:
   1. **Loops (for-of)** over `const file of manifestFilesFor(byDir.get(candidate), activeLang…`:
      1. Calls `addExtra(path.join(root, candidate, file))`.
   2. Calls `addExtra(path.join(root, candidate, specDir))`.
25. Stores as `absRoot`: Calls `path.resolve(root)`.
26. **Loops (for-of)** over `const dep of [...new Set(workspaceDepDirs)].sort()`:
   1. Stores as `absDep`: Calls `path.resolve(dep)`.
   2. **If** `absDep !== absRoot`:
      1. Calls `addTree(absDep, true)`.
27. Stores as `rootFiles`: Calls `rootFilesForLangs(activeLangs)`.
28. **Loops (for)** over `let up = path.resolve(root); ; up = path.dirname(up)`:
   1. **Loops (for-of)** over `const name of rootFiles`:
      1. Calls `addExtra(path.join(up, name))`.
   2. **If** `hasTsLike`:
      1. Calls `addExtra(path.join(up, "node_modules", ".modules.yaml"))`.
   3. **If** `fs.existsSync(path.join(up, ".git")) || up === path.dirname(up)`:
      1. **[Opaque expression]** `break;` (`gen-fast.ts:L892`).
29. Returns `{ trees, extra }`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L811-L895`, status: explained)</summary>

- Raw return type: `{ trees: [string, boolean][]; extra: string[]; }`
- Source span: `packages/vibestack/src/gen-fast.ts:811-895` (offsets `35656..39526`, hash `e25a82193007`)

</details>

### `isOutputTree` (function)

- **Inputs:** `dir: string`, `realRoot: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rel`: Calls `path.relative(realRoot, dir).split(path.sep)`.
2. Returns `rel[0] === "gen" || rel.at(-1) === "gen"`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L897-L900`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen-fast.ts:897-900` (offsets `39528..39699`, hash `8c7755005242`)

</details>

### `writeCheckManifest` (exported function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: readonly string[]`, `results: Result[]`, `next: string`, `checkStartedAtMs: number`, `extraObservedFiles: readonly string[]`, `includeExplore: boolean`, `frozen: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `process.env.VIBESTACK_NO_CHECK_MANIFEST`:
   1. Returns `void`.
2. **Runs protected scope** with failure handling:
   1. Stores as `realRoot`: Calls `fs.realpathSync(root)`.
   2. Stores as `config`: Calls `loadConfig(realRoot)`.
   3. Stores as `active`: Calls `activeTargetOwners(realRoot, config, dirs)`.
   4. Sets `clock` to `{ maxCtimeMs: 0 }`.
   5. Stores as `toolStamps`: Calls `toolDirStamps(true, active.langs, clock)`.
   6. Stores as `toolchainStamps`: Calls `collectToolchainStamps(realRoot, includeExplore, active, clock)`.
   7. **If** `!toolchainStamps`:
      1. Returns `void`.
   8. Stores as `{ trees, extra }`: Calls `collectWatchedTargets(realRoot, dirs, specConfig, workspaceDepDirs, active.langs)`.
   9. Sets `seenExtra` to `new Set(extra)`.
   10. **Loops (for-of)** over `const f of extraObservedFiles`:
      1. Stores as `abs`: Calls `path.resolve(f)`.
      2. **If** `!seenExtra.has(abs)`:
         1. Calls `seenExtra.add(abs)`.
         2. Calls `extra.push(abs)`.
   11. Sets `watchedTrees` to `[]`.
   12. **Loops (for-of)** over `const [dir, recursive] of trees`:
      1. Stores as `snapped`: Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), isOutputTree(dir, realRoot) ? u…`.
      2. **If** `snapped === undefined`:
         1. Returns `void`.
      3. Calls `watchedTrees.push([dir, recursive, snapped])`.
   13. Stores as `extraFiles`: Calls `extra.sort().map((file) => [file, stampOf(file, true, clock)])`.
   14. **If** `clock.maxCtimeMs >= checkStartedAtMs`:
      1. Returns `void`.
   15. Sets `manifest` to `{ version: CHECK_MANIFEST_VERSION, root: realRoot, toolDir: import.meta.dirname, en…`.
   16. Calls `writeWhole(path.join(cacheDirectory(root), "check-manifest.json"), JSON.stringify(manif…`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L902-L952`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/gen-fast.ts:902-952` (offsets `39701..41718`, hash `c13901695ef2`)

</details>

### `tryFastCheck` (exported function)

- **Inputs:** `root: string`, `frozen: boolean`
- **Contract (declared/inferred):** Returns `{ ok: true; results: Result[]; next: string; } | undefined`

**Execution sequence:**
1. **If** `process.env.VIBESTACK_NO_CHECK_MANIFEST || process.env.SPEC_TESTS`:
   1. Returns `undefined`.
2. **If** `pendingNotes(root)`:
   1. Returns `undefined`.
3. Sets `cacheDir` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: cacheDir = cacheDirectory(root).
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. Stores as `manifestPath`: Calls `path.join(cacheDir, "check-manifest.json")`.
6. **If** `!fs.existsSync(manifestPath)`:
   1. Returns `undefined`.
7. Stores as `lockFile`: Calls `path.join(cacheDir, "lock")`.
8. Stores as `release`: Calls `tryLock(lockFile)`.
9. **If** `typeof release === "number"`:
   1. Returns `undefined`.
10. **Runs protected scope** with failure handling:
   1. Stores as `realRoot`: Calls `fs.realpathSync(root)`.
   2. Stores as `saved`: Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
   3. **If** `saved.version !== CHECK_MANIFEST_VERSION || saved.root !== realRoot || saved.to…`:
      1. Returns `undefined`.
   4. Sets `clock` to `{ maxCtimeMs: 0 }`.
   5. Stores as `config`: Calls `loadConfig(realRoot)`.
   6. Stores as `active`: Calls `activeTargetOwners(realRoot, config)`.
   7. Stores as `tools`: Calls `toolDirStamps(true, active.langs, clock)`.
   8. **If** `!sameEntries(saved.toolStamps, tools)`:
      1. Returns `undefined`.
   9. Stores as `toolchain`: Calls `collectToolchainStamps(realRoot, saved.includeExplore, active, clock)`.
   10. **If** `!toolchain || !sameEntries(saved.toolchainStamps, toolchain)`:
      1. Returns `undefined`.
   11. **Loops (for-of)** over `const [file, expected] of saved.extraFiles`:
      1. **If** `stampOf(file, true, clock) !== expected`:
         1. Returns `undefined`.
   12. **Loops (for-of)** over `const [dir, recursive, expected] of saved.watchedTrees`:
      1. Stores as `actual`: Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), clock)`.
      2. **If** `actual === undefined`:
         1. Returns `undefined`.
      3. **If** `expected === null || actual === null`:
         1. **If** `expected !== actual`:
            1. Returns `undefined`.
         **Otherwise:**
            1. **If** `!sameEntries(expected, actual)`:
               1. Returns `undefined`.
   13. **If** `clock.maxCtimeMs >= performance.timeOrigin`:
      1. Returns `undefined`.
   14. Stores as `tracesDir`: Calls `path.join(realRoot, "gen", "traces")`.
   15. **If** `fs.existsSync(tracesDir)`:
      1. Calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
   16. Returns `{ ok: true, results: saved.results, next: saved.next }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L954-L1009`, status: explained)</summary>

- Raw return type: `{ ok: true; results: Result[]; next: string; } | undefined`
- Source span: `packages/vibestack/src/gen-fast.ts:954-1009` (offsets `41720..44450`, hash `9724fa8358e2`)

</details>

### `showFast` (exported function)

- **Inputs:** `r: Pick<Result, "ok" | "summary" | "detail"> & { s…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${r.stage === "skipped" ? "-" : r.ok ? "✓" : "✗"} ${r.stage.padEnd(9)} ${r.summary}${r.d…`.

<details>
<summary>Details & Provenance (`gen-fast.ts:L1011-L1013`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/gen-fast.ts:1011-1013` (offsets `44452..44694`, hash `4e068d1abd06`)

</details>
