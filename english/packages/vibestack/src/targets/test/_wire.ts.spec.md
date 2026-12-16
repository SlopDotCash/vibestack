# _wire.ts

*Source: [packages/vibestack/src/targets/test/_wire.ts](../../../../../../packages/vibestack/src/targets/test/_wire.ts) · TypeScript · rev `3fab640293bf`*

## Behavior

### `emitAndPrepareRustRoot(root, specs, models, needed, namespace)`

*Takes `root` (text), `specs` (list of `Spec`), `models` (map from text to `Model`), `needed` (list of text), and `namespace` (text); returns text.*

Calls `emitRustOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("rust", "ca…`, builds a temporary path alongside the destination, calls `writeEmittedFiles(genDir, emitted.files)`, and returns the gen directory.

*Source: [_wire.ts:9–28](../../../../../../packages/vibestack/src/targets/test/_wire.ts#L9-L28)*

### `emitAndRunPythonScript(root, specs, models, needed, namespace, script, extraArgs, errorLabel)`

*Takes `root` (text), `specs` (list of `Spec`), `models` (map from text to `Model`), `needed` (list of text), `namespace` (text), `script` (text), `extraArgs` (list of text), and `errorLabel` (text); returns text.*

- Calls `emitPythonOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("python",…`.
- Calls `writeEmittedFiles(path.join(root, "gen"), emitted.files)`.
- Calls `spawnSync("python3", ["-c", script, ...extraArgs], { cwd: root, encoding: "utf8", env: …`.
- Throws an error if the r's status is not 0.
- Returns the r's stdout.

*Source: [_wire.ts:30–59](../../../../../../packages/vibestack/src/targets/test/_wire.ts#L30-L59)*
