# Module Specification: `installed.ts`

- **Source:** `packages/vibestack/src/installed.ts` (TypeScript, rev `bdc5245cd6aa`)
- **Coverage:** 43 explained · 1 partial · 0 opaque (44 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export class | `InstallationChanged` | extends Error | `installed.ts:L8-L10` |
| interface | `Known` | `files: string[]`, `stamp: string`, `value: string`, `at?: number` | `installed.ts:L21` |
| type | `Said` | Record<string, Known> | `installed.ts:L22` |
| export interface | `PinnedEvaluator` | readonly `manager: string`, readonly `version: string`, readonly `file: string` — *Intent: An evaluator a Quint that a project runs pins: the version its `binaryManager.js` names, and where it keeps that build.* | `installed.ts:L202` |
| interface | `ObservedManager` | `file: string`, `dev: bigint`, `ino: bigint`, `size: bigint`, `mtimeNs: bigint`, `ctimeNs: bigint`, `mode: bigint`, `digest: string` | `installed.ts:L222-L231` |
| export interface | `CheckMemo` | `evaluators: Map<string, Evaluator>`, `packageManagers: Map<string, { name: string; lock?: string }>`, `gitIgnored: Map<string, Set<string>>`, `gitRepoIgnored: Map<string, Map<string, string[]>>`, `testInputs: Map<string, string \| undefined>`, `pageInputs: Map<string, { fingerprint: string; runsTools: boolean } \| undefined>`, `dafnyPath?: { key: string; value: string \| undefined }` | `installed.ts:L271-L279` |
| export interface | `Evaluator` | `id: string`, `unchanged: () => boolean` | `installed.ts:L336` |

## Behaviors

### `LASTING` (exported value)

- **Author intent (jsdoc):** What was said of installed files, remembered across processes while each is unchanged: the same device, inode, size, and modification and change times, which a copy or an archive cannot set back. An unchanged toolchain is not read again.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `LASTING`: Calls `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack",…`.

<details>
<summary>Details & Provenance (`installed.ts:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/installed.ts:16-16` (offsets `657..786`, hash `450b3e6d8ccf`)

</details>

### `isKnown` (function)

- **Inputs:** `k: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof k === "object" && k !== null && "files" in k && Array.isArray(k.files) && k.files.…`.

<details>
<summary>Details & Provenance (`installed.ts:L23-L26`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/installed.ts:23-26` (offsets `1098..1462`, hash `0590203d1476`)

</details>

### `isLegacyBlottedKey` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `key.startsWith("package contents ")`.

<details>
<summary>Details & Provenance (`installed.ts:L27`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/installed.ts:27-27` (offsets `1463..1543`, hash `235a3d65dffe`)

</details>

### `readSaid` (function)

- **Inputs:** `inspect: boolean`
- **Contract (declared/inferred):** Returns `Said`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(LASTING, "utf8"))`.
   2. **If** `typeof parsed !== "object" || parsed === null`:
      1. Returns `{}`.
   3. Stores as `valid`: Calls `Object.entries(parsed).filter(([, k]) => isKnown(k))`.
   4. **If** `inspect && (valid.length > MAX_TOOLCHAIN_ENTRIES || valid.some(([key, k]) => is…`:
      1. Mutates state: needsCompact = true.
   5. Returns result of: Calls `Object.fromEntries(valid)`.
   **On failure** (`any exception`):
      1. Returns `{}`.

<details>
<summary>Details & Provenance (`installed.ts:L33-L46`, status: explained)</summary>

- Raw return type: `Said`
- Source span: `packages/vibestack/src/installed.ts:33-46` (offsets `1683..2260`, hash `9fb36891a2d5`)

</details>

### `pruneStaleLastingTemps` (function)

- **Inputs:** `now: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(LASTING)`.
2. Sets `prefix` to ``${path.basename(LASTING)}.``.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const name of fs.readdirSync(dir)`:
      1. **If** `!name.startsWith(prefix) || (!name.endsWith(".tmp") && !name.endsWith(".stale"))`:
         1. **[Opaque expression]** `continue;` (`installed.ts:L53`).
      2. Stores as `full`: Calls `path.join(dir, name)`.
      3. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      4. **If** `stat && now - stat.mtimeMs > STALE_TMP_MS`:
         1. Calls `fs.rmSync(full, { force: true })`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`installed.ts:L48-L59`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/installed.ts:48-59` (offsets `2298..2827`, hash `c8f9933b9f39`)

</details>

### `sleepBrief` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `"ok" | "not-equal" | "timed-out"`

**Execution sequence:**
1. Returns result of: Calls `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

<details>
<summary>Details & Provenance (`installed.ts:L60`, status: explained)</summary>

- Raw return type: `"ok" | "not-equal" | "timed-out"`
- Source span: `packages/vibestack/src/installed.ts:60-60` (offsets `2828..2928`, hash `85b1a2e0fe2d`)

</details>

### `acquireLastingLock` (function)

- **Contract (declared/inferred):** Returns `(() => void) | undefined`

**Execution sequence:**
1. Sets `lockFile` to ``${LASTING}.lock``.
2. **Loops (for-of)** over `const delay of [0, 5, 10, 20, 40, 60]`:
   1. **If** `delay > 0`:
      1. Calls `sleepBrief(delay)`.
   2. Stores as `held`: Calls `tryLock(lockFile)`.
   3. **If** `typeof held === "function"`:
      1. Returns `held`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`installed.ts:L61-L69`, status: explained)</summary>

- Raw return type: `(() => void) | undefined`
- Source span: `packages/vibestack/src/installed.ts:61-69` (offsets `2929..3225`, hash `8339f6bc40b6`)

</details>

### `keepSaid` (function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Object.keys(learned).length && !needsCompact`:
   1. Returns `true`.
2. Sets `release` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(path.dirname(LASTING), { recursive: true })`.
   2. Mutates state: release = acquireLastingLock().
   3. **If** `!release`:
      1. Returns `false`.
   4. Stores as `now`: Calls `Date.now()`.
   5. Stores as `merged`: Calls `Object.entries({ ...readSaid(), ...learned }) .filter(([key, k]) => !isLegacyBlottedKey…`.
   6. **If** `merged.length > PRUNE_EXISTENCE_THRESHOLD`:
      1. Mutates state: merged = merged.filter(([key, k]) => touched.has(key) || !k.files.le….
   7. Stores as `pinned`: Calls `merged.filter(([key]) => touched.has(key))`.
   8. Stores as `others`: Calls `merged.filter(([key]) => !touched.has(key)).sort(([, a], [, b]) => (b.at ?? 0) - (a.at …`.
   9. Sets `retained` to `[...pinned, ...others.slice(0, Math.max(0, MAX_TOOLCHAIN_ENTRIES - pinned.length))]`.
   10. Calls `writeWhole(LASTING, JSON.stringify(Object.fromEntries(retained)))`.
   11. Calls `pruneStaleLastingTemps(now)`.
   12. Mutates state: needsCompact = false.
   13. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.
   **Always afterwards (finally):**
      1. Calls `release?.()`.

<details>
<summary>Details & Provenance (`installed.ts:L70-L96`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/installed.ts:70-96` (offsets `3226..4462`, hash `ec2caf509e36`)

</details>

### `hookExit` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!exitHooked`:
   1. Mutates state: exitHooked = true.
   2. Calls `process.once("exit", keepSaid)`.

<details>
<summary>Details & Provenance (`installed.ts:L97`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/installed.ts:97-97` (offsets `4463..4562`, hash `33788ee1e40b`)

</details>

### `isRestoredCiCache` (exported function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true"`.

<details>
<summary>Details & Provenance (`installed.ts:L99-L101`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/installed.ts:99-101` (offsets `4564..4689`, hash `1a4a9c69da1b`)

</details>

### `stampsMatchRestored` (exported function)

- **Inputs:** `recorded: string`, `current: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `recorded === current`:
   1. Returns `true`.
2. **If** `!isRestoredCiCache()`:
   1. Returns `false`.
3. Stores as `recLines`: Calls `recorded.split(/[\n ]/)`.
4. Stores as `curLines`: Calls `current.split(/[\n ]/)`.
5. **If** `recLines.length !== curLines.length`:
   1. Returns `false`.
6. **Loops (for)** over `let i = 0; i < recLines.length; i++`:
   1. **If** `recLines[i] === curLines[i]`:
      1. **[Opaque expression]** `continue;` (`installed.ts:L110`).
   2. Stores as `r`: Calls `recLines[i].split(":")`.
   3. Stores as `c`: Calls `curLines[i].split(":")`.
   4. **If** `r.length !== 6 || c.length !== 6`:
      1. Returns `false`.
   5. **If** `r[0] === c[0] && r[1] === c[1]`:
      1. Returns `false`.
   6. **If** `r[2] !== c[2] || r[5] !== c[5]`:
      1. Returns `false`.
   7. **If** `r[3] !== c[3]`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `rm`: Calls `BigInt(r[3])`.
         2. Stores as `cm`: Calls `BigInt(c[3])`.
         3. Sets `secMatch` to `(cm % 1_000_000_000n === 0n && cm === (rm / 1_000_000_000n) * 1_000_000_000n) || (r…`.
         4. **If** `!secMatch`:
            1. Returns `false`.
         **On failure** (`any exception`):
            1. Returns `false`.
7. Returns `true`.

<details>
<summary>Details & Provenance (`installed.ts:L103-L129`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/installed.ts:103-129` (offsets `4691..5740`, hash `5c6fd86ca563`)

</details>

### `lasting` (exported function)

- **Inputs:** `key: string`, `files: string[]`, `now: string`
- **Contract (declared/inferred):** Returns `{ value: string | undefined; keep: (value: string) => string; }`

**Execution sequence:**
1. **If** `!said`:
   1. Mutates state: said = readSaid(true).
   2. **If** `needsCompact`:
      1. Calls `hookExit()`.
2. Sets `known` to `said[key]`.
3. Sets `exact` to `known?.stamp === now`.
4. Sets `restored` to `!exact && known !== undefined && stampsMatchRestored(known.stamp, now)`.
5. Sets `hit` to `exact || restored`.
6. **If** `hit`:
   1. Stores as `ts`: Calls `Date.now()`.
   2. **If** `restored`:
      1. Mutates state: known.stamp = now.
      2. Mutates state: learned[key] = known.
      3. Calls `hookExit()`.
      **Otherwise:**
         1. **If** `(known.at ?? 0) < ts - TOUCH_FLUSH_AGE_MS`:
            1. Mutates state: needsCompact = true.
            2. Calls `hookExit()`.
   3. Mutates state: known.at = ts.
   4. Calls `touched.add(key)`.
7. **Implements service methods:**
   **Method** `keep(value)`:
      1. Calls `hookExit()`.
      2. Calls `touched.add(key)`.
      3. Mutates state: said![key] = learned[key] = { files, stamp: now, value, at: Date.now() }.
      4. Returns `value`.

<details>
<summary>Details & Provenance (`installed.ts:L131-L162`, status: explained)</summary>

- Raw return type: `{ value: string | undefined; keep: (value: string) => string; }`
- Source span: `packages/vibestack/src/installed.ts:131-162` (offsets `5742..6613`, hash `815109b4ce41`)

</details>

### `lastingFile` (function)

- **Inputs:** `prefix: string`, `read: (bytes: Buffer) => string | undefined`
- **Contract (declared/inferred):** Returns `(file: string, knownStamp?: string) => string | undefined`

**Execution sequence:**
1. Sets `known` to `new Map<string, { at: string; value: string | undefined }>()`.
2. Sets `at` to `knownStamp ?? stamp([file])`.
3. Stores as `old`: Calls `known.get(file)`.
4. **If** `old?.at === at`:
   1. Returns `old.value`.
5. Stores as `{ value, keep }`: Calls `lasting(`${prefix} ${file}`, [file], at)`.
6. Sets `resolved` to `value ?? read(fs.readFileSync(file))`.
7. **If** `value === undefined && resolved !== undefined`:
   1. Calls `keep(resolved)`.
8. Mutates state: Stores `file` → `{ at, value: resolved }` in `known`.
9. Returns `resolved`.

<details>
<summary>Details & Provenance (`installed.ts:L164-L176`, status: explained)</summary>

- Raw return type: `(file: string, knownStamp?: string) => string | undefined`
- Source span: `packages/vibestack/src/installed.ts:164-176` (offsets `6615..7239`, hash `25c538e2a646`)

</details>

### `digestFile` (value)

- **Contract (declared/inferred):** Returns `(file: string, knownStamp?: string) => string | undefined`

**Execution sequence:**
1. Stores as `digestFile`: Calls `lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"))`.

<details>
<summary>Details & Provenance (`installed.ts:L178`, status: explained)</summary>

- Raw return type: `(file: string, knownStamp?: string) => string | undefined`
- Source span: `packages/vibestack/src/installed.ts:178-178` (offsets `7241..7343`, hash `0c5569ce3551`)

</details>

### `executableDigest` (exported function)

- **Author intent (jsdoc):** The executable's bytes, independent of the directory its installation lives in.
- **Inputs:** `file: string`, `knownStamp?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `digestFile(file, knownStamp)`.

<details>
<summary>Details & Provenance (`installed.ts:L181`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/installed.ts:181-181` (offsets `7432..7541`, hash `824ef59b9576`)

</details>

### `packageLocation` (exported function)

- **Inputs:** `name: string`, `from: string`, `exists: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let dir = from; ; dir = path.dirname(dir)`:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules", name)`.
   2. **If** `path.basename(dir) !== "node_modules" && exists(path.join(candidate, "package.j…`:
      1. Calls `exists(candidate)`.
      2. Returns result of: Calls `fs.realpathSync(candidate)`.
   3. **If** `dir === path.dirname(dir)`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`installed.ts:L183-L192`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/installed.ts:183-192` (offsets `7543..8015`, hash `9a1bee69699b`)

</details>

### `packageRoots` (exported function)

- **Inputs:** `exe: string`, `name: string`, `exists: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `readonly [string | undefined, string | undefined]`

**Execution sequence:**
1. Stores as `loaded`: Calls `packageLocation(name, import.meta.dirname, exists)`.
2. Returns `[packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded]`.

<details>
<summary>Details & Provenance (`installed.ts:L194-L197`, status: explained)</summary>

- Raw return type: `readonly [string | undefined, string | undefined]`
- Source span: `packages/vibestack/src/installed.ts:194-197` (offsets `8017..8296`, hash `77fa2edf6ddf`)

</details>

### `evaluatorVersion` (value)

- **Contract (declared/inferred):** Returns `(file: string, knownStamp?: string) => string | undefined`

**Execution sequence:**
1. Stores as `evaluatorVersion`: Calls `lastingFile("quint-eval-ver", (bytes) => bytes.toString("utf8").match(/QUINT_EVALUATOR_…`.

<details>
<summary>Details & Provenance (`installed.ts:L199`, status: explained)</summary>

- Raw return type: `(file: string, knownStamp?: string) => string | undefined`
- Source span: `packages/vibestack/src/installed.ts:199-199` (offsets `8298..8449`, hash `5980e00a576a`)

</details>

### `pinnedEvaluators` (exported function)

- **Author intent (jsdoc):** The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ exe: string; home: string; pinned: PinnedEvaluator[]; } | undefined`

**Execution sequence:**
1. Stores as `exe`: Calls `findBin("quint", root)`.
2. Sets `home` to `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
3. **If** `!exe || !path.isAbsolute(home)`:
   1. Returns `undefined`.
4. Sets `binary` to `process.platform === "win32" ? "quint_evaluator.exe" : "quint_evaluator"`.
5. Sets `pinned` to `[]`.
6. **Loops (for-of)** over `const location of new Set(packageRoots(exe, "@informalsystems/quint…`:
   1. **If** `!location`:
      1. Returns `undefined`.
   2. Stores as `manager`: Calls `path.join(location, "dist/src/rust/binaryManager.js")`.
   3. Sets `version` to `undefined`.
   4. **Runs protected scope** with failure handling:
      1. Mutates state: version = evaluatorVersion(manager).
      **On failure** (`any exception`):
         1. Returns `undefined`.
   5. **If** `!version`:
      1. Returns `undefined`.
   6. Calls `pinned.push({ manager, version, file: path.join(home, `rust-evaluator-${version}`, bina…`.
7. Returns `{ exe, home, pinned }`.

<details>
<summary>Details & Provenance (`installed.ts:L205-L220`, status: explained)</summary>

- Raw return type: `{ exe: string; home: string; pinned: PinnedEvaluator[]; } | undefined`
- Source span: `packages/vibestack/src/installed.ts:205-220` (offsets `8796..9695`, hash `bc2332a6ae55`)

</details>

### `readEvaluator` (function)

- **Inputs:** `root: string`, `observed?: string[]`, `managers?: ObservedManager[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `found`: Calls `pinnedEvaluators(root)`. *(callee intent: The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.)*
2. **If** `!found`:
   1. Returns `undefined`.
3. Sets `{ exe, home }` to `found`.
4. Sets `digests` to `new Set<string>()`.
5. **Loops (for-of)** over `const { manager, file } of found.pinned`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(file, fs.constants.X_OK)`.
      2. Stores as `stat`: Calls `fs.statSync(file, { bigint: true })`.
      3. **If** `!stat.isFile()`:
         1. Returns `undefined`.
      4. Stores as `at`: Calls `formatStamp(stat)`.
      5. **If** `observed`:
         1. Stores as `directory`: Calls `path.dirname(file)`.
         2. Stores as `homeStat`: Calls `fs.lstatSync(home, { bigint: true })`.
         3. Calls `observed.push(exe, manager, file, fs.realpathSync(file), at, `${homeStat.dev}:${homeSta…`.
      6. **If** `managers`:
         1. Stores as `mStat`: Calls `fs.statSync(manager, { bigint: true })`.
         2. **If** `!mStat.isFile()`:
            1. Returns `undefined`.
         3. Calls `managers.push({ file: manager, dev: mStat.dev, ino: mStat.ino, size: mStat.size, mtimeN…`.
      7. Calls `digests.add(executableDigest(file, at))`.
      **On failure** (`any exception`):
         1. Returns `undefined`.
6. Returns result of: Calls `[...digests].join(" ")`.

<details>
<summary>Details & Provenance (`installed.ts:L233-L269`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/installed.ts:233-269` (offsets `9862..11327`, hash `f38fb974f8ea`)

</details>

### `withCheckMemo` (exported function)

- **Inputs:** `run: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Sets `memo` to `{ evaluators: new Map(), packageManagers: new Map(), gitIgnored: new Map(), gitRepo…`.
2. Returns result of: Calls `checkMemoStore.run(memo, run)`.

<details>
<summary>Details & Provenance (`installed.ts:L283-L293`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/installed.ts:283-293` (offsets `11807..12104`, hash `1db5026ae88d`)

</details>

### `currentCheckMemo` (exported function)

- **Contract (declared/inferred):** Returns `CheckMemo | undefined`

**Execution sequence:**
1. Returns result of: Calls `checkMemoStore.getStore()`.

<details>
<summary>Details & Provenance (`installed.ts:L295`, status: explained)</summary>

- Raw return type: `CheckMemo | undefined`
- Source span: `packages/vibestack/src/installed.ts:295-295` (offsets `12106..12193`, hash `2dfe184ebf74`)

</details>

### `invalidateCheckInputs` (exported function)

- **Inputs:** `root?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `memo`: Calls `checkMemoStore.getStore()`.
2. **If** `!memo`:
   1. Returns `void`.
3. **If** `root === undefined`:
   1. Calls `memo.gitIgnored.clear()`.
   2. Calls `memo.gitRepoIgnored.clear()`.
   3. Calls `memo.testInputs.clear()`.
   4. Calls `memo.pageInputs.clear()`.
   5. Calls `memo.packageManagers.clear()`.
   6. Returns `void`.
4. Stores as `resolved`: Calls `path.resolve(root)`.
5. Stores as `real`: Calls `(() => { try { return fs.realpathSync(resolved); } catch { return resolved; } })()`.
6. Sets `isRelatedPath` to `(key: string) => key === resolved || key === real || key.startsWith(`${resolved}\0`…`.
7. **Loops (for-of)** over `const key of memo.gitIgnored.keys()`:
   1. **If** `isRelatedPath(key)`:
      1. Mutates state: Removes `key` from `memo.gitIgnored`.
8. **Loops (for-of)** over `const key of memo.gitRepoIgnored.keys()`:
   1. **If** `isRelatedPath(key)`:
      1. Mutates state: Removes `key` from `memo.gitRepoIgnored`.
9. Calls `memo.testInputs.clear()`.
10. Calls `memo.pageInputs.clear()`.
11. **Loops (for-of)** over `const key of memo.packageManagers.keys()`:
   1. **If** `isRelatedPath(key)`:
      1. Mutates state: Removes `key` from `memo.packageManagers`.

<details>
<summary>Details & Provenance (`installed.ts:L297-L319`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/installed.ts:297-319` (offsets `12195..13334`, hash `a2b7a97f450e`)

</details>

### `checkEvaluator` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Evaluator | undefined`

**Execution sequence:**
1. Stores as `memo`: Calls `checkMemoStore.getStore()`.
2. Stores as `known`: Calls `memo?.evaluators.get(root)`.
3. **If** `known`:
   1. Returns `known`.
4. Stores as `evaluator`: Calls `installedEvaluator(root)`.
5. **If** `evaluator`:
   1. Mutates state: Stores `root` → `evaluator` in `memo?.evaluators`.
6. Returns `evaluator`.

<details>
<summary>Details & Provenance (`installed.ts:L321-L328`, status: explained)</summary>

- Raw return type: `Evaluator | undefined`
- Source span: `packages/vibestack/src/installed.ts:321-328` (offsets `13336..13642`, hash `78394541a480`)

</details>

### `evaluatorIdentity` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `memo`: Calls `checkMemoStore.getStore()`.
2. **If** `memo`:
   1. Returns `checkEvaluator(root)?.id`.
3. Returns result of: Calls `readEvaluator(root)`.

<details>
<summary>Details & Provenance (`installed.ts:L330-L334`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/installed.ts:330-334` (offsets `13644..13816`, hash `d2335fe23738`)

</details>

### `installedEvaluator` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Evaluator | undefined`

**Execution sequence:**
1. Sets `observed` to `[]`.
2. Sets `managers` to `[]`.
3. Stores as `id`: Calls `readEvaluator(root, observed, managers)`.
4. Returns `id ? { id, unchanged: () => { const current: string[] = []; if (readEvaluator(root, curre…`.

<details>
<summary>Details & Provenance (`installed.ts:L338-L360`, status: explained)</summary>

- Raw return type: `Evaluator | undefined`
- Source span: `packages/vibestack/src/installed.ts:338-360` (offsets `13887..15196`, hash `aca4554a975d`)

</details>
