# conform.ts

*Source: [packages/vibestack/src/conform.ts](../../../../packages/vibestack/src/conform.ts) · TypeScript · rev `79eaaa607c5e`*

## Overview

```mermaid
flowchart LR
    writeConformance["writeConformance"]
    conformance["conformance"]
    resolveExternalDrivers["resolveExternalDrivers"]
    driver["driver"]
    createBoundedLineReader["createBoundedLineReader"]
    resolveDriverCwd["resolveDriverCwd"]
    stringifyWire["stringifyWire"]
    replayExternalTrace["replayExternalTrace"]
    executeExternalStep["executeExternalStep"]
    shrinkExternalTrace["shrinkExternalTrace"]
    drive["drive"]
    resolveDirectPythonCommand["resolveDirectPythonCommand"]
    compareDriver["compareDriver"]
    seededRandom["seededRandom"]
    malformedProbesFor["malformedProbesFor"]
    shelled["shelled"]
    normalizeShellModuleName["normalizeShellModuleName"]
    pythonStub["pythonStub"]
    stub["stub"]
    resolveVibeRegister["resolveVibeRegister"]
    packageUsesVibe["packageUsesVibe"]
    writeConformance --> conformance
    resolveExternalDrivers --> driver
    createBoundedLineReader --> driver
    resolveDriverCwd --> driver
    driver --> createBoundedLineReader
    driver --> stringifyWire
    replayExternalTrace --> executeExternalStep
    shrinkExternalTrace --> replayExternalTrace
    drive --> resolveDriverCwd
    drive --> resolveDirectPythonCommand
    drive --> compareDriver
    compareDriver --> shrinkExternalTrace
    compareDriver --> stringifyWire
    compareDriver --> replayExternalTrace
    compareDriver --> executeExternalStep
    compareDriver --> seededRandom
    compareDriver --> malformedProbesFor
    shelled --> driver
    shelled --> normalizeShellModuleName
    conformance --> pythonStub
    conformance --> driver
    conformance --> stub
    conformance --> resolveVibeRegister
    conformance --> packageUsesVibe
    conformance --> resolveExternalDrivers
```

## Data Shapes & Contracts

### `Machine` *(Data Shape)* · [conform.ts:24](../../../../packages/vibestack/src/conform.ts#L24)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **domain** | `Oracle<any, any>` | required |
| **model** | `Model` | required |
| **found** | `Simulated` | required |

### `ExternalDriverEntry` *(Data Shape)* · [conform.ts:105–109](../../../../packages/vibestack/src/conform.ts#L105-L109)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specName** | text | required, read-only |
| **label** | text | required, read-only |
| **config** | `ResolvedDriverConfig` | optional, read-only |

### `DriverRequest` *(Data Shape)* · [conform.ts:141–148](../../../../packages/vibestack/src/conform.ts#L141-L148)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **reset** | `true` | optional |
| **keys** | list of text | optional |
| **event** | any value | optional |
| **raw** | any value | optional |
| **by** | any value | optional |
| **key** | text | optional |

### `DriverResponse` *(Data Shape)* · [conform.ts:150–155](../../../../packages/vibestack/src/conform.ts#L150-L155)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | any value | required |
| **out** | any value | optional |
| **receipts** | any value | optional |
| **outcome** | "accepted" or "refused" | optional |

### `ConformanceOptions` *(Data Shape)* · [conform.ts:956–960](../../../../packages/vibestack/src/conform.ts#L956-L960)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **moduleName** | text | optional |
| **owner** | `ResolvedOwnerConfig` | optional |
| **inputFingerprint** | optional function returning text | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Simulated`** | type | `Found<any> & { traces: Sent<any>[][] }` | [conform.ts:23](../../../../packages/vibestack/src/conform.ts#L23) |
| **`ExternalTraceStep`** | type | `[key: string, payload: Record<string, unknown>]` | [conform.ts:310](../../../../packages/vibestack/src/conform.ts#L310) |
| **`DriverVerdict`** | type | `{ summary: string; problem?: never } \| { problem: string; summary?: never }` | [conform.ts:886](../../../../packages/vibestack/src/conform.ts#L886) |

## Behavior

### `compareText(a, b)`

*Takes `a` (text) and `b` (text); returns `1` or `0` or `-1`.*

Returns whether `a < b ? -1 : a > b ? 1 : 0`.

*Source: [conform.ts:26](../../../../packages/vibestack/src/conform.ts#L26)*

### `conformanceFound(model, spec, traces, witnesses)`

*Takes `model` (`Model`), `spec` (`Spec`), `traces` (list of list of `Step`), and `witnesses` (list of `{ w: string; trace: Step[] }`); returns `Simulated`.*

- Sets the events to `new Map<string, any>()`.
- Sets the sample by type to `new Map<string, any>()`.
- Walks through each trace in the traces:
  - Walks through each item in the trace:
    - When the event exists:
      - Calls `canonical(event, "scalar")`.
      - If the events does not contain the key, saves the key in the events.
      - Calls `String(event.type ?? "")`.
      - If the type exists and the sample by type does not contain the type, saves the type in the sample by type.
- Sets the transition by guard to `new Map(model.transitions.filter((t) => t.guard).map((t) => [t.guard!, t]))`.
- Walks through each trace in the traces:
  - Walks through each item in the trace:
    - When the evaluated exists:
      - Looks up the evaluated's name in the transition by guard.
      - Sets the sample to `sampleByType.get(t.name)` when `t` exists, otherwise nothing (`undefined`).
      - When `t` exists and the sample exists:
        - Sets the event to `{ ...sample, ...evaluated.picks }`.
        - Calls `canonical(event, "scalar")`.
        - If the events does not contain the key, saves the key in the events.
- Filters `traces.map((trace) => trace.flatMap((step) => step.event ? [step.event] : []))` to items where the trace is non-empty.
- Sets the by transition to `new Map<string, Sent<any>[]>()`.
- Walks through each trace in the raw traces:
  - For let i = 0; i < trace.length; i++:
    - Calls `String(trace[i]?.type ?? "")`.
    - When the type exists:
      - Looks up the type in the by transition.
      - If the existing is missing or `i + 1` is below the existing's length, saves the type in the by transition.
- Sets the kept traces to `new Map<string, Sent<any>[]>()`.
- Walks through each trace in `[...byTransition.values(), ...rawTraces]`:
  - If the kept traces' size is at least 100, exits the loop.
  - Saves `canonical(trace, "scalar")` in the kept traces.
- Returns an object containing `spec`, `source`, `sender`, and `shape`.

*Source: [conform.ts:28–78](../../../../packages/vibestack/src/conform.ts#L28-L78)*

### `writeConformance(model, write)`

gen/<name>.conformance.ts: the types a test/drivers/<name>.ts is written to, over a copy of conformance.ts.

*Takes `model` (`Model`) and `write` (function returning nothing).*

Returns if the model's state type is missing or the model's transitions length is missing, calls `write("_conformance.ts", fs.readFileSync(path.join(import.meta.dirname, "conformance.ts…`, and calls `write(`${model.name}.conformance.ts`, [ `// Generated from ${model.source}; do not edit…`.

*Source: [conform.ts:81–94](../../../../packages/vibestack/src/conform.ts#L81-L94)*

### `bigintReplacer(_key, value)`

*Takes `_key` (text) and `value`.*

Returns whether `typeof value` is `"bigint" ? value.toString() : value`.

*Source: [conform.ts:102](../../../../packages/vibestack/src/conform.ts#L102)*

### `stringifyWire(value)`

*Takes `value`; returns text.*

Serializes `value` to JSON.

*Source: [conform.ts:103](../../../../packages/vibestack/src/conform.ts#L103)*

### `resolveExternalDrivers(ownerDrivers?, scripts?)`

*Takes optional `ownerDrivers` (`Readonly<Record<string, ResolvedDriverConfig>>`) and optional `scripts` (`Readonly<Record<string, unknown>>`); returns list of `ExternalDriverEntry`.*

```mermaid
flowchart TD
    s1(["resolveExternalDrivers"])
    s2["Set merged"]
    s1 --> s2
    s3{"the scripts exists?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"the owner drivers exists?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return [...merged.values()]"])
    s5 --> s7
```

- Sets the merged to `new Map<string, ExternalDriverEntry>()`.
- When the scripts exists:
  - Walks through each entry (`scriptName` and `command`) in `Object.entries(scripts)`:
    - When the script name starts with "driver:":
      - Calls `scriptName.slice("driver:".length)`.
      - Updates `Stores `specName` → `{ specName, label: `script ${scriptName}`, conf…` in `merged``.
- When the owner drivers exists:
  - Walks through each entry (`specName` and `config`) in `Object.entries(ownerDrivers)`:
    - Updates `Stores `specName` → `{ specName, label: `driver ${specName}`, config…` in `merged``.
- Returns `[...merged.values()]`.

*Source: [conform.ts:111–139](../../../../packages/vibestack/src/conform.ts#L111-L139)*

### `createBoundedLineReader(stream, maxLineBytes)`

*Takes `stream` (`NodeJS.ReadableStream`) and `maxLineBytes` (number); returns `{ next(): Promise<IteratorResult<string, undefined>>; close(): void; }`.*

```mermaid
flowchart TD
    s1(["createBoundedLineReader"])
    s2["Set queued"]
    s1 --> s2
    s3["Set pending bytes"]
    s2 --> s3
    s4["Set chunks"]
    s3 --> s4
    s5["Set done"]
    s4 --> s5
    s6["Set failure"]
    s5 --> s6
    s7["Set waiter"]
    s6 --> s7
    s8["Set flush()"]
    s7 --> s8
    s9["Set failStream(err)"]
    s8 --> s9
    s10["Set stream.on(data)"]
    s9 --> s10
    s11["Set stream.on(end)"]
    s10 --> s11
    s12["stream.on(error, (err: Error) = failStream(er…"]
    s11 --> s12
    s13["service_impl"]
    s12 --> s13
```

- Sets the queued to an empty list.
- Sets the pending bytes to 0.
- Sets the chunks to an empty list.
- Sets the done to false.
- Sets the failure to nothing (`undefined`).
- Sets the waiter to nothing (`undefined`).
- Helper **`flush()`:**
  - Returns if the waiter is missing.
  - When `queued.length`:
    - Sets the next to the waiter.
    - Updates the waiter to nothing (`undefined`).
    - Calls `next.resolve({ value: queued.shift()!, done: false })`.
    - Returns.
  - When the failure exists:
    - Sets the next to the waiter.
    - Updates the waiter to nothing (`undefined`).
    - Calls `next.reject(failure)`.
    - Returns.
  - When the done exists:
    - Sets the next to the waiter.
    - Updates the waiter to nothing (`undefined`).
    - Calls `next.resolve({ value: undefined, done: true })`.
- Helper **`failStream(err)`:**
  - Returns if the failure exists.
  - Updates the failure to the error.
  - Updates the done to true.
  - Updates the chunks to an empty list.
  - Updates the pending bytes to 0.
  - Calls `flush()`.
- Helper **`stream.on("data")`:**
  - Returns if the failure exists or the done exists.
  - Sets the buf to `Buffer.from(chunk, "utf8")` when the chunk is a string, otherwise the chunk.
  - While the buf is non-empty:
    - Calls `buf.indexOf(0x0a)`.
    - When the nl is -1:
      - Updates `pendingBytes += buf.length`.
      - When the pending bytes exceeds the maximum line bytes:
        - Calls `failStream(new Error(`the driver output line exceeded ${Math.round(maxLineBytes / (1024…`.
        - Returns.
      - Appends the buf to the chunks.
      - Returns.
    - Calls `buf.subarray(0, nl)`.
    - When `pendingBytes + piece.length` exceeds the maximum line bytes:
      - Calls `failStream(new Error(`the driver output line exceeded ${Math.round(maxLineBytes / (1024…`.
      - Returns.
    - Appends the piece to the chunks.
    - Calls `Buffer.concat(chunks, pendingBytes + piece.length).toString("utf8")`.
    - If the line ends with "\r", updates the line to `line.slice(0, -1)`.
    - Updates the chunks to an empty list.
    - Updates the pending bytes to 0.
    - Appends the line to the queued.
    - Calls `flush()`.
    - Updates the buf to `buf.subarray(nl + 1)`.
- Helper **`stream.on("end")`:**
  - When the failure is missing and the pending bytes exceeds 0:
    - Calls `Buffer.concat(chunks, pendingBytes).toString("utf8")`.
    - If the line ends with "\r", updates the line to `line.slice(0, -1)`.
    - Updates the chunks to an empty list.
    - Updates the pending bytes to 0.
    - Appends the line to the queued.
  - Updates the done to true.
  - Calls `flush()`.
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

*Takes `root` (text) and `cfg` (`ResolvedDriverConfig`); returns text.*

Resolves path from `root`, sets the driver working directory to `path.resolve(resolvedRoot, cfg.cwd)` when `cfg.cwd` and the config's working directory is not ".", otherwise the resolved root, throws an error (`driver cwd "${cfg.cwd}" escapes project root`) if the driver working directory is not the resolved root and the driver working directory does not start with `${resolvedRoot}${path.sep}`, and returns the driver working directory.

*Source: [conform.ts:255–262](../../../../packages/vibestack/src/conform.ts#L255-L262)*

### `driver(child, cfg)`

A real program, one JSON answer for each reset/event/raw request (JSONL v1/v2).

*Takes `child` (`ChildProcessWithoutNullStreams`) and `cfg` (`ResolvedDriverConfig`); returns `{ ask: (request: DriverRequest) => Promise<DriverResponse>; end: () => void; }`.*

```mermaid
flowchart TD
    s1(["driver"])
    s2["takes the smaller of MAX_ANSWER_TIMEOUT_MS an…"]
    s1 --> s2
    s3["Set stderr"]
    s2 --> s3
    s4["Set launch error"]
    s3 --> s4
    s5["Set child.on(error)"]
    s4 --> s5
    s6["Set child.stderr.on(data)"]
    s5 --> s6
    s7["Set child.stdin.on(error)"]
    s6 --> s7
    s8["createBoundedLineReader(child.stdout, MAX_DRI…"]
    s7 --> s8
    s9["Set request number"]
    s8 --> s9
    s10["Set ask(request)"]
    s9 --> s10
    s11["service_impl"]
    s10 --> s11
```

- Takes the smaller of `MAX_ANSWER_TIMEOUT_MS` and `Math.max(100, cfg.timeoutMs || DEFAULT_ANSWER_T…`.
- Sets the stderr to "".
- Sets the launch error to nothing (`undefined`).
- Helper **`child.on("error")`** — Updates the launch error to the error.
- Helper **`child.stderr.on("data")`** — Updates the stderr to `(stderr + data).slice(-MAX_DRIVER_STDERR_BYTES)`.
- Helper **`child.stdin.on("error")`** — 
- Calls `createBoundedLineReader(child.stdout, MAX_DRIVER_LINE_BYTES)`.
- Sets the request number to 0.
- Helper **`ask(request)`:**
  - Throws `launchError` if the launch error exists.
  - Calls `stringifyWire(request)`.
  - Increments the request number.
  - Calls `child.stdin.write(`${reqText}\n`)`.
  - Sets the timer to nothing (`undefined`).
  - Sets the answer to nothing (`undefined`).
  - Tries the following:
    - Updates the answer to `await Promise.race([ reader.next(), new Promise<undefined>(…`.
    If `error (error)` occurs:
      - Calls `clearTimeout(timer)`.
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Throws an error.
  - Calls `clearTimeout(timer)`.
  - Helper **`fail(message)`** — Throws an error.
  - If the answer is missing or `answer.done`, delegates to `fail((launchError as Error | undefined)?.message ?? (answer ? "the driver ended without…`.
  - Sets the value to nothing (`undefined`).
  - Tries to updates the value to `JSON.parse(answer.value)`; if that fails, delegates to `fail("the driver did not answer with JSON")`.
  - If the value is missing or the value is not an object or the value is an array or `!Object.hasOwn(value, "state")` or `Object.keys(value).some((key) => !ALLOWED_…`, delegates to `fail("the driver must answer with {state: ..., out?: ..., receipts?: ..., outcome?: \"a…`.
  - If `Object.hasOwn(value, "outcome")` and the value's outcome is not "accepted" and the value's outcome is not "refused", delegates to `fail("the driver outcome must be \"accepted\" or \"refused\"")`.
  - Returns the value.
- **`end()`** — Closes the reader.

*Source: [conform.ts:265–308](../../../../packages/vibestack/src/conform.ts#L265-L308)*

### `resolveDirectPythonCommand(command, cwd)`

*Takes `command` (text) and `cwd` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveDirectPythonCommand"])
    s2["/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+ru…"]
    s1 --> s2
    s3{"the match is missing?"}
    s2 --> s3
    s4["Return command"]
    s3 -- "Yes" --> s4
    s5["Set venv direction"]
    s3 --> s5
    s6["Set venv python"]
    s5 --> s6
    s7["Resolves path from cwd"]
    s6 --> s7
    s8["For let depth = 0; depth 6; depth += 1"]
    s7 --> s8
    s9{"the venv python is missing?"}
    s8 --> s9
    s10["Return command"]
    s9 -- "Yes" --> s10
    s11["Set environment prefix"]
    s9 --> s11
    s12["Set tail"]
    s11 --> s12
    s13(["Return ${envPrefix}${JSON.stringify(venvPy…"])
    s12 --> s13
```

- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+(?:--no-sync|--frozen|--quiet|-q))*…`.
- Returns the command if the match is missing.
- Sets the venv direction to `path.join(".venv", "Scripts", "python.exe")` when the process' platform is "win32", otherwise `path.j…`.
- Sets the venv python to nothing (`undefined`).
- Resolves path from `cwd`.
- For let depth = 0; depth < 6; depth += 1:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Updates the venv python to the candidate.
    - Exits the loop.
    On failure: handles it with ``.
  - Gets the parent directory of `dir`.
  - If the parent is the directory, exits the loop.
  - Updates the directory to the parent.
- Returns the command if the venv python is missing.
- Sets the environment prefix to match[1] ?? ".
- Sets the tail to `` ${match[2]}`` when `match[2]`, otherwise "".
- Returns ``${envPrefix}${JSON.stringify(venvPython)}${tail}``.

*Source: [conform.ts:312–333](../../../../packages/vibestack/src/conform.ts#L312-L333)*

### `seededRandom(seed)`

*Takes `seed` (number); returns function returning number.*

- Sets the state to whether `seed >>> 0`.
- Updates the state to `(state + 0x6d2b79f5) | 0`.
- Calls `Math.imul(state ^ (state >>> 15), 1 | state)`.
- Updates `t` to whether `(t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t`.
- Returns whether `((t ^ (t >>> 14)) >>> 0) / 4_294_967_296`.

*Source: [conform.ts:335–343](../../../../packages/vibestack/src/conform.ts#L335-L343)*

### `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLabel, meta?)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `states` (map from text to any value), `key` (text), `payload` (map from text to any value), `multiEntity` (yes/no flag), `lines` (list of map from text to any value), `traceLabel` (text), and optional `meta` (`{ sawOutcome: boolean }`); asynchronously returns optional text.*

- Sets `{ domain, model, found }` to the machine.
- If the states does not contain the key, saves the key in the states.
- Looks up the key in the states.
- When `Object.hasOwn(payload, "__raw")`:
  - Sets the request to an object containing `raw` and `by`.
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
- Sets the request to an object containing `event`, `by`, and `key`.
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

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (list of text), `multiEntity` (yes/no flag), `steps` (list of `ExternalTraceStep`), and `traceLabel` (text); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["replayExternalTrace"])
    s2["Set { domain, found }"]
    s1 --> s2
    s3["Set reset request"]
    s2 --> s3
    s4["program.ask(resetReq)"]
    s3 --> s4
    s5["Set lines"]
    s4 --> s5
    s6["compareObservation(domain, found, domain.init…"]
    s5 --> s6
    s7{"the reset problem exists?"}
    s6 --> s7
    s8["Return ${traceLabel}: reset ${resetProblem}"]
    s7 -- "Yes" --> s8
    s9["Set states"]
    s7 --> s9
    s10["For each [key, payload] in steps"]
    s9 --> s10
    s11(["Return undefined"])
    s10 --> s11
```

- Sets `{ domain, found }` to the machine.
- Sets the reset request to `{ reset: true, keys: [...keys] }` when the multi entity exists, otherwise an empty object.
- Awaits `program.ask(resetReq)`.
- Sets the lines to `[{ state: initial.state }]`.
- Calls `compareObservation(domain, found, domain.initial, initial.state)`.
- Returns ``${traceLabel}: reset ${resetProblem}`` if the reset problem exists.
- Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
- Walks through each entry (`key` and `payload`) in the steps:
  - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…`.
  - Returns the problem if the problem exists.
- Returns nothing (`undefined`).

*Source: [conform.ts:421–441](../../../../packages/vibestack/src/conform.ts#L421-L441)*

### `shrinkExternalTrace(program, machine, keys, multiEntity, steps, initialWhy)`

*Takes `program` (`ReturnType<typeof driver>`), `machine` (`Machine`), `keys` (list of text), `multiEntity` (yes/no flag), `steps` (list of `ExternalTraceStep`), and `initialWhy` (text); asynchronously returns `{ trace: ExternalTraceStep[]; why: string; }`.*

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

*Takes `found` (`Found<any>`) and `domain` (`Oracle<any, any>`); returns list of any value.*

```mermaid
flowchart TD
    s1(["malformedProbesFor"])
    s2["Set probes"]
    s1 --> s2
    s3["Set seen types"]
    s2 --> s3
    s4["For each rawSample in found.events"]
    s3 --> s4
    s5(["Return probes"])
    s4 --> s5
```

- Sets the probes to `[null, "not-an-event", { type: "__vibestack_invalid_event__" }]`.
- Sets the seen types to `new Set<string>()`.
- Walks through each raw sample in the found's events:
  - Sets the sample to the raw sample.
  - When the sample exists or the sample is not an object:
    - Calls `String(sample.type ?? "")`.
    - When `!(seenTypes.has(type) || seenTypes.size >= 4)`:
      - Adds the type to the seen types.
      - Sets `{ by: _by, ...event }` to the sample.
      - Filters `Object.keys(event)` to items where `k` is not "type".
      - When `fields.length`:
        - Sets the field to the first item in the fields.
        - Sets the missing to `{ ...event }`.
        - Reads `delete missing[field]`.
        - If `domain.parseEvent(missing)` is undefined, appends the missing to the probes.
        - Sets the wrong type to `{ ...event, [field]: typeof event[field] === "number" ? "__vibestack_bad_int__" : 1…`.
        - If `domain.parseEvent(wrongType)` is undefined, appends the wrong type to the probes.
- Returns the probes.

*Source: [conform.ts:464–484](../../../../packages/vibestack/src/conform.ts#L464-L484)*

### `drive(root, machine, cfg, wrote, mode)`

*Takes `root` (text), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (map from text to text), and `mode` (`TestProfile`); asynchronously returns optional text.*

Calls `resolveDriverCwd(root, cfg)`, awaits `resolveDirectCargoCommand(cfg.command, cwd)`, calls `resolveDirectPythonCommand(cargo ?? cfg.command, cwd)`, and delegates to `runDriver(root, machine.model.name, command, cwd, (child) => compareDriver(root, machin…`.

*Source: [conform.ts:486–498](../../../../packages/vibestack/src/conform.ts#L486-L498)*

### `compareDriver(root, machine, cfg, wrote, mode, program)`

*Takes `root` (text), `machine` (`Machine`), `cfg` (`ResolvedDriverConfig`), `wrote` (map from text to text), `mode` (`TestProfile`), and `program` (`ReturnType<typeof driver>`); asynchronously returns optional text.*

- Sets `{ domain, model, found }` to the machine.
- Sets the keys to the config's keys when `cfg.keys` and the config's keys is non-empty, otherwise `["a"]`.
- Calls `Boolean(cfg.keys && cfg.keys.length > 0)`.
- Sets the reset request to `{ reset: true, keys: [...keys] }` when the multi entity exists, otherwise an empty object.
- Calls `planModel(domain, found.events, found.shape, { strategy: "transitions", includeRefusals…`.
- Sets the ordered traces to `new Map<string, readonly Sent<any>[]>()`.
- Walks through each trace in `[...plan.paths.map((p) => p.events), ...found.traces]`:
  - Saves `canonical(trace, "scalar")` in the ordered traces.
- Transforms each item of the found's events.
- Sets the maximum inline refusals (`MAX_INLINE_REFUSALS`) to 64.
- Sets the emitted refused types to `new Set<string>()`.
- Sets the emitted mode refusals to `new Set<string>()`.
- Sorts `[...new Set(found.events.map((e: any) => String(e?.type ?? "")))]`.
- Sets the events by type to `new Map<string, Line[]>()`.
- Walks through each request in the requests:
  - Calls `String((req.event as { type?: unknown })?.type ?? "")`.
  - Looks up the type in the events by type.
  - When the list exists:
    - Appends the request to the list.
  - Otherwise:
    - Saves the type in the events by type.
- Sets the mode cache to `new WeakMap<object, string>()`.
- Helper **`modeKeyOf(state)`:**
  - When the state is set and the state is an object:
    - Looks up the state in the mode cache.
    - Returns the cached if the cached is present.
    - Joins `transitionNames.map((name) =>
        (eventsByType.get(name) ?? []).some((req) => domain.enabled(state, req.event, req.by)) ? "1" : "0")` with "".
    - Saves the state in the mode cache.
    - Returns the computed.
  - Joins `transitionNames.map((name) =>
      (eventsByType.get(name) ?? []).some((req) => domain.enabled(state, req.event, req.by)) ? "1" : "0")` with "".
- Sets the total refusals to 0.
- Sets the refusal offset to 0.
- Sets the saved directory direction to ``${COUNTEREXAMPLES}/${model.name}``.
- Builds a temporary path alongside the destination.
- Calls `profile(mode)`.
- Sets the metadata to `{ sawOutcome: false }`.
- Helper **`persistShrunk(executed, rawWhy, label)`:**
  - Awaits `shrinkExternalTrace(program, machine, keys, multiEntity, executed, rawWhy)`.
  - Calls `createHash("sha256").update(stringifyWire(shrunk)).digest("hex").slice(0, 12)`.
  - Sets the direction file to ``${savedDirRel}/${traceHash}.json``.
  - Builds a temporary path alongside the destination.
  - Sets the payload to ``${JSON.stringify({ origin: label, seed, trace: shrunk }, bigintReplacer, 2)}\n``.
  - Creates directory `savedDirAbs`.
  - Writes file `absFile`.
  - Saves the abs file in the wrote.
  - Returns ``trace ${label}, shrunk to ${shrunk.length} events: ${why}\nSeed: ${seed}\nSaved as ${rel…`.
- Runs with guaranteed cleanup:
  - When `fs.existsSync(savedDirAbs)`:
    - Sorts `fs.readdirSync(savedDirAbs).filter((f) => f.endsWith(".json"))`.
    - Walks through each file in the saved files:
      - Builds a temporary path alongside the destination.
      - Parses `fs.readFileSync(savedPath, "utf8")` as JSON.
      - When the parsed's trace is an array:
        - Awaits `replayExternalTrace(program, machine, keys, multiEntity, parsed.trace, `trace ${savedDi…`.
        - Returns the problem if the problem exists.
  - Walks through each entry (`n` and `events`) in `[...orderedTraces.values()].entries()`:
    - Sets the trace label to ``trace ${n + 1}``.
    - Awaits `program.ask(resetReq)`.
    - Sets the lines to `[{ state: initial.state }]`.
    - Calls `compareObservation(domain, found, domain.initial, initial.state)`.
    - If the reset problem exists, delegates to `persistShrunk([], `${traceLabel}: reset ${resetProblem}`, String(n + 1))`.
    - Sets the states to `new Map<string, unknown>(keys.map((k) => [k, domain.initial]))`.
    - Sets the executed to an empty list.
    - Helper **`activeKey(idx)`** — Returns `keys[idx % keys.length]`.
    - Helper **`sendAndRecord(key, payload)`:**
      - Appends `[key, payload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, traceLa…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, String(n + 1))`.
      - Returns nothing (`undefined`).
    - Helper **`refuse(key)`:**
      - Returns nothing (`undefined`) if the requests' length is missing or the total refusals is at least the maximum inline refusals (`MAX_INLINE_REFUSALS`).
      - Looks up the key in the states.
      - Calls `modeKeyOf(current)`.
      - Sets the sent count to 0.
      - Sets the seen types to `new Set<string>()`.
      - For let k = 0; k < requests.length && sentCo…; k++:
        - Sets the index to `(refusalOffset + k) % requests.length`.
        - Sets the line to the entry for the index in requests.
        - Calls `String((line.event as { type?: unknown })?.type ?? "")`.
        - Sets the mode pair to ``${modeKey}\0${type}``.
        - When `!(seenTypes.has(type) || (emittedRefusedTypes.has(type) && emittedModeRefusals.has(modePair)) || domain.enabled(current, line.event, line.by))`:
          - Adds the type to the seen types.
          - Adds the type to the emitted refused types.
          - Adds the mode pair to the emitted mode refusals.
          - Updates the refusal offset to `(idx + 1) % requests.length`.
          - Increments the sent count.
          - Increments the total refusals.
          - Sets the payload to `{ ...(line.event as Record<string, unknown>), by: line.by }` when `model.sender`, otherwise `{ ...(…`.
          - Awaits `sendAndRecord(key, payload)`.
          - Returns the problem if the problem exists.
      - Returns nothing (`undefined`).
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
    - Sets the object allowed to `new WeakMap<object, Line[]>()`.
    - Sets the prim allowed to `new Map<unknown, Line[]>()`.
    - Helper **`enabledForState(state)`:**
      - Sets the is object to state !== null && typeof state === "object.
      - Sets the list to `objAllowed.get(state as object)` when the is object exists, otherwise `primAllowed.get(state)`.
      - When the list is missing:
        - Updates the list to `requests.filter((req) => domain.enabled(state, req.event, r…`.
        - When the is object exists:
          - Saves `state as object` in the object allowed.
        - Otherwise:
          - Saves the state in the prim allowed.
      - Returns the list.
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
        - Sets the current to `states.get(key)` (falling back to the domain's initial).
        - Calls `enabledForState(current)`.
        - Sets the pool to the allowed when the allowed is non-empty and `random()` is below 0.75, otherwise the requests.
        - Sets the picked to `pool[Math.floor(random() * pool.length)]`.
        - Sets the payload to `{ ...(picked.event as Record<string, unknown>), by: picked.by }` when `model.sender`, otherwise `{ …`.
        - Appends `[key, payload]` to the executed.
        - Awaits `executeExternalStep(program, machine, states, key, payload, multiEntity, lines, `trace …`.
        - If the problem exists, delegates to `persistShrunk(executed, problem, `walk-${w + 1}`)`.
  - Sets the should probe raw to whether `cfg.probeRaw` or `meta.sawOutcome` and the config is not a probe raw explicitly disabled.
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
      - Sets the spoof payload to an object containing `__raw` and `by`.
      - Appends `[keys[0], spoofPayload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, keys[0], spoofPayload, multiEntity, lines…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, "raw")`.
    - When the sample raw exists:
      - Sets `{ by: _by, ...cleanEvent }` to the sample raw.
      - Sets the extra payload to an object containing `__raw`, `__vibestack_extra__`, and `__extraCleanEvent`.
      - Appends `[keys[0], extraPayload]` to the executed.
      - Awaits `executeExternalStep(program, machine, states, keys[0], extraPayload, multiEntity, lines…`.
      - If the problem exists, delegates to `persistShrunk(executed, problem, "raw")`.
  Always afterwards: calls `program.end()`.

*Source: [conform.ts:500–708](../../../../packages/vibestack/src/conform.ts#L500-L708)*

### `stripScriptComments(source)`

*Takes `source` (text); returns text.*

Delegates to `source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")`.

*Source: [conform.ts:710–712](../../../../packages/vibestack/src/conform.ts#L710-L712)*

### `normalizeShellModuleName(raw)`

*Takes `raw` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["normalizeShellModuleName"])
    s2{"the raw is missing or the raw is _machine o…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the raw ends with _kinds or the raw ends wi…?"}
    s2 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"the raw ends with _machine?"}
    s4 --> s6
    s7["raw.slice(0, -_machine.length)"]
    s6 -- "Yes" --> s7
    s8(["Return raw"])
    s6 --> s8
```

- Returns nothing (`undefined`) if the raw is missing or the raw is "_machine" or the raw is "_conformance" or the raw is "_emulate" or the raw is "prelude" or the raw is "self" or the raw is "super".
- Returns nothing (`undefined`) if the raw ends with "_kinds" or the raw ends with "_strategies" or the raw starts with "test_".
- When the raw ends with "_machine":
  - Calls `raw.slice(0, -"_machine".length)`.
  - Returns whether the base exists or undefined exists.
- Returns the raw.

*Source: [conform.ts:716–726](../../../../packages/vibestack/src/conform.ts#L716-L726)*

### `stripSimpleComments(text)`

*Takes `text` (text); returns text.*

Delegates to `text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "")`.

*Source: [conform.ts:728–730](../../../../packages/vibestack/src/conform.ts#L728-L730)*

### `collectPythonShellFiles(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectPythonShellFiles"])
    s2["Set out"]
    s1 --> s2
    s3{"fs.existsSync(path.join(root, src))?"}
    s2 --> s3
    s4["Appends ...filesUnder(root, src).filter((f)…"]
    s3 -- "Yes" --> s4
    s5{"fs.existsSync(path.join(root, pyproject.tom…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Sorts [...new Set(out)]"]
    s5 --> s7
```

- Sets the out to an empty list.
- If `fs.existsSync(path.join(root, "src"))`, appends `...filesUnder(root, "src").filter((f) => f.endsWith(".py"))` to the out.
- When `fs.existsSync(path.join(root, "pyproject.toml"))`:
  - Tries the following:
    - Walks through each entry in `fs.readdirSync(root, { withFileTypes: true })`:
      - If `entry.isDirectory()` or its name starts with ".", if `!(["gen", "src", "test", "tests", "spec", "emulators", "venv", "__pycache__", "node_modules"].includes(entry.name))`, if `fs.existsSync(path.join(root, entry.name, "__init__.py"))`, appends `...filesUnder(root, entry.name).filter((f) => f.endsWith(".…` to the out.
    On failure: handles it with ``.
- Sorts `[...new Set(out)]`.

*Source: [conform.ts:732–749](../../../../packages/vibestack/src/conform.ts#L732-L749)*

### `shelled(root)`

The machines whose generated adapter/module the package's `src/` shells (TS/VibeLang `.effect`/`.store` `apply`, Rust `<gen>::<m>` / `<m>_machine`, Python `gen.<m>`, or Solidity `is I<Name>`): a shell that keeps the machine's state itself, which only a driver compares with the spec.

*Takes `root` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["shelled"])
    s2["Set names"]
    s1 --> s2
    s3["filesUnder(root, src)"]
    s2 --> s3
    s4["For each file in srcFiles.filter((f) = /\.(?:…"]
    s3 --> s4
    s5["discoverCargoWorkspaceMembers(root)"]
    s4 --> s5
    s6["Set rust candidates"]
    s5 --> s6
    s7["Sorts [...new Set(rustCandidates)].filter((f)…"]
    s6 --> s7
    s8{"the rust files is non-empty?"}
    s7 --> s8
    s9["readCargoCrateName(path.join(root, gen, Car…"]
    s8 -- "Yes" --> s9
    s10["For each file in collectPythonShellFiles(root)"]
    s8 --> s10
    s11["For each file in srcFiles.filter((f) = f.ends…"]
    s10 --> s11
    s12(["Return names"])
    s11 --> s12
```

- Sets the names to `new Set<string>()`.
- Calls `filesUnder(root, "src")`.
- Walks through each file in `srcFiles.filter((f) => /\.(?:[mc]?tsx?|vibex?)$/.test(f))`:
  - Calls `cachedFileData<string[]>(path.join(root, file), "shelled", (bytes) => { if (!bytes.incl…`.
  - Walks through each name in the found:
    - Adds the name to the names.
- Calls `discoverCargoWorkspaceMembers(root)`.
- Sets the rust candidates to `[ ...srcFiles.filter((f) => f.endsWith(".rs")), ...cargoMembers.flatMap((member) =>…`.
- Sorts `[...new Set(rustCandidates)].filter((f) => !/(?:^|\/)src\/bin\/driver[^/]*(?:\/main)?\.rs$/.test(f))`.
- When the rust files is non-empty:
  - Calls `readCargoCrateName(path.join(root, "gen", "Cargo.toml"))`.
  - Helper **`isGenCrate(crate)`** — Returns whether the crate is "gen" or the crate is the gen crate or the crate ends with "_gen".
  - Walks through each file in the rust files:
    - Joins `rustCodeLines(fs.readFileSync(path.join(root, file), "utf8"))` with "\n".
    - Sets the aliases to `new Set<string>()`.
    - Walks through each item in `rustPaths(code, true)`:
      - When the crate exists:
        - Sets the generated to whether the crate is a gen crate or the aliases already contains the crate.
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

*Takes `name` (text) and `model` (`Model`); returns text.*

Returns ``// The driver of ${model.source}: how \`pnpm check\` reaches the application to compare …`.

*Source: [conform.ts:839–854](../../../../packages/vibestack/src/conform.ts#L839-L854)*

### `pythonStub(name, model)`

*Takes `name` (text) and `model` (`Model`); returns text.*

Returns ``# The conformance driver of ${model.source} (SPEC.md, "Conformance"). from __future__ im…`.

*Source: [conform.ts:856–884](../../../../packages/vibestack/src/conform.ts#L856-L884)*

### `WORKER_SCRIPT`

Builds a temporary path alongside the destination.

*Source: [conform.ts:888](../../../../packages/vibestack/src/conform.ts#L888)*

### `problemText(text)`

*Takes `text` (text); returns text.*

Returns text.trim() ? text : "the driver failed without an error message.

*Source: [conform.ts:891–893](../../../../packages/vibestack/src/conform.ts#L891-L893)*

### `readDriverVerdict(stdout)`

*Takes `stdout` (text); returns optional `DriverVerdict`.*

- Sets the terminal to stdout.trimEnd().split("\n").at(-1) ?? ".
- Tries the following:
  - Parses `terminal` as JSON.
  - Returns if the value is missing or the value is not an object or `Object.keys(value).length` is not 1.
  - Sets the fields to the value.
  - Returns `{ problem: problemText(fields.problem) }` if `Object.hasOwn(fields, "problem")` and the fields' problem is a string.
  - Returns `{ summary: fields.summary }` if `Object.hasOwn(fields, "summary")` and the fields' summary is a string and `fields.summary.trim()`.
  On failure: handles it with ``.

*Source: [conform.ts:895–904](../../../../packages/vibestack/src/conform.ts#L895-L904)*

### `resolveVibeRegister(root)`

*Takes `root` (text); returns optional text.*

- Tries the following:
  - Delegates to `createRequire(path.join(root, "package.json")).resolve("vibelang/register")`.
  If `error (error)` occurs:
    - Returns nothing (`undefined`) if `error instanceof Error` and `"code" in error` and the error's code is "MODULE_NOT_FOUND".
    - Throws `error`.

*Source: [conform.ts:906–913](../../../../packages/vibestack/src/conform.ts#L906-L913)*

### `hasVibeFile(dir)`

*Takes `dir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasVibeFile"])
    s2["Set entries"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["For each entry in entries"]
    s3 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns false.
- Walks through each entry in the entries:
  - Returns true if `entry.isFile()` and `/\.vibex?$/.test(entry.name)`.
  - Returns true if `entry.isDirectory()` and the vibe skip dirs (`VIBE_SKIP_DIRS`) does not contain its name and `hasVibeFile(path.join(dir, entry.name))`.
- Returns false.

*Source: [conform.ts:915–923](../../../../packages/vibestack/src/conform.ts#L915-L923)*

### `packageUsesVibe(root)`

*Takes `root` (text); returns yes/no flag.*

- Walks through each item in `workspacePackages(root)`:
  - Returns true if the directory has vibe file.
- Returns false.

*Source: [conform.ts:925–930](../../../../packages/vibestack/src/conform.ts#L925-L930)*

### `driverCompileCacheDir()`

*Returns text.*

Returns whether `process.env.NODE_COMPILE_CACHE` or `path.join(process.env.XDG_CACHE_HOME || path.join(os.ho…`.

*Source: [conform.ts:932–934](../../../../packages/vibestack/src/conform.ts#L932-L934)*

### `counterexamplesDigest(root, name)`

*Takes `root` (text) and `name` (text); returns text.*

- Calls `filesUnder(root, `${COUNTEREXAMPLES}/${name}`)`.
- Returns "" if the files' length is missing.
- Calls `createHash("sha256")`.
- Walks through each file in the files:
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- Delegates to `hash.digest("hex")`.

*Source: [conform.ts:936–942](../../../../packages/vibestack/src/conform.ts#L936-L942)*

### `driven(root, name, foundData, mode, wrote, vibeRegister)`

*Takes `root` (text), `name` (text), `foundData` (`Uint8Array`), `mode` (`TestProfile`), `wrote` (map from text to text), and `vibeRegister` (optional text); asynchronously returns `DriverVerdict`.*

- Sets the saved to ``${COUNTEREXAMPLES}/${name}``.
- Sets the before to `new Set(filesUnder(root, saved))`.
- Sets the node arguments to `[...(vibeRegister ? ["--import", pathToFileURL(vibeRegister).href] : []), WORKER_SC…`.
- Awaits `exec(process.execPath, nodeArgs, root, { ...process.env, NODE_COMPILE_CACHE: driverComp…`.
- Walks through each file in `filesUnder(root, saved).filter((file) => !before.has(file))`:
  - Saves `path.join(root, file)` in the wrote.
- Sets the verdict to nothing (`undefined`) when `r.stopped`, otherwise `readDriverVerdict(r.stdout)`.
- Returns the verdict if the verdict exists and the verdict's problem is present or the r's status is 0.
- Sets the reason to the r's stopped (falling back to whether `(r.status` is not `0 ? `exited with status ${r.status}` : "invalid or missi…`).
- Returns an object containing `problem`, `DRIVERS`, `name`, and `reason`.

*Source: [conform.ts:944–954](../../../../packages/vibestack/src/conform.ts#L944-L954)*

### `conformance(root, machines, scripts, remember, wrote, mode?, options?)`

Every driver, configured program and recorded trace of the package `root`. A driver's pass is remembered until what External drivers configured via `vibestack.json` `drivers` or `package.json#scripts["driver:*"]` are cached by input hash when `cache !== false`. A shell with no driver gets one to fill in; what the stage writes is added to `wrote`.

*Takes `root` (text), `machines` (map from text to `Machine`), `scripts` (map from text to text), `remember` (`Remember`), `wrote` (map from text to text), optional `mode` (`TestProfile`), and optional `options` (`ConformanceOptions`); asynchronously returns list of `Reported<"traces">`.*

```mermaid
flowchart TD
    s1(["conformance"])
    s2["Set results"]
    s1 --> s2
    s3["Set add(where, machine, problem, subject)"]
    s2 --> s3
    s4["Set owner language"]
    s3 --> s4
    s5["Set selected(name)"]
    s4 --> s5
    s6["Boolean(ownerLang && ownerLang !== vibelang &…"]
    s5 --> s6
    s7["For each name in shelled(root)"]
    s6 --> s7
    s8["Filters filesUnder(root, DRIVERS) ((f) = /^te…"]
    s7 --> s8
    s9["Set inputs"]
    s8 --> s9
    s10["Set runs tools"]
    s9 --> s10
    s11["Set vibe register resolved"]
    s10 --> s11
    s12["Set cached vibe register"]
    s11 --> s12
    s13["Set getVibeRegister()"]
    s12 --> s13
    s14["Set active wave"]
    s13 --> s14
    s15["concurrent"]
    s14 --> s15
    s16["For each { file, machine, problem, sum… in dr…"]
    s15 --> s16
    s17["Builds path from root / TRACES"]
    s16 --> s17
    s18["For each file in fs.existsSync(dir) ? fs.read…"]
    s17 --> s18
    s19["Filters resolveExternalDrivers(options?.owner…"]
    s18 --> s19
    s20["Set ext runs tools"]
    s19 --> s20
    s21["Set active ext wave"]
    s20 --> s21
    s22["Set driverInputs(fresh)"]
    s21 --> s22
    s23["Set cached ext inputs"]
    s22 --> s23
    s24["concurrent"]
    s23 --> s24
    s25["For each { label, machine, problem } in extOu…"]
    s24 --> s25
```

- Sets the results to an empty list.
- Helper **`add(where, machine, problem, subject)`** — Appends `[!problem, "traces", `${where}: ${problem ? /^(?:conformanc…` to the results.
- Sets the owner language to `options?.owner?.lang`.
- Helper **`selected(name)`** — Returns whether the options' module name is undefined or the options' module name is the name.
- Calls `Boolean(ownerLang && ownerLang !== "vibelang" && ownerLang !== "ts")`.
- Walks through each name in `shelled(root)`:
  - When `selected(name)`:
    - Looks up the name in the machines.
    - Sets the model to `machine?.model`.
    - When the model exists:
      - Sets the has configured driver to whether `Boolean(options?.owner?.drivers?.[name])` or ``driver:${name}` in scripts`.
      - Builds a temporary path alongside the destination.
      - When `!(hasConfiguredDriver || fs.existsSync(file))`:
        - When the is polyglot owner exists:
          - When the owner language is "python":
            - Builds a temporary path alongside the destination.
            - When `!fs.existsSync(pyStubFile)`:
              - Creates directory `path.dirname(pyStubFile)`.
              - Calls `pythonStub(name, model)`.
              - Writes file `pyStubFile`.
              - Saves the py stub file in the wrote.
          - Calls `add(`driver ${name}`, machine, `src/ shells ${model.source} without a configured confor…`.
        - Otherwise:
          - Creates directory `path.dirname(file)`.
          - Calls `stub(name, model)` (What `check` writes where a shell has no driver yet: a driver that fails until a person fills it in.).
          - Writes file `file`.
          - Saves the file in the wrote.
- Filters `filesUnder(root, DRIVERS)` to items where `/^test\/drivers\/\w+\.ts$/.test(f)` and `selected(path.…`.
- Sets the inputs to `testInputs(root, mode, "driver")` when `drivers.length`, otherwise nothing (`undefined`).
- Sets the runs tools to `packageRunsFormalTools(root, "traces")` when `drivers.length`, otherwise false.
- Sets the vibe register resolved to false.
- Sets the cached vibe register to nothing (`undefined`).
- Helper **`getVibeRegister()`:**
  - When the vibe register resolved is missing:
    - Updates the vibe register resolved to true.
    - Updates the cached vibe register to `packageUsesVibe(root) ? resolveVibeRegister(root) : undefin…`.
  - Returns the cached vibe register.
- Sets the active wave to nothing (`undefined`).
- Runs `drivers.map(async (file) => { const name = path.basename(fi…` concurrently.
- Walks through each item in the driver outcomes:
  - Calls `add(file, machine, problem, summary)`.
- Builds a temporary path alongside the destination.
- Walks through each file in `fs.existsSync(dir) ? fs.readdirSync(dir).filter((file) => f…`:
  - Sets the name to `file.split(".")[0]`.
  - When `selected(name)`:
    - Looks up the name in the machines.
    - Calls `fs.readFileSync(path.join(dir, file), "utf8").trimEnd()`.
    - Sets the lines to `rawText ? rawText.split("\n").map((line) => { try { return JSON.parse(line); } catc…`.
    - Sets the off to whether the machine exists and `departure(machine.domain, machine.found, lines)`.
    - Calls `add(`${TRACES}/${file}`, machine, machine ? off && `line ${off.line}: ${off.why}` : "no…`.
- Filters `resolveExternalDrivers(options?.owner?.drivers, scripts)` to items `({ specName }) => selected(specName)`.
- Sets the ext runs tools to `packageRunsFormalTools(root, "traces")` when `externalDrivers.length`, otherwise false.
- Sets the active ext wave to nothing (`undefined`).
- Helper **`driverInputs(fresh)`** — Returns `options?.inputFingerprint ? options.inputFingerprint("driver", mode) : testInputs(root, m…`.
- Sets the cached ext inputs to `driverInputs(false)` when `externalDrivers.some((d) => d.config?.cache)`, otherwise nothing (`undefined`).
- Runs `externalDrivers.map(async ({ specName, label, config }) => …` concurrently.
- Walks through each item in the ext outcomes:
  - Calls `add(label, machine, problem, "simulated states and refused events")`.
- Returns the results.

*Source: [conform.ts:967–1143](../../../../packages/vibestack/src/conform.ts#L967-L1143)*
