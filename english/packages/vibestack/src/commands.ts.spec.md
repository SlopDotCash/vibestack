# commands.ts

*Source: [packages/vibestack/src/commands.ts](../../../../packages/vibestack/src/commands.ts) · TypeScript · rev `b6a2e8890a7e`*

## Types & Contracts

- **`CommandResult`** *(interface)* — `ok: boolean`, `stage: string`, `summary: string`, `detail: string`, `where?: string` · [commands.ts:22–28](../../../../packages/vibestack/src/commands.ts#L22-L28)
- **`SimulationPrepFn`** *(interface)* — interface · [commands.ts:30–36](../../../../packages/vibestack/src/commands.ts#L30-L36)
- **`PhaseEvent`** *(interface)* — `root: string`, `phase: string`, `event: "start" | "end"`, `elapsedMs: number` · [commands.ts:235–240](../../../../packages/vibestack/src/commands.ts#L235-L240)
- **`ProofPrepFn`** *(interface)* — interface · [commands.ts:582–588](../../../../packages/vibestack/src/commands.ts#L582-L588)
- **`CiCacheSyncOptions`** *(interface)* — readonly `root: string`, readonly `action: "pull" | "push"`, readonly `apiUrl: string`, readonly `token: string`, readonly `slug?: string`, readonly `repoKey: string`, readonly `timeoutMs?: number`, readonly `depotRoot?: string` · [commands.ts:590–599](../../../../packages/vibestack/src/commands.ts#L590-L599)
- **`CiCacheSyncResult`** *(interface)* — readonly `action: "pull" | "push"`, readonly `repoKey: string`, readonly `seeded: number`, readonly `harvested: number`, readonly `pulled: number`, readonly `pulledBytes: number`, readonly `pushed: number`, readonly `pushedBytes: number`, readonly `landed: number`, readonly `rejected: number`, readonly `merged: number`, readonly `trouble: string | null` · [commands.ts:601–614](../../../../packages/vibestack/src/commands.ts#L601-L614)

## Behavior

### `USAGE`

*Returns `string`.*

Sets `USAGE` to ``usage: spec <command>\n\n${COMMANDS.map(([name, args, does]) => ` ${`${name} ${arg…`.

*Source: [commands.ts:72](../../../../packages/vibestack/src/commands.ts#L72)*

### `parseInitArgs(args)`

*Takes `args` (`string[]`); returns `{ dir?: string; options: InitOptions; }`.*

- Sets `options` to `{}`.
- Sets `exclude` to `[]`.
- Sets `dir` to `undefined`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
  - **If** `arg` is "--yes" or `arg` is "-y":
    - Updates `options.yes = true`.
  - **Otherwise:**
    - **If** `arg` is "--lang" or `arg` starts with `"--lang="`:
      - Sets `value` to `args[++i]` when `arg` is "--lang", otherwise `arg.slice("--lang=".length)`.
      - Throws `Error` if `value` is missing or false or `INIT_LANGS` does not contain `value`.
      - Updates `options.lang = value as TargetLang`.
    - **Otherwise:**
      - **If** `arg` is "--mode" or `arg` starts with `"--mode="`:
        - Sets `value` to `args[++i]` when `arg` is "--mode", otherwise `arg.slice("--mode=".length)`.
        - Throws `Error` if `value` is not "vibelang" and `value` is not "typescript" and `value` is not "specs-only".
        - Updates `options.mode = value as VibestackMode`.
      - **Otherwise:**
        - **If** `arg` is "--exclude" or `arg` starts with `"--exclude="`:
          - Sets `value` to `args[++i]` when `arg` is "--exclude", otherwise `arg.slice("--exclude=".length)`.
          - Throws `Error` if `value` is missing or false.
          - Appends `...value.split(",").map((part) => part.trim()).filter(Boole…` to `exclude`.
        - **Otherwise:**
          - **If** `arg` does not start with `"-"` and `dir` is missing or false:
            - Updates `dir = arg`.
          - **Otherwise:**
            - Throws `Error` (``init: unexpected argument ${arg}``).
- **If** `options.lang` and `options.mode`:
  - Throws `Error` if `NON_JS_INIT_LANGS` already contains `options.lang` and `options.mode` is "vibelang" or `options.mode` is "typescript".
  - Throws `Error` if `options.lang` is "vibelang" and `options.mode` is not "vibelang".
  - Throws `Error` if `options.lang` is "ts" and `options.mode` is not "typescript".
  - Throws `Error` if `options.lang` is "specs-only" and `options.mode` is not "specs-only".
- If `exclude.length`, updates `options.exclude = exclude`.
- Returns `{ dir, options }`.

*Source: [commands.ts:74–119](../../../../packages/vibestack/src/commands.ts#L74-L119)*

### `parseUpgradeArgs(args)`

*Takes `args` (`string[]`); returns `{ version?: string; dryRun: boolean; from?: string; force: boolean; finish: boolean; fromVersion?: string; }`.*

- Sets `version` to `undefined`.
- Sets `dryRun` to `false`.
- Sets `from` to `undefined`.
- Sets `force` to `false`.
- Sets `finish` to `false`.
- Sets `fromVersion` to `undefined`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
  - **If** `arg` is "--dry-run":
    - Updates `dryRun = true`.
  - **Otherwise:**
    - **If** `arg` is "--force":
      - Updates `force = true`.
    - **Otherwise:**
      - **If** `arg` is "--finish":
        - Updates `finish = true`.
      - **Otherwise:**
        - **If** `arg` is "--from-version" or `arg` starts with `"--from-version="`:
          - Updates `fromVersion = arg === "--from-version" ? args[++i] : arg.slice("--from-ve…`.
          - Throws `Error` if `fromVersion` is missing or false.
        - **Otherwise:**
          - **If** `arg` is "--from" or `arg` starts with `"--from="`:
            - Updates `from = arg === "--from" ? args[++i] : arg.slice("--from=".length)`.
            - Throws `Error` (`"upgrade: --from requires a path"`) if `from` is missing or false.
          - **Otherwise:**
            - **If** `arg` does not start with `"-"` and `version` is missing or false:
              - Updates `version = arg`.
            - **Otherwise:**
              - Throws `Error` (``upgrade: unexpected argument ${arg}``).
- Returns `{ version, dryRun, from, force, finish, ...(fromVersion ? { fromVersion } : {}) }`.

*Source: [commands.ts:121–146](../../../../packages/vibestack/src/commands.ts#L121-L146)*

### `showMisses(entries, misses, parts)`

*Accepts props `entries`, `misses`, and `parts`; returns `string`.*

Sets `latest` to `new Map(misses.flatMap(({ changed }) => changed.map((c) => [c.part, c] as const)))`, sets `short` to `"(none)"` when `(value?: string) => value === undefined`, otherwise `value.length > 72 ? `${value.s…`, calls `Object.entries(parts).sort(([a, x], [b, y]) => y - x || a.localeCompare(b)) .map(([part…` (as `rows`), and returns the result of `[`${misses.length} of ${entries} entries were produced again for a changed key`, ...row…`.

*Source: [commands.ts:148–154](../../../../packages/vibestack/src/commands.ts#L148-L154)*

### `starterSpec(name, fence?)`

*Takes `name` (`string`) and optional `fence` (`string`); returns `string`.*

Returns ``# ${name} What the application is for, in a sentence or two. Replace the story and its r…`.

*Source: [commands.ts:156–189](../../../../packages/vibestack/src/commands.ts#L156-L189)*

### `createNewSpec(root, name, helpers)`

*Takes `root` (`string`), `name` (`string`), and `helpers` (`{ badSpecName: (part: string) => string | undefined; specFi…`); returns `string`.*

- Sets `parts` to `[]` when `name` is "index" or `name` is missing or false, otherwise `name.split("/")`.
- **For each `part` in `parts`:**
  - Calls `helpers.badSpecName(part)` (as `bad`).
  - Throws `Error` (``spec new ${name}: ${bad}``) if `bad`.
- Sets `specDir` to `loadConfig(root).spec.dir`.
- Calls `[specDir, ...parts, "index.md"].join("/")` (as `file`).
- Finds the matching item in `helpers.specFiles(root)` ((existing) => existing !== file && helpers.specName(existin…) (as `collision`).
- Throws `Error` if `collision`.
- Sets `directory` to `root`.
- **For each `part` in `[...specDir.split("/"), ...parts]`:**
  - Updates `directory = path.join(directory, part)`.
  - Throws `Error` if `fs.existsSync(directory)` and `fs.lstatSync(directory).isSymbolicLink()`.
  - Calls `fs.mkdirSync(directory, { recursive: true })`.
- Calls `path.join(root, file)` (as `target`).
- **If** `fs.existsSync(target)`:
  - Throws `Error` if `fs.lstatSync(target).isSymbolicLink()` or `parts.length` or `fs.readFileSync(target, "utf8")` is not "".
  - Calls `fs.writeFileSync(target, starterSpec("Application"))`.
- **Otherwise:**
  - Calls `fs.writeFileSync(target, starterSpec(parts.at(-1) ?? "Application"), { flag: "wx" })`.
- Returns `file`.

*Source: [commands.ts:191–222](../../../../packages/vibestack/src/commands.ts#L191-L222)*

### `formatResult(ok, stage, summary, detail)`

*Accepts props `ok`, `stage`, `summary`, and `detail`; returns `string`.*

Returns ``${stage === "skipped" ? "-" : ok ? "✓" : "✗"} ${stage.padEnd(9)} ${summary}${detail ? "\…`.

*Source: [commands.ts:224–225](../../../../packages/vibestack/src/commands.ts#L224-L225)*

### `toCommandResult(dir, [ok, stage, summary, detail = "…)`

*Takes `dir` (`string`) and `[ok, stage, summary, detail = "…` (`Reported`); returns `CommandResult`.*

Returns `{ ok, stage, summary: dir ? `${dir.slice(0, -1)}: ${summary}` : summary, detail: ok ? "" …`.

*Source: [commands.ts:227–233](../../../../packages/vibestack/src/commands.ts#L227-L233)*

### `startPhaseTimings()`

*Returns `() => string`.*

- Sets `starts` to `new Map<string, number>()`.
- Sets `durations` to `new Map<string, { startMs: number; durationMs: number }>()`.
- Sets `handler` to `(message: unknown) => { const evt = message as PhaseEvent; if (!evt || typeof evt.p…`.
- Calls `subscribe("vibestack:check:phase", handler)`.
- Calls `unsubscribe("vibestack:check:phase", handler)`.
- Returns `""` if `durations.size` is missing or false.
- Calls `[...durations.entries()] .sort(([, a], [, b]) => a.startMs - b.startMs) .map(([phase, {…` (as `rows`).
- Returns ``\ntimings:\n${rows.join("\n")}``.

*Source: [commands.ts:242–264](../../../../packages/vibestack/src/commands.ts#L242-L264)*

### `runLockedCommand(root, mode, lockProject, run)`

*Takes `root` (`string`), `mode` (`TestProfile`), `lockProject` (`((root: string, cache?: string) => () => void) | undefined`), and `run` (`(memory: Memory, cache: string) => Promise<CommandResult[]>`); asynchronously returns `Promise<CommandResult[]>`.*

- Awaits `import("./cache.ts")` (as `{ openCache, withStableInstallation }`).
- Calls `openCache(root)` (as `cache`).
- Sets `release` to `lockProject(root, cache)` when `lockProject`, otherwise `() => {}`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `withStableInstallation(() => run({ root, fresh: mode === "nightly", used: new Set() }, …`.
  **Always afterwards:** calls `release()`.

*Source: [commands.ts:266–280](../../../../packages/vibestack/src/commands.ts#L266-L280)*

### `mapCodeDirs(root, run)`

*Takes `root` (`string`) and `run` (`(dir: string) => Promise<Reported[]>`); asynchronously returns `Promise<CommandResult[]>`.*

Awaits `import("./util.ts")` (as `{ allDone, codeDirs }`), calls `codeDirs(root)` (as `dirs`), awaits `allDone(dirs.map(run))` (as `allRows`), and returns the result of `dirs.flatMap((dir, i) => allRows[i].map((r) => toCommandResult(dir, r)))`.

*Source: [commands.ts:282–287](../../../../packages/vibestack/src/commands.ts#L282-L287)*

### `runConformanceCommand(root, moduleName?, mode?, lockProject?)`

*Takes `root` (`string`), optional `moduleName` (`string`), optional `mode` (`TestProfile`), and optional `lockProject` (`(root: string, cache?: string) => () => void`); asynchronously returns `Promise<boolean>`.*

- Runs `import("./cache.ts")` and `import("./conform.ts")` and `import("./kinds.ts")` and `import("./parse.ts")` and `import("./simulate.ts")` and `import("./targets/index.ts")` and `import("./testing/profile.ts")` and `import("./units.ts")` and `import("./util.ts")` concurrently (as `[ { entry, remembered }, { conformance …`).
- Calls `readSpecs(root)` (as `specs`).
- Calls `profile(mode)` (as `{ seed }`).
- Awaits `runLockedCommand(root, mode, lockProject, async (memory, cache) => { const machines = n…` (as `results`).
- **For each `r` in `results`:**
  - Calls `console.log(formatResult(r))`.
- Returns the result of `results.every((r) => r.ok)`.

*Source: [commands.ts:289–388](../../../../packages/vibestack/src/commands.ts#L289-L388)*

### `runExploreCommand(root, mode?, lockProject?)`

*Takes `root` (`string`), optional `mode` (`TestProfile`), and optional `lockProject` (`(root: string, cache?: string) => () => void`); asynchronously returns `Promise<boolean>`.*

- Runs `import("./cache.ts")` and `import("./explore.ts")` and `import("./targets/index.ts")` concurrently (as `[{ entry, remembered }, { explore }, { …`).
- Awaits `runLockedCommand(root, mode, lockProject, (memory) => mapCodeDirs(root, async (dir) => …` (as `results`).
- **If** `results.length` is missing or false:
  - Calls `console.log("- explore no explorable pages found")`.
  - Returns `true`.
- **For each `r` in `results`:**
  - Calls `console.log(formatResult(r))`.
- Returns the result of `results.every((r) => r.ok)`.

*Source: [commands.ts:390–418](../../../../packages/vibestack/src/commands.ts#L390-L418)*

### `readFlag(args, flag)`

*Takes `args` (`string[]`) and `flag` (`string`); returns `string | undefined`.*

- **For let i = 0; i < args.length; i++:**
  - **If** `args[i]` is `flag`:
    - Sets `next` to `args[i + 1]`.
    - Throws `Error` (``flag ${flag} requires a value``) if `next` is missing or `next` starts with `"--"` and `next.length` exceeds `2`.
    - Returns `next`.
  - **If** `args[i].startsWith(`${flag}=`)`:
    - Calls `args[i].slice(flag.length + 1)` (as `value`).
    - Throws `Error` (``flag ${flag} requires a value``) if `value` is missing or false.
    - Returns `value`.
- Returns `undefined`.

*Source: [commands.ts:420–436](../../../../packages/vibestack/src/commands.ts#L420-L436)*

### `parseShardWeights(file)`

*Takes `file` (`string`); returns `Record<string, number>`.*

- Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `raw`).
- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Sets `weights` to `{}`.
- **For each `[key, value]` in `Object.entries(raw)`:**
  - Throws `Error` if `value` is not a number or `value` is not finite or `value` is at most `0`.
  - Updates `weights[key] = value`.
- Returns `weights`.

*Source: [commands.ts:438–451](../../../../packages/vibestack/src/commands.ts#L438-L451)*

### `isLikelySimulatable(spec)`

*Takes `spec` (`Spec`); returns `boolean`.*

Returns the result of `spec.rules.some((r) => /\b(?:pure\s+def|def|pure\s+val\s+initial|val\s+initial)\b/.test…`.

*Source: [commands.ts:453–455](../../../../packages/vibestack/src/commands.ts#L453-L455)*

### `specShardWeight(spec, weights?)`

*Takes `spec` (`Spec`) and optional `weights` (`Readonly<Record<string, number>>`); returns `number`.*

Sets `configured` to `weights?.[spec.name] ?? weights?.[spec.file]`, returns `configured` if `configured` is present, returns `0` if `!isLikelySimulatable(spec)`, and returns the result of `Math.max(1, spec.rules.length * 2 + spec.imports.length + Math.ceil(spec.qnt.split("\n"…`.

*Source: [commands.ts:457–462](../../../../packages/vibestack/src/commands.ts#L457-L462)*

### `assignWeightedShard(specs, shard, shards, weightFn)`

*Takes `specs` (`readonly Spec[]`), `shard` (`number`), `shards` (`number`), and `weightFn` (`(spec: Spec) => number`); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

- Calls `Array.from({ length: shards }, () => ({ weight: 0, specs: [] as Spec[] }))` (as `bins`).
- Sets `weightOf` to `new Map(specs.map((spec) => [spec, weightFn(spec)]))`.
- Calls `[...specs].sort( (a, b) => (weightOf.get(b)! - weightOf.get(a)!) || a.file.localeCompar…` (as `ordered`).
- **For each `spec` in `ordered`:**
  - Sets `target` to `bins[0]`.
  - **For let i = 1; i < bins.length; i++:**
    - If `bins[i]!.weight < target.weight`, updates `target = bins[i]!`.
  - Updates `target.weight += weightOf.get(spec)!`.
  - Appends `spec` to `target.specs`.
- Sets `chosen` to `bins[shard - 1]`.
- Returns `{ modules: chosen.specs.map(({ name }) => name), estimatedWeight: Number(chosen.weight.to…`.

*Source: [commands.ts:464–490](../../../../packages/vibestack/src/commands.ts#L464-L490)*

### `parseShardCli(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); returns `{ shard: number; shards: number; weights?: Record<string, number>; listOnly: boolean; outParent: string; githubOutput?: string; }`.*

- Calls `Number(readFlag(args, "--shard") ?? process.env.SHARD ?? "1")` (as `shard`).
- Calls `Number(readFlag(args, "--shards") ?? process.env.SHARDS ?? "1")` (as `shards`).
- Throws `Error` if `!Number.isInteger(shard)` or `!Number.isInteger(shards)` or `shard` is below `1` or `shards` is below `1` or `shard` exceeds `shards`.
- Calls `readFlag(args, "--weights")` (as `weightsArg`).
- Sets `weights` to `parseShardWeights(path.resolve(root, weightsArg))` when `weightsArg`, otherwise `undefined`.
- Calls `args.includes("--list")` (as `listOnly`).
- Calls `path.resolve(root, readFlag(args, "--out") ?? process.env.RUNNER_TEMP ?? os.tmpdir())` (as `outParent`).
- Sets `githubOutput` to `readFlag(args, "--github-output") ?? process.env.GITHUB_OUTPUT`.
- Returns `{ shard, shards, weights, listOnly, outParent, githubOutput }`.

*Source: [commands.ts:492–504](../../../../packages/vibestack/src/commands.ts#L492-L504)*

### `assignSimulationShard(specs, shard, shards, weights?)`

*Takes `specs` (`readonly Spec[]`), `shard` (`number`), `shards` (`number`), and optional `weights` (`Readonly<Record<string, number>>`); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

Returns the result of `assignWeightedShard(specs, shard, shards, (spec) => specShardWeight(spec, weights))`.

*Source: [commands.ts:506–507](../../../../packages/vibestack/src/commands.ts#L506-L507)*

### `printShardListing(shard, shards, totalSpecs, assignment)`

*Takes `shard` (`number`), `shards` (`number`), `totalSpecs` (`number`), and `assignment` (`{ readonly modules: string[]; readonly estimatedWeight: num…`); returns `number`.*

Calls `console.log(JSON.stringify({ shard, shards, totalSpecs, estimatedWeight: assignment.est…`, then returns `0`.

*Source: [commands.ts:509–512](../../../../packages/vibestack/src/commands.ts#L509-L512)*

### `runCiPrecomputeSimulations(root, args, prepareSimulationReceipts)`

*Takes `root` (`string`), `args` (`string[]`), and `prepareSimulationReceipts` (`SimulationPrepFn`); asynchronously returns `Promise<number>`.*

- Runs `import("./parse.ts")` and `import("./util.ts")` concurrently (as `[{ readSpecs }, { fileDigest }]`).
- Calls `parseShardCli(root, args)` (as `{ shard, shards, weights, listOnly, out…`).
- Calls `readSpecs(root)` (as `specs`).
- Calls `assignSimulationShard(specs, shard, shards, weights)` (as `assignment`).
- If `listOnly`, returns the result of `printShardListing(shard, shards, specs.length, assignment)`.
- Calls `cacheDirectory(root)` (as `cacheDir`).
- Sets `aggregate` to `(name: string) => /^simulate-[a-f0-9]{24}\.json\.(?:zst|gz)$/.test(name)`.
- Sets `listSimulations` to `() => fs.existsSync(cacheDir) ? fs.globSync("simulate-*.json.*", { cwd: cacheDir })…`.
- Sets `restored` to `new Map<string, string>()`.
- **For each `name` in `listSimulations()`:**
  - Tries to saves `name` in `restored`; if that fails, handles it with ``.
- Sets `names` to `assignment.modules`.
- Calls `fs.mkdirSync(outParent, { recursive: true })`.
- Awaits `prepareSimulationReceipts(root, specs, names, outParent)` (as `{ results, seedDirectory, partialDirect…`).
- Sets `checkpoint` to `seedDirectory ?? partialDirectory`.
- Sets `transfer` to `checkpoint ?? fs.mkdtempSync(path.join(outParent, "simulation-delta-"))`.
- **If** `checkpoint` is missing or false:
  - **For each `name` in `listSimulations()`:**
    - If `restored` does not contain `name`, calls `fs.copyFileSync(path.join(cacheDir, name), path.join(transfer, name))`.
- **Otherwise:**
  - **If** `process.env.CACHE_PREFIX` and `githubOutput`:
    - Calls `fs.readdirSync(checkpoint).sort().map((name) => [name, fileDigest(path.join(checkpoint,…` (as `contents`).
    - **If** `contents.some(([name, hash]) => aggregate(name) && restored.get(name) !== hash)`:
      - Calls `createHash("sha256").update(JSON.stringify(contents)).digest("hex")` (as `fingerprint`).
      - Sets `prefix` to ``${process.env.CACHE_PREFIX}${fingerprint}-``.
      - **If** `!(process.env.RESTORED_KEY ?? "").startsWith(prefix)`:
        - Sets `key` to ``${prefix}${process.env.GITHUB_RUN_ID ?? "0"}-${process.env.GITHUB_RUN_ATTEMPT ?? "…`.
        - Calls `path.join(outParent, "cached-simulation-receipts")` (as `staged`).
        - Sets `stagedOk` to `false`.
        - **Tries the following:**
          - **If** `path.resolve(checkpoint)` is not `path.resolve(staged)`:
            - Calls `fs.rmSync(staged, { recursive: true, force: true })`.
            - Calls `fs.renameSync(checkpoint, staged)`.
            - If `path.basename(checkpoint)` is "seed", calls `fs.rmSync(path.dirname(checkpoint), { recursive: true, force: true })`.
          - Updates `transfer = staged`.
          - Updates `stagedOk = true`.
          **If `error (error)` occurs:**
            - Calls `console.log(`::warning::Could not stage the simulation cache: ${(error as Error).messag…`.
        - **If** `stagedOk`:
          - Tries to call `fs.appendFileSync(githubOutput, `cache-key=${key}\ncache-prefix=${prefix}\n`)`; if that fails, calls `console.log(`::warning::Could not write simulation cache outputs: ${(error as Error).me…`.
- If `githubOutput`, calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
- Calls `results.filter(({ ok }) => !ok)` (as `failed`).
- **For each `row` in `failed`:**
  - Calls `console.log(formatResult(row))`.
- Sets `kind` to `"complete seed"` when `seedDirectory`, otherwise `partialDirectory ? "partial seed" : "new aggregat…`.
- Calls `console.log(`shard ${shard} of ${shards}: ${names.length} specs, ${results.length} resu…`.
- Returns `failed.length ? 1 : 0`.

*Source: [commands.ts:514–580](../../../../packages/vibestack/src/commands.ts#L514-L580)*

### `syncSpecCacheRemote(options)`

*Takes `options` (`CiCacheSyncOptions`); asynchronously returns `Promise<CiCacheSyncResult>`.*

- Runs `import("./remote/depot.ts")` and `import("./remote/warm.ts")` concurrently (as `[{ depotPaths }, { harvest, pullPool, s…`).
- Sets `{ root, action, apiUrl, token, slug, re…` to `options`.
- Sets `timeoutMs` to `options.timeoutMs ?? 120_000`.
- Sets `depotDir` to `options.depotRoot ?? path.join(root, ".cache", "spec-cache-depot")`.
- Calls `fs.mkdirSync(depotDir, { recursive: true })`.
- Sets `depot` to `{ root: depotDir, store: "copied" }`.
- Calls `depotPaths(depot, repoKey)` (as `paths`).
- Calls `fs.mkdirSync(paths.pool, { recursive: true })`.
- Sets `remote` to `{ apiUrl, token, mode: action === "push" ? "rw" : "r", ...(slug ? { slug } : {}) }`.
- Sets `nodeVersion` to `process.versions.node.split(".")[0]`.
- Sets `harvested` to `0`.
- Sets `seeded` to `0`.
- If `action` is "push", updates `harvested = await harvest(paths, root, depot.store, "rw")`.
- Awaits `pullPool( { depot, repoKey, node: nodeVersion, packs: remote }, new Promise<never>(() =…` (as `totals`).
- If `action` is "pull", updates `seeded = seedPool(paths.pool, root, depot.store)`.
- Returns `{ action, repoKey, seeded, harvested, pulled: totals.pulled, pulledBytes: totals.pulledBy…`.

*Source: [commands.ts:616–657](../../../../packages/vibestack/src/commands.ts#L616-L657)*

### `resolveRemoteCacheConfig(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); asynchronously returns `Promise<{ apiUrl?: string; token?: string; slug?: string; repoKey: string; }>`.*

- Awaits `import("./util.ts")` (as `{ manifest }`).
- Sets `apiUrl` to `readFlag(args, "--api") ?? process.env.TURBO_API`.
- Sets `token` to `readFlag(args, "--token") ?? process.env.TURBO_TOKEN`.
- Sets `slug` to `readFlag(args, "--team") ?? process.env.TURBO_TEAM ?? "vibestack"`.
- **If** `apiUrl` is missing or false:
  - **For each `candidate` in `[path.join(root, "turbo.json"), path.join(root, ".turbo", "…`:**
    - **Tries the following:**
      - Calls `JSON.parse(fs.readFileSync(candidate, "utf8"))` (as `parsed`).
      - **If** `typeof parsed.remoteCache?.apiUrl` is "string" and `parsed.remoteCache.apiUrl`:
        - Updates `apiUrl = parsed.remoteCache.apiUrl`.
        - Exits the loop.
      - **If** `parsed.apiurl` is a string and `parsed.apiurl`:
        - Updates `apiUrl = parsed.apiurl`.
        - Exits the loop.
      **On failure:** handles it with ``.
- **If** `token` is missing or false:
  - Calls `path.join(os.homedir(), ".config", "vibestack", "turbo-cache.json")` (as `credsPath`).
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(credsPath, "utf8"))` (as `creds`).
    - If `apiUrl` is missing or false and `creds.apiUrl` is a string, updates `apiUrl = creds.apiUrl`.
    - If `apiUrl` and `creds.apiUrl` is `apiUrl`, updates `token = creds.writeToken ?? creds.boxToken`.
    **On failure:** handles it with ``.
- Calls `(() => { try { return manifest(root).name; } catch { return undefined; } })()` (as `pkgName`).
- Sets `repoKey` to `readFlag(args, "--repo-key") ?? process.env.VIBESTACK_CACHE_REPO_KEY ?? process.env…`.
- Returns `{ apiUrl, token, slug, repoKey }`.

*Source: [commands.ts:659–687](../../../../packages/vibestack/src/commands.ts#L659-L687)*

### `runCiCache(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Sets `[action, ...rest]` to `args`.
- Throws `Error` if `action` is not "pull" and `action` is not "push".
- Calls `rest.includes("--json")` (as `json`).
- Calls `readFlag(rest, "--timeout")` (as `timeoutArg`).
- Sets `timeoutMs` to `120_000`.
- **If** `timeoutArg` is present:
  - Calls `Number(timeoutArg)` (as `parsedTimeout`).
  - Throws `Error` (``invalid --timeout: ${timeoutArg}``) if `parsedTimeout` is not finite or `parsedTimeout` is at most `0`.
  - Updates `timeoutMs = parsedTimeout * 1000`.
- Awaits `resolveRemoteCacheConfig(root, rest)` (as `{ apiUrl, token, slug, repoKey }`).
- **If** `apiUrl` is missing or false or `token` is missing or false:
  - Sets `reason` to `"TURBO_API (or turbo.json remoteCache.apiUrl) is not configured"` when `apiUrl` is missing or false, otherwise `"TURBO…`.
  - **If** `json`:
    - Calls `console.log(JSON.stringify({ skipped: true, action, reason }))`.
  - **Otherwise:**
    - Calls `console.log(`ci cache ${action}: skipped (${reason})`)`.
  - Returns `0`.
- Awaits `syncSpecCacheRemote({ root, action, apiUrl, token, slug, repoKey, timeoutMs })` (as `result`).
- **If** `json`:
  - Calls `console.log(JSON.stringify(result))`.
- **Otherwise:**
  - Awaits `import("./remote/packs.ts")` (as `{ platformClass }`).
  - Sets `summary` to `action === "pull" ? `pulled ${result.pulled} pack(s) (${result.pulledBytes} B), lan…`.
  - Calls `console.log(`ci cache ${action}: ${summary}${result.trouble ? ` [warning: ${result.trou…`.
- Returns `0`.

*Source: [commands.ts:689–720](../../../../packages/vibestack/src/commands.ts#L689-L720)*

### `proofShardWeight(spec, root, weights?)`

*Takes `spec` (`Spec`), `root` (`string`), and optional `weights` (`Readonly<Record<string, number>>`); returns `number`.*

- Sets `configured` to `weights?.[spec.name] ?? weights?.[spec.file]`.
- Returns `configured` if `configured` is present.
- Calls `spec.file.replace(/\.md$/, ".proof.dfy")` (as `proofFile`).
- Calls `path.join(root, proofFile)` (as `proofPath`).
- Sets `proofLines` to `0`.
- Tries to if `fs.existsSync(proofPath)`, updates `proofLines = fs.readFileSync(proofPath, "utf8").split("\n").length`; if that fails, handles it with ``.
- Sets `hasRules` to `spec.rules.length > 0 || proofLines > 0`.
- Returns `0` if `hasRules` is missing or false.
- Returns the result of `Math.max(1, spec.rules.length * 3 + Math.ceil(proofLines / 20) + spec.imports.length)`.

*Source: [commands.ts:722–734](../../../../packages/vibestack/src/commands.ts#L722-L734)*

### `assignProofShard(specs, root, shard, shards, weights?)`

*Takes `specs` (`readonly Spec[]`), `root` (`string`), `shard` (`number`), `shards` (`number`), and optional `weights` (`Readonly<Record<string, number>>`); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

Returns the result of `assignWeightedShard(specs, shard, shards, (spec) => proofShardWeight(spec, root, weight…`.

*Source: [commands.ts:736–737](../../../../packages/vibestack/src/commands.ts#L736-L737)*

### `runCiPrecomputeProofs(root, args, prepareProofReceipts)`

*Takes `root` (`string`), `args` (`string[]`), and `prepareProofReceipts` (`ProofPrepFn`); asynchronously returns `Promise<number>`.*

- Awaits `import("./parse.ts")` (as `{ readSpecs }`).
- Calls `parseShardCli(root, args)` (as `{ shard, shards, weights, listOnly, out…`).
- Calls `readSpecs(root)` (as `specs`).
- Calls `assignProofShard(specs, root, shard, shards, weights)` (as `assignment`).
- If `listOnly`, returns the result of `printShardListing(shard, shards, specs.length, assignment)`.
- Calls `fs.mkdirSync(outParent, { recursive: true })`.
- Awaits `prepareProofReceipts(root, specs, assignment.modules, outParent)` (as `{ results, seedDirectory, partialDirect…`).
- Sets `transfer` to `seedDirectory ?? partialDirectory ?? fs.mkdtempSync(path.join(outParent, "proof-del…`.
- If `githubOutput`, calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
- Calls `results.filter(({ ok }) => !ok)` (as `failed`).
- **For each `row` in `failed`:**
  - Calls `console.log(formatResult(row))`.
- Sets `kind` to `"complete seed"` when `seedDirectory`, otherwise `partialDirectory ? "partial seed" : "empty delta"`.
- Calls `console.log(`proof shard ${shard} of ${shards}: ${assignment.modules.length} specs, ${r…`.
- Returns `failed.length ? 1 : 0`.

*Source: [commands.ts:739–754](../../../../packages/vibestack/src/commands.ts#L739-L754)*

### `runCiTypecheckReceipt(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Awaits `import("./util.ts")` (as `{ writeTypecheckReceipt }`).
- Calls `readFlag(args, "--compiler")` (as `compilerArg`).
- Finds the matching item in `args` ((arg, i) => !arg.startsWith("-") && args[i - 1] !== "--comp…) (as `targetArg`).
- Sets `dir` to `path.resolve(root, targetArg)` when `targetArg`, otherwise `root`.
- Sets `compiler` to `undefined`.
- **If** `compilerArg` is "tsc" or `compilerArg` is "vibelang":
  - Updates `compiler = compilerArg`.
- **Otherwise:**
  - **If** `compilerArg` is missing:
    - Updates `compiler = loadConfig(dir).stages.types === "tsc" ? "tsc" : "vibelang"`.
  - **Otherwise:**
    - Throws `Error`.
- Calls `writeTypecheckReceipt(dir, compiler)` (as `wrote`).
- If `wrote` is missing or false, calls `console.log(`ci typecheck-receipt: skipped (inputs not fingerprintable for ${dir})`)`.
- Returns `0`.

*Source: [commands.ts:756–774](../../../../packages/vibestack/src/commands.ts#L756-L774)*

### `runCiCommand(root, args, prepareSimulationReceipts, prepareProofReceipts?)`

*Takes `root` (`string`), `args` (`string[]`), `prepareSimulationReceipts` (`SimulationPrepFn`), and optional `prepareProofReceipts` (`ProofPrepFn`); asynchronously returns `Promise<number>`.*

- Sets `[sub, ...rest]` to `args`.
- If `sub` is "precompute-simulations", returns the result of `runCiPrecomputeSimulations(root, rest, prepareSimulationReceipts)`.
- **If** `sub` is "precompute-proofs":
  - Throws `Error` if `prepareProofReceipts` is missing or false.
  - Returns the result of `runCiPrecomputeProofs(root, rest, prepareProofReceipts)`.
- If `sub` is "cache", returns the result of `runCiCache(root, rest)`.
- If `sub` is "typecheck-receipt", returns the result of `runCiTypecheckReceipt(root, rest)`.
- **If** `sub` is "chromium":
  - Awaits `import("./chromium.ts")` (as `{ installChromium, prepareChromiumShell…`).
  - Sets `mode` to `rest[0] ?? "both"`.
  - **If** `mode` is "--prepare-shell":
    - If `!await prepareChromiumShell()`, awaits `installChromium("both", root)`.
    - Returns `0`.
  - Throws `Error` if `mode` is not "both" and `mode` is not "full" and `mode` is not "shell".
  - Awaits `installChromium(mode, root)`.
  - Returns `0`.
- Throws `Error`.

*Source: [commands.ts:776–810](../../../../packages/vibestack/src/commands.ts#L776-L810)*

### `attachAndPropagateExit(exe, args, cwd, label)`

*Takes `exe` (`string`), `args` (`string[]`), `cwd` (`string`), and `label` (`string`).*

Calls `startAttached(exe, args, cwd)` (as `child`), calls `child.once("error", (error) => { console.error(`${label} could not be started: ${error.…`, and calls `child.on("exit", (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); })`.

*Source: [commands.ts:812–821](../../../../packages/vibestack/src/commands.ts#L812-L821)*

### `launchStudio(root, args)`

*Takes `root` (`string`) and `args` (`string[]`).*

- Sets `envPath` to `process.env.VIBESTACK_STUDIO_PATH`.
- **If** `envPath`:
  - Calls `path.resolve(envPath)` (as `resolved`).
  - **If** `resolved` ends with `".js"` or `resolved` ends with `".mjs"` or `resolved` ends with `".ts"`:
    - Calls `attachAndPropagateExit(process.execPath, [resolved, ...args], root, "studio")`.
  - **Otherwise:**
    - Calls `attachAndPropagateExit(resolved, args, root, "studio")`.
  - Returns.
- Calls `path.resolve(import.meta.dirname, "../../studio/dist/server.mjs")` (as `siblingServer`).
- **If** `fs.existsSync(siblingServer)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingServer, ...args], root, "studio")`.
  - Returns.
- Calls `findBin("vibestack-studio", root)` (as `localBin`).
- **If** `localBin`:
  - Calls `attachAndPropagateExit(localBin, args, root, "studio")`.
  - Returns.
- Calls `onPath("vibestack-studio")` (as `globalBin`).
- **If** `globalBin`:
  - Calls `attachAndPropagateExit(globalBin, args, root, "studio")`.
  - Returns.
- Reads `void runOwnRelease("vibestack-studio", root, args, "studio")`.

*Source: [commands.ts:823–854](../../../../packages/vibestack/src/commands.ts#L823-L854)*

### `launchCreate(root, args)`

*Takes `root` (`string`) and `args` (`string[]`).*

- Calls `path.resolve(import.meta.dirname, "../../create-vibestack/dist/cli.js")` (as `siblingDist`).
- Calls `path.resolve(import.meta.dirname, "../../create-vibestack/src/cli.ts")` (as `siblingSrc`).
- **If** `fs.existsSync(siblingDist)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingDist, ...args], root, "create-vibestac…`.
  - Returns.
- **If** `fs.existsSync(siblingSrc)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingSrc, ...args], root, "create-vibestack…`.
  - Returns.
- Calls `findBin("create-vibestack", root)` (as `localBin`).
- **If** `localBin`:
  - Calls `attachAndPropagateExit(localBin, args, root, "create-vibestack")`.
  - Returns.
- Calls `onPath("create-vibestack")` (as `globalBin`).
- **If** `globalBin`:
  - Calls `attachAndPropagateExit(globalBin, args, root, "create-vibestack")`.
  - Returns.
- Reads `void runOwnRelease("create-vibestack", root, args, "create-vibestack")`.

*Source: [commands.ts:856–881](../../../../packages/vibestack/src/commands.ts#L856-L881)*

### `runOwnRelease(pkg, root, args, label)`

Runs `pkg` from the tarball of the release this Vibestack came from: a release's tarballs never change, where pnpm and npx keep whatever they first downloaded from the moving `latest` URL.

*Takes `pkg` (`Exclude<ReleasePackage, "vibestack">`), `root` (`string`), `args` (`string[]`), and `label` (`string`).*

- Awaits `import("./upgrade.ts")` (as `{ versionedReleaseTarballUrl }`).
- Calls `versionedReleaseTarballUrl(pkg, resolvePackageAssets().version)` (as `tarball`).
- **If** `onPath("pnpm")`:
  - Calls `attachAndPropagateExit("pnpm", ["dlx", `--package=${tarball}`, pkg, ...args], root, lab…`.
- **Otherwise:**
  - Calls `attachAndPropagateExit("npx", ["--yes", `--package=${tarball}`, pkg, ...args], root, la…`.

*Source: [commands.ts:887–892](../../../../packages/vibestack/src/commands.ts#L887-L892)*
