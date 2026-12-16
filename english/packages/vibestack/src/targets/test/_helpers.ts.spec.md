# _helpers.ts

*Source: [packages/vibestack/src/targets/test/_helpers.ts](../../../../../../packages/vibestack/src/targets/test/_helpers.ts) · TypeScript · rev `d217575f039e`*

## Overview

```mermaid
flowchart LR
    compileSpecsWithQuint["compileSpecsWithQuint"]
    typecheckSpecsWithQuint["typecheckSpecsWithQuint"]
    compileSpecMarkdown["compileSpecMarkdown"]
    compileSpecsWithQuint --> typecheckSpecsWithQuint
    compileSpecMarkdown --> compileSpecsWithQuint
```

## Behavior

### `fixtureCitation(spec, heading)`

*Takes `spec` (text) and `heading` (text); returns text.*

Returns ``${spec}, ${JSON.stringify(heading)}``.

*Source: [_helpers.ts:14–16](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L14-L16)*

### `writeTestFiles(root, files)`

*Takes `root` (text) and `files` (map from text to text).*

- Walks through each entry (`rel` and `content`) in `Object.entries(files)`:
  - Builds a temporary path alongside the destination.
  - Creates directory `path.dirname(dest)`.
  - Writes file `dest`.

*Source: [_helpers.ts:18–24](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L18-L24)*

### `createTempTracker()`

*Returns `{ makeTempDir(prefix: string): string; cleanup(): void; }`.*

- Sets the dirs to an empty list.
- **`makeTempDir(prefix)`:**
  - Calls `fs.mkdtempSync(path.join(os.tmpdir(), prefix))`.
  - Appends the directory to the dirs.
  - Returns the directory.
- **`cleanup()`:**
  - While the dirs is non-empty:
    - Calls `fs.rmSync(dirs.pop()!, { recursive: true, force: true })`.

*Source: [_helpers.ts:26–40](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L26-L40)*

### `makeTestMemory(root)`

*Takes `root` (text); returns `Memory`.*

Returns `{ root, fresh: false, used: new Set<string>() }`.

*Source: [_helpers.ts:42–44](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L42-L44)*

### `makeTestOwnerConfig(lang, types, tests, overrides?)`

*Takes `lang` (`TargetLang`), `types` (`Exclude<TypesStageMode, "auto">`), `tests` (`Exclude<TestsStageMode, "auto">`), and optional `overrides` (`Partial<ResolvedOwnerConfig>`); returns `ResolvedOwnerConfig`.*

Returns an object containing `area`, `dir`, `lang`, `runtime`, and `faces`.

*Source: [_helpers.ts:46–63](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L46-L63)*

### `canonicalWireJson(value)`

*Takes `value`; returns text.*

```mermaid
flowchart TD
    s1(["canonicalWireJson"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["Serializes value.toString() to JSON"]
    s2 -- "Yes" --> s3
    s4{"the value is not an object?"}
    s2 --> s4
    s5["Serializes Object.is(value, -0) ? 0 : value…"]
    s4 -- "Yes" --> s5
    s6{"the value is an array?"}
    s4 --> s6
    s7["Return [${value.map((x) = canonicalWireJson…"]
    s6 -- "Yes" --> s7
    s8["Set rec"]
    s6 --> s8
    s9["Sorts Object.keys(rec)"]
    s8 --> s9
    s10(["Return {${keys.map((k) = ${JSON.stringify(…"])
    s9 --> s10
```

- If the value is a bigint, serializes `value.toString()` to JSON.
- If the value is not an object, serializes `Object.is(value, -0) ? 0 : value` to JSON.
- Returns ``[${value.map((x) => canonicalWireJson(x)).join(",")}]`` if the value is an array.
- Sets the rec to the value.
- Sorts `Object.keys(rec)`.
- Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalWireJson(rec[k])}`).join(",")}}``.

*Source: [_helpers.ts:65–74](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L65-L74)*

### `typecheckSpecsWithQuint(specs, dir, options?)`

*Takes `specs` (list of `Spec`), `dir` (text), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `{ irs: Map<string, any>; mainTyped: any; }`.*

```mermaid
flowchart TD
    s1(["typecheckSpecsWithQuint"])
    s2["For each s in specs"]
    s1 --> s2
    s3["Set irs"]
    s2 --> s3
    s4["Set main typed"]
    s3 --> s4
    s5["For each s in specs"]
    s4 --> s5
    s6(["Return { irs, mainTyped }"])
    s5 --> s6
```

- Walks through each `s` in the specs:
  - Writes file `path.join(dir, `${s.name}.qnt`)`.
- Sets the irs to `new Map<string, any>()`.
- Sets the main typed to nothing (`undefined`).
- Walks through each `s` in the specs:
  - Builds a temporary path alongside the destination.
  - Awaits `quintCli.load({ input, verbosity: 0, main: options?.passMain ? s.name : undefined })`.
  - Awaits `loaded.asyncChain(quintCli.parse)`.
  - Awaits `parsed.asyncChain(quintCli.typecheck)`.
  - Calls `quintReporting.outputJson(typed.isRight() ? typed.value : typed.value.stage)`.
  - Throws an error (`Quint typecheck failed for ${s.name}: ${ir}`) if `!typed.isRight()`.
  - If `options?.mainModule` and its name is the options' main module, updates the main typed to the typed's value.
  - Saves its name in the irs.
- Returns `irs` and `mainTyped`.

*Source: [_helpers.ts:76–97](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L76-L97)*

### `compileSpecsWithQuint(specs, dir, options?)`

*Takes `specs` (list of `Spec`), `dir` (text), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `{ models: Map<string, Model>; mainTyped: any; }`.*

```mermaid
flowchart TD
    s1(["compileSpecsWithQuint"])
    s2["typecheckSpecsWithQuint(specs, dir, options)"]
    s1 --> s2
    s3["Set models"]
    s2 --> s3
    s4["For each s in specs"]
    s3 --> s4
    s5(["Return { models, mainTyped }"])
    s4 --> s5
```

- Awaits `typecheckSpecsWithQuint(specs, dir, options)`.
- Sets the models to `new Map<string, Model>()`.
- Walks through each `s` in the specs:
  - Sets the origins to `new Map<string, { rule: string; line: number }>()`.
  - Walks through each `r` in its rules:
    - Walks through each `d` in its defs:
      - Saves `d` in the origins.
  - Saves its name in the models.
- Returns `models` and `mainTyped`.

*Source: [_helpers.ts:99–112](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L99-L112)*

### `compileSpecMarkdown(makeTempDir, specName, specMd, prefix, relFile?)`

*Takes `makeTempDir` (function returning text), `specName` (text), `specMd` (text), `prefix` (text), and optional `relFile` (text); asynchronously returns `{ specs: Spec[]; models: Map<string, Model>; model: Model; }`.*

- Calls `makeTempDir(`${prefix}-root-`)`.
- Calls `readSpecs(root, { [relFile]: specMd })`.
- Calls `makeTempDir(`${prefix}-qnt-`)`.
- Awaits `compileSpecsWithQuint(specs, qntDir)`.
- Finds the entry in the specs whose file matches the direction file.
- Sets the model to `models.get(target.name)` when the target exists, otherwise `models.get(specName)`.
- Throws an error (`missing compiled model ${specName}`) if the model is missing.
- Returns `specs`, `models`, and `model`.

*Source: [_helpers.ts:114–129](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L114-L129)*

### `writeEmittedFiles(genDir, files)`

*Takes `genDir` (text) and `files` (list of `{ path: string; content: string }`).*

- Walks through each `f` in the files:
  - Builds a temporary path alongside the destination.
  - Creates directory `path.dirname(target)`.
  - Writes file `target`.

*Source: [_helpers.ts:131–137](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L131-L137)*

### `loadGeneratedTsModule(dir, models, mainModule)`

*Takes `dir` (text), `models` (map from text to `Model`), and `mainModule` (text); asynchronously returns map from text to any value.*

- Writes file `path.join(dir, "package.json")`.
- Writes file `path.join(dir, "_machine.ts")`.
- Walks through each entry (`name` and `model`) in the models:
  - Writes file `path.join(dir, `${name}.ts`)`.
- Delegates to `import(`${pathToFileURL(path.join(dir, `${mainModule}.ts`)).href}?t=${Date.now()}`)`.

*Source: [_helpers.ts:139–154](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L139-L154)*

### `runCargoTestWithFallback(root, manifest, testName, targetDir, errorLabel)`

*Takes `root` (text), `manifest` (text), `testName` (text), `targetDir` (text), and `errorLabel` (text).*

- Sets the environment to `{ ...process.env, CARGO_TARGET_DIR: targetDir }`.
- Sets the arguments to `["test", "--manifest-path", manifest, "--test", testName, "--quiet"]`.
- Tries the following:
  - Calls `execFileSync("cargo", args, { cwd: root, env, encoding: "utf8", stdio: ["ignore", "pipe…`.
  If `error (err)` occurs:
    - Sets the output to ``${err?.stdout ?? ""}\n${err?.stderr ?? ""}``.
    - When `/download|network|connect|query/i.test(output)`:
      - Calls `execFileSync("cargo", [args[0], "--offline", ...args.slice(1)], { cwd: root, env, encod…`.
    - Otherwise:
      - Throws an error.

*Source: [_helpers.ts:156–175](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L156-L175)*
