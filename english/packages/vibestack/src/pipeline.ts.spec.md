# Module Specification: `pipeline.ts`

- **Source:** `packages/vibestack/src/pipeline.ts` (TypeScript, rev `40f77c355a70`)
- **Coverage:** 101 explained · 2 partial · 0 opaque (103 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `CheckStage` | (typeof CHECK_STAGES)[number] | `pipeline.ts:L51` |
| export interface | `CheckOptions` | readonly `only?: readonly string[]`, readonly `skipTests?: boolean` | `pipeline.ts:L54-L57` |
| class | `CliUsageError` | extends Error | `pipeline.ts:L61` |
| interface | `SimulationPreparation` | `results: Result[]`, `seedDirectory?: string`, `partialDirectory?: string` | `pipeline.ts:L260` |
| interface | `CapturedSimulation` | `complete: boolean`, `receipts: Map<string, Uint8Array>` | `pipeline.ts:L261` |
| type | `CheckPhase` | "generation" \| "simulation" \| "types" \| "proof" \| "tests" \| "traces" \| "explore" \| "review" | `pipeline.ts:L748` |
| type | `EndPhase` | (at?: number) => void | `pipeline.ts:L749` |
| type | `StartPhase` | (phase: CheckPhase) => EndPhase | `pipeline.ts:L750` |
| interface | `GuardSnapshot` | `specConfigKey: string`, `specDigests: [string, string][]`, `proofDigests: [string, string][]`, `srcStamps: [string, string][]` | `pipeline.ts:L828-L833` |
| interface | `CheckManifestMeta` | `dirs: string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: string[]`, `extraObservedFiles: string[]`, `includeExplore: boolean` | `pipeline.ts:L867-L873` |
| interface | `TargetTypecheckEntry` | `lang: TargetLang`, `label: string`, `primary: boolean`, `outcome?: StageOutcome` | `pipeline.ts:L928-L933` |
| interface | `OwnerTypecheckResult` | `skipped: boolean`, `entries: TargetTypecheckEntry[]` | `pipeline.ts:L935-L938` |
| interface | `TargetReplay` | `spec: Spec`, `model: Model`, `tested?: Simulated`, `opaqueTraces?: Simulation["opaqueTraces"]`, `quintTraces?: Step[][]` | `pipeline.ts:L1101-L1107` |
| interface | `ResolvedCheckFilter` | readonly `selectedStages?: ReadonlySet<CheckStage>`, readonly `selectedDirs?: ReadonlySet<string>` | `pipeline.ts:L1501-L1504` |
| type | `CheckRound` | { kind: "stopped" } \| { kind: "answered"; next: string; wrote: Map<string, string> } \| { kind: "unanswered" } — *Intent: How a check in a process of its own ended: stopped by a newer change, with its answer, or without one, as its errors say.* | `pipeline.ts:L2223` |
| export interface | `ParsedCheckArgs` | readonly `dir?: string`, readonly `json: boolean`, readonly `nightly: boolean`, readonly `frozen: boolean`, readonly `timings: boolean`, readonly `skipTests: boolean`, readonly `only: readonly string[]` | `pipeline.ts:L2554-L2562` |

## Behaviors

### `CHECK_STAGES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "verify", "explore", "prototype", "review"]`

**Execution sequence:**
1. Sets `CHECK_STAGES` to `[ "model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "v…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L47-L50`, status: explained)</summary>

- Raw return type: `readonly ["model", "always", "sometimes", "replay", "types", "proof", "tests", "traces", "verify", "explore", "prototype", "review"]`
- Source span: `packages/vibestack/src/pipeline.ts:47-50` (offsets `4207..4375`, hash `e74fba9a613f`)

</details>

### `NODE` (exported value)

- **Author intent (jsdoc):** The Node these tools run on: the major release .nvmrc pins, and the root's `engines` floor.
- **Contract (declared/inferred):** Returns `26`

**Execution sequence:**
1. Sets `NODE` to `26`.

<details>
<summary>Details & Provenance (`pipeline.ts:L64`, status: explained)</summary>

- Raw return type: `26`
- Source span: `packages/vibestack/src/pipeline.ts:64-64` (offsets `4756..4779`, hash `7e12dc1dfcac`)

</details>

### `heldExploration` (function)

- **Author intent (jsdoc):** A held exploration's summary with its count of actions, which a time-bounded run does not repeat, left out.
- **Inputs:** `row: Result`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `row.stage === "explore" && row.ok && /^.+?: \d+ actions in /.test(row.summary) ? row.summ…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L66-L67`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:66-67` (offsets `4895..5097`, hash `bb6dc3276b02`)

</details>

### `agrees` (function)

- **Author intent (jsdoc):** Whether a retried check's row says what the row already shown said. An exploration is bounded by time, not by its actions, so one that holds again agrees with one that held on the same page however many actions each took.
- **Inputs:** `row: Result`, `shown: Result`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `isDeepStrictEqual(row, shown) || (heldExploration(row) !== undefined && heldExploration(r…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L72-L74`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/pipeline.ts:72-74` (offsets `5334..5581`, hash `7c6818b88c9c`)

</details>

### `show` (exported value)

- **Contract (declared/inferred):** Returns `(r: Pick<Result, "ok" | "summary" | "detail"> & { stage: string; }) => string`

**Execution sequence:**
1. Sets `show` to `showFast`.

<details>
<summary>Details & Provenance (`pipeline.ts:L75`, status: explained)</summary>

- Raw return type: `(r: Pick<Result, "ok" | "summary" | "detail"> & { stage: string; }) => string`
- Source span: `packages/vibestack/src/pipeline.ts:75-75` (offsets `5582..5611`, hash `8d83313a9f47`)

</details>

### `notesRow` (function)

- **Author intent (jsdoc):** A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Result | undefined`

**Execution sequence:**
1. Stores as `pending`: Calls `pendingNotes(root)`.
2. Stores as `summary`: Calls `notesLine(root)`.
3. **If** `!pending || !summary`:
   1. Returns `undefined`.
4. Returns `{ ok: false, stage: "prototype", summary, detail: "notes" in pending ? pending.notes.join…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L78-L83`, status: explained)</summary>

- Raw return type: `Result | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:78-83` (offsets `5757..6068`, hash `f01742e67b9f`)

</details>

### `acceptable` (exported function)

- **Author intent (jsdoc):** Whether a check's review can be recorded: every stage but review passed, every story has rules and every rule has Quint.
- **Inputs:** `results: Result[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `results.every((r) => r.ok || r.stage === "review") && !results.some((r) => !r.ok && /stor…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L89`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/pipeline.ts:89-89` (offsets `6374..6559`, hash `bd29478d19ce`)

</details>

### `nextStep` (exported function)

- **Author intent (jsdoc):** The one most useful thing to do after a check, given what it found, whether the project signs off with `accept`, and whether the check was `--frozen`.
- **Inputs:** `results: Result[]`, `{ signOff, frozen = false, part…: { signOff: boolean; frozen?: boolean; partial?:…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `first`: Calls `results.find((r) => !r.ok && r.stage !== "review")`.
2. Sets `about` to `first?.where ? ` (${first.where})` : ""`.
3. Sets `retry` to ``${checkCmd}${frozen ? " --frozen" : ""}${nightly ? " --nightly" : ""}``.
4. **If** `first`:
   1. Stores as `nativeProof`: Calls `/\b(?:kani|verus|halmos|kontrol|slither|aderyn|crosshair|trident|audit|custom verify|ve…`.
   2. Sets `what` to `{ model: first.summary.startsWith("unknown --only target") ? "select a stage or own…`.
   3. Sets `saved` to `first.stage === "traces" && first.detail.match(/Saved as (\S+), which/)?.[1]`.
   4. Sets `fix` to `saved ? `it saved the counterexample ${saved}. Decide which side is wrong and fix t…`.
   5. Sets `then` to `first.stage === "prototype" && first.where === PROTOTYPE_NOTES ? ", then run" : ". …`.
   6. Returns ``${first.stage}${about} is the first ✗: ${fix}${then} \`${retry}\` again. Continue until …`.
5. **If** `results.every((r) => r.ok)`:
   1. Returns `partial ? `the selected checks passed. Run \`${retry}\` now with all stages, owners and t…`.
6. **If** `!acceptable(results)`:
   1. Returns ``write the rules and Quint the review items ask for, then run \`${retry}\` again``.
7. **If** `results.some((r) => !r.ok && r.stage === "review" && r.summary.startsWith(SOURC…`:
   1. Returns ``a file the check read changed while it ran. Wait for the edit to finish and rerun \`${re…`.
8. **If** `partial`:
   1. Returns ``review is pending. Run \`${retry}\` with all stages, owners and tests before reconciling…`.
9. **If** `signOff`:
   1. Returns ``read each review item and compare prose, Quint and contracts. Run \`${acceptCmd}\` only …`.
10. Returns `frozen ? `inspect the review and run \`${checkCmd}\` without --frozen to record it. Commi…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L92-L159`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:92-159` (offsets `6719..11978`, hash `404c1ac2876c`)

</details>

### `nextStepLabelsFor` (function)

- **Inputs:** `root: string`, `config?: ResolvedVibestackConfig`
- **Contract (declared/inferred):** Returns `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`

**Execution sequence:**
1. Stores as `hasPackage`: Calls `fs.existsSync(path.join(root, "package.json"))`.
2. Sets `scripts` to `config && hasPackage ? packageScripts(root) : {}`.
3. Sets `command` to `(name: string) => { const script = scripts[name]; if (typeof script === "string" &&…`.
4. Sets `lang` to `config?.rootOwner.lang`.
5. Sets `targetLabel` to `!lang || lang === "vibelang" || lang === "ts" ? "generated TypeScript" : `generated…`.
6. Returns `{ checkCmd: command("check"), acceptCmd: command("accept"), traceCmd: hasPackage ? vibest…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L161-L172`, status: explained)</summary>

- Raw return type: `{ checkCmd: string; acceptCmd: string; traceCmd: string; targetLabel: string; }`
- Source span: `packages/vibestack/src/pipeline.ts:161-172` (offsets `11980..12908`, hash `4b63a19de049`)

</details>

### `targetLabelOf` (function)

- **Inputs:** `lang: TargetLang`, `fallback: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `getTarget(lang)?.label ?? (Object.hasOwn(TARGET_LABELS, lang) ? TARGET_LABELS[lang as Bui…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L174-L176`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:174-176` (offsets `12910..13107`, hash `72174dda3fff`)

</details>

### `activeTargetLangs` (function)

- **Inputs:** `ownerConfigs: Iterable<ResolvedOwnerConfig>`
- **Contract (declared/inferred):** Returns `TargetLang[]`

**Execution sequence:**
1. Sets `langs` to `new Set<TargetLang>()`.
2. **Loops (for-of)** over `const ownerCfg of ownerConfigs`:
   1. **Loops (for-of)** over `const lang of ownerCfg.targets`:
      1. **If** `lang !== "specs-only"`:
         1. Calls `langs.add(lang)`.
   2. **If** `ownerCfg.stages.types === "tsc"`:
      1. Calls `langs.add("ts")`.
      **Otherwise:**
         1. **If** `ownerCfg.stages.types === "vibelang"`:
            1. Calls `langs.add("vibelang")`.
3. Returns `[...langs]`.

<details>
<summary>Details & Provenance (`pipeline.ts:L178-L188`, status: explained)</summary>

- Raw return type: `TargetLang[]`
- Source span: `packages/vibestack/src/pipeline.ts:178-188` (offsets `13109..13534`, hash `85cecc016970`)

</details>

### `lockProject` (function)

- **Author intent (jsdoc):** Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.
- **Inputs:** `root: string`, `cache: string`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(openCache(root, cache), "lock")`.
2. Stores as `taken`: Calls `tryLock(file)`.
3. **If** `typeof taken === "number"`:
   1. **Throws** `new Error(`another check or accept is running in this project (process ${taken}…`.
4. Returns `taken`.

<details>
<summary>Details & Provenance (`pipeline.ts:L191-L196`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/pipeline.ts:191-196` (offsets `13688..14133`, hash `c58ebc85ead0`)

</details>

### `generating` (function)

- **Author intent (jsdoc):** Each spec's module written to gen/: its model as it is generated, or why it has none, and then its last module stays (units.ts, `keepLast`). The owners' gen/ follows once every module is written (units.ts, `mirrorGen`).
- **Inputs:** `memory: Memory`, `specs: Spec[]`, `output: string`, `staged?: Map<string, string>`
- **Contract (declared/inferred):** Asynchronously returns `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`

**Execution sequence:**
1. **[Opaque expression]** `type Generated = { spec: Spec; model: Model; held?: Held; error?: undefined } | { spec:…` (`pipeline.ts:L203`).
2. Sets `models` to `new Map<string, Model>()`.
3. Stores as `rootOwner`: Calls `ownerConfigFor(output, "")`.
4. Stores as `typed`: Calls `typecheckAll(memory, specs, output, staged)`.
5. Sets `built` to `new Map<string, Promise<Generated>>()`.
6. **Loops (for-of)** over `const spec of specs`:
   1. Sets `needs` to `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`.
   2. Stores as `depPromises`: Calls `needs.map((i) => built.get(i)).filter((p): p is NonNullable<typeof p> => p !== undefine…`.
   3. Stores as `task`: Calls `(async (): Promise<Generated> => { if (depPromises.length) await Promise.all(depPromise…`.
   4. **[Opaque expression]** `void task.catch(() => {})` (`pipeline.ts:L217`).
   5. Mutates state: Stores `spec.name` → `task` in `built`.
7. Sets `kinds` to `async () => new Map((await Promise.all(specs.filter(isKind).map((spec) => built.get…`.
8. Sets `held` to `new Map(specs.filter((spec) => spec.instances.length).map((spec) => [spec.name, bui…`.
9. Stores as `across`: Calls `Promise.all(held.values()).then((all) => holdingAll(memory, specs, all.filter((h): h is…`.
10. Sets `finished` to `new Map(specs.map((spec) => [spec.name, built.get(spec.name)!.then(async (done): Pr…`.
11. **Loops (for-of)** over `const task of finished.values()`:
   1. **[Opaque expression]** `void task.catch(() => {})` (`pipeline.ts:L237`).
12. **Ensures cleanup afterwards** around:
   1. **Loops (for-of)** over `const spec of specs`:
      1. **[Opaque expression]** `yield await finished.get(spec.name)!` (`pipeline.ts:L239`).
   **Always afterwards (finally):**
      1. **Runs all concurrently and collects every Exit (infallible)**: `typed.values()`

<details>
<summary>Details & Provenance (`pipeline.ts:L202-L244`, status: partial)</summary>

- Raw return type: `AsyncGenerator<{ spec: Spec; model: Model; held?: Held; error?: undefined; } | { spec: Spec; model?: undefined; held?: undefined; error: Error; }, any, any>`
- Source span: `packages/vibestack/src/pipeline.ts:202-244` (offsets `14369..17687`, hash `2f7dc3e5b3e8`)

</details>

### `canSimulate` (function)

- **Inputs:** `model: Model`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!!model.stateType || !!model.laws.length || !!model.evals.length`.

<details>
<summary>Details & Provenance (`pipeline.ts:L246`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/pipeline.ts:246-246` (offsets `17689..17792`, hash `c70a95172814`)

</details>

### `modelled` (function)

- **Author intent (jsdoc):** What a valid model holds, for its line of the report: a kind's types and rules, or how many of each role a spec defines.
- **Inputs:** `spec: Spec`, `model: Model`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `model.kind`:
   1. Returns ``a kind: ${model.kind.types.join(", ") || "no type"}, ${model.kind.rules.length} rule(s) …`.
2. Sets `parts` to `[[model.transitions.length, "transitions"], [model.always.length, "always"], [model…`.
3. Returns `parts.filter(([n]) => n).map((p) => p.join(" ")).join(", ") || "definitions only"`.

<details>
<summary>Details & Provenance (`pipeline.ts:L249-L253`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:249-253` (offsets `17922..18502`, hash `ca6cb0ac71c2`)

</details>

### `precomputeSimulations` (exported function)

- **Author intent (jsdoc):** Warm the normal simulation actions for these module names in a disposable project, using a snapshot from readSpecs.
- **Inputs:** `root: string`, `specs: Spec[]`, `targets: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Result[]>`

**Execution sequence:**
1. Returns `(await precomputedSimulations(root, specs, targets)).results`.

<details>
<summary>Details & Provenance (`pipeline.ts:L256-L258`, status: explained)</summary>

- Raw return type: `Promise<Result[]>`
- Source span: `packages/vibestack/src/pipeline.ts:256-258` (offsets `18627..18821`, hash `45a2dbb93455`)

</details>

### `prepareSimulationReceipts` (exported function)

- **Author intent (jsdoc):** Prepare the selected simulations and capture certified receipts for a trusted runner.
- **Inputs:** `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `seedParent: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<SimulationPreparation>`

**Execution sequence:**
1. Stores as `{ results, captured }`: Awaits `precomputedSimulations(root, specs, targets, true)`.
2. **If** `!captured?.receipts.size`:
   1. Returns `{ results }`.
3. Stores as `directory`: Calls `writeSimulationSeed(seedParent, captured.receipts)`.
4. Returns `captured.complete ? { results, seedDirectory: directory } : { results, partialDirectory: …`.

<details>
<summary>Details & Provenance (`pipeline.ts:L264-L269`, status: explained)</summary>

- Raw return type: `Promise<SimulationPreparation>`
- Source span: `packages/vibestack/src/pipeline.ts:264-269` (offsets `19108..19593`, hash `8fe047591527`)

</details>

### `writeSimulationSeed` (function)

- **Inputs:** `parent: string`, `receipts: ReadonlyMap<string, Uint8Array>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `owned`: Calls `fs.mkdtempSync(path.join(path.resolve(parent), "simulation-receipts-"))`.
2. Stores as `writing`: Calls `path.join(owned, "writing")`.
3. Stores as `seed`: Calls `path.join(owned, "seed")`.
4. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(writing)`.
   2. **Loops (for-of)** over `const [name, bytes] of receipts`:
      1. Calls `fs.writeFileSync(path.join(writing, name), bytes, { flag: "wx" })`.
   3. Calls `fs.renameSync(writing, seed)`.
   4. Returns `seed`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(owned, { recursive: true, force: true })`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`pipeline.ts:L271-L284`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:271-284` (offsets `19595..20163`, hash `fa5ebdcc6a35`)

</details>

### `selectSpecsWithImports` (function)

- **Inputs:** `specs: readonly Spec[]`, `targets: readonly string[]`
- **Contract (declared/inferred):** Returns `{ requested: Set<string>; selected: Map<string, Spec>; }`

**Execution sequence:**
1. Sets `requested` to `new Set(targets)`.
2. Sets `byName` to `new Map(specs.map((spec) => [spec.name, spec]))`.
3. Sets `selected` to `new Map<string, Spec>()`.
4. Sets `include` to `(name: string) => { if (selected.has(name)) return; const spec = byName.get(name); …`.
5. **Loops (for-of)** over `const name of requested`:
   1. Calls `include(name)`.
6. Returns `{ requested, selected }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L286-L299`, status: explained)</summary>

- Raw return type: `{ requested: Set<string>; selected: Map<string, Spec>; }`
- Source span: `packages/vibestack/src/pipeline.ts:286-299` (offsets `20165..20862`, hash `357bea1e9237`)

</details>

### `withSelectedSpecs` (function)

- **Inputs:** `root: string`, `specs: readonly Spec[]`, `targets: readonly string[]`, `empty: T`, `work: (requested: Set<string>, selected: Map<string, …`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Stores as `{ requested, selected }`: Calls `selectSpecsWithImports(specs, targets)`.
2. **If** `!requested.size`:
   1. Returns `empty`.
3. Stores as `release`: Calls `lockProject(root)`. *(callee intent: Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.)*
4. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `withStableInstallation(() => work(requested, selected))`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L301-L316`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/pipeline.ts:301-316` (offsets `20864..21342`, hash `cad404568cf6`)

</details>

### `nativeReplayOwners` (function)

- **Inputs:** `root: string`, `specs: readonly Spec[]`, `configs: ReadonlyMap<string, ResolvedOwnerConfig>`
- **Contract (declared/inferred):** Returns `Map<string, string[]>`

**Execution sequence:**
1. Sets `owners` to `new Map<string, string[]>()`.
2. Sets `native` to `new Map([...configs].filter(([, cfg]) => cfg.targets.some((lang) => lang === "rust"…`.
3. **Loops (for-of)** over `const [dir, names] of targetModules(root, specs, native)`:
   1. **Loops (for-of)** over `const name of names`:
      1. Sets `list` to `owners.get(name) ?? []`.
      2. Calls `list.push(dir)`.
      3. Mutates state: Stores `name` → `list` in `owners`.
4. Returns `owners`.

<details>
<summary>Details & Provenance (`pipeline.ts:L318-L329`, status: explained)</summary>

- Raw return type: `Map<string, string[]>`
- Source span: `packages/vibestack/src/pipeline.ts:318-329` (offsets `21344..21880`, hash `6744fc0fc9b0`)

</details>

### `precomputedSimulations` (function)

- **Inputs:** `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `capture: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ results: Result[]; captured?: CapturedSimulation; }>`

**Execution sequence:**
1. Returns result of: Calls `withSelectedSpecs(root, specs, targets, { results: [] }, async (requested, selected) =>…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L331-L368`, status: explained)</summary>

- Raw return type: `Promise<{ results: Result[]; captured?: CapturedSimulation; }>`
- Source span: `packages/vibestack/src/pipeline.ts:331-368` (offsets `21882..24384`, hash `c061282edaa7`)

</details>

### `CHECK_RUN` (value)

- **Author intent (comment):** One sequence even when an application loads more than one copy of the tools.
- **Contract (declared/inferred):** Returns `typeof CHECK_RUN`

**Execution sequence:**
1. Stores as `CHECK_RUN`: Calls `Symbol.for("vibestack.checkRun")`.

<details>
<summary>Details & Provenance (`pipeline.ts:L371`, status: explained)</summary>

- Raw return type: `typeof CHECK_RUN`
- Source span: `packages/vibestack/src/pipeline.ts:371-371` (offsets `24466..24517`, hash `f2348e35f714`)

</details>

### `prepareProofReceipts` (exported function)

- **Author intent (jsdoc):** Prepare the selected proofs and capture certified receipts for a trusted runner.
- **Inputs:** `root: string`, `specs: Spec[]`, `targets: readonly string[]`, `seedParent: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<SimulationPreparation>`

**Execution sequence:**
1. Returns result of: Calls `withSelectedSpecs(root, specs, targets, { results: [] }, async (_requested, selected) =…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L389-L414`, status: explained)</summary>

- Raw return type: `Promise<SimulationPreparation>`
- Source span: `packages/vibestack/src/pipeline.ts:389-414` (offsets `25642..27048`, hash `4f7156dc2dec`)

</details>

### `check` (exported function)

- **Inputs:** `root: string`, `accept: false | "frozen" | "reviews" | "unproved"`, `log?: (result: Result) => void`, `mode: TestProfile`, `options?: CheckOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }>`

**Execution sequence:**
1. Sets `fromTests` to `process.env.SPEC_TESTS ? path.relative(process.env.SPEC_TESTS, fs.realpathSync(root…`.
2. **If** `fromTests !== undefined && fromTests.split(path.sep)[0] !== ".." && !path.isAbs…`:
   1. **Throws** `new Error("a test script cannot run spec check or accept: the check already run…`.
3. Sets `skipTests` to `options?.skipTests === true`.
4. Sets `wrote` to `new Map<string, string>()`.
5. Stores as `hasOnly`: Calls `Boolean(options?.only?.length)`.
6. **If** `(skipTests || hasOnly) && (accept === "reviews" || accept === "unproved")`:
   1. **Throws** `new Error("A partial check cannot accept reviews or proof exceptions. Run the f…`.
7. **If** `accept === false && mode === "normal" && !skipTests && !hasOnly && !checkPhases…`:
   1. Stores as `fastHit`: Calls `tryFastCheck(root)`.
   2. **If** `fastHit`:
      1. Stores as `waiting`: Calls `notesRow(root)`. *(callee intent: A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.)*
      2. Sets `results` to `waiting ? [...fastHit.results, waiting] : fastHit.results`.
      3. **Loops (for-of)** over `const r of results`:
         1. Calls `log?.(r)`.
      4. Returns `waiting ? { ok: false, results, next: nextStep(results, { signOff: true, ...nextStepLabel…`.
8. Sets `cache` to `undefined`.
9. Sets `loadedConfig` to `undefined`.
10. Sets `signOff` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Mutates state: cache = cacheDirectory(root).
   2. Mutates state: loadedConfig = loadConfig(root).
   3. Mutates state: signOff = loadedConfig.signOff.
   **On failure** (`error (error)`):
      1. Sets `result` to `{ ok: false, stage: "model", summary: error instanceof Error ? error.message : Stri…`.
      2. Sets `results` to `[result]`.
      3. Calls `log?.(result)`.
      4. Returns `{ ok: false, results, next: nextStep(results, { signOff: true, frozen: accept === "frozen…`.
12. Stores as `stepLabels`: Calls `nextStepLabelsFor(root, loadedConfig)`.
13. Stores as `release`: Calls `lockProject(root, cache)`. *(callee intent: Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.)*
14. Stores as `phases`: Calls `observePhases(root)`.
15. Sets `reported` to `[]`.
16. Sets `attempt` to `async () => { const checkStartedAtMs = Date.now(); // Separate module instances in …`.
17. Stores as `leavePeer`: Calls `registerActivePeer()`.
18. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `withStableInstallation(attempt)`.
   **Always afterwards (finally):**
      1. Calls `leavePeer()`.
      2. Calls `release()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L416-L504`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; results: Result[]; next: string; wrote: Map<string, string>; }>`
- Source span: `packages/vibestack/src/pipeline.ts:416-504` (offsets `27050..31554`, hash `66b6b131fbf6`)

</details>

### `proofStage` (function)

- **Author intent (jsdoc):** The proof stage, run while the simulations and the typechecks do: what it reports, in order, and the proposed ledger if it passes. gen/proof is its own (units.ts, `mirrorGen`): a unit's directory begins the stage without the directories an earlier check's tools ran in, and ends it with its final Dafny and the lemmas left to prove, written only where they changed.
- **Inputs:** `root: string`, `memory: Memory`, `specs: Spec[]`, `models: Model[]`, `srcFiles: SrcFile[]`, `accepted: Record<string, Accepted | undefined>`, `accept: false | "frozen" | "reviews" | "unproved"`, `stopped: AbortSignal`, `preReadProofs?: ReadonlyMap<string, string>`, `specDir: string`, `scope: "project" | "shard"`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>`

**Execution sequence:**
1. Sets `results` to `[]`.
2. Sets `said` to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
3. **If** `stopped.aborted`:
   1. Returns `{ results }`.
4. Sets `proofMemory` to `{ ...memory, actionSignal: stopped }`.
5. **Runs protected scope** with failure handling:
   1. Sets `ledger` to `{}`.
   2. Stores as `units`: Calls `proofUnits(root, models, srcFiles)`.
   3. **Loops (for-of)** over `const { file, emptySpec } of strayProofFiles(root, units, models, scope)`:
      1. Calls `said(false, emptySpec ? `${file} has nothing to prove: ${emptySpec} defines no type or …`.
   4. Sets `dafnyProblem` to `units.length > 0 && (await dafnyVersion()).problem`.
   5. **If** `dafnyProblem`:
      1. **Throws** `new Error(dafnyProblem)`.
   6. Stores as `lib`: Calls `fs.readFileSync(LIB_FILE, "utf8")`.
   7. Sets `writeIfChanged` to `(file: string, text: string) => { let existing: string | undefined; try { existing …`.
   8. **[Opaque expression]** `type ProofSummary = { total: number; unproved: string[]; exhausted: string[]; resting: …` (`pipeline.ts:L534-L542`).
   9. Sets `referencedDefsByUnit` to `new Map<string, Set<string>>()`.
   10. Sets `proofTexts` to `new Map<string, string | undefined>()`.
   11. Sets `usedImportsByUnit` to `new Map<string, ReturnType<typeof referencedImports<{ fn: string; def: string; from…`.
   12. **Loops (for-of)** over `const u of units`:
      1. Sets `proofText` to `preReadProofs && !isStd(u.proofFile) ? preReadProofs.get(u.proofFile) : (() => { co…`.
      2. Mutates state: Stores `u.unit` → `proofText` in `proofTexts`.
      3. Stores as `usedImports`: Calls `referencedImports(proofText, u.imports.lemmas)`.
      4. Mutates state: Stores `u.unit` → `usedImports` in `usedImportsByUnit`.
      5. **Loops (for-of)** over `const { def, from } of usedImports`:
         1. Stores as `set`: Calls `referencedDefsByUnit.get(from)`.
         2. **If** `!set`:
            1. Mutates state: Stores `from` → `set = new Set()` in `referencedDefsByUnit`.
         3. Calls `set.add(def)`.
   13. Sets `proved` to `new Map<string, ProofSummary>()`.
   14. Sets `unitMeanings` to `new Map<string, string>()`.
   15. Sets `running` to `new Map<string, Promise<ProofSummary | undefined>>()`.
   16. Sets `remembering` to `new Map<string, Promise<boolean>>()`.
   17. Stores as `batchAuditor`: Calls `createBatchAuditor()`.
   18. Sets `runningProofs` to `0`.
   19. Sets `dafnyCores` to `() => Math.min(4, Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, ru…`.
   20. **Loops (for-of)** over `const u of units`:
      1. Stores as `proofText`: Calls `proofTexts.get(u.unit)`.
      2. Stores as `usedImports`: Calls `usedImportsByUnit.get(u.unit)`.
      3. Sets `meaning` to `u.meaning`.
      4. Mutates state: Stores `u.unit` → `sha(meaning, proofText ?? "").slice(0, 12)` in `unitMeanings`.
      5. Sets `usedLibrary` to `proofText === undefined ? "" : libraryFor(lib, proofText) ?? ""`.
      6. Sets `cacheUnit` to `{ unit: u.unit, src: u.src, proofFile: u.proofFile, ...(usedImports.length ? { impo…`.
      7. Stores as `cacheUnitJson`: Calls `JSON.stringify(cacheUnit)`.
      8. Sets `recalled` to `undefined`.
      9. Mutates state: Stores `u.unit` → `new Promise((settle) => { recalled = settle; })` in `remembering`.
      10. Sets `proving` to `(axioms: Offered[], discarded?: () => boolean, signal: AbortSignal = stopped) => re…`.
      11. Mutates state: Stores `u.unit` → `(async () => { const imports = usedImports; con…` in `running`.
   21. Awaits `allDone(units.map((u) => running.get(u.unit)!))`.
   22. **If** `stopped.aborted`:
      1. Returns `{ results }`.
   23. Stores as `proofRoot`: Calls `path.join(root, "gen/proof")`.
   24. Sets `keptProofFiles` to `new Set<string>()`.
   25. Sets `keptProofDirs` to `new Set<string>([path.join(proofRoot, ".shared")])`.
   26. Sets `specsByUnit` to `new Map(specs.map((s) => [`${s.name}.ts`, s]))`.
   27. **Loops (for-of)** over `const u of units`:
      1. Stores as `proof`: Calls `proved.get(u.unit)`.
      2. Stores as `{ dir: unitDir, log: logFile, dfy, scaf…`: Calls `proofPaths(u.unit)`.
      3. Stores as `absDir`: Calls `path.join(root, unitDir)`.
      4. Stores as `absLog`: Calls `path.join(root, logFile)`.
      5. Stores as `dfyFile`: Calls `path.join(root, dfy)`.
      6. Stores as `absScaffold`: Calls `path.join(root, scaffold)`.
      7. Calls `keptProofDirs.add(absDir)`.
      8. Calls `keptProofFiles.add(absLog)`.
      9. Calls `keptProofFiles.add(dfyFile)`.
      10. **If** `proof.hasScaffold`:
         1. Calls `keptProofFiles.add(absScaffold)`.
      11. Stores as `meaning`: Calls `unitMeanings.get(u.unit)`.
      12. Sets `was` to `accepted[u.unit]`.
      13. Sets `valid` to `!u.src && was?.text === meaning ? was.unproved : []`.
      14. Sets `outdated` to `was && was.text !== meaning ? `; the ${was.unproved.length} accepted earlier were a…`.
      15. Stores as `fresh`: Calls `proof.unproved.filter((x) => !valid.includes(x))`.
      16. Sets `retained` to `accept === "unproved" ? proof.unproved : valid.filter((x) => proof.unproved.include…`.
      17. **If** `!u.src && retained.length`:
         1. Mutates state: ledger[u.unit] = { text: meaning, unproved: retained }.
      18. Sets `start` to `proof.hasScaffold ? `\n their lemmas without a body yet, each with one to start fro…`.
      19. Sets `named` to `(xs: string[]) => { const spec = specsByUnit.get(u.unit); const words = new Set(xs.…`.
      20. Sets `listed` to `(xs: string[]) => indent(xs.map((x) => x + (proof.exhausted.includes(x) ? " [the pr…`.
      21. Stores as `assumed`: Calls `u.rests.flatMap((r) => (proved.get(r)?.unproved.length ? [`${proved.get(r)!.unproved.le…`.
      22. Sets `assuming` to `(assumed.length ? `, assuming the obligations that are simulated only (${assumed.jo…`.
      23. **If** `proof.errors.length`:
         1. Calls `said(false, `${u.unit}: Dafny could not check it (full output in ${logFile}, final Dafn…`.
         **Otherwise:**
            1. **If** `u.src && proof.unproved.length`:
               1. Calls `said(false, `${u.unit}: ${proof.unproved.length} of ${proof.total} obligations not prov…`.
               **Otherwise:**
                  1. **If** `fresh.length && accept !== "unproved"`:
                     1. Stores as `{ acceptCmd }`: Calls `nextStepLabelsFor(root, loadConfig(root))`.
                     2. Calls `said(false, `${u.unit}: ${fresh.length} of ${proof.total} obligations not proved${outda…`.
                     **Otherwise:**
                        1. Calls `said(true, `${u.unit}: ${proof.unproved.length ? `${proof.total} obligations, of which …`.
   28. **If** `scope === "project" && fs.existsSync(proofRoot)`:
      1. **If** `!units.length`:
         1. Calls `fs.rmSync(proofRoot, { recursive: true, force: true })`.
         **Otherwise:**
            1. **Loops (for-of)** over `const item of fs.readdirSync(proofRoot, { withFileTypes: true })`:
               1. Stores as `full`: Calls `path.join(proofRoot, item.name)`.
               2. **If** `item.isDirectory()`:
                  1. **If** `!keptProofDirs.has(full)`:
                     1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
                  **Otherwise:**
                     1. **If** `!keptProofFiles.has(full)`:
                        1. Calls `fs.rmSync(full, { force: true })`.
   29. Returns `{ results, ...(results.every((r) => r.ok) ? { ledger } : {}) }`.
   **On failure** (`error (e)`):
      1. **If** `e instanceof InstallationChanged`:
         1. **Throws** `e`.
      2. **If** `!stopped.aborted`:
         1. Calls `said(false, (e as Error).message)`.
      3. Returns `{ results }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L511-L744`, status: explained)</summary>

- Raw return type: `Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>`
- Source span: `packages/vibestack/src/pipeline.ts:511-744` (offsets `31939..46933`, hash `ceb9f7823380`)

</details>

### `checkPhases` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `checkPhases`: Calls `channel("vibestack:check:phase")`.

<details>
<summary>Details & Provenance (`pipeline.ts:L751`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/pipeline.ts:751-751` (offsets `47179..47232`, hash `52bc539afb74`)

</details>

### `observePhases` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ start: StartPhase; finish: () => void; } | undefined`

**Execution sequence:**
1. **If** `!checkPhases.hasSubscribers`:
   1. Returns `void`.
2. Stores as `started`: Calls `performance.now()`.
3. Sets `checkStartedAt` to `performance.timeOrigin + started`.
4. Sets `open` to `new Set<EndPhase>()`.
5. **Implements service methods:**
   **Method** `start(phase)`:
      1. Sets `publish` to `(event: "start" | "end", at: number) => checkPhases.publish({ root, checkStartedAt,…`.
      2. Sets `end` to `(at = performance.now()) => { if (open.delete(end)) publish("end", at); }`.
      3. Calls `open.add(end)`.
      4. Calls `publish("start", performance.now())`.
      5. Returns `end`.
   **Method** `finish()`:
      1. **Loops (for-of)** over `const end of open`:
         1. Calls `end()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L753-L770`, status: explained)</summary>

- Raw return type: `{ start: StartPhase; finish: () => void; } | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:753-770` (offsets `47234..47937`, hash `c4664aabe5d8`)

</details>

### `srcStampEntries` (function)

- **Inputs:** `root: string`, `scanDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Returns result of: Calls `scanDirs .flatMap((dir) => filesUnder(root, `${dir}src`)) .filter((f) => POLYGLOT_SRC_E…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L775-L783`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/pipeline.ts:775-783` (offsets `48075..48499`, hash `157b6046a216`)

</details>

### `readGeneratedModuleText` (function)

- **Inputs:** `root: string`, `name: string`, `staged: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `genFile`: Calls `path.join(root, "gen", `${name}.ts`)`.
2. Stores as `fromStaged`: Calls `staged.get(genFile)`.
3. **If** `fromStaged !== undefined`:
   1. Returns `fromStaged`.
4. Stores as `oracleFile`: Calls `path.join(cacheDirectory(root), "oracle", `${name}.ts`)`.
5. **If** `fs.existsSync(oracleFile)`:
   1. Returns result of: Calls `fs.readFileSync(oracleFile, "utf8")`.
6. **If** `fs.existsSync(genFile)`:
   1. Returns result of: Calls `fs.readFileSync(genFile, "utf8")`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`pipeline.ts:L785-L793`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:785-793` (offsets `48501..49017`, hash `c4a1ffc118fd`)

</details>

### `createDomainLoader` (function)

- **Inputs:** `root: string`, `loaded: string`, `specsByName: ReadonlyMap<string, Spec>`, `staged: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `(name: string) => Promise<any>`

**Execution sequence:**
1. Sets `ready` to `false`.
2. Sets `written` to `new Set<string>()`.
3. Sets `modules` to `new Map<string, Promise<any>>()`.
4. Sets `ensureFiles` to `(name: string) => { if (written.has(name)) return; written.add(name); if (!ready) {…`.
5. Stores as `pending`: Calls `modules.get(name)`.
6. **If** `!pending`:
   1. Calls `ensureFiles(name)`.
   2. Mutates state: pending = import(pathToFileURL(path.join(loaded, `${name}.ts`)).href).
   3. Mutates state: Stores `name` → `pending` in `modules`.
7. Returns `pending`.

<details>
<summary>Details & Provenance (`pipeline.ts:L795-L826`, status: explained)</summary>

- Raw return type: `(name: string) => Promise<any>`
- Source span: `packages/vibestack/src/pipeline.ts:795-826` (offsets `49019..50387`, hash `8569facffce5`)

</details>

### `takeGuardSnapshot` (function)

- **Inputs:** `root: string`, `config: ReturnType<typeof loadConfig>`, `dirs: readonly string[]`, `proofTextsRead: ReadonlyMap<string, string>`, `projectSpecFiles: readonly string[]`
- **Contract (declared/inferred):** Returns `GuardSnapshot`

**Execution sequence:**
1. Returns `{ specConfigKey: JSON.stringify(config.spec), specDigests: projectSpecFiles.map((file): […`.

<details>
<summary>Details & Provenance (`pipeline.ts:L835-L842`, status: explained)</summary>

- Raw return type: `GuardSnapshot`
- Source span: `packages/vibestack/src/pipeline.ts:835-842` (offsets `50547..51079`, hash `c9ff3b628699`)

</details>

### `sourcesChanged` (function)

- **Inputs:** `root: string`, `snap: GuardSnapshot`, `srcFiles: readonly SrcFile[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `specsChanged` to `JSON.stringify(loadConfig(root).spec) !== snap.specConfigKey || !sameEntries(snap.s…`.
2. Sets `proofsChanged` to `!sameEntries(snap.proofDigests, proofFiles(root).map((file): [string, string] => [f…`.
3. Stores as `afterDirs`: Calls `codeDirs(root)`.
4. Stores as `afterStamps`: Calls `srcStampEntries(root, afterDirs)`.
5. Sets `nonTsChanged` to `!sameEntries( snap.srcStamps.filter(([f]) => NON_TS_SRC_EXT.test(f)), afterStamps.f…`.
6. Sets `srcChanged` to `nonTsChanged || (!sameEntries(snap.srcStamps, afterStamps) && !isDeepStrictEqual(re…`.
7. Returns `specsChanged || srcChanged || proofsChanged`.

<details>
<summary>Details & Provenance (`pipeline.ts:L844-L856`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/pipeline.ts:844-856` (offsets `51081..52004`, hash `9f94e407181e`)

</details>

### `ledgerDrift` (function)

- **Author intent (jsdoc):** What a recording check would change in the ledger on disk, which `check --frozen` refuses: the entries that differ, or undefined when it would write nothing.
- **Inputs:** `root: string`, `next: ReviewLock`, `lock: ReviewLock`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!changesLedger(root, next)`:
   1. Returns `undefined`.
2. Sets `differs` to `(now: Record<string, unknown>, was: Record<string, unknown>) => [...new Set([...Obj…`.
3. Sets `entries` to `[...differs(next.specs, lock.specs), ...differs(next.contracts, lock.contracts), ..…`.
4. Returns `entries.length ? entries.join("\n") : "the file is missing or laid out otherwise"`.

<details>
<summary>Details & Provenance (`pipeline.ts:L859-L865`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:859-865` (offsets `52171..52766`, hash `baabc5d2a332`)

</details>

### `verifyDefinitionsLoad` (function)

- **Inputs:** `memory: Memory`, `root: string`, `name: string`, `specsByName: ReadonlyMap<string, Spec>`, `staged: ReadonlyMap<string, string>`, `loadDomain: (name: string) => Promise<any>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `closure` to `[]`.
2. Sets `seen` to `new Set<string>()`.
3. Sets `walk` to `(n: string) => { if (seen.has(n)) return; seen.add(n); const s = specsByName.get(n)…`.
4. Calls `walk(name)`.
5. Awaits `remembered(memory, entry(root, "simulate", `load ${name}`, { modules: closure.join(",")…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L875-L891`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:875-891` (offsets `52955..53693`, hash `7ca0fa2bde8a`)

</details>

### `cleanPriorProofToolDirs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `proofRoot`: Calls `path.join(root, "gen", "proof")`.
2. **If** `!fs.existsSync(proofRoot)`:
   1. Returns `void`.
3. **Loops (for-of)** over `const unit of fs.readdirSync(proofRoot, { withFileTypes: true })`:
   1. **If** `!unit.isDirectory() || unit.name.startsWith(".")`:
      1. **[Opaque expression]** `continue;` (`pipeline.ts:L897`).
   2. Stores as `unitDir`: Calls `path.join(proofRoot, unit.name)`.
   3. **Loops (for-of)** over `const item of fs.readdirSync(unitDir, { withFileTypes: true })`:
      1. **If** `item.isDirectory()`:
         1. Calls `fs.rmSync(path.join(unitDir, item.name), { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`pipeline.ts:L893-L903`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/pipeline.ts:893-903` (offsets `53695..54226`, hash `bae46016c7c8`)

</details>

### `tsconfigMayIncludeGenProof` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(root, "tsconfig.json")`.
2. **If** `!fs.existsSync(file)`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `fs.readFileSync(file, "utf8") .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\/…`.
   2. Stores as `parsed`: Calls `JSON.parse(raw)`.
   3. **If** `Array.isArray(parsed.exclude) && parsed.exclude.some((e) => typeof e === "strin…`:
      1. Returns `false`.
   4. **If** `Array.isArray(parsed.files) && !Array.isArray(parsed.include)`:
      1. Returns `false`.
   5. **If** `!Array.isArray(parsed.include)`:
      1. Returns `true`.
   6. Returns result of: Calls `parsed.include.some((p) => { if (typeof p !== "string") return true; const norm = p.rep…`.
   **On failure** (`any exception`):
      1. Returns `true`.

<details>
<summary>Details & Provenance (`pipeline.ts:L905-L926`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/pipeline.ts:905-926` (offsets `54228..55319`, hash `3a9b526938f2`)

</details>

### `ownerForTargetLang` (function)

- **Inputs:** `ownerCfg: ResolvedOwnerConfig`, `targetLang: TargetLang`
- **Contract (declared/inferred):** Returns `ResolvedOwnerConfig`

**Execution sequence:**
1. **If** `targetLang === ownerCfg.lang`:
   1. Returns `ownerCfg`.
2. Sets `typesMode` to `targetLang === "vibelang" ? "vibelang" : targetLang === "ts" ? "tsc" : targetLang =…`.
3. Returns `{ ...ownerCfg, lang: targetLang, stages: { ...ownerCfg.stages, types: typesMode }, }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L940-L954`, status: explained)</summary>

- Raw return type: `ResolvedOwnerConfig`
- Source span: `packages/vibestack/src/pipeline.ts:940-954` (offsets `55531..56070`, hash `a2053d3f9bee`)

</details>

### `missingManifestFallback` (function)

- **Inputs:** `root: string`, `dir: string`, `lang: TargetLang`
- **Contract (declared/inferred):** Returns `{ ok: boolean; summary: string; where: string; }`

**Execution sequence:**
1. **If** `lang === "vibelang" || lang === "ts"`:
   1. Stores as `code`: Calls `["src", "test"].filter((d) => fs.existsSync(path.join(root, dir, d)))`.
   2. Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no t…`.
2. Sets `manifestName` to `lang === "solana" ? "Anchor.toml" : lang === "rust" ? "Cargo.toml" : lang === "pyth…`.
3. Sets `dirsToCheck` to `lang === "python" ? ["src", "tests", "test"] : lang === "solidity" ? ["src", "test"…`.
4. Stores as `code`: Calls `dirsToCheck.filter((d) => fs.existsSync(path.join(root, dir, d)))`.
5. Returns `{ ok: !code.length, summary: code.length ? `${code.join(" and ")} exist but there is no $…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L956-L981`, status: explained)</summary>

- Raw return type: `{ ok: boolean; summary: string; where: string; }`
- Source span: `packages/vibestack/src/pipeline.ts:956-981` (offsets `56072..57431`, hash `aabddc948cef`)

</details>

### `startTypesAndProof` (function)

- **Inputs:** `root: string`, `memory: Memory`, `config: ResolvedVibestackConfig`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `specs: Spec[]`, `models: Model[]`, `srcFiles: SrcFile[]`, `unproved: Record<string, Accepted | undefined>`, `accept: false | "frozen" | "reviews" | "unproved"`, `proofSignal: AbortSignal`, `proofTextsRead: ReadonlyMap<string, string>`, `observe?: StartPhase`, `filter?: { readonly runTypes: boolean; readonly runProof…`
- **Contract (declared/inferred):** Returns `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`

**Execution sequence:**
1. Sets `runTypes` to `filter?.runTypes ?? true`.
2. Sets `runProof` to `filter?.runProof ?? true`.
3. Sets `frozen` to `filter?.frozen ?? (accept === "frozen")`.
4. **If** `runProof`:
   1. Calls `cleanPriorProofToolDirs(root)`.
5. Sets `anyTypes` to `runTypes && dirs.some((dir) => ownerConfigs.get(dir)!.stages.types !== "skip")`.
6. Sets `typed` to `anyTypes ? observe?.("types") : undefined`.
7. Sets `typechecks` to `!anyTypes ? [] : dirs.map(async (dir): Promise<OwnerTypecheckResult> => { const own…`.
8. **If** `typed`:
   1. **[Opaque expression]** `void Promise.allSettled(typechecks).then(() => typed())` (`pipeline.ts:L1039`).
9. Sets `rootTypesIdx` to `anyTypes ? dirs.indexOf("") : -1`.
10. Sets `waitRootTypes` to `rootTypesIdx >= 0 && tsconfigMayIncludeGenProof(root) ? typechecks[rootTypesIdx] : …`.
11. Sets `startProof` to `(): Promise<{ results: Result[]; ledger?: Record<string, Accepted> }> => { if (!run…`.
12. Sets `proving` to `waitRootTypes ? waitRootTypes.then(startProof, startProof) : startProof()`.
13. Returns `{ anyTypes, typechecks, proving }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L983-L1051`, status: explained)</summary>

- Raw return type: `{ anyTypes: boolean; typechecks: Promise<OwnerTypecheckResult>[]; proving: Promise<{ results: Result[]; ledger?: Record<string, Accepted>; }>; }`
- Source span: `packages/vibestack/src/pipeline.ts:983-1051` (offsets `57433..60714`, hash `9d0db55180d5`)

</details>

### `buildReplaySteps` (exported function)

- **Inputs:** `model: Model`, `tested: NonNullable<Simulation["tested"]>`, `loadDomain: (name: string) => Promise<any>`, `opaqueTraces?: Simulation["opaqueTraces"]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Step[][]>`

**Execution sequence:**
1. Stores as `domain`: Awaits `loadDomain(model.name)`.
2. Sets `replayFrom` to `(traceEvents: readonly Record<string, unknown>[], tables?: Step["tables"]): Step[] …`.
3. **If** `model.opaques.length && opaqueTraces?.length`:
   1. Returns result of: Calls `opaqueTraces.map(({ events, tables }) => replayFrom(events as Record<string, unknown>[]…`.
4. Returns result of: Calls `tested.traces.map((traceEvents) => replayFrom(traceEvents as Record<string, unknown>[]))`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1053-L1077`, status: explained)</summary>

- Raw return type: `Promise<Step[][]>`
- Source span: `packages/vibestack/src/pipeline.ts:1053-1077` (offsets `60716..61878`, hash `a8778bd81d80`)

</details>

### `runReplayBatchForLang` (function)

- **Inputs:** `lang: TargetLang`, `reqs: readonly ReplayRequest[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome[]>`

**Execution sequence:**
1. **If** `reqs.length === 0`:
   1. Returns `[]`.
2. **If** `lang === "rust"`:
   1. Stores as `{ replayRustBatch }`: Awaits `import("./targets/rust.ts")`.
   2. Returns result of: Calls `replayRustBatch(reqs)`.
3. **If** `lang === "python"`:
   1. Stores as `{ replayPythonBatch }`: Awaits `import("./targets/python.ts")`.
   2. Returns result of: Calls `replayPythonBatch(reqs)`.
4. **If** `lang === "solana"`:
   1. Stores as `{ replaySolanaBatch }`: Awaits `import("./targets/solana.ts")`.
   2. Returns result of: Calls `replaySolanaBatch(reqs)`.
5. Stores as `backend`: Awaits `loadTarget(lang)`.
6. **If** `!backend?.replay`:
   1. Returns `[]`.
7. Returns result of: **Runs concurrently**: `reqs.map((req) => backend.replay!(req))`

<details>
<summary>Details & Provenance (`pipeline.ts:L1079-L1099`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome[]>`
- Source span: `packages/vibestack/src/pipeline.ts:1079-1099` (offsets `61880..62584`, hash `1c2492d8fe8e`)

</details>

### `replayTargetGroup` (function)

- **Inputs:** `root: string`, `ownerDirPrefix: string`, `ownerCfg: ResolvedOwnerConfig`, `entries: readonly TargetReplay[]`, `loadDomain: (name: string) => Promise<any>`, `memory: Memory`, `frozen: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Result[]>`

**Execution sequence:**
1. Sets `replayLangs` to `[]`.
2. **Loops (for-of)** over `const lang of ownerCfg.targets`:
   1. **If** `lang === "vibelang" || lang === "ts" || lang === "specs-only"`:
      1. **[Opaque expression]** `continue;` (`pipeline.ts:L1120`).
   2. Stores as `backend`: Awaits `loadTarget(lang)`.
   3. **If** `backend?.replay`:
      1. Calls `replayLangs.push(lang)`.
3. **If** `!replayLangs.length || !entries.length`:
   1. Returns `[]`.
4. Sets `projected` to `replayLangs.some((lang) => lang !== "rust" && lang !== "python") ? await Promise.al…`.
5. Stores as `observations`: Calls `entries.flatMap(({ spec, model, quintTraces }) => quintTraces ? [{ spec, model, traces:…`.
6. Stores as `perLangResults`: **Runs concurrently**: `replayLangs.map(async (lang): Promise<Result[]> => { const …`
7. Returns result of: Calls `perLangResults.flat()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1109-L1160`, status: explained)</summary>

- Raw return type: `Promise<Result[]>`
- Source span: `packages/vibestack/src/pipeline.ts:1109-1160` (offsets `62737..64834`, hash `d2d88fb848e2`)

</details>

### `isCargoOwner` (function)

- **Inputs:** `ownerCfg: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `ownerCfg.targets.includes("rust") || ownerCfg.targets.includes("solana")`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1162-L1164`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/pipeline.ts:1162-1164` (offsets `64836..64984`, hash `69be90fe50bb`)

</details>

### `runCustomShellCommand` (function)

- **Inputs:** `command: string`, `cwd: string`, `mode: TestProfile`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; output: string; }>`

**Execution sequence:**
1. Sets `shell` to `process.platform === "win32" ? "cmd" : "sh"`.
2. Sets `flag` to `process.platform === "win32" ? "/c" : "-c"`.
3. Sets `env` to `{ ...process.env, ...(mode === "nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}), }`.
4. Stores as `res`: Awaits `exec(shell, [flag, command], cwd, env)`.
5. Stores as `output`: Calls ``${res.stdout}\n${res.stderr}`.trim()`.
6. Returns `{ ok: res.status === 0 && !res.stopped, output: res.stopped ? `${res.stopped}\n${output}`…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1166-L1183`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; output: string; }>`
- Source span: `packages/vibestack/src/pipeline.ts:1166-1183` (offsets `64986..65614`, hash `4eca6c3e328d`)

</details>

### `resolveCustomTestCommand` (function)

- **Inputs:** `_ownerDir: string`, `ownerCfg: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `ownerCfg.testCommand`:
   1. Returns `ownerCfg.testCommand`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1185-L1188`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:1185-1188` (offsets `65616..65800`, hash `5f69dd793bd7`)

</details>

### `withNightlyEnv` (function)

- **Inputs:** `mode: TestProfile`, `fn: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. **If** `mode !== "nightly"`:
   1. Returns result of: Calls `fn()`.
2. Sets `previous` to `process.env.VIBESTACK_NIGHTLY`.
3. Mutates state: process.env.VIBESTACK_NIGHTLY = "1".
4. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `fn()`.
   **Always afterwards (finally):**
      1. **If** `previous === undefined`:
         1. **[Opaque expression]** `delete process.env.VIBESTACK_NIGHTLY` (`pipeline.ts:L1197`).
         **Otherwise:**
            1. Mutates state: process.env.VIBESTACK_NIGHTLY = previous.

<details>
<summary>Details & Provenance (`pipeline.ts:L1190-L1200`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/pipeline.ts:1190-1200` (offsets `65802..66189`, hash `8fc6e5f4907e`)

</details>

### `runOwnerVerifyStages` (exported function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `specs: Spec[]`, `modelsMap: ReadonlyMap<string, Model>`, `memory: Memory`, `within: (dir: string, r: Result) => Result`, `report: (r: Result) => void`, `manifestExtraFiles: Set<string>`, `mode: TestProfile`, `frozen: boolean`, `srcFiles?: readonly SrcFile[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `perDir`: Awaits `withNightlyEnv(mode, () => allDone(dirs.map(async (dir) => { const ownerCfg = ownerConf…`.
2. Sets `cacheSafe` to `true`.
3. **Loops (for-of)** over `const item of perDir`:
   1. **If** `!item.cacheSafe`:
      1. Mutates state: cacheSafe = false.
   2. **Loops (for-of)** over `const f of item.extraFiles`:
      1. Calls `manifestExtraFiles.add(f)`.
   3. **Loops (for-of)** over `const r of item.emitted`:
      1. Calls `report(r)`.
4. Returns `cacheSafe`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1202-L1313`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/pipeline.ts:1202-1313` (offsets `66191..70441`, hash `7abda609fe3a`)

</details>

### `runOwnerTestsStages` (exported function)

- **Inputs:** `ctx: { root: string; config: ResolvedVibestackConfig…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Sets `{ root, config, dirs, ownerConfigs, spe…` to `ctx`.
2. **If** `!dirs.some((dir) => ownerConfigs.get(dir)!.stages.tests !== "skip")`:
   1. Calls `skip("tests", "disabled by vibestack config")`.
   2. Returns `true`.
3. Stores as `tested`: Calls `observe?.("tests")`.
4. Sets `cacheSafe` to `true`.
5. Sets `runsVitest` to `(dir: string) => { const cfg = ownerConfigs.get(dir); return dirs.includes(dir) && …`.
6. Stores as `maxWorkers`: Calls `Math.max(1, Math.floor(os.availableParallelism() / Math.max(1, dirs.length * activePeer…`.
7. Stores as `usable`: Calls `Math.min(os.totalmem(), process.constrainedMemory() || Number.POSITIVE_INFINITY)`.
8. Stores as `packagesAtOnce`: Calls `Math.max(1, Math.floor(usable / TEST_PACKAGE_BYTES))`.
9. **Ensures cleanup afterwards** around:
   1. Stores as `allTestRows`: Awaits `withSpecDir(config.spec.dir, () => pool(dirs, async (dir): Promise<Reported<"tests" | "…`.
   2. **Loops (for)** over `let i = 0; i < dirs.length; i++`:
      1. **Loops (for-of)** over `const r of allTestRows[i]`:
         1. Calls `report(within(dirs[i], toResult(r)))`.
   3. Returns `cacheSafe`.
   **Always afterwards (finally):**
      1. Calls `tested?.()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1315-L1419`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/pipeline.ts:1315-1419` (offsets `70443..75195`, hash `aabfcb6584ac`)

</details>

### `reportTypecheckResults` (function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `typechecks: readonly Promise<OwnerTypecheckResult>[]`, `within: (dir: string, r: Result) => Result`, `report: (r: Result) => void`, `manifestExtraFiles: Set<string>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Sets `cacheSafe` to `true`.
2. Stores as `typesResults`: **Runs all concurrently and collects every Exit (infallible)**: `typechecks`
3. **Loops (for-of)** over `const [i, dir] of dirs.entries()`:
   1. Stores as `ownerCfg`: Calls `ownerConfigs.get(dir)`.
   2. Sets `res` to `typesResults[i]`.
   3. Sets `types` to `(ok: boolean, summary: string, detail = "", where = "src/ and test/") => report(wit…`.
   4. **If** `res.status === "rejected"`:
      1. **If** `res.reason instanceof InstallationChanged`:
         1. **Throws** `res.reason`.
      2. Stores as `compilerLabel`: Calls `targetLabelOf(ownerCfg.lang, ownerCfg.stages.types)`.
      3. Calls `types(false, `the ${compilerLabel} compiler could not run`, indent(String(res.reason)))`.
      **Otherwise:**
         1. **If** `!res.value.skipped`:
            1. **Loops (for-of)** over `const entryItem of res.value.entries`:
               1. **If** `entryItem.outcome`:
                  1. Sets `outcome` to `entryItem.outcome`.
                  2. **If** `!outcome.cacheable`:
                     1. Mutates state: cacheSafe = false.
                  3. **Loops (for-of)** over `const f of outcome.extraFiles ?? []`:
                     1. Calls `manifestExtraFiles.add(f)`.
                  4. Calls `types(outcome.ok, outcome.summary, indent((outcome.detail ?? "").trim()), outcome.where…`.
                  **Otherwise:**
                     1. **If** `entryItem.primary`:
                        1. Stores as `fb`: Calls `missingManifestFallback(root, dir, entryItem.lang)`.
                        2. Calls `types(fb.ok, fb.summary, "", fb.where)`.
4. Returns `cacheSafe`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1421-L1455`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/pipeline.ts:1421-1455` (offsets `75197..76825`, hash `f19850b71cf3`)

</details>

### `createExploreScheduler` (function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `memory: Memory`, `mode: TestProfile`, `running: Promise<unknown>[]`, `exploreSignal: AbortSignal`, `observe?: StartPhase`
- **Contract (declared/inferred):** Returns `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`

**Execution sequence:**
1. Sets `exploreRemembered` to `new Map<string, number>()`.
2. Stores as `anyExplore`: Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")`.
3. Sets `explored` to `!anyExplore ? undefined : observe?.("explore")`.
4. Sets `launchFor` to `(dir: string): Promise<Reported<"explore" | "skipped">[]> => { const ownerCfg = own…`.
5. Stores as `immediate`: Calls `dirs.map((dir) => { const ownerCfg = ownerConfigs.get(dir)!; if (ownerCfg.stages.explor…`.
6. Sets `finish` to `(): Promise<Reported<"explore" | "skipped">[][]> | undefined => { if (!anyExplore) …`.
7. Returns `{ exploreRemembered, finish }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1457-L1499`, status: explained)</summary>

- Raw return type: `{ exploreRemembered: Map<string, number>; finish: () => Promise<Reported<"explore" | "skipped">[][]> | undefined; }`
- Source span: `packages/vibestack/src/pipeline.ts:1457-1499` (offsets `76827..78574`, hash `8aa946c03c3f`)

</details>

### `resolveCheckFilter` (function)

- **Inputs:** `only: readonly string[] | undefined`, `config: ResolvedVibestackConfig`, `owners: ReadonlyMap<string, ResolvedOwnerConfig>`
- **Contract (declared/inferred):** Returns `ResolvedCheckFilter | { readonly error: Result; }`

**Execution sequence:**
1. **If** `!only?.length`:
   1. Returns `{}`.
2. Sets `selectedStages` to `new Set<CheckStage>()`.
3. Sets `selectedDirs` to `new Set<string>()`.
4. Sets `byArea` to `new Map<string, string>()`.
5. Sets `validOwnerLabels` to `new Set<string>()`.
6. **Loops (for-of)** over `const [area, cfg] of Object.entries(config.spec.ownerConfigs)`:
   1. Sets `prefix` to `cfg.dir ? `${cfg.dir}/` : ""`.
   2. **If** `owners.has(prefix)`:
      1. Mutates state: Stores `area` → `prefix` in `byArea`.
      2. Calls `validOwnerLabels.add(area)`.
      3. **If** `cfg.dir`:
         1. Calls `validOwnerLabels.add(cfg.dir)`.
7. Sets `byBasename` to `new Map<string, string[]>()`.
8. **Loops (for-of)** over `const dir of owners.keys()`:
   1. **If** `!dir`:
      1. Calls `validOwnerLabels.add("root")`.
      2. **[Opaque expression]** `continue;` (`pipeline.ts:L1528`).
   2. Stores as `trimmed`: Calls `dir.slice(0, -1)`.
   3. Calls `validOwnerLabels.add(trimmed)`.
   4. Stores as `base`: Calls `path.posix.basename(trimmed)`.
   5. Sets `list` to `byBasename.get(base) ?? []`.
   6. Calls `list.push(dir)`.
   7. Mutates state: Stores `base` → `list` in `byBasename`.
9. Sets `matchOwner` to `(token: string): string | undefined => { if (token === "root" || token === ".") ret…`.
10. Sets `unknownError` to `(tok: string): { readonly error: Result } => ({ error: { ok: false, stage: "model",…`.
11. **Loops (for-of)** over `const raw of only`:
   1. Stores as `tok`: Calls `raw.trim()`.
   2. **If** `!tok`:
      1. Returns result of: Calls `unknownError(raw)`.
   3. **If** `tok.startsWith("stage:")`:
      1. Stores as `stageName`: Calls `tok.slice("stage:".length)`.
      2. **If** `!CHECK_STAGE_SET.has(stageName)`:
         1. Returns result of: Calls `unknownError(tok)`.
      3. Calls `selectedStages.add(stageName as CheckStage)`.
      **Otherwise:**
         1. **If** `tok.startsWith("owner:")`:
            1. Stores as `ownerHit`: Calls `matchOwner(tok.slice("owner:".length))`.
            2. **If** `ownerHit === undefined`:
               1. Returns result of: Calls `unknownError(tok)`.
            3. Calls `selectedDirs.add(ownerHit)`.
            **Otherwise:**
               1. **If** `CHECK_STAGE_SET.has(tok)`:
                  1. Calls `selectedStages.add(tok as CheckStage)`.
                  **Otherwise:**
                     1. Stores as `ownerHit`: Calls `matchOwner(tok)`.
                     2. **If** `ownerHit === undefined`:
                        1. Returns result of: Calls `unknownError(tok)`.
                     3. Calls `selectedDirs.add(ownerHit)`.
12. Sets `active` to `selectedDirs.size ? selectedDirs : owners.keys()`.
13. **If** `selectedStages.has("verify") && [...active].every((dir) => owners.get(dir)!.sta…`:
   1. Returns `{ error: { ok: false, stage: "proof", summary: "no verifier selected for --only verify", …`.
14. Returns `{ ...(selectedStages.size ? { selectedStages } : {}), ...(selectedDirs.size ? { selectedD…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1506-L1583`, status: explained)</summary>

- Raw return type: `ResolvedCheckFilter | { readonly error: Result; }`
- Source span: `packages/vibestack/src/pipeline.ts:1506-1583` (offsets `78711..81897`, hash `4f500530f466`)

</details>

### `stageNeedsFor` (function)

- **Inputs:** `selectedStages?: ReadonlySet<CheckStage>`
- **Contract (declared/inferred):** Returns `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`

**Execution sequence:**
1. Sets `needAlways` to `!selectedStages || selectedStages.has("always")`.
2. Sets `needSometimes` to `!selectedStages || selectedStages.has("sometimes")`.
3. Sets `needReplay` to `!selectedStages || selectedStages.has("replay")`.
4. Sets `needTraces` to `!selectedStages || selectedStages.has("traces")`.
5. Returns `{ needAlways, needSometimes, needReplay, needTraces, needSim: needAlways || needSometimes…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1585-L1603`, status: explained)</summary>

- Raw return type: `{ needAlways: boolean; needSometimes: boolean; needReplay: boolean; needTraces: boolean; needSim: boolean; needTypes: boolean; needProof: boolean; needVerify: boolean; needTests: …`
- Source span: `packages/vibestack/src/pipeline.ts:1585-1603` (offsets `81899..82792`, hash `0cb32ec7b177`)

</details>

### `runTracesStage` (function)

- **Inputs:** `ctx: { root: string; dirs: string[]; scripts: Map<st…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Sets `{ root, dirs, scripts, ownerConfigs, ma…` to `ctx`.
2. Sets `cacheSafe` to `true`.
3. Stores as `traced`: Calls `observe?.("traces")`.
4. **Ensures cleanup afterwards** around:
   1. **[Opaque expression]** `domainsLoaded ?? loadConformanceDomains(root, dirs, scripts, ownerConfigs, machines…` (`pipeline.ts:L1625`).
   2. Sets `tracesRemembered` to `new Map<string, number>()`.
   3. Stores as `allTraceRows`: Awaits `allDone(dirs.map(async (dir) => { const ownerCfg = ownerConfigs.get(dir)!; const backen…`.
   4. **Loops (for)** over `let i = 0; i < dirs.length; i++`:
      1. Sets `driverRows` to `allTraceRows[i].filter(([ok, , , , where]) => ok && (!!where?.startsWith("test/driv…`.
      2. **If** `driverRows > (tracesRemembered.get(dirs[i]) ?? 0)`:
         1. Mutates state: cacheSafe = false.
      3. **Loops (for-of)** over `const r of allTraceRows[i]`:
         1. Calls `report(within(dirs[i], toResult(r)))`.
   5. Returns `cacheSafe`.
   **Always afterwards (finally):**
      1. Calls `traced?.()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1605-L1655`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/pipeline.ts:1605-1655` (offsets `82794..84976`, hash `196bc965c269`)

</details>

### `settleSimulationsAndReplay` (function)

- **Inputs:** `ctx: { root: string; frozen: boolean; activeDirs: re…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `{ root, activeDirs, ownerConfigs, simul…` to `ctx`.
2. Stores as `config`: Calls `loadConfig(root)`.
3. Sets `replayByOwner` to `new Map<string, TargetReplay[]>()`.
4. **Loops (for-of)** over `const { spec, model, simulated } of simulations`:
   1. Sets `{ said, tested, opaqueTraces, quintTrac…` to `simulated`.
   2. **If** `tested`:
      1. Mutates state: Stores `model.name` → `{ domain: undefined as any, model, found: teste…` in `machines`.
   3. Sets `visibleSaid` to `selectedStages ? said.filter((r) => selectedStages.has(r.stage as CheckStage) || (!…`.
   4. Calls `visibleSaid.forEach(report)`.
   5. **If** `!selectedStages`:
      1. Sets `ran` to `new Set(said.map((r) => r.stage))`.
      2. Stores as `notRun`: Calls `(["sometimes", "replay"] as const).filter((s) => !ran.has(s) && (s !== "sometimes" || m…`.
      3. **If** `notRun.length && said.some((r) => !r.ok)`:
         1. Calls `skip(`${notRun.join(" and ")} of ${spec.file}`, "simulation stopped at the failure abov…`.
   6. **If** `!needReplay || !said.every((r) => r.ok)`:
      1. **[Opaque expression]** `continue;` (`pipeline.ts:L1690`).
   7. Sets `nativeDirs` to `ctx.replayOwners.get(spec.name) ?? []`.
   8. **If** `nativeDirs.length && !quintTraces?.length`:
      1. Calls `report({ ok: false, stage: "replay", summary: `${spec.file}: missing Quint observations…`.
      2. **[Opaque expression]** `continue;` (`pipeline.ts:L1694`).
   9. Stores as `owned`: Calls `ownerFrom(root, spec.file, config.spec)`.
   10. Sets `primary` to `owned ? `${owned}/` : ""`.
   11. Sets `replayDirs` to `new Set(nativeDirs)`.
   12. **If** `tested && activeDirs.includes(primary)`:
      1. Calls `replayDirs.add(primary)`.
   13. **Loops (for-of)** over `const dir of replayDirs`:
      1. Sets `list` to `replayByOwner.get(dir) ?? []`.
      2. Calls `list.push({ spec, model, ...(dir === primary ? { tested, opaqueTraces } : {}), quintTra…`.
      3. Mutates state: Stores `dir` → `list` in `replayByOwner`.
5. **If** `replayByOwner.size > 0`:
   1. Stores as `replayTasks`: Calls `[...replayByOwner.entries()].map(([ownerDirPrefix, entries]) => { const task = (async (…`.
   2. Stores as `allReplays`: Awaits `allDone(replayTasks)`.
   3. **Loops (for-of)** over `const replayResults of allReplays`:
      1. Calls `replayResults.forEach(report)`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1657-L1723`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:1657-1723` (offsets `84978..88371`, hash `979eb2487d45`)

</details>

### `finishExploreStage` (function)

- **Inputs:** `dirs: readonly string[]`, `explorePromise: Promise<Reported[][]> | undefined`, `exploreRemembered: ReadonlyMap<string, number>`, `within: (dir: string, r: Result) => Result`, `toResult: (r: Reported) => Result`, `report: (r: Result) => void`, `skip: (stages: string, why: string) => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `!explorePromise`:
   1. Calls `skip("explore", "disabled by vibestack config")`.
   2. Returns `true`.
2. Sets `cacheSafe` to `true`.
3. Sets `allExploreRows` to `explorePromise`.
4. **Loops (for)** over `let i = 0; i < dirs.length; i++`:
   1. Sets `exploredPages` to `allExploreRows[i].filter(([ok, stage]) => ok && stage === "explore").length`.
   2. **If** `exploredPages > (exploreRemembered.get(dirs[i]) ?? 0)`:
      1. Mutates state: cacheSafe = false.
   3. **Loops (for-of)** over `const r of allExploreRows[i]`:
      1. Calls `report(within(dirs[i], toResult(r)))`.
5. Returns `cacheSafe`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1725-L1746`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/pipeline.ts:1725-1746` (offsets `88373..89220`, hash `3effe004ecf1`)

</details>

### `namedStages` (function)

- **Inputs:** `entries: readonly (readonly [boolean, string])[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `entries.filter(([need]) => need).map(([, name]) => name)`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1748-L1749`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/pipeline.ts:1748-1749` (offsets `89222..89365`, hash `c590972e5625`)

</details>

### `joinStages` (function)

- **Inputs:** `names: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[name…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1750-L1751`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:1750-1751` (offsets `89366..89530`, hash `9eec48043095`)

</details>

### `checkPrototype` (function)

- **Inputs:** `root: string`, `dirs: string[] | undefined`, `specs: Spec[]`, `report: (r: Result) => void`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Stores as `waiting`: Calls `notesRow(root)`. *(callee intent: A ✗ for the notes a person left on a prototype in Studio that no one has applied, one line each, or for a notes file Studio cannot read.)*
2. **If** `waiting`:
   1. Calls `report(waiting)`.
3. Sets `bindings` to `[]`.
4. **If** `!dirs`:
   1. Returns `bindings`.
5. **Runs protected scope** with failure handling:
   1. Stores as `markup`: Calls `readStoryMarkup(root, dirs)`.
   2. **If** `!markup.bindings.length && !markup.errors.length`:
      1. Returns `bindings`.
   3. Stores as `stories`: Calls `attachCitationsToStories(extractStoriesFromSpecs(root, specs), citations(root, dirs), d…`.
   4. Stores as `problems`: Calls `storyLinkProblems(root, stories, markup)`.
   5. **Loops (for-of)** over `const story of stories`:
      1. **Loops (for-of)** over `const mark of story.bindings`:
         1. Sets `at` to `mark.file + ":" + mark.line`.
         2. Calls `bindings.push({ spec: story.spec, heading: story.title, at })`.
         3. Stores as `rule`: Calls `story.rules.find((r) => mark.quint && r.defs.includes(mark.quint))`.
         4. **If** `rule`:
            1. Calls `bindings.push({ spec: story.spec, heading: rule.key, at })`.
   6. Calls `report({ stage: "prototype", ok: !problems.length, summary: problems.length ? problems.…`.
   **On failure** (`error (error)`):
      1. Calls `report({ stage: "prototype", ok: false, summary: "cannot read story links", detail: Str…`.
6. Returns `bindings`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1753-L1778`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/pipeline.ts:1753-1778` (offsets `89532..90880`, hash `c5b01385ba72`)

</details>

### `checkLocked` (function)

- **Inputs:** `root: string`, `accept: false | "frozen" | "reviews" | "unproved"`, `loaded: string`, `log: (result: Result) => void`, `mode: TestProfile`, `wrote: Map<string, string>`, `confirmReported: () => void`, `observe?: StartPhase`, `options?: CheckOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CheckManifestMeta | undefined>`

**Execution sequence:**
1. Sets `skipTests` to `options?.skipTests === true`.
2. Stores as `generated`: Calls `observe?.("generation")`.
3. Stores as `{ seed }`: Calls `profile(mode)`.
4. Sets `allOk` to `true`.
5. Sets `report` to `(r: Result) => { allOk &&= r.ok; log(r); }`.
6. Sets `skip` to `(stages: string, why: string) => report({ ok: true, stage: "skipped", summary: `${s…`.
7. Stores as `config`: Calls `loadConfig(root)`.
8. Sets `memory` to `{ root, fresh: mode === "nightly", used: new Set() }`.
9. Stores as `hasOnly`: Calls `Boolean(options?.only?.length)`.
10. Sets `recordable` to `accept === "reviews" || !config.signOff`.
11. Sets `frozen` to `accept === "frozen"`.
12. Sets `partial` to `hasOnly || skipTests`.
13. Sets `records` to `!partial && recordable && !frozen`.
14. Sets `guards` to `!partial && (records || accept === "unproved")`.
15. Sets `specs` to `undefined`.
16. Sets `srcFiles` to `undefined`.
17. Sets `proofTextsRead` to `new Map<string, string>()`.
18. Sets `guardSnap` to `undefined`.
19. Sets `lock` to `undefined`.
20. Sets `scripts` to `undefined`.
21. Sets `dirs` to `undefined`.
22. **Runs protected scope** with failure handling:
   1. Mutates state: dirs = codeDirs(root).
   2. Mutates state: srcFiles = readSrc(root).
   3. **Loops (for-of)** over `const file of proofFiles(root)`:
      1. Mutates state: Stores `file` → `fs.readFileSync(path.join(root, file), "utf8")` in `proofTextsRead`.
   4. Mutates state: specs = readSpecs(root).
   5. Mutates state: lock = readReviewLock(root).
   6. Mutates state: scripts = new Map(dirs.map((dir) => [dir, packageScripts(path.join(ro….
   7. **If** `guards`:
      1. Mutates state: guardSnap = takeGuardSnapshot(root, config, dirs, proofTextsRead, specs….
   **On failure** (`error (e)`):
      1. Calls `generated?.()`.
      2. Calls `report({ ok: false, stage: "model", summary: (e as Error).message, detail: "" })`.
      3. Returns `void`.
23. Stores as `ownerConfigs`: Calls `ownerConfigsFor(root, dirs)`.
24. Stores as `resolvedFilter`: Calls `resolveCheckFilter(options?.only, config, ownerConfigs)`.
25. **If** `"error" in resolvedFilter`:
   1. Calls `generated?.()`.
   2. Calls `report(resolvedFilter.error)`.
   3. Returns `void`.
26. Sets `{ selectedStages, selectedDirs }` to `resolvedFilter`.
27. Stores as `isFiltered`: Calls `Boolean(selectedStages || selectedDirs)`.
28. Sets `activeDirs` to `selectedDirs ? dirs.filter((d) => selectedDirs.has(d)) : dirs`.
29. Stores as `replayOwners`: Calls `nativeReplayOwners(root, specs, new Map(activeDirs.map((dir) => [dir, ownerConfigs.get(…`.
30. Sets `isActiveSpec` to `(spec: Spec): boolean => { if (!selectedDirs) return true; const owned = ownerFrom(…`.
31. Stores as `{ needReplay, needTraces, needSim, need…`: Calls `stageNeedsFor(selectedStages)`.
32. Awaits `ensureTargetsLoaded(activeTargetLangs(ownerConfigs.values()))`.
33. Sets `valid` to `[]`.
34. Sets `models` to `[]`.
35. Sets `machines` to `new Map<string, Machine>()`.
36. Sets `simulations` to `[]`.
37. Sets `proofWork` to `new AbortController()`.
38. Sets `simulatedAll` to `undefined`.
39. Sets `lastSimulation` to `undefined`.
40. Sets `simulationSettled` to `observe && (() => { lastSimulation = performance.now(); })`.
41. Sets `staged` to `new Map<string, string>()`.
42. Sets `heldMap` to `new Map<string, Held>()`.
43. Sets `failedSpecs` to `[]`.
44. Sets `specsByName` to `new Map(specs.map((s) => [s.name, s]))`.
45. Stores as `loadDomain`: Calls `createDomainLoader(root, loaded, specsByName, staged)`.
46. Stores as `tracesDir`: Calls `path.join(root, SIMULATIONS)`.
47. **If** `fs.existsSync(tracesDir)`:
   1. Calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
48. **Runs protected scope** with failure handling:
   1. **Loops (for-await-of)** over `const { spec, model, held, error } of generating(memory, specs, root, staged)`:
      1. Sets `err` to `error`.
      2. **If** `model && !err && !canSimulate(model) && model.ts.includes("export const ")`:
         1. **Runs protected scope** with failure handling:
            1. Awaits `verifyDefinitionsLoad(memory, root, spec.name, specsByName, staged, loadDomain)`.
            **On failure** (`error (e)`):
               1. Mutates state: err = e.
      3. **If** `!model || err`:
         1. **If** `err instanceof InstallationChanged`:
            1. **Throws** `err`.
         2. Calls `failedSpecs.push(spec.name)`.
         3. Mutates state: Removes `path.join(root, "gen", `${spec.name}.ts`)` from `staged`.
         4. Calls `report({ ok: false, stage: "model", summary: `${spec.file} is not a valid model`, detai…`.
         5. **If** `needSim && isActiveSpec(spec)`:
            1. Calls `skip(`always, sometimes and replay of ${spec.file}`, "it is not a valid model")`.
         6. **[Opaque expression]** `continue;` (`pipeline.ts:L1880`).
      4. Calls `valid.push(spec)`.
      5. **If** `held`:
         1. Mutates state: Stores `spec.name` → `held` in `heldMap`.
      6. **If** `!model.kind`:
         1. Calls `models.push(model)`.
      7. Calls `report({ ok: true, stage: "model", summary: `${spec.file}: ${modelled(spec, model)}`, d…`.
      8. **If** `!needSim || !canSimulate(model) || (!isActiveSpec(spec) && !(needReplay && repl…`:
         1. **[Opaque expression]** `continue;` (`pipeline.ts:L1886`).
      9. **If** `observe && !simulations.length`:
         1. Mutates state: simulatedAll = observe("simulation").
      10. Stores as `simulated`: Calls `simulation(memory, spec, specs, model, () => loadDomain(spec.name), seed, replayOwners.…`.
      11. **If** `simulationSettled`:
         1. **[Opaque expression]** `void simulated.then(simulationSettled, simulationSettled)` (`pipeline.ts:L1896`).
         **Otherwise:**
            1. Calls `simulated.catch(() => {})`.
      12. Calls `simulations.push({ spec, model, simulated })`.
   **On failure** (`error (e)`):
      1. **Runs all concurrently and collects every Exit (infallible)**: `simulations.map((s) => s.simulated)`
      2. **Throws** `e`.
49. Calls `publishGen(root, staged, false)`.
50. **Loops (for-of)** over `const name of failedSpecs`:
   1. Calls `keepLast(root, name)`.
51. Sets `modelsMap` to `new Map(models.map((m) => [m.name, m]))`.
52. Calls `mirrorGen(root, specs, undefined, staged, modelsMap)`.
53. Awaits `emitTargetOwners(root, specs, modelsMap, undefined, heldMap)`.
54. Calls `generated?.()`.
55. Sets `within` to `(dir: string, r: Result): Result => (dir ? { ...r, summary: `${dir.slice(0, -1)}: $…`.
56. Sets `result` to `([ok, stage, summary, detail = "", where]: Reported): Result => ({ ok, stage, summa…`.
57. Sets `restates` to `"a stage above failed, and their failures would only restate it"`.
58. Sets `ledger` to `undefined`.
59. Sets `fullRun` to `false`.
60. Sets `manifestSafe` to `true`.
61. Sets `manifestExtraFiles` to `new Set<string>()`.
62. Sets `collectedCitations` to `[]`.
63. Sets `citationDirs` to `0`.
64. Sets `activeValid` to `selectedDirs ? valid.filter(isActiveSpec) : valid`.
65. Sets `activeModels` to `selectedDirs ? models.filter((m) => { const spec = specsByName.get(m.name); return …`.
66. Sets `activeSrcFiles` to `selectedDirs ? srcFiles.filter((u) => selectedDirs.has(codeDirOf(u.file, dirs))) : …`.
67. Sets `exploreWork` to `new AbortController()`.
68. Stores as `running`: Calls `simulations.map((s) => s.simulated)`.
69. **If** `simulatedAll`:
   1. Sets `end` to `simulatedAll`.
   2. **[Opaque expression]** `void Promise.allSettled(running).then(() => end(lastSimulation))` (`pipeline.ts:L1931`).
70. Sets `threw` to `false`.
71. **Runs protected scope** with failure handling:
   1. Sets `started` to `allOk && (needTypes || needProof) ? startTypesAndProof( root, memory, config, activ…`.
   2. **If** `started`:
      1. **Loops (for-of)** over `const p of [...started.typechecks, started.proving]`:
         1. Calls `running.push(p.catch(() => {}))`.
   3. Awaits `settleSimulationsAndReplay({ root, frozen, activeDirs, ownerConfigs, simulations, repla…`.
   4. **If** `!allOk`:
      1. Sets `hasActiveVerify` to `Boolean(selectedStages?.has("verify")) || activeDirs.some((dir) => ownerConfigs.get…`.
      2. Stores as `skippedNames`: Calls `namedStages([[needTypes, "types"], [needProof, "proof"], [needVerify && hasActiveVerify…`.
      3. **If** `skippedNames.length`:
         1. Calls `skip(joinStages(skippedNames), restates)`.
      **Otherwise:**
         1. **If** `needTypes`:
            1. **If** `!started?.anyTypes`:
               1. Calls `skip("types", "disabled by vibestack config")`.
               **Otherwise:**
                  1. **If** `!await reportTypecheckResults(root, activeDirs, ownerConfigs, started.typecheck…`:
                     1. Mutates state: manifestSafe = false.
         2. Sets `domainsLoaded` to `undefined`.
         3. **If** `needTraces && allOk`:
            1. Mutates state: domainsLoaded = loadConformanceDomains(root, activeDirs, scripts, ownerConf….
            2. Calls `running.push(domainsLoaded.catch(() => {}))`.
         4. **If** `needProof && started`:
            1. Sets `proofs` to `started.proving`.
            2. Calls `proofs.results.forEach(report)`.
            3. Mutates state: ledger = proofs.ledger.
         5. **If** `needVerify && allOk && !await runOwnerVerifyStages(root, activeDirs, ownerConfi…`:
            1. Mutates state: manifestSafe = false.
         6. **If** `needTests || needTraces || needExplore`:
            1. **If** `!allOk`:
               1. Calls `skip(joinStages(namedStages([[needTests, "tests"], [needTraces, "traces"], [needExplore…`.
               **Otherwise:**
                  1. Sets `exploreScheduler` to `needExplore ? createExploreScheduler(root, activeDirs, ownerConfigs, memory, mode, …`.
                  2. Sets `testsPromise` to `needTests ? runOwnerTestsStages({ root, config, dirs: activeDirs, ownerConfigs, spe…`.
                  3. Calls `running.push(testsPromise.catch(() => {}))`.
                  4. Sets `tracesPromise` to `needTraces ? runTracesStage({ root, dirs: activeDirs, scripts, ownerConfigs, machin…`.
                  5. Calls `running.push(tracesPromise.catch(() => {}))`.
                  6. **If** `!await testsPromise`:
                     1. Mutates state: manifestSafe = false.
                  7. Stores as `explorePromise`: Calls `exploreScheduler?.finish()`.
                  8. **If** `!await tracesPromise`:
                     1. Mutates state: manifestSafe = false.
                  9. **If** `needExplore && !await finishExploreStage(activeDirs, explorePromise, exploreSch…`:
                     1. Mutates state: manifestSafe = false.
                  10. **If** `!isFiltered`:
                     1. Mutates state: fullRun = !skipTests.
                     2. **If** `fullRun && (memory.wrote || memory.fresh)`:
                        1. Calls `collectGarbage(memory)`.
   **On failure** (`error (error)`):
      1. Mutates state: threw = true.
      2. **Throws** `error`.
   **Always afterwards (finally):**
      1. **If** `threw`:
         1. Calls `proofWork.abort()`.
      2. Calls `exploreWork.abort()`.
      3. **Runs all concurrently and collects every Exit (infallible)**: `running`
      4. **If** `!fullRun && !isFiltered && memory.wrote`:
         1. Calls `collectGarbage(memory, true)`.
72. Calls `confirmReported()`.
73. Calls `certifyInstallation()`.
74. Sets `prototypeDirs` to `!selectedStages || selectedStages.has("prototype") ? discoverCodeDirs(root) : undef…`.
75. Stores as `bindings`: Calls `checkPrototype(root, prototypeDirs, specs, report)`.
76. **If** `needReview`:
   1. Calls `reconcileReviewStage({ root, specs, valid: activeValid, srcFiles: activeSrcFiles, dirs:…`.
77. **If** `selectedStages`:
   1. Stores as `omitted`: Calls `CHECK_STAGES.filter((s) => s !== "model" && !selectedStages.has(s))`.
   2. **If** `omitted.length`:
      1. Calls `skip(omitted.join(", "), "filtered by --only")`.
78. Returns `allOk && fullRun && manifestSafe && !isFiltered ? buildCheckManifestMeta(root, dirs, scri…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L1780-L2047`, status: explained)</summary>

- Raw return type: `Promise<CheckManifestMeta | undefined>`
- Source span: `packages/vibestack/src/pipeline.ts:1780-2047` (offsets `90882..104469`, hash `0088fbeff184`)

</details>

### `loadConformanceDomains` (function)

- **Inputs:** `root: string`, `dirs: string[]`, `scripts: Map<string, Record<string, string>>`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `machines: Map<string, Machine>`, `loadDomain: (name: string) => Promise<Machine["domain"]>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `domainsNeeded` to `new Set<string>()`.
2. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `dirTraces`: Calls `path.join(root, dir, TRACES)`.
   2. **If** `fs.existsSync(dirTraces)`:
      1. **Loops (for-of)** over `const file of fs.readdirSync(dirTraces)`:
         1. **If** `file.endsWith(".jsonl")`:
            1. Calls `domainsNeeded.add(file.split(".")[0])`.
   3. **Loops (for-of)** over `const entryItem of resolveExternalDrivers(ownerConfigs.get(dir)?.dri…`:
      1. Calls `domainsNeeded.add(entryItem.specName)`.
3. **If** `!domainsNeeded.size`:
   1. Returns `void`.
4. Awaits `allDone([...domainsNeeded].map(async (name) => { const machine = machines.get(name); if…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2049-L2072`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:2049-2072` (offsets `104471..105424`, hash `ff3cd1120c44`)

</details>

### `buildCheckManifestMeta` (function)

- **Inputs:** `root: string`, `dirs: string[]`, `scripts: Map<string, Record<string, string>>`, `ownerConfigs: ReadonlyMap<string, ResolvedOwnerConfig>`, `config: ReturnType<typeof loadConfig>`, `manifestExtraFiles: Set<string>`, `prototypeDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `CheckManifestMeta | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `ext`: Calls `resolveExternalDrivers(ownerConfigs.get(dir)?.drivers, scripts.get(dir))`.
   2. **If** `ext.some((d) => !d.config || !d.config.cache)`:
      1. Returns `undefined`.
2. Stores as `realRoot`: Calls `fs.realpathSync(root)`.
3. Stores as `workspaceDepDirs`: Calls `prototypeDirs.filter((dir) => !dirs.includes(dir)).map((dir) => path.resolve(realRoot, …`.
4. **Loops (for-of)** over `const dir of dirs`:
   1. Calls `workspacePackages(path.join(root, dir), (directory) => { if (fs.realpathSync(directory)…`.
5. Stores as `includeExplore`: Calls `dirs.some((dir) => ownerConfigs.get(dir)!.stages.explore !== "skip")`.
6. Sets `other` to `includeExplore ? otherToolBuild() : undefined`.
7. **If** `other`:
   1. **Loops (for-of)** over `const file of other.scripts`:
      1. Calls `manifestExtraFiles.add(file)`.
8. Returns `{ dirs, specConfig: config.spec, workspaceDepDirs, extraObservedFiles: [...manifestExtraF…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2074-L2098`, status: explained)</summary>

- Raw return type: `CheckManifestMeta | undefined`
- Source span: `packages/vibestack/src/pipeline.ts:2074-2098` (offsets `105426..106649`, hash `6eba09b6a546`)

</details>

### `reconcileReviewStage` (function)

- **Inputs:** `ctx: { root: string; specs: Spec[]; valid: Spec[]; s…`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `{ root, specs, valid, srcFiles, dirs, l…` to `ctx`.
2. Sets `{ allOk }` to `ctx`.
3. Stores as `reviewed`: Calls `observe?.("review")`.
4. Sets `locks` to `new Map(specs.map((spec) => [spec.file, lock.specs[spec.file] ?? {}]))`.
5. Stores as `citedAt`: Calls `citationLookup(root, citationDirs === dirs.length ? collectedCitations : undefined, ctx…`.
6. Stores as `todos`: Calls `valid.filter((spec) => !isStd(spec.file)).map((spec) => ({ spec, todo: pending(root, sp…`.
7. Stores as `contractsToDo`: Calls `pendingContracts(root, srcFiles, lock)`.
8. Stores as `removedSpecs`: Calls `pendingSpecs(root, specs, lock)`.
9. Sets `review` to `(ok: boolean, summary: string, detail = "", where?: string, rules: Result["rules"] …`.
10. Sets `recorded` to `(detail: string) => (accept === "reviews" ? "" : detail)`.
11. Sets `moves` to `todos.some(({ todo }) => todo.length) || contractsToDo.length > 0 || removedSpecs.l…`.
12. Stores as `{ checkCmd, acceptCmd }`: Calls `nextStepLabelsFor(root, loadConfig(root))`.
13. **If** `guardSnap && (accept || moves)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `sourcesChanged(root, guardSnap, srcFiles)`:
         1. Calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, ` Run \`${checkCmd}\` again o…`.
      **On failure** (`error (e)`):
         1. Calls `review(false, `${SOURCES_CHANGED}; nothing was recorded`, indent((e as Error).message))`.
14. Stores as `formal`: Calls `todos.every(({ todo }) => !todo.some((t) => t.status === "story has no rules" || t.stat…`.
15. Sets `record` to `records && allOk && formal`.
16. Sets `recordExceptions` to `accept === "unproved" && allOk`.
17. **If** `record`:
   1. Stores as `nextLock`: Calls `reviewedLock(root, specs, srcFiles, { ...lock, unproved: ledger ?? lock.unproved })`.
   2. **If** `changesLedger(root, nextLock)`:
      1. Calls `writeReviewLock(root, nextLock)`.
      2. Mutates state: Stores `ledgerFile(root)` → `fs.readFileSync(ledgerFile(root), "utf8")` in `wrote`.
18. **If** `ledger && (record || recordExceptions)`:
   1. **If** `recordExceptions && !record`:
      1. Calls `writeLedger(root, ledger, lock)`.
   2. Sets `entries` to `(l: Record<string, Accepted | undefined>) => Object.entries(l).flatMap(([unit, a]) …`.
   3. Sets `[before, after]` to `[entries(lock.unproved), entries(ledger)]`.
   4. Stores as `added`: Calls `after.filter((x) => !before.includes(x))`.
   5. Stores as `removed`: Calls `before.filter((x) => !after.includes(x))`.
   6. Sets `line` to `(sign: string) => (x: string) => ` ${sign} ${x.replace(/ \[[^\]]*\]$/, "")}``.
   7. **If** `recordExceptions || removed.length`:
      1. Calls `report({ ok: true, stage: "proof", summary: `${path.relative(root, ledgerFile(root))}: …`.
19. Stores as `ledgerPath`: Calls `path.relative(root, ledgerFile(root))`.
20. Sets `why` to `ctx.partial ? `a partial check cannot record reviews. Run the full \`${checkCmd}\``…`.
21. **If** `ledger && !record && accept !== "unproved"`:
   1. **Loops (for-of)** over `const [unit, was] of Object.entries(lock.unproved)`:
      1. Sets `stillUnproved` to `new Set(ledger[unit]?.unproved)`.
      2. Stores as `obsolete`: Calls `was.unproved.filter((x) => !stillUnproved.has(x))`.
      3. **If** `obsolete.length`:
         1. Calls `review(false, `${ledgerPath}: ${obsolete.length} obsolete simulated-only proof exceptio…`.
22. Sets `items` to `(todo: Pending[], heading: string, show = showPending) => { const shown = moved(tod…`.
23. **Loops (for-of)** over `const { spec, todo } of todos`:
   1. **If** `record && todo.length`:
      1. Calls `review(true, `${spec.file}: recorded as reconciled: ${todo.map(pendingKey).join("; ")}`…`.
      **Otherwise:**
         1. Calls `review(!todo.length, todo.length ? `${spec.file}: ${todo.length} item(s) to reconcile, …`.
24. Sets `removedList` to `(show: (p: Pending) => string) => removedSpecs.map((p) => " " + show(p)).join("\n")`.
25. **If** `removedSpecs.length`:
   1. Calls `review(record, record ? "removed specs recorded as reconciled" : `${removedSpecs.length…`.
26. Stores as `proved`: Calls `srcFiles.filter((u) => u.ts || u.python).map((u) => u.file)`.
27. **Loops (for-of)** over `const dir of new Set([...dirs, ...contractsToDo.map((t) => cod…`:
   1. Sets `src` to ``${dir}src/``.
   2. Stores as `todo`: Calls `contractsToDo.filter((t) => codeDirOf(t.where, dirs) === dir)`.
   3. Sets `all` to `proved.filter((file) => codeDirOf(file, dirs) === dir).length`.
   4. **If** `record && todo.length`:
      1. Calls `review(true, `${src}: recorded as reconciled: ${todo.map((t) => t.where).join("; ")}`, …`.
      **Otherwise:**
         1. **If** `todo.length`:
            1. Calls `review(false, `${src}: ${todo.length} contract(s) to reconcile, ${why}`, items(todo, "T…`.
            **Otherwise:**
               1. **If** `all`:
                  1. Calls `review(true, `${src}: the ${proved.some((file) => file.endsWith(".py") && codeDirOf(fil…`.
28. Sets `drift` to `frozen && recordable && allOk && formal ? ledgerDrift(root, reviewedLock(root, spec…`.
29. **If** `drift !== undefined`:
   1. Calls `review(false, `${ledgerPath}: a check would rewrite it, ${why}`, indent(drift), ledgerP…`.
30. Calls `reviewed?.()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2100-L2202`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/pipeline.ts:2100-2202` (offsets `106651..113716`, hash `1e4837445b48`)

</details>

### `init` (exported function)

- **Author intent (jsdoc):** Set up a project, preserving its content outside the marked Vibestack instructions.
- **Inputs:** `root: string`, `optionsOrWarn?: InitOptions | ((message: string) => void)`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `options` to `typeof optionsOrWarn === "function" ? { warn: optionsOrWarn } : (optionsOrWarn ?? {…`.
2. Returns result of: Calls `initProject(root, options)`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2207-L2210`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/pipeline.ts:2207-2210` (offsets `113899..114161`, hash `f02d5fa7fa25`)

</details>

### `newSpec` (exported function)

- **Author intent (jsdoc):** Write a directory's index without replacing an existing specification.
- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `createNewSpec(root, name, { badSpecName, specFiles, specName })`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2216-L2218`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/pipeline.ts:2216-2218` (offsets `114332..114466`, hash `38a6455b6764`)

</details>

### `heard` (function)

- **Author intent (jsdoc):** A line of `spec check --json` from the project at `root`: a result as it is reported, the whole answer last, or neither.
- **Inputs:** `root: string`, `line: string`
- **Contract (declared/inferred):** Returns `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`

**Execution sequence:**
1. Sets `said` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: said = JSON.parse(line).
   **On failure** (`any exception`):
      1. Returns `{ kind: "other" }`.
3. **If** `!said || typeof said !== "object"`:
   1. Returns `{ kind: "other" }`.
4. **If** `"stage" in said && typeof said.stage === "string" && "ok" in said && typeof sai…`:
   1. Returns `{ kind: "result", result: { stage: said.stage, ok: said.ok, summary: said.summary, detail…`.
5. **If** `"next" in said && typeof said.next === "string" && "wrote" in said && said.wrot…`:
   1. Stores as `wrote`: Calls `Object.entries(said.wrote).filter((entry): entry is [string, string] => typeof entry[1]…`.
   2. Returns `{ kind: "answer", next: said.next, wrote: new Map(wrote.map(([file, text]) => [path.join(…`.
6. Returns `{ kind: "other" }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2226-L2238`, status: explained)</summary>

- Raw return type: `{ kind: "result"; result: Parameters<typeof show>[0]; } | { kind: "answer"; next: string; wrote: Map<string, string>; } | { kind: "other"; }`
- Source span: `packages/vibestack/src/pipeline.ts:2226-2238` (offsets `114945..116036`, hash `590a841bdb54`)

</details>

### `checkApart` (function)

- **Author intent (jsdoc):** `spec check --json` in a process of its own, its results shown as `spec check` shows them; `started` hears of the process, to stop it.
- **Inputs:** `root: string`, `started: (child: ChildProcess) => void`
- **Contract (declared/inferred):** Returns `Promise<CheckRound>`

**Execution sequence:**
1. Stores as `child`: Calls `startAttached(process.execPath, [path.join(import.meta.dirname, `spec${path.extname(imp…`.
2. Runs child.stderr! then applies process.stderr → { end: false }.
3. Calls `started(child)`.
4. Sets `answer` to `undefined`.
5. Calls `createInterface({ input: child.stdout! }).on("line", (line) => { const said = heard(roo…`.
6. Returns `new Promise((settle) => { child.once("error", (error) => { console.error(`the check could…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2241-L2256`, status: explained)</summary>

- Raw return type: `Promise<CheckRound>`
- Source span: `packages/vibestack/src/pipeline.ts:2241-2256` (offsets `116180..117232`, hash `39b999cfa94d`)

</details>

### `watch` (function)

- **Author intent (jsdoc):** Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `running` to `false`.
2. Sets `timer` to `undefined`.
3. Sets `checking` to `undefined`.
4. Stores as `specRoot`: Calls `path.join(root, "spec")`.
5. Stores as `ledger`: Calls `ledgerFile(root)`.
6. Sets `checkPid` to `undefined`.
7. Sets `pending` to `new Set<string | undefined>([undefined])`.
8. Sets `known` to `new Map<string, string | undefined>()`.
9. Sets `text` to `(file: string) => { try { return fs.readFileSync(file, "utf8"); } catch { return un…`.
10. Sets `ownTemporary` to `(file: string) => /\.tmp$/.test(file) && !fs.existsSync(file) && [...known.keys()].…`.
11. Sets `changedText` to `(file: string) => !ownTemporary(file) && (!known.has(file) || known.get(file) !== t…`.
12. Sets `specFiles` to `() => { try { return fs.readdirSync(specRoot, { recursive: true, encoding: "utf8" }…`.
13. Sets `inSpec` to `(file: string) => { const rel = path.relative(specRoot, file); return !path.isAbsol…`.
14. Sets `respecified` to `() => [...pending].some((file) => file !== undefined && inSpec(file) && changedText…`.
15. Sets `matters` to `() => [...pending].some((file) => file === undefined || changedText(file))`.
16. Sets `seconds` to `(since: number) => ((Date.now() - since) / 1000).toFixed(1)`.
17. Sets `once` to `async () => { running = true; while (matters()) { const started = Date.now(); conso…`.
18. Sets `settle` to `() => { reconcile(); if (!running) void once(); else if (checking && respecified())…`.
19. Sets `quietPolls` to `0`.
20. Sets `soon` to `() => { quietPolls = 0; clearTimeout(timer); timer = setTimeout(settle, 200); }`.
21. **[Opaque expression]** `type WatchMode = "container" | "directory" | "tree";` (`pipeline.ts:L2355`).
22. Sets `watched` to `new Map<string, { watcher: fs.FSWatcher; ino: number; mode: WatchMode }>()`.
23. Sets `inode` to `(dir: string) => { try { return fs.statSync(path.join(root, dir)).ino; } catch { re…`.
24. Sets `read` to `(dir: string) => { try { return fs.readdirSync(path.join(root, dir || "."), { withF…`.
25. Sets `containers` to `["apps", "packages"]`.
26. Sets `containerWatches` to `new Map<string, WatchMode>(containers.map((dir) => [dir, "container"]))`.
27. Sets `directWatches` to `new Map<string, WatchMode>([[".", "directory"], ...containerWatches])`.
28. Sets `dependencyWatches` to `new Map<string, WatchMode>()`.
29. Sets `scanned` to `new Map<string, WatchMode>()`.
30. Sets `attach` to `(dirs: ReadonlyMap<string, WatchMode>) => { scanned = new Map(dirs); for (const dir…`.
31. **[Opaque expression]** `type Scan = { files: Map<string, string>; packages: Map<string, string> };` (`pipeline.ts:L2385`).
32. Sets `seen` to `{ files: new Map(), packages: new Map() }`.
33. Sets `stamp` to `(file: string) => { try { return formatStamp(fs.lstatSync(file, { bigint: true }));…`.
34. Sets `scan` to `(): Scan => { const now: Scan = { files: new Map(), packages: new Map() }; const wa…`.
35. Sets `reconcile` to `() => { const now = scan(); let moved = false; for (const [before, after, file] of …`.
36. Sets `poll` to `() => { const began = process.cpuUsage(); if (reconcile()) soon(); else quietPolls …`.
37. Stores as `realRoot`: Calls `(() => { try { return fs.realpathSync(root); } catch { return path.resolve(root); } })()`.
38. Sets `refreshWatches` to `() => { const reached = new Map<string, WatchMode>(); try { const cfg = loadConfig(…`.
39. Calls `poll()`.
40. Awaits `once()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2268-L2481`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:2268-2481` (offsets `118202..129128`, hash `ba2f87f23801`)

</details>

### `generateFiles` (function)

- **Inputs:** `root: string`, `output: string`, `ownerName?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }>`

**Execution sequence:**
1. Stores as `generated`: Awaits `withStableInstallation(async () => { const specs = readSpecs(root, undefined, ownerName…`.
2. **If** `generated.error`:
   1. **Throws** `generated.error`.
3. Returns `{ specs: generated.specs, models: generated.models, held: generated.heldMap, written: pub…`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2483-L2504`, status: explained)</summary>

- Raw return type: `Promise<{ specs: Spec[]; models: Map<string, Model>; held: Map<string, Held>; written: string[]; quintId: string | undefined; }>`
- Source span: `packages/vibestack/src/pipeline.ts:2483-2504` (offsets `129130..130491`, hash `1404c24a0910`)

</details>

### `regenerate` (exported function)

- **Author intent (jsdoc):** gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Stores as `release`: Calls `lockProject(root)`. *(callee intent: Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.)*
2. **Ensures cleanup afterwards** around:
   1. Stores as `startedAtMs`: Calls `Date.now()`.
   2. Stores as `manifestPath`: Calls `path.join(cacheDirectory(root), "gen-manifest.json")`.
   3. Sets `before` to `!isUnsure() ? genManifestInputs(root) : undefined`.
   4. **If** `before && before.maxCtimeMs < performance.timeOrigin`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `saved`: Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
         2. **If** `saved.version === GEN_MANIFEST_VERSION && saved.key === before.key && Array.isA…`:
            1. Stores as `actual`: Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…`.
            2. **If** `sameManifestOutputs(saved.outputs, actual)`:
               1. Returns `[]`.
         **On failure** (`any exception`): handles via `undefined`.
   5. Stores as `{ specs, models, held, written, quintId…`: Awaits `generateFiles(root)`.
   6. Sets `changed` to `[ ...written, ...mirrorGen(root, specs, undefined, undefined, models), ...await emi…`.
   7. **If** `before && quintId && !isUnsure()`:
      1. Calls `writeGenManifest(root, before.key, startedAtMs)`.
   8. Returns `changed`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2507-L2533`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/pipeline.ts:2507-2533` (offsets `130615..131953`, hash `a3ee907891a3`)

</details>

### `generateOwner` (function)

- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(root).spec.dir`.
2. Sets `ownerDir` to `badSpecName(name) ? undefined : owner(root, `${specDir}/${name}/`)`.
3. **If** `!ownerDir`:
   1. **Throws** `new Error(`${name}: no package owns ${specDir}/${name}/`)`.
4. Stores as `release`: Calls `lockProject(root)`. *(callee intent: Take the project's lock for one check, accept or gen at a time; returns what releases it. A lock left by a process that has ended is taken over.)*
5. **Ensures cleanup afterwards** around:
   1. Stores as `scratch`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-owner-gen-"))`.
   2. **Ensures cleanup afterwards** around:
      1. Stores as `{ specs, models, held }`: Awaits `generateFiles(root, scratch, name)`.
      2. Calls `mirrorGen(root, specs, { scratch, ownerDir: `${ownerDir}/` }, undefined, models)`.
      3. Awaits `emitTargetOwners(root, specs, models, { ownerDir: `${ownerDir}/` }, held)`.
      **Always afterwards (finally):**
         1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2535-L2552`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:2535-2552` (offsets `131955..132738`, hash `1a57b88db048`)

</details>

### `parseCheckArgs` (exported function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `ParsedCheckArgs`

**Execution sequence:**
1. Sets `dir` to `undefined`.
2. Sets `json` to `false`.
3. Sets `nightly` to `false`.
4. Sets `frozen` to `false`.
5. Sets `timings` to `false`.
6. Sets `skipTests` to `false`.
7. Sets `only` to `[]`.
8. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--json"`:
      1. Mutates state: json = true.
      **Otherwise:**
         1. **If** `arg === "--nightly"`:
            1. Mutates state: nightly = true.
            **Otherwise:**
               1. **If** `arg === "--frozen"`:
                  1. Mutates state: frozen = true.
                  **Otherwise:**
                     1. **If** `arg === "--timings"`:
                        1. Mutates state: timings = true.
                        **Otherwise:**
                           1. **If** `arg === "--skip-tests"`:
                              1. Mutates state: skipTests = true.
                              **Otherwise:**
                                 1. **If** `arg === "--only" || arg.startsWith("--only=")`:
                                    1. Sets `raw` to `arg === "--only" ? args[++i] : arg.slice("--only=".length)`.
                                    2. **If** `!raw || (arg === "--only" && raw.startsWith("-"))`:
                                       1. **Throws** `new CliUsageError("check: --only requires a comma-separated list of stage or ow…`.
                                    3. Stores as `tokens`: Calls `raw.split(",").map((part) => part.trim())`.
                                    4. **If** `tokens.some((t) => !t)`:
                                       1. **Throws** `new CliUsageError(`check: --only contains an empty target in "${raw}"`)`.
                                    5. Calls `only.push(...tokens)`.
                                    **Otherwise:**
                                       1. **If** `!arg.startsWith("-") && !dir`:
                                          1. Mutates state: dir = arg.
                                          **Otherwise:**
                                             1. **Throws** `new CliUsageError(`check: unexpected argument ${arg}`)`.
9. Returns `{ dir, json, nightly, frozen, timings, skipTests, only }`.

<details>
<summary>Details & Provenance (`pipeline.ts:L2564-L2596`, status: explained)</summary>

- Raw return type: `ParsedCheckArgs`
- Source span: `packages/vibestack/src/pipeline.ts:2564-2596` (offsets `132982..134302`, hash `c152e80fd6cb`)

</details>

### `main` (exported function)

- **Author intent (jsdoc):** The `spec` command, on `process.argv`.
- **Inputs:** `argv: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `root`: Calls `process.cwd()`.
2. Sets `[command, ...args]` to `argv`.
3. **If** `command && !["tasks", "create", "stories", "tokens", "emulate", "qa"].includes(…`:
   1. Stores as `sep`: Calls `args.indexOf("--")`.
   2. **If** `sep >= 0`:
      1. Calls `args.splice(sep, 1)`.
4. Sets `skipGenOnPack` to `args[1] === "--skip-gen-on-pack"`.
5. Stores as `installTasks`: Calls `args.slice(skipGenOnPack ? 2 : 1)`.
6. Sets `installing` to `command === "gen" && args[0] === "--install" && installTasks.every((task) => /^(?:[…`.
7. Sets `fits` to `(given: string[], allowed: string[][]) => allowed.some((a) => a.length === given.le…`.
8. Sets `takes` to `(...allowed: string[][]) => fits(args, allowed)`.
9. Sets `streamed` to `[]`.
10. **Runs protected scope** with failure handling:
   1. **If** `Number(process.versions.node.split(".")[0]) < NODE`:
      1. **Throws** `new Error(`spec needs Node ${NODE} or later; this is Node ${process.versions.no…`.
   2. **If** `installing`:
      1. Sets `hosted` to `process.env.GITHUB_ACTIONS === "true"`.
      2. Sets `job` to `hosted ? process.env.GITHUB_JOB : undefined`.
      3. Sets `fixture` to `job === "vibestack-fixture-selftests"`.
      4. Sets `preparing` to `process.env.npm_lifecycle_event === "prepare"`.
      5. Sets `skipPrepare` to `preparing && hosted && process.env.VIBESTACK_SKIP_PREPARE === "1"`.
      6. Sets `precomputeInstall` to `preparing && job === "vibestack-precompute-simulations" && process.env.npm_command …`.
      7. Sets `prerequisites` to `precomputeInstall || skipPrepare ? [] : installTasks.filter((task) => !fixture || t…`.
      8. **If** `prerequisites.length`:
         1. Stores as `code`: Awaits `runTasks(root, prerequisites)`.
         2. **If** `code !== 0`:
            1. Mutates state: process.exitCode = code ?? 1.
            2. Returns `void`.
      9. Sets `packingTools` to `preparing && skipGenOnPack && process.env.npm_command === "pack"`.
      10. Sets `nightlyCheck` to `preparing && hosted && process.env.npm_command === "install" && process.env.GITHUB_…`.
      11. **If** `fixture || precomputeInstall || skipPrepare || packingTools || nightlyCheck`:
         1. Returns `void`.
      12. Sets `genTarget` to `!fs.existsSync(path.join(root, "spec")) && fs.existsSync(path.join(root, "template"…`.
      13. Mutates state: [command, ...args] = hosted ? ["tasks", "//#gen"] : ["gen", "--if-valid", ...gen….
   3. **If** `command === "gen" && args[0] === "--owner" && (args.length === 2 || args.length…`:
      1. Awaits `generateOwner(args[2] === undefined ? root : projectRoot(args[2]), args[1])`.
      2. Returns `void`.
   4. Sets `options` to `{ gen: ["--if-valid"], accept: ["unproved", "--timings"], watch: [], link: [], doct…`.
   5. **If** `Object.hasOwn(options, command)`:
      1. Stores as `directories`: Calls `args.filter((arg) => !options[command].includes(arg))`.
      2. **If** `directories.length === 1 && !directories[0].startsWith("-")`:
         1. Mutates state: root = projectRoot(directories[0]).
         2. Calls `args.splice(args.indexOf(directories[0]), 1)`.
   6. **If** `(command === "--help" || command === "-h") && takes([])`:
      1. Calls `console.log(USAGE)`.
      **Otherwise:**
         1. **If** `command === "tasks"`:
            1. Stores as `code`: Awaits `runTasks(root, args)`.
            2. **If** `installing && code`:
               1. Calls `console.log("note: gen/ was not generated; `pnpm check` says why")`.
               **Otherwise:**
                  1. Mutates state: process.exitCode = code ?? 1.
            **Otherwise:**
               1. **If** `command === "gen" && takes([], ["--if-valid"])`:
                  1. **Runs protected scope** with failure handling:
                     1. Awaits `regenerate(root)`. *(callee intent: gen/ written from the spec under the project's lock, the root's and each owner's: the files it changed or removed.)*
                     **On failure** (`error (e)`):
                        1. **If** `!args.length`:
                           1. **Throws** `e`.
                        2. Calls `console.log(`note: gen/ was not generated (${(e as Error).message.split("\n")[0]}); \`p…`.
                  **Otherwise:**
                     1. **If** `command === "accept" && takes([], ["--timings"]) && !loadConfig(root).signOff`:
                        1. Stores as `{ checkCmd, acceptCmd }`: Calls `nextStepLabelsFor(root, loadConfig(root))`.
                        2. Calls `console.log(`sign-off is off for this project: \`${checkCmd}\` records the review once …`.
                        **Otherwise:**
                           1. **If** `command === "check" || (command === "accept" && takes([], ["unproved"], ["--tim…`:
                              1. Sets `parsedCheck` to `command === "check" ? parseCheckArgs(args) : undefined`.
                              2. Sets `targetRoot` to `parsedCheck?.dir ? projectRoot(parsedCheck.dir) : root`.
                              3. Sets `json` to `parsedCheck ? parsedCheck.json : false`.
                              4. Sets `timings` to `parsedCheck ? parsedCheck.timings : args.includes("--timings")`.
                              5. Sets `accept` to `parsedCheck ? (parsedCheck.frozen && "frozen") : (args.includes("unproved") ? "unpr…`.
                              6. Sets `checkMode` to `parsedCheck?.nightly ? "nightly" : "normal"`.
                              7. Sets `checkOpts` to `parsedCheck && (parsedCheck.only.length || parsedCheck.skipTests) ? { ...(parsedChe…`.
                              8. Sets `finishTimings` to `timings ? startPhaseTimings() : undefined`.
                              9. **Ensures cleanup afterwards** around:
                                 1. Stores as `{ ok, results, next: action, wrote }`: Awaits `check( targetRoot, accept, (r) => { if (json) streamed.push(r); console.log(json ? JSON…`.
                                 2. Sets `next` to `parsedCheck?.dir && action !== "all green" && targetRoot !== process.cwd() ? `${act…`.
                                 3. Calls `console.log(json ? JSON.stringify({ ok, results, next, wrote: Object.fromEntries([...wr…`.
                                 4. **If** `finishTimings`:
                                    1. Stores as `summary`: Calls `finishTimings()`.
                                    2. Mutates state: finishTimings = undefined.
                                    3. **If** `summary`:
                                       1. Calls `(json ? console.error : console.log)(summary)`.
                                 5. Mutates state: process.exitCode = ok ? 0 : 1.
                                 **Always afterwards (finally):**
                                    1. Calls `finishTimings?.()`.
                              **Otherwise:**
                                 1. **If** `command === "init"`:
                                    1. Stores as `{ dir, options: initOpts }`: Calls `parseInitArgs(args)`.
                                    2. Sets `targetRoot` to `dir ? projectRoot(dir) : root`.
                                    3. Stores as `done`: Calls `initProject(targetRoot, initOpts)`.
                                    4. Calls `console.log(done.length ? `added: ${done.join(", ")}` : "nothing to add: everything is …`.
                                    **Otherwise:**
                                       1. **If** `command === "link" && takes([])`:
                                          1. Sets `noted` to `false`.
                                          2. Stores as `linked`: Calls `linkAgents(root, (message) => { noted = true; console.warn(`note: ${message}`); })`.
                                          3. Calls `console.log(linked.length ? `linked: ${linked.join(", ")}` : noted ? "no links changed:…`.
                                          **Otherwise:**
                                             1. **If** `command === "upgrade"`:
                                                1. Stores as `upgradeOpts`: Calls `parseUpgradeArgs(args)`.
                                                2. Stores as `summary`: Awaits `upgradeProject(root, upgradeOpts)`.
                                                3. **If** `!summary.handedOff`:
                                                   1. Calls `console.log(formatUpgradeResult(summary))`.
                                                4. **If** `summary.doctor && !summary.doctor.ok`:
                                                   1. Mutates state: process.exitCode = 1.
                                                **Otherwise:**
                                                   1. **If** `command === "doctor" && args.every((arg) => arg === "--install-dafny" || arg ==…`:
                                                      1. Stores as `report`: Awaits `doctor(root, { install: args.includes("--install") ? "all" : args.includes("--install-d…`.
                                                      2. Calls `console.log(args.includes("--json") ? JSON.stringify(report) : formatDoctorReport(repor…`.
                                                      3. Mutates state: process.exitCode = report.ok ? 0 : 1.
                                                      **Otherwise:**
                                                         1. **If** `command === "cache" && args[0] === "why" && args.slice(1).every((arg) => arg ==…`:
                                                            1. Stores as `explained`: Calls `explainMisses(root)`.
                                                            2. Calls `console.log(args.includes("--json") ? JSON.stringify(explained) : showMisses(explained))`.
                                                            **Otherwise:**
                                                               1. **If** `command === "conformance" && args.every((arg) => arg === "--nightly" || !arg.st…`:
                                                                  1. Stores as `nightly`: Calls `args.includes("--nightly")`.
                                                                  2. Stores as `[moduleName, extra]`: Calls `args.filter((arg) => arg !== "--nightly")`.
                                                                  3. **If** `extra !== undefined`:
                                                                     1. **Throws** `new CliUsageError("conformance: expected at most one module")`.
                                                                  4. Stores as `ok`: Awaits `runConformanceCommand(root, moduleName, nightly ? "nightly" : "normal", lockProject)`.
                                                                  5. Mutates state: process.exitCode = ok ? 0 : 1.
                                                                  **Otherwise:**
                                                                     1. **If** `command === "explore" && takes([], ["--nightly"])`:
                                                                        1. Stores as `ok`: Awaits `runExploreCommand(root, args.includes("--nightly") ? "nightly" : "normal", lockProject)`.
                                                                        2. Mutates state: process.exitCode = ok ? 0 : 1.
                                                                        **Otherwise:**
                                                                           1. **If** `command === "worktrees"`:
                                                                              1. Mutates state: process.exitCode = await worktreesCommand(root, args).
                                                                              **Otherwise:**
                                                                                 1. **If** `command === "clean"`:
                                                                                    1. Mutates state: process.exitCode = await cleanCommand(root, args).
                                                                                    **Otherwise:**
                                                                                       1. **If** `command === "ci"`:
                                                                                          1. Mutates state: process.exitCode = await runCiCommand(root, args, prepareSimulationReceipts, p….
                                                                                          **Otherwise:**
                                                                                             1. **If** `command === "create"`:
                                                                                                1. Calls `launchCreate(root, args)`.
                                                                                                **Otherwise:**
                                                                                                   1. **If** `command === "watch" && takes([])`:
                                                                                                      1. Awaits `watch(root)`. *(callee intent: Generate, then check, and again whenever a file changes in the root or an owner, outside its gen/ and the directories no stage reads (util.ts, `UNREAD`): a missed change would leave a stale pass on screen. Generation runs in this process, which stays warm, and changes only the files whose text changed, so an application's dev server reloads those modules alone; a spec that is not valid changes nothing, and the application keeps its last good modules. The check runs after it in a process of its own: a change to the spec stops it and starts again from generation; any other change waits for it, and one it made itself starts nothing. What is unchanged comes from the cache, as in any check. A change is what a scan of the watched files finds different from the scan before: a watcher's report only makes the next scan come sooner, so a report the system drops, as a busy machine's does, delays a run by one scan and never loses it.)*
                                                                                                      **Otherwise:**
                                                                                                         1. **If** `command === "studio" && fits(args.filter((arg) => arg !== "--open"), [[], ["*"]…`:
                                                                                                            1. Calls `launchStudio(root, args)`.
                                                                                                            **Otherwise:**
                                                                                                               1. **If** `command === "stories" || command === "tokens"`:
                                                                                                                  1. Calls `process.argv.splice(2, 1)`.
                                                                                                                  2. **[Opaque expression]** `command === "stories" ? import("./stories/cli.ts") : import("./design/cli.ts")` (`pipeline.ts:L2755`).
                                                                                                                  **Otherwise:**
                                                                                                                     1. **If** `command === "emulate"`:
                                                                                                                        1. Mutates state: process.exitCode = await (await import("./emulate/cli.ts")).runEmulateCommand(….
                                                                                                                        **Otherwise:**
                                                                                                                           1. **If** `command === "qa"`:
                                                                                                                              1. Mutates state: process.exitCode = await (await import("./qa/cli.ts")).runQaCommand(args, root).
                                                                                                                              **Otherwise:**
                                                                                                                                 1. **If** `command === "compare"`:
                                                                                                                                    1. Mutates state: process.exitCode = await (await import("./compare.ts")).runCompareCommand(args….
                                                                                                                                    **Otherwise:**
                                                                                                                                       1. **If** `command === "mutate"`:
                                                                                                                                          1. Mutates state: process.exitCode = await (await import("./mutate.ts")).runMutateCommand(args, ….
                                                                                                                                          **Otherwise:**
                                                                                                                                             1. **If** `command === "package"`:
                                                                                                                                                1. Mutates state: process.exitCode = await (await import("./package.ts")).runPackageCommand(args….
                                                                                                                                                **Otherwise:**
                                                                                                                                                   1. **If** `command === "tests" && takes([], ["*"])`:
                                                                                                                                                      1. Awaits `(await import("./testing/generate.ts")).main(args[0])`.
                                                                                                                                                      **Otherwise:**
                                                                                                                                                         1. **If** `command === "new" && takes([], ["*"])`:
                                                                                                                                                            1. Calls `console.log(`wrote ${newSpec(root, args[0])}; run \`${nextStepLabelsFor(root, loadConfi…`.
                                                                                                                                                            **Otherwise:**
                                                                                                                                                               1. Calls `console.error(USAGE)`.
                                                                                                                                                               2. Mutates state: process.exitCode = 2.
   **On failure** (`error (e)`):
      1. Sets `summary` to `e instanceof Error ? e.message : String(e)`.
      2. **If** `command === "check" && !(e instanceof InstallationChanged)`:
         1. Sets `next` to `e instanceof CliUsageError ? "correct the arguments using `vibestack --help` and re…`.
         2. **If** `args.includes("--json")`:
            1. Sets `failure` to `{ ok: false, stage: "check", summary, detail: "" }`.
            2. Calls `console.log(JSON.stringify(failure))`.
            3. Calls `console.log(JSON.stringify({ ok: false, results: [...streamed, failure], next, wrote: {…`.
            **Otherwise:**
               1. Calls `console.error(`${summary}\n\nnext: ${next}`)`.
         **Otherwise:**
            1. Calls `console.error(summary)`.
      3. Mutates state: process.exitCode = e instanceof CliUsageError ? 2 : 1.

<details>
<summary>Details & Provenance (`pipeline.ts:L2599-L2789`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/pipeline.ts:2599-2789` (offsets `134350..146571`, hash `93882162de93`)

</details>
