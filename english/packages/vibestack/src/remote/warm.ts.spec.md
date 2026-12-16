# Module Specification: `warm.ts`

- **Source:** `packages/vibestack/src/remote/warm.ts` (TypeScript, rev `df52dd8ebdde`)
- **Coverage:** 32 explained · 0 partial · 0 opaque (32 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `WarmReport` | readonly `seeded: number`, readonly `harvested: number`, readonly `pulled: number`, readonly `pulledBytes: number`, readonly `pushed: number`, readonly `pushedBytes: number`, readonly `rejected: number`, readonly `store: "linked" \| "copied"` — *Intent: What the pool did for one run; kept in its RunRecord.* | `warm.ts:L28-L37` |
| export type | `ShareTotals` | Omit<Exchanged, "ledger"> — *Intent: What the exchanges of one run did, summed, with the first trouble any of them had.* | `warm.ts:L213` |
| export interface | `WarmWant` | readonly `depot: Depot`, readonly `repoKey: string`, readonly `worktree: string`, readonly `node: string`, readonly `packs: PackRemote \| null`, readonly `seeded: number`, readonly `initial?: ShareTotals`, readonly `say: (text: string) => void` | `warm.ts:L220-L232` |
| export interface | `Warming` | readonly `report: Promise<WarmReport>`, readonly `shared: Promise<void>` | `warm.ts:L234-L239` |

## Behaviors

### `entriesIn` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readdirSync(dir).filter((name) => ENTRY_FILE.test(name))`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`warm.ts:L39`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/warm.ts:39-39` (offsets `1985..2121`, hash `8fa1a42d2da1`)

</details>

### `namesIn` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `Set<unknown>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `new Set(fs.readdirSync(dir))`.
   **On failure** (`any exception`):
      1. Returns `new Set<string>()`.

<details>
<summary>Details & Provenance (`warm.ts:L40`, status: explained)</summary>

- Raw return type: `Set<unknown>`
- Source span: `packages/vibestack/src/remote/warm.ts:40-40` (offsets `2122..2240`, hash `d769e116c029`)

</details>

### `statOf` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `fs.statSync(file, { throwIfNoEntry: false }) ?? null`.

<details>
<summary>Details & Provenance (`warm.ts:L41`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/warm.ts:41-41` (offsets `2241..2327`, hash `1d7b83fda3fc`)

</details>

### `giveTimes` (function)

- **Inputs:** `file: string`, `of: fs.Stats`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.utimesSync(file, of.atimeMs / 1000, of.mtimeMs / 1000)`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`warm.ts:L42`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/warm.ts:42-42` (offsets `2328..2480`, hash `57ec44bb88e1`)

</details>

### `place` (function)

- **Author intent (jsdoc):** Puts `from` at `to` whole, never in part: a hard link, or a copy with the same times where the depot is on another device, made under another name and renamed when it copies or replaces. False when it could not, or when `to` was there and `how.replace` is off.
- **Inputs:** `from: string`, `to: string`, `how: { readonly store: Depot["store"]; readonly repl…`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `crossDevice` to `(error: unknown) => (error as NodeJS.ErrnoException).code === "EXDEV"`.
2. Sets `staged` to ``${to}.${process.pid}.${randomBytes(4).toString("hex")}.part``.
3. **Runs protected scope** with failure handling:
   1. Sets `copy` to `how.store === "copied"`.
   2. **If** `!copy && !how.replace`:
      1. **Runs protected scope** with failure handling:
         1. Calls `fs.linkSync(from, to)`.
         2. Returns `true`.
         **On failure** (`error (error)`):
            1. **If** `!crossDevice(error)`:
               1. Returns `false`.
      2. Mutates state: copy = true.
   3. **If** `!how.replace && fs.existsSync(to)`:
      1. Returns `false`.
   4. Calls `fs.rmSync(staged, { force: true })`.
   5. **If** `!copy`:
      1. **Runs protected scope** with failure handling:
         1. Calls `fs.linkSync(from, staged)`.
         **On failure** (`error (error)`):
            1. **If** `!crossDevice(error)`:
               1. Returns `false`.
            2. Mutates state: copy = true.
   6. **If** `copy`:
      1. Stores as `made`: Calls `fs.statSync(from)`.
      2. Calls `fs.copyFileSync(from, staged)`.
      3. Calls `giveTimes(staged, made)`.
   7. Calls `fs.renameSync(staged, to)`.
   8. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(staged, { force: true })`.

<details>
<summary>Details & Provenance (`warm.ts:L50-L76`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/warm.ts:50-76` (offsets `2763..3764`, hash `77973a9c1e52`)

</details>

### `seedPool` (exported function)

- **Author intent (jsdoc):** Places each pool entry a worktree's spec cache directories lack, creating a `.spec-cache` a new worktree has not made yet wherever the directory that holds it exists: a package this branch lacks gets none. Returns how many it placed.
- **Inputs:** `pool: string`, `worktree: string`, `store: Depot["store"]`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `seeded` to `0`.
2. **Loops (for-of)** over `const slug of namesIn(pool)`:
   1. Stores as `dir`: Calls `dirOfSlug(slug)`.
   2. Sets `names` to `dir ? entriesIn(path.join(pool, slug)) : []`.
   3. **If** `!dir || names.length === 0`:
      1. **[Opaque expression]** `continue;` (`warm.ts:L88`).
   4. Stores as `parts`: Calls `dir.split("/")`.
   5. **If** `!statOf(path.join(worktree, ...parts.slice(0, parts.indexOf(SPEC_CACHE))))?.isD…`:
      1. **[Opaque expression]** `continue;` (`warm.ts:L90`).
   6. Stores as `to`: Calls `path.join(worktree, dir)`.
   7. **Runs protected scope** with failure handling:
      1. Calls `fs.mkdirSync(to, { recursive: true })`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`warm.ts:L92`).
   8. Stores as `have`: Calls `namesIn(to)`.
   9. **Loops (for-of)** over `const name of names`:
      1. **If** `!have.has(name) && place(path.join(pool, slug, name), path.join(to, name), { st…`:
         1. Mutates state: Increments `seeded`.
3. Returns `seeded`.

<details>
<summary>Details & Provenance (`warm.ts:L83-L97`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/warm.ts:83-97` (offsets `4017..4759`, hash `a3d44b1091aa`)

</details>

### `specDirs` (exported function)

- **Author intent (jsdoc):** The worktree's spec cache directories, worktree-relative: every `.spec-cache` down to SPEC_DEPTH, and its subdirectories, outside node_modules and hidden directories: `.cache/selftest/.spec-cache` is a test's scratch.
- **Inputs:** `worktree: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `new Set<string>()`.
2. **Loops (for-of)** over `const dir of dirsUnder(worktree, SPEC_DEPTH, specPathPart)`:
   1. **If** `path.basename(dir) !== SPEC_CACHE`:
      1. **[Opaque expression]** `continue;` (`warm.ts:L106`).
   2. **Loops (for-of)** over `const sub of dirsUnder(path.join(worktree, dir), SPEC_SUBDIR_D…`:
      1. Calls `found.add(sub ? `${dir}/${sub}` : dir)`.
3. Returns `[...found]`.

<details>
<summary>Details & Provenance (`warm.ts:L103-L110`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/warm.ts:103-110` (offsets `4993..5363`, hash `f5e85245b0d8`)

</details>

### `isFormat` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `ENTRY_FORMATS.some((format) => format === value)`.

<details>
<summary>Details & Provenance (`warm.ts:L112`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/warm.ts:112-112` (offsets `5365..5473`, hash `aa2cfb89373b`)

</details>

### `isObject` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`warm.ts:L113`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/warm.ts:113-113` (offsets `5474..5614`, hash `0e2d2ddc75dd`)

</details>

### `parseLedger` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Ledger`

**Execution sequence:**
1. **If** `!isObject(value)`:
   1. Returns `emptyLedger`.
2. Sets `{ box, imported, published, fresh, read…` to `value`.
3. Sets `isPublished` to `(ref: unknown) => isObject(ref) && typeof ref.sha256 === "string" && typeof ref.byt…`.
4. **If** `typeof box !== "string" || !isObject(imported) || !Object.values(imported).ever…`:
   1. Returns `emptyLedger`.
5. **If** `!Array.isArray(published) || !published.every(isPublished) || !Array.isArray(fr…`:
   1. Returns `emptyLedger`.
6. **If** `!isObject(reads) || !Object.values(reads).every(isFormat)`:
   1. Returns `emptyLedger`.
7. Returns `{ box, imported: imported as Record<string, string>, published: published as Published[],…`.

<details>
<summary>Details & Provenance (`warm.ts:L115-L124`, status: explained)</summary>

- Raw return type: `Ledger`
- Source span: `packages/vibestack/src/remote/warm.ts:115-124` (offsets `5616..6543`, hash `b3b77bdfa992`)

</details>

### `readLedger` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Ledger`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `parseLedger(JSON.parse(fs.readFileSync(file, "utf8")))`.
   **On failure** (`any exception`):
      1. Returns `emptyLedger`.

<details>
<summary>Details & Provenance (`warm.ts:L126-L128`, status: explained)</summary>

- Raw return type: `Ledger`
- Source span: `packages/vibestack/src/remote/warm.ts:126-128` (offsets `6545..6693`, hash `6a390f86fbd8`)

</details>

### `updateLedger` (function)

- **Author intent (jsdoc):** Rewrites the ledger under its lock, unless `change` hands back the ledger it was given: every worktree of the box harvests into it.
- **Inputs:** `file: string`, `change: (ledger: Ledger) => Ledger`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns result of: Calls `withLock(`${file}.lock`, () => { const before = readLedger(file); const after = change(…`.

<details>
<summary>Details & Provenance (`warm.ts:L131-L138`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/warm.ts:131-138` (offsets `6834..7127`, hash `f50fc4ce96f0`)

</details>

### `writtenFormat` (function)

- **Author intent (jsdoc):** The format of the newest of `names` in `dir` that is an entry at all: what the cache.ts serving that directory writes now.
- **Inputs:** `dir: string`, `names: readonly string[]`
- **Contract (declared/inferred):** Returns `EntryFormat | null`

**Execution sequence:**
1. Stores as `newestFirst`: Calls `names.map((name) => ({ name, at: statOf(path.join(dir, name))?.mtimeMs ?? 0 })).sort((a…`.
2. **Loops (for-of)** over `const { name } of newestFirst.slice(0, 3)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `format`: Calls `entryFormat(name, fs.readFileSync(path.join(dir, name)))`.
      2. **If** `format`:
         1. Returns `format`.
      **On failure** (`any exception`): handles via `undefined`.
3. Returns `null`.

<details>
<summary>Details & Provenance (`warm.ts:L141-L150`, status: explained)</summary>

- Raw return type: `EntryFormat | null`
- Source span: `packages/vibestack/src/remote/warm.ts:141-150` (offsets `7259..7705`, hash `0a26dae60c4c`)

</details>

### `recentPool` (function)

- **Author intent (jsdoc):** The pool's entries used within SPEC_KEEP_MS, as "<slug>/<name>".
- **Inputs:** `pool: string`, `now: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `slugs` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: slugs = fs.readdirSync(pool).filter((slug) => dirOfSlug(slug) !== n….
   **On failure** (`any exception`):
      1. Returns `[]`.
3. Returns result of: Calls `slugs.flatMap((slug) => entriesIn(path.join(pool, slug)) .filter((name) => now - (statO…`.

<details>
<summary>Details & Provenance (`warm.ts:L153-L159`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/warm.ts:153-159` (offsets `7779..8169`, hash `1d495b59a065`)

</details>

### `harvest` (exported function)

- **Author intent (jsdoc):** Places the worktree's entries the pool lacks, and those the worktree made again since (a newer file that is not the pool's own): the worktree's cache deletes a copy it cannot read and recomputes it. An entry unused for SPEC_KEEP_MS stays out. With `sharing`, the ledger learns the format each directory with such entries writes, and with "rw" the entries new to the pool, and replacements of another size, once each, as fresh: without a store to publish to nothing would ever take them off that list. A box with no ledger it can read (one upgraded from an older ledger, or sharing for the first time) lists the pool's recent entries too, once: harvests never find them new. Returns how many were new.
- **Inputs:** `paths: DepotPaths`, `worktree: string`, `store: Depot["store"]`, `sharing: PackRemote["mode"] | null`, `now: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `fresh` to `[]`.
2. Sets `written` to `{}`.
3. **Loops (for-of)** over `const dir of specDirs(worktree)`:
   1. Stores as `names`: Calls `entriesIn(path.join(worktree, dir))`.
   2. **If** `names.length === 0`:
      1. **[Opaque expression]** `continue;` (`warm.ts:L178`).
   3. Stores as `slug`: Calls `slugOf(dir)`.
   4. Stores as `to`: Calls `path.join(paths.pool, slug)`.
   5. Calls `fs.mkdirSync(to, { recursive: true })`.
   6. Stores as `have`: Calls `namesIn(to)`.
   7. Sets `made` to `[]`.
   8. **Loops (for-of)** over `const name of names`:
      1. Stores as `from`: Calls `path.join(worktree, dir, name)`.
      2. Stores as `mine`: Calls `statOf(from)`.
      3. Sets `held` to `mine && have.has(name) ? statOf(path.join(to, name)) : null`.
      4. **If** `!mine || (held ? Math.floor(mine.mtimeMs) <= Math.floor(held.mtimeMs) || (mine.…`:
         1. **[Opaque expression]** `continue;` (`warm.ts:L188`).
      5. **If** `held && store === "copied" && mine.size === held.size`:
         1. Calls `giveTimes(path.join(to, name), mine)`.
         **Otherwise:**
            1. **If** `place(from, path.join(to, name), { store, replace: held !== null }) && mine.siz…`:
               1. Calls `made.push(name)`.
   9. Calls `fresh.push(...made.map((name) => `${slug}/${name}`))`.
   10. Sets `format` to `sharing && made.length > 0 ? writtenFormat(to, made) : null`.
   11. **If** `format`:
      1. Mutates state: written[slug] = format.
4. **If** `sharing`:
   1. Awaits `updateLedger(paths.ledger, (ledger) => { const listed = new Set(ledger.fresh); const of…`. *(callee intent: Rewrites the ledger under its lock, unless `change` hands back the ledger it was given: every worktree of the box harvests into it.)*
5. Returns `fresh.length`.

<details>
<summary>Details & Provenance (`warm.ts:L173-L204`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/warm.ts:173-204` (offsets `8910..10834`, hash `fd9f6e5f03e2`)

</details>

### `ledgerAfter` (exported function)

- **Author intent (jsdoc):** Pure. The ledger after one exchange: what the exchange returned, whole, plus the entries harvested while it ran and the formats harvests have learned.
- **Inputs:** `before: Ledger`, `returned: Ledger`, `now: Ledger`
- **Contract (declared/inferred):** Returns `Ledger`

**Execution sequence:**
1. Sets `known` to `new Set(before.fresh)`.
2. Returns `{ ...returned, fresh: [...new Set([...returned.fresh, ...now.fresh.filter((item) => !know…`.

<details>
<summary>Details & Provenance (`warm.ts:L207-L210`, status: explained)</summary>

- Raw return type: `Ledger`
- Source span: `packages/vibestack/src/remote/warm.ts:207-210` (offsets `10994..11254`, hash `0f6088a89d5b`)

</details>

### `plus` (function)

- **Inputs:** `a: ShareTotals`, `b: ShareTotals`
- **Contract (declared/inferred):** Returns `ShareTotals`

**Execution sequence:**
1. Returns `{ pulled: a.pulled + b.pulled, pulledBytes: a.pulledBytes + b.pulledBytes, pushed: a.push…`.

<details>
<summary>Details & Provenance (`warm.ts:L215-L218`, status: explained)</summary>

- Raw return type: `ShareTotals`
- Source span: `packages/vibestack/src/remote/warm.ts:215-218` (offsets `11543..11887`, hash `bc54acc91a35`)

</details>

### `swapPacks` (function)

- **Author intent (jsdoc):** One exchange for a repository, done by `deadline` (epoch ms) whether it waits for another run's exchange or runs: null when that one held its turn past the deadline.
- **Inputs:** `paths: DepotPaths`, `repoKey: string`, `node: string`, `packs: PackRemote`, `deadline: number`
- **Contract (declared/inferred):** Returns `Promise<ShareTotals | null>`

**Execution sequence:**
1. Returns result of: Calls `withLockBy(`${paths.ledger}.exchange`, deadline, async () => { const before = readLedge…`.

<details>
<summary>Details & Provenance (`warm.ts:L242-L249`, status: explained)</summary>

- Raw return type: `Promise<ShareTotals | null>`
- Source span: `packages/vibestack/src/remote/warm.ts:242-249` (offsets `12866..13374`, hash `63ec3b981007`)

</details>

### `pullPool` (exported function)

- **Author intent (jsdoc):** One exchange before seeding, so a fresh box starts with other boxes' spec results: over within `ms` however long another run holds the exchange, and at once when `cancelled` resolves. Never throws: what went wrong is its `trouble`.
- **Inputs:** `want: Pick<WarmWant, "depot" | "repoKey" | "node" | "…`, `cancelled: Promise<unknown>`, `ms: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ShareTotals>`

**Execution sequence:**
1. Sets `{ packs }` to `want`.
2. **If** `!packs`:
   1. Returns `NOTHING_SHARED`.
3. Stores as `swapped`: Calls `swapPacks(depotPaths(want.depot, want.repoKey), want.repoKey, want.node, packs, Date.no…`.
4. Returns result of: **Races concurrently (first completion wins)**: `[swapped, cancelled.then(() => NOTHING_SHARED)]`

<details>
<summary>Details & Provenance (`warm.ts:L255-L261`, status: explained)</summary>

- Raw return type: `Promise<ShareTotals>`
- Source span: `packages/vibestack/src/remote/warm.ts:255-261` (offsets `13622..14176`, hash `956bb9a2f701`)

</details>

### `around` (exported function)

- **Author intent (jsdoc):** Runs for as long as `child` does: every `everyMs`, and once after it exits whatever its exit code, harvests the worktree into the pool and, with a PackRemote, exchanges packs. Harvests never wait for an exchange; exchanges of one repository take turns across the box's runs, each over within `everyMs`, the last within LAST_SHARE_MS. The run gets one line for all of it once the command is over, with the first thing that went wrong, and none when nothing was seeded, harvested or exchanged.
- **Inputs:** `want: WarmWant`, `child: { readonly exited: Promise<unknown> }`, `everyMs: number`
- **Contract (declared/inferred):** Returns `Warming`

**Execution sequence:**
1. Stores as `paths`: Calls `depotPaths(want.depot, want.repoKey)`.
2. Sets `sharing` to `want.packs?.mode ?? null`.
3. Sets `harvested` to `0`.
4. Sets `shared` to `want.initial ?? NOTHING_SHARED`.
5. Sets `failure` to `null`.
6. Sets `failed` to `(error: unknown) => { failure ??= (error as Error).message; }`.
7. Stores as `harvests`: Calls `Promise.resolve()`.
8. Stores as `exchanges`: Calls `Promise.resolve()`.
9. Sets `over` to `false`.
10. Sets `gather` to `() => (harvests = harvests.then(async () => { harvested += await harvest(paths, wan…`.
11. Sets `share` to `(ms: number) => { const { packs } = want; if (!packs) return exchanges; return (exc…`.
12. Stores as `timer`: Calls `setInterval(() => { void gather().then(() => (over ? undefined : share(everyMs))); }, e…`.
13. Stores as `gathered`: Calls `child.exited.catch(() => undefined).then(() => { over = true; clearInterval(timer); ret…`.
14. Stores as `report`: Calls `gathered.then((): WarmReport => { const { pulled, pulledBytes, pushed, pushedBytes, rej…`.
15. Returns `{ report, shared: gathered.then(() => share(LAST_SHARE_MS)) }`.

<details>
<summary>Details & Provenance (`warm.ts:L272-L305`, status: explained)</summary>

- Raw return type: `Warming`
- Source span: `packages/vibestack/src/remote/warm.ts:272-305` (offsets `14699..16503`, hash `9adcb81f4fb4`)

</details>
