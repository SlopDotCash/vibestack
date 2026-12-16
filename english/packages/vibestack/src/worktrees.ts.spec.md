# Module Specification: `worktrees.ts`

- **Source:** `packages/vibestack/src/worktrees.ts` (TypeScript, rev `b1559f5ee9fe`)
- **Coverage:** 89 explained · 0 partial · 0 opaque (89 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Agent` | (typeof AGENTS)[number] | `worktrees.ts:L14` |
| interface | `Entry` | `branch?: string`, `base?: string`, `createdAt: string`, `purpose?: string`, `createdBy: { agent: Agent; session?: string }` — *Intent: What the registry keeps of a worktree: only what git cannot say.* | `worktrees.ts:L18-L24` |
| interface | `Registry` | `version: 1`, `worktrees: Record<string, Entry>` | `worktrees.ts:L26-L29` |
| type | `Integration` | "ancestor" \| "cherry" \| "tree" \| "pr" | `worktrees.ts:L47` |
| type | `Class` | keyof typeof CLASSES | `worktrees.ts:L67` |
| type | `Fate` | "remove" \| "repair" \| "keep" | `worktrees.ts:L71` |
| interface | `Facts` | `path: string`, `head?: string`, `branch?: string`, `main: boolean`, `current: boolean`, `locked?: string`, `holds?: string`, `nested?: string`, `relink?: string`, `missing: boolean`, `offline: boolean`, `dirty: boolean`, `unpushed: number`, `stranded: number`, `integrated?: Integration`, `gone: boolean`, `longLived: boolean`, `createdAt: number`, `lastUsed: number` — *Intent: What git says of one worktree.* | `worktrees.ts:L74-L94` |
| interface | `Worktree` | `class: Class`, `detail?: string`, `entry?: Entry`, `bytes?: number` | `worktrees.ts:L96-L101` |
| interface | `Repo` | `main: string`, `base?: string`, `worktrees: Worktree[]`, `orphans: Orphan[]` | `worktrees.ts:L103-L108` |
| interface | `Orphan` | `path: string`, `nested?: string`, `bytes?: number` — *Intent: A checkout an agent left of a repository that is gone; `nested` names a repository inside it holding work found nowhere else, which keeps it.* | `worktrees.ts:L111` |
| interface | `Listed` | `path: string`, `head?: string`, `branch?: string`, `locked?: string`, `prunable: boolean`, `bare: boolean` | `worktrees.ts:L209` |
| interface | `Place` | `main: string`, `common: string`, `current?: string` — *Intent: A repository as seen from inside it.* | `worktrees.ts:L340` |
| interface | `Link` | `top: string`, `dir: string`, `gitdir?: string`, `topHasOther?: boolean` — *Intent: A checkout under a directory where agents keep worktrees; `gitdir` is absent for a full clone or non-git entry.* | `worktrees.ts:L359` |
| interface | `MachineItem` | `label: string`, `path: string`, `bytes: number`, `free: string` — *Intent: What else fills a disk where agents work, reported with what frees it; `--machine --apply` deletes only stale Vibestack cache entries, never these.* | `worktrees.ts:L627` |
| interface | `CacheCleanupItem` | `label: string`, `path: string`, `bytes: number`, `reason: string` | `worktrees.ts:L629` |

## Behaviors

### `isAgent` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `AGENTS.some((agent) => agent === value)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L15`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/worktrees.ts:15-15` (offsets `813..905`, hash `0614add29cd4`)

</details>

### `classify` (function)

- **Author intent (jsdoc):** One class per worktree, protections first.
- **Inputs:** `w: Facts`, `now: number`, `idleDays: number`
- **Contract (declared/inferred):** Returns `{ class: Class; detail?: string; }`

**Execution sequence:**
1. **If** `w.main`:
   1. Returns `{ class: "main" }`.
2. **If** `w.current`:
   1. Returns `{ class: "current" }`.
3. **If** `w.relink`:
   1. Returns `{ class: "moved", detail: w.relink === w.path ? undefined : `now at ${tilde(w.relink)}` }`.
4. **If** `w.locked !== undefined`:
   1. Returns `{ class: "locked", detail: w.locked || undefined }`.
5. **If** `w.holds`:
   1. Returns `{ class: "holds", detail: tilde(w.holds) }`.
6. **If** `w.nested`:
   1. Returns `{ class: "nested", detail: tilde(w.nested) }`.
7. **If** `w.missing && w.offline`:
   1. Returns `{ class: "offline" }`.
8. **If** `w.missing && w.stranded`:
   1. Returns `{ class: "stranded", detail: `\`git branch <name> ${w.head}\` keeps its ${w.stranded} com…`.
9. **If** `w.missing`:
   1. Returns `{ class: "prunable" }`.
10. **If** `w.dirty`:
   1. Returns `{ class: "dirty" }`.
11. **If** `now - w.lastUsed < HOUR`:
   1. Returns `{ class: "recent" }`.
12. **If** `w.integrated`:
   1. Returns `{ class: "integrated", detail: w.integrated }`.
13. **If** `w.gone`:
   1. Returns `{ class: "gone" }`.
14. **If** `w.longLived`:
   1. Returns `{ class: "active", detail: "long-lived branch" }`.
15. **If** `!w.unpushed && now - w.lastUsed >= idleDays * DAY`:
   1. Returns `{ class: "idle" }`.
16. Returns `{ class: "active" }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L114-L131`, status: explained)</summary>

- Raw return type: `{ class: Class; detail?: string; }`
- Source span: `packages/vibestack/src/worktrees.ts:114-131` (offsets `4770..5966`, hash `3f0c68e16065`)

</details>

### `fate` (function)

- **Inputs:** `w: Worktree`, `idle: boolean`
- **Contract (declared/inferred):** Returns `Fate`

**Execution sequence:**
1. Sets `does` to `CLASSES[w.class].does`.
2. Returns `does === "idle" ? (idle ? "remove" : "keep") : does`.

<details>
<summary>Details & Provenance (`worktrees.ts:L133-L136`, status: explained)</summary>

- Raw return type: `Fate`
- Source span: `packages/vibestack/src/worktrees.ts:133-136` (offsets `5968..6123`, hash `b3b77dbcbfb4`)

</details>

### `run` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `run`: Calls `promisify(execFile)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L138`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/worktrees.ts:138-138` (offsets `6125..6157`, hash `9d8ac623f11f`)

</details>

### `git` (function)

- **Inputs:** `cwd: string`, `args: string[]`, `input?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; out: string; }>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `input !== undefined`:
      1. Stores as `{ exec }`: Awaits `import("./run.ts")`.
      2. Stores as `res`: Awaits `exec("git", args, cwd, { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: …`.
      3. Returns `res.status === 0 && !res.stopped ? { ok: true, out: res.stdout } : { ok: false, out: res.…`.
   2. Stores as `{ stdout }`: Awaits `run("git", args, { cwd, maxBuffer: 1 << 26, env: { ...process.env, GIT_OPTIONAL_LOCKS: …`.
   3. Returns `{ ok: true, out: stdout }`.
   **On failure** (`error (e)`):
      1. Sets `failed` to `e`.
      2. Returns `{ ok: false, out: failed.stderr || failed.stdout || failed.message }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L140-L153`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; out: string; }>`
- Source span: `packages/vibestack/src/worktrees.ts:140-153` (offsets `6159..7012`, hash `8240c4fef3f6`)

</details>

### `GIT_INVENTORY_CONCURRENCY` (value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `GIT_INVENTORY_CONCURRENCY`: Calls `Math.min(8, os.availableParallelism())`.

<details>
<summary>Details & Provenance (`worktrees.ts:L156`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/worktrees.ts:156-156` (offsets `7040..7113`, hash `97c286be7ce7`)

</details>

### `vibestackCacheRoot` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack")`.

<details>
<summary>Details & Provenance (`worktrees.ts:L158-L160`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:158-160` (offsets `7115..7254`, hash `0706700d5c08`)

</details>

### `size` (function)

- **Author intent (jsdoc):** Bytes a directory takes on disk, as `du` counts them; clones and hard links count in full.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `0`.
2. **Runs protected scope** with failure handling:
   1. Stores as `{ stdout }`: Awaits `run("du", ["-sk", "--", dir], { maxBuffer: 1 << 20 })`.
   2. Returns `Number(stdout.split(/\s/)[0]) * 1024 || 0`.
   **On failure** (`error (e)`):
      1. Returns `Number((e as { stdout?: string }).stdout?.split(/\s/)[0]) * 1024 || 0`.

<details>
<summary>Details & Provenance (`worktrees.ts:L163-L171`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/worktrees.ts:163-171` (offsets `7354..7692`, hash `570b24b21e5e`)

</details>

### `free` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `s`: Calls `fs.statfsSync(dir)`.
2. Returns `s.bavail * s.bsize`.

<details>
<summary>Details & Provenance (`worktrees.ts:L173-L176`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/worktrees.ts:173-176` (offsets `7694..7789`, hash `0224d7b67e60`)

</details>

### `real` (function)

- **Inputs:** `p: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.realpathSync(p)`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `path.resolve(p)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L178`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/worktrees.ts:178-178` (offsets `7791..7892`, hash `30d1a51c153b`)

</details>

### `confirmedMissing` (function)

- **Author intent (jsdoc):** A path that is missing for certain: its nearest existing ancestor is a readable, non-empty directory that is not a mount root, so neither an unplugged disk, an unmounted share nor a directory this user cannot enter hides it.
- **Inputs:** `target: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for)** over `let dir = target; ; dir = path.dirname(dir)`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.statSync(dir)`.
      **On failure** (`error (e)`):
         1. **If** `(e as NodeJS.ErrnoException).code === "ENOENT" && path.dirname(dir) !== dir`:
            1. **[Opaque expression]** `continue;` (`worktrees.ts:L191`).
         2. Returns `false`.
   2. **If** `dir === target || MOUNT_ROOTS.includes(dir)`:
      1. Returns `false`.
   3. **Runs protected scope** with failure handling:
      1. Returns `fs.readdirSync(dir).length > 0`.
      **On failure** (`any exception`):
         1. Returns `false`.

<details>
<summary>Details & Provenance (`worktrees.ts:L186-L197`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/worktrees.ts:186-197` (offsets `8205..8634`, hash `65ae3c511124`)

</details>

### `gitdirOf` (function)

- **Author intent (jsdoc):** Where a `.git` file points, resolved as git resolves it.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `line`: Calls `/^gitdir: (.+)$/m.exec(fs.readFileSync(path.join(dir, ".git"), "utf8"))?.[1]?.trim()`.
   2. Returns `line ? path.resolve(dir, line) : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`worktrees.ts:L200-L207`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/worktrees.ts:200-207` (offsets `8700..8958`, hash `d10088218205`)

</details>

### `parseList` (function)

- **Inputs:** `out: string`
- **Contract (declared/inferred):** Returns `Listed[]`

**Execution sequence:**
1. Sets `records` to `[]`.
2. Sets `current` to `undefined`.
3. **Loops (for-of)** over `const line of out.split("\0")`:
   1. **If** `!line`:
      1. Mutates state: current = undefined.
      2. **[Opaque expression]** `continue;` (`worktrees.ts:L215`).
   2. Stores as `[key, ...rest]`: Calls `line.split(" ")`.
   3. Stores as `value`: Calls `rest.join(" ")`.
   4. **If** `key === "worktree"`:
      1. Calls `records.push(current = { path: value, prunable: false, bare: false })`.
      **Otherwise:**
         1. **If** `!current`:
            1. **[Opaque expression]** `continue;` (`worktrees.ts:L219`).
            **Otherwise:**
               1. **If** `key === "HEAD"`:
                  1. Mutates state: current.head = value.
                  **Otherwise:**
                     1. **If** `key === "branch"`:
                        1. Mutates state: current.branch = value.replace(/^refs\/heads\//, "").
                        **Otherwise:**
                           1. **If** `key === "locked"`:
                              1. Mutates state: current.locked = value.
                              **Otherwise:**
                                 1. **If** `key === "prunable"`:
                                    1. Mutates state: current.prunable = true.
                                    **Otherwise:**
                                       1. **If** `key === "bare"`:
                                          1. Mutates state: current.bare = true.
4. Returns `records`.

<details>
<summary>Details & Provenance (`worktrees.ts:L211-L227`, status: explained)</summary>

- Raw return type: `Listed[]`
- Source span: `packages/vibestack/src/worktrees.ts:211-227` (offsets `9078..9811`, hash `b3dff13c071f`)

</details>

### `list` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Listed[]>`

**Execution sequence:**
1. Stores as `listed`: Calls `parseList((await git(cwd, ["worktree", "list", "--porcelain", "-z"])).out)`.
2. **If** `!listed.length`:
   1. **Throws** `new Error(`git lists no worktrees for ${cwd}`)`.
3. Returns `listed`.

<details>
<summary>Details & Provenance (`worktrees.ts:L229-L233`, status: explained)</summary>

- Raw return type: `Promise<Listed[]>`
- Source span: `packages/vibestack/src/worktrees.ts:229-233` (offsets `9813..10054`, hash `720fff99d3a7`)

</details>

### `adminDirs` (function)

- **Author intent (jsdoc):** Each linked worktree's administrative directory, by the worktree's path.
- **Inputs:** `common: string`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Stores as `root`: Calls `path.join(common, "worktrees")`.
2. Sets `found` to `new Map<string, string>()`.
3. **Loops (for-of)** over `const name of fs.existsSync(root) ? fs.readdirSync(root) : []`:
   1. Stores as `admin`: Calls `path.join(root, name)`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: Stores `real(path.dirname(path.resolve(admin, fs.readFileSync(path.…` → `admin` in `found`.
      **On failure** (`any exception`): handles via `undefined`.
4. Returns `found`.

<details>
<summary>Details & Provenance (`worktrees.ts:L236-L244`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/worktrees.ts:236-244` (offsets `10136..10592`, hash `8dc23dfd2965`)

</details>

### `times` (function)

- **Inputs:** `admin: string | undefined`
- **Contract (declared/inferred):** Returns `{ createdAt: any; lastUsed: number; }`

**Execution sequence:**
1. Sets `stat` to `admin && fs.statSync(admin, { throwIfNoEntry: false })`.
2. **If** `!admin || !stat`:
   1. Returns `{ createdAt: 0, lastUsed: Date.now() }`.
3. Stores as `used`: Calls `["HEAD", "index", "logs/HEAD"].map((f) => fs.statSync(path.join(admin, f), { throwIfNoE…`.
4. Returns `{ createdAt: stat.birthtimeMs || stat.ctimeMs, lastUsed: Math.max(...used) }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L246-L251`, status: explained)</summary>

- Raw return type: `{ createdAt: any; lastUsed: number; }`
- Source span: `packages/vibestack/src/worktrees.ts:246-251` (offsets `10594..11004`, hash `19d1467cdd52`)

</details>

### `baseRef` (function)

- **Inputs:** `main: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `origin`: Awaits `git(main, ["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"])`.
2. **If** `origin.ok && origin.out.trim()`:
   1. Returns result of: Calls `origin.out.trim()`.
3. **Loops (for-of)** over `const ref of ["origin/main", "origin/master", "origin/develop"…`:
   1. **If** `(await git(main, ["rev-parse", "--verify", "-q", `${ref}^{commit}`])).ok`:
      1. Returns `ref`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`worktrees.ts:L253-L260`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:253-260` (offsets `11006..11457`, hash `1eb9712e361b`)

</details>

### `mergedHeads` (function)

- **Author intent (jsdoc):** The head commits of pull requests GitHub merged into the base branch, when `gh` can say; nothing offline.
- **Inputs:** `main: string`, `baseBranch: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Set<string>>`

**Execution sequence:**
1. Stores as `url`: Awaits `git(main, ["remote", "get-url", "origin"])`.
2. Stores as `gh`: Calls `onPath("gh")`.
3. **If** `!gh || !url.ok || !url.out.includes("github.com")`:
   1. Returns `new Set()`.
4. **Runs protected scope** with failure handling:
   1. Stores as `{ stdout }`: Awaits `run(gh, ["pr", "list", "--state", "merged", "--base", baseBranch, "--limit", "500", "--…`.
   2. Returns `new Set(stdout.split("\n").filter(Boolean))`.
   **On failure** (`any exception`):
      1. Returns `new Set()`.

<details>
<summary>Details & Provenance (`worktrees.ts:L263-L273`, status: explained)</summary>

- Raw return type: `Promise<Set<string>>`
- Source span: `packages/vibestack/src/worktrees.ts:263-273` (offsets `11572..12143`, hash `e7695b8676be`)

</details>

### `worked` (function)

- **Author intent (jsdoc):** Whether a commit was ever made in this worktree or on its branch, so a fresh checkout of the base never counts as merged work.
- **Inputs:** `main: string`, `worktree: string`, `branch: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `logs`: **Runs concurrently**: `...(fs.existsSync(worktree) ? [git(worktree, ["log", "-g", …`, `...(branch ? [git(main, ["log", "-g", "--format=%gs", `refs…`
2. Returns result of: Calls `logs.some(({ ok, out }) => ok && out.split("\n").some((line) => MADE_HERE.test(line)))`.

<details>
<summary>Details & Provenance (`worktrees.ts:L276-L282`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/worktrees.ts:276-282` (offsets `12279..12719`, hash `4debee25a3f9`)

</details>

### `integration` (function)

- **Inputs:** `main: string`, `head: string`, `base: string`, `baseTree: string`, `getMerged: () => Promise<Set<string>>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Integration | undefined>`

**Execution sequence:**
1. **If** `(await git(main, ["merge-base", "--is-ancestor", head, base])).ok`:
   1. Returns `"ancestor"`.
2. Stores as `cherry`: Awaits `git(main, ["cherry", base, head])`.
3. Stores as `lines`: Calls `cherry.out.split("\n").filter(Boolean)`.
4. **If** `cherry.ok && lines.length && lines.every((line) => line.startsWith("-"))`:
   1. Returns `"cherry"`.
5. Stores as `merge`: Awaits `git(main, ["merge-tree", "--write-tree", base, head])`.
6. **If** `merge.ok && merge.out.split("\n")[0] === baseTree`:
   1. Returns `"tree"`.
7. **If** `(await getMerged()).has(head)`:
   1. Returns `"pr"`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`worktrees.ts:L284-L293`, status: explained)</summary>

- Raw return type: `Promise<Integration | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:284-293` (offsets `12721..13406`, hash `b6c27f4513fa`)

</details>

### `repositoriesUnder` (function)

- **Author intent (jsdoc):** The git repositories in or under `dir`, its symbolic links not followed.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Stores as `entries`: Awaits `fs.promises.readdir(dir, { withFileTypes: true }).catch(() => [])`.
2. Stores as `below`: **Runs concurrently**: `entries.filter((e) => e.isDirectory() && e.name !== ".git")…`
3. Returns `[...(entries.some((e) => e.name === ".git") ? [dir] : []), ...below.flat()]`.

<details>
<summary>Details & Provenance (`worktrees.ts:L296-L300`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/worktrees.ts:296-300` (offsets `13488..13883`, hash `b7a1052b9634`)

</details>

### `holdsWork` (function)

- **Author intent (jsdoc):** Whether a repository holds work found nowhere else: changes, a stash, or a commit no remote holds that nothing records as received (a clone, a fast-forward or rebase onto a fetched commit, the last fetch, a shallow boundary), so a pinned checkout of someone's commit holds none and a commit whose reflog is gone still counts; one git cannot read counts.
- **Inputs:** `repo: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `[status, stashes, reflog, records]`: **Runs concurrently**: `git(repo, ["status", "--porcelain", "--untracked-files=norm…`, `git(repo, ["stash", "list"])`, `git(repo, ["log", "-g", "--format=%H %gs", "--all"])`, `git(repo, ["rev-parse", "--git-path", "FETCH_HEAD", "--git-…`
2. **If** `!status.ok || !stashes.ok || !reflog.ok || !records.ok || status.out.trim() !==…`:
   1. Returns `true`.
3. Stores as `entries`: Calls `reflog.out.split("\n").filter(Boolean).map((line) => ({ commit: line.slice(0, line.inde…`.
4. Sets `made` to `new Set(entries.filter(({ subject }) => MADE_IN_NESTED.test(subject) && !RECEIVED.t…`.
5. Stores as `recorded`: **Runs concurrently**: `records.out.split("\n").filter(Boolean).map((file) => fs.pr…`
6. Sets `received` to `new Set([...entries.filter(({ subject }) => RECEIVED.test(subject)).map(({ commit }…`.
7. Sets `receivedList` to `[...received]`.
8. Sets `unaccounted` to `receivedList.length > 500 ? await git(repo, ["rev-list", "--max-count=1", "--ignore…`.
9. Returns `!unaccounted.ok || unaccounted.out.trim() !== ""`.

<details>
<summary>Details & Provenance (`worktrees.ts:L303-L320`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/worktrees.ts:303-320` (offsets `14246..15873`, hash `ab05beb84e6c`)

</details>

### `nestedWork` (function)

- **Author intent (jsdoc):** The first git repository among a worktree's ignored files that holds work found nowhere else, which removing the worktree would delete.
- **Inputs:** `worktree: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `ignored`: Awaits `git(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory"…`.
2. Sets `dirs` to `ignored.ok ? ignored.out.split("\0").filter((entry) => entry.endsWith("/")).map((en…`.
3. Stores as `repos`: Calls `(await Promise.all(dirs.map(repositoriesUnder))).flat()`.
4. Returns result of: Calls `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENT…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L323-L328`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:323-328` (offsets `16018..16557`, hash `04a2c438e35f`)

</details>

### `orphanWork` (function)

- **Author intent (jsdoc):** The first repository in an orphan holding work found nowhere else; a checkout of a repository that is gone, as the orphan's own are, holds none.
- **Inputs:** `orphan: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `repos`: Calls `(await repositoriesUnder(orphan)).filter((repo) => { const gitdir = gitdirOf(repo); ret…`.
2. Returns result of: Calls `(await pool(repos, async (repo) => await holdsWork(repo) ? repo : undefined, GIT_INVENT…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L331-L337`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:331-337` (offsets `16711..17087`, hash `8d33e2c34196`)

</details>

### `repository` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Place>`

**Execution sequence:**
1. Stores as `both`: Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--show-toplevel"])`.
2. Sets `commonOut` to `undefined`.
3. Sets `current` to `undefined`.
4. **If** `both.ok`:
   1. Stores as `lines`: Calls `both.out.trim().split("\n")`.
   2. Mutates state: commonOut = lines[0]?.trim() ?? "".
   3. Mutates state: current = lines[1]?.trim() ? real(lines[1].trim()) : undefined.
   **Otherwise:**
      1. Stores as `common`: Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])`.
      2. **If** `!common.ok`:
         1. **Throws** `new Error(`${cwd} is not inside a git repository`)`.
      3. Mutates state: commonOut = common.out.trim().
5. Returns `{ main: (await list(cwd))[0].path, common: commonOut, current }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L342-L356`, status: explained)</summary>

- Raw return type: `Promise<Place>`
- Source span: `packages/vibestack/src/worktrees.ts:342-356` (offsets `17201..17900`, hash `7844aad3706f`)

</details>

### `agentRoots` (function)

- **Author intent (jsdoc):** Where agents keep worktrees: this machine's agent homes, and this repository's own places.
- **Inputs:** `main: string`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns `[ path.join(os.homedir(), ".codex", "worktrees"), path.join(os.homedir(), ".gemini", "ant…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L362-L369`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/worktrees.ts:362-369` (offsets `18204..18568`, hash `c4cf1b2a7984`)

</details>

### `within` (function)

- **Inputs:** `parent: string`, `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `relative`: Calls `path.relative(parent, dir)`.
2. Returns `relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L371-L374`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/worktrees.ts:371-374` (offsets `18570..18755`, hash `44b9c5cfd200`)

</details>

### `repositoryOf` (function)

- **Author intent (jsdoc):** The repository a `.git` file names: a linked worktree's administrative directory sits in its `worktrees/`.
- **Inputs:** `gitdir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `path.basename(path.dirname(gitdir)) === "worktrees" ? path.dirname(path.dirname(gitdir)) …`.

<details>
<summary>Details & Provenance (`worktrees.ts:L377`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/worktrees.ts:377-377` (offsets `18871..19010`, hash `7e3d575e1d0c`)

</details>

### `agentLinks` (function)

- **Author intent (jsdoc):** Every checkout one level or two under the agent roots; symlinks and directories holding non-git siblings are never wiped as a whole.
- **Inputs:** `main: string`
- **Contract (declared/inferred):** Returns `Link[]`

**Execution sequence:**
1. Sets `links` to `[]`.
2. **Loops (for-of)** over `const root of agentRoots(main)`:
   1. Sets `names` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: names = fs.readdirSync(root).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`worktrees.ts:L384`).
   3. **Loops (for-of)** over `const name of names`:
      1. Stores as `top`: Calls `path.join(root, name)`.
      2. Stores as `topStat`: Calls `fs.lstatSync(top, { throwIfNoEntry: false })`.
      3. **If** `!topStat || !topStat.isDirectory() || topStat.isSymbolicLink()`:
         1. **[Opaque expression]** `continue;` (`worktrees.ts:L388`).
      4. **Runs protected scope** with failure handling:
         1. Stores as `topDotGit`: Calls `fs.lstatSync(path.join(top, ".git"), { throwIfNoEntry: false })`.
         2. **If** `topDotGit?.isDirectory()`:
            1. Calls `links.push({ top, dir: top })`.
            2. **[Opaque expression]** `continue;` (`worktrees.ts:L393`).
         3. **If** `topDotGit?.isFile()`:
            1. Calls `links.push({ top, dir: top, gitdir: gitdirOf(top) })`.
            2. **[Opaque expression]** `continue;` (`worktrees.ts:L397`).
         4. Stores as `entries`: Calls `fs.readdirSync(top, { withFileTypes: true })`.
         5. Sets `topHasOther` to `false`.
         6. Sets `childLinks` to `[]`.
         7. **Loops (for-of)** over `const entry of entries`:
            1. **If** `entry.name === ".DS_Store"`:
               1. **[Opaque expression]** `continue;` (`worktrees.ts:L403`).
            2. **If** `!entry.isDirectory() || entry.isSymbolicLink()`:
               1. Mutates state: topHasOther = true.
               2. **[Opaque expression]** `continue;` (`worktrees.ts:L406`).
            3. Stores as `dir`: Calls `path.join(top, entry.name)`.
            4. Stores as `dotgit`: Calls `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`.
            5. **If** `dotgit?.isDirectory()`:
               1. Calls `childLinks.push({ top, dir })`.
               **Otherwise:**
                  1. **If** `dotgit?.isFile()`:
                     1. Calls `childLinks.push({ top, dir, gitdir: gitdirOf(dir) })`.
                     **Otherwise:**
                        1. Mutates state: topHasOther = true.
         8. **Loops (for-of)** over `const link of childLinks`:
            1. Calls `links.push(topHasOther ? { ...link, topHasOther: true } : link)`.
         **On failure** (`any exception`):
            1. Calls `links.push({ top, dir: top })`.
3. Returns `links`.

<details>
<summary>Details & Provenance (`worktrees.ts:L380-L423`, status: explained)</summary>

- Raw return type: `Link[]`
- Source span: `packages/vibestack/src/worktrees.ts:380-423` (offsets `19152..20843`, hash `eb0ed1d782b7`)

</details>

### `movedTo` (function)

- **Author intent (jsdoc):** Where a worktree git lists at a missing path went when its repository moved with it: a checkout under an agent root whose `.git` names this worktree's administrative directory under the old repository, at the same place relative to it.
- **Inputs:** `listedPath: string`, `admin: string | undefined`, `main: string`, `links: Link[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!admin`:
   1. Returns `undefined`.
2. Stores as `id`: Calls `path.basename(admin)`.
3. Returns `links.find(({ dir, gitdir }) => { if (!gitdir || path.basename(gitdir) !== id || path.bas…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L429-L437`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/worktrees.ts:429-437` (offsets `21095..21621`, hash `5af649febe37`)

</details>

### `inventory` (function)

- **Author intent (jsdoc):** Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.
- **Inputs:** `cwd: string`, `options: { network: boolean; idleDays: number; sized: (w…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Repo>`

**Execution sequence:**
1. Stores as `place`: Awaits `repository(cwd)`.
2. Sets `{ main, current }` to `place`.
3. Stores as `{ registry, listed, admins }`: Awaits `reconcile(place)`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*
4. Stores as `base`: Awaits `baseRef(main)`.
5. Stores as `baseBranch`: Calls `base?.replace(/^[^/]+\//, "")`.
6. Stores as `[gone, baseTree]`: **Runs concurrently**: `git(main, ["for-each-ref", "--format=%(refname:short)%00%(u…`, `base ? git(main, ["rev-parse", `${base}^{tree}`]).then(({ o…`
7. Sets `mergedPromise` to `undefined`.
8. Sets `getMerged` to `() => { if (!options.network || !baseBranch) return Promise.resolve(new Set<string>…`.
9. Stores as `now`: Calls `Date.now()`.
10. Stores as `realPaths`: Calls `listed.map((w) => real(w.path))`.
11. Stores as `missingFlags`: Calls `listed.map((w) => w.path !== main && (w.prunable || !fs.existsSync(w.path)))`.
12. Sets `links` to `options.orphans || missingFlags.some(Boolean) ? agentLinks(main) : []`.
13. Stores as `present`: Calls `listed.flatMap((_, idx) => missingFlags[idx] || !fs.existsSync(listed[idx].path) ? [] :…`.
14. Stores as `unsizedWorktrees`: Awaits `pool(listed.map((w, idx) => ({ w, realPath: realPaths[idx], missing: missingFlags[idx] …`.
15. Stores as `worktrees`: Awaits `pool(unsizedWorktrees, async (worktree): Promise<Worktree> => options.sized(worktree) &…`.
16. Sets `orphans` to `[]`.
17. **If** `options.orphans && links.length`:
   1. Sets `claimed` to `new Set([...realPaths, ...worktrees.flatMap((w) => w.relink ? [real(w.relink)] : []…`.
   2. Sets `isOrphanLink` to `({ dir, gitdir }: Link) => gitdir !== undefined && confirmedMissing(repositoryOf(gi…`.
   3. Stores as `tops`: Calls `[...new Set(links.map((link) => link.top))].filter((top) => !within(main, top))`.
   4. Sets `gone` to `[]`.
   5. **Loops (for-of)** over `const top of tops`:
      1. Stores as `ofTop`: Calls `links.filter((link) => link.top === top)`.
      2. **If** `!ofTop.some((link) => link.topHasOther) && ofTop.every(isOrphanLink)`:
         1. Calls `gone.push(top)`.
         **Otherwise:**
            1. **Loops (for-of)** over `const link of ofTop`:
               1. **If** `link.dir !== top && isOrphanLink(link)`:
                  1. Calls `gone.push(link.dir)`.
   6. Mutates state: orphans = await pool(gone, async (target) => ({ path: target, nested:….
18. Returns `{ main, base, worktrees, orphans }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L440-L512`, status: explained)</summary>

- Raw return type: `Promise<Repo>`
- Source span: `packages/vibestack/src/worktrees.ts:440-512` (offsets `21766..26753`, hash `ffc58654737e`)

</details>

### `agentOfPath` (function)

- **Inputs:** `worktree: string`
- **Contract (declared/inferred):** Returns `"unknown" | "claude" | "codex" | "cursor" | "gemini" | "droid" | "muse" | "grok" | "human"`

**Execution sequence:**
1. Stores as `home`: Calls `os.homedir()`.
2. **Loops (for-of)** over `const [dir, agent] of [[".codex", "codex"], [".gemini", "gemini"], [".g…`:
   1. **If** `worktree.startsWith(path.join(home, dir) + path.sep)`:
      1. Returns `agent`.
3. **Loops (for-of)** over `const [agent, dir] of Object.entries(IN_REPO_WORKTREES)`:
   1. **If** `worktree.includes(`${path.sep}${path.join(dir)}${path.sep}`) && isAgent(agent)`:
      1. Returns `agent`.
4. Returns `"unknown"`.

<details>
<summary>Details & Provenance (`worktrees.ts:L514-L523`, status: explained)</summary>

- Raw return type: `"unknown" | "claude" | "codex" | "cursor" | "gemini" | "droid" | "muse" | "grok" | "human"`
- Source span: `packages/vibestack/src/worktrees.ts:514-523` (offsets `26755..27233`, hash `96ed460ee2c2`)

</details>

### `madeIn` (function)

- **Inputs:** `agent: Agent`, `session: string | undefined`
- **Contract (declared/inferred):** Returns `{ agent: Agent; session?: string; }`

**Execution sequence:**
1. Returns `{ agent, ...(session ? { session } : {}) }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L525`, status: explained)</summary>

- Raw return type: `{ agent: Agent; session?: string; }`
- Source span: `packages/vibestack/src/worktrees.ts:525-525` (offsets `27235..27362`, hash `b2a3000b7267`)

</details>

### `agentOfEnvironment` (function)

- **Author intent (jsdoc):** The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.
- **Inputs:** `env: any`
- **Contract (declared/inferred):** Returns `{ agent: Agent; session?: string; } | undefined`

**Execution sequence:**
1. Stores as `named`: Calls `(env.AI_AGENT ?? "").toLowerCase()`.
2. **If** `env.GROK_SESSION_ID || named.includes("grok")`:
   1. Returns result of: Calls `madeIn("grok", env.GROK_SESSION_ID)`.
3. **If** `env.CLAUDECODE || named.includes("claude")`:
   1. Returns result of: Calls `madeIn("claude", env.CLAUDE_CODE_SESSION_ID)`.
4. **If** `env.CURSOR_PROJECT_DIR || named.includes("cursor")`:
   1. Returns result of: Calls `madeIn("cursor", undefined)`.
5. **If** `env.FACTORY_PROJECT_DIR || env.DROID_PROJECT_DIR || named.includes("droid")`:
   1. Returns result of: Calls `madeIn("droid", undefined)`.
6. **If** `Object.keys(env).some((name) => name.startsWith("CODEX_") && name !== "CODEX_HO…`:
   1. Returns result of: Calls `madeIn("codex", env.CODEX_THREAD_ID)`.
7. **If** `env.GEMINI_CLI || named.includes("gemini")`:
   1. Returns result of: Calls `madeIn("gemini", env.GEMINI_SESSION_ID)`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`worktrees.ts:L528-L537`, status: explained)</summary>

- Raw return type: `{ agent: Agent; session?: string; } | undefined`
- Source span: `packages/vibestack/src/worktrees.ts:528-537` (offsets `27493..28320`, hash `e7e0f511f97f`)

</details>

### `madeBy` (function)

- **Author intent (jsdoc):** Who made the worktree at `where`: the environment says, else the directory it is in, else a person at a terminal.
- **Inputs:** `where: string`, `terminal: boolean`
- **Contract (declared/inferred):** Returns `{ agent: Agent; session?: string; }`

**Execution sequence:**
1. Stores as `byPath`: Calls `agentOfPath(where)`.
2. Returns `agentOfEnvironment() ?? { agent: byPath !== "unknown" ? byPath : terminal ? "human" : "un…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L540-L543`, status: explained)</summary>

- Raw return type: `{ agent: Agent; session?: string; }`
- Source span: `packages/vibestack/src/worktrees.ts:540-543` (offsets `28443..28661`, hash `e427a5d0c23b`)

</details>

### `parseRegistry` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Registry`

**Execution sequence:**
1. **If** `!fs.existsSync(file)`:
   1. Returns `{ version: 1, worktrees: {} }`.
2. Sets `raw` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: raw = JSON.parse(fs.readFileSync(file, "utf8")).
   **On failure** (`error (e)`):
      1. **Throws** `new Error(`${file}: ${(e as Error).message}; fix or delete it, and \`${vibestac…`.
4. **If** `!isRecord(raw) || raw.version !== 1 || !isRecord(raw.worktrees)`:
   1. **Throws** `new Error(`${file}: expected {"version":1,"worktrees":{…}}`)`.
5. Sets `worktrees` to `{}`.
6. **Loops (for-of)** over `const [where, value] of Object.entries(raw.worktrees)`:
   1. **If** `!isRecord(value) || typeof value.createdAt !== "string" || !isRecord(value.crea…`:
      1. **Throws** `new Error(`${file}: the entry for ${where} needs createdAt and createdBy`)`.
   2. Sets `text` to `(v: unknown) => (typeof v === "string" && v ? v : undefined)`.
   3. Sets `agent` to `value.createdBy.agent`.
   4. Mutates state: worktrees[where] = { ...(text(value.branch) ? { branch: text(value.branch) } :….
7. Returns `{ version: 1, worktrees }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L545-L567`, status: explained)</summary>

- Raw return type: `Registry`
- Source span: `packages/vibestack/src/worktrees.ts:545-567` (offsets `28663..30057`, hash `989bb29d5bd2`)

</details>

### `ensureIgnored` (function)

- **Author intent (jsdoc):** Make git ignore the registry and `.worktrees/` in this clone when the project does not already.
- **Inputs:** `{ main, common }: Place`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `missing` to `[]`.
2. **Loops (for-of)** over `const [probe, line] of [[REGISTRY, `/${REGISTRY}*`], [`${WORKTREE_DIR}/p…`:
   1. **If** `!(await git(main, ["check-ignore", "-q", "--no-index", probe])).ok`:
      1. Calls `missing.push(line)`.
3. **If** `!missing.length`:
   1. Returns `void`.
4. Calls `fs.mkdirSync(path.join(common, "info"), { recursive: true })`.
5. Calls `fs.appendFileSync(path.join(common, "info", "exclude"), `\n${missing.join("\n")}\n`)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L570-L578`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/worktrees.ts:570-578` (offsets `30162..30635`, hash `fb5b9ab91305`)

</details>

### `reconcile` (function)

- **Author intent (jsdoc):** Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.
- **Inputs:** `place: Place`, `change: (registry: Registry, listed: Listed[], adopted:…`, `waits: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ registry: Registry; listed: Listed[]; admins: Map<string, string>; }>`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(place.main, REGISTRY)`.
2. Stores as `lock`: Calls `path.join(place.common, "vibestack-worktrees.lock")`.
3. Stores as `release`: Calls `tryLock(lock)`.
4. Sets `deadline` to `Date.now() + waits * 25`.
5. Sets `backoff` to `25`.
6. **Loops (while)** over `typeof release === "number" && Date.now() < deadline`:
   1. Stores as `jitter`: Calls `Math.round(backoff * (0.75 + Math.random() * 0.5))`.
   2. **[Opaque expression]** `new Promise((resolve) => setTimeout(resolve, Math.min(jitter, Math.max(1, deadline …` (`worktrees.ts:L593`).
   3. Mutates state: backoff = Math.min(200, backoff * 2).
   4. Mutates state: release = tryLock(lock).
7. **If** `typeof release === "number"`:
   1. **Throws** `new Error(`process ${release} holds ${lock}; if it is not running, delete the l…`.
8. **Ensures cleanup afterwards** around:
   1. Stores as `registry`: Calls `parseRegistry(file)`.
   2. Stores as `before`: Calls `JSON.stringify(registry)`.
   3. Stores as `listed`: Awaits `list(place.main)`.
   4. Stores as `admins`: Calls `adminDirs(place.common)`. *(callee intent: Each linked worktree's administrative directory, by the worktree's path.)*
   5. Stores as `linked`: Calls `listed.filter((w) => w.path !== place.main && !w.bare)`.
   6. Sets `adopted` to `new Set(linked.map((w) => w.path).filter((where) => !registry.worktrees[where]))`.
   7. **Loops (for-of)** over `const w of linked`:
      1. Mutates state: registry.worktrees[w.path] ??= { ...(w.branch ? { branch: w.branch } : {}), createdAt: new….
   8. Calls `change(registry, listed, adopted)`.
   9. Sets `known` to `new Set(linked.map((w) => w.path))`.
   10. **Loops (for-of)** over `const where of Object.keys(registry.worktrees)`:
      1. **If** `!known.has(where)`:
         1. **[Opaque expression]** `delete registry.worktrees[where]` (`worktrees.ts:L614`).
   11. Sets `sorted` to `{ version: 1, worktrees: Object.fromEntries(Object.entries(registry.worktrees).sort…`.
   12. **If** `JSON.stringify(sorted) !== before`:
      1. Awaits `ensureIgnored(place)`. *(callee intent: Make git ignore the registry and `.worktrees/` in this clone when the project does not already.)*
      2. Calls `writeWhole(file, JSON.stringify(sorted, null, 2) + "\n")`.
   13. Returns `{ registry: sorted, listed, admins }`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`worktrees.ts:L585-L624`, status: explained)</summary>

- Raw return type: `Promise<{ registry: Registry; listed: Listed[]; admins: Map<string, string>; }>`
- Source span: `packages/vibestack/src/worktrees.ts:585-624` (offsets `30984..33111`, hash `f0bc3e101a1c`)

</details>

### `staleVibestackCache` (function)

- **Inputs:** `staleDays: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CacheCleanupItem[]>`

**Execution sequence:**
1. Stores as `root`: Calls `vibestackCacheRoot()`.
2. **If** `!fs.existsSync(root)`:
   1. Returns `[]`.
3. Sets `cutoff` to `Date.now() - staleDays * DAY`.
4. Sets `candidates` to `[]`.
5. **Loops (for-of)** over `const entry of fs.readdirSync(root, { withFileTypes: true })`:
   1. Stores as `full`: Calls `path.join(root, entry.name)`.
   2. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
   3. **If** `!stat`:
      1. **[Opaque expression]** `continue;` (`worktrees.ts:L639`).
   4. **If** `(entry.isDirectory() && entry.name.startsWith("e2e-")) || (entry.isFile() && /^…`:
      1. **If** `stat.mtimeMs < cutoff`:
         1. Calls `candidates.push({ label: entry.name, path: full, reason: `stale >${staleDays}d` })`.
6. Stores as `programsParent`: Calls `path.join(root, "programs")`.
7. **If** `fs.existsSync(programsParent)`:
   1. Sets `scanProgramsDir` to `(dir: string, labelPrefix: string) => { for (const entry of fs.readdirSync(dir, { w…`.
   2. Calls `scanProgramsDir(programsParent, "programs")`.
8. Returns result of: Calls `pool(candidates, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCUR…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L631-L664`, status: explained)</summary>

- Raw return type: `Promise<CacheCleanupItem[]>`
- Source span: `packages/vibestack/src/worktrees.ts:631-664` (offsets `33443..35177`, hash `9a78d401cd54`)

</details>

### `machine` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<MachineItem[]>`

**Execution sequence:**
1. Stores as `home`: Calls `os.homedir()`.
2. Stores as `vsCache`: Calls `vibestackCacheRoot()`.
3. Stores as `pnpm`: Calls `onPath("pnpm")`.
4. Sets `store` to `pnpm ? await run(pnpm, ["store", "path"], { cwd: home, timeout: 30_000 }).then(({ s…`.
5. Stores as `items`: Calls `[ { label: "Vibestack cache", path: vsCache, free: `${vibestackCommand("clean --machine…`.
6. Returns result of: Calls `pool(items, async (item) => ({ ...item, bytes: await size(item.path) }), DU_CONCURRENCY)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L666-L685`, status: explained)</summary>

- Raw return type: `Promise<MachineItem[]>`
- Source span: `packages/vibestack/src/worktrees.ts:666-685` (offsets `35179..37143`, hash `0d51ac0efeab`)

</details>

### `staleWorktrees` (exported function)

- **Author intent (jsdoc):** The stale worktrees `vibestack doctor` mentions: what `vibestack clean` removes by default, offline, sizing only those.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ count: number; bytes: number; } | undefined>`

**Execution sequence:**
1. **If** `!(await git(cwd, ["rev-parse", "--git-dir"])).ok`:
   1. Returns `undefined`.
2. Stores as `stale`: Calls `(await inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => fate(w, fals…`.
3. Returns `{ count: stale.length, bytes: stale.reduce((sum, w) => sum + (w.bytes ?? 0), 0) }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L688-L692`, status: explained)</summary>

- Raw return type: `Promise<{ count: number; bytes: number; } | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:688-692` (offsets `37272..37723`, hash `3b1b3df7a80e`)

</details>

### `formatBytes` (exported function)

- **Inputs:** `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `units` to `["B", "KB", "MB", "GB", "TB"]`.
2. Sets `i` to `0`.
3. Sets `n` to `bytes`.
4. **Loops (while)** over `n >= 1024 && i < units.length - 1`:
   1. Mutates state: n /= 1024.
   2. Mutates state: Increments `i`.
5. Returns ``${i ? n.toFixed(1) : n} ${units[i]}``.

<details>
<summary>Details & Provenance (`worktrees.ts:L694-L700`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:694-700` (offsets `37725..37968`, hash `fcea0a9facb8`)

</details>

### `tilde` (function)

- **Inputs:** `p: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `p.startsWith(os.homedir() + path.sep) ? `~${p.slice(os.homedir().length)}` : p`.

<details>
<summary>Details & Provenance (`worktrees.ts:L702`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:702-702` (offsets `37970..38078`, hash `1faf9658a0ea`)

</details>

### `age` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `ms < DAY ? `${Math.floor(ms / HOUR)}h` : `${Math.floor(ms / DAY)}d``.

<details>
<summary>Details & Provenance (`worktrees.ts:L703`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:703-703` (offsets `38079..38175`, hash `29a161aa9112`)

</details>

### `row` (function)

- **Inputs:** `w: Worktree`
- **Contract (declared/inferred):** Returns `{ createdAt: string | undefined; lastUsed: string | undefined; bytes: number | undefined; purpose: string | undefined; agent: "unknown" | "claude" | "codex" | "cursor" | "gemini" …`

**Execution sequence:**
1. Returns `{ path: w.path, branch: w.branch, head: w.head, class: w.class, ...(w.detail ? { detail: …`.

<details>
<summary>Details & Provenance (`worktrees.ts:L705-L720`, status: explained)</summary>

- Raw return type: `{ createdAt: string | undefined; lastUsed: string | undefined; bytes: number | undefined; purpose: string | undefined; agent: "unknown" | "claude" | "codex" | "cursor" | "gemini" …`
- Source span: `packages/vibestack/src/worktrees.ts:705-720` (offsets `38177..38676`, hash `5b8e98dcb9c8`)

</details>

### `table` (function)

- **Inputs:** `rows: string[][]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `widths`: Calls `rows.reduce<number[]>((w, r) => r.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), […`.
2. Returns result of: Calls `rows.map((r) => r.map((cell, i) => i === r.length - 1 ? cell : cell.padEnd(widths[i])).…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L722-L725`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:722-725` (offsets `38678..38960`, hash `22c8afe2e50d`)

</details>

### `worktreeRow` (function)

- **Inputs:** `w: Worktree`, `now: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ w.class, w.createdAt ? age(now - w.createdAt) : "-", w.main || w.missing ? "-" : age(no…`.

<details>
<summary>Details & Provenance (`worktrees.ts:L729-L737`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/worktrees.ts:729-737` (offsets `39047..39495`, hash `ff5ad124d462`)

</details>

### `worktreeTable` (function)

- **Inputs:** `worktrees: Worktree[]`, `now: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `table([WORKTREE_HEADER, ...worktrees.map((w) => worktreeRow(w, now))])`.

<details>
<summary>Details & Provenance (`worktrees.ts:L739`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:739-739` (offsets `39497..39630`, hash `91b2e7661dbf`)

</details>

### `readFlags` (function)

- **Inputs:** `args: string[]`, `known: Record<string, "flag" | "value">`
- **Contract (declared/inferred):** Returns `{ flags: Record<string, string | true>; rest: string[]; }`

**Execution sequence:**
1. Sets `flags` to `{}`.
2. Sets `rest` to `[]`.
3. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Stores as `[name, inline]`: Calls `args[i].split(/=(.*)/s, 2)`.
   2. **If** `!Object.hasOwn(known, name)`:
      1. **If** `name.startsWith("--")`:
         1. **Throws** `new Error(`unknown option ${name}`)`.
      2. Calls `rest.push(args[i])`.
      **Otherwise:**
         1. **If** `known[name] === "flag"`:
            1. Mutates state: flags[name] = true.
            **Otherwise:**
               1. Sets `value` to `inline ?? args[++i]`.
               2. **If** `value === undefined`:
                  1. **Throws** `new Error(`${name} needs a value`)`.
               3. Mutates state: flags[name] = value.
4. Returns `{ flags, rest }`.

<details>
<summary>Details & Provenance (`worktrees.ts:L741-L757`, status: explained)</summary>

- Raw return type: `{ flags: Record<string, string | true>; rest: string[]; }`
- Source span: `packages/vibestack/src/worktrees.ts:741-757` (offsets `39632..40334`, hash `296fb87a36c1`)

</details>

### `linkedWorktree` (function)

- **Author intent (jsdoc):** The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ place: Place; gitDir: string; where: (listed: Listed[]) => Listed | undefined; } | undefined>`

**Execution sequence:**
1. Stores as `dirs`: Awaits `git(cwd, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-common-di…`.
2. Stores as `[gitDir, common]`: Calls `dirs.out.trim().split("\n")`.
3. **If** `!dirs.ok || gitDir === common`:
   1. Returns `undefined`.
4. Stores as `place`: Awaits `repository(cwd)`.
5. **Implements service methods:**
   **Method** `where(listed)`:
      1. Returns result of: Calls `listed.find((w) => w.path !== place.main && real(w.path) === place.current)`.

<details>
<summary>Details & Provenance (`worktrees.ts:L773-L779`, status: explained)</summary>

- Raw return type: `Promise<{ place: Place; gitDir: string; where: (listed: Listed[]) => Listed | undefined; } | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:773-779` (offsets `41379..41917`, hash `3c5df6152aa2`)

</details>

### `postCheckout` (function)

- **Author intent (jsdoc):** `post-checkout <old> <new> <flag> [--tty]`: register a worktree `git worktree add` just made, with who made it. It is the first word on a new worktree, so its entry replaces one adopted just now and whatever a worktree that was at the path before this one's git directory was made left. Git sends the same all-zero `<old>` on a checkout out of an unborn branch, so an entry made since stays as it is; `worktrees add` writes its own entry after.
- **Inputs:** `cwd: string`, `[old = "", , flag, ...rest]: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `linked` to `/^0+$/.test(old) && flag === "1" ? await linkedWorktree(cwd) : undefined`.
2. **If** `!linked`:
   1. Returns `void`.
3. Sets `terminal` to `rest.includes("--tty") || process.stderr.isTTY`.
4. Stores as `gitDirStat`: Calls `fs.statSync(linked.gitDir)`.
5. Stores as `born`: Calls `Math.floor(gitDirStat.birthtimeMs || gitDirStat.ctimeMs)`.
6. Awaits `reconcile(linked.place, (registry, listed, adopted) => { const made = linked.where(list…`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*

<details>
<summary>Details & Provenance (`worktrees.ts:L787-L798`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/worktrees.ts:787-798` (offsets `42384..43172`, hash `ebb0b9f7b663`)

</details>

### `hookInput` (function)

- **Author intent (jsdoc):** What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. **If** `process.stdin.isTTY`:
   1. Returns `{}`.
2. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(0, "utf8"))`.
   2. Returns `isRecord(parsed) ? parsed : {}`.
   **On failure** (`any exception`):
      1. Returns `{}`.

<details>
<summary>Details & Provenance (`worktrees.ts:L801-L809`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/vibestack/src/worktrees.ts:801-809` (offsets `43325..43562`, hash `16f0144e70a1`)

</details>

### `sessionStart` (function)

- **Author intent (jsdoc):** `session-start --host <host>`: record the session an agent starts in a linked worktree, and ask it for the worktree's purpose when none is recorded. Grok Build runs both Claude Code's and Cursor's project hooks and reads no SessionStart output, so only Cursor's, whose file is committed, records its session, and neither asks.
- **Inputs:** `host: AgentHost`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `environment`: Calls `agentOfEnvironment()`. *(callee intent: The agent running this command, as its environment says; Grok first, since it also runs Claude Code's and Cursor's hooks.)*
2. Sets `grok` to `environment?.agent === "grok"`.
3. **If** `grok && host !== "cursor"`:
   1. Returns `undefined`.
4. Stores as `input`: Calls `hookInput()`. *(callee intent: What the agent host sends a hook on stdin; nothing when it sends no JSON object, as the environment and the working directory still say enough.)*
5. Sets `first` to `(...values: unknown[]) => values.map((v) => Array.isArray(v) ? v[0] : v).find((v): …`.
6. Sets `cwd` to `first(input.cwd, input.workspacePaths, input.workspace_roots) ?? process.cwd()`.
7. Sets `agent` to `grok ? "grok" : HOSTS[host].agent`.
8. Sets `session` to `(grok ? environment.session : undefined) ?? first(input.session_id, input.sessionId…`.
9. Sets `notes` to `grok ? undefined : notesLineAbove(cwd)`.
10. Stores as `linked`: Awaits `linkedWorktree(cwd)`. *(callee intent: The linked worktree of a repository that `cwd` is in, with its own git directory, or nothing in a main worktree, a clone or outside git.)*
11. **If** `!linked`:
   1. Returns `notes`.
12. Sets `missing` to `undefined`.
13. Awaits `reconcile(linked.place, (registry, listed) => { const here = linked.where(listed); cons…`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*
14. Sets `purpose` to `!grok && missing ? `This worktree, ${missing.path} on ${missing.branch ? `branch ${…`.
15. Returns `[purpose, notes].filter((said) => said !== undefined).join("\n\n") || undefined`.

<details>
<summary>Details & Provenance (`worktrees.ts:L816-L839`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/worktrees.ts:816-839` (offsets `43908..45583`, hash `0de5bc28e6f3`)

</details>

### `hookCommand` (exported function)

- **Author intent (jsdoc):** `vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command.
- **Inputs:** `cwd: string`, `[sub, ...rest]: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. **If** `sub === "post-checkout"`:
   1. Awaits `postCheckout(cwd, rest).catch(() => undefined)`.
   2. Returns `0`.
2. **If** `sub === "session-start"`:
   1. Stores as `host`: Calls `AGENT_HOSTS.find((name) => rest.join(" ") === `--host ${name}`)`.
   2. **If** `!host`:
      1. **Throws** `new Error(`usage: vibestack worktrees hook session-start --host <${AGENT_HOSTS.…`.
   3. Calls `process.stdout.write(HOSTS[host].say(await sessionStart(host).catch(() => undefined)))`.
   4. Returns `0`.
3. **If** `sub === "uninstall" && !rest.length`:
   1. Stores as `removed`: Calls `unlinkWorktreeHook(cwd, (message) => console.warn(`note: ${message}`))`.
   2. Calls `console.log(removed.length ? `removed: ${removed.join(", ")}` : "no worktree hook to re…`.
   3. Returns `0`.
4. **Throws** `new Error("usage: vibestack worktrees hook uninstall")`.

<details>
<summary>Details & Provenance (`worktrees.ts:L842-L859`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/worktrees.ts:842-859` (offsets `45776..46636`, hash `97037aaa065b`)

</details>

### `worktreesCommand` (exported function)

- **Author intent (jsdoc):** `vibestack worktrees [--json]`, `vibestack worktrees add <name> --purpose <text> [--base <ref>]`, `vibestack worktrees note <path> <purpose>` and `vibestack worktrees hook …`.
- **Inputs:** `cwd: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `[sub, ...rest]` to `args`.
2. **If** `sub === "hook"`:
   1. Returns result of: Calls `hookCommand(cwd, rest)`. *(callee intent: `vibestack worktrees hook <post-checkout|session-start|uninstall>`: what git's and the agents' hooks run, through the launcher `vibestack link` writes. A hook never fails its command.)*
3. **If** `sub === "add"`:
   1. Stores as `{ flags, rest: names }`: Calls `readFlags(rest, { "--purpose": "value", "--base": "value" })`.
   2. Sets `[name]` to `names`.
   3. **If** `names.length !== 1 || typeof flags["--purpose"] !== "string"`:
      1. **Throws** `new Error("usage: vibestack worktrees add <name> --purpose <text> [--base <ref>…`.
   4. Calls `console.log(await addWorktree(cwd, name, flags["--purpose"], typeof flags["--base"] ===…`.
   5. Returns `0`.
4. **If** `sub === "note"`:
   1. **If** `rest.length !== 2`:
      1. **Throws** `new Error("usage: vibestack worktrees note <path> <purpose>")`.
   2. Stores as `place`: Awaits `repository(cwd)`.
   3. Stores as `named`: Calls `path.resolve(cwd, rest[0])`.
   4. Stores as `top`: Awaits `git(named, ["rev-parse", "--show-toplevel"])`.
   5. Stores as `target`: Calls `real(top.ok ? top.out.trim() : named)`.
   6. Awaits `reconcile(place, (registry, listed) => { const match = listed.find((w) => w.path !== pl…`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*
   7. Returns `0`.
5. Stores as `{ flags, rest: extra }`: Calls `readFlags(args, { "--json": "flag" })`.
6. **If** `extra.length`:
   1. **Throws** `new Error("usage: vibestack worktrees [--json] | add <name> --purpose <text> [-…`.
7. Stores as `repo`: Awaits `inventory(cwd, { network: false, idleDays: IDLE_DAYS, sized: (w) => !w.main })`. *(callee intent: Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.)*
8. **If** `flags["--json"]`:
   1. Calls `console.log(JSON.stringify({ repo: repo.main, base: repo.base, worktrees: repo.worktree…`.
   **Otherwise:**
      1. Calls `console.log(worktreeTable(repo.worktrees, Date.now()))`.
9. Returns `0`.

<details>
<summary>Details & Provenance (`worktrees.ts:L862-L891`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/worktrees.ts:862-891` (offsets `46821..48634`, hash `d4f4147eb9df`)

</details>

### `seedBuildCaches` (function)

- **Inputs:** `main: string`, `target: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `candidates` to `[".cache/eslint", ".cache/vitest/modules", "node_modules/.vite"]`.
2. **Loops (for-of)** over `const rel of candidates`:
   1. Stores as `src`: Calls `path.join(main, rel)`.
   2. Stores as `dst`: Calls `path.join(target, rel)`.
   3. **If** `!fs.existsSync(src) || fs.existsSync(dst)`:
      1. **[Opaque expression]** `continue;` (`worktrees.ts:L898`).
   4. **If** `rel.startsWith("node_modules/") && !fs.existsSync(path.join(target, "node_modul…`:
      1. **[Opaque expression]** `continue;` (`worktrees.ts:L899`).
   5. **If** `!rel.startsWith("node_modules/") && !(await git(target, ["check-ignore", "-q", …`:
      1. **[Opaque expression]** `continue;` (`worktrees.ts:L900`).
   6. Stores as `parent`: Calls `path.dirname(dst)`.
   7. Stores as `stage`: Calls `path.join(parent, `.seed-${path.basename(dst)}-${process.pid}-${Math.random().toString(…`.
   8. **Runs protected scope** with failure handling:
      1. Calls `fs.mkdirSync(parent, { recursive: true })`.
      2. Calls `fs.cpSync(src, stage, { recursive: true, mode: fs.constants.COPYFILE_FICLONE })`.
      3. **Runs protected scope** with failure handling:
         1. Calls `fs.renameSync(stage, dst)`.
         **On failure** (`any exception`): handles via `undefined`.
      **On failure** (`any exception`): handles via `undefined`.
      **Always afterwards (finally):**
         1. Calls `fs.rmSync(stage, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`worktrees.ts:L893-L911`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/worktrees.ts:893-911` (offsets `48636..49696`, hash `97e1e0c9324a`)

</details>

### `addWorktree` (function)

- **Author intent (jsdoc):** A worktree at `.worktrees/<name>` on a new branch `<name>` from the freshly fetched base, with no upstream until it is pushed.
- **Inputs:** `cwd: string`, `name: string`, `purpose: string`, `base?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Stores as `place`: Awaits `repository(cwd)`.
2. Sets `{ main }` to `place`.
3. Stores as `dir`: Calls `name.replaceAll("/", "-")`.
4. **If** `!(await git(main, ["check-ref-format", "--branch", name])).ok || dir.startsWith…`:
   1. **Throws** `new Error(`${name} cannot name a worktree and its branch`)`.
5. Sets `from` to `base ?? await baseRef(main) ?? "HEAD"`.
6. **If** `from.startsWith("-")`:
   1. **Throws** `new Error(`${from} cannot name a base revision`)`.
7. **If** `!base && from.startsWith("origin/")`:
   1. Awaits `git(main, ["fetch", "--quiet", "origin", from.slice("origin/".length)])`.
8. Awaits `ensureIgnored(place)`. *(callee intent: Make git ignore the registry and `.worktrees/` in this clone when the project does not already.)*
9. Stores as `target`: Calls `path.join(main, WORKTREE_DIR, dir)`.
10. Stores as `added`: Awaits `git(main, ["worktree", "add", "--no-track", "-b", name, "--", target, from])`.
11. **If** `!added.ok`:
   1. **Throws** `new Error(added.out.trim())`.
12. Sets `made` to `target`.
13. Awaits `reconcile(place, (registry, listed) => { made = listed.find((w) => real(w.path) === rea…`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*
14. Awaits `seedBuildCaches(main, made)`.
15. Returns `made`.

<details>
<summary>Details & Provenance (`worktrees.ts:L914-L933`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/worktrees.ts:914-933` (offsets `49832..51065`, hash `9300c1caea65`)

</details>

### `cleanCommand` (exported function)

- **Author intent (jsdoc):** `vibestack clean [--json] [--apply] [--idle] [--orphans] [--machine] [--days N]`: what stale worktrees and agent leftovers take, and with `--apply` their removal.
- **Inputs:** `cwd: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ flags, rest }`: Calls `readFlags(args, { "--json": "flag", "--apply": "flag", "--idle": "flag", "--orphans": "…`.
2. **If** `rest.length`:
   1. **Throws** `new Error("usage: vibestack clean [--json] [--apply] [--idle] [--orphans] [--ma…`.
3. Sets `days` to `flags["--days"] === undefined ? IDLE_DAYS : Number(flags["--days"])`.
4. **If** `!Number.isInteger(days) || days < 1`:
   1. **Throws** `new Error("--days must be a whole number of days, at least 1")`.
5. Stores as `idle`: Calls `Boolean(flags["--idle"])`.
6. Stores as `withOrphans`: Calls `Boolean(flags["--orphans"])`.
7. Stores as `withMachine`: Calls `Boolean(flags["--machine"])`.
8. Stores as `repo`: Awaits `inventory(cwd, { network: true, idleDays: days, sized: (w) => fate(w, idle) === "remove…`. *(callee intent: Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way.)*
9. Stores as `[left, other, staleCache]`: **Runs concurrently**: `withOrphans || withMachine ? pool(repo.orphans, async (o) =…`, `withMachine ? machine() : []`, `withMachine ? staleVibestackCache() : []`
10. Stores as `doomed`: Calls `repo.worktrees.filter((w) => fate(w, idle) === "remove")`.
11. Sets `loose` to `withOrphans ? left.filter((o) => !o.nested) : []`.
12. Stores as `relinks`: Calls `repo.worktrees.flatMap((w) => w.class === "moved" && w.relink ? [w.relink] : [])`.
13. Sets `reclaimable` to `doomed.reduce((sum, w) => sum + (w.bytes ?? 0), 0) + loose.reduce((sum, o) => sum +…`.
14. Sets `report` to `{ repo: repo.main, base: repo.base, applied: Boolean(flags["--apply"]), worktrees: …`.
15. **If** `!flags["--apply"]`:
   1. **If** `flags["--json"]`:
      1. Calls `console.log(JSON.stringify(report))`.
      **Otherwise:**
         1. Calls `console.log(describe(repo, doomed, left, other, staleCache, { idle, withOrphans, withMa…`.
   2. Returns `0`.
16. Stores as `freeBefore`: Calls `free(repo.main)`.
17. Sets `failed` to `[]`.
18. Sets `removed` to `[]`.
19. Sets `repaired` to `[]`.
20. **If** `relinks.length`:
   1. Stores as `fixed`: Awaits `git(repo.main, ["worktree", "repair", "--", ...relinks])`.
   2. **If** `fixed.ok`:
      1. Calls `repaired.push(...relinks)`.
      **Otherwise:**
         1. Calls `failed.push({ path: repo.main, error: fixed.out.trim() })`.
21. **Loops (for-of)** over `const w of doomed`:
   1. Stores as `gone`: Awaits `git(repo.main, ["-c", "status.showUntrackedFiles=normal", "worktree", "remove", "--", w…`.
   2. **If** `!gone.ok`:
      1. Calls `failed.push({ path: w.path, error: gone.out.trim() })`.
      2. **[Opaque expression]** `continue;` (`worktrees.ts:L982`).
   3. Calls `removed.push(w.path)`.
   4. **If** `!w.integrated || !w.branch || !w.head`:
      1. **[Opaque expression]** `continue;` (`worktrees.ts:L984`).
   5. Stores as `tip`: Awaits `git(repo.main, ["rev-parse", "--verify", "-q", `refs/heads/${w.branch}`])`.
   6. **If** `tip.ok && tip.out.trim() === w.head`:
      1. Awaits `git(repo.main, ["branch", "-D", "--", w.branch])`.
22. **Loops (for-of)** over `const o of loose`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.rmSync(o.path, { recursive: true, force: true })`.
      2. Calls `removed.push(o.path)`.
      **On failure** (`error (e)`):
         1. Calls `failed.push({ path: o.path, error: (e as Error).message })`.
23. **Loops (for-of)** over `const c of withMachine ? staleCache : []`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.rmSync(c.path, { recursive: true, force: true })`.
      2. Calls `removed.push(c.path)`.
      **On failure** (`error (e)`):
         1. Calls `failed.push({ path: c.path, error: (e as Error).message })`.
24. Awaits `reconcile(await repository(repo.main), (registry, listed) => { for (const { path: was, …`. *(callee intent: Make the registry name exactly the linked worktrees git lists, from a listing taken under the registry's lock so a worktree added meanwhile is never dropped: adopt the ones it lacks, apply `change`, which is told the paths just adopted, then drop the ones git no longer lists. The file is written whole, and only when it changed.)*
25. Stores as `freeAfter`: Calls `free(repo.main)`.
26. **If** `flags["--json"]`:
   1. Calls `console.log(JSON.stringify({ ...report, removed, repaired, failed, freeBefore, freeAfte…`.
   **Otherwise:**
      1. **Loops (for-of)** over `const where of repaired`:
         1. Calls `console.log(`repaired ${tilde(where)}`)`.
      2. **Loops (for-of)** over `const where of removed`:
         1. Calls `console.log(`removed ${tilde(where)}`)`.
      3. **Loops (for-of)** over `const { path: where, error } of failed`:
         1. Calls `console.log(`✗ ${tilde(where)}: ${error}`)`.
      4. Calls `console.log(`free space ${formatBytes(freeBefore)} → ${formatBytes(freeAfter)} (estimat…`.
27. Returns `failed.length ? 1 : 0`.

<details>
<summary>Details & Provenance (`worktrees.ts:L936-L1010`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/worktrees.ts:936-1010` (offsets `51237..55605`, hash `a5b6a05c6db7`)

</details>

### `describe` (function)

- **Inputs:** `repo: Repo`, `doomed: Worktree[]`, `left: Orphan[]`, `other: MachineItem[]`, `staleCache: CacheCleanupItem[]`, `options: { idle: boolean; withOrphans: boolean; withMach…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `now`: Calls `Date.now()`.
2. Sets `lines` to `[`${tilde(repo.main)}, base ${repo.base ?? "(none found)"}`]`.
3. Sets `section` to `(title: string, worktrees: Worktree[]) => { if (worktrees.length) lines.push("", ti…`.
4. Sets `named` to `["moved", "stranded", "nested", "gone", "offline"]`.
5. Calls `section("removes:", doomed)`.
6. Calls `section("review (`--apply` relinks moved ones with `git worktree repair`):", repo.workt…`.
7. Sets `kept` to `new Map<Class, number>()`.
8. **Loops (for-of)** over `const w of repo.worktrees`:
   1. **If** `!doomed.includes(w) && !named.includes(w.class) && w.class !== "main"`:
      1. Mutates state: Stores `w.class` → `(kept.get(w.class) ?? 0) + 1` in `kept`.
9. **If** `kept.size`:
   1. Calls `lines.push("", `keeps: ${[...kept].map(([c, n]) => `${n} ${c}${c === "idle" ? " (--idle…`.
10. Stores as `loose`: Calls `left.filter((o) => !o.nested)`.
11. Stores as `held`: Calls `left.flatMap((o) => o.nested ? [[tilde(o.path), tilde(o.nested)]] : [])`.
12. **If** `loose.length && loose.every((o) => o.bytes !== undefined)`:
   1. Stores as `total`: Calls `loose.reduce((sum, o) => sum + (o.bytes ?? 0), 0)`.
   2. Calls `lines.push("", `orphans, ${formatBytes(total)}${options.withOrphans ? "" : " (--orphans…`.
   **Otherwise:**
      1. **If** `loose.length`:
         1. Calls `lines.push("", `${loose.length} orphan checkouts under the agents' worktree directories…`.
13. **If** `held.length`:
   1. Calls `lines.push("", "orphans kept, a repository inside holds changes or commits no remote ha…`.
14. **If** `staleCache.length`:
   1. Stores as `total`: Calls `staleCache.reduce((sum, c) => sum + c.bytes, 0)`.
   2. Calls `lines.push("", `stale Vibestack cache entries, ${formatBytes(total)} (--machine --apply…`.
15. **If** `other.length`:
   1. Calls `lines.push("", "elsewhere on this machine (not removed):", table([["what", "size", "pat…`.
   **Otherwise:**
      1. **If** `!options.withMachine`:
         1. Calls `lines.push("", "--machine also sizes transcripts, agent sessions, emulator and simulato…`.
16. Sets `removable` to `doomed.length || (options.withOrphans && loose.length) || (options.withMachine && s…`.
17. Calls `lines.push("", removable ? `reclaimable ${formatBytes(options.reclaimable)}: run \`${vi…`.
18. Returns result of: Calls `lines.join("\n")`.

<details>
<summary>Details & Provenance (`worktrees.ts:L1012-L1038`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/worktrees.ts:1012-1038` (offsets `55607..58671`, hash `8818410baa9d`)

</details>
