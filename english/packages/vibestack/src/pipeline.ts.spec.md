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

Sets `CHECK_STAGES` to `[ "model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "v…`.

*Source: [pipeline.ts:47–50](../../../../packages/vibestack/src/pipeline.ts#L47-L50)*

### `NODE`

The Node these tools run on: the major release .nvmrc pins, and the root's `engines` floor.

*Returns `26`.*

Sets `NODE` to `26`.

*Source: [pipeline.ts:64](../../../../packages/vibestack/src/pipeline.ts#L64)*

### `heldExploration(row)`

A held exploration's summary with its count of actions, which a time-bounded run does not repeat, left out.

*Takes `row` (`Result`); returns `string | undefined`.*

Returns `row.stage === "explore" && row.ok && /^.+?: \d+ actions in /.test(row.summary) ? row.summ…`.

*Source: [pipeline.ts:66–67](../../../../packages/vibestack/src/pipeline.ts#L66-L67)*

### `agrees(row, shown)`

Whether a retried check's row says what the row already shown said. An exploration is bounded by time, not by its actions, so one that holds again agrees with one that held on the same page however many actions each took.

*Takes `row` (`Result`) and `shown` (`Result`).*

Returns `isDeepStrictEqual(row, shown) || (heldExploration(row) !== undefined && heldExploration(r…`.

*Source: [pipeline.ts:72–74](../../../../packages/vibestack/src/pipeline.ts#L72-L74)*

### `show`

*Returns `(r: Pick<Result, "ok" | "summary" | "detail"> & { stage: string; }) => string`.*

Sets `show` to `showFast`.

*Source: [pipeline.ts:75](../../../../packages/vibestack/src/pipeline.ts#L75)*

### `notesRow(root)`

A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.

*Takes `root` (`string`); returns `Result | undefined`.*

Calls `pendingNotes(root)` (as `pending`), calls `notesLine(root)` (as `summary`), returns `undefined` if `pending` is missing or false or `summary` is missing or false, and returns `{ ok: false, stage: "prototype", summary, detail: "notes" in pending ? pending.notes.join…`.

*Source: [pipeline.ts:78–83](../../../../packages/vibestack/src/pipeline.ts#L78-L83)*

### `acceptable(results)`

Whether a check's review can be recorded: every stage but review passed, every story has rules and every rule has Quint.

*Takes `results` (`Result[]`); returns `boolean`.*

Returns `results.every((r) => r.ok || r.stage === "review") && !results.some((r) => !r.ok && /stor…`.

*Source: [pipeline.ts:89](../../../../packages/vibestack/src/pipeline.ts#L89)*

### `nextStep(results, signOff, frozen?, partial?, nightly?, checkCmd?, acceptCmd?, traceCmd?, targetLabel?)`

The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.

*Accepts props `results` (`Result[]`), `signOff` (`boolean`), optional `frozen` (`boolean`), optional `partial` (`boolean`), optional `nightly` (`boolean`), optional `checkCmd` (`string`), optional `acceptCmd` (`string`), optional `traceCmd` (`string`), and optional `targetLabel` (`string`); returns `string`.*

- Finds the matching item in `results` ((r) => !r.ok && r.stage !== "review") (as `first`).
- Sets `about` to `` (${first.where})`` when `first?.where`, otherwise `""`.
- Sets `retry` to ``${checkCmd}${frozen ? " --frozen" : ""}${nightly ? " --nightly" : ""}``.
- **If** `first`:
  - Calls `/\b(?:kani|verus|halmos|kontrol|slither|aderyn|crosshair|trident|audit|custom verify|ve…` (as `nativeProof`).
  - Sets `what` to `{ model: first.summary.startsWith("unknown --only target") ? "select a stage or own…`.
  - Sets `saved` to `first.stage === "traces" && first.detail.match(/Saved as (\S+), which/)?.[1]`.
  - Sets `fix` to `saved ? `it saved the counterexample ${saved}. Decide which side is wrong and fix t…`.
  - Sets `then` to `", then run"` when `first.stage` is "prototype" and `first.where` is `PROTOTYPE_NOTES`, otherwise `". …`.
  - Returns ``${first.stage}${about} is the first ✗: ${fix}${then} \`${retry}\` again. Continue until …`.
- Returns `partial ? `the selected checks passed. Run \`${retry}\` now with all stages, owners and t…` if `results.every((r) => r.ok)`.
- Returns ``write the rules and Quint the review items ask for, then run \`${retry}\` again`` if `!acceptable(results)`.
- Returns ``a file the check read changed while it ran. Wait for the edit to finish and rerun \`${re…` if `results.some((r) => !r.ok && r.stage === "review" && r.summary.startsWith(SOURCES_CHANGED))`.
- Returns ``review is pending. Run \`${retry}\` with all stages, owners and tests before reconciling…` if `partial`.
- Returns ``read each review item and compare prose, Quint and contracts. Run \`${acceptCmd}\` only …` if `signOff`.
- Returns `frozen ? `inspect the review and run \`${checkCmd}\` without --frozen to record it. Commi…`.

*Source: [pipeline.ts:92–159](../../../../packages/vibestack/src/pipeline.ts#L92-L159)*

### `nextStepLabelsFor(root, config?)`

*Takes `root` (`string`) and optional `config` (`ResolvedVibestackConfig`); returns `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`.*

- Calls `fs.existsSync(path.join(root, "package.json"))` (as `hasPackage`).
- Sets `scripts` to `packageScripts(root)` when `config` and `hasPackage`, otherwise `{}`.
- Sets `command` to `(name: string) => { const script = scripts[name]; if (typeof script === "string" &&…`.
- Sets `lang` to `config?.rootOwner.lang`.
- Sets `targetLabel` to `"generated TypeScript"` when `lang` is missing or false or `lang` is "vibelang" or `lang` is "ts", otherwise ``generated…`.
- Returns `{ checkCmd: command("check"), acceptCmd: command("accept"), traceCmd: hasPackage ? vibest…`.

*Source: [pipeline.ts:161–172](../../../../packages/vibestack/src/pipeline.ts#L161-L172)*

### `targetLabelOf(lang, fallback)`

*Takes `lang` (`TargetLang`) and `fallback` (`string`); returns `string`.*

Returns `getTarget(lang)?.label ?? (Object.hasOwn(TARGET_LABELS, lang) ? TARGET_LABELS[lang as Bui…`.

*Source: [pipeline.ts:174–176](../../../../packages/vibestack/src/pipeline.ts#L174-L176)*

### `activeTargetLangs(ownerConfigs)`

*Takes `ownerConfigs` (`Iterable<ResolvedOwnerConfig>`); returns `TargetLang[]`.*

- Sets `langs` to `new Set<TargetLang>()`.
- **For each `ownerCfg` in `ownerConfigs`:**
  - **For each `lang` in `ownerCfg.targets`:**
    - If `lang` is not "specs-only", calls `langs.add(lang)`.
  - **If** `ownerCfg.stages.types` is "tsc":
    - Calls `langs.add("ts")`.
  - **Otherwise:**
    - If `ownerCfg.stages.types` is "vibelang", calls `langs.add("vibelang")`.
- Returns `[...langs]`.

*Source: [pipeline.ts:178–188](../../../../packages/vibestack/src/pipeline.ts#L178-L188)*

### `lockProject(root, cache?)`

Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.

*Takes `root` (`string`) and optional `cache` (`string`); returns `() => void`.*

Calls `path.join(openCache(root, cache), "lock")` (as `file`), calls `tryLock(file)` (as `taken`), throws `Error` if `taken` is a number, and returns `taken`.

*Source: [pipeline.ts:191–196](../../../../packages/vibestack/src/pipeline.ts#L191-L196)*

### `generating(memory, specs, output?, staged?)`

Each spec's module written to gen/: its model as it is generated, or why it has none, and then its last module stays (units.ts, `keepLast`). The owners' gen/ follows once every module is written (units.ts, `mirrorGen`).

*Takes `memory` (`Memory`), `specs` (`Spec[]`), optional `output` (`string`), and optional `staged` (`Map<string, string>`); asynchronously returns `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`.*

- Reads `type Generated = { spec: Spec; model: Model; held?: Held; error?: undefined } | { spec:…`.
- Sets `models` to `new Map<string, Model>()`.
- Calls `ownerConfigFor(output, "")` (as `rootOwner`).
- Calls `typecheckAll(memory, specs, output, staged)` (as `typed`).
- Sets `built` to `new Map<string, Promise<Generated>>()`.
- **For each `spec` in `specs`:**
  - Sets `needs` to `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`.
  - Calls `needs.map((i) => built.get(i)).filter((p): p is NonNullable<typeof p> => p !== undefine…` (as `depPromises`).
  - Calls `(async (): Promise<Generated> => { if (depPromises.length) await Promise.all(depPromise…` (as `task`).
  - Reads `void task.catch(() => {})`.
  - Saves `spec.name` in `built`.
- Sets `kinds` to `async () => new Map((await Promise.all(specs.filter(isKind).map((spec) => built.get…`.
- Sets `held` to `new Map(specs.filter((spec) => spec.instances.length).map((spec) => [spec.name, bui…`.
- Calls `Promise.all(held.values()).then((all) => holdingAll(memory, specs, all.filter((h): h is…` (as `across`).
- Sets `finished` to `new Map(specs.map((spec) => [spec.name, built.get(spec.name)!.then(async (done): Pr…`.
- **For each `task` in `finished.values()`:**
  - Reads `void task.catch(() => {})`.
- **Runs with guaranteed cleanup:**
  - **For each `spec` in `specs`:**
    - Reads `yield await finished.get(spec.name)!`.
  **Always afterwards:** runs `typed.values()` concurrently and collects every outcome.

*Source: [pipeline.ts:202–244](../../../../packages/vibestack/src/pipeline.ts#L202-L244)*

### `canSimulate(model)`

*Takes `model` (`Model`); returns `boolean`.*

Returns `!!model.stateType || !!model.laws.length || !!model.evals.length`.

*Source: [pipeline.ts:246](../../../../packages/vibestack/src/pipeline.ts#L246)*

### `modelled(spec, model)`

What a valid model holds, for its line of the report: a kind's types and rules, or how many of each role a spec defines.

*Takes `spec` (`Spec`) and `model` (`Model`); returns `string`.*

Returns ``a kind: ${model.kind.types.join(", ") || "no type"}, ${model.kind.rules.length} rule(s) …` if `model.kind`, sets `parts` to `[[model.transitions.length, "transitions"], [model.always.length, "always"], [model…`, and returns `parts.filter(([n]) => n).map((p) => p.join(" ")).join(", ") || "definitions only"`.

*Source: [pipeline.ts:249–253](../../../../packages/vibestack/src/pipeline.ts#L249-L253)*

### `precomputeSimulations(root, specs, targets)`

Warm the normal simulation actions for these module names in a disposable project, using a snapshot from readSpecs.

*Takes `root` (`string`), `specs` (`Spec[]`), and `targets` (`readonly string[]`); asynchronously returns `Promise<Result[]>`.*

Returns `(await precomputedSimulations(root, specs, targets)).results`.

*Source: [pipeline.ts:256–258](../../../../packages/vibestack/src/pipeline.ts#L256-L258)*

### `prepareSimulationReceipts(root, specs, targets, seedParent)`

Prepare the selected simulations and capture certified receipts for a trusted runner.

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and `seedParent` (`string`); asynchronously returns `Promise<SimulationPreparation>`.*

Awaits `precomputedSimulations(root, specs, targets, true)` (as `{ results, captured }`), returns `{ results }` if `!captured?.receipts.size`, calls `writeSimulationSeed(seedParent, captured.receipts)` (as `directory`), and returns `captured.complete ? { results, seedDirectory: directory } : { results, partialDirectory: …`.

*Source: [pipeline.ts:264–269](../../../../packages/vibestack/src/pipeline.ts#L264-L269)*

### `writeSimulationSeed(parent, receipts)`

*Takes `parent` (`string`) and `receipts` (`ReadonlyMap<string, Uint8Array>`); returns `string`.*

- Calls `fs.mkdtempSync(path.join(path.resolve(parent), "simulation-receipts-"))` (as `owned`).
- Calls `path.join(owned, "writing")` (as `writing`).
- Calls `path.join(owned, "seed")` (as `seed`).
- **Tries the following:**
  - Calls `fs.mkdirSync(writing)`.
  - **For each `[name, bytes]` in `receipts`:**
    - Calls `fs.writeFileSync(path.join(writing, name), bytes, { flag: "wx" })`.
  - Calls `fs.renameSync(writing, seed)`.
  - Returns `seed`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(owned, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [pipeline.ts:271–284](../../../../packages/vibestack/src/pipeline.ts#L271-L284)*

### `selectSpecsWithImports(specs, targets)`

*Takes `specs` (`readonly Spec[]`) and `targets` (`readonly string[]`); returns `{ requested: Set<string>; selected: Map<string, Spec>; }`.*

- Sets `requested` to `new Set(targets)`.
- Sets `byName` to `new Map(specs.map((spec) => [spec.name, spec]))`.
- Sets `selected` to `new Map<string, Spec>()`.
- Sets `include` to `(name: string) => { if (selected.has(name)) return; const spec = byName.get(name); …`.
- **For each `name` in `requested`:**
  - Calls `include(name)`.
- Returns `{ requested, selected }`.

*Source: [pipeline.ts:286–299](../../../../packages/vibestack/src/pipeline.ts#L286-L299)*

### `withSelectedSpecs(root, specs, targets, empty, work)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), `targets` (`readonly string[]`), `empty` (`T`), and `work` (`(requested: Set<string>, selected: Map<string, Spec>) => Pr…`); asynchronously returns `Promise<T>`.*

- Calls `selectSpecsWithImports(specs, targets)` (as `{ requested, selected }`).
- Returns `empty` if `requested.size` is missing or false.
- Calls `lockProject(root)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- **Runs with guaranteed cleanup:**
  - Returns the result of `withStableInstallation(() => work(requested, selected))`.
  **Always afterwards:** calls `release()`.

*Source: [pipeline.ts:301–316](../../../../packages/vibestack/src/pipeline.ts#L301-L316)*

### `nativeReplayOwners(root, specs, configs)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), and `configs` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `Map<string, string[]>`.*

- Sets `owners` to `new Map<string, string[]>()`.
- Sets `native` to `new Map([...configs].filter(([, cfg]) => cfg.targets.some((lang) => lang === "rust"…`.
- **For each `[dir, names]` in `targetModules(root, specs, native)`:**
  - **For each `name` in `names`:**
    - Sets `list` to `owners.get(name) ?? []`.
    - Appends `dir` to `list`.
    - Saves `name` in `owners`.
- Returns `owners`.

*Source: [pipeline.ts:318–329](../../../../packages/vibestack/src/pipeline.ts#L318-L329)*

### `precomputedSimulations(root, specs, targets, capture?)`

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and optional `capture` (`boolean`); asynchronously returns `Promise<{ results: Result[]; captured?: CapturedSimulation; }>`.*

Returns the result of `withSelectedSpecs(root, specs, targets, { results: [] }, async (requested, selected) =>…`.

*Source: [pipeline.ts:331–368](../../../../packages/vibestack/src/pipeline.ts#L331-L368)*

### `CHECK_RUN`

One sequence even when an application loads more than one copy of the tools.

*Returns `typeof CHECK_RUN`.*

Calls `Symbol.for("vibestack.checkRun")` (as `CHECK_RUN`).

*Source: [pipeline.ts:371](../../../../packages/vibestack/src/pipeline.ts#L371)*

### `prepareProofReceipts(root, specs, targets, seedParent)`

Prepare the selected proofs and capture certified receipts for a trusted runner.

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and `seedParent` (`string`); asynchronously returns `Promise<SimulationPreparation>`.*

Returns the result of `withSelectedSpecs(root, specs, targets, { results: [] }, async (_requested, selected) =…`.

*Source: [pipeline.ts:389–414](../../../../packages/vibestack/src/pipeline.ts#L389-L414)*

### `check(root, accept?, log?, mode?, options?)`

*Takes `root` (`string`), optional `accept` (`false | "frozen" | "reviews" | "unproved"`), optional `log` (`(result: Result) => void`), optional `mode` (`TestProfile`), and optional `options` (`CheckOptions`); asynchronously returns `Promise<{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }>`.*

- Sets `fromTests` to `process.env.SPEC_TESTS ? path.relative(process.env.SPEC_TESTS, fs.realpathSync(root…`.
- Throws `Error` if `fromTests` is present and `fromTests.split(path.sep)[0]` is not ".." and `!path.isAbsolute(fromTests)`.
- Sets `skipTests` to `options?.skipTests === true`.
- Sets `wrote` to `new Map<string, string>()`.
- Calls `Boolean(options?.only?.length)` (as `hasOnly`).
- Throws `Error` if `skipTests` or `hasOnly` and `accept` is "reviews" or `accept` is "unproved".
- **If** `accept` is `false` and `mode` is "normal" and `skipTests` is missing or false and `hasOnly` is missing or false and `checkPhases.hasSubscribers` is missing or false:
  - Calls `tryFastCheck(root)` (as `fastHit`).
  - **If** `fastHit`:
    - Calls `notesRow(root)` — A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read. (as `waiting`).
    - Sets `results` to `[...fastHit.results, waiting]` when `waiting`, otherwise `fastHit.results`.
    - **For each `r` in `results`:**
      - Calls `log?.(r)`.
    - Returns `waiting ? { ok: false, results, next: nextStep(results, { signOff: true, ...nextStepLabel…`.
- Sets `cache` to `undefined`.
- Sets `loadedConfig` to `undefined`.
- Sets `signOff` to `undefined`.
- **Tries the following:**
  - Updates `cache = cacheDirectory(root)`.
  - Updates `loadedConfig = loadConfig(root)`.
  - Updates `signOff = loadedConfig.signOff`.
  **If `error (error)` occurs:**
    - Sets `result` to `{ ok: false, stage: "model", summary: error instanceof Error ? error.message : Stri…`.
    - Sets `results` to `[result]`.
    - Calls `log?.(result)`.
    - Returns `{ ok: false, results, next: nextStep(results, { signOff: true, frozen: accept === "frozen…`.
- Calls `nextStepLabelsFor(root, loadedConfig)` (as `stepLabels`).
- Calls `lockProject(root, cache)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- Calls `observePhases(root)` (as `phases`).
- Sets `reported` to `[]`.
- Sets `attempt` to `async () => { const checkStartedAtMs = Date.now(); // Separate module instances in …`.
- Calls `registerActivePeer()` (as `leavePeer`).
- **Runs with guaranteed cleanup:**
  - Returns the result of `withStableInstallation(attempt)`.
  **Always afterwards:**
    - Calls `leavePeer()`.
    - Calls `release()`.

*Source: [pipeline.ts:416–504](../../../../packages/vibestack/src/pipeline.ts#L416-L504)*

### `proofStage(root, memory, specs, models, srcFiles, accepted, accept, stopped, preReadProofs?, specDir?, scope?)`

The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.

*Takes `root` (`string`), `memory` (`Memory`), `specs` (`Spec[]`), `models` (`Model[]`), `srcFiles` (`SrcFile[]`), `accepted` (`Record<string, Accepted | undefined>`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `stopped` (`AbortSignal`), optional `preReadProofs` (`ReadonlyMap<string, string>`), optional `specDir` (`string`), and optional `scope` (`"project" | "shard"`); asynchronously returns `Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>`.*

- Sets `results` to `[]`.
- Sets `said` to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Returns `{ results }` if `stopped.aborted`.
- Sets `proofMemory` to `{ ...memory, actionSignal: stopped }`.
- **Tries the following:**
  - Sets `ledger` to `{}`.
  - Calls `proofUnits(root, models, srcFiles)` (as `units`).
  - **For each `{ file, emptySpec }` in `strayProofFiles(root, units, models, scope)`:**
    - Calls `said(false, emptySpec ? `${file} has nothing to prove: ${emptySpec} defines no type or …`.
  - Sets `dafnyProblem` to `units.length > 0 && (await dafnyVersion()).problem`.
  - Throws `Error` (`dafnyProblem`) if `dafnyProblem`.
  - Calls `fs.readFileSync(LIB_FILE, "utf8")` (as `lib`).
  - Sets `writeIfChanged` to `(file: string, text: string) => { let existing: string | undefined; try { existing …`.
  - Reads `type ProofSummary = { total: number; unproved: string[]; exhausted: string[]; resting: …`.
  - Sets `referencedDefsByUnit` to `new Map<string, Set<string>>()`.
  - Sets `proofTexts` to `new Map<string, string | undefined>()`.
  - Sets `usedImportsByUnit` to `new Map<string, ReturnType<typeof referencedImports<{ fn: string; def: string; from…`.
  - **For each `u` in `units`:**
    - Sets `proofText` to `preReadProofs.get(u.proofFile)` when `preReadProofs` and `!isStd(u.proofFile)`, otherwise `(() => { co…`.
    - Saves `u.unit` in `proofTexts`.
    - Calls `referencedImports(proofText, u.imports.lemmas)` (as `usedImports`).
    - Saves `u.unit` in `usedImportsByUnit`.
    - **For each `{ def, from }` in `usedImports`:**
      - Calls `referencedDefsByUnit.get(from)` (as `set`).
      - If `set` is missing or false, saves `from` in `referencedDefsByUnit`.
      - Calls `set.add(def)`.
  - Sets `proved` to `new Map<string, ProofSummary>()`.
  - Sets `unitMeanings` to `new Map<string, string>()`.
  - Sets `running` to `new Map<string, Promise<ProofSummary | undefined>>()`.
  - Sets `remembering` to `new Map<string, Promise<boolean>>()`.
  - Calls `createBatchAuditor()` (as `batchAuditor`).
  - Sets `runningProofs` to `0`.
  - Sets `dafnyCores` to `() => Math.min(4, Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, ru…`.
  - **For each `u` in `units`:**
    - Calls `proofTexts.get(u.unit)` (as `proofText`).
    - Calls `usedImportsByUnit.get(u.unit)` (as `usedImports`).
    - Sets `meaning` to `u.meaning`.
    - Saves `u.unit` in `unitMeanings`.
    - Sets `usedLibrary` to `""` when `proofText` is missing, otherwise `libraryFor(lib, proofText) ?? ""`.
    - Sets `cacheUnit` to `{ unit: u.unit, src: u.src, proofFile: u.proofFile, ...(usedImports.length ? { impo…`.
    - Calls `JSON.stringify(cacheUnit)` (as `cacheUnitJson`).
    - Sets `recalled` to `undefined`.
    - Saves `u.unit` in `remembering`.
    - Sets `proving` to `(axioms: Offered[], discarded?: () => boolean, signal: AbortSignal = stopped) => re…`.
    - Saves `u.unit` in `running`.
  - Awaits `allDone(units.map((u) => running.get(u.unit)!))`.
  - Returns `{ results }` if `stopped.aborted`.
  - Calls `path.join(root, "gen/proof")` (as `proofRoot`).
  - Sets `keptProofFiles` to `new Set<string>()`.
  - Sets `keptProofDirs` to `new Set<string>([path.join(proofRoot, ".shared")])`.
  - Sets `specsByUnit` to `new Map(specs.map((s) => [`${s.name}.ts`, s]))`.
  - **For each `u` in `units`:**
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
    - Sets `was` to `accepted[u.unit]`.
    - Sets `valid` to `was.unproved` when `u.src` is missing or false and `was?.text` is `meaning`, otherwise `[]`.
    - Sets `outdated` to `was && was.text !== meaning ? `; the ${was.unproved.length} accepted earlier were a…`.
    - Calls `proof.unproved.filter((x) => !valid.includes(x))` (as `fresh`).
    - Sets `retained` to `proof.unproved` when `accept` is "unproved", otherwise `valid.filter((x) => proof.unproved.include…`.
    - If `u.src` is missing or false and `retained.length`, updates `ledger[u.unit] = { text: meaning, unproved: retained }`.
    - Sets `start` to `proof.hasScaffold ? `\n their lemmas without a body yet, each with one to start fro…`.
    - Sets `named` to `(xs: string[]) => { const spec = specsByUnit.get(u.unit); const words = new Set(xs.…`.
    - Sets `listed` to `(xs: string[]) => indent(xs.map((x) => x + (proof.exhausted.includes(x) ? " [the pr…`.
    - Calls `u.rests.flatMap((r) => (proved.get(r)?.unproved.length ? [`${proved.get(r)!.unproved.le…` (as `assumed`).
    - Sets `assuming` to `(assumed.length ? `, assuming the obligations that are simulated only (${assumed.jo…`.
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
      - **For each `item` in `fs.readdirSync(proofRoot, { withFileTypes: true })`:**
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

*Takes `root` (`string`); returns `{ start: StartPhase; finish: () => void; } | undefined`.*

- Returns if `checkPhases.hasSubscribers` is missing or false.
- Calls `performance.now()` (as `started`).
- Sets `checkStartedAt` to `performance.timeOrigin + started`.
- Sets `open` to `new Set<EndPhase>()`.
- **`start(phase)`:**
  - Sets `publish` to `(event: "start" | "end", at: number) => checkPhases.publish({ root, checkStartedAt,…`.
  - Sets `end` to `(at = performance.now()) => { if (open.delete(end)) publish("end", at); }`.
  - Calls `open.add(end)`.
  - Calls `publish("start", performance.now())`.
  - Returns `end`.
- **`finish()`:**
  - **For each `end` in `open`:**
    - Calls `end()`.

*Source: [pipeline.ts:753–770](../../../../packages/vibestack/src/pipeline.ts#L753-L770)*

### `srcStampEntries(root, scanDirs)`

*Takes `root` (`string`) and `scanDirs` (`readonly string[]`); returns `[string, string][]`.*

Returns the result of `scanDirs .flatMap((dir) => filesUnder(root, `${dir}src`)) .filter((f) => POLYGLOT_SRC_E…`.

*Source: [pipeline.ts:775–783](../../../../packages/vibestack/src/pipeline.ts#L775-L783)*

### `readGeneratedModuleText(root, name, staged)`

*Takes `root` (`string`), `name` (`string`), and `staged` (`ReadonlyMap<string, string>`); returns `string | undefined`.*

- Calls `path.join(root, "gen", `${name}.ts`)` (as `genFile`).
- Calls `staged.get(genFile)` (as `fromStaged`).
- Returns `fromStaged` if `fromStaged` is present.
- Calls `path.join(cacheDirectory(root), "oracle", `${name}.ts`)` (as `oracleFile`).
- If `fs.existsSync(oracleFile)`, returns the result of `fs.readFileSync(oracleFile, "utf8")`.
- If `fs.existsSync(genFile)`, returns the result of `fs.readFileSync(genFile, "utf8")`.
- Returns `undefined`.

*Source: [pipeline.ts:785–793](../../../../packages/vibestack/src/pipeline.ts#L785-L793)*

### `createDomainLoader(root, loaded, specsByName, staged)`

*Takes `root` (`string`), `loaded` (`string`), `specsByName` (`ReadonlyMap<string, Spec>`), and `staged` (`ReadonlyMap<string, string>`); returns `(name: string) => Promise<any>`.*

- Sets `ready` to `false`.
- Sets `written` to `new Set<string>()`.
- Sets `modules` to `new Map<string, Promise<any>>()`.
- Sets `ensureFiles` to `(name: string) => { if (written.has(name)) return; written.add(name); if (!ready) {…`.
- Calls `modules.get(name)` (as `pending`).
- **If** `pending` is missing or false:
  - Calls `ensureFiles(name)`.
  - Updates `pending = import(pathToFileURL(path.join(loaded, `${name}.ts`)).href)`.
  - Saves `name` in `modules`.
- Returns `pending`.

*Source: [pipeline.ts:795–826](../../../../packages/vibestack/src/pipeline.ts#L795-L826)*

### `takeGuardSnapshot(root, config, dirs, proofTextsRead, projectSpecFiles)`

*Takes `root` (`string`), `config` (`ReturnType<typeof loadConfig>`), `dirs` (`readonly string[]`), `proofTextsRead` (`ReadonlyMap<string, string>`), and `projectSpecFiles` (`readonly string[]`); returns `GuardSnapshot`.*

Returns `{ specConfigKey: JSON.stringify(config.spec), specDigests: projectSpecFiles.map((file): […`.

*Source: [pipeline.ts:835–842](../../../../packages/vibestack/src/pipeline.ts#L835-L842)*

### `sourcesChanged(root, snap, srcFiles)`

*Takes `root` (`string`), `snap` (`GuardSnapshot`), and `srcFiles` (`readonly SrcFile[]`); returns `boolean`.*

- Sets `specsChanged` to `JSON.stringify(loadConfig(root).spec) !== snap.specConfigKey || !sameEntries(snap.s…`.
- Sets `proofsChanged` to `!sameEntries(snap.proofDigests, proofFiles(root).map((file): [string, string] => [f…`.
- Calls `codeDirs(root)` (as `afterDirs`).
- Calls `srcStampEntries(root, afterDirs)` (as `afterStamps`).
- Sets `nonTsChanged` to `!sameEntries( snap.srcStamps.filter(([f]) => NON_TS_SRC_EXT.test(f)), afterStamps.f…`.
- Sets `srcChanged` to `nonTsChanged || (!sameEntries(snap.srcStamps, afterStamps) && !isDeepStrictEqual(re…`.
- Returns `specsChanged || srcChanged || proofsChanged`.

*Source: [pipeline.ts:844–856](../../../../packages/vibestack/src/pipeline.ts#L844-L856)*

### `ledgerDrift(root, next, lock)`

What a recording check would change in the ledger on disk, which `check --frozen` refuses: the entries that differ, or undefined when it would write nothing.

*Takes `root` (`string`), `next` (`ReviewLock`), and `lock` (`ReviewLock`); returns `string | undefined`.*

Returns `undefined` if `!changesLedger(root, next)`, sets `differs` to `(now: Record<string, unknown>, was: Record<string, unknown>) => [...new Set([...Obj…`, sets `entries` to `[...differs(next.specs, lock.specs), ...differs(next.contracts, lock.contracts), ..…`, and returns `entries.length ? entries.join("\n") : "the file is missing or laid out otherwise"`.

*Source: [pipeline.ts:859–865](../../../../packages/vibestack/src/pipeline.ts#L859-L865)*

### `verifyDefinitionsLoad(memory, root, name, specsByName, staged, loadDomain)`

*Takes `memory` (`Memory`), `root` (`string`), `name` (`string`), `specsByName` (`ReadonlyMap<string, Spec>`), `staged` (`ReadonlyMap<string, string>`), and `loadDomain` (`(name: string) => Promise<any>`).*

- Sets `closure` to `[]`.
- Sets `seen` to `new Set<string>()`.
- Sets `walk` to `(n: string) => { if (seen.has(n)) return; seen.add(n); const s = specsByName.get(n)…`.
- Calls `walk(name)`.
- Awaits `remembered(memory, entry(root, "simulate", `load ${name}`, { modules: closure.join(",")…`.

*Source: [pipeline.ts:875–891](../../../../packages/vibestack/src/pipeline.ts#L875-L891)*

### `cleanPriorProofToolDirs(root)`

*Takes `root` (`string`).*

- Calls `path.join(root, "gen", "proof")` (as `proofRoot`).
- Returns if `!fs.existsSync(proofRoot)`.
- **For each `unit` in `fs.readdirSync(proofRoot, { withFileTypes: true })`:**
  - If `!unit.isDirectory()` or `unit.name` starts with `"."`, skips to the next iteration.
  - Calls `path.join(proofRoot, unit.name)` (as `unitDir`).
  - **For each `item` in `fs.readdirSync(unitDir, { withFileTypes: true })`:**
    - If `item.isDirectory()`, calls `fs.rmSync(path.join(unitDir, item.name), { recursive: true, force: true })`.

*Source: [pipeline.ts:893–903](../../../../packages/vibestack/src/pipeline.ts#L893-L903)*

### `tsconfigMayIncludeGenProof(root)`

*Takes `root` (`string`); returns `boolean`.*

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

*Takes `ownerCfg` (`ResolvedOwnerConfig`) and `targetLang` (`TargetLang`); returns `ResolvedOwnerConfig`.*

Returns `ownerCfg` if `targetLang` is `ownerCfg.lang`, sets `typesMode` to `"vibelang"` when `targetLang` is "vibelang", otherwise `targetLang === "ts" ? "tsc" : targetLang =…`, and returns `{ ...ownerCfg, lang: targetLang, stages: { ...ownerCfg.stages, types: typesMode }, }`.

*Source: [pipeline.ts:940–954](../../../../packages/vibestack/src/pipeline.ts#L940-L954)*

### `missingManifestFallback(root, dir, lang)`

*Takes `root` (`string`), `dir` (`string`), and `lang` (`TargetLang`); returns `{ ok: boolean; summary: string; where: string; }`.*

- **If** `lang` is "vibelang" or `lang` is "ts":
  - Calls `["src", "test"].filter((d) => fs.existsSync(path.join(root, dir, d)))` (as `code`).
  - Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no t…`.
- Sets `manifestName` to `"Anchor.toml"` when `lang` is "solana", otherwise `lang === "rust" ? "Cargo.toml" : lang === "pyth…`.
- Sets `dirsToCheck` to `["src", "tests", "test"]` when `lang` is "python", otherwise `lang === "solidity" ? ["src", "test"…`.
- Calls `dirsToCheck.filter((d) => fs.existsSync(path.join(root, dir, d)))` (as `code`).
- Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no $…`.

*Source: [pipeline.ts:956–981](../../../../packages/vibestack/src/pipeline.ts#L956-L981)*

### `startTypesAndProof(root, memory, config, dirs, ownerConfigs, specs, models, srcFiles, unproved, accept, proofSignal, proofTextsRead, observe?, filter?)`

*Takes `root` (`string`), `memory` (`Memory`), `config` (`ResolvedVibestackConfig`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (`Spec[]`), `models` (`Model[]`), `srcFiles` (`SrcFile[]`), `unproved` (`Record<string, Accepted | undefined>`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `proofSignal` (`AbortSignal`), `proofTextsRead` (`ReadonlyMap<string, string>`), optional `observe` (`StartPhase`), and optional `filter` (`{ readonly runTypes: boolean; readonly runProof: boolean; r…`); returns `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`.*

- Sets `runTypes` to `filter?.runTypes ?? true`.
- Sets `runProof` to `filter?.runProof ?? true`.
- Sets `frozen` to `filter?.frozen ?? (accept === "frozen")`.
- If `runProof`, calls `cleanPriorProofToolDirs(root)`.
- Sets `anyTypes` to `runTypes && dirs.some((dir) => ownerConfigs.get(dir)!.stages.types !== "skip")`.
- Sets `typed` to `observe?.("types")` when `anyTypes`, otherwise `undefined`.
- Sets `typechecks` to `[]` when `anyTypes` is missing or false, otherwise `dirs.map(async (dir): Promise<OwnerTypecheckResult> => { const own…`.
- If `typed`, reads `void Promise.allSettled(typechecks).then(() => typed())`.
- Sets `rootTypesIdx` to `dirs.indexOf("")` when `anyTypes`, otherwise `-1`.
- Sets `waitRootTypes` to `typechecks[rootTypesIdx]` when `rootTypesIdx` is at least `0` and `tsconfigMayIncludeGenProof(root)`, otherwise `…`.
- Sets `startProof` to `(): Promise<{ results: Result[]; ledger?: Record<string, Accepted> }> => { if (!run…`.
- Sets `proving` to `waitRootTypes.then(startProof, startProof)` when `waitRootTypes`, otherwise `startProof()`.
- Returns `{ anyTypes, typechecks, proving }`.

*Source: [pipeline.ts:983–1051](../../../../packages/vibestack/src/pipeline.ts#L983-L1051)*

### `buildReplaySteps(model, tested, loadDomain, opaqueTraces?)`

*Takes `model` (`Model`), `tested` (`NonNullable<Simulation["tested"]>`), `loadDomain` (`(name: string) => Promise<any>`), and optional `opaqueTraces` (`Simulation["opaqueTraces"]`); asynchronously returns `Promise<Step[][]>`.*

Awaits `loadDomain(model.name)` (as `domain`), sets `replayFrom` to `(traceEvents: readonly Record<string, unknown>[], tables?: Step["tables"]): Step[] …`, if `model.opaques.length` and `opaqueTraces?.length`, returns the result of `opaqueTraces.map(({ events, tables }) => replayFrom(events as Record<string, unknown>[]…`, and returns the result of `tested.traces.map((traceEvents) => replayFrom(traceEvents as Record<string, unknown>[]))`.

*Source: [pipeline.ts:1053–1077](../../../../packages/vibestack/src/pipeline.ts#L1053-L1077)*

### `runReplayBatchForLang(lang, reqs)`

*Takes `lang` (`TargetLang`) and `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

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

*Takes `root` (`string`), `ownerDirPrefix` (`string`), `ownerCfg` (`ResolvedOwnerConfig`), `entries` (`readonly TargetReplay[]`), `loadDomain` (`(name: string) => Promise<any>`), `memory` (`Memory`), and `frozen` (`boolean`); asynchronously returns `Promise<Result[]>`.*

- Sets `replayLangs` to `[]`.
- **For each `lang` in `ownerCfg.targets`:**
  - If `lang` is "vibelang" or `lang` is "ts" or `lang` is "specs-only", skips to the next iteration.
  - Awaits `loadTarget(lang)` (as `backend`).
  - If `backend?.replay`, appends `lang` to `replayLangs`.
- Returns `[]` if `replayLangs.length` is missing or false or `entries.length` is missing or false.
- Sets `projected` to `replayLangs.some((lang) => lang !== "rust" && lang !== "python") ? await Promise.al…`.
- Calls `entries.flatMap(({ spec, model, quintTraces }) => quintTraces ? [{ spec, model, traces:…` (as `observations`).
- Runs `replayLangs.map(async (lang): Promise<Result[]> => { const …` concurrently (as `perLangResults`).
- Returns the result of `perLangResults.flat()`.

*Source: [pipeline.ts:1109–1160](../../../../packages/vibestack/src/pipeline.ts#L1109-L1160)*

### `isCargoOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Returns `ownerCfg.targets.includes("rust") || ownerCfg.targets.includes("solana")`.

*Source: [pipeline.ts:1162–1164](../../../../packages/vibestack/src/pipeline.ts#L1162-L1164)*

### `runCustomShellCommand(command, cwd, mode)`

*Takes `command` (`string`), `cwd` (`string`), and `mode` (`TestProfile`); asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

- Sets `shell` to `"cmd"` when `process.platform` is "win32", otherwise `"sh"`.
- Sets `flag` to `"/c"` when `process.platform` is "win32", otherwise `"-c"`.
- Sets `env` to `{ ...process.env, ...(mode === "nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}), }`.
- Awaits `exec(shell, [flag, command], cwd, env)` (as `res`).
- Calls ``${res.stdout}\n${res.stderr}`.trim()` (as `output`).
- Returns `{ ok: res.status === 0 && !res.stopped, output: res.stopped ? `${res.stopped}\n${output}`…`.

*Source: [pipeline.ts:1166–1183](../../../../packages/vibestack/src/pipeline.ts#L1166-L1183)*

### `resolveCustomTestCommand(_ownerDir, ownerCfg)`

*Takes `_ownerDir` (`string`) and `ownerCfg` (`ResolvedOwnerConfig`); returns `string | undefined`.*

Returns `ownerCfg.testCommand` if `ownerCfg.testCommand`, then returns `undefined`.

*Source: [pipeline.ts:1185–1188](../../../../packages/vibestack/src/pipeline.ts#L1185-L1188)*

### `withNightlyEnv(mode, fn)`

*Takes `mode` (`TestProfile`) and `fn` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- If `mode` is not "nightly", returns the result of `fn()`.
- Sets `previous` to `process.env.VIBESTACK_NIGHTLY`.
- Updates `process.env.VIBESTACK_NIGHTLY = "1"`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `fn()`.
  **Always afterwards:**
    - **If** `previous` is missing:
      - Reads `delete process.env.VIBESTACK_NIGHTLY`.
    - **Otherwise:**
      - Updates `process.env.VIBESTACK_NIGHTLY = previous`.

*Source: [pipeline.ts:1190–1200](../../../../packages/vibestack/src/pipeline.ts#L1190-L1200)*

### `runOwnerVerifyStages(root, dirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraFiles, mode?, frozen?, srcFiles?)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (`Spec[]`), `modelsMap` (`ReadonlyMap<string, Model>`), `memory` (`Memory`), `within` (`(dir: string, r: Result) => Result`), `report` (`(r: Result) => void`), `manifestExtraFiles` (`Set<string>`), optional `mode` (`TestProfile`), optional `frozen` (`boolean`), and optional `srcFiles` (`readonly SrcFile[]`); asynchronously returns `Promise<boolean>`.*

- Awaits `withNightlyEnv(mode, () => allDone(dirs.map(async (dir) => { const ownerCfg = ownerConf…` (as `perDir`).
- Sets `cacheSafe` to `true`.
- **For each `item` in `perDir`:**
  - If `item.cacheSafe` is missing or false, updates `cacheSafe = false`.
  - **For each `f` in `item.extraFiles`:**
    - Calls `manifestExtraFiles.add(f)`.
  - **For each `r` in `item.emitted`:**
    - Calls `report(r)`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1202–1313](../../../../packages/vibestack/src/pipeline.ts#L1202-L1313)*

### `runOwnerTestsStages(ctx)`

*Takes `ctx` (`{ root: string; config: ResolvedVibestackConfig; dirs: read…`); asynchronously returns `Promise<boolean>`.*

- Sets `{ root, config, dirs, ownerConfigs, spe…` to `ctx`.
- **If** `!dirs.some((dir) => ownerConfigs.get(dir)!.stages.tests !== "skip")`:
  - Calls `skip("tests", "disabled by vibestack config")`.
  - Returns `true`.
- Calls `observe?.("tests")` (as `tested`).
- Sets `cacheSafe` to `true`.
- Sets `runsVitest` to `(dir: string) => { const cfg = ownerConfigs.get(dir); return dirs.includes(dir) && …`.
- Calls `Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, dirs.length * activePeer…` (as `maxWorkers`).
- Calls `Math.min(os.totalmem(), process.constrainedMemory() || Number.POSITIVE_INFINITY)` (as `usable`).
- Calls `Math.max(1, Math.floor(usable / TEST_PACKAGE_BYTES))` (as `packagesAtOnce`).
- **Runs with guaranteed cleanup:**
  - Awaits `withSpecDir(config.spec.dir, () => pool(dirs, async (dir): Promise<Reported<"tests" | "…` (as `allTestRows`).
  - **For let i = 0; i < dirs.length; i++:**
    - **For each `r` in `allTestRows[i]`:**
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns `cacheSafe`.
  **Always afterwards:** calls `tested?.()`.

*Source: [pipeline.ts:1315–1419](../../../../packages/vibestack/src/pipeline.ts#L1315-L1419)*

### `reportTypecheckResults(root, dirs, ownerConfigs, typechecks, within, report, manifestExtraFiles)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `typechecks` (`readonly Promise<OwnerTypecheckResult>[]`), `within` (`(dir: string, r: Result) => Result`), `report` (`(r: Result) => void`), and `manifestExtraFiles` (`Set<string>`); asynchronously returns `Promise<boolean>`.*

- Sets `cacheSafe` to `true`.
- Runs `typechecks` concurrently and collects every outcome (as `typesResults`).
- **For each `[i, dir]` in `dirs.entries()`:**
  - Calls `ownerConfigs.get(dir)` (as `ownerCfg`).
  - Sets `res` to `typesResults[i]`.
  - Sets `types` to `(ok: boolean, summary: string, detail = "", where = "src/ and test/") => report(wit…`.
  - **If** `res.status` is "rejected":
    - Throws `res.reason` if `res.reason instanceof InstallationChanged`.
    - Calls `targetLabelOf(ownerCfg.lang, ownerCfg.stages.types)` (as `compilerLabel`).
    - Calls `types(false, `the ${compilerLabel} compiler could not run`, indent(String(res.reason)))`.
  - **Otherwise:**
    - **If** `res.value.skipped` is missing or false:
      - **For each `entryItem` in `res.value.entries`:**
        - **If** `entryItem.outcome`:
          - Sets `outcome` to `entryItem.outcome`.
          - If `outcome.cacheable` is missing or false, updates `cacheSafe = false`.
          - **For each `f` in `outcome.extraFiles ?? []`:**
            - Calls `manifestExtraFiles.add(f)`.
          - Calls `types(outcome.ok, outcome.summary, indent((outcome.detail ?? "").trim()), outcome.where…`.
        - **Otherwise:**
          - **If** `entryItem.primary`:
            - Calls `missingManifestFallback(root, dir, entryItem.lang)` (as `fb`).
            - Calls `types(fb.ok, fb.summary, "", fb.where)`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1421–1455](../../../../packages/vibestack/src/pipeline.ts#L1421-L1455)*

### `createExploreScheduler(root, dirs, ownerConfigs, memory, mode, running, exploreSignal, observe?)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `memory` (`Memory`), `mode` (`TestProfile`), `running` (`Promise<unknown>[]`), `exploreSignal` (`AbortSignal`), and optional `observe` (`StartPhase`); returns `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`.*

- Sets `exploreRemembered` to `new Map<string, number>()`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")` (as `anyExplore`).
- Sets `explored` to `undefined` when `anyExplore` is missing or false, otherwise `observe?.("explore")`.
- Sets `launchFor` to `(dir: string): Promise<Reported<"explore" | "skipped">[]> => { const ownerCfg = own…`.
- Calls `dirs.map((dir) => { const ownerCfg = ownerConfigs.get(dir)!; if (ownerCfg.stages.explor…` (as `immediate`).
- Sets `finish` to `(): Promise<Reported<"explore" | "skipped">[][]> | undefined => { if (!anyExplore) …`.
- Returns `{ exploreRemembered, finish }`.

*Source: [pipeline.ts:1457–1499](../../../../packages/vibestack/src/pipeline.ts#L1457-L1499)*

### `resolveCheckFilter(only, config, owners)`

*Takes `only` (`readonly string[] | undefined`), `config` (`ResolvedVibestackConfig`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `ResolvedCheckFilter | { readonly error: Result; }`.*

- Returns `{}` if `!only?.length`.
- Sets `selectedStages` to `new Set<CheckStage>()`.
- Sets `selectedDirs` to `new Set<string>()`.
- Sets `byArea` to `new Map<string, string>()`.
- Sets `validOwnerLabels` to `new Set<string>()`.
- **For each `[area, cfg]` in `Object.entries(config.spec.ownerConfigs)`:**
  - Sets `prefix` to ``${cfg.dir}/`` when `cfg.dir`, otherwise `""`.
  - **If** `owners` already contains `prefix`:
    - Saves `area` in `byArea`.
    - Calls `validOwnerLabels.add(area)`.
    - If `cfg.dir`, calls `validOwnerLabels.add(cfg.dir)`.
- Sets `byBasename` to `new Map<string, string[]>()`.
- **For each `dir` in `owners.keys()`:**
  - **If** `dir` is missing or false:
    - Calls `validOwnerLabels.add("root")`.
    - Skips to the next iteration.
  - Calls `dir.slice(0, -1)` (as `trimmed`).
  - Calls `validOwnerLabels.add(trimmed)`.
  - Calls `path.posix.basename(trimmed)` (as `base`).
  - Sets `list` to `byBasename.get(base) ?? []`.
  - Appends `dir` to `list`.
  - Saves `base` in `byBasename`.
- Sets `matchOwner` to `(token: string): string | undefined => { if (token === "root" || token === ".") ret…`.
- Sets `unknownError` to `(tok: string): { readonly error: Result } => ({ error: { ok: false, stage: "model",…`.
- **For each `raw` in `only`:**
  - Calls `raw.trim()` (as `tok`).
  - If `tok` is missing or false, returns the result of `unknownError(raw)`.
  - **If** `tok` starts with `"stage:"`:
    - Calls `tok.slice("stage:".length)` (as `stageName`).
    - If `CHECK_STAGE_SET` does not contain `stageName`, returns the result of `unknownError(tok)`.
    - Calls `selectedStages.add(stageName as CheckStage)`.
  - **Otherwise:**
    - **If** `tok` starts with `"owner:"`:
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
- Sets `active` to `selectedDirs` when `selectedDirs.size`, otherwise `owners.keys()`.
- Returns `{ error: { ok: false, stage: "proof", summary: "no verifier selected for --only verify", …` if `selectedStages` already contains `"verify"` and `[...active].every((dir) => owners.get(dir)!.stages.verify === "none")`.
- Returns `{ ...(selectedStages.size ? { selectedStages } : {}), ...(selectedDirs.size ? { selectedD…`.

*Source: [pipeline.ts:1506–1583](../../../../packages/vibestack/src/pipeline.ts#L1506-L1583)*

### `stageNeedsFor(selectedStages?)`

*Takes optional `selectedStages` (`ReadonlySet<CheckStage>`); returns `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`.*

- Sets `needAlways` to `!selectedStages || selectedStages.has("always")`.
- Sets `needSometimes` to `!selectedStages || selectedStages.has("sometimes")`.
- Sets `needReplay` to `!selectedStages || selectedStages.has("replay")`.
- Sets `needTraces` to `!selectedStages || selectedStages.has("traces")`.
- Returns `{ needAlways, needSometimes, needReplay, needTraces, needSim: needAlways || needSometimes…`.

*Source: [pipeline.ts:1585–1603](../../../../packages/vibestack/src/pipeline.ts#L1585-L1603)*

### `runTracesStage(ctx)`

*Takes `ctx` (`{ root: string; dirs: string[]; scripts: Map<string, Record…`); asynchronously returns `Promise<boolean>`.*

- Sets `{ root, dirs, scripts, ownerConfigs, ma…` to `ctx`.
- Sets `cacheSafe` to `true`.
- Calls `observe?.("traces")` (as `traced`).
- **Runs with guaranteed cleanup:**
  - Reads `domainsLoaded ?? loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines…`.
  - Sets `tracesRemembered` to `new Map<string, number>()`.
  - Awaits `allDone(dirs.map(async (dir) => { const ownerCfg = ownerConfigs.get(dir)!; const backen…` (as `allTraceRows`).
  - **For let i = 0; i < dirs.length; i++:**
    - Sets `driverRows` to `allTraceRows[i].filter(([ok, , , , where]) => ok && (!!where?.startsWith("test/driv…`.
    - If `driverRows` exceeds `(tracesRemembered.get(dirs[i]) ?? 0)`, updates `cacheSafe = false`.
    - **For each `r` in `allTraceRows[i]`:**
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns `cacheSafe`.
  **Always afterwards:** calls `traced?.()`.

*Source: [pipeline.ts:1605–1655](../../../../packages/vibestack/src/pipeline.ts#L1605-L1655)*

### `settleSimulationsAndReplay(ctx)`

*Takes `ctx` (`{ root: string; frozen: boolean; activeDirs: readonly strin…`).*

- Sets `{ root, activeDirs, ownerConfigs, simul…` to `ctx`.
- Calls `loadConfig(root)` (as `config`).
- Sets `replayByOwner` to `new Map<string, TargetReplay[]>()`.
- **For each `{ spec, model, simulated }` in `simulations`:**
  - Sets `{ said, tested, opaqueTraces, quintTrac…` to `simulated`.
  - If `tested`, saves `model.name` in `machines`.
  - Sets `visibleSaid` to `selectedStages ? said.filter((r) => selectedStages.has(r.stage as CheckStage) || (!…`.
  - Calls `visibleSaid.forEach(report)`.
  - **If** `selectedStages` is missing or false:
    - Sets `ran` to `new Set(said.map((r) => r.stage))`.
    - Calls `(["sometimes", "replay"] as const).filter((s) => !ran.has(s) && (s !== "sometimes" || m…` (as `notRun`).
    - If `notRun.length` and `said.some((r) => !r.ok)`, calls `skip(`${notRun.join(" and ")} of ${spec.file}`, "simulation stopped at the failure abov…`.
  - If `needReplay` is missing or false or `!said.every((r) => r.ok)`, skips to the next iteration.
  - Sets `nativeDirs` to `ctx.replayOwners.get(spec.name) ?? []`.
  - **If** `nativeDirs.length` and `!quintTraces?.length`:
    - Calls `report({ ok: false, stage: "replay", summary: `${spec.file}: missing Quint observations…`.
    - Skips to the next iteration.
  - Calls `ownerFrom(root, spec.file, config.spec)` (as `owned`).
  - Sets `primary` to ``${owned}/`` when `owned`, otherwise `""`.
  - Sets `replayDirs` to `new Set(nativeDirs)`.
  - If `tested` and `activeDirs.includes(primary)`, calls `replayDirs.add(primary)`.
  - **For each `dir` in `replayDirs`:**
    - Sets `list` to `replayByOwner.get(dir) ?? []`.
    - Appends `{ spec, model, ...(dir === primary ? { tested, opaqueTraces…` to `list`.
    - Saves `dir` in `replayByOwner`.
- **If** `replayByOwner.size` exceeds `0`:
  - Calls `[...replayByOwner.entries()].map(([ownerDirPrefix, entries]) => { const task = (async (…` (as `replayTasks`).
  - Awaits `allDone(replayTasks)` (as `allReplays`).
  - **For each `replayResults` in `allReplays`:**
    - Calls `replayResults.forEach(report)`.

*Source: [pipeline.ts:1657–1723](../../../../packages/vibestack/src/pipeline.ts#L1657-L1723)*

### `finishExploreStage(dirs, explorePromise, exploreRemembered, within, toResult, report, skip)`

*Takes `dirs` (`readonly string[]`), `explorePromise` (`Promise<Reported[][]> | undefined`), `exploreRemembered` (`ReadonlyMap<string, number>`), `within` (`(dir: string, r: Result) => Result`), `toResult` (`(r: Reported) => Result`), `report` (`(r: Result) => void`), and `skip` (`(stages: string, why: string) => void`); asynchronously returns `Promise<boolean>`.*

- **If** `explorePromise` is missing or false:
  - Calls `skip("explore", "disabled by vibestack config")`.
  - Returns `true`.
- Sets `cacheSafe` to `true`.
- Sets `allExploreRows` to `explorePromise`.
- **For let i = 0; i < dirs.length; i++:**
  - Sets `exploredPages` to `allExploreRows[i].filter(([ok, stage]) => ok && stage === "explore").length`.
  - If `exploredPages` exceeds `(exploreRemembered.get(dirs[i]) ?? 0)`, updates `cacheSafe = false`.
  - **For each `r` in `allExploreRows[i]`:**
    - Calls `report(within(dirs[i], toResult(r)))`.
- Returns `cacheSafe`.

*Source: [pipeline.ts:1725–1746](../../../../packages/vibestack/src/pipeline.ts#L1725-L1746)*

### `namedStages(entries)`

*Takes `entries` (`readonly (readonly [boolean, string])[]`); returns `string[]`.*

Returns the result of `entries.filter(([need]) => need).map(([, name]) => name)`.

*Source: [pipeline.ts:1748–1749](../../../../packages/vibestack/src/pipeline.ts#L1748-L1749)*

### `joinStages(names)`

*Takes `names` (`readonly string[]`); returns `string`.*

Returns `names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[name…`.

*Source: [pipeline.ts:1750–1751](../../../../packages/vibestack/src/pipeline.ts#L1750-L1751)*

### `checkPrototype(root, dirs, specs, report)`

*Takes `root` (`string`), `dirs` (`string[] | undefined`), `specs` (`Spec[]`), and `report` (`(r: Result) => void`); returns `Citation[]`.*

- Calls `notesRow(root)` — A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read. (as `waiting`).
- If `waiting`, calls `report(waiting)`.
- Sets `bindings` to `[]`.
- Returns `bindings` if `dirs` is missing or false.
- **Tries the following:**
  - Calls `readStoryMarkup(root, dirs)` (as `markup`).
  - Returns `bindings` if `markup.bindings.length` is missing or false and `markup.errors.length` is missing or false.
  - Calls `attachCitationsToStories(extractStoriesFromSpecs(root, specs), citations(root, dirs), d…` (as `stories`).
  - Calls `storyLinkProblems(root, stories, markup)` (as `problems`).
  - **For each `story` in `stories`:**
    - **For each `mark` in `story.bindings`:**
      - Sets `at` to `mark.file + ":" + mark.line`.
      - Appends `{ spec: story.spec, heading: story.title, at }` to `bindings`.
      - Finds the matching item in `story.rules` ((r) => mark.quint && r.defs.includes(mark.quint)) (as `rule`).
      - If `rule`, appends `{ spec: story.spec, heading: rule.key, at }` to `bindings`.
  - Calls `report({ stage: "prototype", ok: !problems.length, summary: problems.length ? problems.…`.
  **If `error (error)` occurs:**
    - Calls `report({ stage: "prototype", ok: false, summary: "cannot read story links", detail: Str…`.
- Returns `bindings`.

*Source: [pipeline.ts:1753–1778](../../../../packages/vibestack/src/pipeline.ts#L1753-L1778)*

### `checkLocked(root, accept, loaded, log, mode, wrote, confirmReported, observe?, options?)`

*Takes `root` (`string`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `loaded` (`string`), `log` (`(result: Result) => void`), `mode` (`TestProfile`), `wrote` (`Map<string, string>`), `confirmReported` (`() => void`), optional `observe` (`StartPhase`), and optional `options` (`CheckOptions`); asynchronously returns `Promise<CheckManifestMeta | undefined>`.*

- Sets `skipTests` to `options?.skipTests === true`.
- Calls `observe?.("generation")` (as `generated`).
- Calls `profile(mode)` (as `{ seed }`).
- Sets `allOk` to `true`.
- Sets `report` to `(r: Result) => { allOk &&= r.ok; log(r); }`.
- Sets `skip` to `(stages: string, why: string) => report({ ok: true, stage: "skipped", summary: `${s…`.
- Calls `loadConfig(root)` (as `config`).
- Sets `memory` to `{ root, fresh: mode === "nightly", used: new Set() }`.
- Calls `Boolean(options?.only?.length)` (as `hasOnly`).
- Sets `recordable` to `accept === "reviews" || !config.signOff`.
- Sets `frozen` to `accept === "frozen"`.
- Sets `partial` to `hasOnly || skipTests`.
- Sets `records` to `!partial && recordable && !frozen`.
- Sets `guards` to `!partial && (records || accept === "unproved")`.
- Sets `specs` to `undefined`.
- Sets `srcFiles` to `undefined`.
- Sets `proofTextsRead` to `new Map<string, string>()`.
- Sets `guardSnap` to `undefined`.
- Sets `lock` to `undefined`.
- Sets `scripts` to `undefined`.
- Sets `dirs` to `undefined`.
- **Tries the following:**
  - Updates `dirs = codeDirs(root)`.
  - Updates `srcFiles = readSrc(root)`.
  - **For each `file` in `proofFiles(root)`:**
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
- Sets `{ selectedStages, selectedDirs }` to `resolvedFilter`.
- Calls `Boolean(selectedStages || selectedDirs)` (as `isFiltered`).
- Sets `activeDirs` to `dirs.filter((d) => selectedDirs.has(d))` when `selectedDirs`, otherwise `dirs`.
- Calls `nativeReplayOwners(root, specs, new Map(activeDirs.map((dir) => [dir, ownerConfigs.get(…` (as `replayOwners`).
- Sets `isActiveSpec` to `(spec: Spec): boolean => { if (!selectedDirs) return true; const owned = ownerFrom(…`.
- Calls `stageNeedsFor(selectedStages)` (as `{ needReplay, needTraces, needSim, need…`).
- Awaits `ensureTargetsLoaded(activeTargetLangs(ownerConfigs.values()))`.
- Sets `valid` to `[]`.
- Sets `models` to `[]`.
- Sets `machines` to `new Map<string, Machine>()`.
- Sets `simulations` to `[]`.
- Sets `proofWork` to `new AbortController()`.
- Sets `simulatedAll` to `undefined`.
- Sets `lastSimulation` to `undefined`.
- Sets `simulationSettled` to `observe && (() => { lastSimulation = performance.now(); })`.
- Sets `staged` to `new Map<string, string>()`.
- Sets `heldMap` to `new Map<string, Held>()`.
- Sets `failedSpecs` to `[]`.
- Sets `specsByName` to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `createDomainLoader(root, loaded, specsByName, staged)` (as `loadDomain`).
- Calls `path.join(root, SIMULATIONS)` (as `tracesDir`).
- If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
- **Tries the following:**
  - **For each `{ spec, model, held, error }` in `generating(memory, specs, root, staged)`:**
    - Sets `err` to `error`.
    - **If** `model` and `err` is missing or false and `!canSimulate(model)` and `model.ts.includes("export const ")`:
      - Tries to await `verifyDefinitionsLoad(memory, root, spec.name, specsByName, staged, loadDomain)`; if that fails, updates `err = e`.
    - **If** `model` is missing or false or `err`:
      - Throws `err` if `err instanceof InstallationChanged`.
      - Appends `spec.name` to `failedSpecs`.
      - Updates `Removes `path.join(root, "gen", `${spec.name}.ts`)` from `staged``.
      - Calls `report({ ok: false, stage: "model", summary: `${spec.file} is not a valid model`, detai…`.
      - If `needSim` and `isActiveSpec(spec)`, calls `skip(`always, sometimes and replay of ${spec.file}`, "it is not a valid model")`.
      - Skips to the next iteration.
    - Appends `spec` to `valid`.
    - If `held`, saves `spec.name` in `heldMap`.
    - If `model.kind` is missing or false, appends `model` to `models`.
    - Calls `report({ ok: true, stage: "model", summary: `${spec.file}: ${modelled(spec, model)}`, d…`.
    - If `needSim` is missing or false or `!canSimulate(model)` or `!isActiveSpec(spec)` and `!(needReplay && replayOwners.has(spec.name))`, skips to the next iteration.
    - If `observe` and `simulations.length` is missing or false, updates `simulatedAll = observe("simulation")`.
    - Calls `simulation(memory, spec, specs, model, () => loadDomain(spec.name), seed, replayOwners.…` (as `simulated`).
    - **If** `simulationSettled`:
      - Reads `void simulated.then(simulationSettled, simulationSettled)`.
    - **Otherwise:**
      - Calls `simulated.catch(() => {})`.
    - Appends `{ spec, model, simulated }` to `simulations`.
  **If `error (e)` occurs:**
    - Runs `simulations.map((s) => s.simulated)` concurrently and collects every outcome.
    - Throws `e`.
- Calls `publishGen(root, staged, false)`.
- **For each `name` in `failedSpecs`:**
  - Calls `keepLast(root, name)`.
- Sets `modelsMap` to `new Map(models.map((m) => [m.name, m]))`.
- Calls `mirrorGen(root, specs, undefined, staged, modelsMap)`.
- Awaits `emitTargetOwners(root, specs, modelsMap, undefined, heldMap)`.
- Calls `generated?.()`.
- Sets `within` to `(dir: string, r: Result): Result => (dir ? { ...r, summary: `${dir.slice(0, -1)}: $…`.
- Sets `result` to `([ok, stage, summary, detail = "", where]: Reported): Result => ({ ok, stage, summa…`.
- Sets `restates` to `"a stage above failed, and their failures would only restate it"`.
- Sets `ledger` to `undefined`.
- Sets `fullRun` to `false`.
- Sets `manifestSafe` to `true`.
- Sets `manifestExtraFiles` to `new Set<string>()`.
- Sets `collectedCitations` to `[]`.
- Sets `citationDirs` to `0`.
- Sets `activeValid` to `valid.filter(isActiveSpec)` when `selectedDirs`, otherwise `valid`.
- Sets `activeModels` to `selectedDirs ? models.filter((m) => { const spec = specsByName.get(m.name); return …`.
- Sets `activeSrcFiles` to `srcFiles.filter((u) => selectedDirs.has(codeDirOf(u.file, dirs)))` when `selectedDirs`, otherwise `…`.
- Sets `exploreWork` to `new AbortController()`.
- Calls `simulations.map((s) => s.simulated)` (as `running`).
- **If** `simulatedAll`:
  - Sets `end` to `simulatedAll`.
  - Reads `void Promise.allSettled(running).then(() => end(lastSimulation))`.
- Sets `threw` to `false`.
- **Tries the following:**
  - Sets `started` to `allOk && (needTypes || needProof) ? startTypesAndProof( root, memory, config, activ…`.
  - **If** `started`:
    - **For each `p` in `[...started.typechecks, started.proving]`:**
      - Appends `p.catch(() => {})` to `running`.
  - Awaits `settleSimulationsAndReplay({ root, frozen, activeDirs, ownerConfigs, simulations, repla…`.
  - **If** `allOk` is missing or false:
    - Sets `hasActiveVerify` to `Boolean(selectedStages?.has("verify")) || activeDirs.some((dir) => ownerConfigs.get…`.
    - Calls `namedStages([[needTypes, "types"], [needProof, "proof"], [needVerify && hasActiveVerify…` (as `skippedNames`).
    - If `skippedNames.length`, calls `skip(joinStages(skippedNames), restates)`.
  - **Otherwise:**
    - **If** `needTypes`:
      - **If** `!started?.anyTypes`:
        - Calls `skip("types", "disabled by vibestack config")`.
      - **Otherwise:**
        - If `!await reportTypecheckResults(root, activeDirs, ownerConfigs, started.typechecks, within, report, manifestExtraFiles)`, updates `manifestSafe = false`.
    - Sets `domainsLoaded` to `undefined`.
    - **If** `needTraces` and `allOk`:
      - Updates `domainsLoaded = loadConformanceDomains(root, activeDirs, scripts, ownerConf…`.
      - Appends `domainsLoaded.catch(() => {})` to `running`.
    - **If** `needProof` and `started`:
      - Sets `proofs` to `started.proving`.
      - Calls `proofs.results.forEach(report)`.
      - Updates `ledger = proofs.ledger`.
    - If `needVerify` and `allOk` and `!await runOwnerVerifyStages(root, activeDirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraF…`, updates `manifestSafe = false`.
    - **If** `needTests` or `needTraces` or `needExplore`:
      - **If** `allOk` is missing or false:
        - Calls `skip(joinStages(namedStages([[needTests, "tests"], [needTraces, "traces"], [needExplore…`.
      - **Otherwise:**
        - Sets `exploreScheduler` to `needExplore ? createExploreScheduler(root, activeDirs, ownerConfigs, memory, mode, …`.
        - Sets `testsPromise` to `needTests ? runOwnerTestsStages({ root, config, dirs: activeDirs, ownerConfigs, spe…`.
        - Appends `testsPromise.catch(() => {})` to `running`.
        - Sets `tracesPromise` to `needTraces ? runTracesStage({ root, dirs: activeDirs, scripts, ownerConfigs, machin…`.
        - Appends `tracesPromise.catch(() => {})` to `running`.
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
- Sets `prototypeDirs` to `discoverCodeDirs(root)` when `selectedStages` is missing or false or `selectedStages` already contains `"prototype"`, otherwise `undef…`.
- Calls `checkPrototype(root, prototypeDirs, specs, report)` (as `bindings`).
- If `needReview`, calls `reconcileReviewStage({ root, specs, valid: activeValid, srcFiles: activeSrcFiles, dirs:…`.
- **If** `selectedStages`:
  - Calls `CHECK_STAGES.filter((s) => s !== "model" && !selectedStages.has(s))` (as `omitted`).
  - If `omitted.length`, calls `skip(omitted.join(", "), "filtered by --only")`.
- Returns `allOk && fullRun && manifestSafe && !isFiltered ? buildCheckManifestMeta(root, dirs, scri…`.

*Source: [pipeline.ts:1780–2047](../../../../packages/vibestack/src/pipeline.ts#L1780-L2047)*

### `loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines, loadDomain)`

*Takes `root` (`string`), `dirs` (`string[]`), `scripts` (`Map<string, Record<string, string>>`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `machines` (`Map<string, Machine>`), and `loadDomain` (`(name: string) => Promise<Machine["domain"]>`).*

- Sets `domainsNeeded` to `new Set<string>()`.
- **For each `dir` in `dirs`:**
  - Calls `path.join(root, dir, TRACES)` (as `dirTraces`).
  - **If** `fs.existsSync(dirTraces)`:
    - **For each `file` in `fs.readdirSync(dirTraces)`:**
      - If `file` ends with `".jsonl"`, calls `domainsNeeded.add(file.split(".")[0])`.
  - **For each `entryItem` in `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scri…`:**
    - Calls `domainsNeeded.add(entryItem.specName)`.
- Returns if `domainsNeeded.size` is missing or false.
- Awaits `allDone([...domainsNeeded].map(async (name) => { const machine = machines.get(name); if…`.

*Source: [pipeline.ts:2049–2072](../../../../packages/vibestack/src/pipeline.ts#L2049-L2072)*

### `buildCheckManifestMeta(root, dirs, scripts, ownerConfigs, config, manifestExtraFiles, prototypeDirs)`

*Takes `root` (`string`), `dirs` (`string[]`), `scripts` (`Map<string, Record<string, string>>`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `config` (`ReturnType<typeof loadConfig>`), `manifestExtraFiles` (`Set<string>`), and `prototypeDirs` (`readonly string[]`); returns `CheckManifestMeta | undefined`.*

- **For each `dir` in `dirs`:**
  - Calls `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scripts.get(dir))` (as `ext`).
  - Returns `undefined` if `ext.some((d) => !d.config || !d.config.cache)`.
- Calls `fs.realpathSync(root)` (as `realRoot`).
- Calls `prototypeDirs.filter((dir) => !dirs.includes(dir)).map((dir) => path.resolve(realRoot, …` (as `workspaceDepDirs`).
- **For each `dir` in `dirs`:**
  - Calls `workspacePackages(path.join(root, dir), (directory) => { if (fs.realpathSync(directory)…`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")` (as `includeExplore`).
- Sets `other` to `otherToolBuild()` when `includeExplore`, otherwise `undefined`.
- **If** `other`:
  - **For each `file` in `other.scripts`:**
    - Calls `manifestExtraFiles.add(file)`.
- Returns `{ dirs, specConfig: config.spec, workspaceDepDirs, extraObservedFiles: [...manifestExtraF…`.

*Source: [pipeline.ts:2074–2098](../../../../packages/vibestack/src/pipeline.ts#L2074-L2098)*

### `reconcileReviewStage(ctx)`

*Takes `ctx` (`{ root: string; specs: Spec[]; valid: Spec[]; srcFiles: Src…`).*

- Sets `{ root, specs, valid, srcFiles, dirs, l…` to `ctx`.
- Sets `{ allOk }` to `ctx`.
- Calls `observe?.("review")` (as `reviewed`).
- Sets `locks` to `new Map(specs.map((spec) => [spec.file, lock.specs[spec.file] ?? {}]))`.
- Calls `citationLookup(root, citationDirs === dirs.length ? collectedCitations : undefined, ctx…` (as `citedAt`).
- Calls `valid.filter((spec) => !isStd(spec.file)).map((spec) => ({ spec, todo: pending(root, sp…` (as `todos`).
- Calls `pendingContracts(root, srcFiles, lock)` (as `contractsToDo`).
- Calls `pendingSpecs(root, specs, lock)` (as `removedSpecs`).
- Sets `review` to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Sets `recorded` to `(detail: string) => (accept === "reviews" ? "" : detail)`.
- Sets `moves` to `todos.some(({ todo }) => todo.length) || contractsToDo.length > 0 || removedSpecs.l…`.
- Calls `nextStepLabelsFor(root, loadConfig(root))` (as `{ checkCmd, acceptCmd }`).
- **If** `guardSnap` and `accept` or `moves`:
  - Tries to if `sourcesChanged(root, guardSnap, srcFiles)`, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, ` Run \`${checkCmd}\` again o…`; if that fails, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, indent((e as Error).message))`.
- Calls `todos.every(({ todo }) => !todo.some((t) => t.status === "story has no rules" || t.stat…` (as `formal`).
- Sets `record` to `records && allOk && formal`.
- Sets `recordExceptions` to `accept === "unproved" && allOk`.
- **If** `record`:
  - Calls `reviewedLock(root, specs, srcFiles, { ...lock, unproved: ledger ?? lock.unproved })` (as `nextLock`).
  - **If** `changesLedger(root, nextLock)`:
    - Calls `writeReviewLock(root, nextLock)`.
    - Saves `ledgerFile(root)` in `wrote`.
- **If** `ledger` and `record` or `recordExceptions`:
  - If `recordExceptions` and `record` is missing or false, calls `writeLedger(root, ledger, lock)`.
  - Sets `entries` to `(l: Record<string, Accepted | undefined>) => Object.entries(l).flatMap(([unit, a]) …`.
  - Sets `[before, after]` to `[entries(lock.unproved), entries(ledger)]`.
  - Calls `after.filter((x) => !before.includes(x))` (as `added`).
  - Calls `before.filter((x) => !after.includes(x))` (as `removed`).
  - Sets `line` to `(sign: string) => (x: string) => ` ${sign} ${x.replace(/ \[[^\]]*\]$/, "")}``.
  - If `recordExceptions` or `removed.length`, calls `report({ ok: true, stage: "proof", summary: `${path.relative(root, ledgerFile(root))}: …`.
- Calls `path.relative(root, ledgerFile(root))` (as `ledgerPath`).
- Sets `why` to `ctx.partial ? `a partial check cannot record reviews. Run the full \`${checkCmd}\``…`.
- **If** `ledger` and `record` is missing or false and `accept` is not "unproved":
  - **For each `[unit, was]` in `Object.entries(lock.unproved)`:**
    - Sets `stillUnproved` to `new Set(ledger[unit]?.unproved)`.
    - Calls `was.unproved.filter((x) => !stillUnproved.has(x))` (as `obsolete`).
    - If `obsolete.length`, calls `review(false, `${ledgerPath}: ${obsolete.length} obsolete simulated-only proof exceptio…`.
- Sets `items` to `(todo: Pending[], heading: string, show = showPending) => { const shown = moved(tod…`.
- **For each `{ spec, todo }` in `todos`:**
  - **If** `record` and `todo.length`:
    - Calls `review(true, `${spec.file}: recorded as reconciled: ${todo.map(pendingKey).join("; ")}`…`.
  - **Otherwise:**
    - Calls `review(!todo.length, todo.length ? `${spec.file}: ${todo.length} item(s) to reconcile, …`.
- Sets `removedList` to `(show: (p: Pending) => string) => removedSpecs.map((p) => " " + show(p)).join("\n")`.
- If `removedSpecs.length`, calls `review(record, record ? "removed specs recorded as reconciled" : `${removedSpecs.length…`.
- Calls `srcFiles.filter((u) => u.ts || u.python).map((u) => u.file)` (as `proved`).
- **For each `dir` in `new Set([...dirs, ...contractsToDo.map((t) => codeDirOf(t.w…`:**
  - Sets `src` to ``${dir}src/``.
  - Calls `contractsToDo.filter((t) => codeDirOf(t.where, dirs) === dir)` (as `todo`).
  - Sets `all` to `proved.filter((file) => codeDirOf(file, dirs) === dir).length`.
  - **If** `record` and `todo.length`:
    - Calls `review(true, `${src}: recorded as reconciled: ${todo.map((t) => t.where).join("; ")}`, …`.
  - **Otherwise:**
    - **If** `todo.length`:
      - Calls `review(false, `${src}: ${todo.length} contract(s) to reconcile, ${why}`, items(todo, "T…`.
    - **Otherwise:**
      - If `all`, calls `review(true, `${src}: the ${proved.some((file) => file.endsWith(".py") && codeDirOf(fil…`.
- Sets `drift` to `frozen && recordable && allOk && formal ? ledgerDrift(root, reviewedLock(root, spec…`.
- If `drift` is present, calls `review(false, `${ledgerPath}: a check would rewrite it, ${why}`, indent(drift), ledgerP…`.
- Calls `reviewed?.()`.

*Source: [pipeline.ts:2100–2202](../../../../packages/vibestack/src/pipeline.ts#L2100-L2202)*

### `init(root, optionsOrWarn?)`

Set up a project, preserving its content outside the marked Vibestack instructions.

*Takes `root` (`string`) and optional `optionsOrWarn` (`InitOptions | ((message: string) => void)`); returns `string[]`.*

Sets `options` to `{ warn: optionsOrWarn }` when `optionsOrWarn` is a function, otherwise `(optionsOrWarn ?? {…`, then returns the result of `initProject(root, options)`.

*Source: [pipeline.ts:2207–2210](../../../../packages/vibestack/src/pipeline.ts#L2207-L2210)*

### `newSpec(root, name?)`

Write a directory's index without replacing an existing specification.

*Takes `root` (`string`) and optional `name` (`string`); returns `string`.*

Returns the result of `createNewSpec(root, name, { badSpecName, specFiles, specName })`.

*Source: [pipeline.ts:2216–2218](../../../../packages/vibestack/src/pipeline.ts#L2216-L2218)*

### `heard(root, line)`

A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.

*Takes `root` (`string`) and `line` (`string`); returns `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`.*

- Sets `said` to `undefined`.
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

*Takes `root` (`string`) and `started` (`(child: ChildProcess) => void`); returns `Promise<CheckRound>`.*

- Calls `startAttached(process.execPath, [path.join(import.meta.dirname, `spec${path.extname(imp…` (as `child`).
- Runs `child.stderr!` through `process.stderr → { end: false }`.
- Calls `started(child)`.
- Sets `answer` to `undefined`.
- Calls `createInterface({ input: child.stdout! }).on("line", (line) => { const said = heard(roo…`.
- Returns `new Promise((settle) => { child.once("error", (error) => { console.error(`the check could…`.

*Source: [pipeline.ts:2241–2256](../../../../packages/vibestack/src/pipeline.ts#L2241-L2256)*

### `watch(root)`

Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.

*Takes `root` (`string`).*

- Sets `running` to `false`.
- Sets `timer` to `undefined`.
- Sets `checking` to `undefined`.
- Calls `path.join(root, "spec")` (as `specRoot`).
- Calls `ledgerFile(root)` (as `ledger`).
- Sets `checkPid` to `undefined`.
- Sets `pending` to `new Set<string | undefined>([undefined])`.
- Sets `known` to `new Map<string, string | undefined>()`.
- Sets `text` to `(file: string) => { try { return fs.readFileSync(file, "utf8"); } catch { return un…`.
- Sets `ownTemporary` to `(file: string) => /\.tmp$/.test(file) && !fs.existsSync(file) && [...known.keys()].…`.
- Sets `changedText` to `(file: string) => !ownTemporary(file) && (!known.has(file) || known.get(file) !== t…`.
- Sets `specFiles` to `() => { try { return fs.readdirSync(specRoot, { recursive: true, encoding: "utf8" }…`.
- Sets `inSpec` to `(file: string) => { const rel = path.relative(specRoot, file); return !path.isAbsol…`.
- Sets `respecified` to `() => [...pending].some((file) => file !== undefined && inSpec(file) && changedText…`.
- Sets `matters` to `() => [...pending].some((file) => file === undefined || changedText(file))`.
- Sets `seconds` to `(since: number) => ((Date.now() - since) / 1000).toFixed(1)`.
- Sets `once` to `async () => { running = true; while (matters()) { const started = Date.now(); conso…`.
- Sets `settle` to `() => { reconcile(); if (!running) void once(); else if (checking && respecified())…`.
- Sets `quietPolls` to `0`.
- Sets `soon` to `() => { quietPolls = 0; clearTimeout(timer); timer = setTimeout(settle, 200); }`.
- Reads `type WatchMode = "container" | "directory" | "tree";`.
- Sets `watched` to `new Map<string, { watcher: fs.FSWatcher; ino: number; mode: WatchMode }>()`.
- Sets `inode` to `(dir: string) => { try { return fs.statSync(path.join(root, dir)).ino; } catch { re…`.
- Sets `read` to `(dir: string) => { try { return fs.readdirSync(path.join(root, dir || "."), { withF…`.
- Sets `containers` to `["apps", "packages"]`.
- Sets `containerWatches` to `new Map<string, WatchMode>(containers.map((dir) => [dir, "container"]))`.
- Sets `directWatches` to `new Map<string, WatchMode>([[".", "directory"], ...containerWatches])`.
- Sets `dependencyWatches` to `new Map<string, WatchMode>()`.
- Sets `scanned` to `new Map<string, WatchMode>()`.
- Sets `attach` to `(dirs: ReadonlyMap<string, WatchMode>) => { scanned = new Map(dirs); for (const dir…`.
- Reads `type Scan = { files: Map<string, string>; packages: Map<string, string> };`.
- Sets `seen` to `{ files: new Map(), packages: new Map() }`.
- Sets `stamp` to `(file: string) => { try { return formatStamp(fs.lstatSync(file, { bigint: true }));…`.
- Sets `scan` to `(): Scan => { const now: Scan = { files: new Map(), packages: new Map() }; const wa…`.
- Sets `reconcile` to `() => { const now = scan(); let moved = false; for (const [before, after, file] of …`.
- Sets `poll` to `() => { const began = process.cpuUsage(); if (reconcile()) soon(); else quietPolls …`.
- Calls `(() => { try { return fs.realpathSync(root); } catch { return path.resolve(root); } })()` (as `realRoot`).
- Sets `refreshWatches` to `() => { const reached = new Map<string, WatchMode>(); try { const cfg = loadConfig(…`.
- Calls `poll()`.
- Awaits `once()`.

*Source: [pipeline.ts:2268–2481](../../../../packages/vibestack/src/pipeline.ts#L2268-L2481)*

### `generateFiles(root, output?, ownerName?)`

*Takes `root` (`string`), optional `output` (`string`), and optional `ownerName` (`string`); asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }>`.*

Awaits `withStableInstallation(async () => { const specs = readSpecs(root, undefined, ownerName…` (as `generated`), throws `generated.error` if `generated.error`, and returns `{ specs: generated.specs, models: generated.models, held: generated.heldMap, written: pub…`.

*Source: [pipeline.ts:2483–2504](../../../../packages/vibestack/src/pipeline.ts#L2483-L2504)*

### `regenerate(root)`

gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.

*Takes `root` (`string`); asynchronously returns `Promise<string[]>`.*

- Calls `lockProject(root)` — Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over. (as `release`).
- **Runs with guaranteed cleanup:**
  - Calls `Date.now()` (as `startedAtMs`).
  - Calls `path.join(cacheDirectory(root), "gen-manifest.json")` (as `manifestPath`).
  - Sets `before` to `genManifestInputs(root)` when `!isUnsure()`, otherwise `undefined`.
  - **If** `before` and `before.maxCtimeMs` is below `performance.timeOrigin`:
    - **Tries the following:**
      - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))` (as `saved`).
      - **If** `saved.version` is `GEN_MANIFEST_VERSION` and `saved.key` is `before.key` and `Array.isArray(saved.outputs)`:
        - Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…` (as `actual`).
        - Returns `[]` if `sameManifestOutputs(saved.outputs, actual)`.
      **On failure:** handles it with ``.
  - Awaits `generateFiles(root)` (as `{ specs, models, held, written, quintId…`).
  - Sets `changed` to `[ ...written, ...mirrorGen(root, specs, undefined, undefined, models), ...await emi…`.
  - If `before` and `quintId` and `!isUnsure()`, calls `writeGenManifest(root, before.key, startedAtMs)`.
  - Returns `changed`.
  **Always afterwards:** calls `release()`.

*Source: [pipeline.ts:2507–2533](../../../../packages/vibestack/src/pipeline.ts#L2507-L2533)*

### `generateOwner(root, name)`

*Takes `root` (`string`) and `name` (`string`).*

- Sets `specDir` to `loadConfig(root).spec.dir`.
- Sets `ownerDir` to `undefined` when `badSpecName(name)`, otherwise `owner(root, `${specDir}/${name}/`)`.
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

*Takes `args` (`readonly string[]`); returns `ParsedCheckArgs`.*

- Sets `dir` to `undefined`.
- Sets `json` to `false`.
- Sets `nightly` to `false`.
- Sets `frozen` to `false`.
- Sets `timings` to `false`.
- Sets `skipTests` to `false`.
- Sets `only` to `[]`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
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
            - **If** `arg` is "--only" or `arg` starts with `"--only="`:
              - Sets `raw` to `args[++i]` when `arg` is "--only", otherwise `arg.slice("--only=".length)`.
              - Throws `CliUsageError` if `raw` is missing or false or `arg` is "--only" and `raw` starts with `"-"`.
              - Calls `raw.split(",").map((part) => part.trim())` (as `tokens`).
              - Throws `CliUsageError` if `tokens.some((t) => !t)`.
              - Appends `...tokens` to `only`.
            - **Otherwise:**
              - **If** `arg` does not start with `"-"` and `dir` is missing or false:
                - Updates `dir = arg`.
              - **Otherwise:**
                - Throws `CliUsageError` (``check: unexpected argument ${arg}``).
- Returns `{ dir, json, nightly, frozen, timings, skipTests, only }`.

*Source: [pipeline.ts:2564–2596](../../../../packages/vibestack/src/pipeline.ts#L2564-L2596)*

### `main(argv?)`

The `spec` command, on `process.argv`.

*Takes optional `argv`.*

- Calls `process.cwd()` (as `root`).
- Sets `[command, ...args]` to `argv`.
- **If** `command` and `!["tasks", "create", "stories", "tokens", "emulate", "qa"].includes(command)`:
  - Calls `args.indexOf("--")` (as `sep`).
  - If `sep` is at least `0`, calls `args.splice(sep, 1)`.
- Sets `skipGenOnPack` to `args[1] === "--skip-gen-on-pack"`.
- Calls `args.slice(skipGenOnPack ? 2 : 1)` (as `installTasks`).
- Sets `installing` to `command === "gen" && args[0] === "--install" && installTasks.every((task) => /^(?:[…`.
- Sets `fits` to `(given: string[], allowed: string[][]) => allowed.some((a) => a.length === given.le…`.
- Sets `takes` to `(...allowed: string[][]) => fits(args, allowed)`.
- Sets `streamed` to `[]`.
- **Tries the following:**
  - Throws `Error` if `Number(process.versions.node.split(".")[0])` is below `NODE`.
  - **If** `installing`:
    - Sets `hosted` to `process.env.GITHUB_ACTIONS === "true"`.
    - Sets `job` to `process.env.GITHUB_JOB` when `hosted`, otherwise `undefined`.
    - Sets `fixture` to `job === "vibestack-fixture-selftests"`.
    - Sets `preparing` to `process.env.npm_lifecycle_event === "prepare"`.
    - Sets `skipPrepare` to `preparing && hosted && process.env.VIBESTACK_SKIP_PREPARE === "1"`.
    - Sets `precomputeInstall` to `preparing && job === "vibestack-precompute-simulations" && process.env.npm_command …`.
    - Sets `prerequisites` to `[]` when `precomputeInstall` or `skipPrepare`, otherwise `installTasks.filter((task) => !fixture || t…`.
    - **If** `prerequisites.length`:
      - Awaits `runTasks(root, prerequisites)` (as `code`).
      - **If** `code` is not `0`:
        - Updates `process.exitCode = code ?? 1`.
        - Returns.
    - Sets `packingTools` to `preparing && skipGenOnPack && process.env.npm_command === "pack"`.
    - Sets `nightlyCheck` to `preparing && hosted && process.env.npm_command === "install" && process.env.GITHUB_…`.
    - Returns if `fixture` or `precomputeInstall` or `skipPrepare` or `packingTools` or `nightlyCheck`.
    - Sets `genTarget` to `!fs.existsSync(path.join(root, "spec")) && fs.existsSync(path.join(root, "template"…`.
    - Updates `[command, ...args] = hosted ? ["tasks", "//#gen"] : ["gen", "--if-valid", ...gen…`.
  - **If** `command` is "gen" and `args[0]` is "--owner" and `args.length` is `2` or `args.length` is `3`:
    - Awaits `generateOwner(args[2] === undefined ? root : projectRoot(args[2]), args[1])`.
    - Returns.
  - Sets `options` to `{ gen: ["--if-valid"], accept: ["unproved", "--timings"], watch: [], link: [], doct…`.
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
            - Sets `parsedCheck` to `parseCheckArgs(args)` when `command` is "check", otherwise `undefined`.
            - Sets `targetRoot` to `projectRoot(parsedCheck.dir)` when `parsedCheck?.dir`, otherwise `root`.
            - Sets `json` to `parsedCheck.json` when `parsedCheck`, otherwise `false`.
            - Sets `timings` to `parsedCheck.timings` when `parsedCheck`, otherwise `args.includes("--timings")`.
            - Sets `accept` to `(parsedCheck.frozen && "frozen")` when `parsedCheck`, otherwise `(args.includes("unproved") ? "unpr…`.
            - Sets `checkMode` to `"nightly"` when `parsedCheck?.nightly`, otherwise `"normal"`.
            - Sets `checkOpts` to `parsedCheck && (parsedCheck.only.length || parsedCheck.skipTests) ? { ...(parsedChe…`.
            - Sets `finishTimings` to `startPhaseTimings()` when `timings`, otherwise `undefined`.
            - **Runs with guaranteed cleanup:**
              - Awaits `check( targetRoot, accept, (r) => { if (json) streamed.push(r); console.log(json ? JSON…` (as `{ ok, results, next: action, wrote }`).
              - Sets `next` to `parsedCheck?.dir && action !== "all green" && targetRoot !== process.cwd() ? `${act…`.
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
              - Sets `targetRoot` to `projectRoot(dir)` when `dir`, otherwise `root`.
              - Calls `initProject(targetRoot, initOpts)` (as `done`).
              - Calls `console.log(done.length ? `added: ${done.join(", ")}` : "nothing to add: everything is …`.
            - **Otherwise:**
              - **If** `command` is "link" and `takes([])`:
                - Sets `noted` to `false`.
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
    - Sets `summary` to `e.message` when `e instanceof Error`, otherwise `String(e)`.
    - **If** `command` is "check" and `!(e instanceof InstallationChanged)`:
      - Sets `next` to `e instanceof CliUsageError ? "correct the arguments using `vibestack --help` and re…`.
      - **If** `args.includes("--json")`:
        - Sets `failure` to `{ ok: false, stage: "check", summary, detail: "" }`.
        - Calls `console.log(JSON.stringify(failure))`.
        - Calls `console.log(JSON.stringify({ ok: false, results: [...streamed, failure], next, wrote: {…`.
      - **Otherwise:**
        - Calls `console.error(`${summary}\n\nnext: ${next}`)`.
    - **Otherwise:**
      - Calls `console.error(summary)`.
    - Updates `process.exitCode = e instanceof CliUsageError ? 2 : 1`.

*Source: [pipeline.ts:2599–2789](../../../../packages/vibestack/src/pipeline.ts#L2599-L2789)*
