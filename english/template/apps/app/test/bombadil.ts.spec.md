# Module Specification: `bombadil.ts`

- **Source:** `template/apps/app/test/bombadil.ts` (TypeScript, rev `bd4b6ffa3c64`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `greetings` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `greetings`: Calls `extract(({ window }) => (JSON.parse(window.localStorage.getItem("greeter") ?? "null") a…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/bombadil.ts:8-8` (offsets `580..726`, hash `5ad82430f80e`)

</details>

### `emptyNameRefused` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `emptyNameRefused`: Calls `extract(({ document }) => { const name = document.querySelector<HTMLInputElement>('inpu…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L10-L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/bombadil.ts:10-14` (offsets `728..1041`, hash `d95c845ad649`)

</details>

### `greetingsAreNeverLost` (exported value)

- **Author intent (jsdoc):** No action loses a greeting, a reload or a step back included. A page opened from a link greets once it has loaded, so the greeting it adds can land with the next action's: how many an action adds is the spec's to prove, not the page's.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `greetingsAreNeverLost`: Calls `always(now(() => { const before = greetings.current; return next(() => greetings.curren…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L20-L23`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/bombadil.ts:20-23` (offsets `1293..1439`, hash `053055cd2dd0`)

</details>

### `emptyNameCannotBeGreeted` (exported value)

- **Author intent (jsdoc):** Greet is never offered for an empty name.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `emptyNameCannotBeGreeted`: Calls `always(() => emptyNameRefused.current)`.

<details>
<summary>Details & Provenance (`bombadil.ts:L26`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/bombadil.ts:26-26` (offsets `1490..1569`, hash `171513fac8bf`)

</details>
