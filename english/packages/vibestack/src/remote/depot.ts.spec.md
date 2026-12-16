# Module Specification: `depot.ts`

- **Source:** `packages/vibestack/src/remote/depot.ts` (TypeScript, rev `07e2b77229d4`)
- **Coverage:** 41 explained · 0 partial · 0 opaque (41 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Depot` | readonly `root: string`, readonly `store: "linked" \| "copied"` | `depot.ts:L35-L39` |
| interface | `Probe` | readonly `home: string`, readonly `device: number` | `depot.ts:L41` |
| export type | `DepotPaths` | ReturnType<typeof depotPaths> | `depot.ts:L56` |
| interface | `Aged` | readonly `file: string`, readonly `bytes: number`, readonly `mtimeMs: number` | `depot.ts:L188` |
| interface | `Share` | readonly `dir: string`, readonly `keepMs: number`, readonly `capBytes: number`, readonly `owned: (file: string) => boolean`, readonly `groupOf: (file: string) => string` — *Intent: What is kept or removed together, and how to find the group a file belongs to.* | `depot.ts:L206-L212` |
| export interface | `Upkeep` | readonly `depot: Depot`, readonly `repoKey: string`, readonly `home: string`, readonly `state: string`, readonly `alone: () => boolean`, readonly `env: NodeJS.ProcessEnv` | `depot.ts:L344-L354` |

## Behaviors

### `HOME` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `HOME`: Calls `os.homedir()`.

<details>
<summary>Details & Provenance (`depot.ts:L19`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/depot.ts:19-19` (offsets `1096..1122`, hash `39221ffff0b9`)

</details>

### `ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ROOT`: Calls `path.join(HOME, ".vibestack")`.

<details>
<summary>Details & Provenance (`depot.ts:L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/depot.ts:20-20` (offsets `1123..1166`, hash `9f37ad11f3bd`)

</details>

### `SPEC_KEEP_MS` (exported value)

- **Author intent (jsdoc):** A spec result nobody used for this long leaves the pool, and is not taken back from a worktree that still holds it.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `SPEC_KEEP_MS` to `30 * DAY_MS`.

<details>
<summary>Details & Provenance (`depot.ts:L23`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/depot.ts:23-23` (offsets `1323..1363`, hash `3bf84bb7d5cf`)

</details>

### `depotPaths` (exported function)

- **Author intent (jsdoc):** The paths of one repository's share of the depot.
- **Inputs:** `depot: Depot`, `repoKey: string`
- **Contract (declared/inferred):** Returns `{ store: any; turbo: any; pool: any; ledger: any; provisioned: any; cache: any; storeLock: any; }`

**Execution sequence:**
1. Returns `{ store: path.join(depot.root, "pnpm-store"), turbo: path.join(depot.root, "turbo", repoK…`.

<details>
<summary>Details & Provenance (`depot.ts:L44-L54`, status: explained)</summary>

- Raw return type: `{ store: any; turbo: any; pool: any; ledger: any; provisioned: any; cache: any; storeLock: any; }`
- Source span: `packages/vibestack/src/remote/depot.ts:44-54` (offsets `2103..2772`, hash `55cc39350ed2`)

</details>

### `slugOf` (exported function)

- **Author intent (jsdoc):** A spec cache directory's name in the pool: its worktree-relative path with "/" as "~".
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `dir.split("/").join("~")`.

<details>
<summary>Details & Provenance (`depot.ts:L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/depot.ts:59-59` (offsets `2925..2989`, hash `4c9dab515561`)

</details>

### `dirOfSlug` (exported function)

- **Author intent (jsdoc):** The worktree-relative directory a pool slug names; null for one that could leave the worktree, lies under node_modules or a hidden directory, or is not a spec cache.
- **Inputs:** `slug: string`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Stores as `parts`: Calls `slug.split("~")`.
2. Stores as `safe`: Calls `parts.every((part) => part !== "" && !part.includes("/") && specPathPart(part))`.
3. Returns `safe && parts.includes(".spec-cache") ? parts.join("/") : null`.

<details>
<summary>Details & Provenance (`depot.ts:L62-L66`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/depot.ts:62-66` (offsets `3164..3424`, hash `14c60f5b3ec8`)

</details>

### `unlink` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.unlinkSync(file)`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`depot.ts:L68`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/depot.ts:68-68` (offsets `3426..3519`, hash `cf3e1daa98e7`)

</details>

### `links` (function)

- **Inputs:** `from: string`, `toDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `source`: Calls `path.join(from, `.probe-${process.pid}`)`.
2. Stores as `target`: Calls `path.join(toDir, `.vibestack-depot-probe-${process.pid}`)`.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(from, { recursive: true })`.
   2. Calls `fs.writeFileSync(source, "")`.
   3. Calls `fs.linkSync(source, target)`.
   4. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.
   **Always afterwards (finally):**
      1. Calls `unlink(source)`.
      2. Calls `unlink(target)`.

<details>
<summary>Details & Provenance (`depot.ts:L70-L84`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/depot.ts:70-84` (offsets `3521..3937`, hash `41508696588d`)

</details>

### `readProbe` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Probe | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. **If** `typeof value.home === "string" && typeof value.root === "string" && typeof valu…`:
      1. Returns `{ home: value.home, root: value.root, device: value.device, store: value.store }`.
   **On failure** (`any exception`): handles via `undefined`.
2. Returns `null`.

<details>
<summary>Details & Provenance (`depot.ts:L86-L94`, status: explained)</summary>

- Raw return type: `Probe | null`
- Source span: `packages/vibestack/src/remote/depot.ts:86-94` (offsets `3939..4397`, hash `0a23b352442e`)

</details>

### `openDepot` (exported function)

- **Author intent (jsdoc):** The depot for a worktree: `<home>/.vibestack-depot` (the laptop's home, which boxes mirror) when a hard link from it reaches the worktree's directory, else `<state>/depot`. A probe that reached it is kept in `<state>/depot.json` per laptop home and device; one that did not is asked again by the next run, so a passing failure never leaves a box copying for good.
- **Inputs:** `home: string`, `worktree: string`, `state: any`
- **Contract (declared/inferred):** Returns `Depot`

**Execution sequence:**
1. Stores as `parent`: Calls `path.dirname(worktree)`.
2. Sets `device` to `fs.statSync(parent).dev`.
3. Stores as `file`: Calls `path.join(state, "depot.json")`.
4. Stores as `known`: Calls `readProbe(file)`.
5. **If** `known && known.home === home && known.device === device && fs.existsSync(known.…`:
   1. Returns `{ root: known.root, store: known.store }`.
6. Sets `wanted` to `SAFE_HOME.test(home) && path.resolve(home) === home && home !== "/" ? path.join(hom…`.
7. Stores as `fallback`: Calls `path.join(state, "depot")`.
8. Sets `root` to `wanted && links(wanted, parent) ? wanted : fallback`.
9. Sets `store` to `root === wanted || links(fallback, parent) ? "linked" : "copied"`.
10. **If** `root === wanted`:
   1. Calls `fs.mkdirSync(state, { recursive: true })`.
   2. Calls `fs.writeFileSync(file, JSON.stringify({ home, device, root, store } satisfies Probe))`.
11. Returns `{ root, store }`.

<details>
<summary>Details & Provenance (`depot.ts:L103-L118`, status: explained)</summary>

- Raw return type: `Depot`
- Source span: `packages/vibestack/src/remote/depot.ts:103-118` (offsets `4786..5691`, hash `a481e266ad69`)

</details>

### `depotRoots` (exported function)

- **Author intent (jsdoc):** The depots this box has: the one a probe placed under a laptop's home, and its own fallback.
- **Inputs:** `state: any`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `probed` to `readProbe(path.join(state, "depot.json"))?.root`.
2. Returns result of: Calls `[...new Set([...(probed ? [probed] : []), path.join(state, "depot")])].filter((root) =>…`.

<details>
<summary>Details & Provenance (`depot.ts:L121-L124`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/depot.ts:121-124` (offsets `5793..6032`, hash `27956edfee05`)

</details>

### `dirsUnder` (exported function)

- **Author intent (jsdoc):** Worktree-relative directories down to `depth` levels below `root` ("" for itself), entering only those `enters` accepts: by default all outside node_modules and .git.
- **Inputs:** `root: string`, `depth: number`, `enters: (name: string) => boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `walk` to `(rel: string, left: number) => { out.push(rel); if (left === 0) return; let entries…`.
3. Calls `walk("", depth)`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`depot.ts:L127-L140`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/depot.ts:127-140` (offsets `6208..6813`, hash `35fa39602925`)

</details>

### `turboCache` (exported function)

- **Author intent (jsdoc):** The machine's shared Turbo remote cache, when any turbo.json in the worktree (three levels deep, outside node_modules) names it: thenetwork's lives in tools/vibestack, not at the root. With the box token when the machine has one, so what a box writes stays in the box namespace.
- **Inputs:** `worktree: string`, `home: any`
- **Contract (declared/inferred):** Returns `BoxCache | null`

**Execution sequence:**
1. Stores as `cache`: Calls `boxCache(home)`.
2. **If** `!cache`:
   1. Returns `null`.
3. Sets `names` to `(dir: string) => { try { return (JSON.parse(fs.readFileSync(path.join(worktree, dir…`.
4. Returns `dirsUnder(worktree, 3).some(names) ? cache : null`.

<details>
<summary>Details & Provenance (`depot.ts:L148-L157`, status: explained)</summary>

- Raw return type: `BoxCache | null`
- Source span: `packages/vibestack/src/remote/depot.ts:148-157` (offsets `7114..7562`, hash `7cffe8fa1765`)

</details>

### `linkTurboCache` (exported function)

- **Author intent (jsdoc):** Makes the worktree's .turbo/cache, where Turbo keeps its local cache unless told otherwise, the depot's for the repository, so every worktree of the box shares it and it outlives the worktree, when git ignores it there. A directory, not TURBO_CACHE_DIR: a variable reaches every turbo the commands start, scratch projects in tests included. False where git would see the link as a new file to bring back: TURBO_CACHE_DIR does it there.
- **Inputs:** `worktree: string`, `target: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `link`: Calls `path.join(worktree, ".turbo", "cache")`.
2. **Runs protected scope** with failure handling:
   1. **If** `fs.readlinkSync(link) === target`:
      1. Returns `true`.
   **On failure** (`any exception`): handles via `undefined`.
3. Sets `ignored` to `spawnSync("git", ["-C", worktree, "check-ignore", "-q", ".turbo/cache"]).status ===…`.
4. **If** `!ignored`:
   1. Returns `false`.
5. Calls `fs.mkdirSync(target, { recursive: true })`.
6. Calls `fs.rmSync(link, { recursive: true, force: true })`.
7. Calls `fs.mkdirSync(path.dirname(link), { recursive: true })`.
8. Calls `fs.symlinkSync(target, link)`.
9. Returns `true`.

<details>
<summary>Details & Provenance (`depot.ts:L165-L175`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/depot.ts:165-175` (offsets `8020..8581`, hash `0f7ee707a681`)

</details>

### `depotEnv` (exported function)

- **Author intent (jsdoc):** The environment every setup, provision and command of the worktree runs with: the depot's stores and cache home, and the pinned Node first on PATH.
- **Inputs:** `want: { readonly depot: Depot; readonly repoKey: stri…`
- **Contract (declared/inferred):** Returns `Record<string, string> & { PATH: string; }`

**Execution sequence:**
1. Stores as `paths`: Calls `depotPaths(want.depot, want.repoKey)`. *(callee intent: The paths of one repository's share of the depot.)*
2. Returns `{ npm_config_store_dir: paths.store, ...(want.turboLinked ? {} : { TURBO_CACHE_DIR: paths…`.

<details>
<summary>Details & Provenance (`depot.ts:L178-L186`, status: explained)</summary>

- Raw return type: `Record<string, string> & { PATH: string; }`
- Source span: `packages/vibestack/src/remote/depot.ts:178-186` (offsets `8738..9199`, hash `fdb86a786e0c`)

</details>

### `filesIn` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Aged[]>`

**Execution sequence:**
1. Sets `entries` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: entries = await fs.promises.readdir(dir, { withFileTypes: true }).
   **On failure** (`any exception`):
      1. Returns `[]`.
3. Stores as `nested`: **Runs concurrently**: `entries.map(async (entry): Promise<Aged[]> => { const file …`
4. Returns result of: Calls `nested.flat()`.

<details>
<summary>Details & Provenance (`depot.ts:L190-L203`, status: explained)</summary>

- Raw return type: `Promise<Aged[]>`
- Source span: `packages/vibestack/src/remote/depot.ts:190-203` (offsets `9293..9873`, hash `56571d5e09a7`)

</details>

### `turboHash` (function)

- **Author intent (jsdoc):** A Turbo artifact is three files named by its hash; a hit rewrites only its manifest, so the newest of the three says when it was last used.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.dirname(file), /^[0-9a-f]+/.exec(path.basename(file))?.[0] ?? path.basen…`.

<details>
<summary>Details & Provenance (`depot.ts:L215`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/depot.ts:215-215` (offsets `10300..10434`, hash `2bcfe1b5187e`)

</details>

### `trim` (function)

- **Author intent (jsdoc):** Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.
- **Inputs:** `share: Share`, `now: number`, `until: number`, `startedWall: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ freed: number; finished: boolean; }>`

**Execution sequence:**
1. Sets `groups` to `new Map<string, { files: string[]; bytes: number; mtimeMs: number }>()`.
2. **Loops (for-of)** over `const f of (await filesIn(share.dir)).filter((aged) => share…`:
   1. Stores as `key`: Calls `share.groupOf(f.file)`.
   2. Stores as `group`: Calls `groups.get(key)`.
   3. **If** `!group`:
      1. Mutates state: group = { files: [], bytes: 0, mtimeMs: 0 }.
      2. Mutates state: Stores `key` → `group` in `groups`.
   4. Calls `group.files.push(f.file)`.
   5. Mutates state: group.bytes += f.bytes.
   6. **If** `f.mtimeMs > group.mtimeMs`:
      1. Mutates state: group.mtimeMs = f.mtimeMs.
3. Sets `kept` to `0`.
4. Sets `freed` to `0`.
5. **Loops (for-of)** over `const group of [...groups.values()].sort((a, b) => b.mtimeMs - a…`:
   1. **If** `now - group.mtimeMs <= share.keepMs && kept + group.bytes <= share.capBytes`:
      1. Mutates state: kept += group.bytes.
      2. **[Opaque expression]** `continue;` (`depot.ts:L237`).
   2. **If** `now + (Date.now() - startedWall) > until`:
      1. Returns `{ freed, finished: false }`.
   3. **Loops (for-of)** over `const file of group.files`:
      1. **Runs protected scope** with failure handling:
         1. Awaits `fs.promises.rm(file, { force: true })`.
         **On failure** (`any exception`): handles via `undefined`.
   4. Mutates state: freed += group.bytes.
6. Returns `{ freed, finished: true }`.

<details>
<summary>Details & Provenance (`depot.ts:L221-L243`, status: explained)</summary>

- Raw return type: `Promise<{ freed: number; finished: boolean; }>`
- Source span: `packages/vibestack/src/remote/depot.ts:221-243` (offsets `10630..11744`, hash `b44f2f0fdddb`)

</details>

### `younger` (function)

- **Inputs:** `file: string`, `now: number`, `ms: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `now - fs.statSync(file).mtimeMs < ms`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`depot.ts:L245`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/depot.ts:245-245` (offsets `11746..11886`, hash `2a6217a898bb`)

</details>

### `acquireGcClaim` (function)

- **Inputs:** `claim: string`, `now: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for)** over `let tries = 0; tries < 2; tries++`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `fd`: Calls `fs.openSync(claim, "wx")`.
      2. Calls `fs.closeSync(fd)`.
      3. Returns `true`.
      **On failure** (`error (error)`):
         1. **If** `(error as NodeJS.ErrnoException).code !== "EEXIST"`:
            1. **Throws** `error`.
         2. **If** `younger(claim, now, GC_CLAIM_MS)`:
            1. Returns `false`.
         3. Calls `fs.rmSync(claim, { force: true })`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`depot.ts:L247-L260`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/depot.ts:247-260` (offsets `11888..12314`, hash `b4a237a91f77`)

</details>

### `gcDepot` (exported function)

- **Author intent (jsdoc):** At most once a day, by one process at a time: spec pool entries untouched for 30 days and Turbo artifacts not hit for 14 days go, then the oldest of each repository's share until it fits its cap. Stops at `until`; the day counts from a pass that finished, so one cut short is taken up by the next run. Null when a pass finished within the last day or another is under way.
- **Inputs:** `root: string`, `now: number`, `until: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ freedBytes: number; finished: boolean; } | null>`

**Execution sequence:**
1. Stores as `stamp`: Calls `path.join(root, "gc-at")`.
2. Stores as `claim`: Calls `path.join(root, "gc-claim")`.
3. **If** `younger(stamp, now, DAY_MS) || younger(claim, now, GC_CLAIM_MS)`:
   1. Returns `null`.
4. Calls `fs.mkdirSync(root, { recursive: true })`.
5. **If** `!acquireGcClaim(claim, now)`:
   1. Returns `null`.
6. Stores as `startedWall`: Calls `Date.now()`.
7. **Ensures cleanup afterwards** around:
   1. Sets `repos` to `async (kind: string) => { try { return await fs.promises.readdir(path.join(root, ki…`.
   2. Sets `shares` to `[ ...(await repos("spec")).map((repo) => { const pool = path.join(root, "spec", rep…`.
   3. Sets `freedBytes` to `0`.
   4. **Loops (for-of)** over `const share of shares`:
      1. Stores as `{ freed, finished }`: Awaits `trim(share, now, until, startedWall)`. *(callee intent: Removes the groups of files `owned` accepts whose newest file was untouched for `keepMs`, then the oldest groups until the rest fit in `capBytes`. False when `until` passed first.)*
      2. Mutates state: freedBytes += freed.
      3. **If** `!finished`:
         1. Returns `{ freedBytes, finished }`.
   5. Calls `fs.writeFileSync(stamp, "")`.
   6. Returns `{ freedBytes, finished: true }`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(claim, { force: true })`.

<details>
<summary>Details & Provenance (`depot.ts:L269-L297`, status: explained)</summary>

- Raw return type: `Promise<{ freedBytes: number; finished: boolean; } | null>`
- Source span: `packages/vibestack/src/remote/depot.ts:269-297` (offsets `12712..14235`, hash `abadaaea9076`)

</details>

### `installedFrom` (function)

- **Author intent (jsdoc):** Whether any install under a worktree (its own, or one a tool keeps up to INSTALL_DEPTH below) was made from the pnpm store under `store`.
- **Inputs:** `worktree: string`, `store: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `dirsUnder(worktree, INSTALL_DEPTH).some((dir) => { try { const from = /^storeDir: ["']?…`.

<details>
<summary>Details & Provenance (`depot.ts:L300-L307`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/depot.ts:300-307` (offsets `14382..14767`, hash `99844adb0e36`)

</details>

### `forgetOldState` (exported function)

- **Author intent (jsdoc):** Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.
- **Inputs:** `home: string`, `state: string`, `ownHome: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `keys` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: keys = fs.readdirSync(path.join(state, "state")).
   **On failure** (`any exception`):
      1. Mutates state: keys = [].
3. **Loops (for-of)** over `const key of keys`:
   1. Calls `fs.rmSync(path.join(state, "state", key, "setup"), { force: true })`.
4. Calls `fs.rmSync(path.join(state, "provisioned"), { recursive: true, force: true })`.
5. Stores as `store`: Calls `path.join(home, ".local", "share", "pnpm", "store")`.
6. **If** `!ownHome || !fs.existsSync(store)`:
   1. Returns `void`.
7. Stores as `worktrees`: Calls `keys.flatMap((key) => { try { return [fs.readFileSync(path.join(state, "state", key, "o…`.
8. **If** `!worktrees.some((worktree) => installedFrom(worktree, store))`:
   1. Calls `fs.rmSync(store, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`depot.ts:L315-L324`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/depot.ts:315-324` (offsets `15228..16000`, hash `303c8c1a0c8b`)

</details>

### `pruneStore` (function)

- **Author intent (jsdoc):** `pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.
- **Inputs:** `depot: Depot`, `repoKey: string`, `now: number`, `alone: () => boolean`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `paths`: Calls `depotPaths(depot, repoKey)`. *(callee intent: The paths of one repository's share of the depot.)*
2. Stores as `stamp`: Calls `path.join(depot.root, "pnpm-store-pruned")`.
3. **If** `depot.store !== "linked" || !fs.existsSync(paths.store) || younger(stamp, now, …`:
   1. Returns `void`.
4. **If** `!fs.existsSync(stamp)`:
   1. Calls `fs.writeFileSync(stamp, "")`.
   2. Returns `void`.
5. Awaits `withLock(paths.storeLock, async () => { if (!alone() || younger(stamp, now, PRUNE_EVERY…`.

<details>
<summary>Details & Provenance (`depot.ts:L332-L342`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/depot.ts:332-342` (offsets `16442..17142`, hash `498167d7eff5`)

</details>

### `upkeep` (exported function)

- **Author intent (jsdoc):** After a run, for the next ones: the depot's daily trim, with it what an upgraded box no longer reads while no other job runs, and the pnpm store's weekly prune.
- **Inputs:** `want: Upkeep`, `now: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `(await gcDepot(want.depot.root, now))?.finished && want.alone()`:
   1. Calls `forgetOldState(want.home, want.state)`. *(callee intent: Removes what a box upgraded from before the depot still holds and nothing reads, under the box user's `home` and the agent's `state` directory (~/.vibestack): each worktree's `setup` digest, the `provisioned` markers, and, on a sandbox the runner made (`ownHome`), the pnpm store under ~/.local/share/pnpm once no worktree's node_modules was installed from it. A VM reached over ssh may be one its user works on: that store may be theirs.)*
2. Awaits `pruneStore(want.depot, want.repoKey, now, want.alone, want.env)`. *(callee intent: `pnpm store prune` on the depot's store, once a week counted from the store's first sight: packages no node_modules links to any more go. Only where node_modules hard-links the store (a copied store has no links to tell by), only while `alone` says no other job is live on the box, and under the lock every install passes through first, so a job that starts meanwhile waits rather than losing a package it just fetched.)*

<details>
<summary>Details & Provenance (`depot.ts:L357-L360`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/depot.ts:357-360` (offsets `17717..17979`, hash `0848fa59cb69`)

</details>
