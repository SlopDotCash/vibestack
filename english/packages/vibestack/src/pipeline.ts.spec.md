# pipeline.ts

*Source: [packages/vibestack/src/pipeline.ts](../../../../packages/vibestack/src/pipeline.ts) · TypeScript · rev `40f77c355a70`*

## Data Shapes & Contracts

### `CheckOptions` *(Data Shape)* · [pipeline.ts:54–57](../../../../packages/vibestack/src/pipeline.ts#L54-L57)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **only** | list of text | optional, read-only |
| **skipTests** | yes/no flag | optional, read-only |

### `SimulationPreparation` *(Data Shape)* · [pipeline.ts:260](../../../../packages/vibestack/src/pipeline.ts#L260)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **results** | list of `Result` | required |
| **seedDirectory** | text | optional |
| **partialDirectory** | text | optional |

### `CapturedSimulation` *(Data Shape)* · [pipeline.ts:261](../../../../packages/vibestack/src/pipeline.ts#L261)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **complete** | yes/no flag | required |
| **receipts** | map from text to `Uint8Array` | required |

### `GuardSnapshot` *(Data Shape)* · [pipeline.ts:828–833](../../../../packages/vibestack/src/pipeline.ts#L828-L833)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specConfigKey** | text | required |
| **specDigests** | list of `[string, string]` | required |
| **proofDigests** | list of `[string, string]` | required |
| **srcStamps** | list of `[string, string]` | required |

### `CheckManifestMeta` *(Data Shape)* · [pipeline.ts:867–873](../../../../packages/vibestack/src/pipeline.ts#L867-L873)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dirs** | list of text | required |
| **specConfig** | `ResolvedVibestackConfig["spec"]` | required |
| **workspaceDepDirs** | list of text | required |
| **extraObservedFiles** | list of text | required |
| **includeExplore** | yes/no flag | required |

### `TargetTypecheckEntry` *(Data Shape)* · [pipeline.ts:928–933](../../../../packages/vibestack/src/pipeline.ts#L928-L933)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **lang** | `TargetLang` | required |
| **label** | text | required |
| **primary** | yes/no flag | required |
| **outcome** | `StageOutcome` | optional |

### `OwnerTypecheckResult` *(Data Shape)* · [pipeline.ts:935–938](../../../../packages/vibestack/src/pipeline.ts#L935-L938)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **skipped** | yes/no flag | required |
| **entries** | list of `TargetTypecheckEntry` | required |

### `TargetReplay` *(Data Shape)* · [pipeline.ts:1101–1107](../../../../packages/vibestack/src/pipeline.ts#L1101-L1107)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `Spec` | required |
| **model** | `Model` | required |
| **tested** | `Simulated` | optional |
| **opaqueTraces** | `Simulation["opaqueTraces"]` | optional |
| **quintTraces** | list of list of `Step` | optional |

### `ResolvedCheckFilter` *(Data Shape)* · [pipeline.ts:1501–1504](../../../../packages/vibestack/src/pipeline.ts#L1501-L1504)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **selectedStages** | set of `CheckStage` | optional, read-only |
| **selectedDirs** | set of text | optional, read-only |

### `ParsedCheckArgs` *(Data Shape)* · [pipeline.ts:2554–2562](../../../../packages/vibestack/src/pipeline.ts#L2554-L2562)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | optional, read-only |
| **json** | yes/no flag | required, read-only |
| **nightly** | yes/no flag | required, read-only |
| **frozen** | yes/no flag | required, read-only |
| **timings** | yes/no flag | required, read-only |
| **skipTests** | yes/no flag | required, read-only |
| **only** | list of text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CheckStage`** | type | `(typeof CHECK_STAGES)[number]` | [pipeline.ts:51](../../../../packages/vibestack/src/pipeline.ts#L51) |
| **`CliUsageError`** | class | `extends Error` | [pipeline.ts:61](../../../../packages/vibestack/src/pipeline.ts#L61) |
| **`CheckPhase`** | type | `"generation" \| "simulation" \| "types" \| "proof" \| "tests" \| "traces" \| "explore" \| "review"` | [pipeline.ts:748](../../../../packages/vibestack/src/pipeline.ts#L748) |
| **`EndPhase`** | type | function returning nothing | [pipeline.ts:749](../../../../packages/vibestack/src/pipeline.ts#L749) |
| **`StartPhase`** | type | function returning `EndPhase` | [pipeline.ts:750](../../../../packages/vibestack/src/pipeline.ts#L750) |
| **`CheckRound`** | type | How a check in a process of its own ended: stopped by a newer change, with its answer, or without one, as its errors say. (`{ kind: "stopped" } \| { kind: "answered"; next: string; wrote: Map<string, string> } \| { kind: "unanswered" }`) | [pipeline.ts:2223](../../../../packages/vibestack/src/pipeline.ts#L2223) |

## Behavior

### `CHECK_STAGES`

*Returns `["model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "verify", "explore", "prototype", "review"]`.*

Sets the check stages (`CHECK_STAGES`) to `[ "model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "v…`.

*Source: [pipeline.ts:47–50](../../../../packages/vibestack/src/pipeline.ts#L47-L50)*

### `NODE`

The Node these tools run on: the major release .nvmrc pins, and the root's `engines` floor.

*Returns `26`.*

Sets the node (`NODE`) to 26.

*Source: [pipeline.ts:64](../../../../packages/vibestack/src/pipeline.ts#L64)*

### `heldExploration(row)`

A held exploration's summary with its count of actions, which a time-bounded run does not repeat, left out.

*Takes `row` (`Result`); returns optional text.*

Returns whether the row's stage is "explore" and `row.ok` and `/^.+?: \d+ actions in /.test(row.summary) ? row.summ…`.

*Source: [pipeline.ts:66–67](../../../../packages/vibestack/src/pipeline.ts#L66-L67)*

### `agrees(row, shown)`

Whether a retried check's row says what the row already shown said. An exploration is bounded by time, not by its actions, so one that holds again agrees with one that held on the same page however many actions each took.

*Takes `row` (`Result`) and `shown` (`Result`).*

Returns whether `isDeepStrictEqual(row, shown)` or `(heldExploration(row)` is not `undefined && heldExploration(r…`.

*Source: [pipeline.ts:72–74](../../../../packages/vibestack/src/pipeline.ts#L72-L74)*

### `show`

*Returns function returning text.*

Sets the show to the show fast.

*Source: [pipeline.ts:75](../../../../packages/vibestack/src/pipeline.ts#L75)*

### `notesRow(root)`

A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.

*Takes `root` (text); returns optional `Result`.*

Calls `pendingNotes(root)`, calls `notesLine(root)`, and returns nothing (`undefined`) when the pending is missing or the summary is missing, otherwise returns an object containing `ok`, `stage`, and `summary`.

*Source: [pipeline.ts:78–83](../../../../packages/vibestack/src/pipeline.ts#L78-L83)*

### `acceptable(results)`

Whether a check's review can be recorded: every stage but review passed, every story has rules and every rule has Quint.

*Takes `results` (list of `Result`); returns yes/no flag.*

Returns `results.every((r) => r.ok || r.stage === "review") && !results.some((r) => !r.ok && /stor…`.

*Source: [pipeline.ts:89](../../../../packages/vibestack/src/pipeline.ts#L89)*

### `nextStep(results, signOff, frozen?, partial?, nightly?, checkCmd?, acceptCmd?, traceCmd?, targetLabel?)`

The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.

*Accepts props `results` (list of `Result`), `signOff` (yes/no flag), optional `frozen` (yes/no flag), optional `partial` (yes/no flag), optional `nightly` (yes/no flag), optional `checkCmd` (text), optional `acceptCmd` (text), optional `traceCmd` (text), and optional `targetLabel` (text); returns text.*

```mermaid
flowchart TD
    s1(["nextStep"])
    s2["Finds the matching item in results ((r) = !r.…"]
    s1 --> s2
    s3["Set about"]
    s2 --> s3
    s4["Set retry"]
    s3 --> s4
    s5{"the first exists?"}
    s4 --> s5
    s6["/\b(?:kani/verus/halmos/kontrol/slither/ade…"]
    s5 -- "Yes" --> s6
    s7{"results.every((r) = r.ok)?"}
    s5 --> s7
    s8["Return partial ? the selected checks passed…"]
    s7 -- "Yes" --> s8
    s9{"!acceptable(results)?"}
    s7 --> s9
    s10["Return write the rules and Quint the review…"]
    s9 -- "Yes" --> s10
    s11{"results.some((r) = !r.ok && r.stage === rev…?"}
    s9 --> s11
    s12["Return a file the check read changed while …"]
    s11 -- "Yes" --> s12
    s13{"the partial exists?"}
    s11 --> s13
    s14["Return review is pending. Run \${retry}\ wi…"]
    s13 -- "Yes" --> s14
    s15{"the sign off exists?"}
    s13 --> s15
    s16["Return read each review item and compare pr…"]
    s15 -- "Yes" --> s16
    s17(["Return frozen ? inspect the review and run…"])
    s15 --> s17
```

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

*Takes `root` (text) and optional `config` (`ResolvedVibestackConfig`); returns `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`.*

- Checks whether `path.join(root, "package.json")` exists.
- Sets the scripts to `packageScripts(root)` when the config exists and the has package exists, otherwise an empty object.
- Helper **`command(name)`** — Sets the script to the entry for the name in scripts, then returns ``pnpm ${name}`` when the script is a string and `new RegExp(`^(?:pnpm (?:exec )?)?(?:spec|vibestack) ${name}$`).test(script.trim())`, otherwise returns `hasPackage ? vibestackCommand(name) : `vibestack ${name}``.
- Sets the language to `config?.rootOwner.lang`.
- Sets the target label to "generated TypeScript" when the language is missing or the language is "vibelang" or the language is "ts", otherwise ``generated…`.
- Returns an object containing `checkCmd`, `acceptCmd`, and `traceCmd`.

*Source: [pipeline.ts:161–172](../../../../packages/vibestack/src/pipeline.ts#L161-L172)*

### `targetLabelOf(lang, fallback)`

*Takes `lang` (`TargetLang`) and `fallback` (text); returns text.*

Returns `getTarget(lang)?.label` (falling back to `(Object.hasOwn(TARGET_LABELS, lang) ? TARGET_LABELS[lang as Bui…`).

*Source: [pipeline.ts:174–176](../../../../packages/vibestack/src/pipeline.ts#L174-L176)*

### `activeTargetLangs(ownerConfigs)`

*Takes `ownerConfigs` (`Iterable<ResolvedOwnerConfig>`); returns list of `TargetLang`.*

```mermaid
flowchart TD
    s1(["activeTargetLangs"])
    s2["Set langs"]
    s1 --> s2
    s3["For each ownerCfg in ownerConfigs"]
    s2 --> s3
    s4(["Return [...langs]"])
    s3 --> s4
```

- Sets the langs to `new Set<TargetLang>()`.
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

*Takes `root` (text) and optional `cache` (text); returns function returning nothing.*

Builds a temporary path alongside the destination, calls `tryLock(file)`, throws an error if the taken is a number, and returns the taken.

*Source: [pipeline.ts:191–196](../../../../packages/vibestack/src/pipeline.ts#L191-L196)*

### `generating(memory, specs, output?, staged?)`

Each spec's module written to gen/: its model as it is generated, or why it has none, and then its last module stays (units.ts, `keepLast`). The owners' gen/ follows once every module is written (units.ts, `mirrorGen`).

*Takes `memory` (`Memory`), `specs` (list of `Spec`), optional `output` (text), and optional `staged` (map from text to text); asynchronously returns `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`.*

```mermaid
flowchart TD
    s1(["generating"])
    s2["Set models"]
    s1 --> s2
    s3["ownerConfigFor(output, )"]
    s2 --> s3
    s4["typecheckAll(memory, specs, output, staged)"]
    s3 --> s4
    s5["Set built"]
    s4 --> s5
    s6["For each spec in specs"]
    s5 --> s6
    s7["Set kinds()"]
    s6 --> s7
    s8["Set held"]
    s7 --> s8
    s9["Promise.all(held.values()).then((all) = holdi…"]
    s8 --> s9
    s10["Set finished"]
    s9 --> s10
    s11["For each task in finished.values()"]
    s10 --> s11
    s12["Guaranteed cleanup block"]
    s11 --> s12
```

- Sets the models to `new Map<string, Model>()`.
- Calls `ownerConfigFor(output, "")`.
- Calls `typecheckAll(memory, specs, output, staged)`.
- Sets the built to `new Map<string, Promise<Generated>>()`.
- Walks through each spec in the specs:
  - Sets the needs to `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`.
  - Filters `needs.map((i) => built.get(i))` to items `(p): p is NonNullable<typeof p> => p !== undefined`.
  - Calls `(async (): Promise<Generated> => { if (depPromises.length) await Promise.all(depPromise…`.
  - Reads `void task.catch(() => {})`.
  - Saves its name in the built.
- Helper **`kinds()`** — Returns `new Map((await Promise.all(specs.filter(isKind).map((spec) => built.get(spec.name)!))).fl…`.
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

*Takes `model` (`Model`); returns yes/no flag.*

Returns whether `!!model.stateType` or `!!model.laws.length` or `!!model.evals.length`.

*Source: [pipeline.ts:246](../../../../packages/vibestack/src/pipeline.ts#L246)*

### `modelled(spec, model)`

What a valid model holds, for its line of the report: a kind's types and rules, or how many of each role a spec defines.

*Takes `spec` (`Spec`) and `model` (`Model`); returns text.*

Returns whether ``a kind: ${model.kind.types.join(", ") || "no type"}, ${model.kind.rules.length} rule(s) …` if `model.kind`, sets the parts to `[[model.transitions.length, "transitions"], [model.always.length, "always"], [model…`, and returns parts.filter(([n]) => n).map((p) => p.join(" ")).join(", ") || "definitions only.

*Source: [pipeline.ts:249–253](../../../../packages/vibestack/src/pipeline.ts#L249-L253)*

### `precomputeSimulations(root, specs, targets)`

Warm the normal simulation actions for these module names in a disposable project, using a snapshot from readSpecs.

*Takes `root` (text), `specs` (list of `Spec`), and `targets` (list of text); asynchronously returns list of `Result`.*

Returns `(await precomputedSimulations(root, specs, targets)).results`.

*Source: [pipeline.ts:256–258](../../../../packages/vibestack/src/pipeline.ts#L256-L258)*

### `prepareSimulationReceipts(root, specs, targets, seedParent)`

Prepare the selected simulations and capture certified receipts for a trusted runner.

*Takes `root` (text), `specs` (list of `Spec`), `targets` (list of text), and `seedParent` (text); asynchronously returns `SimulationPreparation`.*

Awaits `precomputedSimulations(root, specs, targets, true)`, returns `{ results }` if `!captured?.receipts.size`, calls `writeSimulationSeed(seedParent, captured.receipts)`, and returns `captured.complete ? { results, seedDirectory: directory } : { results, partialDirectory: …`.

*Source: [pipeline.ts:264–269](../../../../packages/vibestack/src/pipeline.ts#L264-L269)*

### `writeSimulationSeed(parent, receipts)`

*Takes `parent` (text) and `receipts` (`ReadonlyMap<string, Uint8Array>`); returns text.*

- Calls `fs.mkdtempSync(path.join(path.resolve(parent), "simulation-receipts-"))`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Tries the following:
  - Creates directory `writing`.
  - Walks through each entry (`name` and `bytes`) in the receipts:
    - Writes file `path.join(writing, name)`.
  - Calls `fs.renameSync(writing, seed)`.
  - Returns the seed.
  If `error (error)` occurs:
    - Calls `fs.rmSync(owned, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [pipeline.ts:271–284](../../../../packages/vibestack/src/pipeline.ts#L271-L284)*

### `selectSpecsWithImports(specs, targets)`

*Takes `specs` (list of `Spec`) and `targets` (list of text); returns `{ requested: Set<string>; selected: Map<string, Spec>; }`.*

```mermaid
flowchart TD
    s1(["selectSpecsWithImports"])
    s2["Set requested"]
    s1 --> s2
    s3["Set by name"]
    s2 --> s3
    s4["Set selected"]
    s3 --> s4
    s5["Set include(name)"]
    s4 --> s5
    s6["For each name in requested"]
    s5 --> s6
    s7(["Return { requested, selected }"])
    s6 --> s7
```

- Sets the requested to `new Set(targets)`.
- Sets the by name to `new Map(specs.map((spec) => [spec.name, spec]))`.
- Sets the selected to `new Map<string, Spec>()`.
- Helper **`include(name)`:**
  - Returns if the selected already contains the name.
  - Looks up the name in the by name.
  - Throws an error (`no spec has the module name "${name}"`) if the spec is missing.
  - Walks through each imported in `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`:
    - Calls `include(imported)`.
  - Saves the name in the selected.
- Walks through each name in the requested:
  - Calls `include(name)`.
- Returns `requested` and `selected`.

*Source: [pipeline.ts:286–299](../../../../packages/vibestack/src/pipeline.ts#L286-L299)*

### `withSelectedSpecs(root, specs, targets, empty, work)`

*Takes `root` (text), `specs` (list of `Spec`), `targets` (list of text), `empty` (`T`), and `work` (function returning `Pr…`); asynchronously returns `T`.*

- Calls `selectSpecsWithImports(specs, targets)`.
- Returns the empty if the requested's size is missing.
- Calls `lockProject(root)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Runs with guaranteed cleanup:
  - Delegates to `withStableInstallation(() => work(requested, selected))`.
  Always afterwards: calls `release()`.

*Source: [pipeline.ts:301–316](../../../../packages/vibestack/src/pipeline.ts#L301-L316)*

### `nativeReplayOwners(root, specs, configs)`

*Takes `root` (text), `specs` (list of `Spec`), and `configs` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns map from text to list of text.*

- Sets the owners to `new Map<string, string[]>()`.
- Sets the native to `new Map([...configs].filter(([, cfg]) => cfg.targets.some((lang) => lang === "rust"…`.
- Walks through each entry (`dir` and `names`) in `targetModules(root, specs, native)`:
  - Walks through each name in the names:
    - Sets the list to `owners.get(name)` (falling back to an empty list).
    - Appends the directory to the list.
    - Saves the name in the owners.
- Returns the owners.

*Source: [pipeline.ts:318–329](../../../../packages/vibestack/src/pipeline.ts#L318-L329)*

### `precomputedSimulations(root, specs, targets, capture?)`

*Takes `root` (text), `specs` (list of `Spec`), `targets` (list of text), and optional `capture` (yes/no flag); asynchronously returns `{ results: Result[]; captured?: CapturedSimulation; }`.*

Delegates to `withSelectedSpecs(root, specs, targets, { results: [] }, async (requested, selected) =>…`.

*Source: [pipeline.ts:331–368](../../../../packages/vibestack/src/pipeline.ts#L331-L368)*

### `CHECK_RUN`

One sequence even when an application loads more than one copy of the tools.

*Returns same type as `CHECK_RUN`.*

Calls `Symbol.for("vibestack.checkRun")`.

*Source: [pipeline.ts:371](../../../../packages/vibestack/src/pipeline.ts#L371)*

### `prepareProofReceipts(root, specs, targets, seedParent)`

Prepare the selected proofs and capture certified receipts for a trusted runner.

*Takes `root` (text), `specs` (list of `Spec`), `targets` (list of text), and `seedParent` (text); asynchronously returns `SimulationPreparation`.*

Delegates to `withSelectedSpecs(root, specs, targets, { results: [] }, async (_requested, selected) =…`.

*Source: [pipeline.ts:389–414](../../../../packages/vibestack/src/pipeline.ts#L389-L414)*

### `check(root, accept?, log?, mode?, options?)`

*Takes `root` (text), optional `accept` (`false | "frozen" | "reviews" | "unproved"`), optional `log` (function returning nothing), optional `mode` (`TestProfile`), and optional `options` (`CheckOptions`); asynchronously returns `{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }`.*

```mermaid
flowchart TD
    s1(["check"])
    s2["Set from tests"]
    s1 --> s2
    s3{"the from tests is present and fromTests.spl…?"}
    s2 --> s3
    s4["Fail: an error"]
    s3 -- "Yes" --> s4
    s5["Set skip tests"]
    s3 --> s5
    s6["Set wrote"]
    s5 --> s6
    s7["Boolean(options?.only?.length)"]
    s6 --> s7
    s8{"the skip tests exists or the has only exist…?"}
    s7 --> s8
    s9["Fail: an error"]
    s8 -- "Yes" --> s9
    s10{"the accept is false and the mode is normal …?"}
    s8 --> s10
    s11["tryFastCheck(root)"]
    s10 -- "Yes" --> s11
    s12["Set cache"]
    s10 --> s12
    s13["Set loaded config"]
    s12 --> s13
    s14["Set sign off"]
    s13 --> s14
    s15["Protected scope + error handlers"]
    s14 --> s15
    s16["nextStepLabelsFor(root, loadedConfig)"]
    s15 --> s16
    s17["lockProject(root, cache)"]
    s16 --> s17
    s18["observePhases(root)"]
    s17 --> s18
    s19["Set reported"]
    s18 --> s19
    s20["Set attempt()"]
    s19 --> s20
    s21["registerActivePeer()"]
    s20 --> s21
    s22["Guaranteed cleanup block"]
    s21 --> s22
```

- Sets the from tests to `process.env.SPEC_TESTS ? path.relative(process.env.SPEC_TESTS, fs.realpathSync(root…`.
- Throws an error if the from tests is present and `fromTests.split(path.sep)[0]` is not ".." and the from tests is not absolute.
- Sets the skip tests to whether the options' skip tests is true.
- Sets the wrote to `new Map<string, string>()`.
- Calls `Boolean(options?.only?.length)`.
- Throws an error if the skip tests exists or the has only exists and the accept is "reviews" or the accept is "unproved".
- When the accept is false and the mode is "normal" and the skip tests is missing and the has only is missing and the check phases' has subscribers is missing:
  - Calls `tryFastCheck(root)`.
  - When the fast hit exists:
    - Calls `notesRow(root)` (A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.).
    - Sets the results to `[...fastHit.results, waiting]` when the waiting exists, otherwise the fast hit's results.
    - Walks through each `r` in the results:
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
    - Sets the result to an object containing `ok`, `stage`, and `summary`.
    - Sets the results to `[result]`.
    - Calls `log?.(result)`.
    - Returns an object containing `ok`, `results`, `signOff`, and `frozen`.
- Calls `nextStepLabelsFor(root, loadedConfig)`.
- Calls `lockProject(root, cache)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Calls `observePhases(root)`.
- Sets the reported to an empty list.
- Helper **`attempt()`:**
  - Calls `Date.now()`.
  - Sets the run to `(checkRuns[CHECK_RUN] ?? 0) + 1`.
  - Updates `checkRuns[CHECK_RUN] = run`.
  - Builds a temporary path alongside the destination.
  - Sets the results to an empty list.
  - Sets the diverged to false.
  - Helper **`report(result)`:**
    - Sets the shown to `reported[results.length]`.
    - When the shown exists:
      - Updates `diverged ||= !agrees(result, shown)`.
    - Otherwise:
      - When the diverged is missing and the log exists:
        - Appends the result to the reported.
        - Calls `log(result)`.
    - Appends the shown (falling back to the result) to the results.
  - Helper **`confirmReported()`** — Throws `InstallationChanged` if the diverged exists or the results' length is below the reported's length.
  - Runs with guaranteed cleanup:
    - Calls `installedProgram(root, "quint")`.
    - Calls `fs.rmSync(loaded, { recursive: true, force: true })`.
    - Creates directory `loaded`.
    - Awaits `checkLocked(root, accept, loaded, report, mode, wrote, confirmReported, phases?.start, …`.
    - Calls `confirmReported()`.
    - Checks whether every item in the results satisfies `r.ok`.
    - Calls `nextStep(results, { signOff, frozen: accept === "frozen", partial: skipTests || hasOnly…` (The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.).
    - If the ok exists and the manifest metadata exists and the skip tests is missing and the has only is missing and the accept is false or the accept is "frozen" and the mode is "normal" and the wrote's size is missing and `!isUnsure()`, calls `writeCheckManifest(root, manifestMeta.dirs, manifestMeta.specConfig, manifestMeta.works…`.
    - Returns `ok`, `results`, `next`, and `wrote`.
    Always afterwards:
      - Calls `phases?.finish()`.
      - Calls `fs.rmSync(loaded, { recursive: true, force: true })`.
- Calls `registerActivePeer()`.
- Runs with guaranteed cleanup:
  - Delegates to `withStableInstallation(attempt)`.
  Always afterwards:
    - Calls `leavePeer()`.
    - Calls `release()`.

*Source: [pipeline.ts:416–504](../../../../packages/vibestack/src/pipeline.ts#L416-L504)*

### `proofStage(root, memory, specs, models, srcFiles, accepted, accept, stopped, preReadProofs?, specDir?, scope?)`

The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.

*Takes `root` (text), `memory` (`Memory`), `specs` (list of `Spec`), `models` (list of `Model`), `srcFiles` (list of `SrcFile`), `accepted` (map from text to optional `Accepted`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `stopped` (`AbortSignal`), optional `preReadProofs` (`ReadonlyMap<string, string>`), optional `specDir` (text), and optional `scope` ("project" or "shard"); asynchronously returns `{ results: Result[]; ledger?: Record<string, Accepted>; }`.*

- Sets the results to an empty list.
- Helper **`said(ok, summary, detail, where, rules)`** — Appends an object containing `ok` and `summary` to the results.
- Returns `{ results }` if `stopped.aborted`.
- Sets the proof memory to `{ ...memory, actionSignal: stopped }`.
- Tries the following:
  - Sets the ledger to an empty object.
  - Calls `proofUnits(root, models, srcFiles)`.
  - Walks through each item in `strayProofFiles(root, units, models, scope)`:
    - Calls `said(false, emptySpec ? `${file} has nothing to prove: ${emptySpec} defines no type or …`.
  - Sets the dafny problem to whether the units is non-empty and `(await dafnyVersion()).problem`.
  - Throws an error if the dafny problem exists.
  - Reads file `LIB_FILE`.
  - Helper **`writeIfChanged(file, text)`:**
    - Sets the existing to nothing (`undefined`).
    - Tries to updates the existing to `fs.readFileSync(file, "utf8")`; if that fails, updates the existing to nothing (`undefined`).
    - When the existing is not the text:
      - Creates directory `path.dirname(file)`.
      - Writes file `file`.
  - Sets the referenced defs by unit to `new Map<string, Set<string>>()`.
  - Sets the proof texts to `new Map<string, string | undefined>()`.
  - Sets the used imports by unit to `new Map<string, ReturnType<typeof referencedImports<{ fn: string; def: string; from…`.
  - Walks through each `u` in the units:
    - Sets the proof text to `preReadProofs.get(u.proofFile)` when the pre read proofs exists and its proof file is not a std, otherwise `(() => { co…`.
    - Saves its unit in the proof texts.
    - Calls `referencedImports(proofText, u.imports.lemmas)`.
    - Saves its unit in the used imports by unit.
    - Walks through each item in the used imports:
      - Looks up the from in the referenced defs by unit.
      - If the set is missing, saves the from in the referenced defs by unit.
      - Adds the def to the set.
  - Sets the proved to `new Map<string, ProofSummary>()`.
  - Sets the unit meanings to `new Map<string, string>()`.
  - Sets the running to `new Map<string, Promise<ProofSummary | undefined>>()`.
  - Sets the remembering to `new Map<string, Promise<boolean>>()`.
  - Calls `createBatchAuditor()`.
  - Sets the running proofs to 0.
  - Helper **`dafnyCores()`** — Takes the smaller of `4` and `Math.max(1, Math.floor(os.availableParallelism(…`.
  - Walks through each `u` in the units:
    - Looks up its unit in the proof texts.
    - Looks up its unit in the used imports by unit.
    - Sets the meaning to its meaning.
    - Saves its unit in the unit meanings.
    - Sets the used library to "" when the proof text is missing, otherwise libraryFor(lib, proofText) ?? ".
    - Sets the cache unit to an object containing `unit`, `src`, and `proofFile`.
    - Serializes `cacheUnit` to JSON.
    - Sets the recalled to nothing (`undefined`).
    - Saves its unit in the remembering.
    - Helper **`proving(axioms, discarded, signal)`** — Delegates to `remembered<Proof | typeof abandonedProof>({ ...proofMemory, actionSignal: signal }, ent…`.
    - Saves its unit in the running.
  - Awaits `allDone(units.map((u) => running.get(u.unit)!))`.
  - Returns `{ results }` if `stopped.aborted`.
  - Builds a temporary path alongside the destination.
  - Sets the kept proof files to `new Set<string>()`.
  - Sets the kept proof dirs to `new Set<string>([path.join(proofRoot, ".shared")])`.
  - Sets the specs by unit to `new Map(specs.map((s) => [`${s.name}.ts`, s]))`.
  - Walks through each `u` in the units:
    - Looks up its unit in the proved.
    - Calls `proofPaths(u.unit)`.
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - Adds the abs directory to the kept proof dirs.
    - Adds the abs log to the kept proof files.
    - Adds the dfy file to the kept proof files.
    - If `proof.hasScaffold`, adds the abs scaffold to the kept proof files.
    - Looks up its unit in the unit meanings.
    - Sets the was to `accepted[u.unit]`.
    - Sets the valid to the was' unproved when its source is missing and the was' text is the meaning, otherwise an empty list.
    - Sets the outdated to whether the was exists and the was' text is not `meaning ? `; the ${was.unproved.length} accepted earlier were a…`.
    - Filters the proof's unproved to items where `!valid.includes(x)`.
    - Sets the retained to the proof's unproved when the accept is "unproved", otherwise `valid.filter((x) => proof.unproved.include…`.
    - If its source is missing and `retained.length`, updates `ledger[u.unit] = { text: meaning, unproved: retained }`.
    - Sets the start to `proof.hasScaffold ? `\n their lemmas without a body yet, each with one to start fro…`.
    - Helper **`named(xs)`:**
      - Looks up its unit in the specs by unit.
      - Sets the words to `new Set(xs.join(" ").match(/[A-Za-z_]\w*/g))`.
      - Transforms each item of `spec?.rules.filter((r) => r.defs.some((d) => words.has(d)))`.
    - Helper **`listed(xs)`** — Delegates to `indent(xs.map((x) => x + (proof.exhausted.includes(x) ? " [the prover ran out of resour…`.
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
        - Builds a temporary path alongside the destination.
        - When `item.isDirectory()`:
          - If the kept proof dirs does not contain the full, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - Otherwise:
          - If the kept proof files does not contain the full, calls `fs.rmSync(full, { force: true })`.
  - Returns an object containing `results` and `ledger`.
  If `error (e)` occurs:
    - Throws `e` if `e instanceof InstallationChanged`.
    - If the stopped's aborted is missing, calls `said(false, (e as Error).message)`.
    - Returns `{ results }`.

*Source: [pipeline.ts:511–744](../../../../packages/vibestack/src/pipeline.ts#L511-L744)*

### `checkPhases`

Calls `channel("vibestack:check:phase")`.

*Source: [pipeline.ts:751](../../../../packages/vibestack/src/pipeline.ts#L751)*

### `observePhases(root)`

*Takes `root` (text); returns optional `{ start: StartPhase; finish: () => void; }`.*

- Returns if the check phases' has subscribers is missing.
- Calls `performance.now()`.
- Sets the check started at to `performance.timeOrigin + started`.
- Sets the open to `new Set<EndPhase>()`.
- **`start(phase)`:**
  - Helper **`publish(event, at)`** — Delegates to `checkPhases.publish({ root, checkStartedAt, phase, event, elapsedMs: at - started })`.
  - Helper **`end(at)`** — If `open.delete(end)`, calls `publish("end", at)`.
  - Adds the end to the open.
  - Calls `publish("start", performance.now())`.
  - Returns the end.
- **`finish()`:**
  - Walks through each end in the open:
    - Calls `end()`.

*Source: [pipeline.ts:753–770](../../../../packages/vibestack/src/pipeline.ts#L753-L770)*

### `srcStampEntries(root, scanDirs)`

*Takes `root` (text) and `scanDirs` (list of text); returns list of `[string, string]`.*

Maps each item of `scanDirs
    .flatMap((dir) => filesUnder(root, `${dir}src`))
    .filter((f) => POLYGLOT_SRC_EXT.test(f) && !/\.d\.vibex?\.ts$/.test(f))` ((f): [string, string] => { const stat = fs.statSync(path.jo…).

*Source: [pipeline.ts:775–783](../../../../packages/vibestack/src/pipeline.ts#L775-L783)*

### `readGeneratedModuleText(root, name, staged)`

*Takes `root` (text), `name` (text), and `staged` (`ReadonlyMap<string, string>`); returns optional text.*

```mermaid
flowchart TD
    s1(["readGeneratedModuleText"])
    s2["Builds path from root / gen / ${name}.ts"]
    s1 --> s2
    s3["staged.get(genFile)"]
    s2 --> s3
    s4{"the from staged is present?"}
    s3 --> s4
    s5["Return fromStaged"]
    s4 -- "Yes" --> s5
    s6["Builds path from cacheDirectory(root) / oracl…"]
    s4 --> s6
    s7{"fs.existsSync(oracleFile)?"}
    s6 --> s7
    s8["Reads file oracleFile"]
    s7 -- "Yes" --> s8
    s9{"fs.existsSync(genFile)?"}
    s7 --> s9
    s10["Reads file genFile"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Builds a temporary path alongside the destination.
- Looks up the gen file in the staged.
- Returns the from staged if the from staged is present.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(oracleFile)`, reads file `oracleFile`.
- If `fs.existsSync(genFile)`, reads file `genFile`.
- Returns nothing (`undefined`).

*Source: [pipeline.ts:785–793](../../../../packages/vibestack/src/pipeline.ts#L785-L793)*

### `createDomainLoader(root, loaded, specsByName, staged)`

*Takes `root` (text), `loaded` (text), `specsByName` (`ReadonlyMap<string, Spec>`), and `staged` (`ReadonlyMap<string, string>`); returns function returning async any value.*

```mermaid
flowchart TD
    s1(["createDomainLoader"])
    s2["Set ready"]
    s1 --> s2
    s3["Set written"]
    s2 --> s3
    s4["Set modules"]
    s3 --> s4
    s5["Set ensureFiles(name)"]
    s4 --> s5
    s6["modules.get(name)"]
    s5 --> s6
    s7{"the pending is missing?"}
    s6 --> s7
    s8["ensureFiles(name)"]
    s7 -- "Yes" --> s8
    s9(["Return pending"])
    s7 --> s9
```

- Sets the ready to false.
- Sets the written to `new Set<string>()`.
- Sets the modules to `new Map<string, Promise<any>>()`.
- Helper **`ensureFiles(name)`:**
  - Returns if the written already contains the name.
  - Adds the name to the written.
  - When the ready is missing:
    - Creates directory `loaded`.
    - Builds a temporary path alongside the destination.
    - Sets the package text to `staged.get(path.join(root, "gen", "package.json"))` (falling back to `(fs.existsSync(oraclePkg) ? f…`).
    - Writes file `path.join(loaded, "package.json")`.
    - Updates the ready to true.
  - Looks up the name in the specs by name.
  - When the spec exists:
    - Walks through each dep in the spec's imports:
      - Calls `ensureFiles(dep)`.
  - Builds a temporary path alongside the destination.
  - Calls `readGeneratedModuleText(root, name, staged)`.
  - Throws an error (`missing generated module ${name}.ts`) if the text is missing.
  - Writes file `dst`.
- Looks up the name in the modules.
- When the pending is missing:
  - Calls `ensureFiles(name)`.
  - Updates the pending to `import(pathToFileURL(path.join(loaded, `${name}.ts`)).href)`.
  - Saves the name in the modules.
- Returns the pending.

*Source: [pipeline.ts:795–826](../../../../packages/vibestack/src/pipeline.ts#L795-L826)*

### `takeGuardSnapshot(root, config, dirs, proofTextsRead, projectSpecFiles)`

*Takes `root` (text), `config` (`ReturnType<typeof loadConfig>`), `dirs` (list of text), `proofTextsRead` (`ReadonlyMap<string, string>`), and `projectSpecFiles` (list of text); returns `GuardSnapshot`.*

Returns an object containing `specConfigKey` and `specDigests`.

*Source: [pipeline.ts:835–842](../../../../packages/vibestack/src/pipeline.ts#L835-L842)*

### `sourcesChanged(root, snap, srcFiles)`

*Takes `root` (text), `snap` (`GuardSnapshot`), and `srcFiles` (list of `SrcFile`); returns yes/no flag.*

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

*Takes `root` (text), `next` (`ReviewLock`), and `lock` (`ReviewLock`); returns optional text.*

- Returns nothing (`undefined`) if `!changesLedger(root, next)`.
- Helper **`differs(now, was)`** — Filters `[...new Set([...Object.keys(now), ...Object.keys(was)])]` to items where `JSON.stringify(now[key])` is not `JSON.stringify(was[ke…`.
- Sets the entries to `[...differs(next.specs, lock.specs), ...differs(next.contracts, lock.contracts), ..…`.
- Returns entries.length ? entries.join("\n") : "the file is missing or laid out otherwise.

*Source: [pipeline.ts:859–865](../../../../packages/vibestack/src/pipeline.ts#L859-L865)*

### `verifyDefinitionsLoad(memory, root, name, specsByName, staged, loadDomain)`

*Takes `memory` (`Memory`), `root` (text), `name` (text), `specsByName` (`ReadonlyMap<string, Spec>`), `staged` (`ReadonlyMap<string, string>`), and `loadDomain` (function returning async any value).*

```mermaid
flowchart TD
    s1(["verifyDefinitionsLoad"])
    s2["Set closure"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["Set walk(n)"]
    s3 --> s4
    s5["walk(name)"]
    s4 --> s5
    s6["remembered(memory, entry(root, simulate, load…"]
    s5 --> s6
```

- Sets the closure to an empty list.
- Sets the seen to `new Set<string>()`.
- Helper **`walk(n)`:**
  - Returns if the seen already contains `n`.
  - Adds `n` to the seen.
  - Looks up `n` in the specs by name.
  - When `s` exists:
    - Walks through each dep in the s' imports:
      - Calls `walk(dep)`.
  - Sets the code to readGeneratedModuleText(root, n, staged) ?? ".
  - Appends ``${n}:${sha(code)}`` to the closure.
- Calls `walk(name)`.
- Awaits `remembered(memory, entry(root, "simulate", `load ${name}`, { modules: closure.join(",")…`.

*Source: [pipeline.ts:875–891](../../../../packages/vibestack/src/pipeline.ts#L875-L891)*

### `cleanPriorProofToolDirs(root)`

*Takes `root` (text).*

```mermaid
flowchart TD
    s1(["cleanPriorProofToolDirs"])
    s2["Builds path from root / gen / proof"]
    s1 --> s2
    s3{"!fs.existsSync(proofRoot)?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["For each unit in fs.readdirSync(proofRoot, { …"]
    s3 --> s5
```

- Builds a temporary path alongside the destination.
- Returns if `!fs.existsSync(proofRoot)`.
- Walks through each unit in `fs.readdirSync(proofRoot, { withFileTypes: true })`:
  - When `unit.isDirectory()` or its name starts with ".":
    - Builds a temporary path alongside the destination.
    - Walks through each item in `fs.readdirSync(unitDir, { withFileTypes: true })`:
      - If `item.isDirectory()`, calls `fs.rmSync(path.join(unitDir, item.name), { recursive: true, force: true })`.

*Source: [pipeline.ts:893–903](../../../../packages/vibestack/src/pipeline.ts#L893-L903)*

### `tsconfigMayIncludeGenProof(root)`

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["tsconfigMayIncludeGenProof"])
    s2["Builds path from root / tsconfig.json"]
    s1 --> s2
    s3{"!fs.existsSync(file)?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(file)`.
- Tries the following:
  - Calls `fs.readFileSync(file, "utf8") .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\/…`.
  - Parses `raw` as JSON.
  - Returns false if the parsed's exclude is an array and `parsed.exclude.some((e) => typeof e === "string" && /^(?:\.\/)?gen(?:\/proof)?(?:\/\*+|\/)?$/.test(e))`.
  - Returns false if the parsed's files is an array and the parsed's include is not an array.
  - Returns true if the parsed's include is not an array.
  - Checks whether any item in the parsed's include satisfies `{ if (typeof p` is not `"string") return true; const norm…`.
  On failure:
    - Returns true.

*Source: [pipeline.ts:905–926](../../../../packages/vibestack/src/pipeline.ts#L905-L926)*

### `ownerForTargetLang(ownerCfg, targetLang)`

*Takes `ownerCfg` (`ResolvedOwnerConfig`) and `targetLang` (`TargetLang`); returns `ResolvedOwnerConfig`.*

Returns the owner config if the target language is the owner config's language, sets the types mode to "vibelang" when the target language is "vibelang", otherwise whether `targetLang === "ts" ? "tsc" : targetLang =…`, and returns an object containing `lang`, `stages`, and `types`.

*Source: [pipeline.ts:940–954](../../../../packages/vibestack/src/pipeline.ts#L940-L954)*

### `missingManifestFallback(root, dir, lang)`

*Takes `root` (text), `dir` (text), and `lang` (`TargetLang`); returns `{ ok: boolean; summary: string; where: string; }`.*

- When the language is "vibelang" or the language is "ts":
  - Filters `["src", "test"]` to items where `fs.existsSync(path.join(root, dir, d))`.
  - Returns an object containing `ok` and `summary`.
- Sets the manifest name to "Anchor.toml" when the language is "solana", otherwise whether `lang === "rust" ? "Cargo.toml" : lang === "pyth…`.
- Sets the dirs to check to `["src", "tests", "test"]` when the language is "python", otherwise whether the language is `"solidity" ? ["src", "test"…`.
- Filters the dirs to check to items where `fs.existsSync(path.join(root, dir, d))`.
- Returns an object containing `ok` and `summary`.

*Source: [pipeline.ts:956–981](../../../../packages/vibestack/src/pipeline.ts#L956-L981)*

### `startTypesAndProof(root, memory, config, dirs, ownerConfigs, specs, models, srcFiles, unproved, accept, proofSignal, proofTextsRead, observe?, filter?)`

*Takes `root` (text), `memory` (`Memory`), `config` (`ResolvedVibestackConfig`), `dirs` (list of text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (list of `Spec`), `models` (list of `Model`), `srcFiles` (list of `SrcFile`), `unproved` (map from text to optional `Accepted`), `accept` (`false | "frozen" | "reviews" | "unproved"`), `proofSignal` (`AbortSignal`), `proofTextsRead` (`ReadonlyMap<string, string>`), optional `observe` (`StartPhase`), and optional `filter` (`{ readonly runTypes: boolean; readonly runProof: boolean; r…`); returns `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`.*

```mermaid
flowchart TD
    s1(["startTypesAndProof"])
    s2["Set run types"]
    s1 --> s2
    s3["Set run proof"]
    s2 --> s3
    s4["Set frozen"]
    s3 --> s4
    s5{"the run proof exists?"}
    s4 --> s5
    s6["cleanPriorProofToolDirs(root)"]
    s5 -- "Yes" --> s6
    s7["Set any types"]
    s5 --> s7
    s8["Set typed"]
    s7 --> s8
    s9["Set typechecks"]
    s8 --> s9
    s10{"the typed exists?"}
    s9 --> s10
    s11["void Promise.allSettled(typechecks).then(()…"]
    s10 -- "Yes" --> s11
    s12["Set root types index"]
    s10 --> s12
    s13["Set wait root types"]
    s12 --> s13
    s14["Set startProof()"]
    s13 --> s14
    s15["Set proving"]
    s14 --> s15
    s16(["Return { anyTypes, typechecks, proving }"])
    s15 --> s16
```

- Sets the run types to `filter?.runTypes` (falling back to true).
- Sets the run proof to `filter?.runProof` (falling back to true).
- Sets the frozen to `filter?.frozen` (falling back to whether the accept is "frozen").
- If the run proof exists, calls `cleanPriorProofToolDirs(root)`.
- Sets the any types to `runTypes && dirs.some((dir) => ownerConfigs.get(dir)!.stages.types !== "skip")`.
- Sets the typed to `observe?.("types")` when the any types exists, otherwise nothing (`undefined`).
- Sets the typechecks to an empty list when the any types is missing, otherwise `dirs.map(async (dir): Promise<OwnerTypecheckResult> => { const own…`.
- If the typed exists, reads `void Promise.allSettled(typechecks).then(() => typed())`.
- Sets the root types index to `dirs.indexOf("")` when the any types exists, otherwise -1.
- Sets the wait root types to the entry for the root types index in typechecks when the root types index is at least 0 and `tsconfigMayIncludeGenProof(root)`, otherwise `…`.
- Helper **`startProof()`:**
  - If the run proof is missing, delegates to `Promise.resolve({ results: [] })`.
  - Calls `observe?.("proof")`.
  - Calls `proofStage(root, memory, specs, models, srcFiles, unproved, accept, proofSignal, proofT…` (The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.).
  - If the proved exists, reads `void p.then(() => proved(), () => proved())`.
  - Returns `p`.
- Sets the proving to `waitRootTypes.then(startProof, startProof)` when the wait root types exists, otherwise `startProof()`.
- Returns `anyTypes`, `typechecks`, and `proving`.

*Source: [pipeline.ts:983–1051](../../../../packages/vibestack/src/pipeline.ts#L983-L1051)*

### `buildReplaySteps(model, tested, loadDomain, opaqueTraces?)`

*Takes `model` (`Model`), `tested` (`NonNullable<Simulation["tested"]>`), `loadDomain` (function returning async any value), and optional `opaqueTraces` (`Simulation["opaqueTraces"]`); asynchronously returns list of list of `Step`.*

```mermaid
flowchart TD
    s1(["buildReplaySteps"])
    s2["loadDomain(model.name)"]
    s1 --> s2
    s3["Set replayFrom(traceEvents, tables)"]
    s2 --> s3
    s4{"model.opaques.length and opaqueTraces?.leng…?"}
    s3 --> s4
    s5["Maps each item of opaqueTraces (({ events, …"]
    s4 -- "Yes" --> s5
    s6["Maps each item of tested.traces ((traceEvents…"]
    s4 --> s6
```

- Awaits `loadDomain(model.name)`.
- Helper **`replayFrom(traceEvents, tables)`:**
  - If the tables exists, calls `standIn(domain, [{ tables }])`.
  - Sets the steps to `[{ state: domain.initial, ...(tables ? { tables } : {}) }]`.
  - Sets the cur to the domain's initial.
  - Walks through each sent in the trace events:
    - Sets `{ by, ...carried }` to the sent.
    - Calls `domain.step(cur, carried, by)`.
    - Sets the out to the next's out when `model.output`, otherwise nothing (`undefined`).
    - Updates the cur to `model.output ? next.state : next`.
    - Appends an object containing `event` and `state` to the steps.
  - Returns the steps.
- If `model.opaques.length` and `opaqueTraces?.length`, transforms each item of the opaque traces.
- Transforms each item of the tested's traces.

*Source: [pipeline.ts:1053–1077](../../../../packages/vibestack/src/pipeline.ts#L1053-L1077)*

### `runReplayBatchForLang(lang, reqs)`

*Takes `lang` (`TargetLang`) and `reqs` (list of `ReplayRequest`); asynchronously returns list of `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runReplayBatchForLang"])
    s2{"the reqs is empty?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4{"the language is rust?"}
    s2 --> s4
    s5["import(./targets/rust.ts)"]
    s4 -- "Yes" --> s5
    s6{"the language is python?"}
    s4 --> s6
    s7["import(./targets/python.ts)"]
    s6 -- "Yes" --> s7
    s8{"the language is solana?"}
    s6 --> s8
    s9["import(./targets/solana.ts)"]
    s8 -- "Yes" --> s9
    s10["loadTarget(lang)"]
    s8 --> s10
    s11{"!backend?.replay?"}
    s10 --> s11
    s12["Return []"]
    s11 -- "Yes" --> s12
    s13["concurrent"]
    s11 --> s13
```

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

*Takes `root` (text), `ownerDirPrefix` (text), `ownerCfg` (`ResolvedOwnerConfig`), `entries` (list of `TargetReplay`), `loadDomain` (function returning async any value), `memory` (`Memory`), and `frozen` (yes/no flag); asynchronously returns list of `Result`.*

```mermaid
flowchart TD
    s1(["replayTargetGroup"])
    s2["Set replay langs"]
    s1 --> s2
    s3["For each lang in ownerCfg.targets"]
    s2 --> s3
    s4{"the replay langs' length is missing or the …?"}
    s3 --> s4
    s5["Return []"]
    s4 -- "Yes" --> s5
    s6["Set projected"]
    s4 --> s6
    s7["entries.flatMap(({ spec, model, quintTraces }…"]
    s6 --> s7
    s8["concurrent"]
    s7 --> s8
    s9["perLangResults.flat()"]
    s8 --> s9
```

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

*Takes `ownerCfg` (`ResolvedOwnerConfig`); returns yes/no flag.*

Returns whether `ownerCfg.targets.includes("rust")` or `ownerCfg.targets.includes("solana")`.

*Source: [pipeline.ts:1162–1164](../../../../packages/vibestack/src/pipeline.ts#L1162-L1164)*

### `runCustomShellCommand(command, cwd, mode)`

*Takes `command` (text), `cwd` (text), and `mode` (`TestProfile`); asynchronously returns `{ ok: boolean; output: string; }`.*

- Sets the shell to "cmd" when the process' platform is "win32", otherwise "sh".
- Sets the flag to "/c" when the process' platform is "win32", otherwise "-c".
- Sets the environment to `{ ...process.env, ...(mode === "nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}), }`.
- Awaits `exec(shell, [flag, command], cwd, env)`.
- Trims whitespace from ``${res.stdout}\n${res.stderr}``.
- Returns an object containing `ok`, `output`, and `output`.

*Source: [pipeline.ts:1166–1183](../../../../packages/vibestack/src/pipeline.ts#L1166-L1183)*

### `resolveCustomTestCommand(_ownerDir, ownerCfg)`

*Takes `_ownerDir` (text) and `ownerCfg` (`ResolvedOwnerConfig`); returns optional text.*

Returns the owner config's test command when `ownerCfg.testCommand`, otherwise returns nothing (`undefined`).

*Source: [pipeline.ts:1185–1188](../../../../packages/vibestack/src/pipeline.ts#L1185-L1188)*

### `withNightlyEnv(mode, fn)`

*Takes `mode` (`TestProfile`) and `fn` (function returning async `T`); asynchronously returns `T`.*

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

*Takes `root` (text), `dirs` (list of text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `specs` (list of `Spec`), `modelsMap` (`ReadonlyMap<string, Model>`), `memory` (`Memory`), `within` (function returning `Result`), `report` (function returning nothing), `manifestExtraFiles` (set of text), optional `mode` (`TestProfile`), optional `frozen` (yes/no flag), and optional `srcFiles` (list of `SrcFile`); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["runOwnerVerifyStages"])
    s2["withNightlyEnv(mode, () = allDone(dirs.map(as…"]
    s1 --> s2
    s3["Set cache safe"]
    s2 --> s3
    s4["For each item in perDir"]
    s3 --> s4
    s5(["Return cacheSafe"])
    s4 --> s5
```

- Awaits `withNightlyEnv(mode, () => allDone(dirs.map(async (dir) => { const ownerCfg = ownerConf…`.
- Sets the cache safe to true.
- Walks through each item in the per directory:
  - If its cache safe is missing, updates the cache safe to false.
  - Walks through each `f` in its extra files:
    - Adds `f` to the manifest extra files.
  - Walks through each `r` in its emitted:
    - Calls `report(r)`.
- Returns the cache safe.

*Source: [pipeline.ts:1202–1313](../../../../packages/vibestack/src/pipeline.ts#L1202-L1313)*

### `runOwnerTestsStages(ctx)`

*Takes `ctx` (`{ root: string; config: ResolvedVibestackConfig; dirs: read…`); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["runOwnerTestsStages"])
    s2["Set { root, config, dirs, ownerConfigs, spe…"]
    s1 --> s2
    s3{"!dirs.some((dir) = ownerConfigs.get(dir)!.s…?"}
    s2 --> s3
    s4["skip(tests, disabled by vibestack config)"]
    s3 -- "Yes" --> s4
    s5["observe?.(tests)"]
    s3 --> s5
    s6["Set cache safe"]
    s5 --> s6
    s7["Set runsVitest(dir)"]
    s6 --> s7
    s8["takes the larger of 1 and Math.floor(os.avail…"]
    s7 --> s8
    s9["takes the smaller of os.totalmem() and proces…"]
    s8 --> s9
    s10["takes the larger of 1 and Math.floor(usable /…"]
    s9 --> s10
    s11["Guaranteed cleanup block"]
    s10 --> s11
```

- Sets `{ root, config, dirs, ownerConfigs, spe…` to the ctx.
- When `!dirs.some((dir) => ownerConfigs.get(dir)!.stages.tests !== "skip")`:
  - Calls `skip("tests", "disabled by vibestack config")`.
  - Returns true.
- Calls `observe?.("tests")`.
- Sets the cache safe to true.
- Helper **`runsVitest(dir)`** — Looks up the directory in the owner configs, then returns whether `dirs.includes(dir)` and the config's stages tests is "vitest" and the config's test command is missing and `(cfg.lang` is `…`.
- Takes the larger of `1` and `Math.floor(os.availableParallelism() / Math.max…`.
- Takes the smaller of `os.totalmem()` and `process.constrainedMemory() || Number.POSITIVE_…`.
- Takes the larger of `1` and `Math.floor(usable / TEST_PACKAGE_BYTES)`.
- Runs with guaranteed cleanup:
  - Awaits `withSpecDir(config.spec.dir, () => pool(dirs, async (dir): Promise<Reported<"tests" | "…`.
  - For let i = 0; i < dirs.length; i++:
    - Walks through each `r` in the entry for `i` in allTestRows:
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns the cache safe.
  Always afterwards: calls `tested?.()`.

*Source: [pipeline.ts:1315–1419](../../../../packages/vibestack/src/pipeline.ts#L1315-L1419)*

### `reportTypecheckResults(root, dirs, ownerConfigs, typechecks, within, report, manifestExtraFiles)`

*Takes `root` (text), `dirs` (list of text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `typechecks` (list of async `OwnerTypecheckResult`), `within` (function returning `Result`), `report` (function returning nothing), and `manifestExtraFiles` (set of text); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["reportTypecheckResults"])
    s2["Set cache safe"]
    s1 --> s2
    s3["concurrent"]
    s2 --> s3
    s4["For each [i, dir] in dirs.entries()"]
    s3 --> s4
    s5(["Return cacheSafe"])
    s4 --> s5
```

- Sets the cache safe to true.
- Runs `typechecks` concurrently and collects every outcome.
- Walks through each entry (`i` and `dir`) in `dirs.entries()`:
  - Looks up the directory in the owner configs.
  - Sets the response to the entry for `i` in typesResults.
  - Helper **`types(ok, summary, detail, where)`** — Delegates to `report(within(dir, { ok, stage: "types", summary, detail: ok ? "" : detail, where }))`.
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
          - Walks through each `f` in `outcome.extraFiles ?? []`:
            - Adds `f` to the manifest extra files.
          - Calls `types(outcome.ok, outcome.summary, indent((outcome.detail ?? "").trim()), outcome.where…`.
        - Otherwise:
          - When `entryItem.primary`:
            - Calls `missingManifestFallback(root, dir, entryItem.lang)`.
            - Calls `types(fb.ok, fb.summary, "", fb.where)`.
- Returns the cache safe.

*Source: [pipeline.ts:1421–1455](../../../../packages/vibestack/src/pipeline.ts#L1421-L1455)*

### `createExploreScheduler(root, dirs, ownerConfigs, memory, mode, running, exploreSignal, observe?)`

*Takes `root` (text), `dirs` (list of text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `memory` (`Memory`), `mode` (`TestProfile`), `running` (list of async any value), `exploreSignal` (`AbortSignal`), and optional `observe` (`StartPhase`); returns `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`.*

- Sets the explore remembered to `new Map<string, number>()`.
- Checks whether any item in the dirs satisfies `ownerConfigs.get(dir)!.stages.explore !== "skip"`.
- Sets the explored to nothing (`undefined`) when the any explore is missing, otherwise `observe?.("explore")`.
- Helper **`launchFor(dir)`** — Looks up the directory in the owner configs, then returns whether `ownerCfg.stages.explore === "skip" ? Promise.resolve([] as Reported<"explore" | "skipped"…`.
- Transforms each item of the dirs.
- Helper **`finish()`:**
  - Returns nothing (`undefined`) if the any explore is missing.
  - Calls `allDone(dirs.map((dir, idx) => { const existing = immediate[idx]; if (existing) return …`.
  - Appends `p.catch(() => {})` to the running.
  - Returns `p`.
- Returns `exploreRemembered` and `finish`.

*Source: [pipeline.ts:1457–1499](../../../../packages/vibestack/src/pipeline.ts#L1457-L1499)*

### `resolveCheckFilter(only, config, owners)`

*Takes `only` (optional list of text), `config` (`ResolvedVibestackConfig`), and `owners` (`ReadonlyMap<string, ResolvedOwnerConfig>`); returns `ResolvedCheckFilter | { readonly error: Result; }`.*

- Returns an empty object if `!only?.length`.
- Sets the selected stages to `new Set<CheckStage>()`.
- Sets the selected dirs to `new Set<string>()`.
- Sets the by area to `new Map<string, string>()`.
- Sets the valid owner labels to `new Set<string>()`.
- Walks through each entry (`area` and `cfg`) in `Object.entries(config.spec.ownerConfigs)`:
  - Sets the prefix to ``${cfg.dir}/`` when `cfg.dir`, otherwise "".
  - When the owners already contains the prefix:
    - Saves the area in the by area.
    - Adds the area to the valid owner labels.
    - If `cfg.dir`, adds the config's directory to the valid owner labels.
- Sets the by basename to `new Map<string, string[]>()`.
- Walks through each directory in `owners.keys()`:
  - When the directory is missing:
    - Adds "root" to the valid owner labels.
    - Skips to the next iteration.
  - Calls `dir.slice(0, -1)`.
  - Adds the trimmed to the valid owner labels.
  - Calls `path.posix.basename(trimmed)`.
  - Sets the list to `byBasename.get(base)` (falling back to an empty list).
  - Appends the directory to the list.
  - Saves the base in the by basename.
- Helper **`matchOwner(token)`:**
  - Returns `owners.has("") ? "" : undefined` if the token is "root" or the token is ".".
  - Looks up the token in the by area.
  - Returns the area hit if the area hit is present.
  - Calls `token.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
  - Sets the with slash to ``${cleaned}/`` when the cleaned exists, otherwise "".
  - Returns the with slash if the owners already contains the with slash.
  - Looks up the cleaned in the by basename.
  - Returns the first item in the base hits when the base hits' length is 1, otherwise returns nothing (`undefined`).
- Helper **`unknownError(tok)`** — Returns an object containing `error`, `ok`, `stage`, `summary`, and `tok`.
- Walks through each raw in the only:
  - Trims whitespace from `raw`.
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
- Returns an object containing `error`, `ok`, `stage`, and `summary` when the selected stages already contains "verify" and `[...active].every((dir) => owners.get(dir)!.stages.verify === "none")`, otherwise returns `{ ...(selectedStages.size ? { selectedStages } : {}), ...(selectedDirs.size ? { selectedD…`.

*Source: [pipeline.ts:1506–1583](../../../../packages/vibestack/src/pipeline.ts#L1506-L1583)*

### `stageNeedsFor(selectedStages?)`

*Takes optional `selectedStages` (set of `CheckStage`); returns `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`.*

- Sets the need always to whether the selected stages is missing or the selected stages already contains "always".
- Sets the need sometimes to whether the selected stages is missing or the selected stages already contains "sometimes".
- Sets the need replay to whether the selected stages is missing or the selected stages already contains "replay".
- Sets the need traces to whether the selected stages is missing or the selected stages already contains "traces".
- Returns an object containing `needAlways`, `needReplay`, and `needSim`.

*Source: [pipeline.ts:1585–1603](../../../../packages/vibestack/src/pipeline.ts#L1585-L1603)*

### `runTracesStage(ctx)`

*Takes `ctx` (`{ root: string; dirs: string[]; scripts: Map<string, Record…`); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["runTracesStage"])
    s2["Set { root, dirs, scripts, ownerConfigs, ma…"]
    s1 --> s2
    s3["Set cache safe"]
    s2 --> s3
    s4["observe?.(traces)"]
    s3 --> s4
    s5["Guaranteed cleanup block"]
    s4 --> s5
```

- Sets `{ root, dirs, scripts, ownerConfigs, ma…` to the ctx.
- Sets the cache safe to true.
- Calls `observe?.("traces")`.
- Runs with guaranteed cleanup:
  - Reads `domainsLoaded ?? loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines…`.
  - Sets the traces remembered to `new Map<string, number>()`.
  - Awaits `allDone(dirs.map(async (dir) => { const ownerCfg = ownerConfigs.get(dir)!; const backen…`.
  - For let i = 0; i < dirs.length; i++:
    - Sets the driver rows to `allTraceRows[i].filter(([ok, , , , where]) => ok && (!!where?.startsWith("test/driv…`.
    - If the driver rows exceeds `(tracesRemembered.get(dirs[i]) ?? 0)`, updates the cache safe to false.
    - Walks through each `r` in the entry for `i` in allTraceRows:
      - Calls `report(within(dirs[i], toResult(r)))`.
  - Returns the cache safe.
  Always afterwards: calls `traced?.()`.

*Source: [pipeline.ts:1605–1655](../../../../packages/vibestack/src/pipeline.ts#L1605-L1655)*

### `settleSimulationsAndReplay(ctx)`

*Takes `ctx` (`{ root: string; frozen: boolean; activeDirs: readonly strin…`).*

```mermaid
flowchart TD
    s1(["settleSimulationsAndReplay"])
    s2["Set { root, activeDirs, ownerConfigs, simul…"]
    s1 --> s2
    s3["loadConfig(root)"]
    s2 --> s3
    s4["Set replay by owner"]
    s3 --> s4
    s5["For each { spec, model, simulated } in simula…"]
    s4 --> s5
    s6{"the replay by owner's size exceeds 0?"}
    s5 --> s6
    s7["Maps each item of [...replayByOwner.entries…"]
    s6 -- "Yes" --> s7
```

- Sets `{ root, activeDirs, ownerConfigs, simul…` to the ctx.
- Calls `loadConfig(root)`.
- Sets the replay by owner to `new Map<string, TargetReplay[]>()`.
- Walks through each item in the simulations:
  - Sets `{ said, tested, opaqueTraces, quintTrac…` to the simulated.
  - If the tested exists, saves the model's name in the machines.
  - Sets the visible said to `selectedStages ? said.filter((r) => selectedStages.has(r.stage as CheckStage) || (!…`.
  - Calls `visibleSaid.forEach(report)`.
  - When the selected stages is missing:
    - Sets the ran to `new Set(said.map((r) => r.stage))`.
    - Filters `(["sometimes", "replay"] as const)` to items where the ran does not contain `s` and `(s` is not `"sometimes" || model.sometimes…`.
    - If `notRun.length` and `said.some((r) => !r.ok)`, calls `skip(`${notRun.join(" and ")} of ${spec.file}`, "simulation stopped at the failure abov…`.
  - When the need replay exists or `!said.every((r) => r.ok)`:
    - Sets the native dirs to `ctx.replayOwners.get(spec.name)` (falling back to an empty list).
    - When `nativeDirs.length` and `!quintTraces?.length`:
      - Calls `report({ ok: false, stage: "replay", summary: `${spec.file}: missing Quint observations…`.
      - Skips to the next iteration.
    - Calls `ownerFrom(root, spec.file, config.spec)`.
    - Sets the primary to ``${owned}/`` when the owned exists, otherwise "".
    - Sets the replay dirs to `new Set(nativeDirs)`.
    - If the tested exists and `activeDirs.includes(primary)`, adds the primary to the replay dirs.
    - Walks through each directory in the replay dirs:
      - Sets the list to `replayByOwner.get(dir)` (falling back to an empty list).
      - Appends an object containing `spec` and `tested` to the list.
      - Saves the directory in the replay by owner.
- When the replay by owner's size exceeds 0:
  - Transforms each item of `[...replayByOwner.entries()]`.
  - Awaits `allDone(replayTasks)`.
  - Walks through each replay results in the all replays:
    - Calls `replayResults.forEach(report)`.

*Source: [pipeline.ts:1657–1723](../../../../packages/vibestack/src/pipeline.ts#L1657-L1723)*

### `finishExploreStage(dirs, explorePromise, exploreRemembered, within, toResult, report, skip)`

*Takes `dirs` (list of text), `explorePromise` (optional async list of list of `Reported`), `exploreRemembered` (`ReadonlyMap<string, number>`), `within` (function returning `Result`), `toResult` (function returning `Result`), `report` (function returning nothing), and `skip` (function returning nothing); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["finishExploreStage"])
    s2{"the explore promise is missing?"}
    s1 --> s2
    s3["skip(explore, disabled by vibestack config)"]
    s2 -- "Yes" --> s3
    s4["Set cache safe"]
    s2 --> s4
    s5["Set all explore rows"]
    s4 --> s5
    s6["For let i = 0; i dirs.length; i++"]
    s5 --> s6
    s7(["Return cacheSafe"])
    s6 --> s7
```

- When the explore promise is missing:
  - Calls `skip("explore", "disabled by vibestack config")`.
  - Returns true.
- Sets the cache safe to true.
- Sets the all explore rows to the explore promise.
- For let i = 0; i < dirs.length; i++:
  - Sets the explored pages to `allExploreRows[i].filter(([ok, stage]) => ok && stage === "explore").length`.
  - If the explored pages exceeds `(exploreRemembered.get(dirs[i]) ?? 0)`, updates the cache safe to false.
  - Walks through each `r` in the entry for `i` in allExploreRows:
    - Calls `report(within(dirs[i], toResult(r)))`.
- Returns the cache safe.

*Source: [pipeline.ts:1725–1746](../../../../packages/vibestack/src/pipeline.ts#L1725-L1746)*

### `namedStages(entries)`

*Takes `entries` (list of `(readonly [boolean, string])`); returns list of text.*

Transforms each item of `entries.filter(([need]) => need)`.

*Source: [pipeline.ts:1748–1749](../../../../packages/vibestack/src/pipeline.ts#L1748-L1749)*

### `joinStages(names)`

*Takes `names` (list of text); returns text.*

Returns whether the names' length is at most `1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[name…`.

*Source: [pipeline.ts:1750–1751](../../../../packages/vibestack/src/pipeline.ts#L1750-L1751)*

### `checkPrototype(root, dirs, specs, report)`

*Takes `root` (text), `dirs` (optional list of text), `specs` (list of `Spec`), and `report` (function returning nothing); returns list of `Citation`.*

```mermaid
flowchart TD
    s1(["checkPrototype"])
    s2["notesRow(root)"]
    s1 --> s2
    s3{"the waiting exists?"}
    s2 --> s3
    s4["report(waiting)"]
    s3 -- "Yes" --> s4
    s5["Set bindings"]
    s3 --> s5
    s6{"the dirs is missing?"}
    s5 --> s6
    s7["Return bindings"]
    s6 -- "Yes" --> s7
    s8["Protected scope + error handlers"]
    s6 --> s8
    s9(["Return bindings"])
    s8 --> s9
```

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

*Takes `root` (text), `accept` (`false | "frozen" | "reviews" | "unproved"`), `loaded` (text), `log` (function returning nothing), `mode` (`TestProfile`), `wrote` (map from text to text), `confirmReported` (function returning nothing), optional `observe` (`StartPhase`), and optional `options` (`CheckOptions`); asynchronously returns optional `CheckManifestMeta`.*

- Sets the skip tests to whether the options' skip tests is true.
- Calls `observe?.("generation")`.
- Calls `profile(mode)`.
- Sets the all ok to true.
- Helper **`report(r)`** — Updates `allOk &&= r.ok`, then calls `log(r)`.
- Helper **`skip(stages, why)`** — Delegates to `report({ ok: true, stage: "skipped", summary: `${stages}: ${why}`, detail: "" })`.
- Calls `loadConfig(root)`.
- Sets the memory to an object containing `root` and `used`.
- Calls `Boolean(options?.only?.length)`.
- Sets the recordable to whether the accept is "reviews" or the config's sign off is missing.
- Sets the frozen to accept === "frozen.
- Sets the partial to whether the has only exists or the skip tests exists.
- Sets the records to whether the partial is missing and the recordable exists and the frozen is missing.
- Sets the guards to whether the partial is missing and the records exists or the accept is "unproved".
- Sets the specs to nothing (`undefined`).
- Sets the source files to nothing (`undefined`).
- Sets the proof texts read to `new Map<string, string>()`.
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
- Helper **`isActiveSpec(spec)`:**
  - Returns true if the selected dirs is missing.
  - Calls `ownerFrom(root, spec.file, config.spec)`.
  - Delegates to `selectedDirs.has(owned ? `${owned}/` : "")`.
- Calls `stageNeedsFor(selectedStages)`.
- Awaits `ensureTargetsLoaded(activeTargetLangs(ownerConfigs.values()))`.
- Sets the valid to an empty list.
- Sets the models to an empty list.
- Sets the machines to `new Map<string, Machine>()`.
- Sets the simulations to an empty list.
- Sets the proof work to `new AbortController()`.
- Sets the simulated all to nothing (`undefined`).
- Sets the last simulation to nothing (`undefined`).
- Sets the simulation settled to `observe && (() => { lastSimulation = performance.now(); })`.
- Sets the staged to `new Map<string, string>()`.
- Sets the held map to `new Map<string, Held>()`.
- Sets the failed specs to an empty list.
- Sets the specs by name to `new Map(specs.map((s) => [s.name, s]))`.
- Calls `createDomainLoader(root, loaded, specsByName, staged)`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
- Tries the following:
  - Walks through each item in `generating(memory, specs, root, staged)`:
    - Sets the error to the error.
    - When the model exists and the error is missing and the model cannot simulate and `model.ts.includes("export const ")`:
      - Tries to await `verifyDefinitionsLoad(memory, root, spec.name, specsByName, staged, loadDomain)`; if that fails, updates the error to `e`.
    - When the model is missing or the error exists:
      - Throws `err` if `err instanceof InstallationChanged`.
      - Appends the spec's name to the failed specs.
      - Updates `Removes `path.join(root, "gen", `${spec.name}.ts`)` from `staged``.
      - Calls `report({ ok: false, stage: "model", summary: `${spec.file} is not a valid model`, detai…`.
      - If the need sim exists and the spec is active spec, calls `skip(`always, sometimes and replay of ${spec.file}`, "it is not a valid model")`.
      - Skips to the next iteration.
    - Appends the spec to the valid.
    - If the held exists, saves the spec's name in the held map.
    - If the model's kind is missing, appends the model to the models.
    - Calls `report({ ok: true, stage: "model", summary: `${spec.file}: ${modelled(spec, model)}`, d…`.
    - When the need sim exists or the model cannot simulate or the spec is not active spec and `!(needReplay && replayOwners.has(spec.name))`:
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
- Helper **`within(dir, r)`** — Returns `dir ? { ...r, summary: `${dir.slice(0, -1)}: ${r.summary}`, where: dir.slice(0, -1) } : r`.
- Helper **`result([ok, stage, summary, de…)`** — Returns an object containing `ok`, `summary`, and `where`.
- Sets the restates to "a stage above failed, and their failures would only restate it".
- Sets the ledger to nothing (`undefined`).
- Sets the full run to false.
- Sets the manifest safe to true.
- Sets the manifest extra files to `new Set<string>()`.
- Sets the collected citations to an empty list.
- Sets the citation dirs to 0.
- Sets the active valid to `valid.filter(isActiveSpec)` when the selected dirs exists, otherwise the valid.
- Sets the active models to `selectedDirs ? models.filter((m) => { const spec = specsByName.get(m.name); return …`.
- Sets the active source files to `srcFiles.filter((u) => selectedDirs.has(codeDirOf(u.file, dirs)))` when the selected dirs exists, otherwise `…`.
- Sets the explore work to `new AbortController()`.
- Extracts each item's simulated from the simulations.
- When the simulated all exists:
  - Sets the end to the simulated all.
  - Reads `void Promise.allSettled(running).then(() => end(lastSimulation))`.
- Sets the threw to false.
- Tries the following:
  - Sets the started to whether the all ok exists and `(needTypes || needProof) ? startTypesAndProof( root, memory, config, activ…`.
  - When the started exists:
    - Walks through each `p` in `[...started.typechecks, started.proving]`:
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
  - Filters the check stages (`CHECK_STAGES`) to items where `s` is not "model" and the selected stages does not contain `s`.
  - If `omitted.length`, calls `skip(omitted.join(", "), "filtered by --only")`.
- Returns whether the all ok exists and the full run exists and the manifest safe exists and `!isFiltered ? buildCheckManifestMeta(root, dirs, scri…`.

*Source: [pipeline.ts:1780–2047](../../../../packages/vibestack/src/pipeline.ts#L1780-L2047)*

### `loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines, loadDomain)`

*Takes `root` (text), `dirs` (list of text), `scripts` (map from text to map from text to text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `machines` (map from text to `Machine`), and `loadDomain` (function returning async `Machine["domain"]`).*

```mermaid
flowchart TD
    s1(["loadConformanceDomains"])
    s2["Set domains needed"]
    s1 --> s2
    s3["For each dir in dirs"]
    s2 --> s3
    s4{"the domains needed's size is missing?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["allDone([...domainsNeeded].map(async (name) =…"]
    s4 --> s6
```

- Sets the domains needed to `new Set<string>()`.
- Walks through each directory in the dirs:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(dirTraces)`:
    - Walks through each file in `fs.readdirSync(dirTraces)`:
      - If the file ends with ".jsonl", calls `domainsNeeded.add(file.split(".")[0])`.
  - Walks through each entry item in `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scri…`:
    - Adds its spec name to the domains needed.
- Returns if the domains needed's size is missing.
- Awaits `allDone([...domainsNeeded].map(async (name) => { const machine = machines.get(name); if…`.

*Source: [pipeline.ts:2049–2072](../../../../packages/vibestack/src/pipeline.ts#L2049-L2072)*

### `buildCheckManifestMeta(root, dirs, scripts, ownerConfigs, config, manifestExtraFiles, prototypeDirs)`

*Takes `root` (text), `dirs` (list of text), `scripts` (map from text to map from text to text), `ownerConfigs` (`ReadonlyMap<string, ResolvedOwnerConfig>`), `config` (`ReturnType<typeof loadConfig>`), `manifestExtraFiles` (set of text), and `prototypeDirs` (list of text); returns optional `CheckManifestMeta`.*

```mermaid
flowchart TD
    s1(["buildCheckManifestMeta"])
    s2["For each dir in dirs"]
    s1 --> s2
    s3["fs.realpathSync(root)"]
    s2 --> s3
    s4["Maps each item of prototypeDirs.filter((dir) …"]
    s3 --> s4
    s5["For each dir in dirs"]
    s4 --> s5
    s6["Checks whether any item in dirs matches ((dir…"]
    s5 --> s6
    s7["Set other"]
    s6 --> s7
    s8{"the other exists?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return { dirs, specConfig: config.spec, wo…"])
    s8 --> s10
```

- Walks through each directory in the dirs:
  - Calls `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scripts.get(dir))`.
  - Returns nothing (`undefined`) if `ext.some((d) => !d.config || !d.config.cache)`.
- Calls `fs.realpathSync(root)`.
- Transforms each item of `prototypeDirs.filter((dir) => !dirs.includes(dir))`.
- Walks through each directory in the dirs:
  - Calls `workspacePackages(path.join(root, dir), (directory) => { if (fs.realpathSync(directory)…`.
- Checks whether any item in the dirs satisfies `ownerConfigs.get(dir)!.stages.explore !== "skip"`.
- Sets the other to `otherToolBuild()` when the include explore exists, otherwise nothing (`undefined`).
- When the other exists:
  - Walks through each file in the other's scripts:
    - Adds the file to the manifest extra files.
- Returns an object containing `dirs` and `workspaceDepDirs`.

*Source: [pipeline.ts:2074–2098](../../../../packages/vibestack/src/pipeline.ts#L2074-L2098)*

### `reconcileReviewStage(ctx)`

*Takes `ctx` (`{ root: string; specs: Spec[]; valid: Spec[]; srcFiles: Src…`).*

- Sets `{ root, specs, valid, srcFiles, dirs, l…` to the ctx.
- Sets `{ allOk }` to the ctx.
- Calls `observe?.("review")`.
- Sets the locks to `new Map(specs.map((spec) => [spec.file, lock.specs[spec.file] ?? {}]))`.
- Calls `citationLookup(root, citationDirs === dirs.length ? collectedCitations : undefined, ctx…`.
- Transforms each item of `valid.filter((spec) => !isStd(spec.file))`.
- Calls `pendingContracts(root, srcFiles, lock)`.
- Calls `pendingSpecs(root, specs, lock)`.
- Helper **`review(ok, summary, detail, where, rules)`** — Updates `allOk &&= ok`, then calls `report({ ok, stage: "review", summary, detail, ...(where ? { where } : {}), ...(rules.l…`.
- Helper **`recorded(detail)`** — Returns whether the accept is `"reviews" ? "" : detail`.
- Sets the moves to `todos.some(({ todo }) => todo.length) || contractsToDo.length > 0 || removedSpecs.l…`.
- Calls `nextStepLabelsFor(root, loadConfig(root))`.
- When the guard snap exists and the accept exists or the moves exists:
  - Tries to if `sourcesChanged(root, guardSnap, srcFiles)`, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, ` Run \`${checkCmd}\` again o…`; if that fails, calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, indent((e as Error).message))`.
- Checks whether every item in the todos `({ todo }) => !todo.some((t) => t.status === "story has no …`.
- Sets the record to whether the records exists and the all ok exists and the formal exists.
- Sets the record exceptions to whether the accept is "unproved" and the all ok exists.
- When the record exists:
  - Calls `reviewedLock(root, specs, srcFiles, { ...lock, unproved: ledger ?? lock.unproved })`.
  - When `changesLedger(root, nextLock)`:
    - Calls `writeReviewLock(root, nextLock)`.
    - Saves `ledgerFile(root)` in the wrote.
- When the ledger exists and the record exists or the record exceptions exists:
  - If the record exceptions exists and the record is missing, calls `writeLedger(root, ledger, lock)`.
  - Helper **`entries(l)`** — Delegates to `Object.entries(l).flatMap(([unit, a]) => (a?.unproved ?? []).map((x) => `${unit}: ${x} …`.
  - Sets `[before, after]` to `[entries(lock.unproved), entries(ledger)]`.
  - Filters the after to items where `!before.includes(x)`.
  - Filters the before to items where `!after.includes(x)`.
  - Helper **`line(sign)`** — Returns `(x: string) => ` ${sign} ${x.replace(/ \[[^\]]*\]$/, "")}``.
  - If the record exceptions exists or `removed.length`, calls `report({ ok: true, stage: "proof", summary: `${path.relative(root, ledgerFile(root))}: …`.
- Computes relative path from `root` to `ledgerFile(root)`.
- Sets the why to `ctx.partial ? `a partial check cannot record reviews. Run the full \`${checkCmd}\``…`.
- When the ledger exists and the record is missing and the accept is not "unproved":
  - Walks through each entry (`unit` and `was`) in `Object.entries(lock.unproved)`:
    - Sets the still unproved to `new Set(ledger[unit]?.unproved)`.
    - Filters the was' unproved to items where the still unproved does not contain `x`.
    - If `obsolete.length`, calls `review(false, `${ledgerPath}: ${obsolete.length} obsolete simulated-only proof exceptio…`.
- Helper **`items(todo, heading, show)`** — Calls `moved(todo)`, then returns `todo.map((t) => " " + show(t)).join("\n") + (shown.length ? `\n\n ${heading}:\n${shown.jo…`.
- Walks through each item in the todos:
  - When the record exists and `todo.length`:
    - Calls `review(true, `${spec.file}: recorded as reconciled: ${todo.map(pendingKey).join("; ")}`…`.
  - Otherwise:
    - Calls `review(!todo.length, todo.length ? `${spec.file}: ${todo.length} item(s) to reconcile, …`.
- Helper **`removedList(show)`** — Joins `removedSpecs.map((p) => "    " + show(p))` with "\n".
- If `removedSpecs.length`, calls `review(record, record ? "removed specs recorded as reconciled" : `${removedSpecs.length…`.
- Extracts each item's file from `srcFiles.filter((u) => u.ts || u.python)`.
- Walks through each directory in `new Set([...dirs, ...contractsToDo.map((t) => codeDirOf(t.w…`:
  - Sets the source to ``${dir}src/``.
  - Filters the contracts to do to items where `codeDirOf(t.where, dirs)` is the directory.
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

*Takes `root` (text) and optional `optionsOrWarn` (`InitOptions` or function returning `void)`); returns list of text.*

Sets the options to `{ warn: optionsOrWarn }` when the options or warn is a function, otherwise `(optionsOrWarn ?? {…`, then delegates to `initProject(root, options)`.

*Source: [pipeline.ts:2207–2210](../../../../packages/vibestack/src/pipeline.ts#L2207-L2210)*

### `newSpec(root, name?)`

Write a directory's index without replacing an existing specification.

*Takes `root` (text) and optional `name` (text); returns text.*

Delegates to `createNewSpec(root, name, { badSpecName, specFiles, specName })`.

*Source: [pipeline.ts:2216–2218](../../../../packages/vibestack/src/pipeline.ts#L2216-L2218)*

### `heard(root, line)`

A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.

*Takes `root` (text) and `line` (text); returns `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`.*

```mermaid
flowchart TD
    s1(["heard"])
    s2["Set said"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4{"the said is missing or the said is not an o…?"}
    s3 --> s4
    s5["Return { kind: other }"]
    s4 -- "Yes" --> s5
    s6{"stage in said and the said's stage is a str…?"}
    s4 --> s6
    s7["Return { kind: result, result: { stage: sai…"]
    s6 -- "Yes" --> s7
    s8{"next in said and the said's next is a strin…?"}
    s6 --> s8
    s9["Filters Object.entries(said.wrote) ((entry)…"]
    s8 -- "Yes" --> s9
    s10(["Return { kind: other }"])
    s8 --> s10
```

- Sets the said to nothing (`undefined`).
- Tries to updates the said to `JSON.parse(line)`; if that fails, returns a `"other"` record.
- Returns a `"other"` record if the said is missing or the said is not an object.
- Returns a `"result"` record with `result`, `stage`, `ok` and `summary` if `"stage" in said` and the said's stage is a string and `"ok" in said` and the said's ok is a boolean and `"summary" in said` and `typeof said.summa…`.
- When `"next" in said` and the said's next is a string and `"wrote" in said` and `said.wrote` and the said's wrote is an object:
  - Filters `Object.entries(said.wrote)` to items `(entry): entry is [string, string] => typeof entry[1] === "…`.
  - Returns a `"answer"` record with `next` and `wrote`.
- Returns a `"other"` record.

*Source: [pipeline.ts:2226–2238](../../../../packages/vibestack/src/pipeline.ts#L2226-L2238)*

### `checkApart(root, started)`

`spec check --json` in a process of its own, its results shown as `spec check` shows them; `started` hears of the process, to stop it.

*Takes `root` (text) and `started` (function returning nothing); asynchronously returns `CheckRound`.*

- Calls `startAttached(process.execPath, [path.join(import.meta.dirname, `spec${path.extname(imp…`.
- Runs `child.stderr!` through `process.stderr → { end: false }`.
- Calls `started(child)`.
- Sets the answer to nothing (`undefined`).
- Helper **`createInterface({ input: child.stdout! }).on("line")`:**
  - Calls `heard(root, line)` (A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.).
  - When the said is a result:
    - Calls `console.log(show(said.result))`.
  - Otherwise:
    - When the said is an answer:
      - Updates the answer to the said.
    - Otherwise:
      - Calls `console.log(line)`.
- Returns `new Promise((settle) => { child.once("error", (error) => { console.error(`the check could…`.

*Source: [pipeline.ts:2241–2256](../../../../packages/vibestack/src/pipeline.ts#L2241-L2256)*

### `watch(root)`

Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.

*Takes `root` (text).*

- Sets the running to false.
- Sets the timer to nothing (`undefined`).
- Sets the checking to nothing (`undefined`).
- Builds a temporary path alongside the destination.
- Calls `ledgerFile(root)`.
- Sets the check pid to nothing (`undefined`).
- Sets the pending to `new Set<string | undefined>([undefined])`.
- Sets the known to `new Map<string, string | undefined>()`.
- Helper **`text(file)`:**
  - Tries to read file `file`; if that fails, returns nothing (`undefined`).
- Helper **`ownTemporary(file)`** — Returns `/\.tmp$/.test(file) && !fs.existsSync(file) && [...known.keys()].some((written) => file.s…`.
- Helper **`changedText(file)`** — Returns whether `!ownTemporary(file)` and the known does not contain the file or `known.get(file)` is not `text(file)`.
- Helper **`specFiles()`:**
  - Tries to transforms each item of `fs.readdirSync(specRoot, { recursive: true, encoding: "utf8" })`; if that fails, returns an empty list.
- Helper **`inSpec(file)`** — Computes relative path from `specRoot` to `file`, then returns whether the direction is not absolute and `rel.split(path.sep)[0]` is not ".." and the file is not the ledger and `!file.star…`.
- Helper **`respecified()`** — Checks whether any item in `[...pending]` satisfies the file is present and `inSpec(file)` and `changedText…`.
- Helper **`matters()`** — Checks whether any item in `[...pending]` satisfies the file is missing or `changedText(file)`.
- Helper **`seconds(since)`** — Delegates to `((Date.now() - since) / 1000).toFixed(1)`.
- Helper **`once()`:**
  - Updates the running to true.
  - While `matters()`:
    - Calls `Date.now()`.
    - Calls `console.log(`\n--- ${new Date().toLocaleTimeString()} ---`)`.
    - Tries the following:
      - Calls `refreshWatches()`.
      If `error (e)` occurs:
        - Calls `console.error((e as Error).message)`.
        - Updates the running to false.
        - Returns.
    - Calls `reconcile()`.
    - Sets the regenerating to whether the pending already contains undefined or `respecified()`.
    - Calls `pending.clear()`.
    - Updates the known to `new Map(specFiles().map((file) => [file, text(file)]))`.
    - When the regenerating exists:
      - Tries the following:
        - Awaits `regenerate(root)` (gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.).
        - Walks through each file in the files:
          - Saves the file in the known.
        - Calls `console.log(`gen/: ${files.length ? `${files.length} files changed` : "unchanged"} (${s…`.
        If `error (e)` occurs:
          - Calls `console.log(`gen/ is unchanged: ${(e as Error).message.split("\n")[0]}`)`.
      - Calls `reconcile()`.
      - If `!(respecified())`, calls `pending.clear()`.
    - Awaits `checkApart(root, (child) => { checking = child; checkPid = child.pid; })` (`spec check --json` in a process of its own, its results shown as `spec check` shows them; `started` hears of the process, to stop it.).
    - Updates the checking to nothing (`undefined`).
    - When the round is a stopped:
      - Adds undefined to the pending.
      - Skips to the next iteration.
    - When the round is an answered:
      - Walks through each entry (`file` and `written`) in the round's wrote:
        - Saves the file in the known.
      - Calls `console.log(`\nnext: ${round.next}`)`.
    - Calls `reconcile()`.
    - Calls `console.log(`(${seconds(started)}s; watching what the check reads, here and in the pack…`.
  - Calls `pending.clear()`.
  - Updates the running to false.
- Helper **`settle()`:**
  - Calls `reconcile()`.
  - When the running is missing:
    - Reads `void once()`.
  - Otherwise:
    - When the checking exists and `respecified()`:
      - Calls `console.log("\nthe spec changed: the check stops, and starts again after gen/")`.
      - Calls `checking.kill("SIGTERM")`.
      - Updates the checking to nothing (`undefined`).
- Sets the quiet polls to 0.
- Helper **`soon()`:**
  - Updates the quiet polls to 0.
  - Calls `clearTimeout(timer)`.
  - Updates the timer to `setTimeout(settle, 200)`.
- Sets the watched to `new Map<string, { watcher: fs.FSWatcher; ino: number; mode: WatchMode }>()`.
- Helper **`inode(dir)`:**
  - Tries to returns `fs.statSync(path.join(root, dir)).ino`; if that fails, returns nothing (`undefined`).
- Helper **`read(dir)`:**
  - Tries to lists entries in directory `path.join(root, dir || ".")`; if that fails, returns an empty list.
- Sets the containers to `["apps", "packages"]`.
- Sets the container watches to `new Map<string, WatchMode>(containers.map((dir) => [dir, "container"]))`.
- Sets the direct watches to `new Map<string, WatchMode>([[".", "directory"], ...containerWatches])`.
- Sets the dependency watches to `new Map<string, WatchMode>()`.
- Sets the scanned to `new Map<string, WatchMode>()`.
- Helper **`attach(dirs)`:**
  - Updates the scanned to `new Map(dirs)`.
  - Walks through each directory in `new Set([...dirs.keys(), ...watched.keys()])`:
    - Looks up the directory in the dirs.
    - Sets the ino to nothing (`undefined`) when the mode is missing, otherwise `inode(dir)`.
    - Looks up the directory in the watched.
    - When `!(had && had.ino === ino && had.mode === mode)`:
      - When the had exists:
        - Closes the had's watcher.
        - Removes the directory from the watched.
      - When `!(ino === undefined || mode === undefined)`:
        - Tries the following:
          - Calls `fs.watch(path.join(root, dir), { recursive: mode === "tree" }, soon)`.
          - Helper **`watcher.on("error")`** — Closes the watcher, then if `watched.get(dir)?.watcher` is the watcher, removes the directory from the watched.
          - Saves the directory in the watched.
          On failure: handles it with ``.
- Sets the seen to `{ files: new Map(), packages: new Map() }`.
- Helper **`stamp(file)`:**
  - Tries to delegates to `formatStamp(fs.lstatSync(file, { bigint: true }))`; if that fails, returns "".
- Helper **`scan()`:**
  - Sets the now to `{ files: new Map(), packages: new Map() }`.
  - Helper **`walk(dir, whole)`:**
    - Walks through each entry in `read(dir)`:
      - When `UNREAD.test(entry.name)` or its name is not "gen":
        - Builds a temporary path alongside the destination.
        - When `!entry.isDirectory()`:
          - Saves the at in the now's files.
        - Otherwise:
          - When the whole exists:
            - Calls `walk(path.join(dir, entry.name), true)`.
          - Otherwise:
            - Updates `Stores `at` → ``d:${inode(path.join(dir, entry.name))}`` in `now.files``.
  - Walks through each entry (`dir` and `mode`) in the scanned:
    - When the mode is not "container":
      - Calls `walk(dir, mode === "tree")`.
    - Otherwise:
      - Walks through each entry in `read(dir)`:
        - When `entry.isDirectory()` and `!UNREAD.test(entry.name)` and its name is not "gen":
          - Builds a temporary path alongside the destination.
          - Joins `OWNER_MANIFEST_FILES.map((m) => stamp(path.join(at, m)))` with ",".
          - Updates `Stores `at` → ``${inode(path.join(dir, entry.name))}:${manifes…` in `now.packages``.
  - Returns the now.
- Helper **`reconcile()`:**
  - Calls `scan()`.
  - Sets the moved to false.
  - Walks through each entry (`before`, `after`, and `file`) in `[[seen.files, now.files, (at: string) => at], [seen.package…`:
    - Walks through each at in `new Set([...before.keys(), ...after.keys()])`:
      - When `before.get(at)` is not `after.get(at)`:
        - Calls `pending.add(file(at))`.
        - Updates the moved to true.
  - Updates the seen to the now.
  - Returns the moved.
- Helper **`poll()`:**
  - Calls `process.cpuUsage()`.
  - When `reconcile()`:
    - Calls `soon()`.
  - Otherwise:
    - Updates the quiet polls to `Math.min(quietPolls + 1, 6)`.
  - Calls `process.cpuUsage(began)`.
  - Takes the smaller of `10_000` and `Math.round(1000 * Math.pow(1.5, quietPolls))`.
  - Calls `setTimeout(poll, Math.max(baseDelay, (spent.user + spent.system) / 20))`.
- Calls `(() => { try { return fs.realpathSync(root); } catch { return path.resolve(root); } })()`.
- Helper **`refreshWatches()`:**
  - Sets the reached to `new Map<string, WatchMode>()`.
  - Tries the following:
    - Calls `loadConfig(root)`.
    - Sets the spec directory to the config's spec directory.
    - Updates the spec root to `path.join(root, specDir)`.
    - Updates the ledger to `ledgerFile(root)`.
    - Extracts each item's name from `read(specDir).filter((entry) => entry.isDirectory())`.
    - Calls `codeDirs(root)`.
    - Calls `areas.flatMap((area) => specOwnerPaths(root, area))`.
    - Sets the dynamic containers to `new Set(containers)`.
    - Walks through each directory in `Object.values(cfg.spec.owners)`:
      - Calls `dir.indexOf("/")`.
      - If the slash exceeds 0, calls `dynamicContainers.add(dir.slice(0, slash))`.
    - Transforms each item of `[...dynamicContainers].sort()`.
    - Sets the declared owners to `new Set(Object.values(cfg.spec.owners).filter(Boolean))`.
    - Helper **`own(dir)`:**
      - Builds a temporary path alongside the destination.
      - Calls `cargoWorkspaceMemberDirs(base)`.
      - Maps each item of `read(dir).filter((e) => {
          if (!e.isDirectory() || UNREAD.test(e.name) || e.name === "gen") return false;
          if (dir === "" && dynamicContainers.has(e.name)) return false;
          const relFromRoot = dir ? `${dir}${e.name}` : e.name;
          if (cargoMembers.has(e.name) && !declaredOwners.has(relFromRoot) && !fs.existsSync(path.join(base, e.name, specDir))) {
            return true;
          }
          return !OWNER_MANIFEST_FILES.some((m) => fs.existsSync(path.join(base, e.name, m)));
        })` ((e): [string, WatchMode] => [path.join(dir, e.name), "tree"]).
    - Updates the direct watches to `new Map([ ...allContainerWatches, ...candidates.map((dir): …`.
    - Walks through each owner directory in the owners:
      - Calls `workspacePackages(path.join(root, ownerDir), (directory) => { const dir = path.relative…`.
    - Updates the dependency watches to the reached.
    If `error (error)` occurs:
      - Updates the dependency watches to `new Map([...dependencyWatches, ...reached])`.
      - Throws `error`.
    Always afterwards: calls `attach(new Map([...dependencyWatches, ...directWatches]))`.
- Calls `poll()`.
- Awaits `once()`.

*Source: [pipeline.ts:2268–2481](../../../../packages/vibestack/src/pipeline.ts#L2268-L2481)*

### `generateFiles(root, output?, ownerName?)`

*Takes `root` (text), optional `output` (text), and optional `ownerName` (text); asynchronously returns `{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }`.*

Awaits `withStableInstallation(async () => { const specs = readSpecs(root, undefined, ownerName…`, throws `generated.error` if `generated.error`, and returns an object containing `specs`, `models`, `held`, and `written`.

*Source: [pipeline.ts:2483–2504](../../../../packages/vibestack/src/pipeline.ts#L2483-L2504)*

### `regenerate(root)`

gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.

*Takes `root` (text); asynchronously returns list of text.*

- Calls `lockProject(root)` (Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.).
- Runs with guaranteed cleanup:
  - Calls `Date.now()`.
  - Builds a temporary path alongside the destination.
  - Sets the before to `genManifestInputs(root)` when `!isUnsure()`, otherwise nothing (`undefined`).
  - When the before exists and the before's maximum ctime milliseconds is below the performance's time origin:
    - Tries the following:
      - Parses `fs.readFileSync(manifestPath, "utf8")` as JSON.
      - When the saved's version is the gen manifest version (`GEN_MANIFEST_VERSION`) and the saved's key is the before's key and the saved's outputs is an array:
        - Transforms each item of the before's dirs.
        - Returns an empty list if `sameManifestOutputs(saved.outputs, actual)`.
      On failure: handles it with ``.
  - Awaits `generateFiles(root)`.
  - Sets the changed to `[ ...written, ...mirrorGen(root, specs, undefined, undefined, models), ...await emi…`.
  - If the before exists and the quint ID exists and `!isUnsure()`, calls `writeGenManifest(root, before.key, startedAtMs)`.
  - Returns the changed.
  Always afterwards: calls `release()`.

*Source: [pipeline.ts:2507–2533](../../../../packages/vibestack/src/pipeline.ts#L2507-L2533)*

### `generateOwner(root, name)`

*Takes `root` (text) and `name` (text).*

```mermaid
flowchart TD
    s1(["generateOwner"])
    s2["Set spec directory"]
    s1 --> s2
    s3["Set owner directory"]
    s2 --> s3
    s4{"the owner directory is missing?"}
    s3 --> s4
    s5["Fail: an error (${name}: no package owns ${…"]
    s4 -- "Yes" --> s5
    s6["lockProject(root)"]
    s4 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
```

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

*Takes `args` (list of text); returns `ParsedCheckArgs`.*

```mermaid
flowchart TD
    s1(["parseCheckArgs"])
    s2["Set directory"]
    s1 --> s2
    s3["Set JSON"]
    s2 --> s3
    s4["Set nightly"]
    s3 --> s4
    s5["Set frozen"]
    s4 --> s5
    s6["Set timings"]
    s5 --> s6
    s7["Set skip tests"]
    s6 --> s7
    s8["Set only"]
    s7 --> s8
    s9["For let i = 0; i args.length; i++"]
    s8 --> s9
    s10(["Return { dir, json, nightly, frozen, timin…"])
    s9 --> s10
```

- Sets the directory to nothing (`undefined`).
- Sets the JSON to false.
- Sets the nightly to false.
- Sets the frozen to false.
- Sets the timings to false.
- Sets the skip tests to false.
- Sets the only to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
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
              - Transforms each item of `raw.split(",")`.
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
- Helper **`fits(given, allowed)`** — Checks whether any item in the allowed has length matches `given.length && a.every((x, i) => x ===…`.
- Helper **`takes(allowed)`** — Delegates to `fits(args, allowed)`.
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
  - Sets the options to an object containing `gen`, `accept`, `watch`, and `link`.
  - When `Object.hasOwn(options, command)`:
    - Filters the arguments to items where `!options[command].includes(arg)`.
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
                        - Filters the arguments to items where the argument is not "--nightly".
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
        - Sets the failure to an object containing `ok`, `stage`, and `summary`.
        - Calls `console.log(JSON.stringify(failure))`.
        - Calls `console.log(JSON.stringify({ ok: false, results: [...streamed, failure], next, wrote: {…`.
      - Otherwise:
        - Calls `console.error(`${summary}\n\nnext: ${next}`)`.
    - Otherwise:
      - Calls `console.error(summary)`.
    - Updates `process.exitCode = e instanceof CliUsageError ? 2 : 1`.

*Source: [pipeline.ts:2599–2789](../../../../packages/vibestack/src/pipeline.ts#L2599-L2789)*
