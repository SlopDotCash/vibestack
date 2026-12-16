# Module Specification: `toolchain.ts`

- **Source:** `packages/vibestack/src/toolchain.ts` (TypeScript, rev `9746499d7d7f`)
- **Coverage:** 40 explained · 0 partial · 0 opaque (40 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Stamps` | Iterable<readonly [string, string]> | `toolchain.ts:L12` |
| export type | `ParsedStamp` | readonly [file: string, empty: boolean, dev: bigint, ino: bigint, size: bigint, mtimeNs: bigint, ctimeNs: bigint, owner… | `toolchain.ts:L13` |
| export type | `GroupedStamps` | [dir: string, entries: [name: string, stamp: string][]][] | `toolchain.ts:L14` |
| export interface | `DafnyInstall` | `launchers: string[]`, `assemblies: string`, `runtime: string[]`, `trees: Map<string, string[]>`, `files: string[]`, `stamps: Map<string, string>`, `at: string`, `unchanged: () => boolean` | `toolchain.ts:L281-L290` |
| class | `SolverUnavailable` | extends Error | `toolchain.ts:L393` |
| export interface | `ToolchainFingerprintOptions` | `formal?: boolean`, `root?: string`, `targets?: readonly TargetLang[]`, `resolveTarget?: (lang: TargetLang) => Promise<TargetBackend \| undefined> \| TargetBacken…` | `toolchain.ts:L450-L458` |

## Behaviors

### `encodeStamps` (exported function)

- **Inputs:** `entries: Stamps`
- **Contract (declared/inferred):** Returns `GroupedStamps`

**Execution sequence:**
1. Sets `byDir` to `new Map<string, [string, string][]>()`.
2. **Loops (for-of)** over `const [file, value] of entries`:
   1. Stores as `dir`: Calls `path.dirname(file)`.
   2. Stores as `name`: Calls `path.basename(file)`.
   3. Stores as `list`: Calls `byDir.get(dir)`.
   4. **If** `list`:
      1. Calls `list.push([name, value])`.
      **Otherwise:**
         1. Mutates state: Stores `dir` → `[[name, value]]` in `byDir`.
3. Returns `[...byDir.entries()]`.

<details>
<summary>Details & Provenance (`toolchain.ts:L16-L26`, status: explained)</summary>

- Raw return type: `GroupedStamps`
- Source span: `packages/vibestack/src/toolchain.ts:16-26` (offsets `931..1315`, hash `efae25a5122c`)

</details>

### `decodeStamps` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. **If** `!Array.isArray(value)`:
   1. Returns `undefined`.
2. Sets `out` to `[]`.
3. **Loops (for-of)** over `const group of value`:
   1. **If** `!Array.isArray(group) || group.length !== 2 || typeof group[0] !== "string" || …`:
      1. Returns `undefined`.
   2. Sets `[dir, entries]` to `group`.
   3. **Loops (for-of)** over `const item of entries`:
      1. **If** `!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typ…`:
         1. Returns `undefined`.
      2. Calls `out.push([path.join(dir, item[0]), item[1]])`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`toolchain.ts:L28-L40`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/toolchain.ts:28-40` (offsets `1317..1921`, hash `e5cf3d5ff93b`)

</details>

### `fileStamp` (exported function)

- **Inputs:** `file: string`, `follow: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `stat`: Calls `(follow ? fs.statSync : fs.lstatSync)(file, { bigint: true, throwIfNoEntry: false })`.
   2. Returns `stat ? formatStamp(stat) : ""`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`toolchain.ts:L42-L49`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:42-49` (offsets `1923..2173`, hash `e92ca2c7be9c`)

</details>

### `parseStamps` (exported function)

- **Inputs:** `entries: Stamps`
- **Contract (declared/inferred):** Returns `ParsedStamp[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const [file, expected] of entries`:
   1. **If** `!expected`:
      1. Calls `out.push([file, true, 0n, 0n, 0n, 0n, 0n, 0n])`.
      2. **[Opaque expression]** `continue;` (`toolchain.ts:L56`).
   2. Stores as `parts`: Calls `expected.split(":")`.
   3. **If** `parts.length !== 6`:
      1. Calls `out.push([file, false, -1n, -1n, -1n, -1n, -1n, -1n])`.
      2. **[Opaque expression]** `continue;` (`toolchain.ts:L61`).
   4. **Runs protected scope** with failure handling:
      1. Calls `out.push([file, false, BigInt(parts[0]), BigInt(parts[1]), BigInt(parts[2]), BigInt(par…`.
      **On failure** (`any exception`):
         1. Calls `out.push([file, false, -1n, -1n, -1n, -1n, -1n, -1n])`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`toolchain.ts:L51-L70`, status: explained)</summary>

- Raw return type: `ParsedStamp[]`
- Source span: `packages/vibestack/src/toolchain.ts:51-70` (offsets `2175..2812`, hash `fac6ac12d839`)

</details>

### `sameParsed` (exported function)

- **Inputs:** `entries: readonly ParsedStamp[]`, `follow: boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `statFn` to `follow ? fs.statSync : fs.lstatSync`.
2. Stores as `allowRestored`: Calls `isRestoredCiCache()`.
3. **Loops (for)** over `let i = 0; i < entries.length; i++`:
   1. Sets `[file, empty, dev, ino, size, mtimeNs, …` to `entries[i]`.
   2. Sets `stat` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: stat = statFn(file, { bigint: true, throwIfNoEntry: false }).
      **On failure** (`any exception`):
         1. Mutates state: stat = undefined.
   4. **If** `empty`:
      1. **If** `stat !== undefined`:
         1. Returns `false`.
      **Otherwise:**
         1. **If** `!stat || (stat.mode & 0o700n) !== ownerMode`:
            1. Returns `false`.
            **Otherwise:**
               1. **If** `stat.dev === dev && stat.ino === ino`:
                  1. **If** `stat.size !== size || stat.mtimeNs !== mtimeNs || stat.ctimeNs !== ctimeNs`:
                     1. Returns `false`.
                  **Otherwise:**
                     1. **If** `!allowRestored`:
                        1. Returns `false`.
                        **Otherwise:**
                           1. **If** `stat.size !== size`:
                              1. Returns `false`.
                           2. **If** `stat.mtimeNs !== mtimeNs`:
                              1. Sets `secMatch` to `(stat.mtimeNs % 1_000_000_000n === 0n && stat.mtimeNs === (mtimeNs / 1_000_000_000n…`.
                              2. **If** `!secMatch`:
                                 1. Returns `false`.
4. Returns `true`.

<details>
<summary>Details & Provenance (`toolchain.ts:L72-L95`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/toolchain.ts:72-95` (offsets `2814..4014`, hash `c5601a226224`)

</details>

### `sameFiles` (exported function)

- **Inputs:** `files: Stamps`, `links: Stamps`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `sameParsed(parseStamps(files), true) && sameParsed(parseStamps(links), false)`.

<details>
<summary>Details & Provenance (`toolchain.ts:L97`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/toolchain.ts:97-97` (offsets `4016..4153`, hash `38bc569aa51f`)

</details>

### `cacheCredentials` (exported function)

- **Author intent (jsdoc):** `credentials` is turbo-cache.json: a box's copy holds a `boxToken` in place of the machine's `writeToken`.
- **Inputs:** `env: NodeJS.ProcessEnv`, `args: string[]`, `declared: string | undefined`, `credentials: { apiUrl: string; writeToken?: string; boxToken…`
- **Contract (declared/inferred):** Returns `NodeJS.ProcessEnv`

**Execution sequence:**
1. Sets `token` to `credentials.writeToken ?? credentials.boxToken`.
2. Stores as `options`: Calls `args.slice(0, args.includes("--") ? args.indexOf("--") : args.length)`.
3. Sets `supplied` to `(name: string) => options.some((arg) => arg === name || arg.startsWith(`${name}=`))`.
4. Sets `endpoint` to `env.TURBO_API ?? declared`.
5. **Loops (for-of)** over `const [index, arg] of options.entries()`:
   1. **If** `arg === "--api"`:
      1. Mutates state: endpoint = options[index + 1].
      **Otherwise:**
         1. **If** `arg.startsWith("--api=")`:
            1. Mutates state: endpoint = arg.slice("--api=".length).
6. Returns `{ ...env, ...token !== undefined && env.TURBO_TOKEN === undefined && !supplied("--token")…`.

<details>
<summary>Details & Provenance (`toolchain.ts:L100-L111`, status: explained)</summary>

- Raw return type: `NodeJS.ProcessEnv`
- Source span: `packages/vibestack/src/toolchain.ts:100-111` (offsets `4269..5158`, hash `04650aa2e073`)

</details>

### `packageVersion` (exported function)

- **Inputs:** `dep: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `known`: Calls `packageVersions.get(dep)`.
2. **If** `known`:
   1. **Runs protected scope** with failure handling:
      1. **If** `stamp([known.file]) === known.stamp`:
         1. Returns `known.version`.
      **On failure** (`any exception`): handles via `undefined`.
3. **Loops (for)** over `let dir = import.meta.dirname; dir !== path.dirname(dir); dir = path.dirname(dir)`:
   1. Stores as `file`: Calls `path.join(dir, "node_modules", dep, "package.json")`.
   2. **If** `fs.existsSync(file)`:
      1. Sets `version` to ``${dep}@${JSON.parse(fs.readFileSync(file, "utf8")).version}``.
      2. Mutates state: Stores `dep` → `{ file, stamp: stamp([file]), version }` in `packageVersions`.
      3. Returns `version`.
4. Returns `dep`.

<details>
<summary>Details & Provenance (`toolchain.ts:L114-L130`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:114-130` (offsets `5253..5886`, hash `e964e937465f`)

</details>

### `parsedFromStat` (exported function)

- **Inputs:** `file: string`, `stat: fs.BigIntStats | undefined`
- **Contract (declared/inferred):** Returns `ParsedStamp`

**Execution sequence:**
1. Returns `stat ? [file, false, stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs, stat.mode…`.

<details>
<summary>Details & Provenance (`toolchain.ts:L132-L136`, status: explained)</summary>

- Raw return type: `ParsedStamp`
- Source span: `packages/vibestack/src/toolchain.ts:132-136` (offsets `5888..6140`, hash `e404ef8aaf0f`)

</details>

### `recordStat` (function)

- **Inputs:** `file: string`, `follow: boolean`, `target: Map<string, ParsedStamp>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `stat` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: stat = (follow ? fs.statSync : fs.lstatSync)(file, { bigint: true,….
   **On failure** (`any exception`):
      1. Mutates state: stat = undefined.
3. Mutates state: Stores `file` → `parsedFromStat(file, stat)` in `target`.
4. Returns `stat ? formatStamp(stat) : ""`.

<details>
<summary>Details & Provenance (`toolchain.ts:L138-L143`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:138-143` (offsets `6142..6497`, hash `718e3e46fc9f`)

</details>

### `treeFiles` (function)

- **Inputs:** `directory: string`, `layout?: Map<string, ParsedStamp>`, `layoutHash?: ReturnType<typeof createHash>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `addLayout` to `(file: string, stat: fs.BigIntStats | undefined) => { if (!layout || layout.has(fil…`.
2. Stores as `rootReal`: Calls `fs.realpathSync(directory)`.
3. **If** `layout`:
   1. Calls `addLayout(directory, fs.lstatSync(directory, { bigint: true, throwIfNoEntry: false }))`.
   2. **If** `rootReal !== directory`:
      1. Calls `addLayout(rootReal, fs.lstatSync(rootReal, { bigint: true, throwIfNoEntry: false }))`.
4. Sets `files` to `[]`.
5. Sets `walk` to `(dir: string, ancestors: Set<string>) => { for (const entry of fs.readdirSync(dir, …`.
6. Calls `walk(directory, new Set([rootReal]))`.
7. Returns result of: Calls `files.sort()`.

<details>
<summary>Details & Provenance (`toolchain.ts:L145-L194`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/toolchain.ts:145-194` (offsets `6499..8819`, hash `ed95b8d31e07`)

</details>

### `portableStampPart` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parts`: Calls `raw.split(":")`.
2. **If** `parts.length !== 6`:
   1. Returns `raw`.
3. **Runs protected scope** with failure handling:
   1. Returns ``${parts[2]}:${BigInt(parts[3]) / 1_000_000_000n}:${parts[5]}``.
   **On failure** (`any exception`):
      1. Returns `raw`.

<details>
<summary>Details & Provenance (`toolchain.ts:L196-L204`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:196-204` (offsets `8821..9057`, hash `e59c3760f224`)

</details>

### `aggregateRestorableStamp` (function)

- **Inputs:** `anchor: string`, `items: readonly [string, string][]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `exactHash`: Calls `createHash("sha256")`.
2. Stores as `portableHash`: Calls `createHash("sha256")`.
3. **Loops (for-of)** over `const [name, raw] of items`:
   1. Calls `exactHash.update(`${name}\0${raw}\0`)`.
   2. Calls `portableHash.update(`${name}\0${portableStampPart(raw)}\0`)`.
4. Stores as `anchorStat`: Calls `fs.statSync(anchor, { bigint: true, throwIfNoEntry: false })`.
5. Sets `dev` to `anchorStat ? anchorStat.dev : 0n`.
6. Sets `ino` to `anchorStat ? anchorStat.ino : 0n`.
7. Returns ``${dev}:${ino}:${portableHash.digest("hex")}:0:${exactHash.digest("hex")}``.

<details>
<summary>Details & Provenance (`toolchain.ts:L206-L217`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:206-217` (offsets `9059..9656`, hash `e7ad4ad56422`)

</details>

### `treeDigest` (function)

- **Inputs:** `directory: string`, `files: string[]`, `stamps?: ReadonlyMap<string, string>`, `onCompute?: () => void`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `combined`: Calls `aggregateRestorableStamp(directory, files.map((file): [string, string] => { const full …`.
2. Stores as `{ value, keep }`: Calls `lasting(`tree-digest ${directory}`, [directory], combined)`.
3. **If** `value !== undefined`:
   1. Returns `value`.
4. Calls `onCompute?.()`.
5. Stores as `contentHash`: Calls `createHash("sha256")`.
6. **Loops (for-of)** over `const file of files`:
   1. Stores as `full`: Calls `path.join(directory, file)`.
   2. Calls `contentHash.update(`${file}\0${createHash("sha256").update(fs.readFileSync(full)).diges…`.
7. Returns result of: Calls `keep(contentHash.digest("hex"))`.

<details>
<summary>Details & Provenance (`toolchain.ts:L219-L233`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:219-233` (offsets `9658..10411`, hash `1ec92fba57c8`)

</details>

### `readShebangHead` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `fd`: Calls `fs.openSync(file, "r")`.
2. **Ensures cleanup afterwards** around:
   1. Stores as `magic`: Calls `Buffer.allocUnsafe(2)`.
   2. **If** `fs.readSync(fd, magic, 0, 2, 0) < 2 || magic[0] !== 0x23 || magic[1] !== 0x21`:
      1. Returns `undefined`.
   3. Stores as `chunk`: Calls `Buffer.allocUnsafe(4094)`.
   4. Stores as `read`: Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, 2)`.
   5. **If** `read < chunk.byteLength`:
      1. Returns ``#!${chunk.subarray(0, read).toString("utf8")}``.
   **Always afterwards (finally):**
      1. Calls `fs.closeSync(fd)`.
3. Returns result of: Calls `fs.readFileSync(file, "utf8")`.

<details>
<summary>Details & Provenance (`toolchain.ts:L235-L247`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/toolchain.ts:235-247` (offsets `10413..10944`, hash `d0d54d89308a`)

</details>

### `followLauncherChain` (function)

- **Inputs:** `real: string`, `selectedFiles: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `launchers` to `[real]`.
2. **Loops (for)** over `; ; `:
   1. Stores as `head`: Calls `readShebangHead(launchers[launchers.length - 1])`.
   2. Stores as `match`: Calls `head?.match(/\bexec\s+(?:"([^"\n]*[\\/]dotnet(?:\.exe)?)"|'([^'\n]*[\\/]dotnet(?:\.exe)…`.
   3. Sets `next` to `match?.[1] ?? match?.[2] ?? match?.[3]`.
   4. **If** `!next`:
      1. **[Opaque expression]** `break;` (`toolchain.ts:L255`).
   5. Calls `selectedFiles.push(next)`.
   6. Calls `launchers.push(fs.realpathSync(next))`.
   7. Calls `fs.accessSync(launchers[launchers.length - 1], fs.constants.X_OK)`.
   8. **If** `launchers.length > 5`:
      1. **Throws** `new Error("Dafny's runtime launcher chain does not terminate")`.
3. Returns `launchers`.

<details>
<summary>Details & Provenance (`toolchain.ts:L249-L262`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/toolchain.ts:249-262` (offsets `10946..11630`, hash `10fb3744e49b`)

</details>

### `dafnyInstallation` (function)

- **Inputs:** `knownLauncher: string | undefined`
- **Contract (declared/inferred):** Returns `{ launcher: string; launchers: string[]; assemblies: any; runtime: any[]; selectedFiles: any[]; }`

**Execution sequence:**
1. Sets `launcher` to `knownLauncher`.
2. **If** `!launcher`:
   1. **Throws** `new Error("Dafny is not on PATH or in ~/.cache/vibestack/dafny/4.11; the task c…`.
3. Stores as `real`: Calls `fs.realpathSync(launcher)`.
4. Sets `locations` to `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
5. Sets `selectedFiles` to `[launcher, ...locations.map((dir) => path.join(dir, "Dafny.dll"))]`.
6. Stores as `assemblies`: Calls `locations.find((dir) => fs.existsSync(path.join(dir, "Dafny.dll")))`.
7. **If** `!assemblies`:
   1. **Throws** `new Error("Dafny.dll is not beside Dafny or in ../libexec; the task cache canno…`.
8. Stores as `launchers`: Calls `followLauncherChain(real, selectedFiles)`.
9. Stores as `runtimeDirs`: Calls `["host", "shared"].map((dir) => path.join(path.dirname(launchers[launchers.length - 1])…`.
10. Calls `selectedFiles.push(...runtimeDirs)`.
11. Stores as `runtime`: Calls `runtimeDirs.filter((dir) => fs.existsSync(dir))`.
12. **If** `!runtime.length && !fs.existsSync(path.join(assemblies, "System.Private.CoreLib…`:
   1. **Throws** `new Error("Dafny's external .NET runtime cannot be fingerprinted; use a self-co…`.
13. Returns `{ launcher, launchers, assemblies, runtime, selectedFiles }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L264-L279`, status: explained)</summary>

- Raw return type: `{ launcher: string; launchers: string[]; assemblies: any; runtime: any[]; selectedFiles: any[]; }`
- Source span: `packages/vibestack/src/toolchain.ts:264-279` (offsets `11632..12908`, hash `c86a1f82a31b`)

</details>

### `dafnySaid` (function)

- **Inputs:** `version: string | undefined`, `stopped?: string`, `out: string`
- **Contract (declared/inferred):** Returns `{ version: string | undefined; problem: string | undefined; }`

**Execution sequence:**
1. Sets `problem` to `!version ? `Dafny could not be run (${out.trim().split("\n")[0] || "it printed no v…`.
2. Returns `{ version, problem: stopped ?? (problem && `${problem}: ${NEEDS_DAFNY}`) }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L292-L296`, status: explained)</summary>

- Raw return type: `{ version: string | undefined; problem: string | undefined; }`
- Source span: `packages/vibestack/src/toolchain.ts:292-296` (offsets `13135..13530`, hash `ecdac4a80f3b`)

</details>

### `readDafnyInstallation` (exported function)

- **Contract (declared/inferred):** Returns `DafnyInstall | { at: string; files?: undefined; }`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `{ launcher, launchers, assemblies, runt…`: Calls `dafnyInstallation()`.
   2. Sets `layout` to `new Map<string, ParsedStamp>()`.
   3. Stores as `atHash`: Calls `createHash("sha256")`.
   4. **Loops (for-of)** over `const file of selectedFiles`:
      1. **If** `!layout.has(file)`:
         1. Calls `atHash.update(`${file}\0${recordStat(file, false, layout)}\0`)`.
      2. **Loops (for)** over `let dir = path.dirname(file); dir !== path.dirname(dir); dir = path.dirname(dir)`:
         1. **If** `layout.has(dir)`:
            1. **[Opaque expression]** `continue;` (`toolchain.ts:L306`).
         2. Stores as `stat`: Calls `fs.lstatSync(dir, { bigint: true, throwIfNoEntry: false })`.
         3. **If** `stat?.isSymbolicLink()`:
            1. Mutates state: Stores `dir` → `parsedFromStat(dir, stat)` in `layout`.
            2. Calls `atHash.update(`${dir}\0${formatStamp(stat)}\0`)`.
   5. Sets `trees` to `new Map<string, string[]>([assemblies, ...runtime].map((dir) => [dir, treeFiles(dir…`.
   6. Sets `files` to `[...launchers, ...[...trees.entries()].flatMap(([dir, entries]) => entries.map((f) …`.
   7. Sets `stamps` to `new Map<string, string>()`.
   8. Sets `parsedStamps` to `[]`.
   9. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const file of files`:
         1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true })`.
         2. Stores as `formatted`: Calls `formatStamp(stat)`.
         3. Mutates state: Stores `file` → `formatted` in `stamps`.
         4. Calls `parsedStamps.push(parsedFromStat(file, stat))`.
         5. Calls `atHash.update(`${file}\0${formatted}\0`)`.
      2. Sets `parsedLayout` to `[...layout.values()]`.
      3. **Implements service methods:**
         **Method** `unchanged()`:
            1. Returns `findDafny() === launcher && sameParsed(parsedStamps, true) && sameParsed(parsedLayout, fa…`.
      **On failure** (`error (e)`):
         1. Returns `{ at: (e as Error).message }`.
   **On failure** (`any exception`):
      1. Returns `{ at: "" }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L298-L335`, status: explained)</summary>

- Raw return type: `DafnyInstall | { at: string; files?: undefined; }`
- Source span: `packages/vibestack/src/toolchain.ts:298-335` (offsets `13532..15349`, hash `e056fce90551`)

</details>

### `queryDafnyVersion` (function)

- **Inputs:** `executable: string`, `installed: ReturnType<typeof lasting> | undefined`, `onCompute?: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ version?: string; problem?: string; }>`

**Execution sequence:**
1. **If** `installed?.value`:
   1. Returns result of: Calls `dafnySaid(installed.value)`.
2. Calls `onCompute?.()`.
3. Stores as `r`: Awaits `exec(executable, ["--version"], process.cwd())`.
4. Sets `version` to `r.status === 0 ? r.stdout.match(/\d+\.\d+\.\d+/)?.[0] : undefined`.
5. **If** `version && !r.stopped`:
   1. Calls `installed?.keep(version)`.
6. Returns result of: Calls `dafnySaid(version, r.stopped, `${r.stdout}${r.stderr}`)`.

<details>
<summary>Details & Provenance (`toolchain.ts:L337-L344`, status: explained)</summary>

- Raw return type: `Promise<{ version?: string; problem?: string; }>`
- Source span: `packages/vibestack/src/toolchain.ts:337-344` (offsets `15351..15879`, hash `a0d1deae246f`)

</details>

### `readDafnyVersion` (exported function)

- **Inputs:** `inst: DafnyInstall | undefined`, `onCompute?: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ version?: string; problem?: string; }>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Sets `installed` to `undefined`.
   2. **If** `inst`:
      1. Stores as `combined`: Calls `aggregateRestorableStamp(inst.files[0], inst.files.map((f): [string, string] => [f, ins…`.
      2. Mutates state: installed = lasting(`dafny --version ${inst.files[0]}`, [inst.files[0]]….
   3. Returns result of: Awaits `queryDafnyVersion(inst?.launchers[0] ?? findDafny() ?? "dafny", installed, onCompute)`.
   **On failure** (`error (e)`):
      1. Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L346-L357`, status: explained)</summary>

- Raw return type: `Promise<{ version?: string; problem?: string; }>`
- Source span: `packages/vibestack/src/toolchain.ts:346-357` (offsets `15881..16554`, hash `a6ad00634436`)

</details>

### `readDafnyVersionFast` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<{ version?: string; problem?: string; }>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `launcher`: Calls `findDafny()`.
   2. **If** `!launcher`:
      1. Returns result of: Calls `dafnySaid(undefined, undefined, "not found on PATH")`.
   3. Stores as `real`: Calls `fs.realpathSync(launcher)`.
   4. Sets `locations` to `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
   5. Stores as `dll`: Calls `locations.map((dir) => path.join(dir, "Dafny.dll")).find((file) => fs.existsSync(file))`.
   6. Sets `watched` to `dll ? [launcher, real, dll] : [launcher, real]`.
   7. Stores as `chain`: Calls `followLauncherChain(real, watched)`.
   8. **Loops (for-of)** over `const target of chain.slice(1)`:
      1. Calls `watched.push(target)`.
   9. **If** `dll && chain.length === 1`:
      1. Stores as `dotnet`: Calls `onPath("dotnet")`.
      2. **If** `dotnet`:
         1. Calls `watched.push(dotnet)`.
         2. **Runs protected scope** with failure handling:
            1. Calls `watched.push(fs.realpathSync(dotnet))`.
            **On failure** (`any exception`): handles via `undefined`.
   10. Stores as `installed`: Calls `lasting(`dafny --version-fast ${real}`, [real], stamp(watched))`.
   11. Returns result of: Awaits `queryDafnyVersion(real, installed)`.
   **On failure** (`error (e)`):
      1. Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L359-L381`, status: explained)</summary>

- Raw return type: `Promise<{ version?: string; problem?: string; }>`
- Source span: `packages/vibestack/src/toolchain.ts:359-381` (offsets `16556..17671`, hash `aff52022cc98`)

</details>

### `readDafnyIdentity` (exported function)

- **Inputs:** `inst: DafnyInstall | undefined`, `onCompute?: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`

**Execution sequence:**
1. Sets `{ launchers, assemblies, runtime }` to `inst ?? dafnyInstallation()`.
2. Returns `{ version: (await readDafnyVersion(inst, onCompute)).version, launchers: launchers.map((f…`.

<details>
<summary>Details & Provenance (`toolchain.ts:L383-L391`, status: explained)</summary>

- Raw return type: `Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`
- Source span: `packages/vibestack/src/toolchain.ts:383-391` (offsets `17673..18229`, hash `2e8bf12bc80a`)

</details>

### `solverCandidates` (exported function)

- **Author intent (jsdoc):** The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`).
- **Inputs:** `knownDafny?: string | null`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dafny` to `knownDafny === undefined ? findDafny() : knownDafny ?? undefined`.
2. Stores as `fromPath`: Calls `onPath("z3")`.
3. **If** `!dafny`:
   1. Returns `fromPath ? [fromPath] : []`.
4. Sets `real` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: real = fs.realpathSync(dafny).
   **On failure** (`any exception`):
      1. Returns `fromPath ? [fromPath] : []`.
6. Sets `preferred` to `(name: string) => name.includes("4.12.1") ? 0 : name.includes("4.8.5") ? 1 : 2`.
7. Stores as `bundled`: Calls `[path.dirname(real), path.join(path.dirname(real), "..", "libexec")].map((dir) => path.…`.
8. Stores as `beside`: Calls `path.join(path.dirname(dafny), process.platform === "win32" ? "z3.exe" : "z3")`.
9. Stores as `besideOk`: Calls `(() => { if (!fs.statSync(beside, { throwIfNoEntry: false })?.isFile()) return false; i…`.
10. Returns `[...bundled, ...(besideOk ? [beside] : []), ...fromPath ? [fromPath] : []]`.

<details>
<summary>Details & Provenance (`toolchain.ts:L401-L418`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/toolchain.ts:401-418` (offsets `18762..20024`, hash `fa38c6aa7299`)

</details>

### `solverStamp` (exported function)

- **Inputs:** `candidates: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(candidates.map((file) => [file, fileStamp(file), fileStamp(file, false)]…`.

<details>
<summary>Details & Provenance (`toolchain.ts:L420`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/toolchain.ts:420-420` (offsets `20026..20169`, hash `701ae6fa5625`)

</details>

### `resolveSolver` (exported function)

- **Author intent (jsdoc):** The solver a proof runs: the first of `solverCandidates`, by where it is alone. One that cannot say its version, as a busy machine can make it, stops the proof stage for this check rather than proving with the next one under another identity.
- **Inputs:** `onCandidates?: (stampText: string) => void`, `onCompute?: () => void`, `knownDafny?: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ path: string; version: string; }>`

**Execution sequence:**
1. Stores as `candidates`: Calls `solverCandidates(knownDafny)`. *(callee intent: The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`).)*
2. Calls `onCandidates?.(solverStamp(candidates))`.
3. Sets `[chosen]` to `candidates`.
4. **If** `!chosen`:
   1. **Throws** `new SolverUnavailable(`the proof stage needs a Z3 solver: none is bundled with …`.
5. Stores as `real`: Calls `fs.realpathSync(chosen)`.
6. Stores as `{ value, keep }`: Calls `lasting(`z3 --version ${chosen}`, [chosen, real])`.
7. **If** `value`:
   1. Returns `{ path: real, version: value }`.
8. Calls `onCompute?.()`.
9. Stores as `result`: Awaits `exec(chosen, ["--version"], path.dirname(chosen)).catch((error: Error) => ({ status: -1…`.
10. Sets `version` to `result.status === 0 && !result.stopped && result.stdout.match(/Z3 version (\d+\.\d+…`.
11. **If** `!version`:
   1. **Throws** `new SolverUnavailable(`${chosen} did not say its version (${(result.stopped ?? …`.
12. Returns `{ path: real, version: keep(version) }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L426-L439`, status: explained)</summary>

- Raw return type: `Promise<{ path: string; version: string; }>`
- Source span: `packages/vibestack/src/toolchain.ts:426-439` (offsets `20428..21672`, hash `34e6935c69da`)

</details>

### `findVibelangBinary` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<string | null>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `{ findBinary }`: Awaits `import("vibelang/binary")`.
   2. Returns result of: Calls `findBinary()`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`toolchain.ts:L441-L448`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/toolchain.ts:441-448` (offsets `21674..21870`, hash `07b2fd5da14b`)

</details>

### `inferActiveTargets` (function)

- **Inputs:** `root: string | undefined`, `explicit?: readonly TargetLang[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ targets: TargetLang[]; resolvedRoot: any; dirsFor: (lang: TargetLang) => any[]; }>`

**Execution sequence:**
1. Sets `resolvedRoot` to `root ? path.resolve(root) : process.cwd()`.
2. Sets `byLang` to `new Map<TargetLang, Set<string>>()`.
3. Sets `add` to `(lang: TargetLang, dir: string) => { const dirs = byLang.get(lang) ?? new Set<strin…`.
4. **If** `root`:
   1. Stores as `config`: Calls `loadConfig(resolvedRoot)`.
   2. Sets `dirs` to `new Set(Object.values(config.spec.owners))`.
   3. **If** `fs.existsSync(path.join(resolvedRoot, config.spec.dir))`:
      1. Stores as `{ codeDirs }`: Awaits `import("./util.ts")`.
      2. **Loops (for-of)** over `const dir of codeDirs(resolvedRoot)`:
         1. Calls `dirs.add(dir)`.
   4. Calls `dirs.add("")`.
   5. **Loops (for-of)** over `const cfg of ownerConfigsFor(resolvedRoot, [...dirs]).values()`:
      1. **Loops (for-of)** over `const lang of cfg.targets`:
         1. Calls `add(lang, path.join(resolvedRoot, cfg.dir))`.
   6. Stores as `detected`: Calls `detectOwnerLang(resolvedRoot)`.
   7. **If** `detected`:
      1. Calls `add(detected, resolvedRoot)`.
5. Stores as `targets`: Calls `[...new Set(explicit ?? (byLang.size ? byLang.keys() : ["vibelang" as TargetLang]))].so…`.
6. **Implements service methods:**
   **Method** `dirsFor(lang)`:
      1. Returns result of: Calls `[...(byLang.get(lang) ?? [resolvedRoot])].sort()`.

<details>
<summary>Details & Provenance (`toolchain.ts:L476-L500`, status: explained)</summary>

- Raw return type: `Promise<{ targets: TargetLang[]; resolvedRoot: any; dirsFor: (lang: TargetLang) => any[]; }>`
- Source span: `packages/vibestack/src/toolchain.ts:476-500` (offsets `22949..24147`, hash `ebd5c3719c84`)

</details>

### `fingerprintTargetCached` (function)

- **Inputs:** `lang: TargetLang`, `ownerDir: string`, `backend: TargetBackend`, `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `stampEntries` to `[]`.
2. Sets `watchedFiles` to `[]`.
3. Sets `extraDirs` to `lang === "python" ? [ownerDir, root].map((dir) => path.join(dir, ".venv", process.p…`.
4. **If** `lang === "rust" || lang === "solana"`:
   1. Calls `extraDirs.push(path.join(process.env.CARGO_HOME ?? path.join(os.homedir(), ".cargo"), "…`.
5. **Loops (for-of)** over `const binName of TARGET_TOOL_BINS[lang] ?? []`:
   1. **Loops (for-of)** over `const dir of extraDirs`:
      1. Stores as `local`: Calls `path.join(dir, process.platform === "win32" ? `${binName}.exe` : binName)`.
      2. Calls `stampEntries.push([local, fileStamp(local)])`.
   2. Stores as `found`: Calls `onPath(binName)`.
   3. **If** `!found`:
      1. Calls `stampEntries.push([`bin:${binName}`, ""])`.
      2. **[Opaque expression]** `continue;` (`toolchain.ts:L521`).
   4. Sets `real` to `""`.
   5. **Runs protected scope** with failure handling:
      1. Mutates state: real = fs.realpathSync(found).
      **On failure** (`any exception`): handles via `undefined`.
   6. Calls `stampEntries.push([`bin:${binName}`, `${found}|${fileStamp(found, false)}|${real}|${rea…`.
   7. **If** `real && watchedFiles.length < 8`:
      1. Calls `watchedFiles.push(real)`.
6. **If** `lang === "rust" || lang === "solana"`:
   1. **Loops (for-of)** over `const file of rustSettingsFiles(ownerDir, true)`:
      1. Calls `stampEntries.push([file, fileStamp(file)])`.
7. Sets `manifestNames` to `new Set<string>([ ...backend.manifestFiles, ...backend.lockFiles, ...(TARGET_EXTRA_…`.
8. **Loops (for-of)** over `const name of [...manifestNames].sort()`:
   1. Stores as `file`: Calls `path.join(ownerDir, name)`.
   2. Stores as `s`: Calls `fileStamp(file)`.
   3. Calls `stampEntries.push([`manifest:${name}`, s])`.
   4. **If** `s && watchedFiles.length < 8`:
      1. Calls `watchedFiles.push(file)`.
9. Stores as `stampDigest`: Calls `createHash("sha256") .update(JSON.stringify([lang, ownerDir, targetEnvironment(lang), s…`.
10. Stores as `{ value, keep }`: Calls `lasting(`target-toolchain ${lang} ${ownerDir}`, watchedFiles, stampDigest)`.
11. **If** `value !== undefined`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Calls `JSON.parse(value)`.
      **On failure** (`any exception`): handles via `undefined`.
12. Stores as `fp`: Awaits `backend.fingerprint(ownerDir, root)`.
13. Calls `keep(JSON.stringify(fp))`.
14. Returns `fp`.

<details>
<summary>Details & Provenance (`toolchain.ts:L502-L556`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/toolchain.ts:502-556` (offsets `24149..26341`, hash `04b914835049`)

</details>

### `runtimeToolchainFrom` (exported function)

- **Inputs:** `full: T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns `{ ...full, dafny: null, z3: null }`.

<details>
<summary>Details & Provenance (`toolchain.ts:L558-L560`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/toolchain.ts:558-560` (offsets `26343..26483`, hash `1d7f327c47ce`)

</details>

### `toolchainFingerprint` (exported function)

- **Inputs:** `options?: ToolchainFingerprintOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ targetToolchains?: Record<string, TargetFingerprint> | undefined; targetEnvironments?: string[] | undefined; platform: any; arch: any; node: { version: any; digest: stri…`

**Execution sequence:**
1. Sets `includeFormal` to `options?.formal !== false`.
2. Stores as `{ targets: activeTargets, resolvedRoot,…`: Awaits `inferActiveTargets(options?.root, options?.targets)`.
3. Stores as `includeVibelang`: Calls `activeTargets.includes("vibelang")`.
4. Stores as `extraTargets`: Calls `activeTargets .filter((lang) => lang !== "vibelang" && lang !== "ts" && lang !== "specs…`.
5. Sets `dafnyBin` to `includeFormal ? (findDafny() ?? null) : null`.
6. Sets `installed` to `undefined`.
7. Sets `solverAt` to `undefined`.
8. Sets `computedSolver` to `false`.
9. Stores as `[z3, compiler]`: **Runs concurrently**: `includeFormal ? resolveSolver((at) => { solverAt = at; }, (…`, `includeVibelang ? findVibelangBinary() : Promise.resolve(nu…`
10. Calls `fs.accessSync(process.execPath, fs.constants.X_OK)`.
11. **If** `compiler`:
   1. Calls `fs.accessSync(compiler, fs.constants.X_OK)`.
12. **If** `z3`:
   1. Calls `fs.accessSync(z3.path, fs.constants.X_OK)`.
13. Sets `computedDafny` to `false`.
14. Sets `dafny` to `includeFormal && dafnyBin ? await readDafnyIdentity((installed = readDafnyInstallat…`.
15. **If** `includeFormal && ((installed && (computedDafny || !installed.files) && (install…`:
   1. **Throws** `new InstallationChanged()`.
16. Sets `targetToolchains` to `undefined`.
17. **If** `extraTargets.length > 0`:
   1. Stores as `entries`: **Runs concurrently**: `extraTargets.map(async (lang) => { const backend = await op…`
   2. Mutates state: targetToolchains = Object.fromEntries(entries.flat()).
18. Returns `{ platform: process.platform, arch: process.arch, node: { version: process.versions.node,…`.

<details>
<summary>Details & Provenance (`toolchain.ts:L562-L617`, status: explained)</summary>

- Raw return type: `Promise<{ targetToolchains?: Record<string, TargetFingerprint> | undefined; targetEnvironments?: string[] | undefined; platform: any; arch: any; node: { version: any; digest: stri…`
- Source span: `packages/vibestack/src/toolchain.ts:562-617` (offsets `26485..29605`, hash `2957b4be3336`)

</details>
