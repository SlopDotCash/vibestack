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

Returns whether `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conform.ts:26](../../../../packages/vibestack/src/conform.ts#L26)*

### `conformanceFound(model, spec, traces, witnesses)`

*Takes `model` (`Model`), `spec` (`Spec`), `traces` (`Step[][]`), and `witnesses` (`{ w: string; trace: Step[] }[]`); returns `Simulated`.*

- Sets the events to whether `new Map<string, any>()`.
- Sets the sample by type to whether `new Map<string, any>()`.
- Walks through each trace in the traces:
  - For each `{ event }` in `trace`:
    - When the event exists:
      - Calls `canonical(event, "scalar")`.
      - If the events does not contain the key, saves the key in the events.
      - Calls `String(event.type ?? "")`.
      - If the type exists and the sample by type does not contain the type, saves the type in the sample by type.
- Sets the transition by guard to `new Map(model.transitions.filter((t) => t.guard).map((t) => [t.guard!, t]))`.
- Walks through each trace in the traces:
  - For each `{ evaluated }` in `trace`:
    - When the evaluated exists:
      - Looks up the evaluated's name in the transition by guard.
      - Sets the sample to `sampleByType.get(t.name)` when the t exists, otherwise nothing (`undefined`).
      - When the t exists and the sample exists:
        - Sets the event to `{ ...sample, ...evaluated.picks }`.
        - Calls `canonical(event, "scalar")`.
        - If the events does not contain the key, saves the key in the events.
- Calls `traces.map((trace) => trace.flatMap((step) => step.event ? [step.event] : [])).filter((…`.
- Sets the by transition to whether `new Map<string, Sent<any>[]>()`.
- Walks through each trace in the raw traces:
  - For let i = 0; i < trace.length; i++:
    - Calls `String(trace[i]?.type ?? "")`.
    - When the type exists:
      - Looks up the type in the by transition.
      - If the existing is missing or `i + 1` is below the existing's length, saves the type in the by transition.
- Sets the kept traces to whether `new Map<string, Sent<any>[]>()`.
- Walks through each trace in `[...byTransition.values(), ...rawTraces]`:
  - If the kept traces' size is at least 100, exits the loop.
  - Saves `canonical(trace, "scalar")` in the kept traces.
- Returns `{ spec: model.name, source: model.source, sender: !!model.sender, shape: model.shape!, ou…`.

*Source: [conform.ts:28–78](../../../../packages/vibestack/src/conform.ts#L28-L78)*

### `writeConformance(model, write)`

gen/<name>.conformance.ts: the types a test/drivers/<name>.ts is written to, over a copy of conformance.ts.

*Takes `model` (`Model`) and `write` (`(name: string, text: string) => void`).*

Returns if the model's state type is missing or the model's transitions length is missing, calls `write("_conformance.ts", fs.readFileSync(path.join(import.meta.dirname, "conformance.ts…`, and calls `write(`${model.name}.conformance.ts`, [ `// Generated from ${model.source}; do not edit…`.

*Source: [conform.ts:81–94](../../../../packages/vibestack/src/conform.ts#L81-L94)*

### `bigintReplacer(_key, value)`

*Takes `_key` (`string`) and `value`.*

Returns whether `typeof value` is `"bigint" ? value.toString() : value`.

*Source: [conform.ts:102](../../../../packages/vibestack/src/conform.ts#L102)*

### `stringifyWire(value)`

*Takes `value`; returns `string`.*

Delegates to `JSON.stringify(value, bigintReplacer)`.

*Source: [conform.ts:103](../../../../packages/vibestack/src/conform.ts#L103)*

### `resolveExternalDrivers(ownerDrivers?, scripts?)`

*Takes optional `ownerDrivers` (`Readonly<Record<string, ResolvedDriverConfig>>`) and optional `scripts` (`Readonly<Record<string, unknown>>`); returns `ExternalDriverEntry[]`.*

- Sets the merged to whether `new Map<string, ExternalDriverEntry>()`.
- When the scripts exists:
  - For each `[scriptName, command]` in `Object.entries(scripts)`:
    - When the script name starts with "driver:":
      - Calls `scriptName.slice("driver:".length)`.
      - Updates `Stores `specName` → `{ specName, label: `script ${scriptName}`, conf…` in `merged``.
- When the owner drivers exists:
  - For each `[specName, config]` in `Object.entries(ownerDrivers)`:
    - Updates `Stores `specName` → `{ specName, label: `driver ${specName}`, config…` in `merged``.
- Returns `[...merged.values()]`.

*Source: [conform.ts:111–139](../../../../packages/vibestack/src/conform.ts#L111-L139)*

### `createBoundedLineReader(stream, maxLineBytes)`

*Takes `stream` (`NodeJS.ReadableStream`) and `maxLineBytes` (`number`); returns `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`.*

- Sets the queued to an empty list.
- Sets the pending bytes to 0.
- Sets the chunks to an empty list.
- Sets the done to false.
- Sets the failure to nothing (`undefined`).
- Sets the waiter to nothing (`undefined`).
- Sets the flush to `() => { if (!waiter) return; if (queued.length) { const next = waiter; waiter = und…`.
- Sets the fail stream to `(err: Error) => { if (failure) return; failure = err; done = true; chunks = []; pen…`.
- Calls `stream.on("data", (chunk: Buffer | string) => { if (failure || done) return; let buf = …`.
- Calls `stream.on("end", () => { if (!failure && pendingBytes > 0) { let line = Buffer.concat(c…`.
- Calls `stream.on("error", (err: Error) => failStream(err))`.
- **`next()`:**
  - If `queued.length`, delegates to `Promise.resolve({ value: queued.shift()!, done: false })`.
  - If the failure exists, delegates to `Promise.reject(failure)`.
  - If the done exists, delegates to `Promise.resolve({ value: undefined, done: true })`.
  - Returns `new Promise((resolve, reject) => { waiter = { resolve, reject }; })`.
- **`close()`:**
  - Updates the done to true.
  - Updates the chunks to an empty list.
  - Updates the pending bytes to 0.
  - Calls `flush()`.

*Source: [conform.ts:157–253](../../../../packages/vibestack/src/conform.ts#L157-L253)*

### `resolveDriverCwd(root, cfg)`

*Takes `root` (`string`) and `cfg` (`ResolvedDriverConfig`); returns `string`.*

Calls `path.resolve(root)`, sets the driver working directory to `path.resolve(resolvedRoot, cfg.cwd)` when `cfg.cwd` and the config's working directory is not ".", otherwise the resolved root, throws an error (`driver cwd "${cfg.cwd}" escapes project root`) if the driver working directory is not the resolved root and the driver working directory does not start with `${resolvedRoot}${path.sep}`, and returns the driver working directory.

*Source: [conform.ts:255–262](../../../../packages/vibestack/src/conform.ts#L255-L262)*

### `driver(child, cfg)`

A real program, one JSON answer for each reset/event/raw request (JSONL v1/v2).

*Takes `child` (`ChildProcessWithoutNullStreams`) and `cfg` (`ResolvedDriverConfig`); returns `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`.*

- Calls `Math.min(MAX_ANSWER_TIMEOUT_MS, Math.max(100, cfg.timeoutMs || DEFAULT_ANSWER_TIMEOUT_M…`.
- Sets the stderr to "".
- Sets the launch error to nothing (`undefined`).
- Calls `child.on("error", (error) => { launchError = error; })`.
- Calls `child.stderr.on("data", (data) => { stderr = (stderr + data).slice(-MAX_DRIVER_STDERR_B…`.
- Calls `child.stdin.on("error", () => {})`.
- Calls `createBoundedLineReader(child.stdout, MAX_DRIVER_LINE_BYTES)`.
- Sets the request number to 0.
- Sets the ask to `async (request: DriverRequest): Promise<DriverResponse> => { if (launchError) throw…`.
- **`end()`** — Closes the reader.

*Source: [conform.ts:265–308](../../../../packages/vibestack/src/conform.ts#L265-L308)*

### `resolveDirectPythonCommand(command, cwd)`

*Takes `command` (`string`) and `cwd` (`string`); returns `string`.*

- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+(?:--no-sync|--frozen|--quiet|-q))*…`.
- Returns the command if the match is missing.
- Sets the venv direction to `path.join(".venv", "Scripts", "python.exe")` when the process' platform is "win32", otherwise `path.j…`.
- Sets the venv python to nothing (`undefined`).
- Calls `path.resolve(cwd)`.
- For let depth = 0; depth < 6; depth += 1:
  - Calls `path.join(dir, venvRel)`.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Updates the venv python to the candidate.
    - Exits the loop.
    On failure: handles it with ``.
  - Calls `path.dirname(dir)`.
  - If the parent is the directory, exits the loop.
  - Updates the directory to the parent.
- Returns the command if the venv python is missing.
- Sets the environment prefix to match[1] ?? ".
- Sets the tail to `` ${match[2]}`` when `match[2]`, otherwise "".
- Returns ``${envPrefix}${JSON.stringify(venvPython)}${tail}``.

*Source: [conform.ts:312–333](../../../../packages/vibestack/src/conform.ts#L312-L333)*

### `seededRandom(seed)`

*Takes `seed` (`number`); returns `() => number`.*

- Sets the state to whether `seed >>> 0`.
- Updates the state to `(state + 0x6d2b79f5) | 0`.
- Calls `Math.imul(state ^ (state >>> 15), 1 | state)`.
- Updates the t to whether `(t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t`.
- Returns whether `((t ^ (t >>> 14)) >>> 0) / 4_294_967_296`.

*Source: [conform.ts:335–343](../../../../packages/vibestack/src/conform.ts#L335-L343)*

### `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLabel, meta?)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `states` (`Map<string, unknown>`), `key` (`string`), `payload` (`Record<string, unknown>`), `multiEntity` (`boolean`), `lines` (`Record<string, unknown>[]`), `traceLabel` (`string`), and optional `meta` (`{ sawOutcome: boolean }`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, model, found }` to the machine.
- If the states does not contain the key, saves the key in the states.
- Looks up the key in the states.
- When `Object.hasOwn(payload, "__raw")`:
  - Sets the request to `{ raw: payload.__raw, ...(model.sender ? { by: payload.by } : {}), ...(multiEntity …`.
  - Awaits `program.ask(req)`.
  - If the metadata exists and the answer's outcome is present, updates `meta.sawOutcome = true`.
  - Appends `{ ...req, ...answer }` to the lines.
  - When `Object.hasOwn(payload, "__extraCleanEvent")`:
    - Sets the clean event to the payload's extra clean event.
    - Calls `transition(domain, found, current, cleanEvent, payload.by)`.
    - Returns the applied if the applied is a string.
    - When the answer's outcome is "accepted":
      - Returns ``${traceLabel}, line ${lines.length}: extra-field raw input was accepted when spec refuse…` if the applied's allowed is missing.
      - Saves the key in the states.
      - Calls `compareObservation(domain, found, applied.after, answer.state)`.
      - Returns ``${traceLabel}, line ${lines.length}: extra-field raw input diverged from clean event: ${…` when the problem exists, otherwise returns nothing (`undefined`).
    - Calls `compareObservation(domain, found, current, answer.state)`.
    - Returns ``${traceLabel}, line ${lines.length}: refused extra-field raw input changed state: ${prob…` when the problem exists, otherwise returns nothing (`undefined`).
  - Returns ``${traceLabel}, line ${lines.length}: malformed raw input was ${answer.outcome}, expected…` if the answer's outcome is present and the answer's outcome is not "refused".
  - Calls `compareObservation(domain, found, current, answer.state)`.
  - Returns ``${traceLabel}, line ${lines.length}: malformed raw input changed state: ${problem}\n${li…` when the problem exists, otherwise returns nothing (`undefined`).
- Sets `{ by, ...event }` to the payload.
- Sets the request to `{ event, ...(model.sender ? { by } : {}), ...(multiEntity ? { key } : {}), }`.
- Awaits `program.ask(req)`.
- If the metadata exists and the answer's outcome is present, updates `meta.sawOutcome = true`.
- Sets the line to `{ ...req, ...answer }`.
- Appends the line to the lines.
- Calls `transition(domain, found, current, event, by)`.
- Returns the applied if the applied is a string.
- Returns ``${traceLabel}, line ${lines.length}: the spec ${applied.allowed ? "allows" : "refuses"} …` if the answer's outcome is present and `applied.allowed !== (answer.outcome === "accepted")`.
- Saves the key in the states.
- When `Object.hasOwn(answer, "out")`:
  - Returns ``${traceLabel}, line ${lines.length}: this spec does not emit effects\n${lines.map(string…` if the found's output shape is missing.
  - Returns ``${traceLabel}, line ${lines.length}: emitted effects differ from the spec\n${lines.map(s…` if `canonical(answer.out, found.outputShape)` is not `canonical(applied.out, found.outputShape)`.
- Sets the filed to whether `Object.hasOwn(answer, "receipts")` and `receiptProblem(domain, found, applied.event, a…`.
- Returns ``${traceLabel}, line ${lines.length}: ${filed}\n${lines.map(stringifyWire).join("\n")}`` if the filed exists.
- Calls `compareObservation(domain, found, applied.after, answer.state)`.
- Returns ``${traceLabel}, line ${lines.length}: ${problem}\n${lines.map(stringifyWire).join("\n")}`` when the problem exists, otherwise returns nothing (`undefined`).

*Source: [conform.ts:345–419](../../../../packages/vibestack/src/conform.ts#L345-L419)*

### `replayExternalTrace(program, machine, keys, multiEntity, steps, traceLabel)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (`readonly string[]`), `multiEntity` (`boolean`), `steps` (`readonly ExternalTraceStep[]`), and `traceLabel` (`string`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, found }` to the machine.
- Sets the reset request to `{ reset: true, keys: [...keys] }` when the multi entity exists, otherwise an empty object.
- Awaits `program.ask(resetReq)`.
- Sets the lines to `[{ state: initial.state }]`.
- Calls `compareObservation(domain, found, domain.initial, initial.state)`.
- Returns ``${traceLabel}: reset ${resetProblem}`` if the reset problem exists.
- Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
- For each `[key, payload]` in `steps`:
  - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…`.
  - Returns the problem if the problem exists.
- Returns nothing (`undefined`).

*Source: [conform.ts:421–441](../../../../packages/vibestack/src/conform.ts#L421-L441)*

### `shrinkExternalTrace(program, machine, keys, multiEntity, steps, initialWhy)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (`readonly string[]`), `multiEntity` (`boolean`), `steps` (`readonly ExternalTraceStep[]`), and `initialWhy` (`string`); asynchronously returns `Promise<{ trace: ExternalTraceStep[]; why: string; }>`.*

- Sets the shrunk to `[...steps]`.
- Sets the why to the initial why.
- For let i = shrunk.length - 1; i >= 0; i--:
  - Calls `shrunk.toSpliced(i, 1)`.
  - Awaits `replayExternalTrace(program, machine, keys, multiEntity, candidate, "trace shrink")`.
  - When the next why exists:
    - Updates the shrunk to the candidate.
    - Updates the why to the next why.
- Returns `{ trace: shrunk, why }`.

*Source: [conform.ts:443–462](../../../../packages/vibestack/src/conform.ts#L443-L462)*

### `malformedProbesFor(found, domain)`

*Takes `found` (`Found<any>`) and `domain` (`Oracle<any, any>`); returns `unknown[]`.*

- Sets the probes to `[null, "not-an-event", { type: "__vibestack_invalid_event__" }]`.
- Sets the seen types to whether `new Set<string>()`.
- Walks through each raw sample in the found's events:
  - Sets the sample to the raw sample.
  - When the sample exists or the sample is not an object:
    - Calls `String(sample.type ?? "")`.
    - When `!(seenTypes.has(type) || seenTypes.size >= 4)`:
      - Adds the type to the seen types.
      - Sets `{ by: _by, ...event }` to the sample.
      - Calls `Object.keys(event).filter((k) => k !== "type")`.
      - When `fields.length`:
        - Sets the field to the first item in the fields.
        - Sets the missing to `{ ...event }`.
        - Reads `delete missing[field]`.
        - If `domain.parseEvent(missing)` is undefined, appends the missing to the probes.
        - Sets the wrong type to whether `{ ...event, [field]: typeof event[field]` is `"number" ? "__vibestack_bad_int__" : 1…`.
        - If `domain.parseEvent(wrongType)` is undefined, appends the wrong type to the probes.
- Returns the probes.

*Source: [conform.ts:464–484](../../../../packages/vibestack/src/conform.ts#L464-L484)*

### `drive(root, machine, cfg, wrote, mode)`

*Takes `root` (`string`), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (`Map<string, string>`), and `mode` (`TestProfile`); asynchronously returns `Promise<string | undefined>`.*

Calls `resolveDriverCwd(root, cfg)`, awaits `resolveDirectCargoCommand(cfg.command, cwd)`, calls `resolveDirectPythonCommand(cargo ?? cfg.command, cwd)`, and delegates to `runDriver(root, machine.model.name, command, cwd, (child) => compareDriver(root, machin…`.

*Source: [conform.ts:486–498](../../../../packages/vibestack/src/conform.ts#L486-L498)*

### `compareDriver(root, machine, cfg, wrote, mode, program)`

*Takes `root` (`string`), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (`Map<string, string>`), `mode` (`TestProfile`), and `program` (`ReturnType<typeof driver>`); asynchronously returns `Promise<string | undefined>`.*

- Sets `{ domain, model, found }` to the machine.
- Sets the keys to the config's keys when `cfg.keys` and the config's keys is non-empty, otherwise `["a"]`.
- Calls `Boolean(cfg.keys && cfg.keys.length > 0)`.
- Sets the reset request to `{ reset: true, keys: [...keys] }` when the multi entity exists, otherwise an empty object.
- Calls `planModel(domain, found.events, found.shape, { strategy: "transitions", includeRefusals…`.
- Sets the ordered traces to whether `new Map<string, readonly Sent<any>[]>()`.
- Walks through each trace in `[...plan.paths.map((p) => p.events), ...found.traces]`:
  - Saves `canonical(trace, "scalar")` in the ordered traces.
- Calls `found.events.map(({ by, ...event }: any): Line => model.sender ? { event, by } : { even…`.
- Sets the maximum inline refusals (`MAX_INLINE_REFUSALS`) to 64.
- Sets the emitted refused types to whether `new Set<string>()`.
- Sets the emitted mode refusals to whether `new Set<string>()`.
- Calls `[...new Set(found.events.map((e: any) => String(e?.type ?? "")))].sort(compareText)`.
- Sets the events by type to whether `new Map<string, Line[]>()`.
- Walks through each request in the requests:
  - Calls `String((req.event as { type?: unknown })?.type ?? "")`.
  - Looks up the type in the events by type.
  - When the list exists:
    - Appends the request to the list.
  - Otherwise:
    - Saves the type in the events by type.
- Sets the mode cache to whether `new WeakMap<object, string>()`.
- Sets the mode key of to `(state: unknown) => { if (state !== null && typeof state === "object") { const cach…`.
- Sets the total refusals to 0.
- Sets the refusal offset to 0.
- Sets the saved directory direction to ``${COUNTEREXAMPLES}/${model.name}``.
- Calls `path.join(root, savedDirRel)`.
- Calls `profile(mode)`.
- Sets the metadata to `{ sawOutcome: false }`.
- Sets the persist shrunk to whether `async (executed: ExternalTraceStep[], rawWhy: string, label: string): Promise` is below `strin…`.
- Runs with guaranteed cleanup:
  - When `fs.existsSync(savedDirAbs)`:
    - Calls `fs.readdirSync(savedDirAbs).filter((f) => f.endsWith(".json")).sort()`.
    - Walks through each file in the saved files:
      - Calls `path.join(savedDirAbs, file)`.
      - Calls `JSON.parse(fs.readFileSync(savedPath, "utf8"))`.
      - When `Array.isArray(parsed.trace)`:
        - Awaits `replayExternalTrace(program, machine, keys, multiEntity, parsed.trace, `trace ${savedDi…`.
        - Returns the problem if the problem exists.
  - For each `[n, events]` in `[...orderedTraces.values()].entries()`:
    - Sets the trace label to ``trace ${n + 1}``.
    - Awaits `program.ask(resetReq)`.
    - Sets the lines to `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)`.
    - If the reset problem exists, delegates to `persistShrunk([], `${traceLabel}: reset ${resetProblem}`, String(n + 1))`.
    - Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Sets the executed to an empty list.
    - Sets the active key to `(idx: number) => keys[idx % keys.length]`.
    - Sets the send and record to whether `async (key: string, payload: Record<string, unknown>): Promise<string | undefined> …`.
    - Sets the refuse to `async (key: string): Promise<string | undefined> => { if (!requests.length || total…`.
    - For let stepIdx = 0; stepIdx < events.length; stepIdx++:
      - Sets the key to `activeKey(stepIdx)` when the multi entity exists, otherwise the first item in the keys.
      - Awaits `refuse(key)`.
      - Returns the refuse problem if the refuse problem exists.
      - Sets the sent to the entry for the step index in events.
      - Awaits `sendAndRecord(key, sent)`.
      - Returns the step problem if the step problem exists.
    - Awaits `refuse(keys[0])`.
    - Returns the tail refuse if the tail refuse exists.
  - When the requests is non-empty:
    - Calls `seededRandom(seed)`.
    - Sets the walk count to 50 when the mode is "nightly", otherwise 10.
    - Sets the walk steps to 30 when the mode is "nightly", otherwise 20.
    - Sets the object allowed to whether `new WeakMap<object, Line[]>()`.
    - Sets the prim allowed to whether `new Map<unknown, Line[]>()`.
    - Sets the enabled for state to `(state: unknown): Line[] => { const isObj = state !== null && typeof state === "obj…`.
    - For let w = 0; w < walkCount; w += 1:
      - Sets the walk label to ``walk ${w + 1} of seed ${seed}``.
      - Awaits `program.ask(resetReq)`.
      - Sets the lines to `[{ state: initial.state }]`.
      - Calls `compareObservation(domain, found, domain.initial, initial.state)`.
      - If the reset problem exists, delegates to `persistShrunk([], `trace ${walkLabel}: reset ${resetProblem}`, `walk-${w + 1}`)`.
      - Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
      - Sets the executed to an empty list.
      - For let stepIdx = 0; stepIdx < walkSteps; stepIdx += 1:
        - Sets the key to `keys[Math.floor(random() * keys.length)]`.
        - Sets the current to `states.get(key) ?? domain.initial`.
        - Calls `enabledForState(current)`.
        - Sets the pool to the allowed when the allowed is non-empty and `random()` is below 0.75, otherwise the requests.
        - Sets the picked to `pool[Math.floor(random() * pool.length)]`.
        - Sets the payload to whether `{ ...(picked.event as Record<string, unknown>), by: picked.by }` when `model.sender`, otherwise `{ …`.
        - Appends `[key, payload]` to the executed.
        - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, `trace …`.
        - If the problem exists, delegates to `persistShrunk(executed, problem, `walk-${w + 1}`)`.
  - Sets the should probe raw to whether `cfg.probeRaw` or `meta.sawOutcome` and `!isProbeRawExplicitlyDisabled(cfg)`.
  - When the should probe raw exists:
    - Calls `malformedProbesFor(found, domain)`.
    - Sets the sample raw to `found.events[0]`.
    - Sets the sample sender to `sampleRaw?.by` when `model.sender`, otherwise nothing (`undefined`).
    - Awaits `program.ask(resetReq)`.
    - Sets the lines to `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)`.
    - If the reset problem exists, delegates to `persistShrunk([], `trace raw: reset ${resetProblem}`, "raw")`.
    - Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Sets the executed to an empty list.
    - Walks through each raw in the probes:
      - Sets the payload to `{ __raw: raw, by: sampleSender }` when `model.sender`, otherwise `{ __raw: raw }`.
      - Appends `[keys[0], payload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, keys[0], payload, multiEntity, lines, "tr…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, "raw")`.
    - When `model.sender` and the sample raw exists and `domain.parseSender?.("__vibestack_invalid_sender__")` is undefined:
      - Sets `{ by: _by, ...cleanEvent }` to the sample raw.
      - Sets the spoof payload to `{ __raw: cleanEvent, by: "__vibestack_invalid_sender__" }`.
      - Appends `[keys[0], spoofPayload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, keys[0], spoofPayload, multiEntity, lines…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, "raw")`.
    - When the sample raw exists:
      - Sets `{ by: _by, ...cleanEvent }` to the sample raw.
      - Sets the extra payload to `{ __raw: { ...cleanEvent, __vibestack_extra__: "ignored" }, __extraCleanEvent: clea…`.
      - Appends `[keys[0], extraPayload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, keys[0], extraPayload, multiEntity, lines…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, "raw")`.
  Always afterwards: calls `program.end()`.

*Source: [conform.ts:500–708](../../../../packages/vibestack/src/conform.ts#L500-L708)*

### `stripScriptComments(source)`

*Takes `source` (`string`); returns `string`.*

Delegates to `source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")`.

*Source: [conform.ts:710–712](../../../../packages/vibestack/src/conform.ts#L710-L712)*

### `normalizeShellModuleName(raw)`

*Takes `raw` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the raw is missing or the raw is "_machine" or the raw is "_conformance" or the raw is "_emulate" or the raw is "prelude" or the raw is "self" or the raw is "super".
- Returns nothing (`undefined`) if the raw ends with "_kinds" or the raw ends with "_strategies" or the raw starts with "test_".
- When the raw ends with "_machine":
  - Calls `raw.slice(0, -"_machine".length)`.
  - Returns whether the base exists or undefined exists.
- Returns the raw.

*Source: [conform.ts:716–726](../../../../packages/vibestack/src/conform.ts#L716-L726)*

### `stripSimpleComments(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "")`.

*Source: [conform.ts:728–730](../../../../packages/vibestack/src/conform.ts#L728-L730)*

### `collectPythonShellFiles(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets the out to an empty list.
- If `fs.existsSync(path.join(root, "src"))`, appends `...filesUnder(root, "src").filter((f) => f.endsWith(".py"))` to the out.
- When `fs.existsSync(path.join(root, "pyproject.toml"))`:
  - Tries the following:
    - Walks through each entry in `fs.readdirSync(root, { withFileTypes: true })`:
      - If `entry.isDirectory()` or its name starts with ".", if `!(["gen", "src", "test", "tests", "spec", "emulators", "venv", "__pycache__", "node_modules"].includes(entry.name))`, if `fs.existsSync(path.join(root, entry.name, "__init__.py"))`, appends `...filesUnder(root, entry.name).filter((f) => f.endsWith(".…` to the out.
    On failure: handles it with ``.
- Delegates to `[...new Set(out)].sort()`.

*Source: [conform.ts:732–749](../../../../packages/vibestack/src/conform.ts#L732-L749)*

### `shelled(root)`

The machines whose generated adapter/module the package's `src/` shells (TS/VibeLang `.effect`/`.store` `apply`, Rust `<gen>::<m>` / `<m>_machine`, Python `gen.<m>`, or Solidity `is I<Name>`): a shell that keeps the machine's state itself, which only a driver compares with the spec.

*Takes `root` (`string`); returns `Set<string>`.*

- Sets the names to whether `new Set<string>()`.
- Calls `filesUnder(root, "src")`.
- Walks through each file in `srcFiles.filter((f) => /\.(?:[mc]?tsx?|vibex?)$/.test(f))`:
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { if (!bytes.incl…`.
  - Walks through each name in the found:
    - Adds the name to the names.
- Calls `discoverCargoWorkspaceMembers(root)`.
- Sets the rust candidates to `[ ...srcFiles.filter((f) => f.endsWith(".rs")), ...cargoMembers.flatMap((member) =>…`.
- Calls `[...new Set(rustCandidates)].filter((f) => !/(?:^|\/)src\/bin\/driver[^/]*(?:\/main)?\.…`.
- When the rust files is non-empty:
  - Calls `readCargoCrateName(path.join(root, "gen", "Cargo.toml"))`.
  - Sets the is gen crate to `(crate: string) => crate === "gen" || crate === genCrate || crate.endsWith("_gen")`.
  - Walks through each file in the rust files:
    - Calls `rustCodeLines(fs.readFileSync(path.join(root, file), "utf8")).join("\n")`.
    - Sets the aliases to whether `new Set<string>()`.
    - For each `{ path: [crate, module], name…` in `rustPaths(code, true)`:
      - When the crate exists:
        - Sets the generated to whether `isGenCrate(crate)` or the aliases already contains the crate.
        - If the generated exists and the module is missing, adds the name to the aliases.
        - Sets the raw to the module when the generated exists, otherwise `crate.endsWith("_machine") ? crate : undefined`.
        - When the raw exists or the raw is "*" or the raw ends with "_conformance":
          - Calls `normalizeShellModuleName(raw)`.
          - If the norm exists, adds the norm to the names.
- Walks through each file in `collectPythonShellFiles(root)`:
  - When `!(/(?:^|\/)(?:tests?\/|test_[^/]+\.py$|[^/]+_test\.py$|driver_[^/]+\.py$)/.test(file))`:
    - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const raw = byt…`.
    - Walks through each name in the found:
      - Adds the name to the names.
- Walks through each file in `srcFiles.filter((f) => f.endsWith(".sol") && !f.startsWith(…`:
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { const clean = s…`.
  - Walks through each name in the found:
    - Adds the name to the names.
- Returns the names.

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

Calls `path.join(import.meta.dirname, `conform-worker${path.extname(import.meta.filename)}`)`.

*Source: [conform.ts:888](../../../../packages/vibestack/src/conform.ts#L888)*

### `problemText(text)`

*Takes `text` (`string`); returns `string`.*

Returns text.trim() ? text : "the driver failed without an error message.

*Source: [conform.ts:891–893](../../../../packages/vibestack/src/conform.ts#L891-L893)*

### `readDriverVerdict(stdout)`

*Takes `stdout` (`string`); returns `DriverVerdict | undefined`.*

- Sets the terminal to stdout.trimEnd().split("\n").at(-1) ?? ".
- Tries the following:
  - Calls `JSON.parse(terminal)`.
  - Returns if the value is missing or the value is not an object or `Object.keys(value).length` is not 1.
  - Sets the fields to the value.
  - Returns `{ problem: problemText(fields.problem) }` if `Object.hasOwn(fields, "problem")` and the fields' problem is a string.
  - Returns `{ summary: fields.summary }` if `Object.hasOwn(fields, "summary")` and the fields' summary is a string and `fields.summary.trim()`.
  On failure: handles it with ``.

*Source: [conform.ts:895–904](../../../../packages/vibestack/src/conform.ts#L895-L904)*

### `resolveVibeRegister(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Tries the following:
  - Delegates to `createRequire(path.join(root, "package.json")).resolve("vibelang/register")`.
  If `error (error)` occurs:
    - Returns nothing (`undefined`) if `error instanceof Error` and `"code" in error` and the error's code is "MODULE_NOT_FOUND".
    - Throws `error`.

*Source: [conform.ts:906–913](../../../../packages/vibestack/src/conform.ts#L906-L913)*

### `hasVibeFile(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns false.
- Walks through each entry in the entries:
  - Returns true if `entry.isFile()` and `/\.vibex?$/.test(entry.name)`.
  - Returns true if `entry.isDirectory()` and the vibe skip dirs (`VIBE_SKIP_DIRS`) does not contain its name and `hasVibeFile(path.join(dir, entry.name))`.
- Returns false.

*Source: [conform.ts:915–923](../../../../packages/vibestack/src/conform.ts#L915-L923)*

### `packageUsesVibe(root)`

*Takes `root` (`string`); returns `boolean`.*

- For each `{ directory }` in `workspacePackages(root)`:
  - Returns true if `hasVibeFile(directory)`.
- Returns false.

*Source: [conform.ts:925–930](../../../../packages/vibestack/src/conform.ts#L925-L930)*

### `driverCompileCacheDir()`

*Returns `string`.*

Returns whether `process.env.NODE_COMPILE_CACHE` or `path.join(process.env.XDG_CACHE_HOME || path.join(os.ho…`.

*Source: [conform.ts:932–934](../../../../packages/vibestack/src/conform.ts#L932-L934)*

### `counterexamplesDigest(root, name)`

*Takes `root` (`string`) and `name` (`string`); returns `string`.*

- Calls `filesUnder(root, `${COUNTEREXAMPLES}/${name}`)`.
- Returns "" if the files' length is missing.
- Calls `createHash("sha256")`.
- Walks through each file in the files:
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- Delegates to `hash.digest("hex")`.

*Source: [conform.ts:936–942](../../../../packages/vibestack/src/conform.ts#L936-L942)*

### `driven(root, name, foundData, mode, wrote, vibeRegister)`

*Takes `root` (`string`), `name` (`string`), `foundData` (`Uint8Array`), `mode` (`TestProfile`), `wrote` (`Map<string, string>`), and `vibeRegister` (`string | undefined`); asynchronously returns `Promise<DriverVerdict>`.*

- Sets the saved to ``${COUNTEREXAMPLES}/${name}``.
- Sets the before to `new Set(filesUnder(root, saved))`.
- Sets the node arguments to `[...(vibeRegister ? ["--import", pathToFileURL(vibeRegister).href] : []), WORKER_SC…`.
- Awaits `exec(process.execPath, nodeArgs, root, { ...process.env, NODE_COMPILE_CACHE: driverComp…`.
- Walks through each file in `filesUnder(root, saved).filter((file) => !before.has(file))`:
  - Saves `path.join(root, file)` in the wrote.
- Sets the verdict to nothing (`undefined`) when `r.stopped`, otherwise `readDriverVerdict(r.stdout)`.
- Returns the verdict if the verdict exists and the verdict's problem is present or the r's status is 0.
- Sets the reason to whether `r.stopped ?? (r.status` is not `0 ? `exited with status ${r.status}` : "invalid or missi…`.
- Returns `{ problem: `${DRIVERS}/${name}.ts did not finish: ${reason}\n${`${r.stdout}${r.stderr}`.t…`.

*Source: [conform.ts:944–954](../../../../packages/vibestack/src/conform.ts#L944-L954)*

### `conformance(root, machines, scripts, remember, wrote, mode?, options?)`

Every driver, configured program and recorded trace of the package `root`. A driver's pass is remembered until what External drivers configured via `vibestack.json` `drivers` or `package.json#scripts["driver:*"]` are cached by input hash when `cache !== false`. A shell with no driver gets one to fill in; what the stage writes is added to `wrote`.

*Takes `root` (`string`), `machines` (`Map<string, Machine>`), `scripts` (`Record<string, string>`), `remember` (`Remember`), `wrote` (`Map<string, string>`), optional `mode` (`TestProfile`), and optional `options` (`ConformanceOptions`); asynchronously returns `Promise<Reported<"traces">[]>`.*

- Sets the results to an empty list.
- Sets the add to `(where: string, machine: Machine | undefined, problem: string | undefined, subject:…`.
- Sets the owner language to `options?.owner?.lang`.
- Sets the selected to `(name: string) => options?.moduleName === undefined || options.moduleName === name`.
- Calls `Boolean(ownerLang && ownerLang !== "vibelang" && ownerLang !== "ts")`.
- Walks through each name in `shelled(root)`:
  - When `selected(name)`:
    - Looks up the name in the machines.
    - Sets the model to `machine?.model`.
    - When the model exists:
      - Sets the has configured driver to whether `Boolean(options?.owner?.drivers?.[name])` or ``driver:${name}` in scripts`.
      - Calls `path.join(root, DRIVERS, `${name}.ts`)`.
      - When `!(hasConfiguredDriver || fs.existsSync(file))`:
        - When the is polyglot owner exists:
          - When the owner language is "python":
            - Calls `path.join(root, "tests", "drivers", `${name}.py`)`.
            - When `!fs.existsSync(pyStubFile)`:
              - Calls `fs.mkdirSync(path.dirname(pyStubFile), { recursive: true })`.
              - Calls `pythonStub(name, model)`.
              - Calls `fs.writeFileSync(pyStubFile, text)`.
              - Saves the py stub file in the wrote.
          - Calls `add(`driver ${name}`, machine, `src/ shells ${model.source} without a configured confor…`.
        - Otherwise:
          - Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
          - Calls `stub(name, model)` (What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.).
          - Calls `fs.writeFileSync(file, text)`.
          - Saves the file in the wrote.
- Calls `filesUnder(root, DRIVERS).filter((f) => /^test\/drivers\/\w+\.ts$/.test(f) && selected(…`.
- Sets the inputs to `testInputs(root, mode, "driver")` when `drivers.length`, otherwise nothing (`undefined`).
- Sets the runs tools to `packageRunsFormalTools(root, "traces")` when `drivers.length`, otherwise false.
- Sets the vibe register resolved to false.
- Sets the cached vibe register to nothing (`undefined`).
- Sets the get vibe register to `() => { if (!vibeRegisterResolved) { vibeRegisterResolved = true; cachedVibeRegiste…`.
- Reads `interface DriverWave { inFlight: number; afterInputs: string | undefined; done: Promise…`.
- Sets the active wave to nothing (`undefined`).
- Runs `drivers.map(async (file) => { const name = path.basename(fi…` concurrently.
- For each `{ file, machine, problem, sum…` in `driverOutcomes`:
  - Calls `add(file, machine, problem, summary)`.
- Calls `path.join(root, TRACES)`.
- Walks through each file in `fs.existsSync(dir) ? fs.readdirSync(dir).filter((file) => f…`:
  - Sets the name to `file.split(".")[0]`.
  - When `selected(name)`:
    - Looks up the name in the machines.
    - Calls `fs.readFileSync(path.join(dir, file), "utf8").trimEnd()`.
    - Sets the lines to `rawText ? rawText.split("\n").map((line) => { try { return JSON.parse(line); } catc…`.
    - Sets the off to whether the machine exists and `departure(machine.domain, machine.found, lines)`.
    - Calls `add(`${TRACES}/${file}`, machine, machine ? off && `line ${off.line}: ${off.why}` : "no…`.
- Calls `resolveExternalDrivers(options?.owner?.drivers, scripts).filter(({ specName }) => selec…`.
- Sets the ext runs tools to `packageRunsFormalTools(root, "traces")` when `externalDrivers.length`, otherwise false.
- Sets the active ext wave to nothing (`undefined`).
- Sets the driver inputs to `(fresh: boolean) => options?.inputFingerprint ? options.inputFingerprint("driver", …`.
- Sets the cached ext inputs to `driverInputs(false)` when `externalDrivers.some((d) => d.config?.cache)`, otherwise nothing (`undefined`).
- Runs `externalDrivers.map(async ({ specName, label, config }) => …` concurrently.
- For each `{ label, machine, problem }` in `extOutcomes`:
  - Calls `add(label, machine, problem, "simulated states and refused events")`.
- Returns the results.

*Source: [conform.ts:967–1143](../../../../packages/vibestack/src/conform.ts#L967-L1143)*
