# served.vibe

*Source: [examples/fullstack/test/served.vibe](../../../../examples/fullstack/test/served.vibe) · VibeLang · rev `4b310d095fcd`*

## Overview

```mermaid
flowchart LR
    stallNextEvent["stallNextEvent"]
    ServerControl[("ServerControl")]
    dropConnections["dropConnections"]
    send["send"]
    post["post"]
    outcome["outcome"]
    savedIn["savedIn"]
    stallNextEvent --> ServerControl
    dropConnections --> ServerControl
    send --> post
    post --> send
    outcome --> send
    outcome --> savedIn
```

## Data Shapes & Contracts

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`ServerControl`** | `stallNextEvent(): void!!`; `dropConnections(): void!!` | [served.vibe:39–42](../../../../examples/fullstack/test/served.vibe#L39-L42) |

## Behavior

### `node.makeControl(eventsPath)`

*Takes `eventsPath` (text); returns `ControlHandle`.*

- Sets the instance to nothing (`undefined`).
- Sets the stall event to false.
- **`create()`:**
  - Updates the stall event to false.
  - Updates the instance to `createServer()`.
  - Calls `instance.emit.bind(instance)`.
  - Updates `instance.emit = ((event: string, ...args: unknown[]) => { if (event === "re…`.
  - Returns the instance.
- **`stallNextEvent()`** — Updates the stall event to true.
- **`dropConnections()`** — Calls `instance?.closeAllConnections()`.

*Source: [served.vibe:15–35](../../../../examples/fullstack/test/served.vibe#L15-L35)*

### `stallNextEvent()`

Calls `ServerControl.stallNextEvent()` on the `ServerControl` service.

*Source: [served.vibe:44–46](../../../../examples/fullstack/test/served.vibe#L44-L46)*

### `dropConnections()`

Calls `ServerControl.dropConnections()` on the `ServerControl` service.

*Source: [served.vibe:48–50](../../../../examples/fullstack/test/served.vibe#L48-L50)*

### `served(file)`

*Takes `file` (text).*

Delegates to `Layer.fresh(Layer.unwrap(()=> { return $gen(function* () { const handle = makeControl(e…`.

*Source: [served.vibe:52–65](../../../../examples/fullstack/test/served.vibe#L52-L65)*

### `Served`

- Provides `NodeServices.layer` to:
  - Calls `Layer.unwrap(()=> { return $gen(function* () { const dir = (try (try FileSystem.FileSys…`.

*Source: [served.vibe:67–70](../../../../examples/fullstack/test/served.vibe#L67-L70)*

### `send(body, type?)`

*Takes `body` (text) and optional `type` (text).*

Runs `HttpClient.execute(HttpClientRequest.bodyText(HttpClientRequest.post(eventsRoute.instan…`.

*Source: [served.vibe:72–74](../../../../examples/fullstack/test/served.vibe#L72-L74)*

### `post(body)`

*Takes `body`; returns `{ status: any; body: Answer; }`.*

Runs `send( (try Effect.try(() => JSON.stringify(body))))))`, then returns an object containing `status` and `body`.

*Source: [served.vibe:76–79](../../../../examples/fullstack/test/served.vibe#L76-L79)*

### `savedIn(file)`

*Takes `file` (text); returns `Server`.*

Obtains the `FileSystem.FileSystem` service, returns `{ todos: [], version: 0, log: [] }` if `!( try fs.exists(file))`, runs `fs.readFileString(file)`, and runs `Effect.try(() => JSON.parse(text))`.

*Source: [served.vibe:81–86](../../../../examples/fullstack/test/served.vibe#L81-L86)*

### `outcome(file, raw)`

*Takes `file` (text) and `raw`.*

```mermaid
flowchart TD
    s1(["outcome"])
    s2["Effect.try(() = JSON.stringify(raw))"]
    s1 --> s2
    s3["Set before"]
    s2 --> s3
    s4["send(body)"]
    s3 --> s4
    s5{"the response's status is 400?"}
    s4 --> s5
    s6["Return refused"]
    s5 -- "Yes" --> s6
    s7{"the response's status is not 200?"}
    s5 --> s7
    s8["die(new Error(POST ${eventsRoute.instance.p…"]
    s7 -- "Yes" --> s8
    s9["Runs response.json"]
    s7 --> s9
    s10["orDie(decodeEvent( (try Effect.try(() = JSON.…"]
    s9 --> s10
    s11["savedIn(file)"]
    s10 --> s11
    s12["acceptedAs(saved, client, seq, op)"]
    s11 --> s12
    s13{"the ok is not the logged?"}
    s12 --> s13
    s14["die(new Error(POST ${eventsRoute.instance.p…"]
    s13 -- "Yes" --> s14
    s15(["Return saved.log.length before ? accepted …"])
    s13 --> s15
```

- Runs `Effect.try(() => JSON.stringify(raw))`.
- Sets the before to `( try savedIn(file)).log.length`.
- Runs `send(body)`.
- Returns "refused" if the response's status is 400.
- If the response's status is not 200, runs `die(new Error(`POST ${eventsRoute.instance.path} answered ${response.status}`))`.
- Runs `response.json`.
- Runs `orDie(decodeEvent( (try Effect.try(() => JSON.parse(body)))))))`.
- Runs `savedIn(file)`.
- Calls `acceptedAs(saved, client, seq, op)`.
- If the ok is not the logged, runs `die(new Error(`POST ${eventsRoute.instance.path} answered ok: ${ok}, but the log says $…`.
- Returns whether the saved's log length exceeds `before ? "accepted" as const : "refused" as const`.

*Source: [served.vibe:88–100](../../../../examples/fullstack/test/served.vibe#L88-L100)*
