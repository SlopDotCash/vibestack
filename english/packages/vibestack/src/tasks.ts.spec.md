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

Delegates to `file.includes(".proof.dfy/")`.

*Source: [tasks.ts:13](../../../../packages/vibestack/src/tasks.ts#L13)*

### `invokedTasks(args)`

*Takes `args` (`readonly string[]`); returns `string[]`.*

- Sets the tasks to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
  - If the argument is "--", exits the loop.
  - When the argument starts with "-":
    - When `!arg.includes("=")`:
      - When the value flags (`VALUE_FLAGS`) already contains the argument:
        - Increments the i.
        - Skips to the next iteration.
      - Sets the allowed to the entry for the argument in OPTIONAL_VALUE_FLAGS.
      - If the allowed exists and the next entry in the arguments is not undefined and the allowed already contains the next entry in the arguments, increments the i.
    - Skips to the next iteration.
  - Appends the argument to the tasks.
- Returns the tasks.

*Source: [tasks.ts:29–45](../../../../packages/vibestack/src/tasks.ts#L29-L45)*

### `bareTask(spec)`

*Takes `spec` (`string`); returns `string`.*

Calls `spec.indexOf("#")`, then returns whether the hash is at least `0 ? spec.slice(hash + 1) : spec`.

*Source: [tasks.ts:47–50](../../../../packages/vibestack/src/tasks.ts#L47-L50)*

### `isFormalTask(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `bareTask(spec)`, then returns whether the name is "check" or the name is "verify" or the name is "test:models" or `(name.startsWith("self…`.

*Source: [tasks.ts:52–56](../../../../packages/vibestack/src/tasks.ts#L52-L56)*

### `isRuntimeToolchainTask(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Calls `bareTask(spec)`, then returns name === "gen" || name === "test" || name === "test:browser.

*Source: [tasks.ts:58–61](../../../../packages/vibestack/src/tasks.ts#L58-L61)*

### `isFormalToolchainRef(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns whether `value.includes("toolchain.json")` and `!value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:63–65](../../../../packages/vibestack/src/tasks.ts#L63-L65)*

### `isRuntimeToolchainRef(value)`

*Takes `value` (`string`); returns `boolean`.*

Delegates to `value.includes("toolchain-runtime.json")`.

*Source: [tasks.ts:67–69](../../../../packages/vibestack/src/tasks.ts#L67-L69)*

### `stripJsonc(text)`

*Takes `text` (`string`); returns `string`.*

- Sets the out to "".
- Sets the in string to false.
- Sets the escape to false.
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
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
    - While the i is below the text's length and the entry for the i in text is not "\n":
      - Increments the i.
    - If the i is below the text's length, updates `out += "\n"`.
    - Skips to the next iteration.
  - When the ch is "/" and the next entry in the text is "*":
    - Updates `i += 2`.
    - While the i is below the text's length and `!(text[i] === "*" && text[i + 1] === "/")`:
      - Increments the i.
    - Increments the i.
    - Skips to the next iteration.
  - Updates `out += ch`.
- Delegates to `out.replace(/,(\s*[}\]])/g, "$1")`.

*Source: [tasks.ts:71–100](../../../../packages/vibestack/src/tasks.ts#L71-L100)*

### `readJsonObject(file)`

*Takes `file` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(file)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`undefined`).
- Tries the following:
  - Calls `JSON.parse(text)`.
  - Returns whether the parsed exists and the parsed is an object and `!Array.isArray(parsed) ? parsed as Record<string,…`.
  On failure:
    - Returns nothing (`undefined`) if the file does not end with ".jsonc".
    - Tries the following:
      - Calls `JSON.parse(stripJsonc(text))`.
      - Returns whether the parsed exists and the parsed is an object and `!Array.isArray(parsed) ? parsed as Record<string,…`.
      On failure:
        - Returns nothing (`undefined`).

*Source: [tasks.ts:102–118](../../../../packages/vibestack/src/tasks.ts#L102-L118)*

### `isRecordObject(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [tasks.ts:120–122](../../../../packages/vibestack/src/tasks.ts#L120-L122)*

### `matchingTaskKeys(taskMap, spec, contextPkg?)`

*Takes `taskMap` (`Record<string, unknown>`), `spec` (`string`), and optional `contextPkg` (`string`); returns `string[]`.*

- When the spec starts with "^":
  - Calls `spec.slice(1)`.
  - Delegates to `Object.keys(taskMap).filter((key) => key === name || (!key.startsWith("//#") && key.end…`.
- When `spec.includes("#")`:
  - Returns `[spec]` if `Object.hasOwn(taskMap, spec)`.
  - Calls `bareTask(spec)`.
  - Returns `Object.hasOwn(taskMap, name) ? [name] : []`.
- When the context package is present:
  - Sets the scoped to ``${contextPkg}#${spec}``.
  - Returns `[scoped]` when `Object.hasOwn(taskMap, scoped)`, otherwise returns `Object.hasOwn(taskMap, spec) ? [spec] : []`.
- Delegates to `Object.keys(taskMap).filter((key) => key === spec || key.endsWith(`#${spec}`))`.

*Source: [tasks.ts:135–151](../../../../packages/vibestack/src/tasks.ts#L135-L151)*

### `resolveTaskNeeds(root, args, tasks, env, readJson?)`

*Takes `root` (`string`), `args` (`readonly string[]`), `tasks` (`readonly string[]`), `env` (`NodeJS.ProcessEnv`), and optional `readJson` (`(file: string) => Record<string, unknown> | undefined`); returns `TaskNeeds`.*

- Sets the conservative to `{ toolchainFormal: true, toolchainRuntime: true, evaluator: true, reachesGen: true }`.
- Calls `args.indexOf("--")`.
- Sets the options to the arguments when the boundary is below 0, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--cwd")`.
- Returns the conservative if the working directory exists and the working directory's value is missing or `path.resolve(root, cwd.value)` is not `path.resolve(root)`.
- Calls `turboOption(options, "--root-turbo-json")`.
- Sets the selected to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
- Returns the conservative if the explicit exists and the explicit's value is missing or the selected is "".
- Sets the files to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
- Returns the conservative if the files' length is not 1.
- Calls `readJson(files[0])`.
- Returns the conservative if the config is missing or `!isRecordObject(config.tasks)`.
- Sets the task map to the config's tasks.
- Sets the global formal toolchain to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets the global runtime toolchain to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
- Sets the global evaluator to whether `Array.isArray(config.globalEnv)` and `config.globalEnv.includes("VIBESTACK_QUINT_EVALU…`.
- Sets the toolchain formal to the global formal toolchain.
- Sets the toolchain runtime to the global runtime toolchain.
- Sets the evaluator to the global evaluator.
- Sets the native to whether `new Set<NativeTarget>()`.
- Sets the read native keys to `(keys: unknown) => { if (!Array.isArray(keys)) return; for (const lang of Object.ke…`.
- Calls `readNativeKeys(config.globalEnv)`.
- Sets the reaches gen to false.
- Calls `options.includes("--only")`.
- Sets the visited to whether `new Set<string>()`.
- Sets the queue to an empty list.
- Sets the enqueue to `(key: string) => { if (visited.has(key)) return; visited.add(key); queue.push(key);…`.
- Walks through each spec in the tasks:
  - When `isFormalTask(spec)`:
    - Updates the toolchain formal to true.
    - Updates the evaluator to true.
  - If `isRuntimeToolchainTask(spec)`, updates the toolchain runtime to true.
  - If the spec is "//#gen" or the spec is "gen", updates the reaches gen to true.
  - Walks through each key in `matchingTaskKeys(taskMap, spec)`:
    - Calls `enqueue(key)`.
- While the queue is non-empty:
  - Calls `queue.pop()`.
  - If the key is "//#gen", updates the reaches gen to true.
  - When `isFormalTask(key)`:
    - Updates the toolchain formal to true.
    - Updates the evaluator to true.
  - If `isRuntimeToolchainTask(key)`, updates the toolchain runtime to true.
  - Sets the def to the entry for the key in taskMap.
  - When `isRecordObject(def)`:
    - When `Array.isArray(def.inputs)`:
      - If the toolchain formal is missing and `def.inputs.some((input) => typeof input === "string" && isFormalToolchainRef(input))`, updates the toolchain formal to true.
      - If the toolchain runtime is missing and `def.inputs.some((input) => typeof input === "string" && isRuntimeToolchainRef(input))`, updates the toolchain runtime to true.
    - Calls `readNativeKeys(def.env)`.
    - If the evaluator is missing and `Array.isArray(def.env)` and `def.env.includes("VIBESTACK_QUINT_EVALUATOR")`, updates the evaluator to true.
    - When `!(only || !Array.isArray(def.dependsOn))`:
      - Calls `key.indexOf("#")`.
      - Sets the context package to `key.slice(0, hash)` when the hash is at least 0, otherwise nothing (`undefined`).
      - Walks through each dep in the def's depends on:
        - When the dep is a string:
          - If the dep is "//#gen", updates the reaches gen to true.
          - Sets the target to `dep.slice(1)` when the dep starts with "^", otherwise the dep.
          - When `isFormalTask(target)`:
            - Updates the toolchain formal to true.
            - Updates the evaluator to true.
          - If `isRuntimeToolchainTask(target)`, updates the toolchain runtime to true.
          - Walks through each next key in `matchingTaskKeys(taskMap, dep, contextPkg)`:
            - Calls `enqueue(nextKey)`.
- Returns `toolchainFormal`, `toolchainRuntime`, `evaluator`, `reachesGen`, and `native`.

*Source: [tasks.ts:153–234](../../../../packages/vibestack/src/tasks.ts#L153-L234)*

### `generationLayout(root)`

*Takes `root` (`string`); asynchronously returns `Promise<GenerationLayout>`.*

- Tries the following:
  - Runs `import("./config.ts")` and `import("./parse.ts")` and `import("./util.ts")` concurrently.
  - Sets the spec directory to `loadConfig(root).spec.dir`.
  - Calls `specFiles(root)`.
  - Calls `[...new Set(files.map((file) => file.slice(specDir.length + 1).split("/")).filter((part…`.
  - Calls `codeDirs(root)`.
  - Sets the inputs to `[ "vibestack.json", ...dirs.flatMap((dir) => [ ...OWNER_MANIFEST_FILES.map((file) =…`.
  - Calls `digest(JSON.stringify(inputs.flatMap((file) => { const absolute = path.join(root, file)…`.
  - Returns `{ kind: files.some(inProofDirectory) ? "proof-directory" : "ordinary", owners: areas.map(…`.
  On failure:
    - Returns `{ kind: "invalid" }`.

*Source: [tasks.ts:236–268](../../../../packages/vibestack/src/tasks.ts#L236-L268)*

### `readGenerationConfig(file)`

*Takes `file` (`string`); returns `{ config: object & Record<"tasks", unknown>; tasks: object & Record<"//#gen", unknown>; gen: object & Record<"inputs", unknown>; } | undefined`.*

- Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
- Returns if the config is missing or the config is not an object or `!("tasks" in config)`.
- Sets `{ tasks }` to the config.
- Returns if the tasks is missing or the tasks is not an object or `!("//#gen" in tasks)`.
- Sets the gen to `tasks["//#gen"]`.
- Returns the void when the gen is missing or the gen is not an object or `!("inputs" in gen)`, otherwise returns `config`, `tasks`, and `gen`.

*Source: [tasks.ts:270–278](../../../../packages/vibestack/src/tasks.ts#L270-L278)*

### `isWorkspacePipeline(root)`

*Takes `root` (`string`); returns `boolean`.*

Delegates to `[ path.join(root, "vibestack", "tasks.ts"), path.join(root, "packages", "vibestack", "s…`.

*Source: [tasks.ts:280–287](../../../../packages/vibestack/src/tasks.ts#L280-L287)*

### `generationConfig(root, args, env)`

*Takes `root` (`string`), `args` (`string[]`), and `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ path: any; index: number; count: number; } | undefined>`.*

- Returns if the environment's github actions is not "true" or the environment's github job is not "verify" or the environment's github workspace is not the root or the environment's github repository is missing or `!env.GITHUB_WORK…`.
- Calls `args.flatMap((arg, index) => /^--root-turbo-json(?:=|$)/.test(arg) ? [index] : [])`.
- Returns if the options' length exceeds 1 or `args.includes("--only")` and `options.length` or `!args.includes("//#gen")`.
- Sets the index to `options[0] ?? args.length`.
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
    - Calls `path.resolve(root, file)`.
    - Returns if `!fs.statSync(resolved).isFile()`.
    - Updates the selected to `readGenerationConfig(resolved)`.
    - Returns if the selected is missing or `!isDeepStrictEqual(stock.gen, selected.gen)`.
  On failure:
    - Returns.
- Sets `{ config, tasks, gen }` to the selected.
- Sets the inputs to the gen's inputs.
- Returns if `!Array.isArray(inputs)` or `!inputs.includes("spec/**")` or `inputs.some((input) => typeof input !== "string" || (input.startsWith("!") && !led…`.
- Awaits `generationLayout(root)`.
- Calls `JSON.stringify({ version: 1, layout })`.
- Sets the layout input to ".cache/gen-layout-" + digest(shape) + ".json".
- Calls `JSON.stringify({ ...config, tasks: { ...tasks, "//#gen": { ...gen, inputs: [...inputs, …`.
- Calls `path.join(root, ".cache", "gen-turbo-" + digest(projected) + ".json")`.
- For each `[file, text]` in `[[path.join(root, layoutInput), shape], [projectedPath, pro…`:
  - If `!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(file, "utf8")` is not the text, calls `writeWhole(file, text)`.
- Returns `{ path: projectedPath, index, count: separate ? 2 : option ? 1 : 0 }`.

*Source: [tasks.ts:289–335](../../../../packages/vibestack/src/tasks.ts#L289-L335)*

### `turboOption(args, name)`

*Takes `args` (`readonly string[]`) and `name` (`string`); returns `{ index: number; count: number; value?: string; } | undefined`.*

- Calls `args.findLastIndex((arg) => arg === name || arg.startsWith(`${name}=`))`.
- Returns if the index is below 0.
- Sets the separate to whether the entry for the index in args is the name.
- Sets the value to the next entry in the arguments when the separate exists, otherwise `args[index].slice(name.length + 1)`.
- Returns whether `{ index, count: separate ? 2 : 1, value: value && (!separate || !value.startsWith("-")) ?…`.

*Source: [tasks.ts:339–345](../../../../packages/vibestack/src/tasks.ts#L339-L345)*

### `sameTurboWorkspace(root, args)`

*Takes `root` (`string`) and `args` (`readonly string[]`); asynchronously returns `Promise<boolean>`.*

- Calls `turboOption(args, "--cwd")`.
- Returns true if the working directory is missing.
- Returns false if the working directory's value is missing.
- Tries the following:
  - Awaits `import("./util.ts")`.
  - Calls `fs.realpathSync(root)`.
  - Calls `projectRoot(cwd.value, root)`.
  - Calls `path.relative(workspace, directory)`.
  - Returns true if the relative is missing.
  - Returns false if `path.isAbsolute(relative)` or `relative.split(path.sep)[0]` is ".." or `args.includes("--skip-infer")`.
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

*Takes `root` (`string`) and `scopes` (`readonly string[]`); asynchronously returns `Promise<LegacySpecInput[]>`.*

- Runs `import("./parse.ts")` and `import("./util.ts")` concurrently.
- Sets the signature to an empty list.
- Walks through each scope in `new Set(scopes)`:
  - Calls `scope.split("/")`.
  - Calls `path.join(root, container)`.
  - Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`.
  - When the entry exists:
    - Sets the projects to `[root]` when the scope is "spec", otherwise `entry.isDirectory() ? fs.readdirSync(directory, { withF…`.
    - Walks through each project in `projects.sort()`:
      - Calls `path.relative(root, path.join(project, "spec"))`.
      - Calls `fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })`.
      - When the spec exists:
        - When `!spec.isDirectory()`:
          - Appends `{ directory: name, kind: "invalid" }` to the signature.
          - Skips to the next iteration.
        - Tries the following:
          - Calls `specFiles(project).filter(inProofDirectory)`.
          - If `hidden.length`, appends `{ directory: name, kind: "hidden", models: hidden.map((file…` to the signature.
          On failure:
            - Appends `{ directory: name, kind: "invalid" }` to the signature.
- Returns the signature.

*Source: [tasks.ts:375–403](../../../../packages/vibestack/src/tasks.ts#L375-L403)*

### `configProperty(ts, node, name)`

*Takes `ts` (`typeof TS`), `node` (`TS.Expression | undefined`), and `name` (`string`).*

Returns if the node is missing or `!ts.isObjectLiteralExpression(node)`, calls `node.properties.filter((property): property is TS.PropertyAssignment => ts.isPropertyAs…`, and returns `matches[0].initializer` if the matches' length is 1.

*Source: [tasks.ts:405–410](../../../../packages/vibestack/src/tasks.ts#L405-L410)*

### `declaredRemoteApiUrl(root, readJson?)`

*Takes `root` (`string`) and optional `readJson` (`(file: string) => Record<string, unknown> | undefined`); asynchronously returns `Promise<string | undefined>`.*

- Walks through each name in `["turbo.json", "turbo.jsonc"]`:
  - Calls `path.join(root, name)`.
  - Calls `readJson(file)`.
  - When the parsed exists:
    - Sets the remote cache to the parsed's remote cache.
    - Returns the remote cache's API URL when the remote cache exists and the remote cache is an object and `"apiUrl" in remoteCache` and the remote cache's API URL is a string, otherwise returns nothing (`undefined`).
- Calls `path.join(root, "turbo.jsonc")`.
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

*Takes `root` (`string`), `args` (`string[]`), `env` (`NodeJS.ProcessEnv`), and `reachesGen` (`boolean`); asynchronously returns `Promise<{ args: string[]; directory: any; } | undefined>`.*

- Returns if the reaches gen is missing.
- Calls `args.indexOf("--")`.
- Sets the options to the arguments when the boundary is below 0, otherwise `args.slice(0, boundary)`.
- Calls `turboOption(options, "--root-turbo-json")`.
- Sets the selected to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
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
  - Returns if the parsed JSON is missing or the parsed JSON is not an object or `Array.isArray(parsedJson)` or `!("tasks" in parsedJson)`.
  - Sets the config object to the parsed JSON.
  - Sets the task map to the config object's tasks.
  - Returns if the task map is missing or the task map is not an object or `Array.isArray(taskMap)` or `!("//#gen" in taskMap)`.
  - Sets the gen to whether `(taskMap as Record<string, unknown>)["//#gen"]`.
  - Returns if the gen is missing or the gen is not an object or `Array.isArray(gen)` or `!("inputs" in gen)`.
  - Sets the inputs to `(gen as { inputs?: unknown }).inputs`.
  - Returns if `!Array.isArray(inputs)`.
  - Updates the scopes to `inputs.flatMap((element) => typeof element === "string" ? l…`.
  - Returns if the scopes' length is missing.
  - Updates the build overlay to `(input: string) => JSON.stringify({ ...configObj, tasks: { …`.
- Otherwise:
  - Calls `(await import("./util.ts")).tsApi()`.
  - Calls `ts.parseJsonText(file, text)`.
  - Calls `configProperty(ts, source.statements[0]?.expression, "tasks")`.
  - Calls `configProperty(ts, taskMap, "//#gen")`.
  - Calls `configProperty(ts, gen, "inputs")`.
  - Returns if the inputs is missing or `!ts.isArrayLiteralExpression(inputs)`.
  - Updates the scopes to `inputs.elements.flatMap((element) => ts.isStringLiteral(ele…`.
  - Returns if the scopes' length is missing.
  - Sets the position to `inputs.getStart(source) + 1`.
  - Updates the build overlay to `(input: string) => text.slice(0, position) + `${JSON.string…`.
- Returns if `!await sameTurboWorkspace(root, options)`.
- Runs `import("./util.ts")` and `legacySpecInputs(root, scopes)` and `generationLayout(root)` concurrently.
- Calls `JSON.stringify({ version: 1, hidden, layout: genLayout })`.
- Sets the input to ``.cache/gen-legacy-${digest(layout)}.json``.
- Calls `buildOverlay(input)`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-turbo-"))`.
- Calls `path.join(directory, path.basename(file))`.
- Tries the following:
  - Calls `path.join(root, input)`.
  - If `!fs.lstatSync(marker, { throwIfNoEntry: false })?.isFile()` or `fs.readFileSync(marker, "utf8")` is not the layout, calls `writeWhole(marker, layout)`.
  - Calls `fs.writeFileSync(config, overlay, { mode: 0o600 })`.
  - Returns `{ args: args.toSpliced(explicit?.index ?? 0, explicit?.count ?? 0, `--root-turbo-json=${c…`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(directory, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [tasks.ts:437–505](../../../../packages/vibestack/src/tasks.ts#L437-L505)*

### `withDynamicConcurrency(options, env)`

*Takes `options` (`string[]`) and `env` (`NodeJS.ProcessEnv`); returns `string[]`.*

- Calls `options.indexOf("--")`.
- Sets the head to the options when the boundary is below 0, otherwise `options.slice(0, boundary)`.
- Returns the options if the environment's turbo concurrency is present or `turboOption(head, "--concurrency")` or `head.some((arg) => arg === "--dry" || arg.startsWith("--dry=")…`.
- Calls `activePeerCount()`.
- Returns the options if the peers is at most 1.
- Calls `Math.max(1, Math.floor(os.availableParallelism() / peers))`.
- Sets the flag to ``--concurrency=${cap}``.
- Returns whether the boundary is below `0 ? [...options, flag] : options.toSpliced(boundary, 0, flag)`.

*Source: [tasks.ts:507–519](../../../../packages/vibestack/src/tasks.ts#L507-L519)*

### `resolveTurboBinary(turboPackage)`

*Takes `turboPackage` (`string`); returns `{ exe: string; prefixArgs: string[]; }`.*

- Calls `path.dirname(turboPackage)`.
- Calls `path.resolve(pkgDir, JSON.parse(fs.readFileSync(turboPackage, "utf8")).bin.turbo)`.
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
- Returns `{ exe: process.execPath, prefixArgs: [turboEntry] }`.

*Source: [tasks.ts:521–538](../../../../packages/vibestack/src/tasks.ts#L521-L538)*

### `runTasks(root, args)`

*Takes `root` (`string`) and `args` (`string[]`); asynchronously returns `Promise<number | null>`.*

- Calls `invokedTasks(args)`.
- Sets the environment to `{ ...process.env, TURBO_TELEMETRY_DISABLED: "1" }`.
- Sets the turbo JSON cache to whether `new Map<string, Record<string, unknown> | undefined>()`.
- Sets the cached JSON to `(file: string) => { if (!turboJsonCache.has(file)) turboJsonCache.set(file, readJso…`.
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
    - Sets the write if changed to `(file: string, value: unknown) => { const text = JSON.stringify(value) + "\n"; if (…`.
    - If `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain.json"), computed)`.
    - If `needs.toolchainRuntime` or `needs.toolchainFormal`, calls `writeIfChanged(path.join(root, ".cache", "toolchain-runtime.json"), toolchainMod.runtim…`.
- Calls `path.join(os.homedir(), ".config", "vibestack", "turbo-cache.json")`.
- When the environment's turbo token is missing and `fs.existsSync(credentials)`:
  - Runs `import("./toolchain.ts")` and `declaredRemoteApiUrl(root, cachedJson)` concurrently.
  - Tries the following:
    - Calls `JSON.parse(fs.readFileSync(credentials, "utf8"))`.
    - If the cache exists and the cache is an object, updates the environment to `cacheCredentials(env, args, declared, cache)`.
    If `error (error)` occurs:
      - Calls `console.error(`warning: ignoring malformed ${credentials}: ${error instanceof Error ? e…`.
- Calls `createRequire(bin("turbo", root)).resolve("turbo/package.json")`.
- Calls `resolveTurboBinary(turboPackage)`.
- Awaits `legacyGenerationConfig(root, args, env, needs.reachesGen)`.
- Runs with guaranteed cleanup:
  - Sets the config to nothing (`undefined`) when the legacy exists, otherwise `await generationConfig(root, args, env)`.
  - Sets the base options to `legacy?.args ?? (config ? args.toSpliced(config.index, config.count, "--root-turbo-…`.
  - Calls `withDynamicConcurrency(baseOptions, env)`.
  - Calls `pathToFileURL(path.join(import.meta.dirname, `memory-preload${path.extname(import.meta.…`.
  - Saves "dir" in the preload's search parameters.
  - Sets the task environment to `withPreload(env, preload.href)` when `memoryLimited()`, otherwise the environment.
  - Calls `startAttached(turboBin.exe, [...turboBin.prefixArgs, "run", ...options], root, "inherit…`.
  - Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", resolv…`.
  Always afterwards: if the legacy exists, calls `fs.rmSync(legacy.directory, { recursive: true, force: true })`.

*Source: [tasks.ts:540–620](../../../../packages/vibestack/src/tasks.ts#L540-L620)*
