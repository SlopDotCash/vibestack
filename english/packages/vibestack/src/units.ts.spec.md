# Module Specification: `units.ts`

- **Source:** `packages/vibestack/src/units.ts` (TypeScript, rev `eb7865b16b40`)
- **Coverage:** 41 explained · 0 partial · 0 opaque (41 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PackageFaceInfo` | `pkg: ReturnType<typeof manifest>`, `ns: string`, `hasReact: boolean` | `units.ts:L265` |
| interface | `Typed` | `ir: { modules: unknown[]; types: Record<string, unknown> }`, `signature?: string` — *Intent: A spec as Quint typechecked it: its own module and the types of its expressions, and its `signatureOf` when known.* | `units.ts:L614` |

## Behaviors

### `put` (function)

- **Inputs:** `root: string`, `file: string`, `text: string`, `staged?: Map<string, string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `staged`:
   1. Mutates state: Stores `file` → `text` in `staged`.
   2. Returns `false`.
2. Calls `generations.get(root)?.add(file)`.
3. Sets `was` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: was = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Mutates state: was = undefined.
5. **If** `was === text`:
   1. Returns `false`.
6. Calls `writeWhole(file, text)`.
7. Returns `true`.

<details>
<summary>Details & Provenance (`units.ts:L36-L47`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:36-47` (offsets `1983..2362`, hash `a3429648c955`)

</details>

### `machineText` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `machineText`: Calls `fs.readFileSync(path.join(import.meta.dirname, "machine.ts"), "utf8")`.

<details>
<summary>Details & Provenance (`units.ts:L51`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/units.ts:51-51` (offsets `2523..2613`, hash `bc83b016fc2d`)

</details>

### `genDir` (function)

- **Author intent (jsdoc):** gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.
- **Inputs:** `root: string`, `staged?: Map<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(root, "gen")`.
2. **If** `!staged`:
   1. Calls `fs.mkdirSync(dir, { recursive: true })`.
3. Calls `put(root, path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, st…`.
4. Calls `put(root, path.join(dir, MACHINE), machineText, staged)`.
5. Returns `dir`.

<details>
<summary>Details & Provenance (`units.ts:L59-L65`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/units.ts:59-65` (offsets `3085..3418`, hash `67be78fa4f20`)

</details>

### `isTsFamilyOwner` (function)

- **Inputs:** `ownerCfg: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `ownerCfg.targets.some((lang) => lang === "vibelang" || lang === "ts" || lang === "specs…`.

<details>
<summary>Details & Provenance (`units.ts:L67-L69`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:67-69` (offsets `3420..3593`, hash `4e4b9ac75457`)

</details>

### `isPureTsFamilyOwner` (function)

- **Inputs:** `ownerCfg: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `ownerCfg.targets.every((lang) => lang === "vibelang" || lang === "ts" || lang === "spec…`.

<details>
<summary>Details & Provenance (`units.ts:L71-L73`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:71-73` (offsets `3595..3773`, hash `00695cea432f`)

</details>

### `isRootTsArtifact` (function)

- **Inputs:** `genRoot: string`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `path.dirname(file) !== genRoot`:
   1. Returns `false`.
2. Stores as `base`: Calls `path.basename(file)`.
3. Returns `base === "package.json" || base.endsWith(".ts") || base.endsWith(".vibe")`.

<details>
<summary>Details & Provenance (`units.ts:L75-L79`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:75-79` (offsets `3775..4016`, hash `949f129918c3`)

</details>

### `writeOracleBundle` (function)

- **Inputs:** `root: string`, `staged: ReadonlyMap<string, string>`, `oracleRoot: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `genRoot`: Calls `path.join(root, "gen")`.
2. Sets `modelFiles` to `new Map<string, string>()`.
3. **Loops (for-of)** over `const [file, text] of staged`:
   1. **If** `path.dirname(file) !== genRoot`:
      1. **[Opaque expression]** `continue;` (`units.ts:L85`).
   2. Stores as `base`: Calls `path.basename(file)`.
   3. **If** `base === MACHINE || base === "_conformance.ts"`:
      1. **[Opaque expression]** `continue;` (`units.ts:L87`).
   4. **If** `/^[A-Za-z0-9_]+\.ts$/.test(base)`:
      1. Mutates state: Stores `base` → `text` in `modelFiles`.
4. **If** `!modelFiles.size`:
   1. Returns `false`.
5. Stores as `oracleDir`: Calls `path.join(cacheDirectory(oracleRoot), "oracle")`.
6. Calls `fs.mkdirSync(oracleDir, { recursive: true })`.
7. Sets `desired` to `new Map<string, string>([ ["package.json", staged.get(path.join(genRoot, "package.j…`.
8. Sets `oracleChanged` to `false`.
9. **Loops (for-of)** over `const [name, text] of desired`:
   1. Stores as `target`: Calls `path.join(oracleDir, name)`.
   2. Sets `was` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: was = fs.readFileSync(target, "utf8").
      **On failure** (`any exception`):
         1. Mutates state: was = undefined.
   4. **If** `was !== text`:
      1. Calls `writeWhole(target, text)`.
      2. Mutates state: oracleChanged = true.
10. **Loops (for-of)** over `const entry of fs.readdirSync(oracleDir)`:
   1. **If** `!desired.has(entry)`:
      1. Calls `fs.rmSync(path.join(oracleDir, entry), { recursive: true, force: true })`.
      2. Mutates state: oracleChanged = true.
11. Returns `oracleChanged`.

<details>
<summary>Details & Provenance (`units.ts:L81-L115`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:81-115` (offsets `4018..5439`, hash `8f42d5b898d5`)

</details>

### `projectNeedsOracle` (function)

- **Author intent (jsdoc):** Write what a generation staged, only the files whose text changed, and return them. gen/traces, the simulations' scratch (simulate.ts), is cleared only when a file changed: then a model may have, and what was simulated of it is stale.
- **Inputs:** `oracleRoot: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `cfg`: Calls `loadConfig(oracleRoot)`.
2. **If** `!isPureTsFamilyOwner(cfg.rootOwner)`:
   1. Returns `true`.
3. Returns result of: Calls `Object.values(cfg.spec.ownerConfigs).some((ownerCfg) => !isPureTsFamilyOwner(ownerCfg))`.

<details>
<summary>Details & Provenance (`units.ts:L121-L125`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:121-125` (offsets `5690..5942`, hash `f63d35e1b954`)

</details>

### `publishGen` (exported function)

- **Inputs:** `root: string`, `staged: ReadonlyMap<string, string>`, `clearTraces: boolean`, `oracleRoot: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `changed` to `new Map<string, string | undefined>()`.
2. Stores as `dir`: Calls `path.join(root, "gen")`.
3. Stores as `existed`: Calls `fs.existsSync(dir)`.
4. Sets `skipRootTs` to `root === oracleRoot && !isTsFamilyOwner(ownerConfigFor(oracleRoot, ""))`.
5. Sets `needsOracle` to `skipRootTs || projectNeedsOracle(oracleRoot)`.
6. Sets `diskKeys` to `new Set<string>()`.
7. Sets `undo` to `undefined`.
8. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const [file, text] of staged`:
      1. **If** `skipRootTs && isRootTsArtifact(dir, file)`:
         1. **[Opaque expression]** `continue;` (`units.ts:L137`).
      2. Calls `diskKeys.add(file)`.
      3. Sets `previous` to `undefined`.
      4. **Runs protected scope** with failure handling:
         1. Mutates state: previous = fs.readFileSync(file, "utf8").
         **On failure** (`error (error)`):
            1. **If** `(error as NodeJS.ErrnoException).code !== "ENOENT"`:
               1. **Throws** `error`.
      5. **If** `previous === text`:
         1. **[Opaque expression]** `continue;` (`units.ts:L143`).
      6. Sets `saved` to `undefined`.
      7. **If** `previous !== undefined`:
         1. Mutates state: undo ??= fs.mkdtempSync(path.join(dir, ".undo-")).
         2. Mutates state: saved = path.join(undo, path.basename(file)).
         3. **Runs protected scope** with failure handling:
            1. Calls `fs.linkSync(file, saved)`.
            **On failure** (`any exception`):
               1. Calls `fs.renameSync(file, saved)`.
      8. Mutates state: Stores `file` → `saved` in `changed`.
      9. Calls `writeWhole(file, text)`.
   2. Sets `oracleChanged` to `false`.
   3. **If** `needsOracle`:
      1. Mutates state: oracleChanged = writeOracleBundle(root, staged, oracleRoot).
      **Otherwise:**
         1. Stores as `staleOracleDir`: Calls `path.join(cacheDirectory(oracleRoot), "oracle")`.
         2. **If** `fs.existsSync(staleOracleDir)`:
            1. Calls `fs.rmSync(staleOracleDir, { recursive: true, force: true })`.
            2. Mutates state: oracleChanged = true.
   4. **If** `clearTraces && (changed.size || oracleChanged)`:
      1. Calls `fs.rmSync(path.join(root, SIMULATIONS), { recursive: true, force: true })`.
   **On failure** (`error (error)`):
      1. **Loops (for-of)** over `const [file, previous] of changed`:
         1. **If** `previous`:
            1. Calls `fs.renameSync(previous, file)`.
            **Otherwise:**
               1. Calls `fs.rmSync(file, { force: true })`.
      2. **If** `!existed`:
         1. Calls `fs.rmSync(dir, { recursive: true, force: true })`.
      3. **If** `undo`:
         1. Calls `fs.rmSync(undo, { recursive: true, force: true })`.
      4. **Throws** `error`.
9. **If** `undo`:
   1. Calls `fs.rmSync(undo, { recursive: true, force: true })`.
10. Mutates state: Stores `root` → `diskKeys` in `generations`.
11. Mutates state: Stores `root` → `staged` in `stagedCopies`.
12. Returns `[...changed.keys()]`.

<details>
<summary>Details & Provenance (`units.ts:L127-L177`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/units.ts:127-177` (offsets `5944..8138`, hash `3ed6f5a5733d`)

</details>

### `typeErrors` (function)

- **Author intent (jsdoc):** Quint's errors, at their places in the Markdown: tangling keeps line numbers.
- **Inputs:** `spec: Spec`, `ir: any`, `out: string`, `specs: Spec[]`
- **Contract (declared/inferred):** Returns `Error`

**Execution sequence:**
1. Stores as `errors`: Calls `(ir?.errors ?? []).map((e: any) => { const at = e.locs?.[0]; const owner = specs.find((…`.
2. Returns `new Error(errors.join("\n") || out)`.

<details>
<summary>Details & Provenance (`units.ts:L180-L188`, status: explained)</summary>

- Raw return type: `Error`
- Source span: `packages/vibestack/src/units.ts:180-188` (offsets `8225..8757`, hash `8311e51206a1`)

</details>

### `generated` (exported function)

- **Author intent (jsdoc):** The model of a spec, from Quint's typed IR: gen/<name>.ts and its simulation harness. `models` receives it.
- **Inputs:** `root: string`, `spec: Spec`, `ir: any`, `models: Map<string, Model>`, `staged?: Map<string, string>`, `rootOwner: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `Model`

**Execution sequence:**
1. Stores as `dir`: Calls `genDir(root, staged)`. *(callee intent: gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.)*
2. Sets `top` to `new Set<string>((ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?…`.
3. Sets `assigned` to `new Set(spec.rules.flatMap(defines))`.
4. Stores as `untracked`: Calls `[...top].find((name) => !assigned.has(name) && !spec.builtins.includes(name))`.
5. **If** `untracked`:
   1. Stores as `rule`: Calls `spec.rules.find((r) => r.locals.includes(untracked))`.
   2. **Throws** `new Error(`${spec.file}:${rule?.line ?? 1}: \`${untracked}\` is a top-level def…`.
6. **If** `isKind(spec)`:
   1. Stores as `state`: Calls `(ir.modules?.find((m: any) => m.name === spec.name)?.declarations ?? []).find((d: any) …`.
   2. **If** `state`:
      1. **Throws** `new Error(`${spec.file}: a spec under kinds/ is a kind, which holds no machine …`.
   3. Stores as `kind`: Calls `kindModel(spec.name, spec.file, spec.imports, kindOf(spec, ir))`.
   4. Mutates state: Stores `spec.name` → `kind` in `models`.
   5. Returns `kind`.
7. Sets `origins` to `new Map<string, Origin>()`.
8. **Loops (for-of)** over `const r of spec.rules`:
   1. **Loops (for-of)** over `const d of r.defs`:
      1. Mutates state: Stores `d` → `{ rule: r.key, line: r.line }` in `origins`.
9. Stores as `model`: Calls `generate(ir, spec.name, spec.file, (d) => origins.get(d), models)`.
10. Sets `write` to `(name: string, text: string) => put(root, path.join(dir, name), text, staged)`.
11. Calls `write(`${spec.name}.run.qnt`, model.harness)`.
12. **If** `model.guardHarness`:
   1. Calls `write(`${spec.name}.guard.run.qnt`, model.guardHarness)`.
13. **If** `model.witness`:
   1. Calls `write(witnessFile(spec.name), model.witness.harness)`.
14. **If** `model.refusal`:
   1. Calls `write(refusalFile(spec.name), model.refusal.harness)`.
15. **If** `!spec.instances.length`:
   1. Calls `write(`${spec.name}.ts`, model.ts)`.
   2. Calls `writeFaces(root, root, dir, spec, model.ts, rootOwner, staged)`. *(callee intent: Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).)*
16. **If** `model.opaques.length`:
   1. Calls `write(`${spec.name}.sim.qnt`, simulated(spec.qnt, model.opaques))`.
17. Calls `writeConformance(model, write)`.
18. Mutates state: Stores `spec.name` → `model` in `models`.
19. Returns `model`.

<details>
<summary>Details & Provenance (`units.ts:L191-L225`, status: explained)</summary>

- Raw return type: `Model`
- Source span: `packages/vibestack/src/units.ts:191-225` (offsets `8874..11243`, hash `b5e39b727341`)

</details>

### `instantiated` (exported function)

- **Author intent (jsdoc):** The module of a spec whose instances were checked (kinds.ts): gen/<name>.ts with each instance as a constant after the spec's own definitions, its faces, and gen/<name>.reflect.qnt, the Quint that was checked.
- **Inputs:** `root: string`, `spec: Spec`, `model: Model`, `held: Held`, `staged?: Map<string, string>`, `rootOwner: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `Model`

**Execution sequence:**
1. Stores as `dir`: Calls `genDir(root, staged)`. *(callee intent: gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.)*
2. Mutates state: model.ts = [model.ts.trimEnd(), ...held.ts, ""].join("\n").
3. Sets `render` to `model.render`.
4. Mutates state: model.render = (prefix, docs) => (prefix ? render(prefix, docs) : [render(….
5. Sets `nextModel` to `model`.
6. **If** `model.ir`:
   1. Stores as `evaluatedInstances`: Calls `held.evaluated.map((entry) => { const origin = spec.rules.find((r) => r.defs.includes(e…`.
   2. Mutates state: nextModel = { ...model, ir: { ...model.ir, evaluatedInstances } }.
7. Calls `put(root, path.join(dir, `${spec.name}.ts`), nextModel.ts, staged)`.
8. Calls `put(root, path.join(dir, reflectFile(spec.name)), held.reflect, staged)`.
9. Stores as `kindsFile`: Calls `everyKindsTs(spec.name, spec.file, held)`.
10. **If** `kindsFile`:
   1. Calls `put(root, path.join(dir, `${spec.name}.kinds.ts`), kindsFile, staged)`.
11. Calls `writeFaces(root, root, dir, spec, nextModel.ts, rootOwner, staged)`. *(callee intent: Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).)*
12. Returns `nextModel`.

<details>
<summary>Details & Provenance (`units.ts:L231-L257`, status: explained)</summary>

- Raw return type: `Model`
- Source span: `packages/vibestack/src/units.ts:231-257` (offsets `11469..12936`, hash `c27720f78a85`)

</details>

### `unstaged` (exported function)

- **Author intent (jsdoc):** Takes back what a generation staged for a spec that turned out not to be valid, so that its last modules stay.
- **Inputs:** `root: string`, `name: string`, `staged: Map<string, string>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(root, "gen")`.
2. **Loops (for-of)** over `const file of [...staged.keys()]`:
   1. **If** `path.dirname(file) === dir && path.basename(file).startsWith(`${name}.`)`:
      1. Mutates state: Removes `file` from `staged`.

<details>
<summary>Details & Provenance (`units.ts:L260-L263`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/units.ts:260-263` (offsets `13056..13319`, hash `2e0eb0527171`)

</details>

### `packageFaceInfo` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `PackageFaceInfo`

**Execution sequence:**
1. Stores as `pkgPath`: Calls `path.join(dir, "package.json")`.
2. Stores as `stat`: Calls `fs.statSync(pkgPath, { bigint: true, throwIfNoEntry: false })`.
3. Sets `at` to `stat ? `${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}` : ""`.
4. Stores as `cached`: Calls `faceInfoCache.get(dir)`.
5. **If** `cached && cached.stamp === at`:
   1. Returns `cached.info`.
6. Stores as `pkg`: Calls `manifest(dir)`.
7. Stores as `hasReact`: Calls `["dependencies", "devDependencies", "peerDependencies"].some((kind) => pkg[kind]?.react)`.
8. Sets `info` to `{ pkg, ns: namespace(dir, pkg.name), hasReact }`.
9. **If** `!faceInfoCache.has(dir) && faceInfoCache.size >= 64`:
   1. Calls `faceInfoCache.clear()`.
10. Mutates state: Stores `dir` → `{ stamp: at, info }` in `faceInfoCache`.
11. Returns `info`.

<details>
<summary>Details & Provenance (`units.ts:L267-L279`, status: explained)</summary>

- Raw return type: `PackageFaceInfo`
- Source span: `packages/vibestack/src/units.ts:267-279` (offsets `13498..14225`, hash `a7810667df49`)

</details>

### `writeFaces` (function)

- **Author intent (jsdoc):** Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).
- **Inputs:** `root: string`, `dir: string`, `to: string`, `spec: Spec`, `text: string`, `ownerCfg: ResolvedOwnerConfig`, `staged?: Map<string, string>`, `info: PackageFaceInfo`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `ownerCfg.lang !== "vibelang" && ownerCfg.lang !== "ts"`:
   1. Returns `[]`.
2. Sets `faces` to `new Map<string, string>()`.
3. **If** `ownerCfg.lang === "vibelang"`:
   1. **If** `ownerCfg.faces.effect`:
      1. Mutates state: Stores `path.join(to, `${spec.name}.effect.vibe`)` → `effectAdapterVibe(spec.name, spec.file, text, i…` in `faces`.
   **Otherwise:**
      1. **If** `ownerCfg.faces.effect`:
         1. Mutates state: Stores `path.join(to, `${spec.name}.effect.ts`)` → `effectAdapterTs(spec.name, spec.file, text, inf…` in `faces`.
      2. **If** `ownerCfg.faces.store`:
         1. Mutates state: Stores `path.join(to, `${spec.name}.store.ts`)` → `plainStoreTs(spec.name, spec.file, text)` in `faces`.
4. Sets `emitReact` to `ownerCfg.faces.react === true || (ownerCfg.faces.react === "auto" && info.hasReact)`.
5. **If** `emitReact`:
   1. Stores as `hook`: Calls `reactHook(spec.name, spec.file, text, ownerCfg.runtime, ownerCfg.lang)`.
   2. **If** `hook`:
      1. Mutates state: Stores `path.join(to, `${spec.name}.react.ts`)` → `hook` in `faces`.
6. Returns result of: Calls `[...faces].filter(([file, face]) => put(root, file, face, staged)).map(([file]) => file)`.

<details>
<summary>Details & Provenance (`units.ts:L286-L316`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/units.ts:286-316` (offsets `14550..15756`, hash `f11b092fd6ef`)

</details>

### `namespace` (function)

- **Author intent (jsdoc):** What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.
- **Inputs:** `dir: string`, `name: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof name === "string" && name`:
   1. Returns `name`.
2. Stores as `real`: Calls `fs.realpathSync(dir)`.
3. **Loops (for)** over `let up = real; ; up = path.dirname(up)`:
   1. **If** `["pnpm-workspace.yaml", ".git"].some((f) => fs.existsSync(path.join(up, f)))`:
      1. Returns `path.relative(up, real).split(path.sep).join("/") || "."`.
   2. **If** `up === path.dirname(up)`:
      1. Returns result of: Calls `path.basename(real)`.

<details>
<summary>Details & Provenance (`units.ts:L323-L330`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/units.ts:323-330` (offsets `16112..16525`, hash `0ec2832f49b5`)

</details>

### `safeEmittedPath` (function)

- **Author intent (jsdoc):** Each owner's gen/, from the root's: the modules of its specs and of every spec they import, under the root's module names, with the types their drivers are written to, so that a package imports only from its own gen/. The Effect adapter and the React hook are written for the owner (`writeFaces`): that is the package the service runs in. A spec that is not valid keeps the modules its last generation wrote (`keepLast`). This ends a generation and returns the files it changed: what it did not write or keep, in the root's gen/ or an owner's, is removed, so that nothing stale survives a rename; but for gen/traces, where this check's simulations write what they run (simulate.ts), still running as this does, and which the next check begins by removing, and for gen/proof, which the proof stage keeps to the units it proves (pipeline.ts, `proofStage`), so that a check that proves nothing again writes nothing there.
- **Inputs:** `baseDir: string`, `relPosix: string`, `label: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `norm`: Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`.
2. Stores as `parts`: Calls `norm.split("/")`.
3. **If** `!norm || norm.startsWith("/") || norm.includes("\0") || parts.some((p) => p ===…`:
   1. **Throws** `new Error(`target backend emitted unsafe path "${relPosix}"`)`.
4. Stores as `full`: Calls `path.resolve(baseDir, norm)`.
5. Stores as `resolvedBase`: Calls `path.resolve(baseDir)`.
6. **If** `full !== resolvedBase && !full.startsWith(`${resolvedBase}${path.sep}`)`:
   1. **Throws** `new Error(`target backend emitted path escaping ${label}: "${relPosix}"`)`.
7. Returns `full`.

<details>
<summary>Details & Provenance (`units.ts:L342-L354`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/units.ts:342-354` (offsets `17478..18166`, hash `4b1c433a312e`)

</details>

### `sweepTree` (function)

- **Inputs:** `dir: string`, `written: ReadonlySet<string>`, `wrote: string[]`, `preserveDirs: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `void`.
2. Sets `keepAncestors` to `new Set<string>()`.
3. **Loops (for-of)** over `const w of written`:
   1. Stores as `cur`: Calls `path.dirname(w)`.
   2. **Loops (while)** over `cur !== dir && cur.startsWith(`${dir}${path.sep}`)`:
      1. Calls `keepAncestors.add(cur)`.
      2. Mutates state: cur = path.dirname(cur).
4. Sets `walk` to `(at: string) => { for (const entry of fs.readdirSync(at, { withFileTypes: true })) …`.
5. Calls `walk(dir)`.
6. **If** `!preserveDirs && !fs.readdirSync(dir).length`:
   1. Calls `fs.rmSync(dir, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`units.ts:L356-L381`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/units.ts:356-381` (offsets `18168..19147`, hash `0df8918d223e`)

</details>

### `mirrorGen` (exported function)

- **Inputs:** `root: string`, `specs: Spec[]`, `scope?: { scratch: string; ownerDir: string }`, `inMemory?: ReadonlyMap<string, string>`, `_models?: ReadonlyMap<string, Model>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `output` to `scope?.scratch ?? root`.
2. Sets `cachedText` to `inMemory ?? stagedCopies.get(output)`.
3. Sets `wrote` to `[]`.
4. Sets `written` to `generations.get(output) ?? new Set<string>()`.
5. Mutates state: Stores `output` → `written` in `generations`.
6. Calls `written.add(path.join(output, SIMULATIONS))`.
7. Calls `written.add(path.join(output, "gen", "proof"))`.
8. Stores as `from`: Calls `path.join(output, "gen")`.
9. Stores as `config`: Calls `loadConfig(root)`.
10. Sets `rootOwnerCfg` to `scope ? undefined : config.rootOwner`.
11. **If** `rootOwnerCfg && !isPureTsFamilyOwner(rootOwnerCfg)`:
   1. **If** `fs.existsSync(from)`:
      1. Stores as `keepTs`: Calls `isTsFamilyOwner(rootOwnerCfg)`.
      2. **Loops (for-of)** over `const entry of fs.readdirSync(from, { withFileTypes: true })`:
         1. **If** `!entry.isFile()`:
            1. **[Opaque expression]** `continue;` (`units.ts:L404`).
         2. Sets `isRootManaged` to `entry.name.endsWith(".qnt") || (!keepTs && (entry.name.endsWith(".ts") || entry.nam…`.
         3. **If** `!isRootManaged`:
            1. **[Opaque expression]** `continue;` (`units.ts:L407`).
         4. Stores as `full`: Calls `path.join(from, entry.name)`.
         5. **If** `written.has(full)`:
            1. **[Opaque expression]** `continue;` (`units.ts:L409`).
         6. Calls `fs.rmSync(full, { force: true })`.
         7. Calls `wrote.push(full)`.
   **Otherwise:**
      1. Calls `sweepTree(from, written, wrote)`.
12. Sets `byName` to `new Map(specs.map((s) => [s.name, s]))`.
13. Stores as `owners`: Calls `ownerConfigsFor(root, scope ? [scope.ownerDir] : codeDirs(root).filter(Boolean))`.
14. Sets `rootsByOwner` to `new Map<string, string[]>()`.
15. **Loops (for-of)** over `const [dir, cfg] of owners`:
   1. **If** `isPureTsFamilyOwner(cfg)`:
      1. Mutates state: Stores `dir` → `[]` in `rootsByOwner`.
16. **If** `rootsByOwner.size`:
   1. **Loops (for-of)** over `const spec of specs`:
      1. Calls `rootsByOwner.get(`${ownerFrom(root, spec.file, config.spec)}/`)?.push(spec.name)`.
17. Sets `fromFileSet` to `new Set<string>(fs.existsSync(from) ? fs.readdirSync(from) : [])`.
18. **If** `cachedText`:
   1. **Loops (for-of)** over `const file of cachedText.keys()`:
      1. **If** `path.dirname(file) === from`:
         1. Calls `fromFileSet.add(path.basename(file))`.
19. Stores as `fromFiles`: Calls `[...fromFileSet].sort()`.
20. **Loops (for-of)** over `const [dir, roots] of rootsByOwner`:
   1. Stores as `ownerCfg`: Calls `owners.get(dir)`.
   2. Sets `needed` to `new Set<string>()`.
   3. Sets `need` to `(name: string) => { if (!needed.has(name)) { needed.add(name); byName.get(name)?.im…`.
   4. **Loops (for-of)** over `const name of roots`:
      1. Calls `need(name)`.
   5. Stores as `to`: Calls `path.join(root, dir, "gen")`.
   6. Stores as `ownerDir`: Calls `path.join(root, dir)`.
   7. Stores as `files`: Calls `fromFiles.filter((f) => needed.has(f.match(/^(\w+)\.(?:ts|conformance\.ts|kinds\.ts)$/)…`.
   8. Sets `ownerStaged` to `new Map<string, string>()`.
   9. Sets `copied` to `new Map<string, string>()`.
   10. **If** `files.length`:
      1. **Loops (for-of)** over `const f of [...files, "package.json", MACHINE, ...files.some…`:
         1. Stores as `srcPath`: Calls `path.join(from, f)`.
         2. Sets `text` to `cachedText?.get(srcPath) ?? fs.readFileSync(srcPath, "utf8")`.
         3. Mutates state: Stores `f` → `text` in `copied`.
         4. Mutates state: Stores `path.join(to, f)` → `text` in `ownerStaged`.
      2. Stores as `info`: Calls `packageFaceInfo(ownerDir)`.
      3. **Loops (for-of)** over `const spec of specs`:
         1. Stores as `tsText`: Calls `copied.get(`${spec.name}.ts`)`.
         2. **If** `tsText !== undefined`:
            1. Calls `writeFaces(output, ownerDir, to, spec, tsText, ownerCfg, ownerStaged, info)`. *(callee intent: Into `to`, the gen/ of the package in `dir`, what gen/<name>.ts (`text`) is for its shell: honors `ownerCfg` (Option B: `specs-only` -> no faces; `vibelang` -> `.effect.vibe` + optional `.react.ts`; `ts`+`effect` -> `.effect.ts` + optional `.react.ts`; `ts`+`plain` -> `.store.ts` + optional `.react.ts`).)*
      4. **If** `ownerStaged.size`:
         1. Calls `fs.mkdirSync(to, { recursive: true })`.
         2. **Loops (for-of)** over `const [file, text] of ownerStaged`:
            1. **If** `put(output, file, text)`:
               1. Calls `wrote.push(file)`.
   11. Calls `sweepTree(to, written, wrote)`.
21. Mutates state: Removes `output` from `generations`.
22. Mutates state: Removes `output` from `stagedCopies`.
23. Returns `wrote`.

<details>
<summary>Details & Provenance (`units.ts:L383-L463`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/units.ts:383-463` (offsets `19149..22784`, hash `2cea8e17f175`)

</details>

### `targetModules` (exported function)

- **Inputs:** `root: string`, `specs: readonly Spec[]`, `owners: ReadonlyMap<string, ResolvedOwnerConfig>`
- **Contract (declared/inferred):** Returns `Map<string, Set<string>>`

**Execution sequence:**
1. Sets `result` to `new Map<string, Set<string>>()`.
2. **Loops (for-of)** over `const [dir, cfg] of owners`:
   1. **If** `!isPureTsFamilyOwner(cfg)`:
      1. Mutates state: Stores `dir` → `new Set()` in `result`.
3. **If** `!result.size`:
   1. Returns `result`.
4. Stores as `config`: Calls `loadConfig(root)`.
5. Sets `byName` to `new Map(specs.map((s) => [s.name, s]))`.
6. Sets `need` to `(names: Set<string>, name: string) => { if (names.has(name)) return; names.add(name…`.
7. **Loops (for-of)** over `const spec of specs`:
   1. Stores as `dir`: Calls `ownerFrom(root, spec.file, config.spec)`.
   2. Stores as `names`: Calls `result.get(dir ? `${dir}/` : "")`.
   3. **If** `names`:
      1. Calls `need(names, spec.name)`.
8. Returns `result`.

<details>
<summary>Details & Provenance (`units.ts:L465-L482`, status: explained)</summary>

- Raw return type: `Map<string, Set<string>>`
- Source span: `packages/vibestack/src/units.ts:465-482` (offsets `22786..23589`, hash `9f0d98975ffa`)

</details>

### `emitTargetOwners` (exported function)

- **Author intent (jsdoc):** Emit any non-TS or multi-target owner (including root when `defaults.lang` is non-TS, or async TargetBackend.emitOwner implementations).
- **Inputs:** `root: string`, `specs: Spec[]`, `models: ReadonlyMap<string, Model>`, `scope?: { ownerDir: string }`, `held?: ReadonlyMap<string, Held>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Sets `wrote` to `[]`.
2. Sets `dirs` to `scope ? [scope.ownerDir] : codeDirs(root)`.
3. Stores as `owners`: Calls `ownerConfigsFor(root, dirs)`.
4. **Loops (for-of)** over `const [dir, needed] of targetModules(root, specs, owners)`:
   1. Stores as `ownerCfg`: Calls `owners.get(dir)`.
   2. **If** `!needed.size`:
      1. **[Opaque expression]** `continue;` (`units.ts:L497`).
   3. Stores as `ownerDir`: Calls `path.join(root, dir)`.
   4. Stores as `to`: Calls `path.join(ownerDir, "gen")`.
   5. Stores as `ownerNamespace`: Calls `namespace(ownerDir, manifest(ownerDir).name)`. *(callee intent: What tells the `Machine` services of one package from another's (gen/vibe.ts): the package's name, or else its path from the workspace or repository root, "." for that root, or its directory's name where there is neither. Never where a checkout happens to be, which would differ from one machine to the next in generated and built code.)*
   6. Sets `genWritten` to `new Set<string>()`.
   7. Sets `ownerRootWritten` to `new Set<string>()`.
   8. Sets `ownerRootGenDirs` to `new Set<string>()`.
   9. **If** `ownerCfg.targets.includes("python")`:
      1. Stores as `pycache`: Calls `path.join(to, "__pycache__")`.
      2. **If** `fs.existsSync(pycache)`:
         1. Calls `genWritten.add(pycache)`.
   10. **If** `dir === ""`:
      1. Calls `genWritten.add(path.join(root, SIMULATIONS))`.
      2. Calls `genWritten.add(path.join(root, "gen", "proof"))`.
      3. **If** `fs.existsSync(to)`:
         1. Stores as `keepTs`: Calls `isTsFamilyOwner(ownerCfg)`.
         2. **Loops (for-of)** over `const f of fs.readdirSync(to)`:
            1. **If** `f.endsWith(".qnt") || (keepTs && (f.endsWith(".ts") || f.endsWith(".vibe") || f…`:
               1. Calls `genWritten.add(path.join(to, f))`.
   11. Sets `emittedAny` to `false`.
   12. **Loops (for-of)** over `const targetLang of ownerCfg.targets`:
      1. **If** `targetLang === "specs-only"`:
         1. **[Opaque expression]** `continue;` (`units.ts:L522`).
      2. Stores as `backend`: Awaits `loadTarget(targetLang)`.
      3. **If** `!backend`:
         1. **[Opaque expression]** `continue;` (`units.ts:L524`).
      4. Mutates state: emittedAny = true.
      5. Sets `targetOwner` to `targetLang === ownerCfg.lang ? ownerCfg : { ...ownerCfg, lang: targetLang }`.
      6. Sets `ctx` to `{ root, ownerDir, namespace: ownerNamespace, owner: targetOwner, specs, models, nee…`.
      7. Stores as `emitted`: Awaits `backend.emitOwner(ctx)`.
      8. **Loops (for-of)** over `const file of emitted.files`:
         1. Sets `dest` to `file.ownerRoot ? safeEmittedPath(ownerDir, file.path, "owner directory") : safeEmit…`.
         2. **If** `file.ownerRoot`:
            1. Calls `ownerRootWritten.add(dest)`.
            2. Stores as `parentDir`: Calls `path.dirname(dest)`.
            3. **If** `path.basename(parentDir) === "gen"`:
               1. Calls `ownerRootGenDirs.add(parentDir)`.
            **Otherwise:**
               1. Calls `genWritten.add(dest)`.
         3. Sets `was` to `undefined`.
         4. **Runs protected scope** with failure handling:
            1. Mutates state: was = fs.readFileSync(dest, "utf8").
            **On failure** (`any exception`):
               1. Mutates state: was = undefined.
         5. **If** `was !== file.content`:
            1. Calls `writeWhole(dest, file.content)`.
            2. Calls `wrote.push(dest)`.
   13. **If** `!emittedAny`:
      1. **[Opaque expression]** `continue;` (`units.ts:L559`).
   14. **If** `fs.existsSync(to)`:
      1. Calls `sweepTree(to, genWritten, wrote)`.
   15. **Loops (for-of)** over `const genSubdir of ownerRootGenDirs`:
      1. **If** `fs.existsSync(genSubdir)`:
         1. Calls `sweepTree(genSubdir, ownerRootWritten, wrote)`.
5. Returns `wrote`.

<details>
<summary>Details & Provenance (`units.ts:L485-L566`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/units.ts:485-566` (offsets `23735..26737`, hash `5c622555076d`)

</details>

### `keepLast` (exported function)

- **Author intent (jsdoc):** The modules a spec's last generation wrote to gen/, kept by the generation running now, which could not generate them again: the spec is not valid. An application running from gen/ keeps its last good module while the spec is edited, and no stage reads it, since a check stops at the model.
- **Inputs:** `output: string`, `name: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(output, "gen")`.
2. Stores as `written`: Calls `generations.get(output)`.
3. **If** `written && fs.existsSync(dir)`:
   1. **Loops (for-of)** over `const f of fs.readdirSync(dir)`:
      1. **If** `f.startsWith(`${name}.`)`:
         1. Calls `written.add(path.join(dir, f))`.

<details>
<summary>Details & Provenance (`units.ts:L573-L577`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/units.ts:573-577` (offsets `27047..27324`, hash `cfa62dd4cf4c`)

</details>

### `signatureOf` (function)

- **Author intent (jsdoc):** What a module that imports this one reads of it when Quint typechecks the two: each top-level declaration without the body of a definition or an assumption, with the type and the effect Quint inferred for it, the variables each scheme quantifies renamed in the order they appear, and no ids, which shift with any edit above them. Undefined when Quint's output lacks the effects, or when the module declares a `const`, which an instance overrides with its own value.
- **Inputs:** `output: any`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `module`: Calls `output?.modules?.find((m: any) => m?.name === name)`.
2. **If** `!Array.isArray(module?.declarations) || !output.types || !output.effects || mod…`:
   1. Returns `undefined`.
3. Sets `canonical` to `(value: unknown, bound: string[] = []) => { const renamed = new Map<string, string>…`.
4. Returns result of: Calls `sha(...module.declarations.map((d: any) => { const type = output.types[d.id]; const eff…`.

<details>
<summary>Details & Provenance (`units.ts:L585-L611`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/units.ts:585-611` (offsets `27812..29364`, hash `43b9df3da816`)

</details>

### `projectionOf` (function)

- **Author intent (jsdoc):** What is remembered of Quint's typecheck of the module `name` (`typecheckAll`): the module, the type of each of its nodes, and its `signatureOf`. A type keeps no ids, and Quint's fresh type variables (`_t<n>`) are numbered again in the order they appear: both count what Quint read before, the bodies of the modules imported too, while a typecheck is remembered under only their signatures, so it must be what any typecheck under them gives. Undefined when the output has errors or no such module.
- **Inputs:** `output: any`, `name: string`
- **Contract (declared/inferred):** Returns `Typed | undefined`

**Execution sequence:**
1. **If** `!Array.isArray(output?.modules) || !output.types || typeof output.types !== "ob…`:
   1. Returns `undefined`.
2. Stores as `module`: Calls `output.modules.find((m: any) => m?.name === name)`.
3. **If** `!Array.isArray(module?.declarations)`:
   1. Returns `undefined`.
4. Sets `ids` to `new Set<number>()`.
5. Sets `nodes` to `[module]`.
6. **Loops (while)** over `nodes.length`:
   1. Stores as `node`: Calls `nodes.pop()`.
   2. **If** `!node || typeof node !== "object"`:
      1. **[Opaque expression]** `continue;` (`units.ts:L631`).
   3. **If** `"id" in node && typeof node.id === "number" && Object.hasOwn(output.types, node…`:
      1. Calls `ids.add(node.id)`.
   4. Calls `nodes.push(...Object.values(node))`.
7. Sets `fresh` to `new Map<string, string>()`.
8. Sets `renamed` to `(variable: string) => /^_t\d+$/.test(variable) ? fresh.get(variable) ?? fresh.set(v…`.
9. Sets `canonical` to `(value: unknown): unknown => { if (Array.isArray(value)) return value.map(canonical…`.
10. Stores as `types`: Calls `Object.fromEntries([...ids].sort((a, b) => a - b).map((id) => [id, canonical(output.typ…`.
11. Returns `{ ir: { modules: [module], types }, signature: signatureOf(output, name) }`.

<details>
<summary>Details & Provenance (`units.ts:L623-L647`, status: explained)</summary>

- Raw return type: `Typed | undefined`
- Source span: `packages/vibestack/src/units.ts:623-647` (offsets `30108..31673`, hash `e084ca956955`)

</details>

### `encodeIrBigInts` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. Returns `{ "#vb_bigint": value.toString() }`.
2. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map(encodeIrBigInts)`.
3. **If** `!value || typeof value !== "object"`:
   1. Returns `value`.
4. Sets `out` to `{}`.
5. **Loops (for-of)** over `const [k, v] of Object.entries(value)`:
   1. Mutates state: out[k] = encodeIrBigInts(v).
6. Returns `out`.

<details>
<summary>Details & Provenance (`units.ts:L649-L656`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/units.ts:649-656` (offsets `31675..32056`, hash `880e01983723`)

</details>

### `decodeIrBigInts` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map(decodeIrBigInts)`.
2. **If** `!value || typeof value !== "object"`:
   1. Returns `value`.
3. Sets `rec` to `value`.
4. Stores as `keys`: Calls `Object.keys(rec)`.
5. **If** `keys.length === 1 && keys[0] === "#vb_bigint" && typeof rec["#vb_bigint"] === "…`:
   1. Returns result of: Calls `BigInt(rec["#vb_bigint"])`.
6. Sets `out` to `{}`.
7. **Loops (for-of)** over `const [k, v] of Object.entries(rec)`:
   1. Mutates state: out[k] = decodeIrBigInts(v).
8. Returns `out`.

<details>
<summary>Details & Provenance (`units.ts:L658-L669`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/units.ts:658-669` (offsets `32058..32580`, hash `77f3eafd54fc`)

</details>

### `typecheckAll` (exported function)

- **Author intent (jsdoc):** Quint's typed IR of every spec, typechecked without blocking, or remembered: it depends only on the Quint of the spec and on the signature of each module it imports (`signatureOf`), or that module's Quint when it has none (action.ts). A spec is typechecked once the modules it imports are, when `specs` has each after them as `readSpecs` does, so an edit inside a body that leaves a module's signature alone typechecks that module only; what is simulated and proved is still keyed by the Quint itself (`projectionOf` keeps what is remembered to what that key decides). Each promise rejects with the errors of its spec. This begins a generation of gen/ (`mirrorGen` ends it); gen/<name>.qnt is written for every spec, since the simulation harness imports it.
- **Inputs:** `memory: Memory`, `specs: Spec[]`, `output: string`, `staged?: Map<string, string>`
- **Contract (declared/inferred):** Returns `Map<string, Promise<any>>`

**Execution sequence:**
1. **If** `!staged`:
   1. Mutates state: Stores `output` → `new Set()` in `generations`.
   2. Calls `fs.rmSync(path.join(output, SIMULATIONS), { recursive: true, force: true })`.
2. Stores as `dir`: Calls `genDir(output, staged)`. *(callee intent: gen/ holds TypeScript that Node loads as ES modules, whatever the project's package.json says: a project whose package.json says `"type": "commonjs"` would otherwise fail to load every generated module. Beside its modules is its own copy of machine.ts (`MACHINE`), which its adapters import, and its code too, from its own gen/ alone: what a package publishes then carries the runtime its proofs and senders belong to, and imports no package for it.)*
3. **Loops (for-of)** over `const spec of specs`:
   1. Calls `put(output, path.join(dir, `${spec.name}.qnt`), spec.qnt, staged)`.
4. Sets `checked` to `new Map<string, Promise<Typed>>()`.
5. **Loops (for-of)** over `const spec of specs`:
   1. Sets `own` to ``${spec.name}.qnt``.
   2. Stores as `inputs`: Calls `modules(spec, specs)`.
   3. Stores as `below`: Calls `Object.keys(inputs).filter((f) => f !== own).map((f) => [f, checked.get(f.slice(0, -".q…`.
   4. Stores as `typed`: Calls `(async (): Promise<Typed> => { for (const [file, imported] of below) { const signature …`.
   5. Calls `typed.catch(() => {})`.
   6. Mutates state: Stores `spec.name` → `typed` in `checked`.
6. Returns `new Map([...checked].map(([name, typed]) => { const ir = typed.then((t) => t.ir); ir.catc…`.

<details>
<summary>Details & Provenance (`units.ts:L683-L729`, status: explained)</summary>

- Raw return type: `Map<string, Promise<any>>`
- Source span: `packages/vibestack/src/units.ts:683-729` (offsets `33561..36403`, hash `01c87bff8b2a`)

</details>

### `proofFileOf` (function)

- **Inputs:** `m: Model`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `m.source.replace(/\.md$/, ".proof.dfy")`.

<details>
<summary>Details & Provenance (`units.ts:L731`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/units.ts:731-731` (offsets `36405..36479`, hash `395c657531bd`)

</details>

### `definesAnything` (function)

- **Inputs:** `m: Model`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `m.exports.types.length > 0 || m.exports.values.length > 0`.

<details>
<summary>Details & Provenance (`units.ts:L732`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/units.ts:732-732` (offsets `36480..36576`, hash `2131b6cad7dd`)

</details>

### `proofUnits` (exported function)

- **Author intent (jsdoc):** LemmaScript verifies one file at a time and does not carry definitions across imports, so every unit is proved as a bundle: what it imports, then itself. An imported module comes with its names prefixed by the module's name and without its own obligations, which are proved once, in its own unit; that keeps the cost of a proof proportional to the module, not to everything beneath it. What an imported module's own unit proved (each clause of its `_ensures` lemmas) is offered to the unit's proof file as a lemma; nothing else of it is. A unit may have a proof file: spec/<name>.proof.dfy for a spec, src/<path>.proof.dfy for src/<path>.ts. A spec that defines no type or value of its own, prose only or imports only, has no unit: it gives LemmaScript and Dafny nothing to check.
- **Inputs:** `root: string`, `models: Model[]`, `srcFiles: SrcFile[]`
- **Contract (declared/inferred):** Returns `Unit[]`

**Execution sequence:**
1. Sets `byName` to `new Map(models.map((m) => [m.name, m]))`.
2. Sets `withoutImports` to `(text: string, file: TS.SourceFile) => { const ts = tsApi(); const imports = file.s…`.
3. Sets `withoutObligations` to `(text: string) => text.replace(/^\s*\/\/@ ensures .*\n/gm, "")`.
4. Sets `docRegexCache` to `new Map<string, RegExp>()`.
5. Sets `withoutDocsOf` to `(text: string, source: string) => { let re = docRegexCache.get(source); if (!re) do…`.
6. Sets `renderings` to `new Map<string, string>()`.
7. Sets `rendered` to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; const known = …`.
8. Sets `doclessRenderings` to `new Map<string, string>()`.
9. Sets `renderedWithoutDocs` to `(name: string, prefix: string) => { const key = `${name}:${prefix}`; let known = do…`.
10. Sets `depRenderings` to `new Map<string, string>()`.
11. Sets `depDoclessRenderings` to `new Map<string, string>()`.
12. Sets `asDependency` to `(name: string) => { let known = depRenderings.get(name); if (known === undefined) {…`.
13. Sets `asDependencyWithoutDocs` to `(name: string) => { let known = depDoclessRenderings.get(name); if (known === undef…`.
14. Sets `needsCache` to `new Map<string, string[]>()`.
15. Sets `needs` to `(m: Model): string[] => { const cached = needsCache.get(m.name); if (cached) return…`.
16. Sets `proving` to `(m: Model) => [...m.laws.map((l) => l.name), ...(m.stateType ? [...m.transitions.ma…`.
17. Sets `imported` to `(beside: [string, string][]): Unit["imports"] => ({ get text() { return beside.map(…`.
18. Sets `prefixed` to `(names: string[]) => names.map((n): [string, string] => [n, `${n}_`])`.
19. Sets `assumptions` to `(m: Model | undefined) => ({ externs: m?.opaques.map((o) => o.name) ?? [], assumed:…`.
20. Stores as `units`: Calls `models.filter(definesAnything).map((m) => { const deps = needs(m); const depModels = de…`.
21. **Loops (for-of)** over `const { file, code, python } of srcFiles`:
   1. **If** `!python`:
      1. **[Opaque expression]** `continue;` (`units.ts:L862`).
   2. Calls `units.push({ unit: file.replaceAll("/", "-"), backend: "direct-dafny", dfy: python.dfy,…`.
22. Stores as `other`: Calls `srcFiles.find((u) => !u.ts && !u.python)`.
23. **If** `other`:
   1. **Throws** `new Error(`${other.file}: \`//@\` appears in it, but only .ts files under src/ …`.
24. Sets `modelsByPackage` to `new Map<string, Map<string, string>>()`.
25. Sets `genLookupFor` to `(dir: string) => { let lookup = modelsByPackage.get(dir); if (!lookup) { lookup = n…`.
26. **Loops (for-of)** over `const { file: f, code } of srcFiles.filter((u) => u.ts)`:
   1. Stores as `used`: Calls `[...code.matchAll(/\/\/@\s*([\w-]*)/g)].map((m) => m[1])`.
   2. Stores as `refused`: Calls `used.find((k) => !ANNOTATIONS.includes(k))`.
   3. **If** `refused !== undefined`:
      1. **Throws** `new Error(`${f}: \`//@ ${refused}\` is not allowed; verified code may only use …`.
   4. Stores as `absFile`: Calls `path.join(root, f)`.
   5. Stores as `cacheKey`: Calls `sha("verified-src-v1", f, code)`.
   6. Stores as `{ value: cachedParsed, keep }`: Calls `lasting(`verified-src-v1 ${absFile}`, [absFile], cacheKey)`.
   7. Sets `parsedSrc` to `undefined`.
   8. **If** `cachedParsed !== undefined`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `obj`: Calls `JSON.parse(cachedParsed)`.
         2. **If** `obj && typeof obj === "object" && "kept" in obj && typeof obj.kept === "string"…`:
            1. Mutates state: parsedSrc = { kept: obj.kept, from: obj.from }.
         **On failure** (`any exception`): handles via `undefined`.
   9. **If** `!parsedSrc`:
      1. Stores as `sf`: Calls `checkVerifiedSource(f, code)`. *(callee intent: Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.)*
      2. Mutates state: parsedSrc = withoutImports(code, sf).
      3. Calls `keep(JSON.stringify(parsedSrc))`.
   10. Sets `{ kept, from }` to `parsedSrc`.
   11. Stores as `ownGen`: Calls `genLookupFor(codeDirOf(f, root))`.
   12. Stores as `deps`: Calls `from.map((spec) => { // The gen/ of the file's own package: the root's, or the one an o…`.
   13. **If** `new Set(deps).size > 1`:
      1. **Throws** `new Error(`${f}: verified code may import one generated module; put what it nee…`.
   14. Sets `d` to `deps[0]`.
   15. Sets `depModel` to `d ? byName.get(d)! : undefined`.
   16. Sets `depNeeds` to `depModel ? needs(depModel) : []`.
   17. Stores as `imp`: Calls `imported(d ? [...prefixed(depNeeds), [d, ""]] : [])`.
   18. Calls `units.push({ requires: used.filter((k) => k === "requires").length, unit: f.replaceAll(…`.
27. Sets `seenUnits` to `new Set<string>()`.
28. **Loops (for-of)** over `const u of units`:
   1. **If** `seenUnits.has(u.unit)`:
      1. **Throws** `new Error(`two files would be proved under the name ${u.unit}; rename one of th…`.
   2. Calls `seenUnits.add(u.unit)`.
29. Returns `units`.

<details>
<summary>Details & Provenance (`units.ts:L750-L951`, status: explained)</summary>

- Raw return type: `Unit[]`
- Source span: `packages/vibestack/src/units.ts:750-951` (offsets `37409..47104`, hash `756ef77cca89`)

</details>

### `checkVerifiedSource` (exported function)

- **Author intent (jsdoc):** Refuse in hand-written verified code what the proof would read one way and Node another: a renamed, default or namespace import, an export other than of a function, constant, type or interface declared in the file, any other top-level statement (LemmaScript does not model one, though Node runs it), and a `//@` that is not in a `//` comment (one in a block comment or a string is not an annotation, though it looks like one), and the names `Std` and `ProofLib`, which the proof gives to Dafny's libraries. And NUL, which no source needs.
- **Inputs:** `file: string`, `code: string`
- **Contract (declared/inferred):** Returns `TS.SourceFile`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Stores as `sf`: Calls `parsedSourceFile(file, code)`.
3. Sets `refuse` to `(at: number, why: string): never => { throw new Error(`${file}:${sf.getLineAndChara…`.
4. Calls `plainText(file, code)`.
5. **Loops (for-of)** over `const s of sf.statements`:
   1. Stores as `modifier`: Calls `(ts.canHaveModifiers(s) ? ts.getModifiers(s) ?? [] : []).find((m) => m.kind !== ts.Synt…`.
   2. **If** `modifier`:
      1. Calls `refuse(modifier.getStart(), `\`${modifier.getText()}\` is not allowed in verified code`)`.
   3. Sets `clause` to `ts.isImportDeclaration(s) ? s.importClause : undefined`.
   4. Sets `bindings` to `clause?.namedBindings`.
   5. **If** `clause?.name || (bindings && ts.isNamespaceImport(bindings))`:
      1. Calls `refuse(s.getStart(), "verified code may import only by name (`import { a, type B } from…`.
   6. Sets `renamed` to `bindings && ts.isNamedImports(bindings) && bindings.elements.find((e) => e.property…`.
   7. **If** `renamed`:
      1. Calls `refuse(renamed.getStart(), `\`${renamed.getText()}\`: verified code may not rename what…`.
   8. Sets `allowed` to `ts.isImportDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclarat…`.
   9. **If** `!allowed`:
      1. Calls `refuse(s.getStart(), "verified code may hold only imports, functions with a body, inter…`.
6. Sets `lineComments` to `[]`.
7. Sets `seenLead` to `new Set<number>()`.
8. Sets `seenTrail` to `new Set<number>()`.
9. Sets `recordComments` to `(pos: number, leading: boolean) => { const seen = leading ? seenLead : seenTrail; i…`.
10. Sets `visit` to `(n: TS.Node) => { if (n.kind >= ts.SyntaxKind.FirstJSDocNode && n.kind <= ts.Syntax…`.
11. Calls `visit(sf)`.
12. Calls `recordComments(sf.endOfFileToken.pos, true)`.
13. Sets `fallbackCollected` to `false`.
14. Sets `collectFallback` to `() => { if (fallbackCollected) return; fallbackCollected = true; const walkTokens =…`.
15. **Loops (for-of)** over `const m of code.matchAll(/\/\/@/g)`:
   1. Sets `inside` to `() => lineComments.some(([from, to]) => from <= m.index && m.index < to)`.
   2. **If** `!inside()`:
      1. Calls `collectFallback()`.
      2. **If** `!inside()`:
         1. Calls `refuse(m.index, "`//@` here is not in a `//` comment (it is in a block comment or a str…`.
16. Returns `sf`.

<details>
<summary>Details & Provenance (`units.ts:L960-L1028`, status: explained)</summary>

- Raw return type: `TS.SourceFile`
- Source span: `packages/vibestack/src/units.ts:960-1028` (offsets `47668..52035`, hash `0b3b2aebb2ad`)

</details>

### `proofFiles` (exported function)

- **Author intent (jsdoc):** Every proof file of the project.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `{ spec: specConfig }`: Calls `loadConfig(root)`.
2. Returns result of: Calls `[specConfig.dir, ...codeDirs(root).map((dir) => `${dir}src`)] .flatMap((dir) => filesUn…`.

<details>
<summary>Details & Provenance (`units.ts:L1031-L1036`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/units.ts:1031-1036` (offsets `52077..52374`, hash `6f0a99086126`)

</details>

### `strayProofFiles` (exported function)

- **Author intent (jsdoc):** Proof files that belong to no unit: a typo, a source file that is no longer proved, or the proof file of a spec that defines nothing, which is `emptySpec`.
- **Inputs:** `root: string`, `units: Unit[]`, `models: Model[]`, `scope: "project" | "shard"`
- **Contract (declared/inferred):** Returns `{ file: string; emptySpec: string | undefined; }[]`

**Execution sequence:**
1. Sets `unitProofFiles` to `new Set(units.map((u) => u.proofFile))`.
2. Sets `modelSourceByProof` to `new Map<string, string>()`.
3. **Loops (for-of)** over `const m of models`:
   1. Stores as `pf`: Calls `proofFileOf(m)`.
   2. **If** `!modelSourceByProof.has(pf)`:
      1. Mutates state: Stores `pf` → `m.source` in `modelSourceByProof`.
4. Returns result of: Calls `proofFiles(root) .filter((f) => !unitProofFiles.has(f) && (scope === "project" || model…`.

<details>
<summary>Details & Provenance (`units.ts:L1042-L1052`, status: explained)</summary>

- Raw return type: `{ file: string; emptySpec: string | undefined; }[]`
- Source span: `packages/vibestack/src/units.ts:1042-1052` (offsets `52546..53126`, hash `8f4d04bd31ca`)

</details>
