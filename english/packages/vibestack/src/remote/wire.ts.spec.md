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

Returns `typeof value === "string" && /^[0-9a-f]{32}$/.test(value)`.

*Source: [wire.ts:21](../../../../../packages/vibestack/src/remote/wire.ts#L21)*

### `PING_MS`

How often a linked client acknowledges; also its keepalive.

*Returns `15000`.*

Sets `PING_MS` to `15_000`.

*Source: [wire.ts:135](../../../../../packages/vibestack/src/remote/wire.ts#L135)*

### `LEASE_MS`

A job no client confirmed within this long is dropped: nothing of the user's ran for it.

*Returns `number`.*

Calls `Number(process.env.VS_LEASE_MS ?? 240_000)` (as `LEASE_MS`).

*Source: [wire.ts:137](../../../../../packages/vibestack/src/remote/wire.ts#L137)*

### `encode(frame, n?)`

*Takes `frame` (`ToBox | FromBox | Link`) and optional `n` (`number`); returns `string`.*

Returns `JSON.stringify(n === undefined ? frame : { n, ...frame }) + "\n"`.

*Source: [wire.ts:155](../../../../../packages/vibestack/src/remote/wire.ts#L155)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [wire.ts:158](../../../../../packages/vibestack/src/remote/wire.ts#L158)*

### `isSha(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "string" && SHA.test(value)`.

*Source: [wire.ts:159](../../../../../packages/vibestack/src/remote/wire.ts#L159)*

### `parse(line)`

*Takes `line` (`string`); returns `Record<string, unknown>`.*

Calls `JSON.parse(line)` (as `value`), throws `Error` (``not a frame: ${line.slice(0, 80)}``) if `!isRecord(value)` or `value.t` is not a string, and returns `value`.

*Source: [wire.ts:161–165](../../../../../packages/vibestack/src/remote/wire.ts#L161-L165)*

### `isSeq(value)`

*Takes `value`; returns `boolean`.*

Returns `Number.isSafeInteger(value) && (value as number) >= 0`.

*Source: [wire.ts:167](../../../../../packages/vibestack/src/remote/wire.ts#L167)*

### `isName(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(value)`.

*Source: [wire.ts:168](../../../../../packages/vibestack/src/remote/wire.ts#L168)*

### `isJobPhase(value)`

*Takes `value`; returns `boolean`.*

Returns the result of `PHASES_OF_JOB.has(value)`.

*Source: [wire.ts:170](../../../../../packages/vibestack/src/remote/wire.ts#L170)*

### `numbered(line, decode)`

Splits a line into a control line or a numbered run frame.

*Takes `line` (`string`) and `decode` (`(frame: Record<string, unknown>) => F`); returns `Link | Numbered<F>`.*

- Calls `parse(line)` (as `frame`).
- **Branches on `frame.t`:**
  **When `"hello"`:**
    - Returns `frame.tail === undefined ? { t: "hello", seen: frame.seen, client: frame.client } : { t: …` if `frame.n` is missing and `isSeq(frame.seen)` and `isName(frame.client)` and `frame.tail` is missing or `isSeq(frame.tail)`.
    - Throws `Error` (`"bad hello"`).
  **When `"ack"`:**
    - Returns `frame.run === undefined ? { t: "ack", n: frame.n } : { t: "ack", n: frame.n, run: frame.r…` if `isSeq(frame.n)` and `frame.run` is missing or `frame.run` is a string.
    - Throws `Error` (`"bad ack"`).
  **When `"attached"`:**
    - Returns `{ t: "attached", run: frame.run, startedAt: frame.startedAt, phase: frame.phase, trimmed:…` if `isName(frame.run)` and `isSeq(frame.startedAt)` and `isJobPhase(frame.phase)` and `frame.trimmed` is a boolean.
    - Throws `Error` (`"bad attached"`).
  **When `"left"`:**
    - Returns `{ t: "left", followers: frame.followers }` if `isSeq(frame.followers)`.
    - Throws `Error` (`"bad left"`).
  **When `"down"`:**
    - Returns `{ t: "down", detail: frame.detail }` if `frame.detail` is a string.
    - Throws `Error` (`"bad down"`).
  **When `"gone"`:**
    - Returns `{ t: "gone", why: frame.why }` if `frame.why` is "unknown" or `frame.why` is "restarted".
    - Returns `{ t: "gone", why: "stopped", detail: frame.detail }` if `frame.why` is "stopped" and `frame.detail` is a string.
    - Throws `Error` (`"bad gone"`).
- Sets `{ n, ...rest }` to `frame`.
- Throws `Error` (``unnumbered frame: ${String(frame.t)}``) if `!Number.isSafeInteger(n)` or `(n as number)` is below `1`.
- Returns `{ n: n as number, frame: decode(rest) }`.

*Source: [wire.ts:173–203](../../../../../packages/vibestack/src/remote/wire.ts#L173-L203)*

### `decodeToBox(line)`

*Takes `line` (`string`); returns `Link | Numbered<ToBox>`.*

Returns the result of `numbered(line, toBox)` — Splits a line into a control line or a numbered run frame.

*Source: [wire.ts:205](../../../../../packages/vibestack/src/remote/wire.ts#L205)*

### `decodeFromBox(line)`

*Takes `line` (`string`); returns `Numbered<FromBox> | Link`.*

Returns the result of `numbered(line, fromBox)` — Splits a line into a control line or a numbered run frame.

*Source: [wire.ts:206](../../../../../packages/vibestack/src/remote/wire.ts#L206)*

### `isMs(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "number" && Number.isFinite(value) && value > 0`.

*Source: [wire.ts:208](../../../../../packages/vibestack/src/remote/wire.ts#L208)*

### `isLifetime(value)`

*Takes `value`; returns `boolean`.*

Returns `false` if `!isRecord(value)`, returns `isMs(value.ceilingMs) && isMs(value.stallMs)` if `value.kind` is "result", and returns `value.kind === "service" && isMs(value.orphanMs)`.

*Source: [wire.ts:210–214](../../../../../packages/vibestack/src/remote/wire.ts#L210-L214)*

### `isStayOn(value)`

*Takes `value`; returns `boolean`.*

Returns `isRecord(value) && Array.isArray(value.argv) && value.argv.length > 0 && value.argv.every…`.

*Source: [wire.ts:216–217](../../../../../packages/vibestack/src/remote/wire.ts#L216-L217)*

### `isPackRemote(value)`

*Takes `value`; returns `boolean`.*

Returns `isRecord(value) && typeof value.apiUrl === "string" && typeof value.token === "string" &&…`.

*Source: [wire.ts:219–220](../../../../../packages/vibestack/src/remote/wire.ts#L219-L220)*

### `isRunRequest(run)`

*Takes `run`; returns `boolean`.*

Returns `isRecord(run) && isName(run.repoKey) && isName(run.key) && isSha(run.state) && isSha(run.…`.

*Source: [wire.ts:222–229](../../../../../packages/vibestack/src/remote/wire.ts#L222-L229)*

### `toBox(frame)`

*Takes `frame` (`Record<string, unknown>`); returns `ToBox`.*

- Returns `{ t: "start", run: frame.run }` if `frame.t` is "start" and `isRunRequest(frame.run)`.
- Returns `{ t: "pushed", state: frame.state, ref: frame.ref }` if `frame.t` is "pushed" and `isSha(frame.state)` and `frame.ref` is a string and `/^refs\/vs\/[A-Za-z0-9._/-]+$/.test(frame.ref)`.
- Returns `{ t: "stdin", data: frame.data }` if `frame.t` is "stdin" and `frame.data` is a string.
- Returns `{ t: "stdin-end" }` if `frame.t` is "stdin-end".
- Returns `{ t: "token", token: frame.token }` if `frame.t` is "token" and `frame.token` is null or `frame.token` is a string.
- Returns `{ t: "signal", name: frame.name }` if `frame.t` is "signal" and `frame.name` is "SIGINT" or `frame.name` is "SIGTERM".
- Returns `{ t: "detach" }` if `frame.t` is "detach".
- Returns `{ t: "bye" }` if `frame.t` is "bye".
- Throws `Error`.

*Source: [wire.ts:231–241](../../../../../packages/vibestack/src/remote/wire.ts#L231-L241)*

### `fromBox(frame)`

*Takes `frame` (`Record<string, unknown>`); returns `FromBox`.*

- **Branches on `frame.t`:**
  **When `"need"`:**
    - Returns `{ t: "need", state: frame.state, repo: frame.repo }` if `isSha(frame.state)` and `frame.repo` is a string.
  **When `"ask-token"`:**
    - Returns `{ t: "ask-token" }`.
  **When `"phase"`:**
    - Returns `frame` if `frame.phase` is a string and `PHASES` already contains `frame.phase` and `frame.detail` is a string.
  **When `"out"`:**
  **When `"err"`:**
    - Returns `{ t: frame.t, data: frame.data }` if `frame.data` is a string.
  **When `"port"`:**
    - Returns `{ t: "port", port: frame.port as number, open: frame.open }` if `Number.isInteger(frame.port)` and `frame.open` is a boolean.
  **When `"synced"`:**
    - Returns `{ t: "synced", state: frame.state }` if `isSha(frame.state)`.
  **When `"stay-on"`:**
    - Returns `{ t: "stay-on", by: frame.by, why: frame.why }` if `frame.by` is "self" or `frame.by` is "laptop" and `frame.why` is a string.
  **When `"result"`:**
    - Returns `{ t: "result", base: frame.base, result: frame.result, ref: frame.ref }` if `isSha(frame.base)` and `isSha(frame.result)` and `frame.ref` is a string.
  **When `"exit"`:**
    - Returns `frame` if `isRecord(frame.record)` and `Number.isInteger(frame.record.exitCode)`.
  **When `"fatal"`:**
    - Returns `{ t: "fatal", message: frame.message }` if `frame.message` is a string.
- Throws `Error`.

*Source: [wire.ts:245–259](../../../../../packages/vibestack/src/remote/wire.ts#L245-L259)*

### `MAX_LINE_BYTES`

*Returns `number`.*

Sets `MAX_LINE_BYTES` to `16 * 1024 * 1024`.

*Source: [wire.ts:261](../../../../../packages/vibestack/src/remote/wire.ts#L261)*

### `lineReader(onLine, options?)`

Splits a byte stream into lines and hands each complete one to `onLine`.

*Takes `onLine` (`(line: string) => void`) and optional `options` (`{ maxLength?: number; onOverflow?: (error: Error) => void }`); returns `(chunk: Buffer | string) => void`.*

- Sets `maxLength` to `options.maxLength ?? MAX_LINE_BYTES`.
- Sets `decoder` to `new StringDecoder("utf8")`.
- Sets `pending` to `""`.
- Sets `overflowed` to `false`.
- Returns if `overflowed`.
- Updates `pending += typeof chunk === "string" ? chunk : decoder.write(chunk)`.
- Sets `offset` to `0`.
- Calls `pending.indexOf("\n", offset)` (as `newline`).
- **For newline >= 0:**
  - **If** `newline - offset` exceeds `maxLength`:
    - Updates `overflowed = true`.
    - Updates `pending = ""`.
    - Sets `error` to `new Error(`wire line exceeds ${maxLength} character limit`)`.
    - **If** `options.onOverflow`:
      - Calls `options.onOverflow(error)`.
      - Returns.
    - Throws `error`.
  - Calls `pending.slice(offset, newline)` (as `line`).
  - Updates `offset = newline + 1`.
  - If `line.trim()`, calls `onLine(line)`.
  - Updates `newline = pending.indexOf("\n", offset)`.
- If `offset` exceeds `0`, updates `pending = pending.slice(offset)`.
- **If** `pending.length` exceeds `maxLength`:
  - Updates `overflowed = true`.
  - Updates `pending = ""`.
  - Sets `error` to `new Error(`wire line exceeds ${maxLength} character limit`)`.
  - **If** `options.onOverflow`:
    - Calls `options.onOverflow(error)`.
    - Returns.
  - Throws `error`.

*Source: [wire.ts:264–296](../../../../../packages/vibestack/src/remote/wire.ts#L264-L296)*
