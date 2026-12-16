# Module Specification: `wire.ts`

- **Source:** `packages/vibestack/src/remote/wire.ts` (TypeScript, rev `a2880db0d8ab`)
- **Coverage:** 37 explained · 0 partial · 0 opaque (37 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Sha` | string | `wire.ts:L17` |
| export type | `JobKey` | string & { readonly __job: unique symbol } — *Intent: Same worktree, directory, command, environment and files: two starts with one JobKey are one job.* | `wire.ts:L20` |
| export interface | `StayOn` | readonly `argv: readonly string[]`, readonly `everyMs: number`, readonly `idleMs: number` — *Intent: How a box keeps itself on while it has work: run `argv` every `everyMs`, which leaves it on for `idleMs`.* | `wire.ts:L24` |
| export interface | `RunRequest` | readonly `agent: string`, readonly `repoKey: string`, readonly `key: string`, readonly `worktree: string`, readonly `home: string`, readonly `cwd: string`, readonly `origin: string \| null`, readonly `upstream: Sha \| null`, readonly `state: Sha`, readonly `tree: Sha`, readonly `head: Sha \| null`, readonly `delivered: Sha \| null`, readonly `argv: readonly string[]`, readonly `script: string \| null`, readonly `env: Readonly<Record<string, string>>`, readonly `needs: Requirements`, readonly `job: JobKey`, readonly `stayOn: StayOn \| null`, readonly `packs: PackRemote \| null` | `wire.ts:L26-L56` |
| export type | `Outcome` | "exited" \| "oom" \| "cancelled" \| "failed" | `wire.ts:L58` |
| export interface | `RunRecord` | readonly `runId: string`, readonly `box: string`, readonly `worktree: string`, readonly `script: string \| null`, readonly `argv: readonly string[]`, readonly `outcome: Outcome`, readonly `exitCode: number`, readonly `waitedMs: number`, readonly `setupMs: number`, readonly `durationMs: number`, readonly `requestedBytes: number`, readonly `limitBytes: number`, readonly `peakBytes: number`, readonly `cgroupPeakBytes: number`, readonly `swapPeakBytes?: number`, readonly `oomKills: number`, readonly `oomCause?: "limit" \| "slice"`, readonly `boxMemoryBytes: number`, readonly `endedAt: string`, readonly `warm?: WarmReport`, readonly `facts?: BoxFacts` | `wire.ts:L60-L94` |
| export type | `ToBox` | \| { readonly t: "start"; readonly run: RunRequest } /** A state is in the box's repository under `ref`, which the box d… | `wire.ts:L96-L108` |
| export type | `JobPhase` | "preparing" \| "running" \| "finished" | `wire.ts:L110` |
| export type | `Link` | \| { readonly t: "hello"; readonly seen: number; readonly client: string; readonly tail?: number } /** Client: the last … — *Intent: Unnumbered, never replayed: opens a link, acknowledges frames, and says whose job it carries.* | `wire.ts:L113-L130` |
| export interface | `Numbered` | readonly `n: number`, readonly `frame: F` | `wire.ts:L132` |
| export type | `Phase` | "seeding" \| "worktree" \| "setup" \| "provision" \| "start" \| "waiting" | `wire.ts:L139` |
| export type | `FromBox` | \| { readonly t: "need"; readonly state: Sha; readonly repo: string } /** The box is about to fetch from origin and asks… | `wire.ts:L141-L153` |

## Behaviors

### `isJobKey` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "string" && /^[0-9a-f]{32}$/.test(value)`.

<details>
<summary>Details & Provenance (`wire.ts:L21`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:21-21` (offsets `1156..1275`, hash `5725dbfcb9fa`)

</details>

### `PING_MS` (exported value)

- **Author intent (jsdoc):** How often a linked client acknowledges; also its keepalive.
- **Contract (declared/inferred):** Returns `15000`

**Execution sequence:**
1. Sets `PING_MS` to `15_000`.

<details>
<summary>Details & Provenance (`wire.ts:L135`, status: explained)</summary>

- Raw return type: `15000`
- Source span: `packages/vibestack/src/remote/wire.ts:135-135` (offsets `7224..7254`, hash `5976b4cc5448`)

</details>

### `LEASE_MS` (exported value)

- **Author intent (jsdoc):** A job no client confirmed within this long is dropped: nothing of the user's ran for it.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `LEASE_MS`: Calls `Number(process.env.VS_LEASE_MS ?? 240_000)`.

<details>
<summary>Details & Provenance (`wire.ts:L137`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/wire.ts:137-137` (offsets `7351..7418`, hash `a5f47d3aa6bc`)

</details>

### `encode` (exported function)

- **Inputs:** `frame: ToBox | FromBox | Link`, `n?: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `JSON.stringify(n === undefined ? frame : { n, ...frame }) + "\n"`.

<details>
<summary>Details & Provenance (`wire.ts:L155`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/wire.ts:155-155` (offsets `8376..8518`, hash `f112d9c309ce`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`wire.ts:L158`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:158-158` (offsets `8567..8707`, hash `dab8b865f3b9`)

</details>

### `isSha` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "string" && SHA.test(value)`.

<details>
<summary>Details & Provenance (`wire.ts:L159`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:159-159` (offsets `8708..8801`, hash `898d103b3003`)

</details>

### `parse` (function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Stores as `value`: Calls `JSON.parse(line)`.
2. **If** `!isRecord(value) || typeof value.t !== "string"`:
   1. **Throws** `new Error(`not a frame: ${line.slice(0, 80)}`)`.
3. Returns `value`.

<details>
<summary>Details & Provenance (`wire.ts:L161-L165`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/vibestack/src/remote/wire.ts:161-165` (offsets `8803..9028`, hash `925181bd7cce`)

</details>

### `isSeq` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Number.isSafeInteger(value) && (value as number) >= 0`.

<details>
<summary>Details & Provenance (`wire.ts:L167`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:167-167` (offsets `9030..9135`, hash `9c9e24cbf763`)

</details>

### `isName` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(value)`.

<details>
<summary>Details & Provenance (`wire.ts:L168`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:168-168` (offsets `9136..9266`, hash `ea6619bea9e2`)

</details>

### `isJobPhase` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `PHASES_OF_JOB.has(value)`.

<details>
<summary>Details & Provenance (`wire.ts:L170`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:170-170` (offsets `9345..9428`, hash `d070e795ae23`)

</details>

### `numbered` (function)

- **Author intent (jsdoc):** Splits a line into a control line or a numbered run frame.
- **Inputs:** `line: string`, `decode: (frame: Record<string, unknown>) => F`
- **Contract (declared/inferred):** Returns `Link | Numbered<F>`

**Execution sequence:**
1. Stores as `frame`: Calls `parse(line)`.
2. **Matches** `frame.t`:
   **When** `"hello"`:
      1. **If** `frame.n === undefined && isSeq(frame.seen) && isName(frame.client) && (frame.ta…`:
         1. Returns `frame.tail === undefined ? { t: "hello", seen: frame.seen, client: frame.client } : { t: …`.
      2. **Throws** `new Error("bad hello")`.
   **When** `"ack"`:
      1. **If** `isSeq(frame.n) && (frame.run === undefined || typeof frame.run === "string")`:
         1. Returns `frame.run === undefined ? { t: "ack", n: frame.n } : { t: "ack", n: frame.n, run: frame.r…`.
      2. **Throws** `new Error("bad ack")`.
   **When** `"attached"`:
      1. **If** `isName(frame.run) && isSeq(frame.startedAt) && isJobPhase(frame.phase) && typeo…`:
         1. Returns `{ t: "attached", run: frame.run, startedAt: frame.startedAt, phase: frame.phase, trimmed:…`.
      2. **Throws** `new Error("bad attached")`.
   **When** `"left"`:
      1. **If** `isSeq(frame.followers)`:
         1. Returns `{ t: "left", followers: frame.followers }`.
      2. **Throws** `new Error("bad left")`.
   **When** `"down"`:
      1. **If** `typeof frame.detail === "string"`:
         1. Returns `{ t: "down", detail: frame.detail }`.
      2. **Throws** `new Error("bad down")`.
   **When** `"gone"`:
      1. **If** `frame.why === "unknown" || frame.why === "restarted"`:
         1. Returns `{ t: "gone", why: frame.why }`.
      2. **If** `frame.why === "stopped" && typeof frame.detail === "string"`:
         1. Returns `{ t: "gone", why: "stopped", detail: frame.detail }`.
      3. **Throws** `new Error("bad gone")`.
3. Sets `{ n, ...rest }` to `frame`.
4. **If** `!Number.isSafeInteger(n) || (n as number) < 1`:
   1. **Throws** `new Error(`unnumbered frame: ${String(frame.t)}`)`.
5. Returns `{ n: n as number, frame: decode(rest) }`.

<details>
<summary>Details & Provenance (`wire.ts:L173-L203`, status: explained)</summary>

- Raw return type: `Link | Numbered<F>`
- Source span: `packages/vibestack/src/remote/wire.ts:173-203` (offsets `9496..11326`, hash `595e0f71dc20`)

</details>

### `decodeToBox` (exported function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `Link | Numbered<ToBox>`

**Execution sequence:**
1. Returns result of: Calls `numbered(line, toBox)`. *(callee intent: Splits a line into a control line or a numbered run frame.)*

<details>
<summary>Details & Provenance (`wire.ts:L205`, status: explained)</summary>

- Raw return type: `Link | Numbered<ToBox>`
- Source span: `packages/vibestack/src/remote/wire.ts:205-205` (offsets `11328..11419`, hash `f3d99aaef2f7`)

</details>

### `decodeFromBox` (exported function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `Numbered<FromBox> | Link`

**Execution sequence:**
1. Returns result of: Calls `numbered(line, fromBox)`. *(callee intent: Splits a line into a control line or a numbered run frame.)*

<details>
<summary>Details & Provenance (`wire.ts:L206`, status: explained)</summary>

- Raw return type: `Numbered<FromBox> | Link`
- Source span: `packages/vibestack/src/remote/wire.ts:206-206` (offsets `11420..11517`, hash `e5023862d77f`)

</details>

### `isMs` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "number" && Number.isFinite(value) && value > 0`.

<details>
<summary>Details & Provenance (`wire.ts:L208`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:208-208` (offsets `11519..11634`, hash `cde38bb8be27`)

</details>

### `isLifetime` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!isRecord(value)`:
   1. Returns `false`.
2. **If** `value.kind === "result"`:
   1. Returns `isMs(value.ceilingMs) && isMs(value.stallMs)`.
3. Returns `value.kind === "service" && isMs(value.orphanMs)`.

<details>
<summary>Details & Provenance (`wire.ts:L210-L214`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:210-214` (offsets `11636..11875`, hash `a771092595ed`)

</details>

### `isStayOn` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && Array.isArray(value.argv) && value.argv.length > 0 && value.argv.every…`.

<details>
<summary>Details & Provenance (`wire.ts:L216-L217`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:216-217` (offsets `11877..12102`, hash `028eb0dbf374`)

</details>

### `isPackRemote` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(value) && typeof value.apiUrl === "string" && typeof value.token === "string" &&…`.

<details>
<summary>Details & Provenance (`wire.ts:L219-L220`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:219-220` (offsets `12104..12302`, hash `e9c37f7ad2a2`)

</details>

### `isRunRequest` (function)

- **Inputs:** `run: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isRecord(run) && isName(run.repoKey) && isName(run.key) && isSha(run.state) && isSha(run.…`.

<details>
<summary>Details & Provenance (`wire.ts:L222-L229`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/wire.ts:222-229` (offsets `12304..12921`, hash `8cab40a1d943`)

</details>

### `toBox` (function)

- **Inputs:** `frame: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `ToBox`

**Execution sequence:**
1. **If** `frame.t === "start" && isRunRequest(frame.run)`:
   1. Returns `{ t: "start", run: frame.run }`.
2. **If** `frame.t === "pushed" && isSha(frame.state) && typeof frame.ref === "string" && …`:
   1. Returns `{ t: "pushed", state: frame.state, ref: frame.ref }`.
3. **If** `frame.t === "stdin" && typeof frame.data === "string"`:
   1. Returns `{ t: "stdin", data: frame.data }`.
4. **If** `frame.t === "stdin-end"`:
   1. Returns `{ t: "stdin-end" }`.
5. **If** `frame.t === "token" && (frame.token === null || typeof frame.token === "string")`:
   1. Returns `{ t: "token", token: frame.token }`.
6. **If** `frame.t === "signal" && (frame.name === "SIGINT" || frame.name === "SIGTERM")`:
   1. Returns `{ t: "signal", name: frame.name }`.
7. **If** `frame.t === "detach"`:
   1. Returns `{ t: "detach" }`.
8. **If** `frame.t === "bye"`:
   1. Returns `{ t: "bye" }`.
9. **Throws** `new Error(`unexpected frame from client: ${String(frame.t)}`)`.

<details>
<summary>Details & Provenance (`wire.ts:L231-L241`, status: explained)</summary>

- Raw return type: `ToBox`
- Source span: `packages/vibestack/src/remote/wire.ts:231-241` (offsets `12923..13853`, hash `e14c0d618196`)

</details>

### `fromBox` (function)

- **Inputs:** `frame: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `FromBox`

**Execution sequence:**
1. **Matches** `frame.t`:
   **When** `"need"`:
      1. **If** `isSha(frame.state) && typeof frame.repo === "string"`:
         1. Returns `{ t: "need", state: frame.state, repo: frame.repo }`.
   **When** `"ask-token"`:
      1. Returns `{ t: "ask-token" }`.
   **When** `"phase"`:
      1. **If** `typeof frame.phase === "string" && PHASES.has(frame.phase) && typeof frame.deta…`:
         1. Returns `frame`.
   **When** `"out"`:
   **When** `"err"`:
      1. **If** `typeof frame.data === "string"`:
         1. Returns `{ t: frame.t, data: frame.data }`.
   **When** `"port"`:
      1. **If** `Number.isInteger(frame.port) && typeof frame.open === "boolean"`:
         1. Returns `{ t: "port", port: frame.port as number, open: frame.open }`.
   **When** `"synced"`:
      1. **If** `isSha(frame.state)`:
         1. Returns `{ t: "synced", state: frame.state }`.
   **When** `"stay-on"`:
      1. **If** `(frame.by === "self" || frame.by === "laptop") && typeof frame.why === "string"`:
         1. Returns `{ t: "stay-on", by: frame.by, why: frame.why }`.
   **When** `"result"`:
      1. **If** `isSha(frame.base) && isSha(frame.result) && typeof frame.ref === "string"`:
         1. Returns `{ t: "result", base: frame.base, result: frame.result, ref: frame.ref }`.
   **When** `"exit"`:
      1. **If** `isRecord(frame.record) && Number.isInteger(frame.record.exitCode)`:
         1. Returns `frame`.
   **When** `"fatal"`:
      1. **If** `typeof frame.message === "string"`:
         1. Returns `{ t: "fatal", message: frame.message }`.
2. **Throws** `new Error(`unexpected frame from box: ${String(frame.t)}`)`.

<details>
<summary>Details & Provenance (`wire.ts:L245-L259`, status: explained)</summary>

- Raw return type: `FromBox`
- Source span: `packages/vibestack/src/remote/wire.ts:245-259` (offsets `13955..15422`, hash `ddaccfbfd12d`)

</details>

### `MAX_LINE_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `MAX_LINE_BYTES` to `16 * 1024 * 1024`.

<details>
<summary>Details & Provenance (`wire.ts:L261`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/wire.ts:261-261` (offsets `15424..15471`, hash `15890b659b22`)

</details>

### `lineReader` (exported function)

- **Author intent (jsdoc):** Splits a byte stream into lines and hands each complete one to `onLine`.
- **Inputs:** `onLine: (line: string) => void`, `options: { maxLength?: number; onOverflow?: (error: Erro…`
- **Contract (declared/inferred):** Returns `(chunk: Buffer | string) => void`

**Execution sequence:**
1. Sets `maxLength` to `options.maxLength ?? MAX_LINE_BYTES`.
2. Sets `decoder` to `new StringDecoder("utf8")`.
3. Sets `pending` to `""`.
4. Sets `overflowed` to `false`.
5. **If** `overflowed`:
   1. Returns `void`.
6. Mutates state: pending += typeof chunk === "string" ? chunk : decoder.write(chunk).
7. Sets `offset` to `0`.
8. Stores as `newline`: Calls `pending.indexOf("\n", offset)`.
9. **Loops (while)** over `newline >= 0`:
   1. **If** `newline - offset > maxLength`:
      1. Mutates state: overflowed = true.
      2. Mutates state: pending = "".
      3. Sets `error` to `new Error(`wire line exceeds ${maxLength} character limit`)`.
      4. **If** `options.onOverflow`:
         1. Calls `options.onOverflow(error)`.
         2. Returns `void`.
      5. **Throws** `error`.
   2. Stores as `line`: Calls `pending.slice(offset, newline)`.
   3. Mutates state: offset = newline + 1.
   4. **If** `line.trim()`:
      1. Calls `onLine(line)`.
   5. Mutates state: newline = pending.indexOf("\n", offset).
10. **If** `offset > 0`:
   1. Mutates state: pending = pending.slice(offset).
11. **If** `pending.length > maxLength`:
   1. Mutates state: overflowed = true.
   2. Mutates state: pending = "".
   3. Sets `error` to `new Error(`wire line exceeds ${maxLength} character limit`)`.
   4. **If** `options.onOverflow`:
      1. Calls `options.onOverflow(error)`.
      2. Returns `void`.
   5. **Throws** `error`.

<details>
<summary>Details & Provenance (`wire.ts:L264-L296`, status: explained)</summary>

- Raw return type: `(chunk: Buffer | string) => void`
- Source span: `packages/vibestack/src/remote/wire.ts:264-296` (offsets `15553..16850`, hash `34c02ed6a185`)

</details>
