# python.ts

*Source: [packages/create-vibestack/src/skeletons/python.ts](../../../../../packages/create-vibestack/src/skeletons/python.ts) · TypeScript · rev `c13fb647edb4`*

## Behavior

### `buildPythonPyproject(projectName, pkgName?)`

*Takes `projectName` (`string`) and optional `pkgName` (`string`); returns `string`.*

Returns ``[project] name = "${projectName}" version = "0.1.0" requires-python = ">=3.12" dependenc…`.

*Source: [python.ts:4–55](../../../../../packages/create-vibestack/src/skeletons/python.ts#L4-L55)*

### `buildPythonCounterInit()`

*Returns `string`.*

Returns ``from .service import CounterService\n\n__all__ = ["CounterService"]\n``.

*Source: [python.ts:57–59](../../../../../packages/create-vibestack/src/skeletons/python.ts#L57-L59)*

### `buildPythonCounterService()`

*Returns `string`.*

Returns ``# spec/counter/index.md, "Story: Count up" from __future__ import annotations import sys…`.

*Source: [python.ts:61–111](../../../../../packages/create-vibestack/src/skeletons/python.ts#L61-L111)*

### `buildPythonCounterTest(pkgName)`

*Takes `pkgName` (`string`); returns `string`.*

Returns ``from __future__ import annotations ${["from gen.counter_machine import Err, Ok", `from $…`.

*Source: [python.ts:113–138](../../../../../packages/create-vibestack/src/skeletons/python.ts#L113-L138)*

### `buildPythonCounterDriver(pkgName)`

*Takes `pkgName` (`string`); returns `string`.*

Returns ``# spec/counter/index.md, "Story: Count up" from __future__ import annotations import sys…`.

*Source: [python.ts:140–186](../../../../../packages/create-vibestack/src/skeletons/python.ts#L140-L186)*

### `scaffoldPython(plan)`

*Takes `plan` (`ScaffoldPlan`).*

Calls `toIdent(plan.projectName)` (as `pkgName`), then calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}${PYTHON_GITIGNORE}`, "…`.

*Source: [python.ts:188–246](../../../../../packages/create-vibestack/src/skeletons/python.ts#L188-L246)*
