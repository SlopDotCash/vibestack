# wire.ts

*Source: [packages/vibestack/src/remote/wire.ts](../../../../../packages/vibestack/src/remote/wire.ts) · TypeScript · rev `a2880db0d8ab`*

## Overview

```mermaid
flowchart LR
    numbered["numbered"]
    parse["parse"]
    decodeToBox["decodeToBox"]
    toBox["toBox"]
    decodeFromBox["decodeFromBox"]
    fromBox["fromBox"]
    numbered --> parse
    decodeToBox --> numbered
    decodeToBox --> toBox
    decodeFromBox --> numbered
    decodeFromBox --> fromBox
```

## Data Shapes & Contracts

### `StayOn` *(Data Shape)* · [wire.ts:24](../../../../../packages/vibestack/src/remote/wire.ts#L24)

How a box keeps itself on while it has work: run `argv` every `everyMs`, which leaves it on for `idleMs`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **argv** | list of text | required, read-only |
| **everyMs** | number | required, read-only |
| **idleMs** | number | required, read-only |

### `RunRequest` *(Data Shape)* · [wire.ts:26–56](../../../../../packages/vibestack/src/remote/wire.ts#L26-L56)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **agent** | text | required, read-only |
| **repoKey** | text | required, read-only |
| **key** | text | required, read-only |
| **worktree** | text | required, read-only |
| **home** | text | required, read-only |
| **cwd** | text | required, read-only |
| **origin** | text or none | required, read-only |
| **upstream** | `Sha` or none | required, read-only |
| **state** | `Sha` | required, read-only |
| **tree** | `Sha` | required, read-only |
| **head** | `Sha` or none | required, read-only |
| **delivered** | `Sha` or none | required, read-only |
| **argv** | list of text | required, read-only |
| **script** | text or none | required, read-only |
| **env** | `Readonly<Record<string, string>>` | required, read-only |
| **needs** | `Requirements` | required, read-only |
| **job** | `JobKey` | required, read-only |
| **stayOn** | `StayOn` or none | required, read-only |
| **packs** | `PackRemote` or none | required, read-only |

### `RunRecord` *(Data Shape)* · [wire.ts:60–94](../../../../../packages/vibestack/src/remote/wire.ts#L60-L94)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **runId** | text | required, read-only |
| **box** | text | required, read-only |
| **worktree** | text | required, read-only |
| **script** | text or none | required, read-only |
| **argv** | list of text | required, read-only |
| **outcome** | `Outcome` | required, read-only |
| **exitCode** | number | required, read-only |
| **waitedMs** | number | required, read-only |
| **setupMs** | number | required, read-only |
| **durationMs** | number | required, read-only |
| **requestedBytes** | number | required, read-only |
| **limitBytes** | number | required, read-only |
| **peakBytes** | number | required, read-only |
| **cgroupPeakBytes** | number | required, read-only |
| **swapPeakBytes** | number | optional, read-only |
| **oomKills** | number | required, read-only |
| **oomCause** | "limit" or "slice" | optional, read-only |
| **boxMemoryBytes** | number | required, read-only |
| **endedAt** | text | required, read-only |
| **warm** | `WarmReport` | optional, read-only |
| **facts** | `BoxFacts` | optional, read-only |

### `Numbered` *(Data Shape)* · [wire.ts:132](../../../../../packages/vibestack/src/remote/wire.ts#L132)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **n** | number | required, read-only |
| **frame** | `F` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Sha`** | type | text | [wire.ts:17](../../../../../packages/vibestack/src/remote/wire.ts#L17) |
| **`JobKey`** | type | Same worktree, directory, command, environment and files: two starts with one JobKey are one job. (`string & { readonly __job: unique symbol }`) | [wire.ts:20](../../../../../packages/vibestack/src/remote/wire.ts#L20) |
| **`Outcome`** | type | "exited", "oom", "cancelled", or "failed" | [wire.ts:58](../../../../../packages/vibestack/src/remote/wire.ts#L58) |
| **`ToBox`** | type | `{ readonly t: "start"; readonly run: RunRequest } /** A state is in the box's repository under `ref`, which the box deletes once applied. */ \| { readonly t: …` | [wire.ts:96–108](../../../../../packages/vibestack/src/remote/wire.ts#L96-L108) |
| **`JobPhase`** | type | "preparing", "running", or "finished" | [wire.ts:110](../../../../../packages/vibestack/src/remote/wire.ts#L110) |
| **`Link`** | type | Unnumbered, never replayed: opens a link, acknowledges frames, and says whose job it carries. (`{ readonly t: "hello"; readonly seen: number; readonly client: string; readonly tail?: number } /** Client: the last box frame it handled. Box: the last fram…`) | [wire.ts:113–130](../../../../../packages/vibestack/src/remote/wire.ts#L113-L130) |
| **`Phase`** | type | `"seeding" \| "worktree" \| "setup" \| "provision" \| "start" \| "waiting"` | [wire.ts:139](../../../../../packages/vibestack/src/remote/wire.ts#L139) |
| **`FromBox`** | type | `{ readonly t: "need"; readonly state: Sha; readonly repo: string } /** The box is about to fetch from origin and asks for a token to do it with. */ \| { reado…` | [wire.ts:141–153](../../../../../packages/vibestack/src/remote/wire.ts#L141-L153) |

## Behavior

### `isJobKey(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a string and `/^[0-9a-f]{32}$/.test(value)`.

*Source: [wire.ts:21](../../../../../packages/vibestack/src/remote/wire.ts#L21)*

### `PING_MS`

How often a linked client acknowledges; also its keepalive.

*Returns `15000`.*

Sets the ping milliseconds (`PING_MS`) to `15_000`.

*Source: [wire.ts:135](../../../../../packages/vibestack/src/remote/wire.ts#L135)*

### `LEASE_MS`

A job no client confirmed within this long is dropped: nothing of the user's ran for it.

*Returns number.*

Parses `process.env.VS_LEASE_MS ?? 240_000` as a number.

*Source: [wire.ts:137](../../../../../packages/vibestack/src/remote/wire.ts#L137)*

### `encode(frame, n?)`

*Takes `frame` (`ToBox` or `FromBox` or `Link`) and optional `n` (number); returns text.*

Returns JSON.stringify(n === undefined ? frame : { n, ...frame }) + "\n.

*Source: [wire.ts:155](../../../../../packages/vibestack/src/remote/wire.ts#L155)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [wire.ts:158](../../../../../packages/vibestack/src/remote/wire.ts#L158)*

### `isSha(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a string and `SHA.test(value)`.

*Source: [wire.ts:159](../../../../../packages/vibestack/src/remote/wire.ts#L159)*

### `parse(line)`

*Takes `line` (text); returns map from text to any value.*

Parses `line` as JSON, throws an error (`not a frame: ${line.slice(0, 80)}`) if the value is not a record or the value's t is not a string, and returns the value.

*Source: [wire.ts:161–165](../../../../../packages/vibestack/src/remote/wire.ts#L161-L165)*

### `isSeq(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is safe integer and `(value as number)` is at least 0.

*Source: [wire.ts:167](../../../../../packages/vibestack/src/remote/wire.ts#L167)*

### `isName(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a string and `/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(value)`.

*Source: [wire.ts:168](../../../../../packages/vibestack/src/remote/wire.ts#L168)*

### `isJobPhase(value)`

*Takes `value`; returns yes/no flag.*

Delegates to `PHASES_OF_JOB.has(value)`.

*Source: [wire.ts:170](../../../../../packages/vibestack/src/remote/wire.ts#L170)*

### `numbered(line, decode)`

Splits a line into a control line or a numbered run frame.

*Takes `line` (text) and `decode` (function returning `F`); returns `Link` or `Numbered<F>`.*

```mermaid
flowchart TD
    s1(["numbered"])
    s2["parse(line)"]
    s1 --> s2
    s3["match"]
    s2 --> s3
    s4["Set { n, ...rest }"]
    s3 --> s4
    s5{"n is not safe integer or (n as number) is b…?"}
    s4 --> s5
    s6["Fail: an error (unnumbered frame: ${String(…"]
    s5 -- "Yes" --> s6
    s7(["Return { n: n as number, frame: decode(res…"])
    s5 --> s7
```

- Calls `parse(line)`.
- Branches on the frame's t:
  When `"hello"`:
    - Returns whether the frame's tail is `undefined ? { t: "hello", seen: frame.seen, client: frame.client } : { t: …` if the frame's n is missing and the frame's seen is a seq and the frame's client is a name and the frame's tail is missing or the frame's tail is a seq.
    - Throws an error ("bad hello").
  When `"ack"`:
    - Returns whether the frame's run is `undefined ? { t: "ack", n: frame.n } : { t: "ack", n: frame.n, run: frame.r…` if the frame's n is a seq and the frame's run is missing or the frame's run is a string.
    - Throws an error ("bad ack").
  When `"attached"`:
    - Returns an object containing `t`, `run`, `startedAt`, `phase`, and `trimmed` if the frame's run is a name and the frame's started at is a seq and the frame's phase is a job phase and the frame's trimmed is a boolean.
    - Throws an error ("bad attached").
  When `"left"`:
    - Returns `{ t: "left", followers: frame.followers }` if the frame's followers is a seq.
    - Throws an error ("bad left").
  When `"down"`:
    - Returns `{ t: "down", detail: frame.detail }` if the frame's detail is a string.
    - Throws an error ("bad down").
  When `"gone"`:
    - Returns `{ t: "gone", why: frame.why }` if the frame's why is "unknown" or the frame's why is "restarted".
    - Returns an object containing `t`, `why`, and `detail` if the frame's why is "stopped" and the frame's detail is a string.
    - Throws an error ("bad gone").
- Sets `{ n, ...rest }` to the frame.
- Throws an error (`unnumbered frame: ${String(frame.t)}`) if `n` is not safe integer or `(n as number)` is below 1.
- Returns `{ n: n as number, frame: decode(rest) }`.

*Source: [wire.ts:173–203](../../../../../packages/vibestack/src/remote/wire.ts#L173-L203)*

### `decodeToBox(line)`

*Takes `line` (text); returns `Link` or `Numbered<ToBox>`.*

Delegates to `numbered(line, toBox)` (Splits a line into a control line or a numbered run frame.).

*Source: [wire.ts:205](../../../../../packages/vibestack/src/remote/wire.ts#L205)*

### `decodeFromBox(line)`

*Takes `line` (text); returns `Numbered<FromBox>` or `Link`.*

Delegates to `numbered(line, fromBox)` (Splits a line into a control line or a numbered run frame.).

*Source: [wire.ts:206](../../../../../packages/vibestack/src/remote/wire.ts#L206)*

### `isMs(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a number and the value is finite and the value exceeds 0.

*Source: [wire.ts:208](../../../../../packages/vibestack/src/remote/wire.ts#L208)*

### `isLifetime(value)`

*Takes `value`; returns yes/no flag.*

Returns false if the value is not a record, then returns whether the value's ceiling milliseconds is a milliseconds and the value's stall milliseconds is a milliseconds when the value is a result, otherwise returns whether the value is a service and the value's orphan milliseconds is a milliseconds.

*Source: [wire.ts:210–214](../../../../../packages/vibestack/src/remote/wire.ts#L210-L214)*

### `isStayOn(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a record and the value's argv is an array and the value's argv is non-empty and `value.argv.every…`.

*Source: [wire.ts:216–217](../../../../../packages/vibestack/src/remote/wire.ts#L216-L217)*

### `isPackRemote(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is a record and the value's API URL is a string and the value's token is a string and `…`.

*Source: [wire.ts:219–220](../../../../../packages/vibestack/src/remote/wire.ts#L219-L220)*

### `isRunRequest(run)`

*Takes `run`; returns yes/no flag.*

Returns whether the run is a record and the run's repository key is a name and the run's key is a name and the run's state is a sha and `isSha(run.…`.

*Source: [wire.ts:222–229](../../../../../packages/vibestack/src/remote/wire.ts#L222-L229)*

### `toBox(frame)`

*Takes `frame` (map from text to any value); returns `ToBox`.*

```mermaid
flowchart TD
    s1(["toBox"])
    s2{"the frame's t is start and the frame's run …?"}
    s1 --> s2
    s3["Return { t: start, run: frame.run }"]
    s2 -- "Yes" --> s3
    s4{"the frame's t is pushed and the frame's sta…?"}
    s2 --> s4
    s5["Return { t: pushed, state: frame.state, ref…"]
    s4 -- "Yes" --> s5
    s6{"the frame's t is stdin and the frame's data…?"}
    s4 --> s6
    s7["Return { t: stdin, data: frame.data }"]
    s6 -- "Yes" --> s7
    s8{"the frame's t is stdin-end?"}
    s6 --> s8
    s9["Return { t: stdin-end }"]
    s8 -- "Yes" --> s9
    s10{"the frame's t is token and the frame's toke…?"}
    s8 --> s10
    s11["Return { t: token, token: frame.token }"]
    s10 -- "Yes" --> s11
    s12{"the frame's t is signal and the frame's nam…?"}
    s10 --> s12
    s13["Return { t: signal, name: frame.name }"]
    s12 -- "Yes" --> s13
    s14{"the frame's t is detach?"}
    s12 --> s14
    s15["Return { t: detach }"]
    s14 -- "Yes" --> s15
    s16{"the frame's t is bye?"}
    s14 --> s16
    s17["Return { t: bye }"]
    s16 -- "Yes" --> s17
    s18["Fail: an error (unexpected frame from client: $…"]
    s16 --> s18
```

- Returns `{ t: "start", run: frame.run }` if the frame's t is "start" and the frame's run is a run request.
- Returns an object containing `t`, `state`, and `ref` if the frame's t is "pushed" and the frame's state is a sha and the frame's reference is a string and `/^refs\/vs\/[A-Za-z0-9._/-]+$/.test(frame.ref)`.
- Returns `{ t: "stdin", data: frame.data }` if the frame's t is "stdin" and the frame's data is a string.
- Returns `{ t: "stdin-end" }` if the frame's t is "stdin-end".
- Returns `{ t: "token", token: frame.token }` if the frame's t is "token" and the frame's token is not set or the frame's token is a string.
- Returns `{ t: "signal", name: frame.name }` if the frame's t is "signal" and the frame's name is "SIGINT" or the frame's name is "SIGTERM".
- Returns `{ t: "detach" }` if the frame's t is "detach".
- Returns `{ t: "bye" }` if the frame's t is "bye".
- Throws an error (`unexpected frame from client: ${String(frame.t)}`).

*Source: [wire.ts:231–241](../../../../../packages/vibestack/src/remote/wire.ts#L231-L241)*

### `fromBox(frame)`

*Takes `frame` (map from text to any value); returns `FromBox`.*

- Branches on the frame's t:
  When `"need"`:
    - Returns an object containing `t`, `state`, and `repo` if the frame's state is a sha and the frame's repository is a string.
  When `"ask-token"`:
    - Returns `{ t: "ask-token" }`.
  When `"phase"`:
    - Returns the frame if the frame's phase is a string and the phases (`PHASES`) already contains the frame's phase and the frame's detail is a string.
  When `"out"`:
  When `"err"`:
    - Returns `{ t: frame.t, data: frame.data }` if the frame's data is a string.
  When `"port"`:
    - Returns an object containing `t`, `port`, and `open` if the frame's port is an integer and the frame's open is a boolean.
  When `"synced"`:
    - Returns `{ t: "synced", state: frame.state }` if the frame's state is a sha.
  When `"stay-on"`:
    - Returns `{ t: "stay-on", by: frame.by, why: frame.why }` if the frame's by is "self" or the frame's by is "laptop" and the frame's why is a string.
  When `"result"`:
    - Returns an object containing `t`, `base`, `result`, and `ref` if the frame's base is a sha and the frame's result is a sha and the frame's reference is a string.
  When `"exit"`:
    - Returns the frame if the frame's record is a record and the frame's record exit code is an integer.
  When `"fatal"`:
    - Returns `{ t: "fatal", message: frame.message }` if the frame's message is a string.
- Throws an error (`unexpected frame from box: ${String(frame.t)}`).

*Source: [wire.ts:245–259](../../../../../packages/vibestack/src/remote/wire.ts#L245-L259)*

### `MAX_LINE_BYTES`

*Returns number.*

Sets the maximum line bytes (`MAX_LINE_BYTES`) to 16 MB.

*Source: [wire.ts:261](../../../../../packages/vibestack/src/remote/wire.ts#L261)*

### `lineReader(onLine, options?)`

Splits a byte stream into lines and hands each complete one to `onLine`.

*Takes `onLine` (function returning nothing) and optional `options` (`{ maxLength?: number; onOverflow?: (error: Error) => void }`); returns function returning nothing.*

```mermaid
flowchart TD
    s1(["lineReader"])
    s2["Set maximum length"]
    s1 --> s2
    s3["Set decoder"]
    s2 --> s3
    s4["Set pending"]
    s3 --> s4
    s5["Set overflowed"]
    s4 --> s5
    s6{"the overflowed exists?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["pending += typeof chunk === string ? chunk : …"]
    s6 --> s8
    s9["Set offset"]
    s8 --> s9
    s10["pending.indexOf(\n, offset)"]
    s9 --> s10
    s11["For newline = 0"]
    s10 --> s11
    s12{"the offset exceeds 0?"}
    s11 --> s12
    s13["pending = pending.slice(offset)"]
    s12 -- "Yes" --> s13
    s14{"the pending's length exceeds the maximum le…?"}
    s12 --> s14
    s15["overflowed = true"]
    s14 -- "Yes" --> s15
```

- Sets the maximum length to the options' maximum length (falling back to the maximum line bytes (`MAX_LINE_BYTES`)).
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
