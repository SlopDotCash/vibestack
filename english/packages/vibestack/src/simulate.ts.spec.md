# Module Specification: `simulate.ts`

- **Source:** `packages/vibestack/src/simulate.ts` (TypeScript, rev `a3e557860e5f`)
- **Coverage:** 46 explained · 2 partial · 0 opaque (48 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Step` | `event?: { type: string }`, `law?: { name: string; args: Record<string, unknown> }`, `evaluated?: { name: string; picks: Record<string, unknown>; result: unknown }`, `state?: unknown`, `out?: unknown[]`, `refined?: boolean`, `lawsHold?: boolean`, `fair?: string[]`, `tables?: Record<string, { rows: [unknown[], unknown][]; otherwise: unknown }>` | `simulate.ts:L29-L44` |
| interface | `ModelLookup` | `transitions: Map<string, Model["transitions"][number]>`, `evals: Map<string, Model["evals"][number]>`, `evalsByName: Map<string, Model["evals"][number]>`, `refusalEvals: Map<string, Model["evals"][number]>`, `laws: Map<string, Model["laws"][number]>` | `simulate.ts:L46-L52` |
| export interface | `Harness` | `memory: Memory`, `model: Model`, `files: Record<string, Input>`, `main?: string`, `reproduceIn?: string`, `compileKey?: object` — *Intent: What a spec's runs of Quint share: the check's memory, the model, and every file of Quint its harness reads.* | `simulate.ts:L157` |
| interface | `CompiledParts` | `get: (name: string) => Input \| undefined` — *Intent: A harness as Quint parses and typechecks it, once for all its runs: the table of its definitions, and each `val` and action of its run module as the expression a run names it by (simulator.ts). Undefined if Quint refuses the harness.* | `simulate.ts:L179` |
| export interface | `OpaqueReplayTrace` | readonly `tables: NonNullable<Step["tables"]>`, readonly `events: NonNullable<Step["event"]>[]` — *Intent: What simulating a spec found: the `always`, `sometimes` and `replay` results, and what the traces stage checks programs against.* | `simulate.ts:L451-L454` |
| export interface | `Simulation` | `said: Result[]`, `tested?: Simulated`, `opaqueTraces?: OpaqueReplayTrace[]`, `quintTraces?: Step[][]` | `simulate.ts:L456-L461` |

## Behaviors

### `lookupFor` (function)

- **Inputs:** `model: Model`
- **Contract (declared/inferred):** Returns `ModelLookup`

**Execution sequence:**
1. Stores as `found`: Calls `modelLookups.get(model)`.
2. **If** `!found`:
   1. Sets `transitions` to `new Map(model.transitions.map((t) => [t.name, t]))`.
   2. Sets `evals` to `new Map<string, Model["evals"][number]>()`.
   3. Sets `evalsByName` to `new Map<string, Model["evals"][number]>()`.
   4. Sets `refusalEvals` to `new Map<string, Model["evals"][number]>()`.
   5. **Loops (for-of)** over `const v of model.evals`:
      1. Mutates state: Stores ``eval_${v.name}`` → `v` in `evals`.
      2. Mutates state: Stores `positiveGuardEvaluation(v.name)` → `v` in `evals`.
      3. Mutates state: Stores `v.name` → `v` in `evalsByName`.
      4. Mutates state: Stores `refusalEvaluation(v.name)` → `v` in `refusalEvals`.
   6. Sets `laws` to `new Map(model.laws.map((l) => [l.name, l]))`.
   7. Mutates state: Stores `model` → `found = { transitions, evals, evalsByName, refu…` in `modelLookups`.
3. Returns `found`.

<details>
<summary>Details & Provenance (`simulate.ts:L54-L71`, status: explained)</summary>

- Raw return type: `ModelLookup`
- Source span: `packages/vibestack/src/simulate.ts:54-71` (offsets `2598..3370`, hash `248f2ee06b1f`)

</details>

### `stringify` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

<details>
<summary>Details & Provenance (`simulate.ts:L73`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulate.ts:73-73` (offsets `3372..3487`, hash `d92013b637ea`)

</details>

### `readTraceObject` (function)

- **Author intent (jsdoc):** A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.
- **Inputs:** `parsed: { states: any[] }`, `model: Model`, `witness: boolean`, `refusal: boolean`
- **Contract (declared/inferred):** Returns `Step[]`

**Execution sequence:**
1. Stores as `states`: Calls `parsed.states.filter((st: any) => !model.opaques.length || st.settled)`.
2. Stores as `{ transitions, evals, refusalEvals, law…`: Calls `lookupFor(model)`.
3. Sets `read` to `(type: any, raw: any) => { const decoded = model.decode(type, raw); return model.ho…`.
4. Sets `picked` to `(st: any, ps: { name: string; type: any }[]) => { const out: Record<string, unknown…`.
5. Returns result of: Calls `states.map((st: any, i: number): Step => { const action: string = st["mbt::actionTaken"…`.

<details>
<summary>Details & Provenance (`simulate.ts:L76-L111`, status: explained)</summary>

- Raw return type: `Step[]`
- Source span: `packages/vibestack/src/simulate.ts:76-111` (offsets `3619..5849`, hash `fdf8f37b0d40`)

</details>

### `readTrace` (exported function)

- **Inputs:** `itf: string`, `model: Model`, `witness: boolean`, `refusal: boolean`
- **Contract (declared/inferred):** Returns `Step[]`

**Execution sequence:**
1. Returns result of: Calls `readTraceObject(JSON.parse(itf), model, witness, refusal)`. *(callee intent: A simulated trace; with opaque functions, from the step that settled their tables (gen/harness.ts), and empty if none did.)*

<details>
<summary>Details & Provenance (`simulate.ts:L113-L115`, status: explained)</summary>

- Raw return type: `Step[]`
- Source span: `packages/vibestack/src/simulate.ts:113-115` (offsets `5851..6019`, hash `17d5e0c9b67f`)

</details>

### `standIn` (exported function)

- **Author intent (jsdoc):** Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.
- **Inputs:** `domain: any`, `trace: Step[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `tables` to `trace[0]?.tables`.
2. **If** `!tables`:
   1. Returns `domain`.
3. **Loops (for-of)** over `const [name, { rows, otherwise }] of Object.entries(tables)`:
   1. **If** `rows.length > 0 && rows.every(([k]) => k.length === 1 && (k[0] === null || type…`:
      1. Sets `lookup` to `new Map<unknown, unknown>()`.
      2. **Loops (for-of)** over `const [k, v] of rows`:
         1. **If** `!lookup.has(k[0])`:
            1. Mutates state: Stores `k[0]` → `v` in `lookup`.
      3. Mutates state: domain.opaque[name] = (arg: unknown) => (lookup.has(arg) ? lookup.get(arg) : othe….
      **Otherwise:**
         1. Mutates state: domain.opaque[name] = (...args: unknown[]) => { const row = rows.find(([k]) => is….
4. Returns `domain`.

<details>
<summary>Details & Provenance (`simulate.ts:L118-L131`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/simulate.ts:118-131` (offsets `6156..6871`, hash `949b8938c1b3`)

</details>

### `seedFor` (function)

- **Author intent (jsdoc):** The simulator's seed, derived from what is simulated, so that the same harness always gives the same traces and a counterexample can be had again; the fixed test profile gives nightly runs another seed.
- **Inputs:** `seed: number`, `what: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `String(parseInt(digest([String(seed), ...what].join("\0")).slice(0, 12), 16))`.

<details>
<summary>Details & Provenance (`simulate.ts:L137`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulate.ts:137-137` (offsets `7090..7221`, hash `d5dfc030baa1`)

</details>

### `simulating` (function)

- **Inputs:** `root: string`, `go: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. **If** `evaluatorForCheck(root)`:
   1. Returns result of: Calls `go()`.
2. **If** `firstRun`:
   1. **[Opaque expression]** `firstRun` (`simulate.ts:L146`).
   2. Returns result of: Calls `go()`.
3. Stores as `run`: Calls `go()`.
4. Mutates state: firstRun = run.then(() => {}, () => {}).finally(() => { firstRun = und….
5. Returns `run`.

<details>
<summary>Details & Provenance (`simulate.ts:L144-L150`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/simulate.ts:144-150` (offsets `7496..7787`, hash `cd861f4e8ceb`)

</details>

### `harnessFiles` (exported function)

- **Author intent (jsdoc):** What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions.
- **Inputs:** `spec: Spec`, `specs: Spec[]`, `model: Model`, `witness?: { harness: string }`
- **Contract (declared/inferred):** Returns `Record<string, Input>`

**Execution sequence:**
1. Sets `sim` to `model.opaques.length ? simulated(spec.qnt, model.opaques) : undefined`.
2. Sets `file` to `witness ? witnessFile(model.name) : `${model.name}.run.qnt``.
3. Sets `text` to `witness?.harness ?? model.harness`.
4. Returns `{ ...modules(spec, specs), [file]: { text, key: text }, ...(sim ? { [`${model.name}.sim.q…`.

<details>
<summary>Details & Provenance (`simulate.ts:L159-L164`, status: explained)</summary>

- Raw return type: `Record<string, Input>`
- Source span: `packages/vibestack/src/simulate.ts:159-164` (offsets `8385..8870`, hash `d73c674dc7af`)

</details>

### `ordinaryModelInput` (function)

- **Inputs:** `spec: Spec`, `model: Model`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Input | undefined>`

**Execution sequence:**
1. Sets `guides` to `model.guideNames`.
2. **If** `!guides.length || model.opaques.length`:
   1. Returns `void`.
3. **If** `guides.some((name) => model.harness.includes(name) || model.guardHarness.includ…`:
   1. Returns `void`.
4. Stores as `{ ordinarySource }`: Awaits `import("./witness-source.ts")`.
5. Stores as `text`: Calls `ordinarySource({ source: spec.qnt, module: spec.name, guides })`.
6. **If** `text !== undefined`:
   1. Returns `{ text, key: codeOf(text) }`.

<details>
<summary>Details & Provenance (`simulate.ts:L166-L173`, status: explained)</summary>

- Raw return type: `Promise<Input | undefined>`
- Source span: `packages/vibestack/src/simulate.ts:166-173` (offsets `8872..9364`, hash `bd5a8b6c4f0a`)

</details>

### `compiled` (function)

- **Inputs:** `harness: Harness`
- **Contract (declared/inferred):** Returns `Promise<CompiledParts | undefined>`

**Execution sequence:**
1. Sets `{ memory, model, files, main = `${model…` to `harness`.
2. Sets `key` to `harness.compileKey ?? harness`.
3. Stores as `parts`: Calls `compilations.get(key)`.
4. **If** `!parts`:
   1. Mutates state: Stores `key` → `parts = act(memory, "simulator", ["compile", ma…` in `compilations`.
5. Returns `parts`.

<details>
<summary>Details & Provenance (`simulate.ts:L181-L203`, status: explained)</summary>

- Raw return type: `Promise<CompiledParts | undefined>`
- Source span: `packages/vibestack/src/simulate.ts:181-203` (offsets `9763..10742`, hash `f77f4b4b5a3e`)

</details>

### `simulate` (exported function)

- **Author intent (jsdoc):** Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not.
- **Inputs:** `harness: Harness`, `invariant: string`, `traces: number`, `samples: number`, `step: string`, `split: boolean`, `steps: number`, `seed: number`, `sampleLimit: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`

**Execution sequence:**
1. Sets `{ memory, model, files, main = `${model…` to `harness`.
2. Sets `dir` to ``${SIMULATIONS}/${model.name}.${invariant}.${step}``.
3. Sets `witness` to `main === witnessFile(model.name)`.
4. Sets `refusal` to `main === refusalFile(model.name)`.
5. Stores as `parts`: Awaits `compiled(harness)`.
6. Sets `needed` to `[TABLE, ...["init", step, invariant].map(compiledAs)]`.
7. Sets `resolved` to `parts && needed.map((f) => [f, parts.get(f)] as const)`.
8. Sets `direct` to `resolved && resolved.every(([, input]) => input !== undefined) ? Object.fromEntries…`.
9. Sets `shards` to `!split ? 1 : Math.max(1, Math.min(MAX_SHARDS, Math.floor(samples / SHARD_SAMPLES)))`.
10. Sets `found` to `shards > 1 && traces === 1 ? new AbortController() : undefined`.
11. Sets `shardMemory` to `found ? { ...memory, actionSignal: memory.actionSignal ? AbortSignal.any([memory.ac…`.
12. Stores as `runs`: Calls `Array.from({ length: shards }, async (_, k) => { const derivedSeed = seedFor(seed, file…`.
13. Stores as `done`: Awaits `allDone(runs)`.
14. Returns `{ broken: done.some((d) => d.broken), traces: done.flatMap((d) => d.traces), again: (done…`.

<details>
<summary>Details & Provenance (`simulate.ts:L214-L266`, status: explained)</summary>

- Raw return type: `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`
- Source span: `packages/vibestack/src/simulate.ts:214-266` (offsets `11497..16009`, hash `ad9960ff4e4c`)

</details>

### `search` (exported function)

- **Author intent (jsdoc):** Look for a state that breaks `invariant`, which is how a goal is shown reachable: in longer traces while none is found, fewer of them as they lengthen, so each depth costs about as many events as `samples` traces of the first.
- **Inputs:** `harness: Harness`, `invariant: string`, `step: string`, `depths: number[]`, `samples: number`, `seed: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`

**Execution sequence:**
1. Stores as `searches`: Calls `depths.map((steps) => ({ steps, budget: Math.ceil(samples * STEPS / steps) }))`.
2. **If** `searches.length > 1`:
   1. **Loops (for-of)** over `const { steps, budget } of searches`:
      1. **If** `budget <= WITNESS_PREFLIGHT_SAMPLES`:
         1. **[Opaque expression]** `continue;` (`simulate.ts:L276`).
      2. Stores as `run`: Awaits `simulate(harness, invariant, 1, budget, step, false, steps, seed, WITNESS_PREFLIGHT_SAM…`. *(callee intent: Simulate the harness until `invariant` breaks; returns the traces Quint wrote, and the command that runs the same simulation again. Each run gives Quint's evaluator the compiled harness and writes the traces `quint run` writes for the same arguments; a run that ends with no answer that way is run by `quint run` itself, which says why. One run uses one core, so with `split` a large budget is split among up to four runs of a single thread, each with a seed of its own; how it is split depends only on the budget, so the same harness always gives the same traces. When a run breaks the invariant, the command is the one for that run. A run that ran is in gen/traces until the next check; one remembered (action.ts) is not.)*
      3. **If** `run.broken`:
         1. Returns `run`.
3. Sets `splitSearch` to `process.env.VIBESTACK_SPLIT_SEARCH === "1"`.
4. Sets `run` to `undefined`.
5. **Loops (for-of)** over `const { steps, budget } of searches`:
   1. **If** `(run = await simulate(harness, invariant, 1, budget, step, splitSearch, steps, …`:
      1. **[Opaque expression]** `break;` (`simulate.ts:L283`).
6. Returns `run`.

<details>
<summary>Details & Provenance (`simulate.ts:L272-L285`, status: explained)</summary>

- Raw return type: `Promise<{ broken: boolean; traces: Step[][]; again: string; }>`
- Source span: `packages/vibestack/src/simulate.ts:272-285` (offsets `16252..17093`, hash `00dc97f7c7f3`)

</details>

### `replay` (exported function)

- **Author intent (jsdoc):** Replay one Quint trace through the TypeScript domain; throws at the first difference. With the model, sets are compared whatever their order and every definition the simulator evaluated is evaluated here too.
- **Inputs:** `domain: any`, `trace: Step[]`, `model?: Model`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `differ` to `(what: string) => new Error(`TypeScript and Quint disagree ${what}`)`.
2. Sets `canon` to `(type: any, value: unknown) => (model ? model.canon(type, value) : value)`.
3. Sets `evalsByName` to `model ? lookupFor(model).evalsByName : undefined`.
4. Calls `standIn(domain, trace)`. *(callee intent: Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.)*
5. Sets `s` to `domain.initial`.
6. Sets `before` to `s`.
7. Sets `emitted` to `[]`.
8. **Loops (for-of)** over `const { event, evaluated, law, stat… of trace`:
   1. **If** `event`:
      1. Sets `{ [SENDER]: by, ...carried }` to `event`.
      2. **If** `!domain.enabled(s, carried, by)`:
         1. **Throws** `differ(`on whether ${stringify(event)} is allowed in ${stringify(s)}`)`.
      3. Stores as `next`: Calls `domain.step(s, carried, by)`.
      4. Mutates state: [before, s, emitted] = model?.output ? [s, next.state, next.out] : [s, next, []].
      5. **If** `model?.output && !isDeepStrictEqual(canon(model.output.out, emitted), out)`:
         1. **Throws** `differ(`on what ${stringify(event)} outputs in ${stringify(before)}: TypeScript…`.
      **Otherwise:**
         1. **If** `evaluated && evalsByName`:
            1. Stores as `v`: Calls `evalsByName.get(evaluated.name)`.
            2. Stores as `args`: Calls `v.params.map((p) => (p.from === "state" ? s : p.from === "prev" ? before : p.from === "…`.
            3. Stores as `got`: Calls `canon(v.result, domain[v.name](...args))`.
            4. **If** `!isDeepStrictEqual(got, evaluated.result)`:
               1. **Throws** `differ(`on ${v.name}(${args.map((a) => stringify(a)).join(", ")}): TypeScript g…`.
            **Otherwise:**
               1. **If** `law && domain[law.name](...Object.values(law.args)) !== lawsHold`:
                  1. **Throws** `differ(`on ${law.name}${stringify(law.args)}: Quint says ${lawsHold}`)`.
   2. **If** `state !== undefined && !isDeepStrictEqual(canon(model?.stateType, s), state)`:
      1. **Throws** `differ(`after ${stringify(event ?? "init")}: TypeScript reached ${stringify(s)}…`.

<details>
<summary>Details & Provenance (`simulate.ts:L292-L318`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/simulate.ts:292-318` (offsets `17422..19597`, hash `f6bf6ae19485`)

</details>

### `firstBreak` (function)

- **Author intent (jsdoc):** The first rule a trace breaks, in the spec's words, and how many steps it took; undefined if it breaks none.
- **Inputs:** `domain: any`, `model: Model`, `trace: Step[]`, `cite: (def: string) => string`
- **Contract (declared/inferred):** Returns `{ why: string; steps: number; } | undefined`

**Execution sequence:**
1. Calls `standIn(domain, trace)`. *(callee intent: Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.)*
2. Sets `before` to `undefined`.
3. **Loops (for-of)** over `const [i, { event, law, evaluated, … of trace.entries()`:
   1. Sets `found` to `(why: string) => ({ why, steps: i + 1 })`.
   2. **If** `law && lawsHold === false`:
      1. Returns result of: Calls `found(`the law ${cite(law.name)} is false for ${stringify(law.args)}`)`.
   3. **If** `evaluated?.result === false && lawsHold === false && model.laws.some((l) => l.n…`:
      1. Returns result of: Calls `found(`the law ${cite(evaluated.name)} is false in state ${stringify(state)} with sampl…`.
   4. Stores as `always`: Calls `model.always.filter((a) => !domain[a](state)).map(cite)`.
   5. **If** `always.length`:
      1. Returns result of: Calls `found(`a reachable state breaks ${always.join(", ")}`)`.
   6. **If** `refined === false`:
      1. Sets `{ fn, of }` to `model.refines`.
      2. Sets `u` to `event && of.transitions.find((u) => u.name === event.type)`.
      3. Returns result of: Calls `found(!event ? `${cite(fn)} does not map the initial state onto ${of.alias}::initial` :…`.
   7. Sets `steps` to `event ? model.steps.filter((r) => !domain[r.name](before, ...(r.via ? [event.type] …`.
   8. **If** `steps.length`:
      1. Returns result of: Calls `found(`a step breaks ${steps.join(", ")}`)`.
   9. Mutates state: before = state.

<details>
<summary>Details & Provenance (`simulate.ts:L321-L342`, status: explained)</summary>

- Raw return type: `{ why: string; steps: number; } | undefined`
- Source span: `packages/vibestack/src/simulate.ts:321-342` (offsets `19715..21407`, hash `84c32ef94fcc`)

</details>

### `lasso` (function)

- **Author intent (jsdoc):** The shortest fair run in a trace that breaks a `leadsTo` rule, and how many loops the trace holds. A run is a lasso: the trace up to state `end`, then for ever either nothing (`loop === end`), which is fair if that state allows no fair event, or the states from `loop` to `end`, equal at both ends, again and again, which is fair if it takes every weakly fair event that each of its states allows and every strongly fair one that any allows. It breaks the rule if some state `from` on it is followed by none, itself included, that the rule relates it to. A rule with a bound (`within_<rule>`) is also broken by a trace in which that many events follow `from` and neither it nor any state they reach is related to it; then `loop === end` is the state the last of them reaches, and `within` the bound.
- **Inputs:** `domain: any`, `model: Model`, `trace: Step[]`
- **Contract (declared/inferred):** Returns `{ broken?: { rule: string; from: number; loop: number; end: number; within?: number; }; loops: number; }`

**Execution sequence:**
1. Calls `standIn(domain, trace)`. *(callee intent: Make the generated code's opaque functions answer as the trace's tables do (`opaque` in gen/typescript.ts); returns the domain.)*
2. Stores as `keys`: Calls `trace.map((s) => stringify(s.state))`.
3. Sets `byRule` to `new Map(model.leadsTo.map((rule) => [rule, new Map<number, boolean>()]))`.
4. Sets `relates` to `(rule: string, i: number, j: number) => { const memo = byRule.get(rule)!; const at …`.
5. Stores as `allowedSets`: Calls `trace.map((s) => new Set(s.fair ?? []))`.
6. Sets `fairEntries` to `[...model.fair]`.
7. Sets `fair` to `(loop: number, end: number) => { if (!fairEntries.length) return true; const taken …`.
8. **Loops (for-of)** over `const [rule, within] of model.within`:
   1. **Loops (for)** over `let from = 0; from < trace.length; from++`:
      1. **Loops (for)** over `let end = from, taken = 0; end < trace.length && !relate…; end++`:
         1. **If** `end > from && trace[end].event && ++taken === within`:
            1. Returns `{ broken: { rule, from, loop: end, end, within }, loops: 0 }`.
9. Sets `loops` to `0`.
10. Sets `seenStates` to `new Map<string, number[]>()`.
11. Stores as `lastRelates`: Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))`.
12. Stores as `scannedTo`: Calls `model.leadsTo.map(() => new Int32Array(trace.length).fill(-1))`.
13. **Loops (for)** over `let end = 0; end < trace.length; end++`:
   1. Stores as `prior`: Calls `seenStates.get(keys[end])`.
   2. Sets `candidates` to `prior ? [...prior, end] : [end]`.
   3. **If** `prior`:
      1. Calls `prior.push(end)`.
      **Otherwise:**
         1. Mutates state: Stores `keys[end]` → `[end]` in `seenStates`.
   4. **Loops (for-of)** over `const loop of candidates`:
      1. **If** `loop < end`:
         1. Mutates state: Increments `loops`.
      2. **If** `!fair(loop, end)`:
         1. **[Opaque expression]** `continue;` (`simulate.ts:L400`).
      3. **Loops (for)** over `let r = 0; r < model.leadsTo.length; r++`:
         1. Sets `rule` to `model.leadsTo[r]`.
         2. Sets `last` to `lastRelates[r]`.
         3. Sets `scanned` to `scannedTo[r]`.
         4. **Loops (for)** over `let from = 0; from <= end; from++`:
            1. Sets `minJ` to `from < loop ? from : loop`.
            2. **If** `last[from] >= minJ`:
               1. **[Opaque expression]** `continue;` (`simulate.ts:L407`).
            3. Sets `prevScanned` to `scanned[from]`.
            4. **If** `prevScanned < end`:
               1. **Loops (for)** over `let j = end; j > prevScanned; j--`:
                  1. **If** `relates(rule, from, j)`:
                     1. Mutates state: last[from] = j.
                     2. **[Opaque expression]** `break;` (`simulate.ts:L411`).
               2. Mutates state: scanned[from] = end.
            5. **If** `last[from] < minJ`:
               1. Returns `{ broken: { rule, from, loop, end }, loops }`.
14. Returns `{ loops }`.

<details>
<summary>Details & Provenance (`simulate.ts:L353-L421`, status: explained)</summary>

- Raw return type: `{ broken?: { rule: string; from: number; loop: number; end: number; within?: number; }; loops: number; }`
- Source span: `packages/vibestack/src/simulate.ts:353-421` (offsets `22238..25216`, hash `5556d8928dfa`)

</details>

### `changes` (function)

- **Author intent (jsdoc):** What differs between two values, as `path = value` for each part that changed. Records and maps are compared entry by entry; a variant whose tag changed, a list or a scalar is shown whole.
- **Inputs:** `a: any`, `b: any`, `at: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `isDeepStrictEqual(a, b) ? [] : b === undefined ? [`${at} removed`] : [a, b].every((x) => …`.

<details>
<summary>Details & Provenance (`simulate.ts:L427-L432`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/simulate.ts:427-432` (offsets `25421..25802`, hash `2fe6c42bf4d7`)

</details>

### `showTrace` (function)

- **Author intent (jsdoc):** A trace as the initial state, then each event with only what it changed, and what it output if anything, with `marks` on the steps they name. A step not shown leaves the state as it was, so its mark goes on the last one shown before it.
- **Inputs:** `trace: Step[]`, `marks: [number, string][]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `trace.map((s, at) => ({ ...s, at })).filter((s) => s.at === 0 || s.event || s.lawsHold …`.

<details>
<summary>Details & Provenance (`simulate.ts:L438-L445`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulate.ts:438-445` (offsets `26055..26987`, hash `c5bc799ec56c`)

</details>

### `opaqueTraceKey` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(encodeCachedValue(value))`.

<details>
<summary>Details & Provenance (`simulate.ts:L463`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/simulate.ts:463-463` (offsets `27576..27660`, hash `334109a935dc`)

</details>

### `selectOpaqueReplayTraces` (function)

- **Inputs:** `traces: readonly Step[][]`, `maxTraces: number`
- **Contract (declared/inferred):** Returns `OpaqueReplayTrace[]`

**Execution sequence:**
1. Stores as `candidates`: Calls `traces .filter((trace) => Boolean(trace[0]?.tables)) .map((trace) => ({ tables: trace[0…`.
2. Stores as `nonEmpty`: Calls `candidates.filter((c) => c.events.length > 0)`.
3. Sets `chosen` to `nonEmpty.length > 0 ? nonEmpty : candidates.slice(0, 1)`.
4. Sets `byTransition` to `new Map<string, OpaqueReplayTrace>()`.
5. **Loops (for-of)** over `const candidate of chosen`:
   1. **Loops (for)** over `let i = 0; i < candidate.events.length; i++`:
      1. Sets `type` to `candidate.events[i]!.type`.
      2. Stores as `existing`: Calls `byTransition.get(type)`.
      3. **If** `!existing || i + 1 < existing.events.length`:
         1. Mutates state: Stores `type` → `{ tables: candidate.tables, events: candidate.e…` in `byTransition`.
6. Sets `kept` to `new Map<string, OpaqueReplayTrace>()`.
7. **Loops (for-of)** over `const item of [...byTransition.values(), ...chosen]`:
   1. **If** `kept.size >= maxTraces`:
      1. **[Opaque expression]** `break;` (`simulate.ts:L486`).
   2. Mutates state: Stores `opaqueTraceKey(item)` → `item` in `kept`.
8. Returns `[...kept.values()]`.

<details>
<summary>Details & Provenance (`simulate.ts:L465-L490`, status: explained)</summary>

- Raw return type: `OpaqueReplayTrace[]`
- Source span: `packages/vibestack/src/simulate.ts:465-490` (offsets `27662..28774`, hash `3615d375f8d5`)

</details>

### `witnessedIn` (function)

- **Inputs:** `traces: Step[][]`, `goals: string[]`
- **Contract (declared/inferred):** Returns `Map<string, Step[]>`

**Execution sequence:**
1. Sets `pending` to `new Set(goals)`.
2. Sets `found` to `new Map<string, Step[]>()`.
3. **If** `!pending.size`:
   1. Returns `found`.
4. **Loops (for-of)** over `const trace of traces`:
   1. **Loops (for-of)** over `const [index, { evaluated }] of trace.entries()`:
      1. **If** `evaluated?.result !== true || !pending.has(evaluated.name)`:
         1. **[Opaque expression]** `continue;` (`simulate.ts:L497`).
      2. Stores as `earlier`: Calls `found.get(evaluated.name)`.
      3. **If** `!earlier || earlier.length > index + 1`:
         1. Mutates state: Stores `evaluated.name` → `trace.slice(0, index + 1)` in `found`.
5. Returns `found`.

<details>
<summary>Details & Provenance (`simulate.ts:L492-L502`, status: explained)</summary>

- Raw return type: `Map<string, Step[]>`
- Source span: `packages/vibestack/src/simulate.ts:492-502` (offsets `28776..29301`, hash `0e190e29804b`)

</details>

### `inTurn` (function)

- **Inputs:** `go: (waited: boolean) => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Sets `waited` to `specsSimulating >= SPECS_AT_ONCE`.
2. **If** `!waited`:
   1. Mutates state: Increments `specsSimulating`.
   **Otherwise:**
      1. **[Opaque expression]** `new Promise<void>((start) => specsWaiting.push(start))` (`simulate.ts:L510`).
3. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `go(waited)`.
   **Always afterwards (finally):**
      1. Stores as `next`: Calls `specsWaiting.shift()`.
      2. **If** `next`:
         1. Calls `next()`.
         **Otherwise:**
            1. Mutates state: Decrements `specsSimulating`.

<details>
<summary>Details & Provenance (`simulate.ts:L507-L518`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/simulate.ts:507-518` (offsets `29422..29797`, hash `780b23efc5ca`)

</details>

### `runMainAndAuxSimulations` (function)

- **Author intent (jsdoc):** Simulate one spec and replay its traces through `domain`, its generated module. A spec is not simulated again while what Quint reads is unchanged, and its results are not said again while its rules keep their names and the definitions they held: the seed is part of what is simulated, so a failure comes back the same. A result cites a rule at the line it is on now, so prose that moves the rules simulates nothing again. Only a simulator that could not run is tried again.
- **Inputs:** `memory: Memory`, `harness: Harness`, `guided: Harness | undefined`, `runMain: () => ReturnType<typeof simulate>`, `startAux: (targetHarness: Harness, targetGuided: Harness …`, `isBroken: (run: Awaited<ReturnType<typeof simulate>>) => …`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ sim: Awaited<ReturnType<typeof simulate>>; probe?: Awaited<ReturnType<typeof simulate>>; searches?: Awaited<ReturnType<typeof simulate>>[]; }>`

**Execution sequence:**
1. Sets `overlapAux` to `process.env.VIBESTACK_OVERLAP_AUX === "1" || memory.fresh`.
2. **If** `!overlapAux || !evaluatorForCheck(memory.root)`:
   1. Stores as `sim`: Awaits `runMain()`.
   2. **If** `isBroken(sim)`:
      1. Returns `{ sim }`.
   3. Stores as `[probe, ...searches]`: Awaits `allDone(startAux(harness, guided))`.
   4. Returns `{ sim, probe, searches }`.
3. Sets `auxAbort` to `new AbortController()`.
4. Sets `auxSignal` to `memory.actionSignal ? AbortSignal.any([memory.actionSignal, auxAbort.signal]) : aux…`.
5. Sets `auxMemory` to `{ ...memory, actionSignal: auxSignal }`.
6. Sets `compileKey` to `harness.compileKey ?? harness`.
7. Sets `guidedKey` to `guided ? (guided.compileKey ?? guided) : undefined`.
8. **[Opaque expression]** `void compiled(harness).catch(() => {})` (`simulate.ts:L547`).
9. Stores as `simPromise`: Calls `runMain()`.
10. Stores as `auxPromises`: Calls `startAux( { ...harness, compileKey, memory: auxMemory }, guided ? { ...guided, compileK…`.
11. **Loops (for-of)** over `const p of auxPromises`:
   1. **[Opaque expression]** `void p.catch(() => {})` (`simulate.ts:L553`).
12. **Runs protected scope** with failure handling:
   1. Sets `sim` to `simPromise`.
   2. **If** `isBroken(sim)`:
      1. Calls `auxAbort.abort()`.
      2. **Runs all concurrently and collects every Exit (infallible)**: `auxPromises`
      3. Returns `{ sim }`.
   3. Stores as `[probe, ...searches]`: Awaits `allDone(auxPromises)`.
   4. Returns `{ sim, probe, searches }`.
   **On failure** (`error (error)`):
      1. Calls `auxAbort.abort()`.
      2. **Runs all concurrently and collects every Exit (infallible)**: `auxPromises`
      3. **Throws** `error`.

<details>
<summary>Details & Provenance (`simulate.ts:L527-L568`, status: partial)</summary>

- Raw return type: `Promise<{ sim: Awaited<ReturnType<typeof simulate>>; probe?: Awaited<ReturnType<typeof simulate>>; searches?: Awaited<ReturnType<typeof simulate>>[]; }>`
- Source span: `packages/vibestack/src/simulate.ts:527-568` (offsets `30296..32126`, hash `200f61b956c0`)

</details>

### `simulation` (exported function)

- **Inputs:** `memory: Memory`, `spec: Spec`, `specs: Spec[]`, `model: Model`, `domainOrLoad: any`, `seed: number`, `retainQuint: boolean`
- **Contract (declared/inferred):** Returns `Promise<Simulation>`

**Execution sequence:**
1. Sets `citation` to `(rule: Rule) => `"${rule.key}" (${spec.file}:\0${rule.key}\0)``.
2. Sets `ruleByDef` to `new Map<string, Rule>()`.
3. **Loops (for-of)** over `const r of spec.rules`:
   1. **Loops (for-of)** over `const d of r.defs`:
      1. **If** `!ruleByDef.has(d)`:
         1. Mutates state: Stores `d` → `r` in `ruleByDef`.
4. Sets `cite` to `(def: string) => { const rule = ruleByDef.get(def); return rule ? citation(rule) : …`.
5. Sets `simulationSteps` to `STEPS + Math.max(0, ...model.within.values())`.
6. Stores as `files`: Calls `harnessFiles(spec, specs, model)`. *(callee intent: What a spec's harness reads: its modules, the harness itself, and the spec as the harness reads it where it has opaque functions.)*
7. Sets `modelFile` to ``${model.name}.qnt``.
8. Sets `guardMain` to ``${model.name}.guard.run.qnt``.
9. Sets `guardInput` to `{ text: model.guardHarness, key: model.guardHarness }`.
10. Sets `reproduceIn` to ``${SIMULATIONS}/${model.name}.ordinary``.
11. Sets `replayCommand` to ``quint run ${reproduceIn}/``.
12. Sets `reusable` to `true`.
13. Sets `ordinary` to `undefined`.
14. Sets `project` to `() => ordinary ??= ordinaryModelInput(spec, model).catch(() => { reusable = false; …`.
15. Sets `key` to `{ ...Object.fromEntries(Object.keys(files).sort().map((f) => [`input ${f}`, files[f…`.
16. Sets `originalTraces` to `undefined`.
17. Returns result of: Calls `remembered<Simulation>(memory, entry(memory.root, "simulate", spec.name, key), async (m…`.

<details>
<summary>Details & Provenance (`simulate.ts:L570-L833`, status: explained)</summary>

- Raw return type: `Promise<Simulation>`
- Source span: `packages/vibestack/src/simulate.ts:570-833` (offsets `32128..51589`, hash `c1fb594fda8d`)

</details>
