# commands.ts

*Source: [packages/vibestack/src/commands.ts](../../../../packages/vibestack/src/commands.ts) · TypeScript · rev `b6a2e8890a7e`*

## Data Shapes & Contracts

### `CommandResult` *(Data Shape)* · [commands.ts:22–28](../../../../packages/vibestack/src/commands.ts#L22-L28)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required |
| **stage** | text | required |
| **summary** | text | required |
| **detail** | text | required |
| **where** | text | optional |

### `PhaseEvent` *(Data Shape)* · [commands.ts:235–240](../../../../packages/vibestack/src/commands.ts#L235-L240)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **phase** | text | required |
| **event** | "start" or "end" | required |
| **elapsedMs** | number | required |

### `CiCacheSyncOptions` *(Data Shape)* · [commands.ts:590–599](../../../../packages/vibestack/src/commands.ts#L590-L599)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **action** | "pull" or "push" | required, read-only |
| **apiUrl** | text | required, read-only |
| **token** | text | required, read-only |
| **slug** | text | optional, read-only |
| **repoKey** | text | required, read-only |
| **timeoutMs** | number | optional, read-only |
| **depotRoot** | text | optional, read-only |

### `CiCacheSyncResult` *(Data Shape)* · [commands.ts:601–614](../../../../packages/vibestack/src/commands.ts#L601-L614)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **action** | "pull" or "push" | required, read-only |
| **repoKey** | text | required, read-only |
| **seeded** | number | required, read-only |
| **harvested** | number | required, read-only |
| **pulled** | number | required, read-only |
| **pulledBytes** | number | required, read-only |
| **pushed** | number | required, read-only |
| **pushedBytes** | number | required, read-only |
| **landed** | number | required, read-only |
| **rejected** | number | required, read-only |
| **merged** | number | required, read-only |
| **trouble** | text or none | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`SimulationPrepFn`** | interface | value | [commands.ts:30–36](../../../../packages/vibestack/src/commands.ts#L30-L36) |
| **`ProofPrepFn`** | interface | value | [commands.ts:582–588](../../../../packages/vibestack/src/commands.ts#L582-L588) |

## Behavior

### `USAGE`

*Returns text.*

Sets the usage (`USAGE`) to ``usage: spec <command>\n\n${COMMANDS.map(([name, args, does]) => ` ${`${name} ${arg…`.

*Source: [commands.ts:72](../../../../packages/vibestack/src/commands.ts#L72)*

### `parseInitArgs(args)`

*Takes `args` (list of text); returns `{ dir?: string; options: InitOptions; }`.*

- Sets the options to an empty object.
- Sets the exclude to an empty list.
- Sets the directory to nothing (`undefined`).
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - When the argument is "--yes" or the argument is "-y":
    - Updates `options.yes = true`.
  - Otherwise:
    - When the argument is "--lang" or the argument starts with "--lang=":
      - Sets the value to `args[++i]` when the argument is "--lang", otherwise `arg.slice("--lang=".length)`.
      - Throws an error if the value is missing or the init langs (`INIT_LANGS`) does not contain the value.
      - Updates `options.lang = value as TargetLang`.
    - Otherwise:
      - When the argument is "--mode" or the argument starts with "--mode=":
        - Sets the value to `args[++i]` when the argument is "--mode", otherwise `arg.slice("--mode=".length)`.
        - Throws an error if the value is not "vibelang" and the value is not "typescript" and the value is not "specs-only".
        - Updates `options.mode = value as VibestackMode`.
      - Otherwise:
        - When the argument is "--exclude" or the argument starts with "--exclude=":
          - Sets the value to `args[++i]` when the argument is "--exclude", otherwise `arg.slice("--exclude=".length)`.
          - Throws an error if the value is missing.
          - Appends `...value.split(",").map((part) => part.trim()).filter(Boole…` to the exclude.
        - Otherwise:
          - When the argument does not start with "-" and the directory is missing:
            - Updates the directory to the argument.
          - Otherwise:
            - Throws an error (`init: unexpected argument ${arg}`).
- When `options.lang` and `options.mode`:
  - Throws an error if the non js init langs (`NON_JS_INIT_LANGS`) already contains the options' language and the options' mode is "vibelang" or the options' mode is "typescript".
  - Throws an error if the options' language is "vibelang" and the options' mode is not "vibelang".
  - Throws an error (`init: --lang ts cannot be combined with --mode ${options.mode}`) if the options' language is "ts" and the options' mode is not "typescript".
  - Throws an error if the options' language is "specs-only" and the options' mode is not "specs-only".
- If `exclude.length`, updates `options.exclude = exclude`.
- Returns `dir` and `options`.

*Source: [commands.ts:74–119](../../../../packages/vibestack/src/commands.ts#L74-L119)*

### `parseUpgradeArgs(args)`

*Takes `args` (list of text); returns `{ version?: string; dryRun: boolean; from?: string; force: boolean; finish: boolean; fromVersion?: string; }`.*

```mermaid
flowchart TD
    s1(["parseUpgradeArgs"])
    s2["Set version"]
    s1 --> s2
    s3["Set dry run"]
    s2 --> s3
    s4["Set from"]
    s3 --> s4
    s5["Set force"]
    s4 --> s5
    s6["Set finish"]
    s5 --> s6
    s7["Set from version"]
    s6 --> s7
    s8["For let i = 0; i args.length; i++"]
    s7 --> s8
    s9(["Return { version, dryRun, from, force, fin…"])
    s8 --> s9
```

- Sets the version to nothing (`undefined`).
- Sets the dry run to false.
- Sets the from to nothing (`undefined`).
- Sets the force to false.
- Sets the finish to false.
- Sets the from version to nothing (`undefined`).
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - When the argument is "--dry-run":
    - Updates the dry run to true.
  - Otherwise:
    - When the argument is "--force":
      - Updates the force to true.
    - Otherwise:
      - When the argument is "--finish":
        - Updates the finish to true.
      - Otherwise:
        - When the argument is "--from-version" or the argument starts with "--from-version=":
          - Updates the from version to whether the argument is `"--from-version" ? args[++i] : arg.slice("--from-ve…`.
          - Throws an error ("upgrade: --from-version requires a version") if the from version is missing.
        - Otherwise:
          - When the argument is "--from" or the argument starts with "--from=":
            - Updates the from to whether `arg === "--from" ? args[++i] : arg.slice("--from=".length)`.
            - Throws an error ("upgrade: --from requires a path") if the from is missing.
          - Otherwise:
            - When the argument does not start with "-" and the version is missing:
              - Updates the version to the argument.
            - Otherwise:
              - Throws an error (`upgrade: unexpected argument ${arg}`).
- Returns an object containing `version`, `from`, `finish`, and `fromVersion`.

*Source: [commands.ts:121–146](../../../../packages/vibestack/src/commands.ts#L121-L146)*

### `showMisses(entries, misses, parts)`

*Accepts props `entries`, `misses`, and `parts`; returns text.*

- Sets the latest to `new Map(misses.flatMap(({ changed }) => changed.map((c) => [c.part, c] as const)))`.
- Helper **`short(value)`** — Returns whether `value === undefined ? "(none)" : value.length > 72 ? `${value.slice(0, 69)}...` : value`.
- Transforms each item of `Object.entries(parts).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))`.
- Joins `[`${misses.length} of ${entries} entries were produced again for a changed key`, ...rows]` with "\n".

*Source: [commands.ts:148–154](../../../../packages/vibestack/src/commands.ts#L148-L154)*

### `starterSpec(name, fence?)`

*Takes `name` (text) and optional `fence` (text); returns text.*

Returns ``# ${name} What the application is for, in a sentence or two. Replace the story and its r…`.

*Source: [commands.ts:156–189](../../../../packages/vibestack/src/commands.ts#L156-L189)*

### `createNewSpec(root, name, helpers)`

*Takes `root` (text), `name` (text), and `helpers` (`{ badSpecName: (part: string) => string | undefined; specFi…`); returns text.*

```mermaid
flowchart TD
    s1(["createNewSpec"])
    s2["Set parts"]
    s1 --> s2
    s3["For each part in parts"]
    s2 --> s3
    s4["Set spec directory"]
    s3 --> s4
    s5["Joins [specDir, ...parts, index.md] with /"]
    s4 --> s5
    s6["Finds the matching item in helpers.specFiles(…"]
    s5 --> s6
    s7{"the collision exists?"}
    s6 --> s7
    s8["Fail: an error"]
    s7 -- "Yes" --> s8
    s9["Set directory"]
    s7 --> s9
    s10["For each part in [...specDir.split(/), ...par…"]
    s9 --> s10
    s11["Builds path from root / file"]
    s10 --> s11
    s12{"fs.existsSync(target)?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return file"])
    s12 --> s14
```

- Sets the parts to an empty list when the name is "index" or the name is missing, otherwise `name.split("/")`.
- Walks through each part in the parts:
  - Calls `helpers.badSpecName(part)`.
  - Throws an error (`spec new ${name}: ${bad}`) if the bad exists.
- Sets the spec directory to `loadConfig(root).spec.dir`.
- Joins `[specDir, ...parts, "index.md"]` with "/".
- Finds the entry in `helpers.specFiles(root)` where the existing is not the file and `helpers.specName(existin…`.
- Throws an error if the collision exists.
- Sets the directory to the root.
- Walks through each part in `[...specDir.split("/"), ...parts]`:
  - Updates the directory to `path.join(directory, part)`.
  - Throws an error (`${file}: spec directories may not be symlinks`) if `fs.existsSync(directory)` and `fs.lstatSync(directory).isSymbolicLink()`.
  - Creates directory `directory`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(target)`:
  - Throws an error (`${file} already exists; nothing was written`) if `fs.lstatSync(target).isSymbolicLink()` or `parts.length` or `fs.readFileSync(target, "utf8")` is not "".
  - Writes file `target`.
- Otherwise:
  - Writes file `target`.
- Returns the file.

*Source: [commands.ts:191–222](../../../../packages/vibestack/src/commands.ts#L191-L222)*

### `formatResult(ok, stage, summary, detail)`

*Accepts props `ok`, `stage`, `summary`, and `detail`; returns text.*

Returns whether ``${stage` is `"skipped" ? "-" : ok ? "✓" : "✗"} ${stage.padEnd(9)} ${summary}${detail ? "\…`.

*Source: [commands.ts:224–225](../../../../packages/vibestack/src/commands.ts#L224-L225)*

### `toCommandResult(dir, [ok, stage, summary, detail = "…)`

*Takes `dir` (text) and `[ok, stage, summary, detail = "…` (`Reported`); returns `CommandResult`.*

Returns an object containing `ok`, `summary`, `summary`, and `detail`.

*Source: [commands.ts:227–233](../../../../packages/vibestack/src/commands.ts#L227-L233)*

### `startPhaseTimings()`

*Returns function returning text.*

```mermaid
flowchart TD
    s1(["startPhaseTimings"])
    s2["Set starts"]
    s1 --> s2
    s3["Set durations"]
    s2 --> s3
    s4["Set handler(message)"]
    s3 --> s4
    s5["subscribe(vibestack:check:phase, handler)"]
    s4 --> s5
    s6["unsubscribe(vibestack:check:phase, handler)"]
    s5 --> s6
    s7{"the durations' size is missing?"}
    s6 --> s7
    s8["Return"]
    s7 -- "Yes" --> s8
    s9["Maps each item of [...durations.entries()] .s…"]
    s7 --> s9
    s10(["Return \ntimings:\n${rows.join(\n)}"])
    s9 --> s10
```

- Sets the starts to `new Map<string, number>()`.
- Sets the durations to `new Map<string, { startMs: number; durationMs: number }>()`.
- Helper **`handler(message)`:**
  - Sets the evt to the message.
  - Returns if the evt is missing or the evt's phase is not a string.
  - When the evt's event is "start":
    - Saves the evt's phase in the starts.
  - Otherwise:
    - When the evt's event is "end":
      - Sets the began to `starts.get(evt.phase)` (falling back to the evt's elapsed milliseconds).
      - Saves the evt's phase in the durations.
- Calls `subscribe("vibestack:check:phase", handler)`.
- Calls `unsubscribe("vibestack:check:phase", handler)`.
- Returns "" if the durations' size is missing.
- Transforms each item of `[...durations.entries()]
      .sort(([, a], [, b]) => a.startMs - b.startMs)`.
- Returns ``\ntimings:\n${rows.join("\n")}``.

*Source: [commands.ts:242–264](../../../../packages/vibestack/src/commands.ts#L242-L264)*

### `runLockedCommand(root, mode, lockProject, run)`

*Takes `root` (text), `mode` (`TestProfile`), `lockProject` (optional function returning function returning `void)`), and `run` (function returning async list of `CommandResult`); asynchronously returns list of `CommandResult`.*

- Awaits `import("./cache.ts")`.
- Calls `openCache(root)`.
- Sets the release to `lockProject(root, cache)` when the lock project exists, otherwise `() => {}`.
- Runs with guaranteed cleanup:
  - Delegates to `withStableInstallation(() => run({ root, fresh: mode === "nightly", used: new Set() }, …`.
  Always afterwards: calls `release()`.

*Source: [commands.ts:266–280](../../../../packages/vibestack/src/commands.ts#L266-L280)*

### `mapCodeDirs(root, run)`

*Takes `root` (text) and `run` (function returning async list of `Reported`); asynchronously returns list of `CommandResult`.*

Awaits `import("./util.ts")`, calls `codeDirs(root)`, awaits `allDone(dirs.map(run))`, and delegates to `dirs.flatMap((dir, i) => allRows[i].map((r) => toCommandResult(dir, r)))`.

*Source: [commands.ts:282–287](../../../../packages/vibestack/src/commands.ts#L282-L287)*

### `runConformanceCommand(root, moduleName?, mode?, lockProject?)`

*Takes `root` (text), optional `moduleName` (text), optional `mode` (`TestProfile`), and optional `lockProject` (function returning function returning nothing); asynchronously returns yes/no flag.*

- Runs `import("./cache.ts")` and `import("./conform.ts")` and `import("./kinds.ts")` and `import("./parse.ts")` and `import("./simulate.ts")` and `import("./targets/index.ts")` and `import("./testing/profile.ts")` and `import("./units.ts")` and `import("./util.ts")` concurrently.
- Calls `readSpecs(root)`.
- Calls `profile(mode)`.
- Awaits `runLockedCommand(root, mode, lockProject, async (memory, cache) => { const machines = n…`.
- Walks through each `r` in the results:
  - Calls `console.log(formatResult(r))`.
- Checks whether every item in the results satisfies `r.ok`.

*Source: [commands.ts:289–388](../../../../packages/vibestack/src/commands.ts#L289-L388)*

### `runExploreCommand(root, mode?, lockProject?)`

*Takes `root` (text), optional `mode` (`TestProfile`), and optional `lockProject` (function returning function returning nothing); asynchronously returns yes/no flag.*

- Runs `import("./cache.ts")` and `import("./explore.ts")` and `import("./targets/index.ts")` concurrently.
- Awaits `runLockedCommand(root, mode, lockProject, (memory) => mapCodeDirs(root, async (dir) => …`.
- When the results' length is missing:
  - Calls `console.log("- explore no explorable pages found")`.
  - Returns true.
- Walks through each `r` in the results:
  - Calls `console.log(formatResult(r))`.
- Checks whether every item in the results satisfies `r.ok`.

*Source: [commands.ts:390–418](../../../../packages/vibestack/src/commands.ts#L390-L418)*

### `readFlag(args, flag)`

*Takes `args` (list of text) and `flag` (text); returns optional text.*

- For let i = 0; i < args.length; i++:
  - When the entry for `i` in args is the flag:
    - Sets the next to the next entry in the arguments.
    - Throws an error (`flag ${flag} requires a value`) if the next is missing or the next starts with "--" and the next's length exceeds 2.
    - Returns the next.
  - When `args[i].startsWith(`${flag}=`)`:
    - Calls `args[i].slice(flag.length + 1)`.
    - Throws an error (`flag ${flag} requires a value`) if the value is missing.
    - Returns the value.
- Returns nothing (`undefined`).

*Source: [commands.ts:420–436](../../../../packages/vibestack/src/commands.ts#L420-L436)*

### `parseShardWeights(file)`

*Takes `file` (text); returns map from text to number.*

```mermaid
flowchart TD
    s1(["parseShardWeights"])
    s2["Parses fs.readFileSync(file, utf8) as JSON"]
    s1 --> s2
    s3{"the raw is not an object or the raw is not …?"}
    s2 --> s3
    s4["Fail: an error"]
    s3 -- "Yes" --> s4
    s5["Set weights"]
    s3 --> s5
    s6["For each [key, value] in Object.entries(raw)"]
    s5 --> s6
    s7(["Return weights"])
    s6 --> s7
```

- Parses `fs.readFileSync(file, "utf8")` as JSON.
- Throws an error if the raw is not an object or the raw is not set or the raw is an array.
- Sets the weights to an empty object.
- Walks through each entry (`key` and `value`) in `Object.entries(raw)`:
  - Throws an error (`${file}: weight for "${key}" must be a positive finite number`) if the value is not a number or the value is not finite or the value is at most 0.
  - Updates `weights[key] = value`.
- Returns the weights.

*Source: [commands.ts:438–451](../../../../packages/vibestack/src/commands.ts#L438-L451)*

### `isLikelySimulatable(spec)`

*Takes `spec` (`Spec`); returns yes/no flag.*

Checks whether any item in the spec's rules satisfies `/\b(?:pure\s+def|def|pure\s+val\s+initial|val\s+init…`.

*Source: [commands.ts:453–455](../../../../packages/vibestack/src/commands.ts#L453-L455)*

### `specShardWeight(spec, weights?)`

*Takes `spec` (`Spec`) and optional `weights` (`Readonly<Record<string, number>>`); returns number.*

Sets the configured to `weights?.[spec.name]` (falling back to `weights?.[spec.file]`), returns the configured if the configured is present, returns 0 if the spec is not a likely simulatable, and takes the larger of `1` and `spec.rules.length * 2 + spec.imports.length + M…`.

*Source: [commands.ts:457–462](../../../../packages/vibestack/src/commands.ts#L457-L462)*

### `assignWeightedShard(specs, shard, shards, weightFn)`

*Takes `specs` (list of `Spec`), `shard` (number), `shards` (number), and `weightFn` (function returning number); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

```mermaid
flowchart TD
    s1(["assignWeightedShard"])
    s2["Array.from({ length: shards }, () = ({ weight…"]
    s1 --> s2
    s3["Set weight of"]
    s2 --> s3
    s4["Sorts [...specs]"]
    s3 --> s4
    s5["For each spec in ordered"]
    s4 --> s5
    s6["Set chosen"]
    s5 --> s6
    s7(["Return { modules: chosen.specs.map(({ name…"])
    s6 --> s7
```

- Calls `Array.from({ length: shards }, () => ({ weight: 0, specs: [] as Spec[] }))`.
- Sets the weight of to `new Map(specs.map((spec) => [spec, weightFn(spec)]))`.
- Sorts `[...specs]`.
- Walks through each spec in the ordered:
  - Sets the target to the first item in the bins.
  - For let i = 1; i < bins.length; i++:
    - If `bins[i]!.weight < target.weight`, updates the target to `bins[i]!`.
  - Updates `target.weight += weightOf.get(spec)!`.
  - Appends the spec to the target's specs.
- Sets the chosen to the previous entry in the bins.
- Returns an object containing `modules`, `name`, and `estimatedWeight`.

*Source: [commands.ts:464–490](../../../../packages/vibestack/src/commands.ts#L464-L490)*

### `parseShardCli(root, args)`

*Takes `root` (text) and `args` (list of text); returns `{ shard: number; shards: number; weights?: Record<string, number>; listOnly: boolean; outParent: string; githubOutput?: string; }`.*

- Parses `readFlag(args, "--shard") ?? process.env.SHARD ?? "1"` as a number.
- Parses `readFlag(args, "--shards") ?? process.env.SHARDS ?? "1"` as a number.
- Throws an error (`invalid shard parameters: shard=${shard}, shards=${shards}`) if the shard is not an integer or the shards is not an integer or the shard is below 1 or the shards is below 1 or the shard exceeds the shards.
- Calls `readFlag(args, "--weights")`.
- Sets the weights to `parseShardWeights(path.resolve(root, weightsArg))` when the weights argument exists, otherwise nothing (`undefined`).
- Calls `args.includes("--list")`.
- Resolves path from `root` / `readFlag(args, "--out") ?? process.env.…`.
- Sets the github output to `readFlag(args, "--github-output")` (falling back to the process's environment github output).
- Returns `shard`, `shards`, `weights`, `listOnly`, `outParent`, and `githubOutput`.

*Source: [commands.ts:492–504](../../../../packages/vibestack/src/commands.ts#L492-L504)*

### `assignSimulationShard(specs, shard, shards, weights?)`

*Takes `specs` (list of `Spec`), `shard` (number), `shards` (number), and optional `weights` (`Readonly<Record<string, number>>`); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

Delegates to `assignWeightedShard(specs, shard, shards, (spec) => specShardWeight(spec, weights))`.

*Source: [commands.ts:506–507](../../../../packages/vibestack/src/commands.ts#L506-L507)*

### `printShardListing(shard, shards, totalSpecs, assignment)`

*Takes `shard` (number), `shards` (number), `totalSpecs` (number), and `assignment` (`{ readonly modules: string[]; readonly estimatedWeight: num…`); returns number.*

Calls `console.log(JSON.stringify({ shard, shards, totalSpecs, estimatedWeight: assignment.est…`, then returns 0.

*Source: [commands.ts:509–512](../../../../packages/vibestack/src/commands.ts#L509-L512)*

### `runCiPrecomputeSimulations(root, args, prepareSimulationReceipts)`

*Takes `root` (text), `args` (list of text), and `prepareSimulationReceipts` (`SimulationPrepFn`); asynchronously returns number.*

- Runs `import("./parse.ts")` and `import("./util.ts")` concurrently.
- Calls `parseShardCli(root, args)`.
- Calls `readSpecs(root)`.
- Calls `assignSimulationShard(specs, shard, shards, weights)`.
- If the list only exists, delegates to `printShardListing(shard, shards, specs.length, assignment)`.
- Calls `cacheDirectory(root)`.
- Helper **`aggregate(name)`** — Delegates to `/^simulate-[a-f0-9]{24}\.json\.(?:zst|gz)$/.test(name)`.
- Helper **`listSimulations()`** — Returns `fs.existsSync(cacheDir) ? fs.globSync("simulate-*.json.*", { cwd: cacheDir }) .filter((na…`.
- Sets the restored to `new Map<string, string>()`.
- Walks through each name in `listSimulations()`:
  - Tries to saves the name in the restored; if that fails, handles it with ``.
- Sets the names to the assignment's modules.
- Creates directory `outParent`.
- Awaits `prepareSimulationReceipts(root, specs, names, outParent)`.
- Sets the checkpoint to the seed directory (falling back to the partial directory).
- Sets the transfer to the checkpoint (falling back to `fs.mkdtempSync(path.join(outParent, "simulation-delta-"))`).
- When the checkpoint is missing:
  - Walks through each name in `listSimulations()`:
    - If the restored does not contain the name, calls `fs.copyFileSync(path.join(cacheDir, name), path.join(transfer, name))`.
- Otherwise:
  - When `process.env.CACHE_PREFIX` and the github output exists:
    - Transforms each item of `fs.readdirSync(checkpoint).sort()`.
    - When `contents.some(([name, hash]) => aggregate(name) && restored.get(name) !== hash)`:
      - Calls `createHash("sha256").update(JSON.stringify(contents)).digest("hex")`.
      - Sets the prefix to ``${process.env.CACHE_PREFIX}${fingerprint}-``.
      - When `!(process.env.RESTORED_KEY ?? "").startsWith(prefix)`:
        - Sets the key to ``${prefix}${process.env.GITHUB_RUN_ID ?? "0"}-${process.env.GITHUB_RUN_ATTEMPT ?? "…`.
        - Builds a temporary path alongside the destination.
        - Sets the staged ok to false.
        - Tries the following:
          - When `path.resolve(checkpoint)` is not `path.resolve(staged)`:
            - Calls `fs.rmSync(staged, { recursive: true, force: true })`.
            - Calls `fs.renameSync(checkpoint, staged)`.
            - If `path.basename(checkpoint)` is "seed", calls `fs.rmSync(path.dirname(checkpoint), { recursive: true, force: true })`.
          - Updates the transfer to the staged.
          - Updates the staged ok to true.
          If `error (error)` occurs:
            - Calls `console.log(`::warning::Could not stage the simulation cache: ${(error as Error).messag…`.
        - When the staged ok exists:
          - Tries to call `fs.appendFileSync(githubOutput, `cache-key=${key}\ncache-prefix=${prefix}\n`)`; if that fails, calls `console.log(`::warning::Could not write simulation cache outputs: ${(error as Error).me…`.
- If the github output exists, calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
- Filters the results to items `({ ok }) => !ok`.
- Walks through each row in the failed:
  - Calls `console.log(formatResult(row))`.
- Sets the kind to "complete seed" when the seed directory exists, otherwise `partialDirectory ? "partial seed" : "new aggregat…`.
- Calls `console.log(`shard ${shard} of ${shards}: ${names.length} specs, ${results.length} resu…`.
- Returns `failed.length ? 1 : 0`.

*Source: [commands.ts:514–580](../../../../packages/vibestack/src/commands.ts#L514-L580)*

### `syncSpecCacheRemote(options)`

*Takes `options` (`CiCacheSyncOptions`); asynchronously returns `CiCacheSyncResult`.*

- Runs `import("./remote/depot.ts")` and `import("./remote/warm.ts")` concurrently.
- Sets `{ root, action, apiUrl, token, slug, re…` to the options.
- Sets the timeout milliseconds to the options' timeout milliseconds (falling back to `120_000`).
- Sets the depot directory to the options' depot root (falling back to `path.join(root, ".cache", "spec-cache-depot")`).
- Creates directory `depotDir`.
- Sets the depot to `{ root: depotDir, store: "copied" }`.
- Calls `depotPaths(depot, repoKey)`.
- Creates directory `paths.pool`.
- Sets the remote to an object containing `apiUrl`, `mode`, and `slug`.
- Sets the node version to `process.versions.node.split(".")[0]`.
- Sets the harvested to 0.
- Sets the seeded to 0.
- If the action is "push", updates the harvested to `await harvest(paths, root, depot.store, "rw")`.
- Awaits `pullPool( { depot, repoKey, node: nodeVersion, packs: remote }, new Promise<never>(() =…`.
- If the action is "pull", updates the seeded to `seedPool(paths.pool, root, depot.store)`.
- Returns an object containing `action`, `seeded`, `pulled`, and `pulledBytes`.

*Source: [commands.ts:616–657](../../../../packages/vibestack/src/commands.ts#L616-L657)*

### `resolveRemoteCacheConfig(root, args)`

*Takes `root` (text) and `args` (list of text); asynchronously returns `{ apiUrl?: string; token?: string; slug?: string; repoKey: string; }`.*

```mermaid
flowchart TD
    s1(["resolveRemoteCacheConfig"])
    s2["import(./util.ts)"]
    s1 --> s2
    s3["Set API URL"]
    s2 --> s3
    s4["Set token"]
    s3 --> s4
    s5["Set slug"]
    s4 --> s5
    s6{"the API URL is missing?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the token is missing?"}
    s6 --> s8
    s9["Builds path from os.homedir() / .config / v…"]
    s8 -- "Yes" --> s9
    s10["(() = { try { return manifest(root).name; } c…"]
    s8 --> s10
    s11["Set repository key"]
    s10 --> s11
    s12(["Return { apiUrl, token, slug, repoKey }"])
    s11 --> s12
```

- Awaits `import("./util.ts")`.
- Sets the API URL to `readFlag(args, "--api")` (falling back to the process's environment turbo API).
- Sets the token to `readFlag(args, "--token")` (falling back to the process's environment turbo token).
- Sets the slug to readFlag(args, "--team") ?? process.env.TURBO_TEAM ?? "vibestack.
- When the API URL is missing:
  - Walks through each candidate in `[path.join(root, "turbo.json"), path.join(root, ".turbo", "…`:
    - Tries the following:
      - Parses `fs.readFileSync(candidate, "utf8")` as JSON.
      - When `typeof parsed.remoteCache?.apiUrl` is "string" and `parsed.remoteCache.apiUrl`:
        - Updates the API URL to the parsed's remote cache API URL.
        - Exits the loop.
      - When the parsed's apiurl is a string and `parsed.apiurl`:
        - Updates the API URL to the parsed's apiurl.
        - Exits the loop.
      On failure: handles it with ``.
- When the token is missing:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Parses `fs.readFileSync(credsPath, "utf8")` as JSON.
    - If the API URL is missing and the creds' API URL is a string, updates the API URL to the creds' API URL.
    - If the API URL exists and the creds' API URL is the API URL, updates the token to the creds' write token (falling back to the creds' box token).
    On failure: handles it with ``.
- Calls `(() => { try { return manifest(root).name; } catch { return undefined; } })()`.
- Sets the repository key to `readFlag(args, "--repo-key") ?? process.env.VIBESTACK_CACHE_REPO_KEY ?? process.env…`.
- Returns `apiUrl`, `token`, `slug`, and `repoKey`.

*Source: [commands.ts:659–687](../../../../packages/vibestack/src/commands.ts#L659-L687)*

### `runCiCache(root, args)`

*Takes `root` (text) and `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runCiCache"])
    s2["Set [action, ...rest]"]
    s1 --> s2
    s3{"the action is neither pull nor push?"}
    s2 --> s3
    s4["Fail: an error"]
    s3 -- "Yes" --> s4
    s5["rest.includes(--json)"]
    s3 --> s5
    s6["readFlag(rest, --timeout)"]
    s5 --> s6
    s7["Set timeout milliseconds"]
    s6 --> s7
    s8{"the timeout argument is present?"}
    s7 --> s8
    s9["Number(timeoutArg)"]
    s8 -- "Yes" --> s9
    s10["resolveRemoteCacheConfig(root, rest)"]
    s8 --> s10
    s11{"the API URL is missing or the token is miss…?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["syncSpecCacheRemote({ root, action, apiUrl, t…"]
    s11 --> s13
    s14{"the JSON exists?"}
    s13 --> s14
    s15["console.log(JSON.stringify(result))"]
    s14 -- "Yes" --> s15
    s16(["Return 0"])
    s14 --> s16
```

- Sets `[action, ...rest]` to the arguments.
- Throws an error if the action is neither "pull" nor "push".
- Calls `rest.includes("--json")`.
- Calls `readFlag(rest, "--timeout")`.
- Sets the timeout milliseconds to `120_000`.
- When the timeout argument is present:
  - Parses the timeout argument as a number.
  - Throws an error (`invalid --timeout: ${timeoutArg}`) if the parsed timeout is not finite or the parsed timeout is at most 0.
  - Updates the timeout milliseconds to `parsedTimeout * 1000`.
- Awaits `resolveRemoteCacheConfig(root, rest)`.
- When the API URL is missing or the token is missing:
  - Sets the reason to "TURBO_API (or turbo.json remoteCache.apiUrl) is not configured" when the API URL is missing, otherwise TURBO….
  - When the JSON exists:
    - Calls `console.log(JSON.stringify({ skipped: true, action, reason }))`.
  - Otherwise:
    - Calls `console.log(`ci cache ${action}: skipped (${reason})`)`.
  - Returns 0.
- Awaits `syncSpecCacheRemote({ root, action, apiUrl, token, slug, repoKey, timeoutMs })`.
- When the JSON exists:
  - Calls `console.log(JSON.stringify(result))`.
- Otherwise:
  - Awaits `import("./remote/packs.ts")`.
  - Sets the summary to whether the action is `"pull" ? `pulled ${result.pulled} pack(s) (${result.pulledBytes} B), lan…`.
  - Calls `console.log(`ci cache ${action}: ${summary}${result.trouble ? ` [warning: ${result.trou…`.
- Returns 0.

*Source: [commands.ts:689–720](../../../../packages/vibestack/src/commands.ts#L689-L720)*

### `proofShardWeight(spec, root, weights?)`

*Takes `spec` (`Spec`), `root` (text), and optional `weights` (`Readonly<Record<string, number>>`); returns number.*

```mermaid
flowchart TD
    s1(["proofShardWeight"])
    s2["Set configured"]
    s1 --> s2
    s3{"the configured is present?"}
    s2 --> s3
    s4["Return configured"]
    s3 -- "Yes" --> s4
    s5["spec.file.replace(/\.md$/, .proof.dfy)"]
    s3 --> s5
    s6["Builds path from root / proofFile"]
    s5 --> s6
    s7["Set proof lines"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["Set has rules"]
    s8 --> s9
    s10{"the has rules is missing?"}
    s9 --> s10
    s11["Return 0"]
    s10 -- "Yes" --> s11
    s12["takes the larger of 1 and spec.rules.length *…"]
    s10 --> s12
```

- Sets the configured to `weights?.[spec.name]` (falling back to `weights?.[spec.file]`).
- Returns the configured if the configured is present.
- Calls `spec.file.replace(/\.md$/, ".proof.dfy")`.
- Builds a temporary path alongside the destination.
- Sets the proof lines to 0.
- Tries to if `fs.existsSync(proofPath)`, updates the proof lines to `fs.readFileSync(proofPath, "utf8").split("\n").length`; if that fails, handles it with ``.
- Sets the has rules to whether the spec's rules is non-empty or the proof lines exceeds 0.
- Returns 0 if the has rules is missing.
- Takes the larger of `1` and `spec.rules.length * 3 + Math.ceil(proofLines / …`.

*Source: [commands.ts:722–734](../../../../packages/vibestack/src/commands.ts#L722-L734)*

### `assignProofShard(specs, root, shard, shards, weights?)`

*Takes `specs` (list of `Spec`), `root` (text), `shard` (number), `shards` (number), and optional `weights` (`Readonly<Record<string, number>>`); returns `{ readonly modules: string[]; readonly estimatedWeight: number; }`.*

Delegates to `assignWeightedShard(specs, shard, shards, (spec) => proofShardWeight(spec, root, weight…`.

*Source: [commands.ts:736–737](../../../../packages/vibestack/src/commands.ts#L736-L737)*

### `runCiPrecomputeProofs(root, args, prepareProofReceipts)`

*Takes `root` (text), `args` (list of text), and `prepareProofReceipts` (`ProofPrepFn`); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runCiPrecomputeProofs"])
    s2["import(./parse.ts)"]
    s1 --> s2
    s3["parseShardCli(root, args)"]
    s2 --> s3
    s4["readSpecs(root)"]
    s3 --> s4
    s5["assignProofShard(specs, root, shard, shards, …"]
    s4 --> s5
    s6{"the list only exists?"}
    s5 --> s6
    s7["printShardListing(shard, shards, specs.leng…"]
    s6 -- "Yes" --> s7
    s8["Creates directory outParent"]
    s6 --> s8
    s9["prepareProofReceipts(root, specs, assignment.…"]
    s8 --> s9
    s10["Set transfer"]
    s9 --> s10
    s11{"the github output exists?"}
    s10 --> s11
    s12["fs.appendFileSync(githubOutput, directory=$…"]
    s11 -- "Yes" --> s12
    s13["Filters results (({ ok }) = !ok)"]
    s11 --> s13
    s14["For each row in failed"]
    s13 --> s14
    s15["Set kind"]
    s14 --> s15
    s16["console.log(proof shard ${shard} of ${shards}…"]
    s15 --> s16
    s17(["Return failed.length ? 1 : 0"])
    s16 --> s17
```

- Awaits `import("./parse.ts")`.
- Calls `parseShardCli(root, args)`.
- Calls `readSpecs(root)`.
- Calls `assignProofShard(specs, root, shard, shards, weights)`.
- If the list only exists, delegates to `printShardListing(shard, shards, specs.length, assignment)`.
- Creates directory `outParent`.
- Awaits `prepareProofReceipts(root, specs, assignment.modules, outParent)`.
- Sets the transfer to `seedDirectory ?? partialDirectory ?? fs.mkdtempSync(path.join(outParent, "proof-del…`.
- If the github output exists, calls `fs.appendFileSync(githubOutput, `directory=${transfer}\n`)`.
- Filters the results to items `({ ok }) => !ok`.
- Walks through each row in the failed:
  - Calls `console.log(formatResult(row))`.
- Sets the kind to "complete seed" when the seed directory exists, otherwise partialDirectory ? "partial seed" : "empty delta.
- Calls `console.log(`proof shard ${shard} of ${shards}: ${assignment.modules.length} specs, ${r…`.
- Returns `failed.length ? 1 : 0`.

*Source: [commands.ts:739–754](../../../../packages/vibestack/src/commands.ts#L739-L754)*

### `runCiTypecheckReceipt(root, args)`

*Takes `root` (text) and `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runCiTypecheckReceipt"])
    s2["import(./util.ts)"]
    s1 --> s2
    s3["readFlag(args, --compiler)"]
    s2 --> s3
    s4["Finds the matching item in args ((arg, i) = !…"]
    s3 --> s4
    s5["Set directory"]
    s4 --> s5
    s6["Set compiler"]
    s5 --> s6
    s7{"the compiler argument is tsc or the compile…?"}
    s6 --> s7
    s8["compiler = compilerArg"]
    s7 -- "Yes" --> s8
    s9["writeTypecheckReceipt(dir, compiler)"]
    s7 --> s9
    s10{"the wrote is missing?"}
    s9 --> s10
    s11["console.log(ci typecheck-receipt: skipped (…"]
    s10 -- "Yes" --> s11
    s12(["Return 0"])
    s10 --> s12
```

- Awaits `import("./util.ts")`.
- Calls `readFlag(args, "--compiler")`.
- Finds the entry in the arguments `(arg, i) => !arg.startsWith("-") && args[i - 1] !== "--comp…`.
- Sets the directory to `path.resolve(root, targetArg)` when the target argument exists, otherwise the root.
- Sets the compiler to nothing (`undefined`).
- When the compiler argument is "tsc" or the compiler argument is "vibelang":
  - Updates the compiler to the compiler argument.
- Otherwise:
  - When the compiler argument is missing:
    - Updates the compiler to loadConfig(dir).stages.types === "tsc" ? "tsc" : "vibelang.
  - Otherwise:
    - Throws an error.
- Calls `writeTypecheckReceipt(dir, compiler)`.
- If the wrote is missing, calls `console.log(`ci typecheck-receipt: skipped (inputs not fingerprintable for ${dir})`)`.
- Returns 0.

*Source: [commands.ts:756–774](../../../../packages/vibestack/src/commands.ts#L756-L774)*

### `runCiCommand(root, args, prepareSimulationReceipts, prepareProofReceipts?)`

*Takes `root` (text), `args` (list of text), `prepareSimulationReceipts` (`SimulationPrepFn`), and optional `prepareProofReceipts` (`ProofPrepFn`); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runCiCommand"])
    s2["Set [sub, ...rest]"]
    s1 --> s2
    s3{"the sub is precompute-simulations?"}
    s2 --> s3
    s4["runCiPrecomputeSimulations(root, rest, prep…"]
    s3 -- "Yes" --> s4
    s5{"the sub is precompute-proofs?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the sub is cache?"}
    s5 --> s7
    s8["runCiCache(root, rest)"]
    s7 -- "Yes" --> s8
    s9{"the sub is typecheck-receipt?"}
    s7 --> s9
    s10["runCiTypecheckReceipt(root, rest)"]
    s9 -- "Yes" --> s10
    s11{"the sub is chromium?"}
    s9 --> s11
    s12["import(./chromium.ts)"]
    s11 -- "Yes" --> s12
    s13["Fail: an error"]
    s11 --> s13
```

- Sets `[sub, ...rest]` to the arguments.
- If the sub is "precompute-simulations", delegates to `runCiPrecomputeSimulations(root, rest, prepareSimulationReceipts)`.
- When the sub is "precompute-proofs":
  - Throws an error ("precompute-proofs is not wired in this runner") if the prepare proof receipts is missing.
  - Delegates to `runCiPrecomputeProofs(root, rest, prepareProofReceipts)`.
- If the sub is "cache", delegates to `runCiCache(root, rest)`.
- If the sub is "typecheck-receipt", delegates to `runCiTypecheckReceipt(root, rest)`.
- When the sub is "chromium":
  - Awaits `import("./chromium.ts")`.
  - Sets the mode to rest[0] ?? "both.
  - When the mode is "--prepare-shell":
    - If `!await prepareChromiumShell()`, awaits `installChromium("both", root)`.
    - Returns 0.
  - Throws an error if the mode is not "both" and the mode is not "full" and the mode is not "shell".
  - Awaits `installChromium(mode, root)`.
  - Returns 0.
- Throws an error.

*Source: [commands.ts:776–810](../../../../packages/vibestack/src/commands.ts#L776-L810)*

### `attachAndPropagateExit(exe, args, cwd, label)`

*Takes `exe` (text), `args` (list of text), `cwd` (text), and `label` (text).*

- Calls `startAttached(exe, args, cwd)`.
- Helper **`child.once("error")`** — Calls `console.error(`${label} could not be started: ${error.message}`)`, then updates `process.exitCode = 1`.
- Helper **`child.on("exit")`** — Updates `process.exitCode = code ?? (signal ? 1 : 0)`.

*Source: [commands.ts:812–821](../../../../packages/vibestack/src/commands.ts#L812-L821)*

### `launchStudio(root, args)`

*Takes `root` (text) and `args` (list of text).*

```mermaid
flowchart TD
    s1(["launchStudio"])
    s2["Set environment path"]
    s1 --> s2
    s3{"the environment path exists?"}
    s2 --> s3
    s4["Resolves path from envPath"]
    s3 -- "Yes" --> s4
    s5["Resolves path from import.meta.dirname / ../.…"]
    s3 --> s5
    s6{"fs.existsSync(siblingServer)?"}
    s5 --> s6
    s7["attachAndPropagateExit(process.execPath, [s…"]
    s6 -- "Yes" --> s7
    s8["findBin(vibestack-studio, root)"]
    s6 --> s8
    s9{"the local bin exists?"}
    s8 --> s9
    s10["attachAndPropagateExit(localBin, args, root…"]
    s9 -- "Yes" --> s10
    s11["onPath(vibestack-studio)"]
    s9 --> s11
    s12{"the global bin exists?"}
    s11 --> s12
    s13["attachAndPropagateExit(globalBin, args, roo…"]
    s12 -- "Yes" --> s13
    s14["void runOwnRelease(vibestack-studio, root, ar…"]
    s12 --> s14
```

- Sets the environment path to the process's environment vibestack studio path.
- When the environment path exists:
  - Resolves path from `envPath`.
  - When the resolved ends with ".js" or the resolved ends with ".mjs" or the resolved ends with ".ts":
    - Calls `attachAndPropagateExit(process.execPath, [resolved, ...args], root, "studio")`.
  - Otherwise:
    - Calls `attachAndPropagateExit(resolved, args, root, "studio")`.
  - Returns.
- Resolves path from `import.meta.dirname` / `"../../studio/dist/server.mjs"`.
- When `fs.existsSync(siblingServer)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingServer, ...args], root, "studio")`.
  - Returns.
- Calls `findBin("vibestack-studio", root)`.
- When the local bin exists:
  - Calls `attachAndPropagateExit(localBin, args, root, "studio")`.
  - Returns.
- Calls `onPath("vibestack-studio")`.
- When the global bin exists:
  - Calls `attachAndPropagateExit(globalBin, args, root, "studio")`.
  - Returns.
- Reads `void runOwnRelease("vibestack-studio", root, args, "studio")`.

*Source: [commands.ts:823–854](../../../../packages/vibestack/src/commands.ts#L823-L854)*

### `launchCreate(root, args)`

*Takes `root` (text) and `args` (list of text).*

```mermaid
flowchart TD
    s1(["launchCreate"])
    s2["Resolves path from import.meta.dirname / ../.…"]
    s1 --> s2
    s3["Resolves path from import.meta.dirname / ../.…"]
    s2 --> s3
    s4{"fs.existsSync(siblingDist)?"}
    s3 --> s4
    s5["attachAndPropagateExit(process.execPath, [s…"]
    s4 -- "Yes" --> s5
    s6{"fs.existsSync(siblingSrc)?"}
    s4 --> s6
    s7["attachAndPropagateExit(process.execPath, [s…"]
    s6 -- "Yes" --> s7
    s8["findBin(create-vibestack, root)"]
    s6 --> s8
    s9{"the local bin exists?"}
    s8 --> s9
    s10["attachAndPropagateExit(localBin, args, root…"]
    s9 -- "Yes" --> s10
    s11["onPath(create-vibestack)"]
    s9 --> s11
    s12{"the global bin exists?"}
    s11 --> s12
    s13["attachAndPropagateExit(globalBin, args, roo…"]
    s12 -- "Yes" --> s13
    s14["void runOwnRelease(create-vibestack, root, ar…"]
    s12 --> s14
```

- Resolves path from `import.meta.dirname` / `"../../create-vibestack/dist/cli.js"`.
- Resolves path from `import.meta.dirname` / `"../../create-vibestack/src/cli.ts"`.
- When `fs.existsSync(siblingDist)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingDist, ...args], root, "create-vibestac…`.
  - Returns.
- When `fs.existsSync(siblingSrc)`:
  - Calls `attachAndPropagateExit(process.execPath, [siblingSrc, ...args], root, "create-vibestack…`.
  - Returns.
- Calls `findBin("create-vibestack", root)`.
- When the local bin exists:
  - Calls `attachAndPropagateExit(localBin, args, root, "create-vibestack")`.
  - Returns.
- Calls `onPath("create-vibestack")`.
- When the global bin exists:
  - Calls `attachAndPropagateExit(globalBin, args, root, "create-vibestack")`.
  - Returns.
- Reads `void runOwnRelease("create-vibestack", root, args, "create-vibestack")`.

*Source: [commands.ts:856–881](../../../../packages/vibestack/src/commands.ts#L856-L881)*

### `runOwnRelease(pkg, root, args, label)`

Runs `pkg` from the tarball of the release this Vibestack came from: a release's tarballs never change, where pnpm and npx keep whatever they first downloaded from the moving `latest` URL.

*Takes `pkg` (`Exclude<ReleasePackage, "vibestack">`), `root` (text), `args` (list of text), and `label` (text).*

- Awaits `import("./upgrade.ts")`.
- Calls `versionedReleaseTarballUrl(pkg, resolvePackageAssets().version)`.
- When `onPath("pnpm")`:
  - Calls `attachAndPropagateExit("pnpm", ["dlx", `--package=${tarball}`, pkg, ...args], root, lab…`.
- Otherwise:
  - Calls `attachAndPropagateExit("npx", ["--yes", `--package=${tarball}`, pkg, ...args], root, la…`.

*Source: [commands.ts:887–892](../../../../packages/vibestack/src/commands.ts#L887-L892)*
