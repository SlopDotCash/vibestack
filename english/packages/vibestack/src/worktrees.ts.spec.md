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

*Returns `boolean`.*

Returns the result of `AGENTS.some((agent) => agent === value)`.

*Source: [worktrees.ts:15](../../../../packages/vibestack/src/worktrees.ts#L15)*

### `classify(w, now, idleDays)`

One class per worktree, protections first.

*Takes `w: Facts`, `now: number`, `idleDays: number`; returns `{ class: Class; detail?: string; }`.*

- Returns `{ class: "main" }` if `w.main`.
- Returns `{ class: "current" }` if `w.current`.
- Returns `{ class: "moved", detail: w.relink === w.path ? undefined : `now at ${tilde(w.relink)}` }` if `w.relink`.
- Returns `{ class: "locked", detail: w.locked || undefined }` if `w.locked` is present.
- Returns `{ class: "holds", detail: tilde(w.holds) }` if `w.holds`.
- Returns `{ class: "nested", detail: tilde(w.nested) }` if `w.nested`.
- Returns `{ class: "offline" }` if `w.missing` and `w.offline`.
- Returns `{ class: "stranded", detail: `\`git branch <name> ${w.head}\` keeps its ${w.stranded} com…` if `w.missing` and `w.stranded`.
- Returns `{ class: "prunable" }` if `w.missing`.
- Returns `{ class: "dirty" }` if `w.dirty`.
- Returns `{ class: "recent" }` if `now - w.lastUsed` is below `HOUR`.
- Returns `{ class: "integrated", detail: w.integrated }` if `w.integrated`.
- Returns `{ class: "gone" }` if `w.gone`.
- Returns `{ class: "active", detail: "long-lived branch" }` if `w.longLived`.
- Returns `{ class: "idle" }` if `w.unpushed` is missing or false and `now - w.lastUsed` is at least `idleDays * DAY`.
- Returns `{ class: "active" }`.

*Source: [worktrees.ts:114–131](../../../../packages/vibestack/src/worktrees.ts#L114-L131)*

### `fate(w, idle)`

*Takes `w: Worktree`, `idle: boolean`; returns `Fate`.*

Computes `does` as `CLASSES[w.class].does`, then returns `does === "idle" ? (idle ? "remove" : "keep") : does`.

*Source: [worktrees.ts:133–136](../../../../packages/vibestack/src/worktrees.ts#L133-L136)*

### `run`

Calls `promisify(execFile)` (as `run`).

*Source: [worktrees.ts:138](../../../../packages/vibestack/src/worktrees.ts#L138)*

### `git(cwd, args, input?)`

*Takes `cwd: string`, `args: string[]`, `input: string`; asynchronously returns `Promise<{ ok: boolean; out: string; }>`.*

- **Tries the following:**
  - **If** `input` is present:
    - Awaits `import("./run.ts")` (as `{ exec }`).
    - Awaits `exec("git", args, cwd, { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: …` (as `res`).
    - Returns `res.status === 0 && !res.stopped ? { ok: true, out: res.stdout } : { ok: false, out: res.…`.
  - Awaits `run("git", args, { cwd, maxBuffer: 1 << 26, env: { ...process.env, GIT_OPTIONAL_LOCKS: …` (as `{ stdout }`).
  - Returns `{ ok: true, out: stdout }`.
  **If `error (e)` occurs:**
    - Computes `failed` as `e`.
    - Returns `{ ok: false, out: failed.stderr || failed.stdout || failed.message }`.

*Source: [worktrees.ts:140–153](../../../../packages/vibestack/src/worktrees.ts#L140-L153)*

### `GIT_INVENTORY_CONCURRENCY`

*Returns `number`.*

Calls `Math.min(8, os.availableParallelism())` (as `GIT_INVENTORY_CONCURRENCY`).

*Source: [worktrees.ts:156](../../../../packages/vibestack/src/worktrees.ts#L156)*

### `vibestackCacheRoot()`

*Returns `string`.*

Returns the result of `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack")`.

*Source: [worktrees.ts:158–160](../../../../packages/vibestack/src/worktrees.ts#L158-L160)*

### `size(dir)`

Bytes a directory takes on disk, as `du` counts them; clones and hard links count in full.

*Takes `dir: string`; asynchronously returns `Promise<number>`.*

- Returns `0` if `!fs.existsSync(dir)`.
- **Tries the following:**
  - Awaits `run("du", ["-sk", "--", dir], { maxBuffer: 1 << 20 })` (as `{ stdout }`).
  - Returns `Number(stdout.split(/\s/)[0]) * 1024 || 0`.
  **If `error (e)` occurs:**
    - Returns `Number((e as { stdout?: string }).stdout?.split(/\s/)[0]) * 1024 || 0`.

*Source: [worktrees.ts:163–171](../../../../packages/vibestack/src/worktrees.ts#L163-L171)*

### `free(dir)`

*Takes `dir: string`; returns `number`.*

Calls `fs.statfsSync(dir)` (as `s`), then returns `s.bavail * s.bsize`.

*Source: [worktrees.ts:173–176](../../../../packages/vibestack/src/worktrees.ts#L173-L176)*

### `real(p)`

*Takes `p: string`.*

- Tries to returns the result of `fs.realpathSync(p)`; if that fails, returns the result of `path.resolve(p)`.

*Source: [worktrees.ts:178](../../../../packages/vibestack/src/worktrees.ts#L178)*

### `confirmedMissing(target)`

A path that is missing for certain: its nearest existing ancestor is a readable, non-empty directory that is not a mount root, so neither an unplugged disk, an unmounted share nor a directory this user cannot enter hides it.

*Takes `target: string`; returns `boolean`.*

- **For let dir = target; ; dir = path.dirname(dir):**
  - **Tries the following:**
    - Calls `fs.statSync(dir)`.
    **If `error (e)` occurs:**
      - If `(e as NodeJS.ErrnoException).code` is "ENOENT" and `path.dirname(dir)` is not `dir`, reads `continue;`.
      - Returns `false`.
  - Returns `false` if `dir` is `target` or `MOUNT_ROOTS.includes(dir)`.
  - Tries to returns `fs.readdirSync(dir).length > 0`; if that fails, returns `false`.

*Source: [worktrees.ts:186–197](../../../../packages/vibestack/src/worktrees.ts#L186-L197)*

### `gitdirOf(dir)`

Where a `.git` file points, resolved as git resolves it.

*Takes `dir: string`; returns `string | undefined`.*

- **Tries the following:**
  - Calls `/^gitdir: (.+)$/m.exec(fs.readFileSync(path.join(dir, ".git"), "utf8"))?.[1]?.trim()` (as `line`).
  - Returns `line ? path.resolve(dir, line) : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [worktrees.ts:200–207](../../../../packages/vibestack/src/worktrees.ts#L200-L207)*

### `parseList(out)`

*Takes `out: string`; returns `Listed[]`.*

- Computes `records` as `[]`.
- Computes `current` as `undefined`.
- **For const line of out.split("\0"):**
  - **If** `line` is missing or false:
    - Updates `current = undefined`.
    - Reads `continue;`.
  - Calls `line.split(" ")` (as `[key, ...rest]`).
  - Calls `rest.join(" ")` (as `value`).
  - **If** `key` is "worktree":
    - Calls `records.push(current = { path: value, prunable: false, bare: false })`.
  - **Otherwise:**
    - **If** `current` is missing or false:
      - Reads `continue;`.
    - **Otherwise:**
      - **If** `key` is "HEAD":
        - Updates `current.head = value`.
      - **Otherwise:**
        - **If** `key` is "branch":
          - Updates `current.branch = value.replace(/^refs\/heads\//, "")`.
        - **Otherwise:**
          - **If** `key` is "locked":
            - Updates `current.locked = value`.
          - **Otherwise:**
            - **If** `key` is "prunable":
              - Updates `current.prunable = true`.
            - **Otherwise:**
              - If `key` is "bare", updates `current.bare = true`.
- Returns `records`.

*Source: [worktrees.ts:211–227](../../../../packages/vibestack/src/worktrees.ts#L211-L227)*

### `list(cwd)`

*Takes `cwd: string`; asynchronously returns `Promise<Listed[]>`.*

Calls `parseList((await git(cwd, ["worktree", "list", "--porcelain", "-z"])).out)` (as `listed`), throws `Error` (``git lists no worktrees for ${cwd}``) if `listed.length` is missing or false, and returns `listed`.

*Source: [worktrees.ts:229–233](../../../../packages/vibestack/src/worktrees.ts#L229-L233)*

### `adminDirs(common)`

Each linked worktree's administrative directory, by the worktree's path.

*Takes `common: string`; returns `Map<string, string>`.*

- Calls `path.join(common, "worktrees")` (as `root`).
- Computes `found` as `new Map<string, string>()`.
- **For const name of fs.existsSync(root) ? fs.readdirSync(root) : []:**
  - Calls `path.join(root, name)` (as `admin`).
  - Tries to saves `real(path.dirname(path.resolve(admin, fs.readFileSync(path.…` in `found`; if that fails, handles it with ``.
- Returns `found`.

*Source: [worktrees.ts:236–244](../../../../packages/vibestack/src/worktrees.ts#L236-L244)*

### `times(admin)`

*Takes `admin: string | undefined`; returns `{ createdAt: any; lastUsed: number; }`.*

Computes `stat` as `admin && fs.statSync(admin, { throwIfNoEntry: false })`, returns `{ createdAt: 0, lastUsed: Date.now() }` if `admin` is missing or false or `stat` is missing or false, calls `["HEAD", "index", "logs/HEAD"].map((f) => fs.statSync(path.join(admin, f), { throwIfNoE…` (as `used`), and returns `{ createdAt: stat.birthtimeMs || stat.ctimeMs, lastUsed: Math.max(...used) }`.

*Source: [worktrees.ts:246–251](../../../../packages/vibestack/src/worktrees.ts#L246-L251)*

### `baseRef(main)`

*Takes `main: string`; asynchronously returns `Promise<string | undefined>`.*

- Awaits `git(main, ["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"])` (as `origin`).
- If `origin.ok` and `origin.out.trim()`, returns the result of `origin.out.trim()`.
- **For const ref of ["origin/main", "origin/master", "origin/develop"…:**
  - Returns `ref` if `(await git(main, ["rev-parse", "--verify", "-q", `${ref}^{commit}`])).ok`.
- Returns `undefined`.

*Source: [worktrees.ts:253–260](../../../../packages/vibestack/src/worktrees.ts#L253-L260)*

### `mergedHeads(main, baseBranch)`

The head commits of pull requests GitHub merged into the base branch, when `gh` can say; nothing offline.

*Takes `main: string`, `baseBranch: string`; asynchronously returns `Promise<Set<string>>`.*

- Awaits `git(main, ["remote", "get-url", "origin"])` (as `url`).
- Calls `onPath("gh")` (as `gh`).
- Returns `new Set()` if `gh` is missing or false or `url.ok` is missing or false or `!url.out.includes("github.com")`.
- **Tries the following:**
  - Awaits `run(gh, ["pr", "list", "--state", "merged", "--base", baseBranch, "--limit", "500", "--…` (as `{ stdout }`).
  - Returns `new Set(stdout.split("\n").filter(Boolean))`.
  **On failure:**
    - Returns `new Set()`.

*Source: [worktrees.ts:263–273](../../../../packages/vibestack/src/worktrees.ts#L263-L273)*

### `worked(main, worktree, branch)`

Whether a commit was ever made in this worktree or on its branch, so a fresh checkout of the base never counts as merged work.

*Takes `main: string`, `worktree: string`, `branch: string | undefined`; asynchronously returns `Promise<boolean>`.*

Runs `...(fs.existsSync(worktree) ? [git(worktree, ["log", "-g", …` and `...(branch ? [git(main, ["log", "-g", "--format=%gs", `refs…` concurrently (as `logs`), then returns the result of `logs.some(({ ok, out }) => ok && out.split("\n").some((line) => MADE_HERE.test(line)))`.

*Source: [worktrees.ts:276–282](../../../../packages/vibestack/src/worktrees.ts#L276-L282)*

### `integration(main, head, base, baseTree, getMerged)`

*Takes `main: string`, `head: string`, `base: string`, `baseTree: string`, `getMerged: () => Promise<Set<string>>`; asynchronously returns `Promise<Integration | undefined>`.*

- Returns `"ancestor"` if `(await git(main, ["merge-base", "--is-ancestor", head, base])).ok`.
- Awaits `git(main, ["cherry", base, head])` (as `cherry`).
- Calls `cherry.out.split("\n").filter(Boolean)` (as `lines`).
- Returns `"cherry"` if `cherry.ok` and `lines.length` and `lines.every((line) => line.startsWith("-"))`.
- Awaits `git(main, ["merge-tree", "--write-tree", base, head])` (as `merge`).
- Returns `"tree"` if `merge.ok` and `merge.out.split("\n")[0]` is `baseTree`.
- Returns `"pr"` if `(await getMerged()).has(head)`.
- Returns `undefined`.

*Source: [worktrees.ts:284–293](../../../../packages/vibestack/src/worktrees.ts#L284-L293)*

### `repositoriesUnder(dir)`

The git repositories in or under `dir`, its symbolic links not followed.

*Takes `dir: string`; asynchronously returns `Promise<string[]>`.*

Awaits `fs.promises.readdir(dir, { withFileTypes: true }).catch(() => [])` (as `entries`), runs `entries.filter((e) => e.isDirectory() && e.name !== ".git")…` concurrently (as `below`), and returns `[...(entries.some((e) => e.name === ".git") ? [dir] : []), ...below.flat()]`.

*Source: [worktrees.ts:296–300](../../../../packages/vibestack/src/worktrees.ts#L296-L300)*

### `holdsWork(repo)`

Whether a repository holds work found nowhere else: changes, a stash, or a commit no remote holds that nothing records as received (a clone, a fast-forward or rebase onto a fetched commit, the last fetch, a shallow boundary), so a pinned checkout of someone's commit holds none and a commit whose reflog is gone still counts; one git cannot read counts.

*Takes `repo: string`; asynchronously returns `Promise<boolean>`.*

- Runs `git(repo, ["status", "--porcelain", "--untracked-files=norm…` and `git(repo, ["stash", "list"])` and `git(repo, ["log", "-g", "--format=%H %gs", "--all"])` and `git(repo, ["rev-parse", "--git-path", "FETCH_HEAD", "--git-…` concurrently (as `[status, stashes, reflog, records]`).
- Returns `true` if `status.ok` is missing or false or `stashes.ok` is missing or false or `reflog.ok` is missing or false or `records.ok` is missing or false or `status.out.trim()` is not "" or `stashes.out.trim()` is not "".
- Calls `reflog.out.split("\n").filter(Boolean).map((line) => ({ commit: line.slice(0, line.inde…` (as `entries`).
- Computes `made` as `new Set(entries.filter(({ subject }) => MADE_IN_NESTED.test(subject) && !RECEIVED.t…`.
- Runs `records.out.split("\n").filter(Boolean).map((file) => fs.pr…` concurrently (as `recorded`).
- Computes `received` as `new Set([...entries.filter(({ subject }) => RECEIVED.test(subject)).map(({ commit }…`.
- Computes `receivedList` as `[...received]`.
- Computes `unaccounted` as `receivedList.length > 500 ? await git(repo, ["rev-list", "--max-count=1", "--ignore…`.
- Returns `!unaccounted.ok || unaccounted.out.trim() !== ""`.

*Source: [worktrees.ts:303–320](../../../../packages/vibestack/src/worktrees.ts#L303-L320)*

### `nestedWork(worktree)`

The first git repository among a worktree's ignored files that holds work found nowhere else, which removing the worktree would delete.

*Takes `worktree: string`; asynchronously returns `Promise<string | undefined>`.*

Awaits `git(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory"…` (as `ignored`), computes `dirs` as `ignored.ok ? ignored.out.split("\0").filter((entry) => entry.endsWith("/")).map((en…`, calls `(await Promise.all(dirs.map(repositoriesUnder))).flat()` (as `repos`), and returns the result of `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENT…`.

*Source: [worktrees.ts:323–328](../../../../packages/vibestack/src/worktrees.ts#L323-L328)*

### `orphanWork(orphan)`

The first repository in an orphan holding work found nowhere else; a checkout of a repository that is gone, as the orphan's own are, holds none.

*Takes `orphan: string`; asynchronously returns `Promise<string | undefined>`.*

Calls `(await repositoriesUnder(orphan)).filter((repo) => { const gitdir = gitdirOf(repo); ret…` (as `repos`), then returns the result of `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENT…`.

*Source: [worktrees.ts:331–337](../../../../packages/vibestack/src/worktrees.ts#L331-L337)*

### `repository(cwd)`

*Takes `cwd: string`; asynchronously returns `Promise<Place>`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--show-toplevel"])` (as `both`).
- Computes `commonOut` as `undefined`.
- Computes `current` as `undefined`.
- **If** `both.ok`:
  - Calls `both.out.trim().split("\n")` (as `lines`).
  - Updates `commonOut = lines[0]?.trim() ?? ""`.
  - Updates `current = lines[1]?.trim() ? real(lines[1].trim()) : undefined`.
- **Otherwise:**
  - Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])` (as `common`).
  - Throws `Error` (``${cwd} is not inside a git repository``) if `common.ok` is missing or false.
  - Updates `commonOut = common.out.trim()`.
- Returns `{ main: (await list(cwd))[0].path, common: commonOut, current }`.

*Source: [worktrees.ts:342–356](../../../../packages/vibestack/src/worktrees.ts#L342-L356)*

### `agentRoots(main)`

Where agents keep worktrees: this machine's agent homes, and this repository's own places.

*Takes `main: string`; returns `any[]`.*

Returns `[ path.join(os.homedir(), ".codex", "worktrees"), path.join(os.homedir(), ".gemini", "ant…`.

*Source: [worktrees.ts:362–369](../../../../packages/vibestack/src/worktrees.ts#L362-L369)*

### `within(parent, dir)`

*Takes `parent: string`, `dir: string`; returns `boolean`.*

Calls `path.relative(parent, dir)` (as `relative`), then returns `relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative)`.

*Source: [worktrees.ts:371–374](../../../../packages/vibestack/src/worktrees.ts#L371-L374)*

### `repositoryOf(gitdir)`

The repository a `.git` file names: a linked worktree's administrative directory sits in its `worktrees/`.

*Takes `gitdir: string`.*

Returns `path.basename(path.dirname(gitdir)) === "worktrees" ? path.dirname(path.dirname(gitdir)) …`.

*Source: [worktrees.ts:377](../../../../packages/vibestack/src/worktrees.ts#L377)*

### `agentLinks(main)`

Every checkout one level or two under the agent roots; symlinks and directories holding non-git siblings are never wiped as a whole.

*Takes `main: string`; returns `Link[]`.*

- Computes `links` as `[]`.
- **For const root of agentRoots(main):**
  - Computes `names` as `undefined`.
  - Tries to updates `names = fs.readdirSync(root)`; if that fails, reads `continue;`.
  - **For const name of names:**
    - Calls `path.join(root, name)` (as `top`).
    - Calls `fs.lstatSync(top, { throwIfNoEntry: false })` (as `topStat`).
    - If `topStat` is missing or false or `!topStat.isDirectory()` or `topStat.isSymbolicLink()`, reads `continue;`.
    - **Tries the following:**
      - Calls `fs.lstatSync(path.join(top, ".git"), { throwIfNoEntry: false })` (as `topDotGit`).
      - **If** `topDotGit?.isDirectory()`:
        - Calls `links.push({ top, dir: top })`.
        - Reads `continue;`.
      - **If** `topDotGit?.isFile()`:
        - Calls `links.push({ top, dir: top, gitdir: gitdirOf(top) })`.
        - Reads `continue;`.
      - Calls `fs.readdirSync(top, { withFileTypes: true })` (as `entries`).
      - Computes `topHasOther` as `false`.
      - Computes `childLinks` as `[]`.
      - **For const entry of entries:**
        - If `entry.name` is ".DS_Store", reads `continue;`.
        - **If** `!entry.isDirectory()` or `entry.isSymbolicLink()`:
          - Updates `topHasOther = true`.
          - Reads `continue;`.
        - Calls `path.join(top, entry.name)` (as `dir`).
        - Calls `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })` (as `dotgit`).
        - **If** `dotgit?.isDirectory()`:
          - Calls `childLinks.push({ top, dir })`.
        - **Otherwise:**
          - **If** `dotgit?.isFile()`:
            - Calls `childLinks.push({ top, dir, gitdir: gitdirOf(dir) })`.
          - **Otherwise:**
            - Updates `topHasOther = true`.
      - **For const link of childLinks:**
        - Calls `links.push(topHasOther ? { ...link, topHasOther: true } : link)`.
      **On failure:**
        - Calls `links.push({ top, dir: top })`.
- Returns `links`.

*Source: [worktrees.ts:380–423](../../../../packages/vibestack/src/worktrees.ts#L380-L423)*

### `movedTo(listedPath, admin, main, links)`

Where a worktree git lists at a missing path went when its repository moved with it: a checkout under an agent root whose `.git` names this worktree's administrative directory under the old repository, at the same place relative to it.

*Takes `listedPath: string`, `admin: string | undefined`, `main: string`, `links: Link[]`; returns `string | undefined`.*

Returns `undefined` if `admin` is missing or false, calls `path.basename(admin)` (as `id`), and returns `links.find(({ dir, gitdir }) => { if (!gitdir || path.basename(gitdir) !== id || path.bas…`.

*Source: [worktrees.ts:429–437](../../../../packages/vibestack/src/worktrees.ts#L429-L437)*

### `inventory(cwd, options)`

Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.

*Takes `cwd: string`, `options: { network: boolean; idleDays: number; sized: (w…`; asynchronously returns `Promise<Repo>`.*

- Awaits `repository(cwd)` (as `place`).
- Computes `{ main, current }` as `place`.
- Awaits `reconcile(place)` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed. (as `{ registry, listed, admins }`).
- Awaits `baseRef(main)` (as `base`).
- Calls `base?.replace(/^[^/]+\//, "")` (as `baseBranch`).
- Runs `git(main, ["for-each-ref", "--format=%(refname:short)%00%(u…` and `base ? git(main, ["rev-parse", `${base}^{tree}`]).then(({ o…` concurrently (as `[gone, baseTree]`).
- Computes `mergedPromise` as `undefined`.
- Computes `getMerged` as `() => { if (!options.network || !baseBranch) return Promise.resolve(new Set<string>…`.
- Calls `Date.now()` (as `now`).
- Calls `listed.map((w) => real(w.path))` (as `realPaths`).
- Calls `listed.map((w) => w.path !== main && (w.prunable || !fs.existsSync(w.path)))` (as `missingFlags`).
- Computes `links` as `options.orphans || missingFlags.some(Boolean) ? agentLinks(main) : []`.
- Calls `listed.flatMap((_, idx) => missingFlags[idx] || !fs.existsSync(listed[idx].path) ? [] :…` (as `present`).
- Awaits `pool(listed.map((w, idx) => ({ w, realPath: realPaths[idx], missing: missingFlags[idx] …` (as `unsizedWorktrees`).
- Awaits `pool(unsizedWorktrees, async (worktree): Promise<Worktree> => options.sized(worktree) &…` (as `worktrees`).
- Computes `orphans` as `[]`.
- **If** `options.orphans` and `links.length`:
  - Computes `claimed` as `new Set([...realPaths, ...worktrees.flatMap((w) => w.relink ? [real(w.relink)] : []…`.
  - Computes `isOrphanLink` as `({ dir, gitdir }: Link) => gitdir !== undefined && confirmedMissing(repositoryOf(gi…`.
  - Calls `[...new Set(links.map((link) => link.top))].filter((top) => !within(main, top))` (as `tops`).
  - Computes `gone` as `[]`.
  - **For const top of tops:**
    - Calls `links.filter((link) => link.top === top)` (as `ofTop`).
    - **If** `!ofTop.some((link) => link.topHasOther)` and `ofTop.every(isOrphanLink)`:
      - Calls `gone.push(top)`.
    - **Otherwise:**
      - **For const link of ofTop:**
        - If `link.dir` is not `top` and `isOrphanLink(link)`, calls `gone.push(link.dir)`.
  - Updates `orphans = await pool(gone, async (target) => ({ path: target, nested:…`.
- Returns `{ main, base, worktrees, orphans }`.

*Source: [worktrees.ts:440–512](../../../../packages/vibestack/src/worktrees.ts#L440-L512)*

### `agentOfPath(worktree)`

*Takes `worktree: string`; returns `"unknown" | "claude" | "codex" | "cursor" | "gemini" | "droid" | "muse" | "grok" | "human"`.*

- Calls `os.homedir()` (as `home`).
- **For const [dir, agent] of [[".codex", "codex"], [".gemini", "gemini"], [".g…:**
  - Returns `agent` if `worktree.startsWith(path.join(home, dir) + path.sep)`.
- **For const [agent, dir] of Object.entries(IN_REPO_WORKTREES):**
  - Returns `agent` if `worktree.includes(`${path.sep}${path.join(dir)}${path.sep}`)` and `isAgent(agent)`.
- Returns `"unknown"`.

*Source: [worktrees.ts:514–523](../../../../packages/vibestack/src/worktrees.ts#L514-L523)*

### `madeIn(agent, session)`

*Takes `agent: Agent`, `session: string | undefined`; returns `{ agent: Agent; session?: string; }`.*

Returns `{ agent, ...(session ? { session } : {}) }`.

*Source: [worktrees.ts:525](../../../../packages/vibestack/src/worktrees.ts#L525)*

### `agentOfEnvironment(env)`

The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.

*Returns `{ agent: Agent; session?: string; } | undefined`.*

- Calls `(env.AI_AGENT ?? "").toLowerCase()` (as `named`).
- If `env.GROK_SESSION_ID` or `named.includes("grok")`, returns the result of `madeIn("grok", env.GROK_SESSION_ID)`.
- If `env.CLAUDECODE` or `named.includes("claude")`, returns the result of `madeIn("claude", env.CLAUDE_CODE_SESSION_ID)`.
- If `env.CURSOR_PROJECT_DIR` or `named.includes("cursor")`, returns the result of `madeIn("cursor", undefined)`.
- If `env.FACTORY_PROJECT_DIR` or `env.DROID_PROJECT_DIR` or `named.includes("droid")`, returns the result of `madeIn("droid", undefined)`.
- If `Object.keys(env).some((name) => name.startsWith("CODEX_") && name !== "CODEX_HOME")` or `named.includes("codex")`, returns the result of `madeIn("codex", env.CODEX_THREAD_ID)`.
- If `env.GEMINI_CLI` or `named.includes("gemini")`, returns the result of `madeIn("gemini", env.GEMINI_SESSION_ID)`.
- Returns `undefined`.

*Source: [worktrees.ts:528–537](../../../../packages/vibestack/src/worktrees.ts#L528-L537)*

### `madeBy(where, terminal)`

Who made the worktree at `where`: the environment says, else the directory it is in, else a person at a terminal.

*Takes `where: string`, `terminal: boolean`; returns `{ agent: Agent; session?: string; }`.*

Calls `agentOfPath(where)` (as `byPath`), then returns `agentOfEnvironment() ?? { agent: byPath !== "unknown" ? byPath : terminal ? "human" : "un…`.

*Source: [worktrees.ts:540–543](../../../../packages/vibestack/src/worktrees.ts#L540-L543)*

### `parseRegistry(file)`

*Takes `file: string`; returns `Registry`.*

- Returns `{ version: 1, worktrees: {} }` if `!fs.existsSync(file)`.
- Computes `raw` as `undefined`.
- Tries to updates `raw = JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, throws `Error`.
- Throws `Error` if `!isRecord(raw)` or `raw.version` is not `1` or `!isRecord(raw.worktrees)`.
- Computes `worktrees` as `{}`.
- **For const [where, value] of Object.entries(raw.worktrees):**
  - Throws `Error` if `!isRecord(value)` or `value.createdAt` is not a string or `!isRecord(value.createdBy)`.
  - Computes `text` as `(v: unknown) => (typeof v === "string" && v ? v : undefined)`.
  - Computes `agent` as `value.createdBy.agent`.
  - Updates `worktrees[where] = { ...(text(value.branch) ? { branch: text(value.branch) } :…`.
- Returns `{ version: 1, worktrees }`.

*Source: [worktrees.ts:545–567](../../../../packages/vibestack/src/worktrees.ts#L545-L567)*

### `ensureIgnored({ main, common })`

Make git ignore the registry and `.worktrees/` in this clone when the project does not already.

*Takes `{ main, common }: Place`.*

- Computes `missing` as `[]`.
- **For const [probe, line] of [[REGISTRY, `/${REGISTRY}*`], [`${WORKTREE_DIR}/p…:**
  - If `!(await git(main, ["check-ignore", "-q", "--no-index", probe])).ok`, calls `missing.push(line)`.
- Returns if `missing.length` is missing or false.
- Calls `fs.mkdirSync(path.join(common, "info"), { recursive: true })`.
- Calls `fs.appendFileSync(path.join(common, "info", "exclude"), `\n${missing.join("\n")}\n`)`.

*Source: [worktrees.ts:570–578](../../../../packages/vibestack/src/worktrees.ts#L570-L578)*

### `reconcile(place, change, waits)`

Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.

*Takes `place: Place`, `change: (registry: Registry, listed: Listed[], adopted:…`, `waits: number`; asynchronously returns `Promise<{ registry: Registry; listed: Listed[]; admins: Map<string, string>; }>`.*

- Calls `path.join(place.main, REGISTRY)` (as `file`).
- Calls `path.join(place.common, "vibestack-worktrees.lock")` (as `lock`).
- Calls `tryLock(lock)` (as `release`).
- Computes `deadline` as `Date.now() + waits * 25`.
- Computes `backoff` as `25`.
- **For typeof release === "number" && Date.now() < deadline:**
  - Calls `Math.round(backoff * (0.75 + Math.random() * 0.5))` (as `jitter`).
  - Reads `new Promise((resolve) => setTimeout(resolve, Math.min(jitter, Math.max(1, deadline …`.
  - Updates `backoff = Math.min(200, backoff * 2)`.
  - Updates `release = tryLock(lock)`.
- Throws `Error` if `release` is a number.
- **Runs with guaranteed cleanup:**
  - Calls `parseRegistry(file)` (as `registry`).
  - Calls `JSON.stringify(registry)` (as `before`).
  - Awaits `list(place.main)` (as `listed`).
  - Calls `adminDirs(place.common)` — Each linked worktree's administrative directory, by the worktree's path. (as `admins`).
  - Calls `listed.filter((w) => w.path !== place.main && !w.bare)` (as `linked`).
  - Computes `adopted` as `new Set(linked.map((w) => w.path).filter((where) => !registry.worktrees[where]))`.
  - **For const w of linked:**
    - Updates `registry.worktrees[w.path] ??= { ...(w.branch ? { branch: w.branch } : {}), createdAt: new…`.
  - Calls `change(registry, listed, adopted)`.
  - Computes `known` as `new Set(linked.map((w) => w.path))`.
  - **For const where of Object.keys(registry.worktrees):**
    - If `known` does not contain `where`, reads `delete registry.worktrees[where]`.
  - Computes `sorted` as `{ version: 1, worktrees: Object.fromEntries(Object.entries(registry.worktrees).sort…`.
  - **If** `JSON.stringify(sorted)` is not `before`:
    - Awaits `ensureIgnored(place)` — Make git ignore the registry and `.worktrees/` in this clone when the project does not already..
    - Calls `writeWhole(file, JSON.stringify(sorted, null, 2) + "\n")`.
  - Returns `{ registry: sorted, listed, admins }`.
  **Always afterwards:** calls `release()`.

*Source: [worktrees.ts:585–624](../../../../packages/vibestack/src/worktrees.ts#L585-L624)*

### `staleVibestackCache(staleDays)`

*Takes `staleDays: number`; asynchronously returns `Promise<CacheCleanupItem[]>`.*

- Calls `vibestackCacheRoot()` (as `root`).
- Returns `[]` if `!fs.existsSync(root)`.
- Computes `cutoff` as `Date.now() - staleDays * DAY`.
- Computes `candidates` as `[]`.
- **For const entry of fs.readdirSync(root, { withFileTypes: true }):**
  - Calls `path.join(root, entry.name)` (as `full`).
  - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
  - If `stat` is missing or false, reads `continue;`.
  - If `entry.isDirectory()` and `entry.name.startsWith("e2e-")` or `entry.isFile()` and `/^(?:e2e-|real-).*\.log$/.test(entry.name)`, if `stat.mtimeMs` is below `cutoff`, calls `candidates.push({ label: entry.name, path: full, reason: `stale >${staleDays}d` })`.
- Calls `path.join(root, "programs")` (as `programsParent`).
- **If** `fs.existsSync(programsParent)`:
  - Computes `scanProgramsDir` as `(dir: string, labelPrefix: string) => { for (const entry of fs.readdirSync(dir, { w…`.
  - Calls `scanProgramsDir(programsParent, "programs")`.
- Returns the result of `pool(candidates, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCUR…`.

*Source: [worktrees.ts:631–664](../../../../packages/vibestack/src/worktrees.ts#L631-L664)*

### `machine()`

*Asynchronously returns `Promise<MachineItem[]>`.*

- Calls `os.homedir()` (as `home`).
- Calls `vibestackCacheRoot()` (as `vsCache`).
- Calls `onPath("pnpm")` (as `pnpm`).
- Computes `store` as `pnpm ? await run(pnpm, ["store", "path"], { cwd: home, timeout: 30_000 }).then(({ s…`.
- Calls `[ { label: "Vibestack cache", path: vsCache, free: `${vibestackCommand("clean --machine…` (as `items`).
- Returns the result of `pool(items, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCURRENCY)`.

*Source: [worktrees.ts:666–685](../../../../packages/vibestack/src/worktrees.ts#L666-L685)*

### `staleWorktrees(cwd)`

The stale worktrees `vibestack doctor` mentions: what `vibestack clean` removes by default, offline, sizing only those.

*Takes `cwd: string`; asynchronously returns `Promise<{ count: number; bytes: number; } | undefined>`.*

Returns `undefined` if `!(await git(cwd, ["rev-parse", "--git-dir"])).ok`, calls `(await inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => fate(w, fals…` (as `stale`), and returns `{ count: stale.length, bytes: stale.reduce((sum, w) => sum + (w.bytes ?? 0), 0) }`.

*Source: [worktrees.ts:688–692](../../../../packages/vibestack/src/worktrees.ts#L688-L692)*

### `formatBytes(bytes)`

*Takes `bytes: number`; returns `string`.*

- Computes `units` as `["B", "KB", "MB", "GB", "TB"]`.
- Computes `i` as `0`.
- Computes `n` as `bytes`.
- **For n >= 1024 && i < units.length - 1:**
  - Updates `n /= 1024`.
  - Increments `i`.
- Returns ``${i ? n.toFixed(1) : n} ${units[i]}``.

*Source: [worktrees.ts:694–700](../../../../packages/vibestack/src/worktrees.ts#L694-L700)*

### `tilde(p)`

*Takes `p: string`; returns `string`.*

Returns `p.startsWith(os.homedir() + path.sep) ? `~${p.slice(os.homedir().length)}` : p`.

*Source: [worktrees.ts:702](../../../../packages/vibestack/src/worktrees.ts#L702)*

### `age(ms)`

*Takes `ms: number`; returns `string`.*

Returns `ms < DAY ? `${Math.floor(ms / HOUR)}h` : `${Math.floor(ms / DAY)}d``.

*Source: [worktrees.ts:703](../../../../packages/vibestack/src/worktrees.ts#L703)*

### `row(w)`

*Takes `w: Worktree`; returns `{ createdAt: string | undefined; lastUsed: string | undefined; bytes: number | undefined; purpose: string | undefined; agent: "unknown" | "claude" | "codex" | "cursor" | "gemini" …`.*

Returns `{ path: w.path, branch: w.branch, head: w.head, class: w.class, ...(w.detail ? { detail: …`.

*Source: [worktrees.ts:705–720](../../../../packages/vibestack/src/worktrees.ts#L705-L720)*

### `table(rows)`

*Takes `rows: string[][]`; returns `string`.*

Calls `rows.reduce<number[]>((w, r) => r.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), […` (as `widths`), then returns the result of `rows.map((r) => r.map((cell, i) => i === r.length - 1 ? cell : cell.padEnd(widths[i])).…`.

*Source: [worktrees.ts:722–725](../../../../packages/vibestack/src/worktrees.ts#L722-L725)*

### `worktreeRow(w, now)`

*Takes `w: Worktree`, `now: number`; returns `string[]`.*

Returns `[ w.class, w.createdAt ? age(now - w.createdAt) : "-", w.main || w.missing ? "-" : age(no…`.

*Source: [worktrees.ts:729–737](../../../../packages/vibestack/src/worktrees.ts#L729-L737)*

### `worktreeTable(worktrees, now)`

*Takes `worktrees: Worktree[]`, `now: number`; returns `string`.*

Returns the result of `table([WORKTREE_HEADER, ...worktrees.map((w) => worktreeRow(w, now))])`.

*Source: [worktrees.ts:739](../../../../packages/vibestack/src/worktrees.ts#L739)*

### `readFlags(args, known)`

*Takes `args: string[]`, `known: Record<string, "flag" | "value">`; returns `{ flags: Record<string, string | true>; rest: string[]; }`.*

- Computes `flags` as `{}`.
- Computes `rest` as `[]`.
- **For let i = 0; i < args.length; i++:**
  - Calls `args[i].split(/=(.*)/s, 2)` (as `[name, inline]`).
  - **If** `!Object.hasOwn(known, name)`:
    - Throws `Error` (``unknown option ${name}``) if `name.startsWith("--")`.
    - Calls `rest.push(args[i])`.
  - **Otherwise:**
    - **If** `known[name]` is "flag":
      - Updates `flags[name] = true`.
    - **Otherwise:**
      - Computes `value` as `inline ?? args[++i]`.
      - Throws `Error` (``${name} needs a value``) if `value` is missing.
      - Updates `flags[name] = value`.
- Returns `{ flags, rest }`.

*Source: [worktrees.ts:741–757](../../../../packages/vibestack/src/worktrees.ts#L741-L757)*

### `linkedWorktree(cwd)`

The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.

*Takes `cwd: string`; asynchronously returns `Promise<{ place: Place; gitDir: string; where: (listed: Listed[]) => Listed | undefined; } | undefined>`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-common-di…` (as `dirs`).
- Calls `dirs.out.trim().split("\n")` (as `[gitDir, common]`).
- Returns `undefined` if `dirs.ok` is missing or false or `gitDir` is `common`.
- Awaits `repository(cwd)` (as `place`).
- **`where(listed)`** — Returns the result of `listed.find((w) => w.path !== place.main && real(w.path) === place.current)`.

*Source: [worktrees.ts:773–779](../../../../packages/vibestack/src/worktrees.ts#L773-L779)*

### `postCheckout(cwd, [old = "", , flag, ...rest])`

`post-checkout <old> <new> <flag> [--tty]`: register a worktree `git worktree add` just made, with who made it. It is the first word on a new worktree, so its entry replaces one adopted just now and whatever a worktree that was at the path before this one's git directory was made left. Git sends the same all-zero `<old>` on a checkout out of an unborn branch, so an entry made since stays as it is; `worktrees add` writes its own entry after.

*Takes `cwd: string`, `[old = "", , flag, ...rest]: string[]`.*

- Computes `linked` as `/^0+$/.test(old) && flag === "1" ? await linkedWorktree(cwd) : undefined`.
- Returns if `linked` is missing or false.
- Computes `terminal` as `rest.includes("--tty") || process.stderr.isTTY`.
- Calls `fs.statSync(linked.gitDir)` (as `gitDirStat`).
- Calls `Math.floor(gitDirStat.birthtimeMs || gitDirStat.ctimeMs)` (as `born`).
- Awaits `reconcile(linked.place, (registry, listed, adopted) => { const made = linked.where(list…` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed..

*Source: [worktrees.ts:787–798](../../../../packages/vibestack/src/worktrees.ts#L787-L798)*

### `hookInput()`

What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.

*Returns `Record<string, unknown>`.*

- Returns `{}` if `process.stdin.isTTY`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(0, "utf8"))` (as `parsed`).
  - Returns `isRecord(parsed) ? parsed : {}`.
  **On failure:**
    - Returns `{}`.

*Source: [worktrees.ts:801–809](../../../../packages/vibestack/src/worktrees.ts#L801-L809)*

### `sessionStart(host)`

`session-start --host <host>`: record the session an agent starts in a linked worktree, and ask it for the worktree's purpose when none is recorded. Grok Build runs both Claude Code's and Cursor's project hooks and reads no SessionStart output, so only Cursor's, whose file is committed, records its session, and neither asks.

*Takes `host: AgentHost`; asynchronously returns `Promise<string | undefined>`.*

- Calls `agentOfEnvironment()` — The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks. (as `environment`).
- Computes `grok` as `environment?.agent === "grok"`.
- Returns `undefined` if `grok` and `host` is not "cursor".
- Calls `hookInput()` — What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough. (as `input`).
- Computes `first` as `(...values: unknown[]) => values.map((v) => Array.isArray(v) ? v[0] : v).find((v): …`.
- Computes `cwd` as `first(input.cwd, input.workspacePaths, input.workspace_roots) ?? process.cwd()`.
- Computes `agent` as `grok ? "grok" : HOSTS[host].agent`.
- Computes `session` as `(grok ? environment.session : undefined) ?? first(input.session_id, input.sessionId…`.
- Computes `notes` as `grok ? undefined : notesLineAbove(cwd)`.
- Awaits `linkedWorktree(cwd)` — The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git. (as `linked`).
- Returns `notes` if `linked` is missing or false.
- Computes `missing` as `undefined`.
- Awaits `reconcile(linked.place, (registry, listed) => { const here = linked.where(listed); cons…` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed..
- Computes `purpose` as `!grok && missing ? `This worktree, ${missing.path} on ${missing.branch ? `branch ${…`.
- Returns `[purpose, notes].filter((said) => said !== undefined).join("\n\n") || undefined`.

*Source: [worktrees.ts:816–839](../../../../packages/vibestack/src/worktrees.ts#L816-L839)*

### `hookCommand(cwd, [sub, ...rest])`

`vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command.

*Takes `cwd: string`, `[sub, ...rest]: string[]`; asynchronously returns `Promise<number>`.*

- **If** `sub` is "post-checkout":
  - Awaits `postCheckout(cwd, rest).catch(() => undefined)`.
  - Returns `0`.
- **If** `sub` is "session-start":
  - Calls `AGENT_HOSTS.find((name) => rest.join(" ") === `--host ${name}`)` (as `host`).
  - Throws `Error` if `host` is missing or false.
  - Calls `process.stdout.write(HOSTS[host].say(await sessionStart(host).catch(() => undefined)))`.
  - Returns `0`.
- **If** `sub` is "uninstall" and `rest.length` is missing or false:
  - Calls `unlinkWorktreeHook(cwd, (message) => console.warn(`note: ${message}`))` (as `removed`).
  - Calls `console.log(removed.length ? `removed: ${removed.join(", ")}` : "no worktree hook to re…`.
  - Returns `0`.
- Throws `Error`.

*Source: [worktrees.ts:842–859](../../../../packages/vibestack/src/worktrees.ts#L842-L859)*

### `worktreesCommand(cwd, args)`

`vibestack worktrees [--json]`, `vibestack worktrees add <name> --purpose <text> [--base <ref>]`, `vibestack worktrees note <path> <purpose>` and `vibestack worktrees hook …`.

*Takes `cwd: string`, `args: string[]`; asynchronously returns `Promise<number>`.*

- Computes `[sub, ...rest]` as `args`.
- If `sub` is "hook", returns the result of `hookCommand(cwd, rest)` — `vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command..
- **If** `sub` is "add":
  - Calls `readFlags(rest, { "--purpose": "value", "--base": "value" })` (as `{ flags, rest: names }`).
  - Computes `[name]` as `names`.
  - Throws `Error` if `names.length` is not `1` or `typeof flags["--purpose"]` is not "string".
  - Calls `console.log(await addWorktree(cwd, name, flags["--purpose"], typeof flags["--base"] ===…`.
  - Returns `0`.
- **If** `sub` is "note":
  - Throws `Error` if `rest.length` is not `2`.
  - Awaits `repository(cwd)` (as `place`).
  - Calls `path.resolve(cwd, rest[0])` (as `named`).
  - Awaits `git(named, ["rev-parse", "--show-toplevel"])` (as `top`).
  - Calls `real(top.ok ? top.out.trim() : named)` (as `target`).
  - Awaits `reconcile(place, (registry, listed) => { const match = listed.find((w) => w.path !== pl…` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed..
  - Returns `0`.
- Calls `readFlags(args, { "--json": "flag" })` (as `{ flags, rest: extra }`).
- Throws `Error` if `extra.length`.
- Awaits `inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => !w.main })` — Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way. (as `repo`).
- **If** `flags["--json"]`:
  - Calls `console.log(JSON.stringify({ repo: repo.main, base: repo.base, worktrees: repo.worktree…`.
- **Otherwise:**
  - Calls `console.log(worktreeTable(repo.worktrees, Date.now()))`.
- Returns `0`.

*Source: [worktrees.ts:862–891](../../../../packages/vibestack/src/worktrees.ts#L862-L891)*

### `seedBuildCaches(main, target)`

*Takes `main: string`, `target: string`.*

- Computes `candidates` as `[".cache/eslint", ".cache/vitest/modules", "node_modules/.vite"]`.
- **For const rel of candidates:**
  - Calls `path.join(main, rel)` (as `src`).
  - Calls `path.join(target, rel)` (as `dst`).
  - If `!fs.existsSync(src)` or `fs.existsSync(dst)`, reads `continue;`.
  - If `rel.startsWith("node_modules/")` and `!fs.existsSync(path.join(target, "node_modules"))`, reads `continue;`.
  - If `!rel.startsWith("node_modules/")` and `!(await git(target, ["check-ignore", "-q", "--no-index", rel])).ok`, reads `continue;`.
  - Calls `path.dirname(dst)` (as `parent`).
  - Calls `path.join(parent, `.seed-${path.basename(dst)}-${process.pid}-${Math.random().toString(…` (as `stage`).
  - **Tries the following:**
    - Calls `fs.mkdirSync(parent, { recursive: true })`.
    - Calls `fs.cpSync(src, stage, { recursive: true, mode: fs.constants.COPYFILE_FICLONE })`.
    - Tries to call `fs.renameSync(stage, dst)`; if that fails, handles it with ``.
    **On failure:** handles it with ``.
    **Always afterwards:** calls `fs.rmSync(stage, { recursive: true, force: true })`.

*Source: [worktrees.ts:893–911](../../../../packages/vibestack/src/worktrees.ts#L893-L911)*

### `addWorktree(cwd, name, purpose, base?)`

A worktree at `.worktrees/<name>` on a new branch `<name>` from the freshly fetched base, with no upstream until it is pushed.

*Takes `cwd: string`, `name: string`, `purpose: string`, `base: string`; asynchronously returns `Promise<string>`.*

- Awaits `repository(cwd)` (as `place`).
- Computes `{ main }` as `place`.
- Calls `name.replaceAll("/", "-")` (as `dir`).
- Throws `Error` if `!(await git(main, ["check-ref-format", "--branch", name])).ok` or `dir.startsWith(".")`.
- Computes `from` as `base ?? await baseRef(main) ?? "HEAD"`.
- Throws `Error` (``${from} cannot name a base revision``) if `from.startsWith("-")`.
- If `base` is missing or false and `from.startsWith("origin/")`, awaits `git(main, ["fetch", "--quiet", "origin", from.slice("origin/".length)])`.
- Awaits `ensureIgnored(place)` — Make git ignore the registry and `.worktrees/` in this clone when the project does not already..
- Calls `path.join(main, WORKTREE_DIR, dir)` (as `target`).
- Awaits `git(main, ["worktree", "add", "--no-track", "-b", name, "--", target, from])` (as `added`).
- Throws `Error` (`added.out.trim()`) if `added.ok` is missing or false.
- Computes `made` as `target`.
- Awaits `reconcile(place, (registry, listed) => { made = listed.find((w) => real(w.path) === rea…` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed..
- Awaits `seedBuildCaches(main, made)`.
- Returns `made`.

*Source: [worktrees.ts:914–933](../../../../packages/vibestack/src/worktrees.ts#L914-L933)*

### `cleanCommand(cwd, args)`

`vibestack clean [--json] [--apply] [--idle] [--orphans] [--machine] [--days N]`: what stale worktrees and agent leftovers take, and with `--apply` their removal.

*Takes `cwd: string`, `args: string[]`; asynchronously returns `Promise<number>`.*

- Calls `readFlags(args, { "--json": "flag", "--apply": "flag", "--idle": "flag", "--orphans": "…` (as `{ flags, rest }`).
- Throws `Error` if `rest.length`.
- Computes `days` as `flags["--days"] === undefined ? IDLE_DAYS : Number(flags["--days"])`.
- Throws `Error` if `!Number.isInteger(days)` or `days` is below `1`.
- Calls `Boolean(flags["--idle"])` (as `idle`).
- Calls `Boolean(flags["--orphans"])` (as `withOrphans`).
- Calls `Boolean(flags["--machine"])` (as `withMachine`).
- Awaits `inventory(cwd, { network: true, idleDays: days, sized: (w) => fate(w, idle) === "remove…` — Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way. (as `repo`).
- Runs `withOrphans || withMachine ? pool(repo.orphans, async (o) =…` and `withMachine ? machine() : []` and `withMachine ? staleVibestackCache() : []` concurrently (as `[left, other, staleCache]`).
- Calls `repo.worktrees.filter((w) => fate(w, idle) === "remove")` (as `doomed`).
- Computes `loose` as `withOrphans ? left.filter((o) => !o.nested) : []`.
- Calls `repo.worktrees.flatMap((w) => w.class === "moved" && w.relink ? [w.relink] : [])` (as `relinks`).
- Computes `reclaimable` as `doomed.reduce((sum, w) => sum + (w.bytes ?? 0), 0) + loose.reduce((sum, o) => sum +…`.
- Computes `report` as `{ repo: repo.main, base: repo.base, applied: Boolean(flags["--apply"]), worktrees: …`.
- **If** `!flags["--apply"]`:
  - **If** `flags["--json"]`:
    - Calls `console.log(JSON.stringify(report))`.
  - **Otherwise:**
    - Calls `console.log(describe(repo, doomed, left, other, staleCache, { idle, withOrphans, withMa…`.
  - Returns `0`.
- Calls `free(repo.main)` (as `freeBefore`).
- Computes `failed` as `[]`.
- Computes `removed` as `[]`.
- Computes `repaired` as `[]`.
- **If** `relinks.length`:
  - Awaits `git(repo.main, ["worktree", "repair", "--", ...relinks])` (as `fixed`).
  - **If** `fixed.ok`:
    - Calls `repaired.push(...relinks)`.
  - **Otherwise:**
    - Calls `failed.push({ path: repo.main, error: fixed.out.trim() })`.
- **For const w of doomed:**
  - Awaits `git(repo.main, ["-c", "status.showUntrackedFiles=normal", "worktree", "remove", "--", w…` (as `gone`).
  - **If** `gone.ok` is missing or false:
    - Calls `failed.push({ path: w.path, error: gone.out.trim() })`.
    - Reads `continue;`.
  - Calls `removed.push(w.path)`.
  - If `w.integrated` is missing or false or `w.branch` is missing or false or `w.head` is missing or false, reads `continue;`.
  - Awaits `git(repo.main, ["rev-parse", "--verify", "-q", `refs/heads/${w.branch}`])` (as `tip`).
  - If `tip.ok` and `tip.out.trim()` is `w.head`, awaits `git(repo.main, ["branch", "-D", "--", w.branch])`.
- **For const o of loose:**
  - **Tries the following:**
    - Calls `fs.rmSync(o.path, { recursive: true, force: true })`.
    - Calls `removed.push(o.path)`.
    **If `error (e)` occurs:**
      - Calls `failed.push({ path: o.path, error: (e as Error).message })`.
- **For const c of withMachine ? staleCache : []:**
  - **Tries the following:**
    - Calls `fs.rmSync(c.path, { recursive: true, force: true })`.
    - Calls `removed.push(c.path)`.
    **If `error (e)` occurs:**
      - Calls `failed.push({ path: c.path, error: (e as Error).message })`.
- Awaits `reconcile(await repository(repo.main), (registry, listed) => { for (const { path: was, …` — Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed..
- Calls `free(repo.main)` (as `freeAfter`).
- **If** `flags["--json"]`:
  - Calls `console.log(JSON.stringify({ ...report, removed, repaired, failed, freeBefore, freeAfte…`.
- **Otherwise:**
  - **For const where of repaired:**
    - Calls `console.log(`repaired ${tilde(where)}`)`.
  - **For const where of removed:**
    - Calls `console.log(`removed ${tilde(where)}`)`.
  - **For const { path: where, error } of failed:**
    - Calls `console.log(`✗ ${tilde(where)}: ${error}`)`.
  - Calls `console.log(`free space ${formatBytes(freeBefore)} → ${formatBytes(freeAfter)} (estimat…`.
- Returns `failed.length ? 1 : 0`.

*Source: [worktrees.ts:936–1010](../../../../packages/vibestack/src/worktrees.ts#L936-L1010)*

### `describe(repo, doomed, left, other, staleCache, options)`

*Takes `repo: Repo`, `doomed: Worktree[]`, `left: Orphan[]`, `other: MachineItem[]`, `staleCache: CacheCleanupItem[]`, `options: { idle: boolean; withOrphans: boolean; withMach…`; returns `string`.*

- Calls `Date.now()` (as `now`).
- Computes `lines` as `[`${tilde(repo.main)}, base ${repo.base ?? "(none found)"}`]`.
- Computes `section` as `(title: string, worktrees: Worktree[]) => { if (worktrees.length) lines.push("", ti…`.
- Computes `named` as `["moved", "stranded", "nested", "gone", "offline"]`.
- Calls `section("removes:", doomed)`.
- Calls `section("review (`--apply` relinks moved ones with `git worktree repair`):", repo.workt…`.
- Computes `kept` as `new Map<Class, number>()`.
- **For const w of repo.worktrees:**
  - If `!doomed.includes(w)` and `!named.includes(w.class)` and `w.class` is not "main", saves `w.class` in `kept`.
- If `kept.size`, calls `lines.push("", `keeps: ${[...kept].map(([c, n]) => `${n} ${c}${c === "idle" ? " (--idle…`.
- Calls `left.filter((o) => !o.nested)` (as `loose`).
- Calls `left.flatMap((o) => o.nested ? [[tilde(o.path), tilde(o.nested)]] : [])` (as `held`).
- **If** `loose.length` and `loose.every((o) => o.bytes !== undefined)`:
  - Calls `loose.reduce((sum, o) => sum + (o.bytes ?? 0), 0)` (as `total`).
  - Calls `lines.push("", `orphans, ${formatBytes(total)}${options.withOrphans ? "" : " (--orphans…`.
- **Otherwise:**
  - If `loose.length`, calls `lines.push("", `${loose.length} orphan checkouts under the agents' worktree directories…`.
- If `held.length`, calls `lines.push("", "orphans kept, a repository inside holds changes or commits no remote ha…`.
- **If** `staleCache.length`:
  - Calls `staleCache.reduce((sum, c) => sum + c.bytes, 0)` (as `total`).
  - Calls `lines.push("", `stale Vibestack cache entries, ${formatBytes(total)} (--machine --apply…`.
- **If** `other.length`:
  - Calls `lines.push("", "elsewhere on this machine (not removed):", table([["what", "size", "pat…`.
- **Otherwise:**
  - If `options.withMachine` is missing or false, calls `lines.push("", "--machine also sizes transcripts, agent sessions, emulator and simulato…`.
- Computes `removable` as `doomed.length || (options.withOrphans && loose.length) || (options.withMachine && s…`.
- Calls `lines.push("", removable ? `reclaimable ${formatBytes(options.reclaimable)}: run \`${vi…`.
- Returns the result of `lines.join("\n")`.

*Source: [worktrees.ts:1012–1038](../../../../packages/vibestack/src/worktrees.ts#L1012-L1038)*
