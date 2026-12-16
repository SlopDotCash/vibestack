# toolchain.ts

*Source: [packages/vibestack/src/toolchain.ts](../../../../packages/vibestack/src/toolchain.ts) · TypeScript · rev `9746499d7d7f`*

## Types & Contracts

- **`Stamps`** *(type)* — Iterable<readonly [string, string]> · [toolchain.ts:12](../../../../packages/vibestack/src/toolchain.ts#L12)
- **`ParsedStamp`** *(type)* — readonly [file: string, empty: boolean, dev: bigint, ino: bigint, size: bigint, mtimeNs: bigint, ctimeNs: bigint, owner… · [toolchain.ts:13](../../../../packages/vibestack/src/toolchain.ts#L13)
- **`GroupedStamps`** *(type)* — [dir: string, entries: [name: string, stamp: string][]][] · [toolchain.ts:14](../../../../packages/vibestack/src/toolchain.ts#L14)
- **`DafnyInstall`** *(interface)* — `launchers: string[]`, `assemblies: string`, `runtime: string[]`, `trees: Map<string, string[]>`, `files: string[]`, `stamps: Map<string, string>`, `at: string`, `unchanged: () => boolean` · [toolchain.ts:281–290](../../../../packages/vibestack/src/toolchain.ts#L281-L290)
- **`SolverUnavailable`** *(class)* — extends Error · [toolchain.ts:393](../../../../packages/vibestack/src/toolchain.ts#L393)
- **`ToolchainFingerprintOptions`** *(interface)* — `formal?: boolean`, `root?: string`, `targets?: readonly TargetLang[]`, `resolveTarget?: (lang: TargetLang) => Promise<TargetBackend | undefined> | TargetBacken…` · [toolchain.ts:450–458](../../../../packages/vibestack/src/toolchain.ts#L450-L458)

## Behavior

### `encodeStamps(entries)`

*Takes `entries: Stamps`; returns `GroupedStamps`.*

- Computes `byDir` as `new Map<string, [string, string][]>()`.
- **For const [file, value] of entries:**
  - Calls `path.dirname(file)` (as `dir`).
  - Calls `path.basename(file)` (as `name`).
  - Calls `byDir.get(dir)` (as `list`).
  - **If** `list`:
    - Calls `list.push([name, value])`.
  - **Otherwise:**
    - Saves `dir` in `byDir`.
- Returns `[...byDir.entries()]`.

*Source: [toolchain.ts:16–26](../../../../packages/vibestack/src/toolchain.ts#L16-L26)*

### `decodeStamps(value)`

*Returns `[string, string][] | undefined`.*

- Returns `undefined` if `!Array.isArray(value)`.
- Computes `out` as `[]`.
- **For const group of value:**
  - Returns `undefined` if `!Array.isArray(group)` or `group.length` is not `2` or `typeof group[0]` is not "string" or `!Array.isArray(group[1])`.
  - Computes `[dir, entries]` as `group`.
  - **For const item of entries:**
    - Returns `undefined` if `!Array.isArray(item)` or `item.length` is not `2` or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
    - Calls `out.push([path.join(dir, item[0]), item[1]])`.
- Returns `out`.

*Source: [toolchain.ts:28–40](../../../../packages/vibestack/src/toolchain.ts#L28-L40)*

### `fileStamp(file, follow)`

*Takes `file: string`, `follow: boolean`; returns `string`.*

- **Tries the following:**
  - Calls `(follow ? fs.statSync : fs.lstatSync)(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
  - Returns `stat ? formatStamp(stat) : ""`.
  **On failure:**
    - Returns `""`.

*Source: [toolchain.ts:42–49](../../../../packages/vibestack/src/toolchain.ts#L42-L49)*

### `parseStamps(entries)`

*Takes `entries: Stamps`; returns `ParsedStamp[]`.*

- Computes `out` as `[]`.
- **For const [file, expected] of entries:**
  - **If** `expected` is missing or false:
    - Calls `out.push([file, true, 0n, 0n, 0n, 0n, 0n, 0n])`.
    - Reads `continue;`.
  - Calls `expected.split(":")` (as `parts`).
  - **If** `parts.length` is not `6`:
    - Calls `out.push([file, false, -1n, -1n, -1n, -1n, -1n, -1n])`.
    - Reads `continue;`.
  - Tries to call `out.push([file, false, BigInt(parts[0]), BigInt(parts[1]), BigInt(parts[2]), BigInt(par…`; if that fails, calls `out.push([file, false, -1n, -1n, -1n, -1n, -1n, -1n])`.
- Returns `out`.

*Source: [toolchain.ts:51–70](../../../../packages/vibestack/src/toolchain.ts#L51-L70)*

### `sameParsed(entries, follow)`

*Takes `entries: readonly ParsedStamp[]`, `follow: boolean`; returns `boolean`.*

- Computes `statFn` as `follow ? fs.statSync : fs.lstatSync`.
- Calls `isRestoredCiCache()` (as `allowRestored`).
- **For let i = 0; i < entries.length; i++:**
  - Computes `[file, empty, dev, ino, size, mtimeNs, …` as `entries[i]`.
  - Computes `stat` as `undefined`.
  - Tries to updates `stat = statFn(file, { bigint: true, throwIfNoEntry: false })`; if that fails, updates `stat = undefined`.
  - **If** `empty`:
    - Returns `false` if `stat` is present.
  - **Otherwise:**
    - **If** `stat` is missing or false or `(stat.mode & 0o700n)` is not `ownerMode`:
      - Returns `false`.
    - **Otherwise:**
      - **If** `stat.dev` is `dev` and `stat.ino` is `ino`:
        - Returns `false` if `stat.size` is not `size` or `stat.mtimeNs` is not `mtimeNs` or `stat.ctimeNs` is not `ctimeNs`.
      - **Otherwise:**
        - **If** `allowRestored` is missing or false:
          - Returns `false`.
        - **Otherwise:**
          - Returns `false` if `stat.size` is not `size`.
          - **If** `stat.mtimeNs` is not `mtimeNs`:
            - Computes `secMatch` as `(stat.mtimeNs % 1_000_000_000n === 0n && stat.mtimeNs === (mtimeNs / 1_000_000_000n…`.
            - Returns `false` if `secMatch` is missing or false.
- Returns `true`.

*Source: [toolchain.ts:72–95](../../../../packages/vibestack/src/toolchain.ts#L72-L95)*

### `sameFiles(files, links)`

*Takes `files: Stamps`, `links: Stamps`; returns `boolean`.*

Returns `sameParsed(parseStamps(files), true) && sameParsed(parseStamps(links), false)`.

*Source: [toolchain.ts:97](../../../../packages/vibestack/src/toolchain.ts#L97)*

### `cacheCredentials(env, args, declared, credentials)`

`credentials` is turbo-cache.json: a box's copy holds a `boxToken` in place of the machine's `writeToken`.

*Takes `env: NodeJS.ProcessEnv`, `args: string[]`, `declared: string | undefined`, `credentials: { apiUrl: string; writeToken?: string; boxToken…`; returns `NodeJS.ProcessEnv`.*

- Computes `token` as `credentials.writeToken ?? credentials.boxToken`.
- Calls `args.slice(0, args.includes("--") ? args.indexOf("--") : args.length)` (as `options`).
- Computes `supplied` as `(name: string) => options.some((arg) => arg === name || arg.startsWith(`${name}=`))`.
- Computes `endpoint` as `env.TURBO_API ?? declared`.
- **For const [index, arg] of options.entries():**
  - **If** `arg` is "--api":
    - Updates `endpoint = options[index + 1]`.
  - **Otherwise:**
    - If `arg.startsWith("--api=")`, updates `endpoint = arg.slice("--api=".length)`.
- Returns `{ ...env, ...token !== undefined && env.TURBO_TOKEN === undefined && !supplied("--token")…`.

*Source: [toolchain.ts:100–111](../../../../packages/vibestack/src/toolchain.ts#L100-L111)*

### `packageVersion(dep)`

*Takes `dep: string`; returns `string`.*

- Calls `packageVersions.get(dep)` (as `known`).
- **If** `known`:
  - Tries to returns `known.version` if `stamp([known.file])` is `known.stamp`; if that fails, handles it with ``.
- **For let dir = import.meta.dirname; dir !== path.dirname(dir); dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules", dep, "package.json")` (as `file`).
  - **If** `fs.existsSync(file)`:
    - Computes `version` as ``${dep}@${JSON.parse(fs.readFileSync(file, "utf8")).version}``.
    - Saves `dep` in `packageVersions`.
    - Returns `version`.
- Returns `dep`.

*Source: [toolchain.ts:114–130](../../../../packages/vibestack/src/toolchain.ts#L114-L130)*

### `parsedFromStat(file, stat)`

*Takes `file: string`, `stat: fs.BigIntStats | undefined`; returns `ParsedStamp`.*

Returns `stat ? [file, false, stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs, stat.mode…`.

*Source: [toolchain.ts:132–136](../../../../packages/vibestack/src/toolchain.ts#L132-L136)*

### `recordStat(file, follow, target)`

*Takes `file: string`, `follow: boolean`, `target: Map<string, ParsedStamp>`; returns `string`.*

- Computes `stat` as `undefined`.
- Tries to updates `stat = (follow ? fs.statSync : fs.lstatSync)(file, { bigint: true,…`; if that fails, updates `stat = undefined`.
- Saves `file` in `target`.
- Returns `stat ? formatStamp(stat) : ""`.

*Source: [toolchain.ts:138–143](../../../../packages/vibestack/src/toolchain.ts#L138-L143)*

### `treeFiles(directory, layout?, layoutHash?)`

*Takes `directory: string`, `layout: Map<string, ParsedStamp>`, `layoutHash: ReturnType<typeof createHash>`; returns `string[]`.*

- Computes `addLayout` as `(file: string, stat: fs.BigIntStats | undefined) => { if (!layout || layout.has(fil…`.
- Calls `fs.realpathSync(directory)` (as `rootReal`).
- **If** `layout`:
  - Calls `addLayout(directory, fs.lstatSync(directory, { bigint: true, throwIfNoEntry: false }))`.
  - If `rootReal` is not `directory`, calls `addLayout(rootReal, fs.lstatSync(rootReal, { bigint: true, throwIfNoEntry: false }))`.
- Computes `files` as `[]`.
- Computes `walk` as `(dir: string, ancestors: Set<string>) => { for (const entry of fs.readdirSync(dir, …`.
- Calls `walk(directory, new Set([rootReal]))`.
- Returns the result of `files.sort()`.

*Source: [toolchain.ts:145–194](../../../../packages/vibestack/src/toolchain.ts#L145-L194)*

### `portableStampPart(raw)`

*Takes `raw: string`; returns `string`.*

- Calls `raw.split(":")` (as `parts`).
- Returns `raw` if `parts.length` is not `6`.
- Tries to returns ``${parts[2]}:${BigInt(parts[3]) / 1_000_000_000n}:${parts[5]}``; if that fails, returns `raw`.

*Source: [toolchain.ts:196–204](../../../../packages/vibestack/src/toolchain.ts#L196-L204)*

### `aggregateRestorableStamp(anchor, items)`

*Takes `anchor: string`, `items: readonly [string, string][]`; returns `string`.*

- Calls `createHash("sha256")` (as `exactHash`).
- Calls `createHash("sha256")` (as `portableHash`).
- **For const [name, raw] of items:**
  - Calls `exactHash.update(`${name}\0${raw}\0`)`.
  - Calls `portableHash.update(`${name}\0${portableStampPart(raw)}\0`)`.
- Calls `fs.statSync(anchor, { bigint: true, throwIfNoEntry: false })` (as `anchorStat`).
- Computes `dev` as `anchorStat ? anchorStat.dev : 0n`.
- Computes `ino` as `anchorStat ? anchorStat.ino : 0n`.
- Returns ``${dev}:${ino}:${portableHash.digest("hex")}:0:${exactHash.digest("hex")}``.

*Source: [toolchain.ts:206–217](../../../../packages/vibestack/src/toolchain.ts#L206-L217)*

### `treeDigest(directory, files, stamps?, onCompute?)`

*Takes `directory: string`, `files: string[]`, `stamps: ReadonlyMap<string, string>`, `onCompute: () => void`; returns `string`.*

- Calls `aggregateRestorableStamp(directory, files.map((file): [string, string] => { const full …` (as `combined`).
- Calls `lasting(`tree-digest ${directory}`, [directory], combined)` (as `{ value, keep }`).
- Returns `value` if `value` is present.
- Calls `onCompute?.()`.
- Calls `createHash("sha256")` (as `contentHash`).
- **For const file of files:**
  - Calls `path.join(directory, file)` (as `full`).
  - Calls `contentHash.update(`${file}\0${createHash("sha256").update(fs.readFileSync(full)).diges…`.
- Returns the result of `keep(contentHash.digest("hex"))`.

*Source: [toolchain.ts:219–233](../../../../packages/vibestack/src/toolchain.ts#L219-L233)*

### `readShebangHead(file)`

*Takes `file: string`; returns `string | undefined`.*

- Calls `fs.openSync(file, "r")` (as `fd`).
- **Runs with guaranteed cleanup:**
  - Calls `Buffer.allocUnsafe(2)` (as `magic`).
  - Returns `undefined` if `fs.readSync(fd, magic, 0, 2, 0)` is below `2` or `magic[0]` is not `0x23` or `magic[1]` is not `0x21`.
  - Calls `Buffer.allocUnsafe(4094)` (as `chunk`).
  - Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, 2)` (as `read`).
  - Returns ``#!${chunk.subarray(0, read).toString("utf8")}`` if `read` is below `chunk.byteLength`.
  **Always afterwards:** calls `fs.closeSync(fd)`.
- Returns the result of `fs.readFileSync(file, "utf8")`.

*Source: [toolchain.ts:235–247](../../../../packages/vibestack/src/toolchain.ts#L235-L247)*

### `followLauncherChain(real, selectedFiles)`

*Takes `real: string`, `selectedFiles: string[]`; returns `string[]`.*

- Computes `launchers` as `[real]`.
- **For ; ; :**
  - Calls `readShebangHead(launchers[launchers.length - 1])` (as `head`).
  - Calls `head?.match(/\bexec\s+(?:"([^"\n]*[\\/]dotnet(?:\.exe)?)"|'([^'\n]*[\\/]dotnet(?:\.exe)…` (as `match`).
  - Computes `next` as `match?.[1] ?? match?.[2] ?? match?.[3]`.
  - If `next` is missing or false, reads `break;`.
  - Calls `selectedFiles.push(next)`.
  - Calls `launchers.push(fs.realpathSync(next))`.
  - Calls `fs.accessSync(launchers[launchers.length - 1], fs.constants.X_OK)`.
  - Throws `Error` if `launchers.length` exceeds `5`.
- Returns `launchers`.

*Source: [toolchain.ts:249–262](../../../../packages/vibestack/src/toolchain.ts#L249-L262)*

### `dafnyInstallation(knownLauncher)`

*Takes `knownLauncher: string | undefined`; returns `{ launcher: string; launchers: string[]; assemblies: any; runtime: any[]; selectedFiles: any[]; }`.*

- Computes `launcher` as `knownLauncher`.
- Throws `Error` if `launcher` is missing or false.
- Calls `fs.realpathSync(launcher)` (as `real`).
- Computes `locations` as `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
- Computes `selectedFiles` as `[launcher, ...locations.map((dir) => path.join(dir, "Dafny.dll"))]`.
- Calls `locations.find((dir) => fs.existsSync(path.join(dir, "Dafny.dll")))` (as `assemblies`).
- Throws `Error` if `assemblies` is missing or false.
- Calls `followLauncherChain(real, selectedFiles)` (as `launchers`).
- Calls `["host", "shared"].map((dir) => path.join(path.dirname(launchers[launchers.length - 1])…` (as `runtimeDirs`).
- Calls `selectedFiles.push(...runtimeDirs)`.
- Calls `runtimeDirs.filter((dir) => fs.existsSync(dir))` (as `runtime`).
- Throws `Error` if `runtime.length` is missing or false and `!fs.existsSync(path.join(assemblies, "System.Private.CoreLib.dll"))`.
- Returns `{ launcher, launchers, assemblies, runtime, selectedFiles }`.

*Source: [toolchain.ts:264–279](../../../../packages/vibestack/src/toolchain.ts#L264-L279)*

### `dafnySaid(version, stopped?, out)`

*Takes `version: string | undefined`, `stopped: string`, `out: string`; returns `{ version: string | undefined; problem: string | undefined; }`.*

Computes `problem` as `!version ? `Dafny could not be run (${out.trim().split("\n")[0] || "it printed no v…`, then returns `{ version, problem: stopped ?? (problem && `${problem}: ${NEEDS_DAFNY}`) }`.

*Source: [toolchain.ts:292–296](../../../../packages/vibestack/src/toolchain.ts#L292-L296)*

### `readDafnyInstallation()`

*Returns `DafnyInstall | { at: string; files?: undefined; }`.*

- **Tries the following:**
  - Calls `dafnyInstallation()` (as `{ launcher, launchers, assemblies, runt…`).
  - Computes `layout` as `new Map<string, ParsedStamp>()`.
  - Calls `createHash("sha256")` (as `atHash`).
  - **For const file of selectedFiles:**
    - If `layout` does not contain `file`, calls `atHash.update(`${file}\0${recordStat(file, false, layout)}\0`)`.
    - **For let dir = path.dirname(file); dir !== path.dirname(dir); dir = path.dirname(dir):**
      - If `layout` already contains `dir`, reads `continue;`.
      - Calls `fs.lstatSync(dir, { bigint: true, throwIfNoEntry: false })` (as `stat`).
      - **If** `stat?.isSymbolicLink()`:
        - Saves `dir` in `layout`.
        - Calls `atHash.update(`${dir}\0${formatStamp(stat)}\0`)`.
  - Computes `trees` as `new Map<string, string[]>([assemblies, ...runtime].map((dir) => [dir, treeFiles(dir…`.
  - Computes `files` as `[...launchers, ...[...trees.entries()].flatMap(([dir, entries]) => entries.map((f) …`.
  - Computes `stamps` as `new Map<string, string>()`.
  - Computes `parsedStamps` as `[]`.
  - **Tries the following:**
    - **For const file of files:**
      - Calls `fs.statSync(file, { bigint: true })` (as `stat`).
      - Calls `formatStamp(stat)` (as `formatted`).
      - Saves `file` in `stamps`.
      - Calls `parsedStamps.push(parsedFromStat(file, stat))`.
      - Calls `atHash.update(`${file}\0${formatted}\0`)`.
    - Computes `parsedLayout` as `[...layout.values()]`.
    - **`unchanged()`** — Returns `findDafny() === launcher && sameParsed(parsedStamps, true) && sameParsed(parsedLayout, fa…`.
    **If `error (e)` occurs:**
      - Returns `{ at: (e as Error).message }`.
  **On failure:**
    - Returns `{ at: "" }`.

*Source: [toolchain.ts:298–335](../../../../packages/vibestack/src/toolchain.ts#L298-L335)*

### `queryDafnyVersion(executable, installed, onCompute?)`

*Takes `executable: string`, `installed: ReturnType<typeof lasting> | undefined`, `onCompute: () => void`; asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- If `installed?.value`, returns the result of `dafnySaid(installed.value)`.
- Calls `onCompute?.()`.
- Awaits `exec(executable, ["--version"], process.cwd())` (as `r`).
- Computes `version` as `r.status === 0 ? r.stdout.match(/\d+\.\d+\.\d+/)?.[0] : undefined`.
- If `version` and `r.stopped` is missing or false, calls `installed?.keep(version)`.
- Returns the result of `dafnySaid(version, r.stopped, `${r.stdout}${r.stderr}`)`.

*Source: [toolchain.ts:337–344](../../../../packages/vibestack/src/toolchain.ts#L337-L344)*

### `readDafnyVersion(inst, onCompute?)`

*Takes `inst: DafnyInstall | undefined`, `onCompute: () => void`; asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- **Tries the following:**
  - Computes `installed` as `undefined`.
  - **If** `inst`:
    - Calls `aggregateRestorableStamp(inst.files[0], inst.files.map((f): [string, string] => [f, ins…` (as `combined`).
    - Updates `installed = lasting(`dafny --version ${inst.files[0]}`, [inst.files[0]]…`.
  - Returns the result of `queryDafnyVersion(inst?.launchers[0] ?? findDafny() ?? "dafny", installed, onCompute)`.
  **If `error (e)` occurs:**
    - Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

*Source: [toolchain.ts:346–357](../../../../packages/vibestack/src/toolchain.ts#L346-L357)*

### `readDafnyVersionFast()`

*Asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- **Tries the following:**
  - Calls `findDafny()` (as `launcher`).
  - If `launcher` is missing or false, returns the result of `dafnySaid(undefined, undefined, "not found on PATH")`.
  - Calls `fs.realpathSync(launcher)` (as `real`).
  - Computes `locations` as `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
  - Calls `locations.map((dir) => path.join(dir, "Dafny.dll")).find((file) => fs.existsSync(file))` (as `dll`).
  - Computes `watched` as `dll ? [launcher, real, dll] : [launcher, real]`.
  - Calls `followLauncherChain(real, watched)` (as `chain`).
  - **For const target of chain.slice(1):**
    - Calls `watched.push(target)`.
  - **If** `dll` and `chain.length` is `1`:
    - Calls `onPath("dotnet")` (as `dotnet`).
    - **If** `dotnet`:
      - Calls `watched.push(dotnet)`.
      - Tries to call `watched.push(fs.realpathSync(dotnet))`; if that fails, handles it with ``.
  - Calls `lasting(`dafny --version-fast ${real}`, [real], stamp(watched))` (as `installed`).
  - Returns the result of `queryDafnyVersion(real, installed)`.
  **If `error (e)` occurs:**
    - Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

*Source: [toolchain.ts:359–381](../../../../packages/vibestack/src/toolchain.ts#L359-L381)*

### `readDafnyIdentity(inst, onCompute?)`

*Takes `inst: DafnyInstall | undefined`, `onCompute: () => void`; asynchronously returns `Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`.*

Computes `{ launchers, assemblies, runtime }` as `inst ?? dafnyInstallation()`, then returns `{ version: (await readDafnyVersion(inst, onCompute)).version, launchers: launchers.map((f…`.

*Source: [toolchain.ts:383–391](../../../../packages/vibestack/src/toolchain.ts#L383-L391)*

### `solverCandidates(knownDafny?)`

The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`).

*Takes `knownDafny: string | null`; returns `string[]`.*

- Computes `dafny` as `knownDafny === undefined ? findDafny() : knownDafny ?? undefined`.
- Calls `onPath("z3")` (as `fromPath`).
- Returns `fromPath ? [fromPath] : []` if `dafny` is missing or false.
- Computes `real` as `undefined`.
- Tries to updates `real = fs.realpathSync(dafny)`; if that fails, returns `fromPath ? [fromPath] : []`.
- Computes `preferred` as `(name: string) => name.includes("4.12.1") ? 0 : name.includes("4.8.5") ? 1 : 2`.
- Calls `[path.dirname(real), path.join(path.dirname(real), "..", "libexec")].map((dir) => path.…` (as `bundled`).
- Calls `path.join(path.dirname(dafny), process.platform === "win32" ? "z3.exe" : "z3")` (as `beside`).
- Calls `(() => { if (!fs.statSync(beside, { throwIfNoEntry: false })?.isFile()) return false; i…` (as `besideOk`).
- Returns `[...bundled, ...(besideOk ? [beside] : []), ...fromPath ? [fromPath] : []]`.

*Source: [toolchain.ts:401–418](../../../../packages/vibestack/src/toolchain.ts#L401-L418)*

### `solverStamp(candidates)`

*Takes `candidates: string[]`; returns `string`.*

Returns the result of `JSON.stringify(candidates.map((file) => [file, fileStamp(file), fileStamp(file, false)]…`.

*Source: [toolchain.ts:420](../../../../packages/vibestack/src/toolchain.ts#L420)*

### `resolveSolver(onCandidates?, onCompute?, knownDafny?)`

The solver a proof runs: the first of `solverCandidates`, by where it is alone. One that cannot say its version, as a busy machine can make it, stops the proof stage for this check rather than proving with the next one under another identity.

*Takes `onCandidates: (stampText: string) => void`, `onCompute: () => void`, `knownDafny: string | null`; asynchronously returns `Promise<{ path: string; version: string; }>`.*

- Calls `solverCandidates(knownDafny)` — The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`). (as `candidates`).
- Calls `onCandidates?.(solverStamp(candidates))`.
- Computes `[chosen]` as `candidates`.
- Throws `SolverUnavailable` if `chosen` is missing or false.
- Calls `fs.realpathSync(chosen)` (as `real`).
- Calls `lasting(`z3 --version ${chosen}`, [chosen, real])` (as `{ value, keep }`).
- Returns `{ path: real, version: value }` if `value`.
- Calls `onCompute?.()`.
- Awaits `exec(chosen, ["--version"], path.dirname(chosen)).catch((error: Error) => ({ status: -1…` (as `result`).
- Computes `version` as `result.status === 0 && !result.stopped && result.stdout.match(/Z3 version (\d+\.\d+…`.
- Throws `SolverUnavailable` if `version` is missing or false.
- Returns `{ path: real, version: keep(version) }`.

*Source: [toolchain.ts:426–439](../../../../packages/vibestack/src/toolchain.ts#L426-L439)*

### `findVibelangBinary()`

*Asynchronously returns `Promise<string | null>`.*

- **Tries the following:**
  - Awaits `import("vibelang/binary")` (as `{ findBinary }`).
  - Returns the result of `findBinary()`.
  **On failure:**
    - Returns `null`.

*Source: [toolchain.ts:441–448](../../../../packages/vibestack/src/toolchain.ts#L441-L448)*

### `inferActiveTargets(root, explicit?)`

*Takes `root: string | undefined`, `explicit: readonly TargetLang[]`; asynchronously returns `Promise<{ targets: TargetLang[]; resolvedRoot: any; dirsFor: (lang: TargetLang) => any[]; }>`.*

- Computes `resolvedRoot` as `root ? path.resolve(root) : process.cwd()`.
- Computes `byLang` as `new Map<TargetLang, Set<string>>()`.
- Computes `add` as `(lang: TargetLang, dir: string) => { const dirs = byLang.get(lang) ?? new Set<strin…`.
- **If** `root`:
  - Calls `loadConfig(resolvedRoot)` (as `config`).
  - Computes `dirs` as `new Set(Object.values(config.spec.owners))`.
  - **If** `fs.existsSync(path.join(resolvedRoot, config.spec.dir))`:
    - Awaits `import("./util.ts")` (as `{ codeDirs }`).
    - **For const dir of codeDirs(resolvedRoot):**
      - Calls `dirs.add(dir)`.
  - Calls `dirs.add("")`.
  - **For const cfg of ownerConfigsFor(resolvedRoot, [...dirs]).values():**
    - **For const lang of cfg.targets:**
      - Calls `add(lang, path.join(resolvedRoot, cfg.dir))`.
  - Calls `detectOwnerLang(resolvedRoot)` (as `detected`).
  - If `detected`, calls `add(detected, resolvedRoot)`.
- Calls `[...new Set(explicit ?? (byLang.size ? byLang.keys() : ["vibelang" as TargetLang]))].so…` (as `targets`).
- **`dirsFor(lang)`** — Returns the result of `[...(byLang.get(lang) ?? [resolvedRoot])].sort()`.

*Source: [toolchain.ts:476–500](../../../../packages/vibestack/src/toolchain.ts#L476-L500)*

### `fingerprintTargetCached(lang, ownerDir, backend, root)`

*Takes `lang: TargetLang`, `ownerDir: string`, `backend: TargetBackend`, `root: string`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `stampEntries` as `[]`.
- Computes `watchedFiles` as `[]`.
- Computes `extraDirs` as `lang === "python" ? [ownerDir, root].map((dir) => path.join(dir, ".venv", process.p…`.
- If `lang` is "rust" or `lang` is "solana", calls `extraDirs.push(path.join(process.env.CARGO_HOME ?? path.join(os.homedir(), ".cargo"), "…`.
- **For const binName of TARGET_TOOL_BINS[lang] ?? []:**
  - **For const dir of extraDirs:**
    - Calls `path.join(dir, process.platform === "win32" ? `${binName}.exe` : binName)` (as `local`).
    - Calls `stampEntries.push([local, fileStamp(local)])`.
  - Calls `onPath(binName)` (as `found`).
  - **If** `found` is missing or false:
    - Calls `stampEntries.push([`bin:${binName}`, ""])`.
    - Reads `continue;`.
  - Computes `real` as `""`.
  - Tries to updates `real = fs.realpathSync(found)`; if that fails, handles it with ``.
  - Calls `stampEntries.push([`bin:${binName}`, `${found}|${fileStamp(found, false)}|${real}|${rea…`.
  - If `real` and `watchedFiles.length` is below `8`, calls `watchedFiles.push(real)`.
- **If** `lang` is "rust" or `lang` is "solana":
  - **For const file of rustSettingsFiles(ownerDir, true):**
    - Calls `stampEntries.push([file, fileStamp(file)])`.
- Computes `manifestNames` as `new Set<string>([ ...backend.manifestFiles, ...backend.lockFiles, ...(TARGET_EXTRA_…`.
- **For const name of [...manifestNames].sort():**
  - Calls `path.join(ownerDir, name)` (as `file`).
  - Calls `fileStamp(file)` (as `s`).
  - Calls `stampEntries.push([`manifest:${name}`, s])`.
  - If `s` and `watchedFiles.length` is below `8`, calls `watchedFiles.push(file)`.
- Calls `createHash("sha256") .update(JSON.stringify([lang, ownerDir, targetEnvironment(lang), s…` (as `stampDigest`).
- Calls `lasting(`target-toolchain ${lang} ${ownerDir}`, watchedFiles, stampDigest)` (as `{ value, keep }`).
- **If** `value` is present:
  - Tries to returns the result of `JSON.parse(value)`; if that fails, handles it with ``.
- Awaits `backend.fingerprint(ownerDir, root)` (as `fp`).
- Calls `keep(JSON.stringify(fp))`.
- Returns `fp`.

*Source: [toolchain.ts:502–556](../../../../packages/vibestack/src/toolchain.ts#L502-L556)*

### `runtimeToolchainFrom(full)`

*Takes `full: T`; returns `T`.*

Returns `{ ...full, dafny: null, z3: null }`.

*Source: [toolchain.ts:558–560](../../../../packages/vibestack/src/toolchain.ts#L558-L560)*

### `toolchainFingerprint(options?)`

*Takes `options: ToolchainFingerprintOptions`; asynchronously returns `Promise<{ targetToolchains?: Record<string, TargetFingerprint> | undefined; targetEnvironments?: string[] | undefined; platform: any; arch: any; node: { version: any; digest: stri…`.*

- Computes `includeFormal` as `options?.formal !== false`.
- Awaits `inferActiveTargets(options?.root, options?.targets)` (as `{ targets: activeTargets, resolvedRoot,…`).
- Calls `activeTargets.includes("vibelang")` (as `includeVibelang`).
- Calls `activeTargets .filter((lang) => lang !== "vibelang" && lang !== "ts" && lang !== "specs…` (as `extraTargets`).
- Computes `dafnyBin` as `includeFormal ? (findDafny() ?? null) : null`.
- Computes `installed` as `undefined`.
- Computes `solverAt` as `undefined`.
- Computes `computedSolver` as `false`.
- Runs `includeFormal ? resolveSolver((at) => { solverAt = at; }, (…` and `includeVibelang ? findVibelangBinary() : Promise.resolve(nu…` concurrently (as `[z3, compiler]`).
- Calls `fs.accessSync(process.execPath, fs.constants.X_OK)`.
- If `compiler`, calls `fs.accessSync(compiler, fs.constants.X_OK)`.
- If `z3`, calls `fs.accessSync(z3.path, fs.constants.X_OK)`.
- Computes `computedDafny` as `false`.
- Computes `dafny` as `includeFormal && dafnyBin ? await readDafnyIdentity((installed = readDafnyInstallat…`.
- Throws `InstallationChanged` if `includeFormal` and `((installed && (computedDafny || !installed.files) && (installed.files ? !installed.unchanged() : readDafnyInstallation().…`.
- Computes `targetToolchains` as `undefined`.
- **If** `extraTargets` is non-empty:
  - Runs `extraTargets.map(async (lang) => { const backend = await op…` concurrently (as `entries`).
  - Updates `targetToolchains = Object.fromEntries(entries.flat())`.
- Returns `{ platform: process.platform, arch: process.arch, node: { version: process.versions.node,…`.

*Source: [toolchain.ts:562–617](../../../../packages/vibestack/src/toolchain.ts#L562-L617)*
