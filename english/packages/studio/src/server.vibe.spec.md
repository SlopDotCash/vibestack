# server.vibe

*Source: [packages/studio/src/server.vibe](../../../../packages/studio/src/server.vibe) · VibeLang · rev `50e130abc4a0`*

## Data Shapes & Contracts

### `Project` *(Data Shape)* · [server.vibe:26](../../../../packages/studio/src/server.vibe#L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **name** | text | required |
| **root** | text | required |

### `Agent` *(Data Shape)* · [server.vibe:29–34](../../../../packages/studio/src/server.vibe#L29-L34)

An agent the studio can start on the sync prompt, and the link that opens its app on the same prompt.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required |
| **command** | function returning `[string, string[]]` | required |
| **link** | function returning text | optional |

### `Job` *(Data Shape)* · [server.vibe:56](../../../../packages/studio/src/server.vibe#L56)

The process behind the session's job, and what it printed. The last of each kind is kept, for its log.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **fiber** | `Fiber.Fiber<void>` | optional |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`Refused`** | A request this server does not take, with its HTTP status. (payload `{ status: number; message: string; conflicts?: string[] }`) | [server.vibe:59](../../../../packages/studio/src/server.vibe#L59) |
| **`NotServing`** | `.studio/serving.json` names no Studio of the project that answers. (payload `{ cause: unknown }`) | [server.vibe:764](../../../../packages/studio/src/server.vibe#L764) |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Kind`** | type | "check", "agent", "accept", or "build" | [server.vibe:54](../../../../packages/studio/src/server.vibe#L54) |
| **`SpawnCommand`** | type | `[string, string[]]` or `ParsedCommand` | [server.vibe:167](../../../../packages/studio/src/server.vibe#L167) |

## Behavior

### `encodePart(s)`

*Takes `s` (text); returns text.*

- Tries to delegates to `encodeURIComponent(s)`; if that fails, returns `s`.

*Source: [server.vibe:35](../../../../packages/studio/src/server.vibe#L35)*

### `stringifyJson(value, space?)`

*Takes `value` and optional `space` (number); returns text.*

- Tries to returns JSON.stringify(value, null, space) ?? "null; if that fails, returns "null".

*Source: [server.vibe:36](../../../../packages/studio/src/server.vibe#L36)*

### `formatUsd(value)`

*Takes `value`; returns text.*

- Tries to parses `value).toFixed(2` as a number; if that fails, delegates to `String(value)`.

*Source: [server.vibe:37](../../../../packages/studio/src/server.vibe#L37)*

### `AGENTS`

| Key | Value |
| :--- | :--- |
| `claude` | { label: "Claude Code", command: ({ check }) => ["claude", ["-p", "… |
| `codex` | { label: "Codex", command: ({ root }) => ["codex", ["exec", "--json… |

*Source: [server.vibe:39–52](../../../../packages/studio/src/server.vibe#L39-L52)*

### `readable(line)`

A line of an agent's JSON output, as a person would want to read it; undefined for bookkeeping.

*Takes `line` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readable"])
    s2["Set e"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Set clip(s, n)"]
    s3 --> s4
    s5{"e is an assistant?"}
    s4 --> s5
    s6["Return (e.message?.content ?? []).map((c: a…"]
    s5 -- "Yes" --> s6
    s7{"e is a result?"}
    s5 --> s7
    s8["Return ${e.is_error ? ✗ failed : ✓ done}${e…"]
    s7 -- "Yes" --> s8
    s9["Set item"]
    s7 --> s9
    s10{"the e's type is item.completed and the item…?"}
    s9 --> s10
    s11["clip(item.text ?? )"]
    s10 -- "Yes" --> s11
    s12{"the e's type is item.started and the item's…?"}
    s10 --> s12
    s13["Return ▸ ${clip(item.command ?? , 200)}"]
    s12 -- "Yes" --> s13
    s14{"the e's type is item.completed and the item…?"}
    s12 --> s14
    s15["Return ▸ edit ${(item.changes ?? []).map((c…"]
    s14 -- "Yes" --> s15
    s16{"the e's type is item.completed and the item…?"}
    s14 --> s16
    s17["Return ! ${clip(item.message ?? )}"]
    s16 -- "Yes" --> s17
    s18{"the e's type is turn.failed or e is an error?"}
    s16 --> s18
    s19["Return ✗ ${clip(e.error?.message ?? e.messa…"]
    s18 -- "Yes" --> s19
    s20(["Return undefined"])
    s18 --> s20
```

- Sets `e` to nothing (`undefined`).
- Tries to updates `e` to `JSON.parse(line)`; if that fails, returns the line.
- Helper **`clip(s, n)`** — Calls `Array.from(s)`, then returns whether the chars' length exceeds `n ? chars.slice(0, n).join("") + " …" : s`.
- Returns `(e.message?.content ?? []).map((c: any) => c.type === "text" ? clip(c.text) : c.type === …` if `e` is an assistant.
- Returns ``${e.is_error ? "✗ failed" : "✓ done"}${e.total_cost_usd ? ` · $${formatUsd(e.total_cost_…` if `e` is a result.
- Sets the item to the e's item.
- If the e's type is "item.completed" and the item's type is "agent_message", delegates to `clip(item.text ?? "")`.
- Returns ``▸ ${clip(item.command ?? "", 200)}`` if the e's type is "item.started" and the item's type is "command_execution".
- Returns ``▸ edit ${(item.changes ?? []).map((c: any) => c.path).join(", ")}`` if the e's type is "item.completed" and the item's type is "file_change".
- Returns ``! ${clip(item.message ?? "")}`` if the e's type is "item.completed" and the item's type is "error".
- Returns ``✗ ${clip(e.error?.message ?? e.message ?? line)}`` when the e's type is "turn.failed" or `e` is an error, otherwise returns nothing (`undefined`).

*Source: [server.vibe:62–79](../../../../packages/studio/src/server.vibe#L62-L79)*

### `messageOf(e)`

What went wrong, to show.

*Takes `e`.*

Returns whether `e instanceof Error` or `e instanceof Refused ? e.message : String(e)`.

*Source: [server.vibe:82](../../../../packages/studio/src/server.vibe#L82)*

### `json(status, body)`

*Takes `status` (number) and `body`; returns `HttpServerResponse.HttpServerResponse`.*

- Tries to delegates to `HttpServerResponse.jsonUnsafe(body, { status, headers: { "cache-control": "no-store" } …`; if that fails, responds with TEXT `stringifyJson(body)` ({ status, headers: { "content-type": "a…).

*Source: [server.vibe:84–87](../../../../packages/studio/src/server.vibe#L84-L87)*

### `TYPES`

| Key | Value |
| :--- | :--- |
| `.html` | "text/html; charset=utf-8" |
| `.js` | "text/javascript; charset=utf-8" |
| `.css` | "text/css; charset=utf-8" |
| `.svg` | "image/svg+xml" |

*Source: [server.vibe:88](../../../../packages/studio/src/server.vibe#L88)*

### `STUDIO_SECURITY_HEADERS`

| Key | Value |
| :--- | :--- |
| `content-security-policy` | "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-in… |
| `x-content-type-options` | "nosniff" |

*Source: [server.vibe:89–92](../../../../packages/studio/src/server.vibe#L89-L92)*

### `protoRefused(e)`

*Takes `e`; returns `Refused`.*

Returns `e instanceof PrototypeError ? new Refused({ status: e.status, message: e.message }) : new…`.

*Source: [server.vibe:94](../../../../packages/studio/src/server.vibe#L94)*

### `parseJsonBody(request, maxBytes?)`

*Takes `request` (`HttpServerRequest.HttpServerRequest`) and optional `maxBytes` (number); can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["parseJsonBody"])
    s2{"the content-type header is not application/…?"}
    s1 --> s2
    s3["Fail: HTTP 415 (send application/json) via …"]
    s2 -- "Yes" --> s3
    s4["Number(request.headers[content-length])"]
    s2 --> s4
    s5{"the declared is a valid number exceeding th…?"}
    s4 --> s5
    s6["Fail: HTTP 413 (request body too large) via…"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
    s8{"the UTF-8 byte size of the text exceeds the…?"}
    s7 --> s8
    s9["Fail: HTTP 413 (request body too large) via…"]
    s8 -- "Yes" --> s9
    s10["Set body"]
    s8 --> s10
    s11{"the body is not an object?"}
    s10 --> s11
    s12["Fail: HTTP 400 (the body is not a JSON obje…"]
    s11 -- "Yes" --> s12
    s13(["Return body"])
    s11 --> s13
```

- Fails with HTTP 415 ("send application/json") via `Refused` if the `content-type` header is not "application/json".
- Parses the `content-length` header as a number.
- Fails with HTTP 413 ("request body too large") via `Refused` if the declared is a valid number exceeding the maximum bytes.
- Tries to read `request.text`; if that fails, fails with HTTP 400 ("could not read request body") via `Refused`.
- Fails with HTTP 413 ("request body too large") via `Refused` if the UTF-8 byte size of the text exceeds the maximum bytes.
- Sets the body to `text ? (try Effect.try({ try: () => JSON.parse(text), catch: () => new Refused({ st…`.
- Fails with HTTP 400 ("the body is not a JSON object") via `Refused` if the body is not an object.
- Returns the body.

*Source: [server.vibe:98–109](../../../../packages/studio/src/server.vibe#L98-L109)*

### `handlePrototypeRequest(projects, protoToken, request, url, host)`

*Takes `projects` (list of `Project`), `protoToken` (text), `request` (`HttpServerRequest.HttpServerRequest`), `url` (`URL`), and `host` (text); returns `HttpServerResponse.HttpServerResponse`; can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["handlePrototypeRequest"])
    s2{"the request's method is neither GET nor HEAD?"}
    s1 --> s2
    s3["Fail: HTTP 405 (method not allowed) via Ref…"]
    s2 -- "Yes" --> s3
    s4["Set origin"]
    s2 --> s4
    s5{"the request comes from a different origin?"}
    s4 --> s5
    s6["Fail: HTTP 403 (cross-origin requests are n…"]
    s5 -- "Yes" --> s6
    s7["Set referer"]
    s5 --> s7
    s8{"the referer exists?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["/^\/prototypes\/([a-f0-9]{32})\/(.*)$/.exec(u…"]
    s8 --> s10
    s11{"the token match is missing or !matchesProto…?"}
    s10 --> s11
    s12["Fail: HTTP 403 (invalid prototype token) vi…"]
    s11 -- "Yes" --> s12
    s13["/^(\d+)\/(.+)$/.exec(tokenMatch[2])"]
    s11 --> s13
    s14{"the match is missing?"}
    s13 --> s14
    s15["Fail: HTTP 404 (not found) via Refused"]
    s14 -- "Yes" --> s15
    s16["Number(match[1])"]
    s14 --> s16
    s17{"the slot is not an integer or the slot is b…?"}
    s16 --> s17
    s18["Fail: HTTP 404 (no such project) via Refused"]
    s17 -- "Yes" --> s18
    s19["Protected scope + error handlers"]
    s17 --> s19
    s20["Protected scope + error handlers"]
    s19 --> s20
    s21["Set headers"]
    s20 --> s21
    s22{"the request's method is HEAD?"}
    s21 --> s22
    s23["HttpServerResponse.empty({ status: 200, hea…"]
    s22 -- "Yes" --> s23
    s24["HttpServerResponse.uint8Array(asset.body, { c…"]
    s22 --> s24
```

- Fails with HTTP 405 ("method not allowed") via `Refused` if the request's method is neither "GET" nor "HEAD".
- Sets the origin to the `origin` header.
- Fails with HTTP 403 ("cross-origin requests are not allowed") via `Refused` if the request comes from a different origin.
- Sets the referer to the `referer` header.
- When the referer exists:
  - Tries to call `Effect.try(() => new URL(referer).origin)`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - Fails with HTTP 403 ("cross-site requests are not allowed") via `Refused` if the referer origin is not `http://${host}`.
- Calls `/^\/prototypes\/([a-f0-9]{32})\/(.*)$/.exec(url.pathname)`.
- Fails with HTTP 403 ("invalid prototype token") via `Refused` if the token match is missing or `!matchesProtoToken(tokenMatch[1], protoToken)`.
- Calls `/^(\d+)\/(.+)$/.exec(tokenMatch[2])`.
- Fails with HTTP 404 ("not found") via `Refused` if the match is missing.
- Parses `match[1]` as a number.
- Fails with HTTP 404 ("no such project") via `Refused` if the slot is not an integer or the slot is below 0 or the slot is at least the projects' length or `String(slot)` is not `match[1]`.
- Tries to call `match[2].split("/").map((part) => decodeURIComponent(part)).join("/")`; if that fails, fails with HTTP 400 ("invalid prototype URL encoding") via `Refused`.
- Tries to call `resolvePrototypeAsset(projects[slot].root, relPath, `http://${host}`)`; if that fails, handles it with `protoRefused`.
- Sets the headers to `asset.isHtml ? { "content-security-policy": `sandbox allow-scripts allow-forms; def…`.
- If the request's method is "HEAD", delegates to `HttpServerResponse.empty({ status: 200, headers: { "content-type": asset.contentType, "…`.
- Delegates to `HttpServerResponse.uint8Array(asset.body, { contentType: asset.contentType, headers })`.

*Source: [server.vibe:109–149](../../../../packages/studio/src/server.vibe#L109-L149)*

### `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`

*Takes `root` (text), `slot` (number), `protoToken` (text), `body`, and `protoTouched` (`PubSub.PubSub<void>`); returns `HttpServerResponse.HttpServerResponse`.*

- Tries to call `mutateProtoNotes(root, body, slot, protoToken)`; if that fails, handles it with `protoRefused`.
- Runs `PubSub.publish(protoTouched, undefined)`.
- Delegates to `json(200, result)`.

*Source: [server.vibe:149–155](../../../../packages/studio/src/server.vibe#L149-L155)*

### `watchPrototypes(root, scope, protoTouched)`

*Takes `root` (text), `scope` (`Scope.Scope`), and `protoTouched` (`PubSub.PubSub<void>`).*

Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { ;(try acquireRelease…`, then starts `()=> { return $gen(function* () { ;(try Stream.runForEach(Stream.debounce(reported, "150 millis…` in the background.

*Source: [server.vibe:155–167](../../../../packages/studio/src/server.vibe#L155-L167)*

### `normalizeCommand(spec)`

*Takes `spec` (`SpawnCommand`); returns `ParsedCommand`.*

Returns `Array.isArray(spec) ? { command: spec[0], args: spec[1], env: {} } : spec`.

*Source: [server.vibe:168–169](../../../../packages/studio/src/server.vibe#L168-L169)*

### `makeSpawner(root)`

A runner bound to `root` and the current `ChildProcessSpawner`, colours off.

*Takes `root` (text); returns `Effect<(spec: SpawnCommand, each: (line: string, out: boolean) => Effect.Effect<void, never, never>, options?: { input?: string; env?: Record<string, string>; }) => Effect<any, ne…`.*

- Obtains the `ChildProcessSpawner` service.
- Within a managed resource scope (scoped resource lifetime):
  - Calls `normalizeCommand(spec)`.
  - Runs `spawner.spawn(ChildProcess.make(program, args, { cwd: root, extendEnv: true, env: { FOR…`.
  - Helper **`lines(stream, out)`** — Delegates to `Stream.runForEach(Stream.splitLines(Stream.decodeText(stream)), (line) => each(line, ou…`.
  - Runs `lines(child.stdout, true)` and `lines(child.stderr, false)` concurrently (up to "unbounded" at a time).
  - Runs `child.exitCode`.

*Source: [server.vibe:172–187](../../../../packages/studio/src/server.vibe#L172-L187)*

### `handleReadOnlyPost(tree, simulator, route, body)`

Handle read-only POST endpoints that do not mutate session state.

*Takes `tree` (`ProjectTree`), `simulator` (`Simulator`), `route` (text), and `body`; returns optional `HttpServerResponse.HttpServerResponse`; can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["handleReadOnlyPost"])
    s2{"the route is /api/graph?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the route is /api/sim?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return undefined"])
    s4 --> s6
```

- When the route is "/api/graph":
  - Fails with HTTP 400 ("file and text are required") via `Refused` if the body's file is not a string or the body's text is not a string.
  - Delegates to `json(200, graphOfDraft(tree, body.file, body.text))`.
- When the route is "/api/sim":
  - Fails with HTTP 400 ("module is required") via `Refused` if the body's module is not a string.
  - Runs `tryPromise({ try: () => simulator.simulate(tree.root, body.module, { state: body.state,…`.
  - Delegates to `json(200, result)`.
- Returns nothing (`undefined`).

*Source: [server.vibe:188–204](../../../../packages/studio/src/server.vibe#L188-L204)*

### `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`

Handle a request other than a POST that needs no session: the Components view's catalog (./page/Components.tsx), absent when the project has none, and the preview; any other is refused.

*Takes `tree` (`ProjectTree`), `slot` (number), `protoToken` (text), `method` (text), `route` (text), and `allowedOrigins` (list of text); returns `HttpServerResponse.HttpServerResponse`; can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["handleReadOnlyGet"])
    s2{"the method is GET and the route is /api/com…?"}
    s1 --> s2
    s3["treeComponents(tree)"]
    s2 -- "Yes" --> s3
    s4{"the method is GET and the route is /api/pre…?"}
    s2 --> s4
    s5["json(200, (try tryPromise({ try: () = studi…"]
    s4 -- "Yes" --> s5
    s6{"the method is GET and the route is /api/pro…?"}
    s4 --> s6
    s7["json(200, (try Effect.try({ try: () = listP…"]
    s6 -- "Yes" --> s7
    s8["Fail: HTTP 405 (method not allowed) via Refused"]
    s6 --> s8
```

- When the method is "GET" and the route is "/api/components":
  - Calls `treeComponents(tree)`.
  - Fails with HTTP 404 ("no component catalog: run the story generator") via `Refused` if the index is missing.
  - Delegates to `json(200, index)`.
- If the method is "GET" and the route is "/api/preview", delegates to `json(200, (try tryPromise({ try: () => studioPreview(tree.root, allowedOrigins), catch:…`.
- If the method is "GET" and the route is "/api/prototypes", delegates to `json(200, (try Effect.try({ try: () => listPrototypes(tree.root, slot, protoToken), cat…`.
- Fails with HTTP 405 ("method not allowed") via `Refused`.

*Source: [server.vibe:205–220](../../../../packages/studio/src/server.vibe#L205-L220)*

### `appendLog(job, line)`

*Takes `job` (`Job`) and `line` (text).*

Appends the line to the job's log, then if the job's log length exceeds the log limit (`LOG_LIMIT`), calls `job.log.splice(0, job.log.length - LOG_LIMIT)`.

*Source: [server.vibe:222–225](../../../../packages/studio/src/server.vibe#L222-L225)*

### `appendAppLog(log, line)`

*Takes `log` (list of text) and `line` (text).*

Appends the line to the log, then if the log's length exceeds the app log limit (`APP_LOG_LIMIT`), calls `log.splice(0, log.length - APP_LOG_LIMIT)`.

*Source: [server.vibe:226–229](../../../../packages/studio/src/server.vibe#L226-L229)*

### `sseFrame(event, data)`

*Takes `event` (text) and `data`; returns text.*

Returns ``event: ${event}\ndata: ${stringifyJson(data)}\n\n``.

*Source: [server.vibe:230](../../../../packages/studio/src/server.vibe#L230)*

### `viewJobs(jobs)`

*Takes `jobs` (map from `Kind` to `Job>`); returns map from `Kind` to `JobView>`.*

Delegates to `Object.fromEntries(Object.entries(jobs).map(([kind, { fiber: _fiber, ...j }]) => [kind,…`.

*Source: [server.vibe:231–232](../../../../packages/studio/src/server.vibe#L231-L232)*

### `parseJsonLine(text)`

*Takes `text` (text).*

- Tries to parses `text` as JSON; if that fails, returns nothing (`undefined`).

*Source: [server.vibe:233](../../../../packages/studio/src/server.vibe#L233)*

### `finishCheckResult(found, custom, now, job, signOff)`

*Takes `found` (optional `Check`), `custom` (yes/no flag), `now` (`Check`), `job` (`Job`), and `signOff` (yes/no flag); returns `{ check?: Check; verdict: Verdict; }`.*

- When the found's next is not undefined:
  - Sets the finished to an object containing `results`, `ok`, `next`, and `finished`.
  - Calls `appendLog(job, found.next)`.
  - Calls `verdictOf(finished.results, { signOff })`.
  - Updates `job.status = verdict === "Failing" ? "failed" : "passed"`.
  - Returns `{ check: finished, verdict }`.
- When the custom exists:
  - Sets the passed to job.status === "passed.
  - Sets the summary to "passed" when the passed exists, otherwise "failed".
  - Returns an object containing `check`, `results`, `stage`, and `ok`.
- Calls `appendLog(job, "the check did not finish")`.
- Updates `job.status = "failed"`.
- Returns `{ verdict: "Failing" }`.

*Source: [server.vibe:235–259](../../../../packages/studio/src/server.vibe#L235-L259)*

### `restoreOwnedFiles(files, path, root, owned, now)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (text), `owned` (map from text to text), and `now` (map from text to text); returns list of text.*

- Filters `[...new Set([...Object.keys(owned), ...Object.keys(now)])]` to items where the entry for `f` in owned is not the entry for `f` in now.
- Walks through each `f` in `(yield* $each(changedFiles))`:
  - When `!(f in owned)`:
    - Runs `files.remove(path.join(root, f))`.
  - Otherwise:
    - Runs `files.makeDirectory(path.dirname(path.join(root, f)), { recursive: true })`.
    - Runs `files.writeFileString(path.join(root, f), owned[f])`.
- Returns the changed files.

*Source: [server.vibe:261–273](../../../../packages/studio/src/server.vibe#L261-L273)*

### `writePublishedFiles(files, path, root, body, disk)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (text), `body` (`Publish`), and `disk` (map from text to text).*

- Walks through each `f` in `(yield* $each(body.files))`:
  - Waits for background task `root` to finish.
  - When its text is not set:
    - Walks through each ext in `(yield* $each([".md", ".proof.dfy"]))`:
      - Runs `files.remove(target.replace(/\.md$/, ext), { force: true })`.
  - Otherwise:
    - When `disk[f.file]` is not its text:
      - Runs `files.makeDirectory(path.dirname(target), { recursive: true })`.
      - Runs `files.writeFileString(target, f.text)`.

*Source: [server.vibe:273–279](../../../../packages/studio/src/server.vibe#L273-L279)*

### `savePublishManifest(files, path, root, state, manifest)`

*Takes `files` (`FileSystem.FileSystem`), `path` (`Path.Path`), `root` (text), `state`, and `manifest` (`{ changes: readonly unknown[] }`).*

- When the manifest's changes length is missing:
  - For each item of [stateFile(root), manifestFile(root)]:
    - Reads `(file) => files.remove(file, { force: true })`.
- Otherwise:
  - Runs `files.makeDirectory(path.dirname(stateFile(root)), { recursive: true })`.
  - Runs `files.writeFileString(stateFile(root), stringifyJson(state, 2) + "\n")`.
  - Runs `files.writeFileString(manifestFile(root), stringifyJson(manifest, 2) + "\n")`.

*Source: [server.vibe:284–294](../../../../packages/studio/src/server.vibe#L284-L294)*

### `watchSpecsDir(root, onWatcher, onChange)`

*Takes `root` (text), `onWatcher` (function returning nothing), and `onChange` (function returning `Effect.Effect<void, unknown, never>`).*

Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { const handle = (try …`, then runs `Stream.runForEach(Stream.debounce(reported, "200 millis"), () => ()=> { return $gen(fun…`.

*Source: [server.vibe:294–302](../../../../packages/studio/src/server.vibe#L294-L302)*

### `makePathChecker()`

*Returns function returning `Effect<boolean, never, never>`.*

Obtains the `ChildProcessSpawner` service, sets the available to `new Map<string, boolean>()`, if the available does not contain the program, saves the program in the available, and looks up the program in the available.

*Source: [server.vibe:305–314](../../../../packages/studio/src/server.vibe#L305-L314)*

### `setDirtyState(session, act, unpublished)`

*Takes `session` (`{ readonly get: () => Effect.Effect<Session, never, never> }`), `act` (function returning `Effect.Effect<Session, Refused, never>`), and `unpublished`; returns `{ session: any; }`; can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["setDirtyState"])
    s2{"the unpublished is not a boolean?"}
    s1 --> s2
    s3["Fail: HTTP 400 (unpublished boolean is requ…"]
    s2 -- "Yes" --> s3
    s4["session.get()"]
    s2 --> s4
    s5{"the unpublished exists and the current's un…?"}
    s4 --> s5
    s6["act({ type: edit })"]
    s5 -- "Yes" --> s6
    s7(["Return { session: try session.get() }"])
    s5 --> s7
```

- Fails with HTTP 400 ("unpublished boolean is required") via `Refused` if the unpublished is not a boolean.
- Runs `session.get()`.
- When the unpublished exists and the current's unpublished is missing:
  - Runs `act({ type: "edit" })`.
- Otherwise:
  - If the unpublished is missing and `current.unpublished`, runs `act({ type: "discard" })`.
- Returns `{ session: try session.get() }`.

*Source: [server.vibe:310–326](../../../../packages/studio/src/server.vibe#L310-L326)*

### `buildEventStream(ticks, sessionChanges, touched, protoTouched, jobFrame, onOpen, onClose)`

*Takes `ticks` (`PubSub.PubSub<void>`), `sessionChanges` (`Stream.Stream<Session>`), `touched` (`PubSub.PubSub<void>`), `protoTouched` (`PubSub.PubSub<void>`), `jobFrame` (function returning `Effect.Effect<string, never, never>`), `onOpen` (function returning `Effect.Effect<void, never, never>`), and `onClose` (function returning `Effect.Effect<void, never, never>`).*

Delegates to `Stream.unwrap(()=> { return $gen(function* () { ;try onOpen() const jobStream = Stream.…`.

*Source: [server.vibe:326–351](../../../../packages/studio/src/server.vibe#L326-L351)*

### `makeTrackedEventStream(ticks, session, touched, protoTouched, lock, discardIfUnpublished, readPayload)`

*Takes `ticks` (`PubSub.PubSub<void>`), `session` (`{ readonly get: () => Effect.Effect<Session, never, never>;…`), `touched` (`PubSub.PubSub<void>`), `protoTouched` (`PubSub.PubSub<void>`), `lock` (`Semaphore.Semaphore`), `discardIfUnpublished` (function returning `Effect.Effect<void, never, never>`), and `readPayload` (function returning `{ revision: number; jobs: Partial<Record<Kind, JobVie…`).*

- Sets the cached revision to -1.
- Sets the cached session to nothing (`undefined`).
- Sets the cached frame to "".
- Sets the active clients to 0.
- Delegates to `buildEventStream( ticks, session.changes, touched, protoTouched, () => ()=> { return $g…`.

*Source: [server.vibe:351–391](../../../../packages/studio/src/server.vibe#L351-L391)*

### `studio(project, slot, agents, tree, protoToken, simulator)`

One project's studio: its session, its jobs, and the HTTP handler its page talks to. Lives as long as the scope.

*Takes `project` (`Project`), `slot` (number), `agents` (map from text to `Agent`), `tree` (`ProjectTree`), `protoToken` (text), and `simulator` (`Simulator`); returns `Effect<{ snapshot: () => Effect.Effect<Snapshot, (PlatformError.PlatformError | Error), never>; handle: (method: string, route: string, request: HttpServerRequest.HttpServerReques…`.*

- Sets `{ root }` to the project.
- Obtains the `FileSystem.FileSystem` service.
- Obtains the `Path.Path` service.
- Obtains the `Scope.Scope` service.
- Runs `makePathChecker()`.
- Runs `Scope.addFinalizer(scope, promise(() => { closeTreeMeta(tree); return closePreview(root…`.
- Sets the waiting to `((yield* $run($catch((()=> { return $gen(function* () { return readManifest(root) }…`.
- Calls `Context.get( (try Layer.build(machine())))), Machine)`.
- Runs `session.send({ type: "resume", changes: waiting })`.
- Sets the jobs to an empty object.
- Sets the check to nothing (`undefined`).
- Calls `specStamp(root)`.
- Sets the last notified to the last heard.
- Sets the spec watcher to nothing (`undefined`).
- Sets the job revision to 0.
- Runs `PubSub.unbounded<void>()`.
- Runs `PubSub.unbounded<void>()`.
- Runs `PubSub.unbounded<void>()`.
- Runs `Semaphore.make(1)`.
- Runs `Semaphore.make(1)`.
- Helper **`changed()`** — Increments the job revision, then runs `PubSub.publish(ticks, undefined)`.
- Helper **`running()`** — Finds the entry in `Object.values(jobs)` whose status matches "running".
- Helper **`failed(job, e)`** — Updates `job.status = "failed"`, then calls `appendLog(job, `✗ ${messageOf(e)}`)`.
- Helper **`halt(job)`:**
  - Updates `job.status = "stopped"`.
  - Updates `job.finished = Date.now()`.
  - If `job.fiber`, runs `Fiber.interrupt(job.fiber)`.
- Helper **`act(event)`:**
  - Tries to call `session.send(event)`; if that fails, fails with `notNow(event.type)`.
- Helper **`notNow(what)`** — Returns `new Refused({ status: 409, message: running() ? `${running()!.label} is still running` : …`.
- For each item of [stateFile(root), manifestFile(root)]:
  - Reads `(file) => files.remove(file, { force: true })`.
- Runs `makeSpawner(root)`.
- Calls `cachedAppMeta(root)`.
- Helper **`refreshAppMeta()`** — Updates the app metadata to `cachedAppMeta(root)`.
- Helper **`run(kind, label, command, input, read, done)`:**
  - Sets the job to an object containing `label`, `started`, and `log`.
  - Updates `jobs[kind] = job`.
  - Sets the last out to "".
  - Updates `job.fiber = (try Effect.forkIn(()=> { return $gen(function* () { const …`.
  - Runs `changed`.
- Sets the app to `{ log: [], runId: 0 }`.
- Helper **`startApp()`:**
  - Calls `refreshAppMeta()`.
  - Calls `devCommand(root)`.
  - Fails with `Refused` if the command is missing.
  - Runs `act({ type: "preview" })`.
  - Sets the run ID to `++app.runId`.
  - Updates `app.url = undefined`.
  - Updates `app.log = []`.
  - Updates `app.fiber = (try Effect.forkIn(()=> { return $gen(function* () { ;(yiel…`.
- Helper **`stopApp()`:**
  - Runs `act({ type: "endPreview" })`.
  - Increments the app's run ID.
  - If `app.fiber`, runs `Fiber.interrupt(app.fiber)`.
  - Runs `changed`.
- Helper **`runCheck()`:**
  - If the jobs's check status is "running", runs `halt(jobs.check)`.
  - Sets the now to `{ results: [] }`.
  - Updates the check to the now.
  - Updates the last heard to `specStamp(root)`.
  - Updates the last notified to the last heard.
  - Flushes the spec watcher to disk.
  - Calls `checkRunCommand(root)`.
  - Runs `run("check", "check", checkCmd, undefined, (text) => { const result = parseJsonLine(tex…`.
- Helper **`snapshot()`:**
  - Tries to returns `{ manifest: readManifest(root), ...readTree(tree) }`; if that fails, returns `Effect.succeed(((e) => ({ problem: e.message, specs: [], review: [], graphs: {}, specDir: specDirOf(roo…`.
  - Sets the context to `{ check: checkCommand(root) }`.
  - Calls `promptFor(read.manifest, context)`.
  - Sets the deeplink prompt to the prompt when the prompt's length is at most the deeplink limit (`DEEPLINK_LIMIT`), otherwise `promptFor(read.manifest, context, DEEPLI…`.
  - Sets the shown to an empty list.
  - Walks through each entry (`id` and `a`) in `(yield* $each(Object.entries(agents)))`:
    - Appends an object containing `id` and `available` to the shown.
  - Serializes concurrent callers (holds 1 permit on `lock`):
    - Returns an object containing `session` and `heard`.
  - Calls `refreshAppMeta()`.
  - Returns an object containing `project`, `signOff`, `prompt`, and `jobs`.
- Helper **`publish(body)`:**
  - Calls `planPublish(root, body)`.
  - Fails with `Refused` if the plan's status is not 200.
  - Runs `session.get()`.
  - Fails with `notNow("publish")` if `!enabled({ ...current, unpublished: true }, { type: "publish", changes: 0 })`.
  - Runs `writePublishedFiles(files, path, root, body, plan.disk)`.
  - Sets `{ manifest }` to the plan.
  - Runs `savePublishManifest(files, path, root, plan.state, manifest)`.
  - If the current's unpublished is missing, runs `act({ type: "edit" })`.
  - Runs `act({ type: "publish", changes: manifest.changes.length })`.
  - Calls `markTreeCitationsDirty(tree)`.
  - Runs `runCheck()`.
  - Returns `{ manifest: manifest.changes.length ? manifest : undefined }`.
- Helper **`sync(name)`:**
  - Sets the agent to the entry for the name in agents when the name is a string and `Object.hasOwn(agents, name)`, otherwise nothing (`undefined`).
  - Fails with `Refused` if the agent is missing.
  - Calls `checkCommand(root)`.
  - Calls `promptFor(readManifest(root), { check })`.
  - Sets the sign off to `{ signOff: signsOff(root) }`.
  - Calls `ownedFiles(root, signOff)`.
  - Calls `agent.command({ root, check })`.
  - Runs `act({ type: "sync" })`.
  - Runs `run("agent", agent.label, command, prompt, readable, (job) => ()=> { return $gen(functi…`.
- Helper **`post(route, body)`:**
  - Branches on the route:
    When `"/api/dirty"`:
      - Runs `setDirtyState(session, act, body.unpublished)`.
    When `"/api/publish"`:
      - Runs `publish(body)`.
    When `"/api/build"`:
      - Calls `buildCommand(root)`.
      - Fails with `Refused` if the command is missing.
      - Runs `act({ type: "build" })`.
      - Runs `run("build", "build", command, undefined, (l) => l, () => ()=> { return $gen(function* …`.
      - Returns an empty object.
    When `"/api/check"`:
      - Runs `act({ type: "check" })`.
      - Runs `runCheck()`.
      - Returns an empty object.
    When `"/api/app"`:
      - Runs `body.start === true ? startApp() : stopApp()`.
      - Returns an empty object.
    When `"/api/agent"`:
      - Runs `sync(body.agent)`.
      - Returns an empty object.
    When `"/api/accept"`:
      - Runs `act({ type: "signOff" })`.
      - Runs `run("accept", "sign-off", specCommand(root, ["accept"]), undefined, (l) => l, () => ()=…`.
      - Returns an empty object.
    When `"/api/stop"`:
      - Runs `act({ type: "stop" })`.
      - Calls `running()`.
      - If the job exists, runs `halt(job)`.
      - Runs `changed`.
      - Returns an empty object.
    When `"/api/synced"`:
      - Runs `act({ type: "markSynced" })`.
      - Runs `clearManifest`.
      - Runs `PubSub.publish(touched, undefined)`.
      - Returns an empty object.
    Default:
      - Fails with HTTP 404 ("not found") via `Refused`.
- Starts `watchSpecsDir(root, (handle) => { specWatcher = handle }, () => lock.withPermits(1)(()=> { retu…` in the background.
- Runs `watchPrototypes(root, scope, protoTouched)`.
- Calls `makeTrackedEventStream( ticks, session, touched, protoTouched, lock, () => ()=> { retur…`.
- **`handle(method, route, request, allowedOrigins)`:**
  - Fails with HTTP 405 ("method not allowed") via `Refused` if the route is "/api/events" and the method is not "GET".
  - If the route is "/api/events", delegates to `HttpServerResponse.stream(events, { contentType: "text/event-stream", headers: { "cache…`.
  - If the method is "GET" and the route is "/api/project", delegates to `json(200, try snapshot())`.
  - If the method is "GET" and the route is "/api/device", delegates to `json(200, (try tryPromise({ try: () => deviceView(root, app.url), catch: (e) => new Ref…`.
  - If the method is not "POST", runs `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`.
  - When the route is "/api/prototypes/notes":
    - Runs `parseJsonBody(request, PROTO_NOTES_MAX_BYTES)`.
    - Serializes concurrent callers (holds 1 permit on `protoLock`):
      - Calls `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`.
  - Runs `parseJsonBody(request)`.
  - Runs `handleReadOnlyPost(tree, simulator, route, body)`.
  - Returns the direct if the direct exists.
  - Delegates to `json(200, (try lock.withPermits(1)(post(route, body))))))`.

*Source: [server.vibe:392–683](../../../../packages/studio/src/server.vibe#L392-L683)*

### `startStudio(projects, open?, port?, agents?)`

The studio's HTTP server on 127.0.0.1, at `port` or the next free one after it. `open` is the project shown first.

*Accepts props `projects` (list of `Project`), optional `open` (text), optional `port` (number), and optional `agents` (map from text to `Agent`); returns `{ url: string; }`.*

- Calls `makeProtoToken()`.
- Within a managed resource scope (acquires sync(() => new Simulator()) and releases via (simulator) => promise(() => simulator.close())):
- Sets the lives to `new Map<string, Effect.Success<ReturnType<typeof studio>>>()`.
- Walks through each entry (`slot` and `p`) in `(yield* $each(projects.entries()))`:
  - Saves the p's ID in the lives.
- Obtains the `FileSystem.FileSystem` service.
- Obtains the `Path.Path` service.
- Runs `tryPromise({ try: () => buildPage(), catch: (e) => new Refused({ status: 500, message: …`.
- Runs `files.realPath(PUBLIC)`.
- Sets the asset cache to `new Map<string, { bytes: Uint8Array; contentType: string; etag: string; cache: stri…`.
- Helper **`serveAsset(entry, ifNoneMatch)`** — Returns whether the if none match is `entry.etag ? HttpServerResponse.empty({ status: 304, headers: { etag: ent…`.
- Sets the server to nothing (`undefined`).
- For let p = port; !server; p++:
  - Updates the server to `(yield* $run($catch(NodeHttpServer.make(createServer, { por…`.
- Sets the at to the server's address port when `"port" in server.address`, otherwise the port.
- Sets the allowed origins to `[`http://localhost:${at}`, `http://127.0.0.1:${at}`]`.
- Helper **`app()`:**
  - Obtains the `HttpServerRequest.HttpServerRequest` service.
  - Calls `request.headers.host?.toLowerCase()`.
  - If the host is missing or `!LOOPBACK_HOST.test(host)`, delegates to `HttpServerResponse.setHeaders(json(403, { error: "use the local studio address" }), STU…`.
  - Tries the following:
    - Tries to call `new URL(request.url, `http://${host}`)`; if that fails, fails with HTTP 400 ("invalid request URL") via `Refused`.
    On failure: returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
  - If the URL is missing, delegates to `HttpServerResponse.setHeaders(json(400, { error: "invalid request URL" }), STUDIO_SECUR…`.
  - When the URL's pathname starts with "/prototypes/":
    - Tries to call `handlePrototypeRequest(projects, protoToken, request, url, host)`; if that fails, returns `Effect.succeed(((e) => HttpServerResponse.setHeaders(json(e instanceof Refused ? e.status : 400, { erro…`.
  - Tries the following:
    - Sets the origin to the `origin` header.
    - Fails with HTTP 403 ("cross-origin requests are not allowed") via `Refused` if the origin is set and the origin is not `http://${host}`.
    - Fails with HTTP 403 ("cross-site requests are not allowed") via `Refused` if the `sec-fetch-site` header is "cross-site".
    - When the request's method is "GET" and the URL's pathname does not start with "/api/":
      - Sets the direction path to "index.html" when the URL's pathname is "/", otherwise `path.normalize(url.pathname).replace(/^([/\\]…`.
      - Calls `url.pathname.startsWith("/assets/")`.
      - Sets the if none match to `request.headers["if-none-match"]`.
      - Looks up the direction path in the asset cache.
      - If the cached exists and the immutable exists, delegates to `serveAsset(cached, ifNoneMatch)`.
      - Builds a temporary path alongside the destination.
      - Tries to call `files.realPath(file)`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
      - Sets the kind to `resolved ? ((yield* $run($catch(files.stat(resolved), ($catchError => Effect.succee…`.
      - Fails with HTTP 404 ("not found") via `Refused` if the resolved is missing or the resolved does not start with publicRoot + path.sep or the kind's type is not "File".
      - Sets the mtime milliseconds to `Option.getOrUndefined(kind.mtime)?.getTime()` (falling back to 0).
      - If the cached exists and the cached's mtime milliseconds is the mtime milliseconds, delegates to `serveAsset(cached, ifNoneMatch)`.
      - Reads file `resolved`.
      - Sets the entry to `{ bytes, etag: `"${bytes.byteLength.toString(36)}-${Math.trunc(mtimeMs).toString(36…`.
      - Saves the direction path in the asset cache.
      - Delegates to `serveAsset(entry, ifNoneMatch)`.
    - If the URL's pathname is "/api/projects", delegates to `json(200, { projects: projects.map(({ id, name }) => ({ id, name })), open })`.
    - Calls `lives.get(url.searchParams.get("project") ?? open)`.
    - Fails with HTTP 404 ("no such project") via `Refused` if the live is missing.
    - Runs `live.handle(request.method, url.pathname, request, [...new Set([...allowedOrigins, `htt…`.
    On failure: returns `Effect.succeed(((e) => json(e instanceof Refused ? e.status : 400, e instanceof Refused && e.conflicts …`.
  - Delegates to `HttpServerResponse.setHeaders(response, STUDIO_SECURITY_HEADERS)`.
- Runs `server.serve(app)`.
- Returns `{ url: `http://localhost:${at}` }`.

*Source: [server.vibe:687–763](../../../../packages/studio/src/server.vibe#L687-L763)*

### `servingAt(root)`

The address `.studio/serving.json` names, when the Studio there answers for `root`.

*Takes `root` (text); can fail with `NotServing`.*

```mermaid
flowchart TD
    s1(["servingAt"])
    s2["Acquires service FileSystem.FileSystem"]
    s1 --> s2
    s3["Acquires service HttpClient.HttpClient"]
    s2 --> s3
    s4["files.readFileString(servingFile(root))"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6{"the URL is not a string?"}
    s5 --> s6
    s7["Fail: NotServing ({ cause: invalid studio a…"]
    s6 -- "Yes" --> s7
    s8["Protected scope + error handlers"]
    s6 --> s8
    s9{"the parsed's protocol is not http: or !LOOP…?"}
    s8 --> s9
    s10["Fail: NotServing"]
    s9 -- "Yes" --> s10
    s11["Set API"]
    s9 --> s11
    s12["Timeout 2 seconds"]
    s11 --> s12
    s13(["Return shown?.project?.root === root ? par…"])
    s12 --> s13
```

- Obtains the `FileSystem.FileSystem` service.
- Obtains the `HttpClient.HttpClient` service.
- Runs `files.readFileString(servingFile(root))`.
- Tries to call `JSON.parse(recorded).url`; if that fails, fails with `NotServing` (`{ cause }`).
- Fails with `NotServing` (`{ cause: "invalid studio address" }`) if the URL is not a string.
- Tries to call `new URL(url)`; if that fails, fails with `NotServing` (`{ cause }`).
- Fails with `NotServing` if the parsed's protocol is not "http:" or `!LOOPBACK_HOST.test(parsed.host.toLowerCase())`.
- Sets the API to `Object.assign(new URL("/api/project?project=.", parsed), { hostname: "127.0.0.1" })…`.
- Runs `( try http.get(api)).json` with a 2 seconds timeout.
- Returns whether the shown's project root is `root ? parsed.href : undefined`.

*Source: [server.vibe:767–780](../../../../packages/studio/src/server.vibe#L767-L780)*

### `serve(cwd, argv)`

`spec studio [<directory>] [--port <n>] [--open]`: the selected project's spec tree, open until the program is stopped, its address in `.studio/serving.json` while it serves; opened in the browser from a terminal, or with `--open` (`pnpm dev` under Turborepo). When that file names a Studio of the project that answers, its address is shown and opened, and no second one starts.

*Takes `cwd` (text) and `argv` (list of text); can fail with `Refused`.*

```mermaid
flowchart TD
    s1(["serve"])
    s2["Set opens"]
    s1 --> s2
    s3["Filters argv ((a) = a !== --open)"]
    s2 --> s3
    s4["args.indexOf(--port)"]
    s3 --> s4
    s5["Set port"]
    s4 --> s5
    s6{"the port is set and !(Number.isInteger(port…?"}
    s5 --> s6
    s7["Fail: Refused"]
    s6 -- "Yes" --> s7
    s8["Set directory argument"]
    s6 --> s8
    s9["studioRoot(cwd, dirArg)"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Set URL"]
    s10 --> s11
    s12["Acquires service FileSystem.FileSystem"]
    s11 --> s12
    s13["Acquires service Path.Path"]
    s12 --> s13
    s14["Set serving"]
    s13 --> s14
    s15{"the running is missing?"}
    s14 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17["Logs studio: ${url}"]
    s15 --> s17
    s18{"the running exists?"}
    s17 --> s18
    s19["Logs studio: already serving this project; …"]
    s18 -- "Yes" --> s19
    s20{"the opens exists?"}
    s18 --> s20
    s21["openBrowser(url)"]
    s20 -- "Yes" --> s21
    s22{"the running is missing?"}
    s20 --> s22
    s23["Acquires service Effect.never"]
    s22 -- "Yes" --> s23
```

- Sets the opens to whether `argv.includes("--open")` or `interactive()`.
- Filters the argv to items where `a` is not "--open".
- Calls `args.indexOf("--port")`.
- Sets the port to nothing (`undefined`) when the at is below 0, otherwise `Number(args[at + 1])`.
- Fails with `Refused` if the port is set and `!(Number.isInteger(port) && port >= 0 && port < 65536)`.
- Sets the directory argument to args.find((a, i) => a !== "--port" && (at < 0 || i !== at + 1)) ?? "..
- Calls `studioRoot(cwd, dirArg)`.
- Tries to call `servingAt(root)` (The address `.studio/serving.json` names, when the Studio there answers for `root`.); if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
- Sets the URL to the running (falling back to ``${( (try startStudio({ projects: [{ id: ".", name: projectName(root), r…`).
- Obtains the `FileSystem.FileSystem` service.
- Obtains the `Path.Path` service.
- Sets the serving to stringifyJson({ url }) + "\n.
- When the running is missing:
  - Tries the following:
    - Runs `files.makeDirectory(path.dirname(servingFile(root)), { recursive: true })`.
    - Calls `writeServingFile(root, serving)`.
    - Runs `Scope.addFinalizer(try Scope.Scope, Effect.ignore(()=> { return $gen(function* () { if …`.
    On failure: returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
- Logs ``studio: ${url}``.
- If the running exists, logs `"studio: already serving this project; …`.
- If the opens exists, calls `openBrowser(url)`.
- If the running is missing, obtains the `Effect.never` service.

*Source: [server.vibe:786–808](../../../../packages/studio/src/server.vibe#L786-L808)*
