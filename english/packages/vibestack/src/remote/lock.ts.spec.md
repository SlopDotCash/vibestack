# Module Specification: `lock.ts`

- **Source:** `packages/vibestack/src/remote/lock.ts` (TypeScript, rev `22f6f999b41a`)
- **Coverage:** 22 explained · 0 partial · 0 opaque (22 declarations)

## Behaviors

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`lock.ts:L14`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/lock.ts:14-14` (offsets `794..874`, hash `7bcc1f462d5e`)

</details>

### `unique` (function)

- **Inputs:** `lock: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${lock}.${process.pid}.${randomBytes(4).toString("hex")}``.

<details>
<summary>Details & Provenance (`lock.ts:L19`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/lock.ts:19-19` (offsets `1039..1131`, hash `45027def10ae`)

</details>

### `writeAtomically` (exported function)

- **Inputs:** `file: string`, `content: string | Buffer`, `options: { mode?: number; dirMode?: number }`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(file), { recursive: true, ...(options.dirMode !== undefined ?…`.
2. Sets `scratch` to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.writeFileSync(scratch, content, options.mode !== undefined ? { mode: options.mode } …`.
   2. **If** `options.mode !== undefined`:
      1. Calls `fs.chmodSync(scratch, options.mode)`.
   3. Calls `fs.renameSync(scratch, file)`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(scratch, { force: true })`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`lock.ts:L21-L32`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/lock.ts:21-32` (offsets `1133..1775`, hash `0b386d76c875`)

</details>

### `appendJsonlRotated` (exported function)

- **Inputs:** `file: string`, `entry: unknown`, `lockPath: string`, `maxBytes: number`, `keepLines: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
2. Calls `fs.appendFileSync(file, JSON.stringify(entry) + "\n")`.
3. **Runs protected scope** with failure handling:
   1. **If** `fs.statSync(file).size <= maxBytes`:
      1. Returns `void`.
   2. Awaits `withLock(lockPath, () => { if (fs.statSync(file).size <= maxBytes) return; const lines …`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`lock.ts:L34-L46`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/lock.ts:34-46` (offsets `1777..2422`, hash `1c45ff77b4ec`)

</details>

### `read` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8").trim()`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`lock.ts:L47`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/lock.ts:47-47` (offsets `2423..2534`, hash `1f462baa7bf0`)

</details>

### `touch` (function)

- **Author intent (jsdoc):** Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `at` to `new Date()`.
2. **Runs protected scope** with failure handling:
   1. Calls `fs.utimesSync(dir, at, at)`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`lock.ts:L52`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/lock.ts:52-52` (offsets `2810..2937`, hash `b6042abc6152`)

</details>

### `holderAlive` (function)

- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Number.isSafeInteger(pid) || pid <= 0`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Calls `process.kill(pid, 0)`.
   2. Returns `true`.
   **On failure** (`error (error)`):
      1. Returns `(error as NodeJS.ErrnoException).code === "EPERM"`.

<details>
<summary>Details & Provenance (`lock.ts:L54-L62`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/lock.ts:54-62` (offsets `2939..3182`, hash `e46b50e61187`)

</details>

### `isContentionError` (function)

- **Inputs:** `error: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`.
2. **If** `!code`:
   1. Returns `false`.
3. **If** `CONTENTION_CODES.has(code)`:
   1. Returns `true`.
4. Returns `process.platform === "win32" && (code === "EPERM" || code === "EACCES")`.

<details>
<summary>Details & Provenance (`lock.ts:L64-L69`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/lock.ts:64-69` (offsets `3184..3462`, hash `b55bafecbc06`)

</details>

### `removeUnchecked` (function)

- **Inputs:** `lock: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `aside` to ``${unique(lock)}.gone``.
2. **Runs protected scope** with failure handling:
   1. Calls `fs.renameSync(lock, aside)`.
   **On failure** (`any exception`):
      1. Returns `void`.
3. Calls `fs.rmSync(aside, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`lock.ts:L71-L75`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/lock.ts:71-75` (offsets `3464..3656`, hash `7ab1c3e37ca3`)

</details>

### `readOwner` (function)

- **Inputs:** `lock: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(path.join(lock, "owner"), "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`lock.ts:L77-L79`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/remote/lock.ts:77-79` (offsets `3658..3810`, hash `7a4ee2fd1fc9`)

</details>

### `withBreakerLock` (function)

- **Inputs:** `lock: string`, `body: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `breaker` to ``${lock}.break``.
2. Sets `untouched` to `null`.
3. **Loops (for)** over `; ; `:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.mkdirSync(breaker)`.
      2. **[Opaque expression]** `break;` (`lock.ts:L87`).
      **On failure** (`error (error)`):
         1. Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`.
         2. **If** `code !== "EEXIST"`:
            1. **Throws** `error`.
         3. **Runs protected scope** with failure handling:
            1. Stores as `{ mtimeMs }`: Calls `fs.statSync(breaker)`.
            2. **If** `!untouched || untouched.mtimeMs !== mtimeMs`:
               1. Mutates state: untouched = { mtimeMs, since: performance.now() }.
            3. **If** `Date.now() - mtimeMs > BREAKER_STALE_MS && performance.now() - untouched.since …`:
               1. Calls `fs.rmdirSync(breaker)`.
            **On failure** (`any exception`):
               1. Mutates state: untouched = null.
         4. Awaits `sleep(20)`.
4. **Ensures cleanup afterwards** around:
   1. Calls `body()`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(breaker, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`lock.ts:L81-L106`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/lock.ts:81-106` (offsets `3812..4696`, hash `503c663377b2`)

</details>

### `refreshMsOf` (function)

- **Author intent (jsdoc):** How often a holder touches its lock.
- **Inputs:** `staleMs: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.min(60_000, Math.max(10, Math.floor(staleMs / 4)))`.

<details>
<summary>Details & Provenance (`lock.ts:L109`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/lock.ts:109-109` (offsets `4742..4839`, hash `0a21ba219120`)

</details>

### `staleness` (function)

- **Author intent (jsdoc):** One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again.
- **Inputs:** `lock: string`, `staleMs: number`
- **Contract (declared/inferred):** Returns `() => boolean | null`

**Execution sequence:**
1. Sets `untouched` to `null`.
2. **Runs protected scope** with failure handling:
   1. Stores as `rawPid`: Calls `fs.readFileSync(path.join(lock, "pid"), "utf8").trim()`.
   2. Sets `holder` to `/^\d+$/.test(rawPid) ? Number(rawPid) : NaN`.
   3. **If** `(read(path.join(lock, "boot")) ?? BOOT) !== BOOT || !holderAlive(holder)`:
      1. Returns `true`.
   4. Stores as `{ mtimeMs }`: Calls `fs.statSync(lock)`.
   5. **If** `Date.now() - mtimeMs <= staleMs`:
      1. Mutates state: untouched = null.
      2. Returns `false`.
   6. **If** `untouched?.mtimeMs !== mtimeMs`:
      1. Mutates state: untouched = { mtimeMs, since: performance.now() }.
   7. Returns `performance.now() - untouched.since > 2 * refreshMsOf(staleMs)`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`lock.ts:L117-L130`, status: explained)</summary>

- Raw return type: `() => boolean | null`
- Source span: `packages/vibestack/src/remote/lock.ts:117-130` (offsets `5231..5986`, hash `c63f3054ad5d`)

</details>

### `acquire` (function)

- **Author intent (jsdoc):** Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.
- **Inputs:** `lock: string`, `staleMs: number`, `deadline: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | null>`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(lock), { recursive: true })`.
2. Stores as `scratch`: Calls `unique(lock)`.
3. Sets `owner` to ``${process.pid}:${Date.now()}:${Math.random().toString(36).slice(2, 10)}``.
4. Calls `fs.mkdirSync(scratch)`.
5. Calls `fs.writeFileSync(path.join(scratch, "pid"), String(process.pid))`.
6. Calls `fs.writeFileSync(path.join(scratch, "owner"), owner)`.
7. Calls `fs.writeFileSync(path.join(scratch, "boot"), BOOT)`.
8. Sets `acquired` to `false`.
9. Sets `waitMs` to `25`.
10. Stores as `isStale`: Calls `staleness(lock, staleMs)`. *(callee intent: One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again.)*
11. **Ensures cleanup afterwards** around:
   1. **Loops (for)** over `; ; `:
      1. **Runs protected scope** with failure handling:
         1. Calls `touch(scratch)`. *(callee intent: Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to.)*
         2. Calls `fs.renameSync(scratch, lock)`.
         3. Mutates state: acquired = true.
         4. Returns `owner`.
         **On failure** (`error (error)`):
            1. **If** `!isContentionError(error)`:
               1. **Throws** `error`.
      2. **If** `Date.now() >= deadline`:
         1. Returns `null`.
      3. Stores as `stale`: Calls `isStale()`.
      4. **If** `stale === null`:
         1. Awaits `sleep(VANISHED_MS)`.
         2. Mutates state: waitMs = 25.
         3. **[Opaque expression]** `continue;` (`lock.ts:L164`).
      5. **If** `!stale`:
         1. Awaits `sleep(Math.min(waitMs, Math.max(1, deadline - Date.now())))`.
         2. Mutates state: waitMs = Math.min(250, waitMs * 2).
         3. **[Opaque expression]** `continue;` (`lock.ts:L169`).
      6. Awaits `withBreakerLock(lock, () => { if (isStale()) removeUnchecked(lock); })`.
      7. Mutates state: waitMs = 25.
   **Always afterwards (finally):**
      1. **If** `!acquired`:
         1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`lock.ts:L138-L179`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/lock.ts:138-179` (offsets `6250..7613`, hash `5f187c89ce63`)

</details>

### `holding` (function)

- **Inputs:** `lock: string`, `owner: string`, `staleMs: number`, `body: () => T | Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Stores as `refreshMs`: Calls `refreshMsOf(staleMs)`. *(callee intent: How often a holder touches its lock.)*
2. Stores as `heartbeat`: Calls `setInterval(() => { try { if (readOwner(lock) === owner) touch(lock); } catch { /* lock…`.
3. Calls `heartbeat.unref()`.
4. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `body()`.
   **Always afterwards (finally):**
      1. Calls `clearInterval(heartbeat)`.
      2. **Runs protected scope** with failure handling:
         1. Awaits `withBreakerLock(lock, () => { if (readOwner(lock) === owner) removeUnchecked(lock); })`.
         **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`lock.ts:L181-L197`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/lock.ts:181-197` (offsets `7615..8198`, hash `c73c033fa48c`)

</details>

### `withLock` (exported function)

- **Inputs:** `lock: string`, `body: () => T | Promise<T>`, `staleMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Stores as `owner`: Awaits `acquire(lock, staleMs, Infinity)`. *(callee intent: Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.)*
2. Returns result of: Calls `holding(lock, owner!, staleMs, body)`.

<details>
<summary>Details & Provenance (`lock.ts:L199-L202`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/lock.ts:199-202` (offsets `8200..8417`, hash `24ad73b5d4b0`)

</details>

### `withLockBy` (exported function)

- **Author intent (jsdoc):** withLock for a caller with a deadline (epoch ms): `missed` when a live holder kept the lock past it, and `body` never ran.
- **Inputs:** `lock: string`, `deadline: number`, `body: () => T | Promise<T>`, `missed: M`, `staleMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T | M>`

**Execution sequence:**
1. Stores as `owner`: Awaits `acquire(lock, staleMs, deadline)`. *(callee intent: Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.)*
2. Returns `owner === null ? missed : holding(lock, owner, staleMs, body)`.

<details>
<summary>Details & Provenance (`lock.ts:L205-L208`, status: explained)</summary>

- Raw return type: `Promise<T | M>`
- Source span: `packages/vibestack/src/remote/lock.ts:205-208` (offsets `8549..8829`, hash `947e5acf82cb`)

</details>
