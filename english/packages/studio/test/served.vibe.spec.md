# Module Specification: `served.vibe`

- **Source:** `packages/studio/test/served.vibe` (VibeLang (`.vibe` pre-lowering), rev `315daf12b124`)
- **Coverage:** 4 explained · 0 partial · 1 opaque (5 declarations)

## Behaviors

### `agent` (function)

- **Author intent (jsdoc):** A stand-in for an agent's command line, at its boundary: it runs `script` in the project with the prompt on standard input.
- **Inputs:** `label: string`, `script: string`
- **Contract (declared/inferred):** Returns `Agent`

**Execution sequence:**
1. Returns `{ label, command: () => [NODE, ["-e", script]] }`.

<details>
<summary>Details & Provenance (`served.vibe:L10`, status: explained)</summary>

- Raw return type: `Agent`
- Source span: `packages/studio/test/served.vibe:10-10` (offsets `690..796`, hash `2eaa5042e33a`)

</details>

### `agents` (exported value)

- **Contract (declared/inferred):** Returns `{ fake: Agent; ledgerEdit: Agent; invalidState: Agent; }`

**Execution sequence:**
1. Sets `agents` to `{ // It keeps the prompt it was given and answers as Claude Code does. fake: agent(…`.

<details>
<summary>Details & Provenance (`served.vibe:L11-L17`, status: explained)</summary>

- Raw return type: `{ fake: Agent; ledgerEdit: Agent; invalidState: Agent; }`
- Source span: `packages/studio/test/served.vibe:11-17` (offsets `797..1497`, hash `b6163451ed9b`)

</details>

### `scratch` (exported effect_function)

- **Author intent (jsdoc):** A scratch project holding the given files, removed with the scope; one without a configuration of its own signs off with `accept`.
- **Inputs:** `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `fs`: Acquires service `FileSystem.FileSystem`.
2. Stores as `path`: Acquires service `Path.Path`.
3. Stores as `root`: Runs `fs.realPath( try fs.makeTempDirectoryScoped({ prefix: "studio-test-" }))`.
4. Sets `configured` to `"vibestack.json" in files || "package.json" in files ? files : { "vibestack.json": …`.
5. **Loops (for-of)** over `const [file, text] of (yield* $each(Object.entries(configured)))`:
   1. Runs `fs.makeDirectory(path.dirname(path.join(root, file)), { recursive: true })`.
   2. Runs `fs.writeFileString(path.join(root, file), text)`.
6. Returns `root`.

<details>
<summary>Details & Provenance (`served.vibe:L20-L30`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `packages/studio/test/served.vibe:20-30` (offsets `1637..2249`, hash `8b90bfe0a043`)

</details>

### `scratchDoor` (effect_function)

- **Author intent (jsdoc):** The door, from the fixtures, as a scratch project's only spec.
- **Inputs:** `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Runs `scratch({ "spec/door.md": (yield* $run($try((try FileSystem.FileSystem).readFileString(…`. *(callee intent: A scratch project holding the given files, removed with the scope; one without a configuration of its own signs off with `accept`.)*

<details>
<summary>Details & Provenance (`served.vibe:L33-L35`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `packages/studio/test/served.vibe:33-35` (offsets `2328..2529`, hash `196509a92491`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) NodeRuntime.runMain(Effect.provide(scoped(()=> { return $gen(function* () { c…` (`served.vibe:L37-L41`).

<details>
<summary>Details & Provenance (`served.vibe:L37-L41`, status: opaque)</summary>

- Source span: `packages/studio/test/served.vibe:37-41` (offsets `2531..2843`, hash `ec2c89f5556b`)

</details>
