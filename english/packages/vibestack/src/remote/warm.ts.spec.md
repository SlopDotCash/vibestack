# warm.ts

*Source: [packages/vibestack/src/remote/warm.ts](../../../../../packages/vibestack/src/remote/warm.ts) · TypeScript · rev `df52dd8ebdde`*

## Overview

```mermaid
flowchart LR
    place["place"]
    giveTimes["giveTimes"]
    seedPool["seedPool"]
    namesIn["namesIn"]
    readLedger["readLedger"]
    parseLedger["parseLedger"]
    updateLedger["updateLedger"]
    writtenFormat["writtenFormat"]
    statOf["statOf"]
    recentPool["recentPool"]
    entriesIn["entriesIn"]
    harvest["harvest"]
    pullPool["pullPool"]
    swapPacks["swapPacks"]
    around["around"]
    WarmReport["WarmReport"]
    place --> giveTimes
    seedPool --> namesIn
    readLedger --> parseLedger
    updateLedger --> readLedger
    writtenFormat --> statOf
    recentPool --> entriesIn
    harvest --> entriesIn
    harvest --> namesIn
    harvest --> statOf
    harvest --> giveTimes
    harvest --> updateLedger
    pullPool --> swapPacks
    around --> WarmReport
```

## Data Shapes & Contracts

### `WarmReport` *(Data Shape)* · [warm.ts:28–37](../../../../../packages/vibestack/src/remote/warm.ts#L28-L37)

What the pool did for one run; kept in its RunRecord.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **seeded** | number | required, read-only |
| **harvested** | number | required, read-only |
| **pulled** | number | required, read-only |
| **pulledBytes** | number | required, read-only |
| **pushed** | number | required, read-only |
| **pushedBytes** | number | required, read-only |
| **rejected** | number | required, read-only |
| **store** | "linked" or "copied" | required, read-only |

### `WarmWant` *(Data Shape)* · [warm.ts:220–232](../../../../../packages/vibestack/src/remote/warm.ts#L220-L232)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **depot** | `Depot` | required, read-only |
| **repoKey** | text | required, read-only |
| **worktree** | text | required, read-only |
| **node** | text | required, read-only |
| **packs** | `PackRemote` or none | required, read-only |
| **seeded** | number | required, read-only |
| **initial** | `ShareTotals` | optional, read-only |
| **say** | function returning nothing | required, read-only |

### `Warming` *(Data Shape)* · [warm.ts:234–239](../../../../../packages/vibestack/src/remote/warm.ts#L234-L239)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **report** | async `WarmReport` | required, read-only |
| **shared** | async completion | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ShareTotals`** | type | What the exchanges of one run did, summed, with the first trouble any of them had. (`Omit<Exchanged, "ledger">`) | [warm.ts:213](../../../../../packages/vibestack/src/remote/warm.ts#L213) |

## Behavior

### `entriesIn(dir)`

*Takes `dir` (text).*

- Tries to filters `fs.readdirSync(dir)` to items where `ENTRY_FILE.test(name)`; if that fails, returns an empty list.

*Source: [warm.ts:39](../../../../../packages/vibestack/src/remote/warm.ts#L39)*

### `namesIn(dir)`

*Takes `dir` (text); returns set of any value.*

- Tries to returns `new Set(fs.readdirSync(dir))`; if that fails, returns `new Set<string>()`.

*Source: [warm.ts:40](../../../../../packages/vibestack/src/remote/warm.ts#L40)*

### `statOf(file)`

*Takes `file` (text).*

Returns `fs.statSync(file, { throwIfNoEntry: false })` (falling back to nothing (`null`)).

*Source: [warm.ts:41](../../../../../packages/vibestack/src/remote/warm.ts#L41)*

### `giveTimes(file, of)`

*Takes `file` (text) and `of` (`fs.Stats`).*

- Tries to call `fs.utimesSync(file, of.atimeMs / 1000, of.mtimeMs / 1000)`; if that fails, handles it with ``.

*Source: [warm.ts:42](../../../../../packages/vibestack/src/remote/warm.ts#L42)*

### `place(from, to, how)`

Puts `from` at `to` whole, never in part: a hard link, or a copy with the same times where the depot is on another device, made under another name and renamed when it copies or replaces. False when it could not, or when `to` was there and `how.replace` is off.

*Takes `from` (text), `to` (text), and `how` (`{ readonly store: Depot["store"]; readonly replace: boolean…`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["place"])
    s2["Set crossDevice(error)"]
    s1 --> s2
    s3["Set staged"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Helper **`crossDevice(error)`** — Returns (error as NodeJS.ErrnoException).code === "EXDEV.
- Sets the staged to ``${to}.${process.pid}.${randomBytes(4).toString("hex")}.part``.
- Tries the following:
  - Sets the copy to how.store === "copied.
  - When the copy is missing and the how's replace is missing:
    - Tries the following:
      - Calls `fs.linkSync(from, to)`.
      - Returns true.
      If `error (error)` occurs:
        - Returns false if `!crossDevice(error)`.
    - Updates the copy to true.
  - Returns false if the how's replace is missing and `fs.existsSync(to)`.
  - Calls `fs.rmSync(staged, { force: true })`.
  - When the copy is missing:
    - Tries the following:
      - Calls `fs.linkSync(from, staged)`.
      If `error (error)` occurs:
        - Returns false if `!crossDevice(error)`.
        - Updates the copy to true.
  - When the copy exists:
    - Calls `fs.statSync(from)`.
    - Calls `fs.copyFileSync(from, staged)`.
    - Calls `giveTimes(staged, made)`.
  - Calls `fs.renameSync(staged, to)`.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards: calls `fs.rmSync(staged, { force: true })`.

*Source: [warm.ts:50–76](../../../../../packages/vibestack/src/remote/warm.ts#L50-L76)*

### `seedPool(pool, worktree, store)`

Places each pool entry a worktree's spec cache directories lack, creating a `.spec-cache` a new worktree has not made yet wherever the directory that holds it exists: a package this branch lacks gets none. Returns how many it placed.

*Takes `pool` (text), `worktree` (text), and `store` (`Depot["store"]`); returns number.*

```mermaid
flowchart TD
    s1(["seedPool"])
    s2["Set seeded"]
    s1 --> s2
    s3["For each slug in namesIn(pool)"]
    s2 --> s3
    s4(["Return seeded"])
    s3 --> s4
```

- Sets the seeded to 0.
- Walks through each slug in `namesIn(pool)`:
  - Calls `dirOfSlug(slug)`.
  - Sets the names to `entriesIn(path.join(pool, slug))` when the directory exists, otherwise an empty list.
  - When the directory exists or the names is empty:
    - Splits `dir` on "/".
    - When `statOf(path.join(worktree, ...parts.slice(0, parts.indexOf(SPEC_CACHE))))?.isDirectory()`:
      - Builds a temporary path alongside the destination.
      - Tries to creates directory `to`; if that fails, skips to the next iteration.
      - Calls `namesIn(to)`.
      - Walks through each name in the names:
        - If the have does not contain the name and `place(path.join(pool, slug, name), path.join(to, name), { store, replace: false })`, increments the seeded.
- Returns the seeded.

*Source: [warm.ts:83–97](../../../../../packages/vibestack/src/remote/warm.ts#L83-L97)*

### `specDirs(worktree)`

The worktree's spec cache directories, worktree-relative: every `.spec-cache` down to SPEC_DEPTH, and its subdirectories, outside node_modules and hidden directories: `.cache/selftest/.spec-cache` is a test's scratch.

*Takes `worktree` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["specDirs"])
    s2["Set found"]
    s1 --> s2
    s3["For each dir in dirsUnder(worktree, SPEC_DEPT…"]
    s2 --> s3
    s4(["Return [...found]"])
    s3 --> s4
```

- Sets the found to `new Set<string>()`.
- Walks through each directory in `dirsUnder(worktree, SPEC_DEPTH, specPathPart)`:
  - When `path.basename(dir)` is the spec cache (`SPEC_CACHE`):
    - Walks through each sub in `dirsUnder(path.join(worktree, dir), SPEC_SUBDIR_DEPTH, spec…`:
      - Adds `sub ? `${dir}/${sub}` : dir` to the found.
- Returns `[...found]`.

*Source: [warm.ts:103–110](../../../../../packages/vibestack/src/remote/warm.ts#L103-L110)*

### `isFormat(value)`

*Takes `value`; returns yes/no flag.*

Checks whether any item in the entry formats (`ENTRY_FORMATS`) satisfies the format is the value.

*Source: [warm.ts:112](../../../../../packages/vibestack/src/remote/warm.ts#L112)*

### `isObject(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [warm.ts:113](../../../../../packages/vibestack/src/remote/warm.ts#L113)*

### `parseLedger(value)`

*Takes `value`; returns `Ledger`.*

```mermaid
flowchart TD
    s1(["parseLedger"])
    s2{"the value is not an object?"}
    s1 --> s2
    s3["Return emptyLedger"]
    s2 -- "Yes" --> s3
    s4["Set { box, imported, published, fresh, read…"]
    s2 --> s4
    s5["Set isPublished(ref)"]
    s4 --> s5
    s6{"the box is not a string or the imported is …?"}
    s5 --> s6
    s7["Return emptyLedger"]
    s6 -- "Yes" --> s7
    s8{"the published is not an array or !published…?"}
    s6 --> s8
    s9["Return emptyLedger"]
    s8 -- "Yes" --> s9
    s10{"the reads is not an object or !Object.value…?"}
    s8 --> s10
    s11["Return emptyLedger"]
    s10 -- "Yes" --> s11
    s12(["Return { box, imported: imported as Record…"])
    s10 --> s12
```

- Returns the empty ledger if the value is not an object.
- Sets `{ box, imported, published, fresh, read…` to the value.
- Helper **`isPublished(ref)`** — Returns whether the reference is an object and the reference's sha256 is a string and the reference's bytes is a number and `typeo…`.
- Returns the empty ledger if the box is not a string or the imported is not an object or `!Object.values(imported).every((at) => typeof at === "string")`.
- Returns the empty ledger if the published is not an array or `!published.every(isPublished)` or the fresh is not an array or `!fresh.every((item) => typeof item === "string")`.
- Returns the empty ledger when the reads is not an object or `!Object.values(reads).every(isFormat)`, otherwise returns an object containing `box` and `published`.

*Source: [warm.ts:115–124](../../../../../packages/vibestack/src/remote/warm.ts#L115-L124)*

### `readLedger(file)`

*Takes `file` (text); returns `Ledger`.*

- Tries to delegates to `parseLedger(JSON.parse(fs.readFileSync(file, "utf8")))`; if that fails, returns the empty ledger.

*Source: [warm.ts:126–128](../../../../../packages/vibestack/src/remote/warm.ts#L126-L128)*

### `updateLedger(file, change)`

Rewrites the ledger under its lock, unless `change` hands back the ledger it was given: every worktree of the box harvests into it.

*Takes `file` (text) and `change` (function returning `Ledger`).*

Delegates to `withLock(`${file}.lock`, () => { const before = readLedger(file); const after = change(…`.

*Source: [warm.ts:131–138](../../../../../packages/vibestack/src/remote/warm.ts#L131-L138)*

### `writtenFormat(dir, names)`

The format of the newest of `names` in `dir` that is an entry at all: what the cache.ts serving that directory writes now.

*Takes `dir` (text) and `names` (list of text); returns `EntryFormat` or none.*

```mermaid
flowchart TD
    s1(["writtenFormat"])
    s2["Sorts names.map((name) = ({ name, at: statOf(…"]
    s1 --> s2
    s3["For each { name } in newestFirst.slice(0, 3)"]
    s2 --> s3
    s4(["Return null"])
    s3 --> s4
```

- Sorts `names.map((name) => ({ name, at: statOf(path.join(dir, name))?.mtimeMs ?? 0 }))`.
- Walks through each item in `newestFirst.slice(0, 3)`:
  - Tries the following:
    - Calls `entryFormat(name, fs.readFileSync(path.join(dir, name)))`.
    - Returns the format if the format exists.
    On failure: handles it with ``.
- Returns nothing (`null`).

*Source: [warm.ts:141–150](../../../../../packages/vibestack/src/remote/warm.ts#L141-L150)*

### `recentPool(pool, now)`

The pool's entries used within SPEC_KEEP_MS, as "<slug>/<name>".

*Takes `pool` (text) and `now` (number); returns list of text.*

- Sets the slugs to nothing (`undefined`).
- Tries to updates the slugs to `fs.readdirSync(pool).filter((slug) => dirOfSlug(slug) !== n…`; if that fails, returns an empty list.
- Delegates to `slugs.flatMap((slug) => entriesIn(path.join(pool, slug)) .filter((name) => now - (statO…`.

*Source: [warm.ts:153–159](../../../../../packages/vibestack/src/remote/warm.ts#L153-L159)*

### `harvest(paths, worktree, store, sharing, now?)`

Places the worktree's entries the pool lacks, and those the worktree made again since (a newer file that is not the pool's own): the worktree's cache deletes a copy it cannot read and recomputes it. An entry unused for SPEC_KEEP_MS stays out. With `sharing`, the ledger learns the format each directory with such entries writes, and with "rw" the entries new to the pool, and replacements of another size, once each, as fresh: without a store to publish to nothing would ever take them off that list. A box with no ledger it can read (one upgraded from an older ledger, or sharing for the first time) lists the pool's recent entries too, once: harvests never find them new. Returns how many were new.

*Takes `paths` (`DepotPaths`), `worktree` (text), `store` (`Depot["store"]`), `sharing` (`PackRemote["mode"]` or none), and optional `now` (number); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["harvest"])
    s2["Set fresh"]
    s1 --> s2
    s3["Set written"]
    s2 --> s3
    s4["For each dir in specDirs(worktree)"]
    s3 --> s4
    s5{"the sharing exists?"}
    s4 --> s5
    s6["updateLedger(paths.ledger, (ledger) = { con…"]
    s5 -- "Yes" --> s6
    s7(["Return fresh.length"])
    s5 --> s7
```

- Sets the fresh to an empty list.
- Sets the written to an empty object.
- Walks through each directory in `specDirs(worktree)`:
  - Calls `entriesIn(path.join(worktree, dir))`.
  - When the names is non-empty:
    - Calls `slugOf(dir)`.
    - Builds a temporary path alongside the destination.
    - Creates directory `to`.
    - Calls `namesIn(to)`.
    - Sets the made to an empty list.
    - Walks through each name in the names:
      - Builds a temporary path alongside the destination.
      - Calls `statOf(from)`.
      - Sets the held to `statOf(path.join(to, name))` when the mine exists and the have already contains the name, otherwise nothing (`null`).
      - When the mine exists or `(held ? Math.floor(mine.mtimeMs) <= Math.floor(held.mtimeMs) || (mine.dev === held.dev && mine.ino === held.ino) : now - mine.mtim…`:
        - When the held exists and the store is "copied" and the mine's size is the held's size:
          - Calls `giveTimes(path.join(to, name), mine)`.
        - Otherwise:
          - If `place(from, path.join(to, name), { store, replace: held` is not `null })` and the mine's size is not the held's size, appends the name to the made.
    - Appends `...made.map((name) => `${slug}/${name}`)` to the fresh.
    - Sets the format to `writtenFormat(to, made)` when the sharing exists and the made is non-empty, otherwise nothing (`null`).
    - If the format exists, updates `written[slug] = format`.
- If the sharing exists, awaits `updateLedger(paths.ledger, (ledger) => { const listed = new Set(ledger.fresh); const of…` (Rewrites the ledger under its lock, unless `change` hands back the ledger it was given: every worktree of the box harvests into it.).
- Returns the fresh's length.

*Source: [warm.ts:173–204](../../../../../packages/vibestack/src/remote/warm.ts#L173-L204)*

### `ledgerAfter(before, returned, now)`

Pure. The ledger after one exchange: what the exchange returned, whole, plus the entries harvested while it ran and the formats harvests have learned.

*Takes `before` (`Ledger`), `returned` (`Ledger`), and `now` (`Ledger`); returns `Ledger`.*

Sets the known to `new Set(before.fresh)`, then returns `{ ...returned, fresh: [...new Set([...returned.fresh, ...now.fresh.filter((item) => !know…`.

*Source: [warm.ts:207–210](../../../../../packages/vibestack/src/remote/warm.ts#L207-L210)*

### `NOTHING_SHARED`

| Key | Value |
| :--- | :--- |
| `pulled` | 0 |
| `pulledBytes` | 0 |
| `pushed` | 0 |
| `pushedBytes` | 0 |
| `rejected` | 0 |
| `landed` | 0 |
| `merged` | 0 |
| `trouble` | null |

*Source: [warm.ts:214](../../../../../packages/vibestack/src/remote/warm.ts#L214)*

### `plus(a, b)`

*Takes `a` (`ShareTotals`) and `b` (`ShareTotals`); returns `ShareTotals`.*

Returns an object containing `pulled`, `pulledBytes`, and `pushed`.

*Source: [warm.ts:215–218](../../../../../packages/vibestack/src/remote/warm.ts#L215-L218)*

### `swapPacks(paths, repoKey, node, packs, deadline)`

One exchange for a repository, done by `deadline` (epoch ms) whether it waits for another run's exchange or runs: null when that one held its turn past the deadline.

*Takes `paths` (`DepotPaths`), `repoKey` (text), `node` (text), `packs` (`PackRemote`), and `deadline` (number); asynchronously returns `ShareTotals` or none.*

Delegates to `withLockBy(`${paths.ledger}.exchange`, deadline, async () => { const before = readLedge…`.

*Source: [warm.ts:242–249](../../../../../packages/vibestack/src/remote/warm.ts#L242-L249)*

### `pullPool(want, cancelled, ms?)`

One exchange before seeding, so a fresh box starts with other boxes' spec results: over within `ms` however long another run holds the exchange, and at once when `cancelled` resolves. Never throws: what went wrong is its `trouble`.

*Takes `want` (`Pick<WarmWant, "depot" | "repoKey" | "node" | "packs">`), `cancelled` (async any value), and optional `ms` (number); asynchronously returns `ShareTotals`.*

Sets `{ packs }` to the want, returns the nothing shared (`NOTHING_SHARED`) if the packs is missing, calls `swapPacks(depotPaths(want.depot, want.repoKey), want.repoKey, want.node, packs, Date.no…`, and races `[swapped, cancelled.then(() => NOTHING_SHARED)]` and takes whichever finishes first.

*Source: [warm.ts:255–261](../../../../../packages/vibestack/src/remote/warm.ts#L255-L261)*

### `around(want, child, everyMs?)`

Runs for as long as `child` does: every `everyMs`, and once after it exits whatever its exit code, harvests the worktree into the pool and, with a PackRemote, exchanges packs. Harvests never wait for an exchange; exchanges of one repository take turns across the box's runs, each over within `everyMs`, the last within LAST_SHARE_MS. The run gets one line for all of it once the command is over, with the first thing that went wrong, and none when nothing was seeded, harvested or exchanged.

*Takes `want` (`WarmWant`), `child` (`{ readonly exited: Promise<unknown> }`), and optional `everyMs` (number); returns `Warming`.*

- Calls `depotPaths(want.depot, want.repoKey)`.
- Sets the sharing to `want.packs?.mode` (falling back to nothing (`null`)).
- Sets the harvested to 0.
- Sets the shared to the want's initial (falling back to the nothing shared (`NOTHING_SHARED`)).
- Sets the failure to nothing (`null`).
- Helper **`failed(error)`** — Updates `failure ??= (error as Error).message`.
- Calls `Promise.resolve()`.
- Calls `Promise.resolve()`.
- Sets the over to false.
- Helper **`gather()`** — Returns `harvests = harvests.then(async () => { harvested += await harvest(paths, want.worktree, w…`.
- Helper **`share(ms)`** — Sets `{ packs }` to the want, then returns the exchanges when the packs is missing, otherwise returns `exchanges = exchanges.then(async () => { shared = plus(shared, await swapPacks(paths, wan…`.
- Calls `setInterval(() => { void gather().then(() => (over ? undefined : share(everyMs))); }, e…`.
- Calls `child.exited.catch(() => undefined).then(() => { over = true; clearInterval(timer); ret…`.
- Calls `gathered.then((): WarmReport => { const { pulled, pulledBytes, pushed, pushedBytes, rej…`.
- Returns `{ report, shared: gathered.then(() => share(LAST_SHARE_MS)) }`.

*Source: [warm.ts:272–305](../../../../../packages/vibestack/src/remote/warm.ts#L272-L305)*
