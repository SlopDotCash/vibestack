# Module Specification: `shared.ts`

- **Source:** `packages/vibestack/src/targets/shared.ts` (TypeScript, rev `a801f550ec2c`)
- **Coverage:** 39 explained · 0 partial · 0 opaque (39 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PreparedTrace` | readonly `traceContent: string`, readonly `kept: Awaited<ReturnType<typeof entry>> \| undefined`, readonly `okSummary: string` | `shared.ts:L17-L21` |
| export type | `PreparedReplay` | { readonly immediate: StageOutcome } \| PreparedTrace | `shared.ts:L23` |
| export interface | `ReplayItem` | readonly `req: ReplayRequest`, readonly `resolve: (outcome: StageOutcome) => void` | `shared.ts:L25-L28` |
| export interface | `ParsedCargoRunCommand` | readonly `binName: string`, readonly `buildArgs: readonly string[]`, readonly `binArgs: readonly string[]`, readonly `release: boolean`, readonly `profile?: string`, readonly `target?: string`, readonly `targetDir?: string`, readonly `manifestPath?: string` | `shared.ts:L373-L382` |

## Behaviors

### `isFormatSkipped` (exported function)

- **Inputs:** `stages: ResolvedOwnerConfig["stages"]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `stages.format === "skip" || (stages as { readonly lint?: string }).lint === "skip"`.

<details>
<summary>Details & Provenance (`shared.ts:L13-L15`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/shared.ts:13-15` (offsets `518..694`, hash `69b9989738a9`)

</details>

### `missingReplayEvidence` (exported function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Returns `StageOutcome | undefined`

**Execution sequence:**
1. **If** `req.traces.every((trace) => trace.length) && req.traces.some((trace) => trace.s…`:
   1. Returns `undefined`.
2. Returns `{ ok: false, summary: `no Quint observations to replay for ${req.spec.name}`, detail: "Ch…`.

<details>
<summary>Details & Provenance (`shared.ts:L30-L38`, status: explained)</summary>

- Raw return type: `StageOutcome | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:30-38` (offsets `1075..1602`, hash `6a8596044130`)

</details>

### `runGroupedReplayBatch` (exported function)

- **Inputs:** `reqs: readonly ReplayRequest[]`, `prepare: (req: ReplayRequest) => Promise<{ readonly imme…`, `runGroup: (items: readonly ({ readonly req: ReplayRequest…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome[]>`

**Execution sequence:**
1. **If** `reqs.length === 0`:
   1. Returns `[]`.
2. Sets `outcomes` to `new Array<StageOutcome>(reqs.length)`.
3. Sets `pendingByGroup` to `new Map<string, { idx: number; req: ReplayRequest; prep: TPrep }[]>()`.
4. Stores as `prepared`: **Runs concurrently**: `reqs.map((req) => prepare(req))`
5. **Loops (for)** over `let i = 0; i < reqs.length; i += 1`:
   1. Sets `p` to `prepared[i]`.
   2. **If** `"immediate" in p`:
      1. Mutates state: outcomes[i] = p.immediate.
      **Otherwise:**
         1. Sets `req` to `reqs[i]`.
         2. Sets `key` to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}\0${Boolean(req.frozen…`.
         3. Sets `list` to `pendingByGroup.get(key) ?? []`.
         4. Calls `list.push({ idx: i, req, prep: p })`.
         5. Mutates state: Stores `key` → `list` in `pendingByGroup`.
6. **Runs concurrently**: `[...pendingByGroup.values()].map(async (group) => { const b…`
7. Returns `outcomes`.

<details>
<summary>Details & Provenance (`shared.ts:L40-L77`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome[]>`
- Source span: `packages/vibestack/src/targets/shared.ts:40-77` (offsets `1604..3189`, hash `1a317a6430b6`)

</details>

### `EXE_SUFFIX` (exported value)

- **Author intent (jsdoc):** What a program's file name ends in: `.exe` on Windows, nothing elsewhere.
- **Contract (declared/inferred):** Returns `"" | ".exe"`

**Execution sequence:**
1. Sets `EXE_SUFFIX` to `process.platform === "win32" ? ".exe" : ""`.

<details>
<summary>Details & Provenance (`shared.ts:L80`, status: explained)</summary>

- Raw return type: `"" | ".exe"`
- Source span: `packages/vibestack/src/targets/shared.ts:80-80` (offsets `3272..3341`, hash `aa6a13577ca0`)

</details>

### `findBinaryIn` (exported function)

- **Inputs:** `name: string`, `extraDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `fromPath`: Calls `onPath(name)`.
2. **If** `fromPath`:
   1. Returns `fromPath`.
3. **Loops (for-of)** over `const dir of extraDirs`:
   1. Stores as `candidate`: Calls `path.join(dir, name)`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      2. Returns `candidate`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`shared.ts:L91`).
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`shared.ts:L82-L95`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:82-95` (offsets `3343..3732`, hash `2ac6cf3a4ef2`)

</details>

### `collectOwnerFiles` (exported function)

- **Inputs:** `dir: string`, `skipDirs: ReadonlySet<string>`, `predicate: (name: string) => boolean`, `out: string[]`, `onSymlink?: (file: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `out`.
2. Stores as `entries`: Calls `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name…`.
3. **Loops (for-of)** over `const item of entries`:
   1. **If** `skipDirs.has(item.name)`:
      1. **[Opaque expression]** `continue;` (`shared.ts:L107`).
   2. Stores as `full`: Calls `path.join(dir, item.name)`.
   3. **If** `item.isDirectory()`:
      1. Calls `collectOwnerFiles(full, skipDirs, predicate, out, onSymlink)`.
      **Otherwise:**
         1. **If** `item.isSymbolicLink()`:
            1. Calls `onSymlink?.(full)`.
            **Otherwise:**
               1. **If** `item.isFile() && predicate(item.name)`:
                  1. Calls `out.push(full)`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`shared.ts:L97-L118`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/shared.ts:97-118` (offsets `3734..4464`, hash `e20b93af4bbd`)

</details>

### `computeOwnerFastStamps` (exported function)

- **Inputs:** `root: string`, `files: readonly string[]`, `clock?: { maxCtimeMs: number }`, `bins?: readonly { name: string; path: string | undefin…`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Sets `stamps` to `[]`.
2. **Loops (for-of)** over `const file of files`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true })`.
      2. Stores as `ctimeMs`: Calls `Number(stat.ctimeNs / 1_000_000n)`.
      3. **If** `clock && ctimeMs > clock.maxCtimeMs`:
         1. Mutates state: clock.maxCtimeMs = ctimeMs.
      4. Calls `stamps.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)])`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`shared.ts:L134`).
3. **Loops (for-of)** over `const bin of bins ?? []`:
   1. **If** `!bin.path`:
      1. **[Opaque expression]** `continue;` (`shared.ts:L138`).
   2. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(bin.path, { bigint: true })`.
      2. Calls `stamps.push([`bin:${bin.name}`, formatStamp(stat)])`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`shared.ts:L143`).
4. Returns `stamps`.

<details>
<summary>Details & Provenance (`shared.ts:L120-L147`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/shared.ts:120-147` (offsets `4466..5333`, hash `aaf655326f6a`)

</details>

### `computeOwnerFingerprint` (exported function)

- **Inputs:** `ownerDir: string`, `files: readonly string[]`, `tag: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!files.length`:
   1. Returns `undefined`.
2. Stores as `hash`: Calls `createHash("sha256")`.
3. Calls `hash.update(`${tag}\0${kind}\0${mode}\0`)`.
4. **Loops (for-of)** over `const file of files`:
   1. Stores as `rel`: Calls `path.relative(ownerDir, file).replaceAll(path.sep, "/")`.
   2. Calls `hash.update(rel)`.
   3. Calls `hash.update("\0")`.
   4. Calls `hash.update(fileDigest(file))`.
   5. Calls `hash.update("\0")`.
5. Returns result of: Calls `hash.digest("hex")`.

<details>
<summary>Details & Provenance (`shared.ts:L149-L167`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:149-167` (offsets `5335..5883`, hash `7f525ee20874`)

</details>

### `clearToolVersionCache` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `toolVersionCache.clear()`.
2. Calls `toolVersionInFlight.clear()`.

<details>
<summary>Details & Provenance (`shared.ts:L174-L177`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/shared.ts:174-177` (offsets `6089..6197`, hash `75be2908320c`)

</details>

### `binaryStatKey` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `real`: Calls `fs.realpathSync(file)`.
   2. Returns ``${real}|${formatStamp(fs.statSync(real, { bigint: true }))}``.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`shared.ts:L179-L186`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:179-186` (offsets `6199..6419`, hash `724c2cb3bf68`)

</details>

### `toolVersionCacheFile` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `dir` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: dir = fs.realpathSync(path.resolve(cwd)).
   **On failure** (`any exception`):
      1. Returns `undefined`.
3. Sets `markers` to `["vibestack.json", ".spec-cache", "Cargo.toml", "pyproject.toml", "foundry.toml", "…`.
4. **Loops (for)** over `let cur = dir; ; cur = path.dirname(cur)`:
   1. **If** `fs.existsSync(path.join(cur, "vibestack.json"))`:
      1. **Runs protected scope** with failure handling:
         1. Returns result of: Calls `path.join(cacheDirectory(cur), "tool-versions.json")`.
         **On failure** (`any exception`):
            1. Returns result of: Calls `path.join(cur, ".spec-cache", "tool-versions.json")`.
   2. **If** `markers.some((m) => fs.existsSync(path.join(cur, m)))`:
      1. Returns result of: Calls `path.join(cur, ".spec-cache", "tool-versions.json")`.
   3. Stores as `parent`: Calls `path.dirname(cur)`.
   4. **If** `parent === cur || fs.existsSync(path.join(cur, ".git"))`:
      1. **[Opaque expression]** `break;` (`shared.ts:L204`).
5. Returns result of: Calls `path.join(dir, ".spec-cache", "tool-versions.json")`.

<details>
<summary>Details & Provenance (`shared.ts:L188-L207`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:188-207` (offsets `6421..7304`, hash `1f8e33a932fb`)

</details>

### `readDiskToolVersions` (function)

- **Inputs:** `cacheFile: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(cacheFile, "utf8"))`.
   2. **If** `raw?.version === TOOL_VERSION_CACHE_VERSION && raw.entries && typeof raw.entrie…`:
      1. Returns `raw.entries`.
   **On failure** (`any exception`): handles via `undefined`.
2. Returns `{}`.

<details>
<summary>Details & Provenance (`shared.ts:L209-L217`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/targets/shared.ts:209-217` (offsets `7306..7716`, hash `5b679e2e1262`)

</details>

### `writeDiskToolVersion` (function)

- **Inputs:** `cacheFile: string`, `key: string`, `version: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `entries`: Calls `readDiskToolVersions(cacheFile)`.
   2. **If** `entries[key] === version`:
      1. Returns `void`.
   3. Stores as `keys`: Calls `Object.keys(entries)`.
   4. **If** `keys.length >= TOOL_VERSION_DISK_LIMIT`:
      1. **[Opaque expression]** `delete entries[keys[0]]` (`shared.ts:L225`).
   5. Mutates state: entries[key] = version.
   6. Calls `writeWhole(cacheFile, JSON.stringify({ version: TOOL_VERSION_CACHE_VERSION, entries }))`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`shared.ts:L219-L230`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/shared.ts:219-230` (offsets `7718..8205`, hash `fbf6f121b1e2`)

</details>

### `rustToolchainStamp` (function)

- **Inputs:** `cwd: string`, `command: string`, `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `rustup` to `process.env.RUSTUP_HOME || path.join(os.homedir(), ".rustup")`.
2. Sets `cargo` to `process.env.CARGO_HOME || path.join(os.homedir(), ".cargo")`.
3. Sets `subcommand` to `command === "cargo" && args[0] && !args[0].startsWith("-") ? args[0] : undefined`.
4. Sets `plugin` to `subcommand && findBinaryIn(`cargo-${subcommand}`, [path.join(cargo, "bin")])`.
5. Sets `stamps` to `[ rustup, cargo, process.env.RUSTUP_TOOLCHAIN, process.env.RUSTC, subcommand === "k…`.
6. Returns result of: Calls `JSON.stringify(stamps)`.

<details>
<summary>Details & Provenance (`shared.ts:L232-L243`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/shared.ts:232-243` (offsets `8207..8943`, hash `7601b41df0eb`)

</details>

### `buildToolProbeKey` (function)

- **Inputs:** `exe: string`, `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `{ memKey: string; diskKey?: string; }`

**Execution sequence:**
1. Stores as `exeStat`: Calls `binaryStatKey(exe)`.
2. Stores as `resolvedCwd`: Calls `path.resolve(cwd)`.
3. Stores as `argStamps`: Calls `args.map((arg) => { if (!arg || arg.startsWith("-")) return arg; const abs = path.isAbs…`.
4. Stores as `baseName`: Calls `path.basename(exe).replace(/\.exe$/i, "").toLowerCase()`.
5. Sets `context` to `/^(?:cargo(?:-.+)?|rustc|rustfmt|verus)$/.test(baseName) ? rustToolchainStamp(resol…`.
6. Stores as `memKey`: Calls `createHash("sha256").update(JSON.stringify([exe, exeStat, argStamps, context, resolvedC…`.
7. Returns `{ memKey, diskKey: exeStat ? memKey : undefined }`.

<details>
<summary>Details & Provenance (`shared.ts:L245-L262`, status: explained)</summary>

- Raw return type: `{ memKey: string; diskKey?: string; }`
- Source span: `packages/vibestack/src/targets/shared.ts:245-262` (offsets `8945..10040`, hash `90b9257a1001`)

</details>

### `probeToolVersion` (exported function)

- **Inputs:** `exe: string | undefined`, `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. **If** `!exe`:
   1. Returns `undefined`.
2. Stores as `{ memKey, diskKey }`: Calls `buildToolProbeKey(exe, args, cwd)`.
3. **If** `toolVersionCache.has(memKey)`:
   1. Returns result of: Calls `toolVersionCache.get(memKey)`.
4. Sets `cacheFile` to `diskKey ? toolVersionCacheFile(cwd) : undefined`.
5. **If** `cacheFile && diskKey`:
   1. Sets `persisted` to `readDiskToolVersions(cacheFile)[diskKey]`.
   2. **If** `typeof persisted === "string"`:
      1. Mutates state: Stores `memKey` → `persisted` in `toolVersionCache`.
      2. Returns `persisted`.
6. Stores as `pending`: Calls `toolVersionInFlight.get(memKey)`.
7. **If** `pending`:
   1. Returns `pending`.
8. Stores as `task`: Calls `(async () => { try { const r = await exec(exe, args, cwd); const version = r.status ===…`.
9. Mutates state: Stores `memKey` → `task` in `toolVersionInFlight`.
10. Returns `task`.

<details>
<summary>Details & Provenance (`shared.ts:L264-L299`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/shared.ts:264-299` (offsets `10042..11227`, hash `a710b140f33e`)

</details>

### `resolveCargoWorkspaceRoot` (exported function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `start`: Calls `path.resolve(cwd)`.
2. Sets `nearestManifest` to `undefined`.
3. **Loops (for)** over `let cur = start; ; cur = path.dirname(cur)`:
   1. Stores as `manifestPath`: Calls `path.join(cur, "Cargo.toml")`.
   2. **If** `fs.existsSync(manifestPath)`:
      1. Mutates state: nearestManifest ??= cur.
      2. **Runs protected scope** with failure handling:
         1. **If** `/^\s*\[workspace\]/m.test(fs.readFileSync(manifestPath, "utf8"))`:
            1. Returns `cur`.
         **On failure** (`any exception`): handles via `undefined`.
   3. Stores as `parent`: Calls `path.dirname(cur)`.
   4. **If** `parent === cur || fs.existsSync(path.join(cur, ".git"))`:
      1. **[Opaque expression]** `break;` (`shared.ts:L315`).
4. Returns `nearestManifest ?? start`.

<details>
<summary>Details & Provenance (`shared.ts:L303-L318`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/shared.ts:303-318` (offsets `11283..11893`, hash `d392a33fcc81`)

</details>

### `withCargoLock` (exported function)

- **Inputs:** `cwd: string`, `fn: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Sets `lockKey` to `process.env.CARGO_TARGET_DIR ? path.resolve(cwd, process.env.CARGO_TARGET_DIR) : re…`.
2. Sets `prior` to `cargoLocks.get(lockKey) ?? Promise.resolve()`.
3. Sets `release` to `undefined`.
4. Sets `current` to `new Promise<void>((resolve) => { release = resolve; })`.
5. Stores as `tail`: Calls `prior.then(() => current, () => current)`.
6. Mutates state: Stores `lockKey` → `tail` in `cargoLocks`.
7. Awaits `prior.catch(() => {})`.
8. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `fn()`.
   **Always afterwards (finally):**
      1. Calls `release()`.
      2. **If** `cargoLocks.get(lockKey) === tail`:
         1. Mutates state: Removes `lockKey` from `cargoLocks`.

<details>
<summary>Details & Provenance (`shared.ts:L320-L336`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/targets/shared.ts:320-336` (offsets `11895..12542`, hash `4a8d3859dcc1`)

</details>

### `isCargoNetworkFailure` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/failed to download|could not connect|network|failed to get `|spurious network|failed t…`.

<details>
<summary>Details & Provenance (`shared.ts:L338-L340`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/shared.ts:338-340` (offsets `12544..12762`, hash `32203f4f0c1a`)

</details>

### `withSccacheEnv` (function)

- **Inputs:** `env?: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `process.env.RUSTC_WRAPPER || env?.RUSTC_WRAPPER`:
   1. Returns `env`.
2. Stores as `sccache`: Calls `findBinaryIn("sccache", [path.join(os.homedir(), ".cargo", "bin")])`.
3. **If** `!sccache`:
   1. Returns `env`.
4. Returns `{ ...env, RUSTC_WRAPPER: sccache }`.

<details>
<summary>Details & Provenance (`shared.ts:L342-L347`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/shared.ts:342-347` (offsets `12764..13074`, hash `db4a966f255d`)

</details>

### `runCargoCommand` (exported function)

- **Inputs:** `args: string[]`, `cwd: string`, `env?: NodeJS.ProcessEnv`, `cancellation?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; output: string; }>`

**Execution sequence:**
1. Stores as `cargoExe`: Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])`.
2. **If** `!cargoExe`:
   1. Returns `{ ok: false, output: "cargo is not installed or not on PATH" }`.
3. Returns result of: Calls `withCargoLock(cwd, async () => { const mergedEnv = withSccacheEnv(env); const runEnv = …`.

<details>
<summary>Details & Provenance (`shared.ts:L349-L371`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; output: string; }>`
- Source span: `packages/vibestack/src/targets/shared.ts:349-371` (offsets `13076..14343`, hash `642d2645f71d`)

</details>

### `tokenizeSimpleCommand` (function)

- **Inputs:** `command: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `command.trim()`.
2. **If** `!trimmed || /[;&|<>()$`\r\n]/.test(trimmed)`:
   1. Returns `undefined`.
3. Sets `tokens` to `[]`.
4. Sets `cur` to `""`.
5. Sets `quote` to `undefined`.
6. **Loops (for)** over `let i = 0; i < trimmed.length; i++`:
   1. Sets `ch` to `trimmed[i]`.
   2. **If** `quote`:
      1. **If** `ch === quote`:
         1. Mutates state: quote = undefined.
         **Otherwise:**
            1. **If** `ch === "\\" && quote === '"' && i + 1 < trimmed.length`:
               1. Mutates state: cur += trimmed[++i].
               **Otherwise:**
                  1. Mutates state: cur += ch.
      **Otherwise:**
         1. **If** `ch === '"' || ch === "'"`:
            1. Mutates state: quote = ch.
            **Otherwise:**
               1. **If** `/\s/.test(ch)`:
                  1. **If** `cur`:
                     1. Calls `tokens.push(cur)`.
                     2. Mutates state: cur = "".
                  **Otherwise:**
                     1. Mutates state: cur += ch.
7. **If** `quote`:
   1. Returns `undefined`.
8. **If** `cur`:
   1. Calls `tokens.push(cur)`.
9. Returns `tokens`.

<details>
<summary>Details & Provenance (`shared.ts:L387-L410`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:387-410` (offsets `14940..15702`, hash `133b87552f8b`)

</details>

### `parseCargoRunCommand` (exported function)

- **Inputs:** `command: string`
- **Contract (declared/inferred):** Returns `ParsedCargoRunCommand | undefined`

**Execution sequence:**
1. Stores as `tokens`: Calls `tokenizeSimpleCommand(command)`.
2. **If** `!tokens || tokens.length < 3 || tokens[0] !== "cargo" || tokens[1] !== "run"`:
   1. Returns `undefined`.
3. Stores as `sep`: Calls `tokens.indexOf("--", 2)`.
4. Sets `cargoFlags` to `sep >= 0 ? tokens.slice(2, sep) : tokens.slice(2)`.
5. Sets `binArgs` to `sep >= 0 ? tokens.slice(sep + 1) : []`.
6. Sets `binName` to `undefined`.
7. Sets `release` to `false`.
8. Sets `profile` to `undefined`.
9. Sets `target` to `undefined`.
10. Sets `targetDir` to `undefined`.
11. Sets `manifestPath` to `undefined`.
12. Sets `buildArgs` to `[]`.
13. **Loops (for)** over `let i = 0; i < cargoFlags.length; i++`:
   1. Sets `tok` to `cargoFlags[i]`.
   2. **If** `CARGO_BOOL_FLAGS.has(tok)`:
      1. **If** `tok === "--release"`:
         1. Mutates state: release = true.
      2. **If** `tok !== "-q" && tok !== "--quiet"`:
         1. Calls `buildArgs.push(tok)`.
      3. **[Opaque expression]** `continue;` (`shared.ts:L432`).
   3. Stores as `eq`: Calls `tok.indexOf("=")`.
   4. Sets `flag` to `eq >= 0 ? tok.slice(0, eq) : tok`.
   5. **If** `!CARGO_VALUE_FLAGS.has(flag)`:
      1. Returns `undefined`.
   6. Sets `value` to `eq >= 0 ? tok.slice(eq + 1) : cargoFlags[++i]`.
   7. **If** `!value`:
      1. Returns `undefined`.
   8. **If** `flag === "--bin"`:
      1. Mutates state: binName = value.
      **Otherwise:**
         1. **If** `flag === "--profile"`:
            1. Mutates state: profile = value.
            **Otherwise:**
               1. **If** `flag === "--target"`:
                  1. Mutates state: target = value.
                  **Otherwise:**
                     1. **If** `flag === "--target-dir"`:
                        1. Mutates state: targetDir = value.
                        **Otherwise:**
                           1. **If** `flag === "--manifest-path"`:
                              1. Mutates state: manifestPath = value.
   9. Calls `buildArgs.push(flag, value)`.
14. **If** `!binName`:
   1. Returns `undefined`.
15. Returns `{ binName, buildArgs, binArgs, release, ...(profile ? { profile } : {}), ...(target ? { t…`.

<details>
<summary>Details & Provenance (`shared.ts:L412-L458`, status: explained)</summary>

- Raw return type: `ParsedCargoRunCommand | undefined`
- Source span: `packages/vibestack/src/targets/shared.ts:412-458` (offsets `15704..17412`, hash `eaedd4864123`)

</details>

### `resolveCargoTargetExecutable` (exported function)

- **Inputs:** `parsed: ParsedCargoRunCommand`, `cwd: string`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `baseDir` to `parsed.manifestPath ? path.dirname(path.resolve(cwd, parsed.manifestPath)) : cwd`.
2. Sets `targetDir` to `parsed.targetDir ? path.resolve(cwd, parsed.targetDir) : env.CARGO_TARGET_DIR ? pat…`.
3. Sets `profileDir` to `parsed.profile ?? (parsed.release ? "release" : "debug")`.
4. Returns `parsed.target ? path.join(targetDir, parsed.target, profileDir, `${parsed.binName}${EXE_S…`.

<details>
<summary>Details & Provenance (`shared.ts:L460-L475`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/shared.ts:460-475` (offsets `17414..18144`, hash `399568b1642a`)

</details>

### `shellQuoteArg` (function)

- **Inputs:** `arg: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `process.platform === "win32"`:
   1. Returns `/[\s"]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg`.
2. Returns `/[^A-Za-z0-9_@%+=:,./-]/.test(arg) ? `'${arg.replaceAll("'", "'\\''")}'` : arg`.

<details>
<summary>Details & Provenance (`shared.ts:L477-L482`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/shared.ts:477-482` (offsets `18146..18396`, hash `ad1b344a1f85`)

</details>

### `resolveDirectCargoCommand` (exported function)

- **Inputs:** `command: string`, `cwd: string`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseCargoRunCommand(command)`.
2. **If** `!parsed`:
   1. Returns `undefined`.
3. Stores as `cargoExe`: Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])`.
4. **If** `!cargoExe`:
   1. Returns `undefined`.
5. Sets `buildArgs` to `["build", "--message-format=json-render-diagnostics", ...parsed.buildArgs]`.
6. Stores as `built`: Awaits `withCargoLock(cwd, async () => { const first = await exec(cargoExe, buildArgs, cwd, env…`.
7. **If** `built.status !== 0 || built.stopped`:
   1. Returns `undefined`.
8. Sets `executable` to `undefined`.
9. **Loops (for-of)** over `const line of built.stdout.split(/\r?\n/)`:
   1. **If** `!line.startsWith("{")`:
      1. **[Opaque expression]** `continue;` (`shared.ts:L506`).
   2. **Runs protected scope** with failure handling:
      1. Stores as `msg`: Calls `JSON.parse(line)`.
      2. **If** `msg.reason === "compiler-artifact" && msg.target?.name === parsed.binName && ms…`:
         1. Mutates state: executable = msg.executable.
      **On failure** (`any exception`): handles via `undefined`.
10. Sets `candidate` to `executable ?? resolveCargoTargetExecutable(parsed, cwd, env)`.
11. **If** `!fs.existsSync(candidate)`:
   1. Returns `undefined`.
12. Returns result of: Calls `[shellQuoteArg(candidate), ...parsed.binArgs.map(shellQuoteArg)].join(" ")`.

<details>
<summary>Details & Provenance (`shared.ts:L484-L517`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/shared.ts:484-517` (offsets `18398..20093`, hash `9d47d814fb3d`)

</details>

### `finishVerifyOutcome` (exported function)

- **Inputs:** `ok: boolean`, `output: string`, `okSummary: string`, `failSummary: string`, `onSuccess?: () => void`
- **Contract (declared/inferred):** Returns `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`

**Execution sequence:**
1. **If** `ok`:
   1. Calls `onSuccess?.()`.
2. Returns `{ ok, summary: ok ? okSummary : failSummary, detail: ok ? "" : output, cacheable: ok, }`.

<details>
<summary>Details & Provenance (`shared.ts:L519-L533`, status: explained)</summary>

- Raw return type: `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`
- Source span: `packages/vibestack/src/targets/shared.ts:519-533` (offsets `20095..20487`, hash `2d9315affac4`)

</details>

### `runVerifyTool` (exported function)

- **Inputs:** `exe: string`, `args: string[]`, `cwd: string`, `okSummary: string`, `failSummary: string`, `cancellation?: AbortSignal`, `onSuccess?: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }>`

**Execution sequence:**
1. Stores as `r`: Awaits `exec(exe, args, cwd, process.env, undefined, cancellation)`.
2. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
3. Returns result of: Calls `finishVerifyOutcome(r.status === 0 && !r.stopped, out, okSummary, failSummary, onSucces…`.

<details>
<summary>Details & Provenance (`shared.ts:L535-L547`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }>`
- Source span: `packages/vibestack/src/targets/shared.ts:535-547` (offsets `20489..21021`, hash `3018877b5ea6`)

</details>
