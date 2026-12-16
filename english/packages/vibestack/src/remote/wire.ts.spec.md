# wire.ts

*Source: [packages/vibestack/src/remote/wire.ts](../../../../../packages/vibestack/src/remote/wire.ts) · TypeScript · rev `a2880db0d8ab`*

## Types & Contracts

- **`Sha`** *(type)* — string · [wire.ts:17](../../../../../packages/vibestack/src/remote/wire.ts#L17)
- **`JobKey`** *(type)* — Same worktree, directory, command, environment and files: two starts with one JobKey are one job. (string & { readonly __job: unique symbol }) · [wire.ts:20](../../../../../packages/vibestack/src/remote/wire.ts#L20)
- **`StayOn`** *(interface)* — How a box keeps itself on while it has work: run `argv` every `everyMs`, which leaves it on for `idleMs`. (readonly `argv: readonly string[]`, readonly `everyMs: number`, readonly `idleMs: number`) · [wire.ts:24](../../../../../packages/vibestack/src/remote/wire.ts#L24)
- **`RunRequest`** *(interface)* — readonly `agent: string`, readonly `repoKey: string`, readonly `key: string`, readonly `worktree: string`, readonly `home: string`, readonly `cwd: string`, readonly `origin: string | null`, readonly `upstream: Sha | null`, readonly `state: Sha`, readonly `tree: Sha`, readonly `head: Sha | null`, readonly `delivered: Sha | null`, readonly `argv: readonly string[]`, readonly `script: string | null`, readonly `env: Readonly<Record<string, string>>`, readonly `needs: Requirements`, readonly `job: JobKey`, readonly `stayOn: StayOn | null`, readonly `packs: PackRemote | null` · [wire.ts:26–56](../../../../../packages/vibestack/src/remote/wire.ts#L26-L56)
- **`Outcome`** *(type)* — "exited" | "oom" | "cancelled" | "failed" · [wire.ts:58](../../../../../packages/vibestack/src/remote/wire.ts#L58)
- **`RunRecord`** *(interface)* — readonly `runId: string`, readonly `box: string`, readonly `worktree: string`, readonly `script: string | null`, readonly `argv: readonly string[]`, readonly `outcome: Outcome`, readonly `exitCode: number`, readonly `waitedMs: number`, readonly `setupMs: number`, readonly `durationMs: number`, readonly `requestedBytes: number`, readonly `limitBytes: number`, readonly `peakBytes: number`, readonly `cgroupPeakBytes: number`, readonly `swapPeakBytes?: number`, readonly `oomKills: number`, readonly `oomCause?: "limit" | "slice"`, readonly `boxMemoryBytes: number`, readonly `endedAt: string`, readonly `warm?: WarmReport`, readonly `facts?: BoxFacts` · [wire.ts:60–94](../../../../../packages/vibestack/src/remote/wire.ts#L60-L94)
- **`ToBox`** *(type)* — { readonly t: "start"; readonly run: RunRequest } /** A state is in the box's repository under `ref`, which the box deletes once applied. */ | { readonly t: … · [wire.ts:96–108](../../../../../packages/vibestack/src/remote/wire.ts#L96-L108)
- **`JobPhase`** *(type)* — "preparing" | "running" | "finished" · [wire.ts:110](../../../../../packages/vibestack/src/remote/wire.ts#L110)
- **`Link`** *(type)* — Unnumbered, never replayed: opens a link, acknowledges frames, and says whose job it carries. ({ readonly t: "hello"; readonly seen: number; readonly client: string; readonly tail?: number } /** Client: the last box frame it handled. Box: the last fram…) · [wire.ts:113–130](../../../../../packages/vibestack/src/remote/wire.ts#L113-L130)
- **`Numbered`** *(interface)* — readonly `n: number`, readonly `frame: F` · [wire.ts:132](../../../../../packages/vibestack/src/remote/wire.ts#L132)
- **`Phase`** *(type)* — "seeding" | "worktree" | "setup" | "provision" | "start" | "waiting" · [wire.ts:139](../../../../../packages/vibestack/src/remote/wire.ts#L139)
- **`FromBox`** *(type)* — { readonly t: "need"; readonly state: Sha; readonly repo: string } /** The box is about to fetch from origin and asks for a token to do it with. */ | { reado… · [wire.ts:141–153](../../../../../packages/vibestack/src/remote/wire.ts#L141-L153)

## Behavior

### `isJobKey(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is a string and `/^[0-9a-f]{32}$/.test(value)`.

*Source: [wire.ts:21](../../../../../packages/vibestack/src/remote/wire.ts#L21)*

### `PING_MS`

How often a linked client acknowledges; also its keepalive.

*Returns `15000`.*

Sets the ping milliseconds (`PING_MS`) to `15_000`.

*Source: [wire.ts:135](../../../../../packages/vibestack/src/remote/wire.ts#L135)*

### `LEASE_MS`

A job no client confirmed within this long is dropped: nothing of the user's ran for it.

*Returns `number`.*

Parses `process.env.VS_LEASE_MS ?? 240_000` as a number.

*Source: [wire.ts:137](../../../../../packages/vibestack/src/remote/wire.ts#L137)*

### `encode(frame, n?)`

*Takes `frame` (`ToBox | FromBox | Link`) and optional `n` (`number`); returns `string`.*

Returns JSON.stringify(n === undefined ? frame : { n, ...frame }) + "\n.

*Source: [wire.ts:155](../../../../../packages/vibestack/src/remote/wire.ts#L155)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [wire.ts:158](../../../../../packages/vibestack/src/remote/wire.ts#L158)*

### `isSha(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is a string and `SHA.test(value)`.

*Source: [wire.ts:159](../../../../../packages/vibestack/src/remote/wire.ts#L159)*

### `parse(line)`

*Takes `line` (`string`); returns `Record<string, unknown>`.*

Calls `JSON.parse(line)`, throws an error (`not a frame: ${line.slice(0, 80)}`) if `!isRecord(value)` or the value's t is not a string, and returns the value.

*Source: [wire.ts:161–165](../../../../../packages/vibestack/src/remote/wire.ts#L161-L165)*

### `isSeq(value)`

*Takes `value`; returns `boolean`.*

Returns whether `Number.isSafeInteger(value)` and `(value as number)` is at least 0.

*Source: [wire.ts:167](../../../../../packages/vibestack/src/remote/wire.ts#L167)*

### `isName(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is a string and `/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(value)`.

*Source: [wire.ts:168](../../../../../packages/vibestack/src/remote/wire.ts#L168)*

### `isJobPhase(value)`

*Takes `value`; returns `boolean`.*

Delegates to `PHASES_OF_JOB.has(value)`.

*Source: [wire.ts:170](../../../../../packages/vibestack/src/remote/wire.ts#L170)*

### `numbered(line, decode)`

Splits a line into a control line or a numbered run frame.

*Takes `line` (`string`) and `decode` (`(frame: Record<string, unknown>) => F`); returns `Link | Numbered<F>`.*

- Calls `parse(line)`.
- Branches on the frame's t:
  When `"hello"`:
    - Returns whether the frame's tail is `undefined ? { t: "hello", seen: frame.seen, client: frame.client } : { t: …` if the frame's n is missing and `isSeq(frame.seen)` and `isName(frame.client)` and the frame's tail is missing or `isSeq(frame.tail)`.
    - Throws an error ("bad hello").
  When `"ack"`:
    - Returns whether the frame's run is `undefined ? { t: "ack", n: frame.n } : { t: "ack", n: frame.n, run: frame.r…` if `isSeq(frame.n)` and the frame's run is missing or the frame's run is a string.
    - Throws an error ("bad ack").
  When `"attached"`:
    - Returns `{ t: "attached", run: frame.run, startedAt: frame.startedAt, phase: frame.phase, trimmed:…` if `isName(frame.run)` and `isSeq(frame.startedAt)` and `isJobPhase(frame.phase)` and the frame's trimmed is a boolean.
    - Throws an error ("bad attached").
  When `"left"`:
    - Returns `{ t: "left", followers: frame.followers }` if `isSeq(frame.followers)`.
    - Throws an error ("bad left").
  When `"down"`:
    - Returns `{ t: "down", detail: frame.detail }` if the frame's detail is a string.
    - Throws an error ("bad down").
  When `"gone"`:
    - Returns `{ t: "gone", why: frame.why }` if the frame's why is "unknown" or the frame's why is "restarted".
    - Returns `{ t: "gone", why: "stopped", detail: frame.detail }` if the frame's why is "stopped" and the frame's detail is a string.
    - Throws an error ("bad gone").
- Sets `{ n, ...rest }` to the frame.
- Throws an error (`unnumbered frame: ${String(frame.t)}`) if `!Number.isSafeInteger(n)` or `(n as number)` is below 1.
- Returns `{ n: n as number, frame: decode(rest) }`.

*Source: [wire.ts:173–203](../../../../../packages/vibestack/src/remote/wire.ts#L173-L203)*

### `decodeToBox(line)`

*Takes `line` (`string`); returns `Link | Numbered<ToBox>`.*

Delegates to `numbered(line, toBox)` (Splits a line into a control line or a numbered run frame.).

*Source: [wire.ts:205](../../../../../packages/vibestack/src/remote/wire.ts#L205)*

### `decodeFromBox(line)`

*Takes `line` (`string`); returns `Numbered<FromBox> | Link`.*

Delegates to `numbered(line, fromBox)` (Splits a line into a control line or a numbered run frame.).

*Source: [wire.ts:206](../../../../../packages/vibestack/src/remote/wire.ts#L206)*

### `isMs(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is a number and the value is a valid number and the value exceeds 0.

*Source: [wire.ts:208](../../../../../packages/vibestack/src/remote/wire.ts#L208)*

### `isLifetime(value)`

*Takes `value`; returns `boolean`.*

Returns false if `!isRecord(value)`, then returns whether `isMs(value.ceilingMs)` and `isMs(value.stallMs)` when the value is a result, otherwise returns whether the value is a service and `isMs(value.orphanMs)`.

*Source: [wire.ts:210–214](../../../../../packages/vibestack/src/remote/wire.ts#L210-L214)*

### `isStayOn(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and `Array.isArray(value.argv)` and the value's argv is non-empty and `value.argv.every…`.

*Source: [wire.ts:216–217](../../../../../packages/vibestack/src/remote/wire.ts#L216-L217)*

### `isPackRemote(value)`

*Takes `value`; returns `boolean`.*

Returns whether `isRecord(value)` and the value's API URL is a string and the value's token is a string and `…`.

*Source: [wire.ts:219–220](../../../../../packages/vibestack/src/remote/wire.ts#L219-L220)*

### `isRunRequest(run)`

*Takes `run`; returns `boolean`.*

Returns whether `isRecord(run)` and `isName(run.repoKey)` and `isName(run.key)` and `isSha(run.state)` and `isSha(run.…`.

*Source: [wire.ts:222–229](../../../../../packages/vibestack/src/remote/wire.ts#L222-L229)*

### `toBox(frame)`

*Takes `frame` (`Record<string, unknown>`); returns `ToBox`.*

- Returns `{ t: "start", run: frame.run }` if the frame's t is "start" and `isRunRequest(frame.run)`.
- Returns `{ t: "pushed", state: frame.state, ref: frame.ref }` if the frame's t is "pushed" and `isSha(frame.state)` and the frame's reference is a string and `/^refs\/vs\/[A-Za-z0-9._/-]+$/.test(frame.ref)`.
- Returns `{ t: "stdin", data: frame.data }` if the frame's t is "stdin" and the frame's data is a string.
- Returns `{ t: "stdin-end" }` if the frame's t is "stdin-end".
- Returns `{ t: "token", token: frame.token }` if the frame's t is "token" and the frame's token is not set or the frame's token is a string.
- Returns `{ t: "signal", name: frame.name }` if the frame's t is "signal" and the frame's name is "SIGINT" or the frame's name is "SIGTERM".
- Returns `{ t: "detach" }` if the frame's t is "detach".
- Returns `{ t: "bye" }` if the frame's t is "bye".
- Throws an error (`unexpected frame from client: ${String(frame.t)}`).

*Source: [wire.ts:231–241](../../../../../packages/vibestack/src/remote/wire.ts#L231-L241)*

### `fromBox(frame)`

*Takes `frame` (`Record<string, unknown>`); returns `FromBox`.*

- Branches on the frame's t:
  When `"need"`:
    - Returns `{ t: "need", state: frame.state, repo: frame.repo }` if `isSha(frame.state)` and the frame's repository is a string.
  When `"ask-token"`:
    - Returns `{ t: "ask-token" }`.
  When `"phase"`:
    - Returns the frame if the frame's phase is a string and the phases (`PHASES`) already contains the frame's phase and the frame's detail is a string.
  When `"out"`:
  When `"err"`:
    - Returns `{ t: frame.t, data: frame.data }` if the frame's data is a string.
  When `"port"`:
    - Returns `{ t: "port", port: frame.port as number, open: frame.open }` if `Number.isInteger(frame.port)` and the frame's open is a boolean.
  When `"synced"`:
    - Returns `{ t: "synced", state: frame.state }` if `isSha(frame.state)`.
  When `"stay-on"`:
    - Returns `{ t: "stay-on", by: frame.by, why: frame.why }` if the frame's by is "self" or the frame's by is "laptop" and the frame's why is a string.
  When `"result"`:
    - Returns `{ t: "result", base: frame.base, result: frame.result, ref: frame.ref }` if `isSha(frame.base)` and `isSha(frame.result)` and the frame's reference is a string.
  When `"exit"`:
    - Returns the frame if `isRecord(frame.record)` and `Number.isInteger(frame.record.exitCode)`.
  When `"fatal"`:
    - Returns `{ t: "fatal", message: frame.message }` if the frame's message is a string.
- Throws an error (`unexpected frame from box: ${String(frame.t)}`).

*Source: [wire.ts:245–259](../../../../../packages/vibestack/src/remote/wire.ts#L245-L259)*

### `MAX_LINE_BYTES`

*Returns `number`.*

Sets the maximum line bytes (`MAX_LINE_BYTES`) to 16 MB.

*Source: [wire.ts:261](../../../../../packages/vibestack/src/remote/wire.ts#L261)*

### `lineReader(onLine, options?)`

Splits a byte stream into lines and hands each complete one to `onLine`.

*Takes `onLine` (`(line: string) => void`) and optional `options` (`{ maxLength?: number; onOverflow?: (error: Error) => void }`); returns `(chunk: Buffer | string) => void`.*

- Sets the maximum length to `options.maxLength ?? MAX_LINE_BYTES`.
- Sets the decoder to `new StringDecoder("utf8")`.
- Sets the pending to "".
- Sets the overflowed to false.
- Returns if the overflowed exists.
- Updates `pending += typeof chunk === "string" ? chunk : decoder.write(chunk)`.
- Sets the offset to 0.
- Calls `pending.indexOf("\n", offset)`.
- While the newline is at least 0:
  - When the newline minus the offset exceeds the maximum length:
    - Updates the overflowed to true.
    - Updates the pending to "".
    - Sets the error to `new Error(`wire line exceeds ${maxLength} character limit`)`.
    - When `options.onOverflow`:
      - Calls `options.onOverflow(error)`.
      - Returns.
    - Throws `error`.
  - Calls `pending.slice(offset, newline)`.
  - Updates the offset to `newline + 1`.
  - If `line.trim()`, calls `onLine(line)`.
  - Updates the newline to `pending.indexOf("\n", offset)`.
- If the offset exceeds 0, updates the pending to `pending.slice(offset)`.
- When the pending's length exceeds the maximum length:
  - Updates the overflowed to true.
  - Updates the pending to "".
  - Sets the error to `new Error(`wire line exceeds ${maxLength} character limit`)`.
  - When `options.onOverflow`:
    - Calls `options.onOverflow(error)`.
    - Returns.
  - Throws `error`.

*Source: [wire.ts:264–296](../../../../../packages/vibestack/src/remote/wire.ts#L264-L296)*
