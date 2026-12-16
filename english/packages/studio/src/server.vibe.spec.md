# server.vibe

*Source: [packages/studio/src/server.vibe](../../../../packages/studio/src/server.vibe) · VibeLang · rev `50e130abc4a0`*

This file is the Studio's HTTP shell around `spec/index.md`. Every change to the session is an event sent to the generated `Machine`. This file runs only the jobs the session allows. It also writes specs, keeps the publish manifest and serves the built page.

## Types & Contracts

- **`Refused`** *(error)*: a request this server does not take, with its HTTP status. Its payload is `{ status: number; message: string; conflicts?: string[] }`. · [server.vibe:59](../../../../packages/studio/src/server.vibe#L59)
- **`NotServing`** *(error)*: `.studio/serving.json` names no Studio of this project that answers. Its payload is `{ cause: unknown }`. · [server.vibe:764](../../../../packages/studio/src/server.vibe#L764)
- **`Project`** *(interface)*: `id: string`, `name: string`, `root: string`. · [server.vibe:26](../../../../packages/studio/src/server.vibe#L26)
- **`Agent`** *(interface)*: an agent the Studio can start on the sync prompt, plus an optional deep link that opens the agent's app on the same prompt. · [server.vibe:29–34](../../../../packages/studio/src/server.vibe#L29-L34)
  - `label` is the display name.
  - `command({ root, check })` returns `[program, args]`. The prompt arrives on standard input.
  - `link({ root, prompt })` is optional and returns the deep link.
- **`Kind`** *(type)*: `"check" | "agent" | "accept" | "build"`. · [server.vibe:54](../../../../packages/studio/src/server.vibe#L54)
- **`Job`** *(interface)*: a `JobView` plus the `fiber` running its process. The Studio keeps the last job of each kind so its log stays visible. · [server.vibe:56](../../../../packages/studio/src/server.vibe#L56)
- **`SpawnCommand`** *(type)*: either a `[program, args]` tuple or a `ParsedCommand`. · [server.vibe:167](../../../../packages/studio/src/server.vibe#L167)

There are two built-in agents:

- **`claude`** ("Claude Code"):
  - Runs `claude -p` with stream-JSON output, `--verbose` and `acceptEdits` permission mode.
  - Allows these tools: Read, Edit, Write, Glob, Grep, the project's check command, `pnpm check` and `pnpm exec quint`.
  - Explicitly disallows every form of `accept`: `pnpm accept`, `pnpm run accept`, `npm run accept` and `spec accept`.
  - Its deep link is `claude-cli://open?cwd=…&q=…`.
- **`codex`** ("Codex"):
  - Runs `codex exec --json -s workspace-write -C <root> -`.
  - Its deep link is `codex://new?path=…&prompt=…`.

A deep link carries at most `DEEPLINK_LIMIT` (5000) characters of the prompt.

## Behavior

### `encodePart(s)`

Encodes `s` with `encodeURIComponent` and returns `s` unchanged if encoding throws.

*Source: [server.vibe:35](../../../../packages/studio/src/server.vibe#L35)*

### `stringifyJson(value, space?)`

Converts a value to JSON and never throws. If serialization fails, or produces `undefined`, the result is the string `"null"`.

*Source: [server.vibe:36](../../../../packages/studio/src/server.vibe#L36)*

### `formatUsd(value)`

Formats a value as a number with two decimals. If that throws, it falls back to `String(value)`.

*Source: [server.vibe:37](../../../../packages/studio/src/server.vibe#L37)*

### `readable(line)`

Turns one line of an agent's JSON output into something a person wants to read. It returns `undefined` for bookkeeping events.

- A line that isn't JSON is returned as is.
- Long text is clipped to 600 characters by default, and to 200 for commands. The clip counts Unicode code points and appends ` …`.
- **Claude Code (stream-json):**
  - `assistant` messages: each text block is clipped. Each `tool_use` block becomes `▸ <name> <command | file_path | pattern>`. Blocks are joined with newlines, and an empty result counts as `undefined`.
  - `result`: becomes `✓ done` or `✗ failed`, followed by ` · $<cost>` when `total_cost_usd` is present.
- **Codex (`--json`):**
  - A completed `agent_message` becomes its clipped text.
  - A started `command_execution` becomes `▸ <command>`.
  - A completed `file_change` becomes `▸ edit <paths>`.
  - A completed `error` item becomes `! <message>`.
  - `turn.failed` or `error` becomes `✗ <error.message | message | raw line>`.
- Every other event returns `undefined`.

*Source: [server.vibe:62–79](../../../../packages/studio/src/server.vibe#L62-L79)*

### `messageOf(e)`

Returns the message to show for a failure. An `Error` or a `Refused` shows its `.message`; anything else is shown as `String(e)`.

*Source: [server.vibe:82](../../../../packages/studio/src/server.vibe#L82)*

### `json(status, body)`

Builds a JSON response with `cache-control: no-store`. If the body can't be encoded that way, it falls back to a text response. That response contains `stringifyJson(body)` with `content-type: application/json; charset=utf-8` and the same status.

*Source: [server.vibe:84–87](../../../../packages/studio/src/server.vibe#L84-L87)*

### `protoRefused(e)`

Converts a prototype failure into a `Refused`. A `PrototypeError` keeps its own status and message. Any other failure becomes a 500.

*Source: [server.vibe:94](../../../../packages/studio/src/server.vibe#L94)*

### `parseJsonBody(request, maxBytes?)`

Reads and validates a JSON object body. `maxBytes` defaults to 4 MiB. The checks run in this order:

1. The media type must be `application/json`, compared without parameters and case-insensitively. Otherwise it fails with **415** "send application/json".
2. If `content-length` is a finite number above `maxBytes`, it fails with **413** "request body too large".
3. If the body can't be read, it fails with **400** "could not read request body".
4. If the body's UTF-8 size exceeds `maxBytes`, it fails with **413** "request body too large".
5. An empty body counts as `{}`. Text that isn't valid JSON fails with **400** "the body is not JSON".
6. If the parsed value is `null` or not an object, it fails with **400** "the body is not a JSON object".

*Source: [server.vibe:98–109](../../../../packages/studio/src/server.vibe#L98-L109)*

### `handlePrototypeRequest(projects, protoToken, request, url, host)`

Serves a prototype asset from `/prototypes/<token>/<slot>/<path>`. The guards run in this order:

1. **Method:** only `GET` and `HEAD` are accepted. Anything else fails with **405** "method not allowed".
2. **Origin:** an `Origin` header other than `"null"` or `http://<host>` fails with **403** "cross-origin requests are not allowed".
3. **Referer:** if a `Referer` header is present, its origin must be `http://<host>`. A referer that can't be parsed counts as a mismatch. A mismatch fails with **403** "cross-site requests are not allowed".
4. **Token:** the path must carry a 32-hex-character token that matches `protoToken`. Otherwise it fails with **403** "invalid prototype token".
5. **Shape:** the rest of the path must be `<digits>/<path>`. Otherwise it fails with **404** "not found".
6. **Slot:** the slot must be a canonical integer within `projects`, so leading zeros are rejected. Otherwise it fails with **404** "no such project".
7. **Decoding:** each path segment is URL-decoded. A bad encoding fails with **400** "invalid prototype URL encoding".
8. **Resolution:** the asset is resolved against the project root. Failures are mapped through `protoRefused`.

The response depends on the kind of asset:

- **HTML assets** get a sandboxing CSP (`sandbox allow-scripts allow-forms`) scoped to `http://<host>`, with `frame-ancestors 'self'` and `object-src 'none'`.
- **Other assets** get `access-control-allow-origin` and `vary: Origin`, but only when the origin is `"null"` or `http://<host>`.
- **Every asset** gets `nosniff` and `no-store`.

A `HEAD` request returns 200 with an empty body and the `content-type` and `content-length` headers. A `GET` request returns the bytes.

*Source: [server.vibe:109–149](../../../../packages/studio/src/server.vibe#L109-L149)*

### `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`

Applies a change to the prototype notes; failures go through `protoRefused`. It then signals `protoTouched` so that open pages reload, and returns the result with status 200.

*Source: [server.vibe:149–155](../../../../packages/studio/src/server.vibe#L149-L155)*

### `watchPrototypes(root, scope, protoTouched)`

Watches the prototype tree for the lifetime of `scope`. The watcher is released with the scope. Changes are debounced by 150 ms, and each burst publishes one `protoTouched` signal. The watch runs as a background fiber.

*Source: [server.vibe:155–167](../../../../packages/studio/src/server.vibe#L155-L167)*

### `normalizeCommand(spec)`

Turns a `[program, args]` tuple into `{ command, args, env: {} }`. A `ParsedCommand` passes through unchanged.

*Source: [server.vibe:168–169](../../../../packages/studio/src/server.vibe#L168-L169)*

### `makeSpawner(root)`

Returns a process runner bound to `root` and the current `ChildProcessSpawner`.

- Each child runs in `root` and inherits the environment, with colours forced off (`FORCE_COLOR=0`, `NO_COLOR=1`).
- Extra environment variables layer on top: the caller's `options.env` first, then the command's own `env`.
- `stdin` is ignored unless `options.input` is given, in which case that text is piped in.
- stdout and stderr are decoded and split into lines concurrently. Each line goes to `each(line, isStdout)`.
- The runner resolves to the process's exit code. The child lives in its own scope and is cleaned up when the run ends.

*Source: [server.vibe:172–187](../../../../packages/studio/src/server.vibe#L172-L187)*

### `handleReadOnlyPost(tree, simulator, route, body)`

Handles POST endpoints that don't change the session.

- **`/api/graph`:**
  - `file` and `text` must both be strings. Otherwise it fails with **400** "file and text are required".
  - Returns the graph of the draft.
- **`/api/sim`:**
  - `module` must be a string. Otherwise it fails with **400** "module is required".
  - Runs the simulator with `state`, `event` and `by`. A simulator failure becomes a 500.
- **Any other route** returns `undefined`, so the caller goes on to the session-mutating handlers.

*Source: [server.vibe:188–204](../../../../packages/studio/src/server.vibe#L188-L204)*

### `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`

Handles non-POST requests that need no session.

- **`GET /api/components`:** returns the Components view's catalog. If the project has no catalog, it fails with **404** "no component catalog: run the story generator".
- **`GET /api/preview`:** returns the Studio preview for the allowed origins. Failures become a 500.
- **`GET /api/prototypes`:** lists the project's prototypes. Failures go through `protoRefused`.
- **Anything else** fails with **405** "method not allowed".

*Source: [server.vibe:205–220](../../../../packages/studio/src/server.vibe#L205-L220)*

### `appendLog(job, line)`

Appends a line to the job's log and keeps only the newest `LOG_LIMIT` (400) lines.

*Source: [server.vibe:222–225](../../../../packages/studio/src/server.vibe#L222-L225)*

### `appendAppLog(log, line)`

Appends a line to the app's log and keeps only the newest `APP_LOG_LIMIT` (200) lines.

*Source: [server.vibe:226–229](../../../../packages/studio/src/server.vibe#L226-L229)*

### `sseFrame(event, data)`

Formats a Server-Sent Events frame: `event: <event>\ndata: <json>\n\n`.

*Source: [server.vibe:230](../../../../packages/studio/src/server.vibe#L230)*

### `viewJobs(jobs)`

Returns a public copy of the jobs. It drops each job's `fiber` and copies each log, so callers can't change the live state.

*Source: [server.vibe:231–232](../../../../packages/studio/src/server.vibe#L231-L232)*

### `parseJsonLine(text)`

Parses a line as JSON and returns `undefined` on failure.

*Source: [server.vibe:233](../../../../packages/studio/src/server.vibe#L233)*

### `finishCheckResult(found, custom, now, job, signOff)`

Decides how a check run ended from its final output line.

1. **The check reported a final answer (`found.next` is defined):**
   - Records the results with a finish timestamp and appends `next` to the job log.
   - Derives the verdict with `verdictOf`, taking `signOff` into account.
   - Marks the job `failed` when the verdict is `Failing`, and `passed` otherwise.
2. **A custom check command was used:**
   - The job's exit status decides the outcome.
   - The results are the ones streamed so far. If none were streamed, a single synthetic `tests` stage is used.
   - `next` is `"passed"` or `"failed"`, and the verdict is `Green` or `Failing`.
3. **Neither applies:**
   - Logs "the check did not finish", marks the job `failed`, and returns verdict `Failing` with no check.

*Source: [server.vibe:235–259](../../../../packages/studio/src/server.vibe#L235-L259)*

### `restoreOwnedFiles(files, path, root, owned, now)`

Puts back tool-owned files that an agent changed. It compares the `owned` snapshot with the current state:

- A file that didn't exist before is deleted.
- Any other changed file is rewritten with its original content, creating parent directories as needed.

It returns the list of changed paths.

*Source: [server.vibe:261–273](../../../../packages/studio/src/server.vibe#L261-L273)*

### `writePublishedFiles(files, path, root, body, disk)`

Writes each published file under `root`.

- A file with `text: null` is deleted. Both its `.md` and its `.proof.dfy` siblings are removed, with no error if they are missing.
- Any other file is written, creating directories as needed, but only if its text differs from what is on disk.

*Source: [server.vibe:273–279](../../../../packages/studio/src/server.vibe#L273-L279)*

### `savePublishManifest(files, path, root, state, manifest)`

- If the manifest has no changes, the state file and the manifest file are both removed.
- Otherwise both are written as pretty-printed JSON with a trailing newline, and the directory is created if needed.

*Source: [server.vibe:284–294](../../../../packages/studio/src/server.vibe#L284-L294)*

### `watchSpecsDir(root, onWatcher, onChange)`

Watches the spec tree.

- The watcher handle is passed to `onWatcher` so callers can flush it later. The watcher is released with the scope.
- Changes are debounced by 200 ms, and each burst calls `onChange`.
- Failures in `onChange` are swallowed, so the watch keeps running.

*Source: [server.vibe:294–302](../../../../packages/studio/src/server.vibe#L294-L302)*

### `makePathChecker()`

Returns a check for whether a program is on `PATH`. It runs the platform's finder with output discarded and treats exit code 0 as "available". A spawn failure counts as unavailable. Results are cached for each program name.

*Source: [server.vibe:305–314](../../../../packages/studio/src/server.vibe#L305-L314)*

### `setDirtyState(session, act, unpublished)`

Moves the session to match the page's "unpublished edits" flag.

- If `unpublished` is not a boolean, it fails with **400** "unpublished boolean is required".
- It sends `edit` when the flag turns on, and `discard` when it turns off. Nothing is sent if the session already matches.
- It returns `{ session }` with the session read after the change.

*Source: [server.vibe:310–326](../../../../packages/studio/src/server.vibe#L310-L326)*

### `buildEventStream(ticks, sessionChanges, touched, protoTouched, jobFrame, onOpen, onClose)`

Builds the SSE byte stream for one page.

1. Calls `onOpen` when the stream starts.
2. Emits a `: studio` comment.
3. Then merges four sources:
   - **Job frames:** job ticks and session changes, debounced by 100 ms, rendered through `jobFrame`. Consecutive duplicate frames are dropped.
   - **`files` frames:** one per `touched` signal.
   - **`prototypes` frames:** one per `protoTouched` signal.
   - **Heartbeats:** a `: ping` comment every 25 seconds.
4. Calls `onClose` when the stream ends, however it ends.

*Source: [server.vibe:326–351](../../../../packages/studio/src/server.vibe#L326-L351)*

### `makeTrackedEventStream(ticks, session, touched, protoTouched, lock, discardIfUnpublished, readPayload)`

Wraps `buildEventStream` with a frame cache and a count of open clients.

- **Frame cache:** the `job` frame is rebuilt only when the session object or the job revision changes. Otherwise the cached frame is reused. The frame contains the session, jobs, check and app.
- **Client count:** opening a stream increments the count, and closing one decrements it, never below zero.
- **Last client closes:** when the count reaches zero, the stream takes `lock`. Under the lock it checks again that no client has reconnected. If the session is still unpublished, it calls `discardIfUnpublished`. Unpublished edits are therefore discarded once every page has gone away.

*Source: [server.vibe:351–391](../../../../packages/studio/src/server.vibe#L351-L391)*

### `studio(project, slot, agents, tree, protoToken, simulator)`

Sets up one project's studio: its session, its jobs, and the HTTP handler its page talks to. Everything lives as long as the enclosing scope.

**Setup**

- Registers a finalizer that closes the tree metadata and the preview.
- Reads the manifest to count waiting changes, using 0 if it can't be read. It then builds the `Machine` and sends `resume` with that count.
- Creates three unbounded PubSubs:
  - `ticks`: job progress.
  - `touched`: specs changed on disk.
  - `protoTouched`: prototypes changed.
- Creates two single-permit semaphores:
  - `lock` lets only one acting request run at a time, so what a request checked still holds when it steps the session.
  - `protoLock` serializes prototype-note writes.
- Removes any leftover state and manifest files.
- `changed` increments the job revision and publishes a tick.

**Session helpers**

- **`act(event)`** sends an event to the session. If the session refuses it, `act` fails with `notNow(event.type)`.
- **`notNow(what)`** builds a **409** `Refused`. The message is "`<label>` is still running" when a job is running, and "`<what>` is not allowed now" otherwise.
- **`halt(job)`** marks a job `stopped`, stamps its finish time and interrupts its fiber. The session's view of the result is not stepped.
- **`failed(job, e)`** marks a job `failed` and logs `✗ <message>`.

**`run(kind, label, command, input, read, done)`** runs the program behind the job the session just started.

1. Records a new `running` job as the latest of its kind.
2. Starts the process in a fiber that belongs to the studio's scope.
3. Remembers the last non-blank stdout line. Each output line goes through `read`, and a non-blank result is logged and triggers `changed`.
4. A spawn failure is logged, and the exit code counts as -1.
5. When the process ends, `run` takes `lock`. If the job is no longer the current one, or is no longer running (for example, it was stopped), it does nothing. Otherwise:
   - Exit code 0 marks the job `passed`; any other code marks it `failed`.
   - `done(job, lastOut)` is called. If it throws, the job is marked failed.

**The app preview** runs beside whatever job is running.

- **`startApp`:**
  - Refreshes the app metadata and resolves the dev command. If there is none, it fails with **404**: "the project has no app to run: configure studio.dev in vibestack.json or give package.json a start or dev script".
  - Sends `preview`, increments `runId`, and clears the URL and log.
  - Spawns the app with `BROWSER=none`. The served URL is taken from the first output line that names it. Non-blank lines go to the app log.
  - If the app exits on its own while its `runId` is still the current one, `startApp` sends `endPreview` under `lock` and ignores a refusal.
- **`stopApp`:** sends `endPreview`, increments `runId` so the old run's exit is ignored, interrupts the fiber, and calls `changed`.

**`runCheck`** runs the check the session is now waiting on.

1. Halts any check that is still running, because it read specs that have changed since.
2. Starts a fresh result, records the spec stamp as both last heard and last notified, and flushes the spec watcher.
3. Runs the check command.
4. Each JSON line that has a `stage` is added to the results and logged as `✓`, `✗` or `-` (skipped), followed by the stage and summary. Other JSON lines are hidden, and text that isn't JSON passes through.
5. When the run ends, it calls `finishCheckResult` with the last stdout line, keeps the resulting check, and sends `checked` with the verdict.

**`snapshot`** gathers everything the page shows.

- Reads the manifest and the tree. On failure it returns a `problem` with empty specs, review and graphs.
- Builds the sync prompt. The deep-link prompt is the full prompt if it fits within `DEEPLINK_LIMIT`, and a truncated one otherwise.
- Lists each agent with:
  - whether its program is on `PATH`;
  - its deep link.
- Reads the session under `lock`, together with whether the spec stamp still equals the last heard stamp.
- Returns all of the above together with:
  - the project;
  - sign-off status;
  - the check and the jobs;
  - the app's script, URL, log and buildability.

**`publish(body)`**

1. Plans the publish. If the plan's status is not 200, it fails with that status, the plan's error and its `conflicts`.
2. Fails with `notNow("publish")` if the session would not allow `publish` even with unpublished edits.
3. Writes the files and saves or clears the manifest.
4. Sends `edit` if the session wasn't already unpublished, then `publish` with the change count.
5. Marks the tree's citations dirty and runs a check.
6. Returns the manifest, or `undefined` when there are no changes.

**`sync(name)`** starts an agent.

1. Fails with **400** "no agent `<name>`" unless `name` is one of the configured agents.
2. Builds the prompt and snapshots the tool-owned files: the review ledgers and Studio state.
3. Sends `sync` and runs the agent with the prompt on stdin, its output passed through `readable`.
4. When the agent ends, these steps run whatever happens:
   - Owned files the agent touched are restored, and the spec watcher is flushed.
   - If any owned file was restored, the job fails with "the agent changed, and Studio put back, …: not marked synced".
   - A passing job clears the manifest.
   - Errors in these steps mark the job failed.
   - Finally it sends `synced { ok }`. If `ok`, it runs a check.

**`post(route, body)`** maps each route to its action. Every route runs under `lock`, and the session decides whether the action is allowed.

| Route | Action |
|---|---|
| `/api/dirty` | `setDirtyState` |
| `/api/publish` | `publish` |
| `/api/build` | Fails with **404** "the project has no build script, and no app under apps/ has one" if there is no build command. Otherwise sends `build` and runs the build. When the build finishes it sends `built`. If the specs changed meanwhile, it records the new stamp, sends `touch`, and runs a check if the session moved to `Checking`. |
| `/api/check` | Sends `check`, then `runCheck`. |
| `/api/app` | Calls `startApp` if `body.start === true`, and `stopApp` otherwise. |
| `/api/agent` | `sync(body.agent)` |
| `/api/accept` | Sends `signOff` and runs `spec accept` as the "sign-off" job. On completion it sends `signedOff`, then runs a check. |
| `/api/stop` | Sends `stop` and halts the running job, if there is one. The stopped job's end was already stepped. Then calls `changed`. |
| `/api/synced` | Sends `markSynced`, clears the manifest, and publishes `touched`. |
| anything else | **404** "not found" |

**Watching specs.** A background fiber watches the spec directory. On each debounced change it takes `lock`:

1. If the spec stamp equals the last heard stamp, it does nothing.
2. Otherwise it sends `touch`:
   - If the session moved to `Checking`, it records the stamp and runs a check. A check that was already running starts again.
   - If the session is in any state other than `Building`, it records the stamp.
3. It publishes `touched` the first time each new stamp is seen, so every page reloads whoever made the change.

The studio also starts `watchPrototypes`. Its event stream comes from `makeTrackedEventStream`, which discards unpublished edits (ignoring refusal) when the last page closes.

**`handle(method, route, request, allowedOrigins)`** is the per-project request handler. Requests reach it only after the server-wide guards.

1. **`/api/events`:**
   - A method other than `GET` fails with **405** "method not allowed".
   - `GET` streams `text/event-stream` with `no-store` and `keep-alive`.
2. **`GET /api/project`:** returns the snapshot.
3. **`GET /api/device`:** returns the device view for the app's URL. Failures become a 500.
4. **Any other non-POST request:** goes to `handleReadOnlyGet`.
5. **`POST /api/prototypes/notes`:** parses the body with a limit of `PROTO_NOTES_MAX_BYTES` and applies the note under `protoLock`.
6. **Any other POST:**
   - Parses the body with the default limit.
   - Tries `handleReadOnlyPost` first.
   - If that doesn't handle the route, runs `post` under `lock` and returns its result with status 200.

*Source: [server.vibe:392–683](../../../../packages/studio/src/server.vibe#L392-L683)*

### `startStudio(projects, open?, port?, agents?)`

Starts the Studio's HTTP server on `127.0.0.1`. It listens on `port`, or on the next free port after it. `open` is the project shown first.

**Defaults**

- `open` defaults to the first project's ID.
- `port` defaults to 4321.
- `agents` defaults to the built-in Claude Code and Codex agents.

**Startup**

1. Generates a prototype token and acquires a shared `Simulator`, which is closed when the scope ends.
2. Starts one `studio` for each project, keyed by project ID.
3. Builds the page. A failure becomes a **500** "the page did not build: …".
4. Binds the server. On `EADDRINUSE` it tries the next port, up to 20 ports past the requested one. Any other error is rethrown, and so is `EADDRINUSE` when the requested port is 0 or the 20-port limit is reached.

**Request pipeline**

Every response from the main pipeline carries the Studio's security headers: a strict CSP and `nosniff`. Prototype responses are the exception and carry their own headers.

1. **Host check:** the `Host` header must be a loopback host (`localhost`, `127.0.0.1` or `[::1]`) with a port. Otherwise the response is **403** `{ error: "use the local studio address" }`.
2. **URL check:** a URL that can't be parsed returns **400** "invalid request URL".
3. **Prototypes:** paths under `/prototypes/` go to `handlePrototypeRequest`.
   - A `Refused` error returns its own status; any other error returns 400.
   - Errors are sent as JSON with `nosniff` and `no-store`.
4. **Same-origin checks for everything else:**
   - An `Origin` header other than `http://<host>` fails with **403** "cross-origin requests are not allowed".
   - `Sec-Fetch-Site: cross-site` fails with **403** "cross-site requests are not allowed".
5. **Static files:** a `GET` outside `/api/` serves a file from the public directory, with `/` meaning `index.html`.
   - The path is normalized and resolved with `realPath`. A path that leaves the public root or isn't a regular file fails with **404** "not found".
   - Files are cached in memory.
     - Files under `/assets/` are immutable. They are cached for a year and served from memory without checking the disk again.
     - Other files are `no-store` and are reloaded when their modification time changes.
   - The ETag is built from the file's byte length and modification time. A matching `If-None-Match` returns 304.
   - The content type comes from the file extension (`.html`, `.js`, `.css`, `.svg`). Anything else is `application/octet-stream`.
6. **`/api/projects`:** returns each project's `id` and `name`, plus `open`.
7. **Per-project routes:** every other route goes to the project named by `?project=`, which defaults to `open`.
   - An unknown project fails with **404** "no such project".
   - The allowed origins passed to the project's handler are `localhost` and `127.0.0.1` at the bound port, plus the request's own host.
8. **Errors:** failures from steps 4–7 are sent as JSON.
   - A `Refused` error returns its own status; any other error returns 400.
   - The body includes `conflicts` when the `Refused` error carries them.

`startStudio` returns `{ url: "http://localhost:<port>" }`.

*Source: [server.vibe:687–763](../../../../packages/studio/src/server.vibe#L687-L763)*

### `servingAt(root)`

Returns the address that `.studio/serving.json` records, but only if a Studio at that address answers for `root`.

1. Reads the serving file and parses its `url`. Bad JSON fails with `NotServing`. A `url` that isn't a string fails with `NotServing` ("invalid studio address").
2. Parses the URL. An invalid URL fails with `NotServing`.
3. Requires the `http:` scheme and a loopback host with a port. Otherwise it fails with `NotServing` ("non-loopback studio address").
4. Fetches `/api/project?project=.` from `127.0.0.1` at that port, with a 2-second timeout.
5. Returns the recorded URL if the reported project root equals `root`, and `undefined` otherwise.

*Source: [server.vibe:767–780](../../../../packages/studio/src/server.vibe#L767-L780)*

### `serve(cwd, argv)`

Implements `spec studio [<directory>] [--port <n>] [--open]`. It serves the selected project's spec tree until the program is stopped, and records its address in `.studio/serving.json` while it runs. If that file already names a Studio of this project that answers, no second Studio starts: the existing address is shown and opened instead.

1. **Opening the browser:** it opens the browser when `--open` is passed or when it runs in an interactive terminal.
2. **Port:** `--port <n>` must be an integer from 0 to 65535. Otherwise it fails with **400** "--port `<value>`: not a port".
3. **Directory:** the directory is the first argument that is neither a flag nor the port value, defaulting to `.`. The project root is resolved from it.
4. **Existing Studio:** it calls `servingAt(root)`. Any failure counts as "not running".
5. **Starting a Studio:** if nothing is running, it starts a single-project Studio (ID `.`) on the requested port. The resulting URL ends in `/?project=.`.
6. **Recording the address:** when it starts its own Studio, it writes `{ url }` to the serving file. A finalizer removes that file on shutdown, but only if the file still holds this Studio's entry. Failures while writing or registering the finalizer are ignored.
7. **Output:** it logs `studio: <url>`. If a Studio was already running, it also logs "studio: already serving this project; no second Studio starts".
8. **Browser:** it opens the URL in the browser when requested.
9. **Lifetime:** if it started its own Studio, it runs forever. Otherwise it returns at once.

*Source: [server.vibe:786–808](../../../../packages/studio/src/server.vibe#L786-L808)*
