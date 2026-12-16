# Module Specification: `Button.meta.tsx`

- **Source:** `template/packages/ui/src/components/Button.meta.tsx` (TypeScript, rev `9ebbac8a4ad6`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `link` (function)

- **Contract (declared/inferred):** Returns `{ asChild: boolean; onClick: any; children: any; }`

**Execution sequence:**
1. Stores as `onClick`: Calls `fn()`.
2. Returns `{ asChild: true, onClick, children: <a href="#orders" onClick={onClick}>Orders</a> }`.

<details>
<summary>Details & Provenance (`Button.meta.tsx:L5-L8`, status: explained)</summary>

- Raw return type: `{ asChild: boolean; onClick: any; children: any; }`
- Source span: `template/packages/ui/src/components/Button.meta.tsx:5-8` (offsets `170..312`, hash `a41a2e5c8aad`)

</details>

### `disabledLink` (value)

- **Contract (declared/inferred):** Returns `{ asChild: boolean; onClick: any; children: any; }`

**Execution sequence:**
1. Stores as `disabledLink`: Calls `link()`.

<details>
<summary>Details & Provenance (`Button.meta.tsx:L9`, status: explained)</summary>

- Raw return type: `{ asChild: boolean; onClick: any; children: any; }`
- Source span: `template/packages/ui/src/components/Button.meta.tsx:9-9` (offsets `313..341`, hash `3abbddd65445`)

</details>

### `loadingLink` (value)

- **Contract (declared/inferred):** Returns `{ asChild: boolean; onClick: any; children: any; }`

**Execution sequence:**
1. Stores as `loadingLink`: Calls `link()`.

<details>
<summary>Details & Provenance (`Button.meta.tsx:L10`, status: explained)</summary>

- Raw return type: `{ asChild: boolean; onClick: any; children: any; }`
- Source span: `template/packages/ui/src/components/Button.meta.tsx:10-10` (offsets `342..369`, hash `58048d9ef553`)

</details>

### `refusesChild` (function)

- **Inputs:** `anchor: HTMLElement`, `onClick: ReturnType<typeof fn>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `userEvent.click(anchor, { pointerEventsCheck: 0 })`.
2. Calls `anchor.focus()`.
3. Awaits `userEvent.keyboard("{Enter} ")`.
4. Awaits `expect(onClick).not.toHaveBeenCalled()`.

<details>
<summary>Details & Provenance (`Button.meta.tsx:L12-L17`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `template/packages/ui/src/components/Button.meta.tsx:12-17` (offsets `371..625`, hash `6c9e24eeceae`)

</details>

### `meta` (exported value)

- **Contract (declared/inferred):** Returns `ComponentMeta<any>`

**Execution sequence:**
1. Sets `meta` to `{ examples: { // `asChild` needs an element to become, which no type can supply. As…`.

<details>
<summary>Details & Provenance (`Button.meta.tsx:L19-L49`, status: explained)</summary>

- Raw return type: `ComponentMeta<any>`
- Source span: `template/packages/ui/src/components/Button.meta.tsx:19-49` (offsets `627..2368`, hash `7adb1a18df31`)

</details>
