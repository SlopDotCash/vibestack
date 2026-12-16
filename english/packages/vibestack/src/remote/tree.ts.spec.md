# Module Specification: `tree.ts`

- **Source:** `packages/vibestack/src/remote/tree.ts` (TypeScript, rev `c55fad1fe8a6`)
- **Coverage:** 40 explained · 1 partial · 0 opaque (41 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Repo` | readonly `worktree: string`, readonly `indexFile: string` — *Intent: Where git plumbing runs. `indexFile` is a private index: the user's index is never written.* | `tree.ts:L12-L15` |
| export interface | `Snapshot` | readonly `commit: Sha`, readonly `tree: Sha`, readonly `head: Sha \| null`, readonly `skipped: readonly string[]` | `tree.ts:L17-L24` |
| export interface | `SnapshotOptions` | readonly `include: readonly string[]`, readonly `maxFileBytes: number` | `tree.ts:L26-L30` |
| export interface | `Entry` | readonly `blob: Sha`, readonly `mode: string` | `tree.ts:L213` |
| export interface | `PathDelta` | readonly `path: string`, readonly `base: Entry \| null`, readonly `target: Entry \| null` | `tree.ts:L214` |
| export type | `Priority` | "target-wins" \| "keep-if-edited" — *Intent: `target-wins`: the box takes the laptop's news whatever is on disk. `keep-if-edited`: an output lands only where the file still equals base.* | `tree.ts:L220` |
| export type | `Step` | \| { readonly kind: "write"; readonly path: string; readonly entry: Entry } \| { readonly kind: "delete"; readonly path: … | `tree.ts:L222-L226` |
| interface | `BlobTargets` | readonly `writes: { readonly rel: string; readonly full: string; readonly mode: string }[]`, readonly `keptPaths: string[]` | `tree.ts:L335-L338` |
| export interface | `Applied` | readonly `steps: readonly Step[]`, readonly `keptContent: ReadonlyMap<string, Buffer>` | `tree.ts:L521-L525` |

## Behaviors

### `IDENTITY` (exported value)

- **Contract (declared/inferred):** Returns `{ GIT_AUTHOR_NAME: string; GIT_AUTHOR_EMAIL: string; GIT_AUTHOR_DATE: string; GIT_COMMITTER_NAME: string; GIT_COMMITTER_EMAIL: string; GIT_COMMITTER_DATE: string; }`

**Execution sequence:**
1. Sets `IDENTITY` to `{ GIT_AUTHOR_NAME: "vibestack remote", GIT_AUTHOR_EMAIL: "remote@vibestack.invalid"…`.

<details>
<summary>Details & Provenance (`tree.ts:L32-L35`, status: explained)</summary>

- Raw return type: `{ GIT_AUTHOR_NAME: string; GIT_AUTHOR_EMAIL: string; GIT_AUTHOR_DATE: string; GIT_COMMITTER_NAME: string; GIT_COMMITTER_EMAIL: string; GIT_COMMITTER_DATE: string; }`
- Source span: `packages/vibestack/src/remote/tree.ts:32-35` (offsets `1221..1510`, hash `e657cfa10f99`)

</details>

### `git` (exported function)

- **Author intent (jsdoc):** `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.
- **Inputs:** `cwd: string`, `args: readonly string[]`, `options: { env?: NodeJS.ProcessEnv; input?: string | Buf…`
- **Contract (declared/inferred):** Returns `Promise<Buffer>`

**Execution sequence:**
1. Returns `new Promise((resolve, reject) => { const bounded = options.timeoutMs !== undefined || opt…`.

<details>
<summary>Details & Provenance (`tree.ts:L38-L60`, status: explained)</summary>

- Raw return type: `Promise<Buffer>`
- Source span: `packages/vibestack/src/remote/tree.ts:38-60` (offsets `1644..3154`, hash `eccdf7abe6ad`)

</details>

### `text` (function)

- **Inputs:** `cwd: string`, `args: readonly string[]`, `env?: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<any>`

**Execution sequence:**
1. Returns result of: Calls `(await git(cwd, args, { env })).toString().trim()`.

<details>
<summary>Details & Provenance (`tree.ts:L62`, status: explained)</summary>

- Raw return type: `Promise<any>`
- Source span: `packages/vibestack/src/remote/tree.ts:62-62` (offsets `3156..3292`, hash `f81294661bc1`)

</details>

### `pruneFlags` (exported function)

- **Author intent (jsdoc):** Pure. The `git ls-files` flags that keep the walk for `include` out of node_modules and of every PRUNED directory no glob names.
- **Inputs:** `include: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `named` to `(dir: string) => include.some((glob) => glob.split("/").some((part) => part !== "*"…`.
2. Returns `["-x", "node_modules", ...PRUNED.filter((dir) => !named(dir)).flatMap((dir) => ["-x", `${…`.

<details>
<summary>Details & Provenance (`tree.ts:L69-L72`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/tree.ts:69-72` (offsets `3641..3969`, hash `96130c2b9e19`)

</details>

### `filterExpanded` (function)

- **Author intent (jsdoc):** Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.
- **Inputs:** `worktree: string`, `include: readonly string[]`, `listed: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `found` to `new Set(listed.split(NUL).filter((file) => file && !file.endsWith("/") && !file.spl…`.
2. Returns result of: Calls `[...found].filter((file) => { try { return fs.statSync(path.join(worktree, file)).isFil…`.

<details>
<summary>Details & Provenance (`tree.ts:L82-L89`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/tree.ts:82-89` (offsets `4477..4953`, hash `812f0bdcfc32`)

</details>

### `expandInclude` (exported function)

- **Inputs:** `worktree: string`, `include: readonly string[]`, `{ submodules = false }: { submodules?: boolean | undefined; }`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `include.length === 0`:
   1. Returns `[]`.
2. Stores as `patterns`: Calls `include.map((glob) => `:(glob)${glob}`)`.
3. Sets `list` to `(flags: readonly string[]) => execFileSync("git", ["ls-files", "-z", ...flags, "--"…`.
4. Sets `listed` to `list(["-c", "-o", ...pruneFlags(include)]) + (submodules && fs.existsSync(path.join…`.
5. Returns result of: Calls `filterExpanded(worktree, include, listed)`. *(callee intent: Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.)*

<details>
<summary>Details & Provenance (`tree.ts:L91-L100`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/tree.ts:91-100` (offsets `4955..5740`, hash `885f1990e992`)

</details>

### `expandIncludeAsync` (exported function)

- **Inputs:** `worktree: string`, `include: readonly string[]`, `{ submodules = false }: { submodules?: boolean | undefined; }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. **If** `include.length === 0`:
   1. Returns `[]`.
2. Stores as `patterns`: Calls `include.map((glob) => `:(glob)${glob}`)`.
3. Stores as `mainList`: Calls `git(worktree, ["ls-files", "-z", "-c", "-o", ...pruneFlags(include), "--", ...patterns])`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
4. Sets `subList` to `submodules && fs.existsSync(path.join(worktree, ".gitmodules")) ? git(worktree, ["l…`.
5. Stores as `[mainBuf, subBuf]`: **Runs concurrently**: `mainList`, `subList`
6. Sets `listed` to `subBuf.byteLength ? `${mainBuf.toString()}${NUL}${subBuf.toString()}` : mainBuf.toS…`.
7. Returns result of: Calls `filterExpanded(worktree, include, listed)`. *(callee intent: Expands include globs over the files git sees: tracked, untracked and ignored. Git does the walk, so it prunes by pattern prefix, never enters node_modules, a PRUNED directory no glob names, nested repositories, worktrees or submodules (which `git add` would refuse; `submodules` adds their tracked files, for reading), and stays fast in a big worktree; `matchesGlob` then keeps the glob semantics exact (git's `**` also matches dot directories). Brace patterns are not expanded.)*

<details>
<summary>Details & Provenance (`tree.ts:L102-L112`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/remote/tree.ts:102-112` (offsets `5742..6528`, hash `0c82e603f182`)

</details>

### `forgetIgnored` (function)

- **Author intent (jsdoc):** Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after.
- **Inputs:** `worktree: string`, `head: Sha | null`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `ignored`: Calls `(await git(worktree, ["ls-files", "-z", "-c", "-i", "--exclude-standard"], { env })).to…`.
2. **If** `!ignored.length`:
   1. Returns `void`.
3. Sets `added` to `head ? new Set((await git(worktree, ["diff-index", "--cached", "-z", "--name-only",…`.
4. Stores as `stale`: Calls `ignored.filter((file) => !added || added.has(file))`.
5. **If** `stale.length`:
   1. Awaits `git(worktree, ["update-index", "-z", "--force-remove", "--stdin"], { env, input: stale.…`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*

<details>
<summary>Details & Provenance (`tree.ts:L121-L127`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/tree.ts:121-127` (offsets `6961..7610`, hash `8994d8edf2f5`)

</details>

### `cloneIndex` (function)

- **Inputs:** `src: string`, `dest: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `st`: Calls `fs.statSync(src)`.
2. Calls `fs.copyFileSync(src, dest, fs.constants.COPYFILE_FICLONE)`.
3. Calls `fs.utimesSync(dest, st.atime, st.mtime)`.

<details>
<summary>Details & Provenance (`tree.ts:L129-L133`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:129-133` (offsets `7612..7797`, hash `e0f7ae02db53`)

</details>

### `snapshot` (exported function)

- **Author intent (jsdoc):** Captures the worktree as a commit without touching the user's index, refs or working files. The stat cache in `indexFile` keeps warm runs cheap; the first run seeds it from the worktree's own index.
- **Inputs:** `repo: Repo`, `options: SnapshotOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Snapshot>`

**Execution sequence:**
1. Sets `{ worktree }` to `repo`.
2. Sets `head` to `await text(worktree, ["rev-parse", "--verify", "-q", "HEAD"]).catch(() => "") || nu…`.
3. Sets `scratch` to ``${repo.indexFile}.${process.pid}.${Math.random().toString(36).slice(2, 8)}``.
4. Sets `env` to `{ GIT_INDEX_FILE: scratch }`.
5. **Ensures cleanup afterwards** around:
   1. **If** `fs.existsSync(repo.indexFile)`:
      1. Calls `cloneIndex(repo.indexFile, scratch)`.
      **Otherwise:**
         1. Stores as `own`: Awaits `text(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index"])`.
         2. **If** `fs.existsSync(own)`:
            1. Calls `cloneIndex(own, scratch)`.
            **Otherwise:**
               1. **If** `head`:
                  1. Awaits `git(worktree, ["read-tree", head], { env })`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
   2. Awaits `forgetIgnored(worktree, head, env)`. *(callee intent: Drops from the snapshot's index the files an earlier snapshot added while they were untracked and git now ignores (build output someone has since put in .gitignore or .git/info/exclude): `git add -A` keeps what an index holds. A file HEAD tracks stays, ignored or not, and an ignored file `include` names is added back after.)*
   3. Stores as `[untrackedBuf, includedAll]`: **Runs concurrently**: `git(worktree, ["ls-files", "-z", "-o", "--exclude-standard"…`, `expandIncludeAsync(worktree, options.include)`
   4. Stores as `untracked`: Calls `untrackedBuf.toString().split(NUL).filter(Boolean)`.
   5. Stores as `skipped`: Calls `untracked.filter((file) => { try { return fs.lstatSync(path.join(worktree, file)).size …`.
   6. Sets `skippedSet` to `new Set(skipped)`.
   7. Stores as `nested`: Calls `untracked.filter((file) => file.endsWith("/")).map((dir) => dir.slice(0, -1))`.
   8. Sets `pathspec` to `[".", ...[...skipped, ...nested].map((file) => `:(exclude,literal)${file}`)]`.
   9. Awaits `git(worktree, ["-c", "core.untrackedCache=true", "add", "-A", "--", ...pathspec], { env…`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
   10. Stores as `included`: Calls `includedAll.filter((file) => !skippedSet.has(file))`.
   11. **If** `included.length`:
      1. Awaits `git(worktree, ["add", "-f", "--pathspec-from-file=-", "--pathspec-file-nul"], { env, in…`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
   12. Stores as `tree`: Awaits `text(worktree, ["write-tree"], env)`.
   13. Stores as `prev`: Calls `lastSnapshots.get(repo.indexFile)`.
   14. Sets `reuse` to `prev && prev.tree === tree && prev.head === head && await git(worktree, ["cat-file"…`.
   15. Sets `commit` to `reuse ? prev.commit : await text(worktree, ["commit-tree", tree, ...(head ? ["-p", …`.
   16. Mutates state: Stores `repo.indexFile` → `{ head, tree, commit }` in `lastSnapshots`.
   17. Calls `fs.renameSync(scratch, repo.indexFile)`.
   18. Returns `{ commit, tree, head, skipped }`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(scratch, { force: true })`.

<details>
<summary>Details & Provenance (`tree.ts:L140-L182`, status: explained)</summary>

- Raw return type: `Promise<Snapshot>`
- Source span: `packages/vibestack/src/remote/tree.ts:140-182` (offsets `8015..10650`, hash `99ffd72200f7`)

</details>

### `overlay` (exported function)

- **Author intent (jsdoc):** `base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`.
- **Inputs:** `repo: string`, `base: Sha`, `from: Sha`, `take: (delta: PathDelta) => boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly tree: Sha; readonly taken: readonly PathDelta[]; readonly left: readonly PathDelta[]; }>`

**Execution sequence:**
1. Stores as `tree`: Awaits `text(repo, ["rev-parse", `${base}^{tree}`])`.
2. Stores as `delta`: Awaits `diffTrees(repo, base, from)`. *(callee intent: The changed paths between two trees or commits; submodules (gitlinks) are left to git.)*
3. Sets `taken` to `[]`.
4. Sets `left` to `[]`.
5. **Loops (for-of)** over `const d of delta`:
   1. Calls `(take(d) ? taken : left).push(d)`.
6. **If** `!taken.length`:
   1. Returns `{ tree, taken, left }`.
7. Sets `env` to `{ GIT_INDEX_FILE: path.join(repo, `index.${process.pid}.${Math.random().toString(36…`.
8. **Ensures cleanup afterwards** around:
   1. Awaits `git(repo, ["read-tree", tree], { env })`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
   2. Stores as `entries`: Calls `taken.map(({ path: file, target }) => `${target?.mode ?? "0"} ${target?.blob ?? "0".rep…`.
   3. Awaits `git(repo, ["update-index", "-z", "--index-info"], { env, input: entries.join(NUL) + NUL…`. *(callee intent: `timeoutMs` and `signal` end git and every process it started (SIGKILL): a fetch from a stalled server otherwise never ends.)*
   4. Returns `{ tree: await text(repo, ["write-tree"], env), taken, left }`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(env.GIT_INDEX_FILE, { force: true })`.

<details>
<summary>Details & Provenance (`tree.ts:L188-L204`, status: explained)</summary>

- Raw return type: `Promise<{ readonly tree: Sha; readonly taken: readonly PathDelta[]; readonly left: readonly PathDelta[]; }>`
- Source span: `packages/vibestack/src/remote/tree.ts:188-204` (offsets `10853..11917`, hash `034af0ed15e6`)

</details>

### `withAdded` (exported function)

- **Author intent (jsdoc):** `base` plus the files `from` adds to it that `keep` accepts, as a commit on `base`; `base` itself when there are none.
- **Inputs:** `repo: string`, `base: Sha`, `from: Sha`, `keep: (file: string) => boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly commit: Sha; readonly tree: Sha; }>`

**Execution sequence:**
1. Stores as `{ tree, taken }`: Awaits `overlay(repo, base, from, (d) => d.base === null && keep(d.path))`. *(callee intent: `base`'s tree with `from`'s side at each path where they differ and `take` accepts the difference, and the differences it took and left. `base` and `from` are commits or trees of `repo`.)*
2. **If** `!taken.length`:
   1. Returns `{ commit: base, tree }`.
3. Returns `{ commit: await text(repo, ["commit-tree", tree, "-p", base, "-m", "vibestack remote outp…`.

<details>
<summary>Details & Provenance (`tree.ts:L207-L211`, status: explained)</summary>

- Raw return type: `Promise<{ readonly commit: Sha; readonly tree: Sha; }>`
- Source span: `packages/vibestack/src/remote/tree.ts:207-211` (offsets `12045..12479`, hash `d9356148a305`)

</details>

### `sameEntry` (function)

- **Inputs:** `a: Entry | null`, `b: Entry | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `a === b || (a !== null && b !== null && a.blob === b.blob && a.mode === b.mode)`.

<details>
<summary>Details & Provenance (`tree.ts:L228`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/tree.ts:228-228` (offsets `13166..13302`, hash `5278d2d1022a`)

</details>

### `planDelta` (exported function)

- **Author intent (jsdoc):** Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it.
- **Inputs:** `delta: readonly PathDelta[]`, `current: (file: string) => Entry | null`, `priority: Priority`, `ours: (file: string, entry: Entry | null) => boolean`
- **Contract (declared/inferred):** Returns `Step[]`

**Execution sequence:**
1. Returns result of: Calls `delta.map(({ path: file, base, target }): Step => { const now = current(file); if (same…`.

<details>
<summary>Details & Provenance (`tree.ts:L234-L241`, status: explained)</summary>

- Raw return type: `Step[]`
- Source span: `packages/vibestack/src/remote/tree.ts:234-241` (offsets `13473..14070`, hash `4383395f81c5`)

</details>

### `safePath` (exported function)

- **Author intent (jsdoc):** A path a sync may write: relative, inside the worktree, never into a .git directory.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!file.startsWith("/") && !file.split("/").some((part) => part === ".." || part === "." ||…`.

<details>
<summary>Details & Provenance (`tree.ts:L244`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/tree.ts:244-244` (offsets `14164..14328`, hash `c9542ec8797b`)

</details>

### `isInsideRoot` (function)

- **Inputs:** `realRoot: string`, `candidate: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `candidate === realRoot || candidate.startsWith(realRoot + path.sep)`.

<details>
<summary>Details & Provenance (`tree.ts:L246-L248`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/tree.ts:246-248` (offsets `14330..14479`, hash `f2474438188e`)

</details>

### `inspectAncestors` (function)

- **Inputs:** `root: string`, `relPath: string`, `throwOnError: boolean`
- **Contract (declared/inferred):** Returns `"symlink" | "non-dir" | null`

**Execution sequence:**
1. Stores as `parts`: Calls `relPath.split("/")`.
2. Sets `cur` to `root`.
3. **Loops (for)** over `let i = 0; i < parts.length - 1; i++`:
   1. Mutates state: cur = path.join(cur, parts[i]!).
   2. Sets `stat` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: stat = fs.lstatSync(cur).
      **On failure** (`error (error)`):
         1. **If** `(error as NodeJS.ErrnoException).code === "ENOENT" || !throwOnError`:
            1. Returns `null`.
         2. **Throws** `error`.
   4. **If** `stat.isSymbolicLink()`:
      1. Returns `"symlink"`.
   5. **If** `!stat.isDirectory()`:
      1. Returns `"non-dir"`.
4. Returns `null`.

<details>
<summary>Details & Provenance (`tree.ts:L250-L264`, status: explained)</summary>

- Raw return type: `"symlink" | "non-dir" | null`
- Source span: `packages/vibestack/src/remote/tree.ts:250-264` (offsets `14481..15042`, hash `725833be3371`)

</details>

### `hasSymlinkAncestor` (function)

- **Inputs:** `root: string`, `relPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `inspectAncestors(root, relPath, false) === "symlink"`.

<details>
<summary>Details & Provenance (`tree.ts:L266`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/tree.ts:266-266` (offsets `15044..15168`, hash `0e2b08e4dfa1`)

</details>

### `assertNoSymlinkAncestors` (function)

- **Inputs:** `root: string`, `relPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `bad`: Calls `inspectAncestors(root, relPath, true)`.
2. **If** `bad === "symlink"`:
   1. **Throws** `new Error(`refusing to traverse symlink ancestor for ${JSON.stringify(relPath)}…`.
3. **If** `bad === "non-dir"`:
   1. **Throws** `new Error(`refusing to traverse non-directory ancestor for ${JSON.stringify(rel…`.

<details>
<summary>Details & Provenance (`tree.ts:L268-L272`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:268-272` (offsets `15170..15531`, hash `950b4b8c7a46`)

</details>

### `ensureSafeParent` (function)

- **Inputs:** `realRoot: string`, `root: string`, `full: string`, `relPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `assertNoSymlinkAncestors(root, relPath)`.
2. Stores as `dir`: Calls `path.dirname(full)`.
3. Calls `fs.mkdirSync(dir, { recursive: true })`.
4. Stores as `realDir`: Calls `fs.realpathSync(dir)`.
5. **If** `!isInsideRoot(realRoot, realDir)`:
   1. **Throws** `new Error(`refusing to write outside worktree for ${JSON.stringify(relPath)}`)`.

<details>
<summary>Details & Provenance (`tree.ts:L274-L282`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:274-282` (offsets `15533..15926`, hash `3e4acc72bc3c`)

</details>

### `assertSafeSymlinkTarget` (function)

- **Inputs:** `realRoot: string`, `linkFull: string`, `target: string`, `relPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!target || path.isAbsolute(target)`:
   1. **Throws** `new Error(`refusing symlink target outside worktree for ${JSON.stringify(relPat…`.
2. Stores as `realDir`: Calls `fs.realpathSync(path.dirname(linkFull))`.
3. Stores as `resolved`: Calls `path.resolve(realDir, target)`.
4. **If** `!isInsideRoot(realRoot, resolved)`:
   1. **Throws** `new Error(`refusing symlink target outside worktree for ${JSON.stringify(relPat…`.

<details>
<summary>Details & Provenance (`tree.ts:L284-L293`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:284-293` (offsets `15928..16489`, hash `a94ba841248d`)

</details>

### `diffTrees` (exported function)

- **Author intent (jsdoc):** The changed paths between two trees or commits; submodules (gitlinks) are left to git.
- **Inputs:** `worktree: string`, `base: Sha`, `target: Sha`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PathDelta[]>`

**Execution sequence:**
1. Stores as `raw`: Calls `(await git(worktree, ["diff-tree", "-r", "-z", "--no-renames", "--no-commit-id", base, …`.
2. Stores as `parts`: Calls `raw.split(NUL)`.
3. Sets `out` to `[]`.
4. **Loops (for)** over `let i = 0; i + 1 < parts.length; i += 2`:
   1. Stores as `meta`: Calls `parts[i]!.replace(/^:/, "").split(" ")`.
   2. Sets `file` to `parts[i + 1]`.
   3. Sets `[oldMode, newMode, oldBlob, newBlob]` to `meta`.
   4. **If** `oldMode === "160000" || newMode === "160000"`:
      1. **[Opaque expression]** `continue;` (`tree.ts:L304`).
   5. Sets `entry` to `(mode: string, blob: string): Entry | null => (/^0+$/.test(mode) ? null : { mode, b…`.
   6. Calls `out.push({ path: file, base: entry(oldMode, oldBlob), target: entry(newMode, newBlob) })`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`tree.ts:L296-L309`, status: explained)</summary>

- Raw return type: `Promise<PathDelta[]>`
- Source span: `packages/vibestack/src/remote/tree.ts:296-309` (offsets `16585..17385`, hash `256c6409e9f3`)

</details>

### `hashGitBlob` (function)

- **Inputs:** `bytes: Buffer`, `algo: "sha1" | "sha256"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `createHash(algo).update(`blob ${bytes.byteLength}\0`).update(bytes).digest("hex")`.

<details>
<summary>Details & Provenance (`tree.ts:L311-L313`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/tree.ts:311-313` (offsets `17387..17548`, hash `95b80cc56bb7`)

</details>

### `onDisk` (function)

- **Author intent (jsdoc):** What is on disk for each path, hashed the way `git add` would.
- **Inputs:** `worktree: string`, `files: readonly string[]`, `algo: "sha1" | "sha256"`
- **Contract (declared/inferred):** Returns `Map<string, Entry | null>`

**Execution sequence:**
1. Sets `result` to `new Map<string, Entry | null>()`.
2. Stores as `root`: Calls `path.resolve(worktree)`.
3. **Loops (for-of)** over `const file of files`:
   1. **If** `hasSymlinkAncestor(root, file)`:
      1. Mutates state: Stores `file` → `null` in `result`.
      2. **[Opaque expression]** `continue;` (`tree.ts:L320`).
   2. Stores as `full`: Calls `path.join(root, file)`.
   3. Sets `stat` to `undefined`.
   4. **Runs protected scope** with failure handling:
      1. Mutates state: stat = fs.lstatSync(full).
      **On failure** (`any exception`):
         1. Mutates state: Stores `file` → `null` in `result`.
         2. **[Opaque expression]** `continue;` (`tree.ts:L323`).
   5. **If** `stat.isSymbolicLink()`:
      1. Stores as `link`: Calls `Buffer.from(fs.readlinkSync(full), "utf8")`.
      2. Mutates state: Stores `file` → `{ mode: "120000", blob: hashGitBlob(link, algo)…` in `result`.
      **Otherwise:**
         1. **If** `stat.isFile()`:
            1. Stores as `bytes`: Calls `fs.readFileSync(full)`.
            2. Mutates state: Stores `file` → `{ mode: stat.mode & 0o111 ? "100755" : "100644"…` in `result`.
            **Otherwise:**
               1. Mutates state: Stores `file` → `null` in `result`.
4. Returns `result`.

<details>
<summary>Details & Provenance (`tree.ts:L316-L333`, status: explained)</summary>

- Raw return type: `Map<string, Entry | null>`
- Source span: `packages/vibestack/src/remote/tree.ts:316-333` (offsets `17620..18488`, hash `6e1e120274df`)

</details>

### `commitWriteTarget` (function)

- **Inputs:** `scratch: string`, `full: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `fs.lstatSync(full).isDirectory()`:
      1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
   **On failure** (`any exception`): handles via `undefined`.
2. Calls `fs.renameSync(scratch, full)`.

<details>
<summary>Details & Provenance (`tree.ts:L340-L343`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:340-343` (offsets `18642..18857`, hash `159164e28901`)

</details>

### `scratchPath` (function)

- **Inputs:** `full: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${full}.vsr-${process.pid}-${randomBytes(4).toString("hex")}``.

<details>
<summary>Details & Provenance (`tree.ts:L345`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/tree.ts:345-345` (offsets `18859..18960`, hash `754dd67b5ece`)

</details>

### `streamBlobs` (function)

- **Author intent (jsdoc):** Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files.
- **Inputs:** `worktree: string`, `root: string`, `realRoot: string`, `targetsByBlob: Map<Sha, BlobTargets>`, `keptContent: Map<string, Buffer>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `unique` to `[...targetsByBlob.keys()]`.
2. **If** `!unique.length`:
   1. Returns `void`.
3. **[Opaque expression]** `new Promise<void>((resolve, reject) => { const child = spawn("git", ["cat-file", "-…` (`tree.ts:L351-L518`).

<details>
<summary>Details & Provenance (`tree.ts:L348-L519`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/tree.ts:348-519` (offsets `19068..25531`, hash `b26ca882fde2`)

</details>

### `applyDelta` (exported function)

- **Author intent (jsdoc):** `spare`: paths whose deletion is skipped (outputs the other side never sends back).
- **Inputs:** `worktree: string`, `base: Sha`, `target: Sha`, `priority: Priority`, `ours?: (file: string, entry: Entry | null) => boolean`, `spare?: (file: string) => boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Applied>`

**Execution sequence:**
1. Stores as `delta`: Calls `(await diffTrees(worktree, base, target)).filter((d) => !(d.target === null && spare?.(…`.
2. Stores as `unsafe`: Calls `delta.find((d) => !safePath(d.path))`.
3. **If** `unsafe`:
   1. **Throws** `new Error(`refusing to write ${JSON.stringify(unsafe.path)}`)`.
4. Sets `algo` to `target.length === 64 ? "sha256" : "sha1"`.
5. Stores as `disk`: Calls `onDisk(worktree, delta.map((d) => d.path), algo)`. *(callee intent: What is on disk for each path, hashed the way `git add` would.)*
6. Stores as `steps`: Calls `planDelta(delta, (file) => disk.get(file) ?? null, priority, ours)`. *(callee intent: Pure. `current` is what is on disk now (null when absent). `ours` says the runner itself wrote that content last (an earlier output), so nobody edited it.)*
7. Stores as `root`: Calls `path.resolve(worktree)`.
8. Stores as `realRoot`: Calls `fs.realpathSync(root)`.
9. Sets `targetsByBlob` to `new Map<Sha, BlobTargets>()`.
10. Sets `targetFor` to `(blob: Sha): BlobTargets => { let entry = targetsByBlob.get(blob); if (!entry) targ…`.
11. **Loops (for-of)** over `const step of steps`:
   1. **If** `step.kind !== "delete"`:
      1. **[Opaque expression]** `continue;` (`tree.ts:L549`).
   2. Calls `assertNoSymlinkAncestors(root, step.path)`.
   3. Stores as `full`: Calls `path.resolve(root, step.path)`.
   4. Calls `fs.rmSync(full, { force: true })`.
   5. Calls `removeEmptyParents(root, path.dirname(full))`.
12. **Loops (for-of)** over `const step of steps`:
   1. **If** `step.kind === "delete"`:
      1. **[Opaque expression]** `continue;` (`tree.ts:L556`).
   2. Calls `assertNoSymlinkAncestors(root, step.path)`.
   3. Stores as `full`: Calls `path.resolve(root, step.path)`.
   4. **If** `step.kind === "write"`:
      1. Calls `targetFor(step.entry.blob).writes.push({ rel: step.path, full, mode: step.entry.mode })`.
      **Otherwise:**
         1. **If** `step.kind === "kept" && step.entry`:
            1. Calls `targetFor(step.entry.blob).keptPaths.push(step.path)`.
13. Sets `keptContent` to `new Map<string, Buffer>()`.
14. Awaits `streamBlobs(worktree, root, realRoot, targetsByBlob, keptContent)`. *(callee intent: Streams blobs out of the object store in one `cat-file --batch` process directly to scratch files.)*
15. Returns `{ steps, keptContent }`.

<details>
<summary>Details & Provenance (`tree.ts:L533-L568`, status: explained)</summary>

- Raw return type: `Promise<Applied>`
- Source span: `packages/vibestack/src/remote/tree.ts:533-568` (offsets `25997..27823`, hash `9f45528af0b6`)

</details>

### `removeEmptyParents` (function)

- **Inputs:** `root: string`, `dir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (while)** over `dir.startsWith(root + path.sep)`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.rmdirSync(dir)`.
      **On failure** (`any exception`):
         1. Returns `void`.
   2. Mutates state: dir = path.dirname(dir).

<details>
<summary>Details & Provenance (`tree.ts:L570-L575`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/tree.ts:570-575` (offsets `27825..28009`, hash `05c39cf03751`)

</details>
