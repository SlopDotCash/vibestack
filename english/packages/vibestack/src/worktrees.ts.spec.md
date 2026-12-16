# worktrees.ts

*Source: [packages/vibestack/src/worktrees.ts](../../../../packages/vibestack/src/worktrees.ts) · TypeScript · rev `b1559f5ee9fe`*

## Data Shapes & Contracts

### `Entry` *(Data Shape)* · [worktrees.ts:18–24](../../../../packages/vibestack/src/worktrees.ts#L18-L24)

What the registry keeps of a worktree: only what git cannot say.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **branch** | text | optional |
| **base** | text | optional |
| **createdAt** | text | required |
| **purpose** | text | optional |
| **createdBy** | `{ agent: Agent; session?: string }` | required |

### `Registry` *(Data Shape)* · [worktrees.ts:26–29](../../../../packages/vibestack/src/worktrees.ts#L26-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required |
| **worktrees** | map from text to `Entry` | required |

### `Facts` *(Data Shape)* · [worktrees.ts:74–94](../../../../packages/vibestack/src/worktrees.ts#L74-L94)

What git says of one worktree.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **head** | text | optional |
| **branch** | text | optional |
| **main** | yes/no flag | required |
| **current** | yes/no flag | required |
| **locked** | text | optional |
| **holds** | text | optional |
| **nested** | text | optional |
| **relink** | text | optional |
| **missing** | yes/no flag | required |
| **offline** | yes/no flag | required |
| **dirty** | yes/no flag | required |
| **unpushed** | number | required |
| **stranded** | number | required |
| **integrated** | `Integration` | optional |
| **gone** | yes/no flag | required |
| **longLived** | yes/no flag | required |
| **createdAt** | number | required |
| **lastUsed** | number | required |

### `Worktree` *(Data Shape)* · [worktrees.ts:96–101](../../../../packages/vibestack/src/worktrees.ts#L96-L101)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **class** | `Class` | required |
| **detail** | text | optional |
| **entry** | `Entry` | optional |
| **bytes** | number | optional |

### `Repo` *(Data Shape)* · [worktrees.ts:103–108](../../../../packages/vibestack/src/worktrees.ts#L103-L108)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **main** | text | required |
| **base** | text | optional |
| **worktrees** | list of `Worktree` | required |
| **orphans** | list of `Orphan` | required |

### `Orphan` *(Data Shape)* · [worktrees.ts:111](../../../../packages/vibestack/src/worktrees.ts#L111)

A checkout an agent left of a repository that is gone; `nested` names a repository inside it holding work found nowhere else, which keeps it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **nested** | text | optional |
| **bytes** | number | optional |

### `Listed` *(Data Shape)* · [worktrees.ts:209](../../../../packages/vibestack/src/worktrees.ts#L209)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **head** | text | optional |
| **branch** | text | optional |
| **locked** | text | optional |
| **prunable** | yes/no flag | required |
| **bare** | yes/no flag | required |

### `Place` *(Data Shape)* · [worktrees.ts:340](../../../../packages/vibestack/src/worktrees.ts#L340)

A repository as seen from inside it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **main** | text | required |
| **common** | text | required |
| **current** | text | optional |

### `Link` *(Data Shape)* · [worktrees.ts:359](../../../../packages/vibestack/src/worktrees.ts#L359)

A checkout under a directory where agents keep worktrees; `gitdir` is absent for a full clone or non-git entry.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **top** | text | required |
| **dir** | text | required |
| **gitdir** | text | optional |
| **topHasOther** | yes/no flag | optional |

### `MachineItem` *(Data Shape)* · [worktrees.ts:627](../../../../packages/vibestack/src/worktrees.ts#L627)

What else fills a disk where agents work, reported with what frees it; `--machine --apply` deletes only stale Vibestack cache entries, never these.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required |
| **path** | text | required |
| **bytes** | number | required |
| **free** | text | required |

### `CacheCleanupItem` *(Data Shape)* · [worktrees.ts:629](../../../../packages/vibestack/src/worktrees.ts#L629)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required |
| **path** | text | required |
| **bytes** | number | required |
| **reason** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Agent`** | type | `(typeof AGENTS)[number]` | [worktrees.ts:14](../../../../packages/vibestack/src/worktrees.ts#L14) |
| **`Integration`** | type | "ancestor", "cherry", "tree", or "pr" | [worktrees.ts:47](../../../../packages/vibestack/src/worktrees.ts#L47) |
| **`Class`** | type | `keyof typeof CLASSES` | [worktrees.ts:67](../../../../packages/vibestack/src/worktrees.ts#L67) |
| **`Fate`** | type | "remove", "repair", or "keep" | [worktrees.ts:71](../../../../packages/vibestack/src/worktrees.ts#L71) |

## Behavior

### `isAgent(value)`

*Takes `value`; returns yes/no flag.*

Checks whether any item in the agents (`AGENTS`) satisfies the agent is the value.

*Source: [worktrees.ts:15](../../../../packages/vibestack/src/worktrees.ts#L15)*

### `CLASSES`

What `clean --apply` does with each class: remove it, remove it only with `--idle`, relink it, or keep it.

| Key | Value |
| :--- | :--- |
| `main` | { does: "keep", why: "the main worktree" } |
| `current` | { does: "keep", why: "this shell is in it" } |
| `moved` | { does: "repair", why: "moved with its repository; `git worktree re… |
| `locked` | { does: "keep", why: "locked" } |
| `holds` | { does: "keep", why: "another worktree is inside it, and removing i… |
| `nested` | { does: "keep", why: "a git repository among its ignored files has … |
| `offline` | { does: "keep", why: "on a disk that is not there now" } |
| `prunable` | { does: "remove", why: "its directory is gone" } |
| `stranded` | { does: "keep", why: "its directory is gone, but its HEAD holds com… |
| `dirty` | { does: "keep", why: "uncommitted or untracked changes" } |
| `recent` | { does: "keep", why: "used in the last hour" } |
| `integrated` | { does: "remove", why: "the commits made in it are in the base" } |
| `gone` | { does: "keep", why: "upstream deleted but commits not found in the… |
| `idle` | { does: "idle", why: "clean, pushed and untouched" } |
| `active` | { does: "keep", why: "in progress" } |

*Source: [worktrees.ts:50–66](../../../../packages/vibestack/src/worktrees.ts#L50-L66)*

### `classify(w, now, idleDays)`

One class per worktree, protections first.

*Takes `w` (`Facts`), `now` (number), and `idleDays` (number); returns `{ class: Class; detail?: string; }`.*

- Returns `{ class: "main" }` if `w.main`.
- Returns `{ class: "current" }` if `w.current`.
- Returns an object containing `class` and `detail` if `w.relink`.
- Returns an object containing `class` and `detail` if the w's locked is present.
- Returns `{ class: "holds", detail: tilde(w.holds) }` if `w.holds`.
- Returns `{ class: "nested", detail: tilde(w.nested) }` if `w.nested`.
- Returns `{ class: "offline" }` if `w.missing` and `w.offline`.
- Returns an object containing `class` and `detail` if `w.missing` and `w.stranded`.
- Returns `{ class: "prunable" }` if `w.missing`.
- Returns `{ class: "dirty" }` if `w.dirty`.
- Returns `{ class: "recent" }` if the now minus the w's last used is below the hour (`HOUR`).
- Returns `{ class: "integrated", detail: w.integrated }` if `w.integrated`.
- Returns `{ class: "gone" }` if `w.gone`.
- Returns `{ class: "active", detail: "long-lived branch" }` if `w.longLived`.
- Returns `{ class: "idle" }` when the w's unpushed is missing and the now minus the w's last used is at least `idleDays * DAY`, otherwise returns `{ class: "active" }`.

*Source: [worktrees.ts:114–131](../../../../packages/vibestack/src/worktrees.ts#L114-L131)*

### `fate(w, idle)`

*Takes `w` (`Worktree`) and `idle` (yes/no flag); returns `Fate`.*

Sets the does to `CLASSES[w.class].does`, then returns whether the does is `"idle" ? (idle ? "remove" : "keep") : does`.

*Source: [worktrees.ts:133–136](../../../../packages/vibestack/src/worktrees.ts#L133-L136)*

### `run`

Calls `promisify(execFile)`.

*Source: [worktrees.ts:138](../../../../packages/vibestack/src/worktrees.ts#L138)*

### `git(cwd, args, input?)`

*Takes `cwd` (text), `args` (list of text), and optional `input` (text); asynchronously returns `{ ok: boolean; out: string; }`.*

- Tries the following:
  - When the input is present:
    - Awaits `import("./run.ts")`.
    - Awaits `exec("git", args, cwd, { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: …`.
    - Returns whether the response's status is 0 and `!res.stopped ? { ok: true, out: res.stdout } : { ok: false, out: res.…`.
  - Awaits `run("git", args, { cwd, maxBuffer: 1 << 26, env: { ...process.env, GIT_OPTIONAL_LOCKS: …`.
  - Returns `{ ok: true, out: stdout }`.
  If `error (e)` occurs:
    - Sets the failed to `e`.
    - Returns an object containing `ok` and `out`.

*Source: [worktrees.ts:140–153](../../../../packages/vibestack/src/worktrees.ts#L140-L153)*

### `GIT_INVENTORY_CONCURRENCY`

*Returns number.*

Takes the smaller of `8` and `os.availableParallelism()`.

*Source: [worktrees.ts:156](../../../../packages/vibestack/src/worktrees.ts#L156)*

### `vibestackCacheRoot()`

*Returns text.*

Builds a temporary path alongside the destination.

*Source: [worktrees.ts:158–160](../../../../packages/vibestack/src/worktrees.ts#L158-L160)*

### `size(dir)`

Bytes a directory takes on disk, as `du` counts them; clones and hard links count in full.

*Takes `dir` (text); asynchronously returns number.*

- Returns 0 if `!fs.existsSync(dir)`.
- Tries the following:
  - Awaits `run("du", ["-sk", "--", dir], { maxBuffer: 1 << 20 })`.
  - Returns whether `Number(stdout.split(/\s/)[0]) * 1024` or `0`.
  If `error (e)` occurs:
    - Returns whether `Number((e as { stdout?: string }).stdout?.split(/\s/)[0]) * 1024` or `0`.

*Source: [worktrees.ts:163–171](../../../../packages/vibestack/src/worktrees.ts#L163-L171)*

### `free(dir)`

*Takes `dir` (text); returns number.*

Calls `fs.statfsSync(dir)`, then returns `s.bavail * s.bsize`.

*Source: [worktrees.ts:173–176](../../../../packages/vibestack/src/worktrees.ts#L173-L176)*

### `real(p)`

*Takes `p` (text).*

- Tries to delegates to `fs.realpathSync(p)`; if that fails, resolves path from `p`.

*Source: [worktrees.ts:178](../../../../packages/vibestack/src/worktrees.ts#L178)*

### `confirmedMissing(target)`

A path that is missing for certain: its nearest existing ancestor is a readable, non-empty directory that is not a mount root, so neither an unplugged disk, an unmounted share nor a directory this user cannot enter hides it.

*Takes `target` (text); returns yes/no flag.*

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

*Takes `dir` (text); returns optional text.*

- Tries the following:
  - Trims whitespace from `/^gitdir: (.+)$/m.exec(fs.readFileSync(path.join(dir, ".git"), "utf8"))?.[1]`.
  - Returns `line ? path.resolve(dir, line) : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [worktrees.ts:200–207](../../../../packages/vibestack/src/worktrees.ts#L200-L207)*

### `parseList(out)`

*Takes `out` (text); returns list of `Listed`.*

```mermaid
flowchart TD
    s1(["parseList"])
    s2["Set records"]
    s1 --> s2
    s3["Set current"]
    s2 --> s3
    s4["For each line in out.split(\0)"]
    s3 --> s4
    s5(["Return records"])
    s4 --> s5
```

- Sets the records to an empty list.
- Sets the current to nothing (`undefined`).
- Walks through each line in `out.split("\0")`:
  - When the line is missing:
    - Updates the current to nothing (`undefined`).
    - Skips to the next iteration.
  - Splits `line` on " ".
  - Joins `rest` with " ".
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

*Takes `cwd` (text); asynchronously returns list of `Listed`.*

Calls `parseList((await git(cwd, ["worktree", "list", "--porcelain", "-z"])).out)`, throws an error (`git lists no worktrees for ${cwd}`) if the listed's length is missing, and returns the listed.

*Source: [worktrees.ts:229–233](../../../../packages/vibestack/src/worktrees.ts#L229-L233)*

### `adminDirs(common)`

Each linked worktree's administrative directory, by the worktree's path.

*Takes `common` (text); returns map from text to text.*

- Builds a temporary path alongside the destination.
- Sets the found to `new Map<string, string>()`.
- Walks through each name in `fs.existsSync(root) ? fs.readdirSync(root) : []`:
  - Builds a temporary path alongside the destination.
  - Tries to saves `real(path.dirname(path.resolve(admin, fs.readFileSync(path.…` in the found; if that fails, handles it with ``.
- Returns the found.

*Source: [worktrees.ts:236–244](../../../../packages/vibestack/src/worktrees.ts#L236-L244)*

### `times(admin)`

*Takes `admin` (optional text); returns `{ createdAt: any; lastUsed: number; }`.*

Sets the stat to whether the admin exists and `fs.statSync(admin, { throwIfNoEntry: false })`, returns `{ createdAt: 0, lastUsed: Date.now() }` if the admin is missing or the stat is missing, transforms each item of `["HEAD", "index", "logs/HEAD"]`, and returns an object containing `createdAt` and `lastUsed`.

*Source: [worktrees.ts:246–251](../../../../packages/vibestack/src/worktrees.ts#L246-L251)*

### `baseRef(main)`

*Takes `main` (text); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["baseRef"])
    s2["git(main, [symbolic-ref, -q, --short, refs/re…"]
    s1 --> s2
    s3{"origin.ok and origin.out.trim()?"}
    s2 --> s3
    s4["Trims whitespace from origin.out"]
    s3 -- "Yes" --> s4
    s5["For each ref in [origin/main, origin/master, …"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Awaits `git(main, ["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"])`.
- If `origin.ok` and `origin.out.trim()`, trims whitespace from `origin.out`.
- Walks through each reference in `["origin/main", "origin/master", "origin/develop", "main", …`:
  - Returns the reference if `(await git(main, ["rev-parse", "--verify", "-q", `${ref}^{commit}`])).ok`.
- Returns nothing (`undefined`).

*Source: [worktrees.ts:253–260](../../../../packages/vibestack/src/worktrees.ts#L253-L260)*

### `mergedHeads(main, baseBranch)`

The head commits of pull requests GitHub merged into the base branch, when `gh` can say; nothing offline.

*Takes `main` (text) and `baseBranch` (text); asynchronously returns set of text.*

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

*Takes `main` (text), `worktree` (text), and `branch` (optional text); asynchronously returns yes/no flag.*

Runs `...(fs.existsSync(worktree) ? [git(worktree, ["log", "-g", …` and `...(branch ? [git(main, ["log", "-g", "--format=%gs", `refs…` concurrently, then checks whether any item in the logs `({ ok, out }) => ok && out.split("\n").some((line) => MADE_…`.

*Source: [worktrees.ts:276–282](../../../../packages/vibestack/src/worktrees.ts#L276-L282)*

### `integration(main, head, base, baseTree, getMerged)`

*Takes `main` (text), `head` (text), `base` (text), `baseTree` (text), and `getMerged` (function returning async set of text); asynchronously returns optional `Integration`.*

```mermaid
flowchart TD
    s1(["integration"])
    s2{"(await git(main, [merge-base, --is-ancestor…?"}
    s1 --> s2
    s3["Return ancestor"]
    s2 -- "Yes" --> s3
    s4["git(main, [cherry, base, head])"]
    s2 --> s4
    s5["Filters cherry.out.split(\n) (Boolean)"]
    s4 --> s5
    s6{"cherry.ok and lines.length and lines.every(…?"}
    s5 --> s6
    s7["Return cherry"]
    s6 -- "Yes" --> s7
    s8["git(main, [merge-tree, --write-tree, base, he…"]
    s6 --> s8
    s9{"merge.ok and merge.out.split(\n)[0] is the …?"}
    s8 --> s9
    s10["Return tree"]
    s9 -- "Yes" --> s10
    s11{"(await getMerged()).has(head)?"}
    s9 --> s11
    s12["Return pr"]
    s11 -- "Yes" --> s12
    s13(["Return undefined"])
    s11 --> s13
```

- Returns "ancestor" if `(await git(main, ["merge-base", "--is-ancestor", head, base])).ok`.
- Awaits `git(main, ["cherry", base, head])`.
- Filters `cherry.out.split("\n")` to items `Boolean`.
- Returns "cherry" if `cherry.ok` and `lines.length` and `lines.every((line) => line.startsWith("-"))`.
- Awaits `git(main, ["merge-tree", "--write-tree", base, head])`.
- Returns "tree" if `merge.ok` and `merge.out.split("\n")[0]` is the base tree.
- Returns "pr" when `(await getMerged()).has(head)`, otherwise returns nothing (`undefined`).

*Source: [worktrees.ts:284–293](../../../../packages/vibestack/src/worktrees.ts#L284-L293)*

### `repositoriesUnder(dir)`

The git repositories in or under `dir`, its symbolic links not followed.

*Takes `dir` (text); asynchronously returns list of text.*

Awaits `fs.promises.readdir(dir, { withFileTypes: true }).catch(() => [])`, runs `entries.filter((e) => e.isDirectory() && e.name !== ".git")…` concurrently, and returns `[...(entries.some((e) => e.name === ".git") ? [dir] : []), ...below.flat()]`.

*Source: [worktrees.ts:296–300](../../../../packages/vibestack/src/worktrees.ts#L296-L300)*

### `holdsWork(repo)`

Whether a repository holds work found nowhere else: changes, a stash, or a commit no remote holds that nothing records as received (a clone, a fast-forward or rebase onto a fetched commit, the last fetch, a shallow boundary), so a pinned checkout of someone's commit holds none and a commit whose reflog is gone still counts; one git cannot read counts.

*Takes `repo` (text); asynchronously returns yes/no flag.*

- Runs `git(repo, ["status", "--porcelain", "--untracked-files=norm…` and `git(repo, ["stash", "list"])` and `git(repo, ["log", "-g", "--format=%H %gs", "--all"])` and `git(repo, ["rev-parse", "--git-path", "FETCH_HEAD", "--git-…` concurrently.
- Returns true if the status' ok is missing or the stashes' ok is missing or the reflog's ok is missing or the records' ok is missing or `status.out.trim()` is not "" or `stashes.out.trim()` is not "".
- Transforms each item of `reflog.out.split("\n").filter(Boolean)`.
- Sets the made to `new Set(entries.filter(({ subject }) => MADE_IN_NESTED.test(subject) && !RECEIVED.t…`.
- Runs `records.out.split("\n").filter(Boolean).map((file) => fs.pr…` concurrently.
- Sets the received to `new Set([...entries.filter(({ subject }) => RECEIVED.test(subject)).map(({ commit }…`.
- Sets the received list to `[...received]`.
- Sets the unaccounted to whether `receivedList.length > 500 ? await git(repo, ["rev-list", "--max-count=1", "--ignore…`.
- Returns !unaccounted.ok || unaccounted.out.trim() !== ".

*Source: [worktrees.ts:303–320](../../../../packages/vibestack/src/worktrees.ts#L303-L320)*

### `nestedWork(worktree)`

The first git repository among a worktree's ignored files that holds work found nowhere else, which removing the worktree would delete.

*Takes `worktree` (text); asynchronously returns optional text.*

Awaits `git(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory"…`, sets the dirs to `ignored.ok ? ignored.out.split("\0").filter((entry) => entry.endsWith("/")).map((en…`, calls `(await Promise.all(dirs.map(repositoriesUnder))).flat()`, and finds the entry in `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENTORY_CONCURRENCY))` `Boolean`.

*Source: [worktrees.ts:323–328](../../../../packages/vibestack/src/worktrees.ts#L323-L328)*

### `orphanWork(orphan)`

The first repository in an orphan holding work found nowhere else; a checkout of a repository that is gone, as the orphan's own are, holds none.

*Takes `orphan` (text); asynchronously returns optional text.*

Filters `(await repositoriesUnder(orphan))` to items where `{ const gitdir = gitdirOf(repo); return !gitdir |…`, then finds the entry in `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENTORY_CONCURRENCY))` `Boolean`.

*Source: [worktrees.ts:331–337](../../../../packages/vibestack/src/worktrees.ts#L331-L337)*

### `repository(cwd)`

*Takes `cwd` (text); asynchronously returns `Place`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--show-toplevel"])`.
- Sets the common out to nothing (`undefined`).
- Sets the current to nothing (`undefined`).
- When `both.ok`:
  - Splits `both.out.trim()` on "\n".
  - Updates the common out to lines[0]?.trim() ?? ".
  - Updates the current to `lines[1]?.trim() ? real(lines[1].trim()) : undefined`.
- Otherwise:
  - Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])`.
  - Throws an error (`${cwd} is not inside a git repository`) if the common's ok is missing.
  - Updates the common out to `common.out.trim()`.
- Returns an object containing `main`, `common`, and `current`.

*Source: [worktrees.ts:342–356](../../../../packages/vibestack/src/worktrees.ts#L342-L356)*

### `agentRoots(main)`

Where agents keep worktrees: this machine's agent homes, and this repository's own places.

*Takes `main` (text); returns list of any value.*

Returns `[ path.join(os.homedir(), ".codex", "worktrees"), path.join(os.homedir(), ".gemini", "ant…`.

*Source: [worktrees.ts:362–369](../../../../packages/vibestack/src/worktrees.ts#L362-L369)*

### `within(parent, dir)`

*Takes `parent` (text) and `dir` (text); returns yes/no flag.*

Computes relative path from `parent` to `dir`, then returns whether the relative is not "" and the relative does not start with ".." and the relative is not absolute.

*Source: [worktrees.ts:371–374](../../../../packages/vibestack/src/worktrees.ts#L371-L374)*

### `repositoryOf(gitdir)`

The repository a `.git` file names: a linked worktree's administrative directory sits in its `worktrees/`.

*Takes `gitdir` (text).*

Returns whether `path.basename(path.dirname(gitdir))` is `"worktrees" ? path.dirname(path.dirname(gitdir)) …`.

*Source: [worktrees.ts:377](../../../../packages/vibestack/src/worktrees.ts#L377)*

### `agentLinks(main)`

Every checkout one level or two under the agent roots; symlinks and directories holding non-git siblings are never wiped as a whole.

*Takes `main` (text); returns list of `Link`.*

```mermaid
flowchart TD
    s1(["agentLinks"])
    s2["Set links"]
    s1 --> s2
    s3["For each root in agentRoots(main)"]
    s2 --> s3
    s4(["Return links"])
    s3 --> s4
```

- Sets the links to an empty list.
- Walks through each root in `agentRoots(main)`:
  - Sets the names to nothing (`undefined`).
  - Tries to updates the names to `fs.readdirSync(root)`; if that fails, skips to the next iteration.
  - Walks through each name in the names:
    - Builds a temporary path alongside the destination.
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
        - Lists entries in directory `top`.
        - Sets the top has other to false.
        - Sets the child links to an empty list.
        - Walks through each entry in the entries:
          - When its name is not ".DS_Store":
            - When `!entry.isDirectory()` or `entry.isSymbolicLink()`:
              - Updates the top has other to true.
              - Skips to the next iteration.
            - Builds a temporary path alongside the destination.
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

*Takes `listedPath` (text), `admin` (optional text), `main` (text), and `links` (list of `Link`); returns optional text.*

Returns nothing (`undefined`) if the admin is missing, gets the file name of `admin`, and returns `links.find(({ dir, gitdir }) => { if (!gitdir || path.basename(gitdir) !== id || path.bas…`.

*Source: [worktrees.ts:429–437](../../../../packages/vibestack/src/worktrees.ts#L429-L437)*

### `inventory(cwd, options)`

Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.

*Takes `cwd` (text) and `options` (`{ network: boolean; idleDays: number; sized: (w: Worktree) …`); asynchronously returns `Repo`.*

```mermaid
flowchart TD
    s1(["inventory"])
    s2["repository(cwd)"]
    s1 --> s2
    s3["Set { main, current }"]
    s2 --> s3
    s4["reconcile(place)"]
    s3 --> s4
    s5["baseRef(main)"]
    s4 --> s5
    s6["base?.replace(/^[^/]+\//, )"]
    s5 --> s6
    s7["concurrent"]
    s6 --> s7
    s8["Set merged promise"]
    s7 --> s8
    s9["Set getMerged()"]
    s8 --> s9
    s10["Date.now()"]
    s9 --> s10
    s11["Maps each item of listed ((w) = real(w.path))"]
    s10 --> s11
    s12["Maps each item of listed ((w) = w.path !== ma…"]
    s11 --> s12
    s13["Set links"]
    s12 --> s13
    s14["listed.flatMap((_, idx) = missingFlags[idx] /…"]
    s13 --> s14
    s15["pool(listed.map((w, idx) = ({ w, realPath: re…"]
    s14 --> s15
    s16["pool(unsizedWorktrees, async (worktree): Prom…"]
    s15 --> s16
    s17["Set orphans"]
    s16 --> s17
    s18{"options.orphans and links.length?"}
    s17 --> s18
    s19["Handle branch"]
    s18 -- "Yes" --> s19
    s20(["Return { main, base, worktrees, orphans }"])
    s18 --> s20
```

- Awaits `repository(cwd)`.
- Sets `{ main, current }` to the place.
- Awaits `reconcile(place)` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Awaits `baseRef(main)`.
- Calls `base?.replace(/^[^/]+\//, "")`.
- Runs `git(main, ["for-each-ref", "--format=%(refname:short)%00%(u…` and `base ? git(main, ["rev-parse", `${base}^{tree}`]).then(({ o…` concurrently.
- Sets the merged promise to nothing (`undefined`).
- Helper **`getMerged()`** — If the options' network is missing or the base branch is missing, delegates to `Promise.resolve(new Set<string>())`, then returns the merged promise (falling back to `= mergedHeads(main, baseBranch)`).
- Calls `Date.now()`.
- Transforms each item of the listed.
- Transforms each item of the listed.
- Sets the links to `agentLinks(main)` when `options.orphans` or `missingFlags.some(Boolean)`, otherwise an empty list.
- Calls `listed.flatMap((_, idx) => missingFlags[idx] || !fs.existsSync(listed[idx].path) ? [] :…`.
- Awaits `pool(listed.map((w, idx) => ({ w, realPath: realPaths[idx], missing: missingFlags[idx] …`.
- Awaits `pool(unsizedWorktrees, async (worktree): Promise<Worktree> => options.sized(worktree) &…`.
- Sets the orphans to an empty list.
- When `options.orphans` and `links.length`:
  - Sets the claimed to `new Set([...realPaths, ...worktrees.flatMap((w) => w.relink ? [real(w.relink)] : []…`.
  - Helper **`isOrphanLink({ dir, gitdir })`** — Returns whether the gitdir is present and `confirmedMissing(repositoryOf(gitdir))` and `!claimed.has(real(dir))`.
  - Filters `[...new Set(links.map((link) => link.top))]` to items where `!within(main, top)`.
  - Sets the gone to an empty list.
  - Walks through each top in the tops:
    - Filters the links to items whose top matches the top.
    - When `!ofTop.some((link) => link.topHasOther)` and `ofTop.every(isOrphanLink)`:
      - Appends the top to the gone.
    - Otherwise:
      - Walks through each link in the of top:
        - If its directory is not the top and the link is an orphan link, appends its directory to the gone.
  - Updates the orphans to `await pool(gone, async (target) => ({ path: target, nested:…`.
- Returns `main`, `base`, `worktrees`, and `orphans`.

*Source: [worktrees.ts:440–512](../../../../packages/vibestack/src/worktrees.ts#L440-L512)*

### `agentOfPath(worktree)`

*Takes `worktree` (text); returns `"unknown" | "claude" | "codex" | "cursor" | "gemini" | "droid" | "muse" | "grok" | "human"`.*

```mermaid
flowchart TD
    s1(["agentOfPath"])
    s2["os.homedir()"]
    s1 --> s2
    s3["For each [dir, agent] in [[.codex, codex], [.…"]
    s2 --> s3
    s4["For each [agent, dir] in Object.entries(IN_RE…"]
    s3 --> s4
    s5(["Return unknown"])
    s4 --> s5
```

- Calls `os.homedir()`.
- Walks through each entry (`dir` and `agent`) in `[[".codex", "codex"], [".gemini", "gemini"], [".grok", "gro…`:
  - Returns the agent if `worktree.startsWith(path.join(home, dir) + path.sep)`.
- Walks through each entry (`agent` and `dir`) in `Object.entries(IN_REPO_WORKTREES)`:
  - Returns the agent if `worktree.includes(`${path.sep}${path.join(dir)}${path.sep}`)` and the agent is an agent.
- Returns "unknown".

*Source: [worktrees.ts:514–523](../../../../packages/vibestack/src/worktrees.ts#L514-L523)*

### `madeIn(agent, session)`

*Takes `agent` (`Agent`) and `session` (optional text); returns `{ agent: Agent; session?: string; }`.*

Returns `{ agent, ...(session ? { session } : {}) }`.

*Source: [worktrees.ts:525](../../../../packages/vibestack/src/worktrees.ts#L525)*

### `agentOfEnvironment(env?)`

The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.

*Takes optional `env`; returns optional `{ agent: Agent; session?: string; }`.*

```mermaid
flowchart TD
    s1(["agentOfEnvironment"])
    s2["(env.AI_AGENT ?? ).toLowerCase()"]
    s1 --> s2
    s3{"env.GROK_SESSION_ID or named.includes(grok)?"}
    s2 --> s3
    s4["madeIn(grok, env.GROK_SESSION_ID)"]
    s3 -- "Yes" --> s4
    s5{"env.CLAUDECODE or named.includes(claude)?"}
    s3 --> s5
    s6["madeIn(claude, env.CLAUDE_CODE_SESSION_ID)"]
    s5 -- "Yes" --> s6
    s7{"env.CURSOR_PROJECT_DIR or named.includes(cu…?"}
    s5 --> s7
    s8["madeIn(cursor, undefined)"]
    s7 -- "Yes" --> s8
    s9{"env.FACTORY_PROJECT_DIR or env.DROID_PROJEC…?"}
    s7 --> s9
    s10["madeIn(droid, undefined)"]
    s9 -- "Yes" --> s10
    s11{"Object.keys(env).some((name) = name.startsW…?"}
    s9 --> s11
    s12["madeIn(codex, env.CODEX_THREAD_ID)"]
    s11 -- "Yes" --> s12
    s13{"env.GEMINI_CLI or named.includes(gemini)?"}
    s11 --> s13
    s14["madeIn(gemini, env.GEMINI_SESSION_ID)"]
    s13 -- "Yes" --> s14
    s15(["Return undefined"])
    s13 --> s15
```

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

*Takes `where` (text) and `terminal` (yes/no flag); returns `{ agent: Agent; session?: string; }`.*

Calls `agentOfPath(where)`, then returns `agentOfEnvironment()` (falling back to `{ agent: byPath !== "unknown" ? byPath : terminal ? "human" : "un…`).

*Source: [worktrees.ts:540–543](../../../../packages/vibestack/src/worktrees.ts#L540-L543)*

### `parseRegistry(file)`

*Takes `file` (text); returns `Registry`.*

```mermaid
flowchart TD
    s1(["parseRegistry"])
    s2{"!fs.existsSync(file)?"}
    s1 --> s2
    s3["Return { version: 1, worktrees: {} }"]
    s2 -- "Yes" --> s3
    s4["Set raw"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6{"the raw is not a record or the raw's versio…?"}
    s5 --> s6
    s7["Fail: an error (${file}: expected {version:…"]
    s6 -- "Yes" --> s7
    s8["Set worktrees"]
    s6 --> s8
    s9["For each [where, value] in Object.entries(raw…"]
    s8 --> s9
    s10(["Return { version: 1, worktrees }"])
    s9 --> s10
```

- Returns `{ version: 1, worktrees: {} }` if `!fs.existsSync(file)`.
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(fs.readFileSync(file, "utf8"))`; if that fails, throws an error.
- Throws an error (`${file}: expected {"version":1,"worktrees":{…}}`) if the raw is not a record or the raw's version is not 1 or the raw's worktrees is not a record.
- Sets the worktrees to an empty object.
- Walks through each entry (`where` and `value`) in `Object.entries(raw.worktrees)`:
  - Throws an error (`${file}: the entry for ${where} needs createdAt and createdBy`) if the value is not a record or the value's created at is not a string or the value's created by is not a record.
  - Helper **`text(v)`** — Returns whether `v` is a string and `v ? v : undefined`.
  - Sets the agent to the value's created by agent.
  - Updates `worktrees[where] = { ...(text(value.branch) ? { branch: text(value.branch) } :…`.
- Returns `{ version: 1, worktrees }`.

*Source: [worktrees.ts:545–567](../../../../packages/vibestack/src/worktrees.ts#L545-L567)*

### `ensureIgnored(main, common)`

Make git ignore the registry and `.worktrees/` in this clone when the project does not already.

*Accepts props `main` and `common`.*

```mermaid
flowchart TD
    s1(["ensureIgnored"])
    s2["Set missing"]
    s1 --> s2
    s3["For each [probe, line] in [[REGISTRY, /${REGI…"]
    s2 --> s3
    s4{"the missing's length is missing?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["Creates directory path.join(common, info)"]
    s4 --> s6
    s7["fs.appendFileSync(path.join(common, info, exc…"]
    s6 --> s7
```

- Sets the missing to an empty list.
- For each `[probe, line]` in `[[REGISTRY, `/${REGISTRY}*`], [`${WORKTREE_DIR}/probe`, `/$…`:
  - If `!(await git(main, ["check-ignore", "-q", "--no-index", probe])).ok`, appends the line to the missing.
- Returns if the missing's length is missing.
- Creates directory `path.join(common, "info")`.
- Calls `fs.appendFileSync(path.join(common, "info", "exclude"), `\n${missing.join("\n")}\n`)`.

*Source: [worktrees.ts:570–578](../../../../packages/vibestack/src/worktrees.ts#L570-L578)*

### `reconcile(place, change?, waits?)`

Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.

*Takes `place` (`Place`), optional `change` (`(registry: Registry, listed: Listed[], adopted: ReadonlySet…`), and optional `waits` (number); asynchronously returns `{ registry: Registry; listed: Listed[]; admins: Map<string, string>; }`.*

```mermaid
flowchart TD
    s1(["reconcile"])
    s2["Builds path from place.main / REGISTRY"]
    s1 --> s2
    s3["Builds path from place.common / vibestack-wor…"]
    s2 --> s3
    s4["tryLock(lock)"]
    s3 --> s4
    s5["Set deadline"]
    s4 --> s5
    s6["Set backoff"]
    s5 --> s6
    s7["For typeof release === number && Date.now() d…"]
    s6 --> s7
    s8{"the release is a number?"}
    s7 --> s8
    s9["Fail: an error"]
    s8 -- "Yes" --> s9
    s10["Guaranteed cleanup block"]
    s8 --> s10
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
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
  - Serializes `registry` to JSON.
  - Awaits `list(place.main)`.
  - Calls `adminDirs(place.common)` (Each linked worktree's administrative directory, by the worktree's path.).
  - Filters the listed to items where its path is not the place's main and its bare is missing.
  - Sets the adopted to `new Set(linked.map((w) => w.path).filter((where) => !registry.worktrees[where]))`.
  - Walks through each `w` in the linked:
    - Updates `registry.worktrees[w.path] ??= { ...(w.branch ? { branch: w.branch } : {}), createdAt: new…`.
  - Calls `change(registry, listed, adopted)`.
  - Sets the known to `new Set(linked.map((w) => w.path))`.
  - Walks through each where in `Object.keys(registry.worktrees)`:
    - If the known does not contain the where, reads `delete registry.worktrees[where]`.
  - Sets the sorted to an object containing `version` and `worktrees`.
  - When `JSON.stringify(sorted)` is not the before:
    - Awaits `ensureIgnored(place)` (Make git ignore the registry and `.worktrees/` in this clone when the project does not already.).
    - Calls `writeWhole(file, JSON.stringify(sorted, null, 2) + "\n")`.
  - Returns `{ registry: sorted, listed, admins }`.
  Always afterwards: calls `release()`.

*Source: [worktrees.ts:585–624](../../../../packages/vibestack/src/worktrees.ts#L585-L624)*

### `staleVibestackCache(staleDays?)`

*Takes optional `staleDays` (number); asynchronously returns list of `CacheCleanupItem`.*

```mermaid
flowchart TD
    s1(["staleVibestackCache"])
    s2["vibestackCacheRoot()"]
    s1 --> s2
    s3{"!fs.existsSync(root)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set cutoff"]
    s3 --> s5
    s6["Set candidates"]
    s5 --> s6
    s7["For each entry in fs.readdirSync(root, { with…"]
    s6 --> s7
    s8["Builds path from root / programs"]
    s7 --> s8
    s9{"fs.existsSync(programsParent)?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["pool(candidates, async (item) = ({ ...item, b…"]
    s9 --> s11
```

- Calls `vibestackCacheRoot()`.
- Returns an empty list if `!fs.existsSync(root)`.
- Sets the cutoff to `Date.now() - staleDays * DAY`.
- Sets the candidates to an empty list.
- Walks through each entry in `fs.readdirSync(root, { withFileTypes: true })`:
  - Builds a temporary path alongside the destination.
  - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
  - If the stat exists, if `entry.isDirectory()` and its name starts with "e2e-" or `entry.isFile()` and `/^(?:e2e-|real-).*\.log$/.test(entry.name)`, if the stat's mtime milliseconds is below the cutoff, appends an object containing `label`, `path`, and `reason` to the candidates.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(programsParent)`:
  - Helper **`scanProgramsDir(dir, labelPrefix)`:**
    - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
      - Builds a temporary path alongside the destination.
      - When its name starts with ".corrupt-" or its name starts with ".building-":
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - If the stat exists and the stat's mtime milliseconds is below the current time minus the hour (`HOUR`), appends an object containing `label`, `labelPrefix`, and `path` to the candidates.
      - Otherwise:
        - If the directory is the programs parent and `entry.isDirectory()` and its name does not start with ".", calls `scanProgramsDir(full, `${labelPrefix}/${entry.name}`)`.
  - Calls `scanProgramsDir(programsParent, "programs")`.
- Delegates to `pool(candidates, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCUR…`.

*Source: [worktrees.ts:631–664](../../../../packages/vibestack/src/worktrees.ts#L631-L664)*

### `machine()`

*Asynchronously returns list of `MachineItem`.*

- Calls `os.homedir()`.
- Calls `vibestackCacheRoot()`.
- Calls `onPath("pnpm")`.
- Sets the store to `pnpm ? await run(pnpm, ["store", "path"], { cwd: home, timeout: 30_000 }).then(({ s…`.
- Filters `[
    { label: "Vibestack cache", path: vsCache, free: `${vibestackCommand("clean --machine --apply")} (removes stale e2e-* checkouts, logs, and old program views)` },
    { label: "Vibestack isolated programs", path: path.join(vsCache, "programs"), free: "rm -rf ~/.cache/vibestack/programs (rebuilt automatically when needed)" },
    { label: "Claude Code transcripts", path: path.join(home, ".claude", "projects"), free: "set cleanupPeriodDays in ~/.claude/settings.json; Claude Code deletes older transcripts" },
    { label: "Codex sessions", path: path.join(home, ".codex", "sessions"), free: "find ~/.codex/sessions -type f -mtime +30 -delete" },
    { label: "Android emulator images", path: path.join(home, ".android", "avd"), free: "avdmanager list avd; avdmanager delete avd -n <name>" },
    { label: "Gradle caches", path: path.join(home, ".gradle", "caches"), free: "rm -rf ~/.gradle/caches (downloaded again by the next build)" },
    ...(process.platform === "darwin" ? [
      { label: "iOS Simulator devices", path: path.join(home, "Library", "Developer", "CoreSimulator", "Devices"), free: "xcrun simctl delete unavailable; xcrun simctl list devices, then xcrun simctl erase or delete <name>" },
      { label: "Xcode DerivedData", path: path.join(home, "Library", "Developer", "Xcode", "DerivedData"), free: "rm -rf ~/Library/Developer/Xcode/DerivedData (rebuilt by the next build)" },
    ] : []),
    ...(store ? [{ label: "pnpm store", path: store, free: "pnpm store prune" }] : []),
  ]` ((item) => fs.existsSync(item.path)).
- Delegates to `pool(items, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCURRENCY)`.

*Source: [worktrees.ts:666–685](../../../../packages/vibestack/src/worktrees.ts#L666-L685)*

### `staleWorktrees(cwd)`

The stale worktrees `vibestack doctor` mentions: what `vibestack clean` removes by default, offline, sizing only those.

*Takes `cwd` (text); asynchronously returns optional `{ count: number; bytes: number; }`.*

Returns nothing (`undefined`) if `!(await git(cwd, ["rev-parse", "--git-dir"])).ok`, filters `(await inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => fate(w, false) === "remove" })).worktrees` to items where `fate(w, false)` is "remove", and returns an object containing `count` and `bytes`.

*Source: [worktrees.ts:688–692](../../../../packages/vibestack/src/worktrees.ts#L688-L692)*

### `formatBytes(bytes)`

*Takes `bytes` (number); returns text.*

- Sets the units to `["B", "KB", "MB", "GB", "TB"]`.
- Sets `i` to 0.
- Sets `n` to the bytes.
- While `n` is at least 1024 and `i` is below `units.length - 1`:
  - Updates `n /= 1024`.
  - Increments `i`.
- Returns ``${i ? n.toFixed(1) : n} ${units[i]}``.

*Source: [worktrees.ts:694–700](../../../../packages/vibestack/src/worktrees.ts#L694-L700)*

### `tilde(p)`

*Takes `p` (text); returns text.*

Returns `p.startsWith(os.homedir() + path.sep) ? `~${p.slice(os.homedir().length)}` : p`.

*Source: [worktrees.ts:702](../../../../packages/vibestack/src/worktrees.ts#L702)*

### `age(ms)`

*Takes `ms` (number); returns text.*

Returns whether the milliseconds is below `DAY ? `${Math.floor(ms / HOUR)}h` : `${Math.floor(ms / DAY)}d``.

*Source: [worktrees.ts:703](../../../../packages/vibestack/src/worktrees.ts#L703)*

### `row(w)`

*Takes `w` (`Worktree`); returns `{ createdAt: string | undefined; lastUsed: string | undefined; bytes: number | undefined; purpose: string | undefined; agent: "unknown" | "claude" | "codex" | "cursor" | "gemini" …`.*

Returns an object containing `path`, `branch`, `head`, `class`, and `detail`.

*Source: [worktrees.ts:705–720](../../../../packages/vibestack/src/worktrees.ts#L705-L720)*

### `table(rows)`

*Takes `rows` (list of list of text); returns text.*

Calls `rows.reduce<number[]>((w, r) => r.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), […`, then joins `rows.map((r) => r.map((cell, i) => i === r.length - 1 ? cell : cell.padEnd(widths[i])).join("  ").trimEnd())` with "\n".

*Source: [worktrees.ts:722–725](../../../../packages/vibestack/src/worktrees.ts#L722-L725)*

### `worktreeRow(w, now)`

*Takes `w` (`Worktree`) and `now` (number); returns list of text.*

Returns `[ w.class, w.createdAt ? age(now - w.createdAt) : "-", w.main || w.missing ? "-" : age(no…`.

*Source: [worktrees.ts:729–737](../../../../packages/vibestack/src/worktrees.ts#L729-L737)*

### `worktreeTable(worktrees, now)`

*Takes `worktrees` (list of `Worktree`) and `now` (number); returns text.*

Delegates to `table([WORKTREE_HEADER, ...worktrees.map((w) => worktreeRow(w, now))])`.

*Source: [worktrees.ts:739](../../../../packages/vibestack/src/worktrees.ts#L739)*

### `readFlags(args, known)`

*Takes `args` (list of text) and `known` (map from text to "flag" or "value"); returns `{ flags: Record<string, string | true>; rest: string[]; }`.*

```mermaid
flowchart TD
    s1(["readFlags"])
    s2["Set flags"]
    s1 --> s2
    s3["Set rest"]
    s2 --> s3
    s4["For let i = 0; i args.length; i++"]
    s3 --> s4
    s5(["Return { flags, rest }"])
    s4 --> s5
```

- Sets the flags to an empty object.
- Sets the rest to an empty list.
- For let i = 0; i < args.length; i++:
  - Splits `args[i]` on /=(.*)/s.
  - When `!Object.hasOwn(known, name)`:
    - Throws an error (`unknown option ${name}`) if the name starts with "--".
    - Appends the entry for `i` in args to the rest.
  - Otherwise:
    - When the entry for the name in known is "flag":
      - Updates `flags[name] = true`.
    - Otherwise:
      - Sets the value to the inline (falling back to `args[++i]`).
      - Throws an error (`${name} needs a value`) if the value is missing.
      - Updates `flags[name] = value`.
- Returns `flags` and `rest`.

*Source: [worktrees.ts:741–757](../../../../packages/vibestack/src/worktrees.ts#L741-L757)*

### `HOSTS`

How each agent host takes what its SessionStart hook prints, and which agent it stands for.

| Key | Value |
| :--- | :--- |
| `claude` | { agent: "claude", say: (text) => text ?? "" } |
| `codex` | { agent: "codex", say: (text) => text ?? "" } |
| `antigravity` | { agent: "gemini", say: (text) => JSON.stringify(text ? { injectSte… |
| `cursor` | { agent: "cursor", say: (text) => JSON.stringify(text ? { additiona… |
| `gemini` | { agent: "gemini", say: (text) => JSON.stringify(text ? { hookSpeci… |
| `droid` | { agent: "droid", say: (text) => text ?? "" } |

*Source: [worktrees.ts:760–767](../../../../packages/vibestack/src/worktrees.ts#L760-L767)*

### `linkedWorktree(cwd)`

The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.

*Takes `cwd` (text); asynchronously returns optional `{ place: Place; gitDir: string; where: (listed: Listed[]) => Listed | undefined; }`.*

- Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-common-di…`.
- Splits `dirs.out.trim()` on "\n".
- Returns nothing (`undefined`) if the dirs' ok is missing or the git directory is the common.
- Awaits `repository(cwd)`.
- **`where(listed)`** — Finds the entry in the listed where its path is not the place's main and `real(w.path)` is `place.curr…`.

*Source: [worktrees.ts:773–779](../../../../packages/vibestack/src/worktrees.ts#L773-L779)*

### `postCheckout(cwd, [old = "", , flag, ...rest])`

`post-checkout <old> <new> <flag> [--tty]`: register a worktree `git worktree add` just made, with who made it. It is the first word on a new worktree, so its entry replaces one adopted just now and whatever a worktree that was at the path before this one's git directory was made left. Git sends the same all-zero `<old>` on a checkout out of an unborn branch, so an entry made since stays as it is; `worktrees add` writes its own entry after.

*Takes `cwd` (text) and `[old = "", , flag, ...rest]` (list of text).*

- Sets the linked to `await linkedWorktree(cwd)` when `/^0+$/.test(old)` and the flag is "1", otherwise nothing (`undefined`).
- Returns if the linked is missing.
- Sets the terminal to whether `rest.includes("--tty")` or `process.stderr.isTTY`.
- Calls `fs.statSync(linked.gitDir)`.
- Calls `Math.floor(gitDirStat.birthtimeMs || gitDirStat.ctimeMs)`.
- Awaits `reconcile(linked.place, (registry, listed, adopted) => { const made = linked.where(list…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).

*Source: [worktrees.ts:787–798](../../../../packages/vibestack/src/worktrees.ts#L787-L798)*

### `hookInput()`

What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.

*Returns map from text to any value.*

- Returns an empty object if `process.stdin.isTTY`.
- Tries the following:
  - Parses `fs.readFileSync(0, "utf8")` as JSON.
  - Returns `isRecord(parsed) ? parsed : {}`.
  On failure:
    - Returns an empty object.

*Source: [worktrees.ts:801–809](../../../../packages/vibestack/src/worktrees.ts#L801-L809)*

### `sessionStart(host)`

`session-start --host <host>`: record the session an agent starts in a linked worktree, and ask it for the worktree's purpose when none is recorded. Grok Build runs both Claude Code's and Cursor's project hooks and reads no SessionStart output, so only Cursor's, whose file is committed, records its session, and neither asks.

*Takes `host` (`AgentHost`); asynchronously returns optional text.*

- Calls `agentOfEnvironment()` (The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.).
- Sets the grok to environment?.agent === "grok.
- Returns nothing (`undefined`) if the grok exists and the host is not "cursor".
- Calls `hookInput()` (What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.).
- Helper **`first(values)`** — Finds the entry in `values.map((v) => Array.isArray(v) ? v[0] : v)` `(v): v is string => typeof v === "string" && v !== ""`.
- Sets the working directory to `first(input.cwd, input.workspacePaths, input.workspace_roots)` (falling back to `process.cwd()`).
- Sets the agent to "grok" when the grok exists, otherwise `HOSTS[host].agent`.
- Sets the session to `(grok ? environment.session : undefined)` (falling back to `first(input.session_id, input.sessionId…`).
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

*Takes `cwd` (text) and `[sub, ...rest]` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["hookCommand"])
    s2{"the sub is post-checkout?"}
    s1 --> s2
    s3["postCheckout(cwd, rest).catch(() = undefine…"]
    s2 -- "Yes" --> s3
    s4{"the sub is session-start?"}
    s2 --> s4
    s5["Finds the matching item in AGENT_HOSTS ((na…"]
    s4 -- "Yes" --> s5
    s6{"the sub is uninstall and the rest's length …?"}
    s4 --> s6
    s7["unlinkWorktreeHook(cwd, (message) = console…"]
    s6 -- "Yes" --> s7
    s8["Fail: an error (usage: vibestack worktrees hook…"]
    s6 --> s8
```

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

*Takes `cwd` (text) and `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["worktreesCommand"])
    s2["Set [sub, ...rest]"]
    s1 --> s2
    s3{"the sub is hook?"}
    s2 --> s3
    s4["hookCommand(cwd, rest)"]
    s3 -- "Yes" --> s4
    s5{"the sub is add?"}
    s3 --> s5
    s6["readFlags(rest, { --purpose: value, --base:…"]
    s5 -- "Yes" --> s6
    s7{"the sub is note?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["readFlags(args, { --json: flag })"]
    s7 --> s9
    s10{"extra.length?"}
    s9 --> s10
    s11["Fail: an error"]
    s10 -- "Yes" --> s11
    s12["inventory(cwd, { network: false, idleDays: ID…"]
    s10 --> s12
    s13{"flags[--json]?"}
    s12 --> s13
    s14["console.log(JSON.stringify({ repo: repo.mai…"]
    s13 -- "Yes" --> s14
    s15(["Return 0"])
    s13 --> s15
```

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
  - Resolves path from `cwd` / `rest[0]`.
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

*Takes `main` (text) and `target` (text).*

- Sets the candidates to `[".cache/eslint", ".cache/vitest/modules", "node_modules/.vite"]`.
- Walks through each direction in the candidates:
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(src)` or `fs.existsSync(dst)`:
    - When `!(rel.startsWith("node_modules/") && !fs.existsSync(path.join(target, "node_modules")))`:
      - When the direction starts with "node_modules/" and `!(await git(target, ["check-ignore", "-q", "--no-index", rel])).ok`:
        - Gets the parent directory of `dst`.
        - Builds a temporary path alongside the destination.
        - Tries the following:
          - Creates directory `parent`.
          - Calls `fs.cpSync(src, stage, { recursive: true, mode: fs.constants.COPYFILE_FICLONE })`.
          - Tries to call `fs.renameSync(stage, dst)`; if that fails, handles it with ``.
          On failure: handles it with ``.
          Always afterwards: calls `fs.rmSync(stage, { recursive: true, force: true })`.

*Source: [worktrees.ts:893–911](../../../../packages/vibestack/src/worktrees.ts#L893-L911)*

### `addWorktree(cwd, name, purpose, base?)`

A worktree at `.worktrees/<name>` on a new branch `<name>` from the freshly fetched base, with no upstream until it is pushed.

*Takes `cwd` (text), `name` (text), `purpose` (text), and optional `base` (text); asynchronously returns text.*

```mermaid
flowchart TD
    s1(["addWorktree"])
    s2["repository(cwd)"]
    s1 --> s2
    s3["Set { main }"]
    s2 --> s3
    s4["name.replaceAll(/, -)"]
    s3 --> s4
    s5{"!(await git(main, [check-ref-format, --bran…?"}
    s4 --> s5
    s6["Fail: an error (${name} cannot name a workt…"]
    s5 -- "Yes" --> s6
    s7["Set from"]
    s5 --> s7
    s8{"the from starts with -?"}
    s7 --> s8
    s9["Fail: an error (${from} cannot name a base …"]
    s8 -- "Yes" --> s9
    s10{"the base is missing and the from starts wit…?"}
    s8 --> s10
    s11["git(main, [fetch, --quiet, origin, from.sli…"]
    s10 -- "Yes" --> s11
    s12["ensureIgnored(place)"]
    s10 --> s12
    s13["Builds path from main / WORKTREE_DIR / dir"]
    s12 --> s13
    s14["git(main, [worktree, add, --no-track, -b, nam…"]
    s13 --> s14
    s15{"the added's ok is missing?"}
    s14 --> s15
    s16["Fail: an error"]
    s15 -- "Yes" --> s16
    s17["Set made"]
    s15 --> s17
    s18["reconcile(place, (registry, listed) = { made …"]
    s17 --> s18
    s19["seedBuildCaches(main, made)"]
    s18 --> s19
    s20(["Return made"])
    s19 --> s20
```

- Awaits `repository(cwd)`.
- Sets `{ main }` to the place.
- Calls `name.replaceAll("/", "-")`.
- Throws an error (`${name} cannot name a worktree and its branch`) if `!(await git(main, ["check-ref-format", "--branch", name])).ok` or the directory starts with ".".
- Sets the from to base ?? await baseRef(main) ?? "HEAD.
- Throws an error (`${from} cannot name a base revision`) if the from starts with "-".
- If the base is missing and the from starts with "origin/", awaits `git(main, ["fetch", "--quiet", "origin", from.slice("origin/".length)])`.
- Awaits `ensureIgnored(place)` (Make git ignore the registry and `.worktrees/` in this clone when the project does not already.).
- Builds a temporary path alongside the destination.
- Awaits `git(main, ["worktree", "add", "--no-track", "-b", name, "--", target, from])`.
- Throws an error if the added's ok is missing.
- Sets the made to the target.
- Awaits `reconcile(place, (registry, listed) => { made = listed.find((w) => real(w.path) === rea…` (Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.).
- Awaits `seedBuildCaches(main, made)`.
- Returns the made.

*Source: [worktrees.ts:914–933](../../../../packages/vibestack/src/worktrees.ts#L914-L933)*

### `cleanCommand(cwd, args)`

`vibestack clean [--json] [--apply] [--idle] [--orphans] [--machine] [--days N]`: what stale worktrees and agent leftovers take, and with `--apply` their removal.

*Takes `cwd` (text) and `args` (list of text); asynchronously returns number.*

- Calls `readFlags(args, { "--json": "flag", "--apply": "flag", "--idle": "flag", "--orphans": "…`.
- Throws an error if `rest.length`.
- Sets the days to the idle days (`IDLE_DAYS`) when `flags["--days"]` is undefined, otherwise `Number(flags["--days"])`.
- Throws an error ("--days must be a whole number of days, at least 1") if the days is not an integer or the days is below 1.
- Calls `Boolean(flags["--idle"])`.
- Calls `Boolean(flags["--orphans"])`.
- Calls `Boolean(flags["--machine"])`.
- Awaits `inventory(cwd, { network: true, idleDays: days, sized: (w) => fate(w, idle) === "remove…` (Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.).
- Runs `withOrphans || withMachine ? pool(repo.orphans, async (o) =…` and `withMachine ? machine() : []` and `withMachine ? staleVibestackCache() : []` concurrently.
- Filters the repository's worktrees to items where `fate(w, idle)` is "remove".
- Sets the loose to `left.filter((o) => !o.nested)` when the with orphans exists, otherwise an empty list.
- Calls `repo.worktrees.flatMap((w) => w.class === "moved" && w.relink ? [w.relink] : [])`.
- Sets the reclaimable to `doomed.reduce((sum, w) => sum + (w.bytes ?? 0), 0) + loose.reduce((sum, o) => sum +…`.
- Sets the report to an object containing `repo`, `base`, `applied`, and `worktrees`.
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
- Walks through each `w` in the doomed:
  - Awaits `git(repo.main, ["-c", "status.showUntrackedFiles=normal", "worktree", "remove", "--", w…`.
  - When the gone's ok is missing:
    - Appends `{ path: w.path, error: gone.out.trim() }` to the failed.
    - Skips to the next iteration.
  - Appends its path to the removed.
  - When `w.integrated` or its branch is missing or its head is missing:
    - Awaits `git(repo.main, ["rev-parse", "--verify", "-q", `refs/heads/${w.branch}`])`.
    - If `tip.ok` and `tip.out.trim()` is its head, awaits `git(repo.main, ["branch", "-D", "--", w.branch])`.
- Walks through each `o` in the loose:
  - Tries the following:
    - Calls `fs.rmSync(o.path, { recursive: true, force: true })`.
    - Appends its path to the removed.
    If `error (e)` occurs:
      - Appends `{ path: o.path, error: (e as Error).message }` to the failed.
- Walks through each `c` in `withMachine ? staleCache : []`:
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
  - Walks through each item in the failed:
    - Calls `console.log(`✗ ${tilde(where)}: ${error}`)`.
  - Calls `console.log(`free space ${formatBytes(freeBefore)} → ${formatBytes(freeAfter)} (estimat…`.
- Returns `failed.length ? 1 : 0`.

*Source: [worktrees.ts:936–1010](../../../../packages/vibestack/src/worktrees.ts#L936-L1010)*

### `describe(repo, doomed, left, other, staleCache, options)`

*Takes `repo` (`Repo`), `doomed` (list of `Worktree`), `left` (list of `Orphan`), `other` (list of `MachineItem`), `staleCache` (list of `CacheCleanupItem`), and `options` (`{ idle: boolean; withOrphans: boolean; withMachine: boolean…`); returns text.*

```mermaid
flowchart TD
    s1(["describe"])
    s2["Date.now()"]
    s1 --> s2
    s3["Set lines"]
    s2 --> s3
    s4["Set section(title, worktrees)"]
    s3 --> s4
    s5["Set named"]
    s4 --> s5
    s6["section(removes:, doomed)"]
    s5 --> s6
    s7["section(review (--apply relinks moved ones wi…"]
    s6 --> s7
    s8["Set kept"]
    s7 --> s8
    s9["For each w in repo.worktrees"]
    s8 --> s9
    s10{"kept.size?"}
    s9 --> s10
    s11["Appends to lines"]
    s10 -- "Yes" --> s11
    s12["Filters left ((o) = !o.nested)"]
    s10 --> s12
    s13["left.flatMap((o) = o.nested ? [[tilde(o.path)…"]
    s12 --> s13
    s14{"loose.length and loose.every((o) = o.bytes …?"}
    s13 --> s14
    s15["loose.reduce((sum, o) = sum + (o.bytes ?? 0…"]
    s14 -- "Yes" --> s15
    s16{"held.length?"}
    s14 --> s16
    s17["Appends to lines"]
    s16 -- "Yes" --> s17
    s18{"staleCache.length?"}
    s16 --> s18
    s19["staleCache.reduce((sum, c) = sum + c.bytes,…"]
    s18 -- "Yes" --> s19
    s20{"other.length?"}
    s18 --> s20
    s21["Appends to lines"]
    s20 -- "Yes" --> s21
    s22["Set removable"]
    s20 --> s22
    s23["Appends to lines"]
    s22 --> s23
    s24["Joins lines with \n"]
    s23 --> s24
```

- Calls `Date.now()`.
- Sets the lines to `[`${tilde(repo.main)}, base ${repo.base ?? "(none found)"}`]`.
- Helper **`section(title, worktrees)`** — If `worktrees.length`, appends "" to the lines.
- Sets the named to `["moved", "stranded", "nested", "gone", "offline"]`.
- Calls `section("removes:", doomed)`.
- Calls `section("review (`--apply` relinks moved ones with `git worktree repair`):", repo.workt…`.
- Sets the kept to `new Map<Class, number>()`.
- Walks through each `w` in the repository's worktrees:
  - If `!doomed.includes(w)` and `!named.includes(w.class)` and its class is not "main", saves its class in the kept.
- If `kept.size`, appends "" to the lines.
- Filters the left to items where its nested is missing.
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
- Joins `lines` with "\n".

*Source: [worktrees.ts:1012–1038](../../../../packages/vibestack/src/worktrees.ts#L1012-L1038)*
