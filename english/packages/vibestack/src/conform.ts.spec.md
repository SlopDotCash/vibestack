# Module Specification: `conform.ts`

- **Source:** `packages/vibestack/src/conform.ts` (TypeScript, rev `79eaaa607c5e`)
- **Coverage:** 48 explained · 1 partial · 0 opaque (49 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Simulated` | Found<any> & { traces: Sent<any>[][] } | `conform.ts:L23` |
| export interface | `Machine` | `domain: Oracle<any, any>`, `model: Model`, `found: Simulated` | `conform.ts:L24` |
| export interface | `ExternalDriverEntry` | readonly `specName: string`, readonly `label: string`, readonly `config?: ResolvedDriverConfig` | `conform.ts:L105-L109` |
| interface | `DriverRequest` | `reset?: true`, `keys?: string[]`, `event?: unknown`, `raw?: unknown`, `by?: unknown`, `key?: string` | `conform.ts:L141-L148` |
| interface | `DriverResponse` | `state: unknown`, `out?: unknown`, `receipts?: unknown`, `outcome?: "accepted" \| "refused"` | `conform.ts:L150-L155` |
| type | `ExternalTraceStep` | [key: string, payload: Record<string, unknown>] | `conform.ts:L310` |
| type | `DriverVerdict` | { summary: string; problem?: never } \| { problem: string; summary?: never } | `conform.ts:L886` |
| export interface | `ConformanceOptions` | `moduleName?: string`, `owner?: ResolvedOwnerConfig`, `inputFingerprint?: (kind: "driver", mode: TestProfile) => string \| undefined` | `conform.ts:L956-L960` |

## Behaviors

### `compareText` (function)

- **Inputs:** `a: string`, `b: string`
- **Contract (declared/inferred):** Returns `1 | 0 | -1`

**Execution sequence:**
1. Returns `a < b ? -1 : a > b ? 1 : 0`.

<details>
<summary>Details & Provenance (`conform.ts:L26`, status: explained)</summary>

- Raw return type: `1 | 0 | -1`
- Source span: `packages/vibestack/src/conform.ts:26-26` (offsets `1567..1642`, hash `20530fd30d41`)

</details>

### `conformanceFound` (exported function)

- **Inputs:** `model: Model`, `spec: Spec`, `traces: Step[][]`, `witnesses: { w: string; trace: Step[] }[]`
- **Contract (declared/inferred):** Returns `Simulated`

**Execution sequence:**
1. Sets `events` to `new Map<string, any>()`.
2. Sets `sampleByType` to `new Map<string, any>()`.
3. **Loops (for-of)** over `const trace of traces`:
   1. **Loops (for-of)** over `const { event } of trace`:
      1. **If** `!event`:
         1. **[Opaque expression]** `continue;` (`conform.ts:L33`).
      2. Stores as `key`: Calls `canonical(event, "scalar")`.
      3. **If** `!events.has(key)`:
         1. Mutates state: Stores `key` → `event` in `events`.
      4. Stores as `type`: Calls `String(event.type ?? "")`.
      5. **If** `type && !sampleByType.has(type)`:
         1. Mutates state: Stores `type` → `event` in `sampleByType`.
4. Sets `transitionByGuard` to `new Map(model.transitions.filter((t) => t.guard).map((t) => [t.guard!, t]))`.
5. **Loops (for-of)** over `const trace of traces`:
   1. **Loops (for-of)** over `const { evaluated } of trace`:
      1. **If** `!evaluated`:
         1. **[Opaque expression]** `continue;` (`conform.ts:L43`).
      2. Stores as `t`: Calls `transitionByGuard.get(evaluated.name)`.
      3. Sets `sample` to `t ? sampleByType.get(t.name) : undefined`.
      4. **If** `t && sample`:
         1. Sets `event` to `{ ...sample, ...evaluated.picks }`.
         2. Stores as `key`: Calls `canonical(event, "scalar")`.
         3. **If** `!events.has(key)`:
            1. Mutates state: Stores `key` → `event` in `events`.
6. Stores as `rawTraces`: Calls `traces.map((trace) => trace.flatMap((step) => step.event ? [step.event] : [])).filter((…`.
7. Sets `byTransition` to `new Map<string, Sent<any>[]>()`.
8. **Loops (for-of)** over `const trace of rawTraces`:
   1. **Loops (for)** over `let i = 0; i < trace.length; i++`:
      1. Stores as `type`: Calls `String(trace[i]?.type ?? "")`.
      2. **If** `!type`:
         1. **[Opaque expression]** `continue;` (`conform.ts:L58`).
      3. Stores as `existing`: Calls `byTransition.get(type)`.
      4. **If** `!existing || i + 1 < existing.length`:
         1. Mutates state: Stores `type` → `trace.slice(0, i + 1)` in `byTransition`.
9. Sets `keptTraces` to `new Map<string, Sent<any>[]>()`.
10. **Loops (for-of)** over `const trace of [...byTransition.values(), ...rawTraces]`:
   1. **If** `keptTraces.size >= 100`:
      1. **[Opaque expression]** `break;` (`conform.ts:L65`).
   2. Mutates state: Stores `canonical(trace, "scalar")` → `trace` in `keptTraces`.
11. Returns `{ spec: model.name, source: model.source, sender: !!model.sender, shape: model.shape!, ou…`.

<details>
<summary>Details & Provenance (`conform.ts:L28-L78`, status: explained)</summary>

- Raw return type: `Simulated`
- Source span: `packages/vibestack/src/conform.ts:28-78` (offsets `1644..4024`, hash `848d86e84c6e`)

</details>

### `writeConformance` (exported function)

- **Author intent (jsdoc):** gen/<name>.conformance.ts: the types a test/drivers/<name>.ts is written to, over a copy of conformance.ts.
- **Inputs:** `model: Model`, `write: (name: string, text: string) => void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!model.stateType || !model.transitions.length`:
   1. Returns `void`.
2. Calls `write("_conformance.ts", fs.readFileSync(path.join(import.meta.dirname, "conformance.ts…`.
3. Calls `write(`${model.name}.conformance.ts`, [ `// Generated from ${model.source}; do not edit…`.

<details>
<summary>Details & Provenance (`conform.ts:L81-L94`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/conform.ts:81-94` (offsets `4141..4968`, hash `b411ae21a97b`)

</details>

### `bigintReplacer` (function)

- **Inputs:** `_key: string`, `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Returns `typeof value === "bigint" ? value.toString() : value`.

<details>
<summary>Details & Provenance (`conform.ts:L102`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/conform.ts:102-102` (offsets `5219..5331`, hash `098daaf7bdab`)

</details>

### `stringifyWire` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(value, bigintReplacer)`.

<details>
<summary>Details & Provenance (`conform.ts:L103`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:103-103` (offsets `5332..5412`, hash `b5baf3df11d1`)

</details>

### `resolveExternalDrivers` (exported function)

- **Inputs:** `ownerDrivers?: Readonly<Record<string, ResolvedDriverConfig>>`, `scripts?: Readonly<Record<string, unknown>>`
- **Contract (declared/inferred):** Returns `ExternalDriverEntry[]`

**Execution sequence:**
1. Sets `merged` to `new Map<string, ExternalDriverEntry>()`.
2. **If** `scripts`:
   1. **Loops (for-of)** over `const [scriptName, command] of Object.entries(scripts)`:
      1. **If** `!scriptName.startsWith("driver:")`:
         1. **[Opaque expression]** `continue;` (`conform.ts:L118`).
      2. Stores as `specName`: Calls `scriptName.slice("driver:".length)`.
      3. Mutates state: Stores `specName` → `{ specName, label: `script ${scriptName}`, conf…` in `merged`.
3. **If** `ownerDrivers`:
   1. **Loops (for-of)** over `const [specName, config] of Object.entries(ownerDrivers)`:
      1. Mutates state: Stores `specName` → `{ specName, label: `driver ${specName}`, config…` in `merged`.
4. Returns `[...merged.values()]`.

<details>
<summary>Details & Provenance (`conform.ts:L111-L139`, status: explained)</summary>

- Raw return type: `ExternalDriverEntry[]`
- Source span: `packages/vibestack/src/conform.ts:111-139` (offsets `5553..6505`, hash `85c9b0ebda13`)

</details>

### `createBoundedLineReader` (function)

- **Inputs:** `stream: NodeJS.ReadableStream`, `maxLineBytes: number`
- **Contract (declared/inferred):** Returns `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`

**Execution sequence:**
1. Sets `queued` to `[]`.
2. Sets `pendingBytes` to `0`.
3. Sets `chunks` to `[]`.
4. Sets `done` to `false`.
5. Sets `failure` to `undefined`.
6. Sets `waiter` to `undefined`.
7. Sets `flush` to `() => { if (!waiter) return; if (queued.length) { const next = waiter; waiter = und…`.
8. Sets `failStream` to `(err: Error) => { if (failure) return; failure = err; done = true; chunks = []; pen…`.
9. Calls `stream.on("data", (chunk: Buffer | string) => { if (failure || done) return; let buf = …`.
10. Calls `stream.on("end", () => { if (!failure && pendingBytes > 0) { let line = Buffer.concat(c…`.
11. Calls `stream.on("error", (err: Error) => failStream(err))`.
12. **Implements service methods:**
   **Method** `next()`:
      1. **If** `queued.length`:
         1. Returns result of: Calls `Promise.resolve({ value: queued.shift()!, done: false })`.
      2. **If** `failure`:
         1. Returns result of: Calls `Promise.reject(failure)`.
      3. **If** `done`:
         1. Returns result of: Calls `Promise.resolve({ value: undefined, done: true })`.
      4. Returns `new Promise((resolve, reject) => { waiter = { resolve, reject }; })`.
   **Method** `close()`:
      1. Mutates state: done = true.
      2. Mutates state: chunks = [].
      3. Mutates state: pendingBytes = 0.
      4. Calls `flush()`.

<details>
<summary>Details & Provenance (`conform.ts:L157-L253`, status: explained)</summary>

- Raw return type: `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`
- Source span: `packages/vibestack/src/conform.ts:157-253` (offsets `6762..9623`, hash `bcf4be08adb8`)

</details>

### `resolveDriverCwd` (function)

- **Inputs:** `root: string`, `cfg: ResolvedDriverConfig`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
2. Sets `driverCwd` to `cfg.cwd && cfg.cwd !== "." ? path.resolve(resolvedRoot, cfg.cwd) : resolvedRoot`.
3. **If** `driverCwd !== resolvedRoot && !driverCwd.startsWith(`${resolvedRoot}${path.sep}…`:
   1. **Throws** `new Error(`driver cwd "${cfg.cwd}" escapes project root`)`.
4. Returns `driverCwd`.

<details>
<summary>Details & Provenance (`conform.ts:L255-L262`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:255-262` (offsets `9625..10031`, hash `0f1339e58f9e`)

</details>

### `driver` (function)

- **Author intent (jsdoc):** A real program, one JSON answer for each reset/event/raw request (JSONL v1/v2).
- **Inputs:** `child: ChildProcessWithoutNullStreams`, `cfg: ResolvedDriverConfig`
- **Contract (declared/inferred):** Returns `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`

**Execution sequence:**
1. Stores as `timeoutMs`: Calls `Math.min(MAX_ANSWER_TIMEOUT_MS, Math.max(100, cfg.timeoutMs || DEFAULT_ANSWER_TIMEOUT_M…`.
2. Sets `stderr` to `""`.
3. Sets `launchError` to `undefined`.
4. Calls `child.on("error", (error) => { launchError = error; })`.
5. Calls `child.stderr.on("data", (data) => { stderr = (stderr + data).slice(-MAX_DRIVER_STDERR_B…`.
6. Calls `child.stdin.on("error", () => {})`.
7. Stores as `reader`: Calls `createBoundedLineReader(child.stdout, MAX_DRIVER_LINE_BYTES)`.
8. Sets `requestNumber` to `0`.
9. Sets `ask` to `async (request: DriverRequest): Promise<DriverResponse> => { if (launchError) throw…`.
10. **Implements service methods:**
   **Method** `end()`:
      1. Returns result of: Closes `reader`.

<details>
<summary>Details & Provenance (`conform.ts:L265-L308`, status: explained)</summary>

- Raw return type: `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`
- Source span: `packages/vibestack/src/conform.ts:265-308` (offsets `10120..12539`, hash `12fc3e7f3ab7`)

</details>

### `resolveDirectPythonCommand` (function)

- **Inputs:** `command: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `match`: Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+(?:--no-sync|--frozen|--quiet|-q))*…`.
2. **If** `!match`:
   1. Returns `command`.
3. Sets `venvRel` to `process.platform === "win32" ? path.join(".venv", "Scripts", "python.exe") : path.j…`.
4. Sets `venvPython` to `undefined`.
5. Stores as `dir`: Calls `path.resolve(cwd)`.
6. **Loops (for)** over `let depth = 0; depth < 6; depth += 1`:
   1. Stores as `candidate`: Calls `path.join(dir, venvRel)`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      2. Mutates state: venvPython = candidate.
      3. **[Opaque expression]** `break;` (`conform.ts:L323`).
      **On failure** (`any exception`): handles via `undefined`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. **[Opaque expression]** `break;` (`conform.ts:L326`).
   5. Mutates state: dir = parent.
7. **If** `!venvPython`:
   1. Returns `command`.
8. Sets `envPrefix` to `match[1] ?? ""`.
9. Sets `tail` to `match[2] ? ` ${match[2]}` : ""`.
10. Returns ``${envPrefix}${JSON.stringify(venvPython)}${tail}``.

<details>
<summary>Details & Provenance (`conform.ts:L312-L333`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:312-333` (offsets `12616..13578`, hash `c4042d3ebc4d`)

</details>

### `seededRandom` (function)

- **Inputs:** `seed: number`
- **Contract (declared/inferred):** Returns `() => number`

**Execution sequence:**
1. Sets `state` to `seed >>> 0`.
2. Mutates state: state = (state + 0x6d2b79f5) | 0.
3. Stores as `t`: Calls `Math.imul(state ^ (state >>> 15), 1 | state)`.
4. Mutates state: t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t.
5. Returns `((t ^ (t >>> 14)) >>> 0) / 4_294_967_296`.

<details>
<summary>Details & Provenance (`conform.ts:L335-L343`, status: explained)</summary>

- Raw return type: `() => number`
- Source span: `packages/vibestack/src/conform.ts:335-343` (offsets `13580..13882`, hash `4b60223b76f8`)

</details>

### `executeExternalStep` (function)

- **Inputs:** `program: ReturnType<typeof driver>`, `machine: Machine`, `states: Map<string, unknown>`, `key: string`, `payload: Record<string, unknown>`, `multiEntity: boolean`, `lines: Record<string, unknown>[]`, `traceLabel: string`, `meta?: { sawOutcome: boolean }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `{ domain, model, found }` to `machine`.
2. **If** `!states.has(key)`:
   1. Mutates state: Stores `key` → `domain.initial` in `states`.
3. Stores as `current`: Calls `states.get(key)`.
4. **If** `Object.hasOwn(payload, "__raw")`:
   1. Sets `req` to `{ raw: payload.__raw, ...(model.sender ? { by: payload.by } : {}), ...(multiEntity …`.
   2. Stores as `answer`: Awaits `program.ask(req)`.
   3. **If** `meta && answer.outcome !== undefined`:
      1. Mutates state: meta.sawOutcome = true.
   4. Calls `lines.push({ ...req, ...answer })`.
   5. **If** `Object.hasOwn(payload, "__extraCleanEvent")`:
      1. Sets `cleanEvent` to `payload.__extraCleanEvent`.
      2. Stores as `applied`: Calls `transition(domain, found, current, cleanEvent, payload.by)`.
      3. **If** `typeof applied === "string"`:
         1. Returns `applied`.
      4. **If** `answer.outcome === "accepted"`:
         1. **If** `!applied.allowed`:
            1. Returns ``${traceLabel}, line ${lines.length}: extra-field raw input was accepted when spec refuse…`.
         2. Mutates state: Stores `key` → `applied.after` in `states`.
         3. Stores as `problem`: Calls `compareObservation(domain, found, applied.after, answer.state)`.
         4. **If** `problem`:
            1. Returns ``${traceLabel}, line ${lines.length}: extra-field raw input diverged from clean event: ${…`.
         5. Returns `undefined`.
      5. Stores as `problem`: Calls `compareObservation(domain, found, current, answer.state)`.
      6. **If** `problem`:
         1. Returns ``${traceLabel}, line ${lines.length}: refused extra-field raw input changed state: ${prob…`.
      7. Returns `undefined`.
   6. **If** `answer.outcome !== undefined && answer.outcome !== "refused"`:
      1. Returns ``${traceLabel}, line ${lines.length}: malformed raw input was ${answer.outcome}, expected…`.
   7. Stores as `problem`: Calls `compareObservation(domain, found, current, answer.state)`.
   8. **If** `problem`:
      1. Returns ``${traceLabel}, line ${lines.length}: malformed raw input changed state: ${problem}\n${li…`.
   9. Returns `undefined`.
5. Sets `{ by, ...event }` to `payload`.
6. Sets `req` to `{ event, ...(model.sender ? { by } : {}), ...(multiEntity ? { key } : {}), }`.
7. Stores as `answer`: Awaits `program.ask(req)`.
8. **If** `meta && answer.outcome !== undefined`:
   1. Mutates state: meta.sawOutcome = true.
9. Sets `line` to `{ ...req, ...answer }`.
10. Calls `lines.push(line)`.
11. Stores as `applied`: Calls `transition(domain, found, current, event, by)`.
12. **If** `typeof applied === "string"`:
   1. Returns `applied`.
13. **If** `answer.outcome !== undefined && applied.allowed !== (answer.outcome === "accept…`:
   1. Returns ``${traceLabel}, line ${lines.length}: the spec ${applied.allowed ? "allows" : "refuses"} …`.
14. Mutates state: Stores `key` → `applied.after` in `states`.
15. **If** `Object.hasOwn(answer, "out")`:
   1. **If** `!found.outputShape`:
      1. Returns ``${traceLabel}, line ${lines.length}: this spec does not emit effects\n${lines.map(string…`.
   2. **If** `canonical(answer.out, found.outputShape) !== canonical(applied.out, found.outpu…`:
      1. Returns ``${traceLabel}, line ${lines.length}: emitted effects differ from the spec\n${lines.map(s…`.
16. Sets `filed` to `Object.hasOwn(answer, "receipts") && receiptProblem(domain, found, applied.event, a…`.
17. **If** `filed`:
   1. Returns ``${traceLabel}, line ${lines.length}: ${filed}\n${lines.map(stringifyWire).join("\n")}``.
18. Stores as `problem`: Calls `compareObservation(domain, found, applied.after, answer.state)`.
19. **If** `problem`:
   1. Returns ``${traceLabel}, line ${lines.length}: ${problem}\n${lines.map(stringifyWire).join("\n")}``.
20. Returns `undefined`.

<details>
<summary>Details & Provenance (`conform.ts:L345-L419`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/conform.ts:345-419` (offsets `13884..17931`, hash `ad743804d616`)

</details>

### `replayExternalTrace` (function)

- **Inputs:** `program: ReturnType<typeof driver>`, `machine: Machine`, `keys: readonly string[]`, `multiEntity: boolean`, `steps: readonly ExternalTraceStep[]`, `traceLabel: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `{ domain, found }` to `machine`.
2. Sets `resetReq` to `multiEntity ? { reset: true, keys: [...keys] } : {}`.
3. Stores as `initial`: Awaits `program.ask(resetReq)`.
4. Sets `lines` to `[{ state: initial.state }]`.
5. Stores as `resetProblem`: Calls `compareObservation(domain, found, domain.initial, initial.state)`.
6. **If** `resetProblem`:
   1. Returns ``${traceLabel}: reset ${resetProblem}``.
7. Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
8. **Loops (for-of)** over `const [key, payload] of steps`:
   1. Stores as `problem`: Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…`.
   2. **If** `problem`:
      1. Returns `problem`.
9. Returns `undefined`.

<details>
<summary>Details & Provenance (`conform.ts:L421-L441`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/conform.ts:421-441` (offsets `17933..18868`, hash `3ed6c04c4206`)

</details>

### `shrinkExternalTrace` (function)

- **Inputs:** `program: ReturnType<typeof driver>`, `machine: Machine`, `keys: readonly string[]`, `multiEntity: boolean`, `steps: readonly ExternalTraceStep[]`, `initialWhy: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ trace: ExternalTraceStep[]; why: string; }>`

**Execution sequence:**
1. Sets `shrunk` to `[...steps]`.
2. Sets `why` to `initialWhy`.
3. **Loops (for)** over `let i = shrunk.length - 1; i >= 0; i--`:
   1. Stores as `candidate`: Calls `shrunk.toSpliced(i, 1)`.
   2. Stores as `nextWhy`: Awaits `replayExternalTrace(program, machine, keys, multiEntity, candidate, "trace shrink")`.
   3. **If** `nextWhy`:
      1. Mutates state: shrunk = candidate.
      2. Mutates state: why = nextWhy.
4. Returns `{ trace: shrunk, why }`.

<details>
<summary>Details & Provenance (`conform.ts:L443-L462`, status: explained)</summary>

- Raw return type: `Promise<{ trace: ExternalTraceStep[]; why: string; }>`
- Source span: `packages/vibestack/src/conform.ts:443-462` (offsets `18870..19501`, hash `5f1952b57854`)

</details>

### `malformedProbesFor` (function)

- **Inputs:** `found: Found<any>`, `domain: Oracle<any, any>`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Sets `probes` to `[null, "not-an-event", { type: "__vibestack_invalid_event__" }]`.
2. Sets `seenTypes` to `new Set<string>()`.
3. **Loops (for-of)** over `const rawSample of found.events`:
   1. Sets `sample` to `rawSample`.
   2. **If** `!sample || typeof sample !== "object"`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L469`).
   3. Stores as `type`: Calls `String(sample.type ?? "")`.
   4. **If** `seenTypes.has(type) || seenTypes.size >= 4`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L471`).
   5. Calls `seenTypes.add(type)`.
   6. Sets `{ by: _by, ...event }` to `sample`.
   7. Stores as `fields`: Calls `Object.keys(event).filter((k) => k !== "type")`.
   8. **If** `!fields.length`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L475`).
   9. Sets `field` to `fields[0]`.
   10. Sets `missing` to `{ ...event }`.
   11. **[Opaque expression]** `delete missing[field]` (`conform.ts:L478`).
   12. **If** `domain.parseEvent(missing) === undefined`:
      1. Calls `probes.push(missing)`.
   13. Sets `wrongType` to `{ ...event, [field]: typeof event[field] === "number" ? "__vibestack_bad_int__" : 1…`.
   14. **If** `domain.parseEvent(wrongType) === undefined`:
      1. Calls `probes.push(wrongType)`.
4. Returns `probes`.

<details>
<summary>Details & Provenance (`conform.ts:L464-L484`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/conform.ts:464-484` (offsets `19503..20535`, hash `db18d6fea2ce`)

</details>

### `drive` (function)

- **Inputs:** `root: string`, `machine: Machine`, `cfg: ResolvedDriverConfig`, `wrote: Map<string, string>`, `mode: TestProfile`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `cwd`: Calls `resolveDriverCwd(root, cfg)`.
2. Stores as `cargo`: Awaits `resolveDirectCargoCommand(cfg.command, cwd)`.
3. Stores as `command`: Calls `resolveDirectPythonCommand(cargo ?? cfg.command, cwd)`.
4. Returns result of: Calls `runDriver(root, machine.model.name, command, cwd, (child) => compareDriver(root, machin…`.

<details>
<summary>Details & Provenance (`conform.ts:L486-L498`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/conform.ts:486-498` (offsets `20537..21035`, hash `db265943ab5b`)

</details>

### `compareDriver` (function)

- **Inputs:** `root: string`, `machine: Machine`, `cfg: ResolvedDriverConfig`, `wrote: Map<string, string>`, `mode: TestProfile`, `program: ReturnType<typeof driver>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `{ domain, model, found }` to `machine`.
2. Sets `keys` to `cfg.keys && cfg.keys.length > 0 ? cfg.keys : ["a"]`.
3. Stores as `multiEntity`: Calls `Boolean(cfg.keys && cfg.keys.length > 0)`.
4. Sets `resetReq` to `multiEntity ? { reset: true, keys: [...keys] } : {}`.
5. Stores as `plan`: Calls `planModel(domain, found.events, found.shape, { strategy: "transitions", includeRefusals…`.
6. Sets `orderedTraces` to `new Map<string, readonly Sent<any>[]>()`.
7. **Loops (for-of)** over `const trace of [...plan.paths.map((p) => p.events), ...found.tra…`:
   1. Mutates state: Stores `canonical(trace, "scalar")` → `trace` in `orderedTraces`.
8. Stores as `requests`: Calls `found.events.map(({ by, ...event }: any): Line => model.sender ? { event, by } : { even…`.
9. Sets `MAX_INLINE_REFUSALS` to `64`.
10. Sets `emittedRefusedTypes` to `new Set<string>()`.
11. Sets `emittedModeRefusals` to `new Set<string>()`.
12. Stores as `transitionNames`: Calls `[...new Set(found.events.map((e: any) => String(e?.type ?? "")))].sort(compareText)`.
13. Sets `eventsByType` to `new Map<string, Line[]>()`.
14. **Loops (for-of)** over `const req of requests`:
   1. Stores as `type`: Calls `String((req.event as { type?: unknown })?.type ?? "")`.
   2. Stores as `list`: Calls `eventsByType.get(type)`.
   3. **If** `list`:
      1. Calls `list.push(req)`.
      **Otherwise:**
         1. Mutates state: Stores `type` → `[req]` in `eventsByType`.
15. Sets `modeCache` to `new WeakMap<object, string>()`.
16. Sets `modeKeyOf` to `(state: unknown) => { if (state !== null && typeof state === "object") { const cach…`.
17. Sets `totalRefusals` to `0`.
18. Sets `refusalOffset` to `0`.
19. Sets `savedDirRel` to ``${COUNTEREXAMPLES}/${model.name}``.
20. Stores as `savedDirAbs`: Calls `path.join(root, savedDirRel)`.
21. Stores as `{ seed }`: Calls `profile(mode)`.
22. Sets `meta` to `{ sawOutcome: false }`.
23. Sets `persistShrunk` to `async (executed: ExternalTraceStep[], rawWhy: string, label: string): Promise<strin…`.
24. **Ensures cleanup afterwards** around:
   1. **If** `fs.existsSync(savedDirAbs)`:
      1. Stores as `savedFiles`: Calls `fs.readdirSync(savedDirAbs).filter((f) => f.endsWith(".json")).sort()`.
      2. **Loops (for-of)** over `const file of savedFiles`:
         1. Stores as `savedPath`: Calls `path.join(savedDirAbs, file)`.
         2. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(savedPath, "utf8"))`.
         3. **If** `!Array.isArray(parsed.trace)`:
            1. **[Opaque expression]** `continue;` (`conform.ts:L573`).
         4. Stores as `problem`: Awaits `replayExternalTrace(program, machine, keys, multiEntity, parsed.trace, `trace ${savedDi…`.
         5. **If** `problem`:
            1. Returns `problem`.
   2. **Loops (for-of)** over `const [n, events] of [...orderedTraces.values()].entries()`:
      1. Sets `traceLabel` to ``trace ${n + 1}``.
      2. Stores as `initial`: Awaits `program.ask(resetReq)`.
      3. Sets `lines` to `[{ state: initial.state }]`.
      4. Stores as `resetProblem`: Calls `compareObservation(domain, found, domain.initial, initial.state)`.
      5. **If** `resetProblem`:
         1. Returns result of: Awaits `persistShrunk([], `${traceLabel}: reset ${resetProblem}`, String(n + 1))`.
      6. Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
      7. Sets `executed` to `[]`.
      8. Sets `activeKey` to `(idx: number) => keys[idx % keys.length]`.
      9. Sets `sendAndRecord` to `async (key: string, payload: Record<string, unknown>): Promise<string | undefined> …`.
      10. Sets `refuse` to `async (key: string): Promise<string | undefined> => { if (!requests.length || total…`.
      11. **Loops (for)** over `let stepIdx = 0; stepIdx < events.length; stepIdx++`:
         1. Sets `key` to `multiEntity ? activeKey(stepIdx) : keys[0]`.
         2. Stores as `refuseProblem`: Awaits `refuse(key)`.
         3. **If** `refuseProblem`:
            1. Returns `refuseProblem`.
         4. Sets `sent` to `events[stepIdx]`.
         5. Stores as `stepProblem`: Awaits `sendAndRecord(key, sent)`.
         6. **If** `stepProblem`:
            1. Returns `stepProblem`.
      12. Stores as `tailRefuse`: Awaits `refuse(keys[0])`.
      13. **If** `tailRefuse`:
         1. Returns `tailRefuse`.
   3. **If** `requests.length > 0`:
      1. Stores as `random`: Calls `seededRandom(seed)`.
      2. Sets `walkCount` to `mode === "nightly" ? 50 : 10`.
      3. Sets `walkSteps` to `mode === "nightly" ? 30 : 20`.
      4. Sets `objAllowed` to `new WeakMap<object, Line[]>()`.
      5. Sets `primAllowed` to `new Map<unknown, Line[]>()`.
      6. Sets `enabledForState` to `(state: unknown): Line[] => { const isObj = state !== null && typeof state === "obj…`.
      7. **Loops (for)** over `let w = 0; w < walkCount; w += 1`:
         1. Sets `walkLabel` to ``walk ${w + 1} of seed ${seed}``.
         2. Stores as `initial`: Awaits `program.ask(resetReq)`.
         3. Sets `lines` to `[{ state: initial.state }]`.
         4. Stores as `resetProblem`: Calls `compareObservation(domain, found, domain.initial, initial.state)`.
         5. **If** `resetProblem`:
            1. Returns result of: Awaits `persistShrunk([], `trace ${walkLabel}: reset ${resetProblem}`, `walk-${w + 1}`)`.
         6. Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
         7. Sets `executed` to `[]`.
         8. **Loops (for)** over `let stepIdx = 0; stepIdx < walkSteps; stepIdx += 1`:
            1. Sets `key` to `keys[Math.floor(random() * keys.length)]`.
            2. Sets `current` to `states.get(key) ?? domain.initial`.
            3. Stores as `allowed`: Calls `enabledForState(current)`.
            4. Sets `pool` to `allowed.length > 0 && random() < 0.75 ? allowed : requests`.
            5. Sets `picked` to `pool[Math.floor(random() * pool.length)]`.
            6. Sets `payload` to `model.sender ? { ...(picked.event as Record<string, unknown>), by: picked.by } : { …`.
            7. Calls `executed.push([key, payload])`.
            8. Stores as `problem`: Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, `trace …`.
            9. **If** `problem`:
               1. Returns result of: Awaits `persistShrunk(executed, problem, `walk-${w + 1}`)`.
   4. Sets `shouldProbeRaw` to `cfg.probeRaw || (meta.sawOutcome && !isProbeRawExplicitlyDisabled(cfg))`.
   5. **If** `shouldProbeRaw`:
      1. Stores as `probes`: Calls `malformedProbesFor(found, domain)`.
      2. Sets `sampleRaw` to `found.events[0]`.
      3. Sets `sampleSender` to `model.sender ? sampleRaw?.by : undefined`.
      4. Stores as `initial`: Awaits `program.ask(resetReq)`.
      5. Sets `lines` to `[{ state: initial.state }]`.
      6. Stores as `resetProblem`: Calls `compareObservation(domain, found, domain.initial, initial.state)`.
      7. **If** `resetProblem`:
         1. Returns result of: Awaits `persistShrunk([], `trace raw: reset ${resetProblem}`, "raw")`.
      8. Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
      9. Sets `executed` to `[]`.
      10. **Loops (for-of)** over `const raw of probes`:
         1. Sets `payload` to `model.sender ? { __raw: raw, by: sampleSender } : { __raw: raw }`.
         2. Calls `executed.push([keys[0], payload])`.
         3. Stores as `problem`: Awaits `executeExternalStep(program, machine, states, keys[0], payload, multiEntity, lines, "tr…`.
         4. **If** `problem`:
            1. Returns result of: Awaits `persistShrunk(executed, problem, "raw")`.
      11. **If** `model.sender && sampleRaw && domain.parseSender?.("__vibestack_invalid_sender__…`:
         1. Sets `{ by: _by, ...cleanEvent }` to `sampleRaw`.
         2. Sets `spoofPayload` to `{ __raw: cleanEvent, by: "__vibestack_invalid_sender__" }`.
         3. Calls `executed.push([keys[0], spoofPayload])`.
         4. Stores as `problem`: Awaits `executeExternalStep(program, machine, states, keys[0], spoofPayload, multiEntity, lines…`.
         5. **If** `problem`:
            1. Returns result of: Awaits `persistShrunk(executed, problem, "raw")`.
      12. **If** `sampleRaw`:
         1. Sets `{ by: _by, ...cleanEvent }` to `sampleRaw`.
         2. Sets `extraPayload` to `{ __raw: { ...cleanEvent, __vibestack_extra__: "ignored" }, __extraCleanEvent: clea…`.
         3. Calls `executed.push([keys[0], extraPayload])`.
         4. Stores as `problem`: Awaits `executeExternalStep(program, machine, states, keys[0], extraPayload, multiEntity, lines…`.
         5. **If** `problem`:
            1. Returns result of: Awaits `persistShrunk(executed, problem, "raw")`.
   **Always afterwards (finally):**
      1. Calls `program.end()`.

<details>
<summary>Details & Provenance (`conform.ts:L500-L708`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/conform.ts:500-708` (offsets `21037..32317`, hash `2417b3615d10`)

</details>

### `stripScriptComments` (function)

- **Inputs:** `source: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")`.

<details>
<summary>Details & Provenance (`conform.ts:L710-L712`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:710-712` (offsets `32319..32436`, hash `7523ffea9a0c`)

</details>

### `normalizeShellModuleName` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!raw || raw === "_machine" || raw === "_conformance" || raw === "_emulate" || r…`:
   1. Returns `undefined`.
2. **If** `raw.endsWith("_kinds") || raw.endsWith("_strategies") || raw.startsWith("test_")`:
   1. Returns `undefined`.
3. **If** `raw.endsWith("_machine")`:
   1. Stores as `base`: Calls `raw.slice(0, -"_machine".length)`.
   2. Returns `base || undefined`.
4. Returns `raw`.

<details>
<summary>Details & Provenance (`conform.ts:L716-L726`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/conform.ts:716-726` (offsets `32488..32965`, hash `bee8afec6a92`)

</details>

### `stripSimpleComments` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "")`.

<details>
<summary>Details & Provenance (`conform.ts:L728-L730`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:728-730` (offsets `32967..33097`, hash `0816870515ac`)

</details>

### `collectPythonShellFiles` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **If** `fs.existsSync(path.join(root, "src"))`:
   1. Calls `out.push(...filesUnder(root, "src").filter((f) => f.endsWith(".py")))`.
3. **If** `fs.existsSync(path.join(root, "pyproject.toml"))`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(root, { withFileTypes: true })`:
         1. **If** `!entry.isDirectory() || entry.name.startsWith(".")`:
            1. **[Opaque expression]** `continue;` (`conform.ts:L740`).
         2. **If** `["gen", "src", "test", "tests", "spec", "emulators", "venv", "__pycache__", "no…`:
            1. **[Opaque expression]** `continue;` (`conform.ts:L741`).
         3. **If** `fs.existsSync(path.join(root, entry.name, "__init__.py"))`:
            1. Calls `out.push(...filesUnder(root, entry.name).filter((f) => f.endsWith(".py")))`.
      **On failure** (`any exception`): handles via `undefined`.
4. Returns result of: Calls `[...new Set(out)].sort()`.

<details>
<summary>Details & Provenance (`conform.ts:L732-L749`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/conform.ts:732-749` (offsets `33099..33911`, hash `6d7823a7e658`)

</details>

### `shelled` (exported function)

- **Author intent (jsdoc):** The machines whose generated adapter/module the package's `src/` shells (TS/VibeLang `.effect`/`.store` `apply`, Rust `<gen>::<m>` / `<m>_machine`, Python `gen.<m>`, or Solidity `is I<Name>`): a shell that keeps the machine's state itself, which only a driver compares with the spec.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `names` to `new Set<string>()`.
2. Stores as `srcFiles`: Calls `filesUnder(root, "src")`.
3. **Loops (for-of)** over `const file of srcFiles.filter((f) => /\.(?:[mc]?tsx?|vibex?)$/.…`:
   1. Stores as `found`: Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { if (!bytes.incl…`.
   2. **Loops (for-of)** over `const name of found`:
      1. Calls `names.add(name)`.
4. Stores as `cargoMembers`: Calls `discoverCargoWorkspaceMembers(root)`.
5. Sets `rustCandidates` to `[ ...srcFiles.filter((f) => f.endsWith(".rs")), ...cargoMembers.flatMap((member) =>…`.
6. Stores as `rustFiles`: Calls `[...new Set(rustCandidates)].filter((f) => !/(?:^|\/)src\/bin\/driver[^/]*(?:\/main)?\.…`.
7. **If** `rustFiles.length > 0`:
   1. Stores as `genCrate`: Calls `readCargoCrateName(path.join(root, "gen", "Cargo.toml"))`.
   2. Sets `isGenCrate` to `(crate: string) => crate === "gen" || crate === genCrate || crate.endsWith("_gen")`.
   3. **Loops (for-of)** over `const file of rustFiles`:
      1. Stores as `code`: Calls `rustCodeLines(fs.readFileSync(path.join(root, file), "utf8")).join("\n")`.
      2. Sets `aliases` to `new Set<string>()`.
      3. **Loops (for-of)** over `const { path: [crate, module], name… of rustPaths(code, true)`:
         1. **If** `!crate`:
            1. **[Opaque expression]** `continue;` (`conform.ts:L789`).
         2. Sets `generated` to `isGenCrate(crate) || aliases.has(crate)`.
         3. **If** `generated && !module`:
            1. Calls `aliases.add(name)`.
         4. Sets `raw` to `generated ? module : crate.endsWith("_machine") ? crate : undefined`.
         5. **If** `!raw || raw === "*" || raw.endsWith("_conformance")`:
            1. **[Opaque expression]** `continue;` (`conform.ts:L793`).
         6. Stores as `norm`: Calls `normalizeShellModuleName(raw)`.
         7. **If** `norm`:
            1. Calls `names.add(norm)`.
8. **Loops (for-of)** over `const file of collectPythonShellFiles(root)`:
   1. **If** `/(?:^|\/)(?:tests?\/|test_[^/]+\.py$|[^/]+_test\.py$|driver_[^/]+\.py$)/.test(f…`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L801`).
   2. Stores as `found`: Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const raw = byt…`.
   3. **Loops (for-of)** over `const name of found`:
      1. Calls `names.add(name)`.
9. **Loops (for-of)** over `const file of srcFiles.filter((f) => f.endsWith(".sol") && !f.s…`:
   1. Stores as `found`: Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const clean = s…`.
   2. **Loops (for-of)** over `const name of found`:
      1. Calls `names.add(name)`.
10. Returns `names`.

<details>
<summary>Details & Provenance (`conform.ts:L756-L836`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/conform.ts:756-836` (offsets `34214..38062`, hash `810bb301cfd3`)

</details>

### `stub` (function)

- **Author intent (jsdoc):** What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.
- **Inputs:** `name: string`, `model: Model`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``// The driver of ${model.source}: how \`pnpm check\` reaches the application to compare …`.

<details>
<summary>Details & Provenance (`conform.ts:L839-L854`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:839-854` (offsets `38172..39060`, hash `8ae00bf52008`)

</details>

### `pythonStub` (function)

- **Inputs:** `name: string`, `model: Model`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# The conformance driver of ${model.source} (SPEC.md, "Conformance"). from __future__ im…`.

<details>
<summary>Details & Provenance (`conform.ts:L856-L884`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:856-884` (offsets `39062..40108`, hash `3e95ed02642f`)

</details>

### `WORKER_SCRIPT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `WORKER_SCRIPT`: Calls `path.join(import.meta.dirname, `conform-worker${path.extname(import.meta.filename)}`)`.

<details>
<summary>Details & Provenance (`conform.ts:L888`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/conform.ts:888-888` (offsets `40209..40317`, hash `67b563ed2815`)

</details>

### `problemText` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `text.trim() ? text : "the driver failed without an error message"`.

<details>
<summary>Details & Provenance (`conform.ts:L891-L893`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:891-893` (offsets `40452..40574`, hash `2b971ec7cbdc`)

</details>

### `readDriverVerdict` (function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `DriverVerdict | undefined`

**Execution sequence:**
1. Sets `terminal` to `stdout.trimEnd().split("\n").at(-1) ?? ""`.
2. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(terminal)`.
   2. **If** `!value || typeof value !== "object" || Object.keys(value).length !== 1`:
      1. Returns `void`.
   3. Sets `fields` to `value`.
   4. **If** `Object.hasOwn(fields, "problem") && typeof fields.problem === "string"`:
      1. Returns `{ problem: problemText(fields.problem) }`.
   5. **If** `Object.hasOwn(fields, "summary") && typeof fields.summary === "string" && field…`:
      1. Returns `{ summary: fields.summary }`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`conform.ts:L895-L904`, status: explained)</summary>

- Raw return type: `DriverVerdict | undefined`
- Source span: `packages/vibestack/src/conform.ts:895-904` (offsets `40576..41219`, hash `d9fb00ecb108`)

</details>

### `resolveVibeRegister` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `createRequire(path.join(root, "package.json")).resolve("vibelang/register")`.
   **On failure** (`error (error)`):
      1. **If** `error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND"`:
         1. Returns `undefined`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`conform.ts:L906-L913`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/conform.ts:906-913` (offsets `41221..41530`, hash `9e6bcfeb165e`)

</details>

### `hasVibeFile` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `entries` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: entries = fs.readdirSync(dir, { withFileTypes: true }).
   **On failure** (`any exception`):
      1. Returns `false`.
3. **Loops (for-of)** over `const entry of entries`:
   1. **If** `entry.isFile() && /\.vibex?$/.test(entry.name)`:
      1. Returns `true`.
   2. **If** `entry.isDirectory() && !VIBE_SKIP_DIRS.has(entry.name) && hasVibeFile(path.join…`:
      1. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`conform.ts:L915-L923`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/conform.ts:915-923` (offsets `41532..41938`, hash `12007cb89272`)

</details>

### `packageUsesVibe` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const { directory } of workspacePackages(root)`:
   1. **If** `hasVibeFile(directory)`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`conform.ts:L925-L930`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/conform.ts:925-930` (offsets `41940..42113`, hash `5e41008503b0`)

</details>

### `driverCompileCacheDir` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.env.NODE_COMPILE_CACHE || path.join(process.env.XDG_CACHE_HOME || path.join(os.ho…`.

<details>
<summary>Details & Provenance (`conform.ts:L932-L934`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:932-934` (offsets `42115..42313`, hash `4ef687eba4f8`)

</details>

### `counterexamplesDigest` (function)

- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `files`: Calls `filesUnder(root, `${COUNTEREXAMPLES}/${name}`)`.
2. **If** `!files.length`:
   1. Returns `""`.
3. Stores as `hash`: Calls `createHash("sha256")`.
4. **Loops (for-of)** over `const file of files`:
   1. Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
5. Returns result of: Calls `hash.digest("hex")`.

<details>
<summary>Details & Provenance (`conform.ts:L936-L942`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/conform.ts:936-942` (offsets `42315..42639`, hash `6a255c937739`)

</details>

### `driven` (function)

- **Inputs:** `root: string`, `name: string`, `foundData: Uint8Array`, `mode: TestProfile`, `wrote: Map<string, string>`, `vibeRegister: string | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DriverVerdict>`

**Execution sequence:**
1. Sets `saved` to ``${COUNTEREXAMPLES}/${name}``.
2. Sets `before` to `new Set(filesUnder(root, saved))`.
3. Sets `nodeArgs` to `[...(vibeRegister ? ["--import", pathToFileURL(vibeRegister).href] : []), WORKER_SC…`.
4. Stores as `r`: Awaits `exec(process.execPath, nodeArgs, root, { ...process.env, NODE_COMPILE_CACHE: driverComp…`.
5. **Loops (for-of)** over `const file of filesUnder(root, saved).filter((file) => !before.…`:
   1. Mutates state: Stores `path.join(root, file)` → `fs.readFileSync(path.join(root, file), "utf8")` in `wrote`.
6. Sets `verdict` to `r.stopped ? undefined : readDriverVerdict(r.stdout)`.
7. **If** `verdict && (verdict.problem !== undefined || r.status === 0)`:
   1. Returns `verdict`.
8. Sets `reason` to `r.stopped ?? (r.status !== 0 ? `exited with status ${r.status}` : "invalid or missi…`.
9. Returns `{ problem: `${DRIVERS}/${name}.ts did not finish: ${reason}\n${`${r.stdout}${r.stderr}`.t…`.

<details>
<summary>Details & Provenance (`conform.ts:L944-L954`, status: explained)</summary>

- Raw return type: `Promise<DriverVerdict>`
- Source span: `packages/vibestack/src/conform.ts:944-954` (offsets `42641..43764`, hash `66e4a9a8526f`)

</details>

### `conformance` (exported function)

- **Author intent (jsdoc):** Every driver, configured program and recorded trace of the package `root`. A driver's pass is remembered until what External drivers configured via `vibestack.json` `drivers` or `package.json#scripts["driver:*"]` are cached by input hash when `cache !== false`. A shell with no driver gets one to fill in; what the stage writes is added to `wrote`.
- **Inputs:** `root: string`, `machines: Map<string, Machine>`, `scripts: Record<string, string>`, `remember: Remember`, `wrote: Map<string, string>`, `mode: TestProfile`, `options?: ConformanceOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Reported<"traces">[]>`

**Execution sequence:**
1. Sets `results` to `[]`.
2. Sets `add` to `(where: string, machine: Machine | undefined, problem: string | undefined, subject:…`.
3. Sets `ownerLang` to `options?.owner?.lang`.
4. Sets `selected` to `(name: string) => options?.moduleName === undefined || options.moduleName === name`.
5. Stores as `isPolyglotOwner`: Calls `Boolean(ownerLang && ownerLang !== "vibelang" && ownerLang !== "ts")`.
6. **Loops (for-of)** over `const name of shelled(root)`:
   1. **If** `!selected(name)`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L984`).
   2. Stores as `machine`: Calls `machines.get(name)`.
   3. Sets `model` to `machine?.model`.
   4. **If** `!model`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L987`).
   5. Sets `hasConfiguredDriver` to `Boolean(options?.owner?.drivers?.[name]) || (`driver:${name}` in scripts)`.
   6. Stores as `file`: Calls `path.join(root, DRIVERS, `${name}.ts`)`.
   7. **If** `hasConfiguredDriver || fs.existsSync(file)`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L990`).
   8. **If** `isPolyglotOwner`:
      1. **If** `ownerLang === "python"`:
         1. Stores as `pyStubFile`: Calls `path.join(root, "tests", "drivers", `${name}.py`)`.
         2. **If** `!fs.existsSync(pyStubFile)`:
            1. Calls `fs.mkdirSync(path.dirname(pyStubFile), { recursive: true })`.
            2. Stores as `text`: Calls `pythonStub(name, model)`.
            3. Calls `fs.writeFileSync(pyStubFile, text)`.
            4. Mutates state: Stores `pyStubFile` → `text` in `wrote`.
      2. Calls `add(`driver ${name}`, machine, `src/ shells ${model.source} without a configured confor…`.
      **Otherwise:**
         1. Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
         2. Stores as `text`: Calls `stub(name, model)`. *(callee intent: What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.)*
         3. Calls `fs.writeFileSync(file, text)`.
         4. Mutates state: Stores `file` → `text` in `wrote`.
7. Stores as `drivers`: Calls `filesUnder(root, DRIVERS).filter((f) => /^test\/drivers\/\w+\.ts$/.test(f) && selected(…`.
8. Sets `inputs` to `drivers.length ? testInputs(root, mode, "driver") : undefined`.
9. Sets `runsTools` to `drivers.length ? packageRunsFormalTools(root, "traces") : false`.
10. Sets `vibeRegisterResolved` to `false`.
11. Sets `cachedVibeRegister` to `undefined`.
12. Sets `getVibeRegister` to `() => { if (!vibeRegisterResolved) { vibeRegisterResolved = true; cachedVibeRegiste…`.
13. **[Opaque expression]** `interface DriverWave { inFlight: number; afterInputs: string | undefined; done: Promise…` (`conform.ts:L1021-L1026`).
14. Sets `activeWave` to `undefined`.
15. Stores as `driverOutcomes`: **Runs concurrently**: `drivers.map(async (file) => { const name = path.basename(fi…`
16. **Loops (for-of)** over `const { file, machine, problem, sum… of driverOutcomes`:
   1. Calls `add(file, machine, problem, summary)`.
17. Stores as `dir`: Calls `path.join(root, TRACES)`.
18. **Loops (for-of)** over `const file of fs.existsSync(dir) ? fs.readdirSync(dir).filter((…`:
   1. Sets `name` to `file.split(".")[0]`.
   2. **If** `!selected(name)`:
      1. **[Opaque expression]** `continue;` (`conform.ts:L1075`).
   3. Stores as `machine`: Calls `machines.get(name)`.
   4. Stores as `rawText`: Calls `fs.readFileSync(path.join(dir, file), "utf8").trimEnd()`.
   5. Sets `lines` to `rawText ? rawText.split("\n").map((line) => { try { return JSON.parse(line); } catc…`.
   6. Sets `off` to `machine && departure(machine.domain, machine.found, lines)`.
   7. Calls `add(`${TRACES}/${file}`, machine, machine ? off && `line ${off.line}: ${off.why}` : "no…`.
19. Stores as `externalDrivers`: Calls `resolveExternalDrivers(options?.owner?.drivers, scripts).filter(({ specName }) => selec…`.
20. Sets `extRunsTools` to `externalDrivers.length ? packageRunsFormalTools(root, "traces") : false`.
21. Sets `activeExtWave` to `undefined`.
22. Sets `driverInputs` to `(fresh: boolean) => options?.inputFingerprint ? options.inputFingerprint("driver", …`.
23. Sets `cachedExtInputs` to `externalDrivers.some((d) => d.config?.cache) ? driverInputs(false) : undefined`.
24. Stores as `extOutcomes`: **Runs concurrently**: `externalDrivers.map(async ({ specName, label, config }) => …`
25. **Loops (for-of)** over `const { label, machine, problem } of extOutcomes`:
   1. Calls `add(label, machine, problem, "simulated states and refused events")`.
26. Returns `results`.

<details>
<summary>Details & Provenance (`conform.ts:L967-L1143`, status: partial)</summary>

- Raw return type: `Promise<Reported<"traces">[]>`
- Source span: `packages/vibestack/src/conform.ts:967-1143` (offsets `44307..52576`, hash `f607c450f8f3`)

</details>
