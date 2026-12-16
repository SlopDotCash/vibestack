# Module Specification: `index.ts`

- **Source:** `template/packages/cli/src/commands/index.ts` (TypeScript, rev `1ab752647e13`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `deployCommand` (value)

- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Stores as `deployCommand`: Calls `defineLazyCommand({ name: "deploy", summary: "Plan, deploy, verify, or destroy Cloudfla…`.

<details>
<summary>Details & Provenance (`index.ts:L4-L32`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/commands/index.ts:4-32` (offsets `120..1067`, hash `3dcf2d9f9bc1`)

</details>

### `deviceCommand` (value)

- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Stores as `deviceCommand`: Calls `defineLazyCommand({ name: "device", summary: "Serve the app on the local network with h…`.

<details>
<summary>Details & Provenance (`index.ts:L34-L75`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/commands/index.ts:34-75` (offsets `1069..2709`, hash `840392e12018`)

</details>

### `emulateCommand` (value)

- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Stores as `emulateCommand`: Calls `defineLazyCommand({ name: "emulate", summary: "Audit and manage emulators, discover web…`.

<details>
<summary>Details & Provenance (`index.ts:L77-L142`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/commands/index.ts:77-142` (offsets `2711..4674`, hash `f9b2c181ab3c`)

</details>

### `qaCommand` (value)

- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Stores as `qaCommand`: Calls `defineLazyCommand({ name: "qa", summary: "Plan, run, record, or inspect cached story-dr…`.

<details>
<summary>Details & Provenance (`index.ts:L144-L191`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/commands/index.ts:144-191` (offsets `4676..6090`, hash `30162cbb37cb`)

</details>

### `commands` (exported value)

- **Contract (declared/inferred):** Returns `readonly RegisteredCommand[]`

**Execution sequence:**
1. Sets `commands` to `[ statusCommand, deployCommand, deviceCommand, emulateCommand, qaCommand, ]`.

<details>
<summary>Details & Provenance (`index.ts:L193-L199`, status: explained)</summary>

- Raw return type: `readonly RegisteredCommand[]`
- Source span: `template/packages/cli/src/commands/index.ts:193-199` (offsets `6092..6232`, hash `fa4258e71b00`)

</details>
