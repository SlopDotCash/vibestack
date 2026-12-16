# Module Specification: `Steps.tsx`

- **Source:** `apps/site/src/docs/Steps.tsx` (TypeScript, rev `cce1b5611785`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Step` | readonly `id: string`, readonly `label: string`, readonly `content: ReactNode` | `Steps.tsx:L4-L8` |

## Behaviors

### `Arrow` (function)

- **Inputs:** `{ flip = false }: { readonly flip?: boolean }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 fill-none stroke-current", fli…`.

<details>
<summary>Details & Provenance (`Steps.tsx:L10-L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/Steps.tsx:10-16` (offsets `208..516`, hash `36f1d58695ce`)

</details>

### `Steps` (exported function)

- **Inputs:** `{ label, steps }: { readonly label: string; readonly steps: reado…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[at, setAt]`: Calls `useState(0)`.
2. Sets `current` to `steps[at]`.
3. Sets `last` to `steps.length - 1`.
4. **If** `!current`:
   1. Returns `null`.
5. Returns `<figure aria-label={label} className="flex flex-col overflow-hidden rounded-xl border bor…`.

<details>
<summary>Details & Provenance (`Steps.tsx:L18-L64`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/Steps.tsx:18-64` (offsets `518..2657`, hash `4a39abf6037e`)

</details>
