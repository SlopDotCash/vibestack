# server.vibe

*Source: [packages/studio/src/server.vibe](../../../../packages/studio/src/server.vibe) · VibeLang · rev `50e130abc4a0`*

## Types & Contracts

- **`Refused`** *(error)* — A request this server does not take, with its HTTP status. (payload `{ status: number; message: string; conflicts?: string[] }`) · [server.vibe:59](../../../../packages/studio/src/server.vibe#L59)
- **`NotServing`** *(error)* — `.studio/serving.json` names no Studio of the project that answers. (payload `{ cause: unknown }`) · [server.vibe:764](../../../../packages/studio/src/server.vibe#L764)
- **`Project`** *(interface)* — `id: string`, `name: string`, `root: string` · [server.vibe:26](../../../../packages/studio/src/server.vibe#L26)
- **`Agent`** *(interface)* — An agent the studio can start on the sync prompt, and the link that opens its app on the same prompt. (`label: string`, `command: (p: { root: string; check: string }) => [string, string[]]`, `link?: (p: { root: string; prompt: string }) => string`) · [server.vibe:29–34](../../../../packages/studio/src/server.vibe#L29-L34)
- **`Kind`** *(type)* — "check" | "agent" | "accept" | "build" · [server.vibe:54](../../../../packages/studio/src/server.vibe#L54)
- **`Job`** *(interface)* — The process behind the session's job, and what it printed. The last of each kind is kept, for its log. (`fiber?: Fiber.Fiber<void>`) · [server.vibe:56](../../../../packages/studio/src/server.vibe#L56)
- **`SpawnCommand`** *(type)* — [string, string[]] | ParsedCommand · [server.vibe:167](../../../../packages/studio/src/server.vibe#L167)

## Behavior

### `encodePart(s)`

*Takes `s` (`string`); returns `string`.*

- Tries to returns the result of `encodeURIComponent(s)`; if that fails, returns `s`.

*Source: [server.vibe:35](../../../../packages/studio/src/server.vibe#L35)*

### `stringifyJson(value, space?)`

*Takes `value` and optional `space` (`number`); returns `string`.*

- Tries to returns `JSON.stringify(value, null, space) ?? "null"`; if that fails, returns `"null"`.

*Source: [server.vibe:36](../../../../packages/studio/src/server.vibe#L36)*

### `formatUsd(value)`

*Takes `value`; returns `string`.*

- Tries to returns the result of `Number(value).toFixed(2)`; if that fails, returns the result of `String(value)`.

*Source: [server.vibe:37](../../../../packages/studio/src/server.vibe#L37)*

### `readable(line)`

A line of an agent's JSON output, as a person would want to read it; undefined for bookkeeping.

*Takes `line` (`string`); returns `string | undefined`.*

- Sets `e` to `undefined`.
- Tries to updates `e = JSON.parse(line)`; if that fails, returns `line`.
- Sets `clip` to `(s: string, n = 600) => { const chars = Array.from(s); return chars.length > n ? ch…`.
- Returns `(e.message?.content ?? []).map((c: any) => c.type === "text" ? clip(c.text) : c.type === …` if `e.type` is "assistant".
- Returns ``${e.is_error ? "✗ failed" : "✓ done"}${e.total_cost_usd ? ` · $${formatUsd(e.total_cost_…` if `e.type` is "result".
- Sets `item` to `e.item`.
- If `e.type` is "item.completed" and `item?.type` is "agent_message", returns the result of `clip(item.text ?? "")`.
- Returns ``▸ ${clip(item.command ?? "", 200)}`` if `e.type` is "item.started" and `item?.type` is "command_execution".
- Returns ``▸ edit ${(item.changes ?? []).map((c: any) => c.path).join(", ")}`` if `e.type` is "item.completed" and `item?.type` is "file_change".
- Returns ``! ${clip(item.message ?? "")}`` if `e.type` is "item.completed" and `item?.type` is "error".
- Returns ``✗ ${clip(e.error?.message ?? e.message ?? line)}`` if `e.type` is "turn.failed" or `e.type` is "error".
- Returns `undefined`.

*Source: [server.vibe:62–79](../../../../packages/studio/src/server.vibe#L62-L79)*

### `messageOf(e)`

What went wrong, to show.

*Takes `e`.*

Returns `e instanceof Error || e instanceof Refused ? e.message : String(e)`.

*Source: [server.vibe:82](../../../../packages/studio/src/server.vibe#L82)*

### `json(status, body)`

*Takes `status` (`number`) and `body`; returns `HttpServerResponse.HttpServerResponse`.*

- Tries to returns the result of `HttpServerResponse.jsonUnsafe(body, { status, headers: { "cache-control": "no-store" } …`; if that fails, Responds with TEXT `stringifyJson(body)` ({ status, headers: { "content-type": "a…).

*Source: [server.vibe:84–87](../../../../packages/studio/src/server.vibe#L84-L87)*

### `protoRefused(e)`

*Takes `e`; returns `Refused`.*

Returns `e instanceof PrototypeError ? new Refused({ status: e.status, message: e.message }) : new…`.

*Source: [server.vibe:94](../../../../packages/studio/src/server.vibe#L94)*

### `parseJsonBody(request, maxBytes?)`

*Takes `request` (`HttpServerRequest.HttpServerRequest`) and optional `maxBytes` (`number`); can fail with `Refused`.*

- Fails with `Refused` (HTTP 415: "send application/json") if the `content-type` header is not "application/json".
- Calls `Number(request.headers["content-length"])` (as `declared`).
- Fails with `Refused` (HTTP 413: "request body too large") if `declared` is a finite number and `declared` exceeds `maxBytes`.
- Tries to read `request.text` (as `text`); if that fails, fails with `Refused` (HTTP 400: "could not read request body").
- Fails with `Refused` (HTTP 413: "request body too large") if the UTF-8 byte size of `text` exceeds `maxBytes`.
- Sets `body` to `text ? (yield* $run($try(Effect.try({ try: () => JSON.parse(text), catch: () => new…`.
- Fails with `Refused` (HTTP 400: "the body is not a JSON object") if `body` is null or `body` is not an object.
- Returns `body`.

*Source: [server.vibe:98–109](../../../../packages/studio/src/server.vibe#L98-L109)*

### `handlePrototypeRequest(projects, protoToken, request, url, host)`

*Takes `projects` (`readonly Project[]`), `protoToken` (`string`), `request` (`HttpServerRequest.HttpServerRequest`), `url` (`URL`), and `host` (`string`); returns `HttpServerResponse.HttpServerResponse`; can fail with `Refused`.*

- Fails with `Refused` (HTTP 405: "method not allowed") if `request.method` is not "GET" and `request.method` is not "HEAD".
- Sets `origin` to `request.headers.origin`.
- Fails with `Refused` (HTTP 403: "cross-origin requests are not allowed") if `origin` is present and `origin` is not "null" and `origin` is not `http://${host}`.
- Sets `referer` to `request.headers.referer`.
- **If** `referer`:
  - Tries to call `Effect.try(() => new URL(referer).origin)` (as `refererOrigin`); if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - Fails with `Refused` (HTTP 403: "cross-site requests are not allowed") if `refererOrigin` is not `http://${host}`.
- Calls `/^\/prototypes\/([a-f0-9]{32})\/(.*)$/.exec(url.pathname)` (as `tokenMatch`).
- Fails with `Refused` (HTTP 403: "invalid prototype token") if `tokenMatch` is missing or false or `!matchesProtoToken(tokenMatch[1], protoToken)`.
- Calls `/^(\d+)\/(.+)$/.exec(tokenMatch[2])` (as `match`).
- Fails with `Refused` (HTTP 404: "not found") if `match` is missing or false.
- Calls `Number(match[1])` (as `slot`).
- Fails with `Refused` (HTTP 404: "no such project") if `!Number.isInteger(slot)` or `slot` is below `0` or `slot` is at least `projects.length` or `String(slot)` is not `match[1]`.
- Tries to call `match[2].split("/").map((part) => decodeURIComponent(part)).join("/")` (as `relPath`); if that fails, fails with `Refused` (HTTP 400: "invalid prototype URL encoding").
- Tries to call `resolvePrototypeAsset(projects[slot].root, relPath, `http://${host}`)` (as `asset`); if that fails, handles it with `protoRefused`.
- Sets `headers` to `asset.isHtml ? { "content-security-policy": `sandbox allow-scripts allow-forms; def…`.
- If `request.method` is "HEAD", returns the result of `HttpServerResponse.empty({ status: 200, headers: { "content-type": asset.contentType, "…`.
- Returns the result of `HttpServerResponse.uint8Array(asset.body, { contentType: asset.contentType, headers })`.

*Source: [server.vibe:109–149](../../../../packages/studio/src/server.vibe#L109-L149)*

### `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`

*Takes `root` (`string`), `slot` (`number`), `protoToken` (`string`), `body`, and `protoTouched` (`PubSub.PubSub<void>`); returns `HttpServerResponse.HttpServerResponse`.*

- Tries to call `mutateProtoNotes(root, body, slot, protoToken)` (as `result`); if that fails, handles it with `protoRefused`.
- Runs `PubSub.publish(protoTouched, undefined)`.
- Returns the result of `json(200, result)`.

*Source: [server.vibe:149–155](../../../../packages/studio/src/server.vibe#L149-L155)*

### `watchPrototypes(root, scope, protoTouched)`

*Takes `root` (`string`), `scope` (`Scope.Scope`), and `protoTouched` (`PubSub.PubSub<void>`).*

Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { ;(yield* $run($try(a…` (as `reported`), then starts `()=> { return $gen(function* () { ;(yield* $run($try(Stream.runForEach(Stream.debounce(reported…` in the background.

*Source: [server.vibe:155–167](../../../../packages/studio/src/server.vibe#L155-L167)*

### `normalizeCommand(spec)`

*Takes `spec` (`SpawnCommand`); returns `ParsedCommand`.*

Returns `Array.isArray(spec) ? { command: spec[0], args: spec[1], env: {} } : spec`.

*Source: [server.vibe:168–169](../../../../packages/studio/src/server.vibe#L168-L169)*

### `makeSpawner(root)`

A runner bound to `root` and the current `ChildProcessSpawner`, colours off.

*Takes `root` (`string`); returns `Effect<(spec: SpawnCommand, each: (line: string, out: boolean) => Effect.Effect<void, never, never>, options?: { input?: string; env?: Record<string, string>; }) => Effect<any, ne…`.*

- Gets the `ChildProcessSpawner` service (as `spawner`).
- **Within a managed resource scope** (scoped resource lifetime):
  - Calls `normalizeCommand(spec)` (as `{ command: program, args, env: cmdEnv }`).
  - Runs `spawner.spawn(ChildProcess.make(program, args, { cwd: root, extendEnv: true, env: { FOR…` (as `child`).
  - Sets `lines` to `(stream: Stream.Stream<Uint8Array, unknown>, out: boolean) => Stream.runForEach(Str…`.
  - Runs `lines(child.stdout, true)` and `lines(child.stderr, false)` concurrently (up to "unbounded" at a time).
  - Runs `child.exitCode`.

*Source: [server.vibe:172–187](../../../../packages/studio/src/server.vibe#L172-L187)*

### `handleReadOnlyPost(tree, simulator, route, body)`

Handle read-only POST endpoints that do not mutate session state.

*Takes `tree` (`ProjectTree`), `simulator` (`Simulator`), `route` (`string`), and `body`; returns `HttpServerResponse.HttpServerResponse | undefined`; can fail with `Refused`.*

- **If** `route` is "/api/graph":
  - Fails with `Refused` (HTTP 400: "file and text are required") if `body.file` is not a string or `body.text` is not a string.
  - Returns the result of `json(200, graphOfDraft(tree, body.file, body.text))`.
- **If** `route` is "/api/sim":
  - Fails with `Refused` (HTTP 400: "module is required") if `body.module` is not a string.
  - Runs `tryPromise({ try: () => simulator.simulate(tree.root, body.module, { state: body.state,…` (as `result`).
  - Returns the result of `json(200, result)`.
- Returns `undefined`.

*Source: [server.vibe:188–204](../../../../packages/studio/src/server.vibe#L188-L204)*

### `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`

Handle a request other than a POST that needs no session: the Components view's catalog (./page/Components.tsx), absent when the project has none, and the preview; any other is refused.

*Takes `tree` (`ProjectTree`), `slot` (`number`), `protoToken` (`string`), `method` (`string`), `route` (`string`), and `allowedOrigins` (`readonly string[]`); returns `HttpServerResponse.HttpServerResponse`; can fail with `Refused`.*

- **If** `method` is "GET" and `route` is "/api/components":
  - Calls `treeComponents(tree)` (as `index`).
  - Fails with `Refused` (HTTP 404: "no component catalog: run the story generator") if `index` is missing or false.
  - Returns the result of `json(200, index)`.
- If `method` is "GET" and `route` is "/api/preview", returns the result of `json(200, (yield* $run($try(tryPromise({ try: () => studioPreview(tree.root, allowedOri…`.
- If `method` is "GET" and `route` is "/api/prototypes", returns the result of `json(200, (yield* $run($try(Effect.try({ try: () => listPrototypes(tree.root, slot, pro…`.
- Fails with `Refused` (HTTP 405: "method not allowed").

*Source: [server.vibe:205–220](../../../../packages/studio/src/server.vibe#L205-L220)*

### `appendLog(job, line)`

*Takes `job` (`Job`) and `line` (`string`).*

Appends `line` to `job.log`, then if `job.log.length` exceeds `LOG_LIMIT`, calls `job.log.splice(0, job.log.length - LOG_LIMIT)`.

*Source: [server.vibe:222–225](../../../../packages/studio/src/server.vibe#L222-L225)*

### `appendAppLog(log, line)`

*Takes `log` (`string[]`) and `line` (`string`).*

Appends `line` to `log`, then if `log.length` exceeds `APP_LOG_LIMIT`, calls `log.splice(0, log.length - APP_LOG_LIMIT)`.

*Source: [server.vibe:226–229](../../../../packages/studio/src/server.vibe#L226-L229)*

### `sseFrame(event, data)`

*Takes `event` (`string`) and `data`; returns `string`.*

Returns ``event: ${event}\ndata: ${stringifyJson(data)}\n\n``.

*Source: [server.vibe:230](../../../../packages/studio/src/server.vibe#L230)*

### `viewJobs(jobs)`

*Takes `jobs` (`Partial<Record<Kind, Job>>`); returns `Partial<Record<Kind, JobView>>`.*

Returns the result of `Object.fromEntries(Object.entries(jobs).map(([kind, { fiber: _fiber, ...j }]) => [kind,…`.

*Source: [server.vibe:231–232](../../../../packages/studio/src/server.vibe#L231-L232)*

### `parseJsonLine(text)`

*Takes `text` (`string`).*

- Tries to returns the result of `JSON.parse(text)`; if that fails, returns `undefined`.

*Source: [server.vibe:233](../../../../packages/studio/src/server.vibe#L233)*

### `finishCheckResult(found, custom, now, job, signOff)`

*Takes `found` (`Check | undefined`), `custom` (`boolean`), `now` (`Check`), `job` (`Job`), and `signOff` (`boolean`); returns `{ check?: Check; verdict: Verdict; }`.*

- **If** `found?.next` is not `undefined`:
  - Sets `finished` to `{ results: found.results, ok: found.ok, next: found.next, finished: Date.now() }`.
  - Calls `appendLog(job, found.next)`.
  - Calls `verdictOf(finished.results, { signOff })` (as `verdict`).
  - Updates `job.status = verdict === "Failing" ? "failed" : "passed"`.
  - Returns `{ check: finished, verdict }`.
- **If** `custom`:
  - Sets `passed` to `job.status === "passed"`.
  - Sets `summary` to `"passed"` when `passed`, otherwise `"failed"`.
  - Returns `{ check: { results: now.results.length ? now.results : [{ stage: "tests", ok: passed, sum…`.
- Calls `appendLog(job, "the check did not finish")`.
- Updates `job.status = "failed"`.
- Returns `{ verdict: "Failing" }`.

*Source: [server.vibe:235–259](../../../../packages/studio/src/server.vibe#L235-L259)*

### `restoreOwnedFiles(files, path, root, owned, now)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (`string`), `owned` (`Record<string, string>`), and `now` (`Record<string, string>`); returns `string[]`.*

- Calls `[...new Set([...Object.keys(owned), ...Object.keys(now)])].filter((f) => owned[f] !== n…` (as `changedFiles`).
- **For each `f` in `(yield* $each(changedFiles))`:**
  - **If** `!(f in owned)`:
    - Runs `files.remove(path.join(root, f))`.
  - **Otherwise:**
    - Runs `files.makeDirectory(path.dirname(path.join(root, f)), { recursive: true })`.
    - Runs `files.writeFileString(path.join(root, f), owned[f])`.
- Returns `changedFiles`.

*Source: [server.vibe:261–273](../../../../packages/studio/src/server.vibe#L261-L273)*

### `writePublishedFiles(files, path, root, body, disk)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (`string`), `body` (`Publish`), and `disk` (`Record<string, string>`).*

- **For each `f` in `(yield* $each(body.files))`:**
  - Waits for background task `root` to finish (as `target`).
  - **If** `f.text` is null:
    - **For each `ext` in `(yield* $each([".md", ".proof.dfy"]))`:**
      - Runs `files.remove(target.replace(/\.md$/, ext), { force: true })`.
  - **Otherwise:**
    - **If** `disk[f.file]` is not `f.text`:
      - Runs `files.makeDirectory(path.dirname(target), { recursive: true })`.
      - Runs `files.writeFileString(target, f.text)`.

*Source: [server.vibe:273–279](../../../../packages/studio/src/server.vibe#L273-L279)*

### `savePublishManifest(files, path, root, state, manifest)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (`string`), `state`, and `manifest` (`{ changes: readonly unknown[] }`).*

- **If** `manifest.changes.length` is missing or false:
  - **For each item of [stateFile(root), manifestFile(root)]:**
    - Reads `(file) => files.remove(file, { force: true })`.
- **Otherwise:**
  - Runs `files.makeDirectory(path.dirname(stateFile(root)), { recursive: true })`.
  - Runs `files.writeFileString(stateFile(root), stringifyJson(state, 2) + "\n")`.
  - Runs `files.writeFileString(manifestFile(root), stringifyJson(manifest, 2) + "\n")`.

*Source: [server.vibe:284–294](../../../../packages/studio/src/server.vibe#L284-L294)*

### `watchSpecsDir(root, onWatcher, onChange)`

*Takes `root` (`string`), `onWatcher` (`(handle: SpecTreeWatcher) => void`), and `onChange` (`() => Effect.Effect<void, unknown, never>`).*

Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { const handle = (yiel…` (as `reported`), then runs `Stream.runForEach(Stream.debounce(reported, "200 millis"), () => ()=> { return $gen(fun…`.

*Source: [server.vibe:294–302](../../../../packages/studio/src/server.vibe#L294-L302)*

### `makePathChecker()`

*Returns `(program: string) => Effect<boolean, never, never>`.*

Gets the `ChildProcessSpawner` service (as `spawner`), sets `available` to `new Map<string, boolean>()`, if `available` does not contain `program`, saves `program` in `available`, and returns the result of `available.get(program)`.

*Source: [server.vibe:305–314](../../../../packages/studio/src/server.vibe#L305-L314)*

### `setDirtyState(session, act, unpublished)`

*Takes `session` (`{ readonly get: () => Effect.Effect<Session, never, never> }`), `act` (`(event: Event) => Effect.Effect<Session, Refused, never>`), and `unpublished`; returns `{ session: any; }`; can fail with `Refused`.*

- Fails with `Refused` (HTTP 400: "unpublished boolean is required") if `unpublished` is not a boolean.
- Runs `session.get()` (as `current`).
- **If** `unpublished` and `current.unpublished` is missing or false:
  - Runs `act({ type: "edit" })`.
- **Otherwise:**
  - If `unpublished` is missing or false and `current.unpublished`, runs `act({ type: "discard" })`.
- Returns `{ session: try session.get() }`.

*Source: [server.vibe:310–326](../../../../packages/studio/src/server.vibe#L310-L326)*

### `buildEventStream(ticks, sessionChanges, touched, protoTouched, jobFrame, onOpen, onClose)`

*Takes `ticks` (`PubSub.PubSub<void>`), `sessionChanges` (`Stream.Stream<Session>`), `touched` (`PubSub.PubSub<void>`), `protoTouched` (`PubSub.PubSub<void>`), `jobFrame` (`() => Effect.Effect<string, never, never>`), `onOpen` (`() => Effect.Effect<void, never, never>`), and `onClose` (`() => Effect.Effect<void, never, never>`).*

Returns the result of `Stream.unwrap(()=> { return $gen(function* () { ;try onOpen() const jobStream = Stream.…`.

*Source: [server.vibe:326–351](../../../../packages/studio/src/server.vibe#L326-L351)*

### `makeTrackedEventStream(ticks, session, touched, protoTouched, lock, discardIfUnpublished, readPayload)`

*Takes `ticks` (`PubSub.PubSub<void>`), `session` (`{ readonly get: () => Effect.Effect<Session, never, never>;…`), `touched` (`PubSub.PubSub<void>`), `protoTouched` (`PubSub.PubSub<void>`), `lock` (`Semaphore.Semaphore`), `discardIfUnpublished` (`() => Effect.Effect<void, never, never>`), and `readPayload` (`() => { revision: number; jobs: Partial<Record<Kind, JobVie…`).*

- Sets `cachedRevision` to `-1`.
- Sets `cachedSession` to `undefined`.
- Sets `cachedFrame` to `""`.
- Sets `activeClients` to `0`.
- Returns the result of `buildEventStream( ticks, session.changes, touched, protoTouched, () => ()=> { return $g…`.

*Source: [server.vibe:351–391](../../../../packages/studio/src/server.vibe#L351-L391)*

### `studio(project, slot, agents, tree, protoToken, simulator)`

One project's studio: its session, its jobs, and the HTTP handler its page talks to. Lives as long as the scope.

*Takes `project` (`Project`), `slot` (`number`), `agents` (`Record<string, Agent>`), `tree` (`ProjectTree`), `protoToken` (`string`), and `simulator` (`Simulator`); returns `Effect<{ snapshot: () => Effect.Effect<Snapshot, (PlatformError.PlatformError | Error), never>; handle: (method: string, route: string, request: HttpServerRequest.HttpServerReques…`.*

- Sets `{ root }` to `project`.
- Gets the `FileSystem.FileSystem` service (as `files`).
- Gets the `Path.Path` service (as `path`).
- Gets the `Scope.Scope` service (as `scope`).
- Runs `makePathChecker()` (as `onPath`).
- Runs `Scope.addFinalizer(scope, promise(() => { closeTreeMeta(tree); return closePreview(root…`.
- Sets `waiting` to `((yield* $run($catch((()=> { return $gen(function* () { return readManifest(root) }…`.
- Calls `Context.get( (yield* $run($try(Layer.build(machine())))), Machine)` (as `session`).
- Runs `session.send({ type: "resume", changes: waiting })`.
- Sets `jobs` to `{}`.
- Sets `check` to `undefined`.
- Calls `specStamp(root)` (as `lastHeard`).
- Sets `lastNotified` to `lastHeard`.
- Sets `specWatcher` to `undefined`.
- Sets `jobRevision` to `0`.
- Runs `PubSub.unbounded<void>()` (as `ticks`).
- Runs `PubSub.unbounded<void>()` (as `touched`).
- Runs `PubSub.unbounded<void>()` (as `protoTouched`).
- Runs `Semaphore.make(1)` (as `lock`).
- Runs `Semaphore.make(1)` (as `protoLock`).
- Sets `changed` to `()=> { return $gen(function* () { jobRevision++; ;try PubSub.publish(ticks, undefin…`.
- Sets `running` to `() => Object.values(jobs).find((j) => j.status === "running")`.
- Sets `failed` to `(job: Job, e: unknown) => { job.status = "failed"; appendLog(job, `✗ ${messageOf(e)…`.
- Helper **`halt(job)`:**
  - Updates `job.status = "stopped"`.
  - Updates `job.finished = Date.now()`.
  - If `job.fiber`, runs `Fiber.interrupt(job.fiber)`.
- Helper **`act(event)`:**
  - Tries to call `session.send(event)`; if that fails, fails with `notNow(event.type)`.
- Sets `notNow` to `(what: string) => new Refused({ status: 409, message: running() ? `${running()!.lab…`.
- **For each item of [stateFile(root), manifestFile(root)]:**
  - Reads `(file) => files.remove(file, { force: true })`.
- Runs `makeSpawner(root)` (as `spawned`).
- Calls `cachedAppMeta(root)` (as `appMeta`).
- Sets `refreshAppMeta` to `() => { appMeta = cachedAppMeta(root) }`.
- Helper **`run(kind, label, command, input, read, done)`:**
  - Sets `job` to `{ label, status: "running", started: Date.now(), log: [] }`.
  - Updates `jobs[kind] = job`.
  - Sets `lastOut` to `""`.
  - Updates `job.fiber = (yield* $run($try(Effect.forkIn(()=> { return $gen(function…`.
  - Runs `changed`.
- Sets `app` to `{ log: [], runId: 0 }`.
- Helper **`startApp()`:**
  - Calls `refreshAppMeta()`.
  - Calls `devCommand(root)` (as `command`).
  - Fails with `Refused` if `command` is missing or false.
  - Runs `act({ type: "preview" })`.
  - Sets `runId` to `++app.runId`.
  - Updates `app.url = undefined`.
  - Updates `app.log = []`.
  - Updates `app.fiber = (yield* $run($try(Effect.forkIn(()=> { return $gen(function…`.
- Helper **`stopApp()`:**
  - Runs `act({ type: "endPreview" })`.
  - Increments `app.runId`.
  - If `app.fiber`, runs `Fiber.interrupt(app.fiber)`.
  - Runs `changed`.
- Helper **`runCheck()`:**
  - If `jobs.check?.status` is "running", runs `halt(jobs.check)`.
  - Sets `now` to `{ results: [] }`.
  - Updates `check = now`.
  - Updates `lastHeard = specStamp(root)`.
  - Updates `lastNotified = lastHeard`.
  - Flushes `specWatcher` to disk (fsync).
  - Calls `checkRunCommand(root)` (as `{ command: checkCmd, custom }`).
  - Runs `run("check", "check", checkCmd, undefined, (text) => { const result = parseJsonLine(tex…`.
- Helper **`snapshot()`:**
  - Tries to returns `{ manifest: readManifest(root), ...readTree(tree) }` (as `read`); if that fails, returns `Effect.succeed(((e) => ({ problem: e.message, specs: [], review: [], graphs: {}, specDir: specDirOf(roo…`.
  - Sets `context` to `{ check: checkCommand(root) }`.
  - Calls `promptFor(read.manifest, context)` (as `prompt`).
  - Sets `deeplinkPrompt` to `prompt` when `prompt.length` is at most `DEEPLINK_LIMIT`, otherwise `promptFor(read.manifest, context, DEEPLI…`.
  - Sets `shown` to `[]`.
  - **For each `[id, a]` in `(yield* $each(Object.entries(agents)))`:**
    - Appends `{ id, label: a.label, available: (yield* $run($try(onPath(a…` to `shown`.
  - **Serializes concurrent callers** (holds 1 permit on `lock`):
    - Returns `{ session: try session.get(), heard: specStamp(root) === lastHeard }`.
  - Calls `refreshAppMeta()`.
  - Returns `{ project, ...current, ...read, signOff: signsOff(root), prompt, check, jobs: viewJobs(jo…`.
- Helper **`publish(body)`:**
  - Calls `planPublish(root, body)` (as `plan`).
  - Fails with `Refused` if `plan.status` is not `200`.
  - Runs `session.get()` (as `current`).
  - Fails with `notNow("publish")` if `!enabled({ ...current, unpublished: true }, { type: "publish", changes: 0 })`.
  - Runs `writePublishedFiles(files, path, root, body, plan.disk)`.
  - Sets `{ manifest }` to `plan`.
  - Runs `savePublishManifest(files, path, root, plan.state, manifest)`.
  - If `current.unpublished` is missing or false, runs `act({ type: "edit" })`.
  - Runs `act({ type: "publish", changes: manifest.changes.length })`.
  - Calls `markTreeCitationsDirty(tree)`.
  - Runs `runCheck()`.
  - Returns `{ manifest: manifest.changes.length ? manifest : undefined }`.
- Helper **`sync(name)`:**
  - Sets `agent` to `agents[name]` when `name` is a string and `Object.hasOwn(agents, name)`, otherwise `undefined`.
  - Fails with `Refused` if `agent` is missing or false.
  - Calls `checkCommand(root)` (as `check`).
  - Calls `promptFor(readManifest(root), { check })` (as `prompt`).
  - Sets `signOff` to `{ signOff: signsOff(root) }`.
  - Calls `ownedFiles(root, signOff)` (as `owned`).
  - Calls `agent.command({ root, check })` (as `command`).
  - Runs `act({ type: "sync" })`.
  - Runs `run("agent", agent.label, command, prompt, readable, (job) => ()=> { return $gen(functi…`.
- Helper **`post(route, body)`:**
  - **Branches on `route`:**
    **When `"/api/dirty"`:**
      - Runs `setDirtyState(session, act, body.unpublished)`.
    **When `"/api/publish"`:**
      - Runs `publish(body)`.
    **When `"/api/build"`:**
      - Calls `buildCommand(root)` (as `command`).
      - Fails with `Refused` if `command` is missing or false.
      - Runs `act({ type: "build" })`.
      - Runs `run("build", "build", command, undefined, (l) => l, () => ()=> { return $gen(function* …`.
      - Returns `{}`.
    **When `"/api/check"`:**
      - Runs `act({ type: "check" })`.
      - Runs `runCheck()`.
      - Returns `{}`.
    **When `"/api/app"`:**
      - Runs `body.start === true ? startApp() : stopApp()`.
      - Returns `{}`.
    **When `"/api/agent"`:**
      - Runs `sync(body.agent)`.
      - Returns `{}`.
    **When `"/api/accept"`:**
      - Runs `act({ type: "signOff" })`.
      - Runs `run("accept", "sign-off", specCommand(root, ["accept"]), undefined, (l) => l, () => ()=…`.
      - Returns `{}`.
    **When `"/api/stop"`:**
      - Runs `act({ type: "stop" })`.
      - Calls `running()` (as `job`).
      - If `job`, runs `halt(job)`.
      - Runs `changed`.
      - Returns `{}`.
    **When `"/api/synced"`:**
      - Runs `act({ type: "markSynced" })`.
      - Runs `clearManifest`.
      - Runs `PubSub.publish(touched, undefined)`.
      - Returns `{}`.
    **Default:**
      - Fails with `Refused` (HTTP 404: "not found").
- Starts `watchSpecsDir(root, (handle) => { specWatcher = handle }, () => lock.withPermits(1)(()=> { retu…` in the background.
- Runs `watchPrototypes(root, scope, protoTouched)`.
- Calls `makeTrackedEventStream( ticks, session, touched, protoTouched, lock, () => ()=> { retur…` (as `events`).
- **`handle(method, route, request, allowedOrigins)`:**
  - Fails with `Refused` (HTTP 405: "method not allowed") if `route` is "/api/events" and `method` is not "GET".
  - If `route` is "/api/events", returns the result of `HttpServerResponse.stream(events, { contentType: "text/event-stream", headers: { "cache…`.
  - If `method` is "GET" and `route` is "/api/project", returns the result of `json(200, try snapshot())`.
  - If `method` is "GET" and `route` is "/api/device", returns the result of `json(200, (yield* $run($try(tryPromise({ try: () => deviceView(root, app.url), catch: (…`.
  - If `method` is not "POST", runs `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`.
  - **If** `route` is "/api/prototypes/notes":
    - Runs `parseJsonBody(request, PROTO_NOTES_MAX_BYTES)` (as `body`).
    - **Serializes concurrent callers** (holds 1 permit on `protoLock`):
      - Calls `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`.
  - Runs `parseJsonBody(request)` (as `body`).
  - Runs `handleReadOnlyPost(tree, simulator, route, body)` (as `direct`).
  - Returns `direct` if `direct`.
  - Returns the result of `json(200, (yield* $run($try(lock.withPermits(1)(post(route, body))))))`.

*Source: [server.vibe:392–683](../../../../packages/studio/src/server.vibe#L392-L683)*

### `startStudio(projects, open?, port?, agents?)`

The studio's HTTP server on 127.0.0.1, at `port` or the next free one after it. `open` is the project shown first.

*Accepts props `projects` (`Project[]`), optional `open` (`string`), optional `port` (`number`), and optional `agents` (`Record<string, Agent>`); returns `{ url: string; }`.*

- Calls `makeProtoToken()` (as `protoToken`).
- **Within a managed resource scope** (acquires sync(() => new Simulator()) and releases via (simulator) => promise(() => simulator.close())):
- Sets `lives` to `new Map<string, Effect.Success<ReturnType<typeof studio>>>()`.
- **For each `[slot, p]` in `(yield* $each(projects.entries()))`:**
  - Saves `p.id` in `lives`.
- Gets the `FileSystem.FileSystem` service (as `files`).
- Gets the `Path.Path` service (as `path`).
- Runs `tryPromise({ try: () => buildPage(), catch: (e) => new Refused({ status: 500, message: …`.
- Runs `files.realPath(PUBLIC)` (as `publicRoot`).
- Sets `assetCache` to `new Map<string, { bytes: Uint8Array; contentType: string; etag: string; cache: stri…`.
- Sets `serveAsset` to `(entry: { bytes: Uint8Array; contentType: string; etag: string; cache: string }, if…`.
- Sets `server` to `undefined`.
- **For let p = port; !server; p++:**
  - Updates `server = (yield* $run($catch(NodeHttpServer.make(createServer, { por…`.
- Sets `at` to `server.address.port` when `"port" in server.address`, otherwise `port`.
- Sets `allowedOrigins` to `[`http://localhost:${at}`, `http://127.0.0.1:${at}`]`.
- Sets `app` to `()=> { return $gen(function* () { const request = try HttpServerRequest.HttpServerR…`.
- Runs `server.serve(app)`.
- Returns `{ url: `http://localhost:${at}` }`.

*Source: [server.vibe:687–763](../../../../packages/studio/src/server.vibe#L687-L763)*

### `servingAt(root)`

The address `.studio/serving.json` names, when the Studio there answers for `root`.

*Takes `root` (`string`); can fail with `NotServing`.*

- Gets the `FileSystem.FileSystem` service (as `files`).
- Gets the `HttpClient.HttpClient` service (as `http`).
- Runs `files.readFileString(servingFile(root))` (as `recorded`).
- Tries to call `JSON.parse(recorded).url` (as `url`); if that fails, fails with `NotServing` (`{ cause }`).
- Fails with `NotServing` (`{ cause: "invalid studio address" }`) if `url` is not a string.
- Tries to call `new URL(url)` (as `parsed`); if that fails, fails with `NotServing` (`{ cause }`).
- Fails with `NotServing` (`{ cause: "non-loopback studio address" }`) if `parsed.protocol` is not "http:" or `!LOOPBACK_HOST.test(parsed.host.toLowerCase())`.
- Sets `api` to `Object.assign(new URL("/api/project?project=.", parsed), { hostname: "127.0.0.1" })…`.
- Runs `( try http.get(api)).json` with a **2 seconds timeout** (as `shown`).
- Returns `shown?.project?.root === root ? parsed.href : undefined`.

*Source: [server.vibe:767–780](../../../../packages/studio/src/server.vibe#L767-L780)*

### `serve(cwd, argv)`

`spec studio [<directory>] [--port <n>] [--open]`: the selected project's spec tree, open until the program is stopped, its address in `.studio/serving.json` while it serves; opened in the browser from a terminal, or with `--open` (`pnpm dev` under Turborepo). When that file names a Studio of the project that answers, its address is shown and opened, and no second one starts.

*Takes `cwd` (`string`) and `argv` (`string[]`); can fail with `Refused`.*

- Sets `opens` to `argv.includes("--open") || interactive()`.
- Calls `argv.filter((a) => a !== "--open")` (as `args`).
- Calls `args.indexOf("--port")` (as `at`).
- Sets `port` to `undefined` when `at` is below `0`, otherwise `Number(args[at + 1])`.
- Fails with `Refused` if `port` is present and `!(Number.isInteger(port) && port >= 0 && port < 65536)`.
- Sets `dirArg` to `args.find((a, i) => a !== "--port" && (at < 0 || i !== at + 1)) ?? "."`.
- Calls `studioRoot(cwd, dirArg)` (as `root`).
- Tries to call `servingAt(root)` — The address `.studio/serving.json` names, when the Studio there answers for `root`. (as `running`); if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
- Sets `url` to `running ?? `${( (yield* $run($try(startStudio({ projects: [{ id: ".", name: project…`.
- Gets the `FileSystem.FileSystem` service (as `files`).
- Gets the `Path.Path` service (as `path`).
- Sets `serving` to `stringifyJson({ url }) + "\n"`.
- **If** `running` is missing or false:
  - **Tries the following:**
    - Runs `files.makeDirectory(path.dirname(servingFile(root)), { recursive: true })`.
    - Calls `writeServingFile(root, serving)`.
    - Runs `Scope.addFinalizer(try Scope.Scope, Effect.ignore(()=> { return $gen(function* () { if …`.
    **On failure:** returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
- Logs ``studio: ${url}``.
- If `running`, Logs `"studio: already serving this project; …`.
- If `opens`, calls `openBrowser(url)`.
- If `running` is missing or false, gets the `Effect.never` service.

*Source: [server.vibe:786–808](../../../../packages/studio/src/server.vibe#L786-L808)*
