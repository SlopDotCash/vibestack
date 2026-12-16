# depot.ts

*Source: [packages/vibestack/src/remote/depot.ts](../../../../../packages/vibestack/src/remote/depot.ts) · TypeScript · rev `07e2b77229d4`*

## Types & Contracts

- **`Depot`** *(interface)* — readonly `root: string`, readonly `store: "linked" | "copied"` · [depot.ts:35–39](../../../../../packages/vibestack/src/remote/depot.ts#L35-L39)
- **`Probe`** *(interface)* — readonly `home: string`, readonly `device: number` · [depot.ts:41](../../../../../packages/vibestack/src/remote/depot.ts#L41)
- **`DepotPaths`** *(type)* — ReturnType<typeof depotPaths> · [depot.ts:56](../../../../../packages/vibestack/src/remote/depot.ts#L56)
- **`Aged`** *(interface)* — readonly `file: string`, readonly `bytes: number`, readonly `mtimeMs: number` · [depot.ts:188](../../../../../packages/vibestack/src/remote/depot.ts#L188)
- **`Share`** *(interface)* — What is kept or removed together, and how to find the group a file belongs to. (readonly `dir: string`, readonly `keepMs: number`, readonly `capBytes: number`, readonly `owned: (file: string) => boolean`, readonly `groupOf: (file: string) => string`) · [depot.ts:206–212](../../../../../packages/vibestack/src/remote/depot.ts#L206-L212)
- **`Upkeep`** *(interface)* — readonly `depot: Depot`, readonly `repoKey: string`, readonly `home: string`, readonly `state: string`, readonly `alone: () => boolean`, readonly `env: NodeJS.ProcessEnv` · [depot.ts:344–354](../../../../../packages/vibestack/src/remote/depot.ts#L344-L354)

## Behavior

### `HOME`

Calls `os.homedir()`.

*Source: [depot.ts:19](../../../../../packages/vibestack/src/remote/depot.ts#L19)*

### `ROOT`

Calls `path.join(HOME, ".vibestack")`.

*Source: [depot.ts:20](../../../../../packages/vibestack/src/remote/depot.ts#L20)*

### `SPEC_KEEP_MS`

A spec result nobody used for this long leaves the pool, and is not taken back from a worktree that still holds it.

*Returns `number`.*

Sets the spec keep milliseconds (`SPEC_KEEP_MS`) to `30 * DAY_MS`.

*Source: [depot.ts:23](../../../../../packages/vibestack/src/remote/depot.ts#L23)*

### `depotPaths(depot, repoKey)`

The paths of one repository's share of the depot.

*Takes `depot` (`Depot`) and `repoKey` (`string`); returns `{ store: any; turbo: any; pool: any; ledger: any; provisioned: any; cache: any; storeLock: any; }`.*

Returns `{ store: path.join(depot.root, "pnpm-store"), turbo: path.join(depot.root, "turbo", repoK…`.

*Source: [depot.ts:44–54](../../../../../packages/vibestack/src/remote/depot.ts#L44-L54)*

### `slugOf(dir)`

A spec cache directory's name in the pool: its worktree-relative path with "/" as "~".

*Takes `dir` (`string`); returns `string`.*

Delegates to `dir.split("/").join("~")`.

*Source: [depot.ts:59](../../../../../packages/vibestack/src/remote/depot.ts#L59)*

### `dirOfSlug(slug)`

The worktree-relative directory a pool slug names; null for one that could leave the worktree, lies under node_modules or a hidden directory, or is not a spec cache.

*Takes `slug` (`string`); returns `string | null`.*

Calls `slug.split("~")`, calls `parts.every((part) => part !== "" && !part.includes("/") && specPathPart(part))`, and returns whether the safe exists and `parts.includes(".spec-cache") ? parts.join("/") : null`.

*Source: [depot.ts:62–66](../../../../../packages/vibestack/src/remote/depot.ts#L62-L66)*

### `unlink(file)`

*Takes `file` (`string`).*

- Tries to call `fs.unlinkSync(file)`; if that fails, handles it with ``.

*Source: [depot.ts:68](../../../../../packages/vibestack/src/remote/depot.ts#L68)*

### `links(from, toDir)`

*Takes `from` (`string`) and `toDir` (`string`); returns `boolean`.*

- Calls `path.join(from, `.probe-${process.pid}`)`.
- Calls `path.join(toDir, `.vibestack-depot-probe-${process.pid}`)`.
- Tries the following:
  - Calls `fs.mkdirSync(from, { recursive: true })`.
  - Calls `fs.writeFileSync(source, "")`.
  - Calls `fs.linkSync(source, target)`.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards:
    - Calls `unlink(source)`.
    - Calls `unlink(target)`.

*Source: [depot.ts:70–84](../../../../../packages/vibestack/src/remote/depot.ts#L70-L84)*

### `readProbe(file)`

*Takes `file` (`string`); returns `Probe | null`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
  - Returns `{ home: value.home, root: value.root, device: value.device, store: value.store }` if the value's home is a string and the value's root is a string and the value's device is a number and `(value.store` is `"linked" || value.…`.
  On failure: handles it with ``.
- Returns nothing (`null`).

*Source: [depot.ts:86–94](../../../../../packages/vibestack/src/remote/depot.ts#L86-L94)*

### `openDepot(home, worktree, state?)`

The depot for a worktree: `<home>/.vibestack-depot` (the laptop's home, which boxes mirror) when a hard link from it reaches the worktree's directory, else `<state>/depot`. A probe that reached it is kept in `<state>/depot.json` per laptop home and device; one that did not is asked again by the next run, so a passing failure never leaves a box copying for good.

*Takes `home` (`string`), `worktree` (`string`), and optional `state`; returns `Depot`.*

- Calls `path.dirname(worktree)`.
- Sets the device to `fs.statSync(parent).dev`.
- Calls `path.join(state, "depot.json")`.
- Calls `readProbe(file)`.
- Returns `{ root: known.root, store: known.store }` if the known exists and the known's home is the home and the known's device is the device and `fs.existsSync(known.root)`.
- Sets the wanted to whether `SAFE_HOME.test(home)` and `path.resolve(home)` is the home and the home is not `"/" ? path.join(hom…`.
- Calls `path.join(state, "depot")`.
- Sets the root to the wanted when the wanted exists and `links(wanted, parent)`, otherwise the fallback.
- Sets the store to "linked" when the root is the wanted or `links(fallback, parent)`, otherwise "copied".
- When the root is the wanted:
  - Calls `fs.mkdirSync(state, { recursive: true })`.
  - Calls `fs.writeFileSync(file, JSON.stringify({ home, device, root, store } satisfies Probe))`.
- Returns `root` and `store`.

*Source: [depot.ts:103–118](../../../../../packages/vibestack/src/remote/depot.ts#L103-L118)*

### `depotRoots(state?)`

The depots this box has: the one a probe placed under a laptop's home, and its own fallback.

*Takes optional `state`; returns `string[]`.*

Sets the probed to `readProbe(path.join(state, "depot.json"))?.root`, then delegates to `[...new Set([...(probed ? [probed] : []), path.join(state, "depot")])].filter((root) =>…`.

*Source: [depot.ts:121–124](../../../../../packages/vibestack/src/remote/depot.ts#L121-L124)*

### `dirsUnder(root, depth, enters?)`

Worktree-relative directories down to `depth` levels below `root` ("" for itself), entering only those `enters` accepts: by default all outside node_modules and .git.

*Takes `root` (`string`), `depth` (`number`), and optional `enters` (`(name: string) => boolean`); returns `string[]`.*

Sets the out to an empty list, sets the walk to `(rel: string, left: number) => { out.push(rel); if (left === 0) return; let entries…`, calls `walk("", depth)`, and returns the out.

*Source: [depot.ts:127–140](../../../../../packages/vibestack/src/remote/depot.ts#L127-L140)*

### `turboCache(worktree, home?)`

The machine's shared Turbo remote cache, when any turbo.json in the worktree (three levels deep, outside node_modules) names it: thenetwork's lives in tools/vibestack, not at the root. With the box token when the machine has one, so what a box writes stays in the box namespace.

*Takes `worktree` (`string`) and optional `home`; returns `BoxCache | null`.*

Calls `boxCache(home)`, returns nothing (`null`) if the cache is missing, sets the names to `(dir: string) => { try { return (JSON.parse(fs.readFileSync(path.join(worktree, dir…`, and returns `dirsUnder(worktree, 3).some(names) ? cache : null`.

*Source: [depot.ts:148–157](../../../../../packages/vibestack/src/remote/depot.ts#L148-L157)*

### `linkTurboCache(worktree, target)`

Makes the worktree's .turbo/cache, where Turbo keeps its local cache unless told otherwise, the depot's for the repository, so every worktree of the box shares it and it outlives the worktree, when git ignores it there. A directory, not TURBO_CACHE_DIR: a variable reaches every turbo the commands start, scratch projects in tests included. False where git would see the link as a new file to bring back: TURBO_CACHE_DIR does it there.

*Takes `worktree` (`string`) and `target` (`string`); returns `boolean`.*

- Calls `path.join(worktree, ".turbo", "cache")`.
- Tries to returns true if `fs.readlinkSync(link)` is the target; if that fails, handles it with ``.
- Sets the ignored to whether `spawnSync("git", ["-C", worktree, "check-ignore", "-q", ".turbo/cache"]).status` is `…`.
- Returns false if the ignored is missing.
- Calls `fs.mkdirSync(target, { recursive: true })`.
- Calls `fs.rmSync(link, { recursive: true, force: true })`.
- Calls `fs.mkdirSync(path.dirname(link), { recursive: true })`.
- Calls `fs.symlinkSync(target, link)`.
- Returns true.

*Source: [depot.ts:165–175](../../../../../packages/vibestack/src/remote/depot.ts#L165-L175)*

### `depotEnv(want)`

The environment every setup, provision and command of the worktree runs with: the depot's stores and cache home, and the pinned Node first on PATH.

*Takes `want` (`{ readonly depot: Depot; readonly repoKey: string; readonly…`); returns `Record<string, string> & { PATH: string; }`.*

Calls `depotPaths(want.depot, want.repoKey)` (The paths of one repository's share of the depot.), then returns `{ npm_config_store_dir: paths.store, ...(want.turboLinked ? {} : { TURBO_CACHE_DIR: paths…`.

*Source: [depot.ts:178–186](../../../../../packages/vibestack/src/remote/depot.ts#L178-L186)*

### `filesIn(dir)`

*Takes `dir` (`string`); asynchronously returns `Promise<Aged[]>`.*

- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `await fs.promises.readdir(dir, { withFileTypes: true })`; if that fails, returns an empty list.
- Runs `entries.map(async (entry): Promise<Aged[]> => { const file …` concurrently.
- Delegates to `nested.flat()`.

*Source: [depot.ts:190–203](../../../../../packages/vibestack/src/remote/depot.ts#L190-L203)*

### `turboHash(file)`

A Turbo artifact is three files named by its hash; a hit rewrites only its manifest, so the newest of the three says when it was last used.

*Takes `file` (`string`).*

Delegates to `path.join(path.dirname(file), /^[0-9a-f]+/.exec(path.basename(file))?.[0] ?? path.basen…`.

*Source: [depot.ts:215](../../../../../packages/vibestack/src/remote/depot.ts#L215)*

### `trim(share, now, until, startedWall)`

Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.

*Takes `share` (`Share`), `now` (`number`), `until` (`number`), and `startedWall` (`number`); asynchronously returns `Promise<{ freed: number; finished: boolean; }>`.*

- Sets the groups to whether `new Map<string, { files: string[]; bytes: number; mtimeMs: number }>()`.
- Walks through each f in `(await filesIn(share.dir)).filter((aged) => share.owned(age…`:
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

*Takes `file` (`string`), `now` (`number`), and `ms` (`number`); returns `boolean`.*

- Tries to returns whether the now minus `fs.statSync(file).mtimeMs` is below the milliseconds; if that fails, returns false.

*Source: [depot.ts:245](../../../../../packages/vibestack/src/remote/depot.ts#L245)*

### `acquireGcClaim(claim, now)`

*Takes `claim` (`string`) and `now` (`number`); returns `boolean`.*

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

*Takes `root` (`string`), `now` (`number`), and optional `until` (`number`); asynchronously returns `Promise<{ freedBytes: number; finished: boolean; } | null>`.*

- Calls `path.join(root, "gc-at")`.
- Calls `path.join(root, "gc-claim")`.
- Returns nothing (`null`) if `younger(stamp, now, DAY_MS)` or `younger(claim, now, GC_CLAIM_MS)`.
- Calls `fs.mkdirSync(root, { recursive: true })`.
- Returns nothing (`null`) if `!acquireGcClaim(claim, now)`.
- Calls `Date.now()`.
- Runs with guaranteed cleanup:
  - Sets the repos to `async (kind: string) => { try { return await fs.promises.readdir(path.join(root, ki…`.
  - Sets the shares to `[ ...(await repos("spec")).map((repo) => { const pool = path.join(root, "spec", rep…`.
  - Sets the freed bytes to 0.
  - Walks through each share in the shares:
    - Awaits `trim(share, now, until, startedWall)` (Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.).
    - Updates `freedBytes += freed`.
    - Returns `freedBytes` and `finished` if the finished is missing.
  - Calls `fs.writeFileSync(stamp, "")`.
  - Returns `{ freedBytes, finished: true }`.
  Always afterwards: calls `fs.rmSync(claim, { force: true })`.

*Source: [depot.ts:269–297](../../../../../packages/vibestack/src/remote/depot.ts#L269-L297)*

### `installedFrom(worktree, store)`

Whether any install under a worktree (its own, or one a tool keeps up to INSTALL_DEPTH below) was made from the pnpm store under `store`.

*Takes `worktree` (`string`) and `store` (`string`); returns `boolean`.*

Delegates to `dirsUnder(worktree, INSTALL_DEPTH).some((dir) => { try { const from = /^storeDir: ["']?…`.

*Source: [depot.ts:300–307](../../../../../packages/vibestack/src/remote/depot.ts#L300-L307)*

### `forgetOldState(home, state, ownHome?)`

Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.

*Takes `home` (`string`), `state` (`string`), and optional `ownHome` (`boolean`).*

- Sets the keys to nothing (`undefined`).
- Tries to updates the keys to `fs.readdirSync(path.join(state, "state"))`; if that fails, updates the keys to an empty list.
- Walks through each key in the keys:
  - Calls `fs.rmSync(path.join(state, "state", key, "setup"), { force: true })`.
- Calls `fs.rmSync(path.join(state, "provisioned"), { recursive: true, force: true })`.
- Calls `path.join(home, ".local", "share", "pnpm", "store")`.
- Returns if the own home is missing or `!fs.existsSync(store)`.
- Calls `keys.flatMap((key) => { try { return [fs.readFileSync(path.join(state, "state", key, "o…`.
- If `!worktrees.some((worktree) => installedFrom(worktree, store))`, calls `fs.rmSync(store, { recursive: true, force: true })`.

*Source: [depot.ts:315–324](../../../../../packages/vibestack/src/remote/depot.ts#L315-L324)*

### `pruneStore(depot, repoKey, now, alone, env)`

`pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.

*Takes `depot` (`Depot`), `repoKey` (`string`), `now` (`number`), `alone` (`() => boolean`), and `env` (`NodeJS.ProcessEnv`).*

- Calls `depotPaths(depot, repoKey)` (The paths of one repository's share of the depot.).
- Calls `path.join(depot.root, "pnpm-store-pruned")`.
- Returns if the depot's store is not "linked" or `!fs.existsSync(paths.store)` or `younger(stamp, now, PRUNE_EVERY_MS)`.
- When `!fs.existsSync(stamp)`:
  - Calls `fs.writeFileSync(stamp, "")`.
  - Returns.
- Awaits `withLock(paths.storeLock, async () => { if (!alone() || younger(stamp, now, PRUNE_EVERY…`.

*Source: [depot.ts:332–342](../../../../../packages/vibestack/src/remote/depot.ts#L332-L342)*

### `upkeep(want, now?)`

After a run, for the next ones: the depot's daily trim, with it what an upgraded box no longer reads while no other job runs, and the pnpm store's weekly prune.

*Takes `want` (`Upkeep`) and optional `now` (`number`).*

If `(await gcDepot(want.depot.root, now))?.finished` and `want.alone()`, calls `forgetOldState(want.home, want.state)` (Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.), then awaits `pruneStore(want.depot, want.repoKey, now, want.alone, want.env)` (`pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.).

*Source: [depot.ts:357–360](../../../../../packages/vibestack/src/remote/depot.ts#L357-L360)*
