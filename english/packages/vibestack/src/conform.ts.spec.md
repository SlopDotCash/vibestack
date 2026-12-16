# conform.ts

*Source: [packages/vibestack/src/conform.ts](../../../../packages/vibestack/src/conform.ts) · TypeScript · rev `79eaaa607c5e`*

## Types & Contracts

- **`Simulated`** *(type)* — Found<any> & { traces: Sent<any>[][] } · [conform.ts:23](../../../../packages/vibestack/src/conform.ts#L23)
- **`Machine`** *(interface)* — `domain: Oracle<any, any>`, `model: Model`, `found: Simulated` · [conform.ts:24](../../../../packages/vibestack/src/conform.ts#L24)
- **`ExternalDriverEntry`** *(interface)* — readonly `specName: string`, readonly `label: string`, readonly `config?: ResolvedDriverConfig` · [conform.ts:105–109](../../../../packages/vibestack/src/conform.ts#L105-L109)
- **`DriverRequest`** *(interface)* — `reset?: true`, `keys?: string[]`, `event?: unknown`, `raw?: unknown`, `by?: unknown`, `key?: string` · [conform.ts:141–148](../../../../packages/vibestack/src/conform.ts#L141-L148)
- **`DriverResponse`** *(interface)* — `state: unknown`, `out?: unknown`, `receipts?: unknown`, `outcome?: "accepted" | "refused"` · [conform.ts:150–155](../../../../packages/vibestack/src/conform.ts#L150-L155)
- **`ExternalTraceStep`** *(type)* — [key: string, payload: Record<string, unknown>] · [conform.ts:310](../../../../packages/vibestack/src/conform.ts#L310)
- **`DriverVerdict`** *(type)* — { summary: string; problem?: never } | { problem: string; summary?: never } · [conform.ts:886](../../../../packages/vibestack/src/conform.ts#L886)
- **`ConformanceOptions`** *(interface)* — `moduleName?: string`, `owner?: ResolvedOwnerConfig`, `inputFingerprint?: (kind: "driver", mode: TestProfile) => string | undefined` · [conform.ts:956–960](../../../../packages/vibestack/src/conform.ts#L956-L960)

## Behavior

### `compareText(a, b)`

*Takes `a: string`, `b: string`; returns `1 | 0 | -1`.*

Returns `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conform.ts:26](../../../../packages/vibestack/src/conform.ts#L26)*

### `conformanceFound(model, spec, traces, witnesses)`

*Takes `model: Model`, `spec: Spec`, `traces: Step[][]`, `witnesses: { w: string; trace: Step[] }[]`; returns `Simulated`.*

- Computes `events` as `new Map<string, any>()`.
- Computes `sampleByType` as `new Map<string, any>()`.
- **For const trace of traces:**
  - **For const { event } of trace:**
    - If `event` is missing or false, reads `continue;`.
    - Calls `canonical(event, "scalar")` (as `key`).
    - If `events` does not contain `key`, saves `key` in `events`.
    - Calls `String(event.type ?? "")` (as `type`).
    - If `type` and `sampleByType` does not contain `type`, saves `type` in `sampleByType`.
- Computes `transitionByGuard` as `new Map(model.transitions.filter((t) => t.guard).map((t) => [t.guard!, t]))`.
- **For const trace of traces:**
  - **For const { evaluated } of trace:**
    - If `evaluated` is missing or false, reads `continue;`.
    - Calls `transitionByGuard.get(evaluated.name)` (as `t`).
    - Computes `sample` as `t ? sampleByType.get(t.name) : undefined`.
    - **If** `t` and `sample`:
      - Computes `event` as `{ ...sample, ...evaluated.picks }`.
      - Calls `canonical(event, "scalar")` (as `key`).
      - If `events` does not contain `key`, saves `key` in `events`.
- Calls `traces.map((trace) => trace.flatMap((step) => step.event ? [step.event] : [])).filter((…` (as `rawTraces`).
- Computes `byTransition` as `new Map<string, Sent<any>[]>()`.
- **For const trace of rawTraces:**
  - **For let i = 0; i < trace.length; i++:**
    - Calls `String(trace[i]?.type ?? "")` (as `type`).
    - If `type` is missing or false, reads `continue;`.
    - Calls `byTransition.get(type)` (as `existing`).
    - If `existing` is missing or false or `i + 1` is below `existing.length`, saves `type` in `byTransition`.
- Computes `keptTraces` as `new Map<string, Sent<any>[]>()`.
- **For const trace of [...byTransition.values(), ...rawTraces]:**
  - If `keptTraces.size` is at least `100`, reads `break;`.
  - Saves `canonical(trace, "scalar")` in `keptTraces`.
- Returns `{ spec: model.name, source: model.source, sender: !!model.sender, shape: model.shape!, ou…`.

*Source: [conform.ts:28–78](../../../../packages/vibestack/src/conform.ts#L28-L78)*

### `writeConformance(model, write)`

gen/<name>.conformance.ts: the types a test/drivers/<name>.ts is written to, over a copy of conformance.ts.

*Takes `model: Model`, `write: (name: string, text: string) => void`.*

Returns if `model.stateType` is missing or false or `model.transitions.length` is missing or false, calls `write("_conformance.ts", fs.readFileSync(path.join(import.meta.dirname, "conformance.ts…`, and calls `write(`${model.name}.conformance.ts`, [ `// Generated from ${model.source}; do not edit…`.

*Source: [conform.ts:81–94](../../../../packages/vibestack/src/conform.ts#L81-L94)*

### `bigintReplacer(_key, value)`

*Takes `_key: string`.*

Returns `typeof value === "bigint" ? value.toString() : value`.

*Source: [conform.ts:102](../../../../packages/vibestack/src/conform.ts#L102)*

### `stringifyWire(value)`

*Returns `string`.*

Returns the result of `JSON.stringify(value, bigintReplacer)`.

*Source: [conform.ts:103](../../../../packages/vibestack/src/conform.ts#L103)*

### `resolveExternalDrivers(ownerDrivers?, scripts?)`

*Takes `ownerDrivers: Readonly<Record<string, ResolvedDriverConfig>>`, `scripts: Readonly<Record<string, unknown>>`; returns `ExternalDriverEntry[]`.*

- Computes `merged` as `new Map<string, ExternalDriverEntry>()`.
- **If** `scripts`:
  - **For const [scriptName, command] of Object.entries(scripts):**
    - If `!scriptName.startsWith("driver:")`, reads `continue;`.
    - Calls `scriptName.slice("driver:".length)` (as `specName`).
    - Updates `Stores `specName` → `{ specName, label: `script ${scriptName}`, conf…` in `merged``.
- **If** `ownerDrivers`:
  - **For const [specName, config] of Object.entries(ownerDrivers):**
    - Updates `Stores `specName` → `{ specName, label: `driver ${specName}`, config…` in `merged``.
- Returns `[...merged.values()]`.

*Source: [conform.ts:111–139](../../../../packages/vibestack/src/conform.ts#L111-L139)*

### `createBoundedLineReader(stream, maxLineBytes)`

*Takes `stream: NodeJS.ReadableStream`, `maxLineBytes: number`; returns `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`.*

- Computes `queued` as `[]`.
- Computes `pendingBytes` as `0`.
- Computes `chunks` as `[]`.
- Computes `done` as `false`.
- Computes `failure` as `undefined`.
- Computes `waiter` as `undefined`.
- Computes `flush` as `() => { if (!waiter) return; if (queued.length) { const next = waiter; waiter = und…`.
- Computes `failStream` as `(err: Error) => { if (failure) return; failure = err; done = true; chunks = []; pen…`.
- Calls `stream.on("data", (chunk: Buffer | string) => { if (failure || done) return; let buf = …`.
- Calls `stream.on("end", () => { if (!failure && pendingBytes > 0) { let line = Buffer.concat(c…`.
- Calls `stream.on("error", (err: Error) => failStream(err))`.
- **`next()`:**
  - If `queued.length`, returns the result of `Promise.resolve({ value: queued.shift()!, done: false })`.
  - If `failure`, returns the result of `Promise.reject(failure)`.
  - If `done`, returns the result of `Promise.resolve({ value: undefined, done: true })`.
  - Returns `new Promise((resolve, reject) => { waiter = { resolve, reject }; })`.
- **`close()`:**
  - Updates `done = true`.
  - Updates `chunks = []`.
  - Updates `pendingBytes = 0`.
  - Calls `flush()`.

*Source: [conform.ts:157–253](../../../../packages/vibestack/src/conform.ts#L157-L253)*

### `resolveDriverCwd(root, cfg)`

*Takes `root: string`, `cfg: ResolvedDriverConfig`; returns `string`.*

Calls `path.resolve(root)` (as `resolvedRoot`), computes `driverCwd` as `cfg.cwd && cfg.cwd !== "." ? path.resolve(resolvedRoot, cfg.cwd) : resolvedRoot`, throws `Error` if `driverCwd` is not `resolvedRoot` and `!driverCwd.startsWith(`${resolvedRoot}${path.sep}`)`, and returns `driverCwd`.

*Source: [conform.ts:255–262](../../../../packages/vibestack/src/conform.ts#L255-L262)*

### `driver(child, cfg)`

A real program, one JSON answer for each reset/event/raw request (JSONL v1/v2).

*Takes `child: ChildProcessWithoutNullStreams`, `cfg: ResolvedDriverConfig`; returns `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`.*

- Calls `Math.min(MAX_ANSWER_TIMEOUT_MS, Math.max(100, cfg.timeoutMs || DEFAULT_ANSWER_TIMEOUT_M…` (as `timeoutMs`).
- Computes `stderr` as `""`.
- Computes `launchError` as `undefined`.
- Calls `child.on("error", (error) => { launchError = error; })`.
- Calls `child.stderr.on("data", (data) => { stderr = (stderr + data).slice(-MAX_DRIVER_STDERR_B…`.
- Calls `child.stdin.on("error", () => {})`.
- Calls `createBoundedLineReader(child.stdout, MAX_DRIVER_LINE_BYTES)` (as `reader`).
- Computes `requestNumber` as `0`.
- Computes `ask` as `async (request: DriverRequest): Promise<DriverResponse> => { if (launchError) throw…`.
- **`end()`** — Closes `reader`.

*Source: [conform.ts:265–308](../../../../packages/vibestack/src/conform.ts#L265-L308)*

### `resolveDirectPythonCommand(command, cwd)`

*Takes `command: string`, `cwd: string`; returns `string`.*

- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+(?:--no-sync|--frozen|--quiet|-q))*…` (as `match`).
- Returns `command` if `match` is missing or false.
- Computes `venvRel` as `process.platform === "win32" ? path.join(".venv", "Scripts", "python.exe") : path.j…`.
- Computes `venvPython` as `undefined`.
- Calls `path.resolve(cwd)` (as `dir`).
- **For let depth = 0; depth < 6; depth += 1:**
  - Calls `path.join(dir, venvRel)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Updates `venvPython = candidate`.
    - Reads `break;`.
    **On failure:** handles it with ``.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, reads `break;`.
  - Updates `dir = parent`.
- Returns `command` if `venvPython` is missing or false.
- Computes `envPrefix` as `match[1] ?? ""`.
- Computes `tail` as `match[2] ? ` ${match[2]}` : ""`.
- Returns ``${envPrefix}${JSON.stringify(venvPython)}${tail}``.

*Source: [conform.ts:312–333](../../../../packages/vibestack/src/conform.ts#L312-L333)*

### `seededRandom(seed)`

*Takes `seed: number`; returns `() => number`.*

- Computes `state` as `seed >>> 0`.
- Updates `state = (state + 0x6d2b79f5) | 0`.
- Calls `Math.imul(state ^ (state >>> 15), 1 | state)` (as `t`).
- Updates `t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t`.
- Returns `((t ^ (t >>> 14)) >>> 0) / 4_294_967_296`.

*Source: [conform.ts:335–343](../../../../packages/vibestack/src/conform.ts#L335-L343)*

### `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLabel, meta?)`

*Takes `program: ReturnType<typeof driver>`, `machine: Machine`, `states: Map<string, unknown>`, `key: string`, `payload: Record<string, unknown>`, `multiEntity: boolean`, `lines: Record<string, unknown>[]`, `traceLabel: string`, `meta: { sawOutcome: boolean }`; asynchronously returns `Promise<string | undefined>`.*

- Computes `{ domain, model, found }` as `machine`.
- If `states` does not contain `key`, saves `key` in `states`.
- Calls `states.get(key)` (as `current`).
- **If** `Object.hasOwn(payload, "__raw")`:
  - Computes `req` as `{ raw: payload.__raw, ...(model.sender ? { by: payload.by } : {}), ...(multiEntity …`.
  - Awaits `program.ask(req)` (as `answer`).
  - If `meta` and `answer.outcome` is present, updates `meta.sawOutcome = true`.
  - Calls `lines.push({ ...req, ...answer })`.
  - **If** `Object.hasOwn(payload, "__extraCleanEvent")`:
    - Computes `cleanEvent` as `payload.__extraCleanEvent`.
    - Calls `transition(domain, found, current, cleanEvent, payload.by)` (as `applied`).
    - Returns `applied` if `applied` is a string.
    - **If** `answer.outcome` is "accepted":
      - Returns ``${traceLabel}, line ${lines.length}: extra-field raw input was accepted when spec refuse…` if `applied.allowed` is missing or false.
      - Saves `key` in `states`.
      - Calls `compareObservation(domain, found, applied.after, answer.state)` (as `problem`).
      - Returns ``${traceLabel}, line ${lines.length}: extra-field raw input diverged from clean event: ${…` if `problem`.
      - Returns `undefined`.
    - Calls `compareObservation(domain, found, current, answer.state)` (as `problem`).
    - Returns ``${traceLabel}, line ${lines.length}: refused extra-field raw input changed state: ${prob…` if `problem`.
    - Returns `undefined`.
  - Returns ``${traceLabel}, line ${lines.length}: malformed raw input was ${answer.outcome}, expected…` if `answer.outcome` is present and `answer.outcome` is not "refused".
  - Calls `compareObservation(domain, found, current, answer.state)` (as `problem`).
  - Returns ``${traceLabel}, line ${lines.length}: malformed raw input changed state: ${problem}\n${li…` if `problem`.
  - Returns `undefined`.
- Computes `{ by, ...event }` as `payload`.
- Computes `req` as `{ event, ...(model.sender ? { by } : {}), ...(multiEntity ? { key } : {}), }`.
- Awaits `program.ask(req)` (as `answer`).
- If `meta` and `answer.outcome` is present, updates `meta.sawOutcome = true`.
- Computes `line` as `{ ...req, ...answer }`.
- Calls `lines.push(line)`.
- Calls `transition(domain, found, current, event, by)` (as `applied`).
- Returns `applied` if `applied` is a string.
- Returns ``${traceLabel}, line ${lines.length}: the spec ${applied.allowed ? "allows" : "refuses"} …` if `answer.outcome` is present and `applied.allowed !== (answer.outcome === "accepted")`.
- Saves `key` in `states`.
- **If** `Object.hasOwn(answer, "out")`:
  - Returns ``${traceLabel}, line ${lines.length}: this spec does not emit effects\n${lines.map(string…` if `found.outputShape` is missing or false.
  - Returns ``${traceLabel}, line ${lines.length}: emitted effects differ from the spec\n${lines.map(s…` if `canonical(answer.out, found.outputShape)` is not `canonical(applied.out, found.outputShape)`.
- Computes `filed` as `Object.hasOwn(answer, "receipts") && receiptProblem(domain, found, applied.event, a…`.
- Returns ``${traceLabel}, line ${lines.length}: ${filed}\n${lines.map(stringifyWire).join("\n")}`` if `filed`.
- Calls `compareObservation(domain, found, applied.after, answer.state)` (as `problem`).
- Returns ``${traceLabel}, line ${lines.length}: ${problem}\n${lines.map(stringifyWire).join("\n")}`` if `problem`.
- Returns `undefined`.

*Source: [conform.ts:345–419](../../../../packages/vibestack/src/conform.ts#L345-L419)*

### `replayExternalTrace(program, machine, keys, multiEntity, steps, traceLabel)`

*Takes `program: ReturnType<typeof driver>`, `machine: Machine`, `keys: readonly string[]`, `multiEntity: boolean`, `steps: readonly ExternalTraceStep[]`, `traceLabel: string`; asynchronously returns `Promise<string | undefined>`.*

- Computes `{ domain, found }` as `machine`.
- Computes `resetReq` as `multiEntity ? { reset: true, keys: [...keys] } : {}`.
- Awaits `program.ask(resetReq)` (as `initial`).
- Computes `lines` as `[{ state: initial.state }]`.
- Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
- Returns ``${traceLabel}: reset ${resetProblem}`` if `resetProblem`.
- Computes `states` as `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
- **For const [key, payload] of steps:**
  - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…` (as `problem`).
  - Returns `problem` if `problem`.
- Returns `undefined`.

*Source: [conform.ts:421–441](../../../../packages/vibestack/src/conform.ts#L421-L441)*

### `shrinkExternalTrace(program, machine, keys, multiEntity, steps, initialWhy)`

*Takes `program: ReturnType<typeof driver>`, `machine: Machine`, `keys: readonly string[]`, `multiEntity: boolean`, `steps: readonly ExternalTraceStep[]`, `initialWhy: string`; asynchronously returns `Promise<{ trace: ExternalTraceStep[]; why: string; }>`.*

- Computes `shrunk` as `[...steps]`.
- Computes `why` as `initialWhy`.
- **For let i = shrunk.length - 1; i >= 0; i--:**
  - Calls `shrunk.toSpliced(i, 1)` (as `candidate`).
  - Awaits `replayExternalTrace(program, machine, keys, multiEntity, candidate, "trace shrink")` (as `nextWhy`).
  - **If** `nextWhy`:
    - Updates `shrunk = candidate`.
    - Updates `why = nextWhy`.
- Returns `{ trace: shrunk, why }`.

*Source: [conform.ts:443–462](../../../../packages/vibestack/src/conform.ts#L443-L462)*

### `malformedProbesFor(found, domain)`

*Takes `found: Found<any>`, `domain: Oracle<any, any>`; returns `unknown[]`.*

- Computes `probes` as `[null, "not-an-event", { type: "__vibestack_invalid_event__" }]`.
- Computes `seenTypes` as `new Set<string>()`.
- **For const rawSample of found.events:**
  - Computes `sample` as `rawSample`.
  - If `sample` is missing or false or `sample` is not an object, reads `continue;`.
  - Calls `String(sample.type ?? "")` (as `type`).
  - If `seenTypes` already contains `type` or `seenTypes.size` is at least `4`, reads `continue;`.
  - Calls `seenTypes.add(type)`.
  - Computes `{ by: _by, ...event }` as `sample`.
  - Calls `Object.keys(event).filter((k) => k !== "type")` (as `fields`).
  - If `fields.length` is missing or false, reads `continue;`.
  - Computes `field` as `fields[0]`.
  - Computes `missing` as `{ ...event }`.
  - Reads `delete missing[field]`.
  - If `domain.parseEvent(missing)` is `undefined`, calls `probes.push(missing)`.
  - Computes `wrongType` as `{ ...event, [field]: typeof event[field] === "number" ? "__vibestack_bad_int__" : 1…`.
  - If `domain.parseEvent(wrongType)` is `undefined`, calls `probes.push(wrongType)`.
- Returns `probes`.

*Source: [conform.ts:464–484](../../../../packages/vibestack/src/conform.ts#L464-L484)*

### `drive(root, machine, cfg, wrote, mode)`

*Takes `root: string`, `machine: Machine`, `cfg: ResolvedDriverConfig`, `wrote: Map<string, string>`, `mode: TestProfile`; asynchronously returns `Promise<string | undefined>`.*

Calls `resolveDriverCwd(root, cfg)` (as `cwd`), awaits `resolveDirectCargoCommand(cfg.command, cwd)` (as `cargo`), calls `resolveDirectPythonCommand(cargo ?? cfg.command, cwd)` (as `command`), and returns the result of `runDriver(root, machine.model.name, command, cwd, (child) => compareDriver(root, machin…`.

*Source: [conform.ts:486–498](../../../../packages/vibestack/src/conform.ts#L486-L498)*

### `compareDriver(root, machine, cfg, wrote, mode, program)`

*Takes `root: string`, `machine: Machine`, `cfg: ResolvedDriverConfig`, `wrote: Map<string, string>`, `mode: TestProfile`, `program: ReturnType<typeof driver>`; asynchronously returns `Promise<string | undefined>`.*

- Computes `{ domain, model, found }` as `machine`.
- Computes `keys` as `cfg.keys && cfg.keys.length > 0 ? cfg.keys : ["a"]`.
- Calls `Boolean(cfg.keys && cfg.keys.length > 0)` (as `multiEntity`).
- Computes `resetReq` as `multiEntity ? { reset: true, keys: [...keys] } : {}`.
- Calls `planModel(domain, found.events, found.shape, { strategy: "transitions", includeRefusals…` (as `plan`).
- Computes `orderedTraces` as `new Map<string, readonly Sent<any>[]>()`.
- **For const trace of [...plan.paths.map((p) => p.events), ...found.tra…:**
  - Saves `canonical(trace, "scalar")` in `orderedTraces`.
- Calls `found.events.map(({ by, ...event }: any): Line => model.sender ? { event, by } : { even…` (as `requests`).
- Computes `MAX_INLINE_REFUSALS` as `64`.
- Computes `emittedRefusedTypes` as `new Set<string>()`.
- Computes `emittedModeRefusals` as `new Set<string>()`.
- Calls `[...new Set(found.events.map((e: any) => String(e?.type ?? "")))].sort(compareText)` (as `transitionNames`).
- Computes `eventsByType` as `new Map<string, Line[]>()`.
- **For const req of requests:**
  - Calls `String((req.event as { type?: unknown })?.type ?? "")` (as `type`).
  - Calls `eventsByType.get(type)` (as `list`).
  - **If** `list`:
    - Calls `list.push(req)`.
  - **Otherwise:**
    - Saves `type` in `eventsByType`.
- Computes `modeCache` as `new WeakMap<object, string>()`.
- Computes `modeKeyOf` as `(state: unknown) => { if (state !== null && typeof state === "object") { const cach…`.
- Computes `totalRefusals` as `0`.
- Computes `refusalOffset` as `0`.
- Computes `savedDirRel` as ``${COUNTEREXAMPLES}/${model.name}``.
- Calls `path.join(root, savedDirRel)` (as `savedDirAbs`).
- Calls `profile(mode)` (as `{ seed }`).
- Computes `meta` as `{ sawOutcome: false }`.
- Computes `persistShrunk` as `async (executed: ExternalTraceStep[], rawWhy: string, label: string): Promise<strin…`.
- **Runs with guaranteed cleanup:**
  - **If** `fs.existsSync(savedDirAbs)`:
    - Calls `fs.readdirSync(savedDirAbs).filter((f) => f.endsWith(".json")).sort()` (as `savedFiles`).
    - **For const file of savedFiles:**
      - Calls `path.join(savedDirAbs, file)` (as `savedPath`).
      - Calls `JSON.parse(fs.readFileSync(savedPath, "utf8"))` (as `parsed`).
      - If `!Array.isArray(parsed.trace)`, reads `continue;`.
      - Awaits `replayExternalTrace(program, machine, keys, multiEntity, parsed.trace, `trace ${savedDi…` (as `problem`).
      - Returns `problem` if `problem`.
  - **For const [n, events] of [...orderedTraces.values()].entries():**
    - Computes `traceLabel` as ``trace ${n + 1}``.
    - Awaits `program.ask(resetReq)` (as `initial`).
    - Computes `lines` as `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
    - If `resetProblem`, returns the result of `persistShrunk([], `${traceLabel}: reset ${resetProblem}`, String(n + 1))`.
    - Computes `states` as `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Computes `executed` as `[]`.
    - Computes `activeKey` as `(idx: number) => keys[idx % keys.length]`.
    - Computes `sendAndRecord` as `async (key: string, payload: Record<string, unknown>): Promise<string | undefined> …`.
    - Computes `refuse` as `async (key: string): Promise<string | undefined> => { if (!requests.length || total…`.
    - **For let stepIdx = 0; stepIdx < events.length; stepIdx++:**
      - Computes `key` as `multiEntity ? activeKey(stepIdx) : keys[0]`.
      - Awaits `refuse(key)` (as `refuseProblem`).
      - Returns `refuseProblem` if `refuseProblem`.
      - Computes `sent` as `events[stepIdx]`.
      - Awaits `sendAndRecord(key, sent)` (as `stepProblem`).
      - Returns `stepProblem` if `stepProblem`.
    - Awaits `refuse(keys[0])` (as `tailRefuse`).
    - Returns `tailRefuse` if `tailRefuse`.
  - **If** `requests` is non-empty:
    - Calls `seededRandom(seed)` (as `random`).
    - Computes `walkCount` as `mode === "nightly" ? 50 : 10`.
    - Computes `walkSteps` as `mode === "nightly" ? 30 : 20`.
    - Computes `objAllowed` as `new WeakMap<object, Line[]>()`.
    - Computes `primAllowed` as `new Map<unknown, Line[]>()`.
    - Computes `enabledForState` as `(state: unknown): Line[] => { const isObj = state !== null && typeof state === "obj…`.
    - **For let w = 0; w < walkCount; w += 1:**
      - Computes `walkLabel` as ``walk ${w + 1} of seed ${seed}``.
      - Awaits `program.ask(resetReq)` (as `initial`).
      - Computes `lines` as `[{ state: initial.state }]`.
      - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
      - If `resetProblem`, returns the result of `persistShrunk([], `trace ${walkLabel}: reset ${resetProblem}`, `walk-${w + 1}`)`.
      - Computes `states` as `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
      - Computes `executed` as `[]`.
      - **For let stepIdx = 0; stepIdx < walkSteps; stepIdx += 1:**
        - Computes `key` as `keys[Math.floor(random() * keys.length)]`.
        - Computes `current` as `states.get(key) ?? domain.initial`.
        - Calls `enabledForState(current)` (as `allowed`).
        - Computes `pool` as `allowed.length > 0 && random() < 0.75 ? allowed : requests`.
        - Computes `picked` as `pool[Math.floor(random() * pool.length)]`.
        - Computes `payload` as `model.sender ? { ...(picked.event as Record<string, unknown>), by: picked.by } : { …`.
        - Calls `executed.push([key, payload])`.
        - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, `trace …` (as `problem`).
        - If `problem`, returns the result of `persistShrunk(executed, problem, `walk-${w + 1}`)`.
  - Computes `shouldProbeRaw` as `cfg.probeRaw || (meta.sawOutcome && !isProbeRawExplicitlyDisabled(cfg))`.
  - **If** `shouldProbeRaw`:
    - Calls `malformedProbesFor(found, domain)` (as `probes`).
    - Computes `sampleRaw` as `found.events[0]`.
    - Computes `sampleSender` as `model.sender ? sampleRaw?.by : undefined`.
    - Awaits `program.ask(resetReq)` (as `initial`).
    - Computes `lines` as `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
    - If `resetProblem`, returns the result of `persistShrunk([], `trace raw: reset ${resetProblem}`, "raw")`.
    - Computes `states` as `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Computes `executed` as `[]`.
    - **For const raw of probes:**
      - Computes `payload` as `model.sender ? { __raw: raw, by: sampleSender } : { __raw: raw }`.
      - Calls `executed.push([keys[0], payload])`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], payload, multiEntity, lines, "tr…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
    - **If** `model.sender` and `sampleRaw` and `domain.parseSender?.("__vibestack_invalid_sender__")` is `undefined`:
      - Computes `{ by: _by, ...cleanEvent }` as `sampleRaw`.
      - Computes `spoofPayload` as `{ __raw: cleanEvent, by: "__vibestack_invalid_sender__" }`.
      - Calls `executed.push([keys[0], spoofPayload])`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], spoofPayload, multiEntity, lines…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
    - **If** `sampleRaw`:
      - Computes `{ by: _by, ...cleanEvent }` as `sampleRaw`.
      - Computes `extraPayload` as `{ __raw: { ...cleanEvent, __vibestack_extra__: "ignored" }, __extraCleanEvent: clea…`.
      - Calls `executed.push([keys[0], extraPayload])`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], extraPayload, multiEntity, lines…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
  **Always afterwards:** calls `program.end()`.

*Source: [conform.ts:500–708](../../../../packages/vibestack/src/conform.ts#L500-L708)*

### `stripScriptComments(source)`

*Takes `source: string`; returns `string`.*

Returns the result of `source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")`.

*Source: [conform.ts:710–712](../../../../packages/vibestack/src/conform.ts#L710-L712)*

### `normalizeShellModuleName(raw)`

*Takes `raw: string`; returns `string | undefined`.*

- Returns `undefined` if `raw` is missing or false or `raw` is "_machine" or `raw` is "_conformance" or `raw` is "_emulate" or `raw` is "prelude" or `raw` is "self" or `raw` is "super".
- Returns `undefined` if `raw.endsWith("_kinds")` or `raw.endsWith("_strategies")` or `raw.startsWith("test_")`.
- **If** `raw.endsWith("_machine")`:
  - Calls `raw.slice(0, -"_machine".length)` (as `base`).
  - Returns `base || undefined`.
- Returns `raw`.

*Source: [conform.ts:716–726](../../../../packages/vibestack/src/conform.ts#L716-L726)*

### `stripSimpleComments(text)`

*Takes `text: string`; returns `string`.*

Returns the result of `text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "")`.

*Source: [conform.ts:728–730](../../../../packages/vibestack/src/conform.ts#L728-L730)*

### `collectPythonShellFiles(root)`

*Takes `root: string`; returns `string[]`.*

- Computes `out` as `[]`.
- If `fs.existsSync(path.join(root, "src"))`, calls `out.push(...filesUnder(root, "src").filter((f) => f.endsWith(".py")))`.
- **If** `fs.existsSync(path.join(root, "pyproject.toml"))`:
  - **Tries the following:**
    - **For const entry of fs.readdirSync(root, { withFileTypes: true }):**
      - If `!entry.isDirectory()` or `entry.name.startsWith(".")`, reads `continue;`.
      - If `["gen", "src", "test", "tests", "spec", "emulators", "venv", "__pycache__", "node_modules"].includes(entry.name)`, reads `continue;`.
      - If `fs.existsSync(path.join(root, entry.name, "__init__.py"))`, calls `out.push(...filesUnder(root, entry.name).filter((f) => f.endsWith(".py")))`.
    **On failure:** handles it with ``.
- Returns the result of `[...new Set(out)].sort()`.

*Source: [conform.ts:732–749](../../../../packages/vibestack/src/conform.ts#L732-L749)*

### `shelled(root)`

The machines whose generated adapter/module the package's `src/` shells (TS/VibeLang `.effect`/`.store` `apply`, Rust `<gen>::<m>` / `<m>_machine`, Python `gen.<m>`, or Solidity `is I<Name>`): a shell that keeps the machine's state itself, which only a driver compares with the spec.

*Takes `root: string`; returns `Set<string>`.*

- Computes `names` as `new Set<string>()`.
- Calls `filesUnder(root, "src")` (as `srcFiles`).
- **For const file of srcFiles.filter((f) => /\.(?:[mc]?tsx?|vibex?)$/.…:**
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { if (!bytes.incl…` (as `found`).
  - **For const name of found:**
    - Calls `names.add(name)`.
- Calls `discoverCargoWorkspaceMembers(root)` (as `cargoMembers`).
- Computes `rustCandidates` as `[ ...srcFiles.filter((f) => f.endsWith(".rs")), ...cargoMembers.flatMap((member) =>…`.
- Calls `[...new Set(rustCandidates)].filter((f) => !/(?:^|\/)src\/bin\/driver[^/]*(?:\/main)?\.…` (as `rustFiles`).
- **If** `rustFiles` is non-empty:
  - Calls `readCargoCrateName(path.join(root, "gen", "Cargo.toml"))` (as `genCrate`).
  - Computes `isGenCrate` as `(crate: string) => crate === "gen" || crate === genCrate || crate.endsWith("_gen")`.
  - **For const file of rustFiles:**
    - Calls `rustCodeLines(fs.readFileSync(path.join(root, file), "utf8")).join("\n")` (as `code`).
    - Computes `aliases` as `new Set<string>()`.
    - **For const { path: [crate, module], name… of rustPaths(code, true):**
      - If `crate` is missing or false, reads `continue;`.
      - Computes `generated` as `isGenCrate(crate) || aliases.has(crate)`.
      - If `generated` and `module` is missing or false, calls `aliases.add(name)`.
      - Computes `raw` as `generated ? module : crate.endsWith("_machine") ? crate : undefined`.
      - If `raw` is missing or false or `raw` is "*" or `raw.endsWith("_conformance")`, reads `continue;`.
      - Calls `normalizeShellModuleName(raw)` (as `norm`).
      - If `norm`, calls `names.add(norm)`.
- **For const file of collectPythonShellFiles(root):**
  - If `/(?:^|\/)(?:tests?\/|test_[^/]+\.py$|[^/]+_test\.py$|driver_[^/]+\.py$)/.test(file)`, reads `continue;`.
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const raw = byt…` (as `found`).
  - **For const name of found:**
    - Calls `names.add(name)`.
- **For const file of srcFiles.filter((f) => f.endsWith(".sol") && !f.s…:**
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const clean = s…` (as `found`).
  - **For const name of found:**
    - Calls `names.add(name)`.
- Returns `names`.

*Source: [conform.ts:756–836](../../../../packages/vibestack/src/conform.ts#L756-L836)*

### `stub(name, model)`

What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.

*Takes `name: string`, `model: Model`; returns `string`.*

Returns ``// The driver of ${model.source}: how \`pnpm check\` reaches the application to compare …`.

*Source: [conform.ts:839–854](../../../../packages/vibestack/src/conform.ts#L839-L854)*

### `pythonStub(name, model)`

*Takes `name: string`, `model: Model`; returns `string`.*

Returns ``# The conformance driver of ${model.source} (SPEC.md, "Conformance"). from __future__ im…`.

*Source: [conform.ts:856–884](../../../../packages/vibestack/src/conform.ts#L856-L884)*

### `WORKER_SCRIPT`

Calls `path.join(import.meta.dirname, `conform-worker${path.extname(import.meta.filename)}`)` (as `WORKER_SCRIPT`).

*Source: [conform.ts:888](../../../../packages/vibestack/src/conform.ts#L888)*

### `problemText(text)`

*Takes `text: string`; returns `string`.*

Returns `text.trim() ? text : "the driver failed without an error message"`.

*Source: [conform.ts:891–893](../../../../packages/vibestack/src/conform.ts#L891-L893)*

### `readDriverVerdict(stdout)`

*Takes `stdout: string`; returns `DriverVerdict | undefined`.*

- Computes `terminal` as `stdout.trimEnd().split("\n").at(-1) ?? ""`.
- **Tries the following:**
  - Calls `JSON.parse(terminal)` (as `value`).
  - Returns if `value` is missing or false or `value` is not an object or `Object.keys(value).length` is not `1`.
  - Computes `fields` as `value`.
  - Returns `{ problem: problemText(fields.problem) }` if `Object.hasOwn(fields, "problem")` and `fields.problem` is a string.
  - Returns `{ summary: fields.summary }` if `Object.hasOwn(fields, "summary")` and `fields.summary` is a string and `fields.summary.trim()`.
  **On failure:** handles it with ``.

*Source: [conform.ts:895–904](../../../../packages/vibestack/src/conform.ts#L895-L904)*

### `resolveVibeRegister(root)`

*Takes `root: string`; returns `string | undefined`.*

- **Tries the following:**
  - Returns the result of `createRequire(path.join(root, "package.json")).resolve("vibelang/register")`.
  **If `error (error)` occurs:**
    - Returns `undefined` if `error instanceof Error` and `"code" in error` and `error.code` is "MODULE_NOT_FOUND".
    - Throws `error`.

*Source: [conform.ts:906–913](../../../../packages/vibestack/src/conform.ts#L906-L913)*

### `hasVibeFile(dir)`

*Takes `dir: string`; returns `boolean`.*

- Computes `entries` as `undefined`.
- Tries to updates `entries = fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns `false`.
- **For const entry of entries:**
  - Returns `true` if `entry.isFile()` and `/\.vibex?$/.test(entry.name)`.
  - Returns `true` if `entry.isDirectory()` and `VIBE_SKIP_DIRS` does not contain `entry.name` and `hasVibeFile(path.join(dir, entry.name))`.
- Returns `false`.

*Source: [conform.ts:915–923](../../../../packages/vibestack/src/conform.ts#L915-L923)*

### `packageUsesVibe(root)`

*Takes `root: string`; returns `boolean`.*

- **For const { directory } of workspacePackages(root):**
  - Returns `true` if `hasVibeFile(directory)`.
- Returns `false`.

*Source: [conform.ts:925–930](../../../../packages/vibestack/src/conform.ts#L925-L930)*

### `driverCompileCacheDir()`

*Returns `string`.*

Returns `process.env.NODE_COMPILE_CACHE || path.join(process.env.XDG_CACHE_HOME || path.join(os.ho…`.

*Source: [conform.ts:932–934](../../../../packages/vibestack/src/conform.ts#L932-L934)*

### `counterexamplesDigest(root, name)`

*Takes `root: string`, `name: string`; returns `string`.*

- Calls `filesUnder(root, `${COUNTEREXAMPLES}/${name}`)` (as `files`).
- Returns `""` if `files.length` is missing or false.
- Calls `createHash("sha256")` (as `hash`).
- **For const file of files:**
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- Returns the result of `hash.digest("hex")`.

*Source: [conform.ts:936–942](../../../../packages/vibestack/src/conform.ts#L936-L942)*

### `driven(root, name, foundData, mode, wrote, vibeRegister)`

*Takes `root: string`, `name: string`, `foundData: Uint8Array`, `mode: TestProfile`, `wrote: Map<string, string>`, `vibeRegister: string | undefined`; asynchronously returns `Promise<DriverVerdict>`.*

- Computes `saved` as ``${COUNTEREXAMPLES}/${name}``.
- Computes `before` as `new Set(filesUnder(root, saved))`.
- Computes `nodeArgs` as `[...(vibeRegister ? ["--import", pathToFileURL(vibeRegister).href] : []), WORKER_SC…`.
- Awaits `exec(process.execPath, nodeArgs, root, { ...process.env, NODE_COMPILE_CACHE: driverComp…` (as `r`).
- **For const file of filesUnder(root, saved).filter((file) => !before.…:**
  - Saves `path.join(root, file)` in `wrote`.
- Computes `verdict` as `r.stopped ? undefined : readDriverVerdict(r.stdout)`.
- Returns `verdict` if `verdict` and `verdict.problem` is present or `r.status` is `0`.
- Computes `reason` as `r.stopped ?? (r.status !== 0 ? `exited with status ${r.status}` : "invalid or missi…`.
- Returns `{ problem: `${DRIVERS}/${name}.ts did not finish: ${reason}\n${`${r.stdout}${r.stderr}`.t…`.

*Source: [conform.ts:944–954](../../../../packages/vibestack/src/conform.ts#L944-L954)*

### `conformance(root, machines, scripts, remember, wrote, mode, options?)`

Every driver, configured program and recorded trace of the package `root`. A driver's pass is remembered until what External drivers configured via `vibestack.json` `drivers` or `package.json#scripts["driver:*"]` are cached by input hash when `cache !== false`. A shell with no driver gets one to fill in; what the stage writes is added to `wrote`.

*Takes `root: string`, `machines: Map<string, Machine>`, `scripts: Record<string, string>`, `remember: Remember`, `wrote: Map<string, string>`, `mode: TestProfile`, `options: ConformanceOptions`; asynchronously returns `Promise<Reported<"traces">[]>`.*

- Computes `results` as `[]`.
- Computes `add` as `(where: string, machine: Machine | undefined, problem: string | undefined, subject:…`.
- Computes `ownerLang` as `options?.owner?.lang`.
- Computes `selected` as `(name: string) => options?.moduleName === undefined || options.moduleName === name`.
- Calls `Boolean(ownerLang && ownerLang !== "vibelang" && ownerLang !== "ts")` (as `isPolyglotOwner`).
- **For const name of shelled(root):**
  - If `!selected(name)`, reads `continue;`.
  - Calls `machines.get(name)` (as `machine`).
  - Computes `model` as `machine?.model`.
  - If `model` is missing or false, reads `continue;`.
  - Computes `hasConfiguredDriver` as `Boolean(options?.owner?.drivers?.[name]) || (`driver:${name}` in scripts)`.
  - Calls `path.join(root, DRIVERS, `${name}.ts`)` (as `file`).
  - If `hasConfiguredDriver` or `fs.existsSync(file)`, reads `continue;`.
  - **If** `isPolyglotOwner`:
    - **If** `ownerLang` is "python":
      - Calls `path.join(root, "tests", "drivers", `${name}.py`)` (as `pyStubFile`).
      - **If** `!fs.existsSync(pyStubFile)`:
        - Calls `fs.mkdirSync(path.dirname(pyStubFile), { recursive: true })`.
        - Calls `pythonStub(name, model)` (as `text`).
        - Calls `fs.writeFileSync(pyStubFile, text)`.
        - Saves `pyStubFile` in `wrote`.
    - Calls `add(`driver ${name}`, machine, `src/ shells ${model.source} without a configured confor…`.
  - **Otherwise:**
    - Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
    - Calls `stub(name, model)` — What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in. (as `text`).
    - Calls `fs.writeFileSync(file, text)`.
    - Saves `file` in `wrote`.
- Calls `filesUnder(root, DRIVERS).filter((f) => /^test\/drivers\/\w+\.ts$/.test(f) && selected(…` (as `drivers`).
- Computes `inputs` as `drivers.length ? testInputs(root, mode, "driver") : undefined`.
- Computes `runsTools` as `drivers.length ? packageRunsFormalTools(root, "traces") : false`.
- Computes `vibeRegisterResolved` as `false`.
- Computes `cachedVibeRegister` as `undefined`.
- Computes `getVibeRegister` as `() => { if (!vibeRegisterResolved) { vibeRegisterResolved = true; cachedVibeRegiste…`.
- Reads `interface DriverWave { inFlight: number; afterInputs: string | undefined; done: Promise…`.
- Computes `activeWave` as `undefined`.
- Runs `drivers.map(async (file) => { const name = path.basename(fi…` concurrently (as `driverOutcomes`).
- **For const { file, machine, problem, sum… of driverOutcomes:**
  - Calls `add(file, machine, problem, summary)`.
- Calls `path.join(root, TRACES)` (as `dir`).
- **For const file of fs.existsSync(dir) ? fs.readdirSync(dir).filter((…:**
  - Computes `name` as `file.split(".")[0]`.
  - If `!selected(name)`, reads `continue;`.
  - Calls `machines.get(name)` (as `machine`).
  - Calls `fs.readFileSync(path.join(dir, file), "utf8").trimEnd()` (as `rawText`).
  - Computes `lines` as `rawText ? rawText.split("\n").map((line) => { try { return JSON.parse(line); } catc…`.
  - Computes `off` as `machine && departure(machine.domain, machine.found, lines)`.
  - Calls `add(`${TRACES}/${file}`, machine, machine ? off && `line ${off.line}: ${off.why}` : "no…`.
- Calls `resolveExternalDrivers(options?.owner?.drivers, scripts).filter(({ specName }) => selec…` (as `externalDrivers`).
- Computes `extRunsTools` as `externalDrivers.length ? packageRunsFormalTools(root, "traces") : false`.
- Computes `activeExtWave` as `undefined`.
- Computes `driverInputs` as `(fresh: boolean) => options?.inputFingerprint ? options.inputFingerprint("driver", …`.
- Computes `cachedExtInputs` as `externalDrivers.some((d) => d.config?.cache) ? driverInputs(false) : undefined`.
- Runs `externalDrivers.map(async ({ specName, label, config }) => …` concurrently (as `extOutcomes`).
- **For const { label, machine, problem } of extOutcomes:**
  - Calls `add(label, machine, problem, "simulated states and refused events")`.
- Returns `results`.

*Source: [conform.ts:967–1143](../../../../packages/vibestack/src/conform.ts#L967-L1143)*
