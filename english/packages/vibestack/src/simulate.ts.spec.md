# simulate.ts

*Source: [packages/vibestack/src/simulate.ts](../../../../packages/vibestack/src/simulate.ts) · TypeScript · rev `a3e557860e5f`*

## Types & Contracts

- **`Step`** *(interface)* — `event?: { type: string }`, `law?: { name: string; args: Record<string, unknown> }`, `evaluated?: { name: string; picks: Record<string, unknown>; result: unknown }`, `state?: unknown`, `out?: unknown[]`, `refined?: boolean`, `lawsHold?: boolean`, `fair?: string[]`, `tables?: Record<string, { rows: [unknown[], unknown][]; otherwise: unknown }>` · [simulate.ts:29–44](../../../../packages/vibestack/src/simulate.ts#L29-L44)
- **`ModelLookup`** *(interface)* — `transitions: Map<string, Model["transitions"][number]>`, `evals: Map<string, Model["evals"][number]>`, `evalsByName: Map<string, Model["evals"][number]>`, `refusalEvals: Map<string, Model["evals"][number]>`, `laws: Map<string, Model["laws"][number]>` · [simulate.ts:46–52](../../../../packages/vibestack/src/simulate.ts#L46-L52)
- **`Harness`** *(interface)* — What a spec's runs of Quint share: the check's memory, the model, and every file of Quint its harness reads. (`memory: Memory`, `model: Model`, `files: Record<string, Input>`, `main?: string`, `reproduceIn?: string`, `compileKey?: object`) · [simulate.ts:157](../../../../packages/vibestack/src/simulate.ts#L157)
- **`CompiledParts`** *(interface)* — A harness as Quint parses and typechecks it, once for all its runs: the table of its definitions, and each `val` and action of its run module as the expression a run names it by (simulator.ts). Undefined if Quint refuses the harness. (`get: (name: string) => Input | undefined`) · [simulate.ts:179](../../../../packages/vibestack/src/simulate.ts#L179)
- **`OpaqueReplayTrace`** *(interface)* — What simulating a spec found: the `always`, `sometimes` and `replay` results, and what the traces stage checks programs against. (readonly `tables: NonNullable<Step["tables"]>`, readonly `events: NonNullable<Step["event"]>[]`) · [simulate.ts:451–454](../../../../packages/vibestack/src/simulate.ts#L451-L454)
- **`Simulation`** *(interface)* — `said: Result[]`, `tested?: Simulated`, `opaqueTraces?: OpaqueReplayTrace[]`, `quintTraces?: Step[][]` · [simulate.ts:456–461](../../../../packages/vibestack/src/simulate.ts#L456-L461)

## Behavior

### `lookupFor(model)`

*Takes `model` (`Model`); returns `ModelLookup`.*

- Calls `modelLookups.get(model)` (as `found`).
- **If** `found` is missing or false:
  - Sets `transitions` to `new Map(model.transitions.map((t) => [t.name, t]))`.
  - Sets `evals` to `new Map<string, Model["evals"][number]>()`.
  - Sets `evalsByName` to `new Map<string, Model["evals"][number]>()`.
  - Sets `refusalEvals` to `new Map<string, Model["evals"][number]>()`.
  - **For each `v` in `model.evals`:**
    - Updates `Stores ``eval_${v.name}`` → `v` in `evals``.
    - Saves `positiveGuardEvaluation(v.name)` in `evals`.
    - Saves `v.name` in `evalsByName`.
    - Saves `refusalEvaluation(v.name)` in `refusalEvals`.
  - Sets `laws` to `new Map(model.laws.map((l) => [l.name, l]))`.
  - Saves `model` in `modelLookups`.
- Returns `found`.

*Source: [simulate.ts:54–71](../../../../packages/vibestack/src/simulate.ts#L54-L71)*

### `stringify(value)`

*Takes `value`; returns `string`.*

Returns the result of `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [simulate.ts:73](../../../../packages/vibestack/src/simulate.ts#L73)*

### `readTraceObject(parsed, model, witness, refusal)`

A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.

*Takes `parsed` (`{ states: any[] }`), `model` (`Model`), `witness` (`boolean`), and `refusal` (`boolean`); returns `Step[]`.*

- Calls `parsed.states.filter((st: any) => !model.opaques.length || st.settled)` (as `states`).
- Calls `lookupFor(model)` (as `{ transitions, evals, refusalEvals, law…`).
- Sets `read` to `(type: any, raw: any) => { const decoded = model.decode(type, raw); return model.ho…`.
- Sets `picked` to `(st: any, ps: { name: string; type: any }[]) => { const out: Record<string, unknown…`.
- Returns the result of `states.map((st: any, i: number): Step => { const action: string = st["mbt::actionTaken"…`.

*Source: [simulate.ts:76–111](../../../../packages/vibestack/src/simulate.ts#L76-L111)*

### `readTrace(itf, model, witness, refusal)`

*Takes `itf` (`string`), `model` (`Model`), `witness` (`boolean`), and `refusal` (`boolean`); returns `Step[]`.*

Returns the result of `readTraceObject(JSON.parse(itf), model, witness, refusal)` — A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.

*Source: [simulate.ts:113–115](../../../../packages/vibestack/src/simulate.ts#L113-L115)*

### `standIn(domain, trace)`

Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.

*Takes `domain` and `trace` (`Step[]`).*

- Sets `tables` to `trace[0]?.tables`.
- Returns `domain` if `tables` is missing or false.
- **For each `[name, { rows, otherwise }]` in `Object.entries(tables)`:**
  - **If** `rows` is non-empty and `rows.every(([k]) => k.length === 1 && (k[0] === null || typeof k[0] !== "object"))`:
    - Sets `lookup` to `new Map<unknown, unknown>()`.
    - **For each `[k, v]` in `rows`:**
      - If `lookup` does not contain `k[0]`, saves `k[0]` in `lookup`.
    - Updates `domain.opaque[name] = (arg: unknown) => (lookup.has(arg) ? lookup.get(arg) : othe…`.
  - **Otherwise:**
    - Updates `domain.opaque[name] = (...args: unknown[]) => { const row = rows.find(([k]) => is…`.
- Returns `domain`.

*Source: [simulate.ts:118–131](../../../../packages/vibestack/src/simulate.ts#L118-L131)*

### `seedFor(seed, what)`

The simulator's seed, derived from what is simulated, so that the same harness always gives the same traces and a counterexample can be had again; the fixed test profile gives nightly runs another seed.

*Takes `seed` (`number`) and `what` (`string[]`); returns `string`.*

Returns the result of `String(parseInt(digest([String(seed), ...what].join("\0")).slice(0, 12), 16))`.

*Source: [simulate.ts:137](../../../../packages/vibestack/src/simulate.ts#L137)*

### `simulating(root, go)`

*Takes `root` (`string`) and `go` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- If `evaluatorForCheck(root)`, returns the result of `go()`.
- **If** `firstRun`:
  - Reads `firstRun`.
  - Returns the result of `go()`.
- Calls `go()` (as `run`).
- Updates `firstRun = run.then(() => {}, () => {}).finally(() => { firstRun = und…`.
- Returns `run`.

*Source: [simulate.ts:144–150](../../../../packages/vibestack/src/simulate.ts#L144-L150)*

### `harnessFiles(spec, specs, model, witness?)`

What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions.

*Takes `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), and optional `witness` (`{ harness: string }`); returns `Record<string, Input>`.*

Sets `sim` to `simulated(spec.qnt, model.opaques)` when `model.opaques.length`, otherwise `undefined`, sets `file` to `witnessFile(model.name)` when `witness`, otherwise ``${model.name}.run.qnt``, sets `text` to `witness?.harness ?? model.harness`, and returns `{ ...modules(spec, specs), [file]: { text, key: text }, ...(sim ? { [`${model.name}.sim.q…`.

*Source: [simulate.ts:159–164](../../../../packages/vibestack/src/simulate.ts#L159-L164)*

### `ordinaryModelInput(spec, model)`

*Takes `spec` (`Spec`) and `model` (`Model`); asynchronously returns `Promise<Input | undefined>`.*

- Sets `guides` to `model.guideNames`.
- Returns if `guides.length` is missing or false or `model.opaques.length`.
- Returns if `guides.some((name) => model.harness.includes(name) || model.guardHarness.includes(name))`.
- Awaits `import("./witness-source.ts")` (as `{ ordinarySource }`).
- Calls `ordinarySource({ source: spec.qnt, module: spec.name, guides })` (as `text`).
- Returns `{ text, key: codeOf(text) }` if `text` is present.

*Source: [simulate.ts:166–173](../../../../packages/vibestack/src/simulate.ts#L166-L173)*

### `compiled(harness)`

*Takes `harness` (`Harness`); returns `Promise<CompiledParts | undefined>`.*

- Sets `{ memory, model, files, main = `${model…` to `harness`.
- Sets `key` to `harness.compileKey ?? harness`.
- Calls `compilations.get(key)` (as `parts`).
- If `parts` is missing or false, saves `key` in `compilations`.
- Returns `parts`.

*Source: [simulate.ts:181–203](../../../../packages/vibestack/src/simulate.ts#L181-L203)*

### `simulate(harness, invariant, traces, samples, step?, split?, steps?, seed?, sampleLimit?)`

Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not.

*Takes `harness` (`Harness`), `invariant` (`string`), `traces` (`number`), `samples` (`number`), optional `step` (`string`), optional `split` (`boolean`), optional `steps` (`number`), optional `seed` (`number`), and optional `sampleLimit` (`number`); asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`.*

- Sets `{ memory, model, files, main = `${model…` to `harness`.
- Sets `dir` to ``${SIMULATIONS}/${model.name}.${invariant}.${step}``.
- Sets `witness` to `main === witnessFile(model.name)`.
- Sets `refusal` to `main === refusalFile(model.name)`.
- Awaits `compiled(harness)` (as `parts`).
- Sets `needed` to `[TABLE, ...["init", step, invariant].map(compiledAs)]`.
- Sets `resolved` to `parts && needed.map((f) => [f, parts.get(f)] as const)`.
- Sets `direct` to `resolved && resolved.every(([, input]) => input !== undefined) ? Object.fromEntries…`.
- Sets `shards` to `1` when `split` is missing or false, otherwise `Math.max(1, Math.min(MAX_SHARDS, Math.floor(samples / SHARD_SAMPLES)))`.
- Sets `found` to `new AbortController()` when `shards` exceeds `1` and `traces` is `1`, otherwise `undefined`.
- Sets `shardMemory` to `found ? { ...memory, actionSignal: memory.actionSignal ? AbortSignal.any([memory.ac…`.
- Calls `Array.from({ length: shards }, async (_, k) => { const derivedSeed = seedFor(seed, file…` (as `runs`).
- Awaits `allDone(runs)` (as `done`).
- Returns `{ broken: done.some((d) => d.broken), traces: done.flatMap((d) => d.traces), again: (done…`.

*Source: [simulate.ts:214–266](../../../../packages/vibestack/src/simulate.ts#L214-L266)*

### `search(harness, invariant, step?, depths?, samples?, seed?)`

Look for a state that breaks `invariant`, which is how a goal is shown reachable: in longer traces while none is found, fewer of them as they lengthen, so each depth costs about as many events as `samples` traces of the first.

*Takes `harness` (`Harness`), `invariant` (`string`), optional `step` (`string`), optional `depths` (`number[]`), optional `samples` (`number`), and optional `seed` (`number`); asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`.*

- Calls `depths.map((steps) => ({ steps, budget: Math.ceil(samples * STEPS / steps) }))` (as `searches`).
- **If** `searches.length` exceeds `1`:
  - **For each `{ steps, budget }` in `searches`:**
    - If `budget` is at most `WITNESS_PREFLIGHT_SAMPLES`, skips to the next iteration.
    - Awaits `simulate(harness, invariant, 1, budget, step, false, steps, seed, WITNESS_PREFLIGHT_SAM…` — Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not. (as `run`).
    - Returns `run` if `run.broken`.
- Sets `splitSearch` to `process.env.VIBESTACK_SPLIT_SEARCH === "1"`.
- Sets `run` to `undefined`.
- **For each `{ steps, budget }` in `searches`:**
  - If `(run = await simulate(harness, invariant, 1, budget, step, splitSearch, steps, seed)).broken`, exits the loop.
- Returns `run`.

*Source: [simulate.ts:272–285](../../../../packages/vibestack/src/simulate.ts#L272-L285)*

### `replay(domain, trace, model?)`

Replay one Quint trace through the TypeScript domain; throws at the first difference. With the model, sets are compared whatever their order and every definition the simulator evaluated is evaluated here too.

*Takes `domain`, `trace` (`Step[]`), and optional `model` (`Model`).*

- Sets `differ` to `(what: string) => new Error(`TypeScript and Quint disagree ${what}`)`.
- Sets `canon` to `(type: any, value: unknown) => (model ? model.canon(type, value) : value)`.
- Sets `evalsByName` to `lookupFor(model).evalsByName` when `model`, otherwise `undefined`.
- Calls `standIn(domain, trace)` — Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain..
- Sets `s` to `domain.initial`.
- Sets `before` to `s`.
- Sets `emitted` to `[]`.
- **For each `{ event, evaluated, law, stat…` in `trace`:**
  - **If** `event`:
    - Sets `{ [SENDER]: by, ...carried }` to `event`.
    - Throws `differ(`on whether ${stringify(event)} is allowed in ${stringify(s)}`)` if `!domain.enabled(s, carried, by)`.
    - Calls `domain.step(s, carried, by)` (as `next`).
    - Updates `[before, s, emitted] = model?.output ? [s, next.state, next.out] : [s, next, []]`.
    - Throws `differ(`on what ${stringify(event)} outputs in ${stringify(before)}: TypeScript…` if `model?.output` and `!isDeepStrictEqual(canon(model.output.out, emitted), out)`.
  - **Otherwise:**
    - **If** `evaluated` and `evalsByName`:
      - Calls `evalsByName.get(evaluated.name)` (as `v`).
      - Calls `v.params.map((p) => (p.from === "state" ? s : p.from === "prev" ? before : p.from === "…` (as `args`).
      - Calls `canon(v.result, domain[v.name](...args))` (as `got`).
      - Throws `differ(`on ${v.name}(${args.map((a) => stringify(a)).join(", ")}): TypeScript g…` if `!isDeepStrictEqual(got, evaluated.result)`.
    - **Otherwise:**
      - Throws `differ(`on ${law.name}${stringify(law.args)}: Quint says ${lawsHold}`)` if `law` and `domain[law.name](...Object.values(law.args))` is not `lawsHold`.
  - Throws `differ(`after ${stringify(event ?? "init")}: TypeScript reached ${stringify(s)}…` if `state` is present and `!isDeepStrictEqual(canon(model?.stateType, s), state)`.

*Source: [simulate.ts:292–318](../../../../packages/vibestack/src/simulate.ts#L292-L318)*

### `firstBreak(domain, model, trace, cite)`

The first rule a trace breaks, in the spec's words, and how many steps it took; undefined if it breaks none.

*Takes `domain`, `model` (`Model`), `trace` (`Step[]`), and `cite` (`(def: string) => string`); returns `{ why: string; steps: number; } | undefined`.*

- Calls `standIn(domain, trace)` — Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain..
- Sets `before` to `undefined`.
- **For each `[i, { event, law, evaluated, …` in `trace.entries()`:**
  - Sets `found` to `(why: string) => ({ why, steps: i + 1 })`.
  - If `law` and `lawsHold` is `false`, returns the result of `found(`the law ${cite(law.name)} is false for ${stringify(law.args)}`)`.
  - If `evaluated?.result` is `false` and `lawsHold` is `false` and `model.laws.some((l) => l.name === evaluated.name)`, returns the result of `found(`the law ${cite(evaluated.name)} is false in state ${stringify(state)} with sampl…`.
  - Calls `model.always.filter((a) => !domain[a](state)).map(cite)` (as `always`).
  - If `always.length`, returns the result of `found(`a reachable state breaks ${always.join(", ")}`)`.
  - **If** `refined` is `false`:
    - Sets `{ fn, of }` to `model.refines`.
    - Sets `u` to `event && of.transitions.find((u) => u.name === event.type)`.
    - Returns the result of `found(!event ? `${cite(fn)} does not map the initial state onto ${of.alias}::initial` :…`.
  - Sets `steps` to `event ? model.steps.filter((r) => !domain[r.name](before, ...(r.via ? [event.type] …`.
  - If `steps.length`, returns the result of `found(`a step breaks ${steps.join(", ")}`)`.
  - Updates `before = state`.

*Source: [simulate.ts:321–342](../../../../packages/vibestack/src/simulate.ts#L321-L342)*

### `lasso(domain, model, trace)`

The shortest fair run in a trace that breaks a `leadsTo` rule, and how many loops the trace holds. A run is a lasso: the trace up to state `end`, then for ever either nothing (`loop === end`), which is fair if that state allows no fair event, or the states from `loop` to `end`, equal at both ends, again and again, which is fair if it takes every weakly fair event that each of its states allows and every strongly fair one that any allows. It breaks the rule if some state `from` on it is followed by none, itself included, that the rule relates it to. A rule with a bound (`within_<rule>`) is also broken by a trace in which that many events follow `from` and neither it nor any state they reach is related to it; then `loop === end` is the state the last of them reaches, and `within` the bound.

*Takes `domain`, `model` (`Model`), and `trace` (`Step[]`); returns `{ broken?: { rule: string; from: number; loop: number; end: number; within?: number; }; loops: number; }`.*

- Calls `standIn(domain, trace)` — Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain..
- Calls `trace.map((s) => stringify(s.state))` (as `keys`).
- Sets `byRule` to `new Map(model.leadsTo.map((rule) => [rule, new Map<number, boolean>()]))`.
- Sets `relates` to `(rule: string, i: number, j: number) => { const memo = byRule.get(rule)!; const at …`.
- Calls `trace.map((s) => new Set(s.fair ?? []))` (as `allowedSets`).
- Sets `fairEntries` to `[...model.fair]`.
- Sets `fair` to `(loop: number, end: number) => { if (!fairEntries.length) return true; const taken …`.
- **For each `[rule, within]` in `model.within`:**
  - **For let from = 0; from < trace.length; from++:**
    - **For let end = from, taken = 0; end < trace.length && !relate…; end++:**
      - Returns `{ broken: { rule, from, loop: end, end, within }, loops: 0 }` if `end` exceeds `from` and `trace[end].event` and `++taken` is `within`.
- Sets `loops` to `0`.
- Sets `seenStates` to `new Map<string, number[]>()`.
- Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))` (as `lastRelates`).
- Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))` (as `scannedTo`).
- **For let end = 0; end < trace.length; end++:**
  - Calls `seenStates.get(keys[end])` (as `prior`).
  - Sets `candidates` to `[...prior, end]` when `prior`, otherwise `[end]`.
  - **If** `prior`:
    - Appends `end` to `prior`.
  - **Otherwise:**
    - Saves `keys[end]` in `seenStates`.
  - **For each `loop` in `candidates`:**
    - If `loop` is below `end`, increments `loops`.
    - If `!fair(loop, end)`, skips to the next iteration.
    - **For let r = 0; r < model.leadsTo.length; r++:**
      - Sets `rule` to `model.leadsTo[r]`.
      - Sets `last` to `lastRelates[r]`.
      - Sets `scanned` to `scannedTo[r]`.
      - **For let from = 0; from <= end; from++:**
        - Sets `minJ` to `from` when `from` is below `loop`, otherwise `loop`.
        - If `last[from]` is at least `minJ`, skips to the next iteration.
        - Sets `prevScanned` to `scanned[from]`.
        - **If** `prevScanned` is below `end`:
          - **For let j = end; j > prevScanned; j--:**
            - **If** `relates(rule, from, j)`:
              - Updates `last[from] = j`.
              - Exits the loop.
          - Updates `scanned[from] = end`.
        - Returns `{ broken: { rule, from, loop, end }, loops }` if `last[from]` is below `minJ`.
- Returns `{ loops }`.

*Source: [simulate.ts:353–421](../../../../packages/vibestack/src/simulate.ts#L353-L421)*

### `changes(a, b, at?)`

What differs between two values, as `path = value` for each part that changed. Records and maps are compared entry by entry; a variant whose tag changed, a list or a scalar is shown whole.

*Takes `a`, `b`, and optional `at` (`string`); returns `string[]`.*

Returns `isDeepStrictEqual(a, b) ? [] : b === undefined ? [`${at} removed`] : [a, b].every((x) => …`.

*Source: [simulate.ts:427–432](../../../../packages/vibestack/src/simulate.ts#L427-L432)*

### `showTrace(trace, marks?)`

A trace as the initial state, then each event with only what it changed, and what it output if anything, with `marks` on the steps they name. A step not shown leaves the state as it was, so its mark goes on the last one shown before it.

*Takes `trace` (`Step[]`) and optional `marks` (`[number, string][]`); returns `string`.*

Returns the result of `trace.map((s, at) => ({ ...s, at })).filter((s) => s.at === 0 || s.event || s.lawsHold …`.

*Source: [simulate.ts:438–445](../../../../packages/vibestack/src/simulate.ts#L438-L445)*

### `opaqueTraceKey(value)`

*Takes `value`; returns `string`.*

Returns the result of `JSON.stringify(encodeCachedValue(value))`.

*Source: [simulate.ts:463](../../../../packages/vibestack/src/simulate.ts#L463)*

### `selectOpaqueReplayTraces(traces, maxTraces?)`

*Takes `traces` (`readonly Step[][]`) and optional `maxTraces` (`number`); returns `OpaqueReplayTrace[]`.*

- Calls `traces .filter((trace) => Boolean(trace[0]?.tables)) .map((trace) => ({ tables: trace[0…` (as `candidates`).
- Calls `candidates.filter((c) => c.events.length > 0)` (as `nonEmpty`).
- Sets `chosen` to `nonEmpty` when `nonEmpty` is non-empty, otherwise `candidates.slice(0, 1)`.
- Sets `byTransition` to `new Map<string, OpaqueReplayTrace>()`.
- **For each `candidate` in `chosen`:**
  - **For let i = 0; i < candidate.events.length; i++:**
    - Sets `type` to `candidate.events[i]!.type`.
    - Calls `byTransition.get(type)` (as `existing`).
    - If `existing` is missing or false or `i + 1` is below `existing.events.length`, saves `type` in `byTransition`.
- Sets `kept` to `new Map<string, OpaqueReplayTrace>()`.
- **For each `item` in `[...byTransition.values(), ...chosen]`:**
  - If `kept.size` is at least `maxTraces`, exits the loop.
  - Saves `opaqueTraceKey(item)` in `kept`.
- Returns `[...kept.values()]`.

*Source: [simulate.ts:465–490](../../../../packages/vibestack/src/simulate.ts#L465-L490)*

### `witnessedIn(traces, goals)`

*Takes `traces` (`Step[][]`) and `goals` (`string[]`); returns `Map<string, Step[]>`.*

- Sets `pending` to `new Set(goals)`.
- Sets `found` to `new Map<string, Step[]>()`.
- Returns `found` if `pending.size` is missing or false.
- **For each `trace` in `traces`:**
  - **For each `[index, { evaluated }]` in `trace.entries()`:**
    - If `evaluated?.result` is not `true` or `pending` does not contain `evaluated.name`, skips to the next iteration.
    - Calls `found.get(evaluated.name)` (as `earlier`).
    - If `earlier` is missing or false or `earlier.length` exceeds `index + 1`, saves `evaluated.name` in `found`.
- Returns `found`.

*Source: [simulate.ts:492–502](../../../../packages/vibestack/src/simulate.ts#L492-L502)*

### `inTurn(go)`

*Takes `go` (`(waited: boolean) => Promise<T>`); asynchronously returns `Promise<T>`.*

- Sets `waited` to `specsSimulating >= SPECS_AT_ONCE`.
- **If** `waited` is missing or false:
  - Increments `specsSimulating`.
- **Otherwise:**
  - Reads `new Promise<void>((start) => specsWaiting.push(start))`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `go(waited)`.
  **Always afterwards:**
    - Calls `specsWaiting.shift()` (as `next`).
    - **If** `next`:
      - Calls `next()`.
    - **Otherwise:**
      - Decrements `specsSimulating`.

*Source: [simulate.ts:507–518](../../../../packages/vibestack/src/simulate.ts#L507-L518)*

### `runMainAndAuxSimulations(memory, harness, guided, runMain, startAux, isBroken)`

Simulate one spec and replay its traces through `domain`, its generated module. A spec is not simulated again while what Quint reads is unchanged, and its results are not said again while its rules keep their names and the definitions they held: the seed is part of what is simulated, so a failure comes back the same. A result cites a rule at the line it is on now, so prose that moves the rules simulates nothing again. Only a simulator that could not run is tried again.

*Takes `memory` (`Memory`), `harness` (`Harness`), `guided` (`Harness | undefined`), `runMain` (`() => ReturnType<typeof simulate>`), `startAux` (`(targetHarness: Harness, targetGuided: Harness | undefined)…`), and `isBroken` (`(run: Awaited<ReturnType<typeof simulate>>) => boolean`); asynchronously returns `Promise<{ sim: Awaited<ReturnType<typeof simulate>>; probe?: Awaited<ReturnType<typeof simulate>>; searches?: Awaited<ReturnType<typeof simulate>>[]; }>`.*

- Sets `overlapAux` to `process.env.VIBESTACK_OVERLAP_AUX === "1" || memory.fresh`.
- **If** `overlapAux` is missing or false or `!evaluatorForCheck(memory.root)`:
  - Awaits `runMain()` (as `sim`).
  - Returns `{ sim }` if `isBroken(sim)`.
  - Awaits `allDone(startAux(harness, guided))` (as `[probe, ...searches]`).
  - Returns `{ sim, probe, searches }`.
- Sets `auxAbort` to `new AbortController()`.
- Sets `auxSignal` to `AbortSignal.any([memory.actionSignal, auxAbort.signal])` when `memory.actionSignal`, otherwise `aux…`.
- Sets `auxMemory` to `{ ...memory, actionSignal: auxSignal }`.
- Sets `compileKey` to `harness.compileKey ?? harness`.
- Sets `guidedKey` to `(guided.compileKey ?? guided)` when `guided`, otherwise `undefined`.
- Reads `void compiled(harness).catch(() => {})`.
- Calls `runMain()` (as `simPromise`).
- Calls `startAux( { ...harness, compileKey, memory: auxMemory }, guided ? { ...guided, compileK…` (as `auxPromises`).
- **For each `p` in `auxPromises`:**
  - Reads `void p.catch(() => {})`.
- **Tries the following:**
  - Sets `sim` to `simPromise`.
  - **If** `isBroken(sim)`:
    - Calls `auxAbort.abort()`.
    - Runs `auxPromises` concurrently and collects every outcome.
    - Returns `{ sim }`.
  - Awaits `allDone(auxPromises)` (as `[probe, ...searches]`).
  - Returns `{ sim, probe, searches }`.
  **If `error (error)` occurs:**
    - Calls `auxAbort.abort()`.
    - Runs `auxPromises` concurrently and collects every outcome.
    - Throws `error`.

*Source: [simulate.ts:527–568](../../../../packages/vibestack/src/simulate.ts#L527-L568)*

### `simulation(memory, spec, specs, model, domainOrLoad, seed, retainQuint?)`

*Takes `memory` (`Memory`), `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), `domainOrLoad`, `seed` (`number`), and optional `retainQuint` (`boolean`); returns `Promise<Simulation>`.*

- Sets `citation` to `(rule: Rule) => `"${rule.key}" (${spec.file}:\0${rule.key}\0)``.
- Sets `ruleByDef` to `new Map<string, Rule>()`.
- **For each `r` in `spec.rules`:**
  - **For each `d` in `r.defs`:**
    - If `ruleByDef` does not contain `d`, saves `d` in `ruleByDef`.
- Sets `cite` to `(def: string) => { const rule = ruleByDef.get(def); return rule ? citation(rule) : …`.
- Sets `simulationSteps` to `STEPS + Math.max(0, ...model.within.values())`.
- Calls `harnessFiles(spec, specs, model)` — What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions. (as `files`).
- Sets `modelFile` to ``${model.name}.qnt``.
- Sets `guardMain` to ``${model.name}.guard.run.qnt``.
- Sets `guardInput` to `{ text: model.guardHarness, key: model.guardHarness }`.
- Sets `reproduceIn` to ``${SIMULATIONS}/${model.name}.ordinary``.
- Sets `replayCommand` to ``quint run ${reproduceIn}/``.
- Sets `reusable` to `true`.
- Sets `ordinary` to `undefined`.
- Sets `project` to `() => ordinary ??= ordinaryModelInput(spec, model).catch(() => { reusable = false; …`.
- Sets `key` to `{ ...Object.fromEntries(Object.keys(files).sort().map((f) => [`input ${f}`, files[f…`.
- Sets `originalTraces` to `undefined`.
- Returns the result of `remembered<Simulation>(memory, entry(memory.root, "simulate", spec.name, key), async (m…`.

*Source: [simulate.ts:570–833](../../../../packages/vibestack/src/simulate.ts#L570-L833)*
