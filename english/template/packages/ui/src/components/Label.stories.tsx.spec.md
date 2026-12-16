# Module Specification: `Label.stories.tsx`

- **Source:** `template/packages/ui/src/components/Label.stories.tsx` (TypeScript, rev `dae1a9181e45`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `checked` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `checked`: Calls `fn()`.

<details>
<summary>Details & Provenance (`Label.stories.tsx:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Label.stories.tsx:8-8` (offsets `239..260`, hash `d014dc8ba51d`)

</details>

### `Default` (exported value)

- **Author intent (jsdoc):** A label names the control it wraps, which no value of `children` derived from its type shows.
- **Contract (declared/inferred):** Returns `{ args: { children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`

**Execution sequence:**
1. Sets `Default` to `{ args: { children: <><Checkbox onCheckedChange={checked} />Gift wrap</> }, play: a…`.

<details>
<summary>Details & Provenance (`Label.stories.tsx:L11-L24`, status: explained)</summary>

- Raw return type: `{ args: { children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`
- Source span: `template/packages/ui/src/components/Label.stories.tsx:11-24` (offsets `363..1004`, hash `a899c26dd105`)

</details>

### `WithInput` (exported value)

- **Contract (declared/inferred):** Returns `{ args: { htmlFor: string; children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`

**Execution sequence:**
1. Sets `WithInput` to `{ args: { htmlFor: "quantity", children: <>Quantity<Input id="quantity" /></> }, pl…`.

<details>
<summary>Details & Provenance (`Label.stories.tsx:L26-L34`, status: explained)</summary>

- Raw return type: `{ args: { htmlFor: string; children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`
- Source span: `template/packages/ui/src/components/Label.stories.tsx:26-34` (offsets `1006..1431`, hash `f1919a7249ca`)

</details>
