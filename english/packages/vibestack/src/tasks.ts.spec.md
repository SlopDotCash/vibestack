# tasks.ts

*Source: [packages/vibestack/src/tasks.ts](../../../../packages/vibestack/src/tasks.ts) · TypeScript · rev `9ddb4b214a6b`*

## Overview

```mermaid
flowchart LR
    isFormalTask["isFormalTask"]
    bareTask["bareTask"]
    isRuntimeToolchainTask["isRuntimeToolchainTask"]
    readJsonObject["readJsonObject"]
    stripJsonc["stripJsonc"]
    matchingTaskKeys["matchingTaskKeys"]
    resolveTaskNeeds["resolveTaskNeeds"]
    turboOption["turboOption"]
    generationConfig["generationConfig"]
    readGenerationConfig["readGenerationConfig"]
    generationLayout["generationLayout"]
    sameTurboWorkspace["sameTurboWorkspace"]
    legacySpecInputs["legacySpecInputs"]
    inProofDirectory["inProofDirectory"]
    declaredRemoteApiUrl["declaredRemoteApiUrl"]
    configProperty["configProperty"]
    legacyGenerationConfig["legacyGenerationConfig"]
    runTasks["runTasks"]
    invokedTasks["invokedTasks"]
    resolveTurboBinary["resolveTurboBinary"]
    withDynamicConcurrency["withDynamicConcurrency"]
    isFormalTask --> bareTask
    isRuntimeToolchainTask --> bareTask
    readJsonObject --> stripJsonc
    matchingTaskKeys --> bareTask
    resolveTaskNeeds --> turboOption
    generationConfig --> readGenerationConfig
    generationConfig --> generationLayout
    sameTurboWorkspace --> turboOption
    legacySpecInputs --> inProofDirectory
    declaredRemoteApiUrl --> configProperty
    legacyGenerationConfig --> turboOption
    legacyGenerationConfig --> configProperty
    runTasks --> invokedTasks
    runTasks --> readJsonObject
    runTasks --> resolveTaskNeeds
    runTasks --> resolveTurboBinary
    runTasks --> legacyGenerationConfig
    runTasks --> withDynamicConcurrency
```

## Data Shapes & Contracts

### `TaskNeeds` *(Data Shape)* · [tasks.ts:127–133](../../../../packages/vibestack/src/tasks.ts#L127-L133)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **native** | set of `NativeTarget` | optional, read-only |
| **toolchainFormal** | yes/no flag | required, read-only |
| **toolchainRuntime** | yes/no flag | required, read-only |
| **evaluator** | yes/no flag | required, read-only |
| **reachesGen** | yes/no flag | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`GenerationLayout`** | type | `{ kind: "ordinary" \| "proof-directory"; owners: [string, string \| null][]; dirs: string… \| { kind: "invalid" }` | [tasks.ts:12](../../../../packages/vibestack/src/tasks.ts#L12) |
| **`NativeTarget`** | type | `keyof typeof nativeKeys` | [tasks.ts:125](../../../../packages/vibestack/src/tasks.ts#L125) |
| **`LegacySpecInput`** | type | `{ directory: string; kind: "invalid" } \| { directory: string; kind: "hidden"; models: [string, string][] }` | [tasks.ts:373](../../../../packages/vibestack/src/tasks.ts#L373) |

## Behavior

### `inProofDirectory(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `file.includes(".proof.dfy/")`.

*Source: [tasks.ts:13](../../../../packages/vibestack/src/tasks.ts#L13)*

### `OPTIONAL_VALUE_FLAGS`

| Key | Value |
| :--- | :--- |
| `--dry` | new Set(["json", "text"]) |
| `--dry-run` | new Set(["json", "text"]) |
| `--summarize` | new Set(["true", "false"]) |

*Source: [tasks.ts:23–27](../../../../packages/vibestack/src/tasks.ts#L23-L27)*

### `invokedTasks(args)`

*Takes `args` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["invokedTasks"])
    s2["Set tasks"]
    s1 --> s2
    s3["For let i = 0; i args.length; i++"]
    s2 --> s3
    s4(["Return tasks"])
    s3 --> s4
```

- Sets the tasks to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - If the argument is "--", exits the loop.
  - When the argument starts with "-":
    - When `!arg.includes("=")`:
      - When the value flags (`VALUE_FLAGS`) already contains the argument:
        - Increments `i`.
        - Skips to the next iteration.
      - Sets the allowed to the entry for the argument in OPTIONAL_VALUE_FLAGS.
      - If the allowed exists and the next entry in the arguments is not undefined and the allowed already contains the next entry in the arguments, increments `i`.
    - Skips to the next iteration.
  - Appends the argument to the tasks.
- Returns the tasks.

*Source: [tasks.ts:29–45](../../../../packages/vibestack/src/tasks.ts#L29-L45)*

### `bareTask(spec)`

*Takes `spec` (text); returns text.*

Calls `spec.indexOf("#")`, then returns whether the hash is at least `0 ? spec.slice(hash + 1) : spec`.

*Source: [tasks.ts:47–50](../../../../packages/vibestack/src/tasks.ts#L47-L50)*

### `isFormalTask(spec)`

*Takes `spec` (text); returns yes/no flag.*

Calls `bareTask(spec)`, then returns whether the name is "check" or the name is "verify" or the name is "test:models" or `(name.startsWith("self…`.

*Source: [tasks.ts:52–56](../../../../packages/vibestack/src/tasks.ts#L52-L56)*

### `isRuntimeToolchainTask(spec)`

*Takes `spec` (text); returns yes/no flag.*

Calls `bareTask(spec)`, then returns name === "gen" || name === "test" || name === "test:browser.

*Source: [tasks.ts:58–61](../../../../packages/vibestack/src/tasks.ts#L58-L61)*

### `isFormalToolchainRef(value)`

*Takes `value` (text); returns yes/no flag.*

Returns whether `value.includes("toolchain.json")` and `!value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:63–65](../../../../packages/vibestack/src/tasks.ts#L63-L65)*

### `isRuntimeToolchainRef(value)`

*Takes `value` (text); returns yes/no flag.*

Delegates to `value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:67–69](../../../../packages/vibestack/src/tasks.ts#L67-L69)*

### `stripJsonc(text)`

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["stripJsonc"])
    s2["Set out"]
    s1 --> s2
    s3["Set in string"]
    s2 --> s3
    s4["Set escape"]
    s3 --> s4
    s5["For let i = 0; i text.length; i++"]
    s4 --> s5
    s6["out.replace(/,(\s*[}\]])/g, $1)"]
    s5 --> s6
```

- Sets the out to "".
- Sets the in string to false.
- Sets the escape to false.
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the in string exists:
    - Updates `out += ch`.
    - When the escape exists:
      - Updates the escape to false.
    - Otherwise:
      - When the ch is "\\":
        - Updates the escape to true.
      - Otherwise:
        - If the ch is '"', updates the in string to false.
    - Skips to the next iteration.
  - When the ch is '"':
    - Updates the in string to true.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - When the ch is "/" and the next entry in the text is "/":
    - Updates `i += 2`.
    - While `i` is below the text's length and the entry for `i` in text is not "\n":
      - Increments `i`.
    - If `i` is below the text's length, updates `out += "\n"`.
    - Skips to the next iteration.
  - When the ch is "/" and the next entry in the text is "*":
    - Updates `i += 2`.
    - While `i` is below the text's length and `!(text[i] === "*" && text[i + 1] === "/")`:
      - Increments `i`.
    - Increments `i`.
    - Skips to the next iteration.
  - Updates `out += ch`.
- Delegates to `out.replace(/,(\s*[}\]])/g, "$1")`.

*Source: [tasks.ts:71–100](../../../../packages/vibestack/src/tasks.ts#L71-L100)*

### `readJsonObject(file)`

*Takes `file` (text); returns optional map from text to any value.*

```mermaid
flowchart TD
    s1(["readJsonObject"])
    s2{"!fs.existsSync(file)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set text"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
```

- Returns nothing (`undefined`) if `!fs.existsSync(file)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`undefined`).
- Tries the following:
  - Parses `text` as JSON.
  - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
  On failure:
    - Returns nothing (`undefined`) if the file does not end with ".jsonc".
    - Tries the following:
      - Parses `stripJsonc(text)` as JSON.
      - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
      On failure:
        - Returns nothing (`undefined`).

*Source: [tasks.ts:102–118](../../../../packages/vibestack/src/tasks.ts#L102-L118)*

### `isRecordObject(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [tasks.ts:120–122](../../../../packages/vibestack/src/tasks.ts#L120-L122)*

### `nativeKeys`

| Key | Value |
| :--- | :--- |
| `python` | "VIBESTACK_PYTHON_TOOLCHAIN" |
| `rust` | "VIBESTACK_RUST_TOOLCHAIN" |

*Source: [tasks.ts:124](../../../../packages/vibestack/src/tasks.ts#L124)*

### `matchingTaskKeys(taskMap, spec, contextPkg?)`

*Takes `taskMap` (map from text to any value), `spec` (text), and optional `contextPkg` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["matchingTaskKeys"])
    s2{"the spec starts with ^?"}
    s1 --> s2
    s3["spec.slice(1)"]
    s2 -- "Yes" --> s3
    s4{"spec.includes(#)?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the context package is present?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Filters Object.keys(taskMap) ((key) = key ===…"]
    s6 --> s8
```

- When the spec starts with "^":
  - Calls `spec.slice(1)`.
  - Filters `Object.keys(taskMap)` to items where the key is the name or `(!key.startsWith("//#") && key.end…`.
- When `spec.includes("#")`:
  - Returns `[spec]` if `Object.hasOwn(taskMap, spec)`.
  - Calls `bareTask(spec)`.
  - Returns `Object.hasOwn(taskMap, name) ? [name] : []`.
- When the context package is present:
  - Sets the scoped to ``${contextPkg}#${spec}``.
  - Returns `[scoped]` when `Object.hasOwn(taskMap, scoped)`, otherwise returns `Object.hasOwn(taskMap, spec) ? [spec] : []`.
- Filters `Object.keys(taskMap)` to items where the key is the spec or the key ends with `#${spec}`.

*Source: [tasks.ts:135–151](../../../../packages/vibestack/src/tasks.ts#L135-L151)*

### `resolveTaskNeeds(root, args, tasks, env, readJson?)`

*Takes `root` (text), `args` (list of text), `tasks` (list of text), `env` (`NodeJS.ProcessEnv`), and optional `readJson` (optional function returning map from text to any value); returns `TaskNeeds`.*

- Sets the conservative to an object containing `toolchainFormal`, `toolchainRuntime`, `evaluator`, and `reachesGen`.
- Calls `args.indexOf("--")`.
- Sets the options to the arguments when the boundary is below 0, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--cwd")`.
- Returns the conservative if the working directory exists and the working directory's value is missing or `path.resolve(root, cwd.value)` is not `path.resolve(root)`.
- Calls `turboOption(options, "--root-turbo-json")`.
- Sets the selected to `explicit?.value` (falling back to the environment's turbo root turbo JSON).
- Returns the conservative if the explicit exists and the explicit's value is missing or the selected is "".
- Sets the files to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
- Returns the conservative if the files' length is not 1.
- Calls `readJson(files[0])`.
- Returns the conservative if the config is missing or the config's tasks is not a record object.
- Sets the task map to the config's tasks.
- Sets the global formal toolchain to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets the global runtime toolchain to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets the global evaluator to whether the config's global environment is an array and `config.globalEnv.includes("VIBESTACK_QUINT_EVALU…`.
- Sets the toolchain formal to the global formal toolchain.
- Sets the toolchain runtime to the global runtime toolchain.
- Sets the evaluator to the global evaluator.
- Sets the native to `new Set<NativeTarget>()`.
- Helper **`readNativeKeys(keys)`:**
  - Returns if the keys is not an array.
  - Walks through each language in `Object.keys(nativeKeys) as NativeTarget[]`:
    - Sets the key to the entry for the language in nativeKeys.
    - If `keys.includes(key)` and `!env[key]`, adds the language to the native.
- Calls `readNativeKeys(config.globalEnv)`.
- Sets the reaches gen to false.
- Calls `options.includes("--only")`.
- Sets the visited to `new Set<string>()`.
- Sets the queue to an empty list.
- Helper **`enqueue(key)`:**
  - Returns if the visited already contains the key.
  - Adds the key to the visited.
  - Appends the key to the queue.
- Walks through each spec in the tasks:
  - When the spec is formal task:
    - Updates the toolchain formal to true.
    - Updates the evaluator to true.
  - If the spec is a runtime toolchain task, updates the toolchain runtime to true.
  - If the spec is "//#gen" or the spec is "gen", updates the reaches gen to true.
  - Walks through each key in `matchingTaskKeys(taskMap, spec)`:
    - Calls `enqueue(key)`.
- While the queue is non-empty:
  - Calls `queue.pop()`.
  - If the key is "//#gen", updates the reaches gen to true.
  - When the key is formal task:
    - Updates the toolchain formal to true.
    - Updates the evaluator to true.
  - If the key is a runtime toolchain task, updates the toolchain runtime to true.
  - Sets the def to the entry for the key in taskMap.
  - When the def is a record object:
    - When the def's inputs is an array:
      - If the toolchain formal is missing and `def.inputs.some((input) => typeof input === "string" && isFormalToolchainRef(input))`, updates the toolchain formal to true.
      - If the toolchain runtime is missing and `def.inputs.some((input) => typeof input === "string" && isRuntimeToolchainRef(input))`, updates the toolchain runtime to true.
    - Calls `readNativeKeys(def.env)`.
    - If the evaluator is missing and the def's environment is an array and `def.env.includes("VIBESTACK_QUINT_EVALUATOR")`, updates the evaluator to true.
    - When `!(only || !Array.isArray(def.dependsOn))`:
      - Calls `key.indexOf("#")`.
      - Sets the context package to `key.slice(0, hash)` when the hash is at least 0, otherwise nothing (`undefined`).
      - Walks through each dep in the def's depends on:
        - When the dep is a string:
          - If the dep is "//#gen", updates the reaches gen to true.
          - Sets the target to `dep.slice(1)` when the dep starts with "^", otherwise the dep.
          - When the target is formal task:
            - Updates the toolchain formal to true.
            - Updates the evaluator to true.
          - If the target is a runtime toolchain task, updates the toolchain runtime to true.
          - Walks through each next key in `matchingTaskKeys(taskMap, dep, contextPkg)`:
            - Calls `enqueue(nextKey)`.
- Returns `toolchainFormal`, `toolchainRuntime`, `evaluator`, `reachesGen`, and `native`.

*Source: [tasks.ts:153–234](../../../../packages/vibestack/src/tasks.ts#L153-L234)*

### `generationLayout(root)`

*Takes `root` (text); asynchronously returns `GenerationLayout`.*

- Tries the following:
  - Runs `import("./config.ts")` and `import("./parse.ts")` and `import("./util.ts")` concurrently.
  - Sets the spec directory to `loadConfig(root).spec.dir`.
  - Calls `specFiles(root)`.
  - Sorts `[...new Set(files.map((file) => file.slice(specDir.length + 1).split("/")).filter((parts) => parts.length > 1).map((parts) => parts[0]))]`.
  - Calls `codeDirs(root)`.
  - Sets the inputs to `[ "vibestack.json", ...dirs.flatMap((dir) => [ ...OWNER_MANIFEST_FILES.map((file) =…`.
  - Calls `digest(JSON.stringify(inputs.flatMap((file) => { const absolute = path.join(root, file)…`.
  - Returns `{ kind: files.some(inProofDirectory) ? "proof-directory" : "ordinary", owners: areas.map(…`.
  On failure:
    - Returns a `"invalid"` record.

*Source: [tasks.ts:236–268](../../../../packages/vibestack/src/tasks.ts#L236-L268)*

### `readGenerationConfig(file)`

*Takes `file` (text); returns optional `{ config: object & Record<"tasks", unknown>; tasks: object & Record<"//#gen", unknown>; gen: object & Record<"inputs", unknown>; }`.*

```mermaid
flowchart TD
    s1(["readGenerationConfig"])
    s2["Parses fs.readFileSync(file, utf8) as JSON"]
    s1 --> s2
    s3{"the config is missing or the config is not …?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Set { tasks }"]
    s3 --> s5
    s6{"the tasks is missing or the tasks is not an…?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["Set gen"]
    s6 --> s8
    s9{"the gen is missing or the gen is not an obj…?"}
    s8 --> s9
    s10["Return void"]
    s9 -- "Yes" --> s10
    s11(["Return { config, tasks, gen }"])
    s9 --> s11
```

- Parses `fs.readFileSync(file, "utf8")` as JSON.
- Returns if the config is missing or the config is not an object or `!("tasks" in config)`.
- Sets `{ tasks }` to the config.
- Returns if the tasks is missing or the tasks is not an object or `!("//#gen" in tasks)`.
- Sets the gen to `tasks["//#gen"]`.
- Returns the void when the gen is missing or the gen is not an object or `!("inputs" in gen)`, otherwise returns `config`, `tasks`, and `gen`.

*Source: [tasks.ts:270–278](../../../../packages/vibestack/src/tasks.ts#L270-L278)*

### `isWorkspacePipeline(root)`

*Takes `root` (text); returns yes/no flag.*

Delegates to `[ path.join(root, "vibestack", "tasks.ts"), path.join(root, "packages", "vibestack", "s…`.

*Source: [tasks.ts:280–287](../../../../packages/vibestack/src/tasks.ts#L280-L287)*

### `generationConfig(root, args, env)`

*Takes `root` (text), `args` (list of text), and `env` (`NodeJS.ProcessEnv`); asynchronously returns optional `{ path: any; index: number; count: number; }`.*

```mermaid
flowchart TD
    s1(["generationConfig"])
    s2{"the environment's github actions is not tru…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["args.flatMap((arg, index) = /^--root-turbo-js…"]
    s2 --> s4
    s5{"the options' length exceeds 1 or args.inclu…?"}
    s4 --> s5
    s6["Return void"]
    s5 -- "Yes" --> s6
    s7["Set index"]
    s5 --> s7
    s8["Set option"]
    s7 --> s8
    s9["Set separate"]
    s8 --> s9
    s10["Set file"]
    s9 --> s10
    s11{"the option exists and the file is missing o…?"}
    s10 --> s11
    s12["Return void"]
    s11 -- "Yes" --> s12
    s13["import(./util.ts)"]
    s11 --> s13
    s14["Set selected"]
    s13 --> s14
    s15["Protected scope + error handlers"]
    s14 --> s15
    s16["Set { config, tasks, gen }"]
    s15 --> s16
    s17["Set inputs"]
    s16 --> s17
    s18{"the inputs is not an array or !inputs.inclu…?"}
    s17 --> s18
    s19["Return void"]
    s18 -- "Yes" --> s19
    s20["generationLayout(root)"]
    s18 --> s20
    s21["Serializes { version: 1, layout } to JSON"]
    s20 --> s21
    s22["Set layout input"]
    s21 --> s22
    s23["Serializes { ...config, tasks: { ...tasks, //…"]
    s22 --> s23
    s24["Builds path from root / .cache / gen-turbo- +…"]
    s23 --> s24
    s25["For each [file, text] in [[path.join(root, la…"]
    s24 --> s25
```

- Returns if the environment's github actions is not "true" or the environment's github job is not "verify" or the environment's github workspace is not the root or the environment's github repository is missing or `!env.GITHUB_WORK…`.
- Calls `args.flatMap((arg, index) => /^--root-turbo-json(?:=|$)/.test(arg) ? [index] : [])`.
- Returns if the options' length exceeds 1 or `args.includes("--only")` and `options.length` or `!args.includes("//#gen")`.
- Sets the index to the first item in the options (falling back to the arguments' length).
- Sets the option to the entry for the index in args.
- Sets the separate to option === "--root-turbo-json.
- Sets the file to the next entry in the arguments when the separate exists, otherwise `option?.slice("--root-turbo-json=".length)`.
- Returns if the option exists and the file is missing or the separate exists and the file starts with "-".
- Awaits `import("./util.ts")`.
- Sets the selected to nothing (`undefined`).
- Tries the following:
  - Calls `packageScripts(root)`.
  - Sets the valid gen scripts to `new Set(["node vibestack/spec.ts gen", "node packages/vibestack/src/spec.ts gen", "…`.
  - Returns if the valid gen scripts does not contain the scripts' gen or `scripts.pregen` or `scripts.postgen` or `fs.lstatSync(path.join(root, "turbo.jsonc"), { throwIfNoEntry: fa…`.
  - Calls `readGenerationConfig(path.join(root, "turbo.json"))`.
  - Returns if the stock is missing.
  - Updates the selected to the stock.
  - When the file exists:
    - Resolves path from `root` / `file`.
    - Returns if `!fs.statSync(resolved).isFile()`.
    - Updates the selected to `readGenerationConfig(resolved)`.
    - Returns if the selected is missing or `!isDeepStrictEqual(stock.gen, selected.gen)`.
  On failure:
    - Returns.
- Sets `{ config, tasks, gen }` to the selected.
- Sets the inputs to the gen's inputs.
- Returns if the inputs is not an array or `!inputs.includes("spec/**")` or `inputs.some((input) => typeof input !== "string" || (input.startsWith("!") && !led…`.
- Awaits `generationLayout(root)`.
- Serializes `{ version: 1, layout }` to JSON.
- Sets the layout input to ".cache/gen-layout-" + digest(shape) + ".json".
- Serializes `{ ...config, tasks: { ...tasks, "//#gen": { ...gen, inputs:…` to JSON.
- Builds a temporary path alongside the destination.
- Walks through each entry (`file` and `text`) in `[[path.join(root, layoutInput), shape], [projectedPath, pro…`:
  - If `!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(file, "utf8")` is not the text, calls `writeWhole(file, text)`.
- Returns an object containing `path` and `index`.

*Source: [tasks.ts:289–335](../../../../packages/vibestack/src/tasks.ts#L289-L335)*

### `turboOption(args, name)`

*Takes `args` (list of text) and `name` (text); returns optional `{ index: number; count: number; value?: string; }`.*

- Calls `args.findLastIndex((arg) => arg === name || arg.startsWith(`${name}=`))`.
- Returns if the index is below 0.
- Sets the separate to whether the entry for the index in args is the name.
- Sets the value to the next entry in the arguments when the separate exists, otherwise `args[index].slice(name.length + 1)`.
- Returns an object containing `index` and `value`.

*Source: [tasks.ts:339–345](../../../../packages/vibestack/src/tasks.ts#L339-L345)*

### `sameTurboWorkspace(root, args)`

*Takes `root` (text) and `args` (list of text); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["sameTurboWorkspace"])
    s2["turboOption(args, --cwd)"]
    s1 --> s2
    s3{"the working directory is missing?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"the working directory's value is missing?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Calls `turboOption(args, "--cwd")`.
- Returns true if the working directory is missing.
- Returns false if the working directory's value is missing.
- Tries the following:
  - Awaits `import("./util.ts")`.
  - Calls `fs.realpathSync(root)`.
  - Calls `projectRoot(cwd.value, root)`.
  - Computes relative path from `workspace` to `directory`.
  - Returns true if the relative is missing.
  - Returns false if the relative is absolute or `relative.split(path.sep)[0]` is ".." or `args.includes("--skip-infer")`.
  - Sets the member to nothing (`undefined`).
  - For let at = directory; path.relative(workspace, at); at = path.dirname(at):
    - Returns false if `[".git", "pnpm-workspace.yaml"].some((file) => fs.existsSync(path.join(at, file)))`.
    - If the member is missing and `fs.existsSync(path.join(at, "package.json"))`, updates the member to the at.
  - Returns true if the member is missing.
  - Awaits `exec("pnpm", ["list", "--recursive", "--depth", "-1", "--json"], root)`.
  - Sets the projects to `JSON.parse(listed.stdout)` when the listed's status is 0, otherwise nothing (`undefined`).
  - Returns `Array.isArray(projects) && projects.some((project: unknown) => typeof project === "object…`.
  On failure:
    - Returns false.

*Source: [tasks.ts:347–371](../../../../packages/vibestack/src/tasks.ts#L347-L371)*

### `legacySpecInputs(root, scopes)`

*Takes `root` (text) and `scopes` (list of text); asynchronously returns list of `LegacySpecInput`.*

```mermaid
flowchart TD
    s1(["legacySpecInputs"])
    s2["concurrent"]
    s1 --> s2
    s3["Set signature"]
    s2 --> s3
    s4["For each scope in new Set(scopes)"]
    s3 --> s4
    s5(["Return signature"])
    s4 --> s5
```

- Runs `import("./parse.ts")` and `import("./util.ts")` concurrently.
- Sets the signature to an empty list.
- Walks through each scope in `new Set(scopes)`:
  - Splits `scope` on "/".
  - Builds a temporary path alongside the destination.
  - Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`.
  - When the entry exists:
    - Sets the projects to `[root]` when the scope is "spec", otherwise `entry.isDirectory() ? fs.readdirSync(directory, { withF…`.
    - Walks through each project in `projects.sort()`:
      - Computes relative path from `root` to `path.join(project, "spec")`.
      - Calls `fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })`.
      - When the spec exists:
        - When `!spec.isDirectory()`:
          - Appends `{ directory: name, kind: "invalid" }` to the signature.
          - Skips to the next iteration.
        - Tries the following:
          - Filters `specFiles(project)` to items `inProofDirectory`.
          - If `hidden.length`, appends an object containing `directory` and `models` to the signature.
          On failure:
            - Appends `{ directory: name, kind: "invalid" }` to the signature.
- Returns the signature.

*Source: [tasks.ts:375–403](../../../../packages/vibestack/src/tasks.ts#L375-L403)*

### `configProperty(ts, node, name)`

*Takes `ts` (same type as `TS`), `node` (optional `TS.Expression`), and `name` (text).*

Returns if the node is missing or the node is not an object literal expression, filters the node's properties to items `(property): property is TS.PropertyAssignment => ts.isPrope…`, and returns `matches[0].initializer` if the matches' length is 1.

*Source: [tasks.ts:405–410](../../../../packages/vibestack/src/tasks.ts#L405-L410)*

### `declaredRemoteApiUrl(root, readJson?)`

*Takes `root` (text) and optional `readJson` (optional function returning map from text to any value); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["declaredRemoteApiUrl"])
    s2["For each name in [turbo.json, turbo.jsonc]"]
    s1 --> s2
    s3["Builds path from root / turbo.jsonc"]
    s2 --> s3
    s4{"!fs.existsSync(jsoncFile)?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Walks through each name in `["turbo.json", "turbo.jsonc"]`:
  - Builds a temporary path alongside the destination.
  - Calls `readJson(file)`.
  - When the parsed exists:
    - Sets the remote cache to the parsed's remote cache.
    - Returns the remote cache's API URL when the remote cache exists and the remote cache is an object and `"apiUrl" in remoteCache` and the remote cache's API URL is a string, otherwise returns nothing (`undefined`).
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(jsoncFile)`.
- Tries the following:
  - Calls `(await import("./util.ts")).tsApi()`.
  - Calls `ts.parseJsonText(jsoncFile, fs.readFileSync(jsoncFile, "utf8"))`.
  - Calls `configProperty(ts, source.statements[0]?.expression, "remoteCache")`.
  - Calls `configProperty(ts, remoteCache, "apiUrl")`.
  - Returns whether the API URL exists and `ts.isStringLiteral(apiUrl) ? apiUrl.text : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [tasks.ts:412–435](../../../../packages/vibestack/src/tasks.ts#L412-L435)*

### `legacyGenerationConfig(root, args, env, reachesGen)`

*Takes `root` (text), `args` (list of text), `env` (`NodeJS.ProcessEnv`), and `reachesGen` (yes/no flag); asynchronously returns optional `{ args: string[]; directory: any; }`.*

- Returns if the reaches gen is missing.
- Calls `args.indexOf("--")`.
- Sets the options to the arguments when the boundary is below 0, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--root-turbo-json")`.
- Sets the selected to `explicit?.value` (falling back to the environment's turbo root turbo JSON).
- Returns if the explicit exists and the explicit's value is missing or the selected is "".
- Sets the files to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
- Returns if the files' length is not 1.
- Sets `[file]` to the files.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns.
- Returns if `!text.includes(".proof.dfy")`.
- Sets the scopes to nothing (`undefined`).
- Sets the build overlay to nothing (`undefined`).
- Sets the parsed JSON to nothing (`undefined`).
- Sets the JSON ok to false.
- Tries the following:
  - Updates the parsed JSON to `JSON.parse(text)`.
  - Updates the JSON ok to true.
  On failure: handles it with ``.
- When the JSON ok exists:
  - Returns if the parsed JSON is missing or the parsed JSON is not an object or the parsed JSON is an array or `!("tasks" in parsedJson)`.
  - Sets the config object to the parsed JSON.
  - Sets the task map to the config object's tasks.
  - Returns if the task map is missing or the task map is not an object or the task map is an array or `!("//#gen" in taskMap)`.
  - Sets the gen to `(taskMap as Record<string, unknown>)["//#gen"]`.
  - Returns if the gen is missing or the gen is not an object or the gen is an array or `!("inputs" in gen)`.
  - Sets the inputs to `(gen as { inputs?: unknown }).inputs`.
  - Returns if the inputs is not an array.
  - Updates the scopes to `inputs.flatMap((element) => typeof element === "string" ? l…`.
  - Returns if the scopes' length is missing.
  - Updates the build overlay to `(input: string) => JSON.stringify({ ...configObj, tasks: { …`.
- Otherwise:
  - Calls `(await import("./util.ts")).tsApi()`.
  - Calls `ts.parseJsonText(file, text)`.
  - Calls `configProperty(ts, source.statements[0]?.expression, "tasks")`.
  - Calls `configProperty(ts, taskMap, "//#gen")`.
  - Calls `configProperty(ts, gen, "inputs")`.
  - Returns if the inputs is missing or the inputs is not an array literal expression.
  - Updates the scopes to `inputs.elements.flatMap((element) => ts.isStringLiteral(ele…`.
  - Returns if the scopes' length is missing.
  - Sets the position to `inputs.getStart(source) + 1`.
  - Updates the build overlay to `(input: string) => text.slice(0, position) + `${JSON.string…`.
- Returns if `!await sameTurboWorkspace(root, options)`.
- Runs `import("./util.ts")` and `legacySpecInputs(root, scopes)` and `generationLayout(root)` concurrently.
- Serializes `{ version: 1, hidden, layout: genLayout }` to JSON.
- Sets the input to ``.cache/gen-legacy-${digest(layout)}.json``.
- Calls `buildOverlay(input)`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-turbo-"))`.
- Builds a temporary path alongside the destination.
- Tries the following:
  - Builds a temporary path alongside the destination.
  - If `!fs.lstatSync(marker, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(marker, "utf8")` is not the layout, calls `writeWhole(marker, layout)`.
  - Writes file `config`.
  - Returns `{ args: args.toSpliced(explicit?.index ?? 0, explicit?.count ?? 0, `--root-turbo-json=${c…`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(directory, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [tasks.ts:437–505](../../../../packages/vibestack/src/tasks.ts#L437-L505)*

### `withDynamicConcurrency(options, env)`

*Takes `options` (list of text) and `env` (`NodeJS.ProcessEnv`); returns list of text.*

- Calls `options.indexOf("--")`.
- Sets the head to the options when the boundary is below 0, otherwise `options.slice(0, boundary)`.
- Returns the options if the environment's turbo concurrency is present or `turboOption(head, "--concurrency")` or `head.some((arg) => arg === "--dry" || arg.startsWith("--dry=")…`.
- Calls `activePeerCount()`.
- Returns the options if the peers is at most 1.
- Takes the larger of `1` and `Math.floor(os.availableParallelism() / peers)`.
- Sets the flag to ``--concurrency=${cap}``.
- Returns whether the boundary is below `0 ? [...options, flag] : options.toSpliced(boundary, 0, flag)`.

*Source: [tasks.ts:507–519](../../../../packages/vibestack/src/tasks.ts#L507-L519)*

### `resolveTurboBinary(turboPackage)`

*Takes `turboPackage` (text); returns `{ exe: string; prefixArgs: string[]; }`.*

```mermaid
flowchart TD
    s1(["resolveTurboBinary"])
    s2["Gets the parent directory of turboPackage"]
    s1 --> s2
    s3["Resolves path from pkgDir / JSON.parse(fs.rea…"]
    s2 --> s3
    s4{"the process' platform is not win32?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return { exe: process.execPath, prefixArgs…"])
    s4 --> s6
```

- Gets the parent directory of `turboPackage`.
- Resolves path from `pkgDir` / `JSON.parse(fs.readFileSync(turboPackage…`.
- When the process' platform is not "win32":
  - Sets the explicit to the process's environment turbo binary path.
  - Returns `{ exe: explicit, prefixArgs: [] }` if the explicit exists and `fs.existsSync(explicit)`.
  - Sets the platform to "linux" when the process' platform is "android", otherwise the process' platform.
  - Sets the arch to "64" when the process' arch is "x64", otherwise the process' arch.
  - Calls `createRequire(turboPackage)`.
  - For each `candidate` in `[`@turbo/${platform}-${arch}/bin/turbo`, `turbo-${platform}…`:
    - Tries the following:
      - Calls `req.resolve(candidate)`.
      - Returns `{ exe: resolved, prefixArgs: [] }` if `fs.existsSync(resolved)`.
      On failure: handles it with ``.
- Returns an object containing `exe` and `prefixArgs`.

*Source: [tasks.ts:521–538](../../../../packages/vibestack/src/tasks.ts#L521-L538)*

### `runTasks(root, args)`

*Takes `root` (text) and `args` (list of text); asynchronously returns number or none.*

```mermaid
flowchart TD
    s1(["runTasks"])
    s2["invokedTasks(args)"]
    s1 --> s2
    s3["Set environment"]
    s2 --> s3
    s4["Set turbo JSON cache"]
    s3 --> s4
    s5["Set cachedJson(file)"]
    s4 --> s5
    s6["resolveTaskNeeds(root, args, tasks, env, cach…"]
    s5 --> s6
    s7{"the needs' native is missing?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Set native"]
    s7 --> s9
    s10{"needs.toolchainFormal or needs.toolchainRun…?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Builds path from os.homedir() / .config / vib…"]
    s10 --> s12
    s13{"the environment's turbo token is missing an…?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15["createRequire(bin(turbo, root)).resolve(turbo…"]
    s13 --> s15
    s16["resolveTurboBinary(turboPackage)"]
    s15 --> s16
    s17["legacyGenerationConfig(root, args, env, needs…"]
    s16 --> s17
    s18["Guaranteed cleanup block"]
    s17 --> s18
```

- Calls `invokedTasks(args)`.
- Sets the environment to `{ ...process.env, TURBO_TELEMETRY_DISABLED: "1" }`.
- Sets the turbo JSON cache to `new Map<string, Record<string, unknown> | undefined>()`.
- Helper **`cachedJson(file)`** — If the turbo JSON cache does not contain the file, saves the file in the turbo JSON cache, then looks up the file in the turbo JSON cache.
- Calls `resolveTaskNeeds(root, args, tasks, env, cachedJson)`.
- When the needs' native is missing:
  - Walks through each key in `Object.values(nativeKeys)`:
    - Updates `env[key] ||= randomUUID()`.
- Sets the native to `[...(needs.native ?? [])]`.
- When `needs.toolchainFormal` or `needs.toolchainRuntime` or `needs.evaluator` or `native.length`:
  - Runs `needs.toolchainFormal || needs.toolchainRuntime || native.l…` and `needs.evaluator ? import("./installed.ts") : Promise.resolv…` concurrently.
  - Sets the toolchain promise to whether the toolchain mod exists and `(needs.toolchainFormal || needs.toolchainRuntime) ? toolchainMod.to…`.
  - Sets the native promise to `native.length && toolchainMod ? (async () => { const { loadTarget } = await import(…`.
  - If the installed mod exists, updates `env.VIBESTACK_QUINT_EVALUATOR = installedMod.evaluatorIdentity(root) ?? randomUUID()`.
  - Runs `toolchainPromise` and `nativePromise` concurrently.
  - When the computed exists and the toolchain mod exists:
    - Helper **`writeIfChanged(file, value)`** — Sets the text to JSON.stringify(value) + "\n, then if `!fs.existsSync(file)` or `fs.readFileSync(file, "utf8")` is not the text, calls `writeWhole(file, text)`.
    - If `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain.json"), computed)`.
    - If `needs.toolchainRuntime` or `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain-runtime.json"), toolchainMod.runtim…`.
- Builds a temporary path alongside the destination.
- When the environment's turbo token is missing and `fs.existsSync(credentials)`:
  - Runs `import("./toolchain.ts")` and `declaredRemoteApiUrl(root, cachedJson)` concurrently.
  - Tries the following:
    - Parses `fs.readFileSync(credentials, "utf8")` as JSON.
    - If the cache exists and the cache is an object, updates the environment to `cacheCredentials(env, args, declared, cache)`.
    If `error (error)` occurs:
      - Calls `console.error(`warning: ignoring malformed ${credentials}: ${error instanceof Error ? e…`.
- Calls `createRequire(bin("turbo", root)).resolve("turbo/package.json")`.
- Calls `resolveTurboBinary(turboPackage)`.
- Awaits `legacyGenerationConfig(root, args, env, needs.reachesGen)`.
- Runs with guaranteed cleanup:
  - Sets the config to nothing (`undefined`) when the legacy exists, otherwise `await generationConfig(root, args, env)`.
  - Sets the base options to `legacy?.args` (falling back to `(config ? args.toSpliced(config.index, config.count, "--root-turbo-…`).
  - Calls `withDynamicConcurrency(baseOptions, env)`.
  - Calls `pathToFileURL(path.join(import.meta.dirname, `memory-preload${path.extname(import.meta.…`.
  - Saves "dir" in the preload's search parameters.
  - Sets the task environment to `withPreload(env, preload.href)` when `memoryLimited()`, otherwise the environment.
  - Calls `startAttached(turboBin.exe, [...turboBin.prefixArgs, "run", ...options], root, "inherit…`.
  - Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", resolv…`.
  Always afterwards: if the legacy exists, calls `fs.rmSync(legacy.directory, { recursive: true, force: true })`.

*Source: [tasks.ts:540–620](../../../../packages/vibestack/src/tasks.ts#L540-L620)*
