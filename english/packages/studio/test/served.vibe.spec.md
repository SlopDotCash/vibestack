# served.vibe

*Source: [packages/studio/test/served.vibe](../../../../packages/studio/test/served.vibe) · VibeLang · rev `315daf12b124`*

## Behavior

### `agent(label, script)`

A stand-in for an agent's command line, at its boundary: it runs `script` in the project with the prompt on standard input.

*Takes `label: string`, `script: string`; returns `Agent`.*

Returns `{ label, command: () => [NODE, ["-e", script]] }`.

*Source: [served.vibe:10](../../../../packages/studio/test/served.vibe#L10)*

### `agents`

*Returns `{ fake: Agent; ledgerEdit: Agent; invalidState: Agent; }`.*

Computes `agents` as `{ // It keeps the prompt it was given and answers as Claude Code does. fake: agent(…`.

*Source: [served.vibe:11–17](../../../../packages/studio/test/served.vibe#L11-L17)*

### `scratch(files)`

A scratch project holding the given files, removed with the scope; one without a configuration of its own signs off with `accept`.

*Takes `files: Record<string, string>`.*

- Gets the `FileSystem.FileSystem` service (as `fs`).
- Gets the `Path.Path` service (as `path`).
- Runs `fs.realPath( try fs.makeTempDirectoryScoped({ prefix: "studio-test-" }))` (as `root`).
- Computes `configured` as `"vibestack.json" in files || "package.json" in files ? files : { "vibestack.json": …`.
- **For const [file, text] of (yield* $each(Object.entries(configured))):**
  - Runs `fs.makeDirectory(path.dirname(path.join(root, file)), { recursive: true })`.
  - Runs `fs.writeFileString(path.join(root, file), text)`.
- Returns `root`.

*Source: [served.vibe:20–30](../../../../packages/studio/test/served.vibe#L20-L30)*

### `scratchDoor(files)`

The door, from the fixtures, as a scratch project's only spec.

*Takes `files: Record<string, string>`.*

Runs `scratch({ "spec/door.md": (yield* $run($try((try FileSystem.FileSystem).readFileString(…`.

*Source: [served.vibe:33–35](../../../../packages/studio/test/served.vibe#L33-L35)*

### `(IfStatement)()`

Reads `if (import.meta.main) NodeRuntime.runMain(Effect.provide(scoped(()=> { return $gen(function* () { c…`.

*Source: [served.vibe:37–41](../../../../packages/studio/test/served.vibe#L37-L41)*
