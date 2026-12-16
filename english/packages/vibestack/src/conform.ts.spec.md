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

*Takes `a` (`string`) and `b` (`string`); returns `1 | 0 | -1`.*

Returns `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conform.ts:26](../../../../packages/vibestack/src/conform.ts#L26)*

### `conformanceFound(model, spec, traces, witnesses)`

*Takes `model` (`Model`), `spec` (`Spec`), `traces` (`Step[][]`), and `witnesses` (`{ w: string; trace: Step[] }[]`); returns `Simulated`.*

- Sets `events` to `new Map<string, any>()`.
- Sets `sampleByType` to `new Map<string, any>()`.
- **For each `trace` in `traces`:**
  - **For each `{ event }` in `trace`:**
    - If `event` is missing or false, skips to the next iteration.
    - Calls `canonical(event, "scalar")` (as `key`).
    - If `events` does not contain `key`, saves `key` in `events`.
    - Calls `String(event.type ?? "")` (as `type`).
    - If `type` and `sampleByType` does not contain `type`, saves `type` in `sampleByType`.
- Sets `transitionByGuard` to `new Map(model.transitions.filter((t) => t.guard).map((t) => [t.guard!, t]))`.
- **For each `trace` in `traces`:**
  - **For each `{ evaluated }` in `trace`:**
    - If `evaluated` is missing or false, skips to the next iteration.
    - Calls `transitionByGuard.get(evaluated.name)` (as `t`).
    - Sets `sample` to `sampleByType.get(t.name)` when `t`, otherwise `undefined`.
    - **If** `t` and `sample`:
      - Sets `event` to `{ ...sample, ...evaluated.picks }`.
      - Calls `canonical(event, "scalar")` (as `key`).
      - If `events` does not contain `key`, saves `key` in `events`.
- Calls `traces.map((trace) => trace.flatMap((step) => step.event ? [step.event] : [])).filter((…` (as `rawTraces`).
- Sets `byTransition` to `new Map<string, Sent<any>[]>()`.
- **For each `trace` in `rawTraces`:**
  - **For let i = 0; i < trace.length; i++:**
    - Calls `String(trace[i]?.type ?? "")` (as `type`).
    - If `type` is missing or false, skips to the next iteration.
    - Calls `byTransition.get(type)` (as `existing`).
    - If `existing` is missing or false or `i + 1` is below `existing.length`, saves `type` in `byTransition`.
- Sets `keptTraces` to `new Map<string, Sent<any>[]>()`.
- **For each `trace` in `[...byTransition.values(), ...rawTraces]`:**
  - If `keptTraces.size` is at least `100`, exits the loop.
  - Saves `canonical(trace, "scalar")` in `keptTraces`.
- Returns `{ spec: model.name, source: model.source, sender: !!model.sender, shape: model.shape!, ou…`.

*Source: [conform.ts:28–78](../../../../packages/vibestack/src/conform.ts#L28-L78)*

### `writeConformance(model, write)`

gen/<name>.conformance.ts: the types a test/drivers/<name>.ts is written to, over a copy of conformance.ts.

*Takes `model` (`Model`) and `write` (`(name: string, text: string) => void`).*

Returns if `model.stateType` is missing or false or `model.transitions.length` is missing or false, calls `write("_conformance.ts", fs.readFileSync(path.join(import.meta.dirname, "conformance.ts…`, and calls `write(`${model.name}.conformance.ts`, [ `// Generated from ${model.source}; do not edit…`.

*Source: [conform.ts:81–94](../../../../packages/vibestack/src/conform.ts#L81-L94)*

### `bigintReplacer(_key, value)`

*Takes `_key` (`string`) and `value`.*

Returns `typeof value === "bigint" ? value.toString() : value`.

*Source: [conform.ts:102](../../../../packages/vibestack/src/conform.ts#L102)*

### `stringifyWire(value)`

*Takes `value`; returns `string`.*

Returns the result of `JSON.stringify(value, bigintReplacer)`.

*Source: [conform.ts:103](../../../../packages/vibestack/src/conform.ts#L103)*

### `resolveExternalDrivers(ownerDrivers?, scripts?)`

*Takes optional `ownerDrivers` (`Readonly<Record<string, ResolvedDriverConfig>>`) and optional `scripts` (`Readonly<Record<string, unknown>>`); returns `ExternalDriverEntry[]`.*

- Sets `merged` to `new Map<string, ExternalDriverEntry>()`.
- **If** `scripts`:
  - **For each `[scriptName, command]` in `Object.entries(scripts)`:**
    - If `scriptName` does not start with `"driver:"`, skips to the next iteration.
    - Calls `scriptName.slice("driver:".length)` (as `specName`).
    - Updates `Stores `specName` → `{ specName, label: `script ${scriptName}`, conf…` in `merged``.
- **If** `ownerDrivers`:
  - **For each `[specName, config]` in `Object.entries(ownerDrivers)`:**
    - Updates `Stores `specName` → `{ specName, label: `driver ${specName}`, config…` in `merged``.
- Returns `[...merged.values()]`.

*Source: [conform.ts:111–139](../../../../packages/vibestack/src/conform.ts#L111-L139)*

### `createBoundedLineReader(stream, maxLineBytes)`

*Takes `stream` (`NodeJS.ReadableStream`) and `maxLineBytes` (`number`); returns `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`.*

- Sets `queued` to `[]`.
- Sets `pendingBytes` to `0`.
- Sets `chunks` to `[]`.
- Sets `done` to `false`.
- Sets `failure` to `undefined`.
- Sets `waiter` to `undefined`.
- Sets `flush` to `() => { if (!waiter) return; if (queued.length) { const next = waiter; waiter = und…`.
- Sets `failStream` to `(err: Error) => { if (failure) return; failure = err; done = true; chunks = []; pen…`.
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

*Takes `root` (`string`) and `cfg` (`ResolvedDriverConfig`); returns `string`.*

Calls `path.resolve(root)` (as `resolvedRoot`), sets `driverCwd` to `path.resolve(resolvedRoot, cfg.cwd)` when `cfg.cwd` and `cfg.cwd` is not ".", otherwise `resolvedRoot`, throws `Error` if `driverCwd` is not `resolvedRoot` and `driverCwd` does not start with ``${resolvedRoot}${path.sep}``, and returns `driverCwd`.

*Source: [conform.ts:255–262](../../../../packages/vibestack/src/conform.ts#L255-L262)*

### `driver(child, cfg)`

A real program, one JSON answer for each reset/event/raw request (JSONL v1/v2).

*Takes `child` (`ChildProcessWithoutNullStreams`) and `cfg` (`ResolvedDriverConfig`); returns `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`.*

- Calls `Math.min(MAX_ANSWER_TIMEOUT_MS, Math.max(100, cfg.timeoutMs || DEFAULT_ANSWER_TIMEOUT_M…` (as `timeoutMs`).
- Sets `stderr` to `""`.
- Sets `launchError` to `undefined`.
- Calls `child.on("error", (error) => { launchError = error; })`.
- Calls `child.stderr.on("data", (data) => { stderr = (stderr + data).slice(-MAX_DRIVER_STDERR_B…`.
- Calls `child.stdin.on("error", () => {})`.
- Calls `createBoundedLineReader(child.stdout, MAX_DRIVER_LINE_BYTES)` (as `reader`).
- Sets `requestNumber` to `0`.
- Sets `ask` to `async (request: DriverRequest): Promise<DriverResponse> => { if (launchError) throw…`.
- **`end()`** — Closes `reader`.

*Source: [conform.ts:265–308](../../../../packages/vibestack/src/conform.ts#L265-L308)*

### `resolveDirectPythonCommand(command, cwd)`

*Takes `command` (`string`) and `cwd` (`string`); returns `string`.*

- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+(?:--no-sync|--frozen|--quiet|-q))*…` (as `match`).
- Returns `command` if `match` is missing or false.
- Sets `venvRel` to `path.join(".venv", "Scripts", "python.exe")` when `process.platform` is "win32", otherwise `path.j…`.
- Sets `venvPython` to `undefined`.
- Calls `path.resolve(cwd)` (as `dir`).
- **For let depth = 0; depth < 6; depth += 1:**
  - Calls `path.join(dir, venvRel)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Updates `venvPython = candidate`.
    - Exits the loop.
    **On failure:** handles it with ``.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, exits the loop.
  - Updates `dir = parent`.
- Returns `command` if `venvPython` is missing or false.
- Sets `envPrefix` to `match[1] ?? ""`.
- Sets `tail` to `` ${match[2]}`` when `match[2]`, otherwise `""`.
- Returns ``${envPrefix}${JSON.stringify(venvPython)}${tail}``.

*Source: [conform.ts:312–333](../../../../packages/vibestack/src/conform.ts#L312-L333)*

### `seededRandom(seed)`

*Takes `seed` (`number`); returns `() => number`.*

- Sets `state` to `seed >>> 0`.
- Updates `state = (state + 0x6d2b79f5) | 0`.
- Calls `Math.imul(state ^ (state >>> 15), 1 | state)` (as `t`).
- Updates `t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t`.
- Returns `((t ^ (t >>> 14)) >>> 0) / 4_294_967_296`.

*Source: [conform.ts:335–343](../../../../packages/vibestack/src/conform.ts#L335-L343)*

### `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLabel, meta?)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `states` (`Map<string, unknown>`), `key` (`string`), `payload` (`Record<string, unknown>`), `multiEntity` (`boolean`), `lines` (`Record<string, unknown>[]`), `traceLabel` (`string`), and optional `meta` (`{ sawOutcome: boolean }`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, model, found }` to `machine`.
- If `states` does not contain `key`, saves `key` in `states`.
- Calls `states.get(key)` (as `current`).
- **If** `Object.hasOwn(payload, "__raw")`:
  - Sets `req` to `{ raw: payload.__raw, ...(model.sender ? { by: payload.by } : {}), ...(multiEntity …`.
  - Awaits `program.ask(req)` (as `answer`).
  - If `meta` and `answer.outcome` is present, updates `meta.sawOutcome = true`.
  - Appends `{ ...req, ...answer }` to `lines`.
  - **If** `Object.hasOwn(payload, "__extraCleanEvent")`:
    - Sets `cleanEvent` to `payload.__extraCleanEvent`.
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
- Sets `{ by, ...event }` to `payload`.
- Sets `req` to `{ event, ...(model.sender ? { by } : {}), ...(multiEntity ? { key } : {}), }`.
- Awaits `program.ask(req)` (as `answer`).
- If `meta` and `answer.outcome` is present, updates `meta.sawOutcome = true`.
- Sets `line` to `{ ...req, ...answer }`.
- Appends `line` to `lines`.
- Calls `transition(domain, found, current, event, by)` (as `applied`).
- Returns `applied` if `applied` is a string.
- Returns ``${traceLabel}, line ${lines.length}: the spec ${applied.allowed ? "allows" : "refuses"} …` if `answer.outcome` is present and `applied.allowed !== (answer.outcome === "accepted")`.
- Saves `key` in `states`.
- **If** `Object.hasOwn(answer, "out")`:
  - Returns ``${traceLabel}, line ${lines.length}: this spec does not emit effects\n${lines.map(string…` if `found.outputShape` is missing or false.
  - Returns ``${traceLabel}, line ${lines.length}: emitted effects differ from the spec\n${lines.map(s…` if `canonical(answer.out, found.outputShape)` is not `canonical(applied.out, found.outputShape)`.
- Sets `filed` to `Object.hasOwn(answer, "receipts") && receiptProblem(domain, found, applied.event, a…`.
- Returns ``${traceLabel}, line ${lines.length}: ${filed}\n${lines.map(stringifyWire).join("\n")}`` if `filed`.
- Calls `compareObservation(domain, found, applied.after, answer.state)` (as `problem`).
- Returns ``${traceLabel}, line ${lines.length}: ${problem}\n${lines.map(stringifyWire).join("\n")}`` if `problem`.
- Returns `undefined`.

*Source: [conform.ts:345–419](../../../../packages/vibestack/src/conform.ts#L345-L419)*

### `replayExternalTrace(program, machine, keys, multiEntity, steps, traceLabel)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (`readonly string[]`), `multiEntity` (`boolean`), `steps` (`readonly ExternalTraceStep[]`), and `traceLabel` (`string`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, found }` to `machine`.
- Sets `resetReq` to `{ reset: true, keys: [...keys] }` when `multiEntity`, otherwise `{}`.
- Awaits `program.ask(resetReq)` (as `initial`).
- Sets `lines` to `[{ state: initial.state }]`.
- Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
- Returns ``${traceLabel}: reset ${resetProblem}`` if `resetProblem`.
- Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
- **For each `[key, payload]` in `steps`:**
  - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…` (as `problem`).
  - Returns `problem` if `problem`.
- Returns `undefined`.

*Source: [conform.ts:421–441](../../../../packages/vibestack/src/conform.ts#L421-L441)*

### `shrinkExternalTrace(program, machine, keys, multiEntity, steps, initialWhy)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (`readonly string[]`), `multiEntity` (`boolean`), `steps` (`readonly ExternalTraceStep[]`), and `initialWhy` (`string`); asynchronously returns `Promise<{ trace: ExternalTraceStep[]; why: string; }>`.*

- Sets `shrunk` to `[...steps]`.
- Sets `why` to `initialWhy`.
- **For let i = shrunk.length - 1; i >= 0; i--:**
  - Calls `shrunk.toSpliced(i, 1)` (as `candidate`).
  - Awaits `replayExternalTrace(program, machine, keys, multiEntity, candidate, "trace shrink")` (as `nextWhy`).
  - **If** `nextWhy`:
    - Updates `shrunk = candidate`.
    - Updates `why = nextWhy`.
- Returns `{ trace: shrunk, why }`.

*Source: [conform.ts:443–462](../../../../packages/vibestack/src/conform.ts#L443-L462)*

### `malformedProbesFor(found, domain)`

*Takes `found` (`Found<any>`) and `domain` (`Oracle<any, any>`); returns `unknown[]`.*

- Sets `probes` to `[null, "not-an-event", { type: "__vibestack_invalid_event__" }]`.
- Sets `seenTypes` to `new Set<string>()`.
- **For each `rawSample` in `found.events`:**
  - Sets `sample` to `rawSample`.
  - If `sample` is missing or false or `sample` is not an object, skips to the next iteration.
  - Calls `String(sample.type ?? "")` (as `type`).
  - If `seenTypes` already contains `type` or `seenTypes.size` is at least `4`, skips to the next iteration.
  - Calls `seenTypes.add(type)`.
  - Sets `{ by: _by, ...event }` to `sample`.
  - Calls `Object.keys(event).filter((k) => k !== "type")` (as `fields`).
  - If `fields.length` is missing or false, skips to the next iteration.
  - Sets `field` to `fields[0]`.
  - Sets `missing` to `{ ...event }`.
  - Reads `delete missing[field]`.
  - If `domain.parseEvent(missing)` is `undefined`, appends `missing` to `probes`.
  - Sets `wrongType` to `{ ...event, [field]: typeof event[field] === "number" ? "__vibestack_bad_int__" : 1…`.
  - If `domain.parseEvent(wrongType)` is `undefined`, appends `wrongType` to `probes`.
- Returns `probes`.

*Source: [conform.ts:464–484](../../../../packages/vibestack/src/conform.ts#L464-L484)*

### `drive(root, machine, cfg, wrote, mode)`

*Takes `root` (`string`), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (`Map<string, string>`), and `mode` (`TestProfile`); asynchronously returns `Promise<string | undefined>`.*

Calls `resolveDriverCwd(root, cfg)` (as `cwd`), awaits `resolveDirectCargoCommand(cfg.command, cwd)` (as `cargo`), calls `resolveDirectPythonCommand(cargo ?? cfg.command, cwd)` (as `command`), and returns the result of `runDriver(root, machine.model.name, command, cwd, (child) => compareDriver(root, machin…`.

*Source: [conform.ts:486–498](../../../../packages/vibestack/src/conform.ts#L486-L498)*

### `compareDriver(root, machine, cfg, wrote, mode, program)`

*Takes `root` (`string`), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (`Map<string, string>`), `mode` (`TestProfile`), and `program` (`ReturnType<typeof driver>`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, model, found }` to `machine`.
- Sets `keys` to `cfg.keys` when `cfg.keys` and `cfg.keys` is non-empty, otherwise `["a"]`.
- Calls `Boolean(cfg.keys && cfg.keys.length > 0)` (as `multiEntity`).
- Sets `resetReq` to `{ reset: true, keys: [...keys] }` when `multiEntity`, otherwise `{}`.
- Calls `planModel(domain, found.events, found.shape, { strategy: "transitions", includeRefusals…` (as `plan`).
- Sets `orderedTraces` to `new Map<string, readonly Sent<any>[]>()`.
- **For each `trace` in `[...plan.paths.map((p) => p.events), ...found.traces]`:**
  - Saves `canonical(trace, "scalar")` in `orderedTraces`.
- Calls `found.events.map(({ by, ...event }: any): Line => model.sender ? { event, by } : { even…` (as `requests`).
- Sets `MAX_INLINE_REFUSALS` to `64`.
- Sets `emittedRefusedTypes` to `new Set<string>()`.
- Sets `emittedModeRefusals` to `new Set<string>()`.
- Calls `[...new Set(found.events.map((e: any) => String(e?.type ?? "")))].sort(compareText)` (as `transitionNames`).
- Sets `eventsByType` to `new Map<string, Line[]>()`.
- **For each `req` in `requests`:**
  - Calls `String((req.event as { type?: unknown })?.type ?? "")` (as `type`).
  - Calls `eventsByType.get(type)` (as `list`).
  - **If** `list`:
    - Appends `req` to `list`.
  - **Otherwise:**
    - Saves `type` in `eventsByType`.
- Sets `modeCache` to `new WeakMap<object, string>()`.
- Sets `modeKeyOf` to `(state: unknown) => { if (state !== null && typeof state === "object") { const cach…`.
- Sets `totalRefusals` to `0`.
- Sets `refusalOffset` to `0`.
- Sets `savedDirRel` to ``${COUNTEREXAMPLES}/${model.name}``.
- Calls `path.join(root, savedDirRel)` (as `savedDirAbs`).
- Calls `profile(mode)` (as `{ seed }`).
- Sets `meta` to `{ sawOutcome: false }`.
- Sets `persistShrunk` to `async (executed: ExternalTraceStep[], rawWhy: string, label: string): Promise<strin…`.
- **Runs with guaranteed cleanup:**
  - **If** `fs.existsSync(savedDirAbs)`:
    - Calls `fs.readdirSync(savedDirAbs).filter((f) => f.endsWith(".json")).sort()` (as `savedFiles`).
    - **For each `file` in `savedFiles`:**
      - Calls `path.join(savedDirAbs, file)` (as `savedPath`).
      - Calls `JSON.parse(fs.readFileSync(savedPath, "utf8"))` (as `parsed`).
      - If `!Array.isArray(parsed.trace)`, skips to the next iteration.
      - Awaits `replayExternalTrace(program, machine, keys, multiEntity, parsed.trace, `trace ${savedDi…` (as `problem`).
      - Returns `problem` if `problem`.
  - **For each `[n, events]` in `[...orderedTraces.values()].entries()`:**
    - Sets `traceLabel` to ``trace ${n + 1}``.
    - Awaits `program.ask(resetReq)` (as `initial`).
    - Sets `lines` to `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
    - If `resetProblem`, returns the result of `persistShrunk([], `${traceLabel}: reset ${resetProblem}`, String(n + 1))`.
    - Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Sets `executed` to `[]`.
    - Sets `activeKey` to `(idx: number) => keys[idx % keys.length]`.
    - Sets `sendAndRecord` to `async (key: string, payload: Record<string, unknown>): Promise<string | undefined> …`.
    - Sets `refuse` to `async (key: string): Promise<string | undefined> => { if (!requests.length || total…`.
    - **For let stepIdx = 0; stepIdx < events.length; stepIdx++:**
      - Sets `key` to `activeKey(stepIdx)` when `multiEntity`, otherwise `keys[0]`.
      - Awaits `refuse(key)` (as `refuseProblem`).
      - Returns `refuseProblem` if `refuseProblem`.
      - Sets `sent` to `events[stepIdx]`.
      - Awaits `sendAndRecord(key, sent)` (as `stepProblem`).
      - Returns `stepProblem` if `stepProblem`.
    - Awaits `refuse(keys[0])` (as `tailRefuse`).
    - Returns `tailRefuse` if `tailRefuse`.
  - **If** `requests` is non-empty:
    - Calls `seededRandom(seed)` (as `random`).
    - Sets `walkCount` to `50` when `mode` is "nightly", otherwise `10`.
    - Sets `walkSteps` to `30` when `mode` is "nightly", otherwise `20`.
    - Sets `objAllowed` to `new WeakMap<object, Line[]>()`.
    - Sets `primAllowed` to `new Map<unknown, Line[]>()`.
    - Sets `enabledForState` to `(state: unknown): Line[] => { const isObj = state !== null && typeof state === "obj…`.
    - **For let w = 0; w < walkCount; w += 1:**
      - Sets `walkLabel` to ``walk ${w + 1} of seed ${seed}``.
      - Awaits `program.ask(resetReq)` (as `initial`).
      - Sets `lines` to `[{ state: initial.state }]`.
      - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
      - If `resetProblem`, returns the result of `persistShrunk([], `trace ${walkLabel}: reset ${resetProblem}`, `walk-${w + 1}`)`.
      - Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
      - Sets `executed` to `[]`.
      - **For let stepIdx = 0; stepIdx < walkSteps; stepIdx += 1:**
        - Sets `key` to `keys[Math.floor(random() * keys.length)]`.
        - Sets `current` to `states.get(key) ?? domain.initial`.
        - Calls `enabledForState(current)` (as `allowed`).
        - Sets `pool` to `allowed` when `allowed` is non-empty and `random()` is below `0.75`, otherwise `requests`.
        - Sets `picked` to `pool[Math.floor(random() * pool.length)]`.
        - Sets `payload` to `{ ...(picked.event as Record<string, unknown>), by: picked.by }` when `model.sender`, otherwise `{ …`.
        - Appends `[key, payload]` to `executed`.
        - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, `trace …` (as `problem`).
        - If `problem`, returns the result of `persistShrunk(executed, problem, `walk-${w + 1}`)`.
  - Sets `shouldProbeRaw` to `cfg.probeRaw || (meta.sawOutcome && !isProbeRawExplicitlyDisabled(cfg))`.
  - **If** `shouldProbeRaw`:
    - Calls `malformedProbesFor(found, domain)` (as `probes`).
    - Sets `sampleRaw` to `found.events[0]`.
    - Sets `sampleSender` to `sampleRaw?.by` when `model.sender`, otherwise `undefined`.
    - Awaits `program.ask(resetReq)` (as `initial`).
    - Sets `lines` to `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)` (as `resetProblem`).
    - If `resetProblem`, returns the result of `persistShrunk([], `trace raw: reset ${resetProblem}`, "raw")`.
    - Sets `states` to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Sets `executed` to `[]`.
    - **For each `raw` in `probes`:**
      - Sets `payload` to `{ __raw: raw, by: sampleSender }` when `model.sender`, otherwise `{ __raw: raw }`.
      - Appends `[keys[0], payload]` to `executed`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], payload, multiEntity, lines, "tr…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
    - **If** `model.sender` and `sampleRaw` and `domain.parseSender?.("__vibestack_invalid_sender__")` is `undefined`:
      - Sets `{ by: _by, ...cleanEvent }` to `sampleRaw`.
      - Sets `spoofPayload` to `{ __raw: cleanEvent, by: "__vibestack_invalid_sender__" }`.
      - Appends `[keys[0], spoofPayload]` to `executed`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], spoofPayload, multiEntity, lines…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
    - **If** `sampleRaw`:
      - Sets `{ by: _by, ...cleanEvent }` to `sampleRaw`.
      - Sets `extraPayload` to `{ __raw: { ...cleanEvent, __vibestack_extra__: "ignored" }, __extraCleanEvent: clea…`.
      - Appends `[keys[0], extraPayload]` to `executed`.
      - Awaits `executeExternalStep(program, machine, states, keys[0], extraPayload, multiEntity, lines…` (as `problem`).
      - If `problem`, returns the result of `persistShrunk(executed, problem, "raw")`.
  **Always afterwards:** calls `program.end()`.

*Source: [conform.ts:500–708](../../../../packages/vibestack/src/conform.ts#L500-L708)*

### `stripScriptComments(source)`

*Takes `source` (`string`); returns `string`.*

Returns the result of `source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")`.

*Source: [conform.ts:710–712](../../../../packages/vibestack/src/conform.ts#L710-L712)*

### `normalizeShellModuleName(raw)`

*Takes `raw` (`string`); returns `string | undefined`.*

- Returns `undefined` if `raw` is missing or false or `raw` is "_machine" or `raw` is "_conformance" or `raw` is "_emulate" or `raw` is "prelude" or `raw` is "self" or `raw` is "super".
- Returns `undefined` if `raw` ends with `"_kinds"` or `raw` ends with `"_strategies"` or `raw` starts with `"test_"`.
- **If** `raw` ends with `"_machine"`:
  - Calls `raw.slice(0, -"_machine".length)` (as `base`).
  - Returns `base || undefined`.
- Returns `raw`.

*Source: [conform.ts:716–726](../../../../packages/vibestack/src/conform.ts#L716-L726)*

### `stripSimpleComments(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "")`.

*Source: [conform.ts:728–730](../../../../packages/vibestack/src/conform.ts#L728-L730)*

### `collectPythonShellFiles(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets `out` to `[]`.
- If `fs.existsSync(path.join(root, "src"))`, appends `...filesUnder(root, "src").filter((f) => f.endsWith(".py"))` to `out`.
- **If** `fs.existsSync(path.join(root, "pyproject.toml"))`:
  - **Tries the following:**
    - **For each `entry` in `fs.readdirSync(root, { withFileTypes: true })`:**
      - If `!entry.isDirectory()` or `entry.name` starts with `"."`, skips to the next iteration.
      - If `["gen", "src", "test", "tests", "spec", "emulators", "venv", "__pycache__", "node_modules"].includes(entry.name)`, skips to the next iteration.
      - If `fs.existsSync(path.join(root, entry.name, "__init__.py"))`, appends `...filesUnder(root, entry.name).filter((f) => f.endsWith(".…` to `out`.
    **On failure:** handles it with ``.
- Returns the result of `[...new Set(out)].sort()`.

*Source: [conform.ts:732–749](../../../../packages/vibestack/src/conform.ts#L732-L749)*

### `shelled(root)`

The machines whose generated adapter/module the package's `src/` shells (TS/VibeLang `.effect`/`.store` `apply`, Rust `<gen>::<m>` / `<m>_machine`, Python `gen.<m>`, or Solidity `is I<Name>`): a shell that keeps the machine's state itself, which only a driver compares with the spec.

*Takes `root` (`string`); returns `Set<string>`.*

- Sets `names` to `new Set<string>()`.
- Calls `filesUnder(root, "src")` (as `srcFiles`).
- **For each `file` in `srcFiles.filter((f) => /\.(?:[mc]?tsx?|vibex?)$/.test(f))`:**
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { if (!bytes.incl…` (as `found`).
  - **For each `name` in `found`:**
    - Calls `names.add(name)`.
- Calls `discoverCargoWorkspaceMembers(root)` (as `cargoMembers`).
- Sets `rustCandidates` to `[ ...srcFiles.filter((f) => f.endsWith(".rs")), ...cargoMembers.flatMap((member) =>…`.
- Calls `[...new Set(rustCandidates)].filter((f) => !/(?:^|\/)src\/bin\/driver[^/]*(?:\/main)?\.…` (as `rustFiles`).
- **If** `rustFiles` is non-empty:
  - Calls `readCargoCrateName(path.join(root, "gen", "Cargo.toml"))` (as `genCrate`).
  - Sets `isGenCrate` to `(crate: string) => crate === "gen" || crate === genCrate || crate.endsWith("_gen")`.
  - **For each `file` in `rustFiles`:**
    - Calls `rustCodeLines(fs.readFileSync(path.join(root, file), "utf8")).join("\n")` (as `code`).
    - Sets `aliases` to `new Set<string>()`.
    - **For each `{ path: [crate, module], name…` in `rustPaths(code, true)`:**
      - If `crate` is missing or false, skips to the next iteration.
      - Sets `generated` to `isGenCrate(crate) || aliases.has(crate)`.
      - If `generated` and `module` is missing or false, calls `aliases.add(name)`.
      - Sets `raw` to `module` when `generated`, otherwise `crate.endsWith("_machine") ? crate : undefined`.
      - If `raw` is missing or false or `raw` is "*" or `raw` ends with `"_conformance"`, skips to the next iteration.
      - Calls `normalizeShellModuleName(raw)` (as `norm`).
      - If `norm`, calls `names.add(norm)`.
- **For each `file` in `collectPythonShellFiles(root)`:**
  - If `/(?:^|\/)(?:tests?\/|test_[^/]+\.py$|[^/]+_test\.py$|driver_[^/]+\.py$)/.test(file)`, skips to the next iteration.
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const raw = byt…` (as `found`).
  - **For each `name` in `found`:**
    - Calls `names.add(name)`.
- **For each `file` in `srcFiles.filter((f) => f.endsWith(".sol") && !f.startsWith(…`:**
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const clean = s…` (as `found`).
  - **For each `name` in `found`:**
    - Calls `names.add(name)`.
- Returns `names`.

*Source: [conform.ts:756–836](../../../../packages/vibestack/src/conform.ts#L756-L836)*

### `stub(name, model)`

What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.

*Takes `name` (`string`) and `model` (`Model`); returns `string`.*

Returns ``// The driver of ${model.source}: how \`pnpm check\` reaches the application to compare …`.

*Source: [conform.ts:839–854](../../../../packages/vibestack/src/conform.ts#L839-L854)*

### `pythonStub(name, model)`

*Takes `name` (`string`) and `model` (`Model`); returns `string`.*

Returns ``# The conformance driver of ${model.source} (SPEC.md, "Conformance"). from __future__ im…`.

*Source: [conform.ts:856–884](../../../../packages/vibestack/src/conform.ts#L856-L884)*

### `WORKER_SCRIPT`

Calls `path.join(import.meta.dirname, `conform-worker${path.extname(import.meta.filename)}`)` (as `WORKER_SCRIPT`).

*Source: [conform.ts:888](../../../../packages/vibestack/src/conform.ts#L888)*

### `problemText(text)`

*Takes `text` (`string`); returns `string`.*

Returns `text.trim() ? text : "the driver failed without an error message"`.

*Source: [conform.ts:891–893](../../../../packages/vibestack/src/conform.ts#L891-L893)*

### `readDriverVerdict(stdout)`

*Takes `stdout` (`string`); returns `DriverVerdict | undefined`.*

- Sets `terminal` to `stdout.trimEnd().split("\n").at(-1) ?? ""`.
- **Tries the following:**
  - Calls `JSON.parse(terminal)` (as `value`).
  - Returns if `value` is missing or false or `value` is not an object or `Object.keys(value).length` is not `1`.
  - Sets `fields` to `value`.
  - Returns `{ problem: problemText(fields.problem) }` if `Object.hasOwn(fields, "problem")` and `fields.problem` is a string.
  - Returns `{ summary: fields.summary }` if `Object.hasOwn(fields, "summary")` and `fields.summary` is a string and `fields.summary.trim()`.
  **On failure:** handles it with ``.

*Source: [conform.ts:895–904](../../../../packages/vibestack/src/conform.ts#L895-L904)*

### `resolveVibeRegister(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Returns the result of `createRequire(path.join(root, "package.json")).resolve("vibelang/register")`.
  **If `error (error)` occurs:**
    - Returns `undefined` if `error instanceof Error` and `"code" in error` and `error.code` is "MODULE_NOT_FOUND".
    - Throws `error`.

*Source: [conform.ts:906–913](../../../../packages/vibestack/src/conform.ts#L906-L913)*

### `hasVibeFile(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Sets `entries` to `undefined`.
- Tries to updates `entries = fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns `false`.
- **For each `entry` in `entries`:**
  - Returns `true` if `entry.isFile()` and `/\.vibex?$/.test(entry.name)`.
  - Returns `true` if `entry.isDirectory()` and `VIBE_SKIP_DIRS` does not contain `entry.name` and `hasVibeFile(path.join(dir, entry.name))`.
- Returns `false`.

*Source: [conform.ts:915–923](../../../../packages/vibestack/src/conform.ts#L915-L923)*

### `packageUsesVibe(root)`

*Takes `root` (`string`); returns `boolean`.*

- **For each `{ directory }` in `workspacePackages(root)`:**
  - Returns `true` if `hasVibeFile(directory)`.
- Returns `false`.

*Source: [conform.ts:925–930](../../../../packages/vibestack/src/conform.ts#L925-L930)*

### `driverCompileCacheDir()`

*Returns `string`.*

Returns `process.env.NODE_COMPILE_CACHE || path.join(process.env.XDG_CACHE_HOME || path.join(os.ho…`.

*Source: [conform.ts:932–934](../../../../packages/vibestack/src/conform.ts#L932-L934)*

### `counterexamplesDigest(root, name)`

*Takes `root` (`string`) and `name` (`string`); returns `string`.*

- Calls `filesUnder(root, `${COUNTEREXAMPLES}/${name}`)` (as `files`).
- Returns `""` if `files.length` is missing or false.
- Calls `createHash("sha256")` (as `hash`).
- **For each `file` in `files`:**
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- Returns the result of `hash.digest("hex")`.

*Source: [conform.ts:936–942](../../../../packages/vibestack/src/conform.ts#L936-L942)*

### `driven(root, name, foundData, mode, wrote, vibeRegister)`

*Takes `root` (`string`), `name` (`string`), `foundData` (`Uint8Array`), `mode` (`TestProfile`), `wrote` (`Map<string, string>`), and `vibeRegister` (`string | undefined`); asynchronously returns `Promise<DriverVerdict>`.*

- Sets `saved` to ``${COUNTEREXAMPLES}/${name}``.
- Sets `before` to `new Set(filesUnder(root, saved))`.
- Sets `nodeArgs` to `[...(vibeRegister ? ["--import", pathToFileURL(vibeRegister).href] : []), WORKER_SC…`.
- Awaits `exec(process.execPath, nodeArgs, root, { ...process.env, NODE_COMPILE_CACHE: driverComp…` (as `r`).
- **For each `file` in `filesUnder(root, saved).filter((file) => !before.has(file))`:**
  - Saves `path.join(root, file)` in `wrote`.
- Sets `verdict` to `undefined` when `r.stopped`, otherwise `readDriverVerdict(r.stdout)`.
- Returns `verdict` if `verdict` and `verdict.problem` is present or `r.status` is `0`.
- Sets `reason` to `r.stopped ?? (r.status !== 0 ? `exited with status ${r.status}` : "invalid or missi…`.
- Returns `{ problem: `${DRIVERS}/${name}.ts did not finish: ${reason}\n${`${r.stdout}${r.stderr}`.t…`.

*Source: [conform.ts:944–954](../../../../packages/vibestack/src/conform.ts#L944-L954)*

### `conformance(root, machines, scripts, remember, wrote, mode?, options?)`

Every driver, configured program and recorded trace of the package `root`. A driver's pass is remembered until what External drivers configured via `vibestack.json` `drivers` or `package.json#scripts["driver:*"]` are cached by input hash when `cache !== false`. A shell with no driver gets one to fill in; what the stage writes is added to `wrote`.

*Takes `root` (`string`), `machines` (`Map<string, Machine>`), `scripts` (`Record<string, string>`), `remember` (`Remember`), `wrote` (`Map<string, string>`), optional `mode` (`TestProfile`), and optional `options` (`ConformanceOptions`); asynchronously returns `Promise<Reported<"traces">[]>`.*

- Sets `results` to `[]`.
- Sets `add` to `(where: string, machine: Machine | undefined, problem: string | undefined, subject:…`.
- Sets `ownerLang` to `options?.owner?.lang`.
- Sets `selected` to `(name: string) => options?.moduleName === undefined || options.moduleName === name`.
- Calls `Boolean(ownerLang && ownerLang !== "vibelang" && ownerLang !== "ts")` (as `isPolyglotOwner`).
- **For each `name` in `shelled(root)`:**
  - If `!selected(name)`, skips to the next iteration.
  - Calls `machines.get(name)` (as `machine`).
  - Sets `model` to `machine?.model`.
  - If `model` is missing or false, skips to the next iteration.
  - Sets `hasConfiguredDriver` to `Boolean(options?.owner?.drivers?.[name]) || (`driver:${name}` in scripts)`.
  - Calls `path.join(root, DRIVERS, `${name}.ts`)` (as `file`).
  - If `hasConfiguredDriver` or `fs.existsSync(file)`, skips to the next iteration.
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
- Sets `inputs` to `testInputs(root, mode, "driver")` when `drivers.length`, otherwise `undefined`.
- Sets `runsTools` to `packageRunsFormalTools(root, "traces")` when `drivers.length`, otherwise `false`.
- Sets `vibeRegisterResolved` to `false`.
- Sets `cachedVibeRegister` to `undefined`.
- Sets `getVibeRegister` to `() => { if (!vibeRegisterResolved) { vibeRegisterResolved = true; cachedVibeRegiste…`.
- Reads `interface DriverWave { inFlight: number; afterInputs: string | undefined; done: Promise…`.
- Sets `activeWave` to `undefined`.
- Runs `drivers.map(async (file) => { const name = path.basename(fi…` concurrently (as `driverOutcomes`).
- **For each `{ file, machine, problem, sum…` in `driverOutcomes`:**
  - Calls `add(file, machine, problem, summary)`.
- Calls `path.join(root, TRACES)` (as `dir`).
- **For each `file` in `fs.existsSync(dir) ? fs.readdirSync(dir).filter((file) => f…`:**
  - Sets `name` to `file.split(".")[0]`.
  - If `!selected(name)`, skips to the next iteration.
  - Calls `machines.get(name)` (as `machine`).
  - Calls `fs.readFileSync(path.join(dir, file), "utf8").trimEnd()` (as `rawText`).
  - Sets `lines` to `rawText ? rawText.split("\n").map((line) => { try { return JSON.parse(line); } catc…`.
  - Sets `off` to `machine && departure(machine.domain, machine.found, lines)`.
  - Calls `add(`${TRACES}/${file}`, machine, machine ? off && `line ${off.line}: ${off.why}` : "no…`.
- Calls `resolveExternalDrivers(options?.owner?.drivers, scripts).filter(({ specName }) => selec…` (as `externalDrivers`).
- Sets `extRunsTools` to `packageRunsFormalTools(root, "traces")` when `externalDrivers.length`, otherwise `false`.
- Sets `activeExtWave` to `undefined`.
- Sets `driverInputs` to `(fresh: boolean) => options?.inputFingerprint ? options.inputFingerprint("driver", …`.
- Sets `cachedExtInputs` to `driverInputs(false)` when `externalDrivers.some((d) => d.config?.cache)`, otherwise `undefined`.
- Runs `externalDrivers.map(async ({ specName, label, config }) => …` concurrently (as `extOutcomes`).
- **For each `{ label, machine, problem }` in `extOutcomes`:**
  - Calls `add(label, machine, problem, "simulated states and refused events")`.
- Returns `results`.

*Source: [conform.ts:967–1143](../../../../packages/vibestack/src/conform.ts#L967-L1143)*
