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

- Looks up the model in the model lookups.
- When the found is missing:
  - Sets the transitions to `new Map(model.transitions.map((t) => [t.name, t]))`.
  - Sets the evals to whether `new Map<string, Model["evals"][number]>()`.
  - Sets the evals by name to whether `new Map<string, Model["evals"][number]>()`.
  - Sets the refusal evals to whether `new Map<string, Model["evals"][number]>()`.
  - Walks through each v in the model's evals:
    - Updates `Stores ``eval_${v.name}`` → `v` in `evals``.
    - Saves `positiveGuardEvaluation(v.name)` in the evals.
    - Saves its name in the evals by name.
    - Saves `refusalEvaluation(v.name)` in the refusal evals.
  - Sets the laws to `new Map(model.laws.map((l) => [l.name, l]))`.
  - Saves the model in the model lookups.
- Returns the found.

*Source: [simulate.ts:54–71](../../../../packages/vibestack/src/simulate.ts#L54-L71)*

### `stringify(value)`

*Takes `value`; returns `string`.*

Delegates to `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [simulate.ts:73](../../../../packages/vibestack/src/simulate.ts#L73)*

### `readTraceObject(parsed, model, witness, refusal)`

A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.

*Takes `parsed` (`{ states: any[] }`), `model` (`Model`), `witness` (`boolean`), and `refusal` (`boolean`); returns `Step[]`.*

- Calls `parsed.states.filter((st: any) => !model.opaques.length || st.settled)`.
- Calls `lookupFor(model)`.
- Sets the read to `(type: any, raw: any) => { const decoded = model.decode(type, raw); return model.ho…`.
- Sets the picked to `(st: any, ps: { name: string; type: any }[]) => { const out: Record<string, unknown…`.
- Delegates to `states.map((st: any, i: number): Step => { const action: string = st["mbt::actionTaken"…`.

*Source: [simulate.ts:76–111](../../../../packages/vibestack/src/simulate.ts#L76-L111)*

### `readTrace(itf, model, witness, refusal)`

*Takes `itf` (`string`), `model` (`Model`), `witness` (`boolean`), and `refusal` (`boolean`); returns `Step[]`.*

Delegates to `readTraceObject(JSON.parse(itf), model, witness, refusal)` (A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.).

*Source: [simulate.ts:113–115](../../../../packages/vibestack/src/simulate.ts#L113-L115)*

### `standIn(domain, trace)`

Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.

*Takes `domain` and `trace` (`Step[]`).*

- Sets the tables to `trace[0]?.tables`.
- Returns the domain if the tables is missing.
- For each `[name, { rows, otherwise }]` in `Object.entries(tables)`:
  - When the rows is non-empty and `rows.every(([k]) => k.length === 1 && (k[0] === null || typeof k[0] !== "object"))`:
    - Sets the lookup to whether `new Map<unknown, unknown>()`.
    - For each `[k, v]` in `rows`:
      - If the lookup does not contain the first item in the k, saves the first item in the k in the lookup.
    - Updates `domain.opaque[name] = (arg: unknown) => (lookup.has(arg) ? lookup.get(arg) : othe…`.
  - Otherwise:
    - Updates `domain.opaque[name] = (...args: unknown[]) => { const row = rows.find(([k]) => is…`.
- Returns the domain.

*Source: [simulate.ts:118–131](../../../../packages/vibestack/src/simulate.ts#L118-L131)*

### `seedFor(seed, what)`

The simulator's seed, derived from what is simulated, so that the same harness always gives the same traces and a counterexample can be had again; the fixed test profile gives nightly runs another seed.

*Takes `seed` (`number`) and `what` (`string[]`); returns `string`.*

Delegates to `String(parseInt(digest([String(seed), ...what].join("\0")).slice(0, 12), 16))`.

*Source: [simulate.ts:137](../../../../packages/vibestack/src/simulate.ts#L137)*

### `simulating(root, go)`

*Takes `root` (`string`) and `go` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- If `evaluatorForCheck(root)`, delegates to `go()`.
- When the first run exists:
  - Reads `firstRun`.
  - Delegates to `go()`.
- Calls `go()`.
- Updates the first run to `run.then(() => {}, () => {}).finally(() => { firstRun = und…`.
- Returns the run.

*Source: [simulate.ts:144–150](../../../../packages/vibestack/src/simulate.ts#L144-L150)*

### `harnessFiles(spec, specs, model, witness?)`

What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions.

*Takes `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), and optional `witness` (`{ harness: string }`); returns `Record<string, Input>`.*

Sets the sim to `simulated(spec.qnt, model.opaques)` when `model.opaques.length`, otherwise nothing (`undefined`), sets the file to `witnessFile(model.name)` when the witness exists, otherwise ``${model.name}.run.qnt``, sets the text to `witness?.harness ?? model.harness`, and returns `{ ...modules(spec, specs), [file]: { text, key: text }, ...(sim ? { [`${model.name}.sim.q…`.

*Source: [simulate.ts:159–164](../../../../packages/vibestack/src/simulate.ts#L159-L164)*

### `ordinaryModelInput(spec, model)`

*Takes `spec` (`Spec`) and `model` (`Model`); asynchronously returns `Promise<Input | undefined>`.*

- Sets the guides to the model's guide names.
- Returns if the guides' length is missing or `model.opaques.length`.
- Returns if `guides.some((name) => model.harness.includes(name) || model.guardHarness.includes(name))`.
- Awaits `import("./witness-source.ts")`.
- Calls `ordinarySource({ source: spec.qnt, module: spec.name, guides })`.
- Returns `{ text, key: codeOf(text) }` if the text is present.

*Source: [simulate.ts:166–173](../../../../packages/vibestack/src/simulate.ts#L166-L173)*

### `compiled(harness)`

*Takes `harness` (`Harness`); returns `Promise<CompiledParts | undefined>`.*

- Sets `{ memory, model, files, main = `${model…` to the harness.
- Sets the key to `harness.compileKey ?? harness`.
- Looks up the key in the compilations.
- If the parts is missing, saves the key in the compilations.
- Returns the parts.

*Source: [simulate.ts:181–203](../../../../packages/vibestack/src/simulate.ts#L181-L203)*

### `simulate(harness, invariant, traces, samples, step?, split?, steps?, seed?, sampleLimit?)`

Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not.

*Takes `harness` (`Harness`), `invariant` (`string`), `traces` (`number`), `samples` (`number`), optional `step` (`string`), optional `split` (`boolean`), optional `steps` (`number`), optional `seed` (`number`), and optional `sampleLimit` (`number`); asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`.*

- Sets `{ memory, model, files, main = `${model…` to the harness.
- Sets the directory to ``${SIMULATIONS}/${model.name}.${invariant}.${step}``.
- Sets the witness to whether the main is `witnessFile(model.name)`.
- Sets the refusal to whether the main is `refusalFile(model.name)`.
- Awaits `compiled(harness)`.
- Sets the needed to `[TABLE, ...["init", step, invariant].map(compiledAs)]`.
- Sets the resolved to `parts && needed.map((f) => [f, parts.get(f)] as const)`.
- Sets the direct to `resolved && resolved.every(([, input]) => input !== undefined) ? Object.fromEntries…`.
- Sets the shards to 1 when the split is missing, otherwise `Math.max(1, Math.min(MAX_SHARDS, Math.floor(samples / SHARD_SAMPLES)))`.
- Sets the found to `new AbortController()` when the shards exceeds 1 and the traces is 1, otherwise nothing (`undefined`).
- Sets the shard memory to `found ? { ...memory, actionSignal: memory.actionSignal ? AbortSignal.any([memory.ac…`.
- Calls `Array.from({ length: shards }, async (_, k) => { const derivedSeed = seedFor(seed, file…`.
- Awaits `allDone(runs)`.
- Returns `{ broken: done.some((d) => d.broken), traces: done.flatMap((d) => d.traces), again: (done…`.

*Source: [simulate.ts:214–266](../../../../packages/vibestack/src/simulate.ts#L214-L266)*

### `search(harness, invariant, step?, depths?, samples?, seed?)`

Look for a state that breaks `invariant`, which is how a goal is shown reachable: in longer traces while none is found, fewer of them as they lengthen, so each depth costs about as many events as `samples` traces of the first.

*Takes `harness` (`Harness`), `invariant` (`string`), optional `step` (`string`), optional `depths` (`number[]`), optional `samples` (`number`), and optional `seed` (`number`); asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`.*

- Calls `depths.map((steps) => ({ steps, budget: Math.ceil(samples * STEPS / steps) }))`.
- When the searches' length exceeds 1:
  - For each `{ steps, budget }` in `searches`:
    - When `!(budget <= WITNESS_PREFLIGHT_SAMPLES)`:
      - Awaits `simulate(harness, invariant, 1, budget, step, false, steps, seed, WITNESS_PREFLIGHT_SAM…` (Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not.).
      - Returns the run if `run.broken`.
- Sets the split search to process.env.VIBESTACK_SPLIT_SEARCH === "1.
- Sets the run to nothing (`undefined`).
- For each `{ steps, budget }` in `searches`:
  - If `(run = await simulate(harness, invariant, 1, budget, step, splitSearch, steps, seed)).broken`, exits the loop.
- Returns the run.

*Source: [simulate.ts:272–285](../../../../packages/vibestack/src/simulate.ts#L272-L285)*

### `replay(domain, trace, model?)`

Replay one Quint trace through the TypeScript domain; throws at the first difference. With the model, sets are compared whatever their order and every definition the simulator evaluated is evaluated here too.

*Takes `domain`, `trace` (`Step[]`), and optional `model` (`Model`).*

- Sets the differ to `(what: string) => new Error(`TypeScript and Quint disagree ${what}`)`.
- Sets the canon to `(type: any, value: unknown) => (model ? model.canon(type, value) : value)`.
- Sets the evals by name to `lookupFor(model).evalsByName` when the model exists, otherwise nothing (`undefined`).
- Calls `standIn(domain, trace)` (Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.).
- Sets the s to the domain's initial.
- Sets the before to the s.
- Sets the emitted to an empty list.
- For each `{ event, evaluated, law, stat…` in `trace`:
  - When the event exists:
    - Sets `{ [SENDER]: by, ...carried }` to the event.
    - Throws `differ(`on whether ${stringify(event)} is allowed in ${stringify(s)}`)` if `!domain.enabled(s, carried, by)`.
    - Calls `domain.step(s, carried, by)`.
    - Updates `[before, s, emitted] = model?.output ? [s, next.state, next.out] : [s, next, []]`.
    - Throws `differ(`on what ${stringify(event)} outputs in ${stringify(before)}: TypeScript…` if `model?.output` and `!isDeepStrictEqual(canon(model.output.out, emitted), out)`.
  - Otherwise:
    - When the evaluated exists and the evals by name exists:
      - Looks up the evaluated's name in the evals by name.
      - Calls `v.params.map((p) => (p.from === "state" ? s : p.from === "prev" ? before : p.from === "…`.
      - Calls `canon(v.result, domain[v.name](...args))`.
      - Throws `differ(`on ${v.name}(${args.map((a) => stringify(a)).join(", ")}): TypeScript g…` if `!isDeepStrictEqual(got, evaluated.result)`.
    - Otherwise:
      - Throws `differ(`on ${law.name}${stringify(law.args)}: Quint says ${lawsHold}`)` if the law exists and `domain[law.name](...Object.values(law.args))` is not the laws hold.
  - Throws `differ(`after ${stringify(event ?? "init")}: TypeScript reached ${stringify(s)}…` if the state is set and `!isDeepStrictEqual(canon(model?.stateType, s), state)`.

*Source: [simulate.ts:292–318](../../../../packages/vibestack/src/simulate.ts#L292-L318)*

### `firstBreak(domain, model, trace, cite)`

The first rule a trace breaks, in the spec's words, and how many steps it took; undefined if it breaks none.

*Takes `domain`, `model` (`Model`), `trace` (`Step[]`), and `cite` (`(def: string) => string`); returns `{ why: string; steps: number; } | undefined`.*

- Calls `standIn(domain, trace)` (Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.).
- Sets the before to nothing (`undefined`).
- For each `[i, { event, law, evaluated, …` in `trace.entries()`:
  - Sets the found to `(why: string) => ({ why, steps: i + 1 })`.
  - If the law exists and the laws hold is false, delegates to `found(`the law ${cite(law.name)} is false for ${stringify(law.args)}`)`.
  - If the evaluated's result is false and the laws hold is false and `model.laws.some((l) => l.name === evaluated.name)`, delegates to `found(`the law ${cite(evaluated.name)} is false in state ${stringify(state)} with sampl…`.
  - Calls `model.always.filter((a) => !domain[a](state)).map(cite)`.
  - If `always.length`, delegates to `found(`a reachable state breaks ${always.join(", ")}`)`.
  - When the refined is false:
    - Sets `{ fn, of }` to the model's refines.
    - Sets the u to `event && of.transitions.find((u) => u.name === event.type)`.
    - Delegates to `found(!event ? `${cite(fn)} does not map the initial state onto ${of.alias}::initial` :…`.
  - Sets the steps to `event ? model.steps.filter((r) => !domain[r.name](before, ...(r.via ? [event.type] …`.
  - If `steps.length`, delegates to `found(`a step breaks ${steps.join(", ")}`)`.
  - Updates the before to the state.

*Source: [simulate.ts:321–342](../../../../packages/vibestack/src/simulate.ts#L321-L342)*

### `lasso(domain, model, trace)`

The shortest fair run in a trace that breaks a `leadsTo` rule, and how many loops the trace holds. A run is a lasso: the trace up to state `end`, then for ever either nothing (`loop === end`), which is fair if that state allows no fair event, or the states from `loop` to `end`, equal at both ends, again and again, which is fair if it takes every weakly fair event that each of its states allows and every strongly fair one that any allows. It breaks the rule if some state `from` on it is followed by none, itself included, that the rule relates it to. A rule with a bound (`within_<rule>`) is also broken by a trace in which that many events follow `from` and neither it nor any state they reach is related to it; then `loop === end` is the state the last of them reaches, and `within` the bound.

*Takes `domain`, `model` (`Model`), and `trace` (`Step[]`); returns `{ broken?: { rule: string; from: number; loop: number; end: number; within?: number; }; loops: number; }`.*

- Calls `standIn(domain, trace)` (Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.).
- Calls `trace.map((s) => stringify(s.state))`.
- Sets the by rule to `new Map(model.leadsTo.map((rule) => [rule, new Map<number, boolean>()]))`.
- Sets the relates to `(rule: string, i: number, j: number) => { const memo = byRule.get(rule)!; const at …`.
- Calls `trace.map((s) => new Set(s.fair ?? []))`.
- Sets the fair entries to `[...model.fair]`.
- Sets the fair to `(loop: number, end: number) => { if (!fairEntries.length) return true; const taken …`.
- For each `[rule, within]` in `model.within`:
  - For let from = 0; from < trace.length; from++:
    - For let end = from, taken = 0; end < trace.length && !relate…; end++:
      - Returns `{ broken: { rule, from, loop: end, end, within }, loops: 0 }` if the end exceeds the from and `trace[end].event` and `++taken` is the within.
- Sets the loops to 0.
- Sets the seen states to whether `new Map<string, number[]>()`.
- Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))`.
- Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))`.
- For let end = 0; end < trace.length; end++:
  - Looks up the entry for the end in keys in the seen states.
  - Sets the candidates to `[...prior, end]` when the prior exists, otherwise `[end]`.
  - When the prior exists:
    - Appends the end to the prior.
  - Otherwise:
    - Saves the entry for the end in keys in the seen states.
  - Walks through each loop in the candidates:
    - If the loop is below the end, increments the loops.
    - When `fair(loop, end)`:
      - For let r = 0; r < model.leadsTo.length; r++:
        - Sets the rule to `model.leadsTo[r]`.
        - Sets the last to the entry for the r in lastRelates.
        - Sets the scanned to the entry for the r in scannedTo.
        - For let from = 0; from <= end; from++:
          - Sets the minimum j to the from when the from is below the loop, otherwise the loop.
          - When `!(last[from] >= minJ)`:
            - Sets the previous scanned to the entry for the from in scanned.
            - When the previous scanned is below the end:
              - For let j = end; j > prevScanned; j--:
                - When `relates(rule, from, j)`:
                  - Updates `last[from] = j`.
                  - Exits the loop.
              - Updates `scanned[from] = end`.
            - Returns `{ broken: { rule, from, loop, end }, loops }` if the entry for the from in last is below the minimum j.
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

Delegates to `trace.map((s, at) => ({ ...s, at })).filter((s) => s.at === 0 || s.event || s.lawsHold …`.

*Source: [simulate.ts:438–445](../../../../packages/vibestack/src/simulate.ts#L438-L445)*

### `opaqueTraceKey(value)`

*Takes `value`; returns `string`.*

Delegates to `JSON.stringify(encodeCachedValue(value))`.

*Source: [simulate.ts:463](../../../../packages/vibestack/src/simulate.ts#L463)*

### `selectOpaqueReplayTraces(traces, maxTraces?)`

*Takes `traces` (`readonly Step[][]`) and optional `maxTraces` (`number`); returns `OpaqueReplayTrace[]`.*

- Calls `traces .filter((trace) => Boolean(trace[0]?.tables)) .map((trace) => ({ tables: trace[0…`.
- Calls `candidates.filter((c) => c.events.length > 0)`.
- Sets the chosen to the non empty when the non empty is non-empty, otherwise `candidates.slice(0, 1)`.
- Sets the by transition to whether `new Map<string, OpaqueReplayTrace>()`.
- Walks through each candidate in the chosen:
  - For let i = 0; i < candidate.events.length; i++:
    - Sets the type to `candidate.events[i]!.type`.
    - Looks up the type in the by transition.
    - If the existing is missing or `i + 1` is below the existing's events length, saves the type in the by transition.
- Sets the kept to whether `new Map<string, OpaqueReplayTrace>()`.
- Walks through each item in `[...byTransition.values(), ...chosen]`:
  - If the kept's size is at least the maximum traces, exits the loop.
  - Saves `opaqueTraceKey(item)` in the kept.
- Returns `[...kept.values()]`.

*Source: [simulate.ts:465–490](../../../../packages/vibestack/src/simulate.ts#L465-L490)*

### `witnessedIn(traces, goals)`

*Takes `traces` (`Step[][]`) and `goals` (`string[]`); returns `Map<string, Step[]>`.*

- Sets the pending to `new Set(goals)`.
- Sets the found to whether `new Map<string, Step[]>()`.
- Returns the found if the pending's size is missing.
- Walks through each trace in the traces:
  - For each `[index, { evaluated }]` in `trace.entries()`:
    - When `!(evaluated?.result !== true || !pending.has(evaluated.name))`:
      - Looks up the evaluated's name in the found.
      - If the earlier is missing or the earlier's length exceeds `index + 1`, saves the evaluated's name in the found.
- Returns the found.

*Source: [simulate.ts:492–502](../../../../packages/vibestack/src/simulate.ts#L492-L502)*

### `inTurn(go)`

*Takes `go` (`(waited: boolean) => Promise<T>`); asynchronously returns `Promise<T>`.*

- Sets the waited to whether the specs simulating is at least the specs at once (`SPECS_AT_ONCE`).
- When the waited is missing:
  - Increments the specs simulating.
- Otherwise:
  - Reads `new Promise<void>((start) => specsWaiting.push(start))`.
- Runs with guaranteed cleanup:
  - Delegates to `go(waited)`.
  Always afterwards:
    - Calls `specsWaiting.shift()`.
    - When the next exists:
      - Calls `next()`.
    - Otherwise:
      - Decrements the specs simulating.

*Source: [simulate.ts:507–518](../../../../packages/vibestack/src/simulate.ts#L507-L518)*

### `runMainAndAuxSimulations(memory, harness, guided, runMain, startAux, isBroken)`

Simulate one spec and replay its traces through `domain`, its generated module. A spec is not simulated again while what Quint reads is unchanged, and its results are not said again while its rules keep their names and the definitions they held: the seed is part of what is simulated, so a failure comes back the same. A result cites a rule at the line it is on now, so prose that moves the rules simulates nothing again. Only a simulator that could not run is tried again.

*Takes `memory` (`Memory`), `harness` (`Harness`), `guided` (`Harness | undefined`), `runMain` (`() => ReturnType<typeof simulate>`), `startAux` (`(targetHarness: Harness, targetGuided: Harness | undefined)…`), and `isBroken` (`(run: Awaited<ReturnType<typeof simulate>>) => boolean`); asynchronously returns `Promise<{ sim: Awaited<ReturnType<typeof simulate>>; probe?: Awaited<ReturnType<typeof simulate>>; searches?: Awaited<ReturnType<typeof simulate>>[]; }>`.*

- Sets the overlap aux to whether the process's environment vibestack overlap aux is "1" or `memory.fresh`.
- When the overlap aux is missing or `!evaluatorForCheck(memory.root)`:
  - Awaits `runMain()`.
  - Returns `{ sim }` if `isBroken(sim)`.
  - Awaits `allDone(startAux(harness, guided))`.
  - Returns `sim`, `probe`, and `searches`.
- Sets the aux abort to `new AbortController()`.
- Sets the aux signal to `AbortSignal.any([memory.actionSignal, auxAbort.signal])` when `memory.actionSignal`, otherwise `aux…`.
- Sets the aux memory to `{ ...memory, actionSignal: auxSignal }`.
- Sets the compile key to `harness.compileKey ?? harness`.
- Sets the guided key to `(guided.compileKey ?? guided)` when the guided exists, otherwise nothing (`undefined`).
- Reads `void compiled(harness).catch(() => {})`.
- Calls `runMain()`.
- Calls `startAux( { ...harness, compileKey, memory: auxMemory }, guided ? { ...guided, compileK…`.
- Walks through each p in the aux promises:
  - Reads `void p.catch(() => {})`.
- Tries the following:
  - Sets the sim to the sim promise.
  - When `isBroken(sim)`:
    - Calls `auxAbort.abort()`.
    - Runs `auxPromises` concurrently and collects every outcome.
    - Returns `{ sim }`.
  - Awaits `allDone(auxPromises)`.
  - Returns `sim`, `probe`, and `searches`.
  If `error (error)` occurs:
    - Calls `auxAbort.abort()`.
    - Runs `auxPromises` concurrently and collects every outcome.
    - Throws `error`.

*Source: [simulate.ts:527–568](../../../../packages/vibestack/src/simulate.ts#L527-L568)*

### `simulation(memory, spec, specs, model, domainOrLoad, seed, retainQuint?)`

*Takes `memory` (`Memory`), `spec` (`Spec`), `specs` (`Spec[]`), `model` (`Model`), `domainOrLoad`, `seed` (`number`), and optional `retainQuint` (`boolean`); returns `Promise<Simulation>`.*

- Sets the citation to `(rule: Rule) => `"${rule.key}" (${spec.file}:\0${rule.key}\0)``.
- Sets the rule by def to whether `new Map<string, Rule>()`.
- Walks through each r in the spec's rules:
  - Walks through each d in its defs:
    - If the rule by def does not contain the d, saves the d in the rule by def.
- Sets the cite to `(def: string) => { const rule = ruleByDef.get(def); return rule ? citation(rule) : …`.
- Sets the simulation steps to `STEPS + Math.max(0, ...model.within.values())`.
- Calls `harnessFiles(spec, specs, model)` (What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions.).
- Sets the model file to ``${model.name}.qnt``.
- Sets the guard main to ``${model.name}.guard.run.qnt``.
- Sets the guard input to `{ text: model.guardHarness, key: model.guardHarness }`.
- Sets the reproduce in to ``${SIMULATIONS}/${model.name}.ordinary``.
- Sets the replay command to ``quint run ${reproduceIn}/``.
- Sets the reusable to true.
- Sets the ordinary to nothing (`undefined`).
- Sets the project to `() => ordinary ??= ordinaryModelInput(spec, model).catch(() => { reusable = false; …`.
- Sets the key to `{ ...Object.fromEntries(Object.keys(files).sort().map((f) => [`input ${f}`, files[f…`.
- Sets the original traces to nothing (`undefined`).
- Delegates to `remembered<Simulation>(memory, entry(memory.root, "simulate", spec.name, key), async (m…`.

*Source: [simulate.ts:570–833](../../../../packages/vibestack/src/simulate.ts#L570-L833)*
