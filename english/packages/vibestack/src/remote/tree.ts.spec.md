# tree.ts

*Source: [packages/vibestack/src/remote/tree.ts](../../../../../packages/vibestack/src/remote/tree.ts) · TypeScript · rev `c55fad1fe8a6`*

## Types & Contracts

- **`Repo`** *(interface)* — Where git plumbing runs. `indexFile` is a private index: the user's index is never written. (readonly `worktree: string`, readonly `indexFile: string`) · [tree.ts:12–15](../../../../../packages/vibestack/src/remote/tree.ts#L12-L15)
- **`Snapshot`** *(interface)* — readonly `commit: Sha`, readonly `tree: Sha`, readonly `head: Sha | null`, readonly `skipped: readonly string[]` · [tree.ts:17–24](../../../../../packages/vibestack/src/remote/tree.ts#L17-L24)
- **`SnapshotOptions`** *(interface)* — readonly `include: readonly string[]`, readonly `maxFileBytes: number` · [tree.ts:26–30](../../../../../packages/vibestack/src/remote/tree.ts#L26-L30)
- **`Entry`** *(interface)* — readonly `blob: Sha`, readonly `mode: string` · [tree.ts:213](../../../../../packages/vibestack/src/remote/tree.ts#L213)
- **`PathDelta`** *(interface)* — readonly `path: string`, readonly `base: Entry | null`, readonly `target: Entry | null` · [tree.ts:214](../../../../../packages/vibestack/src/remote/tree.ts#L214)
- **`Priority`** *(type)* — `target-wins`: the box takes the laptop's news whatever is on disk. `keep-if-edited`: an output lands only where the file still equals base. ("target-wins" | "keep-if-edited") · [tree.ts:220](../../../../../packages/vibestack/src/remote/tree.ts#L220)
- **`Step`** *(type)* — { readonly kind: "write"; readonly path: string; readonly entry: Entry } | { readonly kind: "delete"; readonly path: string } | { readonly kind: "same"; readonly path: string } | { readonly kind: "kept"; readonly path: string; readonly entry: Entry | null } · [tree.ts:222–226](../../../../../packages/vibestack/src/remote/tree.ts#L222-L226)
- **`BlobTargets`** *(interface)* — readonly `writes: { readonly rel: string; readonly full: string; readonly mode: string }[]`, readonly `keptPaths: string[]` · [tree.ts:335–338](../../../../../packages/vibestack/src/remote/tree.ts#L335-L338)
- **`Applied`** *(interface)* — readonly `steps: readonly Step[]`, readonly `keptContent: ReadonlyMap<string, Buffer>` · [tree.ts:521–525](../../../../../packages/vibestack/src/remote/tree.ts#L521-L525)

## Behavior

### `IDENTITY`

*Returns `{ GIT_AUTHOR_NAME: string; GIT_AUTHOR_EMAIL: string; GIT_AUTHOR_DATE: string; GIT_COMMITTER_NAME: string; GIT_COMMITTER_EMAIL: string; GIT_COMMITTER_DATE: string; }`.*

Sets `IDENTITY` to `{ GIT_AUTHOR_NAME: "vibestack remote", GIT_AUTHOR_EMAIL: "remote@vibestack.invalid"…`.

*Source: [tree.ts:32–35](../../../../../packages/vibestack/src/remote/tree.ts#L32-L35)*

### `git(cwd, args, options?)`

`timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.

*Takes `cwd` (`string`), `args` (`readonly string[]`), and optional `options` (`{ env?: NodeJS.ProcessEnv; input?: string | Buffer; timeout…`); returns `Promise<Buffer>`.*

Returns `new Promise((resolve, reject) => { const bounded = options.timeoutMs !== undefined || opt…`.

*Source: [tree.ts:38–60](../../../../../packages/vibestack/src/remote/tree.ts#L38-L60)*

### `text(cwd, args, env?)`

*Takes `cwd` (`string`), `args` (`readonly string[]`), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<any>`.*

Returns the result of `(await git(cwd, args, { env })).toString().trim()`.

*Source: [tree.ts:62](../../../../../packages/vibestack/src/remote/tree.ts#L62)*

### `pruneFlags(include)`

Pure. The `git ls-files` flags that keep the walk for `include` out of node_modules and of every PRUNED directory no glob names.

*Takes `include` (`readonly string[]`); returns `string[]`.*

Sets `named` to `(dir: string) => include.some((glob) => glob.split("/").some((part) => part !== "*"…`, then returns `["-x", "node_modules", ...PRUNED.filter((dir) => !named(dir)).flatMap((dir) => ["-x", `${…`.

*Source: [tree.ts:69–72](../../../../../packages/vibestack/src/remote/tree.ts#L69-L72)*

### `filterExpanded(worktree, include, listed)`

Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.

*Takes `worktree` (`string`), `include` (`readonly string[]`), and `listed` (`string`); returns `string[]`.*

Sets `found` to `new Set(listed.split(NUL).filter((file) => file && !file.endsWith("/") && !file.spl…`, then returns the result of `[...found].filter((file) => { try { return fs.statSync(path.join(worktree, file)).isFil…`.

*Source: [tree.ts:82–89](../../../../../packages/vibestack/src/remote/tree.ts#L82-L89)*

### `expandInclude(worktree, include, submodules?)`

*Accepts props `worktree` (`string`), `include` (`readonly string[]`), and optional `submodules`; returns `string[]`.*

- Returns `[]` if `include` is empty.
- Calls `include.map((glob) => `:(glob)${glob}`)` (as `patterns`).
- Sets `list` to `(flags: readonly string[]) => execFileSync("git", ["ls-files", "-z", ...flags, "--"…`.
- Sets `listed` to `list(["-c", "-o", ...pruneFlags(include)]) + (submodules && fs.existsSync(path.join…`.
- Returns the result of `filterExpanded(worktree, include, listed)` — Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded..

*Source: [tree.ts:91–100](../../../../../packages/vibestack/src/remote/tree.ts#L91-L100)*

### `expandIncludeAsync(worktree, include, submodules?)`

*Accepts props `worktree` (`string`), `include` (`readonly string[]`), and optional `submodules`; asynchronously returns `Promise<string[]>`.*

- Returns `[]` if `include` is empty.
- Calls `include.map((glob) => `:(glob)${glob}`)` (as `patterns`).
- Calls `git(worktree, ["ls-files", "-z", "-c", "-o", ...pruneFlags(include), "--", ...patterns])` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends. (as `mainList`).
- Sets `subList` to `submodules && fs.existsSync(path.join(worktree, ".gitmodules")) ? git(worktree, ["l…`.
- Runs `mainList` and `subList` concurrently (as `[mainBuf, subBuf]`).
- Sets `listed` to ``${mainBuf.toString()}${NUL}${subBuf.toString()}`` when `subBuf.byteLength`, otherwise `mainBuf.toS…`.
- Returns the result of `filterExpanded(worktree, include, listed)` — Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded..

*Source: [tree.ts:102–112](../../../../../packages/vibestack/src/remote/tree.ts#L102-L112)*

### `forgetIgnored(worktree, head, env)`

Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after.

*Takes `worktree` (`string`), `head` (`Sha | null`), and `env` (`NodeJS.ProcessEnv`).*

- Calls `(await git(worktree, ["ls-files", "-z", "-c", "-i", "--exclude-standard"], { env })).to…` (as `ignored`).
- Returns if `ignored.length` is missing or false.
- Sets `added` to `head ? new Set((await git(worktree, ["diff-index", "--cached", "-z", "--name-only",…`.
- Calls `ignored.filter((file) => !added || added.has(file))` (as `stale`).
- If `stale.length`, awaits `git(worktree, ["update-index", "-z", "--force-remove", "--stdin"], { env, input: stale.…` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..

*Source: [tree.ts:121–127](../../../../../packages/vibestack/src/remote/tree.ts#L121-L127)*

### `cloneIndex(src, dest)`

*Takes `src` (`string`) and `dest` (`string`).*

Calls `fs.statSync(src)` (as `st`), calls `fs.copyFileSync(src, dest, fs.constants.COPYFILE_FICLONE)`, and calls `fs.utimesSync(dest, st.atime, st.mtime)`.

*Source: [tree.ts:129–133](../../../../../packages/vibestack/src/remote/tree.ts#L129-L133)*

### `snapshot(repo, options)`

Captures the worktree as a commit without touching the user's index, refs or working files. The stat cache in `indexFile` keeps warm runs cheap; the first run seeds it from the worktree's own index.

*Takes `repo` (`Repo`) and `options` (`SnapshotOptions`); asynchronously returns `Promise<Snapshot>`.*

- Sets `{ worktree }` to `repo`.
- Sets `head` to `await text(worktree, ["rev-parse", "--verify", "-q", "HEAD"]).catch(() => "") || nu…`.
- Sets `scratch` to ``${repo.indexFile}.${process.pid}.${Math.random().toString(36).slice(2, 8)}``.
- Sets `env` to `{ GIT_INDEX_FILE: scratch }`.
- **Runs with guaranteed cleanup:**
  - **If** `fs.existsSync(repo.indexFile)`:
    - Calls `cloneIndex(repo.indexFile, scratch)`.
  - **Otherwise:**
    - Awaits `text(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index"])` (as `own`).
    - **If** `fs.existsSync(own)`:
      - Calls `cloneIndex(own, scratch)`.
    - **Otherwise:**
      - If `head`, awaits `git(worktree, ["read-tree", head], { env })` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..
  - Awaits `forgetIgnored(worktree, head, env)` — Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after..
  - Runs `git(worktree, ["ls-files", "-z", "-o", "--exclude-standard"…` and `expandIncludeAsync(worktree, options.include)` concurrently (as `[untrackedBuf, includedAll]`).
  - Calls `untrackedBuf.toString().split(NUL).filter(Boolean)` (as `untracked`).
  - Calls `untracked.filter((file) => { try { return fs.lstatSync(path.join(worktree, file)).size …` (as `skipped`).
  - Sets `skippedSet` to `new Set(skipped)`.
  - Calls `untracked.filter((file) => file.endsWith("/")).map((dir) => dir.slice(0, -1))` (as `nested`).
  - Sets `pathspec` to `[".", ...[...skipped, ...nested].map((file) => `:(exclude,literal)${file}`)]`.
  - Awaits `git(worktree, ["-c", "core.untrackedCache=true", "add", "-A", "--", ...pathspec], { env…` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..
  - Calls `includedAll.filter((file) => !skippedSet.has(file))` (as `included`).
  - If `included.length`, awaits `git(worktree, ["add", "-f", "--pathspec-from-file=-", "--pathspec-file-nul"], { env, in…` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..
  - Awaits `text(worktree, ["write-tree"], env)` (as `tree`).
  - Calls `lastSnapshots.get(repo.indexFile)` (as `prev`).
  - Sets `reuse` to `prev && prev.tree === tree && prev.head === head && await git(worktree, ["cat-file"…`.
  - Sets `commit` to `prev.commit` when `reuse`, otherwise `await text(worktree, ["commit-tree", tree, ...(head ? ["-p", …`.
  - Saves `repo.indexFile` in `lastSnapshots`.
  - Calls `fs.renameSync(scratch, repo.indexFile)`.
  - Returns `{ commit, tree, head, skipped }`.
  **Always afterwards:** calls `fs.rmSync(scratch, { force: true })`.

*Source: [tree.ts:140–182](../../../../../packages/vibestack/src/remote/tree.ts#L140-L182)*

### `overlay(repo, base, from, take)`

`base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`.

*Takes `repo` (`string`), `base` (`Sha`), `from` (`Sha`), and `take` (`(delta: PathDelta) => boolean`); asynchronously returns `Promise<{ readonly tree: Sha; readonly taken: readonly PathDelta[]; readonly left: readonly PathDelta[]; }>`.*

- Awaits `text(repo, ["rev-parse", `${base}^{tree}`])` (as `tree`).
- Awaits `diffTrees(repo, base, from)` — The changed paths between two trees or commits; submodules (gitlinks) are left to git. (as `delta`).
- Sets `taken` to `[]`.
- Sets `left` to `[]`.
- **For each `d` in `delta`:**
  - Appends `d` to `(take(d) ? taken : left)`.
- Returns `{ tree, taken, left }` if `taken.length` is missing or false.
- Sets `env` to `{ GIT_INDEX_FILE: path.join(repo, `index.${process.pid}.${Math.random().toString(36…`.
- **Runs with guaranteed cleanup:**
  - Awaits `git(repo, ["read-tree", tree], { env })` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..
  - Calls `taken.map(({ path: file, target }) => `${target?.mode ?? "0"} ${target?.blob ?? "0".rep…` (as `entries`).
  - Awaits `git(repo, ["update-index", "-z", "--index-info"], { env, input: entries.join(NUL) + NUL…` — `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends..
  - Returns `{ tree: await text(repo, ["write-tree"], env), taken, left }`.
  **Always afterwards:** calls `fs.rmSync(env.GIT_INDEX_FILE, { force: true })`.

*Source: [tree.ts:188–204](../../../../../packages/vibestack/src/remote/tree.ts#L188-L204)*

### `withAdded(repo, base, from, keep)`

`base` plus the files `from` adds to it that `keep` accepts, as a commit on `base`; `base` itself when there are none.

*Takes `repo` (`string`), `base` (`Sha`), `from` (`Sha`), and `keep` (`(file: string) => boolean`); asynchronously returns `Promise<{ readonly commit: Sha; readonly tree: Sha; }>`.*

Awaits `overlay(repo, base, from, (d) => d.base === null && keep(d.path))` — `base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`. (as `{ tree, taken }`), returns `{ commit: base, tree }` if `taken.length` is missing or false, and returns `{ commit: await text(repo, ["commit-tree", tree, "-p", base, "-m", "vibestack remote outp…`.

*Source: [tree.ts:207–211](../../../../../packages/vibestack/src/remote/tree.ts#L207-L211)*

### `sameEntry(a, b)`

*Takes `a` (`Entry | null`) and `b` (`Entry | null`); returns `boolean`.*

Returns `a === b || (a !== null && b !== null && a.blob === b.blob && a.mode === b.mode)`.

*Source: [tree.ts:228](../../../../../packages/vibestack/src/remote/tree.ts#L228)*

### `planDelta(delta, current, priority, ours?)`

Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it.

*Takes `delta` (`readonly PathDelta[]`), `current` (`(file: string) => Entry | null`), `priority` (`Priority`), and optional `ours` (`(file: string, entry: Entry | null) => boolean`); returns `Step[]`.*

Returns the result of `delta.map(({ path: file, base, target }): Step => { const now = current(file); if (same…`.

*Source: [tree.ts:234–241](../../../../../packages/vibestack/src/remote/tree.ts#L234-L241)*

### `safePath(file)`

A path a sync may write: relative, inside the worktree, never into a .git directory.

*Takes `file` (`string`); returns `boolean`.*

Returns `!file.startsWith("/") && !file.split("/").some((part) => part === ".." || part === "." ||…`.

*Source: [tree.ts:244](../../../../../packages/vibestack/src/remote/tree.ts#L244)*

### `isInsideRoot(realRoot, candidate)`

*Takes `realRoot` (`string`) and `candidate` (`string`); returns `boolean`.*

Returns `candidate === realRoot || candidate.startsWith(realRoot + path.sep)`.

*Source: [tree.ts:246–248](../../../../../packages/vibestack/src/remote/tree.ts#L246-L248)*

### `inspectAncestors(root, relPath, throwOnError)`

*Takes `root` (`string`), `relPath` (`string`), and `throwOnError` (`boolean`); returns `"symlink" | "non-dir" | null`.*

- Calls `relPath.split("/")` (as `parts`).
- Sets `cur` to `root`.
- **For let i = 0; i < parts.length - 1; i++:**
  - Updates `cur = path.join(cur, parts[i]!)`.
  - Sets `stat` to `undefined`.
  - **Tries the following:**
    - Updates `stat = fs.lstatSync(cur)`.
    **If `error (error)` occurs:**
      - Returns `null` if `(error as NodeJS.ErrnoException).code` is "ENOENT" or `throwOnError` is missing or false.
      - Throws `error`.
  - Returns `"symlink"` if `stat.isSymbolicLink()`.
  - Returns `"non-dir"` if `!stat.isDirectory()`.
- Returns `null`.

*Source: [tree.ts:250–264](../../../../../packages/vibestack/src/remote/tree.ts#L250-L264)*

### `hasSymlinkAncestor(root, relPath)`

*Takes `root` (`string`) and `relPath` (`string`); returns `boolean`.*

Returns `inspectAncestors(root, relPath, false) === "symlink"`.

*Source: [tree.ts:266](../../../../../packages/vibestack/src/remote/tree.ts#L266)*

### `assertNoSymlinkAncestors(root, relPath)`

*Takes `root` (`string`) and `relPath` (`string`).*

Calls `inspectAncestors(root, relPath, true)` (as `bad`), throws `Error` if `bad` is "symlink", and throws `Error` if `bad` is "non-dir".

*Source: [tree.ts:268–272](../../../../../packages/vibestack/src/remote/tree.ts#L268-L272)*

### `ensureSafeParent(realRoot, root, full, relPath)`

*Takes `realRoot` (`string`), `root` (`string`), `full` (`string`), and `relPath` (`string`).*

- Calls `assertNoSymlinkAncestors(root, relPath)`.
- Calls `path.dirname(full)` (as `dir`).
- Calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `fs.realpathSync(dir)` (as `realDir`).
- Throws `Error` if `!isInsideRoot(realRoot, realDir)`.

*Source: [tree.ts:274–282](../../../../../packages/vibestack/src/remote/tree.ts#L274-L282)*

### `assertSafeSymlinkTarget(realRoot, linkFull, target, relPath)`

*Takes `realRoot` (`string`), `linkFull` (`string`), `target` (`string`), and `relPath` (`string`).*

Throws `Error` if `target` is missing or false or `path.isAbsolute(target)`, calls `fs.realpathSync(path.dirname(linkFull))` (as `realDir`), calls `path.resolve(realDir, target)` (as `resolved`), and throws `Error` if `!isInsideRoot(realRoot, resolved)`.

*Source: [tree.ts:284–293](../../../../../packages/vibestack/src/remote/tree.ts#L284-L293)*

### `diffTrees(worktree, base, target)`

The changed paths between two trees or commits; submodules (gitlinks) are left to git.

*Takes `worktree` (`string`), `base` (`Sha`), and `target` (`Sha`); asynchronously returns `Promise<PathDelta[]>`.*

- Calls `(await git(worktree, ["diff-tree", "-r", "-z", "--no-renames", "--no-commit-id", base, …` (as `raw`).
- Calls `raw.split(NUL)` (as `parts`).
- Sets `out` to `[]`.
- **For let i = 0; i + 1 < parts.length; i += 2:**
  - Calls `parts[i]!.replace(/^:/, "").split(" ")` (as `meta`).
  - Sets `file` to `parts[i + 1]`.
  - Sets `[oldMode, newMode, oldBlob, newBlob]` to `meta`.
  - If `oldMode` is "160000" or `newMode` is "160000", skips to the next iteration.
  - Sets `entry` to `(mode: string, blob: string): Entry | null => (/^0+$/.test(mode) ? null : { mode, b…`.
  - Appends `{ path: file, base: entry(oldMode, oldBlob), target: entry(…` to `out`.
- Returns `out`.

*Source: [tree.ts:296–309](../../../../../packages/vibestack/src/remote/tree.ts#L296-L309)*

### `hashGitBlob(bytes, algo)`

*Takes `bytes` (`Buffer`) and `algo` (`"sha1" | "sha256"`); returns `string`.*

Returns the result of `createHash(algo).update(`blob ${bytes.byteLength}\0`).update(bytes).digest("hex")`.

*Source: [tree.ts:311–313](../../../../../packages/vibestack/src/remote/tree.ts#L311-L313)*

### `onDisk(worktree, files, algo)`

What is on disk for each path, hashed the way `git add` would.

*Takes `worktree` (`string`), `files` (`readonly string[]`), and `algo` (`"sha1" | "sha256"`); returns `Map<string, Entry | null>`.*

- Sets `result` to `new Map<string, Entry | null>()`.
- Calls `path.resolve(worktree)` (as `root`).
- **For each `file` in `files`:**
  - **If** `hasSymlinkAncestor(root, file)`:
    - Saves `file` in `result`.
    - Skips to the next iteration.
  - Calls `path.join(root, file)` (as `full`).
  - Sets `stat` to `undefined`.
  - **Tries the following:**
    - Updates `stat = fs.lstatSync(full)`.
    **On failure:**
      - Saves `file` in `result`.
      - Skips to the next iteration.
  - **If** `stat.isSymbolicLink()`:
    - Calls `Buffer.from(fs.readlinkSync(full), "utf8")` (as `link`).
    - Saves `file` in `result`.
  - **Otherwise:**
    - **If** `stat.isFile()`:
      - Calls `fs.readFileSync(full)` (as `bytes`).
      - Saves `file` in `result`.
    - **Otherwise:**
      - Saves `file` in `result`.
- Returns `result`.

*Source: [tree.ts:316–333](../../../../../packages/vibestack/src/remote/tree.ts#L316-L333)*

### `commitWriteTarget(scratch, full)`

*Takes `scratch` (`string`) and `full` (`string`).*

- Tries to if `fs.lstatSync(full).isDirectory()`, calls `fs.rmSync(full, { recursive: true, force: true })`; if that fails, handles it with ``.
- Calls `fs.renameSync(scratch, full)`.

*Source: [tree.ts:340–343](../../../../../packages/vibestack/src/remote/tree.ts#L340-L343)*

### `scratchPath(full)`

*Takes `full` (`string`); returns `string`.*

Returns ``${full}.vsr-${process.pid}-${randomBytes(4).toString("hex")}``.

*Source: [tree.ts:345](../../../../../packages/vibestack/src/remote/tree.ts#L345)*

### `streamBlobs(worktree, root, realRoot, targetsByBlob, keptContent)`

Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files.

*Takes `worktree` (`string`), `root` (`string`), `realRoot` (`string`), `targetsByBlob` (`Map<Sha, BlobTargets>`), and `keptContent` (`Map<string, Buffer>`).*

Sets `unique` to `[...targetsByBlob.keys()]`, returns if `unique.length` is missing or false, and reads `new Promise<void>((resolve, reject) => { const child = spawn("git", ["cat-file", "-…`.

*Source: [tree.ts:348–519](../../../../../packages/vibestack/src/remote/tree.ts#L348-L519)*

### `applyDelta(worktree, base, target, priority, ours?, spare?)`

`spare`: paths whose deletion is skipped (outputs the other side never sends back).

*Takes `worktree` (`string`), `base` (`Sha`), `target` (`Sha`), `priority` (`Priority`), optional `ours` (`(file: string, entry: Entry | null) => boolean`), and optional `spare` (`(file: string) => boolean`); asynchronously returns `Promise<Applied>`.*

- Calls `(await diffTrees(worktree, base, target)).filter((d) => !(d.target === null && spare?.(…` (as `delta`).
- Finds the matching item in `delta` ((d) => !safePath(d.path)) (as `unsafe`).
- Throws `Error` if `unsafe`.
- Sets `algo` to `"sha256"` when `target.length` is `64`, otherwise `"sha1"`.
- Calls `onDisk(worktree, delta.map((d) => d.path), algo)` — What is on disk for each path, hashed the way `git add` would. (as `disk`).
- Calls `planDelta(delta, (file) => disk.get(file) ?? null, priority, ours)` — Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it. (as `steps`).
- Calls `path.resolve(worktree)` (as `root`).
- Calls `fs.realpathSync(root)` (as `realRoot`).
- Sets `targetsByBlob` to `new Map<Sha, BlobTargets>()`.
- Sets `targetFor` to `(blob: Sha): BlobTargets => { let entry = targetsByBlob.get(blob); if (!entry) targ…`.
- **For each `step` in `steps`:**
  - If `step.kind` is not "delete", skips to the next iteration.
  - Calls `assertNoSymlinkAncestors(root, step.path)`.
  - Calls `path.resolve(root, step.path)` (as `full`).
  - Calls `fs.rmSync(full, { force: true })`.
  - Calls `removeEmptyParents(root, path.dirname(full))`.
- **For each `step` in `steps`:**
  - If `step.kind` is "delete", skips to the next iteration.
  - Calls `assertNoSymlinkAncestors(root, step.path)`.
  - Calls `path.resolve(root, step.path)` (as `full`).
  - **If** `step.kind` is "write":
    - Appends `{ rel: step.path, full, mode: step.entry.mode }` to `targetFor(step.entry.blob).writes`.
  - **Otherwise:**
    - If `step.kind` is "kept" and `step.entry`, appends `step.path` to `targetFor(step.entry.blob).keptPaths`.
- Sets `keptContent` to `new Map<string, Buffer>()`.
- Awaits `streamBlobs(worktree, root, realRoot, targetsByBlob, keptContent)` — Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files..
- Returns `{ steps, keptContent }`.

*Source: [tree.ts:533–568](../../../../../packages/vibestack/src/remote/tree.ts#L533-L568)*

### `removeEmptyParents(root, dir)`

*Takes `root` (`string`) and `dir` (`string`).*

- **For dir.startsWith(root + path.sep):**
  - Tries to call `fs.rmdirSync(dir)`; if that fails, returns.
  - Updates `dir = path.dirname(dir)`.

*Source: [tree.ts:570–575](../../../../../packages/vibestack/src/remote/tree.ts#L570-L575)*
