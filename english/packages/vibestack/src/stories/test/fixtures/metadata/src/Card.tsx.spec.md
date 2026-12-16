# Module Specification: `Card.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx` (TypeScript, rev `bfdce1bb4cd6`)
- **Coverage:** 2 explained · 1 partial · 0 opaque (3 declarations)

## Behaviors

### `Card` (exported function)

- **Inputs:** `{ title, status }: { title: string; order?: Order; status?: Status…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **[Opaque expression]** `void canPay` (`Card.tsx:L11`).
2. **[Opaque expression]** `void sumTotal` (`Card.tsx:L11`).
3. **[Opaque expression]** `void send` (`Card.tsx:L11`).
4. **[Opaque expression]** `void helper` (`Card.tsx:L11`).
5. Returns `<Fragment> <React.Fragment> <div> <CardTitle text={title} /> <Badge status={status} /> <B…`.

<details>
<summary>Details & Provenance (`Card.tsx:L10-L24`, status: partial)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx:10-24` (offsets `426..851`, hash `5e01527905b8`)

</details>

### `CardTitle` (exported function)

- **Inputs:** `{ text }: { text: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<h3>{text}</h3>`.

<details>
<summary>Details & Provenance (`Card.tsx:L26-L28`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx:26-28` (offsets `853..936`, hash `814eca64a698`)

</details>

### `CardFooter` (exported function)

- **Inputs:** `{ label }: { label: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<footer><Badge />{label}</footer>`.

<details>
<summary>Details & Provenance (`Card.tsx:L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx:30-30` (offsets `938..1032`, hash `b6e2416b0708`)

</details>
