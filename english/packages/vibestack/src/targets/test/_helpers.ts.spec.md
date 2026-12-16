# _helpers.ts

*Source: [packages/vibestack/src/targets/test/_helpers.ts](../../../../../../packages/vibestack/src/targets/test/_helpers.ts) · TypeScript · rev `d217575f039e`*

## Behavior

### `fixtureCitation(spec, heading)`

*Takes `spec` (`string`) and `heading` (`string`); returns `string`.*

Returns ``${spec}, ${JSON.stringify(heading)}``.

*Source: [_helpers.ts:14–16](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L14-L16)*

### `writeTestFiles(root, files)`

*Takes `root` (`string`) and `files` (`Record<string, string>`).*

- For each `[rel, content]` in `Object.entries(files)`:
  - Calls `path.join(root, rel)`.
  - Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
  - Calls `fs.writeFileSync(dest, content, "utf8")`.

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

*Takes `root` (`string`); returns `Memory`.*

Returns whether `{ root, fresh: false, used: new Set<string>() }`.

*Source: [_helpers.ts:42–44](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L42-L44)*

### `makeTestOwnerConfig(lang, types, tests, overrides?)`

*Takes `lang` (`TargetLang`), `types` (`Exclude<TypesStageMode, "auto">`), `tests` (`Exclude<TestsStageMode, "auto">`), and optional `overrides` (`Partial<ResolvedOwnerConfig>`); returns `ResolvedOwnerConfig`.*

Returns `{ area: "", dir: "", lang, targets: [lang], runtime: "plain", faces: { effect: false, sto…`.

*Source: [_helpers.ts:46–63](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L46-L63)*

### `canonicalWireJson(value)`

*Takes `value`; returns `string`.*

- If the value is a bigint, delegates to `JSON.stringify(value.toString())`.
- If the value is not an object, delegates to `JSON.stringify(Object.is(value, -0) ? 0 : value)`.
- Returns ``[${value.map((x) => canonicalWireJson(x)).join(",")}]`` if `Array.isArray(value)`.
- Sets the rec to the value.
- Calls `Object.keys(rec).sort()`.
- Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalWireJson(rec[k])}`).join(",")}}``.

*Source: [_helpers.ts:65–74](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L65-L74)*

### `typecheckSpecsWithQuint(specs, dir, options?)`

*Takes `specs` (`Spec[]`), `dir` (`string`), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `Promise<{ irs: Map<string, any>; mainTyped: any; }>`.*

- Walks through each s in the specs:
  - Calls `fs.writeFileSync(path.join(dir, `${s.name}.qnt`), s.qnt, "utf8")`.
- Sets the irs to whether `new Map<string, any>()`.
- Sets the main typed to nothing (`undefined`).
- Walks through each s in the specs:
  - Calls `path.join(dir, `${s.name}.qnt`)`.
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

*Takes `specs` (`Spec[]`), `dir` (`string`), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `Promise<{ models: Map<string, Model>; mainTyped: any; }>`.*

- Awaits `typecheckSpecsWithQuint(specs, dir, options)`.
- Sets the models to whether `new Map<string, Model>()`.
- Walks through each s in the specs:
  - Sets the origins to whether `new Map<string, { rule: string; line: number }>()`.
  - Walks through each r in its rules:
    - Walks through each d in its defs:
      - Saves the d in the origins.
  - Saves its name in the models.
- Returns `models` and `mainTyped`.

*Source: [_helpers.ts:99–112](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L99-L112)*

### `compileSpecMarkdown(makeTempDir, specName, specMd, prefix, relFile?)`

*Takes `makeTempDir` (`(prefix: string) => string`), `specName` (`string`), `specMd` (`string`), `prefix` (`string`), and optional `relFile` (`string`); asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model; }>`.*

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

*Takes `genDir` (`string`) and `files` (`readonly { path: string; content: string }[]`).*

- Walks through each f in the files:
  - Calls `path.join(genDir, f.path)`.
  - Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
  - Calls `fs.writeFileSync(target, f.content, "utf8")`.

*Source: [_helpers.ts:131–137](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L131-L137)*

### `loadGeneratedTsModule(dir, models, mainModule)`

*Takes `dir` (`string`), `models` (`Map<string, Model>`), and `mainModule` (`string`); asynchronously returns `Promise<Record<string, unknown>>`.*

- Calls `fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}…`.
- Calls `fs.writeFileSync( path.join(dir, "_machine.ts"), fs.readFileSync(path.join(import.meta.…`.
- For each `[name, model]` in `models`:
  - Calls `fs.writeFileSync(path.join(dir, `${name}.ts`), model.ts, "utf8")`.
- Delegates to `import(`${pathToFileURL(path.join(dir, `${mainModule}.ts`)).href}?t=${Date.now()}`)`.

*Source: [_helpers.ts:139–154](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L139-L154)*

### `runCargoTestWithFallback(root, manifest, testName, targetDir, errorLabel)`

*Takes `root` (`string`), `manifest` (`string`), `testName` (`string`), `targetDir` (`string`), and `errorLabel` (`string`).*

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
