# worktrees.ts

*Source: [packages/vibestack/src/worktrees.ts](../../../../packages/vibestack/src/worktrees.ts) · TypeScript · rev `b1559f5ee9fe`*

## Types & Contracts

- **`Agent`** *(type)* — (typeof AGENTS)[number] · [worktrees.ts:14](../../../../packages/vibestack/src/worktrees.ts#L14)
- **`Entry`** *(interface)* — What the registry keeps of a worktree: only what git cannot say. (`branch?: string`, `base?: string`, `createdAt: string`, `purpose?: string`, `createdBy: { agent: Agent; session?: string }`) · [worktrees.ts:18–24](../../../../packages/vibestack/src/worktrees.ts#L18-L24)
- **`Registry`** *(interface)* — `version: 1`, `worktrees: Record<string, Entry>` · [worktrees.ts:26–29](../../../../packages/vibestack/src/worktrees.ts#L26-L29)
- **`Integration`** *(type)* — "ancestor" | "cherry" | "tree" | "pr" · [worktrees.ts:47](../../../../packages/vibestack/src/worktrees.ts#L47)
- **`Class`** *(type)* — keyof typeof CLASSES · [worktrees.ts:67](../../../../packages/vibestack/src/worktrees.ts#L67)
- **`Fate`** *(type)* — "remove" | "repair" | "keep" · [worktrees.ts:71](../../../../packages/vibestack/src/worktrees.ts#L71)
- **`Facts`** *(interface)* — What git says of one worktree. (`path: string`, `head?: string`, `branch?: string`, `main: boolean`, `current: boolean`, `locked?: string`, `holds?: string`, `nested?: string`, `relink?: string`, `missing: boolean`, `offline: boolean`, `dirty: boolean`, `unpushed: number`, `stranded: number`, `integrated?: Integration`, `gone: boolean`, `longLived: boolean`, `createdAt: number`, `lastUsed: number`) · [worktrees.ts:74–94](../../../../packages/vibestack/src/worktrees.ts#L74-L94)
- **`Worktree`** *(interface)* — `class: Class`, `detail?: string`, `entry?: Entry`, `bytes?: number` · [worktrees.ts:96–101](../../../../packages/vibestack/src/worktrees.ts#L96-L101)
- **`Repo`** *(interface)* — `main: string`, `base?: string`, `worktrees: Worktree[]`, `orphans: Orphan[]` · [worktrees.ts:103–108](../../../../packages/vibestack/src/worktrees.ts#L103-L108)
- **`Orphan`** *(interface)* — A checkout an agent left of a repository that is gone; `nested` names a repository inside it holding work found nowhere else, which keeps it. (`path: string`, `nested?: string`, `bytes?: number`) · [worktrees.ts:111](../../../../packages/vibestack/src/worktrees.ts#L111)
- **`Listed`** *(interface)* — `path: string`, `head?: string`, `branch?: string`, `locked?: string`, `prunable: boolean`, `bare: boolean` · [worktrees.ts:209](../../../../packages/vibestack/src/worktrees.ts#L209)
- **`Place`** *(interface)* — A repository as seen from inside it. (`main: string`, `common: string`, `current?: string`) · [worktrees.ts:340](../../../../packages/vibestack/src/worktrees.ts#L340)
- **`Link`** *(interface)* — A checkout under a directory where agents keep worktrees; `gitdir` is absent for a full clone or non-git entry. (`top: string`, `dir: string`, `gitdir?: string`, `topHasOther?: boolean`) · [worktrees.ts:359](../../../../packages/vibestack/src/worktrees.ts#L359)
- **`MachineItem`** *(interface)* — What else fills a disk where agents work, reported with what frees it; `--machine --apply` deletes only stale Vibestack cache entries, never these. (`label: string`, `path: string`, `bytes: number`, `free: string`) · [worktrees.ts:627](../../../../packages/vibestack/src/worktrees.ts#L627)
- **`CacheCleanupItem`** *(interface)* — `label: string`, `path: string`, `bytes: number`, `reason: string` · [worktrees.ts:629](../../../../packages/vibestack/src/worktrees.ts#L629)

## Behavior

### `isAgent(value)`

*Takes `value`; returns `boolean`.*

Delegates to `AGENTS.some((agent) => agent === value)`.

*Source: [worktrees.ts:15](../../../../packages/vibestack/src/worktrees.ts#L15)*

### `classify(w, now, idleDays)`

One class per worktree, protections first.

*Takes `w` (`Facts`), `now` (`number`), and `idleDays` (`number`); returns `{ class: Class; detail?: string; }`.*

- Returns `{ class: "main" }` if `w.main`.
- Returns `{ class: "current" }` if `w.current`.
- Returns whether `{ class: "moved", detail: w.relink` is `w.path ? undefined : `now at ${tilde(w.relink)}` }` if `w.relink`.
- Returns whether `{ class: "locked", detail: w.locked || undefined }` if the w's locked is present.
- Returns `{ class: "holds", detail: tilde(w.holds) }` if `w.holds`.
- Returns `{ class: "nested", detail: tilde(w.nested) }` if `w.nested`.
- Returns `{ class: "offline" }` if `w.missing` and `w.offline`.
- Returns whether `{ class: "stranded", detail: `\`git branch <name> ${w.head}\` keeps its ${w.stranded} com…` if `w.missing` and `w.stranded`.
- Returns `{ class: "prunable" }` if `w.missing`.
- Returns `{ class: "dirty" }` if `w.dirty`.
- Returns `{ class: "recent" }` if the now minus the w's last used is below the hour (`HOUR`).
- Returns `{ class: "integrated", detail: w.integrated }` if `w.integrated`.
- Returns `{ class: "gone" }` if `w.gone`.
- Returns `{ class: "active", detail: "long-lived branch" }` if `w.longLived`.
- Returns `{ class: "idle" }` when the w's unpushed is missing and the now minus the w's last used is at least `idleDays * DAY`, otherwise returns `{ class: "active" }`.

*Source: [worktrees.ts:114–131](../../../../packages/vibestack/src/worktrees.ts#L114-L131)*

### `fate(w, idle)`

*Takes `w` (`Worktree`) and `idle` (`boolean`); returns `Fate`.*

Sets the does to `CLASSES[w.class].does`, then returns whether the does is `"idle" ? (idle ? "remove" : "keep") : does`.

*Source: [worktrees.ts:133–136](../../../../packages/vibestack/src/worktrees.ts#L133-L136)*

### `run`

Calls `promisify(execFile)`.

*Source: [worktrees.ts:138](../../../../packages/vibestack/src/worktrees.ts#L138)*

### `git(cwd, args, input?)`

*Takes `cwd` (`string`), `args` (`string[]`), and optional `input` (`string`); asynchronously returns `Promise<{ ok: boolean; out: string; }>`.*

- Tries the following:
  - When the input is present:
    - Awaits `import("./run.ts")`.
    - Awaits `exec("git", args, cwd, { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: …`.
    - Returns whether the response's status is 0 and `!res.stopped ? { ok: true, out: res.stdout } : { ok: false, out: res.…`.
  - Awaits `run("git", args, { cwd, maxBuffer: 1 << 26, env: { ...process.env, GIT_OPTIONAL_LOCKS: …`.
  - Returns `{ ok: true, out: stdout }`.
  If `error (e)` occurs:
    - Sets the failed to the e.
    - Returns whether `{ ok: false, out: failed.stderr || failed.stdout || failed.message }`.

*Source: [worktrees.ts:140–153](../../../../packages/vibestack/src/worktrees.ts#L140-L153)*

### `GIT_INVENTORY_CONCURRENCY`

*Returns `number`.*

Calls `Math.min(8, os.availableParallelism())`.

*Source: [worktrees.ts:156](../../../../packages/vibestack/src/worktrees.ts#L156)*

### `vibestackCacheRoot()`

*Returns `string`.*

Delegates to `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack")`.

*Source: [worktrees.ts:158–160](../../../../packages/vibestack/src/worktrees.ts#L158-L160)*

### `size(dir)`

Bytes a directory takes on disk, as `du` counts them; clones and hard links count in full.

*Takes `dir` (`string`); asynchronously returns `Promise<number>`.*

- Returns 0 if `!fs.existsSync(dir)`.
- Tries the following:
  - Awaits `run("du", ["-sk", "--", dir], { maxBuffer: 1 << 20 })`.
  - Returns whether `Number(stdout.split(/\s/)[0]) * 1024` or `0`.
  If `error (e)` occurs:
    - Returns whether `Number((e as { stdout?: string }).stdout?.split(/\s/)[0]) * 1024` or `0`.

*Source: [worktrees.ts:163–171](../../../../packages/vibestack/src/worktrees.ts#L163-L171)*

### `free(dir)`

*Takes `dir` (`string`); returns `number`.*

Calls `fs.statfsSync(dir)`, then returns `s.bavail * s.bsize`.

*Source: [worktrees.ts:173–176](../../../../packages/vibestack/src/worktrees.ts#L173-L176)*

### `real(p)`

*Takes `p` (`string`).*

- Tries to delegates to `fs.realpathSync(p)`; if that fails, delegates to `path.resolve(p)`.

*Source: [worktrees.ts:178](../../../../packages/vibestack/src/worktrees.ts#L178)*

### `confirmedMissing(target)`

A path that is missing for certain: its nearest existing ancestor is a readable, non-empty directory that is not a mount root, so neither an unplugged disk, an unmounted share nor a directory this user cannot enter hides it.

*Takes `target` (`string`); returns `boolean`.*

- For let dir = target; ; dir = path.dirname(dir):
  - Tries the following:
    - Calls `fs.statSync(dir)`.
    If `error (e)` occurs:
      - If `(e as NodeJS.ErrnoException).code` is "ENOENT" and `path.dirname(dir)` is not the directory, skips to the next iteration.
      - Returns false.
  - Returns false if the directory is the target or `MOUNT_ROOTS.includes(dir)`.
  - Tries to returns whether `fs.readdirSync(dir).length` exceeds 0; if that fails, returns false.

*Source: [worktrees.ts:186–197](../../../../packages/vibestack/src/worktrees.ts#L186-L197)*

### `gitdirOf(dir)`

Where a `.git` file points, resolved as git resolves it.

*Takes `dir` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `/^gitdir: (.+)$/m.exec(fs.readFileSync(path.join(dir, ".git"), "utf8"))?.[1]?.trim()`.
  - Returns `line ? path.resolve(dir, line) : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [worktrees.ts:200–207](../../../../packages/vibestack/src/worktrees.ts#L200-L207)*

### `parseList(out)`

*Takes `out` (`string`); returns `Listed[]`.*

- Sets the records to an empty list.
- Sets the current to nothing (`undefined`).
- Walks through each line in `out.split("\0")`:
  - When the line is missing:
    - Updates the current to nothing (`undefined`).
    - Skips to the next iteration.
  - Calls `line.split(" ")`.
  - Calls `rest.join(" ")`.
  - When the key is "worktree":
    - Appends `current = { path: value, prunable: false, bare: false }` to the records.
  - Otherwise:
    - When the current is missing:
      - Skips to the next iteration.
    - Otherwise:
      - When the key is "HEAD":
        - Updates `current.head = value`.
      - Otherwise:
        - When the key is "branch":
          - Updates `current.branch = value.replace(/^refs\/heads\//, "")`.
        - Otherwise:
          - When the key is "locked":
            - Updates `current.locked = value`.
          - Otherwise:
            - When the key is "prunable":
              - Updates `current.prunable = true`.
            - Otherwise:
              - If the key is "bare", updates `current.bare = true`.
- Returns the records.

*Source: [worktrees.ts:211–227](../../../../packages/vibestack/src/worktrees.ts#L211-L227)*

### `list(cwd)`

*Takes `cwd` (`string`); asynchronously returns `Promise<Listed[]>`.*

Calls `parseList((await git(cwd, ["worktree", "list", "--porcelain", "-z"])).out)`, throws an error (`git lists no worktrees for ${cwd}`) if the listed's length is missing, and returns the listed.

*Source: [worktrees.ts:229–233](../../../../packages/vibestack/src/worktrees.ts#L229-L233)*

### `adminDirs(common)`

Each linked worktree's administrative directory, by the worktree's path.

*Takes `common` (`string`); returns `Map<string, string>`.*

- Calls `path.join(common, "worktrees")`.
- Sets the found to whether `new Map<string, string>()`.
- Walks through each name in `fs.existsSync(root) ? fs.readdirSync(root) : []`:
  - Calls `path.join(root, name)`.
  - Tries to saves `real(path.dirname(path.resolve(admin, fs.readFileSync(path.…` in the found; if that fails, handles it with ``.
- Returns the found.

*Source: [worktrees.ts:236–244](../../../../packages/vibestack/src/worktrees.ts#L236-L244)*

### `times(admin)`

*Takes `admin` (`string | undefined`); returns `{ createdAt: any; lastUsed: number; }`.*

Sets the stat to whether the admin exists and `fs.statSync(admin, { throwIfNoEntry: false })`, returns `{ createdAt: 0, lastUsed: Date.now() }` if the admin is missing or the stat is missing, calls `["HEAD", "index", "logs/HEAD"].map((f) => fs.statSync(path.join(admin, f), { throwIfNoE…`, and returns whether `{ createdAt: stat.birthtimeMs || stat.ctimeMs, lastUsed: Math.max(...used) }`.

*Source: [worktrees.ts:246–251](../../../../packages/vibestack/src/worktrees.ts#L246-L251)*

### `baseRef(main)`

*Takes `main` (`string`); asynchronously returns `Promise<string | undefined>`.*

- Awaits `git(main, ["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"])`.
- If `origin.ok` and `origin.out.trim()`, delegates to `origin.out.trim()`.
- Walks through each reference in `["origin/main", "origin/master", "origin/develop", "main", …`:
  - Returns the reference if `(await git(main, ["rev-parse", "--verify", "-q", `${ref}^{commit}`])).ok`.
- Returns nothing (`undefined`).

*Source: [worktrees.ts:253–260](../../../../packages/vibestack/src/worktrees.ts#L253-L260)*

### `mergedHeads(main, baseBranch)`

The head commits of pull requests GitHub merged into the base branch, when `gh` can say; nothing offline.

*Takes `main` (`string`) and `baseBranch` (`string`); asynchronously returns `Promise<Set<string>>`.*

- Awaits `git(main, ["remote", "get-url", "origin"])`.
- Calls `onPath("gh")`.
- Returns `new Set()` if the gh is missing or the URL's ok is missing or `!url.out.includes("github.com")`.
- Tries the following:
  - Awaits `run(gh, ["pr", "list", "--state", "merged", "--base", baseBranch, "--limit", "500", "--…`.
  - Returns `new Set(stdout.split("\n").filter(Boolean))`.
  On failure:
    - Returns `new Set()`.

*Source: [worktrees.ts:263–273](../../../../packages/vibestack/src/worktrees.ts#L263-L273)*

### `worked(main, worktree, branch)`

Whether a commit was ever made in this worktree or on its branch, so a fresh checkout of the base never counts as merged work.

*Takes `main` (`string`), `worktree` (`string`), and `branch` (`string | undefined`); asynchronously returns `Promise<boolean>`.*

Runs `...(fs.existsSync(worktree) ? [git(worktree, ["log", "-g", …` and `...(branch ? [git(main, ["log", "-g", "--format=%gs", `refs…` concurrently, then delegates to `logs.some(({ ok, out }) => ok && out.split("\n").some((line) => MADE_HERE.test(line)))`.

*Source: [worktrees.ts:276–282](../../../../packages/vibestack/src/worktrees.ts#L276-L282)*

### `integration(main, head, base, baseTree, getMerged)`

*Takes `main` (`string`), `head` (`string`), `base` (`string`), `baseTree` (`string`), and `getMerged` (`() => Promise<Set<string>>`); asynchronously returns `Promise<Integration | undefined>`.*

- Returns "ancestor" if `(await git(main, ["merge-base", "--is-ancestor", head, base])).ok`.
- Awaits `git(main, ["cherry", base, head])`.
- Calls `cherry.out.split("\n").filter(Boolean)`.
- Returns "cherry" if `cherry.ok` and `lines.length` and `lines.every((line) => line.startsWith("-"))`.
- Awaits `git(main, ["merge-tree", "--write-tree", base, head])`.
- Returns "tree" if `merge.ok` and `merge.out.split("\n")[0]` is the base tree.
- Returns "pr" when `(await getMerged()).has(head)`, otherwise returns nothing (`undefined`).

*Source: [worktrees.ts:284–293](../../../../packages/vibestack/src/worktrees.ts#L284-L293)*

### `repositoriesUnder(dir)`

The git repositories in or under `dir`, its symbolic links not followed.

*Takes `dir` (`string`); asynchronously returns `Promise<string[]>`.*

Awaits `fs.promises.readdir(dir, { withFileTypes: true }).catch(() => [])`, runs `entries.filter((e) => e.isDirectory() && e.name !== ".git")…` concurrently, and returns `[...(entries.some((e) => e.name === ".git") ? [dir] : []), ...below.flat()]`.

*Source: [worktrees.ts:296–300](../../../../packages/vibestack/src/worktrees.ts#L296-L300)*

### `holdsWork(repo)`

Whether a repository holds work found nowhere else: changes, a stash, or a commit no remote holds that nothing records as received (a clone, a fast-forward or rebase onto a fetched commit, the last fetch, a shallow boundary), so a pinned checkout of someone's commit holds none and a commit whose reflog is gone still counts; one git cannot read counts.

*Takes `repo` (`string`); asynchronously returns `Promise<boolean>`.*

- Runs `git(repo, ["status", "--porcelain", "--untracked-files=norm…` and `git(repo, ["stash", "list"])` and `git(repo, ["log", "-g", "--format=%H %gs", "--all"])` and `git(repo, ["rev-parse", "--git-path", "FETCH_HEAD", "--git-…` concurrently.
- Returns true if the status' ok is missing or the stashes' ok is missing or the reflog's ok is missing or the records' ok is missing or `status.out.trim()` is not "" or `stashes.out.trim()` is not "".
- Calls `reflog.out.split("\n").filter(Boolean).map((line) => ({ commit: line.slice(0, line.inde…`.
- Sets the made to `new Set(entries.filter(({ subject }) => MADE_IN_NESTED.test(subject) && !RECEIVED.t…`.
- Runs `records.out.split("\n").filter(Boolean).map((file) => fs.pr…` concurrently.
- Sets the received to `new Set([...entries.filter(({ subject }) => RECEIVED.test(subject)).map(({ commit }…`.
- Sets the received list to `[...received]`.
- Sets the unaccounted to whether `receivedList.length > 500 ? await git(repo, ["rev-list", "--max-count=1", "--ignore…`.
- Returns !unaccounted.ok || unaccounted.out.trim() !== ".

*Source: [worktrees.ts:303–320](../../../../packages/vibestack/src/worktrees.ts#L303-L320)*

### `nestedWork(worktree)`

The first git repository among a worktree's ignored files that holds work found nowhere else, which removing the worktree would delete.

*Takes `worktree` (`string`); asynchronously returns `Promise<string | undefined>`.*

Awaits `git(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory"…`, sets the dirs to `ignored.ok ? ignored.out.split("\0").filter((entry) => entry.endsWith("/")).map((en…`, calls `(await Promise.all(dirs.map(repositoriesUnder))).flat()`, and finds the entry in `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENTORY_CONCURRENCY))` `Boolean`.

*Source: [worktrees.ts:323–328](../../../../packages/vibestack/src/worktrees.ts#L323-L328)*

### `orphanWork(orphan)`

The first repository in an orphan holding work found nowhere else; a checkout of a repository that is gone, as the orphan's own are, holds none.

*Takes `orphan` (`string`); asynchronously returns `Promise<string | undefined>`.*

Calls `(await repositoriesUnder(orphan)).filter((repo) => { const gitdir = gitdirOf(repo); ret…`, then finds the entry in `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENTORY_CONCURRENCY))` `Boolean`.

*Source: [worktrees.ts:331–337](../../../../packages/vibestack/src/worktrees.ts#L331-L337)*

### `repository(cwd)`

*Takes `cwd` (`string`); asynchronously returns `Promise<Place>`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--show-toplevel"])`.
- Sets the common out to nothing (`undefined`).
- Sets the current to nothing (`undefined`).
- When `both.ok`:
  - Calls `both.out.trim().split("\n")`.
  - Updates the common out to lines[0]?.trim() ?? ".
  - Updates the current to `lines[1]?.trim() ? real(lines[1].trim()) : undefined`.
- Otherwise:
  - Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])`.
  - Throws an error (`${cwd} is not inside a git repository`) if the common's ok is missing.
  - Updates the common out to `common.out.trim()`.
- Returns `{ main: (await list(cwd))[0].path, common: commonOut, current }`.

*Source: [worktrees.ts:342–356](../../../../packages/vibestack/src/worktrees.ts#L342-L356)*

### `agentRoots(main)`

Where agents keep worktrees: this machine's agent homes, and this repository's own places.

*Takes `main` (`string`); returns `any[]`.*

Returns `[ path.join(os.homedir(), ".codex", "worktrees"), path.join(os.homedir(), ".gemini", "ant…`.

*Source: [worktrees.ts:362–369](../../../../packages/vibestack/src/worktrees.ts#L362-L369)*

### `within(parent, dir)`

*Takes `parent` (`string`) and `dir` (`string`); returns `boolean`.*

Calls `path.relative(parent, dir)`, then returns whether the relative is not "" and the relative does not start with ".." and `!path.isAbsolute(relative)`.

*Source: [worktrees.ts:371–374](../../../../packages/vibestack/src/worktrees.ts#L371-L374)*

### `repositoryOf(gitdir)`

The repository a `.git` file names: a linked worktree's administrative directory sits in its `worktrees/`.

*Takes `gitdir` (`string`).*

Returns whether `path.basename(path.dirname(gitdir))` is `"worktrees" ? path.dirname(path.dirname(gitdir)) …`.

*Source: [worktrees.ts:377](../../../../packages/vibestack/src/worktrees.ts#L377)*

### `agentLinks(main)`

Every checkout one level or two under the agent roots; symlinks and directories holding non-git siblings are never wiped as a whole.

*Takes `main` (`string`); returns `Link[]`.*

- Sets the links to an empty list.
- Walks through each root in `agentRoots(main)`:
  - Sets the names to nothing (`undefined`).
  - Tries to updates the names to `fs.readdirSync(root)`; if that fails, skips to the next iteration.
  - Walks through each name in the names:
    - Calls `path.join(root, name)`.
    - Calls `fs.lstatSync(top, { throwIfNoEntry: false })`.
    - When the top stat exists or `!topStat.isDirectory()` or `topStat.isSymbolicLink()`:
      - Tries the following:
        - Calls `fs.lstatSync(path.join(top, ".git"), { throwIfNoEntry: false })`.
        - When `topDotGit?.isDirectory()`:
          - Appends `{ top, dir: top }` to the links.
          - Skips to the next iteration.
        - When `topDotGit?.isFile()`:
          - Appends `{ top, dir: top, gitdir: gitdirOf(top) }` to the links.
          - Skips to the next iteration.
        - Calls `fs.readdirSync(top, { withFileTypes: true })`.
        - Sets the top has other to false.
        - Sets the child links to an empty list.
        - Walks through each entry in the entries:
          - When its name is not ".DS_Store":
            - When `!entry.isDirectory()` or `entry.isSymbolicLink()`:
              - Updates the top has other to true.
              - Skips to the next iteration.
            - Calls `path.join(top, entry.name)`.
            - Calls `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`.
            - When `dotgit?.isDirectory()`:
              - Appends `top` and `dir` to the child links.
            - Otherwise:
              - When `dotgit?.isFile()`:
                - Appends `{ top, dir, gitdir: gitdirOf(dir) }` to the child links.
              - Otherwise:
                - Updates the top has other to true.
        - Walks through each link in the child links:
          - Appends `topHasOther ? { ...link, topHasOther: true } : link` to the links.
        On failure:
          - Appends `{ top, dir: top }` to the links.
- Returns the links.

*Source: [worktrees.ts:380–423](../../../../packages/vibestack/src/worktrees.ts#L380-L423)*

### `movedTo(listedPath, admin, main, links)`

Where a worktree git lists at a missing path went when its repository moved with it: a checkout under an agent root whose `.git` names this worktree's administrative directory under the old repository, at the same place relative to it.

*Takes `listedPath` (`string`), `admin` (`string | undefined`), `main` (`string`), and `links` (`Link[]`); returns `string | undefined`.*

Returns nothing (`undefined`) if the admin is missing, calls `path.basename(admin)`, and returns `links.find(({ dir, gitdir }) => { if (!gitdir || path.basename(gitdir) !== id || path.bas…`.

*Source: [worktrees.ts:429–437](../../../../packages/vibestack/src/worktrees.ts#L429-L437)*

### `inventory(cwd, options)`

Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.

*Takes `cwd` (`string`) and `options` (`{ network: boolean; idleDays: number; sized: (w: Worktree) …`); asynchronously returns `Promise<Repo>`.*

- Awaits `repository(cwd)`.
- Sets `{ main, current }` to the place.
- Awaits `reconcile(place)` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Awaits `baseRef(main)`.
- Calls `base?.replace(/^[^/]+\//, "")`.
- Runs `git(main, ["for-each-ref", "--format=%(refname:short)%00%(u…` and `base ? git(main, ["rev-parse", `${base}^{tree}`]).then(({ o…` concurrently.
- Sets the merged promise to nothing (`undefined`).
- Sets the get merged to `() => { if (!options.network || !baseBranch) return Promise.resolve(new Set<string>…`.
- Calls `Date.now()`.
- Calls `listed.map((w) => real(w.path))`.
- Calls `listed.map((w) => w.path !== main && (w.prunable || !fs.existsSync(w.path)))`.
- Sets the links to `agentLinks(main)` when `options.orphans` or `missingFlags.some(Boolean)`, otherwise an empty list.
- Calls `listed.flatMap((_, idx) => missingFlags[idx] || !fs.existsSync(listed[idx].path) ? [] :…`.
- Awaits `pool(listed.map((w, idx) => ({ w, realPath: realPaths[idx], missing: missingFlags[idx] …`.
- Awaits `pool(unsizedWorktrees, async (worktree): Promise<Worktree> => options.sized(worktree) &…`.
- Sets the orphans to an empty list.
- When `options.orphans` and `links.length`:
  - Sets the claimed to `new Set([...realPaths, ...worktrees.flatMap((w) => w.relink ? [real(w.relink)] : []…`.
  - Sets the is orphan link to `({ dir, gitdir }: Link) => gitdir !== undefined && confirmedMissing(repositoryOf(gi…`.
  - Calls `[...new Set(links.map((link) => link.top))].filter((top) => !within(main, top))`.
  - Sets the gone to an empty list.
  - Walks through each top in the tops:
    - Calls `links.filter((link) => link.top === top)`.
    - When `!ofTop.some((link) => link.topHasOther)` and `ofTop.every(isOrphanLink)`:
      - Appends the top to the gone.
    - Otherwise:
      - Walks through each link in the of top:
        - If its directory is not the top and `isOrphanLink(link)`, appends its directory to the gone.
  - Updates the orphans to `await pool(gone, async (target) => ({ path: target, nested:…`.
- Returns `main`, `base`, `worktrees`, and `orphans`.

*Source: [worktrees.ts:440–512](../../../../packages/vibestack/src/worktrees.ts#L440-L512)*

### `agentOfPath(worktree)`

*Takes `worktree` (`string`); returns `"unknown" | "claude" | "codex" | "cursor" | "gemini" | "droid" | "muse" | "grok" | "human"`.*

- Calls `os.homedir()`.
- For each `[dir, agent]` in `[[".codex", "codex"], [".gemini", "gemini"], [".grok", "gro…`:
  - Returns the agent if `worktree.startsWith(path.join(home, dir) + path.sep)`.
- For each `[agent, dir]` in `Object.entries(IN_REPO_WORKTREES)`:
  - Returns the agent if `worktree.includes(`${path.sep}${path.join(dir)}${path.sep}`)` and `isAgent(agent)`.
- Returns "unknown".

*Source: [worktrees.ts:514–523](../../../../packages/vibestack/src/worktrees.ts#L514-L523)*

### `madeIn(agent, session)`

*Takes `agent` (`Agent`) and `session` (`string | undefined`); returns `{ agent: Agent; session?: string; }`.*

Returns `{ agent, ...(session ? { session } : {}) }`.

*Source: [worktrees.ts:525](../../../../packages/vibestack/src/worktrees.ts#L525)*

### `agentOfEnvironment(env?)`

The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.

*Takes optional `env`; returns `{ agent: Agent; session?: string; } | undefined`.*

- Calls `(env.AI_AGENT ?? "").toLowerCase()`.
- If `env.GROK_SESSION_ID` or `named.includes("grok")`, delegates to `madeIn("grok", env.GROK_SESSION_ID)`.
- If `env.CLAUDECODE` or `named.includes("claude")`, delegates to `madeIn("claude", env.CLAUDE_CODE_SESSION_ID)`.
- If `env.CURSOR_PROJECT_DIR` or `named.includes("cursor")`, delegates to `madeIn("cursor", undefined)`.
- If `env.FACTORY_PROJECT_DIR` or `env.DROID_PROJECT_DIR` or `named.includes("droid")`, delegates to `madeIn("droid", undefined)`.
- If `Object.keys(env).some((name) => name.startsWith("CODEX_") && name !== "CODEX_HOME")` or `named.includes("codex")`, delegates to `madeIn("codex", env.CODEX_THREAD_ID)`.
- If `env.GEMINI_CLI` or `named.includes("gemini")`, delegates to `madeIn("gemini", env.GEMINI_SESSION_ID)`.
- Returns nothing (`undefined`).

*Source: [worktrees.ts:528–537](../../../../packages/vibestack/src/worktrees.ts#L528-L537)*

### `madeBy(where, terminal)`

Who made the worktree at `where`: the environment says, else the directory it is in, else a person at a terminal.

*Takes `where` (`string`) and `terminal` (`boolean`); returns `{ agent: Agent; session?: string; }`.*

Calls `agentOfPath(where)`, then returns whether `agentOfEnvironment() ?? { agent: byPath` is not `"unknown" ? byPath : terminal ? "human" : "un…`.

*Source: [worktrees.ts:540–543](../../../../packages/vibestack/src/worktrees.ts#L540-L543)*

### `parseRegistry(file)`

*Takes `file` (`string`); returns `Registry`.*

- Returns `{ version: 1, worktrees: {} }` if `!fs.existsSync(file)`.
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, throws an error.
- Throws an error (`${file}: expected {"version":1,"worktrees":{…}}`) if `!isRecord(raw)` or the raw's version is not 1 or `!isRecord(raw.worktrees)`.
- Sets the worktrees to an empty object.
- For each `[where, value]` in `Object.entries(raw.worktrees)`:
  - Throws an error (`${file}: the entry for ${where} needs createdAt and createdBy`) if `!isRecord(value)` or the value's created at is not a string or `!isRecord(value.createdBy)`.
  - Sets the text to `(v: unknown) => (typeof v === "string" && v ? v : undefined)`.
  - Sets the agent to the value's created by agent.
  - Updates `worktrees[where] = { ...(text(value.branch) ? { branch: text(value.branch) } :…`.
- Returns `{ version: 1, worktrees }`.

*Source: [worktrees.ts:545–567](../../../../packages/vibestack/src/worktrees.ts#L545-L567)*

### `ensureIgnored(main, common)`

Make git ignore the registry and `.worktrees/` in this clone when the project does not already.

*Accepts props `main` and `common`.*

- Sets the missing to an empty list.
- For each `[probe, line]` in `[[REGISTRY, `/${REGISTRY}*`], [`${WORKTREE_DIR}/probe`, `/$…`:
  - If `!(await git(main, ["check-ignore", "-q", "--no-index", probe])).ok`, appends the line to the missing.
- Returns if the missing's length is missing.
- Calls `fs.mkdirSync(path.join(common, "info"), { recursive: true })`.
- Calls `fs.appendFileSync(path.join(common, "info", "exclude"), `\n${missing.join("\n")}\n`)`.

*Source: [worktrees.ts:570–578](../../../../packages/vibestack/src/worktrees.ts#L570-L578)*

### `reconcile(place, change?, waits?)`

Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.

*Takes `place` (`Place`), optional `change` (`(registry: Registry, listed: Listed[], adopted: ReadonlySet…`), and optional `waits` (`number`); asynchronously returns `Promise<{ registry: Registry; listed: Listed[]; admins: Map<string, string>; }>`.*

- Calls `path.join(place.main, REGISTRY)`.
- Calls `path.join(place.common, "vibestack-worktrees.lock")`.
- Calls `tryLock(lock)`.
- Sets the deadline to `Date.now() + waits * 25`.
- Sets the backoff to 25.
- While the release is a number and the current time is below the deadline:
  - Calls `Math.round(backoff * (0.75 + Math.random() * 0.5))`.
  - Reads `new Promise((resolve) => setTimeout(resolve, Math.min(jitter, Math.max(1, deadline …`.
  - Updates the backoff to `Math.min(200, backoff * 2)`.
  - Updates the release to `tryLock(lock)`.
- Throws an error if the release is a number.
- Runs with guaranteed cleanup:
  - Calls `parseRegistry(file)`.
  - Calls `JSON.stringify(registry)`.
  - Awaits `list(place.main)`.
  - Calls `adminDirs(place.common)` (Each linked worktree's administrative directory, by the worktree's path.).
  - Calls `listed.filter((w) => w.path !== place.main && !w.bare)`.
  - Sets the adopted to `new Set(linked.map((w) => w.path).filter((where) => !registry.worktrees[where]))`.
  - Walks through each w in the linked:
    - Updates `registry.worktrees[w.path] ??= { ...(w.branch ? { branch: w.branch } : {}), createdAt: new…`.
  - Calls `change(registry, listed, adopted)`.
  - Sets the known to `new Set(linked.map((w) => w.path))`.
  - Walks through each where in `Object.keys(registry.worktrees)`:
    - If the known does not contain the where, reads `delete registry.worktrees[where]`.
  - Sets the sorted to `{ version: 1, worktrees: Object.fromEntries(Object.entries(registry.worktrees).sort…`.
  - When `JSON.stringify(sorted)` is not the before:
    - Awaits `ensureIgnored(place)` (Make git ignore the registry and `.worktrees/` in this clone when the project does not already.).
    - Calls `writeWhole(file, JSON.stringify(sorted, null, 2) + "\n")`.
  - Returns `{ registry: sorted, listed, admins }`.
  Always afterwards: calls `release()`.

*Source: [worktrees.ts:585–624](../../../../packages/vibestack/src/worktrees.ts#L585-L624)*

### `staleVibestackCache(staleDays?)`

*Takes optional `staleDays` (`number`); asynchronously returns `Promise<CacheCleanupItem[]>`.*

- Calls `vibestackCacheRoot()`.
- Returns an empty list if `!fs.existsSync(root)`.
- Sets the cutoff to `Date.now() - staleDays * DAY`.
- Sets the candidates to an empty list.
- Walks through each entry in `fs.readdirSync(root, { withFileTypes: true })`:
  - Calls `path.join(root, entry.name)`.
  - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
  - If the stat exists, if `entry.isDirectory()` and its name starts with "e2e-" or `entry.isFile()` and `/^(?:e2e-|real-).*\.log$/.test(entry.name)`, if the stat's mtime milliseconds is below the cutoff, appends whether `{ label: entry.name, path: full, reason: `stale` exceeds `${staleDay…` to the candidates.
- Calls `path.join(root, "programs")`.
- When `fs.existsSync(programsParent)`:
  - Sets the scan programs directory to `(dir: string, labelPrefix: string) => { for (const entry of fs.readdirSync(dir, { w…`.
  - Calls `scanProgramsDir(programsParent, "programs")`.
- Delegates to `pool(candidates, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCUR…`.

*Source: [worktrees.ts:631–664](../../../../packages/vibestack/src/worktrees.ts#L631-L664)*

### `machine()`

*Asynchronously returns `Promise<MachineItem[]>`.*

- Calls `os.homedir()`.
- Calls `vibestackCacheRoot()`.
- Calls `onPath("pnpm")`.
- Sets the store to `pnpm ? await run(pnpm, ["store", "path"], { cwd: home, timeout: 30_000 }).then(({ s…`.
- Calls `[ { label: "Vibestack cache", path: vsCache, free: `${vibestackCommand("clean --machine…`.
- Delegates to `pool(items, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCURRENCY)`.

*Source: [worktrees.ts:666–685](../../../../packages/vibestack/src/worktrees.ts#L666-L685)*

### `staleWorktrees(cwd)`

The stale worktrees `vibestack doctor` mentions: what `vibestack clean` removes by default, offline, sizing only those.

*Takes `cwd` (`string`); asynchronously returns `Promise<{ count: number; bytes: number; } | undefined>`.*

Returns nothing (`undefined`) if `!(await git(cwd, ["rev-parse", "--git-dir"])).ok`, calls `(await inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => fate(w, fals…`, and returns `{ count: stale.length, bytes: stale.reduce((sum, w) => sum + (w.bytes ?? 0), 0) }`.

*Source: [worktrees.ts:688–692](../../../../packages/vibestack/src/worktrees.ts#L688-L692)*

### `formatBytes(bytes)`

*Takes `bytes` (`number`); returns `string`.*

- Sets the units to `["B", "KB", "MB", "GB", "TB"]`.
- Sets the i to 0.
- Sets the n to the bytes.
- While the n is at least 1024 and the i is below `units.length - 1`:
  - Updates `n /= 1024`.
  - Increments the i.
- Returns ``${i ? n.toFixed(1) : n} ${units[i]}``.

*Source: [worktrees.ts:694–700](../../../../packages/vibestack/src/worktrees.ts#L694-L700)*

### `tilde(p)`

*Takes `p` (`string`); returns `string`.*

Returns `p.startsWith(os.homedir() + path.sep) ? `~${p.slice(os.homedir().length)}` : p`.

*Source: [worktrees.ts:702](../../../../packages/vibestack/src/worktrees.ts#L702)*

### `age(ms)`

*Takes `ms` (`number`); returns `string`.*

Returns whether the milliseconds is below `DAY ? `${Math.floor(ms / HOUR)}h` : `${Math.floor(ms / DAY)}d``.

*Source: [worktrees.ts:703](../../../../packages/vibestack/src/worktrees.ts#L703)*

### `row(w)`

*Takes `w` (`Worktree`); returns `{ createdAt: string | undefined; lastUsed: string | undefined; bytes: number | undefined; purpose: string | undefined; agent: "unknown" | "claude" | "codex" | "cursor" | "gemini" …`.*

Returns `{ path: w.path, branch: w.branch, head: w.head, class: w.class, ...(w.detail ? { detail: …`.

*Source: [worktrees.ts:705–720](../../../../packages/vibestack/src/worktrees.ts#L705-L720)*

### `table(rows)`

*Takes `rows` (`string[][]`); returns `string`.*

Calls `rows.reduce<number[]>((w, r) => r.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), […`, then delegates to `rows.map((r) => r.map((cell, i) => i === r.length - 1 ? cell : cell.padEnd(widths[i])).…`.

*Source: [worktrees.ts:722–725](../../../../packages/vibestack/src/worktrees.ts#L722-L725)*

### `worktreeRow(w, now)`

*Takes `w` (`Worktree`) and `now` (`number`); returns `string[]`.*

Returns whether `[ w.class, w.createdAt ? age(now - w.createdAt) : "-", w.main || w.missing ? "-" : age(no…`.

*Source: [worktrees.ts:729–737](../../../../packages/vibestack/src/worktrees.ts#L729-L737)*

### `worktreeTable(worktrees, now)`

*Takes `worktrees` (`Worktree[]`) and `now` (`number`); returns `string`.*

Delegates to `table([WORKTREE_HEADER, ...worktrees.map((w) => worktreeRow(w, now))])`.

*Source: [worktrees.ts:739](../../../../packages/vibestack/src/worktrees.ts#L739)*

### `readFlags(args, known)`

*Takes `args` (`string[]`) and `known` (`Record<string, "flag" | "value">`); returns `{ flags: Record<string, string | true>; rest: string[]; }`.*

- Sets the flags to an empty object.
- Sets the rest to an empty list.
- For let i = 0; i < args.length; i++:
  - Calls `args[i].split(/=(.*)/s, 2)`.
  - When `!Object.hasOwn(known, name)`:
    - Throws an error (`unknown option ${name}`) if the name starts with "--".
    - Appends the entry for the i in args to the rest.
  - Otherwise:
    - When the entry for the name in known is "flag":
      - Updates `flags[name] = true`.
    - Otherwise:
      - Sets the value to `inline ?? args[++i]`.
      - Throws an error (`${name} needs a value`) if the value is missing.
      - Updates `flags[name] = value`.
- Returns `flags` and `rest`.

*Source: [worktrees.ts:741–757](../../../../packages/vibestack/src/worktrees.ts#L741-L757)*

### `linkedWorktree(cwd)`

The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.

*Takes `cwd` (`string`); asynchronously returns `Promise<{ place: Place; gitDir: string; where: (listed: Listed[]) => Listed | undefined; } | undefined>`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-common-di…`.
- Calls `dirs.out.trim().split("\n")`.
- Returns nothing (`undefined`) if the dirs' ok is missing or the git directory is the common.
- Awaits `repository(cwd)`.
- **`where(listed)`** — Finds the entry in the listed where its path is not the place's main and `real(w.path)` is `place.curr…`.

*Source: [worktrees.ts:773–779](../../../../packages/vibestack/src/worktrees.ts#L773-L779)*

### `postCheckout(cwd, [old = "", , flag, ...rest])`

`post-checkout <old> <new> <flag> [--tty]`: register a worktree `git worktree add` just made, with who made it. It is the first word on a new worktree, so its entry replaces one adopted just now and whatever a worktree that was at the path before this one's git directory was made left. Git sends the same all-zero `<old>` on a checkout out of an unborn branch, so an entry made since stays as it is; `worktrees add` writes its own entry after.

*Takes `cwd` (`string`) and `[old = "", , flag, ...rest]` (`string[]`).*

- Sets the linked to `await linkedWorktree(cwd)` when `/^0+$/.test(old)` and the flag is "1", otherwise nothing (`undefined`).
- Returns if the linked is missing.
- Sets the terminal to whether `rest.includes("--tty")` or `process.stderr.isTTY`.
- Calls `fs.statSync(linked.gitDir)`.
- Calls `Math.floor(gitDirStat.birthtimeMs || gitDirStat.ctimeMs)`.
- Awaits `reconcile(linked.place, (registry, listed, adopted) => { const made = linked.where(list…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).

*Source: [worktrees.ts:787–798](../../../../packages/vibestack/src/worktrees.ts#L787-L798)*

### `hookInput()`

What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.

*Returns `Record<string, unknown>`.*

- Returns an empty object if `process.stdin.isTTY`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(0, "utf8"))`.
  - Returns `isRecord(parsed) ? parsed : {}`.
  On failure:
    - Returns an empty object.

*Source: [worktrees.ts:801–809](../../../../packages/vibestack/src/worktrees.ts#L801-L809)*

### `sessionStart(host)`

`session-start --host <host>`: record the session an agent starts in a linked worktree, and ask it for the worktree's purpose when none is recorded. Grok Build runs both Claude Code's and Cursor's project hooks and reads no SessionStart output, so only Cursor's, whose file is committed, records its session, and neither asks.

*Takes `host` (`AgentHost`); asynchronously returns `Promise<string | undefined>`.*

- Calls `agentOfEnvironment()` (The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.).
- Sets the grok to environment?.agent === "grok.
- Returns nothing (`undefined`) if the grok exists and the host is not "cursor".
- Calls `hookInput()` (What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.).
- Sets the first to `(...values: unknown[]) => values.map((v) => Array.isArray(v) ? v[0] : v).find((v): …`.
- Sets the working directory to `first(input.cwd, input.workspacePaths, input.workspace_roots) ?? process.cwd()`.
- Sets the agent to "grok" when the grok exists, otherwise `HOSTS[host].agent`.
- Sets the session to `(grok ? environment.session : undefined) ?? first(input.session_id, input.sessionId…`.
- Sets the notes to nothing (`undefined`) when the grok exists, otherwise `notesLineAbove(cwd)`.
- Awaits `linkedWorktree(cwd)` (The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.).
- Returns the notes if the linked is missing.
- Sets the missing to nothing (`undefined`).
- Awaits `reconcile(linked.place, (registry, listed) => { const here = linked.where(listed); cons…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Sets the purpose to whether the grok is missing and `missing ? `This worktree, ${missing.path} on ${missing.branch ? `branch ${…`.
- Returns `[purpose, notes].filter((said) => said !== undefined).join("\n\n") || undefined`.

*Source: [worktrees.ts:816–839](../../../../packages/vibestack/src/worktrees.ts#L816-L839)*

### `hookCommand(cwd, [sub, ...rest])`

`vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command.

*Takes `cwd` (`string`) and `[sub, ...rest]` (`string[]`); asynchronously returns `Promise<number>`.*

- When the sub is "post-checkout":
  - Awaits `postCheckout(cwd, rest).catch(() => undefined)`.
  - Returns 0.
- When the sub is "session-start":
  - Finds the entry in the agent hosts (`AGENT_HOSTS`) where `rest.join(" ")` is `--host ${name}`.
  - Throws an error if the host is missing.
  - Calls `process.stdout.write(HOSTS[host].say(await sessionStart(host).catch(() => undefined)))`.
  - Returns 0.
- When the sub is "uninstall" and the rest's length is missing:
  - Calls `unlinkWorktreeHook(cwd, (message) => console.warn(`note: ${message}`))`.
  - Calls `console.log(removed.length ? `removed: ${removed.join(", ")}` : "no worktree hook to re…`.
  - Returns 0.
- Throws an error ("usage: vibestack worktrees hook uninstall").

*Source: [worktrees.ts:842–859](../../../../packages/vibestack/src/worktrees.ts#L842-L859)*

### `worktreesCommand(cwd, args)`

`vibestack worktrees [--json]`, `vibestack worktrees add <name> --purpose <text> [--base <ref>]`, `vibestack worktrees note <path> <purpose>` and `vibestack worktrees hook …`.

*Takes `cwd` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Sets `[sub, ...rest]` to the arguments.
- If the sub is "hook", delegates to `hookCommand(cwd, rest)` (`vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command.).
- When the sub is "add":
  - Calls `readFlags(rest, { "--purpose": "value", "--base": "value" })`.
  - Sets `[name]` to the names.
  - Throws an error if the names' length is not 1 or `typeof flags["--purpose"]` is not "string".
  - Calls `console.log(await addWorktree(cwd, name, flags["--purpose"], typeof flags["--base"] ===…`.
  - Returns 0.
- When the sub is "note":
  - Throws an error ("usage: vibestack worktrees note <path> <purpose>") if the rest's length is not 2.
  - Awaits `repository(cwd)`.
  - Calls `path.resolve(cwd, rest[0])`.
  - Awaits `git(named, ["rev-parse", "--show-toplevel"])`.
  - Calls `real(top.ok ? top.out.trim() : named)`.
  - Awaits `reconcile(place, (registry, listed) => { const match = listed.find((w) => w.path !== pl…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
  - Returns 0.
- Calls `readFlags(args, { "--json": "flag" })`.
- Throws an error if `extra.length`.
- Awaits `inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => !w.main })` (Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.).
- When `flags["--json"]`:
  - Calls `console.log(JSON.stringify({ repo: repo.main, base: repo.base, worktrees: repo.worktree…`.
- Otherwise:
  - Calls `console.log(worktreeTable(repo.worktrees, Date.now()))`.
- Returns 0.

*Source: [worktrees.ts:862–891](../../../../packages/vibestack/src/worktrees.ts#L862-L891)*

### `seedBuildCaches(main, target)`

*Takes `main` (`string`) and `target` (`string`).*

- Sets the candidates to `[".cache/eslint", ".cache/vitest/modules", "node_modules/.vite"]`.
- Walks through each direction in the candidates:
  - Calls `path.join(main, rel)`.
  - Calls `path.join(target, rel)`.
  - When `fs.existsSync(src)` or `fs.existsSync(dst)`:
    - When `!(rel.startsWith("node_modules/") && !fs.existsSync(path.join(target, "node_modules")))`:
      - When the direction starts with "node_modules/" and `!(await git(target, ["check-ignore", "-q", "--no-index", rel])).ok`:
        - Calls `path.dirname(dst)`.
        - Calls `path.join(parent, `.seed-${path.basename(dst)}-${process.pid}-${Math.random().toString(…`.
        - Tries the following:
          - Calls `fs.mkdirSync(parent, { recursive: true })`.
          - Calls `fs.cpSync(src, stage, { recursive: true, mode: fs.constants.COPYFILE_FICLONE })`.
          - Tries to call `fs.renameSync(stage, dst)`; if that fails, handles it with ``.
          On failure: handles it with ``.
          Always afterwards: calls `fs.rmSync(stage, { recursive: true, force: true })`.

*Source: [worktrees.ts:893–911](../../../../packages/vibestack/src/worktrees.ts#L893-L911)*

### `addWorktree(cwd, name, purpose, base?)`

A worktree at `.worktrees/<name>` on a new branch `<name>` from the freshly fetched base, with no upstream until it is pushed.

*Takes `cwd` (`string`), `name` (`string`), `purpose` (`string`), and optional `base` (`string`); asynchronously returns `Promise<string>`.*

- Awaits `repository(cwd)`.
- Sets `{ main }` to the place.
- Calls `name.replaceAll("/", "-")`.
- Throws an error (`${name} cannot name a worktree and its branch`) if `!(await git(main, ["check-ref-format", "--branch", name])).ok` or the directory starts with ".".
- Sets the from to base ?? await baseRef(main) ?? "HEAD.
- Throws an error (`${from} cannot name a base revision`) if the from starts with "-".
- If the base is missing and the from starts with "origin/", awaits `git(main, ["fetch", "--quiet", "origin", from.slice("origin/".length)])`.
- Awaits `ensureIgnored(place)` (Make git ignore the registry and `.worktrees/` in this clone when the project does not already.).
- Calls `path.join(main, WORKTREE_DIR, dir)`.
- Awaits `git(main, ["worktree", "add", "--no-track", "-b", name, "--", target, from])`.
- Throws an error if the added's ok is missing.
- Sets the made to the target.
- Awaits `reconcile(place, (registry, listed) => { made = listed.find((w) => real(w.path) === rea…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Awaits `seedBuildCaches(main, made)`.
- Returns the made.

*Source: [worktrees.ts:914–933](../../../../packages/vibestack/src/worktrees.ts#L914-L933)*

### `cleanCommand(cwd, args)`

`vibestack clean [--json] [--apply] [--idle] [--orphans] [--machine] [--days N]`: what stale worktrees and agent leftovers take, and with `--apply` their removal.

*Takes `cwd` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Calls `readFlags(args, { "--json": "flag", "--apply": "flag", "--idle": "flag", "--orphans": "…`.
- Throws an error if `rest.length`.
- Sets the days to the idle days (`IDLE_DAYS`) when `flags["--days"]` is undefined, otherwise `Number(flags["--days"])`.
- Throws an error ("--days must be a whole number of days, at least 1") if `!Number.isInteger(days)` or the days is below 1.
- Calls `Boolean(flags["--idle"])`.
- Calls `Boolean(flags["--orphans"])`.
- Calls `Boolean(flags["--machine"])`.
- Awaits `inventory(cwd, { network: true, idleDays: days, sized: (w) => fate(w, idle) === "remove…` (Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.).
- Runs `withOrphans || withMachine ? pool(repo.orphans, async (o) =…` and `withMachine ? machine() : []` and `withMachine ? staleVibestackCache() : []` concurrently.
- Calls `repo.worktrees.filter((w) => fate(w, idle) === "remove")`.
- Sets the loose to `left.filter((o) => !o.nested)` when the with orphans exists, otherwise an empty list.
- Calls `repo.worktrees.flatMap((w) => w.class === "moved" && w.relink ? [w.relink] : [])`.
- Sets the reclaimable to `doomed.reduce((sum, w) => sum + (w.bytes ?? 0), 0) + loose.reduce((sum, o) => sum +…`.
- Sets the report to `{ repo: repo.main, base: repo.base, applied: Boolean(flags["--apply"]), worktrees: …`.
- When `!flags["--apply"]`:
  - When `flags["--json"]`:
    - Calls `console.log(JSON.stringify(report))`.
  - Otherwise:
    - Calls `console.log(describe(repo, doomed, left, other, staleCache, { idle, withOrphans, withMa…`.
  - Returns 0.
- Calls `free(repo.main)`.
- Sets the failed to an empty list.
- Sets the removed to an empty list.
- Sets the repaired to an empty list.
- When `relinks.length`:
  - Awaits `git(repo.main, ["worktree", "repair", "--", ...relinks])`.
  - When `fixed.ok`:
    - Appends `...relinks` to the repaired.
  - Otherwise:
    - Appends `{ path: repo.main, error: fixed.out.trim() }` to the failed.
- Walks through each w in the doomed:
  - Awaits `git(repo.main, ["-c", "status.showUntrackedFiles=normal", "worktree", "remove", "--", w…`.
  - When the gone's ok is missing:
    - Appends `{ path: w.path, error: gone.out.trim() }` to the failed.
    - Skips to the next iteration.
  - Appends its path to the removed.
  - When `w.integrated` or its branch is missing or its head is missing:
    - Awaits `git(repo.main, ["rev-parse", "--verify", "-q", `refs/heads/${w.branch}`])`.
    - If `tip.ok` and `tip.out.trim()` is its head, awaits `git(repo.main, ["branch", "-D", "--", w.branch])`.
- Walks through each o in the loose:
  - Tries the following:
    - Calls `fs.rmSync(o.path, { recursive: true, force: true })`.
    - Appends its path to the removed.
    If `error (e)` occurs:
      - Appends `{ path: o.path, error: (e as Error).message }` to the failed.
- Walks through each c in `withMachine ? staleCache : []`:
  - Tries the following:
    - Calls `fs.rmSync(c.path, { recursive: true, force: true })`.
    - Appends its path to the removed.
    If `error (e)` occurs:
      - Appends `{ path: c.path, error: (e as Error).message }` to the failed.
- Awaits `reconcile(await repository(repo.main), (registry, listed) => { for (const { path: was, …` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Calls `free(repo.main)`.
- When `flags["--json"]`:
  - Calls `console.log(JSON.stringify({ ...report, removed, repaired, failed, freeBefore, freeAfte…`.
- Otherwise:
  - Walks through each where in the repaired:
    - Calls `console.log(`repaired ${tilde(where)}`)`.
  - Walks through each where in the removed:
    - Calls `console.log(`removed ${tilde(where)}`)`.
  - For each `{ path: where, error }` in `failed`:
    - Calls `console.log(`✗ ${tilde(where)}: ${error}`)`.
  - Calls `console.log(`free space ${formatBytes(freeBefore)} → ${formatBytes(freeAfter)} (estimat…`.
- Returns `failed.length ? 1 : 0`.

*Source: [worktrees.ts:936–1010](../../../../packages/vibestack/src/worktrees.ts#L936-L1010)*

### `describe(repo, doomed, left, other, staleCache, options)`

*Takes `repo` (`Repo`), `doomed` (`Worktree[]`), `left` (`Orphan[]`), `other` (`MachineItem[]`), `staleCache` (`CacheCleanupItem[]`), and `options` (`{ idle: boolean; withOrphans: boolean; withMachine: boolean…`); returns `string`.*

- Calls `Date.now()`.
- Sets the lines to `[`${tilde(repo.main)}, base ${repo.base ?? "(none found)"}`]`.
- Sets the section to `(title: string, worktrees: Worktree[]) => { if (worktrees.length) lines.push("", ti…`.
- Sets the named to `["moved", "stranded", "nested", "gone", "offline"]`.
- Calls `section("removes:", doomed)`.
- Calls `section("review (`--apply` relinks moved ones with `git worktree repair`):", repo.workt…`.
- Sets the kept to whether `new Map<Class, number>()`.
- Walks through each w in the repository's worktrees:
  - If `!doomed.includes(w)` and `!named.includes(w.class)` and its class is not "main", saves its class in the kept.
- If `kept.size`, appends "" to the lines.
- Calls `left.filter((o) => !o.nested)`.
- Calls `left.flatMap((o) => o.nested ? [[tilde(o.path), tilde(o.nested)]] : [])`.
- When `loose.length` and `loose.every((o) => o.bytes !== undefined)`:
  - Calls `loose.reduce((sum, o) => sum + (o.bytes ?? 0), 0)`.
  - Appends "" to the lines.
- Otherwise:
  - If `loose.length`, appends "" to the lines.
- If `held.length`, appends "" to the lines.
- When `staleCache.length`:
  - Calls `staleCache.reduce((sum, c) => sum + c.bytes, 0)`.
  - Appends "" to the lines.
- When `other.length`:
  - Appends "" to the lines.
- Otherwise:
  - If the options' with machine is missing, appends "" to the lines.
- Sets the removable to whether `doomed.length` or `options.withOrphans` and `loose.length` or `(options.withMachine && s…`.
- Appends "" to the lines.
- Delegates to `lines.join("\n")`.

*Source: [worktrees.ts:1012–1038](../../../../packages/vibestack/src/worktrees.ts#L1012-L1038)*
