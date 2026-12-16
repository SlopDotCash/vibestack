# Module Specification: `sync.vibe`

- **Source:** `examples/fullstack/src/web/sync.vibe` (VibeLang (`.vibe` pre-lowering), rev `130d07e6955b`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `Unanswered` | payload `{ cause: unknown }` | `sync.vibe:L17` |
| export service | `Tab` | `readonly changes: Stream.Stream<Client>`; `get(): Client!!`; `dispatch(event: Event): boolean!!`; `edit(op: Op): void!!`; `enqueue(op: Op): void!!`; `send(p: Pending): void!Unanswered`; `refresh(): void!Unanswered`; `goOnline(): void!!`; `listen(): void!!` | `sync.vibe:L19-L29` |
| schema | `Verdict` | `readonly ok: boolean; readonly seq: number` | `sync.vibe:L47` |
| export interface | `SyncOptions` | readonly `retry?: Duration.Input`, readonly `responseTimeout?: Duration.Input` | `sync.vibe:L12-L15` |

## Behaviors

### `newId` (exported function)

- **Inputs:** `name: string`, `c: Client`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${name}-${c.made + 1}``.

<details>
<summary>Details & Provenance (`sync.vibe:L31-L33`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/fullstack/src/web/sync.vibe:31-33` (offsets `1090..1181`, hash `a777c8cb4521`)

</details>

### `parseSseFrameData` (exported function)

- **Inputs:** `frame: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `dataLines` to `[]`.
2. **Loops (for-of)** over `const line of frame.split(/\r?\n/)`:
   1. **If** `line.startsWith(":")`:
      1. **[Opaque expression]** `continue` (`sync.vibe:L38`).
   2. **If** `line.startsWith("data:")`:
      1. Stores as `value`: Calls `line.slice("data:".length)`.
      2. Calls `dataLines.push(value.startsWith(" ") ? value.slice(1) : value)`.
3. Returns `dataLines.length > 0 ? dataLines.join("\n") : undefined`.

<details>
<summary>Details & Provenance (`sync.vibe:L35-L45`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `examples/fullstack/src/web/sync.vibe:35-45` (offsets `1183..1599`, hash `062b52b75e48`)

</details>

### `open` (exported function)

- **Inputs:** `base: string`, `name: string`, `options?: SyncOptions`
- **Contract (declared/inferred):** Returns `Effect<{ changes: any; get: () => any; dispatch: (event: Event) => Effect<boolean, never, never>; edit(op: Op): Effect<void, never, never>; enqueue(op: Op): Effect<void, never, ne…`

**Execution sequence:**
1. Sets `retry` to `options?.retry ?? RETRY`.
2. Sets `responseTimeout` to `options?.responseTimeout ?? RESPONSE_TIMEOUT`.
3. Stores as `client`: Calls `HttpClient.mapRequest(HttpClient.filterStatusOk(try HttpClient.HttpClient), HttpClientR…`.
4. Stores as `held`: Acquires service `Machine`.
5. Stores as `sending`: Runs `Semaphore.make(1)`.
6. Sets `needsFlush` to `false`.
7. Sets `get` to `() => held.get()`.
8. Sets `asked` to `<A, E>(answer: Effect.Effect<A, E, never>) => mapError(timeout(answer, responseTime…`.
9. **Defines helper** `dispatch(event)`:
   1. Stores as `sent`: **Runs protected scope** with failure handling:
      1. Calls `held.send(event)`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
   2. Returns `sent !== undefined`.
10. **Defines helper** `hear(type, said)`:
   1. **If** `typeof said !== "object" || said === null`:
      1. **Fails (typed)** with `new NotAnEvent({ input: said })`.
   2. **Runs protected scope** with failure handling:
      1. Calls `held.receive({ ...said, type })`.
      **On failure** (`any failure`): handles via `(error) => $gen(function* () { return (yield* $run($gen(function* () { void error; { if (error is Rejected) { return un…`.
11. **Defines helper** `send(p)`:
   1. Sets `request` to `{ type: "request", client: name, seq: p.seq, op: p.op }`.
   2. Stores as `said`: Runs `( (yield* $run($try(client.execute( (yield* $run($try(HttpClientRequest.bodyJso…`.
   3. Stores as `{ ok, seq }`: Runs `Schema.decodeUnknownEffect(Verdict)(said)`.
   4. **If** `seq !== request.seq`:
      1. **Fails (typed)** with `new NotAnEvent({ input: said })`.
   5. Runs `hear(ok ? "receiveAck" : "receiveRefusal", said)`.
12. **Defines helper** `refresh()`:
   1. Runs `hear("receiveSnapshot", (yield* $run($try(( try client.get(snapshotRoute.path)).json))))`.
13. Sets `drain` to `()=> { return $gen(function* () { do { needsFlush = false while (true) { const { on…`.
14. Stores as `flush`: Calls `Semaphore.withPermit(sending, drain)`.
15. Sets `flushIfIdle` to `()=> { return $gen(function* () { needsFlush = true ;(yield* $run($try(Semaphore.wi…`.
16. **Defines helper** `pushes()`:
   1. Stores as `response`: Runs `client.get(streamRoute.path)`.
   2. Sets `buffered` to `""`.
   3. **Loops (for-of)** over `const read of (yield* $eachStream(Stream.decodeText(response.st…`:
      1. Sets `combined` to `buffered + read`.
      2. **If** `combined.length > MAX_SSE_BUFFER`:
         1. **Fails (typed)** with `new Unanswered({ cause: "SSE frame exceeded limit" })`.
      3. Stores as `frames`: Calls `combined.split(/\r?\n\r?\n/)`.
      4. Mutates state: buffered = frames.pop() ?? "".
      5. **Loops (for-of)** over `const frame of (yield* $each(frames))`:
         1. Stores as `payload`: Calls `parseSseFrameData(frame)`.
         2. **If** `payload === undefined`:
            1. **[Opaque expression]** `continue ;` (`sync.vibe:L113`).
         3. **Runs protected scope** with failure handling:
            1. Runs `hear("receiveSnapshot", (yield* $run($try(Effect.try(() => JSON.parse(payload))))))`.
            **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
17. Stores as `waitOffline`: Calls `Stream.runHead(Stream.filter(held.changes, (c) => !c.online))`.
18. **Implements service methods:**
   **Method** `edit(op)`:
      1. Runs `dispatch({ type: "queue", op })`.
      2. Runs `flush`.
   **Method** `enqueue(op)`:
      1. Runs `dispatch({ type: "queue", op })`.
      2. Runs `flushIfIdle`.
   **Method** `send(p)`:
      1. Returns result of: Calls `asked(send(p))`.
   **Method** `refresh()`:
      1. Returns result of: Calls `asked(refresh())`.
   **Method** `goOnline()`:
      1. Runs `dispatch({ type: "goOnline" })`.
      2. **Runs protected scope** with failure handling:
         1. Calls `asked(refresh())`.
         **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
      3. Runs `flush`.
   **Method** `listen()`:
      1. **Loops (while)** over `true`:
         1. **If** `!( try get()).online`:
            1. Runs `Stream.runHead(Stream.filter(held.changes, (c) => c.online))`.
            2. **[Opaque expression]** `continue` (`sync.vibe:L145`).
         2. **Races concurrently (first completion wins)**: `()=> { return $gen(function* () { ;(yield* $run($catch(push…`, `waitOffline`
         3. **If** `( try get()).online`:
            1. Waits for retry.

<details>
<summary>Details & Provenance (`sync.vibe:L49-L152`, status: explained)</summary>

- Raw return type: `Effect<{ changes: any; get: () => any; dispatch: (event: Event) => Effect<boolean, never, never>; edit(op: Op): Effect<void, never, never>; enqueue(op: Op): Effect<void, never, ne…`
- Source span: `examples/fullstack/src/web/sync.vibe:49-152` (offsets `1664..5456`, hash `a44249c56917`)

</details>

### `browser` (exported effect_function)

- **Inputs:** `base: string`, `name: string`
- **Contract (declared/inferred):** Provides `any` (requires `any`); may fail with `any`

**Execution sequence:**
1. Returns result of: **Provides dependencies** `FetchHttpClient.layer` to:
   1. Calls `Layer.provideMerge(Layer.effect(Tab, open(base, name)), machine())`.

<details>
<summary>Details & Provenance (`sync.vibe:L154-L156`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<any, any, any>`
- Source span: `examples/fullstack/src/web/sync.vibe:154-156` (offsets `5458..5627`, hash `4b107dc77e32`)

</details>
