# tasks.ts

*Source: [packages/vibestack/src/tasks.ts](../../../../packages/vibestack/src/tasks.ts) · TypeScript · rev `9ddb4b214a6b`*

## Types & Contracts

- **`GenerationLayout`** *(type)* — { kind: "ordinary" | "proof-directory"; owners: [string, string | null][]; dirs: string… | { kind: "invalid" } · [tasks.ts:12](../../../../packages/vibestack/src/tasks.ts#L12)
- **`NativeTarget`** *(type)* — keyof typeof nativeKeys · [tasks.ts:125](../../../../packages/vibestack/src/tasks.ts#L125)
- **`TaskNeeds`** *(interface)* — readonly `native?: ReadonlySet<NativeTarget>`, readonly `toolchainFormal: boolean`, readonly `toolchainRuntime: boolean`, readonly `evaluator: boolean`, readonly `reachesGen: boolean` · [tasks.ts:127–133](../../../../packages/vibestack/src/tasks.ts#L127-L133)
- **`LegacySpecInput`** *(type)* — { directory: string; kind: "invalid" } | { directory: string; kind: "hidden"; models: [string, string][] } · [tasks.ts:373](../../../../packages/vibestack/src/tasks.ts#L373)

## Behavior

### `inProofDirectory(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `file.includes(".proof.dfy/")`.

*Source: [tasks.ts:13](../../../../packages/vibestack/src/tasks.ts#L13)*

### `invokedTasks(args)`

*Takes `args` (`readonly string[]`); returns `string[]`.*

- Sets `tasks` to `[]`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
  - If `arg` is "--", exits the loop.
  - **If** `arg` starts with `"-"`:
    - **If** `!arg.includes("=")`:
      - **If** `VALUE_FLAGS` already contains `arg`:
        - Increments `i`.
        - Skips to the next iteration.
      - Sets `allowed` to `OPTIONAL_VALUE_FLAGS[arg]`.
      - If `allowed` and `args[i + 1]` is not `undefined` and `allowed` already contains `args[i + 1]`, increments `i`.
    - Skips to the next iteration.
  - Appends `arg` to `tasks`.
- Returns `tasks`.

*Source: [tasks.ts:29–45](../../../../packages/vibestack/src/tasks.ts#L29-L45)*

### `bareTask(spec)`

*Takes `spec` (`string`); returns `string`.*

Calls `spec.indexOf("#")` (as `hash`), then returns `hash >= 0 ? spec.slice(hash + 1) : spec`.

*Source: [tasks.ts:47–50](../../../../packages/vibestack/src/tasks.ts#L47-L50)*

### `isFormalTask(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `bareTask(spec)` (as `name`), then returns `name === "check" || name === "verify" || name === "test:models" || (name.startsWith("self…`.

*Source: [tasks.ts:52–56](../../../../packages/vibestack/src/tasks.ts#L52-L56)*

### `isRuntimeToolchainTask(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `bareTask(spec)` (as `name`), then returns `name === "gen" || name === "test" || name === "test:browser"`.

*Source: [tasks.ts:58–61](../../../../packages/vibestack/src/tasks.ts#L58-L61)*

### `isFormalToolchainRef(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns `value.includes("toolchain.json") && !value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:63–65](../../../../packages/vibestack/src/tasks.ts#L63-L65)*

### `isRuntimeToolchainRef(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns the result of `value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:67–69](../../../../packages/vibestack/src/tasks.ts#L67-L69)*

### `stripJsonc(text)`

*Takes `text` (`string`); returns `string`.*

- Sets `out` to `""`.
- Sets `inString` to `false`.
- Sets `escape` to `false`.
- **For let i = 0; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `inString`:
    - Updates `out += ch`.
    - **If** `escape`:
      - Updates `escape = false`.
    - **Otherwise:**
      - **If** `ch` is "\\":
        - Updates `escape = true`.
      - **Otherwise:**
        - If `ch` is '"', updates `inString = false`.
    - Skips to the next iteration.
  - **If** `ch` is '"':
    - Updates `inString = true`.
    - Updates `out += ch`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `text[i + 1]` is "/":
    - Updates `i += 2`.
    - **For i < text.length && text[i] !== "\n":**
      - Increments `i`.
    - If `i` is below `text.length`, updates `out += "\n"`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `text[i + 1]` is "*":
    - Updates `i += 2`.
    - **For i < text.length && !(text[i] === "*" && text[i + 1] === "/"):**
      - Increments `i`.
    - Increments `i`.
    - Skips to the next iteration.
  - Updates `out += ch`.
- Returns the result of `out.replace(/,(\s*[}\]])/g, "$1")`.

*Source: [tasks.ts:71–100](../../../../packages/vibestack/src/tasks.ts#L71-L100)*

### `readJsonObject(file)`

*Takes `file` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns `undefined` if `!fs.existsSync(file)`.
- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.
- **Tries the following:**
  - Calls `JSON.parse(text)` (as `parsed`).
  - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
  **On failure:**
    - Returns `undefined` if `file` does not end with `".jsonc"`.
    - **Tries the following:**
      - Calls `JSON.parse(stripJsonc(text))` (as `parsed`).
      - Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
      **On failure:**
        - Returns `undefined`.

*Source: [tasks.ts:102–118](../../../../packages/vibestack/src/tasks.ts#L102-L118)*

### `isRecordObject(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [tasks.ts:120–122](../../../../packages/vibestack/src/tasks.ts#L120-L122)*

### `matchingTaskKeys(taskMap, spec, contextPkg?)`

*Takes `taskMap` (`Record<string, unknown>`), `spec` (`string`), and optional `contextPkg` (`string`); returns `string[]`.*

- **If** `spec` starts with `"^"`:
  - Calls `spec.slice(1)` (as `name`).
  - Returns the result of `Object.keys(taskMap).filter((key) => key === name || (!key.startsWith("//#") && key.end…`.
- **If** `spec.includes("#")`:
  - Returns `[spec]` if `Object.hasOwn(taskMap, spec)`.
  - Calls `bareTask(spec)` (as `name`).
  - Returns `Object.hasOwn(taskMap, name) ? [name] : []`.
- **If** `contextPkg` is present:
  - Sets `scoped` to ``${contextPkg}#${spec}``.
  - Returns `[scoped]` if `Object.hasOwn(taskMap, scoped)`.
  - Returns `Object.hasOwn(taskMap, spec) ? [spec] : []`.
- Returns the result of `Object.keys(taskMap).filter((key) => key === spec || key.endsWith(`#${spec}`))`.

*Source: [tasks.ts:135–151](../../../../packages/vibestack/src/tasks.ts#L135-L151)*

### `resolveTaskNeeds(root, args, tasks, env, readJson?)`

*Takes `root` (`string`), `args` (`readonly string[]`), `tasks` (`readonly string[]`), `env` (`NodeJS.ProcessEnv`), and optional `readJson` (`(file: string) => Record<string, unknown> | undefined`); returns `TaskNeeds`.*

- Sets `conservative` to `{ toolchainFormal: true, toolchainRuntime: true, evaluator: true, reachesGen: true }`.
- Calls `args.indexOf("--")` (as `boundary`).
- Sets `options` to `args` when `boundary` is below `0`, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--cwd")` (as `cwd`).
- Returns `conservative` if `cwd` and `cwd.value` is missing or false or `path.resolve(root, cwd.value)` is not `path.resolve(root)`.
- Calls `turboOption(options, "--root-turbo-json")` (as `explicit`).
- Sets `selected` to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
- Returns `conservative` if `explicit` and `explicit.value` is missing or false or `selected` is "".
- Sets `files` to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
- Returns `conservative` if `files.length` is not `1`.
- Calls `readJson(files[0])` (as `config`).
- Returns `conservative` if `config` is missing or false or `!isRecordObject(config.tasks)`.
- Sets `taskMap` to `config.tasks`.
- Sets `globalFormalToolchain` to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets `globalRuntimeToolchain` to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets `globalEvaluator` to `Array.isArray(config.globalEnv) && config.globalEnv.includes("VIBESTACK_QUINT_EVALU…`.
- Sets `toolchainFormal` to `globalFormalToolchain`.
- Sets `toolchainRuntime` to `globalRuntimeToolchain`.
- Sets `evaluator` to `globalEvaluator`.
- Sets `native` to `new Set<NativeTarget>()`.
- Sets `readNativeKeys` to `(keys: unknown) => { if (!Array.isArray(keys)) return; for (const lang of Object.ke…`.
- Calls `readNativeKeys(config.globalEnv)`.
- Sets `reachesGen` to `false`.
- Calls `options.includes("--only")` (as `only`).
- Sets `visited` to `new Set<string>()`.
- Sets `queue` to `[]`.
- Sets `enqueue` to `(key: string) => { if (visited.has(key)) return; visited.add(key); queue.push(key);…`.
- **For each `spec` in `tasks`:**
  - **If** `isFormalTask(spec)`:
    - Updates `toolchainFormal = true`.
    - Updates `evaluator = true`.
  - If `isRuntimeToolchainTask(spec)`, updates `toolchainRuntime = true`.
  - If `spec` is "//#gen" or `spec` is "gen", updates `reachesGen = true`.
  - **For each `key` in `matchingTaskKeys(taskMap, spec)`:**
    - Calls `enqueue(key)`.
- **For queue.length > 0:**
  - Calls `queue.pop()` (as `key`).
  - If `key` is "//#gen", updates `reachesGen = true`.
  - **If** `isFormalTask(key)`:
    - Updates `toolchainFormal = true`.
    - Updates `evaluator = true`.
  - If `isRuntimeToolchainTask(key)`, updates `toolchainRuntime = true`.
  - Sets `def` to `taskMap[key]`.
  - If `!isRecordObject(def)`, skips to the next iteration.
  - **If** `Array.isArray(def.inputs)`:
    - If `toolchainFormal` is missing or false and `def.inputs.some((input) => typeof input === "string" && isFormalToolchainRef(input))`, updates `toolchainFormal = true`.
    - If `toolchainRuntime` is missing or false and `def.inputs.some((input) => typeof input === "string" && isRuntimeToolchainRef(input))`, updates `toolchainRuntime = true`.
  - Calls `readNativeKeys(def.env)`.
  - If `evaluator` is missing or false and `Array.isArray(def.env)` and `def.env.includes("VIBESTACK_QUINT_EVALUATOR")`, updates `evaluator = true`.
  - If `only` or `!Array.isArray(def.dependsOn)`, skips to the next iteration.
  - Calls `key.indexOf("#")` (as `hash`).
  - Sets `contextPkg` to `key.slice(0, hash)` when `hash` is at least `0`, otherwise `undefined`.
  - **For each `dep` in `def.dependsOn`:**
    - If `dep` is not a string, skips to the next iteration.
    - If `dep` is "//#gen", updates `reachesGen = true`.
    - Sets `target` to `dep.slice(1)` when `dep` starts with `"^"`, otherwise `dep`.
    - **If** `isFormalTask(target)`:
      - Updates `toolchainFormal = true`.
      - Updates `evaluator = true`.
    - If `isRuntimeToolchainTask(target)`, updates `toolchainRuntime = true`.
    - **For each `nextKey` in `matchingTaskKeys(taskMap, dep, contextPkg)`:**
      - Calls `enqueue(nextKey)`.
- Returns `{ toolchainFormal, toolchainRuntime, evaluator, reachesGen, native }`.

*Source: [tasks.ts:153–234](../../../../packages/vibestack/src/tasks.ts#L153-L234)*

### `generationLayout(root)`

*Takes `root` (`string`); asynchronously returns `Promise<GenerationLayout>`.*

- **Tries the following:**
  - Runs `import("./config.ts")` and `import("./parse.ts")` and `import("./util.ts")` concurrently (as `[{ cargoWorkspaceMemberDirs, loadConfig…`).
  - Sets `specDir` to `loadConfig(root).spec.dir`.
  - Calls `specFiles(root)` (as `files`).
  - Calls `[...new Set(files.map((file) => file.slice(specDir.length + 1).split("/")).filter((part…` (as `areas`).
  - Calls `codeDirs(root)` (as `dirs`).
  - Sets `inputs` to `[ "vibestack.json", ...dirs.flatMap((dir) => [ ...OWNER_MANIFEST_FILES.map((file) =…`.
  - Calls `digest(JSON.stringify(inputs.flatMap((file) => { const absolute = path.join(root, file)…` (as `configuration`).
  - Returns `{ kind: files.some(inProofDirectory) ? "proof-directory" : "ordinary", owners: areas.map(…`.
  **On failure:**
    - Returns `{ kind: "invalid" }`.

*Source: [tasks.ts:236–268](../../../../packages/vibestack/src/tasks.ts#L236-L268)*

### `readGenerationConfig(file)`

*Takes `file` (`string`); returns `{ config: object & Record<"tasks", unknown>; tasks: object & Record<"//#gen", unknown>; gen: object & Record<"inputs", unknown>; } | undefined`.*

- Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `config`).
- Returns if `config` is missing or false or `config` is not an object or `!("tasks" in config)`.
- Sets `{ tasks }` to `config`.
- Returns if `tasks` is missing or false or `tasks` is not an object or `!("//#gen" in tasks)`.
- Sets `gen` to `tasks["//#gen"]`.
- Returns if `gen` is missing or false or `gen` is not an object or `!("inputs" in gen)`.
- Returns `{ config, tasks, gen }`.

*Source: [tasks.ts:270–278](../../../../packages/vibestack/src/tasks.ts#L270-L278)*

### `isWorkspacePipeline(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns the result of `[ path.join(root, "vibestack", "tasks.ts"), path.join(root, "packages", "vibestack", "s…`.

*Source: [tasks.ts:280–287](../../../../packages/vibestack/src/tasks.ts#L280-L287)*

### `generationConfig(root, args, env)`

*Takes `root` (`string`), `args` (`string[]`), and `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ path: any; index: number; count: number; } | undefined>`.*

- Returns if `env.GITHUB_ACTIONS` is not "true" or `env.GITHUB_JOB` is not "verify" or `env.GITHUB_WORKSPACE` is not `root` or `env.GITHUB_REPOSITORY` is missing or false or `!env.GITHUB_WORK…`.
- Calls `args.flatMap((arg, index) => /^--root-turbo-json(?:=|$)/.test(arg) ? [index] : [])` (as `options`).
- Returns if `options.length` exceeds `1` or `args.includes("--only")` and `options.length` or `!args.includes("//#gen")`.
- Sets `index` to `options[0] ?? args.length`.
- Sets `option` to `args[index]`.
- Sets `separate` to `option === "--root-turbo-json"`.
- Sets `file` to `args[index + 1]` when `separate`, otherwise `option?.slice("--root-turbo-json=".length)`.
- Returns if `option` and `file` is missing or false or `separate` and `file` starts with `"-"`.
- Awaits `import("./util.ts")` (as `{ digest, packageScripts }`).
- Sets `selected` to `undefined`.
- **Tries the following:**
  - Calls `packageScripts(root)` (as `scripts`).
  - Sets `validGenScripts` to `new Set(["node vibestack/spec.ts gen", "node packages/vibestack/src/spec.ts gen", "…`.
  - Returns if `validGenScripts` does not contain `scripts.gen` or `scripts.pregen` or `scripts.postgen` or `fs.lstatSync(path.join(root, "turbo.jsonc"), { throwIfNoEntry: fa…`.
  - Calls `readGenerationConfig(path.join(root, "turbo.json"))` (as `stock`).
  - Returns if `stock` is missing or false.
  - Updates `selected = stock`.
  - **If** `file`:
    - Calls `path.resolve(root, file)` (as `resolved`).
    - Returns if `!fs.statSync(resolved).isFile()`.
    - Updates `selected = readGenerationConfig(resolved)`.
    - Returns if `selected` is missing or false or `!isDeepStrictEqual(stock.gen, selected.gen)`.
  **On failure:**
    - Returns.
- Sets `{ config, tasks, gen }` to `selected`.
- Sets `inputs` to `gen.inputs`.
- Returns if `!Array.isArray(inputs)` or `!inputs.includes("spec/**")` or `inputs.some((input) => typeof input !== "string" || (input.startsWith("!") && !led…`.
- Awaits `generationLayout(root)` (as `layout`).
- Calls `JSON.stringify({ version: 1, layout })` (as `shape`).
- Sets `layoutInput` to `".cache/gen-layout-" + digest(shape) + ".json"`.
- Calls `JSON.stringify({ ...config, tasks: { ...tasks, "//#gen": { ...gen, inputs: [...inputs, …` (as `projected`).
- Calls `path.join(root, ".cache", "gen-turbo-" + digest(projected) + ".json")` (as `projectedPath`).
- **For each `[file, text]` in `[[path.join(root, layoutInput), shape], [projectedPath, pro…`:**
  - If `!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(file, "utf8")` is not `text`, calls `writeWhole(file, text)`.
- Returns `{ path: projectedPath, index, count: separate ? 2 : option ? 1 : 0 }`.

*Source: [tasks.ts:289–335](../../../../packages/vibestack/src/tasks.ts#L289-L335)*

### `turboOption(args, name)`

*Takes `args` (`readonly string[]`) and `name` (`string`); returns `{ index: number; count: number; value?: string; } | undefined`.*

- Calls `args.findLastIndex((arg) => arg === name || arg.startsWith(`${name}=`))` (as `index`).
- Returns if `index` is below `0`.
- Sets `separate` to `args[index] === name`.
- Sets `value` to `args[index + 1]` when `separate`, otherwise `args[index].slice(name.length + 1)`.
- Returns `{ index, count: separate ? 2 : 1, value: value && (!separate || !value.startsWith("-")) ?…`.

*Source: [tasks.ts:339–345](../../../../packages/vibestack/src/tasks.ts#L339-L345)*

### `sameTurboWorkspace(root, args)`

*Takes `root` (`string`) and `args` (`readonly string[]`); asynchronously returns `Promise<boolean>`.*

- Calls `turboOption(args, "--cwd")` (as `cwd`).
- Returns `true` if `cwd` is missing or false.
- Returns `false` if `cwd.value` is missing or false.
- **Tries the following:**
  - Awaits `import("./util.ts")` (as `{ projectRoot }`).
  - Calls `fs.realpathSync(root)` (as `workspace`).
  - Calls `projectRoot(cwd.value, root)` (as `directory`).
  - Calls `path.relative(workspace, directory)` (as `relative`).
  - Returns `true` if `relative` is missing or false.
  - Returns `false` if `path.isAbsolute(relative)` or `relative.split(path.sep)[0]` is ".." or `args.includes("--skip-infer")`.
  - Sets `member` to `undefined`.
  - **For let at = directory; path.relative(workspace, at); at = path.dirname(at):**
    - Returns `false` if `[".git", "pnpm-workspace.yaml"].some((file) => fs.existsSync(path.join(at, file)))`.
    - If `member` is missing or false and `fs.existsSync(path.join(at, "package.json"))`, updates `member = at`.
  - Returns `true` if `member` is missing or false.
  - Awaits `exec("pnpm", ["list", "--recursive", "--depth", "-1", "--json"], root)` (as `listed`).
  - Sets `projects` to `JSON.parse(listed.stdout)` when `listed.status` is `0`, otherwise `undefined`.
  - Returns `Array.isArray(projects) && projects.some((project: unknown) => typeof project === "object…`.
  **On failure:**
    - Returns `false`.

*Source: [tasks.ts:347–371](../../../../packages/vibestack/src/tasks.ts#L347-L371)*

### `legacySpecInputs(root, scopes)`

*Takes `root` (`string`) and `scopes` (`readonly string[]`); asynchronously returns `Promise<LegacySpecInput[]>`.*

- Runs `import("./parse.ts")` and `import("./util.ts")` concurrently (as `[{ specFiles }, { digest }]`).
- Sets `signature` to `[]`.
- **For each `scope` in `new Set(scopes)`:**
  - Calls `scope.split("/")` (as `[container]`).
  - Calls `path.join(root, container)` (as `directory`).
  - Calls `fs.lstatSync(directory, { throwIfNoEntry: false })` (as `entry`).
  - If `entry` is missing or false, skips to the next iteration.
  - Sets `projects` to `[root]` when `scope` is "spec", otherwise `entry.isDirectory() ? fs.readdirSync(directory, { withF…`.
  - **For each `project` in `projects.sort()`:**
    - Calls `path.relative(root, path.join(project, "spec"))` (as `name`).
    - Calls `fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })` (as `spec`).
    - If `spec` is missing or false, skips to the next iteration.
    - **If** `!spec.isDirectory()`:
      - Appends `{ directory: name, kind: "invalid" }` to `signature`.
      - Skips to the next iteration.
    - **Tries the following:**
      - Calls `specFiles(project).filter(inProofDirectory)` (as `hidden`).
      - If `hidden.length`, appends `{ directory: name, kind: "hidden", models: hidden.map((file…` to `signature`.
      **On failure:**
        - Appends `{ directory: name, kind: "invalid" }` to `signature`.
- Returns `signature`.

*Source: [tasks.ts:375–403](../../../../packages/vibestack/src/tasks.ts#L375-L403)*

### `configProperty(ts, node, name)`

*Takes `ts` (`typeof TS`), `node` (`TS.Expression | undefined`), and `name` (`string`).*

Returns if `node` is missing or false or `!ts.isObjectLiteralExpression(node)`, calls `node.properties.filter((property): property is TS.PropertyAssignment => ts.isPropertyAs…` (as `matches`), and returns `matches[0].initializer` if `matches.length` is `1`.

*Source: [tasks.ts:405–410](../../../../packages/vibestack/src/tasks.ts#L405-L410)*

### `declaredRemoteApiUrl(root, readJson?)`

*Takes `root` (`string`) and optional `readJson` (`(file: string) => Record<string, unknown> | undefined`); asynchronously returns `Promise<string | undefined>`.*

- **For each `name` in `["turbo.json", "turbo.jsonc"]`:**
  - Calls `path.join(root, name)` (as `file`).
  - Calls `readJson(file)` (as `parsed`).
  - **If** `parsed`:
    - Sets `remoteCache` to `parsed.remoteCache`.
    - Returns `remoteCache.apiUrl` if `remoteCache` and `remoteCache` is an object and `"apiUrl" in remoteCache` and `remoteCache.apiUrl` is a string.
    - Returns `undefined`.
- Calls `path.join(root, "turbo.jsonc")` (as `jsoncFile`).
- Returns `undefined` if `!fs.existsSync(jsoncFile)`.
- **Tries the following:**
  - Calls `(await import("./util.ts")).tsApi()` (as `ts`).
  - Calls `ts.parseJsonText(jsoncFile, fs.readFileSync(jsoncFile, "utf8"))` (as `source`).
  - Calls `configProperty(ts, source.statements[0]?.expression, "remoteCache")` (as `remoteCache`).
  - Calls `configProperty(ts, remoteCache, "apiUrl")` (as `apiUrl`).
  - Returns `apiUrl && ts.isStringLiteral(apiUrl) ? apiUrl.text : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [tasks.ts:412–435](../../../../packages/vibestack/src/tasks.ts#L412-L435)*

### `legacyGenerationConfig(root, args, env, reachesGen)`

*Takes `root` (`string`), `args` (`string[]`), `env` (`NodeJS.ProcessEnv`), and `reachesGen` (`boolean`); asynchronously returns `Promise<{ args: string[]; directory: any; } | undefined>`.*

- Returns if `reachesGen` is missing or false.
- Calls `args.indexOf("--")` (as `boundary`).
- Sets `options` to `args` when `boundary` is below `0`, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--root-turbo-json")` (as `explicit`).
- Sets `selected` to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
- Returns if `explicit` and `explicit.value` is missing or false or `selected` is "".
- Sets `files` to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
- Returns if `files.length` is not `1`.
- Sets `[file]` to `files`.
- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(file, "utf8")`; if that fails, returns.
- Returns if `!text.includes(".proof.dfy")`.
- Sets `scopes` to `undefined`.
- Sets `buildOverlay` to `undefined`.
- Sets `parsedJson` to `undefined`.
- Sets `jsonOk` to `false`.
- **Tries the following:**
  - Updates `parsedJson = JSON.parse(text)`.
  - Updates `jsonOk = true`.
  **On failure:** handles it with ``.
- **If** `jsonOk`:
  - Returns if `parsedJson` is missing or false or `parsedJson` is not an object or `Array.isArray(parsedJson)` or `!("tasks" in parsedJson)`.
  - Sets `configObj` to `parsedJson`.
  - Sets `taskMap` to `configObj.tasks`.
  - Returns if `taskMap` is missing or false or `taskMap` is not an object or `Array.isArray(taskMap)` or `!("//#gen" in taskMap)`.
  - Sets `gen` to `(taskMap as Record<string, unknown>)["//#gen"]`.
  - Returns if `gen` is missing or false or `gen` is not an object or `Array.isArray(gen)` or `!("inputs" in gen)`.
  - Sets `inputs` to `(gen as { inputs?: unknown }).inputs`.
  - Returns if `!Array.isArray(inputs)`.
  - Updates `scopes = inputs.flatMap((element) => typeof element === "string" ? l…`.
  - Returns if `scopes.length` is missing or false.
  - Updates `buildOverlay = (input: string) => JSON.stringify({ ...configObj, tasks: { …`.
- **Otherwise:**
  - Calls `(await import("./util.ts")).tsApi()` (as `ts`).
  - Calls `ts.parseJsonText(file, text)` (as `source`).
  - Calls `configProperty(ts, source.statements[0]?.expression, "tasks")` (as `taskMap`).
  - Calls `configProperty(ts, taskMap, "//#gen")` (as `gen`).
  - Calls `configProperty(ts, gen, "inputs")` (as `inputs`).
  - Returns if `inputs` is missing or false or `!ts.isArrayLiteralExpression(inputs)`.
  - Updates `scopes = inputs.elements.flatMap((element) => ts.isStringLiteral(ele…`.
  - Returns if `scopes.length` is missing or false.
  - Sets `position` to `inputs.getStart(source) + 1`.
  - Updates `buildOverlay = (input: string) => text.slice(0, position) + `${JSON.string…`.
- Returns if `!await sameTurboWorkspace(root, options)`.
- Runs `import("./util.ts")` and `legacySpecInputs(root, scopes)` and `generationLayout(root)` concurrently (as `[{ digest }, hidden, genLayout]`).
- Calls `JSON.stringify({ version: 1, hidden, layout: genLayout })` (as `layout`).
- Sets `input` to ``.cache/gen-legacy-${digest(layout)}.json``.
- Calls `buildOverlay(input)` (as `overlay`).
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-turbo-"))` (as `directory`).
- Calls `path.join(directory, path.basename(file))` (as `config`).
- **Tries the following:**
  - Calls `path.join(root, input)` (as `marker`).
  - If `!fs.lstatSync(marker, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(marker, "utf8")` is not `layout`, calls `writeWhole(marker, layout)`.
  - Calls `fs.writeFileSync(config, overlay, { mode: 0o600 })`.
  - Returns `{ args: args.toSpliced(explicit?.index ?? 0, explicit?.count ?? 0, `--root-turbo-json=${c…`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(directory, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [tasks.ts:437–505](../../../../packages/vibestack/src/tasks.ts#L437-L505)*

### `withDynamicConcurrency(options, env)`

*Takes `options` (`string[]`) and `env` (`NodeJS.ProcessEnv`); returns `string[]`.*

- Calls `options.indexOf("--")` (as `boundary`).
- Sets `head` to `options` when `boundary` is below `0`, otherwise `options.slice(0, boundary)`.
- Returns `options` if `env.TURBO_CONCURRENCY` is present or `turboOption(head, "--concurrency")` or `head.some((arg) => arg === "--dry" || arg.startsWith("--dry=")…`.
- Calls `activePeerCount()` (as `peers`).
- Returns `options` if `peers` is at most `1`.
- Calls `Math.max(1, Math.floor(os.availableParallelism() / peers))` (as `cap`).
- Sets `flag` to ``--concurrency=${cap}``.
- Returns `boundary < 0 ? [...options, flag] : options.toSpliced(boundary, 0, flag)`.

*Source: [tasks.ts:507–519](../../../../packages/vibestack/src/tasks.ts#L507-L519)*

### `resolveTurboBinary(turboPackage)`

*Takes `turboPackage` (`string`); returns `{ exe: string; prefixArgs: string[]; }`.*

- Calls `path.dirname(turboPackage)` (as `pkgDir`).
- Calls `path.resolve(pkgDir, JSON.parse(fs.readFileSync(turboPackage, "utf8")).bin.turbo)` (as `turboEntry`).
- **If** `process.platform` is not "win32":
  - Sets `explicit` to `process.env.TURBO_BINARY_PATH`.
  - Returns `{ exe: explicit, prefixArgs: [] }` if `explicit` and `fs.existsSync(explicit)`.
  - Sets `platform` to `"linux"` when `process.platform` is "android", otherwise `process.platform`.
  - Sets `arch` to `"64"` when `process.arch` is "x64", otherwise `process.arch`.
  - Calls `createRequire(turboPackage)` (as `req`).
  - **For each `candidate` in `[`@turbo/${platform}-${arch}/bin/turbo`, `turbo-${platform}…`:**
    - **Tries the following:**
      - Calls `req.resolve(candidate)` (as `resolved`).
      - Returns `{ exe: resolved, prefixArgs: [] }` if `fs.existsSync(resolved)`.
      **On failure:** handles it with ``.
- Returns `{ exe: process.execPath, prefixArgs: [turboEntry] }`.

*Source: [tasks.ts:521–538](../../../../packages/vibestack/src/tasks.ts#L521-L538)*

### `runTasks(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number | null>`.*

- Calls `invokedTasks(args)` (as `tasks`).
- Sets `env` to `{ ...process.env, TURBO_TELEMETRY_DISABLED: "1" }`.
- Sets `turboJsonCache` to `new Map<string, Record<string, unknown> | undefined>()`.
- Sets `cachedJson` to `(file: string) => { if (!turboJsonCache.has(file)) turboJsonCache.set(file, readJso…`.
- Calls `resolveTaskNeeds(root, args, tasks, env, cachedJson)` (as `needs`).
- **If** `needs.native` is missing or false:
  - **For each `key` in `Object.values(nativeKeys)`:**
    - Updates `env[key] ||= randomUUID()`.
- Sets `native` to `[...(needs.native ?? [])]`.
- **If** `needs.toolchainFormal` or `needs.toolchainRuntime` or `needs.evaluator` or `native.length`:
  - Runs `needs.toolchainFormal || needs.toolchainRuntime || native.l…` and `needs.evaluator ? import("./installed.ts") : Promise.resolv…` concurrently (as `[toolchainMod, installedMod]`).
  - Sets `toolchainPromise` to `toolchainMod && (needs.toolchainFormal || needs.toolchainRuntime) ? toolchainMod.to…`.
  - Sets `nativePromise` to `native.length && toolchainMod ? (async () => { const { loadTarget } = await import(…`.
  - If `installedMod`, updates `env.VIBESTACK_QUINT_EVALUATOR = installedMod.evaluatorIdentity(root) ?? randomUUID()`.
  - Runs `toolchainPromise` and `nativePromise` concurrently (as `[computed]`).
  - **If** `computed` and `toolchainMod`:
    - Sets `writeIfChanged` to `(file: string, value: unknown) => { const text = JSON.stringify(value) + "\n"; if (…`.
    - If `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain.json"), computed)`.
    - If `needs.toolchainRuntime` or `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain-runtime.json"), toolchainMod.runtim…`.
- Calls `path.join(os.homedir(), ".config", "vibestack", "turbo-cache.json")` (as `credentials`).
- **If** `env.TURBO_TOKEN` is missing and `fs.existsSync(credentials)`:
  - Runs `import("./toolchain.ts")` and `declaredRemoteApiUrl(root, cachedJson)` concurrently (as `[{ cacheCredentials }, declared]`).
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(credentials, "utf8"))` (as `cache`).
    - If `cache` and `cache` is an object, updates `env = cacheCredentials(env, args, declared, cache)`.
    **If `error (error)` occurs:**
      - Calls `console.error(`warning: ignoring malformed ${credentials}: ${error instanceof Error ? e…`.
- Calls `createRequire(bin("turbo", root)).resolve("turbo/package.json")` (as `turboPackage`).
- Calls `resolveTurboBinary(turboPackage)` (as `turboBin`).
- Awaits `legacyGenerationConfig(root, args, env, needs.reachesGen)` (as `legacy`).
- **Runs with guaranteed cleanup:**
  - Sets `config` to `undefined` when `legacy`, otherwise `await generationConfig(root, args, env)`.
  - Sets `baseOptions` to `legacy?.args ?? (config ? args.toSpliced(config.index, config.count, "--root-turbo-…`.
  - Calls `withDynamicConcurrency(baseOptions, env)` (as `options`).
  - Calls `pathToFileURL(path.join(import.meta.dirname, `memory-preload${path.extname(import.meta.…` (as `preload`).
  - Saves `"dir"` in `preload.searchParams`.
  - Sets `taskEnv` to `withPreload(env, preload.href)` when `memoryLimited()`, otherwise `env`.
  - Calls `startAttached(turboBin.exe, [...turboBin.prefixArgs, "run", ...options], root, "inherit…` (as `child`).
  - Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", resolv…`.
  **Always afterwards:** if `legacy`, calls `fs.rmSync(legacy.directory, { recursive: true, force: true })`.

*Source: [tasks.ts:540–620](../../../../packages/vibestack/src/tasks.ts#L540-L620)*
