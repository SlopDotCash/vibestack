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

Sets the check stages (`CHECK_STAGES`) to `[ "model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "v…`.

*Source: [pipeline.ts:47–50](../../../../packages/vibestack/src/pipeline.ts#L47-L50)*

### `NODE`

The Node these tools run on: the major release .nvmrc pins, and the root's `engines` floor.

*Returns `26`.*

Sets the node (`NODE`) to 26.

*Source: [pipeline.ts:64](../../../../packages/vibestack/src/pipeline.ts#L64)*

### `heldExploration(row)`

A held exploration's summary with its count of actions, which a time-bounded run does not repeat, left out.

*Takes `row` (`Result`); returns `string | undefined`.*

Returns whether the row's stage is "explore" and `row.ok` and `/^.+?: \d+ actions in /.test(row.summary) ? row.summ…`.

*Source: [pipeline.ts:66–67](../../../../packages/vibestack/src/pipeline.ts#L66-L67)*

### `agrees(row, shown)`

Whether a retried check's row says what the row already shown said. An exploration is bounded by time, not by its actions, so one that holds again agrees with one that held on the same page however many actions each took.

*Takes `row` (`Result`) and `shown` (`Result`).*

Returns whether `isDeepStrictEqual(row, shown)` or `(heldExploration(row)` is not `undefined && heldExploration(r…`.

*Source: [pipeline.ts:72–74](../../../../packages/vibestack/src/pipeline.ts#L72-L74)*

### `show`

*Returns `(r: Pick<Result, "ok" | "summary" | "detail"> & { stage: string; }) => string`.*

Sets the show to the show fast.

*Source: [pipeline.ts:75](../../../../packages/vibestack/src/pipeline.ts#L75)*

### `notesRow(root)`

A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.

*Takes `root` (`string`); returns `Result | undefined`.*

Calls `pendingNotes(root)`, calls `notesLine(root)`, and returns nothing (`undefined`) when the pending is missing or the summary is missing, otherwise returns `{ ok: false, stage: "prototype", summary, detail: "notes" in pending ? pending.notes.join…`.

*Source: [pipeline.ts:78–83](../../../../packages/vibestack/src/pipeline.ts#L78-L83)*

### `acceptable(results)`

Whether a check's review can be recorded: every stage but review passed, every story has rules and every rule has Quint.

*Takes `results` (`Result[]`); returns `boolean`.*

Returns `results.every((r) => r.ok || r.stage === "review") && !results.some((r) => !r.ok && /stor…`.

*Source: [pipeline.ts:89](../../../../packages/vibestack/src/pipeline.ts#L89)*

### `nextStep(results, signOff, frozen?, partial?, nightly?, checkCmd?, acceptCmd?, traceCmd?, targetLabel?)`

The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.

*Accepts props `results` (`Result[]`), `signOff` (`boolean`), optional `frozen` (`boolean`), optional `partial` (`boolean`), optional `nightly` (`boolean`), optional `checkCmd` (`string`), optional `acceptCmd` (`string`), optional `traceCmd` (`string`), and optional `targetLabel` (`string`); returns `string`.*

- Finds the entry in the results where its ok is missing and its stage is not "review".
- Sets the about to `` (${first.where})`` when `first?.where`, otherwise "".
- Sets the retry to ``${checkCmd}${frozen ? " --frozen" : ""}${nightly ? " --nightly" : ""}``.
- When the first exists:
  - Calls `/\b(?:kani|verus|halmos|kontrol|slither|aderyn|crosshair|trident|audit|custom verify|ve…`.
  - Sets the what to `{ model: first.summary.startsWith("unknown --only target") ? "select a stage or own…`.
  - Sets the saved to whether the first's stage is "traces" and `first.detail.match(/Saved as (\S+), which/)?.[1]`.
  - Sets the fix to `saved ? `it saved the counterexample ${saved}. Decide which side is wrong and fix t…`.
  - Sets the then to ", then run" when the first's stage is "prototype" and the first's where is the prototype notes (`PROTOTYPE_NOTES`), otherwise . ….
  - Returns ``${first.stage}${about} is the first ✗: ${fix}${then} \`${retry}\` again. Continue until …`.
- Returns `partial ? `the selected checks passed. Run \`${retry}\` now with all stages, owners and t…` if `results.every((r) => r.ok)`.
- Returns ``write the rules and Quint the review items ask for, then run \`${retry}\` again`` if `!acceptable(results)`.
- Returns ``a file the check read changed while it ran. Wait for the edit to finish and rerun \`${re…` if `results.some((r) => !r.ok && r.stage === "review" && r.summary.startsWith(SOURCES_CHANGED))`.
- Returns ``review is pending. Run \`${retry}\` with all stages, owners and tests before reconciling…` if the partial exists.
- Returns ``read each review item and compare prose, Quint and contracts. Run \`${acceptCmd}\` only …` when the sign off exists, otherwise returns `frozen ? `inspect the review and run \`${checkCmd}\` without --frozen to record it. Commi…`.

*Source: [pipeline.ts:92–159](../../../../packages/vibestack/src/pipeline.ts#L92-L159)*

### `nextStepLabelsFor(root, config?)`

*Takes `root` (`string`) and optional `config` (`ResolvedVibestackConfig`); returns `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`.*

- Calls `fs.existsSync(path.join(root, "package.json"))`.
- Sets the scripts to `packageScripts(root)` when the config exists and the has package exists, otherwise an empty object.
- Sets the command to `(name: string) => { const script = scripts[name]; if (typeof script === "string" &&…`.
- Sets the language to `config?.rootOwner.lang`.
- Sets the target label to "generated TypeScript" when the language is missing or the language is "vibelang" or the language is "ts", otherwise ``generated…`.
- Returns `{ checkCmd: command("check"), acceptCmd: command("accept"), traceCmd: hasPackage ? vibest…`.

*Source: [pipeline.ts:161–172](../../../../packages/vibestack/src/pipeline.ts#L161-L172)*

### `targetLabelOf(lang, fallback)`

*Takes `lang` (`TargetLang`) and `fallback` (`string`); returns `string`.*

Returns `getTarget(lang)?.label ?? (Object.hasOwn(TARGET_LABELS, lang) ? TARGET_LABELS[lang as Bui…`.

*Source: [pipeline.ts:174–176](../../../../packages/vibestack/src/pipeline.ts#L174-L176)*

### `activeTargetLangs(ownerConfigs)`

*Takes `ownerConfigs` (`Iterable<ResolvedOwnerConfig>`); returns `TargetLang[]`.*

- Sets the langs to whether `new Set<TargetLang>()`.
- Walks through each owner config in the owner configs:
  - Walks through each language in its targets:
    - If the language is not "specs-only", adds the language to the langs.
  - When its stages types is "tsc":
    - Adds "ts" to the langs.
  - Otherwise:
    - If its stages types is "vibelang", adds "vibelang" to the langs.
- Returns `[...langs]`.

*Source: [pipeline.ts:178–188](../../../../packages/vibestack/src/pipeline.ts#L178-L188)*

### `lockProject(root, cache?)`

Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.

*Takes `root` (`string`) and optional `cache` (`string`); returns `() => void`.*

Calls `path.join(openCache(root, cache), "lock")`, calls `tryLock(file)`, throws an error if the taken is a number, and returns the taken.

*Source: [pipeline.ts:191–196](../../../../packages/vibestack/src/pipeline.ts#L191-L196)*

### `generating(memory, specs, output?, staged?)`

Each spec's module written to gen/: its model as it is generated, or why it has none, and then its last module stays (units.ts, `keepLast`). The owners' gen/ follows once every module is written (units.ts, `mirrorGen`).

*Takes `memory` (`Memory`), `specs` (`Spec[]`), optional `output` (`string`), and optional `staged` (`Map<string, string>`); asynchronously returns `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`.*

- Reads `type Generated = { spec: Spec; model: Model; held?: Held; error?: undefined } | { spec:…`.
- Sets the models to whether `new Map<string, Model>()`.
- Calls `ownerConfigFor(output, "")`.
- Calls `typecheckAll(memory, specs, output, staged)`.
- Sets the built to whether `new Map<string, Promise<Generated>>()`.
- Walks through each spec in the specs:
  - Sets the needs to `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`.
  - Calls `needs.map((i) => built.get(i)).filter((p): p is NonNullable<typeof p> => p !== undefine…`.
  - Calls `(async (): Promise<Generated> => { if (depPromises.length) await Promise.all(depPromise…`.
  - Reads `void task.catch(() => {})`.
  - Saves its name in the built.
- Sets the kinds to `async () => new Map((await Promise.all(specs.filter(isKind).map((spec) => built.get…`.
- Sets the held to `new Map(specs.filter((spec) => spec.instances.length).map((spec) => [spec.name, bui…`.
- Calls `Promise.all(held.values()).then((all) => holdingAll(memory, specs, all.filter((h): h is…`.
- Sets the finished to `new Map(specs.map((spec) => [spec.name, built.get(spec.name)!.then(async (done): Pr…`.
- Walks through each task in `finished.values()`:
  - Reads `void task.catch(() => {})`.
- Runs with guaranteed cleanup:
  - Walks through each spec in the specs:
    - Reads `yield await finished.get(spec.name)!`.
  Always afterwards: runs `typed.values()` concurrently and collects every outcome.

*Source: [pipeline.ts:202–244](../../../../packages/vibestack/src/pipeline.ts#L202-L244)*

### `canSimulate(model)`

*Takes `model` (`Model`); returns `boolean`.*

Returns whether `!!model.stateType` or `!!model.laws.length` or `!!model.evals.length`.

*Source: [pipeline.ts:246](../../../../packages/vibestack/src/pipeline.ts#L246)*

### `modelled(spec, model)`

What a valid model holds, for its line of the report: a kind's types and rules, or how many of each role a spec defines.

*Takes `spec` (`Spec`) and `model` (`Model`); returns `string`.*

Returns whether ``a kind: ${model.kind.types.join(", ") || "no type"}, ${model.kind.rules.length} rule(s) …` if `model.kind`, sets the parts to `[[model.transitions.length, "transitions"], [model.always.length, "always"], [model…`, and returns parts.filter(([n]) => n).map((p) => p.join(" ")).join(", ") || "definitions only.

*Source: [pipeline.ts:249–253](../../../../packages/vibestack/src/pipeline.ts#L249-L253)*

### `precomputeSimulations(root, specs, targets)`

Warm the normal simulation actions for these module names in a disposable project, using a snapshot from readSpecs.

*Takes `root` (`string`), `specs` (`Spec[]`), and `targets` (`readonly string[]`); asynchronously returns `Promise<Result[]>`.*

Returns `(await precomputedSimulations(root, specs, targets)).results`.

*Source: [pipeline.ts:256–258](../../../../packages/vibestack/src/pipeline.ts#L256-L258)*

### `prepareSimulationReceipts(root, specs, targets, seedParent)`

Prepare the selected simulations and capture certified receipts for a trusted runner.

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and `seedParent` (`string`); asynchronously returns `Promise<SimulationPreparation>`.*

Awaits `precomputedSimulations(root, specs, targets, true)`, returns `{ results }` if `!captured?.receipts.size`, calls `writeSimulationSeed(seedParent, captured.receipts)`, and returns `captured.complete ? { results, seedDirectory: directory } : { results, partialDirectory: …`.

*Source: [pipeline.ts:264–269](../../../../packages/vibestack/src/pipeline.ts#L264-L269)*

### `writeSimulationSeed(parent, receipts)`

*Takes `parent` (`string`) and `receipts` (`ReadonlyMap<string, Uint8Array>`); returns `string`.*

- Calls `fs.mkdtempSync(path.join(path.resolve(parent), "simulation-receipts-"))`.
- Calls `path.join(owned, "writing")`.
- Calls `path.join(owned, "seed")`.
- Tries the following:
  - Calls `fs.mkdirSync(writing)`.
  - For each `[name, bytes]` in `receipts`:
    - Calls `fs.writeFileSync(path.join(writing, name), bytes, { flag: "wx" })`.
  - Calls `fs.renameSync(writing, seed)`.
  - Returns the seed.
  If `error (error)` occurs:
    - Calls `fs.rmSync(owned, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [pipeline.ts:271–284](../../../../packages/vibestack/src/pipeline.ts#L271-L284)*

### `selectSpecsWithImports(specs, targets)`

*Takes `specs` (`readonly Spec[]`) and `targets` (`readonly string[]`); returns `{ requested: Set<string>; selected: Map<string, Spec>; }`.*

- Sets the requested to `new Set(targets)`.
- Sets the by name to `new Map(specs.map((spec) => [spec.name, spec]))`.
- Sets the selected to whether `new Map<string, Spec>()`.
- Sets the include to `(name: string) => { if (selected.has(name)) return; const spec = byName.get(name); …`.
- Walks through each name in the requested:
  - Calls `include(name)`.
- Returns `requested` and `selected`.

*Source: [pipeline.ts:286–299](../../../../packages/vibestack/src/pipeline.ts#L286-L299)*

### `withSelectedSpecs(root, specs, targets, empty, work)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), `targets` (`readonly string[]`), `empty` (`T`), and `work` (`(requested: Set<string>, selected: Map<string, Spec>) => Pr…`); asynchronously returns `Promise<T>`.*

- Calls `selectSpecsWithImports(specs, targets)`.
- Returns the empty if the requested's size is missing.
- Calls `lockProject(root)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Runs with guaranteed cleanup:
  - Delegates to `withStableInstallation(() => work(requested, selected))`.
  Always afterwards: calls `release()`.

*Source: [pipeline.ts:301–316](../../../../packages/vibestack/src/pipeline.ts#L301-L316)*

### `nativeReplayOwners(root, specs, configs)`

*Takes `root` (`string`), `specs` (`readonly Spec[]`), and `configs` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `Map<string, string[]>`.*

- Sets the owners to whether `new Map<string, string[]>()`.
- Sets the native to `new Map([...configs].filter(([, cfg]) => cfg.targets.some((lang) => lang === "rust"…`.
- For each `[dir, names]` in `targetModules(root, specs, native)`:
  - Walks through each name in the names:
    - Sets the list to `owners.get(name) ?? []`.
    - Appends the directory to the list.
    - Saves the name in the owners.
- Returns the owners.

*Source: [pipeline.ts:318–329](../../../../packages/vibestack/src/pipeline.ts#L318-L329)*

### `precomputedSimulations(root, specs, targets, capture?)`

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and optional `capture` (`boolean`); asynchronously returns `Promise<{ results: Result[]; captured?: CapturedSimulation; }>`.*

Delegates to `withSelectedSpecs(root, specs, targets, { results: [] }, async (requested, selected) =>…`.

*Source: [pipeline.ts:331–368](../../../../packages/vibestack/src/pipeline.ts#L331-L368)*

### `CHECK_RUN`

One sequence even when an application loads more than one copy of the tools.

*Returns `typeof CHECK_RUN`.*

Calls `Symbol.for("vibestack.checkRun")`.

*Source: [pipeline.ts:371](../../../../packages/vibestack/src/pipeline.ts#L371)*

### `prepareProofReceipts(root, specs, targets, seedParent)`

Prepare the selected proofs and capture certified receipts for a trusted runner.

*Takes `root` (`string`), `specs` (`Spec[]`), `targets` (`readonly string[]`), and `seedParent` (`string`); asynchronously returns `Promise<SimulationPreparation>`.*

Delegates to `withSelectedSpecs(root, specs, targets, { results: [] }, async (_requested, selected) =…`.

*Source: [pipeline.ts:389–414](../../../../packages/vibestack/src/pipeline.ts#L389-L414)*

### `check(root, accept?, log?, mode?, options?)`

*Takes `root` (`string`), optional `accept` (`false | "frozen" | "reviews" | "unproved"`), optional `log` (`(result: Result) => void`), optional `mode` (`TestProfile`), and optional `options` (`CheckOptions`); asynchronously returns `Promise<{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }>`.*

- Sets the from tests to `process.env.SPEC_TESTS ? path.relative(process.env.SPEC_TESTS, fs.realpathSync(root…`.
- Throws an error if the from tests is present and `fromTests.split(path.sep)[0]` is not ".." and `!path.isAbsolute(fromTests)`.
- Sets the skip tests to whether the options' skip tests is true.
- Sets the wrote to whether `new Map<string, string>()`.
- Calls `Boolean(options?.only?.length)`.
- Throws an error if the skip tests exists or the has only exists and the accept is "reviews" or the accept is "unproved".
- When the accept is false and the mode is "normal" and the skip tests is missing and the has only is missing and the check phases' has subscribers is missing:
  - Calls `tryFastCheck(root)`.
  - When the fast hit exists:
    - Calls `notesRow(root)` (A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.).
    - Sets the results to `[...fastHit.results, waiting]` when the waiting exists, otherwise the fast hit's results.
    - Walks through each r in the results:
      - Calls `log?.(r)`.
    - Returns `waiting ? { ok: false, results, next: nextStep(results, { signOff: true, ...nextStepLabel…`.
- Sets the cache to nothing (`undefined`).
- Sets the loaded config to nothing (`undefined`).
- Sets the sign off to nothing (`undefined`).
- Tries the following:
  - Updates the cache to `cacheDirectory(root)`.
  - Updates the loaded config to `loadConfig(root)`.
  - Updates the sign off to the loaded config's sign off.
  If `error (error)` occurs:
    - Sets the result to `{ ok: false, stage: "model", summary: error instanceof Error ? error.message : Stri…`.
    - Sets the results to `[result]`.
    - Calls `log?.(result)`.
    - Returns whether `{ ok: false, results, next: nextStep(results, { signOff: true, frozen: accept` is `"frozen…`.
- Calls `nextStepLabelsFor(root, loadedConfig)`.
- Calls `lockProject(root, cache)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Calls `observePhases(root)`.
- Sets the reported to an empty list.
- Sets the attempt to `async () => { const checkStartedAtMs = Date.now(); // Separate module instances in …`.
- Calls `registerActivePeer()`.
- Runs with guaranteed cleanup:
  - Delegates to `withStableInstallation(attempt)`.
  Always afterwards:
    - Calls `leavePeer()`.
    - Calls `release()`.

*Source: [pipeline.ts:416–504](../../../../packages/vibestack/src/pipeline.ts#L416-L504)*

### `proofStage(root, memory, specs, models, srcFiles, accepted, accept, stopped, preReadProofs?, specDir?, scope?)`

The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.

*Takes `root` (`string`), `memory` (`Memory`), `specs` (`Spec[]`), `models` (`Model[]`), `srcFiles` (`SrcFile[]`), `accepted` (`Record<string, Accepted | undefined>`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `stopped` (`AbortSignal`), optional `preReadProofs` (`ReadonlyMap<string, string>`), optional `specDir` (`string`), and optional `scope` (`"project" | "shard"`); asynchronously returns `Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>`.*

- Sets the results to an empty list.
- Sets the said to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Returns `{ results }` if `stopped.aborted`.
- Sets the proof memory to `{ ...memory, actionSignal: stopped }`.
- Tries the following:
  - Sets the ledger to an empty object.
  - Calls `proofUnits(root, models, srcFiles)`.
  - For each `{ file, emptySpec }` in `strayProofFiles(root, units, models, scope)`:
    - Calls `said(false, emptySpec ? `${file} has nothing to prove: ${emptySpec} defines no type or …`.
  - Sets the dafny problem to whether the units is non-empty and `(await dafnyVersion()).problem`.
  - Throws an error if the dafny problem exists.
  - Calls `fs.readFileSync(LIB_FILE, "utf8")`.
  - Sets the write if changed to `(file: string, text: string) => { let existing: string | undefined; try { existing …`.
  - Reads `type ProofSummary = { total: number; unproved: string[]; exhausted: string[]; resting: …`.
  - Sets the referenced defs by unit to whether `new Map<string, Set<string>>()`.
  - Sets the proof texts to whether `new Map<string, string | undefined>()`.
  - Sets the used imports by unit to whether `new Map<string, ReturnType<typeof referencedImports<{ fn: string; def: string; from…`.
  - Walks through each u in the units:
    - Sets the proof text to `preReadProofs.get(u.proofFile)` when the pre read proofs exists and `!isStd(u.proofFile)`, otherwise `(() => { co…`.
    - Saves its unit in the proof texts.
    - Calls `referencedImports(proofText, u.imports.lemmas)`.
    - Saves its unit in the used imports by unit.
    - For each `{ def, from }` in `usedImports`:
      - Looks up the from in the referenced defs by unit.
      - If the set is missing, saves the from in the referenced defs by unit.
      - Adds the def to the set.
  - Sets the proved to whether `new Map<string, ProofSummary>()`.
  - Sets the unit meanings to whether `new Map<string, string>()`.
  - Sets the running to whether `new Map<string, Promise<ProofSummary | undefined>>()`.
  - Sets the remembering to whether `new Map<string, Promise<boolean>>()`.
  - Calls `createBatchAuditor()`.
  - Sets the running proofs to 0.
  - Sets the dafny cores to `() => Math.min(4, Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, ru…`.
  - Walks through each u in the units:
    - Looks up its unit in the proof texts.
    - Looks up its unit in the used imports by unit.
    - Sets the meaning to its meaning.
    - Saves its unit in the unit meanings.
    - Sets the used library to "" when the proof text is missing, otherwise libraryFor(lib, proofText) ?? ".
    - Sets the cache unit to `{ unit: u.unit, src: u.src, proofFile: u.proofFile, ...(usedImports.length ? { impo…`.
    - Calls `JSON.stringify(cacheUnit)`.
    - Sets the recalled to nothing (`undefined`).
    - Saves its unit in the remembering.
    - Sets the proving to `(axioms: Offered[], discarded?: () => boolean, signal: AbortSignal = stopped) => re…`.
    - Saves its unit in the running.
  - Awaits `allDone(units.map((u) => running.get(u.unit)!))`.
  - Returns `{ results }` if `stopped.aborted`.
  - Calls `path.join(root, "gen/proof")`.
  - Sets the kept proof files to whether `new Set<string>()`.
  - Sets the kept proof dirs to whether `new Set<string>([path.join(proofRoot, ".shared")])`.
  - Sets the specs by unit to `new Map(specs.map((s) => [`${s.name}.ts`, s]))`.
  - Walks through each u in the units:
    - Looks up its unit in the proved.
    - Calls `proofPaths(u.unit)`.
    - Calls `path.join(root, unitDir)`.
    - Calls `path.join(root, logFile)`.
    - Calls `path.join(root, dfy)`.
    - Calls `path.join(root, scaffold)`.
    - Adds the abs directory to the kept proof dirs.
    - Adds the abs log to the kept proof files.
    - Adds the dfy file to the kept proof files.
    - If `proof.hasScaffold`, adds the abs scaffold to the kept proof files.
    - Looks up its unit in the unit meanings.
    - Sets the was to `accepted[u.unit]`.
    - Sets the valid to the was' unproved when its source is missing and the was' text is the meaning, otherwise an empty list.
    - Sets the outdated to whether the was exists and the was' text is not `meaning ? `; the ${was.unproved.length} accepted earlier were a…`.
    - Calls `proof.unproved.filter((x) => !valid.includes(x))`.
    - Sets the retained to the proof's unproved when the accept is "unproved", otherwise `valid.filter((x) => proof.unproved.include…`.
    - If its source is missing and `retained.length`, updates `ledger[u.unit] = { text: meaning, unproved: retained }`.
    - Sets the start to `proof.hasScaffold ? `\n their lemmas without a body yet, each with one to start fro…`.
    - Sets the named to `(xs: string[]) => { const spec = specsByUnit.get(u.unit); const words = new Set(xs.…`.
    - Sets the listed to `(xs: string[]) => indent(xs.map((x) => x + (proof.exhausted.includes(x) ? " [the pr…`.
    - Calls `u.rests.flatMap((r) => (proved.get(r)?.unproved.length ? [`${proved.get(r)!.unproved.le…`.
    - Sets the assuming to `(assumed.length ? `, assuming the obligations that are simulated only (${assumed.jo…`.
    - When `proof.errors.length`:
      - Calls `said(false, `${u.unit}: Dafny could not check it (full output in ${logFile}, final Dafn…`.
    - Otherwise:
      - When `u.src` and `proof.unproved.length`:
        - Calls `said(false, `${u.unit}: ${proof.unproved.length} of ${proof.total} obligations not prov…`.
      - Otherwise:
        - When `fresh.length` and the accept is not "unproved":
          - Calls `nextStepLabelsFor(root, loadConfig(root))`.
          - Calls `said(false, `${u.unit}: ${fresh.length} of ${proof.total} obligations not proved${outda…`.
        - Otherwise:
          - Calls `said(true, `${u.unit}: ${proof.unproved.length ? `${proof.total} obligations, of which …`.
  - When the scope is "project" and `fs.existsSync(proofRoot)`:
    - When the units' length is missing:
      - Calls `fs.rmSync(proofRoot, { recursive: true, force: true })`.
    - Otherwise:
      - Walks through each item in `fs.readdirSync(proofRoot, { withFileTypes: true })`:
        - Calls `path.join(proofRoot, item.name)`.
        - When `item.isDirectory()`:
          - If the kept proof dirs does not contain the full, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - Otherwise:
          - If the kept proof files does not contain the full, calls `fs.rmSync(full, { force: true })`.
  - Returns `{ results, ...(results.every((r) => r.ok) ? { ledger } : {}) }`.
  If `error (e)` occurs:
    - Throws `e` if `e instanceof InstallationChanged`.
    - If the stopped's aborted is missing, calls `said(false, (e as Error).message)`.
    - Returns `{ results }`.

*Source: [pipeline.ts:511–744](../../../../packages/vibestack/src/pipeline.ts#L511-L744)*

### `checkPhases`

Calls `channel("vibestack:check:phase")`.

*Source: [pipeline.ts:751](../../../../packages/vibestack/src/pipeline.ts#L751)*

### `observePhases(root)`

*Takes `root` (`string`); returns `{ start: StartPhase; finish: () => void; } | undefined`.*

- Returns if the check phases' has subscribers is missing.
- Calls `performance.now()`.
- Sets the check started at to `performance.timeOrigin + started`.
- Sets the open to whether `new Set<EndPhase>()`.
- **`start(phase)`:**
  - Sets the publish to `(event: "start" | "end", at: number) => checkPhases.publish({ root, checkStartedAt,…`.
  - Sets the end to `(at = performance.now()) => { if (open.delete(end)) publish("end", at); }`.
  - Adds the end to the open.
  - Calls `publish("start", performance.now())`.
  - Returns the end.
- **`finish()`:**
  - Walks through each end in the open:
    - Calls `end()`.

*Source: [pipeline.ts:753–770](../../../../packages/vibestack/src/pipeline.ts#L753-L770)*

### `srcStampEntries(root, scanDirs)`

*Takes `root` (`string`) and `scanDirs` (`readonly string[]`); returns `[string, string][]`.*

Delegates to `scanDirs .flatMap((dir) => filesUnder(root, `${dir}src`)) .filter((f) => POLYGLOT_SRC_E…`.

*Source: [pipeline.ts:775–783](../../../../packages/vibestack/src/pipeline.ts#L775-L783)*

### `readGeneratedModuleText(root, name, staged)`

*Takes `root` (`string`), `name` (`string`), and `staged` (`ReadonlyMap<string, string>`); returns `string | undefined`.*

- Calls `path.join(root, "gen", `${name}.ts`)`.
- Looks up the gen file in the staged.
- Returns the from staged if the from staged is present.
- Calls `path.join(cacheDirectory(root), "oracle", `${name}.ts`)`.
- If `fs.existsSync(oracleFile)`, delegates to `fs.readFileSync(oracleFile, "utf8")`.
- If `fs.existsSync(genFile)`, delegates to `fs.readFileSync(genFile, "utf8")`.
- Returns nothing (`undefined`).

*Source: [pipeline.ts:785–793](../../../../packages/vibestack/src/pipeline.ts#L785-L793)*

### `createDomainLoader(root, loaded, specsByName, staged)`

*Takes `root` (`string`), `loaded` (`string`), `specsByName` (`ReadonlyMap<string, Spec>`), and `staged` (`ReadonlyMap<string, string>`); returns `(name: string) => Promise<any>`.*

- Sets the ready to false.
- Sets the written to whether `new Set<string>()`.
- Sets the modules to whether `new Map<string, Promise<any>>()`.
- Sets the ensure files to `(name: string) => { if (written.has(name)) return; written.add(name); if (!ready) {…`.
- Looks up the name in the modules.
- When the pending is missing:
  - Calls `ensureFiles(name)`.
  - Updates the pending to `import(pathToFileURL(path.join(loaded, `${name}.ts`)).href)`.
  - Saves the name in the modules.
- Returns the pending.

*Source: [pipeline.ts:795–826](../../../../packages/vibestack/src/pipeline.ts#L795-L826)*

### `takeGuardSnapshot(root, config, dirs, proofTextsRead, projectSpecFiles)`

*Takes `root` (`string`), `config` (`ReturnType<typeof loadConfig>`), `dirs` (`readonly string[]`), `proofTextsRead` (`ReadonlyMap<string, string>`), and `projectSpecFiles` (`readonly string[]`); returns `GuardSnapshot`.*

Returns `{ specConfigKey: JSON.stringify(config.spec), specDigests: projectSpecFiles.map((file): […`.

*Source: [pipeline.ts:835–842](../../../../packages/vibestack/src/pipeline.ts#L835-L842)*

### `sourcesChanged(root, snap, srcFiles)`

*Takes `root` (`string`), `snap` (`GuardSnapshot`), and `srcFiles` (`readonly SrcFile[]`); returns `boolean`.*

- Sets the specs changed to whether `JSON.stringify(loadConfig(root).spec)` is not the snap's spec config key or `!sameEntries(snap.s…`.
- Sets the proofs changed to `!sameEntries(snap.proofDigests, proofFiles(root).map((file): [string, string] => [f…`.
- Calls `codeDirs(root)`.
- Calls `srcStampEntries(root, afterDirs)`.
- Sets the non ts changed to `!sameEntries( snap.srcStamps.filter(([f]) => NON_TS_SRC_EXT.test(f)), afterStamps.f…`.
- Sets the source changed to whether the non ts changed exists or `(!sameEntries(snap.srcStamps, afterStamps) && !isDeepStrictEqual(re…`.
- Returns whether the specs changed exists or the source changed exists or the proofs changed exists.

*Source: [pipeline.ts:844–856](../../../../packages/vibestack/src/pipeline.ts#L844-L856)*

### `ledgerDrift(root, next, lock)`

What a recording check would change in the ledger on disk, which `check --frozen` refuses: the entries that differ, or undefined when it would write nothing.

*Takes `root` (`string`), `next` (`ReviewLock`), and `lock` (`ReviewLock`); returns `string | undefined`.*

Returns nothing (`undefined`) if `!changesLedger(root, next)`, sets the differs to `(now: Record<string, unknown>, was: Record<string, unknown>) => [...new Set([...Obj…`, sets the entries to `[...differs(next.specs, lock.specs), ...differs(next.contracts, lock.contracts), ..…`, and returns entries.length ? entries.join("\n") : "the file is missing or laid out otherwise.

*Source: [pipeline.ts:859–865](../../../../packages/vibestack/src/pipeline.ts#L859-L865)*

### `verifyDefinitionsLoad(memory, root, name, specsByName, staged, loadDomain)`

*Takes `memory` (`Memory`), `root` (`string`), `name` (`string`), `specsByName` (`ReadonlyMap<string, Spec>`), `staged` (`ReadonlyMap<string, string>`), and `loadDomain` (`(name: string) => Promise<any>`).*

- Sets the closure to an empty list.
- Sets the seen to whether `new Set<string>()`.
- Sets the walk to `(n: string) => { if (seen.has(n)) return; seen.add(n); const s = specsByName.get(n)…`.
- Calls `walk(name)`.
- Awaits `remembered(memory, entry(root, "simulate", `load ${name}`, { modules: closure.join(",")…`.

*Source: [pipeline.ts:875–891](../../../../packages/vibestack/src/pipeline.ts#L875-L891)*

### `cleanPriorProofToolDirs(root)`

*Takes `root` (`string`).*

- Calls `path.join(root, "gen", "proof")`.
- Returns if `!fs.existsSync(proofRoot)`.
- Walks through each unit in `fs.readdirSync(proofRoot, { withFileTypes: true })`:
  - When `unit.isDirectory()` or its name starts with ".":
    - Calls `path.join(proofRoot, unit.name)`.
    - Walks through each item in `fs.readdirSync(unitDir, { withFileTypes: true })`:
      - If `item.isDirectory()`, calls `fs.rmSync(path.join(unitDir, item.name), { recursive: true, force: true })`.

*Source: [pipeline.ts:893–903](../../../../packages/vibestack/src/pipeline.ts#L893-L903)*

### `tsconfigMayIncludeGenProof(root)`

*Takes `root` (`string`); returns `boolean`.*

- Calls `path.join(root, "tsconfig.json")`.
- Returns false if `!fs.existsSync(file)`.
- Tries the following:
  - Calls `fs.readFileSync(file, "utf8") .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\/…`.
  - Calls `JSON.parse(raw)`.
  - Returns false if `Array.isArray(parsed.exclude)` and `parsed.exclude.some((e) => typeof e === "string" && /^(?:\.\/)?gen(?:\/proof)?(?:\/\*+|\/)?$/.test(e))`.
  - Returns false if `Array.isArray(parsed.files)` and `!Array.isArray(parsed.include)`.
  - Returns true if `!Array.isArray(parsed.include)`.
  - Delegates to `parsed.include.some((p) => { if (typeof p !== "string") return true; const norm = p.rep…`.
  On failure:
    - Returns true.

*Source: [pipeline.ts:905–926](../../../../packages/vibestack/src/pipeline.ts#L905-L926)*

### `ownerForTargetLang(ownerCfg, targetLang)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`) and `targetLang` (`TargetLang`); returns `ResolvedOwnerConfig`.*

Returns the owner config if the target language is the owner config's language, sets the types mode to "vibelang" when the target language is "vibelang", otherwise whether `targetLang === "ts" ? "tsc" : targetLang =…`, and returns `{ ...ownerCfg, lang: targetLang, stages: { ...ownerCfg.stages, types: typesMode }, }`.

*Source: [pipeline.ts:940–954](../../../../packages/vibestack/src/pipeline.ts#L940-L954)*

### `missingManifestFallback(root, dir, lang)`

*Takes `root` (`string`), `dir` (`string`), and `lang` (`TargetLang`); returns `{ ok: boolean; summary: string; where: string; }`.*

- When the language is "vibelang" or the language is "ts":
  - Calls `["src", "test"].filter((d) => fs.existsSync(path.join(root, dir, d)))`.
  - Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no t…`.
- Sets the manifest name to "Anchor.toml" when the language is "solana", otherwise whether `lang === "rust" ? "Cargo.toml" : lang === "pyth…`.
- Sets the dirs to check to `["src", "tests", "test"]` when the language is "python", otherwise whether the language is `"solidity" ? ["src", "test"…`.
- Calls `dirsToCheck.filter((d) => fs.existsSync(path.join(root, dir, d)))`.
- Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no $…`.

*Source: [pipeline.ts:956–981](../../../../packages/vibestack/src/pipeline.ts#L956-L981)*

### `startTypesAndProof(root, memory, config, dirs, ownerConfigs, specs, models, srcFiles, unproved, accept, proofSignal, proofTextsRead, observe?, filter?)`

*Takes `root` (`string`), `memory` (`Memory`), `config` (`ResolvedVibestackConfig`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (`Spec[]`), `models` (`Model[]`), `srcFiles` (`SrcFile[]`), `unproved` (`Record<string, Accepted | undefined>`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `proofSignal` (`AbortSignal`), `proofTextsRead` (`ReadonlyMap<string, string>`), optional `observe` (`StartPhase`), and optional `filter` (`{ readonly runTypes: boolean; readonly runProof: boolean; r…`); returns `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`.*

- Sets the run types to `filter?.runTypes ?? true`.
- Sets the run proof to `filter?.runProof ?? true`.
- Sets the frozen to whether `filter?.frozen ?? (accept` is `"frozen")`.
- If the run proof exists, calls `cleanPriorProofToolDirs(root)`.
- Sets the any types to `runTypes && dirs.some((dir) => ownerConfigs.get(dir)!.stages.types !== "skip")`.
- Sets the typed to `observe?.("types")` when the any types exists, otherwise nothing (`undefined`).
- Sets the typechecks to an empty list when the any types is missing, otherwise `dirs.map(async (dir): Promise<OwnerTypecheckResult> => { const own…`.
- If the typed exists, reads `void Promise.allSettled(typechecks).then(() => typed())`.
- Sets the root types index to `dirs.indexOf("")` when the any types exists, otherwise -1.
- Sets the wait root types to the entry for the root types index in typechecks when the root types index is at least 0 and `tsconfigMayIncludeGenProof(root)`, otherwise `…`.
- Sets the start proof to `(): Promise<{ results: Result[]; ledger?: Record<string, Accepted> }> => { if (!run…`.
- Sets the proving to `waitRootTypes.then(startProof, startProof)` when the wait root types exists, otherwise `startProof()`.
- Returns `anyTypes`, `typechecks`, and `proving`.

*Source: [pipeline.ts:983–1051](../../../../packages/vibestack/src/pipeline.ts#L983-L1051)*

### `buildReplaySteps(model, tested, loadDomain, opaqueTraces?)`

*Takes `model` (`Model`), `tested` (`NonNullable<Simulation["tested"]>`), `loadDomain` (`(name: string) => Promise<any>`), and optional `opaqueTraces` (`Simulation["opaqueTraces"]`); asynchronously returns `Promise<Step[][]>`.*

Awaits `loadDomain(model.name)`, sets the replay from to whether `(traceEvents: readonly Record<string, unknown>[], tables?: Step["tables"]): Step[] …`, if `model.opaques.length` and `opaqueTraces?.length`, delegates to `opaqueTraces.map(({ events, tables }) => replayFrom(events as Record<string, unknown>[]…`, and delegates to `tested.traces.map((traceEvents) => replayFrom(traceEvents as Record<string, unknown>[]))`.

*Source: [pipeline.ts:1053–1077](../../../../packages/vibestack/src/pipeline.ts#L1053-L1077)*

### `runReplayBatchForLang(lang, reqs)`

*Takes `lang` (`TargetLang`) and `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

- Returns an empty list if the reqs is empty.
- When the language is "rust":
  - Awaits `import("./targets/rust.ts")`.
  - Delegates to `replayRustBatch(reqs)`.
- When the language is "python":
  - Awaits `import("./targets/python.ts")`.
  - Delegates to `replayPythonBatch(reqs)`.
- When the language is "solana":
  - Awaits `import("./targets/solana.ts")`.
  - Delegates to `replaySolanaBatch(reqs)`.
- Awaits `loadTarget(lang)`.
- Returns an empty list if `!backend?.replay`.
- Runs `reqs.map((req) => backend.replay!(req))` concurrently.

*Source: [pipeline.ts:1079–1099](../../../../packages/vibestack/src/pipeline.ts#L1079-L1099)*

### `replayTargetGroup(root, ownerDirPrefix, ownerCfg, entries, loadDomain, memory, frozen)`

*Takes `root` (`string`), `ownerDirPrefix` (`string`), `ownerCfg` (`ResolvedOwnerConfig`), `entries` (`readonly TargetReplay[]`), `loadDomain` (`(name: string) => Promise<any>`), `memory` (`Memory`), and `frozen` (`boolean`); asynchronously returns `Promise<Result[]>`.*

- Sets the replay langs to an empty list.
- Walks through each language in the owner config's targets:
  - When `!(lang === "vibelang" || lang === "ts" || lang === "specs-only")`:
    - Awaits `loadTarget(lang)`.
    - If `backend?.replay`, appends the language to the replay langs.
- Returns an empty list if the replay langs' length is missing or the entries' length is missing.
- Sets the projected to `replayLangs.some((lang) => lang !== "rust" && lang !== "python") ? await Promise.al…`.
- Calls `entries.flatMap(({ spec, model, quintTraces }) => quintTraces ? [{ spec, model, traces:…`.
- Runs `replayLangs.map(async (lang): Promise<Result[]> => { const …` concurrently.
- Delegates to `perLangResults.flat()`.

*Source: [pipeline.ts:1109–1160](../../../../packages/vibestack/src/pipeline.ts#L1109-L1160)*

### `isCargoOwner(ownerCfg)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns `boolean`.*

Returns whether `ownerCfg.targets.includes("rust")` or `ownerCfg.targets.includes("solana")`.

*Source: [pipeline.ts:1162–1164](../../../../packages/vibestack/src/pipeline.ts#L1162-L1164)*

### `runCustomShellCommand(command, cwd, mode)`

*Takes `command` (`string`), `cwd` (`string`), and `mode` (`TestProfile`); asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

- Sets the shell to "cmd" when the process' platform is "win32", otherwise "sh".
- Sets the flag to "/c" when the process' platform is "win32", otherwise "-c".
- Sets the environment to whether `{ ...process.env, ...(mode` is `"nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}), }`.
- Awaits `exec(shell, [flag, command], cwd, env)`.
- Calls ``${res.stdout}\n${res.stderr}`.trim()`.
- Returns whether `{ ok: res.status === 0 && !res.stopped, output: res.stopped ? `${res.stopped}\n${output}`…`.

*Source: [pipeline.ts:1166–1183](../../../../packages/vibestack/src/pipeline.ts#L1166-L1183)*

### `resolveCustomTestCommand(_ownerDir, ownerCfg)`

*Takes `_ownerDir` (`string`) and `ownerCfg` (`ResolvedOwnerConfig`); returns `string | undefined`.*

Returns the owner config's test command when `ownerCfg.testCommand`, otherwise returns nothing (`undefined`).

*Source: [pipeline.ts:1185–1188](../../../../packages/vibestack/src/pipeline.ts#L1185-L1188)*

### `withNightlyEnv(mode, fn)`

*Takes `mode` (`TestProfile`) and `fn` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- If the mode is not "nightly", delegates to `fn()`.
- Sets the previous to the process's environment vibestack nightly.
- Updates `process.env.VIBESTACK_NIGHTLY = "1"`.
- Runs with guaranteed cleanup:
  - Delegates to `fn()`.
  Always afterwards:
    - When the previous is missing:
      - Reads `delete process.env.VIBESTACK_NIGHTLY`.
    - Otherwise:
      - Updates `process.env.VIBESTACK_NIGHTLY = previous`.

*Source: [pipeline.ts:1190–1200](../../../../packages/vibestack/src/pipeline.ts#L1190-L1200)*

### `runOwnerVerifyStages(root, dirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraFiles, mode?, frozen?, srcFiles?)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (`Spec[]`), `modelsMap` (`ReadonlyMap<string, Model>`), `memory` (`Memory`), `within` (`(dir: string, r: Result) => Result`), `report` (`(r: Result) => void`), `manifestExtraFiles` (`Set<string>`), optional `mode` (`TestProfile`), optional `frozen` (`boolean`), and optional `srcFiles` (`readonly SrcFile[]`); asynchronously returns `Promise<boolean>`.*

- Awaits `withNightlyEnv(mode, () => allDone(dirs.map(async (dir) => { const ownerCfg = ownerConf…`.
- Sets the cache safe to true.
- Walks through each item in the per directory:
  - If its cache safe is missing, updates the cache safe to false.
  - Walks through each f in its extra files:
    - Adds the f to the manifest extra files.
  - Walks through each r in its emitted:
    - Calls `report(r)`.
- Returns the cache safe.

*Source: [pipeline.ts:1202–1313](../../../../packages/vibestack/src/pipeline.ts#L1202-L1313)*

### `runOwnerTestsStages(ctx)`

*Takes `ctx` (`{ root: string; config: ResolvedVibestackConfig; dirs: read…`); asynchronously returns `Promise<boolean>`.*

- Sets `{ root, config, dirs, ownerConfigs, spe…` to the ctx.
- When `!dirs.some((dir) => ownerConfigs.get(dir)!.stages.tests !== "skip")`:
  - Calls `skip("tests", "disabled by vibestack config")`.
  - Returns true.
- Calls `observe?.("tests")`.
- Sets the cache safe to true.
- Sets the runs vitest to `(dir: string) => { const cfg = ownerConfigs.get(dir); return dirs.includes(dir) && …`.
- Calls `Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, dirs.length * activePeer…`.
- Calls `Math.min(os.totalmem(), process.constrainedMemory() || Number.POSITIVE_INFINITY)`.
- Calls `Math.max(1, Math.floor(usable / TEST_PACKAGE_BYTES))`.
- Runs with guaranteed cleanup:
  - Awaits `withSpecDir(config.spec.dir, () => pool(dirs, async (dir): Promise<Reported<"tests" | "…`.
  - For let i = 0; i < dirs.length; i++:
    - Walks through each r in the entry for the i in allTestRows:
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns the cache safe.
  Always afterwards: calls `tested?.()`.

*Source: [pipeline.ts:1315–1419](../../../../packages/vibestack/src/pipeline.ts#L1315-L1419)*

### `reportTypecheckResults(root, dirs, ownerConfigs, typechecks, within, report, manifestExtraFiles)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `typechecks` (`readonly Promise<OwnerTypecheckResult>[]`), `within` (`(dir: string, r: Result) => Result`), `report` (`(r: Result) => void`), and `manifestExtraFiles` (`Set<string>`); asynchronously returns `Promise<boolean>`.*

- Sets the cache safe to true.
- Runs `typechecks` concurrently and collects every outcome.
- For each `[i, dir]` in `dirs.entries()`:
  - Looks up the directory in the owner configs.
  - Sets the response to the entry for the i in typesResults.
  - Sets the types to `(ok: boolean, summary: string, detail = "", where = "src/ and test/") => report(wit…`.
  - When the response's status is "rejected":
    - Throws `res.reason` if `res.reason instanceof InstallationChanged`.
    - Calls `targetLabelOf(ownerCfg.lang, ownerCfg.stages.types)`.
    - Calls `types(false, `the ${compilerLabel} compiler could not run`, indent(String(res.reason)))`.
  - Otherwise:
    - When the response's value skipped is missing:
      - Walks through each entry item in the response's value entries:
        - When `entryItem.outcome`:
          - Sets the outcome to its outcome.
          - If the outcome's cacheable is missing, updates the cache safe to false.
          - Walks through each f in `outcome.extraFiles ?? []`:
            - Adds the f to the manifest extra files.
          - Calls `types(outcome.ok, outcome.summary, indent((outcome.detail ?? "").trim()), outcome.where…`.
        - Otherwise:
          - When `entryItem.primary`:
            - Calls `missingManifestFallback(root, dir, entryItem.lang)`.
            - Calls `types(fb.ok, fb.summary, "", fb.where)`.
- Returns the cache safe.

*Source: [pipeline.ts:1421–1455](../../../../packages/vibestack/src/pipeline.ts#L1421-L1455)*

### `createExploreScheduler(root, dirs, ownerConfigs, memory, mode, running, exploreSignal, observe?)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `memory` (`Memory`), `mode` (`TestProfile`), `running` (`Promise<unknown>[]`), `exploreSignal` (`AbortSignal`), and optional `observe` (`StartPhase`); returns `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`.*

- Sets the explore remembered to whether `new Map<string, number>()`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")`.
- Sets the explored to nothing (`undefined`) when the any explore is missing, otherwise `observe?.("explore")`.
- Sets the launch for to `(dir: string): Promise<Reported<"explore" | "skipped">[]> => { const ownerCfg = own…`.
- Calls `dirs.map((dir) => { const ownerCfg = ownerConfigs.get(dir)!; if (ownerCfg.stages.explor…`.
- Sets the finish to `(): Promise<Reported<"explore" | "skipped">[][]> | undefined => { if (!anyExplore) …`.
- Returns `exploreRemembered` and `finish`.

*Source: [pipeline.ts:1457–1499](../../../../packages/vibestack/src/pipeline.ts#L1457-L1499)*

### `resolveCheckFilter(only, config, owners)`

*Takes `only` (`readonly string[] | undefined`), `config` (`ResolvedVibestackConfig`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `ResolvedCheckFilter | { readonly error: Result; }`.*

- Returns an empty object if `!only?.length`.
- Sets the selected stages to whether `new Set<CheckStage>()`.
- Sets the selected dirs to whether `new Set<string>()`.
- Sets the by area to whether `new Map<string, string>()`.
- Sets the valid owner labels to whether `new Set<string>()`.
- For each `[area, cfg]` in `Object.entries(config.spec.ownerConfigs)`:
  - Sets the prefix to ``${cfg.dir}/`` when `cfg.dir`, otherwise "".
  - When the owners already contains the prefix:
    - Saves the area in the by area.
    - Adds the area to the valid owner labels.
    - If `cfg.dir`, adds the config's directory to the valid owner labels.
- Sets the by basename to whether `new Map<string, string[]>()`.
- Walks through each directory in `owners.keys()`:
  - When the directory is missing:
    - Adds "root" to the valid owner labels.
    - Skips to the next iteration.
  - Calls `dir.slice(0, -1)`.
  - Adds the trimmed to the valid owner labels.
  - Calls `path.posix.basename(trimmed)`.
  - Sets the list to `byBasename.get(base) ?? []`.
  - Appends the directory to the list.
  - Saves the base in the by basename.
- Sets the match owner to `(token: string): string | undefined => { if (token === "root" || token === ".") ret…`.
- Sets the unknown error to `(tok: string): { readonly error: Result } => ({ error: { ok: false, stage: "model",…`.
- Walks through each raw in the only:
  - Calls `raw.trim()`.
  - If the tok is missing, delegates to `unknownError(raw)`.
  - When the tok starts with "stage:":
    - Calls `tok.slice("stage:".length)`.
    - If the check stage set (`CHECK_STAGE_SET`) does not contain the stage name, delegates to `unknownError(tok)`.
    - Adds `stageName as CheckStage` to the selected stages.
  - Otherwise:
    - When the tok starts with "owner:":
      - Calls `matchOwner(tok.slice("owner:".length))`.
      - If the owner hit is missing, delegates to `unknownError(tok)`.
      - Adds the owner hit to the selected dirs.
    - Otherwise:
      - When the check stage set (`CHECK_STAGE_SET`) already contains the tok:
        - Adds `tok as CheckStage` to the selected stages.
      - Otherwise:
        - Calls `matchOwner(tok)`.
        - If the owner hit is missing, delegates to `unknownError(tok)`.
        - Adds the owner hit to the selected dirs.
- Sets the active to the selected dirs when `selectedDirs.size`, otherwise `owners.keys()`.
- Returns `{ error: { ok: false, stage: "proof", summary: "no verifier selected for --only verify", …` when the selected stages already contains "verify" and `[...active].every((dir) => owners.get(dir)!.stages.verify === "none")`, otherwise returns `{ ...(selectedStages.size ? { selectedStages } : {}), ...(selectedDirs.size ? { selectedD…`.

*Source: [pipeline.ts:1506–1583](../../../../packages/vibestack/src/pipeline.ts#L1506-L1583)*

### `stageNeedsFor(selectedStages?)`

*Takes optional `selectedStages` (`ReadonlySet<CheckStage>`); returns `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`.*

- Sets the need always to whether the selected stages is missing or the selected stages already contains "always".
- Sets the need sometimes to whether the selected stages is missing or the selected stages already contains "sometimes".
- Sets the need replay to whether the selected stages is missing or the selected stages already contains "replay".
- Sets the need traces to whether the selected stages is missing or the selected stages already contains "traces".
- Returns whether `{ needAlways, needSometimes, needReplay, needTraces, needSim: needAlways || needSometimes…`.

*Source: [pipeline.ts:1585–1603](../../../../packages/vibestack/src/pipeline.ts#L1585-L1603)*

### `runTracesStage(ctx)`

*Takes `ctx` (`{ root: string; dirs: string[]; scripts: Map<string, Record…`); asynchronously returns `Promise<boolean>`.*

- Sets `{ root, dirs, scripts, ownerConfigs, ma…` to the ctx.
- Sets the cache safe to true.
- Calls `observe?.("traces")`.
- Runs with guaranteed cleanup:
  - Reads `domainsLoaded ?? loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines…`.
  - Sets the traces remembered to whether `new Map<string, number>()`.
  - Awaits `allDone(dirs.map(async (dir) => { const ownerCfg = ownerConfigs.get(dir)!; const backen…`.
  - For let i = 0; i < dirs.length; i++:
    - Sets the driver rows to `allTraceRows[i].filter(([ok, , , , where]) => ok && (!!where?.startsWith("test/driv…`.
    - If the driver rows exceeds `(tracesRemembered.get(dirs[i]) ?? 0)`, updates the cache safe to false.
    - Walks through each r in the entry for the i in allTraceRows:
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns the cache safe.
  Always afterwards: calls `traced?.()`.

*Source: [pipeline.ts:1605–1655](../../../../packages/vibestack/src/pipeline.ts#L1605-L1655)*

### `settleSimulationsAndReplay(ctx)`

*Takes `ctx` (`{ root: string; frozen: boolean; activeDirs: readonly strin…`).*

- Sets `{ root, activeDirs, ownerConfigs, simul…` to the ctx.
- Calls `loadConfig(root)`.
- Sets the replay by owner to whether `new Map<string, TargetReplay[]>()`.
- For each `{ spec, model, simulated }` in `simulations`:
  - Sets `{ said, tested, opaqueTraces, quintTrac…` to the simulated.
  - If the tested exists, saves the model's name in the machines.
  - Sets the visible said to `selectedStages ? said.filter((r) => selectedStages.has(r.stage as CheckStage) || (!…`.
  - Calls `visibleSaid.forEach(report)`.
  - When the selected stages is missing:
    - Sets the ran to `new Set(said.map((r) => r.stage))`.
    - Calls `(["sometimes", "replay"] as const).filter((s) => !ran.has(s) && (s !== "sometimes" || m…`.
    - If `notRun.length` and `said.some((r) => !r.ok)`, calls `skip(`${notRun.join(" and ")} of ${spec.file}`, "simulation stopped at the failure abov…`.
  - When the need replay exists or `!said.every((r) => r.ok)`:
    - Sets the native dirs to `ctx.replayOwners.get(spec.name) ?? []`.
    - When `nativeDirs.length` and `!quintTraces?.length`:
      - Calls `report({ ok: false, stage: "replay", summary: `${spec.file}: missing Quint observations…`.
      - Skips to the next iteration.
    - Calls `ownerFrom(root, spec.file, config.spec)`.
    - Sets the primary to ``${owned}/`` when the owned exists, otherwise "".
    - Sets the replay dirs to `new Set(nativeDirs)`.
    - If the tested exists and `activeDirs.includes(primary)`, adds the primary to the replay dirs.
    - Walks through each directory in the replay dirs:
      - Sets the list to `replayByOwner.get(dir) ?? []`.
      - Appends whether `{ spec, model, ...(dir` is `primary ? { tested, opaqueTraces…` to the list.
      - Saves the directory in the replay by owner.
- When the replay by owner's size exceeds 0:
  - Calls `[...replayByOwner.entries()].map(([ownerDirPrefix, entries]) => { const task = (async (…`.
  - Awaits `allDone(replayTasks)`.
  - Walks through each replay results in the all replays:
    - Calls `replayResults.forEach(report)`.

*Source: [pipeline.ts:1657–1723](../../../../packages/vibestack/src/pipeline.ts#L1657-L1723)*

### `finishExploreStage(dirs, explorePromise, exploreRemembered, within, toResult, report, skip)`

*Takes `dirs` (`readonly string[]`), `explorePromise` (`Promise<Reported[][]> | undefined`), `exploreRemembered` (`ReadonlyMap<string, number>`), `within` (`(dir: string, r: Result) => Result`), `toResult` (`(r: Reported) => Result`), `report` (`(r: Result) => void`), and `skip` (`(stages: string, why: string) => void`); asynchronously returns `Promise<boolean>`.*

- When the explore promise is missing:
  - Calls `skip("explore", "disabled by vibestack config")`.
  - Returns true.
- Sets the cache safe to true.
- Sets the all explore rows to the explore promise.
- For let i = 0; i < dirs.length; i++:
  - Sets the explored pages to `allExploreRows[i].filter(([ok, stage]) => ok && stage === "explore").length`.
  - If the explored pages exceeds `(exploreRemembered.get(dirs[i]) ?? 0)`, updates the cache safe to false.
  - Walks through each r in the entry for the i in allExploreRows:
    - Calls `report(within(dirs[i], toResult(r)))`.
- Returns the cache safe.

*Source: [pipeline.ts:1725–1746](../../../../packages/vibestack/src/pipeline.ts#L1725-L1746)*

### `namedStages(entries)`

*Takes `entries` (`readonly (readonly [boolean, string])[]`); returns `string[]`.*

Delegates to `entries.filter(([need]) => need).map(([, name]) => name)`.

*Source: [pipeline.ts:1748–1749](../../../../packages/vibestack/src/pipeline.ts#L1748-L1749)*

### `joinStages(names)`

*Takes `names` (`readonly string[]`); returns `string`.*

Returns whether the names' length is at most `1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[name…`.

*Source: [pipeline.ts:1750–1751](../../../../packages/vibestack/src/pipeline.ts#L1750-L1751)*

### `checkPrototype(root, dirs, specs, report)`

*Takes `root` (`string`), `dirs` (`string[] | undefined`), `specs` (`Spec[]`), and `report` (`(r: Result) => void`); returns `Citation[]`.*

- Calls `notesRow(root)` (A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.).
- If the waiting exists, calls `report(waiting)`.
- Sets the bindings to an empty list.
- Returns the bindings if the dirs is missing.
- Tries the following:
  - Calls `readStoryMarkup(root, dirs)`.
  - Returns the bindings if the markup's bindings length is missing and the markup's errors length is missing.
  - Calls `attachCitationsToStories(extractStoriesFromSpecs(root, specs), citations(root, dirs), d…`.
  - Calls `storyLinkProblems(root, stories, markup)`.
  - Walks through each story in the stories:
    - Walks through each mark in its bindings:
      - Sets the at to `mark.file + ":" + mark.line`.
      - Appends `{ spec: story.spec, heading: story.title, at }` to the bindings.
      - Finds the entry in the story's rules where `mark.quint` and `r.defs.includes(mark.quint)`.
      - If the rule exists, appends `{ spec: story.spec, heading: rule.key, at }` to the bindings.
  - Calls `report({ stage: "prototype", ok: !problems.length, summary: problems.length ? problems.…`.
  If `error (error)` occurs:
    - Calls `report({ stage: "prototype", ok: false, summary: "cannot read story links", detail: Str…`.
- Returns the bindings.

*Source: [pipeline.ts:1753–1778](../../../../packages/vibestack/src/pipeline.ts#L1753-L1778)*

### `checkLocked(root, accept, loaded, log, mode, wrote, confirmReported, observe?, options?)`

*Takes `root` (`string`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `loaded` (`string`), `log` (`(result: Result) => void`), `mode` (`TestProfile`), `wrote` (`Map<string, string>`), `confirmReported` (`() => void`), optional `observe` (`StartPhase`), and optional `options` (`CheckOptions`); asynchronously returns `Promise<CheckManifestMeta | undefined>`.*

- Sets the skip tests to whether the options' skip tests is true.
- Calls `observe?.("generation")`.
- Calls `profile(mode)`.
- Sets the all ok to true.
- Sets the report to `(r: Result) => { allOk &&= r.ok; log(r); }`.
- Sets the skip to `(stages: string, why: string) => report({ ok: true, stage: "skipped", summary: `${s…`.
- Calls `loadConfig(root)`.
- Sets the memory to whether `{ root, fresh: mode` is `"nightly", used: new Set() }`.
- Calls `Boolean(options?.only?.length)`.
- Sets the recordable to whether the accept is "reviews" or the config's sign off is missing.
- Sets the frozen to accept === "frozen.
- Sets the partial to whether the has only exists or the skip tests exists.
- Sets the records to whether the partial is missing and the recordable exists and the frozen is missing.
- Sets the guards to whether the partial is missing and the records exists or the accept is "unproved".
- Sets the specs to nothing (`undefined`).
- Sets the source files to nothing (`undefined`).
- Sets the proof texts read to whether `new Map<string, string>()`.
- Sets the guard snap to nothing (`undefined`).
- Sets the lock to nothing (`undefined`).
- Sets the scripts to nothing (`undefined`).
- Sets the dirs to nothing (`undefined`).
- Tries the following:
  - Updates the dirs to `codeDirs(root)`.
  - Updates the source files to `readSrc(root)`.
  - Walks through each file in `proofFiles(root)`:
    - Saves the file in the proof texts read.
  - Updates the specs to `readSpecs(root)`.
  - Updates the lock to `readReviewLock(root)`.
  - Updates the scripts to `new Map(dirs.map((dir) => [dir, packageScripts(path.join(ro…`.
  - If the guards exists, updates the guard snap to `takeGuardSnapshot(root, config, dirs, proofTextsRead, specs…`.
  If `error (e)` occurs:
    - Calls `generated?.()`.
    - Calls `report({ ok: false, stage: "model", summary: (e as Error).message, detail: "" })`.
    - Returns.
- Calls `ownerConfigsFor(root, dirs)`.
- Calls `resolveCheckFilter(options?.only, config, ownerConfigs)`.
- When `"error" in resolvedFilter`:
  - Calls `generated?.()`.
  - Calls `report(resolvedFilter.error)`.
  - Returns.
- Sets `{ selectedStages, selectedDirs }` to the resolved filter.
- Calls `Boolean(selectedStages || selectedDirs)`.
- Sets the active dirs to `dirs.filter((d) => selectedDirs.has(d))` when the selected dirs exists, otherwise the dirs.
- Calls `nativeReplayOwners(root, specs, new Map(activeDirs.map((dir) => [dir, ownerConfigs.get(…`.
- Sets the is active spec to `(spec: Spec): boolean => { if (!selectedDirs) return true; const owned = ownerFrom(…`.
- Calls `stageNeedsFor(selectedStages)`.
- Awaits `ensureTargetsLoaded(activeTargetLangs(ownerConfigs.values()))`.
- Sets the valid to an empty list.
- Sets the models to an empty list.
- Sets the machines to whether `new Map<string, Machine>()`.
- Sets the simulations to an empty list.
- Sets the proof work to `new AbortController()`.
- Sets the simulated all to nothing (`undefined`).
- Sets the last simulation to nothing (`undefined`).
- Sets the simulation settled to `observe && (() => { lastSimulation = performance.now(); })`.
- Sets the staged to whether `new Map<string, string>()`.
- Sets the held map to whether `new Map<string, Held>()`.
- Sets the failed specs to an empty list.
- Sets the specs by name to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `createDomainLoader(root, loaded, specsByName, staged)`.
- Calls `path.join(root, SIMULATIONS)`.
- If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
- Tries the following:
  - For each `{ spec, model, held, error }` in `generating(memory, specs, root, staged)`:
    - Sets the error to the error.
    - When the model exists and the error is missing and `!canSimulate(model)` and `model.ts.includes("export const ")`:
      - Tries to await `verifyDefinitionsLoad(memory, root, spec.name, specsByName, staged, loadDomain)`; if that fails, updates the error to the e.
    - When the model is missing or the error exists:
      - Throws `err` if `err instanceof InstallationChanged`.
      - Appends the spec's name to the failed specs.
      - Updates `Removes `path.join(root, "gen", `${spec.name}.ts`)` from `staged``.
      - Calls `report({ ok: false, stage: "model", summary: `${spec.file} is not a valid model`, detai…`.
      - If the need sim exists and `isActiveSpec(spec)`, calls `skip(`always, sometimes and replay of ${spec.file}`, "it is not a valid model")`.
      - Skips to the next iteration.
    - Appends the spec to the valid.
    - If the held exists, saves the spec's name in the held map.
    - If the model's kind is missing, appends the model to the models.
    - Calls `report({ ok: true, stage: "model", summary: `${spec.file}: ${modelled(spec, model)}`, d…`.
    - When the need sim exists or `!canSimulate(model)` or `!isActiveSpec(spec)` and `!(needReplay && replayOwners.has(spec.name))`:
      - If the observe exists and the simulations' length is missing, updates the simulated all to `observe("simulation")`.
      - Calls `simulation(memory, spec, specs, model, () => loadDomain(spec.name), seed, replayOwners.…`.
      - When the simulation settled exists:
        - Reads `void simulated.then(simulationSettled, simulationSettled)`.
      - Otherwise:
        - Calls `simulated.catch(() => {})`.
      - Appends `spec`, `model`, and `simulated` to the simulations.
  If `error (e)` occurs:
    - Runs `simulations.map((s) => s.simulated)` concurrently and collects every outcome.
    - Throws `e`.
- Calls `publishGen(root, staged, false)`.
- Walks through each name in the failed specs:
  - Calls `keepLast(root, name)`.
- Sets the models map to `new Map(models.map((m) => [m.name, m]))`.
- Calls `mirrorGen(root, specs, undefined, staged, modelsMap)`.
- Awaits `emitTargetOwners(root, specs, modelsMap, undefined, heldMap)`.
- Calls `generated?.()`.
- Sets the within to `(dir: string, r: Result): Result => (dir ? { ...r, summary: `${dir.slice(0, -1)}: $…`.
- Sets the result to `([ok, stage, summary, detail = "", where]: Reported): Result => ({ ok, stage, summa…`.
- Sets the restates to "a stage above failed, and their failures would only restate it".
- Sets the ledger to nothing (`undefined`).
- Sets the full run to false.
- Sets the manifest safe to true.
- Sets the manifest extra files to whether `new Set<string>()`.
- Sets the collected citations to an empty list.
- Sets the citation dirs to 0.
- Sets the active valid to `valid.filter(isActiveSpec)` when the selected dirs exists, otherwise the valid.
- Sets the active models to `selectedDirs ? models.filter((m) => { const spec = specsByName.get(m.name); return …`.
- Sets the active source files to `srcFiles.filter((u) => selectedDirs.has(codeDirOf(u.file, dirs)))` when the selected dirs exists, otherwise `…`.
- Sets the explore work to `new AbortController()`.
- Calls `simulations.map((s) => s.simulated)`.
- When the simulated all exists:
  - Sets the end to the simulated all.
  - Reads `void Promise.allSettled(running).then(() => end(lastSimulation))`.
- Sets the threw to false.
- Tries the following:
  - Sets the started to whether the all ok exists and `(needTypes || needProof) ? startTypesAndProof( root, memory, config, activ…`.
  - When the started exists:
    - Walks through each p in `[...started.typechecks, started.proving]`:
      - Appends `p.catch(() => {})` to the running.
  - Awaits `settleSimulationsAndReplay({ root, frozen, activeDirs, ownerConfigs, simulations, repla…`.
  - When the all ok is missing:
    - Sets the has active verify to `Boolean(selectedStages?.has("verify")) || activeDirs.some((dir) => ownerConfigs.get…`.
    - Calls `namedStages([[needTypes, "types"], [needProof, "proof"], [needVerify && hasActiveVerify…`.
    - If `skippedNames.length`, calls `skip(joinStages(skippedNames), restates)`.
  - Otherwise:
    - When the need types exists:
      - When `!started?.anyTypes`:
        - Calls `skip("types", "disabled by vibestack config")`.
      - Otherwise:
        - If `!await reportTypecheckResults(root, activeDirs, ownerConfigs, started.typechecks, within, report, manifestExtraFiles)`, updates the manifest safe to false.
    - Sets the domains loaded to nothing (`undefined`).
    - When the need traces exists and the all ok exists:
      - Updates the domains loaded to `loadConformanceDomains(root, activeDirs, scripts, ownerConf…`.
      - Appends `domainsLoaded.catch(() => {})` to the running.
    - When the need proof exists and the started exists:
      - Sets the proofs to the started's proving.
      - Calls `proofs.results.forEach(report)`.
      - Updates the ledger to the proofs' ledger.
    - If the need verify exists and the all ok exists and `!await runOwnerVerifyStages(root, activeDirs, ownerConfigs, specs, modelsMap, memory, within, report, manifestExtraF…`, updates the manifest safe to false.
    - When the need tests exists or the need traces exists or the need explore exists:
      - When the all ok is missing:
        - Calls `skip(joinStages(namedStages([[needTests, "tests"], [needTraces, "traces"], [needExplore…`.
      - Otherwise:
        - Sets the explore scheduler to `needExplore ? createExploreScheduler(root, activeDirs, ownerConfigs, memory, mode, …`.
        - Sets the tests promise to `needTests ? runOwnerTestsStages({ root, config, dirs: activeDirs, ownerConfigs, spe…`.
        - Appends `testsPromise.catch(() => {})` to the running.
        - Sets the traces promise to `needTraces ? runTracesStage({ root, dirs: activeDirs, scripts, ownerConfigs, machin…`.
        - Appends `tracesPromise.catch(() => {})` to the running.
        - If `!await testsPromise`, updates the manifest safe to false.
        - Calls `exploreScheduler?.finish()`.
        - If `!await tracesPromise`, updates the manifest safe to false.
        - If the need explore exists and `!await finishExploreStage(activeDirs, explorePromise, exploreScheduler!.exploreRemembered, within, result, report, skip)`, updates the manifest safe to false.
        - When the is filtered is missing:
          - Updates the full run to `!skipTests`.
          - If the full run exists and `memory.wrote` or `memory.fresh`, calls `collectGarbage(memory)`.
  If `error (error)` occurs:
    - Updates the threw to true.
    - Throws `error`.
  Always afterwards:
    - If the threw exists, calls `proofWork.abort()`.
    - Calls `exploreWork.abort()`.
    - Runs `running` concurrently and collects every outcome.
    - If the full run is missing and the is filtered is missing and `memory.wrote`, calls `collectGarbage(memory, true)`.
- Calls `confirmReported()`.
- Calls `certifyInstallation()`.
- Sets the prototype dirs to `discoverCodeDirs(root)` when the selected stages is missing or the selected stages already contains "prototype", otherwise `undef…`.
- Calls `checkPrototype(root, prototypeDirs, specs, report)`.
- If the need review exists, calls `reconcileReviewStage({ root, specs, valid: activeValid, srcFiles: activeSrcFiles, dirs:…`.
- When the selected stages exists:
  - Calls `CHECK_STAGES.filter((s) => s !== "model" && !selectedStages.has(s))`.
  - If `omitted.length`, calls `skip(omitted.join(", "), "filtered by --only")`.
- Returns whether the all ok exists and the full run exists and the manifest safe exists and `!isFiltered ? buildCheckManifestMeta(root, dirs, scri…`.

*Source: [pipeline.ts:1780–2047](../../../../packages/vibestack/src/pipeline.ts#L1780-L2047)*

### `loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines, loadDomain)`

*Takes `root` (`string`), `dirs` (`string[]`), `scripts` (`Map<string, Record<string, string>>`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `machines` (`Map<string, Machine>`), and `loadDomain` (`(name: string) => Promise<Machine["domain"]>`).*

- Sets the domains needed to whether `new Set<string>()`.
- Walks through each directory in the dirs:
  - Calls `path.join(root, dir, TRACES)`.
  - When `fs.existsSync(dirTraces)`:
    - Walks through each file in `fs.readdirSync(dirTraces)`:
      - If the file ends with ".jsonl", calls `domainsNeeded.add(file.split(".")[0])`.
  - Walks through each entry item in `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scri…`:
    - Adds its spec name to the domains needed.
- Returns if the domains needed's size is missing.
- Awaits `allDone([...domainsNeeded].map(async (name) => { const machine = machines.get(name); if…`.

*Source: [pipeline.ts:2049–2072](../../../../packages/vibestack/src/pipeline.ts#L2049-L2072)*

### `buildCheckManifestMeta(root, dirs, scripts, ownerConfigs, config, manifestExtraFiles, prototypeDirs)`

*Takes `root` (`string`), `dirs` (`string[]`), `scripts` (`Map<string, Record<string, string>>`), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `config` (`ReturnType<typeof loadConfig>`), `manifestExtraFiles` (`Set<string>`), and `prototypeDirs` (`readonly string[]`); returns `CheckManifestMeta | undefined`.*

- Walks through each directory in the dirs:
  - Calls `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scripts.get(dir))`.
  - Returns nothing (`undefined`) if `ext.some((d) => !d.config || !d.config.cache)`.
- Calls `fs.realpathSync(root)`.
- Calls `prototypeDirs.filter((dir) => !dirs.includes(dir)).map((dir) => path.resolve(realRoot, …`.
- Walks through each directory in the dirs:
  - Calls `workspacePackages(path.join(root, dir), (directory) => { if (fs.realpathSync(directory)…`.
- Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")`.
- Sets the other to `otherToolBuild()` when the include explore exists, otherwise nothing (`undefined`).
- When the other exists:
  - Walks through each file in the other's scripts:
    - Adds the file to the manifest extra files.
- Returns `{ dirs, specConfig: config.spec, workspaceDepDirs, extraObservedFiles: [...manifestExtraF…`.

*Source: [pipeline.ts:2074–2098](../../../../packages/vibestack/src/pipeline.ts#L2074-L2098)*

### `reconcileReviewStage(ctx)`

*Takes `ctx` (`{ root: string; specs: Spec[]; valid: Spec[]; srcFiles: Src…`).*

- Sets `{ root, specs, valid, srcFiles, dirs, l…` to the ctx.
- Sets `{ allOk }` to the ctx.
- Calls `observe?.("review")`.
- Sets the locks to `new Map(specs.map((spec) => [spec.file, lock.specs[spec.file] ?? {}]))`.
- Calls `citationLookup(root, citationDirs === dirs.length ? collectedCitations : undefined, ctx…`.
- Calls `valid.filter((spec) => !isStd(spec.file)).map((spec) => ({ spec, todo: pending(root, sp…`.
- Calls `pendingContracts(root, srcFiles, lock)`.
- Calls `pendingSpecs(root, specs, lock)`.
- Sets the review to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
- Sets the recorded to `(detail: string) => (accept === "reviews" ? "" : detail)`.
- Sets the moves to `todos.some(({ todo }) => todo.length) || contractsToDo.length > 0 || removedSpecs.l…`.
- Calls `nextStepLabelsFor(root, loadConfig(root))`.
- When the guard snap exists and the accept exists or the moves exists:
  - Tries to if `sourcesChanged(root, guardSnap, srcFiles)`, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, ` Run \`${checkCmd}\` again o…`; if that fails, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, indent((e as Error).message))`.
- Calls `todos.every(({ todo }) => !todo.some((t) => t.status === "story has no rules" || t.stat…`.
- Sets the record to whether the records exists and the all ok exists and the formal exists.
- Sets the record exceptions to whether the accept is "unproved" and the all ok exists.
- When the record exists:
  - Calls `reviewedLock(root, specs, srcFiles, { ...lock, unproved: ledger ?? lock.unproved })`.
  - When `changesLedger(root, nextLock)`:
    - Calls `writeReviewLock(root, nextLock)`.
    - Saves `ledgerFile(root)` in the wrote.
- When the ledger exists and the record exists or the record exceptions exists:
  - If the record exceptions exists and the record is missing, calls `writeLedger(root, ledger, lock)`.
  - Sets the entries to `(l: Record<string, Accepted | undefined>) => Object.entries(l).flatMap(([unit, a]) …`.
  - Sets `[before, after]` to `[entries(lock.unproved), entries(ledger)]`.
  - Calls `after.filter((x) => !before.includes(x))`.
  - Calls `before.filter((x) => !after.includes(x))`.
  - Sets the line to `(sign: string) => (x: string) => ` ${sign} ${x.replace(/ \[[^\]]*\]$/, "")}``.
  - If the record exceptions exists or `removed.length`, calls `report({ ok: true, stage: "proof", summary: `${path.relative(root, ledgerFile(root))}: …`.
- Calls `path.relative(root, ledgerFile(root))`.
- Sets the why to `ctx.partial ? `a partial check cannot record reviews. Run the full \`${checkCmd}\``…`.
- When the ledger exists and the record is missing and the accept is not "unproved":
  - For each `[unit, was]` in `Object.entries(lock.unproved)`:
    - Sets the still unproved to `new Set(ledger[unit]?.unproved)`.
    - Calls `was.unproved.filter((x) => !stillUnproved.has(x))`.
    - If `obsolete.length`, calls `review(false, `${ledgerPath}: ${obsolete.length} obsolete simulated-only proof exceptio…`.
- Sets the items to `(todo: Pending[], heading: string, show = showPending) => { const shown = moved(tod…`.
- For each `{ spec, todo }` in `todos`:
  - When the record exists and `todo.length`:
    - Calls `review(true, `${spec.file}: recorded as reconciled: ${todo.map(pendingKey).join("; ")}`…`.
  - Otherwise:
    - Calls `review(!todo.length, todo.length ? `${spec.file}: ${todo.length} item(s) to reconcile, …`.
- Sets the removed list to `(show: (p: Pending) => string) => removedSpecs.map((p) => " " + show(p)).join("\n")`.
- If `removedSpecs.length`, calls `review(record, record ? "removed specs recorded as reconciled" : `${removedSpecs.length…`.
- Calls `srcFiles.filter((u) => u.ts || u.python).map((u) => u.file)`.
- Walks through each directory in `new Set([...dirs, ...contractsToDo.map((t) => codeDirOf(t.w…`:
  - Sets the source to ``${dir}src/``.
  - Calls `contractsToDo.filter((t) => codeDirOf(t.where, dirs) === dir)`.
  - Sets the all to `proved.filter((file) => codeDirOf(file, dirs) === dir).length`.
  - When the record exists and `todo.length`:
    - Calls `review(true, `${src}: recorded as reconciled: ${todo.map((t) => t.where).join("; ")}`, …`.
  - Otherwise:
    - When `todo.length`:
      - Calls `review(false, `${src}: ${todo.length} contract(s) to reconcile, ${why}`, items(todo, "T…`.
    - Otherwise:
      - If the all exists, calls `review(true, `${src}: the ${proved.some((file) => file.endsWith(".py") && codeDirOf(fil…`.
- Sets the drift to whether the frozen exists and the recordable exists and the all ok exists and `formal ? ledgerDrift(root, reviewedLock(root, spec…`.
- If the drift is present, calls `review(false, `${ledgerPath}: a check would rewrite it, ${why}`, indent(drift), ledgerP…`.
- Calls `reviewed?.()`.

*Source: [pipeline.ts:2100–2202](../../../../packages/vibestack/src/pipeline.ts#L2100-L2202)*

### `init(root, optionsOrWarn?)`

Set up a project, preserving its content outside the marked Vibestack instructions.

*Takes `root` (`string`) and optional `optionsOrWarn` (`InitOptions | ((message: string) => void)`); returns `string[]`.*

Sets the options to `{ warn: optionsOrWarn }` when the options or warn is a function, otherwise `(optionsOrWarn ?? {…`, then delegates to `initProject(root, options)`.

*Source: [pipeline.ts:2207–2210](../../../../packages/vibestack/src/pipeline.ts#L2207-L2210)*

### `newSpec(root, name?)`

Write a directory's index without replacing an existing specification.

*Takes `root` (`string`) and optional `name` (`string`); returns `string`.*

Delegates to `createNewSpec(root, name, { badSpecName, specFiles, specName })`.

*Source: [pipeline.ts:2216–2218](../../../../packages/vibestack/src/pipeline.ts#L2216-L2218)*

### `heard(root, line)`

A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.

*Takes `root` (`string`) and `line` (`string`); returns `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`.*

- Sets the said to nothing (`undefined`).
- Tries to updates the said to `JSON.parse(line)`; if that fails, returns `{ kind: "other" }`.
- Returns `{ kind: "other" }` if the said is missing or the said is not an object.
- Returns `{ kind: "result", result: { stage: said.stage, ok: said.ok, summary: said.summary, detail…` if `"stage" in said` and the said's stage is a string and `"ok" in said` and the said's ok is a boolean and `"summary" in said` and `typeof said.summa…`.
- When `"next" in said` and the said's next is a string and `"wrote" in said` and `said.wrote` and the said's wrote is an object:
  - Calls `Object.entries(said.wrote).filter((entry): entry is [string, string] => typeof entry[1]…`.
  - Returns `{ kind: "answer", next: said.next, wrote: new Map(wrote.map(([file, text]) => [path.join(…`.
- Returns `{ kind: "other" }`.

*Source: [pipeline.ts:2226–2238](../../../../packages/vibestack/src/pipeline.ts#L2226-L2238)*

### `checkApart(root, started)`

`spec check --json` in a process of its own, its results shown as `spec check` shows them; `started` hears of the process, to stop it.

*Takes `root` (`string`) and `started` (`(child: ChildProcess) => void`); returns `Promise<CheckRound>`.*

- Calls `startAttached(process.execPath, [path.join(import.meta.dirname, `spec${path.extname(imp…`.
- Runs `child.stderr!` through `process.stderr → { end: false }`.
- Calls `started(child)`.
- Sets the answer to nothing (`undefined`).
- Calls `createInterface({ input: child.stdout! }).on("line", (line) => { const said = heard(roo…`.
- Returns `new Promise((settle) => { child.once("error", (error) => { console.error(`the check could…`.

*Source: [pipeline.ts:2241–2256](../../../../packages/vibestack/src/pipeline.ts#L2241-L2256)*

### `watch(root)`

Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.

*Takes `root` (`string`).*

- Sets the running to false.
- Sets the timer to nothing (`undefined`).
- Sets the checking to nothing (`undefined`).
- Calls `path.join(root, "spec")`.
- Calls `ledgerFile(root)`.
- Sets the check pid to nothing (`undefined`).
- Sets the pending to whether `new Set<string | undefined>([undefined])`.
- Sets the known to whether `new Map<string, string | undefined>()`.
- Sets the text to `(file: string) => { try { return fs.readFileSync(file, "utf8"); } catch { return un…`.
- Sets the own temporary to `(file: string) => /\.tmp$/.test(file) && !fs.existsSync(file) && [...known.keys()].…`.
- Sets the changed text to `(file: string) => !ownTemporary(file) && (!known.has(file) || known.get(file) !== t…`.
- Sets the spec files to `() => { try { return fs.readdirSync(specRoot, { recursive: true, encoding: "utf8" }…`.
- Sets the in spec to `(file: string) => { const rel = path.relative(specRoot, file); return !path.isAbsol…`.
- Sets the respecified to `() => [...pending].some((file) => file !== undefined && inSpec(file) && changedText…`.
- Sets the matters to `() => [...pending].some((file) => file === undefined || changedText(file))`.
- Sets the seconds to `(since: number) => ((Date.now() - since) / 1000).toFixed(1)`.
- Sets the once to `async () => { running = true; while (matters()) { const started = Date.now(); conso…`.
- Sets the settle to `() => { reconcile(); if (!running) void once(); else if (checking && respecified())…`.
- Sets the quiet polls to 0.
- Sets the soon to `() => { quietPolls = 0; clearTimeout(timer); timer = setTimeout(settle, 200); }`.
- Reads `type WatchMode = "container" | "directory" | "tree";`.
- Sets the watched to whether `new Map<string, { watcher: fs.FSWatcher; ino: number; mode: WatchMode }>()`.
- Sets the inode to `(dir: string) => { try { return fs.statSync(path.join(root, dir)).ino; } catch { re…`.
- Sets the read to `(dir: string) => { try { return fs.readdirSync(path.join(root, dir || "."), { withF…`.
- Sets the containers to `["apps", "packages"]`.
- Sets the container watches to `new Map<string, WatchMode>(containers.map((dir) => [dir, "container"]))`.
- Sets the direct watches to whether `new Map<string, WatchMode>([[".", "directory"], ...containerWatches])`.
- Sets the dependency watches to whether `new Map<string, WatchMode>()`.
- Sets the scanned to whether `new Map<string, WatchMode>()`.
- Sets the attach to `(dirs: ReadonlyMap<string, WatchMode>) => { scanned = new Map(dirs); for (const dir…`.
- Reads `type Scan = { files: Map<string, string>; packages: Map<string, string> };`.
- Sets the seen to `{ files: new Map(), packages: new Map() }`.
- Sets the stamp to `(file: string) => { try { return formatStamp(fs.lstatSync(file, { bigint: true }));…`.
- Sets the scan to `(): Scan => { const now: Scan = { files: new Map(), packages: new Map() }; const wa…`.
- Sets the reconcile to `() => { const now = scan(); let moved = false; for (const [before, after, file] of …`.
- Sets the poll to `() => { const began = process.cpuUsage(); if (reconcile()) soon(); else quietPolls …`.
- Calls `(() => { try { return fs.realpathSync(root); } catch { return path.resolve(root); } })()`.
- Sets the refresh watches to `() => { const reached = new Map<string, WatchMode>(); try { const cfg = loadConfig(…`.
- Calls `poll()`.
- Awaits `once()`.

*Source: [pipeline.ts:2268–2481](../../../../packages/vibestack/src/pipeline.ts#L2268-L2481)*

### `generateFiles(root, output?, ownerName?)`

*Takes `root` (`string`), optional `output` (`string`), and optional `ownerName` (`string`); asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }>`.*

Awaits `withStableInstallation(async () => { const specs = readSpecs(root, undefined, ownerName…`, throws `generated.error` if `generated.error`, and returns `{ specs: generated.specs, models: generated.models, held: generated.heldMap, written: pub…`.

*Source: [pipeline.ts:2483–2504](../../../../packages/vibestack/src/pipeline.ts#L2483-L2504)*

### `regenerate(root)`

gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.

*Takes `root` (`string`); asynchronously returns `Promise<string[]>`.*

- Calls `lockProject(root)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Runs with guaranteed cleanup:
  - Calls `Date.now()`.
  - Calls `path.join(cacheDirectory(root), "gen-manifest.json")`.
  - Sets the before to `genManifestInputs(root)` when `!isUnsure()`, otherwise nothing (`undefined`).
  - When the before exists and the before's maximum ctime milliseconds is below the performance's time origin:
    - Tries the following:
      - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
      - When the saved's version is the gen manifest version (`GEN_MANIFEST_VERSION`) and the saved's key is the before's key and `Array.isArray(saved.outputs)`:
        - Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…`.
        - Returns an empty list if `sameManifestOutputs(saved.outputs, actual)`.
      On failure: handles it with ``.
  - Awaits `generateFiles(root)`.
  - Sets the changed to `[ ...written, ...mirrorGen(root, specs, undefined, undefined, models), ...await emi…`.
  - If the before exists and the quint ID exists and `!isUnsure()`, calls `writeGenManifest(root, before.key, startedAtMs)`.
  - Returns the changed.
  Always afterwards: calls `release()`.

*Source: [pipeline.ts:2507–2533](../../../../packages/vibestack/src/pipeline.ts#L2507-L2533)*

### `generateOwner(root, name)`

*Takes `root` (`string`) and `name` (`string`).*

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Sets the owner directory to nothing (`undefined`) when `badSpecName(name)`, otherwise `owner(root, `${specDir}/${name}/`)`.
- Throws an error (`${name}: no package owns ${specDir}/${name}/`) if the owner directory is missing.
- Calls `lockProject(root)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Runs with guaranteed cleanup:
  - Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-owner-gen-"))`.
  - Runs with guaranteed cleanup:
    - Awaits `generateFiles(root, scratch, name)`.
    - Calls `mirrorGen(root, specs, { scratch, ownerDir: `${ownerDir}/` }, undefined, models)`.
    - Awaits `emitTargetOwners(root, specs, models, { ownerDir: `${ownerDir}/` }, held)`.
    Always afterwards: calls `fs.rmSync(scratch, { recursive: true, force: true })`.
  Always afterwards: calls `release()`.

*Source: [pipeline.ts:2535–2552](../../../../packages/vibestack/src/pipeline.ts#L2535-L2552)*

### `parseCheckArgs(args)`

*Takes `args` (`readonly string[]`); returns `ParsedCheckArgs`.*

- Sets the directory to nothing (`undefined`).
- Sets the JSON to false.
- Sets the nightly to false.
- Sets the frozen to false.
- Sets the timings to false.
- Sets the skip tests to false.
- Sets the only to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
  - When the argument is "--json":
    - Updates the JSON to true.
  - Otherwise:
    - When the argument is "--nightly":
      - Updates the nightly to true.
    - Otherwise:
      - When the argument is "--frozen":
        - Updates the frozen to true.
      - Otherwise:
        - When the argument is "--timings":
          - Updates the timings to true.
        - Otherwise:
          - When the argument is "--skip-tests":
            - Updates the skip tests to true.
          - Otherwise:
            - When the argument is "--only" or the argument starts with "--only=":
              - Sets the raw to `args[++i]` when the argument is "--only", otherwise `arg.slice("--only=".length)`.
              - Throws `CliUsageError` if the raw is missing or the argument is "--only" and the raw starts with "-".
              - Calls `raw.split(",").map((part) => part.trim())`.
              - Throws an error (`check: --only contains an empty target in "${raw}"`) if `tokens.some((t) => !t)`.
              - Appends `...tokens` to the only.
            - Otherwise:
              - When the argument does not start with "-" and the directory is missing:
                - Updates the directory to the argument.
              - Otherwise:
                - Throws an error (`check: unexpected argument ${arg}`).
- Returns `dir`, `json`, `nightly`, `frozen`, `timings`, `skipTests`, and `only`.

*Source: [pipeline.ts:2564–2596](../../../../packages/vibestack/src/pipeline.ts#L2564-L2596)*

### `main(argv?)`

The `spec` command, on `process.argv`.

*Takes optional `argv`.*

- Calls `process.cwd()`.
- Sets `[command, ...args]` to the argv.
- When the command exists and `!["tasks", "create", "stories", "tokens", "emulate", "qa"].includes(command)`:
  - Calls `args.indexOf("--")`.
  - If the sep is at least 0, calls `args.splice(sep, 1)`.
- Sets the skip gen on pack to args[1] === "--skip-gen-on-pack.
- Calls `args.slice(skipGenOnPack ? 2 : 1)`.
- Sets the installing to `command === "gen" && args[0] === "--install" && installTasks.every((task) => /^(?:[…`.
- Sets the fits to `(given: string[], allowed: string[][]) => allowed.some((a) => a.length === given.le…`.
- Sets the takes to `(...allowed: string[][]) => fits(args, allowed)`.
- Sets the streamed to an empty list.
- Tries the following:
  - Throws an error if `Number(process.versions.node.split(".")[0])` is below the node (`NODE`).
  - When the installing exists:
    - Sets the hosted to process.env.GITHUB_ACTIONS === "true.
    - Sets the job to the process's environment github job when the hosted exists, otherwise nothing (`undefined`).
    - Sets the fixture to job === "vibestack-fixture-selftests.
    - Sets the preparing to process.env.npm_lifecycle_event === "prepare.
    - Sets the skip prepare to preparing && hosted && process.env.VIBESTACK_SKIP_PREPARE === "1.
    - Sets the precompute install to whether the preparing exists and the job is "vibestack-precompute-simulations" and `process.env.npm_command …`.
    - Sets the prerequisites to an empty list when the precompute install exists or the skip prepare exists, otherwise `installTasks.filter((task) => !fixture || t…`.
    - When `prerequisites.length`:
      - Awaits `runTasks(root, prerequisites)`.
      - When the code is not 0:
        - Updates `process.exitCode = code ?? 1`.
        - Returns.
    - Sets the packing tools to preparing && skipGenOnPack && process.env.npm_command === "pack.
    - Sets the nightly check to whether the preparing exists and the hosted exists and the process's environment npm command is "install" and `process.env.GITHUB_…`.
    - Returns if the fixture exists or the precompute install exists or the skip prepare exists or the packing tools exists or the nightly check exists.
    - Sets the gen target to whether `!fs.existsSync(path.join(root, "spec"))` and `fs.existsSync(path.join(root, "template"…`.
    - Updates `[command, ...args] = hosted ? ["tasks", "//#gen"] : ["gen", "--if-valid", ...gen…`.
  - When the command is "gen" and the first item in the arguments is "--owner" and the arguments' length is 2 or the arguments' length is 3:
    - Awaits `generateOwner(args[2] === undefined ? root : projectRoot(args[2]), args[1])`.
    - Returns.
  - Sets the options to `{ gen: ["--if-valid"], accept: ["unproved", "--timings"], watch: [], link: [], doct…`.
  - When `Object.hasOwn(options, command)`:
    - Calls `args.filter((arg) => !options[command].includes(arg))`.
    - When the directories' length is 1 and `!directories[0].startsWith("-")`:
      - Updates the root to `projectRoot(directories[0])`.
      - Calls `args.splice(args.indexOf(directories[0]), 1)`.
  - When the command is "--help" or the command is "-h" and `takes([])`:
    - Calls `console.log(USAGE)`.
  - Otherwise:
    - When the command is "tasks":
      - Awaits `runTasks(root, args)`.
      - When the installing exists and the code exists:
        - Calls `console.log("note: gen/ was not generated; `pnpm check` says why")`.
      - Otherwise:
        - Updates `process.exitCode = code ?? 1`.
    - Otherwise:
      - When the command is "gen" and `takes([], ["--if-valid"])`:
        - Tries the following:
          - Awaits `regenerate(root)` (gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.).
          If `error (e)` occurs:
            - Throws `e` if the arguments' length is missing.
            - Calls `console.log(`note: gen/ was not generated (${(e as Error).message.split("\n")[0]}); \`p…`.
      - Otherwise:
        - When the command is "accept" and `takes([], ["--timings"])` and `!loadConfig(root).signOff`:
          - Calls `nextStepLabelsFor(root, loadConfig(root))`.
          - Calls `console.log(`sign-off is off for this project: \`${checkCmd}\` records the review once …`.
        - Otherwise:
          - When the command is "check" or `(command` is `"accept" && takes([], ["unproved"], ["--timings"], ["unproved", "--timings"], ["--timings", "unproved"]…`:
            - Sets the parsed check to `parseCheckArgs(args)` when the command is "check", otherwise nothing (`undefined`).
            - Sets the target root to `projectRoot(parsedCheck.dir)` when `parsedCheck?.dir`, otherwise the root.
            - Sets the JSON to the parsed check's JSON when the parsed check exists, otherwise false.
            - Sets the timings to the parsed check's timings when the parsed check exists, otherwise `args.includes("--timings")`.
            - Sets the accept to whether `parsedCheck.frozen` and `"frozen"` when the parsed check exists, otherwise `(args.includes("unproved") ? "unpr…`.
            - Sets the check mode to "nightly" when `parsedCheck?.nightly`, otherwise "normal".
            - Sets the check opts to whether the parsed check exists and `(parsedCheck.only.length || parsedCheck.skipTests) ? { ...(parsedChe…`.
            - Sets the finish timings to `startPhaseTimings()` when the timings exists, otherwise nothing (`undefined`).
            - Runs with guaranteed cleanup:
              - Awaits `check( targetRoot, accept, (r) => { if (json) streamed.push(r); console.log(json ? JSON…`.
              - Sets the next to whether `parsedCheck?.dir` and the action is not "all green" and the target root is not `process.cwd() ? `${act…`.
              - Calls `console.log(json ? JSON.stringify({ ok, results, next, wrote: Object.fromEntries([...wr…`.
              - When the finish timings exists:
                - Calls `finishTimings()`.
                - Updates the finish timings to nothing (`undefined`).
                - If the summary exists, calls `(json ? console.error : console.log)(summary)`.
              - Updates `process.exitCode = ok ? 0 : 1`.
              Always afterwards: calls `finishTimings?.()`.
          - Otherwise:
            - When the command is "init":
              - Calls `parseInitArgs(args)`.
              - Sets the target root to `projectRoot(dir)` when the directory exists, otherwise the root.
              - Calls `initProject(targetRoot, initOpts)`.
              - Calls `console.log(done.length ? `added: ${done.join(", ")}` : "nothing to add: everything is …`.
            - Otherwise:
              - When the command is "link" and `takes([])`:
                - Sets the noted to false.
                - Calls `linkAgents(root, (message) => { noted = true; console.warn(`note: ${message}`); })`.
                - Calls `console.log(linked.length ? `linked: ${linked.join(", ")}` : noted ? "no links changed:…`.
              - Otherwise:
                - When the command is "upgrade":
                  - Calls `parseUpgradeArgs(args)`.
                  - Awaits `upgradeProject(root, upgradeOpts)`.
                  - If the summary's handed off is missing, calls `console.log(formatUpgradeResult(summary))`.
                  - If `summary.doctor` and the summary's doctor ok is missing, updates `process.exitCode = 1`.
                - Otherwise:
                  - When the command is "doctor" and `args.every((arg) => arg === "--install-dafny" || arg === "--install" || arg === "--json")` and `!(args.includes("--ins…`:
                    - Awaits `doctor(root, { install: args.includes("--install") ? "all" : args.includes("--install-d…`.
                    - Calls `console.log(args.includes("--json") ? JSON.stringify(report) : formatDoctorReport(repor…`.
                    - Updates `process.exitCode = report.ok ? 0 : 1`.
                  - Otherwise:
                    - When the command is "cache" and the first item in the arguments is "why" and `args.slice(1).every((arg) => arg === "--json")`:
                      - Calls `explainMisses(root)`.
                      - Calls `console.log(args.includes("--json") ? JSON.stringify(explained) : showMisses(explained))`.
                    - Otherwise:
                      - When the command is "conformance" and `args.every((arg) => arg === "--nightly" || !arg.startsWith("-"))`:
                        - Calls `args.includes("--nightly")`.
                        - Calls `args.filter((arg) => arg !== "--nightly")`.
                        - Throws an error ("conformance: expected at most one module") if the extra is present.
                        - Awaits `runConformanceCommand(root, moduleName, nightly ? "nightly" : "normal", lockProject)`.
                        - Updates `process.exitCode = ok ? 0 : 1`.
                      - Otherwise:
                        - When the command is "explore" and `takes([], ["--nightly"])`:
                          - Awaits `runExploreCommand(root, args.includes("--nightly") ? "nightly" : "normal", lockProject)`.
                          - Updates `process.exitCode = ok ? 0 : 1`.
                        - Otherwise:
                          - When the command is "worktrees":
                            - Updates `process.exitCode = await worktreesCommand(root, args)`.
                          - Otherwise:
                            - When the command is "clean":
                              - Updates `process.exitCode = await cleanCommand(root, args)`.
                            - Otherwise:
                              - When the command is "ci":
                                - Updates `process.exitCode = await runCiCommand(root, args, prepareSimulationReceipts, p…`.
                              - Otherwise:
                                - When the command is "create":
                                  - Calls `launchCreate(root, args)`.
                                - Otherwise:
                                  - When the command is "watch" and `takes([])`:
                                    - Awaits `watch(root)` (Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.).
                                  - Otherwise:
                                    - When the command is "studio" and `fits(args.filter((arg) => arg !== "--open"), [[], ["*"], ["--port", "*"], ["*", "--port", "*"]])`:
                                      - Calls `launchStudio(root, args)`.
                                    - Otherwise:
                                      - When the command is "stories" or the command is "tokens":
                                        - Calls `process.argv.splice(2, 1)`.
                                        - Reads `command === "stories" ? import("./stories/cli.ts") : import("./design/cli.ts")`.
                                      - Otherwise:
                                        - When the command is "emulate":
                                          - Updates `process.exitCode = await (await import("./emulate/cli.ts")).runEmulateCommand(…`.
                                        - Otherwise:
                                          - When the command is "qa":
                                            - Updates `process.exitCode = await (await import("./qa/cli.ts")).runQaCommand(args, root)`.
                                          - Otherwise:
                                            - When the command is "compare":
                                              - Updates `process.exitCode = await (await import("./compare.ts")).runCompareCommand(args…`.
                                            - Otherwise:
                                              - When the command is "mutate":
                                                - Updates `process.exitCode = await (await import("./mutate.ts")).runMutateCommand(args, …`.
                                              - Otherwise:
                                                - When the command is "package":
                                                  - Updates `process.exitCode = await (await import("./package.ts")).runPackageCommand(args…`.
                                                - Otherwise:
                                                  - When the command is "tests" and `takes([], ["*"])`:
                                                    - Awaits `(await import("./testing/generate.ts")).main(args[0])`.
                                                  - Otherwise:
                                                    - When the command is "new" and `takes([], ["*"])`:
                                                      - Calls `console.log(`wrote ${newSpec(root, args[0])}; run \`${nextStepLabelsFor(root, loadConfi…`.
                                                    - Otherwise:
                                                      - Calls `console.error(USAGE)`.
                                                      - Updates `process.exitCode = 2`.
  If `error (e)` occurs:
    - Sets the summary to the e's message when `e instanceof Error`, otherwise `String(e)`.
    - When the command is "check" and `!(e instanceof InstallationChanged)`:
      - Sets the next to `e instanceof CliUsageError ? "correct the arguments using `vibestack --help` and re…`.
      - When `args.includes("--json")`:
        - Sets the failure to `{ ok: false, stage: "check", summary, detail: "" }`.
        - Calls `console.log(JSON.stringify(failure))`.
        - Calls `console.log(JSON.stringify({ ok: false, results: [...streamed, failure], next, wrote: {…`.
      - Otherwise:
        - Calls `console.error(`${summary}\n\nnext: ${next}`)`.
    - Otherwise:
      - Calls `console.error(summary)`.
    - Updates `process.exitCode = e instanceof CliUsageError ? 2 : 1`.

*Source: [pipeline.ts:2599–2789](../../../../packages/vibestack/src/pipeline.ts#L2599-L2789)*
