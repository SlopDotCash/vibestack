# sync.vibe

*Source: [examples/fullstack/src/web/sync.vibe](../../../../../examples/fullstack/src/web/sync.vibe) · VibeLang · rev `130d07e6955b`*

## Types & Contracts

- **`Unanswered`** *(error)* — payload `{ cause: unknown }` · [sync.vibe:17](../../../../../examples/fullstack/src/web/sync.vibe#L17)
- **`Tab`** *(service)* — `readonly changes: Stream.Stream<Client>`; `get(): Client!!`; `dispatch(event: Event): boolean!!`; `edit(op: Op): void!!`; `enqueue(op: Op): void!!`; `send(p: Pending): void!Unanswered`; `refresh(): void!Unanswered`; `goOnline(): void!!`; `listen(): void!!` · [sync.vibe:19–29](../../../../../examples/fullstack/src/web/sync.vibe#L19-L29)
- **`Verdict`** *(schema)* — `readonly ok: boolean; readonly seq: number` · [sync.vibe:47](../../../../../examples/fullstack/src/web/sync.vibe#L47)
- **`SyncOptions`** *(interface)* — readonly `retry?: Duration.Input`, readonly `responseTimeout?: Duration.Input` · [sync.vibe:12–15](../../../../../examples/fullstack/src/web/sync.vibe#L12-L15)

## Behavior

### `newId(name, c)`

*Takes `name` (`string`) and `c` (`Client`); returns `string`.*

Returns ``${name}-${c.made + 1}``.

*Source: [sync.vibe:31–33](../../../../../examples/fullstack/src/web/sync.vibe#L31-L33)*

### `parseSseFrameData(frame)`

*Takes `frame` (`string`); returns `string | undefined`.*

- Sets the data lines to an empty list.
- Walks through each line in `frame.split(/\r?\n/)`:
  - When `!(line.startsWith(":"))`:
    - When the line starts with "data:":
      - Calls `line.slice("data:".length)`.
      - Appends `value.startsWith(" ") ? value.slice(1) : value` to the data lines.
- Returns whether the data lines' length exceeds `0 ? dataLines.join("\n") : undefined`.

*Source: [sync.vibe:35–45](../../../../../examples/fullstack/src/web/sync.vibe#L35-L45)*

### `open(base, name, options?)`

*Takes `base` (`string`), `name` (`string`), and optional `options` (`SyncOptions`); returns `Effect<{ changes: any; get: () => any; dispatch: (event: Event) => Effect<boolean, never, never>; edit(op: Op): Effect<void, never, never>; enqueue(op: Op): Effect<void, never, ne…`.*

- Sets the retry to `options?.retry ?? RETRY`.
- Sets the response timeout to `options?.responseTimeout ?? RESPONSE_TIMEOUT`.
- Calls `HttpClient.mapRequest(HttpClient.filterStatusOk(try HttpClient.HttpClient), HttpClientR…`.
- Obtains the `Machine` service.
- Runs `Semaphore.make(1)`.
- Sets the needs flush to false.
- Sets the get to `() => held.get()`.
- Sets the asked to `<A, E>(answer: Effect.Effect<A, E, never>) => mapError(timeout(answer, responseTime…`.
- Helper **`dispatch(event)`:**
  - Tries to call `held.send(event)`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - Returns whether the sent is present.
- Helper **`hear(type, said)`:**
  - Fails with `NotAnEvent` (`{ input: said }`) if the said is not an object or the said is not set.
  - Tries to call `held.receive({ ...said, type })`; if that fails, runs `$gen(function* () { void error; { if (error is Rejected) { return undefined; } } return…`.
- Helper **`send(p)`:**
  - Sets the request to `{ type: "request", client: name, seq: p.seq, op: p.op }`.
  - Runs `( (yield* $run($try(client.execute( (yield* $run($try(HttpClientRequest.bodyJso…`.
  - Runs `Schema.decodeUnknownEffect(Verdict)(said)`.
  - Fails with `NotAnEvent` (`{ input: said }`) if the seq is not the request's seq.
  - Runs `hear(ok ? "receiveAck" : "receiveRefusal", said)`.
- Helper **`refresh()`** — Runs `hear("receiveSnapshot", (yield* $run($try(( try client.get(snapshotRoute.path)).json))))`.
- Sets the drain to `()=> { return $gen(function* () { do { needsFlush = false while (true) { const { on…`.
- Calls `Semaphore.withPermit(sending, drain)`.
- Sets the flush if idle to `()=> { return $gen(function* () { needsFlush = true ;(yield* $run($try(Semaphore.wi…`.
- Helper **`pushes()`:**
  - Runs `client.get(streamRoute.path)`.
  - Sets the buffered to "".
  - Walks through each read in `(yield* $eachStream(Stream.decodeText(response.stream)))`:
    - Sets the combined to `buffered + read`.
    - Fails with `Unanswered` if the combined's length exceeds the maximum sse buffer (`MAX_SSE_BUFFER`).
    - Calls `combined.split(/\r?\n\r?\n/)`.
    - Updates the buffered to frames.pop() ?? ".
    - Walks through each frame in `(yield* $each(frames))`:
      - Calls `parseSseFrameData(frame)`.
      - When the payload is present:
        - Tries to run `hear("receiveSnapshot", (yield* $run($try(Effect.try(() => JSON.parse(payload))))))`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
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

*Takes `base` (`string`) and `name` (`string`).*

- Provides `FetchHttpClient.layer` to:
  - Calls `Layer.provideMerge(Layer.effect(Tab, open(base, name)), machine())`.

*Source: [sync.vibe:154–156](../../../../../examples/fullstack/src/web/sync.vibe#L154-L156)*
