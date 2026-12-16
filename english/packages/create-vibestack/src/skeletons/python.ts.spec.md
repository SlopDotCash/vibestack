# Module Specification: `python.ts`

- **Source:** `packages/create-vibestack/src/skeletons/python.ts` (TypeScript, rev `c13fb647edb4`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Behaviors

### `buildPythonPyproject` (exported function)

- **Inputs:** `projectName: string`, `pkgName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``[project] name = "${projectName}" version = "0.1.0" requires-python = ">=3.12" dependenc…`.

<details>
<summary>Details & Provenance (`python.ts:L4-L55`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:4-55` (offsets `202..1282`, hash `8105ca1d5679`)

</details>

### `buildPythonCounterInit` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``from .service import CounterService\n\n__all__ = ["CounterService"]\n``.

<details>
<summary>Details & Provenance (`python.ts:L57-L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:57-59` (offsets `1284..1418`, hash `148cbbc7de85`)

</details>

### `buildPythonCounterService` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# spec/counter/index.md, "Story: Count up" from __future__ import annotations import sys…`.

<details>
<summary>Details & Provenance (`python.ts:L61-L111`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:61-111` (offsets `1420..2840`, hash `037a7622e1e1`)

</details>

### `buildPythonCounterTest` (exported function)

- **Inputs:** `pkgName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``from __future__ import annotations ${["from gen.counter_machine import Err, Ok", `from $…`.

<details>
<summary>Details & Provenance (`python.ts:L113-L138`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:113-138` (offsets `2842..3711`, hash `1c32768a0ad1`)

</details>

### `buildPythonCounterDriver` (exported function)

- **Inputs:** `pkgName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# spec/counter/index.md, "Story: Count up" from __future__ import annotations import sys…`.

<details>
<summary>Details & Provenance (`python.ts:L140-L186`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:140-186` (offsets `3713..5167`, hash `7c95f9e26bc8`)

</details>

### `scaffoldPython` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `pkgName`: Calls `toIdent(plan.projectName)`.
2. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}${PYTHON_GITIGNORE}`, "…`.

<details>
<summary>Details & Provenance (`python.ts:L188-L246`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/python.ts:188-246` (offsets `5169..7308`, hash `2722b2681206`)

</details>
