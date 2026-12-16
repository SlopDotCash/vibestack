# toolchain.ts

*Source: [packages/vibestack/src/toolchain.ts](../../../../packages/vibestack/src/toolchain.ts) · TypeScript · rev `9746499d7d7f`*

## Types & Contracts

- **`Stamps`** *(type)* — Iterable<readonly [string, string]> · [toolchain.ts:12](../../../../packages/vibestack/src/toolchain.ts#L12)
- **`ParsedStamp`** *(type)* — readonly [file: string, empty: boolean, dev: bigint, ino: bigint, size: bigint, mtimeNs: bigint, ctimeNs: bigint, ownerMode: bigint] · [toolchain.ts:13](../../../../packages/vibestack/src/toolchain.ts#L13)
- **`GroupedStamps`** *(type)* — [dir: string, entries: [name: string, stamp: string][]][] · [toolchain.ts:14](../../../../packages/vibestack/src/toolchain.ts#L14)
- **`DafnyInstall`** *(interface)* — `launchers: string[]`, `assemblies: string`, `runtime: string[]`, `trees: Map<string, string[]>`, `files: string[]`, `stamps: Map<string, string>`, `at: string`, `unchanged: () => boolean` · [toolchain.ts:281–290](../../../../packages/vibestack/src/toolchain.ts#L281-L290)
- **`SolverUnavailable`** *(class)* — extends Error · [toolchain.ts:393](../../../../packages/vibestack/src/toolchain.ts#L393)
- **`ToolchainFingerprintOptions`** *(interface)* — `formal?: boolean`, `root?: string`, `targets?: readonly TargetLang[]`, `resolveTarget?: (lang: TargetLang) => Promise<TargetBackend | undefined> | TargetBacken…` · [toolchain.ts:450–458](../../../../packages/vibestack/src/toolchain.ts#L450-L458)

## Behavior

### `encodeStamps(entries)`

*Takes `entries` (`Stamps`); returns `GroupedStamps`.*

- Sets the by directory to whether `new Map<string, [string, string][]>()`.
- For each `[file, value]` in `entries`:
  - Calls `path.dirname(file)`.
  - Calls `path.basename(file)`.
  - Looks up the directory in the by directory.
  - When the list exists:
    - Appends `[name, value]` to the list.
  - Otherwise:
    - Saves the directory in the by directory.
- Returns `[...byDir.entries()]`.

*Source: [toolchain.ts:16–26](../../../../packages/vibestack/src/toolchain.ts#L16-L26)*

### `decodeStamps(value)`

*Takes `value`; returns `[string, string][] | undefined`.*

- Returns nothing (`undefined`) if `!Array.isArray(value)`.
- Sets the out to an empty list.
- Walks through each group in the value:
  - Returns nothing (`undefined`) if `!Array.isArray(group)` or its length is not 2 or `typeof group[0]` is not "string" or `!Array.isArray(group[1])`.
  - Sets `[dir, entries]` to the group.
  - Walks through each item in the entries:
    - Returns nothing (`undefined`) if `!Array.isArray(item)` or its length is not 2 or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
    - Appends `[path.join(dir, item[0]), item[1]]` to the out.
- Returns the out.

*Source: [toolchain.ts:28–40](../../../../packages/vibestack/src/toolchain.ts#L28-L40)*

### `fileStamp(file, follow?)`

*Takes `file` (`string`) and optional `follow` (`boolean`); returns `string`.*

- Tries the following:
  - Calls `(follow ? fs.statSync : fs.lstatSync)(file, { bigint: true, throwIfNoEntry: false })`.
  - Returns stat ? formatStamp(stat) : ".
  On failure:
    - Returns "".

*Source: [toolchain.ts:42–49](../../../../packages/vibestack/src/toolchain.ts#L42-L49)*

### `parseStamps(entries)`

*Takes `entries` (`Stamps`); returns `ParsedStamp[]`.*

- Sets the out to an empty list.
- For each `[file, expected]` in `entries`:
  - When the expected is missing:
    - Appends `[file, true, 0n, 0n, 0n, 0n, 0n, 0n]` to the out.
    - Skips to the next iteration.
  - Calls `expected.split(":")`.
  - When the parts' length is not 6:
    - Appends `[file, false, -1n, -1n, -1n, -1n, -1n, -1n]` to the out.
    - Skips to the next iteration.
  - Tries to appends `[file, false, BigInt(parts[0]), BigInt(parts[1]), BigInt(pa…` to the out; if that fails, appends `[file, false, -1n, -1n, -1n, -1n, -1n, -1n]` to the out.
- Returns the out.

*Source: [toolchain.ts:51–70](../../../../packages/vibestack/src/toolchain.ts#L51-L70)*

### `sameParsed(entries, follow)`

*Takes `entries` (`readonly ParsedStamp[]`) and `follow` (`boolean`); returns `boolean`.*

- Sets the stat function to the filesystem's stat sync when the follow exists, otherwise the filesystem's lstat sync.
- Calls `isRestoredCiCache()`.
- For let i = 0; i < entries.length; i++:
  - Sets `[file, empty, dev, ino, size, mtimeNs, …` to the entry for the i in entries.
  - Sets the stat to nothing (`undefined`).
  - Tries to updates the stat to `statFn(file, { bigint: true, throwIfNoEntry: false })`; if that fails, updates the stat to nothing (`undefined`).
  - When the empty exists:
    - Returns false if the stat is present.
  - Otherwise:
    - When the stat is missing or `(stat.mode & 0o700n)` is not the owner mode:
      - Returns false.
    - Otherwise:
      - When the stat's dev is the dev and the stat's ino is the ino:
        - Returns false if the stat's size is not the size or the stat's mtime ns is not the mtime ns or the stat's ctime ns is not the ctime ns.
      - Otherwise:
        - When the allow restored is missing:
          - Returns false.
        - Otherwise:
          - Returns false if the stat's size is not the size.
          - When the stat's mtime ns is not the mtime ns:
            - Sets the sec match to whether `(stat.mtimeNs % 1_000_000_000n === 0n && stat.mtimeNs === (mtimeNs / 1_000_000_000n…`.
            - Returns false if the sec match is missing.
- Returns true.

*Source: [toolchain.ts:72–95](../../../../packages/vibestack/src/toolchain.ts#L72-L95)*

### `sameFiles(files, links)`

*Takes `files` (`Stamps`) and `links` (`Stamps`); returns `boolean`.*

Returns whether `sameParsed(parseStamps(files), true)` and `sameParsed(parseStamps(links), false)`.

*Source: [toolchain.ts:97](../../../../packages/vibestack/src/toolchain.ts#L97)*

### `cacheCredentials(env, args, declared, credentials)`

`credentials` is turbo-cache.json: a box's copy holds a `boxToken` in place of the machine's `writeToken`.

*Takes `env` (`NodeJS.ProcessEnv`), `args` (`string[]`), `declared` (`string | undefined`), and `credentials` (`{ apiUrl: string; writeToken?: string; boxToken?: string }`); returns `NodeJS.ProcessEnv`.*

- Sets the token to `credentials.writeToken ?? credentials.boxToken`.
- Calls `args.slice(0, args.includes("--") ? args.indexOf("--") : args.length)`.
- Sets the supplied to `(name: string) => options.some((arg) => arg === name || arg.startsWith(`${name}=`))`.
- Sets the endpoint to `env.TURBO_API ?? declared`.
- For each `[index, arg]` in `options.entries()`:
  - When the argument is "--api":
    - Updates the endpoint to the next entry in the options.
  - Otherwise:
    - If the argument starts with "--api=", updates the endpoint to `arg.slice("--api=".length)`.
- Returns whether `{ ...env, ...token !== undefined && env.TURBO_TOKEN === undefined && !supplied("--token")…`.

*Source: [toolchain.ts:100–111](../../../../packages/vibestack/src/toolchain.ts#L100-L111)*

### `packageVersion(dep)`

*Takes `dep` (`string`); returns `string`.*

- Looks up the dep in the package versions.
- When the known exists:
  - Tries to returns the known's version if `stamp([known.file])` is the known's stamp; if that fails, handles it with ``.
- For let dir = import.meta.dirname; dir !== path.dirname(dir); dir = path.dirname(dir):
  - Calls `path.join(dir, "node_modules", dep, "package.json")`.
  - When `fs.existsSync(file)`:
    - Sets the version to ``${dep}@${JSON.parse(fs.readFileSync(file, "utf8")).version}``.
    - Saves the dep in the package versions.
    - Returns the version.
- Returns the dep.

*Source: [toolchain.ts:114–130](../../../../packages/vibestack/src/toolchain.ts#L114-L130)*

### `parsedFromStat(file, stat)`

*Takes `file` (`string`) and `stat` (`fs.BigIntStats | undefined`); returns `ParsedStamp`.*

Returns `stat ? [file, false, stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs, stat.mode…`.

*Source: [toolchain.ts:132–136](../../../../packages/vibestack/src/toolchain.ts#L132-L136)*

### `recordStat(file, follow, target)`

*Takes `file` (`string`), `follow` (`boolean`), and `target` (`Map<string, ParsedStamp>`); returns `string`.*

- Sets the stat to nothing (`undefined`).
- Tries to updates the stat to `(follow ? fs.statSync : fs.lstatSync)(file, { bigint: true,…`; if that fails, updates the stat to nothing (`undefined`).
- Saves the file in the target.
- Returns stat ? formatStamp(stat) : ".

*Source: [toolchain.ts:138–143](../../../../packages/vibestack/src/toolchain.ts#L138-L143)*

### `treeFiles(directory, layout?, layoutHash?)`

*Takes `directory` (`string`), optional `layout` (`Map<string, ParsedStamp>`), and optional `layoutHash` (`ReturnType<typeof createHash>`); returns `string[]`.*

- Sets the add layout to `(file: string, stat: fs.BigIntStats | undefined) => { if (!layout || layout.has(fil…`.
- Calls `fs.realpathSync(directory)`.
- When the layout exists:
  - Calls `addLayout(directory, fs.lstatSync(directory, { bigint: true, throwIfNoEntry: false }))`.
  - If the root real is not the directory, calls `addLayout(rootReal, fs.lstatSync(rootReal, { bigint: true, throwIfNoEntry: false }))`.
- Sets the files to an empty list.
- Sets the walk to `(dir: string, ancestors: Set<string>) => { for (const entry of fs.readdirSync(dir, …`.
- Calls `walk(directory, new Set([rootReal]))`.
- Delegates to `files.sort()`.

*Source: [toolchain.ts:145–194](../../../../packages/vibestack/src/toolchain.ts#L145-L194)*

### `portableStampPart(raw)`

*Takes `raw` (`string`); returns `string`.*

- Calls `raw.split(":")`.
- Returns the raw if the parts' length is not 6.
- Tries to returns ``${parts[2]}:${BigInt(parts[3]) / 1_000_000_000n}:${parts[5]}``; if that fails, returns the raw.

*Source: [toolchain.ts:196–204](../../../../packages/vibestack/src/toolchain.ts#L196-L204)*

### `aggregateRestorableStamp(anchor, items)`

*Takes `anchor` (`string`) and `items` (`readonly [string, string][]`); returns `string`.*

- Calls `createHash("sha256")`.
- Calls `createHash("sha256")`.
- For each `[name, raw]` in `items`:
  - Calls `exactHash.update(`${name}\0${raw}\0`)`.
  - Calls `portableHash.update(`${name}\0${portableStampPart(raw)}\0`)`.
- Calls `fs.statSync(anchor, { bigint: true, throwIfNoEntry: false })`.
- Sets the dev to the anchor stat's dev when the anchor stat exists, otherwise `0n`.
- Sets the ino to the anchor stat's ino when the anchor stat exists, otherwise `0n`.
- Returns ``${dev}:${ino}:${portableHash.digest("hex")}:0:${exactHash.digest("hex")}``.

*Source: [toolchain.ts:206–217](../../../../packages/vibestack/src/toolchain.ts#L206-L217)*

### `treeDigest(directory, files?, stamps?, onCompute?)`

*Takes `directory` (`string`), optional `files` (`string[]`), optional `stamps` (`ReadonlyMap<string, string>`), and optional `onCompute` (`() => void`); returns `string`.*

- Calls `aggregateRestorableStamp(directory, files.map((file): [string, string] => { const full …`.
- Calls `lasting(`tree-digest ${directory}`, [directory], combined)`.
- Returns the value if the value is present.
- Calls `onCompute?.()`.
- Calls `createHash("sha256")`.
- Walks through each file in the files:
  - Calls `path.join(directory, file)`.
  - Calls `contentHash.update(`${file}\0${createHash("sha256").update(fs.readFileSync(full)).diges…`.
- Delegates to `keep(contentHash.digest("hex"))`.

*Source: [toolchain.ts:219–233](../../../../packages/vibestack/src/toolchain.ts#L219-L233)*

### `readShebangHead(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Calls `fs.openSync(file, "r")`.
- Runs with guaranteed cleanup:
  - Calls `Buffer.allocUnsafe(2)`.
  - Returns nothing (`undefined`) if `fs.readSync(fd, magic, 0, 2, 0)` is below 2 or the first item in the magic is not `0x23` or `magic[1]` is not `0x21`.
  - Calls `Buffer.allocUnsafe(4094)`.
  - Calls `fs.readSync(fd, chunk, 0, chunk.byteLength, 2)`.
  - Returns ``#!${chunk.subarray(0, read).toString("utf8")}`` if the read is below the chunk's byte length.
  Always afterwards: calls `fs.closeSync(fd)`.
- Delegates to `fs.readFileSync(file, "utf8")`.

*Source: [toolchain.ts:235–247](../../../../packages/vibestack/src/toolchain.ts#L235-L247)*

### `followLauncherChain(real, selectedFiles)`

*Takes `real` (`string`) and `selectedFiles` (`string[]`); returns `string[]`.*

- Sets the launchers to `[real]`.
- For ; ; :
  - Calls `readShebangHead(launchers[launchers.length - 1])`.
  - Calls `head?.match(/\bexec\s+(?:"([^"\n]*[\\/]dotnet(?:\.exe)?)"|'([^'\n]*[\\/]dotnet(?:\.exe)…`.
  - Sets the next to `match?.[1] ?? match?.[2] ?? match?.[3]`.
  - If the next is missing, exits the loop.
  - Appends the next to the selected files.
  - Appends `fs.realpathSync(next)` to the launchers.
  - Calls `fs.accessSync(launchers[launchers.length - 1], fs.constants.X_OK)`.
  - Throws an error ("Dafny's runtime launcher chain does not terminate") if the launchers' length exceeds 5.
- Returns the launchers.

*Source: [toolchain.ts:249–262](../../../../packages/vibestack/src/toolchain.ts#L249-L262)*

### `dafnyInstallation(knownLauncher?)`

*Takes optional `knownLauncher` (`string | undefined`); returns `{ launcher: string; launchers: string[]; assemblies: any; runtime: any[]; selectedFiles: any[]; }`.*

- Sets the launcher to the known launcher.
- Throws an error if the launcher is missing.
- Calls `fs.realpathSync(launcher)`.
- Sets the locations to `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
- Sets the selected files to `[launcher, ...locations.map((dir) => path.join(dir, "Dafny.dll"))]`.
- Finds the entry in the locations where `fs.existsSync(path.join(dir, "Dafny.dll"))`.
- Throws an error if the assemblies is missing.
- Calls `followLauncherChain(real, selectedFiles)`.
- Calls `["host", "shared"].map((dir) => path.join(path.dirname(launchers[launchers.length - 1])…`.
- Appends `...runtimeDirs` to the selected files.
- Calls `runtimeDirs.filter((dir) => fs.existsSync(dir))`.
- Throws an error if the runtime's length is missing and `!fs.existsSync(path.join(assemblies, "System.Private.CoreLib.dll"))`.
- Returns `launcher`, `launchers`, `assemblies`, `runtime`, and `selectedFiles`.

*Source: [toolchain.ts:264–279](../../../../packages/vibestack/src/toolchain.ts#L264-L279)*

### `dafnySaid(version, stopped?, out?)`

*Takes `version` (`string | undefined`), optional `stopped` (`string`), and optional `out` (`string`); returns `{ version: string | undefined; problem: string | undefined; }`.*

Sets the problem to whether `!version ? `Dafny could not be run (${out.trim().split("\n")[0] || "it printed no v…`, then returns whether `{ version, problem: stopped ?? (problem && `${problem}: ${NEEDS_DAFNY}`) }`.

*Source: [toolchain.ts:292–296](../../../../packages/vibestack/src/toolchain.ts#L292-L296)*

### `readDafnyInstallation()`

*Returns `DafnyInstall | { at: string; files?: undefined; }`.*

- Tries the following:
  - Calls `dafnyInstallation()`.
  - Sets the layout to whether `new Map<string, ParsedStamp>()`.
  - Calls `createHash("sha256")`.
  - Walks through each file in the selected files:
    - If the layout does not contain the file, calls `atHash.update(`${file}\0${recordStat(file, false, layout)}\0`)`.
    - For let dir = path.dirname(file); dir !== path.dirname(dir); dir = path.dirname(dir):
      - When `!(layout.has(dir))`:
        - Calls `fs.lstatSync(dir, { bigint: true, throwIfNoEntry: false })`.
        - When `stat?.isSymbolicLink()`:
          - Saves the directory in the layout.
          - Calls `atHash.update(`${dir}\0${formatStamp(stat)}\0`)`.
  - Sets the trees to `new Map<string, string[]>([assemblies, ...runtime].map((dir) => [dir, treeFiles(dir…`.
  - Sets the files to `[...launchers, ...[...trees.entries()].flatMap(([dir, entries]) => entries.map((f) …`.
  - Sets the stamps to whether `new Map<string, string>()`.
  - Sets the parsed stamps to an empty list.
  - Tries the following:
    - Walks through each file in the files:
      - Calls `fs.statSync(file, { bigint: true })`.
      - Calls `formatStamp(stat)`.
      - Saves the file in the stamps.
      - Appends `parsedFromStat(file, stat)` to the parsed stamps.
      - Calls `atHash.update(`${file}\0${formatted}\0`)`.
    - Sets the parsed layout to `[...layout.values()]`.
    - **`unchanged()`** — Returns whether `findDafny()` is the launcher and `sameParsed(parsedStamps, true)` and `sameParsed(parsedLayout, fa…`.
    If `error (e)` occurs:
      - Returns `{ at: (e as Error).message }`.
  On failure:
    - Returns `{ at: "" }`.

*Source: [toolchain.ts:298–335](../../../../packages/vibestack/src/toolchain.ts#L298-L335)*

### `queryDafnyVersion(executable, installed, onCompute?)`

*Takes `executable` (`string`), `installed` (`ReturnType<typeof lasting> | undefined`), and optional `onCompute` (`() => void`); asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- If `installed?.value`, delegates to `dafnySaid(installed.value)`.
- Calls `onCompute?.()`.
- Awaits `exec(executable, ["--version"], process.cwd())`.
- Sets the version to `r.stdout.match(/\d+\.\d+\.\d+/)?.[0]` when the r's status is 0, otherwise nothing (`undefined`).
- If the version exists and the r's stopped is missing, calls `installed?.keep(version)`.
- Delegates to `dafnySaid(version, r.stopped, `${r.stdout}${r.stderr}`)`.

*Source: [toolchain.ts:337–344](../../../../packages/vibestack/src/toolchain.ts#L337-L344)*

### `readDafnyVersion(inst, onCompute?)`

*Takes `inst` (`DafnyInstall | undefined`) and optional `onCompute` (`() => void`); asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- Tries the following:
  - Sets the installed to nothing (`undefined`).
  - When the inst exists:
    - Calls `aggregateRestorableStamp(inst.files[0], inst.files.map((f): [string, string] => [f, ins…`.
    - Updates the installed to `lasting(`dafny --version ${inst.files[0]}`, [inst.files[0]]…`.
  - Delegates to `queryDafnyVersion(inst?.launchers[0] ?? findDafny() ?? "dafny", installed, onCompute)`.
  If `error (e)` occurs:
    - Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

*Source: [toolchain.ts:346–357](../../../../packages/vibestack/src/toolchain.ts#L346-L357)*

### `readDafnyVersionFast()`

*Asynchronously returns `Promise<{ version?: string; problem?: string; }>`.*

- Tries the following:
  - Calls `findDafny()`.
  - If the launcher is missing, delegates to `dafnySaid(undefined, undefined, "not found on PATH")`.
  - Calls `fs.realpathSync(launcher)`.
  - Sets the locations to `[path.dirname(real), path.resolve(path.dirname(real), "../libexec")]`.
  - Finds the entry in `locations.map((dir) => path.join(dir, "Dafny.dll"))` where `fs.existsSync(file)`.
  - Sets the watched to `[launcher, real, dll]` when the dll exists, otherwise `[launcher, real]`.
  - Calls `followLauncherChain(real, watched)`.
  - Walks through each target in `chain.slice(1)`:
    - Appends the target to the watched.
  - When the dll exists and the chain's length is 1:
    - Calls `onPath("dotnet")`.
    - When the dotnet exists:
      - Appends the dotnet to the watched.
      - Tries to appends `fs.realpathSync(dotnet)` to the watched; if that fails, handles it with ``.
  - Calls `lasting(`dafny --version-fast ${real}`, [real], stamp(watched))`.
  - Delegates to `queryDafnyVersion(real, installed)`.
  If `error (e)` occurs:
    - Returns `{ problem: `Dafny could not be run (${(e as Error).message}): ${NEEDS_DAFNY}` }`.

*Source: [toolchain.ts:359–381](../../../../packages/vibestack/src/toolchain.ts#L359-L381)*

### `readDafnyIdentity(inst, onCompute?)`

*Takes `inst` (`DafnyInstall | undefined`) and optional `onCompute` (`() => void`); asynchronously returns `Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`.*

Sets `{ launchers, assemblies, runtime }` to `inst ?? dafnyInstallation()`, then returns `{ version: (await readDafnyVersion(inst, onCompute)).version, launchers: launchers.map((f…`.

*Source: [toolchain.ts:383–391](../../../../packages/vibestack/src/toolchain.ts#L383-L391)*

### `solverCandidates(knownDafny?)`

The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`).

*Takes optional `knownDafny` (`string | null`); returns `string[]`.*

- Sets the dafny to `findDafny()` when the known dafny is missing, otherwise `knownDafny ?? undefined`.
- Calls `onPath("z3")`.
- Returns `fromPath ? [fromPath] : []` if the dafny is missing.
- Sets the real to nothing (`undefined`).
- Tries to updates the real to `fs.realpathSync(dafny)`; if that fails, returns `fromPath ? [fromPath] : []`.
- Sets the preferred to 0 when `(name: string) => name.includes("4.12.1")`, otherwise `name.includes("4.8.5") ? 1 : 2`.
- Calls `[path.dirname(real), path.join(path.dirname(real), "..", "libexec")].map((dir) => path.…`.
- Calls `path.join(path.dirname(dafny), process.platform === "win32" ? "z3.exe" : "z3")`.
- Calls `(() => { if (!fs.statSync(beside, { throwIfNoEntry: false })?.isFile()) return false; i…`.
- Returns `[...bundled, ...(besideOk ? [beside] : []), ...fromPath ? [fromPath] : []]`.

*Source: [toolchain.ts:401–418](../../../../packages/vibestack/src/toolchain.ts#L401-L418)*

### `solverStamp(candidates)`

*Takes `candidates` (`string[]`); returns `string`.*

Delegates to `JSON.stringify(candidates.map((file) => [file, fileStamp(file), fileStamp(file, false)]…`.

*Source: [toolchain.ts:420](../../../../packages/vibestack/src/toolchain.ts#L420)*

### `resolveSolver(onCandidates?, onCompute?, knownDafny?)`

The solver a proof runs: the first of `solverCandidates`, by where it is alone. One that cannot say its version, as a busy machine can make it, stops the proof stage for this check rather than proving with the next one under another identity.

*Takes optional `onCandidates` (`(stampText: string) => void`), optional `onCompute` (`() => void`), and optional `knownDafny` (`string | null`); asynchronously returns `Promise<{ path: string; version: string; }>`.*

- Calls `solverCandidates(knownDafny)` (The solvers a proof may run, in a fixed order: those bundled with the Dafny in use, which is the managed one of `vibestack doctor --install-dafny` once installed (run.ts, `findDafny`), the one Dafny 4.11 is tested with first; then the one installed beside Dafny's launcher, as a package manager installs Dafny's solver with it; and last the one the PATH finds. The first is taken, and its version and bytes are part of every proof's key (cache.ts, `verifierIdentity`).).
- Calls `onCandidates?.(solverStamp(candidates))`.
- Sets `[chosen]` to the candidates.
- Throws `SolverUnavailable` if the chosen is missing.
- Calls `fs.realpathSync(chosen)`.
- Calls `lasting(`z3 --version ${chosen}`, [chosen, real])`.
- Returns `{ path: real, version: value }` if the value exists.
- Calls `onCompute?.()`.
- Awaits `exec(chosen, ["--version"], path.dirname(chosen)).catch((error: Error) => ({ status: -1…`.
- Sets the version to whether the result's status is 0 and the result's stopped is missing and `result.stdout.match(/Z3 version (\d+\.\d+…`.
- Throws `SolverUnavailable` if the version is missing.
- Returns `{ path: real, version: keep(version) }`.

*Source: [toolchain.ts:426–439](../../../../packages/vibestack/src/toolchain.ts#L426-L439)*

### `findVibelangBinary()`

*Asynchronously returns `Promise<string | null>`.*

- Tries the following:
  - Awaits `import("vibelang/binary")`.
  - Delegates to `findBinary()`.
  On failure:
    - Returns nothing (`null`).

*Source: [toolchain.ts:441–448](../../../../packages/vibestack/src/toolchain.ts#L441-L448)*

### `inferActiveTargets(root, explicit?)`

*Takes `root` (`string | undefined`) and optional `explicit` (`readonly TargetLang[]`); asynchronously returns `Promise<{ targets: TargetLang[]; resolvedRoot: any; dirsFor: (lang: TargetLang) => any[]; }>`.*

- Sets the resolved root to `path.resolve(root)` when the root exists, otherwise `process.cwd()`.
- Sets the by language to whether `new Map<TargetLang, Set<string>>()`.
- Sets the add to `(lang: TargetLang, dir: string) => { const dirs = byLang.get(lang) ?? new Set<strin…`.
- When the root exists:
  - Calls `loadConfig(resolvedRoot)`.
  - Sets the dirs to `new Set(Object.values(config.spec.owners))`.
  - When `fs.existsSync(path.join(resolvedRoot, config.spec.dir))`:
    - Awaits `import("./util.ts")`.
    - Walks through each directory in `codeDirs(resolvedRoot)`:
      - Adds the directory to the dirs.
  - Adds "" to the dirs.
  - Walks through each config in `ownerConfigsFor(resolvedRoot, [...dirs]).values()`:
    - Walks through each language in its targets:
      - Calls `add(lang, path.join(resolvedRoot, cfg.dir))`.
  - Calls `detectOwnerLang(resolvedRoot)`.
  - If the detected exists, calls `add(detected, resolvedRoot)`.
- Calls `[...new Set(explicit ?? (byLang.size ? byLang.keys() : ["vibelang" as TargetLang]))].so…`.
- **`dirsFor(lang)`** — Delegates to `[...(byLang.get(lang) ?? [resolvedRoot])].sort()`.

*Source: [toolchain.ts:476–500](../../../../packages/vibestack/src/toolchain.ts#L476-L500)*

### `fingerprintTargetCached(lang, ownerDir, backend, root)`

*Takes `lang` (`TargetLang`), `ownerDir` (`string`), `backend` (`TargetBackend`), and `root` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the stamp entries to an empty list.
- Sets the watched files to an empty list.
- Sets the extra dirs to `lang === "python" ? [ownerDir, root].map((dir) => path.join(dir, ".venv", process.p…`.
- If the language is "rust" or the language is "solana", appends `path.join(process.env.CARGO_HOME ?? path.join(os.homedir(),…` to the extra dirs.
- Walks through each bin name in `TARGET_TOOL_BINS[lang] ?? []`:
  - Walks through each directory in the extra dirs:
    - Calls `path.join(dir, process.platform === "win32" ? `${binName}.exe` : binName)`.
    - Appends `[local, fileStamp(local)]` to the stamp entries.
  - Calls `onPath(binName)`.
  - When the found is missing:
    - Appends `[`bin:${binName}`, ""]` to the stamp entries.
    - Skips to the next iteration.
  - Sets the real to "".
  - Tries to updates the real to `fs.realpathSync(found)`; if that fails, handles it with ``.
  - Appends `[`bin:${binName}`, `${found}|${fileStamp(found, false)}|${r…` to the stamp entries.
  - If the real exists and the watched files' length is below 8, appends the real to the watched files.
- When the language is "rust" or the language is "solana":
  - Walks through each file in `rustSettingsFiles(ownerDir, true)`:
    - Appends `[file, fileStamp(file)]` to the stamp entries.
- Sets the manifest names to whether `new Set<string>([ ...backend.manifestFiles, ...backend.lockFiles, ...(TARGET_EXTRA_…`.
- Walks through each name in `[...manifestNames].sort()`:
  - Calls `path.join(ownerDir, name)`.
  - Calls `fileStamp(file)`.
  - Appends `[`manifest:${name}`, s]` to the stamp entries.
  - If the s exists and the watched files' length is below 8, appends the file to the watched files.
- Calls `createHash("sha256") .update(JSON.stringify([lang, ownerDir, targetEnvironment(lang), s…`.
- Calls `lasting(`target-toolchain ${lang} ${ownerDir}`, watchedFiles, stampDigest)`.
- When the value is present:
  - Tries to delegates to `JSON.parse(value)`; if that fails, handles it with ``.
- Awaits `backend.fingerprint(ownerDir, root)`.
- Calls `keep(JSON.stringify(fp))`.
- Returns the fp.

*Source: [toolchain.ts:502–556](../../../../packages/vibestack/src/toolchain.ts#L502-L556)*

### `runtimeToolchainFrom(full)`

*Takes `full` (`T`); returns `T`.*

Returns `{ ...full, dafny: null, z3: null }`.

*Source: [toolchain.ts:558–560](../../../../packages/vibestack/src/toolchain.ts#L558-L560)*

### `toolchainFingerprint(options?)`

*Takes optional `options` (`ToolchainFingerprintOptions`); asynchronously returns `Promise<{ targetToolchains?: Record<string, TargetFingerprint> | undefined; targetEnvironments?: string[] | undefined; platform: any; arch: any; node: { version: any; digest: stri…`.*

- Sets the include formal to whether the options' formal is not false.
- Awaits `inferActiveTargets(options?.root, options?.targets)`.
- Calls `activeTargets.includes("vibelang")`.
- Calls `activeTargets .filter((lang) => lang !== "vibelang" && lang !== "ts" && lang !== "specs…`.
- Sets the dafny bin to `(findDafny() ?? null)` when the include formal exists, otherwise nothing (`null`).
- Sets the installed to nothing (`undefined`).
- Sets the solver at to nothing (`undefined`).
- Sets the computed solver to false.
- Runs `includeFormal ? resolveSolver((at) => { solverAt = at; }, (…` and `includeVibelang ? findVibelangBinary() : Promise.resolve(nu…` concurrently.
- Calls `fs.accessSync(process.execPath, fs.constants.X_OK)`.
- If the compiler exists, calls `fs.accessSync(compiler, fs.constants.X_OK)`.
- If the z3 exists, calls `fs.accessSync(z3.path, fs.constants.X_OK)`.
- Sets the computed dafny to false.
- Sets the dafny to whether the include formal exists and `dafnyBin ? await readDafnyIdentity((installed = readDafnyInstallat…`.
- Throws `InstallationChanged` if the include formal exists and `((installed && (computedDafny || !installed.files) && (installed.files ? !installed.unchanged() : readDafnyInstallation().…`.
- Sets the target toolchains to nothing (`undefined`).
- When the extra targets is non-empty:
  - Runs `extraTargets.map(async (lang) => { const backend = await op…` concurrently.
  - Updates the target toolchains to `Object.fromEntries(entries.flat())`.
- Returns `{ platform: process.platform, arch: process.arch, node: { version: process.versions.node,…`.

*Source: [toolchain.ts:562–617](../../../../packages/vibestack/src/toolchain.ts#L562-L617)*
