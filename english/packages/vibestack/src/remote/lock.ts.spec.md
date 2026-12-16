# lock.ts

*Source: [packages/vibestack/src/remote/lock.ts](../../../../../packages/vibestack/src/remote/lock.ts) · TypeScript · rev `22f6f999b41a`*

## Overview

```mermaid
flowchart LR
    appendJsonlRotated["appendJsonlRotated"]
    withLock["withLock"]
    withBreakerLock["withBreakerLock"]
    sleep["sleep"]
    acquire["acquire"]
    unique["unique"]
    staleness["staleness"]
    touch["touch"]
    removeUnchecked["removeUnchecked"]
    holding["holding"]
    refreshMsOf["refreshMsOf"]
    readOwner["readOwner"]
    withLockBy["withLockBy"]
    appendJsonlRotated --> withLock
    withBreakerLock --> sleep
    acquire --> unique
    acquire --> staleness
    acquire --> touch
    acquire --> sleep
    acquire --> removeUnchecked
    acquire --> withBreakerLock
    holding --> refreshMsOf
    holding --> touch
    holding --> readOwner
    holding --> removeUnchecked
    holding --> withBreakerLock
    withLock --> acquire
    withLock --> holding
    withLockBy --> acquire
```

## Behavior

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [lock.ts:14](../../../../../packages/vibestack/src/remote/lock.ts#L14)*

### `unique(lock)`

*Takes `lock` (text); returns text.*

Returns ``${lock}.${process.pid}.${randomBytes(4).toString("hex")}``.

*Source: [lock.ts:19](../../../../../packages/vibestack/src/remote/lock.ts#L19)*

### `writeAtomically(file, content, options?)`

*Takes `file` (text), `content` (text or `Buffer`), and optional `options` (`{ mode?: number; dirMode?: number }`).*

- Creates directory `path.dirname(file)`.
- Sets the scratch to ``${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp``.
- Tries the following:
  - Writes file `scratch`.
  - If the options' mode is present, calls `fs.chmodSync(scratch, options.mode)`.
  - Calls `fs.renameSync(scratch, file)`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(scratch, { force: true })`.
    - Throws `error`.

*Source: [lock.ts:21–32](../../../../../packages/vibestack/src/remote/lock.ts#L21-L32)*

### `appendJsonlRotated(file, entry, lockPath, maxBytes?, keepLines?)`

*Takes `file` (text), `entry`, `lockPath` (text), optional `maxBytes` (number), and optional `keepLines` (number).*

- Creates directory `path.dirname(file)`.
- Calls `fs.appendFileSync(file, JSON.stringify(entry) + "\n")`.
- Tries the following:
  - Returns if `fs.statSync(file).size` is at most the maximum bytes.
  - Awaits `withLock(lockPath, () => { if (fs.statSync(file).size <= maxBytes) return; const lines …`.
  On failure: handles it with ``.

*Source: [lock.ts:34–46](../../../../../packages/vibestack/src/remote/lock.ts#L34-L46)*

### `read(file)`

*Takes `file` (text).*

- Tries to trims whitespace from `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`null`).

*Source: [lock.ts:47](../../../../../packages/vibestack/src/remote/lock.ts#L47)*

### `touch(dir)`

Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to.

*Takes `dir` (text).*

- Sets the at to `new Date()`.
- Tries to call `fs.utimesSync(dir, at, at)`; if that fails, handles it with ``.

*Source: [lock.ts:52](../../../../../packages/vibestack/src/remote/lock.ts#L52)*

### `holderAlive(pid)`

*Takes `pid` (number); returns yes/no flag.*

- Returns false if the pid is not safe integer or the pid is at most 0.
- Tries the following:
  - Calls `process.kill(pid, 0)`.
  - Returns true.
  If `error (error)` occurs:
    - Returns (error as NodeJS.ErrnoException).code === "EPERM.

*Source: [lock.ts:54–62](../../../../../packages/vibestack/src/remote/lock.ts#L54-L62)*

### `isContentionError(error)`

*Takes `error`; returns yes/no flag.*

Sets the code to `(error as NodeJS.ErrnoException | undefined)?.code`, returns false if the code is missing, and returns true when the contention codes (`CONTENTION_CODES`) already contains the code, otherwise returns whether the process' platform is "win32" and the code is "EPERM" or the code is "EACCES".

*Source: [lock.ts:64–69](../../../../../packages/vibestack/src/remote/lock.ts#L64-L69)*

### `removeUnchecked(lock)`

*Takes `lock` (text).*

- Sets the aside to ``${unique(lock)}.gone``.
- Tries to call `fs.renameSync(lock, aside)`; if that fails, returns.
- Calls `fs.rmSync(aside, { recursive: true, force: true })`.

*Source: [lock.ts:71–75](../../../../../packages/vibestack/src/remote/lock.ts#L71-L75)*

### `readOwner(lock)`

*Takes `lock` (text); returns optional text.*

- Tries to read file `path.join(lock, "owner")`; if that fails, returns nothing (`undefined`).

*Source: [lock.ts:77–79](../../../../../packages/vibestack/src/remote/lock.ts#L77-L79)*

### `withBreakerLock(lock, body)`

*Takes `lock` (text) and `body` (function returning nothing).*

```mermaid
flowchart TD
    s1(["withBreakerLock"])
    s2["Set breaker"]
    s1 --> s2
    s3["Set untouched"]
    s2 --> s3
    s4["For ; ;"]
    s3 --> s4
    s5["Guaranteed cleanup block"]
    s4 --> s5
```

- Sets the breaker to ``${lock}.break``.
- Sets the untouched to nothing (`null`).
- For ; ; :
  - Tries the following:
    - Creates directory `breaker`.
    - Exits the loop.
    If `error (error)` occurs:
      - Sets the code to `(error as NodeJS.ErrnoException | undefined)?.code`.
      - Throws `error` if the code is not "EEXIST".
      - Tries the following:
        - Calls `fs.statSync(breaker)`.
        - If the untouched is missing or the untouched's mtime milliseconds is not the mtime milliseconds, updates the untouched to `{ mtimeMs, since: performance.now() }`.
        - If the current time minus the mtime milliseconds exceeds the breaker stale milliseconds (`BREAKER_STALE_MS`) and `performance.now()` minus the untouched's since exceeds the breaker grace milliseconds (`BREAKER_GRACE_MS`), calls `fs.rmdirSync(breaker)`.
        On failure:
          - Clears the untouched.
      - Awaits `sleep(20)`.
- Runs with guaranteed cleanup:
  - Calls `body()`.
  Always afterwards: calls `fs.rmSync(breaker, { recursive: true, force: true })`.

*Source: [lock.ts:81–106](../../../../../packages/vibestack/src/remote/lock.ts#L81-L106)*

### `refreshMsOf(staleMs)`

How often a holder touches its lock.

*Takes `staleMs` (number); returns number.*

Takes the smaller of `60_000` and `Math.max(10, Math.floor(staleMs / 4))`.

*Source: [lock.ts:109](../../../../../packages/vibestack/src/remote/lock.ts#L109)*

### `staleness(lock, staleMs)`

One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again.

*Takes `lock` (text) and `staleMs` (number); returns function returning yes/no flag or none.*

- Sets the untouched to nothing (`null`).
- Tries the following:
  - Trims whitespace from `fs.readFileSync(path.join(lock, "pid"), "utf8")`.
  - Sets the holder to `Number(rawPid)` when `/^\d+$/.test(rawPid)`, otherwise `NaN`.
  - Returns true if `(read(path.join(lock, "boot")) ?? BOOT)` is not the boot (`BOOT`) or `!holderAlive(holder)`.
  - Calls `fs.statSync(lock)`.
  - When the current time minus the mtime milliseconds is at most the stale milliseconds:
    - Clears the untouched.
    - Returns false.
  - If the untouched's mtime milliseconds is not the mtime milliseconds, updates the untouched to `{ mtimeMs, since: performance.now() }`.
  - Returns whether `performance.now()` minus the untouched's since exceeds `2 * refreshMsOf(staleMs)`.
  On failure:
    - Returns nothing (`null`).

*Source: [lock.ts:117–130](../../../../../packages/vibestack/src/remote/lock.ts#L117-L130)*

### `acquire(lock, staleMs, deadline)`

Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.

*Takes `lock` (text), `staleMs` (number), and `deadline` (number); asynchronously returns text or none.*

```mermaid
flowchart TD
    s1(["acquire"])
    s2["Creates directory path.dirname(lock)"]
    s1 --> s2
    s3["unique(lock)"]
    s2 --> s3
    s4["Set owner"]
    s3 --> s4
    s5["Creates directory scratch"]
    s4 --> s5
    s6["Writes file path.join(scratch, pid)"]
    s5 --> s6
    s7["Writes file path.join(scratch, owner)"]
    s6 --> s7
    s8["Writes file path.join(scratch, boot)"]
    s7 --> s8
    s9["Set acquired"]
    s8 --> s9
    s10["Set wait milliseconds"]
    s9 --> s10
    s11["staleness(lock, staleMs)"]
    s10 --> s11
    s12["Guaranteed cleanup block"]
    s11 --> s12
```

- Creates directory `path.dirname(lock)`.
- Calls `unique(lock)`.
- Sets the owner to ``${process.pid}:${Date.now()}:${Math.random().toString(36).slice(2, 10)}``.
- Creates directory `scratch`.
- Writes file `path.join(scratch, "pid")`.
- Writes file `path.join(scratch, "owner")`.
- Writes file `path.join(scratch, "boot")`.
- Sets the acquired to false.
- Sets the wait milliseconds to 25.
- Calls `staleness(lock, staleMs)` (One waiter's view of a lock: true when it may take it over, false while its holder lives, null when it vanished. A live holder's lock older than `staleMs` is taken over only once it stayed untouched for two of the holder's touches by this waiter's awake clock: after a machine resumes from a suspend every lock looks old until its holder, resumed too, touches it again.).
- Runs with guaranteed cleanup:
  - For ; ; :
    - Tries the following:
      - Calls `touch(scratch)` (Marks a lock as held now: a waiter takes its lock with the time it last waited, not the time it began to.).
      - Calls `fs.renameSync(scratch, lock)`.
      - Updates the acquired to true.
      - Returns the owner.
      If `error (error)` occurs:
        - Throws `error` if the error is not a contention error.
    - Returns nothing (`null`) if the current time is at least the deadline.
    - Calls `isStale()`.
    - When the stale is not set:
      - Awaits `sleep(VANISHED_MS)`.
      - Updates the wait milliseconds to 25.
      - Skips to the next iteration.
    - When the stale is missing:
      - Awaits `sleep(Math.min(waitMs, Math.max(1, deadline - Date.now())))`.
      - Updates the wait milliseconds to `Math.min(250, waitMs * 2)`.
      - Skips to the next iteration.
    - Awaits `withBreakerLock(lock, () => { if (isStale()) removeUnchecked(lock); })`.
    - Updates the wait milliseconds to 25.
  Always afterwards: if the acquired is missing, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [lock.ts:138–179](../../../../../packages/vibestack/src/remote/lock.ts#L138-L179)*

### `holding(lock, owner, staleMs, body)`

*Takes `lock` (text), `owner` (text), `staleMs` (number), and `body` (function returning `T` or async `T`); asynchronously returns `T`.*

- Calls `refreshMsOf(staleMs)` (How often a holder touches its lock.).
- Calls `setInterval(() => { try { if (readOwner(lock) === owner) touch(lock); } catch { /* lock…`.
- Calls `heartbeat.unref()`.
- Runs with guaranteed cleanup:
  - Delegates to `body()`.
  Always afterwards:
    - Calls `clearInterval(heartbeat)`.
    - Tries to await `withBreakerLock(lock, () => { if (readOwner(lock) === owner) removeUnchecked(lock); })`; if that fails, handles it with ``.

*Source: [lock.ts:181–197](../../../../../packages/vibestack/src/remote/lock.ts#L181-L197)*

### `withLock(lock, body, staleMs?)`

*Takes `lock` (text), `body` (function returning `T` or async `T`), and optional `staleMs` (number); asynchronously returns `T`.*

Awaits `acquire(lock, staleMs, Infinity)` (Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.), then delegates to `holding(lock, owner!, staleMs, body)`.

*Source: [lock.ts:199–202](../../../../../packages/vibestack/src/remote/lock.ts#L199-L202)*

### `withLockBy(lock, deadline, body, missed, staleMs?)`

withLock for a caller with a deadline (epoch ms): `missed` when a live holder kept the lock past it, and `body` never ran.

*Takes `lock` (text), `deadline` (number), `body` (function returning `T` or async `T`), `missed` (`M`), and optional `staleMs` (number); asynchronously returns `T` or `M`.*

Awaits `acquire(lock, staleMs, deadline)` (Takes `lock`, waiting for a live holder until `deadline` (epoch ms), and returns the token that marks this holder; null when the deadline passed first. Throws when the lock can never be taken: its directory is gone or its path is not a lock.), then returns whether the owner is `null ? missed : holding(lock, owner, staleMs, body)`.

*Source: [lock.ts:205–208](../../../../../packages/vibestack/src/remote/lock.ts#L205-L208)*
