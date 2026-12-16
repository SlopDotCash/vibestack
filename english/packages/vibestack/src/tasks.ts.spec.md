# Module Specification: `tasks.ts`

- **Source:** `packages/vibestack/src/tasks.ts` (TypeScript, rev `9ddb4b214a6b`)
- **Coverage:** 34 explained · 0 partial · 0 opaque (34 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `GenerationLayout` | { kind: "ordinary" \| "proof-directory"; owners: [string, string \| null][]; dirs: string[]; configuration: string } \| { … | `tasks.ts:L12` |
| type | `NativeTarget` | keyof typeof nativeKeys | `tasks.ts:L125` |
| interface | `TaskNeeds` | readonly `native?: ReadonlySet<NativeTarget>`, readonly `toolchainFormal: boolean`, readonly `toolchainRuntime: boolean`, readonly `evaluator: boolean`, readonly `reachesGen: boolean` | `tasks.ts:L127-L133` |
| type | `LegacySpecInput` | { directory: string; kind: "invalid" } \| { directory: string; kind: "hidden"; models: [string, string][] } | `tasks.ts:L373` |

## Behaviors

### `inProofDirectory` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `file.includes(".proof.dfy/")`.

<details>
<summary>Details & Provenance (`tasks.ts:L13`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:13-13` (offsets `623..695`, hash `e1fd6f330b2f`)

</details>

### `invokedTasks` (function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `tasks` to `[]`.
2. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--"`:
      1. **[Opaque expression]** `break;` (`tasks.ts:L33`).
   3. **If** `arg.startsWith("-")`:
      1. **If** `!arg.includes("=")`:
         1. **If** `VALUE_FLAGS.has(arg)`:
            1. Mutates state: Increments `i`.
            2. **[Opaque expression]** `continue;` (`tasks.ts:L36`).
         2. Sets `allowed` to `OPTIONAL_VALUE_FLAGS[arg]`.
         3. **If** `allowed && args[i + 1] !== undefined && allowed.has(args[i + 1])`:
            1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`tasks.ts:L40`).
   4. Calls `tasks.push(arg)`.
3. Returns `tasks`.

<details>
<summary>Details & Provenance (`tasks.ts:L29-L45`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/tasks.ts:29-45` (offsets `1374..1881`, hash `a054fb8a3f96`)

</details>

### `bareTask` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `hash`: Calls `spec.indexOf("#")`.
2. Returns `hash >= 0 ? spec.slice(hash + 1) : spec`.

<details>
<summary>Details & Provenance (`tasks.ts:L47-L50`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/tasks.ts:47-50` (offsets `1883..2010`, hash `6f6a8bc9a891`)

</details>

### `isFormalTask` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `name`: Calls `bareTask(spec)`.
2. Returns `name === "check" || name === "verify" || name === "test:models" || (name.startsWith("self…`.

<details>
<summary>Details & Provenance (`tasks.ts:L52-L56`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:52-56` (offsets `2012..2304`, hash `27044c4fbf42`)

</details>

### `isRuntimeToolchainTask` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `name`: Calls `bareTask(spec)`.
2. Returns `name === "gen" || name === "test" || name === "test:browser"`.

<details>
<summary>Details & Provenance (`tasks.ts:L58-L61`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:58-61` (offsets `2306..2466`, hash `064293c282e7`)

</details>

### `isFormalToolchainRef` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value.includes("toolchain.json") && !value.includes("toolchain-runtime.json")`.

<details>
<summary>Details & Provenance (`tasks.ts:L63-L65`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:63-65` (offsets `2468..2613`, hash `52c4bb4ff31f`)

</details>

### `isRuntimeToolchainRef` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `value.includes("toolchain-runtime.json")`.

<details>
<summary>Details & Provenance (`tasks.ts:L67-L69`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:67-69` (offsets `2615..2724`, hash `b79224da64b5`)

</details>

### `stripJsonc` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `""`.
2. Sets `inString` to `false`.
3. Sets `escape` to `false`.
4. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `inString`:
      1. Mutates state: out += ch.
      2. **If** `escape`:
         1. Mutates state: escape = false.
         **Otherwise:**
            1. **If** `ch === "\\"`:
               1. Mutates state: escape = true.
               **Otherwise:**
                  1. **If** `ch === '"'`:
                     1. Mutates state: inString = false.
      3. **[Opaque expression]** `continue;` (`tasks.ts:L82`).
   3. **If** `ch === '"'`:
      1. Mutates state: inString = true.
      2. Mutates state: out += ch.
      3. **[Opaque expression]** `continue;` (`tasks.ts:L84`).
   4. **If** `ch === "/" && text[i + 1] === "/"`:
      1. Mutates state: i += 2.
      2. **Loops (while)** over `i < text.length && text[i] !== "\n"`:
         1. Mutates state: Increments `i`.
      3. **If** `i < text.length`:
         1. Mutates state: out += "\n".
      4. **[Opaque expression]** `continue;` (`tasks.ts:L89`).
   5. **If** `ch === "/" && text[i + 1] === "*"`:
      1. Mutates state: i += 2.
      2. **Loops (while)** over `i < text.length && !(text[i] === "*" && text[i + 1] === "/")`:
         1. Mutates state: Increments `i`.
      3. Mutates state: Increments `i`.
      4. **[Opaque expression]** `continue;` (`tasks.ts:L95`).
   6. Mutates state: out += ch.
5. Returns result of: Calls `out.replace(/,(\s*[}\]])/g, "$1")`.

<details>
<summary>Details & Provenance (`tasks.ts:L71-L100`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/tasks.ts:71-100` (offsets `2726..3553`, hash `b502de8643bc`)

</details>

### `readJsonObject` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(file)`:
   1. Returns `undefined`.
2. Sets `text` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(text)`.
   2. Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
   **On failure** (`any exception`):
      1. **If** `!file.endsWith(".jsonc")`:
         1. Returns `undefined`.
      2. **Runs protected scope** with failure handling:
         1. Stores as `parsed`: Calls `JSON.parse(stripJsonc(text))`.
         2. Returns `parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string,…`.
         **On failure** (`any exception`):
            1. Returns `undefined`.

<details>
<summary>Details & Provenance (`tasks.ts:L102-L118`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/tasks.ts:102-118` (offsets `3555..4259`, hash `f7336e3fae28`)

</details>

### `isRecordObject` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`tasks.ts:L120-L122`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:120-122` (offsets `4261..4417`, hash `ac20cfde3e1d`)

</details>

### `matchingTaskKeys` (function)

- **Inputs:** `taskMap: Record<string, unknown>`, `spec: string`, `contextPkg?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `spec.startsWith("^")`:
   1. Stores as `name`: Calls `spec.slice(1)`.
   2. Returns result of: Calls `Object.keys(taskMap).filter((key) => key === name || (!key.startsWith("//#") && key.end…`.
2. **If** `spec.includes("#")`:
   1. **If** `Object.hasOwn(taskMap, spec)`:
      1. Returns `[spec]`.
   2. Stores as `name`: Calls `bareTask(spec)`.
   3. Returns `Object.hasOwn(taskMap, name) ? [name] : []`.
3. **If** `contextPkg !== undefined`:
   1. Sets `scoped` to ``${contextPkg}#${spec}``.
   2. **If** `Object.hasOwn(taskMap, scoped)`:
      1. Returns `[scoped]`.
   3. Returns `Object.hasOwn(taskMap, spec) ? [spec] : []`.
4. Returns result of: Calls `Object.keys(taskMap).filter((key) => key === spec || key.endsWith(`#${spec}`))`.

<details>
<summary>Details & Provenance (`tasks.ts:L135-L151`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/tasks.ts:135-151` (offsets `4779..5528`, hash `465589bf8d6c`)

</details>

### `resolveTaskNeeds` (function)

- **Inputs:** `root: string`, `args: readonly string[]`, `tasks: readonly string[]`, `env: NodeJS.ProcessEnv`, `readJson: (file: string) => Record<string, unknown> | undefined`
- **Contract (declared/inferred):** Returns `TaskNeeds`

**Execution sequence:**
1. Sets `conservative` to `{ toolchainFormal: true, toolchainRuntime: true, evaluator: true, reachesGen: true }`.
2. Stores as `boundary`: Calls `args.indexOf("--")`.
3. Sets `options` to `boundary < 0 ? args : args.slice(0, boundary)`.
4. Stores as `cwd`: Calls `turboOption(options, "--cwd")`.
5. **If** `cwd && (!cwd.value || path.resolve(root, cwd.value) !== path.resolve(root))`:
   1. Returns `conservative`.
6. Stores as `explicit`: Calls `turboOption(options, "--root-turbo-json")`.
7. Sets `selected` to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
8. **If** `(explicit && !explicit.value) || selected === ""`:
   1. Returns `conservative`.
9. Sets `files` to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
10. **If** `files.length !== 1`:
   1. Returns `conservative`.
11. Stores as `config`: Calls `readJson(files[0])`.
12. **If** `!config || !isRecordObject(config.tasks)`:
   1. Returns `conservative`.
13. Sets `taskMap` to `config.tasks`.
14. Sets `globalFormalToolchain` to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
15. Sets `globalRuntimeToolchain` to `Array.isArray(config.globalDependencies) && config.globalDependencies.some((dep) =>…`.
16. Sets `globalEvaluator` to `Array.isArray(config.globalEnv) && config.globalEnv.includes("VIBESTACK_QUINT_EVALU…`.
17. Sets `toolchainFormal` to `globalFormalToolchain`.
18. Sets `toolchainRuntime` to `globalRuntimeToolchain`.
19. Sets `evaluator` to `globalEvaluator`.
20. Sets `native` to `new Set<NativeTarget>()`.
21. Sets `readNativeKeys` to `(keys: unknown) => { if (!Array.isArray(keys)) return; for (const lang of Object.ke…`.
22. Calls `readNativeKeys(config.globalEnv)`.
23. Sets `reachesGen` to `false`.
24. Stores as `only`: Calls `options.includes("--only")`.
25. Sets `visited` to `new Set<string>()`.
26. Sets `queue` to `[]`.
27. Sets `enqueue` to `(key: string) => { if (visited.has(key)) return; visited.add(key); queue.push(key);…`.
28. **Loops (for-of)** over `const spec of tasks`:
   1. **If** `isFormalTask(spec)`:
      1. Mutates state: toolchainFormal = true.
      2. Mutates state: evaluator = true.
   2. **If** `isRuntimeToolchainTask(spec)`:
      1. Mutates state: toolchainRuntime = true.
   3. **If** `spec === "//#gen" || spec === "gen"`:
      1. Mutates state: reachesGen = true.
   4. **Loops (for-of)** over `const key of matchingTaskKeys(taskMap, spec)`:
      1. Calls `enqueue(key)`.
29. **Loops (while)** over `queue.length > 0`:
   1. Stores as `key`: Calls `queue.pop()`.
   2. **If** `key === "//#gen"`:
      1. Mutates state: reachesGen = true.
   3. **If** `isFormalTask(key)`:
      1. Mutates state: toolchainFormal = true.
      2. Mutates state: evaluator = true.
   4. **If** `isRuntimeToolchainTask(key)`:
      1. Mutates state: toolchainRuntime = true.
   5. Sets `def` to `taskMap[key]`.
   6. **If** `!isRecordObject(def)`:
      1. **[Opaque expression]** `continue;` (`tasks.ts:L208`).
   7. **If** `Array.isArray(def.inputs)`:
      1. **If** `!toolchainFormal && def.inputs.some((input) => typeof input === "string" && isF…`:
         1. Mutates state: toolchainFormal = true.
      2. **If** `!toolchainRuntime && def.inputs.some((input) => typeof input === "string" && is…`:
         1. Mutates state: toolchainRuntime = true.
   8. Calls `readNativeKeys(def.env)`.
   9. **If** `!evaluator && Array.isArray(def.env) && def.env.includes("VIBESTACK_QUINT_EVALU…`:
      1. Mutates state: evaluator = true.
   10. **If** `only || !Array.isArray(def.dependsOn)`:
      1. **[Opaque expression]** `continue;` (`tasks.ts:L221`).
   11. Stores as `hash`: Calls `key.indexOf("#")`.
   12. Sets `contextPkg` to `hash >= 0 ? key.slice(0, hash) : undefined`.
   13. **Loops (for-of)** over `const dep of def.dependsOn`:
      1. **If** `typeof dep !== "string"`:
         1. **[Opaque expression]** `continue;` (`tasks.ts:L225`).
      2. **If** `dep === "//#gen"`:
         1. Mutates state: reachesGen = true.
      3. Sets `target` to `dep.startsWith("^") ? dep.slice(1) : dep`.
      4. **If** `isFormalTask(target)`:
         1. Mutates state: toolchainFormal = true.
         2. Mutates state: evaluator = true.
      5. **If** `isRuntimeToolchainTask(target)`:
         1. Mutates state: toolchainRuntime = true.
      6. **Loops (for-of)** over `const nextKey of matchingTaskKeys(taskMap, dep, contextPkg)`:
         1. Calls `enqueue(nextKey)`.
30. Returns `{ toolchainFormal, toolchainRuntime, evaluator, reachesGen, native }`.

<details>
<summary>Details & Provenance (`tasks.ts:L153-L234`, status: explained)</summary>

- Raw return type: `TaskNeeds`
- Source span: `packages/vibestack/src/tasks.ts:153-234` (offsets `5530..9641`, hash `699221878d1f`)

</details>

### `generationLayout` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<GenerationLayout>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `[{ cargoWorkspaceMemberDirs, loadConfig…`: **Runs concurrently**: `import("./config.ts")`, `import("./parse.ts")`, `import("./util.ts")`
   2. Sets `specDir` to `loadConfig(root).spec.dir`.
   3. Stores as `files`: Calls `specFiles(root)`.
   4. Stores as `areas`: Calls `[...new Set(files.map((file) => file.slice(specDir.length + 1).split("/")).filter((part…`.
   5. Stores as `dirs`: Calls `codeDirs(root)`.
   6. Sets `inputs` to `[ "vibestack.json", ...dirs.flatMap((dir) => [ ...OWNER_MANIFEST_FILES.map((file) =…`.
   7. Stores as `configuration`: Calls `digest(JSON.stringify(inputs.flatMap((file) => { const absolute = path.join(root, file)…`.
   8. Returns `{ kind: files.some(inProofDirectory) ? "proof-directory" : "ordinary", owners: areas.map(…`.
   **On failure** (`any exception`):
      1. Returns `{ kind: "invalid" }`.

<details>
<summary>Details & Provenance (`tasks.ts:L236-L268`, status: explained)</summary>

- Raw return type: `Promise<GenerationLayout>`
- Source span: `packages/vibestack/src/tasks.ts:236-268` (offsets `9643..11080`, hash `1d5ff607108e`)

</details>

### `readGenerationConfig` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ config: object & Record<"tasks", unknown>; tasks: object & Record<"//#gen", unknown>; gen: object & Record<"inputs", unknown>; } | undefined`

**Execution sequence:**
1. Stores as `config`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
2. **If** `!config || typeof config !== "object" || !("tasks" in config)`:
   1. Returns `void`.
3. Sets `{ tasks }` to `config`.
4. **If** `!tasks || typeof tasks !== "object" || !("//#gen" in tasks)`:
   1. Returns `void`.
5. Sets `gen` to `tasks["//#gen"]`.
6. **If** `!gen || typeof gen !== "object" || !("inputs" in gen)`:
   1. Returns `void`.
7. Returns `{ config, tasks, gen }`.

<details>
<summary>Details & Provenance (`tasks.ts:L270-L278`, status: explained)</summary>

- Raw return type: `{ config: object & Record<"tasks", unknown>; tasks: object & Record<"//#gen", unknown>; gen: object & Record<"inputs", unknown>; } | undefined`
- Source span: `packages/vibestack/src/tasks.ts:270-278` (offsets `11082..11511`, hash `b3fa70aff5a6`)

</details>

### `isWorkspacePipeline` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `[ path.join(root, "vibestack", "tasks.ts"), path.join(root, "packages", "vibestack", "s…`.

<details>
<summary>Details & Provenance (`tasks.ts:L280-L287`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/tasks.ts:280-287` (offsets `11513..11862`, hash `51fee82eccdd`)

</details>

### `generationConfig` (function)

- **Inputs:** `root: string`, `args: string[]`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ path: any; index: number; count: number; } | undefined>`

**Execution sequence:**
1. **If** `env.GITHUB_ACTIONS !== "true" || env.GITHUB_JOB !== "verify" || env.GITHUB_WORK…`:
   1. Returns `void`.
2. Stores as `options`: Calls `args.flatMap((arg, index) => /^--root-turbo-json(?:=|$)/.test(arg) ? [index] : [])`.
3. **If** `options.length > 1 || (args.includes("--only") && (options.length || !args.incl…`:
   1. Returns `void`.
4. Sets `index` to `options[0] ?? args.length`.
5. Sets `option` to `args[index]`.
6. Sets `separate` to `option === "--root-turbo-json"`.
7. Sets `file` to `separate ? args[index + 1] : option?.slice("--root-turbo-json=".length)`.
8. **If** `option && (!file || (separate && file.startsWith("-")))`:
   1. Returns `void`.
9. Stores as `{ digest, packageScripts }`: Awaits `import("./util.ts")`.
10. Sets `selected` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Stores as `scripts`: Calls `packageScripts(root)`.
   2. Sets `validGenScripts` to `new Set(["node vibestack/spec.ts gen", "node packages/vibestack/src/spec.ts gen", "…`.
   3. **If** `!validGenScripts.has(scripts.gen) || scripts.pregen || scripts.postgen || fs.ls…`:
      1. Returns `void`.
   4. Stores as `stock`: Calls `readGenerationConfig(path.join(root, "turbo.json"))`.
   5. **If** `!stock`:
      1. Returns `void`.
   6. Mutates state: selected = stock.
   7. **If** `file`:
      1. Stores as `resolved`: Calls `path.resolve(root, file)`.
      2. **If** `!fs.statSync(resolved).isFile()`:
         1. Returns `void`.
      3. Mutates state: selected = readGenerationConfig(resolved).
      4. **If** `!selected || !isDeepStrictEqual(stock.gen, selected.gen)`:
         1. Returns `void`.
   **On failure** (`any exception`):
      1. Returns `void`.
12. Sets `{ config, tasks, gen }` to `selected`.
13. Sets `inputs` to `gen.inputs`.
14. **If** `!Array.isArray(inputs) || !inputs.includes("spec/**") || inputs.some((input) =>…`:
   1. Returns `void`.
15. Stores as `layout`: Awaits `generationLayout(root)`.
16. Stores as `shape`: Calls `JSON.stringify({ version: 1, layout })`.
17. Sets `layoutInput` to `".cache/gen-layout-" + digest(shape) + ".json"`.
18. Stores as `projected`: Calls `JSON.stringify({ ...config, tasks: { ...tasks, "//#gen": { ...gen, inputs: [...inputs, …`.
19. Stores as `projectedPath`: Calls `path.join(root, ".cache", "gen-turbo-" + digest(projected) + ".json")`.
20. **Loops (for-of)** over `const [file, text] of [[path.join(root, layoutInput), shape], [projecte…`:
   1. **If** `!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile() || fs.readFileSync(fil…`:
      1. Calls `writeWhole(file, text)`.
21. Returns `{ path: projectedPath, index, count: separate ? 2 : option ? 1 : 0 }`.

<details>
<summary>Details & Provenance (`tasks.ts:L289-L335`, status: explained)</summary>

- Raw return type: `Promise<{ path: any; index: number; count: number; } | undefined>`
- Source span: `packages/vibestack/src/tasks.ts:289-335` (offsets `11864..14789`, hash `c07c7987e748`)

</details>

### `turboOption` (function)

- **Inputs:** `args: readonly string[]`, `name: string`
- **Contract (declared/inferred):** Returns `{ index: number; count: number; value?: string; } | undefined`

**Execution sequence:**
1. Stores as `index`: Calls `args.findLastIndex((arg) => arg === name || arg.startsWith(`${name}=`))`.
2. **If** `index < 0`:
   1. Returns `void`.
3. Sets `separate` to `args[index] === name`.
4. Sets `value` to `separate ? args[index + 1] : args[index].slice(name.length + 1)`.
5. Returns `{ index, count: separate ? 2 : 1, value: value && (!separate || !value.startsWith("-")) ?…`.

<details>
<summary>Details & Provenance (`tasks.ts:L339-L345`, status: explained)</summary>

- Raw return type: `{ index: number; count: number; value?: string; } | undefined`
- Source span: `packages/vibestack/src/tasks.ts:339-345` (offsets `14889..15370`, hash `58205555124c`)

</details>

### `sameTurboWorkspace` (function)

- **Inputs:** `root: string`, `args: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `cwd`: Calls `turboOption(args, "--cwd")`.
2. **If** `!cwd`:
   1. Returns `true`.
3. **If** `!cwd.value`:
   1. Returns `false`.
4. **Runs protected scope** with failure handling:
   1. Stores as `{ projectRoot }`: Awaits `import("./util.ts")`.
   2. Stores as `workspace`: Calls `fs.realpathSync(root)`.
   3. Stores as `directory`: Calls `projectRoot(cwd.value, root)`.
   4. Stores as `relative`: Calls `path.relative(workspace, directory)`.
   5. **If** `!relative`:
      1. Returns `true`.
   6. **If** `path.isAbsolute(relative) || relative.split(path.sep)[0] === ".." || args.inclu…`:
      1. Returns `false`.
   7. Sets `member` to `undefined`.
   8. **Loops (for)** over `let at = directory; path.relative(workspace, at); at = path.dirname(at)`:
      1. **If** `[".git", "pnpm-workspace.yaml"].some((file) => fs.existsSync(path.join(at, file…`:
         1. Returns `false`.
      2. **If** `!member && fs.existsSync(path.join(at, "package.json"))`:
         1. Mutates state: member = at.
   9. **If** `!member`:
      1. Returns `true`.
   10. Stores as `listed`: Awaits `exec("pnpm", ["list", "--recursive", "--depth", "-1", "--json"], root)`.
   11. Sets `projects` to `listed.status === 0 ? JSON.parse(listed.stdout) : undefined`.
   12. Returns `Array.isArray(projects) && projects.some((project: unknown) => typeof project === "object…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`tasks.ts:L347-L371`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/tasks.ts:347-371` (offsets `15372..16681`, hash `77f749518714`)

</details>

### `legacySpecInputs` (function)

- **Inputs:** `root: string`, `scopes: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<LegacySpecInput[]>`

**Execution sequence:**
1. Stores as `[{ specFiles }, { digest }]`: **Runs concurrently**: `import("./parse.ts")`, `import("./util.ts")`
2. Sets `signature` to `[]`.
3. **Loops (for-of)** over `const scope of new Set(scopes)`:
   1. Stores as `[container]`: Calls `scope.split("/")`.
   2. Stores as `directory`: Calls `path.join(root, container)`.
   3. Stores as `entry`: Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`.
   4. **If** `!entry`:
      1. **[Opaque expression]** `continue;` (`tasks.ts:L382`).
   5. Sets `projects` to `scope === "spec" ? [root] : entry.isDirectory() ? fs.readdirSync(directory, { withF…`.
   6. **Loops (for-of)** over `const project of projects.sort()`:
      1. Stores as `name`: Calls `path.relative(root, path.join(project, "spec"))`.
      2. Stores as `spec`: Calls `fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })`.
      3. **If** `!spec`:
         1. **[Opaque expression]** `continue;` (`tasks.ts:L389`).
      4. **If** `!spec.isDirectory()`:
         1. Calls `signature.push({ directory: name, kind: "invalid" })`.
         2. **[Opaque expression]** `continue;` (`tasks.ts:L392`).
      5. **Runs protected scope** with failure handling:
         1. Stores as `hidden`: Calls `specFiles(project).filter(inProofDirectory)`.
         2. **If** `hidden.length`:
            1. Calls `signature.push({ directory: name, kind: "hidden", models: hidden.map((file) => [file, d…`.
         **On failure** (`any exception`):
            1. Calls `signature.push({ directory: name, kind: "invalid" })`.
4. Returns `signature`.

<details>
<summary>Details & Provenance (`tasks.ts:L375-L403`, status: explained)</summary>

- Raw return type: `Promise<LegacySpecInput[]>`
- Source span: `packages/vibestack/src/tasks.ts:375-403` (offsets `16815..18234`, hash `e130f5b00261`)

</details>

### `configProperty` (function)

- **Inputs:** `ts: typeof TS`, `node: TS.Expression | undefined`, `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!node || !ts.isObjectLiteralExpression(node)`:
   1. Returns `void`.
2. Stores as `matches`: Calls `node.properties.filter((property): property is TS.PropertyAssignment => ts.isPropertyAs…`.
3. **If** `matches.length === 1`:
   1. Returns `matches[0].initializer`.

<details>
<summary>Details & Provenance (`tasks.ts:L405-L410`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/tasks.ts:405-410` (offsets `18236..18669`, hash `914f28fd57d9`)

</details>

### `declaredRemoteApiUrl` (function)

- **Inputs:** `root: string`, `readJson: (file: string) => Record<string, unknown> | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. **Loops (for-of)** over `const name of ["turbo.json", "turbo.jsonc"]`:
   1. Stores as `file`: Calls `path.join(root, name)`.
   2. Stores as `parsed`: Calls `readJson(file)`.
   3. **If** `parsed`:
      1. Sets `remoteCache` to `parsed.remoteCache`.
      2. **If** `remoteCache && typeof remoteCache === "object" && "apiUrl" in remoteCache && ty…`:
         1. Returns `remoteCache.apiUrl`.
      3. Returns `undefined`.
2. Stores as `jsoncFile`: Calls `path.join(root, "turbo.jsonc")`.
3. **If** `!fs.existsSync(jsoncFile)`:
   1. Returns `undefined`.
4. **Runs protected scope** with failure handling:
   1. Stores as `ts`: Calls `(await import("./util.ts")).tsApi()`.
   2. Stores as `source`: Calls `ts.parseJsonText(jsoncFile, fs.readFileSync(jsoncFile, "utf8"))`.
   3. Stores as `remoteCache`: Calls `configProperty(ts, source.statements[0]?.expression, "remoteCache")`.
   4. Stores as `apiUrl`: Calls `configProperty(ts, remoteCache, "apiUrl")`.
   5. Returns `apiUrl && ts.isStringLiteral(apiUrl) ? apiUrl.text : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`tasks.ts:L412-L435`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/tasks.ts:412-435` (offsets `18671..19694`, hash `2a4d50413146`)

</details>

### `legacyGenerationConfig` (function)

- **Inputs:** `root: string`, `args: string[]`, `env: NodeJS.ProcessEnv`, `reachesGen: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ args: string[]; directory: any; } | undefined>`

**Execution sequence:**
1. **If** `!reachesGen`:
   1. Returns `void`.
2. Stores as `boundary`: Calls `args.indexOf("--")`.
3. Sets `options` to `boundary < 0 ? args : args.slice(0, boundary)`.
4. Stores as `explicit`: Calls `turboOption(options, "--root-turbo-json")`.
5. Sets `selected` to `explicit?.value ?? env.TURBO_ROOT_TURBO_JSON`.
6. **If** `(explicit && !explicit.value) || selected === ""`:
   1. Returns `void`.
7. Sets `files` to `selected === undefined ? ["turbo.json", "turbo.jsonc"].map((name) => path.join(root…`.
8. **If** `files.length !== 1`:
   1. Returns `void`.
9. Sets `[file]` to `files`.
10. Sets `text` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Returns `void`.
12. **If** `!text.includes(".proof.dfy")`:
   1. Returns `void`.
13. Sets `scopes` to `undefined`.
14. Sets `buildOverlay` to `undefined`.
15. Sets `parsedJson` to `undefined`.
16. Sets `jsonOk` to `false`.
17. **Runs protected scope** with failure handling:
   1. Mutates state: parsedJson = JSON.parse(text).
   2. Mutates state: jsonOk = true.
   **On failure** (`any exception`): handles via `undefined`.
18. **If** `jsonOk`:
   1. **If** `!parsedJson || typeof parsedJson !== "object" || Array.isArray(parsedJson) || !…`:
      1. Returns `void`.
   2. Sets `configObj` to `parsedJson`.
   3. Sets `taskMap` to `configObj.tasks`.
   4. **If** `!taskMap || typeof taskMap !== "object" || Array.isArray(taskMap) || !("//#gen"…`:
      1. Returns `void`.
   5. Sets `gen` to `(taskMap as Record<string, unknown>)["//#gen"]`.
   6. **If** `!gen || typeof gen !== "object" || Array.isArray(gen) || !("inputs" in gen)`:
      1. Returns `void`.
   7. Sets `inputs` to `(gen as { inputs?: unknown }).inputs`.
   8. **If** `!Array.isArray(inputs)`:
      1. Returns `void`.
   9. Mutates state: scopes = inputs.flatMap((element) => typeof element === "string" ? l….
   10. **If** `!scopes.length`:
      1. Returns `void`.
   11. Mutates state: buildOverlay = (input: string) => JSON.stringify({ ...configObj, tasks: { ….
   **Otherwise:**
      1. Stores as `ts`: Calls `(await import("./util.ts")).tsApi()`.
      2. Stores as `source`: Calls `ts.parseJsonText(file, text)`.
      3. Stores as `taskMap`: Calls `configProperty(ts, source.statements[0]?.expression, "tasks")`.
      4. Stores as `gen`: Calls `configProperty(ts, taskMap, "//#gen")`.
      5. Stores as `inputs`: Calls `configProperty(ts, gen, "inputs")`.
      6. **If** `!inputs || !ts.isArrayLiteralExpression(inputs)`:
         1. Returns `void`.
      7. Mutates state: scopes = inputs.elements.flatMap((element) => ts.isStringLiteral(ele….
      8. **If** `!scopes.length`:
         1. Returns `void`.
      9. Sets `position` to `inputs.getStart(source) + 1`.
      10. Mutates state: buildOverlay = (input: string) => text.slice(0, position) + `${JSON.string….
19. **If** `!await sameTurboWorkspace(root, options)`:
   1. Returns `void`.
20. Stores as `[{ digest }, hidden, genLayout]`: **Runs concurrently**: `import("./util.ts")`, `legacySpecInputs(root, scopes)`, `generationLayout(root)`
21. Stores as `layout`: Calls `JSON.stringify({ version: 1, hidden, layout: genLayout })`.
22. Sets `input` to ``.cache/gen-legacy-${digest(layout)}.json``.
23. Stores as `overlay`: Calls `buildOverlay(input)`.
24. Stores as `directory`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-turbo-"))`.
25. Stores as `config`: Calls `path.join(directory, path.basename(file))`.
26. **Runs protected scope** with failure handling:
   1. Stores as `marker`: Calls `path.join(root, input)`.
   2. **If** `!fs.lstatSync(marker, { throwIfNoEntry: false })?.isFile() || fs.readFileSync(m…`:
      1. Calls `writeWhole(marker, layout)`.
   3. Calls `fs.writeFileSync(config, overlay, { mode: 0o600 })`.
   4. Returns `{ args: args.toSpliced(explicit?.index ?? 0, explicit?.count ?? 0, `--root-turbo-json=${c…`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(directory, { recursive: true, force: true })`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`tasks.ts:L437-L505`, status: explained)</summary>

- Raw return type: `Promise<{ args: string[]; directory: any; } | undefined>`
- Source span: `packages/vibestack/src/tasks.ts:437-505` (offsets `19696..23418`, hash `352404d0ad72`)

</details>

### `withDynamicConcurrency` (function)

- **Inputs:** `options: string[]`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `boundary`: Calls `options.indexOf("--")`.
2. Sets `head` to `boundary < 0 ? options : options.slice(0, boundary)`.
3. **If** `env.TURBO_CONCURRENCY !== undefined || turboOption(head, "--concurrency") || he…`:
   1. Returns `options`.
4. Stores as `peers`: Calls `activePeerCount()`.
5. **If** `peers <= 1`:
   1. Returns `options`.
6. Stores as `cap`: Calls `Math.max(1, Math.floor(os.availableParallelism() / peers))`.
7. Sets `flag` to ``--concurrency=${cap}``.
8. Returns `boundary < 0 ? [...options, flag] : options.toSpliced(boundary, 0, flag)`.

<details>
<summary>Details & Provenance (`tasks.ts:L507-L519`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/tasks.ts:507-519` (offsets `23420..24118`, hash `f915f7ce919a`)

</details>

### `resolveTurboBinary` (function)

- **Inputs:** `turboPackage: string`
- **Contract (declared/inferred):** Returns `{ exe: string; prefixArgs: string[]; }`

**Execution sequence:**
1. Stores as `pkgDir`: Calls `path.dirname(turboPackage)`.
2. Stores as `turboEntry`: Calls `path.resolve(pkgDir, JSON.parse(fs.readFileSync(turboPackage, "utf8")).bin.turbo)`.
3. **If** `process.platform !== "win32"`:
   1. Sets `explicit` to `process.env.TURBO_BINARY_PATH`.
   2. **If** `explicit && fs.existsSync(explicit)`:
      1. Returns `{ exe: explicit, prefixArgs: [] }`.
   3. Sets `platform` to `process.platform === "android" ? "linux" : process.platform`.
   4. Sets `arch` to `process.arch === "x64" ? "64" : process.arch`.
   5. Stores as `req`: Calls `createRequire(turboPackage)`.
   6. **Loops (for-of)** over `const candidate of [`@turbo/${platform}-${arch}/bin/turbo`, `turbo-$…`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `resolved`: Calls `req.resolve(candidate)`.
         2. **If** `fs.existsSync(resolved)`:
            1. Returns `{ exe: resolved, prefixArgs: [] }`.
         **On failure** (`any exception`): handles via `undefined`.
4. Returns `{ exe: process.execPath, prefixArgs: [turboEntry] }`.

<details>
<summary>Details & Provenance (`tasks.ts:L521-L538`, status: explained)</summary>

- Raw return type: `{ exe: string; prefixArgs: string[]; }`
- Source span: `packages/vibestack/src/tasks.ts:521-538` (offsets `24120..25094`, hash `7d97d366fb93`)

</details>

### `runTasks` (exported function)

- **Inputs:** `root: string`, `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number | null>`

**Execution sequence:**
1. Stores as `tasks`: Calls `invokedTasks(args)`.
2. Sets `env` to `{ ...process.env, TURBO_TELEMETRY_DISABLED: "1" }`.
3. Sets `turboJsonCache` to `new Map<string, Record<string, unknown> | undefined>()`.
4. Sets `cachedJson` to `(file: string) => { if (!turboJsonCache.has(file)) turboJsonCache.set(file, readJso…`.
5. Stores as `needs`: Calls `resolveTaskNeeds(root, args, tasks, env, cachedJson)`.
6. **If** `!needs.native`:
   1. **Loops (for-of)** over `const key of Object.values(nativeKeys)`:
      1. Mutates state: env[key] ||= randomUUID().
7. Sets `native` to `[...(needs.native ?? [])]`.
8. **If** `needs.toolchainFormal || needs.toolchainRuntime || needs.evaluator || native.le…`:
   1. Stores as `[toolchainMod, installedMod]`: **Runs concurrently**: `needs.toolchainFormal || needs.toolchainRuntime || native.l…`, `needs.evaluator ? import("./installed.ts") : Promise.resolv…`
   2. Sets `toolchainPromise` to `toolchainMod && (needs.toolchainFormal || needs.toolchainRuntime) ? toolchainMod.to…`.
   3. Sets `nativePromise` to `native.length && toolchainMod ? (async () => { const { loadTarget } = await import(…`.
   4. **If** `installedMod`:
      1. Mutates state: env.VIBESTACK_QUINT_EVALUATOR = installedMod.evaluatorIdentity(root) ?? randomUUID().
   5. Stores as `[computed]`: **Runs concurrently**: `toolchainPromise`, `nativePromise`
   6. **If** `computed && toolchainMod`:
      1. Sets `writeIfChanged` to `(file: string, value: unknown) => { const text = JSON.stringify(value) + "\n"; if (…`.
      2. **If** `needs.toolchainFormal`:
         1. Calls `writeIfChanged(path.join(root, ".cache", "toolchain.json"), computed)`.
      3. **If** `needs.toolchainRuntime || needs.toolchainFormal`:
         1. Calls `writeIfChanged(path.join(root, ".cache", "toolchain-runtime.json"), toolchainMod.runtim…`.
9. Stores as `credentials`: Calls `path.join(os.homedir(), ".config", "vibestack", "turbo-cache.json")`.
10. **If** `env.TURBO_TOKEN === undefined && fs.existsSync(credentials)`:
   1. Stores as `[{ cacheCredentials }, declared]`: **Runs concurrently**: `import("./toolchain.ts")`, `declaredRemoteApiUrl(root, cachedJson)`
   2. **Runs protected scope** with failure handling:
      1. Stores as `cache`: Calls `JSON.parse(fs.readFileSync(credentials, "utf8"))`.
      2. **If** `cache && typeof cache === "object"`:
         1. Mutates state: env = cacheCredentials(env, args, declared, cache).
      **On failure** (`error (error)`):
         1. Calls `console.error(`warning: ignoring malformed ${credentials}: ${error instanceof Error ? e…`.
11. Stores as `turboPackage`: Calls `createRequire(bin("turbo", root)).resolve("turbo/package.json")`.
12. Stores as `turboBin`: Calls `resolveTurboBinary(turboPackage)`.
13. Stores as `legacy`: Awaits `legacyGenerationConfig(root, args, env, needs.reachesGen)`.
14. **Ensures cleanup afterwards** around:
   1. Sets `config` to `legacy ? undefined : await generationConfig(root, args, env)`.
   2. Sets `baseOptions` to `legacy?.args ?? (config ? args.toSpliced(config.index, config.count, "--root-turbo-…`.
   3. Stores as `options`: Calls `withDynamicConcurrency(baseOptions, env)`.
   4. Stores as `preload`: Calls `pathToFileURL(path.join(import.meta.dirname, `memory-preload${path.extname(import.meta.…`.
   5. Mutates state: Stores `"dir"` → `memoryDir()` in `preload.searchParams`.
   6. Sets `taskEnv` to `memoryLimited() ? withPreload(env, preload.href) : env`.
   7. Stores as `child`: Calls `startAttached(turboBin.exe, [...turboBin.prefixArgs, "run", ...options], root, "inherit…`.
   8. Returns `new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", resolv…`.
   **Always afterwards (finally):**
      1. **If** `legacy`:
         1. Calls `fs.rmSync(legacy.directory, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`tasks.ts:L540-L620`, status: explained)</summary>

- Raw return type: `Promise<number | null>`
- Source span: `packages/vibestack/src/tasks.ts:540-620` (offsets `25096..29689`, hash `54f07e4d4eb3`)

</details>
