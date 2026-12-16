# served.vibe

*Source: [packages/studio/test/served.vibe](../../../../packages/studio/test/served.vibe) · VibeLang · rev `315daf12b124`*

## Behavior

### `agent(label, script)`

A stand-in for an agent's command line, at its boundary: it runs `script` in the project with the prompt on standard input.

*Takes `label` (text) and `script` (text); returns `Agent`.*

Returns `{ label, command: () => [NODE, ["-e", script]] }`.

*Source: [served.vibe:10](../../../../packages/studio/test/served.vibe#L10)*

### `agents`

| Key | Value |
| :--- | :--- |
| `fake` | agent("Fake", `let p = ""; process.stdin.on("data", (d) => (p += d)… |
| `ledgerEdit` | agent("Ledger writer", "require('node:fs').appendFileSync('spec/loc… |
| `invalidState` | agent("State writer", "const fs = require('node:fs'); fs.rmSync('.s… |

*Source: [served.vibe:11–17](../../../../packages/studio/test/served.vibe#L11-L17)*

### `scratch(files)`

A scratch project holding the given files, removed with the scope; one without a configuration of its own signs off with `accept`.

*Takes `files` (map from text to text).*

- Obtains the `FileSystem.FileSystem` service.
- Obtains the `Path.Path` service.
- Runs `fs.realPath( try fs.makeTempDirectoryScoped({ prefix: "studio-test-" }))`.
- Sets the configured to the files when `"vibestack.json" in files` or `"package.json" in files`, otherwise `{ "vibestack.json": …`.
- Walks through each entry (`file` and `text`) in `(yield* $each(Object.entries(configured)))`:
  - Runs `fs.makeDirectory(path.dirname(path.join(root, file)), { recursive: true })`.
  - Runs `fs.writeFileString(path.join(root, file), text)`.
- Returns the root.

*Source: [served.vibe:20–30](../../../../packages/studio/test/served.vibe#L20-L30)*

### `scratchDoor(files?)`

The door, from the fixtures, as a scratch project's only spec.

*Takes optional `files` (map from text to text).*

Runs `scratch({ "spec/door.md": (try (try FileSystem.FileSystem).readFileString(`${REPO_ROOT}…`.

*Source: [served.vibe:33–35](../../../../packages/studio/test/served.vibe#L33-L35)*

### `(module top-level)`

If `import.meta.main`, calls `NodeRuntime.runMain(Effect.provide(scoped(()=> { return $gen(function* () { const { url…`.

*Source: [served.vibe:37–41](../../../../packages/studio/test/served.vibe#L37-L41)*
