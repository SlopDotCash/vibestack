# sync.vibe

*Source: [examples/fullstack/src/web/sync.vibe](../../../../../examples/fullstack/src/web/sync.vibe) · VibeLang · rev `130d07e6955b`*

## Overview

```mermaid
flowchart LR
    open["open"]
    Unanswered["Unanswered (error)"]
    Verdict["Verdict"]
    parseSseFrameData["parseSseFrameData"]
    browser["browser"]
    Tab[("Tab")]
    open --> Unanswered
    open --> Verdict
    open --> parseSseFrameData
    browser --> Tab
    browser --> open
```

## Data Shapes & Contracts

### `SyncOptions` *(Data Shape)* · [sync.vibe:12–15](../../../../../examples/fullstack/src/web/sync.vibe#L12-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **retry** | `Duration.Input` | optional, read-only |
| **responseTimeout** | `Duration.Input` | optional, read-only |

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`Tab`** | `readonly changes: Stream.Stream<Client>`; `get(): Client!!`; `dispatch(event: Event): boolean!!`; `edit(op: Op): void!!`; `enqueue(op: Op): void!!`; `send(p: Pending): void!Unanswered`; `refresh(): void!Unanswered`; `goOnline(): void!!`; `listen(): void!!` | [sync.vibe:19–29](../../../../../examples/fullstack/src/web/sync.vibe#L19-L29) |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`Unanswered`** | payload `{ cause: unknown }` | [sync.vibe:17](../../../../../examples/fullstack/src/web/sync.vibe#L17) |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Verdict`** | schema | ``readonly ok: boolean; readonly seq: number`` | [sync.vibe:47](../../../../../examples/fullstack/src/web/sync.vibe#L47) |

## Behavior

### `newId(name, c)`

*Takes `name` (text) and `c` (`Client`); returns text.*

Returns ``${name}-${c.made + 1}``.

*Source: [sync.vibe:31–33](../../../../../examples/fullstack/src/web/sync.vibe#L31-L33)*

### `parseSseFrameData(frame)`

*Takes `frame` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["parseSseFrameData"])
    s2["Set data lines"]
    s1 --> s2
    s3["For each line in frame.split(/\r?\n/)"]
    s2 --> s3
    s4(["Return dataLines.length 0 ? dataLines.join…"])
    s3 --> s4
```

- Sets the data lines to an empty list.
- Walks through each line in `frame.split(/\r?\n/)`:
  - When `!(line.startsWith(":"))`:
    - When the line starts with "data:":
      - Calls `line.slice("data:".length)`.
      - Appends `value.startsWith(" ") ? value.slice(1) : value` to the data lines.
- Returns whether the data lines' length exceeds `0 ? dataLines.join("\n") : undefined`.

*Source: [sync.vibe:35–45](../../../../../examples/fullstack/src/web/sync.vibe#L35-L45)*

### `open(base, name, options?)`

*Takes `base` (text), `name` (text), and optional `options` (`SyncOptions`); returns `Effect<{ changes: any; get: () => any; dispatch: (event: Event) => Effect<boolean, never, never>; edit(op: Op): Effect<void, never, never>; enqueue(op: Op): Effect<void, never, ne…`.*

```mermaid
flowchart TD
    s1(["open"])
    s2["Set retry"]
    s1 --> s2
    s3["Set response timeout"]
    s2 --> s3
    s4["HttpClient.mapRequest(HttpClient.filterStatus…"]
    s3 --> s4
    s5["Acquires service Machine"]
    s4 --> s5
    s6["Semaphore.make(1)"]
    s5 --> s6
    s7["Set needs flush"]
    s6 --> s7
    s8["Set get()"]
    s7 --> s8
    s9["Set asked(answer)"]
    s8 --> s9
    s10["Set dispatch(event)"]
    s9 --> s10
    s11["Set hear(type, said)"]
    s10 --> s11
    s12["Set send(p)"]
    s11 --> s12
    s13["Set refresh()"]
    s12 --> s13
    s14["Set drain()"]
    s13 --> s14
    s15["Semaphore.withPermit(sending, drain)"]
    s14 --> s15
    s16["Set flushIfIdle()"]
    s15 --> s16
    s17["Set pushes()"]
    s16 --> s17
    s18["Stream.runHead(Stream.filter(held.changes, (c…"]
    s17 --> s18
    s19["service_impl"]
    s18 --> s19
```

- Sets the retry to `options?.retry` (falling back to the retry (`RETRY`)).
- Sets the response timeout to `options?.responseTimeout` (falling back to the response timeout (`RESPONSE_TIMEOUT`)).
- Calls `HttpClient.mapRequest(HttpClient.filterStatusOk(try HttpClient.HttpClient), HttpClientR…`.
- Obtains the `Machine` service.
- Runs `Semaphore.make(1)`.
- Sets the needs flush to false.
- Helper **`get()`** — Delegates to `held.get()`.
- Helper **`asked(answer)`** — Delegates to `mapError(timeout(answer, responseTimeout), (cause) => new Unanswered({ cause }))`.
- Helper **`dispatch(event)`:**
  - Tries to call `held.send(event)`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - Returns whether the sent is present.
- Helper **`hear(type, said)`:**
  - Fails with `NotAnEvent` (`{ input: said }`) if the said is not an object or the said is not set.
  - Tries to call `held.receive({ ...said, type })`; if that fails, runs `$gen(function* () { void error; { if (error is Rejected) { return undefined; } } return…`.
- Helper **`send(p)`:**
  - Sets the request to a `"request"` record with `client`, `seq` and `op`.
  - Runs `( (try client.execute( (try HttpClientRequest.bodyJson(HttpClientRequest.post(e…`.
  - Runs `Schema.decodeUnknownEffect(Verdict)(said)`.
  - Fails with `NotAnEvent` (`{ input: said }`) if the seq is not the request's seq.
  - Runs `hear(ok ? "receiveAck" : "receiveRefusal", said)`.
- Helper **`refresh()`** — Runs `hear("receiveSnapshot", (try ( try client.get(snapshotRoute.path)).json))))`.
- Helper **`drain()`** — Reads `do { needsFlush = false while (true) { const { online, pending: [oldest] } = try get() …`.
- Calls `Semaphore.withPermit(sending, drain)`.
- Helper **`flushIfIdle()`** — Updates the needs flush to true, then runs `Semaphore.withPermitsIfAvailable(sending, 1)(drain)`.
- Helper **`pushes()`:**
  - Runs `client.get(streamRoute.path)`.
  - Sets the buffered to "".
  - Walks through each read in `(yield* $eachStream(Stream.decodeText(response.stream)))`:
    - Sets the combined to `buffered + read`.
    - Fails with `Unanswered` if the combined's length exceeds the maximum sse buffer (`MAX_SSE_BUFFER`).
    - Splits `combined` on /\r?\n\r?\n/.
    - Updates the buffered to frames.pop() ?? ".
    - Walks through each frame in `(yield* $each(frames))`:
      - Calls `parseSseFrameData(frame)`.
      - When the payload is present:
        - Tries to run `hear("receiveSnapshot", (try Effect.try(() => JSON.parse(payload))))))`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
- Calls `Stream.runHead(Stream.filter(held.changes, (c) => !c.online))`.
- **`edit(op)`** — Runs `dispatch({ type: "queue", op })`, then runs `flush`.
- **`enqueue(op)`** — Runs `dispatch({ type: "queue", op })`, then runs `flushIfIdle`.
- **`send(p)`** — Delegates to `asked(send(p))`.
- **`refresh()`** — Delegates to `asked(refresh())`.
- **`goOnline()`:**
  - Runs `dispatch({ type: "goOnline" })`.
  - Tries to call `asked(refresh())`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - Runs `flush`.
- **`listen()`:**
  - While true exists:
    - When `!( try get()).online`:
      - Runs `Stream.runHead(Stream.filter(held.changes, (c) => c.online))`.
      - Skips to the next iteration.
    - Races `()=> { return $gen(function* () { ;(yield* $run($catch(push…` and `waitOffline` and takes whichever finishes first.
    - If `( try get()).online`, waits retry.

*Source: [sync.vibe:49–152](../../../../../examples/fullstack/src/web/sync.vibe#L49-L152)*

### `browser(base, name)`

*Takes `base` (text) and `name` (text).*

- Provides `FetchHttpClient.layer` to:
  - Calls `Layer.provideMerge(Layer.effect(Tab, open(base, name)), machine())`.

*Source: [sync.vibe:154–156](../../../../../examples/fullstack/src/web/sync.vibe#L154-L156)*
