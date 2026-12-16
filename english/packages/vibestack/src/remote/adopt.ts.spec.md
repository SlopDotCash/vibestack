# adopt.ts

*Source: [packages/vibestack/src/remote/adopt.ts](../../../../../packages/vibestack/src/remote/adopt.ts) · TypeScript · rev `22c2cdc8c79e`*

## Types & Contracts

- **`BoxFacts`** *(interface)* — What a box holds of the things an image carries to new boxes. (readonly `setup: string`, readonly `provision: string`, readonly `node: string`, readonly `specResults: number`, readonly `depot: string`) · [adopt.ts:39–50](../../../../../packages/vibestack/src/remote/adopt.ts#L39-L50)
- **`SealRequest`** *(interface)* — ------------------------------------------------------------- seal (readonly `box: string`, readonly `repoKey: string`, readonly `key: string`, readonly `node: string`, readonly `home: string`) · [adopt.ts:75–84](../../../../../packages/vibestack/src/remote/adopt.ts#L75-L84)
- **`Sealed`** *(type)* — What a sealed box holds, or how many jobs keep it from being saved now. ({ readonly facts: BoxFacts; readonly busy: 0 } | { readonly facts: null; readonly busy: number }) · [adopt.ts:87](../../../../../packages/vibestack/src/remote/adopt.ts#L87)
- **`Adopted`** *(interface)* — `from`: the box this one was a copy of, null when it was none. `removed`: the worktrees it dropped. (readonly `from: string | null`, readonly `removed: readonly string[]`) · [adopt.ts:134](../../../../../packages/vibestack/src/remote/adopt.ts#L134)

## Behavior

### `HOME`

Calls `os.homedir()`.

*Source: [adopt.ts:20](../../../../../packages/vibestack/src/remote/adopt.ts#L20)*

### `ROOT`

Calls `path.join(HOME, ".vibestack")`.

*Source: [adopt.ts:21](../../../../../packages/vibestack/src/remote/adopt.ts#L21)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [adopt.ts:27](../../../../../packages/vibestack/src/remote/adopt.ts#L27)*

### `readText(file)`

*Takes `file` (`string`).*

- Tries to delegates to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`null`).

*Source: [adopt.ts:28](../../../../../packages/vibestack/src/remote/adopt.ts#L28)*

### `readJson(file)`

*Takes `file` (`string`).*

- Tries to delegates to `JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, returns nothing (`null`).

*Source: [adopt.ts:29](../../../../../packages/vibestack/src/remote/adopt.ts#L29)*

### `dirsIn(dir)`

*Takes `dir` (`string`).*

- Tries to delegates to `fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map…`; if that fails, returns an empty list.

*Source: [adopt.ts:30](../../../../../packages/vibestack/src/remote/adopt.ts#L30)*

### `namesIn(dir)`

*Takes `dir` (`string`).*

- Tries to delegates to `fs.readdirSync(dir)`; if that fails, returns an empty list.

*Source: [adopt.ts:31](../../../../../packages/vibestack/src/remote/adopt.ts#L31)*

### `digest(parts)`

*Takes `parts` (`readonly string[]`).*

Delegates to `createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 24)`.

*Source: [adopt.ts:32](../../../../../packages/vibestack/src/remote/adopt.ts#L32)*

### `writeWhole(file, text)`

*Takes `file` (`string`) and `text` (`string`).*

Delegates to `writeAtomically(file, text)`.

*Source: [adopt.ts:34](../../../../../packages/vibestack/src/remote/adopt.ts#L34)*

### `isBoxFacts(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and the value's setup is a string and `typeof value.provision` is `"string"…`.

*Source: [adopt.ts:52–53](../../../../../packages/vibestack/src/remote/adopt.ts#L52-L53)*

### `provisionDigest(file)`

The tool homes of a provision record, without the package database's size and time: an unattended upgrade is not a new provision.

*Takes `file` (`string`); returns `string`.*

Calls `readJson(file)`, returns "" if `!isRecord(record)` or the record's commands is not a string, sets the tools to `Array.isArray(record.tools) ? record.tools.filter((tool): tool is string => typeof …`, and delegates to `digest(record.commands, ...tools)`.

*Source: [adopt.ts:56–61](../../../../../packages/vibestack/src/remote/adopt.ts#L56-L61)*

### `specResults(pool)`

*Takes `pool` (`string`).*

Delegates to `dirsIn(pool).filter((slug) => dirOfSlug(slug) !== null) .reduce((sum, slug) => sum + na…`.

*Source: [adopt.ts:63–64](../../../../../packages/vibestack/src/remote/adopt.ts#L63-L64)*

### `boxFacts(want)`

Reads directory listings and two small records: cheap after every run, and safe on a disk that is still hydrating.

*Takes `want` (`{ readonly stateDir: string; readonly depot: Depot; readonl…`); returns `BoxFacts`.*

Calls `depotPaths(want.depot, want.repoKey)`, calls `readText(path.join(want.stateDir, "setup.json"))`, and returns whether `{ setup: setup` is `null ? "" : digest(setup), provision: provisionDigest(paths.provisione…`.

*Source: [adopt.ts:67–71](../../../../../packages/vibestack/src/remote/adopt.ts#L67-L71)*

### `isSealed(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and the value's busy is a number and `(value.busy` is `0 ? isBoxFacts(value…`.

*Source: [adopt.ts:89–90](../../../../../packages/vibestack/src/remote/adopt.ts#L89-L90)*

### `sealRequest(args)`

`box.ts seal <box> <repoKey> <worktreeKey> <node> <home>`.

*Takes `args` (`readonly string[]`); returns `SealRequest | null`.*

Sets `[box, repoKey, key, node, home]` to the arguments, calls `[box, repoKey, key].every((name) => name !== undefined && NAME.test(name))`, and returns whether the arguments' length is 5 and the named exists and `NODE_VERSION.test(node!)` and `path.isAbsolute(home!) ? { box:…`.

*Source: [adopt.ts:93–97](../../../../../packages/vibestack/src/remote/adopt.ts#L93-L97)*

### `jobIds()`

Delegates to `dirsIn(runsDir()).filter((name) => name !== "by-job")`.

*Source: [adopt.ts:99](../../../../../packages/vibestack/src/remote/adopt.ts#L99)*

### `unsettled()`

Jobs a snapshot would catch half done: one still preparing (an install, a provision), or a check or build that is running. A dev server that is up writes nothing an image keeps.

*Returns `number`.*

Returns `jobIds().filter((runId) => { const state = readJob(runId); return state?.s === "live" && …`.

*Source: [adopt.ts:102–107](../../../../../packages/vibestack/src/remote/adopt.ts#L102-L107)*

### `seal(request, now?)`

Settles the box for a snapshot and says what the snapshot will hold. With a job that is still writing, it does nothing and counts those jobs. Otherwise it forgets the jobs nobody can collect any more, trims the depot when that is due, records the box's name, so a copy can tell it is one, and flushes what is written to disk. Jobs a client may still collect stay: this box goes on serving them, and a copy drops them when it adopts the image.

*Takes `request` (`SealRequest`) and optional `now` (`number`); asynchronously returns `Promise<Sealed>`.*

- Calls `path.join(ROOT, "state", request.key)`.
- Calls `readText(path.join(stateDir, "owned"))`.
- Throws an error ("this worktree has not run on its box yet: run a command in it first") if the worktree is not set.
- Calls `unsettled()` (Jobs a snapshot would catch half done: one still preparing (an install, a provision), or a check or build that is running. A dev server that is up writes nothing an image keeps.).
- Returns `{ facts: null, busy }` if the busy exceeds 0.
- Calls `sweepJobs(now)`.
- Calls `openDepot(request.home, worktree)`.
- Awaits `gcDepot(depot.root, now)`.
- Calls `writeWhole(path.join(ROOT, "box"), request.box)`.
- Calls `spawnSync("sync", { stdio: "ignore", timeout: SYNC_MS })`.
- Returns `{ facts: boxFacts({ stateDir, depot, repoKey: request.repoKey, node: request.node }), bus…`.

*Source: [adopt.ts:117–129](../../../../../packages/vibestack/src/remote/adopt.ts#L117-L129)*

### `isAdopted(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and the value's from is not set or the value's from is a string and `Array.isArr…`.

*Source: [adopt.ts:136–137](../../../../../packages/vibestack/src/remote/adopt.ts#L136-L137)*

### `inside(parent, child)`

*Takes `parent` (`string`) and `child` (`string`); returns `boolean`.*

Calls `path.relative(parent, child)`, then returns whether the direction is "" or the direction does not start with ".." and `!path.isAbsolute(rel)`.

*Source: [adopt.ts:139–142](../../../../../packages/vibestack/src/remote/adopt.ts#L139-L142)*

### `dropWorktree(dir, kept)`

Removes a worktree directory and the directories it leaves empty above it, unless one of `kept` lies in it.

*Takes `dir` (`string`) and `kept` (`readonly string[]`); returns `boolean`.*

- Returns false if `!path.isAbsolute(dir)` or `path.resolve(dir)` is not the directory or the directory is "/" or `kept.some((keep) => inside(dir, keep))`.
- Returns false if `!fs.existsSync(dir)`.
- Calls `fs.rmSync(dir, { recursive: true, force: true })`.
- For let parent = path.dirname(dir); parent !== "/" && !kept.some(…; parent = path.dirname(parent):
  - Tries to call `fs.rmdirSync(parent)`; if that fails, exits the loop.
- Returns true.

*Source: [adopt.ts:145–153](../../../../../packages/vibestack/src/remote/adopt.ts#L145-L153)*

### `dropWorktrees(keepKey)`

Every worktree but `keepKey`'s: its directory, then its state, so a crash between the two leaves the state that names the directory.

*Takes `keepKey` (`string`); returns `string[]`.*

- Calls `path.join(ROOT, "state")`.
- Sets the kept to `[HOME, ROOT, ...depotRoots(), ...[readText(path.join(states, keepKey, "owned"))].fi…`.
- Sets the removed to an empty list.
- Walks through each key in `dirsIn(states).filter((name) => name !== keepKey)`:
  - Calls `readText(path.join(states, key, "owned"))`.
  - If the worktree is set and `dropWorktree(worktree, kept)`, appends the worktree to the removed.
  - Calls `fs.rmSync(path.join(states, key), { recursive: true, force: true })`.
- Calls `path.join(HOME, "vs")`.
- Walks through each key in `dirsIn(fallbacks).filter((name) => name !== keepKey)`:
  - If `dropWorktree(path.join(fallbacks, key), kept)`, appends `path.join(fallbacks, key)` to the removed.
- Returns the removed.

*Source: [adopt.ts:156–170](../../../../../packages/vibestack/src/remote/adopt.ts#L156-L170)*

### `dropRefs(keepKey, prune)`

The refs the other worktrees left in the bare repositories, which pin their outputs; with `prune`, also the records of worktrees whose directories are gone.

*Takes `keepKey` (`string`) and `prune` (`boolean`).*

- Walks through each repository in `dirsIn(path.join(ROOT, "repos"))`:
  - Calls `path.join(ROOT, "repos", repo)`.
  - Tries the following:
    - Calls `execFileSync("git", ["for-each-ref", "--format=%(refname)", "refs/vs/"], { cwd: bare, e…`.
    - If `refs.length`, calls `execFileSync("git", ["update-ref", "--stdin"], { cwd: bare, input: refs.map((ref) => `d…`.
    - If the prune exists, calls `execFileSync("git", ["worktree", "prune"], { cwd: bare })`.
    On failure: handles it with ``.

*Source: [adopt.ts:173–183](../../../../../packages/vibestack/src/remote/adopt.ts#L173-L183)*

### `dropJobs(keepKey)`

Every job that is not running on this boot: a copy's are the saved box's, and a start with the same key would join one. With `keepKey`, that worktree's jobs stay: on a box that served it before it knew it was a copy, they are its own.

*Takes `keepKey` (`string | null`).*

- Calls `runsDir()`.
- Walks through each name in `namesIn(dir).filter((entry) => entry !== "by-job")`:
  - Calls `name.replace(/\.(?:sock|log)$/, "")`.
  - Calls `readJob(runId)`.
  - If `!isLive(runId, state)` and the keep key is not set or the state's info key is not the keep key, calls `fs.rmSync(path.join(dir, name), { recursive: true, force: true })`.
- Walks through each key in `namesIn(path.join(dir, "by-job"))`:
  - Calls `readText(path.join(dir, "by-job", key))`.
  - If the run ID is not set or `!fs.existsSync(path.join(dir, runId))`, calls `fs.rmSync(path.join(dir, "by-job", key), { force: true })`.

*Source: [adopt.ts:189–200](../../../../../packages/vibestack/src/remote/adopt.ts#L189-L200)*

### `disownLedgers(now, keepFresh)`

The ledgers of the pool say which packs this box published and which results it has yet to publish; in a copy that is the saved box's doing. The copy holds those packs' results, so they become packs it has imported, and it owes the shared store nothing: the saved box still publishes what it had not. `keepFresh`: a box that served its worktree before it knew it was a copy keeps the results it has yet to publish, since some are its own. Fields this module does not know (packs.ts's stamp of the box that wrote the ledger) stay as they are.

*Takes `now` (`string`) and `keepFresh` (`boolean`).*

- Walks through each root in `depotRoots()`:
  - Walks through each repository in `dirsIn(path.join(root, "spec"))`:
    - Calls `path.join(root, "spec", repo, "ledger.json")`.
    - Calls `readJson(file)`.
    - When `isRecord(ledger)`:
      - Sets the imported to `{ ...ledger.imported }` when `isRecord(ledger.imported)`, otherwise an empty object.
      - Walks through each reference in `Array.isArray(ledger.published) ? ledger.published as unkno…`:
        - If `isRecord(ref)` and its sha256 is a string, updates `imported[ref.sha256] = now`.
      - Calls `writeWhole(file, JSON.stringify({ ...ledger, imported, published: [], ...(keepFresh ? {…`.

*Source: [adopt.ts:211–224](../../../../../packages/vibestack/src/remote/adopt.ts#L211-L224)*

### `dropLocks(keepKey)`

Locks the snapshot caught held: their holders were the saved box's processes, and a process of this box may have the same id.

*Takes `keepKey` (`string`).*

- Sets the with breaker to `(lock: string) => [lock, `${lock}.break`]`.
- Sets the locks to `[ ...withBreaker(path.join(ROOT, "lock")), ...withBreaker(path.join(ROOT, "state", …`.
- Walks through each lock in the locks:
  - Calls `fs.rmSync(lock, { recursive: true, force: true })`.

*Source: [adopt.ts:227–241](../../../../../packages/vibestack/src/remote/adopt.ts#L227-L241)*

### `OLDER_IMAGE`

What `Adopted.from` says of a copy of an image saved before boxes recorded their names.

*Returns `"an image saved by an older vibestack"`.*

Sets the older image (`OLDER_IMAGE`) to "an image saved by an older vibestack".

*Source: [adopt.ts:244](../../../../../packages/vibestack/src/remote/adopt.ts#L244)*

### `adoptImage(boxName, keepKey)`

Called before a client's first run on a box, with the name the client calls it, on a provider whose boxes each serve one worktree. A box that recorded another name woke as a copy of that box: it keeps the depot, the bare repositories, the tools, Node and the provision records, and removes every worktree but `keepKey`'s with its state, every job, and the saved box's claims on the pool's ledgers and on locks. A box that recorded no name is a copy of an older image when it holds another worktree's state; it may have served `keepKey` for days, so that worktree's jobs, unpublished results and locks stay, and the other worktrees go last, so a crash midway still leaves the state that marks it a copy. The name is recorded last, so the next call finishes what a crash left; a box that already has the name does nothing.

*Takes `boxName` (`string`) and `keepKey` (`string`); returns `Promise<Adopted>`.*

Calls `path.join(ROOT, "box")`, then delegates to `withLock(path.join(ROOT, "adopt.lock"), () => { const recorded = readText(file); if (re…`.

*Source: [adopt.ts:259–277](../../../../../packages/vibestack/src/remote/adopt.ts#L259-L277)*
