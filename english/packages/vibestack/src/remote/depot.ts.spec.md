# depot.ts

*Source: [packages/vibestack/src/remote/depot.ts](../../../../../packages/vibestack/src/remote/depot.ts) · TypeScript · rev `07e2b77229d4`*

## Overview

```mermaid
flowchart LR
    ROOT["ROOT"]
    HOME["HOME"]
    links["links"]
    unlink["unlink"]
    openDepot["openDepot"]
    readProbe["readProbe"]
    depotEnv["depotEnv"]
    depotPaths["depotPaths"]
    gcDepot["gcDepot"]
    trim["trim"]
    installedFrom["installedFrom"]
    dirsUnder["dirsUnder"]
    pruneStore["pruneStore"]
    younger["younger"]
    upkeep["upkeep"]
    forgetOldState["forgetOldState"]
    ROOT --> HOME
    links --> unlink
    openDepot --> readProbe
    depotEnv --> depotPaths
    gcDepot --> trim
    installedFrom --> dirsUnder
    pruneStore --> depotPaths
    pruneStore --> younger
    upkeep --> forgetOldState
    upkeep --> pruneStore
```

## Data Shapes & Contracts

### `Depot` *(Data Shape)* · [depot.ts:35–39](../../../../../packages/vibestack/src/remote/depot.ts#L35-L39)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **store** | "linked" or "copied" | required, read-only |

### `Probe` *(Data Shape)* · [depot.ts:41](../../../../../packages/vibestack/src/remote/depot.ts#L41)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **home** | text | required, read-only |
| **device** | number | required, read-only |

### `Aged` *(Data Shape)* · [depot.ts:188](../../../../../packages/vibestack/src/remote/depot.ts#L188)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required, read-only |
| **bytes** | number | required, read-only |
| **mtimeMs** | number | required, read-only |

### `Share` *(Data Shape)* · [depot.ts:206–212](../../../../../packages/vibestack/src/remote/depot.ts#L206-L212)

What is kept or removed together, and how to find the group a file belongs to.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required, read-only |
| **keepMs** | number | required, read-only |
| **capBytes** | number | required, read-only |
| **owned** | function returning yes/no flag | required, read-only |
| **groupOf** | function returning text | required, read-only |

### `Upkeep` *(Data Shape)* · [depot.ts:344–354](../../../../../packages/vibestack/src/remote/depot.ts#L344-L354)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **depot** | `Depot` | required, read-only |
| **repoKey** | text | required, read-only |
| **home** | text | required, read-only |
| **state** | text | required, read-only |
| **alone** | function returning yes/no flag | required, read-only |
| **env** | `NodeJS.ProcessEnv` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DepotPaths`** | type | `ReturnType<typeof depotPaths>` | [depot.ts:56](../../../../../packages/vibestack/src/remote/depot.ts#L56) |

## Behavior

### `HOME`

Calls `os.homedir()`.

*Source: [depot.ts:19](../../../../../packages/vibestack/src/remote/depot.ts#L19)*

### `ROOT`

Builds a temporary path alongside the destination.

*Source: [depot.ts:20](../../../../../packages/vibestack/src/remote/depot.ts#L20)*

### `SPEC_KEEP_MS`

A spec result nobody used for this long leaves the pool, and is not taken back from a worktree that still holds it.

*Returns number.*

Sets the spec keep milliseconds (`SPEC_KEEP_MS`) to `30 * DAY_MS`.

*Source: [depot.ts:23](../../../../../packages/vibestack/src/remote/depot.ts#L23)*

### `depotPaths(depot, repoKey)`

The paths of one repository's share of the depot.

*Takes `depot` (`Depot`) and `repoKey` (text); returns `{ store: any; turbo: any; pool: any; ledger: any; provisioned: any; cache: any; storeLock: any; }`.*

Returns an object containing `store` and `turbo`.

*Source: [depot.ts:44–54](../../../../../packages/vibestack/src/remote/depot.ts#L44-L54)*

### `slugOf(dir)`

A spec cache directory's name in the pool: its worktree-relative path with "/" as "~".

*Takes `dir` (text); returns text.*

Joins `dir.split("/")` with "~".

*Source: [depot.ts:59](../../../../../packages/vibestack/src/remote/depot.ts#L59)*

### `dirOfSlug(slug)`

The worktree-relative directory a pool slug names; null for one that could leave the worktree, lies under node_modules or a hidden directory, or is not a spec cache.

*Takes `slug` (text); returns text or none.*

Splits `slug` on "~", checks whether every item in the parts satisfies the part is not "" and `!part.includes("/")` and `specPathPar…`, and returns whether the safe exists and `parts.includes(".spec-cache") ? parts.join("/") : null`.

*Source: [depot.ts:62–66](../../../../../packages/vibestack/src/remote/depot.ts#L62-L66)*

### `unlink(file)`

*Takes `file` (text).*

- Tries to call `fs.unlinkSync(file)`; if that fails, handles it with ``.

*Source: [depot.ts:68](../../../../../packages/vibestack/src/remote/depot.ts#L68)*

### `links(from, toDir)`

*Takes `from` (text) and `toDir` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Tries the following:
  - Creates directory `from`.
  - Writes file `source`.
  - Calls `fs.linkSync(source, target)`.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards:
    - Calls `unlink(source)`.
    - Calls `unlink(target)`.

*Source: [depot.ts:70–84](../../../../../packages/vibestack/src/remote/depot.ts#L70-L84)*

### `readProbe(file)`

*Takes `file` (text); returns `Probe` or none.*

- Tries the following:
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - Returns an object containing `home`, `root`, `device`, and `store` if the value's home is a string and the value's root is a string and the value's device is a number and `(value.store` is `"linked" || value.…`.
  On failure: handles it with ``.
- Returns nothing (`null`).

*Source: [depot.ts:86–94](../../../../../packages/vibestack/src/remote/depot.ts#L86-L94)*

### `openDepot(home, worktree, state?)`

The depot for a worktree: `<home>/.vibestack-depot` (the laptop's home, which boxes mirror) when a hard link from it reaches the worktree's directory, else `<state>/depot`. A probe that reached it is kept in `<state>/depot.json` per laptop home and device; one that did not is asked again by the next run, so a passing failure never leaves a box copying for good.

*Takes `home` (text), `worktree` (text), and optional `state`; returns `Depot`.*

- Gets the parent directory of `worktree`.
- Sets the device to `fs.statSync(parent).dev`.
- Builds a temporary path alongside the destination.
- Calls `readProbe(file)`.
- Returns `{ root: known.root, store: known.store }` if the known exists and the known's home is the home and the known's device is the device and `fs.existsSync(known.root)`.
- Sets the wanted to whether `SAFE_HOME.test(home)` and `path.resolve(home)` is the home and the home is not `"/" ? path.join(hom…`.
- Builds a temporary path alongside the destination.
- Sets the root to the wanted when the wanted exists and `links(wanted, parent)`, otherwise the fallback.
- Sets the store to "linked" when the root is the wanted or `links(fallback, parent)`, otherwise "copied".
- When the root is the wanted:
  - Creates directory `state`.
  - Writes file `file`.
- Returns `root` and `store`.

*Source: [depot.ts:103–118](../../../../../packages/vibestack/src/remote/depot.ts#L103-L118)*

### `depotRoots(state?)`

The depots this box has: the one a probe placed under a laptop's home, and its own fallback.

*Takes optional `state`; returns list of text.*

Sets the probed to `readProbe(path.join(state, "depot.json"))?.root`, then filters `[...new Set([...(probed ? [probed] : []), path.join(state, "depot")])]` to items where `fs.existsSync(root)`.

*Source: [depot.ts:121–124](../../../../../packages/vibestack/src/remote/depot.ts#L121-L124)*

### `dirsUnder(root, depth, enters?)`

Worktree-relative directories down to `depth` levels below `root` ("" for itself), entering only those `enters` accepts: by default all outside node_modules and .git.

*Takes `root` (text), `depth` (number), and optional `enters` (function returning yes/no flag); returns list of text.*

```mermaid
flowchart TD
    s1(["dirsUnder"])
    s2["Set out"]
    s1 --> s2
    s3["Set walk(rel, left)"]
    s2 --> s3
    s4["walk(, depth)"]
    s3 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Sets the out to an empty list.
- Helper **`walk(rel, left)`:**
  - Appends the direction to the out.
  - Returns if the left is 0.
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(path.join(root, rel), { withFileTypes: true …`; if that fails, returns.
  - Walks through each entry in the entries:
    - If `entry.isDirectory()` and `enters(entry.name)`, calls `walk(rel ? `${rel}/${entry.name}` : entry.name, left - 1)`.
- Calls `walk("", depth)`.
- Returns the out.

*Source: [depot.ts:127–140](../../../../../packages/vibestack/src/remote/depot.ts#L127-L140)*

### `turboCache(worktree, home?)`

The machine's shared Turbo remote cache, when any turbo.json in the worktree (three levels deep, outside node_modules) names it: thenetwork's lives in tools/vibestack, not at the root. With the box token when the machine has one, so what a box writes stays in the box namespace.

*Takes `worktree` (text) and optional `home`; returns `BoxCache` or none.*

- Calls `boxCache(home)`.
- Returns nothing (`null`) if the cache is missing.
- Helper **`names(dir)`:**
  - Tries to returns `(JSON.parse(fs.readFileSync(path.join(worktree, dir, "turbo.json"), "utf8")) as { remoteC…`; if that fails, returns false.
- Returns `dirsUnder(worktree, 3).some(names) ? cache : null`.

*Source: [depot.ts:148–157](../../../../../packages/vibestack/src/remote/depot.ts#L148-L157)*

### `linkTurboCache(worktree, target)`

Makes the worktree's .turbo/cache, where Turbo keeps its local cache unless told otherwise, the depot's for the repository, so every worktree of the box shares it and it outlives the worktree, when git ignores it there. A directory, not TURBO_CACHE_DIR: a variable reaches every turbo the commands start, scratch projects in tests included. False where git would see the link as a new file to bring back: TURBO_CACHE_DIR does it there.

*Takes `worktree` (text) and `target` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["linkTurboCache"])
    s2["Builds path from worktree / .turbo / cache"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Set ignored"]
    s3 --> s4
    s5{"the ignored is missing?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Creates directory target"]
    s5 --> s7
    s8["fs.rmSync(link, { recursive: true, force: tru…"]
    s7 --> s8
    s9["Creates directory path.dirname(link)"]
    s8 --> s9
    s10["fs.symlinkSync(target, link)"]
    s9 --> s10
    s11(["Return true"])
    s10 --> s11
```

- Builds a temporary path alongside the destination.
- Tries to returns true if `fs.readlinkSync(link)` is the target; if that fails, handles it with ``.
- Sets the ignored to whether `spawnSync("git", ["-C", worktree, "check-ignore", "-q", ".turbo/cache"]).status` is `…`.
- Returns false if the ignored is missing.
- Creates directory `target`.
- Calls `fs.rmSync(link, { recursive: true, force: true })`.
- Creates directory `path.dirname(link)`.
- Calls `fs.symlinkSync(target, link)`.
- Returns true.

*Source: [depot.ts:165–175](../../../../../packages/vibestack/src/remote/depot.ts#L165-L175)*

### `depotEnv(want)`

The environment every setup, provision and command of the worktree runs with: the depot's stores and cache home, and the pinned Node first on PATH.

*Takes `want` (`{ readonly depot: Depot; readonly repoKey: string; readonly…`); returns `Record<string, string> & { PATH: string; }`.*

Calls `depotPaths(want.depot, want.repoKey)` (The paths of one repository's share of the depot.), then returns an object containing `npm_config_store_dir` and `TURBO_CACHE_DIR`.

*Source: [depot.ts:178–186](../../../../../packages/vibestack/src/remote/depot.ts#L178-L186)*

### `filesIn(dir)`

*Takes `dir` (text); asynchronously returns list of `Aged`.*

- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `await fs.promises.readdir(dir, { withFileTypes: true })`; if that fails, returns an empty list.
- Runs `entries.map(async (entry): Promise<Aged[]> => { const file …` concurrently.
- Delegates to `nested.flat()`.

*Source: [depot.ts:190–203](../../../../../packages/vibestack/src/remote/depot.ts#L190-L203)*

### `turboHash(file)`

A Turbo artifact is three files named by its hash; a hit rewrites only its manifest, so the newest of the three says when it was last used.

*Takes `file` (text).*

Builds a temporary path alongside the destination.

*Source: [depot.ts:215](../../../../../packages/vibestack/src/remote/depot.ts#L215)*

### `trim(share, now, until, startedWall)`

Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.

*Takes `share` (`Share`), `now` (number), `until` (number), and `startedWall` (number); asynchronously returns `{ freed: number; finished: boolean; }`.*

```mermaid
flowchart TD
    s1(["trim"])
    s2["Set groups"]
    s1 --> s2
    s3["For each f in (await filesIn(share.dir)).filt…"]
    s2 --> s3
    s4["Set kept"]
    s3 --> s4
    s5["Set freed"]
    s4 --> s5
    s6["For each group in [...groups.values()].sort((…"]
    s5 --> s6
    s7(["Return { freed, finished: true }"])
    s6 --> s7
```

- Sets the groups to `new Map<string, { files: string[]; bytes: number; mtimeMs: number }>()`.
- Walks through each `f` in `(await filesIn(share.dir)).filter((aged) => share.owned(age…`:
  - Calls `share.groupOf(f.file)`.
  - Looks up the key in the groups.
  - When the group is missing:
    - Updates the group to `{ files: [], bytes: 0, mtimeMs: 0 }`.
    - Saves the key in the groups.
  - Appends its file to the group's files.
  - Updates `group.bytes += f.bytes`.
  - If its mtime milliseconds exceeds the group's mtime milliseconds, updates `group.mtimeMs = f.mtimeMs`.
- Sets the kept to 0.
- Sets the freed to 0.
- Walks through each group in `[...groups.values()].sort((a, b) => b.mtimeMs - a.mtimeMs)`:
  - When the now minus its mtime milliseconds is at most the share's keep milliseconds and `kept + group.bytes` is at most the share's cap bytes:
    - Updates `kept += group.bytes`.
    - Skips to the next iteration.
  - Returns `{ freed, finished: false }` if `now + (Date.now() - startedWall)` exceeds the until.
  - Walks through each file in its files:
    - Tries to await `fs.promises.rm(file, { force: true })`; if that fails, handles it with ``.
  - Updates `freed += group.bytes`.
- Returns `{ freed, finished: true }`.

*Source: [depot.ts:221–243](../../../../../packages/vibestack/src/remote/depot.ts#L221-L243)*

### `younger(file, now, ms)`

*Takes `file` (text), `now` (number), and `ms` (number); returns yes/no flag.*

- Tries to returns whether the now minus `fs.statSync(file).mtimeMs` is below the milliseconds; if that fails, returns false.

*Source: [depot.ts:245](../../../../../packages/vibestack/src/remote/depot.ts#L245)*

### `acquireGcClaim(claim, now)`

*Takes `claim` (text) and `now` (number); returns yes/no flag.*

- For let tries = 0; tries < 2; tries++:
  - Tries the following:
    - Calls `fs.openSync(claim, "wx")`.
    - Calls `fs.closeSync(fd)`.
    - Returns true.
    If `error (error)` occurs:
      - Throws `error` if `(error as NodeJS.ErrnoException).code` is not "EEXIST".
      - Returns false if `younger(claim, now, GC_CLAIM_MS)`.
      - Calls `fs.rmSync(claim, { force: true })`.
- Returns false.

*Source: [depot.ts:247–260](../../../../../packages/vibestack/src/remote/depot.ts#L247-L260)*

### `gcDepot(root, now, until?)`

At most once a day, by one process at a time: spec pool entries untouched for 30 days and Turbo artifacts not hit for 14 days go, then the oldest of each repository's share until it fits its cap. Stops at `until`; the day counts from a pass that finished, so one cut short is taken up by the next run. Null when a pass finished within the last day or another is under way.

*Takes `root` (text), `now` (number), and optional `until` (number); asynchronously returns `{ freedBytes: number; finished: boolean; }` or none.*

```mermaid
flowchart TD
    s1(["gcDepot"])
    s2["Builds path from root / gc-at"]
    s1 --> s2
    s3["Builds path from root / gc-claim"]
    s2 --> s3
    s4{"younger(stamp, now, DAY_MS) or younger(clai…?"}
    s3 --> s4
    s5["Return null"]
    s4 -- "Yes" --> s5
    s6["Creates directory root"]
    s4 --> s6
    s7{"!acquireGcClaim(claim, now)?"}
    s6 --> s7
    s8["Return null"]
    s7 -- "Yes" --> s8
    s9["Date.now()"]
    s7 --> s9
    s10["Guaranteed cleanup block"]
    s9 --> s10
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Returns nothing (`null`) if `younger(stamp, now, DAY_MS)` or `younger(claim, now, GC_CLAIM_MS)`.
- Creates directory `root`.
- Returns nothing (`null`) if `!acquireGcClaim(claim, now)`.
- Calls `Date.now()`.
- Runs with guaranteed cleanup:
  - Helper **`repos(kind)`:**
    - Tries to lists entries in directory `path.join(root, kind)`; if that fails, returns an empty list.
  - Sets the shares to `[ ...(await repos("spec")).map((repo) => { const pool = path.join(root, "spec", rep…`.
  - Sets the freed bytes to 0.
  - Walks through each share in the shares:
    - Awaits `trim(share, now, until, startedWall)` (Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.).
    - Updates `freedBytes += freed`.
    - Returns `freedBytes` and `finished` if the finished is missing.
  - Writes file `stamp`.
  - Returns `{ freedBytes, finished: true }`.
  Always afterwards: calls `fs.rmSync(claim, { force: true })`.

*Source: [depot.ts:269–297](../../../../../packages/vibestack/src/remote/depot.ts#L269-L297)*

### `installedFrom(worktree, store)`

Whether any install under a worktree (its own, or one a tool keeps up to INSTALL_DEPTH below) was made from the pnpm store under `store`.

*Takes `worktree` (text) and `store` (text); returns yes/no flag.*

Checks whether any item in `dirsUnder(worktree, INSTALL_DEPTH)` satisfies `{ try { const from = /^storeDir: ["']?([^"'\n]+)/m…`.

*Source: [depot.ts:300–307](../../../../../packages/vibestack/src/remote/depot.ts#L300-L307)*

### `forgetOldState(home, state, ownHome?)`

Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.

*Takes `home` (text), `state` (text), and optional `ownHome` (yes/no flag).*

```mermaid
flowchart TD
    s1(["forgetOldState"])
    s2["Set keys"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["For each key in keys"]
    s3 --> s4
    s5["fs.rmSync(path.join(state, provisioned), { re…"]
    s4 --> s5
    s6["Builds path from home / .local / share / pnpm…"]
    s5 --> s6
    s7{"the own home is missing or !fs.existsSync(s…?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["keys.flatMap((key) = { try { return [fs.readF…"]
    s7 --> s9
    s10{"!worktrees.some((worktree) = installedFrom(…?"}
    s9 --> s10
    s11["fs.rmSync(store, { recursive: true, force: …"]
    s10 -- "Yes" --> s11
```

- Sets the keys to nothing (`undefined`).
- Tries to updates the keys to `fs.readdirSync(path.join(state, "state"))`; if that fails, updates the keys to an empty list.
- Walks through each key in the keys:
  - Calls `fs.rmSync(path.join(state, "state", key, "setup"), { force: true })`.
- Calls `fs.rmSync(path.join(state, "provisioned"), { recursive: true, force: true })`.
- Builds a temporary path alongside the destination.
- Returns if the own home is missing or `!fs.existsSync(store)`.
- Calls `keys.flatMap((key) => { try { return [fs.readFileSync(path.join(state, "state", key, "o…`.
- If `!worktrees.some((worktree) => installedFrom(worktree, store))`, calls `fs.rmSync(store, { recursive: true, force: true })`.

*Source: [depot.ts:315–324](../../../../../packages/vibestack/src/remote/depot.ts#L315-L324)*

### `pruneStore(depot, repoKey, now, alone, env)`

`pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.

*Takes `depot` (`Depot`), `repoKey` (text), `now` (number), `alone` (function returning yes/no flag), and `env` (`NodeJS.ProcessEnv`).*

- Calls `depotPaths(depot, repoKey)` (The paths of one repository's share of the depot.).
- Builds a temporary path alongside the destination.
- Returns if the depot's store is not "linked" or `!fs.existsSync(paths.store)` or `younger(stamp, now, PRUNE_EVERY_MS)`.
- When `!fs.existsSync(stamp)`:
  - Writes file `stamp`.
  - Returns.
- Awaits `withLock(paths.storeLock, async () => { if (!alone() || younger(stamp, now, PRUNE_EVERY…`.

*Source: [depot.ts:332–342](../../../../../packages/vibestack/src/remote/depot.ts#L332-L342)*

### `upkeep(want, now?)`

After a run, for the next ones: the depot's daily trim, with it what an upgraded box no longer reads while no other job runs, and the pnpm store's weekly prune.

*Takes `want` (`Upkeep`) and optional `now` (number).*

If `(await gcDepot(want.depot.root, now))?.finished` and `want.alone()`, calls `forgetOldState(want.home, want.state)` (Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.), then awaits `pruneStore(want.depot, want.repoKey, now, want.alone, want.env)` (`pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.).

*Source: [depot.ts:357–360](../../../../../packages/vibestack/src/remote/depot.ts#L357-L360)*
