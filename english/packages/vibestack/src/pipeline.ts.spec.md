# pipeline.ts

*Source: [packages/vibestack/src/pipeline.ts](../../../../packages/vibestack/src/pipeline.ts) · TypeScript · rev `40f77c355a70`*

## Types & Contracts

- **`CheckStage`** *(type)* — (typeof CHECK_STAGES)[number] · [pipeline.ts:51](../../../../packages/vibestack/src/pipeline.ts#L51)
- **`CheckOptions`** *(interface)* — readonly `only?: readonly string[]`, readonly `skipTests?: boolean` · [pipeline.ts:54–57](../../../../packages/vibestack/src/pipeline.ts#L54-L57)
- **`CliUsageError`** *(class)* — extends Error · [pipeline.ts:61](../../../../packages/vibestack/src/pipeline.ts#L61)
- **`SimulationPreparation`** *(interface)* — `results: Result[]`, `seedDirectory?: string`, `partialDirectory?: string` · [pipeline.ts:260](../../../../packages/vibestack/src/pipeline.ts#L260)
- **`CapturedSimulation`** *(interface)* — `complete: boolean`, `receipts: Map<string, Uint8Array>` · [pipeline.ts:261](../../../../packages/vibestack/src/pipeline.ts#L261)
- **`CheckPhase`** *(type)* — "generation" | "simulation" | "types" | "proof" | "tests" | "traces" | "explore" | "review" · [pipeline.ts:748](../../../../packages/vibestack/src/pipeline.ts#L748)
- **`EndPhase`** *(type)* — (at?: number) => void · [pipeline.ts:749](../../../../packages/vibestack/src/pipeline.ts#L749)
- **`StartPhase`** *(type)* — (phase: CheckPhase) => EndPhase · [pipeline.ts:750](../../../../packages/vibestack/src/pipeline.ts#L750)
- **`GuardSnapshot`** *(interface)* — `specConfigKey: string`, `specDigests: [string, string][]`, `proofDigests: [string, string][]`, `srcStamps: [string, string][]` · [pipeline.ts:828–833](../../../../packages/vibestack/src/pipeline.ts#L828-L833)
- **`CheckManifestMeta`** *(interface)* — `dirs: string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: string[]`, `extraObservedFiles: string[]`, `includeExplore: boolean` · [pipeline.ts:867–873](../../../../packages/vibestack/src/pipeline.ts#L867-L873)
- **`TargetTypecheckEntry`** *(interface)* — `lang: TargetLang`, `label: string`, `primary: boolean`, `outcome?: StageOutcome` · [pipeline.ts:928–933](../../../../packages/vibestack/src/pipeline.ts#L928-L933)
- **`OwnerTypecheckResult`** *(interface)* — `skipped: boolean`, `entries: TargetTypecheckEntry[]` · [pipeline.ts:935–938](../../../../packages/vibestack/src/pipeline.ts#L935-L938)
- **`TargetReplay`** *(interface)* — `spec: Spec`, `model: Model`, `tested?: Simulated`, `opaqueTraces?: Simulation["opaqueTraces"]`, `quintTraces?: Step[][]` · [pipeline.ts:1101–1107](../../../../packages/vibestack/src/pipeline.ts#L1101-L1107)
- **`ResolvedCheckFilter`** *(interface)* — readonly `selectedStages?: ReadonlySet<CheckStage>`, readonly `selectedDirs?: ReadonlySet<string>` · [pipeline.ts:1501–1504](../../../../packages/vibestack/src/pipeline.ts#L1501-L1504)
- **`CheckRound`** *(type)* — How a check in a process of its own ended: stopped by a newer change, with its answer, or without one, as its errors say. ({ kind: "stopped" } | { kind: "answered"; next: string; wrote: Map<string, string> } | { kind: "unanswered" }) · [pipeline.ts:2223](../../../../packages/vibestack/src/pipeline.ts#L2223)
- **`ParsedCheckArgs`** *(interface)* — readonly `dir?: string`, readonly `json: boolean`, readonly `nightly: boolean`, readonly `frozen: boolean`, readonly `timings: boolean`, readonly `skipTests: boolean`, readonly `only: readonly string[]` · [pipeline.ts:2554–2562](../../../../packages/vibestack/src/pipeline.ts#L2554-L2562)

## Behavior

### `CHECK_STAGES`

*Returns `readonly ["model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "verify", "explore", "prototype", "review"]`.*

Computes `CHECK_STAGES` as `[ "model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "v…`.

*Source: [pipeline.ts:47–50](../../../../packages/vibestack/src/pipeline.ts#L47-L50)*

### `NODE`

The Node these tools run on: the major release .nvmrc pins, and the root's `engines` floor.

*Returns `26`.*

Computes `NODE` as `26`.

*Source: [pipeline.ts:64](../../../../packages/vibestack/src/pipeline.ts#L64)*

### `heldExploration(row)`

A held exploration's summary with its count of actions, which a time-bounded run does not repeat, left out.

*Takes `row: Result`; returns `string | undefined`.*

Returns `row.stage === "explore" && row.ok && /^.+?: \d+ actions in /.test(row.summary) ? row.summ…`.

*Source: [pipeline.ts:66–67](../../../../packages/vibestack/src/pipeline.ts#L66-L67)*

### `agrees(row, shown)`

Whether a retried check's row says what the row already shown said. An exploration is bounded by time, not by its actions, so one that holds again agrees with one that held on the same page however many actions each took.

*Takes `row: Result`, `shown: Result`.*

Returns `isDeepStrictEqual(row, shown) || (heldExploration(row) !== undefined && heldExploration(r…`.

*Source: [pipeline.ts:72–74](../../../../packages/vibestack/src/pipeline.ts#L72-L74)*

### `show`

*Returns `(r: Pick<Result, "ok" | "summary" | "detail"> & { stage: string; }) => string`.*

Computes `show` as `showFast`.

*Source: [pipeline.ts:75](../../../../packages/vibestack/src/pipeline.ts#L75)*

### `notesRow(root)`

A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.

*Takes `root: string`; returns `Result | undefined`.*

Calls `pendingNotes(root)` (as `pending`), calls `notesLine(root)` (as `summary`), returns `undefined` if `pending` is missing or false or `summary` is missing or false, and returns `{ ok: false, stage: "prototype", summary, detail: "notes" in pending ? pending.notes.join…`.

*Source: [pipeline.ts:78–83](../../../../packages/vibestack/src/pipeline.ts#L78-L83)*

### `acceptable(results)`

Whether a check's review can be recorded: every stage but review passed, every story has rules and every rule has Quint.

*Takes `results: Result[]`; returns `boolean`.*

Returns `results.every((r) => r.ok || r.stage === "review") && !results.some((r) => !r.ok && /stor…`.

*Source: [pipeline.ts:89](../../../../packages/vibestack/src/pipeline.ts#L89)*

### `nextStep(results, { signOff, frozen = false, part…)`

The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.

*Takes `results: Result[]`, `{ signOff, frozen = false, part…: { signOff: boolean; frozen?: boolean; partial?:…`; returns `string`.*

- Calls `results.find((r) => !r.ok && r.stage !== "review")` (as `first`).
- Computes `about` as `first?.where ? ` (${first.where})` : ""`.
- Computes `retry` as ``${checkCmd}${frozen ? " --frozen" : ""}${nightly ? " --nightly" : ""}``.
- **If** `first`:
  - Calls `/\b(?:kani|verus|halmos|kontrol|slither|aderyn|crosshair|trident|audit|custom verify|ve…` (as `nativeProof`).
  - Computes `what` as `{ model: first.summary.startsWith("unknown --only target") ? "select a stage or own…`.
  - Computes `saved` as `first.stage === "traces" && first.detail.match(/Saved as (\S+), which/)?.[1]`.
  - Computes `fix` as `saved ? `it saved the counterexample ${saved}. Decide which side is wrong and fix t…`.
  - Computes `then` as `first.stage === "prototype" && first.where === PROTOTYPE_NOTES ? ", then run" : ". …`.
  - Returns ``${first.stage}${about} is the first ✗: ${fix}${then} \`${retry}\` again. Continue until …`.
- Returns `partial ? `the selected checks passed. Run \`${retry}\` now with all stages, owners and t…` if `results.every((r) => r.ok)`.
- Returns ``write the rules and Quint the review items ask for, then run \`${retry}\` again`` if `!acceptable(results)`.
- Returns ``a file the check read changed while it ran. Wait for the edit to finish and rerun \`${re…` if `results.some((r) => !r.ok && r.stage === "review" && r.summary.startsWith(SOURCES_CHANGED))`.
- Returns ``review is pending. Run \`${retry}\` with all stages, owners and tests before reconciling…` if `partial`.
- Returns ``read each review item and compare prose, Quint and contracts. Run \`${acceptCmd}\` only …` if `signOff`.
- Returns `frozen ? `inspect the review and run \`${checkCmd}\` without --frozen to record it. Commi…`.

*Source: [pipeline.ts:92–159](../../../../packages/vibestack/src/pipeline.ts#L92-L159)*

### `nextStepLabelsFor(root, config?)`

*Takes `root: string`, `config: ResolvedVibestackConfig`; returns `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`.*

- Calls `fs.existsSync(path.join(root, "package.json"))` (as `hasPackage`).
- Computes `scripts` as `config && hasPackage ? packageScripts(root) : {}`.
- Computes `command` as `(name: string) => { const script = scripts[name]; if (typeof script === "string" &&…`.
- Computes `lang` as `config?.rootOwner.lang`.
- Computes `targetLabel` as `!lang || lang === "vibelang" || lang === "ts" ? "generated TypeScript" : `generated…`.
- Returns `{ checkCmd: command("check"), acceptCmd: command("accept"), traceCmd: hasPackage ? vibest…`.

*Source: [pipeline.ts:161–172](../../../../packages/vibestack/src/pipeline.ts#L161-L172)*

### `targetLabelOf(lang, fallback)`

*Takes `lang: TargetLang`, `fallback: string`; returns `string`.*

Returns `getTarget(lang)?.label ?? (Object.hasOwn(TARGET_LABELS, lang) ? TARGET_LABELS[lang as Bui…`.

*Source: [pipeline.ts:174–176](../../../../packages/vibestack/src/pipeline.ts#L174-L176)*

### `activeTargetLangs(ownerConfigs)`

*Takes `ownerConfigs: Iterable<ResolvedOwnerConfig>`; returns `TargetLang[]`.*

- Computes `langs` as `new Set<TargetLang>()`.
- **For const ownerCfg of ownerConfigs:**
  - **For const lang of ownerCfg.targets:**
    - If `lang` is not "specs-only", calls `langs.add(lang)`.
  - **If** `ownerCfg.stages.types` is "tsc":
    - Calls `langs.add("ts")`.
  - **Otherwise:**
    - If `ownerCfg.stages.types` is "vibelang", calls `langs.add("vibelang")`.
- Returns `[...langs]`.

*Source: [pipeline.ts:178–188](../../../../packages/vibestack/src/pipeline.ts#L178-L188)*

### `lockProject(root, cache)`

Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.

*Takes `root: string`, `cache: string`; returns `() => void`.*

Calls `path.join(openCache(root, cache), "lock")` (as `file`), calls `tryLock(file)` (as `taken`), throws `Error` if `taken` is a number, and returns `taken`.

*Source: [pipeline.ts:191–196](../../../../packages/vibestack/src/pipeline.ts#L191-L196)*

### `generating(memory, specs, output, staged?)`

Each spec's module written to gen/: its model as it is generated, or why it has none, and then its last module stays (units.ts, `keepLast`). The owners' gen/ follows once every module is written (units.ts, `mirrorGen`).

*Takes `memory: Memory`, `specs: Spec[]`, `output: string`, `staged: Map<string, string>`; asynchronously returns `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`.*

- Reads `type Generated = { spec: Spec; model: Model; held?: Held; error?: undefined } | { spec:…`.
- Computes `models` as `new Map<string, Model>()`.
- Calls `ownerConfigFor(output, "")` (as `rootOwner`).
- Calls `typecheckAll(memory, specs, output, staged)` (as `typed`).
- Computes `built` as `new Map<string, Promise<Generated>>()`.
- **For const spec of specs:**
  - Computes `needs` as `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`.
  - Calls `needs.map((i) => built.get(i)).filter((p): p is NonNullable<typeof p> => p !== undefine…` (as `depPromises`).
  - Calls `(async (): Promise<Generated> => { if (depPromises.length) await Promise.all(depPromise…` (as `task`).
  - Reads `void task.catch(() => {})`.
  - Saves `spec.name` in `built`.
- Computes `kinds` as `async () => new Map((await Promise.all(specs.filter(isKind).map((spec) => built.get…`.
- Computes `held` as `new Map(specs.filter((spec) => spec.instances.length).map((spec) => [spec.name, bui…`.
- Calls `Promise.all(held.values()).then((all) => holdingAll(memory, specs, all.filter((h): h is…` (as `across`).
- Computes `finished` as `new Map(specs.map((spec) => [spec.name, built.get(spec.name)!.then(async (done): Pr…`.
- **For const task of finished.values():**
  - Reads `void task.catch(() => {})`.
- **Runs with guaranteed cleanup:**
  - **For const spec of specs:**
    - Reads `yield await finished.get(spec.name)!`.
  **Always afterwards:** runs `typed.values()` concurrently and collects every outcome.

*Source: [pipeline.ts:202–244](../../../../packages/vibestack/src/pipeline.ts#L202-L244)*

### `canSimulate(model)`

*Takes `model: Model`; returns `boolean`.*

Returns `!!model.stateType || !!model.laws.length || !!model.evals.length`.

*Source: [pipeline.ts:246](../../../../packages/vibestack/src/pipeline.ts#L246)*

### `modelled(spec, model)`

What a valid model holds, for its line of the report: a kind's types and rules, or how many of each role a spec defines.

*Takes `spec: Spec`, `model: Model`; returns `string`.*

Returns ``a kind: ${model.kind.types.join(", ") || "no type"}, ${model.kind.rules.length} rule(s) …` if `model.kind`, computes `parts` as `[[model.transitions.length, "transitions"], [model.always.length, "always"], [model…`, and returns `parts.filter(([n]) => n).map((p) => p.join(" ")).join(", ") || "definitions only"`.

*Source: [pipeline.ts:249–253](../../../../packages/vibestack/src/pipeline.ts#L249-L253)*

### `precomputeSimulations(root, specs, targets)`

Warm the normal simulation actions for these module names in a disposable project, using a snapshot from readSpecs.

*Takes `root: string`, `specs: Spec[]`, `targets: readonly string[]`; asynchronously returns `Promise<Result[]>`.*

Returns `(await precomputedSimulations(root, specs, targets)).results`.

*Source: [pipeline.ts:256–258](../../../../packages/vibestack/src/pipeline.ts#L256-L258)*

### `prepareSimulationReceipts(root, specs, targets, seedParent)`

Prepare the selected simulations and capture certified receipts for a trusted runner.

*Takes `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `seedParent: string`; asynchronously returns `Promise<SimulationPreparation>`.*

Awaits `precomputedSimulations(root, specs, targets, true)` (as `{ results, captured }`), returns `{ results }` if `!captured?.receipts.size`, calls `writeSimulationSeed(seedParent, captured.receipts)` (as `directory`), and returns `captured.complete ? { results, seedDirectory: directory } : { results, partialDirectory: …`.

*Source: [pipeline.ts:264–269](../../../../packages/vibestack/src/pipeline.ts#L264-L269)*

### `writeSimulationSeed(parent, receipts)`

*Takes `parent: string`, `receipts: ReadonlyMap<string, Uint8Array>`; returns `string`.*

- Calls `fs.mkdtempSync(path.join(path.resolve(parent), "simulation-receipts-"))` (as `owned`).
- Calls `path.join(owned, "writing")` (as `writing`).
- Calls `path.join(owned, "seed")` (as `seed`).
- **Tries the following:**
  - Calls `fs.mkdirSync(writing)`.
  - **For const [name, bytes] of receipts:**
    - Calls `fs.writeFileSync(path.join(writing, name), bytes, { flag: "wx" })`.
  - Calls `fs.renameSync(writing, seed)`.
  - Returns `seed`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(owned, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [pipeline.ts:271–284](../../../../packages/vibestack/src/pipeline.ts#L271-L284)*

### `selectSpecsWithImports(specs, targets)`

*Takes `specs: readonly Spec[]`, `targets: readonly string[]`; returns `{ requested: Set<string>; selected: Map<string, Spec>; }`.*

- Computes `requested` as `new Set(targets)`.
- Computes `byName` as `new Map(specs.map((spec) => [spec.name, spec]))`.
- Computes `selected` as `new Map<string, Spec>()`.
- Computes `include` as `(name: string) => { if (selected.has(name)) return; const spec = byName.get(name); …`.
- **For const name of requested:**
  - Calls `include(name)`.
- Returns `{ requested, selected }`.

*Source: [pipeline.ts:286–299](../../../../packages/vibestack/src/pipeline.ts#L286-L299)*

### `withSelectedSpecs(root, specs, targets, empty, work)`

*Takes `root: string`, `specs: readonly Spec[]`, `targets: readonly string[]`, `empty: T`, `work: (requested: Set<string>, selected: Map<string, …`; asynchronously returns `Promise<T>`.*

- Calls `selectSpecsWithImports(specs, targets)` (as `{ requested, selected }`).
- Returns `empty` if `requested.size` is missing or false.
- Calls `lockProject(root)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- **Runs with guaranteed cleanup:**
  - Returns the result of `withStableInstallation(() => work(requested, selected))`.
  **Always afterwards:** calls `release()`.

*Source: [pipeline.ts:301–316](../../../../packages/vibestack/src/pipeline.ts#L301-L316)*

### `nativeReplayOwners(root, specs, configs)`

*Takes `root: string`, `specs: readonly Spec[]`, `configs: ReadonlyMap<string, ResolvedOwnerConfig>`; returns `Map<string, string[]>`.*

- Computes `owners` as `new Map<string, string[]>()`.
- Computes `native` as `new Map([...configs].filter(([, cfg]) => cfg.targets.some((lang) => lang === "rust"…`.
- **For const [dir, names] of targetModules(root, specs, native):**
  - **For const name of names:**
    - Computes `list` as `owners.get(name) ?? []`.
    - Calls `list.push(dir)`.
    - Saves `name` in `owners`.
- Returns `owners`.

*Source: [pipeline.ts:318–329](../../../../packages/vibestack/src/pipeline.ts#L318-L329)*

### `precomputedSimulations(root, specs, targets, capture)`

*Takes `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `capture: boolean`; asynchronously returns `Promise<{ results: Result[]; captured?: CapturedSimulation; }>`.*

Returns the result of `withSelectedSpecs(root, specs, targets, { results: [] }, async (requested, selected) =>…`.

*Source: [pipeline.ts:331–368](../../../../packages/vibestack/src/pipeline.ts#L331-L368)*

### `CHECK_RUN`

One sequence even when an application loads more than one copy of the tools.

*Returns `typeof CHECK_RUN`.*

Calls `Symbol.for("vibestack.checkRun")` (as `CHECK_RUN`).

*Source: [pipeline.ts:371](../../../../packages/vibestack/src/pipeline.ts#L371)*

### `prepareProofReceipts(root, specs, targets, seedParent)`

Prepare the selected proofs and capture certified receipts for a trusted runner.

*Takes `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `seedParent: string`; asynchronously returns `Promise<SimulationPreparation>`.*

Returns the result of `withSelectedSpecs(root, specs, targets, { results: [] }, async (_requested, selected) =…`.

*Source: [pipeline.ts:389–414](../../../../packages/vibestack/src/pipeline.ts#L389-L414)*

### `check(root, accept, log?, mode, options?)`

*Takes `root: string`, `accept: false | "frozen" | "reviews" | "unproved"`, `log: (result: Result) => void`, `mode: TestProfile`, `options: CheckOptions`; asynchronously returns `Promise<{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }>`.*

- Computes `fromTests` as `process.env.SPEC_TESTS ? path.relative(process.env.SPEC_TESTS, fs.realpathSync(root…`.
- Throws `Error` if `fromTests` is present and `fromTests.split(path.sep)[0]` is not ".." and `!path.isAbsolute(fromTests)`.
- Computes `skipTests` as `options?.skipTests === true`.
- Computes `wrote` as `new Map<string, string>()`.
- Calls `Boolean(options?.only?.length)` (as `hasOnly`).
- Throws `Error` if `skipTests` or `hasOnly` and `accept` is "reviews" or `accept` is "unproved".
- **If** `accept` is `false` and `mode` is "normal" and `skipTests` is missing or false and `hasOnly` is missing or false and `checkPhases.hasSubscribers` is missing or false:
  - Calls `tryFastCheck(root)` (as `fastHit`).
  - **If** `fastHit`:
    - Calls `notesRow(root)` — A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read. (as `waiting`).
    - Computes `results` as `waiting ? [...fastHit.results, waiting] : fastHit.results`.
    - **For const r of results:**
      - Calls `log?.(r)`.
    - Returns `waiting ? { ok: false, results, next: nextStep(results, { signOff: true, ...nextStepLabel…`.
- Computes `cache` as `undefined`.
- Computes `loadedConfig` as `undefined`.
- Computes `signOff` as `undefined`.
- **Tries the following:**
  - Updates `cache = cacheDirectory(root)`.
  - Updates `loadedConfig = loadConfig(root)`.
  - Updates `signOff = loadedConfig.signOff`.
  **If `error (error)` occurs:**
    - Computes `result` as `{ ok: false, stage: "model", summary: error instanceof Error ? error.message : Stri…`.
    - Computes `results` as `[result]`.
    - Calls `log?.(result)`.
    - Returns `{ ok: false, results, next: nextStep(results, { signOff: true, frozen: accept === "frozen…`.
- Calls `nextStepLabelsFor(root, loadedConfig)` (as `stepLabels`).
- Calls `lockProject(root, cache)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- Calls `observePhases(root)` (as `phases`).
- Computes `reported` as `[]`.
- Computes `attempt` as `async () => { const checkStartedAtMs = Date.now(); // Separate module instances in …`.
- Calls `registerActivePeer()` (as `leavePeer`).
- **Runs with guaranteed cleanup:**
  - Returns the result of `withStableInstallation(attempt)`.
  **Always afterwards:**
    - Calls `leavePeer()`.
    - Calls `release()`.

*Source: [pipeline.ts:416–504](../../../../packages/vibestack/src/pipeline.ts#L416-L504)*

### `proofStage(root, memory, specs, models, srcFiles, accepted, accept, stopped, preReadProofs?, specDir, scope)`

The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.

*Takes `root: string`, `memory: Memory`, `specs: Spec[]`, `models: Model[]`, `srcFiles: SrcFile[]`, `accepted: Record<string, Accepted | undefined>`, `accept: false | "frozen" | "reviews" | "unproved"`, `stopped: AbortSignal`, `preReadProofs: ReadonlyMap<string, string>`, `specDir: string`, `scope: "project" | "shard"`; asynchronously returns `Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>`.*

- Computes `results` as `[]`.
- Computes `said` as `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Returns `{ results }` if `stopped.aborted`.
- Computes `proofMemory` as `{ ...memory, actionSignal: stopped }`.
- **Tries the following:**
  - Computes `ledger` as `{}`.
  - Calls `proofUnits(root, models, srcFiles)` (as `units`).
  - **For const { file, emptySpec } of strayProofFiles(root, units, models, scope):**
    - Calls `said(false, emptySpec ? `${file} has nothing to prove: ${emptySpec} defines no type or …`.
  - Computes `dafnyProblem` as `units.length > 0 && (await dafnyVersion()).problem`.
  - Throws `Error` (`dafnyProblem`) if `dafnyProblem`.
  - Calls `fs.readFileSync(LIB_FILE, "utf8")` (as `lib`).
  - Computes `writeIfChanged` as `(file: string, text: string) => { let existing: string | undefined; try { existing …`.
  - Reads `type ProofSummary = { total: number; unproved: string[]; exhausted: string[]; resting: …`.
  - Computes `referencedDefsByUnit` as `new Map<string, Set<string>>()`.
  - Computes `proofTexts` as `new Map<string, string | undefined>()`.
  - Computes `usedImportsByUnit` as `new Map<string, ReturnType<typeof referencedImports<{ fn: string; def: string; from…`.
  - **For const u of units:**
    - Computes `proofText` as `preReadProofs && !isStd(u.proofFile) ? preReadProofs.get(u.proofFile) : (() => { co…`.
    - Saves `u.unit` in `proofTexts`.
    - Calls `referencedImports(proofText, u.imports.lemmas)` (as `usedImports`).
    - Saves `u.unit` in `usedImportsByUnit`.
    - **For const { def, from } of usedImports:**
      - Calls `referencedDefsByUnit.get(from)` (as `set`).
      - If `set` is missing or false, saves `from` in `referencedDefsByUnit`.
      - Calls `set.add(def)`.
  - Computes `proved` as `new Map<string, ProofSummary>()`.
  - Computes `unitMeanings` as `new Map<string, string>()`.
  - Computes `running` as `new Map<string, Promise<ProofSummary | undefined>>()`.
  - Computes `remembering` as `new Map<string, Promise<boolean>>()`.
  - Calls `createBatchAuditor()` (as `batchAuditor`).
  - Computes `runningProofs` as `0`.
  - Computes `dafnyCores` as `() => Math.min(4, Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, ru…`.
  - **For const u of units:**
    - Calls `proofTexts.get(u.unit)` (as `proofText`).
    - Calls `usedImportsByUnit.get(u.unit)` (as `usedImports`).
    - Computes `meaning` as `u.meaning`.
    - Saves `u.unit` in `unitMeanings`.
    - Computes `usedLibrary` as `proofText === undefined ? "" : libraryFor(lib, proofText) ?? ""`.
    - Computes `cacheUnit` as `{ unit: u.unit, src: u.src, proofFile: u.proofFile, ...(usedImports.length ? { impo…`.
    - Calls `JSON.stringify(cacheUnit)` (as `cacheUnitJson`).
    - Computes `recalled` as `undefined`.
    - Saves `u.unit` in `remembering`.
    - Computes `proving` as `(axioms: Offered[], discarded?: () => boolean, signal: AbortSignal = stopped) => re…`.
    - Saves `u.unit` in `running`.
  - Awaits `allDone(units.map((u) => running.get(u.unit)!))`.
  - Returns `{ results }` if `stopped.aborted`.
  - Calls `path.join(root, "gen/proof")` (as `proofRoot`).
  - Computes `keptProofFiles` as `new Set<string>()`.
  - Computes `keptProofDirs` as `new Set<string>([path.join(proofRoot, ".shared")])`.
  - Computes `specsByUnit` as `new Map(specs.map((s) => [`${s.name}.ts`, s]))`.
  - **For const u of units:**
    - Calls `proved.get(u.unit)` (as `proof`).
    - Calls `proofPaths(u.unit)` (as `{ dir: unitDir, log: logFile, dfy, scaf…`).
    - Calls `path.join(root, unitDir)` (as `absDir`).
    - Calls `path.join(root, logFile)` (as `absLog`).
    - Calls `path.join(root, dfy)` (as `dfyFile`).
    - Calls `path.join(root, scaffold)` (as `absScaffold`).
    - Calls `keptProofDirs.add(absDir)`.
    - Calls `keptProofFiles.add(absLog)`.
    - Calls `keptProofFiles.add(dfyFile)`.
    - If `proof.hasScaffold`, calls `keptProofFiles.add(absScaffold)`.
    - Calls `unitMeanings.get(u.unit)` (as `meaning`).
    - Computes `was` as `accepted[u.unit]`.
    - Computes `valid` as `!u.src && was?.text === meaning ? was.unproved : []`.
    - Computes `outdated` as `was && was.text !== meaning ? `; the ${was.unproved.length} accepted earlier were a…`.
    - Calls `proof.unproved.filter((x) => !valid.includes(x))` (as `fresh`).
    - Computes `retained` as `accept === "unproved" ? proof.unproved : valid.filter((x) => proof.unproved.include…`.
    - If `u.src` is missing or false and `retained.length`, updates `ledger[u.unit] = { text: meaning, unproved: retained }`.
    - Computes `start` as `proof.hasScaffold ? `\n their lemmas without a body yet, each with one to start fro…`.
    - Computes `named` as `(xs: string[]) => { const spec = specsByUnit.get(u.unit); const words = new Set(xs.…`.
    - Computes `listed` as `(xs: string[]) => indent(xs.map((x) => x + (proof.exhausted.includes(x) ? " [the pr…`.
    - Calls `u.rests.flatMap((r) => (proved.get(r)?.unproved.length ? [`${proved.get(r)!.unproved.le…` (as `assumed`).
    - Computes `assuming` as `(assumed.length ? `, assuming the obligations that are simulated only (${assumed.jo…`.
    - **If** `proof.errors.length`:
      - Calls `said(false, `${u.unit}: Dafny could not check it (full output in ${logFile}, final Dafn…`.
    - **Otherwise:**
      - **If** `u.src` and `proof.unproved.length`:
        - Calls `said(false, `${u.unit}: ${proof.unproved.length} of ${proof.total} obligations not prov…`.
      - **Otherwise:**
        - **If** `fresh.length` and `accept` is not "unproved":
          - Calls `nextStepLabelsFor(root, loadConfig(root))` (as `{ acceptCmd }`).
          - Calls `said(false, `${u.unit}: ${fresh.length} of ${proof.total} obligations not proved${outda…`.
        - **Otherwise:**
          - Calls `said(true, `${u.unit}: ${proof.unproved.length ? `${proof.total} obligations, of which …`.
  - **If** `scope` is "project" and `fs.existsSync(proofRoot)`:
    - **If** `units.length` is missing or false:
      - Calls `fs.rmSync(proofRoot, { recursive: true, force: true })`.
    - **Otherwise:**
      - **For const item of fs.readdirSync(proofRoot, { withFileTypes: true }):**
        - Calls `path.join(proofRoot, item.name)` (as `full`).
        - **If** `item.isDirectory()`:
          - If `keptProofDirs` does not contain `full`, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - **Otherwise:**
          - If `keptProofFiles` does not contain `full`, calls `fs.rmSync(full, { force: true })`.
  - Returns `{ results, ...(results.every((r) => r.ok) ? { ledger } : {}) }`.
  **If `error (e)` occurs:**
    - Throws `e` if `e instanceof InstallationChanged`.
    - If `stopped.aborted` is missing or false, calls `said(false, (e as Error).message)`.
    - Returns `{ results }`.

*Source: [pipeline.ts:511–744](../../../../packages/vibestack/src/pipeline.ts#L511-L744)*

### `checkPhases`

Calls `channel("vibestack:check:phase")` (as `checkPhases`).

*Source: [pipeline.ts:751](../../../../packages/vibestack/src/pipeline.ts#L751)*

### `observePhases(root)`

*Takes `root: string`; returns `{ start: StartPhase; finish: () => void; } | undefined`.*

- Returns if `checkPhases.hasSubscribers` is missing or false.
- Calls `performance.now()` (as `started`).
- Computes `checkStartedAt` as `performance.timeOrigin + started`.
- Computes `open` as `new Set<EndPhase>()`.
- **`start(phase)`:**
  - Computes `publish` as `(event: "start" | "end", at: number) => checkPhases.publish({ root, checkStartedAt,…`.
  - Computes `end` as `(at = performance.now()) => { if (open.delete(end)) publish("end", at); }`.
  - Calls `open.add(end)`.
  - Calls `publish("start", performance.now())`.
  - Returns `end`.
- **`finish()`:**
  - **For const end of open:**
    - Calls `end()`.

*Source: [pipeline.ts:753–770](../../../../packages/vibestack/src/pipeline.ts#L753-L770)*

### `srcStampEntries(root, scanDirs)`

*Takes `root: string`, `scanDirs: readonly string[]`; returns `[string, string][]`.*

Returns the result of `scanDirs .flatMap((dir) => filesUnder(root, `${dir}src`)) .filter((f) => POLYGLOT_SRC_E…`.

*Source: [pipeline.ts:775–783](../../../../packages/vibestack/src/pipeline.ts#L775-L783)*

### `readGeneratedModuleText(root, name, staged)`

*Takes `root: string`, `name: string`, `staged: ReadonlyMap<string, string>`; returns `string | undefined`.*

- Calls `path.join(root, "gen", `${name}.ts`)` (as `genFile`).
- Calls `staged.get(genFile)` (as `fromStaged`).
- Returns `fromStaged` if `fromStaged` is present.
- Calls `path.join(cacheDirectory(root), "oracle", `${name}.ts`)` (as `oracleFile`).
- If `fs.existsSync(oracleFile)`, returns the result of `fs.readFileSync(oracleFile, "utf8")`.
- If `fs.existsSync(genFile)`, returns the result of `fs.readFileSync(genFile, "utf8")`.
- Returns `undefined`.

*Source: [pipeline.ts:785–793](../../../../packages/vibestack/src/pipeline.ts#L785-L793)*

### `createDomainLoader(root, loaded, specsByName, staged)`

*Takes `root: string`, `loaded: string`, `specsByName: ReadonlyMap<string, Spec>`, `staged: ReadonlyMap<string, string>`; returns `(name: string) => Promise<any>`.*

- Computes `ready` as `false`.
- Computes `written` as `new Set<string>()`.
- Computes `modules` as `new Map<string, Promise<any>>()`.
- Computes `ensureFiles` as `(name: string) => { if (written.has(name)) return; written.add(name); if (!ready) {…`.
- Calls `modules.get(name)` (as `pending`).
- **If** `pending` is missing or false:
  - Calls `ensureFiles(name)`.
  - Updates `pending = import(pathToFileURL(path.join(loaded, `${name}.ts`)).href)`.
  - Saves `name` in `modules`.
- Returns `pending`.

*Source: [pipeline.ts:795–826](../../../../packages/vibestack/src/pipeline.ts#L795-L826)*

### `takeGuardSnapshot(root, config, dirs, proofTextsRead, projectSpecFiles)`

*Takes `root: string`, `config: ReturnType<typeof loadConfig>`, `dirs: readonly string[]`, `proofTextsRead: ReadonlyMap<string, string>`, `projectSpecFiles: readonly string[]`; returns `GuardSnapshot`.*

Returns `{ specConfigKey: JSON.stringify(config.spec), specDigests: projectSpecFiles.map((file): […`.

*Source: [pipeline.ts:835–842](../../../../packages/vibestack/src/pipeline.ts#L835-L842)*

### `sourcesChanged(root, snap, srcFiles)`

*Takes `root: string`, `snap: GuardSnapshot`, `srcFiles: readonly SrcFile[]`; returns `boolean`.*

- Computes `specsChanged` as `JSON.stringify(loadConfig(root).spec) !== snap.specConfigKey || !sameEntries(snap.s…`.
- Computes `proofsChanged` as `!sameEntries(snap.proofDigests, proofFiles(root).map((file): [string, string] => [f…`.
- Calls `codeDirs(root)` (as `afterDirs`).
- Calls `srcStampEntries(root, afterDirs)` (as `afterStamps`).
- Computes `nonTsChanged` as `!sameEntries( snap.srcStamps.filter(([f]) => NON_TS_SRC_EXT.test(f)), afterStamps.f…`.
- Computes `srcChanged` as `nonTsChanged || (!sameEntries(snap.srcStamps, afterStamps) && !isDeepStrictEqual(re…`.
- Returns `specsChanged || srcChanged || proofsChanged`.

*Source: [pipeline.ts:844–856](../../../../packages/vibestack/src/pipeline.ts#L844-L856)*

### `ledgerDrift(root, next, lock)`

What a recording check would change in the ledger on disk, which `check --frozen` refuses: the entries that differ, or undefined when it would write nothing.

*Takes `root: string`, `next: ReviewLock`, `lock: ReviewLock`; returns `string | undefined`.*

Returns `undefined` if `!changesLedger(root, next)`, computes `differs` as `(now: Record<string, unknown>, was: Record<string, unknown>) => [...new Set([...Obj…`, computes `entries` as `[...differs(next.specs, lock.specs), ...differs(next.contracts, lock.contracts), ..…`, and returns `entries.length ? entries.join("\n") : "the file is missing or laid out otherwise"`.

*Source: [pipeline.ts:859–865](../../../../packages/vibestack/src/pipeline.ts#L859-L865)*

### `verifyDefinitionsLoad(memory, root, name, specsByName, staged, loadDomain)`

*Takes `memory: Memory`, `root: string`, `name: string`, `specsByName: ReadonlyMap<string, Spec>`, `staged: ReadonlyMap<string, string>`, `loadDomain: (name: string) => Promise<any>`.*

- Computes `closure` as `[]`.
- Computes `seen` as `new Set<string>()`.
- Computes `walk` as `(n: string) => { if (seen.has(n)) return; seen.add(n); const s = specsByName.get(n)…`.
- Calls `walk(name)`.
- Awaits `remembered(memory, entry(root, "simulate", `load ${name}`, { modules: closure.join(",")…`.

*Source: [pipeline.ts:875–891](../../../../packages/vibestack/src/pipeline.ts#L875-L891)*

### `cleanPriorProofToolDirs(root)`

*Takes `root: string`.*

- Calls `path.join(root, "gen", "proof")` (as `proofRoot`).
- Returns if `!fs.existsSync(proofRoot)`.
- **For const unit of fs.readdirSync(proofRoot, { withFileTypes: true }):**
  - If `!unit.isDirectory()` or `unit.name.startsWith(".")`, reads `continue;`.
  - Calls `path.join(proofRoot, unit.name)` (as `unitDir`).
  - **For const item of fs.readdirSync(unitDir, { withFileTypes: true }):**
    - If `item.isDirectory()`, calls `fs.rmSync(path.join(unitDir, item.name), { recursive: true, force: true })`.

*Source: [pipeline.ts:893–903](../../../../packages/vibestack/src/pipeline.ts#L893-L903)*

### `tsconfigMayIncludeGenProof(root)`

*Takes `root: string`; returns `boolean`.*

- Calls `path.join(root, "tsconfig.json")` (as `file`).
- Returns `false` if `!fs.existsSync(file)`.
- **Tries the following:**
  - Calls `fs.readFileSync(file, "utf8") .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\/…` (as `raw`).
  - Calls `JSON.parse(raw)` (as `parsed`).
  - Returns `false` if `Array.isArray(parsed.exclude)` and `parsed.exclude.some((e) => typeof e === "string" && /^(?:\.\/)?gen(?:\/proof)?(?:\/\*+|\/)?$/.test(e))`.
  - Returns `false` if `Array.isArray(parsed.files)` and `!Array.isArray(parsed.include)`.
  - Returns `true` if `!Array.isArray(parsed.include)`.
  - Returns the result of `parsed.include.some((p) => { if (typeof p !== "string") return true; const norm = p.rep…`.
  **On failure:**
    - Returns `true`.

*Source: [pipeline.ts:905–926](../../../../packages/vibestack/src/pipeline.ts#L905-L926)*

### `ownerForTargetLang(ownerCfg, targetLang)`

*Takes `ownerCfg: ResolvedOwnerConfig`, `targetLang: TargetLang`; returns `ResolvedOwnerConfig`.*

Returns `ownerCfg` if `targetLang` is `ownerCfg.lang`, computes `typesMode` as `targetLang === "vibelang" ? "vibelang" : targetLang === "ts" ? "tsc" : targetLang =…`, and returns `{ ...ownerCfg, lang: targetLang, stages: { ...ownerCfg.stages, types: typesMode }, }`.

*Source: [pipeline.ts:940–954](../../../../packages/vibestack/src/pipeline.ts#L940-L954)*

### `missingManifestFallback(root, dir, lang)`

*Takes `root: string`, `dir: string`, `lang: TargetLang`; returns `{ ok: boolean; summary: string; where: string; }`.*

- **If** `lang` is "vibelang" or `lang` is "ts":
  - Calls `["src", "test"].filter((d) => fs.existsSync(path.join(root, dir, d)))` (as `code`).
  - Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no t…`.
- Computes `manifestName` as `lang === "solana" ? "Anchor.toml" : lang === "rust" ? "Cargo.toml" : lang === "pyth…`.
- Computes `dirsToCheck` as `lang === "python" ? ["src", "tests", "test"] : lang === "solidity" ? ["src", "test"…`.
- Calls `dirsToCheck.filter((d) => fs.existsSync(path.join(root, dir, d)))` (as `code`).
- Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no $…`.

*Source: [pipeline.ts:956–981](../../../../packages/vibestack/src/pipeline.ts#L956-L981)*

### `startTypesAndProof(root, memory, config, dirs, ownerConfigs, specs, models, srcFiles, unproved, accept, proofSignal, proofTextsRead, observe?, filter?)`

*Takes `root: string`, `memory: Memory`, `config: ResolvedVibestackConfig`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `specs: Spec[]`, `models: Model[]`, `srcFiles: SrcFile[]`, `unproved: Record<string, Accepted | undefined>`, `accept: false | "frozen" | "reviews" | "unproved"`, `proofSignal: AbortSignal`, `proofTextsRead: ReadonlyMap<string, string>`, `observe: StartPhase`, `filter: { readonly runTypes: boolean; readonly runProof…`; returns `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`.*

- Computes `runTypes` as `filter?.runTypes ?? true`.
- Computes `runProof` as `filter?.runProof ?? true`.
- Computes `frozen` as `filter?.frozen ?? (accept === "frozen")`.
- If `runProof`, calls `cleanPriorProofToolDirs(root)`.
- Computes `anyTypes` as `runTypes && dirs.some((dir) => ownerConfigs.get(dir)!.stages.types !== "skip")`.
- Computes `typed` as `anyTypes ? observe?.("types") : undefined`.
- Computes `typechecks` as `!anyTypes ? [] : dirs.map(async (dir): Promise<OwnerTypecheckResult> => { const own…`.
- If `typed`, reads `void Promise.allSettled(typechecks).then(() => typed())`.
- Computes `rootTypesIdx` as `anyTypes ? dirs.indexOf("") : -1`.
- Computes `waitRootTypes` as `rootTypesIdx >= 0 && tsconfigMayIncludeGenProof(root) ? typechecks[rootTypesIdx] : …`.
- Computes `startProof` as `(): Promise<{ results: Result[]; ledger?: Record<string, Accepted> }> => { if (!run…`.
- Computes `proving` as `waitRootTypes ? waitRootTypes.then(startProof, startProof) : startProof()`.
- Returns `{ anyTypes, typechecks, proving }`.

*Source: [pipeline.ts:983–1051](../../../../packages/vibestack/src/pipeline.ts#L983-L1051)*

### `buildReplaySteps(model, tested, loadDomain, opaqueTraces?)`

*Takes `model: Model`, `tested: NonNullable<Simulation["tested"]>`, `loadDomain: (name: string) => Promise<any>`, `opaqueTraces: Simulation["opaqueTraces"]`; asynchronously returns `Promise<Step[][]>`.*

Awaits `loadDomain(model.name)` (as `domain`), computes `replayFrom` as `(traceEvents: readonly Record<string, unknown>[], tables?: Step["tables"]): Step[] …`, if `model.opaques.length` and `opaqueTraces?.length`, returns the result of `opaqueTraces.map(({ events, tables }) => replayFrom(events as Record<string, unknown>[]…`, and returns the result of `tested.traces.map((traceEvents) => replayFrom(traceEvents as Record<string, unknown>[]))`.

*Source: [pipeline.ts:1053–1077](../../../../packages/vibestack/src/pipeline.ts#L1053-L1077)*

### `runReplayBatchForLang(lang, reqs)`

*Takes `lang: TargetLang`, `reqs: readonly ReplayRequest[]`; asynchronously returns `Promise<StageOutcome[]>`.*

- Returns `[]` if `reqs` is empty.
- **If** `lang` is "rust":
  - Awaits `import("./targets/rust.ts")` (as `{ replayRustBatch }`).
  - Returns the result of `replayRustBatch(reqs)`.
- **If** `lang` is "python":
  - Awaits `import("./targets/python.ts")` (as `{ replayPythonBatch }`).
  - Returns the result of `replayPythonBatch(reqs)`.
- **If** `lang` is "solana":
  - Awaits `import("./targets/solana.ts")` (as `{ replaySolanaBatch }`).
  - Returns the result of `replaySolanaBatch(reqs)`.
- Awaits `loadTarget(lang)` (as `backend`).
- Returns `[]` if `!backend?.replay`.
- Runs `reqs.map((req) => backend.replay!(req))` concurrently.

*Source: [pipeline.ts:1079–1099](../../../../packages/vibestack/src/pipeline.ts#L1079-L1099)*

### `replayTargetGroup(root, ownerDirPrefix, ownerCfg, entries, loadDomain, memory, frozen)`

*Takes `root: string`, `ownerDirPrefix: string`, `ownerCfg: ResolvedOwnerConfig`, `entries: readonly TargetReplay[]`, `loadDomain: (name: string) => Promise<any>`, `memory: Memory`, `frozen: boolean`; asynchronously returns `Promise<Result[]>`.*

- Computes `replayLangs` as `[]`.
- **For const lang of ownerCfg.targets:**
  - If `lang` is "vibelang" or `lang` is "ts" or `lang` is "specs-only", reads `continue;`.
  - Awaits `loadTarget(lang)` (as `backend`).
  - If `backend?.replay`, calls `replayLangs.push(lang)`.
- Returns `[]` if `replayLangs.length` is missing or false or `entries.length` is missing or false.
- Computes `projected` as `replayLangs.some((lang) => lang !== "rust" && lang !== "python") ? await Promise.al…`.
- Calls `entries.flatMap(({ spec, model, quintTraces }) => quintTraces ? [{ spec, model, traces:…` (as `observations`).
- Runs `replayLangs.map(async (lang): Promise<Result[]> => { const …` concurrently (as `perLangResults`).
- Returns the result of `perLangResults.flat()`.

*Source: [pipeline.ts:1109–1160](../../../../packages/vibestack/src/pipeline.ts#L1109-L1160)*

### `isCargoOwner(ownerCfg)`

*Takes `ownerCfg: ResolvedOwnerConfig`; returns `boolean`.*

Returns `ownerCfg.targets.includes("rust") || ownerCfg.targets.includes("solana")`.

*Source: [pipeline.ts:1162–1164](../../../../packages/vibestack/src/pipeline.ts#L1162-L1164)*

### `runCustomShellCommand(command, cwd, mode)`

*Takes `command: string`, `cwd: string`, `mode: TestProfile`; asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

- Computes `shell` as `process.platform === "win32" ? "cmd" : "sh"`.
- Computes `flag` as `process.platform === "win32" ? "/c" : "-c"`.
- Computes `env` as `{ ...process.env, ...(mode === "nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}), }`.
- Awaits `exec(shell, [flag, command], cwd, env)` (as `res`).
- Calls ``${res.stdout}\n${res.stderr}`.trim()` (as `output`).
- Returns `{ ok: res.status === 0 && !res.stopped, output: res.stopped ? `${res.stopped}\n${output}`…`.

*Source: [pipeline.ts:1166–1183](../../../../packages/vibestack/src/pipeline.ts#L1166-L1183)*

### `resolveCustomTestCommand(_ownerDir, ownerCfg)`

*Takes `_ownerDir: string`, `ownerCfg: ResolvedOwnerConfig`; returns `string | undefined`.*

Returns `ownerCfg.testCommand` if `ownerCfg.testCommand`, then returns `undefined`.

*Source: [pipeline.ts:1185–1188](../../../../packages/vibestack/src/pipeline.ts#L1185-L1188)*

### `withNightlyEnv(mode, fn)`

*Takes `mode: TestProfile`, `fn: () => Promise<T>`; asynchronously returns `Promise<T>`.*

- If `mode` is not "nightly", returns the result of `fn()`.
- Computes `previous` as `process.env.VIBESTACK_NIGHTLY`.
- Updates `process.env.VIBESTACK_NIGHTLY = "1"`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `fn()`.
  **Always afterwards:**
    - **If** `previous` is missing:
      - Reads `delete process.env.VIBESTACK_NIGHTLY`.
    - **Otherwise:**
      - Updates `process.env.VIBESTACK_NIGHTLY = previous`.

*Source: [pipeline.ts:1190–1200](../../../../packages/vibestack/src/pipeline.ts#L1190-L1200)*

### `runOwnerVerifyStages(root, dirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraFiles, mode, frozen, srcFiles?)`

*Takes `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `specs: Spec[]`, `modelsMap: ReadonlyMap<string, Model>`, `memory: Memory`, `within: (dir: string, r: Result) => Result`, `report: (r: Result) => void`, `manifestExtraFiles: Set<string>`, `mode: TestProfile`, `frozen: boolean`, `srcFiles: readonly SrcFile[]`; asynchronously returns `Promise<boolean>`.*

- Awaits `withNightlyEnv(mode, () => allDone(dirs.map(async (dir) => { const ownerCfg = ownerConf…` (as `perDir`).
- Computes `cacheSafe` as `true`.
- **For const item of perDir:**
  - If `item.cacheSafe` is missing or false, updates `cacheSafe = false`.
  - **For const f of item.extraFiles:**
    - Calls `manifestExtraFiles.add(f)`.
  - **For const r of item.emitted:**
    - Calls `report(r)`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1202–1313](../../../../packages/vibestack/src/pipeline.ts#L1202-L1313)*

### `runOwnerTestsStages(ctx)`

*Takes `ctx: { root: string; config: ResolvedVibestackConfig…`; asynchronously returns `Promise<boolean>`.*

- Computes `{ root, config, dirs, ownerConfigs, spe…` as `ctx`.
- **If** `!dirs.some((dir) => ownerConfigs.get(dir)!.stages.tests !== "skip")`:
  - Calls `skip("tests", "disabled by vibestack config")`.
  - Returns `true`.
- Calls `observe?.("tests")` (as `tested`).
- Computes `cacheSafe` as `true`.
- Computes `runsVitest` as `(dir: string) => { const cfg = ownerConfigs.get(dir); return dirs.includes(dir) && …`.
- Calls `Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, dirs.length * activePeer…` (as `maxWorkers`).
- Calls `Math.min(os.totalmem(), process.constrainedMemory() || Number.POSITIVE_INFINITY)` (as `usable`).
- Calls `Math.max(1, Math.floor(usable / TEST_PACKAGE_BYTES))` (as `packagesAtOnce`).
- **Runs with guaranteed cleanup:**
  - Awaits `withSpecDir(config.spec.dir, () => pool(dirs, async (dir): Promise<Reported<"tests" | "…` (as `allTestRows`).
  - **For let i = 0; i < dirs.length; i++:**
    - **For const r of allTestRows[i]:**
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns `cacheSafe`.
  **Always afterwards:** calls `tested?.()`.

*Source: [pipeline.ts:1315–1419](../../../../packages/vibestack/src/pipeline.ts#L1315-L1419)*

### `reportTypecheckResults(root, dirs, ownerConfigs, typechecks, within, report, manifestExtraFiles)`

*Takes `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `typechecks: readonly Promise<OwnerTypecheckResult>[]`, `within: (dir: string, r: Result) => Result`, `report: (r: Result) => void`, `manifestExtraFiles: Set<string>`; asynchronously returns `Promise<boolean>`.*

- Computes `cacheSafe` as `true`.
- Runs `typechecks` concurrently and collects every outcome (as `typesResults`).
- **For const [i, dir] of dirs.entries():**
  - Calls `ownerConfigs.get(dir)` (as `ownerCfg`).
  - Computes `res` as `typesResults[i]`.
  - Computes `types` as `(ok: boolean, summary: string, detail = "", where = "src/ and test/") => report(wit…`.
  - **If** `res.status` is "rejected":
    - Throws `res.reason` if `res.reason instanceof InstallationChanged`.
    - Calls `targetLabelOf(ownerCfg.lang, ownerCfg.stages.types)` (as `compilerLabel`).
    - Calls `types(false, `the ${compilerLabel} compiler could not run`, indent(String(res.reason)))`.
  - **Otherwise:**
    - **If** `res.value.skipped` is missing or false:
      - **For const entryItem of res.value.entries:**
        - **If** `entryItem.outcome`:
          - Computes `outcome` as `entryItem.outcome`.
          - If `outcome.cacheable` is missing or false, updates `cacheSafe = false`.
          - **For const f of outcome.extraFiles ?? []:**
            - Calls `manifestExtraFiles.add(f)`.
          - Calls `types(outcome.ok, outcome.summary, indent((outcome.detail ?? "").trim()), outcome.where…`.
        - **Otherwise:**
          - **If** `entryItem.primary`:
            - Calls `missingManifestFallback(root, dir, entryItem.lang)` (as `fb`).
            - Calls `types(fb.ok, fb.summary, "", fb.where)`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1421–1455](../../../../packages/vibestack/src/pipeline.ts#L1421-L1455)*

### `createExploreScheduler(root, dirs, ownerConfigs, memory, mode, running, exploreSignal, observe?)`

*Takes `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `memory: Memory`, `mode: TestProfile`, `running: Promise<unknown>[]`, `exploreSignal: AbortSignal`, `observe: StartPhase`; returns `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`.*

- Computes `exploreRemembered` as `new Map<string, number>()`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")` (as `anyExplore`).
- Computes `explored` as `!anyExplore ? undefined : observe?.("explore")`.
- Computes `launchFor` as `(dir: string): Promise<Reported<"explore" | "skipped">[]> => { const ownerCfg = own…`.
- Calls `dirs.map((dir) => { const ownerCfg = ownerConfigs.get(dir)!; if (ownerCfg.stages.explor…` (as `immediate`).
- Computes `finish` as `(): Promise<Reported<"explore" | "skipped">[][]> | undefined => { if (!anyExplore) …`.
- Returns `{ exploreRemembered, finish }`.

*Source: [pipeline.ts:1457–1499](../../../../packages/vibestack/src/pipeline.ts#L1457-L1499)*

### `resolveCheckFilter(only, config, owners)`

*Takes `only: readonly string[] | undefined`, `config: ResolvedVibestackConfig`, `owners: ReadonlyMap<string, ResolvedOwnerConfig>`; returns `ResolvedCheckFilter | { readonly error: Result; }`.*

- Returns `{}` if `!only?.length`.
- Computes `selectedStages` as `new Set<CheckStage>()`.
- Computes `selectedDirs` as `new Set<string>()`.
- Computes `byArea` as `new Map<string, string>()`.
- Computes `validOwnerLabels` as `new Set<string>()`.
- **For const [area, cfg] of Object.entries(config.spec.ownerConfigs):**
  - Computes `prefix` as `cfg.dir ? `${cfg.dir}/` : ""`.
  - **If** `owners` already contains `prefix`:
    - Saves `area` in `byArea`.
    - Calls `validOwnerLabels.add(area)`.
    - If `cfg.dir`, calls `validOwnerLabels.add(cfg.dir)`.
- Computes `byBasename` as `new Map<string, string[]>()`.
- **For const dir of owners.keys():**
  - **If** `dir` is missing or false:
    - Calls `validOwnerLabels.add("root")`.
    - Reads `continue;`.
  - Calls `dir.slice(0, -1)` (as `trimmed`).
  - Calls `validOwnerLabels.add(trimmed)`.
  - Calls `path.posix.basename(trimmed)` (as `base`).
  - Computes `list` as `byBasename.get(base) ?? []`.
  - Calls `list.push(dir)`.
  - Saves `base` in `byBasename`.
- Computes `matchOwner` as `(token: string): string | undefined => { if (token === "root" || token === ".") ret…`.
- Computes `unknownError` as `(tok: string): { readonly error: Result } => ({ error: { ok: false, stage: "model",…`.
- **For const raw of only:**
  - Calls `raw.trim()` (as `tok`).
  - If `tok` is missing or false, returns the result of `unknownError(raw)`.
  - **If** `tok.startsWith("stage:")`:
    - Calls `tok.slice("stage:".length)` (as `stageName`).
    - If `CHECK_STAGE_SET` does not contain `stageName`, returns the result of `unknownError(tok)`.
    - Calls `selectedStages.add(stageName as CheckStage)`.
  - **Otherwise:**
    - **If** `tok.startsWith("owner:")`:
      - Calls `matchOwner(tok.slice("owner:".length))` (as `ownerHit`).
      - If `ownerHit` is missing, returns the result of `unknownError(tok)`.
      - Calls `selectedDirs.add(ownerHit)`.
    - **Otherwise:**
      - **If** `CHECK_STAGE_SET` already contains `tok`:
        - Calls `selectedStages.add(tok as CheckStage)`.
      - **Otherwise:**
        - Calls `matchOwner(tok)` (as `ownerHit`).
        - If `ownerHit` is missing, returns the result of `unknownError(tok)`.
        - Calls `selectedDirs.add(ownerHit)`.
- Computes `active` as `selectedDirs.size ? selectedDirs : owners.keys()`.
- Returns `{ error: { ok: false, stage: "proof", summary: "no verifier selected for --only verify", …` if `selectedStages` already contains `"verify"` and `[...active].every((dir) => owners.get(dir)!.stages.verify === "none")`.
- Returns `{ ...(selectedStages.size ? { selectedStages } : {}), ...(selectedDirs.size ? { selectedD…`.

*Source: [pipeline.ts:1506–1583](../../../../packages/vibestack/src/pipeline.ts#L1506-L1583)*

### `stageNeedsFor(selectedStages?)`

*Takes `selectedStages: ReadonlySet<CheckStage>`; returns `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`.*

- Computes `needAlways` as `!selectedStages || selectedStages.has("always")`.
- Computes `needSometimes` as `!selectedStages || selectedStages.has("sometimes")`.
- Computes `needReplay` as `!selectedStages || selectedStages.has("replay")`.
- Computes `needTraces` as `!selectedStages || selectedStages.has("traces")`.
- Returns `{ needAlways, needSometimes, needReplay, needTraces, needSim: needAlways || needSometimes…`.

*Source: [pipeline.ts:1585–1603](../../../../packages/vibestack/src/pipeline.ts#L1585-L1603)*

### `runTracesStage(ctx)`

*Takes `ctx: { root: string; dirs: string[]; scripts: Map<st…`; asynchronously returns `Promise<boolean>`.*

- Computes `{ root, dirs, scripts, ownerConfigs, ma…` as `ctx`.
- Computes `cacheSafe` as `true`.
- Calls `observe?.("traces")` (as `traced`).
- **Runs with guaranteed cleanup:**
  - Reads `domainsLoaded ?? loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines…`.
  - Computes `tracesRemembered` as `new Map<string, number>()`.
  - Awaits `allDone(dirs.map(async (dir) => { const ownerCfg = ownerConfigs.get(dir)!; const backen…` (as `allTraceRows`).
  - **For let i = 0; i < dirs.length; i++:**
    - Computes `driverRows` as `allTraceRows[i].filter(([ok, , , , where]) => ok && (!!where?.startsWith("test/driv…`.
    - If `driverRows` exceeds `(tracesRemembered.get(dirs[i]) ?? 0)`, updates `cacheSafe = false`.
    - **For const r of allTraceRows[i]:**
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns `cacheSafe`.
  **Always afterwards:** calls `traced?.()`.

*Source: [pipeline.ts:1605–1655](../../../../packages/vibestack/src/pipeline.ts#L1605-L1655)*

### `settleSimulationsAndReplay(ctx)`

*Takes `ctx: { root: string; frozen: boolean; activeDirs: re…`.*

- Computes `{ root, activeDirs, ownerConfigs, simul…` as `ctx`.
- Calls `loadConfig(root)` (as `config`).
- Computes `replayByOwner` as `new Map<string, TargetReplay[]>()`.
- **For const { spec, model, simulated } of simulations:**
  - Computes `{ said, tested, opaqueTraces, quintTrac…` as `simulated`.
  - If `tested`, saves `model.name` in `machines`.
  - Computes `visibleSaid` as `selectedStages ? said.filter((r) => selectedStages.has(r.stage as CheckStage) || (!…`.
  - Calls `visibleSaid.forEach(report)`.
  - **If** `selectedStages` is missing or false:
    - Computes `ran` as `new Set(said.map((r) => r.stage))`.
    - Calls `(["sometimes", "replay"] as const).filter((s) => !ran.has(s) && (s !== "sometimes" || m…` (as `notRun`).
    - If `notRun.length` and `said.some((r) => !r.ok)`, calls `skip(`${notRun.join(" and ")} of ${spec.file}`, "simulation stopped at the failure abov…`.
  - If `needReplay` is missing or false or `!said.every((r) => r.ok)`, reads `continue;`.
  - Computes `nativeDirs` as `ctx.replayOwners.get(spec.name) ?? []`.
  - **If** `nativeDirs.length` and `!quintTraces?.length`:
    - Calls `report({ ok: false, stage: "replay", summary: `${spec.file}: missing Quint observations…`.
    - Reads `continue;`.
  - Calls `ownerFrom(root, spec.file, config.spec)` (as `owned`).
  - Computes `primary` as `owned ? `${owned}/` : ""`.
  - Computes `replayDirs` as `new Set(nativeDirs)`.
  - If `tested` and `activeDirs.includes(primary)`, calls `replayDirs.add(primary)`.
  - **For const dir of replayDirs:**
    - Computes `list` as `replayByOwner.get(dir) ?? []`.
    - Calls `list.push({ spec, model, ...(dir === primary ? { tested, opaqueTraces } : {}), quintTra…`.
    - Saves `dir` in `replayByOwner`.
- **If** `replayByOwner.size` exceeds `0`:
  - Calls `[...replayByOwner.entries()].map(([ownerDirPrefix, entries]) => { const task = (async (…` (as `replayTasks`).
  - Awaits `allDone(replayTasks)` (as `allReplays`).
  - **For const replayResults of allReplays:**
    - Calls `replayResults.forEach(report)`.

*Source: [pipeline.ts:1657–1723](../../../../packages/vibestack/src/pipeline.ts#L1657-L1723)*

### `finishExploreStage(dirs, explorePromise, exploreRemembered, within, toResult, report, skip)`

*Takes `dirs: readonly string[]`, `explorePromise: Promise<Reported[][]> | undefined`, `exploreRemembered: ReadonlyMap<string, number>`, `within: (dir: string, r: Result) => Result`, `toResult: (r: Reported) => Result`, `report: (r: Result) => void`, `skip: (stages: string, why: string) => void`; asynchronously returns `Promise<boolean>`.*

- **If** `explorePromise` is missing or false:
  - Calls `skip("explore", "disabled by vibestack config")`.
  - Returns `true`.
- Computes `cacheSafe` as `true`.
- Computes `allExploreRows` as `explorePromise`.
- **For let i = 0; i < dirs.length; i++:**
  - Computes `exploredPages` as `allExploreRows[i].filter(([ok, stage]) => ok && stage === "explore").length`.
  - If `exploredPages` exceeds `(exploreRemembered.get(dirs[i]) ?? 0)`, updates `cacheSafe = false`.
  - **For const r of allExploreRows[i]:**
    - Calls `report(within(dirs[i], toResult(r)))`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1725–1746](../../../../packages/vibestack/src/pipeline.ts#L1725-L1746)*

### `namedStages(entries)`

*Takes `entries: readonly (readonly [boolean, string])[]`; returns `string[]`.*

Returns the result of `entries.filter(([need]) => need).map(([, name]) => name)`.

*Source: [pipeline.ts:1748–1749](../../../../packages/vibestack/src/pipeline.ts#L1748-L1749)*

### `joinStages(names)`

*Takes `names: readonly string[]`; returns `string`.*

Returns `names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[name…`.

*Source: [pipeline.ts:1750–1751](../../../../packages/vibestack/src/pipeline.ts#L1750-L1751)*

### `checkPrototype(root, dirs, specs, report)`

*Takes `root: string`, `dirs: string[] | undefined`, `specs: Spec[]`, `report: (r: Result) => void`; returns `Citation[]`.*

- Calls `notesRow(root)` — A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read. (as `waiting`).
- If `waiting`, calls `report(waiting)`.
- Computes `bindings` as `[]`.
- Returns `bindings` if `dirs` is missing or false.
- **Tries the following:**
  - Calls `readStoryMarkup(root, dirs)` (as `markup`).
  - Returns `bindings` if `markup.bindings.length` is missing or false and `markup.errors.length` is missing or false.
  - Calls `attachCitationsToStories(extractStoriesFromSpecs(root, specs), citations(root, dirs), d…` (as `stories`).
  - Calls `storyLinkProblems(root, stories, markup)` (as `problems`).
  - **For const story of stories:**
    - **For const mark of story.bindings:**
      - Computes `at` as `mark.file + ":" + mark.line`.
      - Calls `bindings.push({ spec: story.spec, heading: story.title, at })`.
      - Calls `story.rules.find((r) => mark.quint && r.defs.includes(mark.quint))` (as `rule`).
      - If `rule`, calls `bindings.push({ spec: story.spec, heading: rule.key, at })`.
  - Calls `report({ stage: "prototype", ok: !problems.length, summary: problems.length ? problems.…`.
  **If `error (error)` occurs:**
    - Calls `report({ stage: "prototype", ok: false, summary: "cannot read story links", detail: Str…`.
- Returns `bindings`.

*Source: [pipeline.ts:1753–1778](../../../../packages/vibestack/src/pipeline.ts#L1753-L1778)*

### `checkLocked(root, accept, loaded, log, mode, wrote, confirmReported, observe?, options?)`

*Takes `root: string`, `accept: false | "frozen" | "reviews" | "unproved"`, `loaded: string`, `log: (result: Result) => void`, `mode: TestProfile`, `wrote: Map<string, string>`, `confirmReported: () => void`, `observe: StartPhase`, `options: CheckOptions`; asynchronously returns `Promise<CheckManifestMeta | undefined>`.*

- Computes `skipTests` as `options?.skipTests === true`.
- Calls `observe?.("generation")` (as `generated`).
- Calls `profile(mode)` (as `{ seed }`).
- Computes `allOk` as `true`.
- Computes `report` as `(r: Result) => { allOk &&= r.ok; log(r); }`.
- Computes `skip` as `(stages: string, why: string) => report({ ok: true, stage: "skipped", summary: `${s…`.
- Calls `loadConfig(root)` (as `config`).
- Computes `memory` as `{ root, fresh: mode === "nightly", used: new Set() }`.
- Calls `Boolean(options?.only?.length)` (as `hasOnly`).
- Computes `recordable` as `accept === "reviews" || !config.signOff`.
- Computes `frozen` as `accept === "frozen"`.
- Computes `partial` as `hasOnly || skipTests`.
- Computes `records` as `!partial && recordable && !frozen`.
- Computes `guards` as `!partial && (records || accept === "unproved")`.
- Computes `specs` as `undefined`.
- Computes `srcFiles` as `undefined`.
- Computes `proofTextsRead` as `new Map<string, string>()`.
- Computes `guardSnap` as `undefined`.
- Computes `lock` as `undefined`.
- Computes `scripts` as `undefined`.
- Computes `dirs` as `undefined`.
- **Tries the following:**
  - Updates `dirs = codeDirs(root)`.
  - Updates `srcFiles = readSrc(root)`.
  - **For const file of proofFiles(root):**
    - Saves `file` in `proofTextsRead`.
  - Updates `specs = readSpecs(root)`.
  - Updates `lock = readReviewLock(root)`.
  - Updates `scripts = new Map(dirs.map((dir) => [dir, packageScripts(path.join(ro…`.
  - If `guards`, updates `guardSnap = takeGuardSnapshot(root, config, dirs, proofTextsRead, specs…`.
  **If `error (e)` occurs:**
    - Calls `generated?.()`.
    - Calls `report({ ok: false, stage: "model", summary: (e as Error).message, detail: "" })`.
    - Returns.
- Calls `ownerConfigsFor(root, dirs)` (as `ownerConfigs`).
- Calls `resolveCheckFilter(options?.only, config, ownerConfigs)` (as `resolvedFilter`).
- **If** `"error" in resolvedFilter`:
  - Calls `generated?.()`.
  - Calls `report(resolvedFilter.error)`.
  - Returns.
- Computes `{ selectedStages, selectedDirs }` as `resolvedFilter`.
- Calls `Boolean(selectedStages || selectedDirs)` (as `isFiltered`).
- Computes `activeDirs` as `selectedDirs ? dirs.filter((d) => selectedDirs.has(d)) : dirs`.
- Calls `nativeReplayOwners(root, specs, new Map(activeDirs.map((dir) => [dir, ownerConfigs.get(…` (as `replayOwners`).
- Computes `isActiveSpec` as `(spec: Spec): boolean => { if (!selectedDirs) return true; const owned = ownerFrom(…`.
- Calls `stageNeedsFor(selectedStages)` (as `{ needReplay, needTraces, needSim, need…`).
- Awaits `ensureTargetsLoaded(activeTargetLangs(ownerConfigs.values()))`.
- Computes `valid` as `[]`.
- Computes `models` as `[]`.
- Computes `machines` as `new Map<string, Machine>()`.
- Computes `simulations` as `[]`.
- Computes `proofWork` as `new AbortController()`.
- Computes `simulatedAll` as `undefined`.
- Computes `lastSimulation` as `undefined`.
- Computes `simulationSettled` as `observe && (() => { lastSimulation = performance.now(); })`.
- Computes `staged` as `new Map<string, string>()`.
- Computes `heldMap` as `new Map<string, Held>()`.
- Computes `failedSpecs` as `[]`.
- Computes `specsByName` as `new Map(specs.map((s) => [s.name, s]))`.
- Calls `createDomainLoader(root, loaded, specsByName, staged)` (as `loadDomain`).
- Calls `path.join(root, SIMULATIONS)` (as `tracesDir`).
- If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
- **Tries the following:**
  - **For const { spec, model, held, error } of generating(memory, specs, root, staged):**
    - Computes `err` as `error`.
    - **If** `model` and `err` is missing or false and `!canSimulate(model)` and `model.ts.includes("export const ")`:
      - Tries to await `verifyDefinitionsLoad(memory, root, spec.name, specsByName, staged, loadDomain)`; if that fails, updates `err = e`.
    - **If** `model` is missing or false or `err`:
      - Throws `err` if `err instanceof InstallationChanged`.
      - Calls `failedSpecs.push(spec.name)`.
      - Updates `Removes `path.join(root, "gen", `${spec.name}.ts`)` from `staged``.
      - Calls `report({ ok: false, stage: "model", summary: `${spec.file} is not a valid model`, detai…`.
      - If `needSim` and `isActiveSpec(spec)`, calls `skip(`always, sometimes and replay of ${spec.file}`, "it is not a valid model")`.
      - Reads `continue;`.
    - Calls `valid.push(spec)`.
    - If `held`, saves `spec.name` in `heldMap`.
    - If `model.kind` is missing or false, calls `models.push(model)`.
    - Calls `report({ ok: true, stage: "model", summary: `${spec.file}: ${modelled(spec, model)}`, d…`.
    - If `needSim` is missing or false or `!canSimulate(model)` or `!isActiveSpec(spec)` and `!(needReplay && replayOwners.has(spec.name))`, reads `continue;`.
    - If `observe` and `simulations.length` is missing or false, updates `simulatedAll = observe("simulation")`.
    - Calls `simulation(memory, spec, specs, model, () => loadDomain(spec.name), seed, replayOwners.…` (as `simulated`).
    - **If** `simulationSettled`:
      - Reads `void simulated.then(simulationSettled, simulationSettled)`.
    - **Otherwise:**
      - Calls `simulated.catch(() => {})`.
    - Calls `simulations.push({ spec, model, simulated })`.
  **If `error (e)` occurs:**
    - Runs `simulations.map((s) => s.simulated)` concurrently and collects every outcome.
    - Throws `e`.
- Calls `publishGen(root, staged, false)`.
- **For const name of failedSpecs:**
  - Calls `keepLast(root, name)`.
- Computes `modelsMap` as `new Map(models.map((m) => [m.name, m]))`.
- Calls `mirrorGen(root, specs, undefined, staged, modelsMap)`.
- Awaits `emitTargetOwners(root, specs, modelsMap, undefined, heldMap)`.
- Calls `generated?.()`.
- Computes `within` as `(dir: string, r: Result): Result => (dir ? { ...r, summary: `${dir.slice(0, -1)}: $…`.
- Computes `result` as `([ok, stage, summary, detail = "", where]: Reported): Result => ({ ok, stage, summa…`.
- Computes `restates` as `"a stage above failed, and their failures would only restate it"`.
- Computes `ledger` as `undefined`.
- Computes `fullRun` as `false`.
- Computes `manifestSafe` as `true`.
- Computes `manifestExtraFiles` as `new Set<string>()`.
- Computes `collectedCitations` as `[]`.
- Computes `citationDirs` as `0`.
- Computes `activeValid` as `selectedDirs ? valid.filter(isActiveSpec) : valid`.
- Computes `activeModels` as `selectedDirs ? models.filter((m) => { const spec = specsByName.get(m.name); return …`.
- Computes `activeSrcFiles` as `selectedDirs ? srcFiles.filter((u) => selectedDirs.has(codeDirOf(u.file, dirs))) : …`.
- Computes `exploreWork` as `new AbortController()`.
- Calls `simulations.map((s) => s.simulated)` (as `running`).
- **If** `simulatedAll`:
  - Computes `end` as `simulatedAll`.
  - Reads `void Promise.allSettled(running).then(() => end(lastSimulation))`.
- Computes `threw` as `false`.
- **Tries the following:**
  - Computes `started` as `allOk && (needTypes || needProof) ? startTypesAndProof( root, memory, config, activ…`.
  - **If** `started`:
    - **For const p of [...started.typechecks, started.proving]:**
      - Calls `running.push(p.catch(() => {}))`.
  - Awaits `settleSimulationsAndReplay({ root, frozen, activeDirs, ownerConfigs, simulations, repla…`.
  - **If** `allOk` is missing or false:
    - Computes `hasActiveVerify` as `Boolean(selectedStages?.has("verify")) || activeDirs.some((dir) => ownerConfigs.get…`.
    - Calls `namedStages([[needTypes, "types"], [needProof, "proof"], [needVerify && hasActiveVerify…` (as `skippedNames`).
    - If `skippedNames.length`, calls `skip(joinStages(skippedNames), restates)`.
  - **Otherwise:**
    - **If** `needTypes`:
      - **If** `!started?.anyTypes`:
        - Calls `skip("types", "disabled by vibestack config")`.
      - **Otherwise:**
        - If `!await reportTypecheckResults(root, activeDirs, ownerConfigs, started.typechecks, within, report, manifestExtraFiles)`, updates `manifestSafe = false`.
    - Computes `domainsLoaded` as `undefined`.
    - **If** `needTraces` and `allOk`:
      - Updates `domainsLoaded = loadConformanceDomains(root, activeDirs, scripts, ownerConf…`.
      - Calls `running.push(domainsLoaded.catch(() => {}))`.
    - **If** `needProof` and `started`:
      - Computes `proofs` as `started.proving`.
      - Calls `proofs.results.forEach(report)`.
      - Updates `ledger = proofs.ledger`.
    - If `needVerify` and `allOk` and `!await runOwnerVerifyStages(root, activeDirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraF…`, updates `manifestSafe = false`.
    - **If** `needTests` or `needTraces` or `needExplore`:
      - **If** `allOk` is missing or false:
        - Calls `skip(joinStages(namedStages([[needTests, "tests"], [needTraces, "traces"], [needExplore…`.
      - **Otherwise:**
        - Computes `exploreScheduler` as `needExplore ? createExploreScheduler(root, activeDirs, ownerConfigs, memory, mode, …`.
        - Computes `testsPromise` as `needTests ? runOwnerTestsStages({ root, config, dirs: activeDirs, ownerConfigs, spe…`.
        - Calls `running.push(testsPromise.catch(() => {}))`.
        - Computes `tracesPromise` as `needTraces ? runTracesStage({ root, dirs: activeDirs, scripts, ownerConfigs, machin…`.
        - Calls `running.push(tracesPromise.catch(() => {}))`.
        - If `!await testsPromise`, updates `manifestSafe = false`.
        - Calls `exploreScheduler?.finish()` (as `explorePromise`).
        - If `!await tracesPromise`, updates `manifestSafe = false`.
        - If `needExplore` and `!await finishExploreStage(activeDirs, explorePromise, exploreScheduler!.exploreRemembered, within, result, report, skip)`, updates `manifestSafe = false`.
        - **If** `isFiltered` is missing or false:
          - Updates `fullRun = !skipTests`.
          - If `fullRun` and `memory.wrote` or `memory.fresh`, calls `collectGarbage(memory)`.
  **If `error (error)` occurs:**
    - Updates `threw = true`.
    - Throws `error`.
  **Always afterwards:**
    - If `threw`, calls `proofWork.abort()`.
    - Calls `exploreWork.abort()`.
    - Runs `running` concurrently and collects every outcome.
    - If `fullRun` is missing or false and `isFiltered` is missing or false and `memory.wrote`, calls `collectGarbage(memory, true)`.
- Calls `confirmReported()`.
- Calls `certifyInstallation()`.
- Computes `prototypeDirs` as `!selectedStages || selectedStages.has("prototype") ? discoverCodeDirs(root) : undef…`.
- Calls `checkPrototype(root, prototypeDirs, specs, report)` (as `bindings`).
- If `needReview`, calls `reconcileReviewStage({ root, specs, valid: activeValid, srcFiles: activeSrcFiles, dirs:…`.
- **If** `selectedStages`:
  - Calls `CHECK_STAGES.filter((s) => s !== "model" && !selectedStages.has(s))` (as `omitted`).
  - If `omitted.length`, calls `skip(omitted.join(", "), "filtered by --only")`.
- Returns `allOk && fullRun && manifestSafe && !isFiltered ? buildCheckManifestMeta(root, dirs, scri…`.

*Source: [pipeline.ts:1780–2047](../../../../packages/vibestack/src/pipeline.ts#L1780-L2047)*

### `loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines, loadDomain)`

*Takes `root: string`, `dirs: string[]`, `scripts: Map<string, Record<string, string>>`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `machines: Map<string, Machine>`, `loadDomain: (name: string) => Promise<Machine["domain"]>`.*

- Computes `domainsNeeded` as `new Set<string>()`.
- **For const dir of dirs:**
  - Calls `path.join(root, dir, TRACES)` (as `dirTraces`).
  - **If** `fs.existsSync(dirTraces)`:
    - **For const file of fs.readdirSync(dirTraces):**
      - If `file.endsWith(".jsonl")`, calls `domainsNeeded.add(file.split(".")[0])`.
  - **For const entryItem of resolveExternalDrivers(ownerConfigs.get(dir)?.dri…:**
    - Calls `domainsNeeded.add(entryItem.specName)`.
- Returns if `domainsNeeded.size` is missing or false.
- Awaits `allDone([...domainsNeeded].map(async (name) => { const machine = machines.get(name); if…`.

*Source: [pipeline.ts:2049–2072](../../../../packages/vibestack/src/pipeline.ts#L2049-L2072)*

### `buildCheckManifestMeta(root, dirs, scripts, ownerConfigs, config, manifestExtraFiles, prototypeDirs)`

*Takes `root: string`, `dirs: string[]`, `scripts: Map<string, Record<string, string>>`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `config: ReturnType<typeof loadConfig>`, `manifestExtraFiles: Set<string>`, `prototypeDirs: readonly string[]`; returns `CheckManifestMeta | undefined`.*

- **For const dir of dirs:**
  - Calls `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scripts.get(dir))` (as `ext`).
  - Returns `undefined` if `ext.some((d) => !d.config || !d.config.cache)`.
- Calls `fs.realpathSync(root)` (as `realRoot`).
- Calls `prototypeDirs.filter((dir) => !dirs.includes(dir)).map((dir) => path.resolve(realRoot, …` (as `workspaceDepDirs`).
- **For const dir of dirs:**
  - Calls `workspacePackages(path.join(root, dir), (directory) => { if (fs.realpathSync(directory)…`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")` (as `includeExplore`).
- Computes `other` as `includeExplore ? otherToolBuild() : undefined`.
- **If** `other`:
  - **For const file of other.scripts:**
    - Calls `manifestExtraFiles.add(file)`.
- Returns `{ dirs, specConfig: config.spec, workspaceDepDirs, extraObservedFiles: [...manifestExtraF…`.

*Source: [pipeline.ts:2074–2098](../../../../packages/vibestack/src/pipeline.ts#L2074-L2098)*

### `reconcileReviewStage(ctx)`

*Takes `ctx: { root: string; specs: Spec[]; valid: Spec[]; s…`.*

- Computes `{ root, specs, valid, srcFiles, dirs, l…` as `ctx`.
- Computes `{ allOk }` as `ctx`.
- Calls `observe?.("review")` (as `reviewed`).
- Computes `locks` as `new Map(specs.map((spec) => [spec.file, lock.specs[spec.file] ?? {}]))`.
- Calls `citationLookup(root, citationDirs === dirs.length ? collectedCitations : undefined, ctx…` (as `citedAt`).
- Calls `valid.filter((spec) => !isStd(spec.file)).map((spec) => ({ spec, todo: pending(root, sp…` (as `todos`).
- Calls `pendingContracts(root, srcFiles, lock)` (as `contractsToDo`).
- Calls `pendingSpecs(root, specs, lock)` (as `removedSpecs`).
- Computes `review` as `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Computes `recorded` as `(detail: string) => (accept === "reviews" ? "" : detail)`.
- Computes `moves` as `todos.some(({ todo }) => todo.length) || contractsToDo.length > 0 || removedSpecs.l…`.
- Calls `nextStepLabelsFor(root, loadConfig(root))` (as `{ checkCmd, acceptCmd }`).
- **If** `guardSnap` and `accept` or `moves`:
  - Tries to if `sourcesChanged(root, guardSnap, srcFiles)`, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, ` Run \`${checkCmd}\` again o…`; if that fails, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, indent((e as Error).message))`.
- Calls `todos.every(({ todo }) => !todo.some((t) => t.status === "story has no rules" || t.stat…` (as `formal`).
- Computes `record` as `records && allOk && formal`.
- Computes `recordExceptions` as `accept === "unproved" && allOk`.
- **If** `record`:
  - Calls `reviewedLock(root, specs, srcFiles, { ...lock, unproved: ledger ?? lock.unproved })` (as `nextLock`).
  - **If** `changesLedger(root, nextLock)`:
    - Calls `writeReviewLock(root, nextLock)`.
    - Saves `ledgerFile(root)` in `wrote`.
- **If** `ledger` and `record` or `recordExceptions`:
  - If `recordExceptions` and `record` is missing or false, calls `writeLedger(root, ledger, lock)`.
  - Computes `entries` as `(l: Record<string, Accepted | undefined>) => Object.entries(l).flatMap(([unit, a]) …`.
  - Computes `[before, after]` as `[entries(lock.unproved), entries(ledger)]`.
  - Calls `after.filter((x) => !before.includes(x))` (as `added`).
  - Calls `before.filter((x) => !after.includes(x))` (as `removed`).
  - Computes `line` as `(sign: string) => (x: string) => ` ${sign} ${x.replace(/ \[[^\]]*\]$/, "")}``.
  - If `recordExceptions` or `removed.length`, calls `report({ ok: true, stage: "proof", summary: `${path.relative(root, ledgerFile(root))}: …`.
- Calls `path.relative(root, ledgerFile(root))` (as `ledgerPath`).
- Computes `why` as `ctx.partial ? `a partial check cannot record reviews. Run the full \`${checkCmd}\``…`.
- **If** `ledger` and `record` is missing or false and `accept` is not "unproved":
  - **For const [unit, was] of Object.entries(lock.unproved):**
    - Computes `stillUnproved` as `new Set(ledger[unit]?.unproved)`.
    - Calls `was.unproved.filter((x) => !stillUnproved.has(x))` (as `obsolete`).
    - If `obsolete.length`, calls `review(false, `${ledgerPath}: ${obsolete.length} obsolete simulated-only proof exceptio…`.
- Computes `items` as `(todo: Pending[], heading: string, show = showPending) => { const shown = moved(tod…`.
- **For const { spec, todo } of todos:**
  - **If** `record` and `todo.length`:
    - Calls `review(true, `${spec.file}: recorded as reconciled: ${todo.map(pendingKey).join("; ")}`…`.
  - **Otherwise:**
    - Calls `review(!todo.length, todo.length ? `${spec.file}: ${todo.length} item(s) to reconcile, …`.
- Computes `removedList` as `(show: (p: Pending) => string) => removedSpecs.map((p) => " " + show(p)).join("\n")`.
- If `removedSpecs.length`, calls `review(record, record ? "removed specs recorded as reconciled" : `${removedSpecs.length…`.
- Calls `srcFiles.filter((u) => u.ts || u.python).map((u) => u.file)` (as `proved`).
- **For const dir of new Set([...dirs, ...contractsToDo.map((t) => cod…:**
  - Computes `src` as ``${dir}src/``.
  - Calls `contractsToDo.filter((t) => codeDirOf(t.where, dirs) === dir)` (as `todo`).
  - Computes `all` as `proved.filter((file) => codeDirOf(file, dirs) === dir).length`.
  - **If** `record` and `todo.length`:
    - Calls `review(true, `${src}: recorded as reconciled: ${todo.map((t) => t.where).join("; ")}`, …`.
  - **Otherwise:**
    - **If** `todo.length`:
      - Calls `review(false, `${src}: ${todo.length} contract(s) to reconcile, ${why}`, items(todo, "T…`.
    - **Otherwise:**
      - If `all`, calls `review(true, `${src}: the ${proved.some((file) => file.endsWith(".py") && codeDirOf(fil…`.
- Computes `drift` as `frozen && recordable && allOk && formal ? ledgerDrift(root, reviewedLock(root, spec…`.
- If `drift` is present, calls `review(false, `${ledgerPath}: a check would rewrite it, ${why}`, indent(drift), ledgerP…`.
- Calls `reviewed?.()`.

*Source: [pipeline.ts:2100–2202](../../../../packages/vibestack/src/pipeline.ts#L2100-L2202)*

### `init(root, optionsOrWarn?)`

Set up a project, preserving its content outside the marked Vibestack instructions.

*Takes `root: string`, `optionsOrWarn: InitOptions | ((message: string) => void)`; returns `string[]`.*

Computes `options` as `typeof optionsOrWarn === "function" ? { warn: optionsOrWarn } : (optionsOrWarn ?? {…`, then returns the result of `initProject(root, options)`.

*Source: [pipeline.ts:2207–2210](../../../../packages/vibestack/src/pipeline.ts#L2207-L2210)*

### `newSpec(root, name)`

Write a directory's index without replacing an existing specification.

*Takes `root: string`, `name: string`; returns `string`.*

Returns the result of `createNewSpec(root, name, { badSpecName, specFiles, specName })`.

*Source: [pipeline.ts:2216–2218](../../../../packages/vibestack/src/pipeline.ts#L2216-L2218)*

### `heard(root, line)`

A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.

*Takes `root: string`, `line: string`; returns `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`.*

- Computes `said` as `undefined`.
- Tries to updates `said = JSON.parse(line)`; if that fails, returns `{ kind: "other" }`.
- Returns `{ kind: "other" }` if `said` is missing or false or `said` is not an object.
- Returns `{ kind: "result", result: { stage: said.stage, ok: said.ok, summary: said.summary, detail…` if `"stage" in said` and `said.stage` is a string and `"ok" in said` and `said.ok` is a boolean and `"summary" in said` and `typeof said.summa…`.
- **If** `"next" in said` and `said.next` is a string and `"wrote" in said` and `said.wrote` and `said.wrote` is an object:
  - Calls `Object.entries(said.wrote).filter((entry): entry is [string, string] => typeof entry[1]…` (as `wrote`).
  - Returns `{ kind: "answer", next: said.next, wrote: new Map(wrote.map(([file, text]) => [path.join(…`.
- Returns `{ kind: "other" }`.

*Source: [pipeline.ts:2226–2238](../../../../packages/vibestack/src/pipeline.ts#L2226-L2238)*

### `checkApart(root, started)`

`spec check --json` in a process of its own, its results shown as `spec check` shows them; `started` hears of the process, to stop it.

*Takes `root: string`, `started: (child: ChildProcess) => void`; returns `Promise<CheckRound>`.*

- Calls `startAttached(process.execPath, [path.join(import.meta.dirname, `spec${path.extname(imp…` (as `child`).
- Runs `child.stderr!` through `process.stderr → { end: false }`.
- Calls `started(child)`.
- Computes `answer` as `undefined`.
- Calls `createInterface({ input: child.stdout! }).on("line", (line) => { const said = heard(roo…`.
- Returns `new Promise((settle) => { child.once("error", (error) => { console.error(`the check could…`.

*Source: [pipeline.ts:2241–2256](../../../../packages/vibestack/src/pipeline.ts#L2241-L2256)*

### `watch(root)`

Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.

*Takes `root: string`.*

- Computes `running` as `false`.
- Computes `timer` as `undefined`.
- Computes `checking` as `undefined`.
- Calls `path.join(root, "spec")` (as `specRoot`).
- Calls `ledgerFile(root)` (as `ledger`).
- Computes `checkPid` as `undefined`.
- Computes `pending` as `new Set<string | undefined>([undefined])`.
- Computes `known` as `new Map<string, string | undefined>()`.
- Computes `text` as `(file: string) => { try { return fs.readFileSync(file, "utf8"); } catch { return un…`.
- Computes `ownTemporary` as `(file: string) => /\.tmp$/.test(file) && !fs.existsSync(file) && [...known.keys()].…`.
- Computes `changedText` as `(file: string) => !ownTemporary(file) && (!known.has(file) || known.get(file) !== t…`.
- Computes `specFiles` as `() => { try { return fs.readdirSync(specRoot, { recursive: true, encoding: "utf8" }…`.
- Computes `inSpec` as `(file: string) => { const rel = path.relative(specRoot, file); return !path.isAbsol…`.
- Computes `respecified` as `() => [...pending].some((file) => file !== undefined && inSpec(file) && changedText…`.
- Computes `matters` as `() => [...pending].some((file) => file === undefined || changedText(file))`.
- Computes `seconds` as `(since: number) => ((Date.now() - since) / 1000).toFixed(1)`.
- Computes `once` as `async () => { running = true; while (matters()) { const started = Date.now(); conso…`.
- Computes `settle` as `() => { reconcile(); if (!running) void once(); else if (checking && respecified())…`.
- Computes `quietPolls` as `0`.
- Computes `soon` as `() => { quietPolls = 0; clearTimeout(timer); timer = setTimeout(settle, 200); }`.
- Reads `type WatchMode = "container" | "directory" | "tree";`.
- Computes `watched` as `new Map<string, { watcher: fs.FSWatcher; ino: number; mode: WatchMode }>()`.
- Computes `inode` as `(dir: string) => { try { return fs.statSync(path.join(root, dir)).ino; } catch { re…`.
- Computes `read` as `(dir: string) => { try { return fs.readdirSync(path.join(root, dir || "."), { withF…`.
- Computes `containers` as `["apps", "packages"]`.
- Computes `containerWatches` as `new Map<string, WatchMode>(containers.map((dir) => [dir, "container"]))`.
- Computes `directWatches` as `new Map<string, WatchMode>([[".", "directory"], ...containerWatches])`.
- Computes `dependencyWatches` as `new Map<string, WatchMode>()`.
- Computes `scanned` as `new Map<string, WatchMode>()`.
- Computes `attach` as `(dirs: ReadonlyMap<string, WatchMode>) => { scanned = new Map(dirs); for (const dir…`.
- Reads `type Scan = { files: Map<string, string>; packages: Map<string, string> };`.
- Computes `seen` as `{ files: new Map(), packages: new Map() }`.
- Computes `stamp` as `(file: string) => { try { return formatStamp(fs.lstatSync(file, { bigint: true }));…`.
- Computes `scan` as `(): Scan => { const now: Scan = { files: new Map(), packages: new Map() }; const wa…`.
- Computes `reconcile` as `() => { const now = scan(); let moved = false; for (const [before, after, file] of …`.
- Computes `poll` as `() => { const began = process.cpuUsage(); if (reconcile()) soon(); else quietPolls …`.
- Calls `(() => { try { return fs.realpathSync(root); } catch { return path.resolve(root); } })()` (as `realRoot`).
- Computes `refreshWatches` as `() => { const reached = new Map<string, WatchMode>(); try { const cfg = loadConfig(…`.
- Calls `poll()`.
- Awaits `once()`.

*Source: [pipeline.ts:2268–2481](../../../../packages/vibestack/src/pipeline.ts#L2268-L2481)*

### `generateFiles(root, output, ownerName?)`

*Takes `root: string`, `output: string`, `ownerName: string`; asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }>`.*

Awaits `withStableInstallation(async () => { const specs = readSpecs(root, undefined, ownerName…` (as `generated`), throws `generated.error` if `generated.error`, and returns `{ specs: generated.specs, models: generated.models, held: generated.heldMap, written: pub…`.

*Source: [pipeline.ts:2483–2504](../../../../packages/vibestack/src/pipeline.ts#L2483-L2504)*

### `regenerate(root)`

gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.

*Takes `root: string`; asynchronously returns `Promise<string[]>`.*

- Calls `lockProject(root)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- **Runs with guaranteed cleanup:**
  - Calls `Date.now()` (as `startedAtMs`).
  - Calls `path.join(cacheDirectory(root), "gen-manifest.json")` (as `manifestPath`).
  - Computes `before` as `!isUnsure() ? genManifestInputs(root) : undefined`.
  - **If** `before` and `before.maxCtimeMs` is below `performance.timeOrigin`:
    - **Tries the following:**
      - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))` (as `saved`).
      - **If** `saved.version` is `GEN_MANIFEST_VERSION` and `saved.key` is `before.key` and `Array.isArray(saved.outputs)`:
        - Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…` (as `actual`).
        - Returns `[]` if `sameManifestOutputs(saved.outputs, actual)`.
      **On failure:** handles it with ``.
  - Awaits `generateFiles(root)` (as `{ specs, models, held, written, quintId…`).
  - Computes `changed` as `[ ...written, ...mirrorGen(root, specs, undefined, undefined, models), ...await emi…`.
  - If `before` and `quintId` and `!isUnsure()`, calls `writeGenManifest(root, before.key, startedAtMs)`.
  - Returns `changed`.
  **Always afterwards:** calls `release()`.

*Source: [pipeline.ts:2507–2533](../../../../packages/vibestack/src/pipeline.ts#L2507-L2533)*

### `generateOwner(root, name)`

*Takes `root: string`, `name: string`.*

- Computes `specDir` as `loadConfig(root).spec.dir`.
- Computes `ownerDir` as `badSpecName(name) ? undefined : owner(root, `${specDir}/${name}/`)`.
- Throws `Error` if `ownerDir` is missing or false.
- Calls `lockProject(root)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- **Runs with guaranteed cleanup:**
  - Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-owner-gen-"))` (as `scratch`).
  - **Runs with guaranteed cleanup:**
    - Awaits `generateFiles(root, scratch, name)` (as `{ specs, models, held }`).
    - Calls `mirrorGen(root, specs, { scratch, ownerDir: `${ownerDir}/` }, undefined, models)`.
    - Awaits `emitTargetOwners(root, specs, models, { ownerDir: `${ownerDir}/` }, held)`.
    **Always afterwards:** calls `fs.rmSync(scratch, { recursive: true, force: true })`.
  **Always afterwards:** calls `release()`.

*Source: [pipeline.ts:2535–2552](../../../../packages/vibestack/src/pipeline.ts#L2535-L2552)*

### `parseCheckArgs(args)`

*Takes `args: readonly string[]`; returns `ParsedCheckArgs`.*

- Computes `dir` as `undefined`.
- Computes `json` as `false`.
- Computes `nightly` as `false`.
- Computes `frozen` as `false`.
- Computes `timings` as `false`.
- Computes `skipTests` as `false`.
- Computes `only` as `[]`.
- **For let i = 0; i < args.length; i++:**
  - Computes `arg` as `args[i]`.
  - **If** `arg` is "--json":
    - Updates `json = true`.
  - **Otherwise:**
    - **If** `arg` is "--nightly":
      - Updates `nightly = true`.
    - **Otherwise:**
      - **If** `arg` is "--frozen":
        - Updates `frozen = true`.
      - **Otherwise:**
        - **If** `arg` is "--timings":
          - Updates `timings = true`.
        - **Otherwise:**
          - **If** `arg` is "--skip-tests":
            - Updates `skipTests = true`.
          - **Otherwise:**
            - **If** `arg` is "--only" or `arg.startsWith("--only=")`:
              - Computes `raw` as `arg === "--only" ? args[++i] : arg.slice("--only=".length)`.
              - Throws `CliUsageError` if `raw` is missing or false or `arg` is "--only" and `raw.startsWith("-")`.
              - Calls `raw.split(",").map((part) => part.trim())` (as `tokens`).
              - Throws `CliUsageError` if `tokens.some((t) => !t)`.
              - Calls `only.push(...tokens)`.
            - **Otherwise:**
              - **If** `!arg.startsWith("-")` and `dir` is missing or false:
                - Updates `dir = arg`.
              - **Otherwise:**
                - Throws `CliUsageError` (``check: unexpected argument ${arg}``).
- Returns `{ dir, json, nightly, frozen, timings, skipTests, only }`.

*Source: [pipeline.ts:2564–2596](../../../../packages/vibestack/src/pipeline.ts#L2564-L2596)*

### `main(argv)`

The `spec` command, on `process.argv`.

- Calls `process.cwd()` (as `root`).
- Computes `[command, ...args]` as `argv`.
- **If** `command` and `!["tasks", "create", "stories", "tokens", "emulate", "qa"].includes(command)`:
  - Calls `args.indexOf("--")` (as `sep`).
  - If `sep` is at least `0`, calls `args.splice(sep, 1)`.
- Computes `skipGenOnPack` as `args[1] === "--skip-gen-on-pack"`.
- Calls `args.slice(skipGenOnPack ? 2 : 1)` (as `installTasks`).
- Computes `installing` as `command === "gen" && args[0] === "--install" && installTasks.every((task) => /^(?:[…`.
- Computes `fits` as `(given: string[], allowed: string[][]) => allowed.some((a) => a.length === given.le…`.
- Computes `takes` as `(...allowed: string[][]) => fits(args, allowed)`.
- Computes `streamed` as `[]`.
- **Tries the following:**
  - Throws `Error` if `Number(process.versions.node.split(".")[0])` is below `NODE`.
  - **If** `installing`:
    - Computes `hosted` as `process.env.GITHUB_ACTIONS === "true"`.
    - Computes `job` as `hosted ? process.env.GITHUB_JOB : undefined`.
    - Computes `fixture` as `job === "vibestack-fixture-selftests"`.
    - Computes `preparing` as `process.env.npm_lifecycle_event === "prepare"`.
    - Computes `skipPrepare` as `preparing && hosted && process.env.VIBESTACK_SKIP_PREPARE === "1"`.
    - Computes `precomputeInstall` as `preparing && job === "vibestack-precompute-simulations" && process.env.npm_command …`.
    - Computes `prerequisites` as `precomputeInstall || skipPrepare ? [] : installTasks.filter((task) => !fixture || t…`.
    - **If** `prerequisites.length`:
      - Awaits `runTasks(root, prerequisites)` (as `code`).
      - **If** `code` is not `0`:
        - Updates `process.exitCode = code ?? 1`.
        - Returns.
    - Computes `packingTools` as `preparing && skipGenOnPack && process.env.npm_command === "pack"`.
    - Computes `nightlyCheck` as `preparing && hosted && process.env.npm_command === "install" && process.env.GITHUB_…`.
    - Returns if `fixture` or `precomputeInstall` or `skipPrepare` or `packingTools` or `nightlyCheck`.
    - Computes `genTarget` as `!fs.existsSync(path.join(root, "spec")) && fs.existsSync(path.join(root, "template"…`.
    - Updates `[command, ...args] = hosted ? ["tasks", "//#gen"] : ["gen", "--if-valid", ...gen…`.
  - **If** `command` is "gen" and `args[0]` is "--owner" and `args.length` is `2` or `args.length` is `3`:
    - Awaits `generateOwner(args[2] === undefined ? root : projectRoot(args[2]), args[1])`.
    - Returns.
  - Computes `options` as `{ gen: ["--if-valid"], accept: ["unproved", "--timings"], watch: [], link: [], doct…`.
  - **If** `Object.hasOwn(options, command)`:
    - Calls `args.filter((arg) => !options[command].includes(arg))` (as `directories`).
    - **If** `directories.length` is `1` and `!directories[0].startsWith("-")`:
      - Updates `root = projectRoot(directories[0])`.
      - Calls `args.splice(args.indexOf(directories[0]), 1)`.
  - **If** `command` is "--help" or `command` is "-h" and `takes([])`:
    - Calls `console.log(USAGE)`.
  - **Otherwise:**
    - **If** `command` is "tasks":
      - Awaits `runTasks(root, args)` (as `code`).
      - **If** `installing` and `code`:
        - Calls `console.log("note: gen/ was not generated; `pnpm check` says why")`.
      - **Otherwise:**
        - Updates `process.exitCode = code ?? 1`.
    - **Otherwise:**
      - **If** `command` is "gen" and `takes([], ["--if-valid"])`:
        - **Tries the following:**
          - Awaits `regenerate(root)` — gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed..
          **If `error (e)` occurs:**
            - Throws `e` if `args.length` is missing or false.
            - Calls `console.log(`note: gen/ was not generated (${(e as Error).message.split("\n")[0]}); \`p…`.
      - **Otherwise:**
        - **If** `command` is "accept" and `takes([], ["--timings"])` and `!loadConfig(root).signOff`:
          - Calls `nextStepLabelsFor(root, loadConfig(root))` (as `{ checkCmd, acceptCmd }`).
          - Calls `console.log(`sign-off is off for this project: \`${checkCmd}\` records the review once …`.
        - **Otherwise:**
          - **If** `command` is "check" or `(command` is `"accept" && takes([], ["unproved"], ["--timings"], ["unproved", "--timings"], ["--timings", "unproved"]…`:
            - Computes `parsedCheck` as `command === "check" ? parseCheckArgs(args) : undefined`.
            - Computes `targetRoot` as `parsedCheck?.dir ? projectRoot(parsedCheck.dir) : root`.
            - Computes `json` as `parsedCheck ? parsedCheck.json : false`.
            - Computes `timings` as `parsedCheck ? parsedCheck.timings : args.includes("--timings")`.
            - Computes `accept` as `parsedCheck ? (parsedCheck.frozen && "frozen") : (args.includes("unproved") ? "unpr…`.
            - Computes `checkMode` as `parsedCheck?.nightly ? "nightly" : "normal"`.
            - Computes `checkOpts` as `parsedCheck && (parsedCheck.only.length || parsedCheck.skipTests) ? { ...(parsedChe…`.
            - Computes `finishTimings` as `timings ? startPhaseTimings() : undefined`.
            - **Runs with guaranteed cleanup:**
              - Awaits `check( targetRoot, accept, (r) => { if (json) streamed.push(r); console.log(json ? JSON…` (as `{ ok, results, next: action, wrote }`).
              - Computes `next` as `parsedCheck?.dir && action !== "all green" && targetRoot !== process.cwd() ? `${act…`.
              - Calls `console.log(json ? JSON.stringify({ ok, results, next, wrote: Object.fromEntries([...wr…`.
              - **If** `finishTimings`:
                - Calls `finishTimings()` (as `summary`).
                - Updates `finishTimings = undefined`.
                - If `summary`, calls `(json ? console.error : console.log)(summary)`.
              - Updates `process.exitCode = ok ? 0 : 1`.
              **Always afterwards:** calls `finishTimings?.()`.
          - **Otherwise:**
            - **If** `command` is "init":
              - Calls `parseInitArgs(args)` (as `{ dir, options: initOpts }`).
              - Computes `targetRoot` as `dir ? projectRoot(dir) : root`.
              - Calls `initProject(targetRoot, initOpts)` (as `done`).
              - Calls `console.log(done.length ? `added: ${done.join(", ")}` : "nothing to add: everything is …`.
            - **Otherwise:**
              - **If** `command` is "link" and `takes([])`:
                - Computes `noted` as `false`.
                - Calls `linkAgents(root, (message) => { noted = true; console.warn(`note: ${message}`); })` (as `linked`).
                - Calls `console.log(linked.length ? `linked: ${linked.join(", ")}` : noted ? "no links changed:…`.
              - **Otherwise:**
                - **If** `command` is "upgrade":
                  - Calls `parseUpgradeArgs(args)` (as `upgradeOpts`).
                  - Awaits `upgradeProject(root, upgradeOpts)` (as `summary`).
                  - If `summary.handedOff` is missing or false, calls `console.log(formatUpgradeResult(summary))`.
                  - If `summary.doctor` and `summary.doctor.ok` is missing or false, updates `process.exitCode = 1`.
                - **Otherwise:**
                  - **If** `command` is "doctor" and `args.every((arg) => arg === "--install-dafny" || arg === "--install" || arg === "--json")` and `!(args.includes("--ins…`:
                    - Awaits `doctor(root, { install: args.includes("--install") ? "all" : args.includes("--install-d…` (as `report`).
                    - Calls `console.log(args.includes("--json") ? JSON.stringify(report) : formatDoctorReport(repor…`.
                    - Updates `process.exitCode = report.ok ? 0 : 1`.
                  - **Otherwise:**
                    - **If** `command` is "cache" and `args[0]` is "why" and `args.slice(1).every((arg) => arg === "--json")`:
                      - Calls `explainMisses(root)` (as `explained`).
                      - Calls `console.log(args.includes("--json") ? JSON.stringify(explained) : showMisses(explained))`.
                    - **Otherwise:**
                      - **If** `command` is "conformance" and `args.every((arg) => arg === "--nightly" || !arg.startsWith("-"))`:
                        - Calls `args.includes("--nightly")` (as `nightly`).
                        - Calls `args.filter((arg) => arg !== "--nightly")` (as `[moduleName, extra]`).
                        - Throws `CliUsageError` ("conformance: expected at most one module") if `extra` is present.
                        - Awaits `runConformanceCommand(root, moduleName, nightly ? "nightly" : "normal", lockProject)` (as `ok`).
                        - Updates `process.exitCode = ok ? 0 : 1`.
                      - **Otherwise:**
                        - **If** `command` is "explore" and `takes([], ["--nightly"])`:
                          - Awaits `runExploreCommand(root, args.includes("--nightly") ? "nightly" : "normal", lockProject)` (as `ok`).
                          - Updates `process.exitCode = ok ? 0 : 1`.
                        - **Otherwise:**
                          - **If** `command` is "worktrees":
                            - Updates `process.exitCode = await worktreesCommand(root, args)`.
                          - **Otherwise:**
                            - **If** `command` is "clean":
                              - Updates `process.exitCode = await cleanCommand(root, args)`.
                            - **Otherwise:**
                              - **If** `command` is "ci":
                                - Updates `process.exitCode = await runCiCommand(root, args, prepareSimulationReceipts, p…`.
                              - **Otherwise:**
                                - **If** `command` is "create":
                                  - Calls `launchCreate(root, args)`.
                                - **Otherwise:**
                                  - **If** `command` is "watch" and `takes([])`:
                                    - Awaits `watch(root)` — Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it..
                                  - **Otherwise:**
                                    - **If** `command` is "studio" and `fits(args.filter((arg) => arg !== "--open"), [[], ["*"], ["--port", "*"], ["*", "--port", "*"]])`:
                                      - Calls `launchStudio(root, args)`.
                                    - **Otherwise:**
                                      - **If** `command` is "stories" or `command` is "tokens":
                                        - Calls `process.argv.splice(2, 1)`.
                                        - Reads `command === "stories" ? import("./stories/cli.ts") : import("./design/cli.ts")`.
                                      - **Otherwise:**
                                        - **If** `command` is "emulate":
                                          - Updates `process.exitCode = await (await import("./emulate/cli.ts")).runEmulateCommand(…`.
                                        - **Otherwise:**
                                          - **If** `command` is "qa":
                                            - Updates `process.exitCode = await (await import("./qa/cli.ts")).runQaCommand(args, root)`.
                                          - **Otherwise:**
                                            - **If** `command` is "compare":
                                              - Updates `process.exitCode = await (await import("./compare.ts")).runCompareCommand(args…`.
                                            - **Otherwise:**
                                              - **If** `command` is "mutate":
                                                - Updates `process.exitCode = await (await import("./mutate.ts")).runMutateCommand(args, …`.
                                              - **Otherwise:**
                                                - **If** `command` is "package":
                                                  - Updates `process.exitCode = await (await import("./package.ts")).runPackageCommand(args…`.
                                                - **Otherwise:**
                                                  - **If** `command` is "tests" and `takes([], ["*"])`:
                                                    - Awaits `(await import("./testing/generate.ts")).main(args[0])`.
                                                  - **Otherwise:**
                                                    - **If** `command` is "new" and `takes([], ["*"])`:
                                                      - Calls `console.log(`wrote ${newSpec(root, args[0])}; run \`${nextStepLabelsFor(root, loadConfi…`.
                                                    - **Otherwise:**
                                                      - Calls `console.error(USAGE)`.
                                                      - Updates `process.exitCode = 2`.
  **If `error (e)` occurs:**
    - Computes `summary` as `e instanceof Error ? e.message : String(e)`.
    - **If** `command` is "check" and `!(e instanceof InstallationChanged)`:
      - Computes `next` as `e instanceof CliUsageError ? "correct the arguments using `vibestack --help` and re…`.
      - **If** `args.includes("--json")`:
        - Computes `failure` as `{ ok: false, stage: "check", summary, detail: "" }`.
        - Calls `console.log(JSON.stringify(failure))`.
        - Calls `console.log(JSON.stringify({ ok: false, results: [...streamed, failure], next, wrote: {…`.
      - **Otherwise:**
        - Calls `console.error(`${summary}\n\nnext: ${next}`)`.
    - **Otherwise:**
      - Calls `console.error(summary)`.
    - Updates `process.exitCode = e instanceof CliUsageError ? 2 : 1`.

*Source: [pipeline.ts:2599–2789](../../../../packages/vibestack/src/pipeline.ts#L2599-L2789)*
