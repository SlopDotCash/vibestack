# ts.ts

*Source: [packages/vibestack/src/targets/ts.ts](../../../../../packages/vibestack/src/targets/ts.ts) · TypeScript · rev `c6dd4b72c16c`*

## Overview

```mermaid
flowchart LR
    emitTsOwner["emitTsOwner"]
    MACHINE_TEXT["MACHINE_TEXT"]
    CONFORMANCE_TEXT["CONFORMANCE_TEXT"]
    conformanceStub["conformanceStub"]
    vibelangTarget["vibelangTarget"]
    createTsTarget["createTsTarget"]
    tsTarget["tsTarget"]
    emitTsOwner --> MACHINE_TEXT
    emitTsOwner --> CONFORMANCE_TEXT
    emitTsOwner --> conformanceStub
    vibelangTarget --> createTsTarget
    tsTarget --> createTsTarget
```

## Data Shapes & Contracts

### `TypecheckCache` *(Data Shape)* · [ts.ts:20–25](../../../../../packages/vibestack/src/targets/ts.ts#L20-L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **read** | list of `[string, string]` | required |
| **configured** | list of `[string, string]` | required |
| **safeSkip** | yes/no flag | required |
| **watched** | list of `[string, string, boolean?]` | required |

## Behavior

### `MACHINE_TEXT`

Reads file `path.join(import.meta.dirname, "..", "machine.ts")`.

*Source: [ts.ts:17](../../../../../packages/vibestack/src/targets/ts.ts#L17)*

### `CONFORMANCE_TEXT`

Reads file `path.join(import.meta.dirname, "..", "conformance.ts")`.

*Source: [ts.ts:18](../../../../../packages/vibestack/src/targets/ts.ts#L18)*

### `packageHasReact(ownerDir)`

*Takes `ownerDir` (text); returns yes/no flag.*

Calls `manifest(ownerDir)`, then checks whether any item in `["dependencies", "devDependencies", "peerDependencies"]` satisfies `Boolean(pkg[kind]?.react)`.

*Source: [ts.ts:32–35](../../../../../packages/vibestack/src/targets/ts.ts#L32-L35)*

### `conformanceStub(name, source)`

*Takes `name` (text) and `source` (text); returns text.*

Joins `[
    `// Generated from ${source}; do not edit. What test/drivers/${name}.ts exports, as \`driver\` and \`options\`.`,
    `import type * as oracle from "./${name}.ts";`,
    `import type { Driver as Reaching, Options as Choosing } from "./_conformance.ts";`,
    `type State = typeof oracle.initial;`,
    `type Event = Parameters<typeof oracle.step>[1];`,
    `export type Driver<V = State> = Reaching<Event, V>;`,
    `export type Options<V = State> = Choosing<State, V, Event>;`,
    ``,
  ]` with "\n".

*Source: [ts.ts:37–48](../../../../../packages/vibestack/src/targets/ts.ts#L37-L48)*

### `emitTsOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

```mermaid
flowchart TD
    s1(["emitTsOwner"])
    s2["Set files"]
    s1 --> s2
    s3["Set specs by name"]
    s2 --> s3
    s4["Filters ctx.needed .map((name) = ({ name, spe…"]
    s3 --> s4
    s5{"the models to emit's length is missing?"}
    s4 --> s5
    s6["Return { files }"]
    s5 -- "Yes" --> s6
    s7["Appends { path: package.json, content: ${JSON…"]
    s5 --> s7
    s8["Appends { path: _machine.ts, content: MACHINE…"]
    s7 --> s8
    s9["Set wrote conformance runtime"]
    s8 --> s9
    s10["Set has react"]
    s9 --> s10
    s11["Set is vibe"]
    s10 --> s11
    s12["For each { name, spec, model } in modelsToEmit"]
    s11 --> s12
    s13(["Return { files }"])
    s12 --> s13
```

- Sets the files to an empty list.
- Sets the specs by name to `new Map(ctx.specs.map((s) => [s.name, s]))`.
- Filters `ctx.needed
    .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(name) }))` to items `(item): item is { name: string; spec: NonNullable<typeof it…`.
- Returns `{ files }` if the models to emit's length is missing.
- Appends an object containing `path` and `content` to the files.
- Appends `{ path: "_machine.ts", content: MACHINE_TEXT }` to the files.
- Sets the wrote conformance runtime to false.
- Sets the has react to `packageHasReact(ctx.ownerDir)` when the ctx's owner faces react is "auto", otherwise `ctx.owner.faces.…`.
- Sets the is vibe to ctx.owner.lang === "vibelang.
- Walks through each item in the models to emit:
  - Appends `{ path: `${name}.ts`, content: model.ts }` to the files.
  - When `model.stateType` and `model.transitions.length`:
    - When the wrote conformance runtime is missing:
      - Appends an object containing `path` and `content` to the files.
      - Updates the wrote conformance runtime to true.
    - Appends an object containing `path`, `name`, and `content` to the files.
  - When the is vibe exists:
    - If `ctx.owner.faces.effect`, appends an object containing `path`, `name`, and `content` to the files.
  - Otherwise:
    - If `ctx.owner.faces.effect`, appends an object containing `path`, `name`, and `content` to the files.
    - If `ctx.owner.faces.store`, appends an object containing `path`, `name`, and `content` to the files.
  - When the has react exists:
    - Calls `reactHook(name, spec.file, model.ts, ctx.owner.runtime, isVibe ? "vibelang" : "ts")`.
    - If the hook exists, appends `{ path: `${name}.react.ts`, content: hook }` to the files.
  - Calls `everyKindsTs(name, spec.file, ctx.held?.get(name))`.
  - If the kinds file exists, appends `{ path: `${name}.kinds.ts`, content: kindsFile }` to the files.
- Returns `{ files }`.

*Source: [ts.ts:50–97](../../../../../packages/vibestack/src/targets/ts.ts#L50-L97)*

### `typecheckTsOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckTsOwner"])
    s2["Set { root, ownerDir, dirPrefix, owner, mem…"]
    s1 --> s2
    s3{"!fs.existsSync(path.join(ownerDir, tsconfig…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set compiler"]
    s3 --> s5
    s6["Set contents(files)"]
    s5 --> s6
    s7["Set matches(saved)"]
    s6 --> s7
    s8["Set stamps(paths)"]
    s7 --> s8
    s9["Set absOf(entries)"]
    s8 --> s9
    s10["testInputs(ownerDir, normal, types)"]
    s9 --> s10
    s11{"the memory's fresh is missing and the input…?"}
    s10 --> s11
    s12["readValidTypecheckReceipt(ownerDir, compile…"]
    s11 -- "Yes" --> s12
    s13["Set kept"]
    s11 --> s13
    s14["Set passed"]
    s13 --> s14
    s15{"the passed exists and matches(passed.read)?"}
    s14 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17{"the compiler is vibelang?"}
    s15 --> s17
    s18["pruneSidecars(ownerDir)"]
    s17 -- "Yes" --> s18
    s19["run(compiler, [--noEmit, --listFiles, -p, .],…"]
    s17 --> s19
    s20["Splits r.out on \n"]
    s19 --> s20
    s21["Set local cache"]
    s20 --> s21
    s22["Set local(line)"]
    s21 --> s22
    s23["Set cacheable"]
    s22 --> s23
    s24["Set extra files"]
    s23 --> s24
    s25{"r.ok and the kept exists?"}
    s24 --> s25
    s26["configuredSnapshot(ownerDir)"]
    s25 -- "Yes" --> s26
```

- Sets `{ root, ownerDir, dirPrefix, owner, mem…` to the request.
- Returns nothing (`undefined`) if `!fs.existsSync(path.join(ownerDir, "tsconfig.json"))`.
- Sets the compiler to "tsc" when the owner's stages types is "tsc", otherwise "vibelang".
- Helper **`contents(files)`** — Transforms each item of the files.
- Helper **`matches(saved)`** — Checks whether every item in the saved `([rel, expected]) => fileDigestIfExists(path.join(root, rel…`.
- Helper **`stamps(paths)`** — Transforms each item of the paths.
- Helper **`absOf(entries)`** — Transforms each item of the entries.
- Calls `testInputs(ownerDir, "normal", "types")`.
- When the memory's fresh is missing and the inputs is present:
  - Calls `readValidTypecheckReceipt(ownerDir, compiler, inputs)`.
  - Returns an object containing `ok`, `summary`, and `cacheable` if the receipt exists.
- Sets the kept to nothing (`undefined`) when the inputs is missing, otherwise `await entry(root, "types", dirPrefix, { format: …`.
- Sets the passed to `kept && recall<TypecheckCache>(memory, kept)`.
- When the passed exists and `matches(passed.read)`:
  - Returns an object containing `ok`, `summary`, and `detail` if `passed.safeSkip` and `matches(passed.configured)` and `passed.watched.every(([rel, expected, shallow]) => watchStamp(path.join(root, rel), shallo…`.
  - Calls `configuredSnapshot(ownerDir)`.
  - Returns an object containing `ok`, `summary`, and `detail` if `sameEntries(passed.configured, contents(snapshot.files))`.
- If the compiler is "vibelang", calls `pruneSidecars(ownerDir)`.
- Awaits `run(compiler, ["--noEmit", "--listFiles", "-p", "."], ownerDir)`.
- Splits `r.out` on "\n".
- Sets the local cache to `new Map<string, boolean>()`.
- Helper **`local(line)`** — Looks up the hit for the line in the local cache, creating one with `path.isAbsolute(line) && fs.existsSync(line)` if absent, then returns the hit.
- Sets the cacheable to false.
- Sets the extra files to an empty list.
- When `r.ok` and the kept exists:
  - Calls `configuredSnapshot(ownerDir)`.
  - Filters the lines to items where `local(line)` and `!line.split(/[\\/]/).includes("nod…`.
  - Calls `store(memory, kept, { read: contents(readFiles), configured: contents(snapshot.files), …`.
  - Tries to call `writeTypecheckReceipt(ownerDir, compiler, readFiles)`; if that fails, handles it with ``.
  - Updates the cacheable to the snapshot's safe skip.
  - Updates the extra files to `[...readFiles, ...snapshot.files]`.
- Trims whitespace from `lines.filter((line) => !line.startsWith("bundled:///") && !local(line)).join("\n")`.
- Returns an object containing `ok` and `summary`.

*Source: [ts.ts:99–180](../../../../../packages/vibestack/src/targets/ts.ts#L99-L180)*

### `replayTsOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["replayTsOwner"])
    s2["Builds path from cacheDirectory(req.root) / o…"]
    s1 --> s2
    s3["Builds path from req.ownerDir / gen / ${req.s…"]
    s2 --> s3
    s4["Set file"]
    s3 --> s4
    s5{"!fs.existsSync(file)?"}
    s4 --> s5
    s6["Return { ok: false, summary: no generated T…"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the file to the oracle file when `fs.existsSync(oracleFile)`, otherwise the owner gen file.
- Returns an object containing `ok` and `summary` if `!fs.existsSync(file)`.
- Tries the following:
  - Awaits `import(pathToFileURL(file).href)`.
  - Walks through each trace in the request's traces:
    - Calls `replay(domain, [...trace], req.model)`.
  - Returns an object containing `ok` and `summary`.
  If `error (error)` occurs:
    - Returns an object containing `ok` and `summary`.

*Source: [ts.ts:182–203](../../../../../packages/vibestack/src/targets/ts.ts#L182-L203)*

### `createTsTarget(id, label)`

*Takes `id` (`Extract<TargetLang, "vibelang"` or `"ts">`) and `label` (text); returns `TargetBackend`.*

- **`fingerprint(_ownerDir)`:**
  - Sets the package to "vibelang" when the ID is "vibelang", otherwise "typescript".
  - Sets the version to packageVersion(pkg) || "unknown.
  - Delegates to `Promise.resolve({ id, version })`.
- **`inputFingerprint(ownerDir, kind, mode)`** — Delegates to `testInputs(ownerDir, mode, kind)`.
- **`isTestFile(relPosixPath)`** — Delegates to `/^test\/(?!drivers\/).*\.test\.[^/.]+$/.test(relPosixPath)`.

*Source: [ts.ts:205–229](../../../../../packages/vibestack/src/targets/ts.ts#L205-L229)*

### `vibelangTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("vibelang", "VibeLang")`.

*Source: [ts.ts:231](../../../../../packages/vibestack/src/targets/ts.ts#L231)*

### `tsTarget`

*Returns `TargetBackend`.*

Calls `createTsTarget("ts", "TypeScript")`.

*Source: [ts.ts:232](../../../../../packages/vibestack/src/targets/ts.ts#L232)*
