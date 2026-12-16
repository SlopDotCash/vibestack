# Module Specification: `adopt.ts`

- **Source:** `packages/vibestack/src/remote/adopt.ts` (TypeScript, rev `22c2cdc8c79e`)
- **Coverage:** 36 explained · 0 partial · 0 opaque (36 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `BoxFacts` | readonly `setup: string`, readonly `provision: string`, readonly `node: string`, readonly `specResults: number`, readonly `depot: string` — *Intent: What a box holds of the things an image carries to new boxes.* | `adopt.ts:L39-L50` |
| export interface | `SealRequest` | readonly `box: string`, readonly `repoKey: string`, readonly `key: string`, readonly `node: string`, readonly `home: string` — *Intent: ------------------------------------------------------------- seal* | `adopt.ts:L75-L84` |
| export type | `Sealed` | { readonly facts: BoxFacts; readonly busy: 0 } \| { readonly facts: null; readonly busy: number } — *Intent: What a sealed box holds, or how many jobs keep it from being saved now.* | `adopt.ts:L87` |
| export interface | `Adopted` | readonly `from: string \| null`, readonly `removed: readonly string[]` — *Intent: `from`: the box this one was a copy of, null when it was none. `removed`: the worktrees it dropped.* | `adopt.ts:L134` |

## Behaviors

### `HOME` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `HOME`: Calls `os.homedir()`.

<details>
<summary>Details & Provenance (`adopt.ts:L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:20-20` (offsets `1057..1083`, hash `39221ffff0b9`)

</details>

### `ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ROOT`: Calls `path.join(HOME, ".vibestack")`.

<details>
<summary>Details & Provenance (`adopt.ts:L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:21-21` (offsets `1084..1127`, hash `9f37ad11f3bd`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`adopt.ts:L27`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:27-27` (offsets `1288..1428`, hash `dab8b865f3b9`)

</details>

### `readText` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`adopt.ts:L28`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:28-28` (offsets `1429..1537`, hash `473f6a5e19f1`)

</details>

### `readJson` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`adopt.ts:L29`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/remote/adopt.ts:29-29` (offsets `1538..1667`, hash `f98894c445ae`)

</details>

### `dirsIn` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map…`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`adopt.ts:L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:30-30` (offsets `1668..1852`, hash `100711db5b2b`)

</details>

### `namesIn` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readdirSync(dir)`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`adopt.ts:L31`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:31-31` (offsets `1853..1947`, hash `96e79c63366c`)

</details>

### `digest` (function)

- **Inputs:** `parts: readonly string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 24)`.

<details>
<summary>Details & Provenance (`adopt.ts:L32`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:32-32` (offsets `1948..2069`, hash `79a19d20a9b2`)

</details>

### `writeWhole` (function)

- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `writeAtomically(file, text)`.

<details>
<summary>Details & Provenance (`adopt.ts:L34`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/adopt.ts:34-34` (offsets `2071..2150`, hash `5cf3fa3b98fb`)

</details>

### `isBoxFacts` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && typeof value.setup === "string" && typeof value.provision === "string"…`.

<details>
<summary>Details & Provenance (`adopt.ts:L52-L53`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:52-53` (offsets `2899..3166`, hash `3bb5f8d681c4`)

</details>

### `provisionDigest` (function)

- **Author intent (jsdoc):** The tool homes of a provision record, without the package database's size and time: an unattended upgrade is not a new provision.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `record`: Calls `readJson(file)`.
2. **If** `!isRecord(record) || typeof record.commands !== "string"`:
   1. Returns `""`.
3. Sets `tools` to `Array.isArray(record.tools) ? record.tools.filter((tool): tool is string => typeof …`.
4. Returns result of: Calls `digest(record.commands, ...tools)`.

<details>
<summary>Details & Provenance (`adopt.ts:L56-L61`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/adopt.ts:56-61` (offsets `3305..3660`, hash `29a732065368`)

</details>

### `specResults` (function)

- **Inputs:** `pool: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `dirsIn(pool).filter((slug) => dirOfSlug(slug) !== null) .reduce((sum, slug) => sum + na…`.

<details>
<summary>Details & Provenance (`adopt.ts:L63-L64`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:63-64` (offsets `3662..3870`, hash `47731f47c906`)

</details>

### `boxFacts` (exported function)

- **Author intent (jsdoc):** Reads directory listings and two small records: cheap after every run, and safe on a disk that is still hydrating.
- **Inputs:** `want: { readonly stateDir: string; readonly depot: De…`
- **Contract (declared/inferred):** Returns `BoxFacts`

**Execution sequence:**
1. Stores as `paths`: Calls `depotPaths(want.depot, want.repoKey)`.
2. Stores as `setup`: Calls `readText(path.join(want.stateDir, "setup.json"))`.
3. Returns `{ setup: setup === null ? "" : digest(setup), provision: provisionDigest(paths.provisione…`.

<details>
<summary>Details & Provenance (`adopt.ts:L67-L71`, status: explained)</summary>

- Raw return type: `BoxFacts`
- Source span: `packages/vibestack/src/remote/adopt.ts:67-71` (offsets `3994..4444`, hash `894e68fc1fea`)

</details>

### `isSealed` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && typeof value.busy === "number" && (value.busy === 0 ? isBoxFacts(value…`.

<details>
<summary>Details & Provenance (`adopt.ts:L89-L90`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:89-90` (offsets `5018..5202`, hash `7eb09223fd6a`)

</details>

### `sealRequest` (exported function)

- **Author intent (jsdoc):** `box.ts seal <box> <repoKey> <worktreeKey> <node> <home>`.
- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `SealRequest | null`

**Execution sequence:**
1. Sets `[box, repoKey, key, node, home]` to `args`.
2. Stores as `named`: Calls `[box, repoKey, key].every((name) => name !== undefined && NAME.test(name))`.
3. Returns `args.length === 5 && named && NODE_VERSION.test(node!) && path.isAbsolute(home!) ? { box:…`.

<details>
<summary>Details & Provenance (`adopt.ts:L93-L97`, status: explained)</summary>

- Raw return type: `SealRequest | null`
- Source span: `packages/vibestack/src/remote/adopt.ts:93-97` (offsets `5270..5656`, hash `7fffdc14fa67`)

</details>

### `jobIds` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `dirsIn(runsDir()).filter((name) => name !== "by-job")`.

<details>
<summary>Details & Provenance (`adopt.ts:L99`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/adopt.ts:99-99` (offsets `5658..5733`, hash `b1bc739bc408`)

</details>

### `unsettled` (function)

- **Author intent (jsdoc):** Jobs a snapshot would catch half done: one still preparing (an install, a provision), or a check or build that is running. A dev server that is up writes nothing an image keeps.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `jobIds().filter((runId) => { const state = readJob(runId); return state?.s === "live" && …`.

<details>
<summary>Details & Provenance (`adopt.ts:L102-L107`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/adopt.ts:102-107` (offsets `5920..6159`, hash `8b6a08490c20`)

</details>

### `seal` (exported function)

- **Author intent (jsdoc):** Settles the box for a snapshot and says what the snapshot will hold. With a job that is still writing, it does nothing and counts those jobs. Otherwise it forgets the jobs nobody can collect any more, trims the depot when that is due, records the box's name, so a copy can tell it is one, and flushes what is written to disk. Jobs a client may still collect stay: this box goes on serving them, and a copy drops them when it adopts the image.
- **Inputs:** `request: SealRequest`, `now: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Sealed>`

**Execution sequence:**
1. Stores as `stateDir`: Calls `path.join(ROOT, "state", request.key)`.
2. Stores as `worktree`: Calls `readText(path.join(stateDir, "owned"))`.
3. **If** `worktree === null`:
   1. **Throws** `new Error("this worktree has not run on its box yet: run a command in it first")`.
4. Stores as `busy`: Calls `unsettled()`. *(callee intent: Jobs a snapshot would catch half done: one still preparing (an install, a provision), or a check or build that is running. A dev server that is up writes nothing an image keeps.)*
5. **If** `busy > 0`:
   1. Returns `{ facts: null, busy }`.
6. Calls `sweepJobs(now)`.
7. Stores as `depot`: Calls `openDepot(request.home, worktree)`.
8. Awaits `gcDepot(depot.root, now)`.
9. Calls `writeWhole(path.join(ROOT, "box"), request.box)`.
10. Calls `spawnSync("sync", { stdio: "ignore", timeout: SYNC_MS })`.
11. Returns `{ facts: boxFacts({ stateDir, depot, repoKey: request.repoKey, node: request.node }), bus…`.

<details>
<summary>Details & Provenance (`adopt.ts:L117-L129`, status: explained)</summary>

- Raw return type: `Promise<Sealed>`
- Source span: `packages/vibestack/src/remote/adopt.ts:117-129` (offsets `6630..7341`, hash `4f42d542fd87`)

</details>

### `isAdopted` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && (value.from === null || typeof value.from === "string") && Array.isArr…`.

<details>
<summary>Details & Provenance (`adopt.ts:L136-L137`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:136-137` (offsets `7618..7847`, hash `86d331738baa`)

</details>

### `inside` (function)

- **Inputs:** `parent: string`, `child: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rel`: Calls `path.relative(parent, child)`.
2. Returns `rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))`.

<details>
<summary>Details & Provenance (`adopt.ts:L139-L142`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:139-142` (offsets `7849..8020`, hash `1d2aff060178`)

</details>

### `dropWorktree` (function)

- **Author intent (jsdoc):** Removes a worktree directory and the directories it leaves empty above it, unless one of `kept` lies in it.
- **Inputs:** `dir: string`, `kept: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!path.isAbsolute(dir) || path.resolve(dir) !== dir || dir === "/" || kept.some(…`:
   1. Returns `false`.
2. **If** `!fs.existsSync(dir)`:
   1. Returns `false`.
3. Calls `fs.rmSync(dir, { recursive: true, force: true })`.
4. **Loops (for)** over `let parent = path.dirname(dir); parent !== "/" && !kept.some(…; parent = path.dirname(parent)`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.rmdirSync(parent)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `break;` (`adopt.ts:L150`).
5. Returns `true`.

<details>
<summary>Details & Provenance (`adopt.ts:L145-L153`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/adopt.ts:145-153` (offsets `8137..8635`, hash `8ddfde9ee8c6`)

</details>

### `dropWorktrees` (function)

- **Author intent (jsdoc):** Every worktree but `keepKey`'s: its directory, then its state, so a crash between the two leaves the state that names the directory.
- **Inputs:** `keepKey: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `states`: Calls `path.join(ROOT, "state")`.
2. Sets `kept` to `[HOME, ROOT, ...depotRoots(), ...[readText(path.join(states, keepKey, "owned"))].fi…`.
3. Sets `removed` to `[]`.
4. **Loops (for-of)** over `const key of dirsIn(states).filter((name) => name !== keepKey)`:
   1. Stores as `worktree`: Calls `readText(path.join(states, key, "owned"))`.
   2. **If** `worktree !== null && dropWorktree(worktree, kept)`:
      1. Calls `removed.push(worktree)`.
   3. Calls `fs.rmSync(path.join(states, key), { recursive: true, force: true })`.
5. Stores as `fallbacks`: Calls `path.join(HOME, "vs")`.
6. **Loops (for-of)** over `const key of dirsIn(fallbacks).filter((name) => name !== keepK…`:
   1. **If** `dropWorktree(path.join(fallbacks, key), kept)`:
      1. Calls `removed.push(path.join(fallbacks, key))`.
7. Returns `removed`.

<details>
<summary>Details & Provenance (`adopt.ts:L156-L170`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/adopt.ts:156-170` (offsets `8777..9567`, hash `c2f5b47fee31`)

</details>

### `dropRefs` (function)

- **Author intent (jsdoc):** The refs the other worktrees left in the bare repositories, which pin their outputs; with `prune`, also the records of worktrees whose directories are gone.
- **Inputs:** `keepKey: string`, `prune: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const repo of dirsIn(path.join(ROOT, "repos"))`:
   1. Stores as `bare`: Calls `path.join(ROOT, "repos", repo)`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `refs`: Calls `execFileSync("git", ["for-each-ref", "--format=%(refname)", "refs/vs/"], { cwd: bare, e…`.
      2. **If** `refs.length`:
         1. Calls `execFileSync("git", ["update-ref", "--stdin"], { cwd: bare, input: refs.map((ref) => `d…`.
      3. **If** `prune`:
         1. Calls `execFileSync("git", ["worktree", "prune"], { cwd: bare })`.
      **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`adopt.ts:L173-L183`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/adopt.ts:173-183` (offsets `9733..10416`, hash `8c74a913e6e9`)

</details>

### `dropJobs` (function)

- **Author intent (jsdoc):** Every job that is not running on this boot: a copy's are the saved box's, and a start with the same key would join one. With `keepKey`, that worktree's jobs stay: on a box that served it before it knew it was a copy, they are its own.
- **Inputs:** `keepKey: string | null`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `runsDir()`.
2. **Loops (for-of)** over `const name of namesIn(dir).filter((entry) => entry !== "by-job")`:
   1. Stores as `runId`: Calls `name.replace(/\.(?:sock|log)$/, "")`.
   2. Stores as `state`: Calls `readJob(runId)`.
   3. **If** `!isLive(runId, state) && (keepKey === null || state?.info?.key !== keepKey)`:
      1. Calls `fs.rmSync(path.join(dir, name), { recursive: true, force: true })`.
3. **Loops (for-of)** over `const key of namesIn(path.join(dir, "by-job"))`:
   1. Stores as `runId`: Calls `readText(path.join(dir, "by-job", key))`.
   2. **If** `runId === null || !fs.existsSync(path.join(dir, runId))`:
      1. Calls `fs.rmSync(path.join(dir, "by-job", key), { force: true })`.

<details>
<summary>Details & Provenance (`adopt.ts:L189-L200`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/adopt.ts:189-200` (offsets `10667..11301`, hash `4db035f3dc7f`)

</details>

### `disownLedgers` (function)

- **Author intent (jsdoc):** The ledgers of the pool say which packs this box published and which results it has yet to publish; in a copy that is the saved box's doing. The copy holds those packs' results, so they become packs it has imported, and it owes the shared store nothing: the saved box still publishes what it had not. `keepFresh`: a box that served its worktree before it knew it was a copy keeps the results it has yet to publish, since some are its own. Fields this module does not know (packs.ts's stamp of the box that wrote the ledger) stay as they are.
- **Inputs:** `now: string`, `keepFresh: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const root of depotRoots()`:
   1. **Loops (for-of)** over `const repo of dirsIn(path.join(root, "spec"))`:
      1. Stores as `file`: Calls `path.join(root, "spec", repo, "ledger.json")`.
      2. Stores as `ledger`: Calls `readJson(file)`.
      3. **If** `!isRecord(ledger)`:
         1. **[Opaque expression]** `continue;` (`adopt.ts:L216`).
      4. Sets `imported` to `isRecord(ledger.imported) ? { ...ledger.imported } : {}`.
      5. **Loops (for-of)** over `const ref of Array.isArray(ledger.published) ? ledger.publishe…`:
         1. **If** `isRecord(ref) && typeof ref.sha256 === "string"`:
            1. Mutates state: imported[ref.sha256] = now.
      6. Calls `writeWhole(file, JSON.stringify({ ...ledger, imported, published: [], ...(keepFresh ? {…`.

<details>
<summary>Details & Provenance (`adopt.ts:L211-L224`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/adopt.ts:211-224` (offsets `11874..12594`, hash `f31b8c632202`)

</details>

### `dropLocks` (function)

- **Author intent (jsdoc):** Locks the snapshot caught held: their holders were the saved box's processes, and a process of this box may have the same id.
- **Inputs:** `keepKey: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `withBreaker` to `(lock: string) => [lock, `${lock}.break`]`.
2. Sets `locks` to `[ ...withBreaker(path.join(ROOT, "lock")), ...withBreaker(path.join(ROOT, "state", …`.
3. **Loops (for-of)** over `const lock of locks`:
   1. Calls `fs.rmSync(lock, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`adopt.ts:L227-L241`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/adopt.ts:227-241` (offsets `12729..13531`, hash `e4ce81d388ee`)

</details>

### `OLDER_IMAGE` (exported value)

- **Author intent (jsdoc):** What `Adopted.from` says of a copy of an image saved before boxes recorded their names.
- **Contract (declared/inferred):** Returns `"an image saved by an older vibestack"`

**Execution sequence:**
1. Sets `OLDER_IMAGE` to `"an image saved by an older vibestack"`.

<details>
<summary>Details & Provenance (`adopt.ts:L244`, status: explained)</summary>

- Raw return type: `"an image saved by an older vibestack"`
- Source span: `packages/vibestack/src/remote/adopt.ts:244-244` (offsets `13628..13694`, hash `c05effbfb4b1`)

</details>

### `adoptImage` (exported function)

- **Author intent (jsdoc):** Called before a client's first run on a box, with the name the client calls it, on a provider whose boxes each serve one worktree. A box that recorded another name woke as a copy of that box: it keeps the depot, the bare repositories, the tools, Node and the provision records, and removes every worktree but `keepKey`'s with its state, every job, and the saved box's claims on the pool's ledgers and on locks. A box that recorded no name is a copy of an older image when it holds another worktree's state; it may have served `keepKey` for days, so that worktree's jobs, unpublished results and locks stay, and the other worktrees go last, so a crash midway still leaves the state that marks it a copy. The name is recorded last, so the next call finishes what a crash left; a box that already has the name does nothing.
- **Inputs:** `boxName: string`, `keepKey: string`
- **Contract (declared/inferred):** Returns `Promise<Adopted>`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(ROOT, "box")`.
2. Returns result of: Calls `withLock(path.join(ROOT, "adopt.lock"), () => { const recorded = readText(file); if (re…`.

<details>
<summary>Details & Provenance (`adopt.ts:L259-L277`, status: explained)</summary>

- Raw return type: `Promise<Adopted>`
- Source span: `packages/vibestack/src/remote/adopt.ts:259-277` (offsets `14558..15353`, hash `81f6e094ee05`)

</details>
