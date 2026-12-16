# tree.ts

*Source: [packages/vibestack/src/remote/tree.ts](../../../../../packages/vibestack/src/remote/tree.ts) · TypeScript · rev `c55fad1fe8a6`*

## Overview

```mermaid
flowchart LR
    text["text"]
    git["git"]
    expandInclude["expandInclude"]
    filterExpanded["filterExpanded"]
    expandIncludeAsync["expandIncludeAsync"]
    pruneFlags["pruneFlags"]
    forgetIgnored["forgetIgnored"]
    snapshot["snapshot"]
    cloneIndex["cloneIndex"]
    overlay["overlay"]
    diffTrees["diffTrees"]
    withAdded["withAdded"]
    planDelta["planDelta"]
    Step["Step"]
    assertNoSymlinkAncestors["assertNoSymlinkAncestors"]
    inspectAncestors["inspectAncestors"]
    ensureSafeParent["ensureSafeParent"]
    onDisk["onDisk"]
    hashGitBlob["hashGitBlob"]
    streamBlobs["streamBlobs"]
    applyDelta["applyDelta"]
    safePath["safePath"]
    removeEmptyParents["removeEmptyParents"]
    text --> git
    expandInclude --> git
    expandInclude --> filterExpanded
    expandIncludeAsync --> git
    expandIncludeAsync --> pruneFlags
    expandIncludeAsync --> filterExpanded
    forgetIgnored --> git
    snapshot --> cloneIndex
    snapshot --> git
    snapshot --> text
    snapshot --> forgetIgnored
    overlay --> text
    overlay --> diffTrees
    overlay --> git
    withAdded --> overlay
    planDelta --> Step
    assertNoSymlinkAncestors --> inspectAncestors
    ensureSafeParent --> assertNoSymlinkAncestors
    diffTrees --> git
    onDisk --> hashGitBlob
    streamBlobs --> git
    applyDelta --> diffTrees
    applyDelta --> safePath
    applyDelta --> onDisk
    applyDelta --> planDelta
    applyDelta --> assertNoSymlinkAncestors
    applyDelta --> removeEmptyParents
    applyDelta --> streamBlobs
```

## Data Shapes & Contracts

### `Repo` *(Data Shape)* · [tree.ts:12–15](../../../../../packages/vibestack/src/remote/tree.ts#L12-L15)

Where git plumbing runs. `indexFile` is a private index: the user's index is never written.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **worktree** | text | required, read-only |
| **indexFile** | text | required, read-only |

### `Snapshot` *(Data Shape)* · [tree.ts:17–24](../../../../../packages/vibestack/src/remote/tree.ts#L17-L24)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **commit** | `Sha` | required, read-only |
| **tree** | `Sha` | required, read-only |
| **head** | `Sha` or none | required, read-only |
| **skipped** | list of text | required, read-only |

### `SnapshotOptions` *(Data Shape)* · [tree.ts:26–30](../../../../../packages/vibestack/src/remote/tree.ts#L26-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **include** | list of text | required, read-only |
| **maxFileBytes** | number | required, read-only |

### `Entry` *(Data Shape)* · [tree.ts:213](../../../../../packages/vibestack/src/remote/tree.ts#L213)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **blob** | `Sha` | required, read-only |
| **mode** | text | required, read-only |

### `PathDelta` *(Data Shape)* · [tree.ts:214](../../../../../packages/vibestack/src/remote/tree.ts#L214)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **base** | `Entry` or none | required, read-only |
| **target** | `Entry` or none | required, read-only |

### `BlobTargets` *(Data Shape)* · [tree.ts:335–338](../../../../../packages/vibestack/src/remote/tree.ts#L335-L338)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **writes** | list of `{ readonly rel: string; readonly full: string; readonly mode: string }` | required, read-only |
| **keptPaths** | list of text | required, read-only |

### `Applied` *(Data Shape)* · [tree.ts:521–525](../../../../../packages/vibestack/src/remote/tree.ts#L521-L525)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **steps** | list of `Step` | required, read-only |
| **keptContent** | `ReadonlyMap<string, Buffer>` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Priority`** | type | `target-wins`: the box takes the laptop's news whatever is on disk. `keep-if-edited`: an output lands only where the file still equals base. ("target-wins" or "keep-if-edited") | [tree.ts:220](../../../../../packages/vibestack/src/remote/tree.ts#L220) |
| **`Step`** | type | `{ readonly kind: "write"; readonly path: string; readonly entry: Entry } \| { readonly kind: "delete"; readonly path: string } \| { readonly kind: "same"; readonly path: string } \| { readonly kind: "kept"; readonly path: string; readonly entry: Entry \| null }` | [tree.ts:222–226](../../../../../packages/vibestack/src/remote/tree.ts#L222-L226) |

## Behavior

### `IDENTITY`

| Key | Value |
| :--- | :--- |
| `GIT_AUTHOR_NAME` | "vibestack remote" |
| `GIT_AUTHOR_EMAIL` | "remote@vibestack.invalid" |
| `GIT_AUTHOR_DATE` | "1970-01-01T00:00:00Z" |
| `GIT_COMMITTER_NAME` | "vibestack remote" |
| `GIT_COMMITTER_EMAIL` | "remote@vibestack.invalid" |
| `GIT_COMMITTER_DATE` | "1970-01-01T00:00:00Z" |

*Source: [tree.ts:32–35](../../../../../packages/vibestack/src/remote/tree.ts#L32-L35)*

### `git(cwd, args, options?)`

`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.

*Takes `cwd` (text), `args` (list of text), and optional `options` (`{ env?: NodeJS.ProcessEnv; input?: string | Buffer; timeout…`); asynchronously returns `Buffer`.*

Returns `new Promise((resolve, reject) => { const bounded = options.timeoutMs !== undefined || opt…`.

*Source: [tree.ts:38–60](../../../../../packages/vibestack/src/remote/tree.ts#L38-L60)*

### `text(cwd, args, env?)`

*Takes `cwd` (text), `args` (list of text), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns any value.*

Trims whitespace from `(await git(cwd, args, { env })).toString()`.

*Source: [tree.ts:62](../../../../../packages/vibestack/src/remote/tree.ts#L62)*

### `pruneFlags(include)`

Pure. The `git ls-files` flags that keep the walk for `include` out of node_modules and of every PRUNED directory no glob names.

*Takes `include` (list of text); returns list of text.*

- Helper **`named(dir)`** — Checks whether any item in the include satisfies `glob.split("/").some((part) => part !== "*" && pa…`.
- Returns `["-x", "node_modules", ...PRUNED.filter((dir) => !named(dir)).flatMap((dir) => ["-x", `${…`.

*Source: [tree.ts:69–72](../../../../../packages/vibestack/src/remote/tree.ts#L69-L72)*

### `filterExpanded(worktree, include, listed)`

Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.

*Takes `worktree` (text), `include` (list of text), and `listed` (text); returns list of text.*

Sets the found to `new Set(listed.split(NUL).filter((file) => file && !file.endsWith("/") && !file.spl…`, then sorts `[...found].filter((file) => {
    try { return fs.statSync(path.join(worktree, file)).isFile(); } catch { return false; }
  })`.

*Source: [tree.ts:82–89](../../../../../packages/vibestack/src/remote/tree.ts#L82-L89)*

### `expandInclude(worktree, include, submodules?)`

*Accepts props `worktree` (text), `include` (list of text), and optional `submodules`; returns list of text.*

- Returns an empty list if the include is empty.
- Transforms each item of the include.
- Helper **`list(flags)`** — Delegates to `execFileSync("git", ["ls-files", "-z", ...flags, "--", ...patterns], { cwd: worktree, e…`.
- Sets the listed to whether `list(["-c", "-o", ...pruneFlags(include)]) + (submodules && fs.existsSync(path.join…`.
- Delegates to `filterExpanded(worktree, include, listed)` (Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.).

*Source: [tree.ts:91–100](../../../../../packages/vibestack/src/remote/tree.ts#L91-L100)*

### `expandIncludeAsync(worktree, include, submodules?)`

*Accepts props `worktree` (text), `include` (list of text), and optional `submodules`; asynchronously returns list of text.*

- Returns an empty list if the include is empty.
- Transforms each item of the include.
- Calls `git(worktree, ["ls-files", "-z", "-c", "-o", ...pruneFlags(include), "--", ...patterns])` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
- Sets the sub list to whether the submodules exists and `fs.existsSync(path.join(worktree, ".gitmodules")) ? git(worktree, ["l…`.
- Runs `mainList` and `subList` concurrently.
- Sets the listed to ``${mainBuf.toString()}${NUL}${subBuf.toString()}`` when `subBuf.byteLength`, otherwise `mainBuf.toS…`.
- Delegates to `filterExpanded(worktree, include, listed)` (Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.).

*Source: [tree.ts:102–112](../../../../../packages/vibestack/src/remote/tree.ts#L102-L112)*

### `forgetIgnored(worktree, head, env)`

Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after.

*Takes `worktree` (text), `head` (`Sha` or none), and `env` (`NodeJS.ProcessEnv`).*

- Filters `(await git(worktree, ["ls-files", "-z", "-c", "-i", "--exclude-standard"], { env })).toString().split(NUL)` to items `Boolean`.
- Returns if the ignored's length is missing.
- Sets the added to `head ? new Set((await git(worktree, ["diff-index", "--cached", "-z", "--name-only",…`.
- Filters the ignored to items where the added is missing or the added already contains the file.
- If `stale.length`, awaits `git(worktree, ["update-index", "-z", "--force-remove", "--stdin"], { env, input: stale.…` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).

*Source: [tree.ts:121–127](../../../../../packages/vibestack/src/remote/tree.ts#L121-L127)*

### `cloneIndex(src, dest)`

*Takes `src` (text) and `dest` (text).*

Calls `fs.statSync(src)`, calls `fs.copyFileSync(src, dest, fs.constants.COPYFILE_FICLONE)`, and calls `fs.utimesSync(dest, st.atime, st.mtime)`.

*Source: [tree.ts:129–133](../../../../../packages/vibestack/src/remote/tree.ts#L129-L133)*

### `snapshot(repo, options)`

Captures the worktree as a commit without touching the user's index, refs or working files. The stat cache in `indexFile` keeps warm runs cheap; the first run seeds it from the worktree's own index.

*Takes `repo` (`Repo`) and `options` (`SnapshotOptions`); asynchronously returns `Snapshot`.*

```mermaid
flowchart TD
    s1(["snapshot"])
    s2["Set { worktree }"]
    s1 --> s2
    s3["Set head"]
    s2 --> s3
    s4["Set scratch"]
    s3 --> s4
    s5["Set environment"]
    s4 --> s5
    s6["Guaranteed cleanup block"]
    s5 --> s6
```

- Sets `{ worktree }` to the repository.
- Sets the head to `await text(worktree, ["rev-parse", "--verify", "-q", "HEAD"]).catch(() => "") || nu…`.
- Sets the scratch to ``${repo.indexFile}.${process.pid}.${Math.random().toString(36).slice(2, 8)}``.
- Sets the environment to `{ GIT_INDEX_FILE: scratch }`.
- Runs with guaranteed cleanup:
  - When `fs.existsSync(repo.indexFile)`:
    - Calls `cloneIndex(repo.indexFile, scratch)`.
  - Otherwise:
    - Awaits `text(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index"])`.
    - When `fs.existsSync(own)`:
      - Calls `cloneIndex(own, scratch)`.
    - Otherwise:
      - If the head exists, awaits `git(worktree, ["read-tree", head], { env })` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
  - Awaits `forgetIgnored(worktree, head, env)` (Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after.).
  - Runs `git(worktree, ["ls-files", "-z", "-o", "--exclude-standard"…` and `expandIncludeAsync(worktree, options.include)` concurrently.
  - Filters `untrackedBuf.toString().split(NUL)` to items `Boolean`.
  - Filters the untracked to items where `{ try { return fs.lstatSync(path.join(worktree, f…`.
  - Sets the skipped set to `new Set(skipped)`.
  - Transforms each item of `untracked.filter((file) => file.endsWith("/"))`.
  - Sets the pathspec to `[".", ...[...skipped, ...nested].map((file) => `:(exclude,literal)${file}`)]`.
  - Awaits `git(worktree, ["-c", "core.untrackedCache=true", "add", "-A", "--", ...pathspec], { env…` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
  - Filters the included all to items where the skipped set does not contain the file.
  - If `included.length`, awaits `git(worktree, ["add", "-f", "--pathspec-from-file=-", "--pathspec-file-nul"], { env, in…` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
  - Awaits `text(worktree, ["write-tree"], env)`.
  - Looks up the repository's index file in the last snapshots.
  - Sets the reuse to whether the previous exists and the previous' tree is the tree and the previous' head is the head and `await git(worktree, ["cat-file"…`.
  - Sets the commit to the previous' commit when the reuse exists, otherwise `await text(worktree, ["commit-tree", tree, ...(head ? ["-p", …`.
  - Saves the repository's index file in the last snapshots.
  - Calls `fs.renameSync(scratch, repo.indexFile)`.
  - Returns `commit`, `tree`, `head`, and `skipped`.
  Always afterwards: calls `fs.rmSync(scratch, { force: true })`.

*Source: [tree.ts:140–182](../../../../../packages/vibestack/src/remote/tree.ts#L140-L182)*

### `overlay(repo, base, from, take)`

`base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`.

*Takes `repo` (text), `base` (`Sha`), `from` (`Sha`), and `take` (function returning yes/no flag); asynchronously returns `{ readonly tree: Sha; readonly taken: readonly PathDelta[]; readonly left: readonly PathDelta[]; }`.*

```mermaid
flowchart TD
    s1(["overlay"])
    s2["text(repo, [rev-parse, ${base}^{tree}])"]
    s1 --> s2
    s3["diffTrees(repo, base, from)"]
    s2 --> s3
    s4["Set taken"]
    s3 --> s4
    s5["Set left"]
    s4 --> s5
    s6["For each d in delta"]
    s5 --> s6
    s7{"the taken's length is missing?"}
    s6 --> s7
    s8["Return { tree, taken, left }"]
    s7 -- "Yes" --> s8
    s9["Set environment"]
    s7 --> s9
    s10["Guaranteed cleanup block"]
    s9 --> s10
```

- Awaits `text(repo, ["rev-parse", `${base}^{tree}`])`.
- Awaits `diffTrees(repo, base, from)` (The changed paths between two trees or commits; submodules (gitlinks) are left to git.).
- Sets the taken to an empty list.
- Sets the left to an empty list.
- Walks through each `d` in the delta:
  - Appends `d` to `(take(d) ? taken : left)`.
- Returns `tree`, `taken`, and `left` if the taken's length is missing.
- Sets the environment to `{ GIT_INDEX_FILE: path.join(repo, `index.${process.pid}.${Math.random().toString(36…`.
- Runs with guaranteed cleanup:
  - Awaits `git(repo, ["read-tree", tree], { env })` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
  - Transforms each item of the taken.
  - Awaits `git(repo, ["update-index", "-z", "--index-info"], { env, input: entries.join(NUL) + NUL…` (`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.).
  - Returns an object containing `tree` and `taken`.
  Always afterwards: calls `fs.rmSync(env.GIT_INDEX_FILE, { force: true })`.

*Source: [tree.ts:188–204](../../../../../packages/vibestack/src/remote/tree.ts#L188-L204)*

### `withAdded(repo, base, from, keep)`

`base` plus the files `from` adds to it that `keep` accepts, as a commit on `base`; `base` itself when there are none.

*Takes `repo` (text), `base` (`Sha`), `from` (`Sha`), and `keep` (function returning yes/no flag); asynchronously returns `{ readonly commit: Sha; readonly tree: Sha; }`.*

Awaits `overlay(repo, base, from, (d) => d.base === null && keep(d.path))` (`base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`.), then returns `{ commit: base, tree }` when the taken's length is missing, otherwise returns an object containing `commit`, `tree`, and `base`.

*Source: [tree.ts:207–211](../../../../../packages/vibestack/src/remote/tree.ts#L207-L211)*

### `sameEntry(a, b)`

*Takes `a` (`Entry` or none) and `b` (`Entry` or none); returns yes/no flag.*

Returns whether `a` is `b` or `a` is set and `b` is set and the a's blob is the b's blob and the a's mode is the b's mode.

*Source: [tree.ts:228](../../../../../packages/vibestack/src/remote/tree.ts#L228)*

### `planDelta(delta, current, priority, ours?)`

Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it.

*Takes `delta` (list of `PathDelta`), `current` (function returning `Entry` or none), `priority` (`Priority`), and optional `ours` (function returning yes/no flag); returns list of `Step`.*

Transforms each item of the delta.

*Source: [tree.ts:234–241](../../../../../packages/vibestack/src/remote/tree.ts#L234-L241)*

### `safePath(file)`

A path a sync may write: relative, inside the worktree, never into a .git directory.

*Takes `file` (text); returns yes/no flag.*

Returns `!file.startsWith("/") && !file.split("/").some((part) => part === ".." || part === "." ||…`.

*Source: [tree.ts:244](../../../../../packages/vibestack/src/remote/tree.ts#L244)*

### `isInsideRoot(realRoot, candidate)`

*Takes `realRoot` (text) and `candidate` (text); returns yes/no flag.*

Returns whether the candidate is the real root or the candidate starts with realRoot + path.sep.

*Source: [tree.ts:246–248](../../../../../packages/vibestack/src/remote/tree.ts#L246-L248)*

### `inspectAncestors(root, relPath, throwOnError)`

*Takes `root` (text), `relPath` (text), and `throwOnError` (yes/no flag); returns "symlink" or "non-dir".*

```mermaid
flowchart TD
    s1(["inspectAncestors"])
    s2["Splits relPath on /"]
    s1 --> s2
    s3["Set cur"]
    s2 --> s3
    s4["For let i = 0; i parts.length - 1; i++"]
    s3 --> s4
    s5(["Return null"])
    s4 --> s5
```

- Splits `relPath` on "/".
- Sets the cur to the root.
- For let i = 0; i < parts.length - 1; i++:
  - Updates the cur to `path.join(cur, parts[i]!)`.
  - Sets the stat to nothing (`undefined`).
  - Tries the following:
    - Updates the stat to `fs.lstatSync(cur)`.
    If `error (error)` occurs:
      - Returns nothing (`null`) if `(error as NodeJS.ErrnoException).code` is "ENOENT" or the throw on error is missing.
      - Throws `error`.
  - Returns "symlink" if `stat.isSymbolicLink()`.
  - Returns "non-dir" if `!stat.isDirectory()`.
- Returns nothing (`null`).

*Source: [tree.ts:250–264](../../../../../packages/vibestack/src/remote/tree.ts#L250-L264)*

### `hasSymlinkAncestor(root, relPath)`

*Takes `root` (text) and `relPath` (text); returns yes/no flag.*

Returns inspectAncestors(root, relPath, false) === "symlink.

*Source: [tree.ts:266](../../../../../packages/vibestack/src/remote/tree.ts#L266)*

### `assertNoSymlinkAncestors(root, relPath)`

*Takes `root` (text) and `relPath` (text).*

Calls `inspectAncestors(root, relPath, true)`, throws an error if the bad is "symlink", and throws an error if the bad is "non-dir".

*Source: [tree.ts:268–272](../../../../../packages/vibestack/src/remote/tree.ts#L268-L272)*

### `ensureSafeParent(realRoot, root, full, relPath)`

*Takes `realRoot` (text), `root` (text), `full` (text), and `relPath` (text).*

- Calls `assertNoSymlinkAncestors(root, relPath)`.
- Gets the parent directory of `full`.
- Creates directory `dir`.
- Calls `fs.realpathSync(dir)`.
- Throws an error (`refusing to write outside worktree for ${JSON.stringify(relPath)}`) if `!isInsideRoot(realRoot, realDir)`.

*Source: [tree.ts:274–282](../../../../../packages/vibestack/src/remote/tree.ts#L274-L282)*

### `assertSafeSymlinkTarget(realRoot, linkFull, target, relPath)`

*Takes `realRoot` (text), `linkFull` (text), `target` (text), and `relPath` (text).*

Throws an error if the target is missing or the target is absolute, calls `fs.realpathSync(path.dirname(linkFull))`, resolves path from `realDir` / `target`, and throws an error if `!isInsideRoot(realRoot, resolved)`.

*Source: [tree.ts:284–293](../../../../../packages/vibestack/src/remote/tree.ts#L284-L293)*

### `diffTrees(worktree, base, target)`

The changed paths between two trees or commits; submodules (gitlinks) are left to git.

*Takes `worktree` (text), `base` (`Sha`), and `target` (`Sha`); asynchronously returns list of `PathDelta`.*

- Calls `(await git(worktree, ["diff-tree", "-r", "-z", "--no-renames", "--no-commit-id", base, …`.
- Splits `raw` on NUL.
- Sets the out to an empty list.
- For let i = 0; i + 1 < parts.length; i += 2:
  - Splits `parts[i]!.replace(/^:/, "")` on " ".
  - Sets the file to the next entry in the parts.
  - Sets `[oldMode, newMode, oldBlob, newBlob]` to the metadata.
  - When `!(oldMode === "160000" || newMode === "160000")`:
    - Helper **`entry(mode, blob)`** — Returns `/^0+$/.test(mode) ? null : { mode, blob }`.
    - Appends an object containing `path`, `base`, and `target` to the out.
- Returns the out.

*Source: [tree.ts:296–309](../../../../../packages/vibestack/src/remote/tree.ts#L296-L309)*

### `hashGitBlob(bytes, algo)`

*Takes `bytes` (`Buffer`) and `algo` ("sha1" or "sha256"); returns text.*

Delegates to `createHash(algo).update(`blob ${bytes.byteLength}\0`).update(bytes).digest("hex")`.

*Source: [tree.ts:311–313](../../../../../packages/vibestack/src/remote/tree.ts#L311-L313)*

### `onDisk(worktree, files, algo)`

What is on disk for each path, hashed the way `git add` would.

*Takes `worktree` (text), `files` (list of text), and `algo` ("sha1" or "sha256"); returns map from text to `Entry` or none.*

```mermaid
flowchart TD
    s1(["onDisk"])
    s2["Set result"]
    s1 --> s2
    s3["Resolves path from worktree"]
    s2 --> s3
    s4["For each file in files"]
    s3 --> s4
    s5(["Return result"])
    s4 --> s5
```

- Sets the result to `new Map<string, Entry | null>()`.
- Resolves path from `worktree`.
- Walks through each file in the files:
  - When `hasSymlinkAncestor(root, file)`:
    - Saves the file in the result.
    - Skips to the next iteration.
  - Builds a temporary path alongside the destination.
  - Sets the stat to nothing (`undefined`).
  - Tries the following:
    - Updates the stat to `fs.lstatSync(full)`.
    On failure:
      - Saves the file in the result.
      - Skips to the next iteration.
  - When `stat.isSymbolicLink()`:
    - Calls `Buffer.from(fs.readlinkSync(full), "utf8")`.
    - Saves the file in the result.
  - Otherwise:
    - When `stat.isFile()`:
      - Reads file `full`.
      - Saves the file in the result.
    - Otherwise:
      - Saves the file in the result.
- Returns the result.

*Source: [tree.ts:316–333](../../../../../packages/vibestack/src/remote/tree.ts#L316-L333)*

### `commitWriteTarget(scratch, full)`

*Takes `scratch` (text) and `full` (text).*

- Tries to if `fs.lstatSync(full).isDirectory()`, calls `fs.rmSync(full, { recursive: true, force: true })`; if that fails, handles it with ``.
- Calls `fs.renameSync(scratch, full)`.

*Source: [tree.ts:340–343](../../../../../packages/vibestack/src/remote/tree.ts#L340-L343)*

### `scratchPath(full)`

*Takes `full` (text); returns text.*

Returns ``${full}.vsr-${process.pid}-${randomBytes(4).toString("hex")}``.

*Source: [tree.ts:345](../../../../../packages/vibestack/src/remote/tree.ts#L345)*

### `streamBlobs(worktree, root, realRoot, targetsByBlob, keptContent)`

Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files.

*Takes `worktree` (text), `root` (text), `realRoot` (text), `targetsByBlob` (map from `Sha` to `BlobTargets`), and `keptContent` (map from text to `Buffer`).*

Sets the unique to `[...targetsByBlob.keys()]`, returns if the unique's length is missing, and reads `new Promise<void>((resolve, reject) => { const child = spawn("git", ["cat-file", "-…`.

*Source: [tree.ts:348–519](../../../../../packages/vibestack/src/remote/tree.ts#L348-L519)*

### `applyDelta(worktree, base, target, priority, ours?, spare?)`

`spare`: paths whose deletion is skipped (outputs the other side never sends back).

*Takes `worktree` (text), `base` (`Sha`), `target` (`Sha`), `priority` (`Priority`), optional `ours` (function returning yes/no flag), and optional `spare` (function returning yes/no flag); asynchronously returns `Applied`.*

```mermaid
flowchart TD
    s1(["applyDelta"])
    s2["Filters (await diffTrees(worktree, base, targ…"]
    s1 --> s2
    s3["Finds the matching item in delta ((d) = !safe…"]
    s2 --> s3
    s4{"the unsafe exists?"}
    s3 --> s4
    s5["Fail: an error (refusing to write ${JSON.st…"]
    s4 -- "Yes" --> s5
    s6["Set algo"]
    s4 --> s6
    s7["onDisk(worktree, delta.map((d) = d.path), alg…"]
    s6 --> s7
    s8["planDelta(delta, (file) = disk.get(file) ?? n…"]
    s7 --> s8
    s9["Resolves path from worktree"]
    s8 --> s9
    s10["fs.realpathSync(root)"]
    s9 --> s10
    s11["Set targets by blob"]
    s10 --> s11
    s12["Set targetFor(blob)"]
    s11 --> s12
    s13["For each step in steps"]
    s12 --> s13
    s14["For each step in steps"]
    s13 --> s14
    s15["Set kept content"]
    s14 --> s15
    s16["streamBlobs(worktree, root, realRoot, targets…"]
    s15 --> s16
    s17(["Return { steps, keptContent }"])
    s16 --> s17
```

- Filters `(await diffTrees(worktree, base, target))` to items where `!(d.target === null && spare?.(d.path))`.
- Finds the entry in the delta where `!safePath(d.path)`.
- Throws an error (`refusing to write ${JSON.stringify(unsafe.path)}`) if the unsafe exists.
- Sets the algo to "sha256" when the target's length is 64, otherwise "sha1".
- Calls `onDisk(worktree, delta.map((d) => d.path), algo)` (What is on disk for each path, hashed the way `git add` would.).
- Calls `planDelta(delta, (file) => disk.get(file) ?? null, priority, ours)` (Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it.).
- Resolves path from `worktree`.
- Calls `fs.realpathSync(root)`.
- Sets the targets by blob to `new Map<Sha, BlobTargets>()`.
- Helper **`targetFor(blob)`:**
  - Looks up the blob in the targets by blob.
  - If the entry is missing, saves the blob in the targets by blob.
  - Returns the entry.
- Walks through each step in the steps:
  - When it is a delete:
    - Calls `assertNoSymlinkAncestors(root, step.path)`.
    - Resolves path from `root` / `step.path`.
    - Calls `fs.rmSync(full, { force: true })`.
    - Calls `removeEmptyParents(root, path.dirname(full))`.
- Walks through each step in the steps:
  - When it is not a delete:
    - Calls `assertNoSymlinkAncestors(root, step.path)`.
    - Resolves path from `root` / `step.path`.
    - When it is a write:
      - Appends `{ rel: step.path, full, mode: step.entry.mode }` to `targetFor(step.entry.blob).writes`.
    - Otherwise:
      - If it is a kept and `step.entry`, appends its path to `targetFor(step.entry.blob).keptPaths`.
- Sets the kept content to `new Map<string, Buffer>()`.
- Awaits `streamBlobs(worktree, root, realRoot, targetsByBlob, keptContent)` (Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files.).
- Returns `steps` and `keptContent`.

*Source: [tree.ts:533–568](../../../../../packages/vibestack/src/remote/tree.ts#L533-L568)*

### `removeEmptyParents(root, dir)`

*Takes `root` (text) and `dir` (text).*

- While the directory starts with root + path.sep:
  - Tries to call `fs.rmdirSync(dir)`; if that fails, returns.
  - Updates the directory to `path.dirname(dir)`.

*Source: [tree.ts:570–575](../../../../../packages/vibestack/src/remote/tree.ts#L570-L575)*
