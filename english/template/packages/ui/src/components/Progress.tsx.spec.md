# Module Specification: `Progress.tsx`

- **Source:** `template/packages/ui/src/components/Progress.tsx` (TypeScript, rev `860227ed409d`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ProgressProps` | Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & { /** How much is done, from 0 to `max`; leave out wh… | `Progress.tsx:L5-L10` |

## Behaviors

### `Progress` (exported function)

- **Author intent (jsdoc):** A bar for work whose length is known. Name it with `aria-label`.
- **Inputs:** `{ value, max = 100, className, …: ProgressProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `validMax` to `Number.isFinite(max) && max > 0`.
2. Sets `safeMax` to `validMax ? max : 100`.
3. Sets `done` to `value == null || !Number.isFinite(value) ? null : validMax ? Math.min(Math.max(valu…`.
4. Sets `ratio` to `done === null || !validMax ? 0 : done / max`.
5. Returns `<ProgressPrimitive.Root value={done} max={safeMax} className={cn("h-2 w-full overflow-hid…`.

<details>
<summary>Details & Provenance (`Progress.tsx:L13-L27`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Progress.tsx:13-27` (offsets `476..1410`, hash `d92deffa260b`)

</details>
