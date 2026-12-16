# Module Specification: `server.vibe`

- **Source:** `packages/studio/src/server.vibe` (VibeLang (`.vibe` pre-lowering), rev `50e130abc4a0`)
- **Coverage:** 40 explained · 0 partial · 0 opaque (40 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| error | `Refused` | payload `{ status: number; message: string; conflicts?: string[] }` — *Intent: A request this server does not take, with its HTTP status.* | `server.vibe:L59` |
| error | `NotServing` | payload `{ cause: unknown }` — *Intent: `.studio/serving.json` names no Studio of the project that answers.* | `server.vibe:L764` |
| export interface | `Project` | `id: string`, `name: string`, `root: string` | `server.vibe:L26` |
| export interface | `Agent` | `label: string`, `command: (p: { root: string; check: string }) => [string, string[]]`, `link?: (p: { root: string; prompt: string }) => string` — *Intent: An agent the studio can start on the sync prompt, and the link that opens its app on the same prompt.* | `server.vibe:L29-L34` |
| type | `Kind` | "check" \| "agent" \| "accept" \| "build" | `server.vibe:L54` |
| interface | `Job` | `fiber?: Fiber.Fiber<void>` — *Intent: The process behind the session's job, and what it printed. The last of each kind is kept, for its log.* | `server.vibe:L56` |
| type | `SpawnCommand` | [string, string[]] \| ParsedCommand | `server.vibe:L167` |

## Behaviors

### `encodePart` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `encodeURIComponent(s)`.
   **On failure** (`any exception`):
      1. Returns `s`.

<details>
<summary>Details & Provenance (`server.vibe:L35`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/server.vibe:35-35` (offsets `2300..2401`, hash `d1e2e59c9f55`)

</details>

### `stringifyJson` (function)

- **Inputs:** `value: unknown`, `space?: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `JSON.stringify(value, null, space) ?? "null"`.
   **On failure** (`any exception`):
      1. Returns `"null"`.

<details>
<summary>Details & Provenance (`server.vibe:L36`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/server.vibe:36-36` (offsets `2402..2555`, hash `931e8be9bcd6`)

</details>

### `formatUsd` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `Number(value).toFixed(2)`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `String(value)`.

<details>
<summary>Details & Provenance (`server.vibe:L37`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/server.vibe:37-37` (offsets `2556..2676`, hash `e8ac3490dea3`)

</details>

### `readable` (function)

- **Author intent (jsdoc):** A line of an agent's JSON output, as a person would want to read it; undefined for bookkeeping.
- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `e` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: e = JSON.parse(line).
   **On failure** (`any exception`):
      1. Returns `line`.
3. Sets `clip` to `(s: string, n = 600) => { const chars = Array.from(s); return chars.length > n ? ch…`.
4. **If** `e.type === "assistant"`:
   1. Returns `(e.message?.content ?? []).map((c: any) => c.type === "text" ? clip(c.text) : c.type === …`.
5. **If** `e.type === "result"`:
   1. Returns ``${e.is_error ? "✗ failed" : "✓ done"}${e.total_cost_usd ? ` · $${formatUsd(e.total_cost_…`.
6. Sets `item` to `e.item`.
7. **If** `e.type === "item.completed" && item?.type === "agent_message"`:
   1. Returns result of: Calls `clip(item.text ?? "")`.
8. **If** `e.type === "item.started" && item?.type === "command_execution"`:
   1. Returns ``▸ ${clip(item.command ?? "", 200)}``.
9. **If** `e.type === "item.completed" && item?.type === "file_change"`:
   1. Returns ``▸ edit ${(item.changes ?? []).map((c: any) => c.path).join(", ")}``.
10. **If** `e.type === "item.completed" && item?.type === "error"`:
   1. Returns ``! ${clip(item.message ?? "")}``.
11. **If** `e.type === "turn.failed" || e.type === "error"`:
   1. Returns ``✗ ${clip(e.error?.message ?? e.message ?? line)}``.
12. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.vibe:L62-L79`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/server.vibe:62-79` (offsets `3957..5407`, hash `3701010005ab`)

</details>

### `messageOf` (function)

- **Author intent (jsdoc):** What went wrong, to show.
- **Inputs:** `e: unknown`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `e instanceof Error || e instanceof Refused ? e.message : String(e)`.

<details>
<summary>Details & Provenance (`server.vibe:L82`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/server.vibe:82-82` (offsets `5442..5544`, hash `6701ce03845e`)

</details>

### `json` (function)

- **Inputs:** `status: number`, `body: unknown`
- **Contract (declared/inferred):** Returns `HttpServerResponse.HttpServerResponse`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `HttpServerResponse.jsonUnsafe(body, { status, headers: { "cache-control": "no-store" } …`.
   **On failure** (`any exception`):
      1. Returns result of: Responds with TEXT `stringifyJson(body)` ({ status, headers: { "content-type": "a…).

<details>
<summary>Details & Provenance (`server.vibe:L84-L87`, status: explained)</summary>

- Raw return type: `HttpServerResponse.HttpServerResponse`
- Source span: `packages/studio/src/server.vibe:84-87` (offsets `5546..5873`, hash `73aebbaf5111`)

</details>

### `protoRefused` (function)

- **Inputs:** `e: unknown`
- **Contract (declared/inferred):** Returns `Refused`

**Execution sequence:**
1. Returns `e instanceof PrototypeError ? new Refused({ status: e.status, message: e.message }) : new…`.

<details>
<summary>Details & Provenance (`server.vibe:L94`, status: explained)</summary>

- Raw return type: `Refused`
- Source span: `packages/studio/src/server.vibe:94-94` (offsets `6429..6605`, hash `ef23d91ce2ab`)

</details>

### `parseJsonBody` (effect_function)

- **Inputs:** `request: HttpServerRequest.HttpServerRequest`, `maxBytes: number`
- **Contract (declared/inferred):** Returns `any`; may fail with `Refused`

**Execution sequence:**
1. **If** `request.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "applic…`:
   1. **Fails (typed)** with `new Refused({ status: 415, message: "send application/json" })`.
2. Stores as `declared`: Calls `Number(request.headers["content-length"])`.
3. **If** `Number.isFinite(declared) && declared > maxBytes`:
   1. **Fails (typed)** with `new Refused({ status: 413, message: "request body too large" })`.
4. Stores as `text`: **Runs protected scope** with failure handling:
   1. **[Opaque expression]** `request.text` (`server.vibe:L102`).
   **On failure** (`any failure`): handles via `() => { return $gen(function* () { return yield* $fail(new Refused({ status: 400, message: "could not read request body…`.
5. **If** `new TextEncoder().encode(text).length > maxBytes`:
   1. **Fails (typed)** with `new Refused({ status: 413, message: "request body too large" })`.
6. Sets `body` to `text ? (yield* $run($try(Effect.try({ try: () => JSON.parse(text), catch: () => new…`.
7. **If** `body === null || typeof body !== "object"`:
   1. **Fails (typed)** with `new Refused({ status: 400, message: "the body is not a JSON object" })`.
8. Returns `body`.

<details>
<summary>Details & Provenance (`server.vibe:L98-L109`, status: explained)</summary>

- Raw Effect type: `Effect<any, Refused, never>`
- Source span: `packages/studio/src/server.vibe:98-109` (offsets `6662..7694`, hash `423ff6daeeec`)

</details>

### `handlePrototypeRequest` (effect_function)

- **Inputs:** `projects: readonly Project[]`, `protoToken: string`, `request: HttpServerRequest.HttpServerRequest`, `url: URL`, `host: string`
- **Contract (declared/inferred):** Returns `HttpServerResponse.HttpServerResponse`; may fail with `Refused`

**Execution sequence:**
1. **If** `request.method !== "GET" && request.method !== "HEAD"`:
   1. **Fails (typed)** with `new Refused({ status: 405, message: "method not allowed" })`.
2. Sets `origin` to `request.headers.origin`.
3. **If** `origin !== undefined && origin !== "null" && origin !== `http://${host}``:
   1. **Fails (typed)** with `new Refused({ status: 403, message: "cross-origin requests are not allowed" })`.
4. Sets `referer` to `request.headers.referer`.
5. **If** `referer`:
   1. Stores as `refererOrigin`: **Runs protected scope** with failure handling:
      1. Calls `Effect.try(() => new URL(referer).origin)`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
   2. **If** `refererOrigin !== `http://${host}``:
      1. **Fails (typed)** with `new Refused({ status: 403, message: "cross-site requests are not allowed" })`.
6. Stores as `tokenMatch`: Calls `/^\/prototypes\/([a-f0-9]{32})\/(.*)$/.exec(url.pathname)`.
7. **If** `!tokenMatch || !matchesProtoToken(tokenMatch[1], protoToken)`:
   1. **Fails (typed)** with `new Refused({ status: 403, message: "invalid prototype token" })`.
8. Stores as `match`: Calls `/^(\d+)\/(.+)$/.exec(tokenMatch[2])`.
9. **If** `!match`:
   1. **Fails (typed)** with `new Refused({ status: 404, message: "not found" })`.
10. Stores as `slot`: Calls `Number(match[1])`.
11. **If** `!Number.isInteger(slot) || slot < 0 || slot >= projects.length || String(slot) …`:
   1. **Fails (typed)** with `new Refused({ status: 404, message: "no such project" })`.
12. Stores as `relPath`: Runs `Effect.try({ try: () => match[2].split("/").map((part) => decodeURIComponent(part)).joi…`.
13. Stores as `asset`: Runs `Effect.try({ try: () => resolvePrototypeAsset(projects[slot].root, relPath, `http://${h…`.
14. Sets `headers` to `asset.isHtml ? { "content-security-policy": `sandbox allow-scripts allow-forms; def…`.
15. **If** `request.method === "HEAD"`:
   1. Returns result of: Calls `HttpServerResponse.empty({ status: 200, headers: { "content-type": asset.contentType, "…`.
16. Returns result of: Calls `HttpServerResponse.uint8Array(asset.body, { contentType: asset.contentType, headers })`.

<details>
<summary>Details & Provenance (`server.vibe:L109-L149`, status: explained)</summary>

- Raw Effect type: `Effect<HttpServerResponse.HttpServerResponse, Refused, never>`
- Source span: `packages/studio/src/server.vibe:109-149` (offsets `7703..10297`, hash `f4316856a622`)

</details>

### `handlePrototypeNotePost` (effect_function)

- **Inputs:** `root: string`, `slot: number`, `protoToken: string`, `body: unknown`, `protoTouched: PubSub.PubSub<void>`
- **Contract (declared/inferred):** Returns `HttpServerResponse.HttpServerResponse`; no typed Effect failures

**Execution sequence:**
1. Stores as `result`: Runs `Effect.try({ try: () => mutateProtoNotes(root, body, slot, protoToken), catch: protoRef…`.
2. Runs `PubSub.publish(protoTouched, undefined)`.
3. Returns result of: Calls `json(200, result)`.

<details>
<summary>Details & Provenance (`server.vibe:L149-L155`, status: explained)</summary>

- Raw Effect type: `Effect<HttpServerResponse.HttpServerResponse, never, never>`
- Source span: `packages/studio/src/server.vibe:149-155` (offsets `10306..10629`, hash `3d53d162c68a`)

</details>

### `watchPrototypes` (effect_function)

- **Inputs:** `root: string`, `scope: Scope.Scope`, `protoTouched: PubSub.PubSub<void>`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. Stores as `reported`: Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { ;(yield* $run($try(a…`.
2. **Forks** `()=> { return $gen(function* () { ;(yield* $run($try(Stream.runForEach(Stream.debounce(reported…` concurrently (scope: `forkIn`).

<details>
<summary>Details & Provenance (`server.vibe:L155-L167`, status: explained)</summary>

- Raw Effect type: `Effect<void, never, never>`
- Source span: `packages/studio/src/server.vibe:155-167` (offsets `10638..11130`, hash `77a841d24024`)

</details>

### `normalizeCommand` (function)

- **Inputs:** `spec: SpawnCommand`
- **Contract (declared/inferred):** Returns `ParsedCommand`

**Execution sequence:**
1. Returns `Array.isArray(spec) ? { command: spec[0], args: spec[1], env: {} } : spec`.

<details>
<summary>Details & Provenance (`server.vibe:L168-L169`, status: explained)</summary>

- Raw return type: `ParsedCommand`
- Source span: `packages/studio/src/server.vibe:168-169` (offsets `11182..11321`, hash `49a11770a3d7`)

</details>

### `makeSpawner` (function)

- **Author intent (jsdoc):** A runner bound to `root` and the current `ChildProcessSpawner`, colours off.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Effect<(spec: SpawnCommand, each: (line: string, out: boolean) => Effect.Effect<void, never, never>, options?: { input?: string; env?: Record<string, string>; }) => Effect<any, ne…`

**Execution sequence:**
1. Stores as `spawner`: Acquires service `ChildProcessSpawner`.
2. Returns result of: **Resource scope (scoped)**: scoped resource lifetime.
   1. Stores as `{ command: program, args, env: cmdEnv }`: Calls `normalizeCommand(spec)`.
   2. Stores as `child`: Runs `spawner.spawn(ChildProcess.make(program, args, { cwd: root, extendEnv: true, env: { FOR…`.
   3. Sets `lines` to `(stream: Stream.Stream<Uint8Array, unknown>, out: boolean) => Stream.runForEach(Str…`.
   4. **Runs concurrently (limit: "unbounded")**: `lines(child.stdout, true)`, `lines(child.stderr, false)`
   5. Returns result of: Runs `child.exitCode`.

<details>
<summary>Details & Provenance (`server.vibe:L172-L187`, status: explained)</summary>

- Raw return type: `Effect<(spec: SpawnCommand, each: (line: string, out: boolean) => Effect.Effect<void, never, never>, options?: { input?: string; env?: Record<string, string>; }) => Effect<any, ne…`
- Source span: `packages/studio/src/server.vibe:172-187` (offsets `11414..12338`, hash `1ccf874159b5`)

</details>

### `handleReadOnlyPost` (effect_function)

- **Author intent (jsdoc):** Handle read-only POST endpoints that do not mutate session state.
- **Inputs:** `tree: ProjectTree`, `simulator: Simulator`, `route: string`, `body: any`
- **Contract (declared/inferred):** Returns `HttpServerResponse.HttpServerResponse | undefined`; may fail with `Refused`

**Execution sequence:**
1. **If** `route === "/api/graph"`:
   1. **If** `typeof body.file !== "string" || typeof body.text !== "string"`:
      1. **Fails (typed)** with `new Refused({ status: 400, message: "file and text are required" })`.
   2. Returns result of: Calls `json(200, graphOfDraft(tree, body.file, body.text))`.
2. **If** `route === "/api/sim"`:
   1. **If** `typeof body.module !== "string"`:
      1. **Fails (typed)** with `new Refused({ status: 400, message: "module is required" })`.
   2. Stores as `result`: Runs `tryPromise({ try: () => simulator.simulate(tree.root, body.module, { state: body.state,…`.
   3. Returns result of: Calls `json(200, result)`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.vibe:L188-L204`, status: explained)</summary>

- Raw Effect type: `Effect<HttpServerResponse.HttpServerResponse | undefined, Refused, never>`
- Source span: `packages/studio/src/server.vibe:188-204` (offsets `12410..13176`, hash `fec8b5586345`)

</details>

### `handleReadOnlyGet` (effect_function)

- **Author intent (jsdoc):** Handle a request other than a POST that needs no session: the Components view's catalog (./page/Components.tsx), absent when the project has none, and the preview; any other is refused.
- **Inputs:** `tree: ProjectTree`, `slot: number`, `protoToken: string`, `method: string`, `route: string`, `allowedOrigins: readonly string[]`
- **Contract (declared/inferred):** Returns `HttpServerResponse.HttpServerResponse`; may fail with `Refused`

**Execution sequence:**
1. **If** `method === "GET" && route === "/api/components"`:
   1. Stores as `index`: Calls `treeComponents(tree)`.
   2. **If** `!index`:
      1. **Fails (typed)** with `new Refused({ status: 404, message: "no component catalog: run the story generator" })`.
   3. Returns result of: Calls `json(200, index)`.
2. **If** `method === "GET" && route === "/api/preview"`:
   1. Returns result of: Calls `json(200, (yield* $run($try(tryPromise({ try: () => studioPreview(tree.root, allowedOri…`.
3. **If** `method === "GET" && route === "/api/prototypes"`:
   1. Returns result of: Calls `json(200, (yield* $run($try(Effect.try({ try: () => listPrototypes(tree.root, slot, pro…`.
4. **Fails (typed)** with `new Refused({ status: 405, message: "method not allowed" })`.

<details>
<summary>Details & Provenance (`server.vibe:L205-L220`, status: explained)</summary>

- Raw Effect type: `Effect<HttpServerResponse.HttpServerResponse, Refused, never>`
- Source span: `packages/studio/src/server.vibe:205-220` (offsets `13376..14231`, hash `47be71afc9a7`)

</details>

### `appendLog` (function)

- **Inputs:** `job: Job`, `line: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `job.log.push(line)`.
2. **If** `job.log.length > LOG_LIMIT`:
   1. Calls `job.log.splice(0, job.log.length - LOG_LIMIT)`.

<details>
<summary>Details & Provenance (`server.vibe:L222-L225`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/server.vibe:222-225` (offsets `14278..14425`, hash `b0228a35be64`)

</details>

### `appendAppLog` (function)

- **Inputs:** `log: string[]`, `line: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `log.push(line)`.
2. **If** `log.length > APP_LOG_LIMIT`:
   1. Calls `log.splice(0, log.length - APP_LOG_LIMIT)`.

<details>
<summary>Details & Provenance (`server.vibe:L226-L229`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/server.vibe:226-229` (offsets `14426..14573`, hash `d8e8eeaacdd4`)

</details>

### `sseFrame` (function)

- **Inputs:** `event: string`, `data: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``event: ${event}\ndata: ${stringifyJson(data)}\n\n``.

<details>
<summary>Details & Provenance (`server.vibe:L230`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/server.vibe:230-230` (offsets `14574..14676`, hash `3b5d6de6d314`)

</details>

### `viewJobs` (function)

- **Inputs:** `jobs: Partial<Record<Kind, Job>>`
- **Contract (declared/inferred):** Returns `Partial<Record<Kind, JobView>>`

**Execution sequence:**
1. Returns result of: Calls `Object.fromEntries(Object.entries(jobs).map(([kind, { fiber: _fiber, ...j }]) => [kind,…`.

<details>
<summary>Details & Provenance (`server.vibe:L231-L232`, status: explained)</summary>

- Raw return type: `Partial<Record<Kind, JobView>>`
- Source span: `packages/studio/src/server.vibe:231-232` (offsets `14677..14882`, hash `e4760efc64de`)

</details>

### `parseJsonLine` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(text)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.vibe:L233`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/server.vibe:233-233` (offsets `14883..14990`, hash `068a02eb685c`)

</details>

### `finishCheckResult` (function)

- **Inputs:** `found: Check | undefined`, `custom: boolean`, `now: Check`, `job: Job`, `signOff: boolean`
- **Contract (declared/inferred):** Returns `{ check?: Check; verdict: Verdict; }`

**Execution sequence:**
1. **If** `found?.next !== undefined`:
   1. Sets `finished` to `{ results: found.results, ok: found.ok, next: found.next, finished: Date.now() }`.
   2. Calls `appendLog(job, found.next)`.
   3. Stores as `verdict`: Calls `verdictOf(finished.results, { signOff })`.
   4. Mutates state: job.status = verdict === "Failing" ? "failed" : "passed".
   5. Returns `{ check: finished, verdict }`.
2. **If** `custom`:
   1. Sets `passed` to `job.status === "passed"`.
   2. Sets `summary` to `passed ? "passed" : "failed"`.
   3. Returns `{ check: { results: now.results.length ? now.results : [{ stage: "tests", ok: passed, sum…`.
3. Calls `appendLog(job, "the check did not finish")`.
4. Mutates state: job.status = "failed".
5. Returns `{ verdict: "Failing" }`.

<details>
<summary>Details & Provenance (`server.vibe:L235-L259`, status: explained)</summary>

- Raw return type: `{ check?: Check; verdict: Verdict; }`
- Source span: `packages/studio/src/server.vibe:235-259` (offsets `14992..15964`, hash `a83270e4bccd`)

</details>

### `restoreOwnedFiles` (effect_function)

- **Inputs:** `files: FileSystem.FileSystem`, `path: Path.Path`, `root: string`, `owned: Record<string, string>`, `now: Record<string, string>`
- **Contract (declared/inferred):** Returns `string[]`; no typed Effect failures

**Execution sequence:**
1. Stores as `changedFiles`: Calls `[...new Set([...Object.keys(owned), ...Object.keys(now)])].filter((f) => owned[f] !== n…`.
2. **Loops (for-of)** over `const f of (yield* $each(changedFiles))`:
   1. **If** `!(f in owned)`:
      1. Runs `files.remove(path.join(root, f))`.
      **Otherwise:**
         1. Runs `files.makeDirectory(path.dirname(path.join(root, f)), { recursive: true })`.
         2. Runs `files.writeFileString(path.join(root, f), owned[f])`.
3. Returns `changedFiles`.

<details>
<summary>Details & Provenance (`server.vibe:L261-L273`, status: explained)</summary>

- Raw Effect type: `Effect<string[], never, never>`
- Source span: `packages/studio/src/server.vibe:261-273` (offsets `15973..16527`, hash `6f4e04930ca4`)

</details>

### `writePublishedFiles` (effect_function)

- **Inputs:** `files: FileSystem.FileSystem`, `path: Path.Path`, `root: string`, `body: Publish`, `disk: Record<string, string>`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. **Loops (for-of)** over `const f of (yield* $each(body.files))`:
   1. Stores as `target`: **Joins** fiber `root`.
   2. **If** `f.text === null`:
      1. **Loops (for-of)** over `const ext of (yield* $each([".md", ".proof.dfy"]))`:
         1. Runs `files.remove(target.replace(/\.md$/, ext), { force: true })`.
      **Otherwise:**
         1. **If** `disk[f.file] !== f.text`:
            1. Runs `files.makeDirectory(path.dirname(target), { recursive: true })`.
            2. Runs `files.writeFileString(target, f.text)`.

<details>
<summary>Details & Provenance (`server.vibe:L273-L279`, status: explained)</summary>

- Raw Effect type: `Effect<void, never, never>`
- Source span: `packages/studio/src/server.vibe:273-279` (offsets `16536..17014`, hash `51a93443dfa2`)

</details>

### `savePublishManifest` (effect_function)

- **Inputs:** `files: FileSystem.FileSystem`, `path: Path.Path`, `root: string`, `state: unknown`, `manifest: { changes: readonly unknown[] }`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. **If** `!manifest.changes.length`:
   1. **Loops (forEach)** over `each item of [stateFile(root), manifestFile(root)]`:
      1. **[Opaque expression]** `(file) => files.remove(file, { force: true })` (`server.vibe:L286`).
   **Otherwise:**
      1. Runs `files.makeDirectory(path.dirname(stateFile(root)), { recursive: true })`.
      2. Runs `files.writeFileString(stateFile(root), stringifyJson(state, 2) + "\n")`.
      3. Runs `files.writeFileString(manifestFile(root), stringifyJson(manifest, 2) + "\n")`.

<details>
<summary>Details & Provenance (`server.vibe:L284-L294`, status: explained)</summary>

- Raw Effect type: `Effect<void, never, never>`
- Source span: `packages/studio/src/server.vibe:284-294` (offsets `17059..17635`, hash `b348baefb61e`)

</details>

### `watchSpecsDir` (effect_function)

- **Inputs:** `root: string`, `onWatcher: (handle: SpecTreeWatcher) => void`, `onChange: () => Effect.Effect<void, unknown, never>`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. Stores as `reported`: Calls `Stream.callback<void>((queue) => ()=> { return $gen(function* () { const handle = (yiel…`.
2. Runs `Stream.runForEach(Stream.debounce(reported, "200 millis"), () => ()=> { return $gen(fun…`.

<details>
<summary>Details & Provenance (`server.vibe:L294-L302`, status: explained)</summary>

- Raw Effect type: `Effect<void, never, never>`
- Source span: `packages/studio/src/server.vibe:294-302` (offsets `17641..18135`, hash `4902befc43b8`)

</details>

### `makePathChecker` (effect_function)

- **Contract (declared/inferred):** Returns `(program: string) => Effect<boolean, never, never>`; no typed Effect failures

**Execution sequence:**
1. Stores as `spawner`: Acquires service `ChildProcessSpawner`.
2. Sets `available` to `new Map<string, boolean>()`.
3. **If** `!available.has(program)`:
   1. Mutates state: Stores `program` → `((yield* $run($catch(spawner.exitCode(ChildProc…` in `available`.
4. Returns result of: Calls `available.get(program)`.

<details>
<summary>Details & Provenance (`server.vibe:L305-L314`, status: explained)</summary>

- Raw Effect type: `Effect<(program: string) => Effect<boolean, never, never>, never, never>`
- Source span: `packages/studio/src/server.vibe:305-314` (offsets `18151..18526`, hash `0542e5a50d3f`)

</details>

### `setDirtyState` (effect_function)

- **Inputs:** `session: { readonly get: () => Effect.Effect<Session, ne…`, `act: (event: Event) => Effect.Effect<Session, Refuse…`, `unpublished: unknown`
- **Contract (declared/inferred):** Returns `{ session: any; }`; may fail with `Refused`

**Execution sequence:**
1. **If** `typeof unpublished !== "boolean"`:
   1. **Fails (typed)** with `new Refused({ status: 400, message: "unpublished boolean is required" })`.
2. Stores as `current`: Runs `session.get()`.
3. **If** `unpublished && !current.unpublished`:
   1. Runs `act({ type: "edit" })`.
   **Otherwise:**
      1. **If** `!unpublished && current.unpublished`:
         1. Runs `act({ type: "discard" })`.
4. Returns `{ session: try session.get() }`.

<details>
<summary>Details & Provenance (`server.vibe:L310-L326`, status: explained)</summary>

- Raw Effect type: `Effect<{ session: any; }, Refused, never>`
- Source span: `packages/studio/src/server.vibe:310-326` (offsets `18488..19018`, hash `4b0239d956fb`)

</details>

### `buildEventStream` (function)

- **Inputs:** `ticks: PubSub.PubSub<void>`, `sessionChanges: Stream.Stream<Session>`, `touched: PubSub.PubSub<void>`, `protoTouched: PubSub.PubSub<void>`, `jobFrame: () => Effect.Effect<string, never, never>`, `onOpen: () => Effect.Effect<void, never, never>`, `onClose: () => Effect.Effect<void, never, never>`
- **Contract (declared/inferred):** Returns `Stream.Stream<unknown, unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `Stream.unwrap(()=> { return $gen(function* () { ;try onOpen() const jobStream = Stream.…`.

<details>
<summary>Details & Provenance (`server.vibe:L326-L351`, status: explained)</summary>

- Raw return type: `Stream.Stream<unknown, unknown, unknown>`
- Source span: `packages/studio/src/server.vibe:326-351` (offsets `19020..20005`, hash `b68244a842c2`)

</details>

### `makeTrackedEventStream` (function)

- **Inputs:** `ticks: PubSub.PubSub<void>`, `session: { readonly get: () => Effect.Effect<Session, ne…`, `touched: PubSub.PubSub<void>`, `protoTouched: PubSub.PubSub<void>`, `lock: Semaphore.Semaphore`, `discardIfUnpublished: () => Effect.Effect<void, never, never>`, `readPayload: () => { revision: number; jobs: Partial<Record<…`
- **Contract (declared/inferred):** Returns `Stream.Stream<unknown, unknown, unknown>`

**Execution sequence:**
1. Sets `cachedRevision` to `-1`.
2. Sets `cachedSession` to `undefined`.
3. Sets `cachedFrame` to `""`.
4. Sets `activeClients` to `0`.
5. Returns result of: Calls `buildEventStream( ticks, session.changes, touched, protoTouched, () => ()=> { return $g…`.

<details>
<summary>Details & Provenance (`server.vibe:L351-L391`, status: explained)</summary>

- Raw return type: `Stream.Stream<unknown, unknown, unknown>`
- Source span: `packages/studio/src/server.vibe:351-391` (offsets `20007..21367`, hash `ec2873155c52`)

</details>

### `studio` (function)

- **Author intent (jsdoc):** One project's studio: its session, its jobs, and the HTTP handler its page talks to. Lives as long as the scope.
- **Inputs:** `project: Project`, `slot: number`, `agents: Record<string, Agent>`, `tree: ProjectTree`, `protoToken: string`, `simulator: Simulator`
- **Contract (declared/inferred):** Returns `Effect<{ snapshot: () => Effect.Effect<Snapshot, (PlatformError.PlatformError | Error), never>; handle: (method: string, route: string, request: HttpServerRequest.HttpServerReques…`

**Execution sequence:**
1. Sets `{ root }` to `project`.
2. Stores as `files`: Acquires service `FileSystem.FileSystem`.
3. Stores as `path`: Acquires service `Path.Path`.
4. Stores as `scope`: Acquires service `Scope.Scope`.
5. Stores as `onPath`: Runs `makePathChecker()`.
6. Runs `Scope.addFinalizer(scope, promise(() => { closeTreeMeta(tree); return closePreview(root…`.
7. Sets `waiting` to `((yield* $run($catch((()=> { return $gen(function* () { return readManifest(root) }…`.
8. Stores as `session`: Calls `Context.get( (yield* $run($try(Layer.build(machine())))), Machine)`.
9. Runs `session.send({ type: "resume", changes: waiting })`.
10. Sets `jobs` to `{}`.
11. Sets `check` to `undefined`.
12. Stores as `lastHeard`: Calls `specStamp(root)`.
13. Sets `lastNotified` to `lastHeard`.
14. Sets `specWatcher` to `undefined`.
15. Sets `jobRevision` to `0`.
16. Stores as `ticks`: Runs `PubSub.unbounded<void>()`.
17. Stores as `touched`: Runs `PubSub.unbounded<void>()`.
18. Stores as `protoTouched`: Runs `PubSub.unbounded<void>()`.
19. Stores as `lock`: Runs `Semaphore.make(1)`.
20. Stores as `protoLock`: Runs `Semaphore.make(1)`.
21. Sets `changed` to `()=> { return $gen(function* () { jobRevision++; ;try PubSub.publish(ticks, undefin…`.
22. Sets `running` to `() => Object.values(jobs).find((j) => j.status === "running")`.
23. Sets `failed` to `(job: Job, e: unknown) => { job.status = "failed"; appendLog(job, `✗ ${messageOf(e)…`.
24. **Defines helper** `halt(job)`:
   1. Mutates state: job.status = "stopped".
   2. Mutates state: job.finished = Date.now().
   3. **If** `job.fiber`:
      1. Runs `Fiber.interrupt(job.fiber)`.
25. **Defines helper** `act(event)`:
   1. Returns result of: **Runs protected scope** with failure handling:
      1. Calls `session.send(event)`.
      **On failure** (`any failure`): handles via `() => { return $gen(function* () { return yield* $fail(notNow(event.type)) })}`.
26. Sets `notNow` to `(what: string) => new Refused({ status: 409, message: running() ? `${running()!.lab…`.
27. **Loops (forEach)** over `each item of [stateFile(root), manifestFile(root)]`:
   1. **[Opaque expression]** `(file) => files.remove(file, { force: true })` (`server.vibe:L433`).
28. Stores as `spawned`: Runs `makeSpawner(root)`. *(callee intent: A runner bound to `root` and the current `ChildProcessSpawner`, colours off.)*
29. Stores as `appMeta`: Calls `cachedAppMeta(root)`.
30. Sets `refreshAppMeta` to `() => { appMeta = cachedAppMeta(root) }`.
31. **Defines helper** `run(kind, label, command, input, read, done)`:
   1. Sets `job` to `{ label, status: "running", started: Date.now(), log: [] }`.
   2. Mutates state: jobs[kind] = job.
   3. Sets `lastOut` to `""`.
   4. Mutates state: job.fiber = (yield* $run($try(Effect.forkIn(()=> { return $gen(function….
   5. Runs `changed`.
32. Sets `app` to `{ log: [], runId: 0 }`.
33. **Defines helper** `startApp()`:
   1. Calls `refreshAppMeta()`.
   2. Stores as `command`: Calls `devCommand(root)`.
   3. **If** `!command`:
      1. **Fails (typed)** with `new Refused({ status: 404, message: "the project has no app to run: configure studio.dev in vib…`.
   4. Runs `act({ type: "preview" })`.
   5. Sets `runId` to `++app.runId`.
   6. Mutates state: app.url = undefined.
   7. Mutates state: app.log = [].
   8. Mutates state: app.fiber = (yield* $run($try(Effect.forkIn(()=> { return $gen(function….
34. **Defines helper** `stopApp()`:
   1. Runs `act({ type: "endPreview" })`.
   2. Mutates state: Increments `app.runId`.
   3. **If** `app.fiber`:
      1. Runs `Fiber.interrupt(app.fiber)`.
   4. Runs `changed`.
35. **Defines helper** `runCheck()`:
   1. **If** `jobs.check?.status === "running"`:
      1. Runs `halt(jobs.check)`.
   2. Sets `now` to `{ results: [] }`.
   3. Mutates state: check = now.
   4. Mutates state: lastHeard = specStamp(root).
   5. Mutates state: lastNotified = lastHeard.
   6. Flushes `specWatcher` to disk (fsync).
   7. Stores as `{ command: checkCmd, custom }`: Calls `checkRunCommand(root)`.
   8. Runs `run("check", "check", checkCmd, undefined, (text) => { const result = parseJsonLine(tex…`.
36. **Defines helper** `snapshot()`:
   1. Stores as `read`: **Runs protected scope** with failure handling:
      1. Returns `{ manifest: readManifest(root), ...readTree(tree) }`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed(((e) => ({ problem: e.message, specs: [], review: [], graphs: {}, specDir: specDirOf(roo…`.
   2. Sets `context` to `{ check: checkCommand(root) }`.
   3. Stores as `prompt`: Calls `promptFor(read.manifest, context)`.
   4. Sets `deeplinkPrompt` to `prompt.length <= DEEPLINK_LIMIT ? prompt : promptFor(read.manifest, context, DEEPLI…`.
   5. Sets `shown` to `[]`.
   6. **Loops (for-of)** over `const [id, a] of (yield* $each(Object.entries(agents)))`:
      1. Calls `shown.push({ id, label: a.label, available: (yield* $run($try(onPath(a.command({ root, …`.
   7. Stores as `current`: **Resource scope (semaphore)**: holds 1 permit(s) on `lock` (serializing concurrent callers).
      1. Returns `{ session: try session.get(), heard: specStamp(root) === lastHeard }`.
   8. Calls `refreshAppMeta()`.
   9. Returns `{ project, ...current, ...read, signOff: signsOff(root), prompt, check, jobs: viewJobs(jo…`.
37. **Defines helper** `publish(body)`:
   1. Stores as `plan`: Calls `planPublish(root, body)`.
   2. **If** `plan.status !== 200`:
      1. **Fails (typed)** with `new Refused({ status: plan.status, message: plan.body.error, conflicts: plan.body.conflicts })`.
   3. Stores as `current`: Runs `session.get()`.
   4. **If** `!enabled({ ...current, unpublished: true }, { type: "publish", changes: 0 })`:
      1. **Fails (typed)** with `notNow("publish")`.
   5. Runs `writePublishedFiles(files, path, root, body, plan.disk)`.
   6. Sets `{ manifest }` to `plan`.
   7. Runs `savePublishManifest(files, path, root, plan.state, manifest)`.
   8. **If** `!current.unpublished`:
      1. Runs `act({ type: "edit" })`.
   9. Runs `act({ type: "publish", changes: manifest.changes.length })`.
   10. Calls `markTreeCitationsDirty(tree)`.
   11. Runs `runCheck()`.
   12. Returns `{ manifest: manifest.changes.length ? manifest : undefined }`.
38. **Defines helper** `sync(name)`:
   1. Sets `agent` to `typeof name === "string" && Object.hasOwn(agents, name) ? agents[name] : undefined`.
   2. **If** `!agent`:
      1. **Fails (typed)** with `new Refused({ status: 400, message: `no agent ${String(name)}` })`.
   3. Stores as `check`: Calls `checkCommand(root)`.
   4. Stores as `prompt`: Calls `promptFor(readManifest(root), { check })`.
   5. Sets `signOff` to `{ signOff: signsOff(root) }`.
   6. Stores as `owned`: Calls `ownedFiles(root, signOff)`.
   7. Stores as `command`: Calls `agent.command({ root, check })`.
   8. Runs `act({ type: "sync" })`.
   9. Runs `run("agent", agent.label, command, prompt, readable, (job) => ()=> { return $gen(functi…`.
39. **Defines helper** `post(route, body)`:
   1. **Matches** `route`:
      **When** `"/api/dirty"`:
         1. Returns result of: Runs `setDirtyState(session, act, body.unpublished)`.
      **When** `"/api/publish"`:
         1. Returns result of: Runs `publish(body)`.
      **When** `"/api/build"`:
         1. Stores as `command`: Calls `buildCommand(root)`.
         2. **If** `!command`:
            1. **Fails (typed)** with `new Refused({ status: 404, message: "the project has no build script, and no app under apps/ ha…`.
         3. Runs `act({ type: "build" })`.
         4. Runs `run("build", "build", command, undefined, (l) => l, () => ()=> { return $gen(function* …`.
         5. Returns `{}`.
      **When** `"/api/check"`:
         1. Runs `act({ type: "check" })`.
         2. Runs `runCheck()`.
         3. Returns `{}`.
      **When** `"/api/app"`:
         1. Runs `body.start === true ? startApp() : stopApp()`.
         2. Returns `{}`.
      **When** `"/api/agent"`:
         1. Runs `sync(body.agent)`.
         2. Returns `{}`.
      **When** `"/api/accept"`:
         1. Runs `act({ type: "signOff" })`.
         2. Runs `run("accept", "sign-off", specCommand(root, ["accept"]), undefined, (l) => l, () => ()=…`.
         3. Returns `{}`.
      **When** `"/api/stop"`:
         1. Runs `act({ type: "stop" })`.
         2. Stores as `job`: Calls `running()`.
         3. **If** `job`:
            1. Runs `halt(job)`.
         4. Runs `changed`.
         5. Returns `{}`.
      **When** `"/api/synced"`:
         1. Runs `act({ type: "markSynced" })`.
         2. Runs `clearManifest`.
         3. Runs `PubSub.publish(touched, undefined)`.
         4. Returns `{}`.
      **When** `default`:
         1. **Fails (typed)** with `new Refused({ status: 404, message: "not found" })`.
40. **Forks** `watchSpecsDir(root, (handle) => { specWatcher = handle }, () => lock.withPermits(1)(()=> { retu…` concurrently (scope: `forkIn`).
41. Runs `watchPrototypes(root, scope, protoTouched)`.
42. Stores as `events`: Calls `makeTrackedEventStream( ticks, session, touched, protoTouched, lock, () => ()=> { retur…`.
43. **Implements service methods:**
   **Method** `handle(method, route, request, allowedOrigins)`:
      1. **If** `route === "/api/events" && method !== "GET"`:
         1. **Fails (typed)** with `new Refused({ status: 405, message: "method not allowed" })`.
      2. **If** `route === "/api/events"`:
         1. Returns result of: Calls `HttpServerResponse.stream(events, { contentType: "text/event-stream", headers: { "cache…`.
      3. **If** `method === "GET" && route === "/api/project"`:
         1. Returns result of: Calls `json(200, try snapshot())`.
      4. **If** `method === "GET" && route === "/api/device"`:
         1. Returns result of: Calls `json(200, (yield* $run($try(tryPromise({ try: () => deviceView(root, app.url), catch: (…`.
      5. **If** `method !== "POST"`:
         1. Returns result of: Runs `handleReadOnlyGet(tree, slot, protoToken, method, route, allowedOrigins)`. *(callee intent: Handle a request other than a POST that needs no session: the Components view's catalog (./page/Components.tsx), absent when the project has none, and the preview; any other is refused.)*
      6. **If** `route === "/api/prototypes/notes"`:
         1. Stores as `body`: Runs `parseJsonBody(request, PROTO_NOTES_MAX_BYTES)`.
         2. Returns result of: **Resource scope (semaphore)**: holds 1 permit(s) on `protoLock` (serializing concurrent callers).
            1. Calls `handlePrototypeNotePost(root, slot, protoToken, body, protoTouched)`.
      7. Stores as `body`: Runs `parseJsonBody(request)`.
      8. Stores as `direct`: Runs `handleReadOnlyPost(tree, simulator, route, body)`. *(callee intent: Handle read-only POST endpoints that do not mutate session state.)*
      9. **If** `direct`:
         1. Returns `direct`.
      10. Returns result of: Calls `json(200, (yield* $run($try(lock.withPermits(1)(post(route, body))))))`.

<details>
<summary>Details & Provenance (`server.vibe:L392-L683`, status: explained)</summary>

- Raw return type: `Effect<{ snapshot: () => Effect.Effect<Snapshot, (PlatformError.PlatformError | Error), never>; handle: (method: string, route: string, request: HttpServerRequest.HttpServerReques…`
- Source span: `packages/studio/src/server.vibe:392-683` (offsets `21494..35842`, hash `434a2573184f`)

</details>

### `startStudio` (exported effect_function)

- **Author intent (jsdoc):** The studio's HTTP server on 127.0.0.1, at `port` or the next free one after it. `open` is the project shown first.
- **Inputs:** `{ projects, open = projects[0].…: { projects: Project[]; open?: string; port?: nu…`
- **Contract (declared/inferred):** Returns `{ url: string; }`; no typed Effect failures

**Execution sequence:**
1. Stores as `protoToken`: Calls `makeProtoToken()`.
2. Stores as `simulator`: **Resource scope (acquireRelease)**: acquires sync(() => new Simulator()) and releases via (simulator) => promise(() => simulator.close()).
3. Sets `lives` to `new Map<string, Effect.Success<ReturnType<typeof studio>>>()`.
4. **Loops (for-of)** over `const [slot, p] of (yield* $each(projects.entries()))`:
   1. Mutates state: Stores `p.id` → `try studio(p, slot, agents, { root: p.root }, p…` in `lives`.
5. Stores as `files`: Acquires service `FileSystem.FileSystem`.
6. Stores as `path`: Acquires service `Path.Path`.
7. Runs `tryPromise({ try: () => buildPage(), catch: (e) => new Refused({ status: 500, message: …`.
8. Stores as `publicRoot`: Runs `files.realPath(PUBLIC)`.
9. Sets `assetCache` to `new Map<string, { bytes: Uint8Array; contentType: string; etag: string; cache: stri…`.
10. Sets `serveAsset` to `(entry: { bytes: Uint8Array; contentType: string; etag: string; cache: string }, if…`.
11. Sets `server` to `undefined`.
12. **Loops (for)** over `let p = port; !server; p++`:
   1. Mutates state: server = (yield* $run($catch(NodeHttpServer.make(createServer, { por….
13. Sets `at` to `"port" in server.address ? server.address.port : port`.
14. Sets `allowedOrigins` to `[`http://localhost:${at}`, `http://127.0.0.1:${at}`]`.
15. Sets `app` to `()=> { return $gen(function* () { const request = try HttpServerRequest.HttpServerR…`.
16. Runs `server.serve(app)`.
17. Returns `{ url: `http://localhost:${at}` }`.

<details>
<summary>Details & Provenance (`server.vibe:L687-L763`, status: explained)</summary>

- Raw Effect type: `Effect<{ url: string; }, never, never>`
- Source span: `packages/studio/src/server.vibe:687-763` (offsets `36087..41433`, hash `55a683f7d784`)

</details>

### `servingAt` (exported effect_function)

- **Author intent (jsdoc):** The address `.studio/serving.json` names, when the Studio there answers for `root`.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`; may fail with `NotServing`

**Execution sequence:**
1. Stores as `files`: Acquires service `FileSystem.FileSystem`.
2. Stores as `http`: Acquires service `HttpClient.HttpClient`.
3. Stores as `recorded`: Runs `files.readFileString(servingFile(root))`.
4. Stores as `url`: Runs `Effect.try({ try: () => JSON.parse(recorded).url, catch: (cause) => new NotServing({ ca…`.
5. **If** `typeof url !== "string"`:
   1. **Fails (typed)** with `new NotServing({ cause: "invalid studio address" })`.
6. Stores as `parsed`: Runs `Effect.try({ try: () => new URL(url), catch: (cause) => new NotServing({ cause }) })`.
7. **If** `parsed.protocol !== "http:" || !LOOPBACK_HOST.test(parsed.host.toLowerCase())`:
   1. **Fails (typed)** with `new NotServing({ cause: "non-loopback studio address" })`.
8. Sets `api` to `Object.assign(new URL("/api/project?project=.", parsed), { hostname: "127.0.0.1" })…`.
9. Stores as `shown`: **Enforces timeout** ("2 seconds") around:
   1. Returns result of: Runs `( try http.get(api)).json`.
10. Returns `shown?.project?.root === root ? parsed.href : undefined`.

<details>
<summary>Details & Provenance (`server.vibe:L767-L780`, status: explained)</summary>

- Raw Effect type: `Effect<any, NotServing, never>`
- Source span: `packages/studio/src/server.vibe:767-780` (offsets `41636..42569`, hash `371fed78a534`)

</details>

### `serve` (exported effect_function)

- **Author intent (jsdoc):** `spec studio [<directory>] [--port <n>] [--open]`: the selected project's spec tree, open until the program is stopped, its address in `.studio/serving.json` while it serves; opened in the browser from a terminal, or with `--open` (`pnpm dev` under Turborepo). When that file names a Studio of the project that answers, its address is shown and opened, and no second one starts.
- **Inputs:** `cwd: string`, `argv: string[]`
- **Contract (declared/inferred):** Returns `void`; may fail with `Refused`

**Execution sequence:**
1. Sets `opens` to `argv.includes("--open") || interactive()`.
2. Stores as `args`: Calls `argv.filter((a) => a !== "--open")`.
3. Stores as `at`: Calls `args.indexOf("--port")`.
4. Sets `port` to `at < 0 ? undefined : Number(args[at + 1])`.
5. **If** `port !== undefined && !(Number.isInteger(port) && port >= 0 && port < 65536)`:
   1. **Fails (typed)** with `new Refused({ status: 400, message: `--port ${args[at + 1]}: not a port` })`.
6. Sets `dirArg` to `args.find((a, i) => a !== "--port" && (at < 0 || i !== at + 1)) ?? "."`.
7. Stores as `root`: Calls `studioRoot(cwd, dirArg)`.
8. Stores as `running`: **Runs protected scope** with failure handling:
   1. Calls `servingAt(root)`. *(callee intent: The address `.studio/serving.json` names, when the Studio there answers for `root`.)*
   **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
9. Sets `url` to `running ?? `${( (yield* $run($try(startStudio({ projects: [{ id: ".", name: project…`.
10. Stores as `files`: Acquires service `FileSystem.FileSystem`.
11. Stores as `path`: Acquires service `Path.Path`.
12. Sets `serving` to `stringifyJson({ url }) + "\n"`.
13. **If** `!running`:
   1. **Runs protected scope** with failure handling:
      1. Runs `files.makeDirectory(path.dirname(servingFile(root)), { recursive: true })`.
      2. Calls `writeServingFile(root, serving)`.
      3. Runs `Scope.addFinalizer(try Scope.Scope, Effect.ignore(()=> { return $gen(function* () { if …`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
14. Logs ``studio: ${url}``.
15. **If** `running`:
   1. Logs `"studio: already serving this project; …`.
16. **If** `opens`:
   1. Calls `openBrowser(url)`.
17. **If** `!running`:
   1. Acquires service `Effect.never`.

<details>
<summary>Details & Provenance (`server.vibe:L786-L808`, status: explained)</summary>

- Raw Effect type: `Effect<void, Refused, never>`
- Source span: `packages/studio/src/server.vibe:786-808` (offsets `42968..44332`, hash `a99309aafdd1`)

</details>
