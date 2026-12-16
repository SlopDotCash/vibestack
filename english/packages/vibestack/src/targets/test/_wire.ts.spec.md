# _wire.ts

*Source: [packages/vibestack/src/targets/test/_wire.ts](../../../../../../packages/vibestack/src/targets/test/_wire.ts) · TypeScript · rev `3fab640293bf`*

## Behavior

### `emitAndPrepareRustRoot(root, specs, models, needed, namespace)`

*Takes `root` (`string`), `specs` (`Spec[]`), `models` (`Map<string, Model>`), `needed` (`readonly string[]`), and `namespace` (`string`); returns `string`.*

Calls `emitRustOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("rust", "ca…` (as `emitted`), calls `path.join(root, "gen")` (as `genDir`), calls `writeEmittedFiles(genDir, emitted.files)`, and returns `genDir`.

*Source: [_wire.ts:9–28](../../../../../../packages/vibestack/src/targets/test/_wire.ts#L9-L28)*

### `emitAndRunPythonScript(root, specs, models, needed, namespace, script, extraArgs, errorLabel)`

*Takes `root` (`string`), `specs` (`Spec[]`), `models` (`Map<string, Model>`), `needed` (`readonly string[]`), `namespace` (`string`), `script` (`string`), `extraArgs` (`string[]`), and `errorLabel` (`string`); returns `string`.*

- Calls `emitPythonOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("python",…` (as `emitted`).
- Calls `writeEmittedFiles(path.join(root, "gen"), emitted.files)`.
- Calls `spawnSync("python3", ["-c", script, ...extraArgs], { cwd: root, encoding: "utf8", env: …` (as `r`).
- Throws `Error` if `r.status` is not `0`.
- Returns `r.stdout`.

*Source: [_wire.ts:30–59](../../../../../../packages/vibestack/src/targets/test/_wire.ts#L30-L59)*
