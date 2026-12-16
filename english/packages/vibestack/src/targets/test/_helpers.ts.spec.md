# _helpers.ts

*Source: [packages/vibestack/src/targets/test/_helpers.ts](../../../../../../packages/vibestack/src/targets/test/_helpers.ts) · TypeScript · rev `d217575f039e`*

## Behavior

### `fixtureCitation(spec, heading)`

*Takes `spec` (`string`) and `heading` (`string`); returns `string`.*

Returns ``${spec}, ${JSON.stringify(heading)}``.

*Source: [_helpers.ts:14–16](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L14-L16)*

### `writeTestFiles(root, files)`

*Takes `root` (`string`) and `files` (`Record<string, string>`).*

- **For each `[rel, content]` in `Object.entries(files)`:**
  - Calls `path.join(root, rel)` (as `dest`).
  - Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
  - Calls `fs.writeFileSync(dest, content, "utf8")`.

*Source: [_helpers.ts:18–24](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L18-L24)*

### `createTempTracker()`

*Returns `{ makeTempDir(prefix: string): string; cleanup(): void; }`.*

- Sets `dirs` to `[]`.
- **`makeTempDir(prefix)`:**
  - Calls `fs.mkdtempSync(path.join(os.tmpdir(), prefix))` (as `dir`).
  - Appends `dir` to `dirs`.
  - Returns `dir`.
- **`cleanup()`:**
  - **For dirs.length > 0:**
    - Calls `fs.rmSync(dirs.pop()!, { recursive: true, force: true })`.

*Source: [_helpers.ts:26–40](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L26-L40)*

### `makeTestMemory(root)`

*Takes `root` (`string`); returns `Memory`.*

Returns `{ root, fresh: false, used: new Set<string>() }`.

*Source: [_helpers.ts:42–44](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L42-L44)*

### `makeTestOwnerConfig(lang, types, tests, overrides?)`

*Takes `lang` (`TargetLang`), `types` (`Exclude<TypesStageMode, "auto">`), `tests` (`Exclude<TestsStageMode, "auto">`), and optional `overrides` (`Partial<ResolvedOwnerConfig>`); returns `ResolvedOwnerConfig`.*

Returns `{ area: "", dir: "", lang, targets: [lang], runtime: "plain", faces: { effect: false, sto…`.

*Source: [_helpers.ts:46–63](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L46-L63)*

### `canonicalWireJson(value)`

*Takes `value`; returns `string`.*

- If `value` is a bigint, returns the result of `JSON.stringify(value.toString())`.
- If `value` is null or `value` is not an object, returns the result of `JSON.stringify(Object.is(value, -0) ? 0 : value)`.
- Returns ``[${value.map((x) => canonicalWireJson(x)).join(",")}]`` if `Array.isArray(value)`.
- Sets `rec` to `value`.
- Calls `Object.keys(rec).sort()` (as `keys`).
- Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalWireJson(rec[k])}`).join(",")}}``.

*Source: [_helpers.ts:65–74](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L65-L74)*

### `typecheckSpecsWithQuint(specs, dir, options?)`

*Takes `specs` (`Spec[]`), `dir` (`string`), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `Promise<{ irs: Map<string, any>; mainTyped: any; }>`.*

- **For each `s` in `specs`:**
  - Calls `fs.writeFileSync(path.join(dir, `${s.name}.qnt`), s.qnt, "utf8")`.
- Sets `irs` to `new Map<string, any>()`.
- Sets `mainTyped` to `undefined`.
- **For each `s` in `specs`:**
  - Calls `path.join(dir, `${s.name}.qnt`)` (as `input`).
  - Awaits `quintCli.load({ input, verbosity: 0, main: options?.passMain ? s.name : undefined })` (as `loaded`).
  - Awaits `loaded.asyncChain(quintCli.parse)` (as `parsed`).
  - Awaits `parsed.asyncChain(quintCli.typecheck)` (as `typed`).
  - Calls `quintReporting.outputJson(typed.isRight() ? typed.value : typed.value.stage)` (as `ir`).
  - Throws `Error` if `!typed.isRight()`.
  - If `options?.mainModule` and `s.name` is `options.mainModule`, updates `mainTyped = typed.value`.
  - Saves `s.name` in `irs`.
- Returns `{ irs, mainTyped }`.

*Source: [_helpers.ts:76–97](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L76-L97)*

### `compileSpecsWithQuint(specs, dir, options?)`

*Takes `specs` (`Spec[]`), `dir` (`string`), and optional `options` (`{ mainModule?: string; passMain?: boolean }`); asynchronously returns `Promise<{ models: Map<string, Model>; mainTyped: any; }>`.*

- Awaits `typecheckSpecsWithQuint(specs, dir, options)` (as `{ irs, mainTyped }`).
- Sets `models` to `new Map<string, Model>()`.
- **For each `s` in `specs`:**
  - Sets `origins` to `new Map<string, { rule: string; line: number }>()`.
  - **For each `r` in `s.rules`:**
    - **For each `d` in `r.defs`:**
      - Saves `d` in `origins`.
  - Saves `s.name` in `models`.
- Returns `{ models, mainTyped }`.

*Source: [_helpers.ts:99–112](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L99-L112)*

### `compileSpecMarkdown(makeTempDir, specName, specMd, prefix, relFile?)`

*Takes `makeTempDir` (`(prefix: string) => string`), `specName` (`string`), `specMd` (`string`), `prefix` (`string`), and optional `relFile` (`string`); asynchronously returns `Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model; }>`.*

- Calls `makeTempDir(`${prefix}-root-`)` (as `root`).
- Calls `readSpecs(root, { [relFile]: specMd })` (as `specs`).
- Calls `makeTempDir(`${prefix}-qnt-`)` (as `qntDir`).
- Awaits `compileSpecsWithQuint(specs, qntDir)` (as `{ models }`).
- Finds the matching item in `specs` ((s) => s.file === relFile) (as `target`).
- Sets `model` to `models.get(target.name)` when `target`, otherwise `models.get(specName)`.
- Throws `Error` (``missing compiled model ${specName}``) if `model` is missing or false.
- Returns `{ specs, models, model }`.

*Source: [_helpers.ts:114–129](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L114-L129)*

### `writeEmittedFiles(genDir, files)`

*Takes `genDir` (`string`) and `files` (`readonly { path: string; content: string }[]`).*

- **For each `f` in `files`:**
  - Calls `path.join(genDir, f.path)` (as `target`).
  - Calls `fs.mkdirSync(path.dirname(target), { recursive: true })`.
  - Calls `fs.writeFileSync(target, f.content, "utf8")`.

*Source: [_helpers.ts:131–137](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L131-L137)*

### `loadGeneratedTsModule(dir, models, mainModule)`

*Takes `dir` (`string`), `models` (`Map<string, Model>`), and `mainModule` (`string`); asynchronously returns `Promise<Record<string, unknown>>`.*

- Calls `fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}…`.
- Calls `fs.writeFileSync( path.join(dir, "_machine.ts"), fs.readFileSync(path.join(import.meta.…`.
- **For each `[name, model]` in `models`:**
  - Calls `fs.writeFileSync(path.join(dir, `${name}.ts`), model.ts, "utf8")`.
- Returns the result of `import(`${pathToFileURL(path.join(dir, `${mainModule}.ts`)).href}?t=${Date.now()}`)`.

*Source: [_helpers.ts:139–154](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L139-L154)*

### `runCargoTestWithFallback(root, manifest, testName, targetDir, errorLabel)`

*Takes `root` (`string`), `manifest` (`string`), `testName` (`string`), `targetDir` (`string`), and `errorLabel` (`string`).*

- Sets `env` to `{ ...process.env, CARGO_TARGET_DIR: targetDir }`.
- Sets `args` to `["test", "--manifest-path", manifest, "--test", testName, "--quiet"]`.
- **Tries the following:**
  - Calls `execFileSync("cargo", args, { cwd: root, env, encoding: "utf8", stdio: ["ignore", "pipe…`.
  **If `error (err)` occurs:**
    - Sets `output` to ``${err?.stdout ?? ""}\n${err?.stderr ?? ""}``.
    - **If** `/download|network|connect|query/i.test(output)`:
      - Calls `execFileSync("cargo", [args[0], "--offline", ...args.slice(1)], { cwd: root, env, encod…`.
    - **Otherwise:**
      - Throws `Error`.

*Source: [_helpers.ts:156–175](../../../../../../packages/vibestack/src/targets/test/_helpers.ts#L156-L175)*
