# Module Specification: `commands.ts`

- **Source:** `packages/vibestack/src/commands.ts` (TypeScript, rev `b6a2e8890a7e`)
- **Coverage:** 41 explained · 2 partial · 0 opaque (43 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `CommandResult` | `ok: boolean`, `stage: string`, `summary: string`, `detail: string`, `where?: string` | `commands.ts:L22-L28` |
| export interface | `SimulationPrepFn` | — | `commands.ts:L30-L36` |
| interface | `PhaseEvent` | `root: string`, `phase: string`, `event: "start" \| "end"`, `elapsedMs: number` | `commands.ts:L235-L240` |
| export interface | `ProofPrepFn` | — | `commands.ts:L582-L588` |
| export interface | `CiCacheSyncOptions` | readonly `root: string`, readonly `action: "pull" \| "push"`, readonly `apiUrl: string`, readonly `token: string`, readonly `slug?: string`, readonly `repoKey: string`, readonly `timeoutMs?: number`, readonly `depotRoot?: string` | `commands.ts:L590-L599` |
| export interface | `CiCacheSyncResult` | readonly `action: "pull" \| "push"`, readonly `repoKey: string`, readonly `seeded: number`, readonly `harvested: number`, readonly `pulled: number`, readonly `pulledBytes: number`, readonly `pushed: number`, readonly `pushedBytes: number`, readonly `landed: number`, readonly `rejected: number`, readonly `merged: number`, readonly `trouble: string \| null` | `commands.ts:L601-L614` |

## Behaviors

### `USAGE` (exported value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `USAGE` to ``usage: spec <command>\n\n${COMMANDS.map(([name, args, does]) => ` ${`${name} ${arg…`.

<details>
<summary>Details & Provenance (`commands.ts:L72`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/commands.ts:72-72` (offsets `5933..6078`, hash `d1731b34b167`)

</details>

### `parseInitArgs` (exported function)

- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Returns `{ dir?: string; options: InitOptions; }`

**Execution sequence:**
1. Sets `options` to `{}`.
2. Sets `exclude` to `[]`.
3. Sets `dir` to `undefined`.
4. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--yes" || arg === "-y"`:
      1. Mutates state: options.yes = true.
      **Otherwise:**
         1. **If** `arg === "--lang" || arg.startsWith("--lang=")`:
            1. Sets `value` to `arg === "--lang" ? args[++i] : arg.slice("--lang=".length)`.
            2. **If** `!value || !INIT_LANGS.has(value)`:
               1. **Throws** `new Error(`init: --lang must be one of ${[...INIT_LANGS].join(", ")} (got ${val…`.
            3. Mutates state: options.lang = value as TargetLang.
            **Otherwise:**
               1. **If** `arg === "--mode" || arg.startsWith("--mode=")`:
                  1. Sets `value` to `arg === "--mode" ? args[++i] : arg.slice("--mode=".length)`.
                  2. **If** `value !== "vibelang" && value !== "typescript" && value !== "specs-only"`:
                     1. **Throws** `new Error(`init: --mode must be vibelang, typescript, or specs-only (got ${valu…`.
                  3. Mutates state: options.mode = value as VibestackMode.
                  **Otherwise:**
                     1. **If** `arg === "--exclude" || arg.startsWith("--exclude=")`:
                        1. Sets `value` to `arg === "--exclude" ? args[++i] : arg.slice("--exclude=".length)`.
                        2. **If** `!value`:
                           1. **Throws** `new Error("init: --exclude requires one or more comma-separated directory names…`.
                        3. Calls `exclude.push(...value.split(",").map((part) => part.trim()).filter(Boolean))`.
                        **Otherwise:**
                           1. **If** `!arg.startsWith("-") && !dir`:
                              1. Mutates state: dir = arg.
                              **Otherwise:**
                                 1. **Throws** `new Error(`init: unexpected argument ${arg}`)`.
5. **If** `options.lang && options.mode`:
   1. **If** `NON_JS_INIT_LANGS.has(options.lang) && (options.mode === "vibelang" || options.…`:
      1. **Throws** `new Error(`init: --lang ${options.lang} cannot be combined with --mode ${option…`.
   2. **If** `options.lang === "vibelang" && options.mode !== "vibelang"`:
      1. **Throws** `new Error(`init: --lang vibelang cannot be combined with --mode ${options.mode}…`.
   3. **If** `options.lang === "ts" && options.mode !== "typescript"`:
      1. **Throws** `new Error(`init: --lang ts cannot be combined with --mode ${options.mode}`)`.
   4. **If** `options.lang === "specs-only" && options.mode !== "specs-only"`:
      1. **Throws** `new Error(`init: --lang specs-only cannot be combined with --mode ${options.mod…`.
6. **If** `exclude.length`:
   1. Mutates state: options.exclude = exclude.
7. Returns `{ dir, options }`.

<details>
<summary>Details & Provenance (`commands.ts:L74-L119`, status: explained)</summary>

- Raw return type: `{ dir?: string; options: InitOptions; }`
- Source span: `packages/vibestack/src/commands.ts:74-119` (offsets `6080..8484`, hash `75a4546a09a4`)

</details>

### `parseUpgradeArgs` (exported function)

- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Returns `{ version?: string; dryRun: boolean; from?: string; force: boolean; finish: boolean; fromVersion?: string; }`

**Execution sequence:**
1. Sets `version` to `undefined`.
2. Sets `dryRun` to `false`.
3. Sets `from` to `undefined`.
4. Sets `force` to `false`.
5. Sets `finish` to `false`.
6. Sets `fromVersion` to `undefined`.
7. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--dry-run"`:
      1. Mutates state: dryRun = true.
      **Otherwise:**
         1. **If** `arg === "--force"`:
            1. Mutates state: force = true.
            **Otherwise:**
               1. **If** `arg === "--finish"`:
                  1. Mutates state: finish = true.
                  **Otherwise:**
                     1. **If** `arg === "--from-version" || arg.startsWith("--from-version=")`:
                        1. Mutates state: fromVersion = arg === "--from-version" ? args[++i] : arg.slice("--from-ve….
                        2. **If** `!fromVersion`:
                           1. **Throws** `new Error("upgrade: --from-version requires a version")`.
                        **Otherwise:**
                           1. **If** `arg === "--from" || arg.startsWith("--from=")`:
                              1. Mutates state: from = arg === "--from" ? args[++i] : arg.slice("--from=".length).
                              2. **If** `!from`:
                                 1. **Throws** `new Error("upgrade: --from requires a path")`.
                              **Otherwise:**
                                 1. **If** `!arg.startsWith("-") && !version`:
                                    1. Mutates state: version = arg.
                                    **Otherwise:**
                                       1. **Throws** `new Error(`upgrade: unexpected argument ${arg}`)`.
8. Returns `{ version, dryRun, from, force, finish, ...(fromVersion ? { fromVersion } : {}) }`.

<details>
<summary>Details & Provenance (`commands.ts:L121-L146`, status: explained)</summary>

- Raw return type: `{ version?: string; dryRun: boolean; from?: string; force: boolean; finish: boolean; fromVersion?: string; }`
- Source span: `packages/vibestack/src/commands.ts:121-146` (offsets `8486..9739`, hash `22f79bea38db`)

</details>

### `showMisses` (exported function)

- **Inputs:** `{ entries, misses, parts }: ReturnType<typeof explainMisses>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `latest` to `new Map(misses.flatMap(({ changed }) => changed.map((c) => [c.part, c] as const)))`.
2. Sets `short` to `(value?: string) => value === undefined ? "(none)" : value.length > 72 ? `${value.s…`.
3. Stores as `rows`: Calls `Object.entries(parts).sort(([a, x], [b, y]) => y - x || a.localeCompare(b)) .map(([part…`.
4. Returns result of: Calls `[`${misses.length} of ${entries} entries were produced again for a changed key`, ...row…`.

<details>
<summary>Details & Provenance (`commands.ts:L148-L154`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/commands.ts:148-154` (offsets `9741..10420`, hash `73697ecaf871`)

</details>

### `starterSpec` (function)

- **Inputs:** `name: string`, `fence: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# ${name} What the application is for, in a sentence or two. Replace the story and its r…`.

<details>
<summary>Details & Provenance (`commands.ts:L156-L189`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/commands.ts:156-189` (offsets `10422..11384`, hash `9d0e6b3d56b2`)

</details>

### `createNewSpec` (exported function)

- **Inputs:** `root: string`, `name: string`, `helpers: { badSpecName: (part: string) => string | undef…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `name === "index" || !name ? [] : name.split("/")`.
2. **Loops (for-of)** over `const part of parts`:
   1. Stores as `bad`: Calls `helpers.badSpecName(part)`.
   2. **If** `bad`:
      1. **Throws** `new Error(`spec new ${name}: ${bad}`)`.
3. Sets `specDir` to `loadConfig(root).spec.dir`.
4. Stores as `file`: Calls `[specDir, ...parts, "index.md"].join("/")`.
5. Stores as `collision`: Calls `helpers.specFiles(root).find((existing) => existing !== file && helpers.specName(existi…`.
6. **If** `collision`:
   1. **Throws** `new Error(`${file} and ${collision} would have the same module name; nothing wa…`.
7. Sets `directory` to `root`.
8. **Loops (for-of)** over `const part of [...specDir.split("/"), ...parts]`:
   1. Mutates state: directory = path.join(directory, part).
   2. **If** `fs.existsSync(directory) && fs.lstatSync(directory).isSymbolicLink()`:
      1. **Throws** `new Error(`${file}: spec directories may not be symlinks`)`.
   3. Calls `fs.mkdirSync(directory, { recursive: true })`.
9. Stores as `target`: Calls `path.join(root, file)`.
10. **If** `fs.existsSync(target)`:
   1. **If** `fs.lstatSync(target).isSymbolicLink() || parts.length || fs.readFileSync(target…`:
      1. **Throws** `new Error(`${file} already exists; nothing was written`)`.
   2. Calls `fs.writeFileSync(target, starterSpec("Application"))`.
   **Otherwise:**
      1. Calls `fs.writeFileSync(target, starterSpec(parts.at(-1) ?? "Application"), { flag: "wx" })`.
11. Returns `file`.

<details>
<summary>Details & Provenance (`commands.ts:L191-L222`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/commands.ts:191-222` (offsets `11386..12949`, hash `d091f329dfeb`)

</details>

### `formatResult` (function)

- **Inputs:** `{ ok, stage, summary, detail }: CommandResult`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${stage === "skipped" ? "-" : ok ? "✓" : "✗"} ${stage.padEnd(9)} ${summary}${detail ? "\…`.

<details>
<summary>Details & Provenance (`commands.ts:L224-L225`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/commands.ts:224-225` (offsets `12951..13143`, hash `e20b5f00a76b`)

</details>

### `toCommandResult` (function)

- **Inputs:** `dir: string`, `[ok, stage, summary, detail = "…: Reported`
- **Contract (declared/inferred):** Returns `CommandResult`

**Execution sequence:**
1. Returns `{ ok, stage, summary: dir ? `${dir.slice(0, -1)}: ${summary}` : summary, detail: ok ? "" …`.

<details>
<summary>Details & Provenance (`commands.ts:L227-L233`, status: explained)</summary>

- Raw return type: `CommandResult`
- Source span: `packages/vibestack/src/commands.ts:227-233` (offsets `13145..13431`, hash `13aaad55c7e1`)

</details>

### `startPhaseTimings` (exported function)

- **Contract (declared/inferred):** Returns `() => string`

**Execution sequence:**
1. Sets `starts` to `new Map<string, number>()`.
2. Sets `durations` to `new Map<string, { startMs: number; durationMs: number }>()`.
3. Sets `handler` to `(message: unknown) => { const evt = message as PhaseEvent; if (!evt || typeof evt.p…`.
4. Calls `subscribe("vibestack:check:phase", handler)`.
5. Calls `unsubscribe("vibestack:check:phase", handler)`.
6. **If** `!durations.size`:
   1. Returns `""`.
7. Stores as `rows`: Calls `[...durations.entries()] .sort(([, a], [, b]) => a.startMs - b.startMs) .map(([phase, {…`.
8. Returns ``\ntimings:\n${rows.join("\n")}``.

<details>
<summary>Details & Provenance (`commands.ts:L242-L264`, status: explained)</summary>

- Raw return type: `() => string`
- Source span: `packages/vibestack/src/commands.ts:242-264` (offsets `13539..14535`, hash `828e8bd8ce7c`)

</details>

### `runLockedCommand` (function)

- **Inputs:** `root: string`, `mode: TestProfile`, `lockProject: ((root: string, cache?: string) => () => void) …`, `run: (memory: Memory, cache: string) => Promise<Comm…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult[]>`

**Execution sequence:**
1. Stores as `{ openCache, withStableInstallation }`: Awaits `import("./cache.ts")`.
2. Stores as `cache`: Calls `openCache(root)`.
3. Sets `release` to `lockProject ? lockProject(root, cache) : () => {}`.
4. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `withStableInstallation(() => run({ root, fresh: mode === "nightly", used: new Set() }, …`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`commands.ts:L266-L280`, status: explained)</summary>

- Raw return type: `Promise<CommandResult[]>`
- Source span: `packages/vibestack/src/commands.ts:266-280` (offsets `14537..15113`, hash `682a16d862b5`)

</details>

### `mapCodeDirs` (function)

- **Inputs:** `root: string`, `run: (dir: string) => Promise<Reported[]>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult[]>`

**Execution sequence:**
1. Stores as `{ allDone, codeDirs }`: Awaits `import("./util.ts")`.
2. Stores as `dirs`: Calls `codeDirs(root)`.
3. Stores as `allRows`: Awaits `allDone(dirs.map(run))`.
4. Returns result of: Calls `dirs.flatMap((dir, i) => allRows[i].map((r) => toCommandResult(dir, r)))`.

<details>
<summary>Details & Provenance (`commands.ts:L282-L287`, status: explained)</summary>

- Raw return type: `Promise<CommandResult[]>`
- Source span: `packages/vibestack/src/commands.ts:282-287` (offsets `15115..15449`, hash `e3b4e5660bd4`)

</details>

### `runConformanceCommand` (exported function)

- **Inputs:** `root: string`, `moduleName?: string`, `mode: TestProfile`, `lockProject?: (root: string, cache?: string) => () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `[ { entry, remembered }, { conformance …`: **Runs concurrently**: `import("./cache.ts")`, `import("./conform.ts")`, `import("./kinds.ts")`, `import("./parse.ts")`, `import("./simulate.ts")`, `import("./targets/index.ts")`, `import("./testing/profile.ts")`, `import("./units.ts")`, `import("./util.ts")`
2. Stores as `specs`: Calls `readSpecs(root)`.
3. Stores as `{ seed }`: Calls `profile(mode)`.
4. Stores as `results`: Awaits `runLockedCommand(root, mode, lockProject, async (memory, cache) => { const machines = n…`.
5. **Loops (for-of)** over `const r of results`:
   1. Calls `console.log(formatResult(r))`.
6. Returns result of: Calls `results.every((r) => r.ok)`.

<details>
<summary>Details & Provenance (`commands.ts:L289-L388`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/commands.ts:289-388` (offsets `15451..19754`, hash `1c9b4f67b2aa`)

</details>

### `runExploreCommand` (exported function)

- **Inputs:** `root: string`, `mode: TestProfile`, `lockProject?: (root: string, cache?: string) => () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `[{ entry, remembered }, { explore }, { …`: **Runs concurrently**: `import("./cache.ts")`, `import("./explore.ts")`, `import("./targets/index.ts")`
2. Stores as `results`: Awaits `runLockedCommand(root, mode, lockProject, (memory) => mapCodeDirs(root, async (dir) => …`.
3. **If** `!results.length`:
   1. Calls `console.log("- explore no explorable pages found")`.
   2. Returns `true`.
4. **Loops (for-of)** over `const r of results`:
   1. Calls `console.log(formatResult(r))`.
5. Returns result of: Calls `results.every((r) => r.ok)`.

<details>
<summary>Details & Provenance (`commands.ts:L390-L418`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/commands.ts:390-418` (offsets `19756..20904`, hash `93b4b76281b9`)

</details>

### `readFlag` (function)

- **Inputs:** `args: string[]`, `flag: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. **If** `args[i] === flag`:
      1. Sets `next` to `args[i + 1]`.
      2. **If** `next === undefined || (next.startsWith("--") && next.length > 2)`:
         1. **Throws** `new Error(`flag ${flag} requires a value`)`.
      3. Returns `next`.
   2. **If** `args[i].startsWith(`${flag}=`)`:
      1. Stores as `value`: Calls `args[i].slice(flag.length + 1)`.
      2. **If** `!value`:
         1. **Throws** `new Error(`flag ${flag} requires a value`)`.
      3. Returns `value`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`commands.ts:L420-L436`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/commands.ts:420-436` (offsets `20906..21460`, hash `be6c6cf0c1bd`)

</details>

### `parseShardWeights` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Record<string, number>`

**Execution sequence:**
1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
2. **If** `typeof raw !== "object" || raw === null || Array.isArray(raw)`:
   1. **Throws** `new Error(`${file}: shard weights must be a JSON object mapping spec names or p…`.
3. Sets `weights` to `{}`.
4. **Loops (for-of)** over `const [key, value] of Object.entries(raw)`:
   1. **If** `typeof value !== "number" || !Number.isFinite(value) || value <= 0`:
      1. **Throws** `new Error(`${file}: weight for "${key}" must be a positive finite number`)`.
   2. Mutates state: weights[key] = value.
5. Returns `weights`.

<details>
<summary>Details & Provenance (`commands.ts:L438-L451`, status: explained)</summary>

- Raw return type: `Record<string, number>`
- Source span: `packages/vibestack/src/commands.ts:438-451` (offsets `21462..22106`, hash `318c588da888`)

</details>

### `isLikelySimulatable` (function)

- **Inputs:** `spec: Spec`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `spec.rules.some((r) => /\b(?:pure\s+def|def|pure\s+val\s+initial|val\s+initial)\b/.test…`.

<details>
<summary>Details & Provenance (`commands.ts:L453-L455`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/commands.ts:453-455` (offsets `22108..22268`, hash `a63105cfe78d`)

</details>

### `specShardWeight` (function)

- **Inputs:** `spec: Spec`, `weights?: Readonly<Record<string, number>>`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `configured` to `weights?.[spec.name] ?? weights?.[spec.file]`.
2. **If** `configured !== undefined`:
   1. Returns `configured`.
3. **If** `!isLikelySimulatable(spec)`:
   1. Returns `0`.
4. Returns result of: Calls `Math.max(1, spec.rules.length * 2 + spec.imports.length + Math.ceil(spec.qnt.split("\n"…`.

<details>
<summary>Details & Provenance (`commands.ts:L457-L462`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/commands.ts:457-462` (offsets `22270..22637`, hash `b54046939f42`)

</details>

### `assignWeightedShard` (function)

- **Inputs:** `specs: readonly Spec[]`, `shard: number`, `shards: number`, `weightFn: (spec: Spec) => number`
- **Contract (declared/inferred):** Returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`

**Execution sequence:**
1. Stores as `bins`: Calls `Array.from({ length: shards }, () => ({ weight: 0, specs: [] as Spec[] }))`.
2. Sets `weightOf` to `new Map(specs.map((spec) => [spec, weightFn(spec)]))`.
3. Stores as `ordered`: Calls `[...specs].sort( (a, b) => (weightOf.get(b)! - weightOf.get(a)!) || a.file.localeCompar…`.
4. **Loops (for-of)** over `const spec of ordered`:
   1. Sets `target` to `bins[0]`.
   2. **Loops (for)** over `let i = 1; i < bins.length; i++`:
      1. **If** `bins[i]!.weight < target.weight`:
         1. Mutates state: target = bins[i]!.
   3. Mutates state: target.weight += weightOf.get(spec)!.
   4. Calls `target.specs.push(spec)`.
5. Sets `chosen` to `bins[shard - 1]`.
6. Returns `{ modules: chosen.specs.map(({ name }) => name), estimatedWeight: Number(chosen.weight.to…`.

<details>
<summary>Details & Provenance (`commands.ts:L464-L490`, status: explained)</summary>

- Raw return type: `{ readonly modules: string[]; readonly estimatedWeight: number; }`
- Source span: `packages/vibestack/src/commands.ts:464-490` (offsets `22639..23585`, hash `90ea49a93f66`)

</details>

### `parseShardCli` (function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `{ shard: number; shards: number; weights?: Record<string, number>; listOnly: boolean; outParent: string; githubOutput?: string; }`

**Execution sequence:**
1. Stores as `shard`: Calls `Number(readFlag(args, "--shard") ?? process.env.SHARD ?? "1")`.
2. Stores as `shards`: Calls `Number(readFlag(args, "--shards") ?? process.env.SHARDS ?? "1")`.
3. **If** `!Number.isInteger(shard) || !Number.isInteger(shards) || shard < 1 || shards < …`:
   1. **Throws** `new Error(`invalid shard parameters: shard=${shard}, shards=${shards}`)`.
4. Stores as `weightsArg`: Calls `readFlag(args, "--weights")`.
5. Sets `weights` to `weightsArg ? parseShardWeights(path.resolve(root, weightsArg)) : undefined`.
6. Stores as `listOnly`: Calls `args.includes("--list")`.
7. Stores as `outParent`: Calls `path.resolve(root, readFlag(args, "--out") ?? process.env.RUNNER_TEMP ?? os.tmpdir())`.
8. Sets `githubOutput` to `readFlag(args, "--github-output") ?? process.env.GITHUB_OUTPUT`.
9. Returns `{ shard, shards, weights, listOnly, outParent, githubOutput }`.

<details>
<summary>Details & Provenance (`commands.ts:L492-L504`, status: explained)</summary>

- Raw return type: `{ shard: number; shards: number; weights?: Record<string, number>; listOnly: boolean; outParent: string; githubOutput?: string; }`
- Source span: `packages/vibestack/src/commands.ts:492-504` (offsets `23587..24583`, hash `6eb92cebbc41`)

</details>

### `assignSimulationShard` (function)

- **Inputs:** `specs: readonly Spec[]`, `shard: number`, `shards: number`, `weights?: Readonly<Record<string, number>>`
- **Contract (declared/inferred):** Returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`

**Execution sequence:**
1. Returns result of: Calls `assignWeightedShard(specs, shard, shards, (spec) => specShardWeight(spec, weights))`.

<details>
<summary>Details & Provenance (`commands.ts:L506-L507`, status: explained)</summary>

- Raw return type: `{ readonly modules: string[]; readonly estimatedWeight: number; }`
- Source span: `packages/vibestack/src/commands.ts:506-507` (offsets `24585..24804`, hash `5f28c9a60f1c`)

</details>

### `printShardListing` (function)

- **Inputs:** `shard: number`, `shards: number`, `totalSpecs: number`, `assignment: { readonly modules: string[]; readonly estimate…`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Calls `console.log(JSON.stringify({ shard, shards, totalSpecs, estimatedWeight: assignment.est…`.
2. Returns `0`.

<details>
<summary>Details & Provenance (`commands.ts:L509-L512`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/commands.ts:509-512` (offsets `24806..25121`, hash `c320993599e6`)

</details>

### `runCiPrecomputeSimulations` (function)

- **Inputs:** `root: string`, `args: string[]`, `prepareSimulationReceipts: SimulationPrepFn`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `[{ readSpecs }, { fileDigest }]`: **Runs concurrently**: `import("./parse.ts")`, `import("./util.ts")`
2. Stores as `{ shard, shards, weights, listOnly, out…`: Calls `parseShardCli(root, args)`.
3. Stores as `specs`: Calls `readSpecs(root)`.
4. Stores as `assignment`: Calls `assignSimulationShard(specs, shard, shards, weights)`.
5. **If** `listOnly`:
   1. Returns result of: Calls `printShardListing(shard, shards, specs.length, assignment)`.
6. Stores as `cacheDir`: Calls `cacheDirectory(root)`.
7. Sets `aggregate` to `(name: string) => /^simulate-[a-f0-9]{24}\.json\.(?:zst|gz)$/.test(name)`.
8. Sets `listSimulations` to `() => fs.existsSync(cacheDir) ? fs.globSync("simulate-*.json.*", { cwd: cacheDir })…`.
9. Sets `restored` to `new Map<string, string>()`.
10. **Loops (for-of)** over `const name of listSimulations()`:
   1. **Runs protected scope** with failure handling:
      1. Mutates state: Stores `name` → `fileDigest(path.join(cacheDir, name))` in `restored`.
      **On failure** (`any exception`): handles via `undefined`.
11. Sets `names` to `assignment.modules`.
12. Calls `fs.mkdirSync(outParent, { recursive: true })`.
13. Stores as `{ results, seedDirectory, partialDirect…`: Awaits `prepareSimulationReceipts(root, specs, names, outParent)`.
14. Sets `checkpoint` to `seedDirectory ?? partialDirectory`.
15. Sets `transfer` to `checkpoint ?? fs.mkdtempSync(path.join(outParent, "simulation-delta-"))`.
16. **If** `!checkpoint`:
   1. **Loops (for-of)** over `const name of listSimulations()`:
      1. **If** `!restored.has(name)`:
         1. Calls `fs.copyFileSync(path.join(cacheDir, name), path.join(transfer, name))`.
   **Otherwise:**
      1. **If** `process.env.CACHE_PREFIX && githubOutput`:
         1. Stores as `contents`: Calls `fs.readdirSync(checkpoint).sort().map((name) => [name, fileDigest(path.join(checkpoint,…`.
         2. **If** `contents.some(([name, hash]) => aggregate(name) && restored.get(name) !== hash)`:
            1. Stores as `fingerprint`: Calls `createHash("sha256").update(JSON.stringify(contents)).digest("hex")`.
            2. Sets `prefix` to ``${process.env.CACHE_PREFIX}${fingerprint}-``.
            3. **If** `!(process.env.RESTORED_KEY ?? "").startsWith(prefix)`:
               1. Sets `key` to ``${prefix}${process.env.GITHUB_RUN_ID ?? "0"}-${process.env.GITHUB_RUN_ATTEMPT ?? "…`.
               2. Stores as `staged`: Calls `path.join(outParent, "cached-simulation-receipts")`.
               3. Sets `stagedOk` to `false`.
               4. **Runs protected scope** with failure handling:
                  1. **If** `path.resolve(checkpoint) !== path.resolve(staged)`:
                     1. Calls `fs.rmSync(staged, { recursive: true, force: true })`.
                     2. Calls `fs.renameSync(checkpoint, staged)`.
                     3. **If** `path.basename(checkpoint) === "seed"`:
                        1. Calls `fs.rmSync(path.dirname(checkpoint), { recursive: true, force: true })`.
                  2. Mutates state: transfer = staged.
                  3. Mutates state: stagedOk = true.
                  **On failure** (`error (error)`):
                     1. Calls `console.log(`::warning::Could not stage the simulation cache: ${(error as Error).messag…`.
               5. **If** `stagedOk`:
                  1. **Runs protected scope** with failure handling:
                     1. Calls `fs.appendFileSync(githubOutput, `cache-key=${key}\ncache-prefix=${prefix}\n`)`.
                     **On failure** (`error (error)`):
                        1. Calls `console.log(`::warning::Could not write simulation cache outputs: ${(error as Error).me…`.
17. **If** `githubOutput`:
   1. Calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
18. Stores as `failed`: Calls `results.filter(({ ok }) => !ok)`.
19. **Loops (for-of)** over `const row of failed`:
   1. Calls `console.log(formatResult(row))`.
20. Sets `kind` to `seedDirectory ? "complete seed" : partialDirectory ? "partial seed" : "new aggregat…`.
21. Calls `console.log(`shard ${shard} of ${shards}: ${names.length} specs, ${results.length} resu…`.
22. Returns `failed.length ? 1 : 0`.

<details>
<summary>Details & Provenance (`commands.ts:L514-L580`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/commands.ts:514-580` (offsets `25123..28771`, hash `6e30f935c9e3`)

</details>

### `syncSpecCacheRemote` (exported function)

- **Inputs:** `options: CiCacheSyncOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CiCacheSyncResult>`

**Execution sequence:**
1. Stores as `[{ depotPaths }, { harvest, pullPool, s…`: **Runs concurrently**: `import("./remote/depot.ts")`, `import("./remote/warm.ts")`
2. Sets `{ root, action, apiUrl, token, slug, re…` to `options`.
3. Sets `timeoutMs` to `options.timeoutMs ?? 120_000`.
4. Sets `depotDir` to `options.depotRoot ?? path.join(root, ".cache", "spec-cache-depot")`.
5. Calls `fs.mkdirSync(depotDir, { recursive: true })`.
6. Sets `depot` to `{ root: depotDir, store: "copied" }`.
7. Stores as `paths`: Calls `depotPaths(depot, repoKey)`.
8. Calls `fs.mkdirSync(paths.pool, { recursive: true })`.
9. Sets `remote` to `{ apiUrl, token, mode: action === "push" ? "rw" : "r", ...(slug ? { slug } : {}) }`.
10. Sets `nodeVersion` to `process.versions.node.split(".")[0]`.
11. Sets `harvested` to `0`.
12. Sets `seeded` to `0`.
13. **If** `action === "push"`:
   1. Mutates state: harvested = await harvest(paths, root, depot.store, "rw").
14. Stores as `totals`: Awaits `pullPool( { depot, repoKey, node: nodeVersion, packs: remote }, new Promise<never>(() =…`.
15. **If** `action === "pull"`:
   1. Mutates state: seeded = seedPool(paths.pool, root, depot.store).
16. Returns `{ action, repoKey, seeded, harvested, pulled: totals.pulled, pulledBytes: totals.pulledBy…`.

<details>
<summary>Details & Provenance (`commands.ts:L616-L657`, status: explained)</summary>

- Raw return type: `Promise<CiCacheSyncResult>`
- Source span: `packages/vibestack/src/commands.ts:616-657` (offsets `29661..31163`, hash `b0a602cb3f00`)

</details>

### `resolveRemoteCacheConfig` (function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ apiUrl?: string; token?: string; slug?: string; repoKey: string; }>`

**Execution sequence:**
1. Stores as `{ manifest }`: Awaits `import("./util.ts")`.
2. Sets `apiUrl` to `readFlag(args, "--api") ?? process.env.TURBO_API`.
3. Sets `token` to `readFlag(args, "--token") ?? process.env.TURBO_TOKEN`.
4. Sets `slug` to `readFlag(args, "--team") ?? process.env.TURBO_TEAM ?? "vibestack"`.
5. **If** `!apiUrl`:
   1. **Loops (for-of)** over `const candidate of [path.join(root, "turbo.json"), path.join(root, "…`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(candidate, "utf8"))`.
         2. **If** `typeof parsed.remoteCache?.apiUrl === "string" && parsed.remoteCache.apiUrl`:
            1. Mutates state: apiUrl = parsed.remoteCache.apiUrl.
            2. **[Opaque expression]** `break;` (`commands.ts:L668`).
         3. **If** `typeof parsed.apiurl === "string" && parsed.apiurl`:
            1. Mutates state: apiUrl = parsed.apiurl.
            2. **[Opaque expression]** `break;` (`commands.ts:L669`).
         **On failure** (`any exception`): handles via `undefined`.
6. **If** `!token`:
   1. Stores as `credsPath`: Calls `path.join(os.homedir(), ".config", "vibestack", "turbo-cache.json")`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `creds`: Calls `JSON.parse(fs.readFileSync(credsPath, "utf8"))`.
      2. **If** `!apiUrl && typeof creds.apiUrl === "string"`:
         1. Mutates state: apiUrl = creds.apiUrl.
      3. **If** `apiUrl && creds.apiUrl === apiUrl`:
         1. Mutates state: token = creds.writeToken ?? creds.boxToken.
      **On failure** (`any exception`): handles via `undefined`.
7. Stores as `pkgName`: Calls `(() => { try { return manifest(root).name; } catch { return undefined; } })()`.
8. Sets `repoKey` to `readFlag(args, "--repo-key") ?? process.env.VIBESTACK_CACHE_REPO_KEY ?? process.env…`.
9. Returns `{ apiUrl, token, slug, repoKey }`.

<details>
<summary>Details & Provenance (`commands.ts:L659-L687`, status: explained)</summary>

- Raw return type: `Promise<{ apiUrl?: string; token?: string; slug?: string; repoKey: string; }>`
- Source span: `packages/vibestack/src/commands.ts:659-687` (offsets `31165..32935`, hash `043d06b98da3`)

</details>

### `runCiCache` (function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `[action, ...rest]` to `args`.
2. **If** `action !== "pull" && action !== "push"`:
   1. **Throws** `new Error("usage: spec ci cache <pull|push> [--api <url>] [--token <token>] [--…`.
3. Stores as `json`: Calls `rest.includes("--json")`.
4. Stores as `timeoutArg`: Calls `readFlag(rest, "--timeout")`.
5. Sets `timeoutMs` to `120_000`.
6. **If** `timeoutArg !== undefined`:
   1. Stores as `parsedTimeout`: Calls `Number(timeoutArg)`.
   2. **If** `!Number.isFinite(parsedTimeout) || parsedTimeout <= 0`:
      1. **Throws** `new Error(`invalid --timeout: ${timeoutArg}`)`.
   3. Mutates state: timeoutMs = parsedTimeout * 1000.
7. Stores as `{ apiUrl, token, slug, repoKey }`: Awaits `resolveRemoteCacheConfig(root, rest)`.
8. **If** `!apiUrl || !token`:
   1. Sets `reason` to `!apiUrl ? "TURBO_API (or turbo.json remoteCache.apiUrl) is not configured" : "TURBO…`.
   2. **If** `json`:
      1. Calls `console.log(JSON.stringify({ skipped: true, action, reason }))`.
      **Otherwise:**
         1. Calls `console.log(`ci cache ${action}: skipped (${reason})`)`.
   3. Returns `0`.
9. Stores as `result`: Awaits `syncSpecCacheRemote({ root, action, apiUrl, token, slug, repoKey, timeoutMs })`.
10. **If** `json`:
   1. Calls `console.log(JSON.stringify(result))`.
   **Otherwise:**
      1. Stores as `{ platformClass }`: Awaits `import("./remote/packs.ts")`.
      2. Sets `summary` to `action === "pull" ? `pulled ${result.pulled} pack(s) (${result.pulledBytes} B), lan…`.
      3. Calls `console.log(`ci cache ${action}: ${summary}${result.trouble ? ` [warning: ${result.trou…`.
11. Returns `0`.

<details>
<summary>Details & Provenance (`commands.ts:L689-L720`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/commands.ts:689-720` (offsets `32937..34704`, hash `9bca1493020b`)

</details>

### `proofShardWeight` (function)

- **Inputs:** `spec: Spec`, `root: string`, `weights?: Readonly<Record<string, number>>`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `configured` to `weights?.[spec.name] ?? weights?.[spec.file]`.
2. **If** `configured !== undefined`:
   1. Returns `configured`.
3. Stores as `proofFile`: Calls `spec.file.replace(/\.md$/, ".proof.dfy")`.
4. Stores as `proofPath`: Calls `path.join(root, proofFile)`.
5. Sets `proofLines` to `0`.
6. **Runs protected scope** with failure handling:
   1. **If** `fs.existsSync(proofPath)`:
      1. Mutates state: proofLines = fs.readFileSync(proofPath, "utf8").split("\n").length.
   **On failure** (`any exception`): handles via `undefined`.
7. Sets `hasRules` to `spec.rules.length > 0 || proofLines > 0`.
8. **If** `!hasRules`:
   1. Returns `0`.
9. Returns result of: Calls `Math.max(1, spec.rules.length * 3 + Math.ceil(proofLines / 20) + spec.imports.length)`.

<details>
<summary>Details & Provenance (`commands.ts:L722-L734`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/commands.ts:722-734` (offsets `34706..35383`, hash `5d298c095053`)

</details>

### `assignProofShard` (exported function)

- **Inputs:** `specs: readonly Spec[]`, `root: string`, `shard: number`, `shards: number`, `weights?: Readonly<Record<string, number>>`
- **Contract (declared/inferred):** Returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`

**Execution sequence:**
1. Returns result of: Calls `assignWeightedShard(specs, shard, shards, (spec) => proofShardWeight(spec, root, weight…`.

<details>
<summary>Details & Provenance (`commands.ts:L736-L737`, status: explained)</summary>

- Raw return type: `{ readonly modules: string[]; readonly estimatedWeight: number; }`
- Source span: `packages/vibestack/src/commands.ts:736-737` (offsets `35385..35627`, hash `34264f9a1a5e`)

</details>

### `runCiPrecomputeProofs` (function)

- **Inputs:** `root: string`, `args: string[]`, `prepareProofReceipts: ProofPrepFn`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ readSpecs }`: Awaits `import("./parse.ts")`.
2. Stores as `{ shard, shards, weights, listOnly, out…`: Calls `parseShardCli(root, args)`.
3. Stores as `specs`: Calls `readSpecs(root)`.
4. Stores as `assignment`: Calls `assignProofShard(specs, root, shard, shards, weights)`.
5. **If** `listOnly`:
   1. Returns result of: Calls `printShardListing(shard, shards, specs.length, assignment)`.
6. Calls `fs.mkdirSync(outParent, { recursive: true })`.
7. Stores as `{ results, seedDirectory, partialDirect…`: Awaits `prepareProofReceipts(root, specs, assignment.modules, outParent)`.
8. Sets `transfer` to `seedDirectory ?? partialDirectory ?? fs.mkdtempSync(path.join(outParent, "proof-del…`.
9. **If** `githubOutput`:
   1. Calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
10. Stores as `failed`: Calls `results.filter(({ ok }) => !ok)`.
11. **Loops (for-of)** over `const row of failed`:
   1. Calls `console.log(formatResult(row))`.
12. Sets `kind` to `seedDirectory ? "complete seed" : partialDirectory ? "partial seed" : "empty delta"`.
13. Calls `console.log(`proof shard ${shard} of ${shards}: ${assignment.modules.length} specs, ${r…`.
14. Returns `failed.length ? 1 : 0`.

<details>
<summary>Details & Provenance (`commands.ts:L739-L754`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/commands.ts:739-754` (offsets `35629..36893`, hash `7cc2283a652e`)

</details>

### `runCiTypecheckReceipt` (function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ writeTypecheckReceipt }`: Awaits `import("./util.ts")`.
2. Stores as `compilerArg`: Calls `readFlag(args, "--compiler")`.
3. Stores as `targetArg`: Calls `args.find((arg, i) => !arg.startsWith("-") && args[i - 1] !== "--compiler")`.
4. Sets `dir` to `targetArg ? path.resolve(root, targetArg) : root`.
5. Sets `compiler` to `undefined`.
6. **If** `compilerArg === "tsc" || compilerArg === "vibelang"`:
   1. Mutates state: compiler = compilerArg.
   **Otherwise:**
      1. **If** `compilerArg === undefined`:
         1. Mutates state: compiler = loadConfig(dir).stages.types === "tsc" ? "tsc" : "vibelang".
         **Otherwise:**
            1. **Throws** `new Error(`spec ci typecheck-receipt: expected --compiler vibelang|tsc (got ${c…`.
7. Stores as `wrote`: Calls `writeTypecheckReceipt(dir, compiler)`.
8. **If** `!wrote`:
   1. Calls `console.log(`ci typecheck-receipt: skipped (inputs not fingerprintable for ${dir})`)`.
9. Returns `0`.

<details>
<summary>Details & Provenance (`commands.ts:L756-L774`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/commands.ts:756-774` (offsets `36895..37797`, hash `61799da9784a`)

</details>

### `runCiCommand` (exported function)

- **Inputs:** `root: string`, `args: string[]`, `prepareSimulationReceipts: SimulationPrepFn`, `prepareProofReceipts?: ProofPrepFn`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `[sub, ...rest]` to `args`.
2. **If** `sub === "precompute-simulations"`:
   1. Returns result of: Calls `runCiPrecomputeSimulations(root, rest, prepareSimulationReceipts)`.
3. **If** `sub === "precompute-proofs"`:
   1. **If** `!prepareProofReceipts`:
      1. **Throws** `new Error("precompute-proofs is not wired in this runner")`.
   2. Returns result of: Calls `runCiPrecomputeProofs(root, rest, prepareProofReceipts)`.
4. **If** `sub === "cache"`:
   1. Returns result of: Calls `runCiCache(root, rest)`.
5. **If** `sub === "typecheck-receipt"`:
   1. Returns result of: Calls `runCiTypecheckReceipt(root, rest)`.
6. **If** `sub === "chromium"`:
   1. Stores as `{ installChromium, prepareChromiumShell…`: Awaits `import("./chromium.ts")`.
   2. Sets `mode` to `rest[0] ?? "both"`.
   3. **If** `mode === "--prepare-shell"`:
      1. **If** `!await prepareChromiumShell()`:
         1. Awaits `installChromium("both", root)`.
      2. Returns `0`.
   4. **If** `mode !== "both" && mode !== "full" && mode !== "shell"`:
      1. **Throws** `new Error(`spec ci chromium: expected both, full, shell, or --prepare-shell (go…`.
   5. Awaits `installChromium(mode, root)`.
   6. Returns `0`.
7. **Throws** `new Error("usage: spec ci <precompute-simulations|precompute-proofs|cache|typec…`.

<details>
<summary>Details & Provenance (`commands.ts:L776-L810`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/commands.ts:776-810` (offsets `37799..39132`, hash `7e9749f05e7a`)

</details>

### `attachAndPropagateExit` (function)

- **Inputs:** `exe: string`, `args: string[]`, `cwd: string`, `label: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `child`: Calls `startAttached(exe, args, cwd)`.
2. Calls `child.once("error", (error) => { console.error(`${label} could not be started: ${error.…`.
3. Calls `child.on("exit", (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); })`.

<details>
<summary>Details & Provenance (`commands.ts:L812-L821`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/commands.ts:812-821` (offsets `39134..39504`, hash `367ddaf4d353`)

</details>

### `launchStudio` (exported function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `envPath` to `process.env.VIBESTACK_STUDIO_PATH`.
2. **If** `envPath`:
   1. Stores as `resolved`: Calls `path.resolve(envPath)`.
   2. **If** `resolved.endsWith(".js") || resolved.endsWith(".mjs") || resolved.endsWith(".ts…`:
      1. Calls `attachAndPropagateExit(process.execPath, [resolved, ...args], root, "studio")`.
      **Otherwise:**
         1. Calls `attachAndPropagateExit(resolved, args, root, "studio")`.
   3. Returns `void`.
3. Stores as `siblingServer`: Calls `path.resolve(import.meta.dirname, "../../studio/dist/server.mjs")`.
4. **If** `fs.existsSync(siblingServer)`:
   1. Calls `attachAndPropagateExit(process.execPath, [siblingServer, ...args], root, "studio")`.
   2. Returns `void`.
5. Stores as `localBin`: Calls `findBin("vibestack-studio", root)`.
6. **If** `localBin`:
   1. Calls `attachAndPropagateExit(localBin, args, root, "studio")`.
   2. Returns `void`.
7. Stores as `globalBin`: Calls `onPath("vibestack-studio")`.
8. **If** `globalBin`:
   1. Calls `attachAndPropagateExit(globalBin, args, root, "studio")`.
   2. Returns `void`.
9. **[Opaque expression]** `void runOwnRelease("vibestack-studio", root, args, "studio")` (`commands.ts:L853`).

<details>
<summary>Details & Provenance (`commands.ts:L823-L854`, status: partial)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/commands.ts:823-854` (offsets `39506..40550`, hash `636bd461ff9a`)

</details>

### `launchCreate` (exported function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `siblingDist`: Calls `path.resolve(import.meta.dirname, "../../create-vibestack/dist/cli.js")`.
2. Stores as `siblingSrc`: Calls `path.resolve(import.meta.dirname, "../../create-vibestack/src/cli.ts")`.
3. **If** `fs.existsSync(siblingDist)`:
   1. Calls `attachAndPropagateExit(process.execPath, [siblingDist, ...args], root, "create-vibestac…`.
   2. Returns `void`.
4. **If** `fs.existsSync(siblingSrc)`:
   1. Calls `attachAndPropagateExit(process.execPath, [siblingSrc, ...args], root, "create-vibestack…`.
   2. Returns `void`.
5. Stores as `localBin`: Calls `findBin("create-vibestack", root)`.
6. **If** `localBin`:
   1. Calls `attachAndPropagateExit(localBin, args, root, "create-vibestack")`.
   2. Returns `void`.
7. Stores as `globalBin`: Calls `onPath("create-vibestack")`.
8. **If** `globalBin`:
   1. Calls `attachAndPropagateExit(globalBin, args, root, "create-vibestack")`.
   2. Returns `void`.
9. **[Opaque expression]** `void runOwnRelease("create-vibestack", root, args, "create-vibestack")` (`commands.ts:L880`).

<details>
<summary>Details & Provenance (`commands.ts:L856-L881`, status: partial)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/commands.ts:856-881` (offsets `40552..41485`, hash `07d1313b402f`)

</details>

### `runOwnRelease` (function)

- **Author intent (jsdoc):** Runs `pkg` from the tarball of the release this Vibestack came from: a release's tarballs never change, where pnpm and npx keep whatever they first downloaded from the moving `latest` URL.
- **Inputs:** `pkg: Exclude<ReleasePackage, "vibestack">`, `root: string`, `args: string[]`, `label: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `{ versionedReleaseTarballUrl }`: Awaits `import("./upgrade.ts")`.
2. Stores as `tarball`: Calls `versionedReleaseTarballUrl(pkg, resolvePackageAssets().version)`.
3. **If** `onPath("pnpm")`:
   1. Calls `attachAndPropagateExit("pnpm", ["dlx", `--package=${tarball}`, pkg, ...args], root, lab…`.
   **Otherwise:**
      1. Calls `attachAndPropagateExit("npx", ["--yes", `--package=${tarball}`, pkg, ...args], root, la…`.

<details>
<summary>Details & Provenance (`commands.ts:L887-L892`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/commands.ts:887-892` (offsets `41690..42178`, hash `7b97f7393d7f`)

</details>
