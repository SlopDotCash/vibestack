# lock.ts

*Source: [packages/vibestack/src/remote/lock.ts](../../../../../packages/vibestack/src/remote/lock.ts) · TypeScript · rev `22f6f999b41a`*

## Behavior

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [lock.ts:14](../../../../../packages/vibestack/src/remote/lock.ts#L14)*

### `unique(lock)`

*Takes `lock` (`string`); returns `string`.*

Returns ``${lock}.${process.pid}.${randomBytes(4).toString("hex")}``.

*Source: [lock.ts:19](../../../../../packages/vibestack/src/remote/lock.ts#L19)*

### `writeAtomically(file, content, options?)`

*Takes `file` (`string`), `content` (`string | Buffer`), and optional `options` (`{ mode?: number; dirMode?: number }`).*

- Calls `fs.mkdirSync(path.dirname(file), { recursive: true, ...(options.dirMode !== undefined ?…`.
- Sets `scratch` to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
- **Tries the following:**
  - Calls `fs.writeFileSync(scratch, content, options.mode !== undefined ? { mode: options.mode } …`.
  - If `options.mode` is present, calls `fs.chmodSync(scratch, options.mode)`.
  - Calls `fs.renameSync(scratch, file)`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(scratch, { force: true })`.
    - Throws `error`.

*Source: [lock.ts:21–32](../../../../../packages/vibestack/src/remote/lock.ts#L21-L32)*

### `appendJsonlRotated(file, entry, lockPath, maxBytes?, keepLines?)`

*Takes `file` (`string`), `entry`, `lockPath` (`string`), optional `maxBytes` (`number`), and optional `keepLines` (`number`).*

- Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
- Calls `fs.appendFileSync(file, JSON.stringify(entry) + "\n")`.
- **Tries the following:**
  - Returns if `fs.statSync(file).size` is at most `maxBytes`.
  - Awaits `withLock(lockPath, () => { if (fs.statSync(file).size <= maxBytes) return; const lines …`.
  **On failure:** handles it with ``.

*Source: [lock.ts:34–46](../../../../../packages/vibestack/src/remote/lock.ts#L34-L46)*

### `read(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.readFileSync(file, "utf8").trim()`; if that fails, returns `null`.

*Source: [lock.ts:47](../../../../../packages/vibestack/src/remote/lock.ts#L47)*

### `touch(dir)`

Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to.

*Takes `dir` (`string`).*

- Sets `at` to `new Date()`.
- Tries to call `fs.utimesSync(dir, at, at)`; if that fails, handles it with ``.

*Source: [lock.ts:52](../../../../../packages/vibestack/src/remote/lock.ts#L52)*

### `holderAlive(pid)`

*Takes `pid` (`number`); returns `boolean`.*

- Returns `false` if `!Number.isSafeInteger(pid)` or `pid` is at most `0`.
- **Tries the following:**
  - Calls `process.kill(pid, 0)`.
  - Returns `true`.
  **If `error (error)` occurs:**
    - Returns `(error as NodeJS.ErrnoException).code === "EPERM"`.

*Source: [lock.ts:54–62](../../../../../packages/vibestack/src/remote/lock.ts#L54-L62)*

### `isContentionError(error)`

*Takes `error`; returns `boolean`.*

Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`, returns `false` if `code` is missing or false, returns `true` if `CONTENTION_CODES` already contains `code`, and returns `process.platform === "win32" && (code === "EPERM" || code === "EACCES")`.

*Source: [lock.ts:64–69](../../../../../packages/vibestack/src/remote/lock.ts#L64-L69)*

### `removeUnchecked(lock)`

*Takes `lock` (`string`).*

- Sets `aside` to ``${unique(lock)}.gone``.
- Tries to call `fs.renameSync(lock, aside)`; if that fails, returns.
- Calls `fs.rmSync(aside, { recursive: true, force: true })`.

*Source: [lock.ts:71–75](../../../../../packages/vibestack/src/remote/lock.ts#L71-L75)*

### `readOwner(lock)`

*Takes `lock` (`string`); returns `string | undefined`.*

- Tries to returns the result of `fs.readFileSync(path.join(lock, "owner"), "utf8")`; if that fails, returns `undefined`.

*Source: [lock.ts:77–79](../../../../../packages/vibestack/src/remote/lock.ts#L77-L79)*

### `withBreakerLock(lock, body)`

*Takes `lock` (`string`) and `body` (`() => void`).*

- Sets `breaker` to ``${lock}.break``.
- Sets `untouched` to `null`.
- **For ; ; :**
  - **Tries the following:**
    - Calls `fs.mkdirSync(breaker)`.
    - Exits the loop.
    **If `error (error)` occurs:**
      - Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`.
      - Throws `error` if `code` is not "EEXIST".
      - **Tries the following:**
        - Calls `fs.statSync(breaker)` (as `{ mtimeMs }`).
        - If `untouched` is missing or false or `untouched.mtimeMs` is not `mtimeMs`, updates `untouched = { mtimeMs, since: performance.now() }`.
        - If `Date.now() - mtimeMs` exceeds `BREAKER_STALE_MS` and `performance.now() - untouched.since` exceeds `BREAKER_GRACE_MS`, calls `fs.rmdirSync(breaker)`.
        **On failure:**
          - Updates `untouched = null`.
      - Awaits `sleep(20)`.
- **Runs with guaranteed cleanup:**
  - Calls `body()`.
  **Always afterwards:** calls `fs.rmSync(breaker, { recursive: true, force: true })`.

*Source: [lock.ts:81–106](../../../../../packages/vibestack/src/remote/lock.ts#L81-L106)*

### `refreshMsOf(staleMs)`

How often a holder touches its lock.

*Takes `staleMs` (`number`); returns `number`.*

Returns the result of `Math.min(60_000, Math.max(10, Math.floor(staleMs / 4)))`.

*Source: [lock.ts:109](../../../../../packages/vibestack/src/remote/lock.ts#L109)*

### `staleness(lock, staleMs)`

One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again.

*Takes `lock` (`string`) and `staleMs` (`number`); returns `() => boolean | null`.*

- Sets `untouched` to `null`.
- **Tries the following:**
  - Calls `fs.readFileSync(path.join(lock, "pid"), "utf8").trim()` (as `rawPid`).
  - Sets `holder` to `Number(rawPid)` when `/^\d+$/.test(rawPid)`, otherwise `NaN`.
  - Returns `true` if `(read(path.join(lock, "boot")) ?? BOOT)` is not `BOOT` or `!holderAlive(holder)`.
  - Calls `fs.statSync(lock)` (as `{ mtimeMs }`).
  - **If** `Date.now() - mtimeMs` is at most `staleMs`:
    - Updates `untouched = null`.
    - Returns `false`.
  - If `untouched?.mtimeMs` is not `mtimeMs`, updates `untouched = { mtimeMs, since: performance.now() }`.
  - Returns `performance.now() - untouched.since > 2 * refreshMsOf(staleMs)`.
  **On failure:**
    - Returns `null`.

*Source: [lock.ts:117–130](../../../../../packages/vibestack/src/remote/lock.ts#L117-L130)*

### `acquire(lock, staleMs, deadline)`

Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.

*Takes `lock` (`string`), `staleMs` (`number`), and `deadline` (`number`); asynchronously returns `Promise<string | null>`.*

- Calls `fs.mkdirSync(path.dirname(lock), { recursive: true })`.
- Calls `unique(lock)` (as `scratch`).
- Sets `owner` to ``${process.pid}:${Date.now()}:${Math.random().toString(36).slice(2, 10)}``.
- Calls `fs.mkdirSync(scratch)`.
- Calls `fs.writeFileSync(path.join(scratch, "pid"), String(process.pid))`.
- Calls `fs.writeFileSync(path.join(scratch, "owner"), owner)`.
- Calls `fs.writeFileSync(path.join(scratch, "boot"), BOOT)`.
- Sets `acquired` to `false`.
- Sets `waitMs` to `25`.
- Calls `staleness(lock, staleMs)` — One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again. (as `isStale`).
- **Runs with guaranteed cleanup:**
  - **For ; ; :**
    - **Tries the following:**
      - Calls `touch(scratch)` — Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to..
      - Calls `fs.renameSync(scratch, lock)`.
      - Updates `acquired = true`.
      - Returns `owner`.
      **If `error (error)` occurs:**
        - Throws `error` if `!isContentionError(error)`.
    - Returns `null` if `Date.now()` is at least `deadline`.
    - Calls `isStale()` (as `stale`).
    - **If** `stale` is null:
      - Awaits `sleep(VANISHED_MS)`.
      - Updates `waitMs = 25`.
      - Skips to the next iteration.
    - **If** `stale` is missing or false:
      - Awaits `sleep(Math.min(waitMs, Math.max(1, deadline - Date.now())))`.
      - Updates `waitMs = Math.min(250, waitMs * 2)`.
      - Skips to the next iteration.
    - Awaits `withBreakerLock(lock, () => { if (isStale()) removeUnchecked(lock); })`.
    - Updates `waitMs = 25`.
  **Always afterwards:** if `acquired` is missing or false, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [lock.ts:138–179](../../../../../packages/vibestack/src/remote/lock.ts#L138-L179)*

### `holding(lock, owner, staleMs, body)`

*Takes `lock` (`string`), `owner` (`string`), `staleMs` (`number`), and `body` (`() => T | Promise<T>`); asynchronously returns `Promise<T>`.*

- Calls `refreshMsOf(staleMs)` — How often a holder touches its lock. (as `refreshMs`).
- Calls `setInterval(() => { try { if (readOwner(lock) === owner) touch(lock); } catch { /* lock…` (as `heartbeat`).
- Calls `heartbeat.unref()`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `body()`.
  **Always afterwards:**
    - Calls `clearInterval(heartbeat)`.
    - Tries to await `withBreakerLock(lock, () => { if (readOwner(lock) === owner) removeUnchecked(lock); })`; if that fails, handles it with ``.

*Source: [lock.ts:181–197](../../../../../packages/vibestack/src/remote/lock.ts#L181-L197)*

### `withLock(lock, body, staleMs?)`

*Takes `lock` (`string`), `body` (`() => T | Promise<T>`), and optional `staleMs` (`number`); asynchronously returns `Promise<T>`.*

Awaits `acquire(lock, staleMs, Infinity)` — Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock. (as `owner`), then returns the result of `holding(lock, owner!, staleMs, body)`.

*Source: [lock.ts:199–202](../../../../../packages/vibestack/src/remote/lock.ts#L199-L202)*

### `withLockBy(lock, deadline, body, missed, staleMs?)`

withLock for a caller with a deadline (epoch ms): `missed` when a live holder kept the lock past it, and `body` never ran.

*Takes `lock` (`string`), `deadline` (`number`), `body` (`() => T | Promise<T>`), `missed` (`M`), and optional `staleMs` (`number`); asynchronously returns `Promise<T | M>`.*

Awaits `acquire(lock, staleMs, deadline)` — Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock. (as `owner`), then returns `owner === null ? missed : holding(lock, owner, staleMs, body)`.

*Source: [lock.ts:205–208](../../../../../packages/vibestack/src/remote/lock.ts#L205-L208)*
