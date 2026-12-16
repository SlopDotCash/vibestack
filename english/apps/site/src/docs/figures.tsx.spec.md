# Module Specification: `figures.tsx`

- **Source:** `apps/site/src/docs/figures.tsx` (TypeScript, rev `441db34e740c`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `LazyStatesFigure` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `LazyStatesFigure`: Calls `lazy(() => import("./StatesFigure.tsx").then(({ StatesFigure }) => ({ default: StatesFi…`.

<details>
<summary>Details & Provenance (`figures.tsx:L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/figures.tsx:12-12` (offsets `440..562`, hash `c98f4bc68866`)

</details>

### `DeferredStatesFigure` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Suspense fallback={<div className="aspect-[800/314] w-full rounded-xl border border-bord…`.

<details>
<summary>Details & Provenance (`figures.tsx:L14-L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/figures.tsx:14-20` (offsets `564..768`, hash `5ca4e0717c32`)

</details>

### `PipelineFigure` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Steps label="From a story to a running app, in the order example" steps={PIPELINE.map( (…`.

<details>
<summary>Details & Provenance (`figures.tsx:L22-L48`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/figures.tsx:22-48` (offsets `770..1625`, hash `202290386e1e`)

</details>

### `CheckStagesFigure` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Steps label="The stages of pnpm check" steps={STAGES.map( (row, index): Step => ({ id: S…`.

<details>
<summary>Details & Provenance (`figures.tsx:L50-L78`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/figures.tsx:50-78` (offsets `1627..2507`, hash `a68ddcc92baf`)

</details>

### `ReliesFigure` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<figure aria-label="Which rules a rule relies on" className="rounded-xl border border-bor…`.

<details>
<summary>Details & Provenance (`figures.tsx:L80-L107`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/figures.tsx:80-107` (offsets `2509..3671`, hash `f018d680ea9b`)

</details>

### `FIGURES` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Partial<Record<`${DocFile}#${string}`, ComponentType>>>`

**Execution sequence:**
1. Sets `FIGURES` to `{ "README.md#from-a-story-to-a-running-app": PipelineFigure, "README.md#what-pnpm-c…`.

<details>
<summary>Details & Provenance (`figures.tsx:L109-L114`, status: explained)</summary>

- Raw return type: `Readonly<Partial<Record<`${DocFile}#${string}`, ComponentType>>>`
- Source span: `apps/site/src/docs/figures.tsx:109-114` (offsets `3673..3960`, hash `b18270805355`)

</details>
