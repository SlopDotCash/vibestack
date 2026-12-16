# Module Specification: `cn.ts`

- **Source:** `template/packages/ui/src/lib/cn.ts` (TypeScript, rev `392ee4a31103`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `cnFor` (exported function)

- **Inputs:** `groups: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `(...inputs: ClassValue[]) => any`

**Execution sequence:**
1. Sets `names` to `(group: string) => Object.keys(groups[group] ?? {})`.
2. Stores as `text`: Calls `names("text")`.
3. Stores as `radius`: Calls `names("rounded")`.
4. Stores as `shadow`: Calls `names("shadow").filter((name) => !DEFAULT_SHADOWS.has(name))`.
5. Stores as `blur`: Calls `names("blur")`.
6. Stores as `animate`: Calls `names("animate")`.
7. Stores as `fontWeight`: Calls `names("weight")`.
8. Stores as `leading`: Calls `names("leading")`.
9. Stores as `tracking`: Calls `names("tracking")`.
10. Stores as `z`: Calls `names("z")`.
11. **If** `text.length + radius.length + shadow.length + blur.length + animate.length + fo…`:
   1. Returns `(...inputs: ClassValue[]) => twMerge(clsx(inputs))`.
12. Stores as `merge`: Calls `extendTailwindMerge({ extend: { theme: { text, radius, shadow, blur, animate, "font-wei…`.
13. Returns `(...inputs: ClassValue[]) => merge(clsx(inputs))`.

<details>
<summary>Details & Provenance (`cn.ts:L7-L34`, status: explained)</summary>

- Raw return type: `(...inputs: ClassValue[]) => any`
- Source span: `template/packages/ui/src/lib/cn.ts:7-34` (offsets `274..1268`, hash `bac01eceaf50`)

</details>

### `cn` (exported value)

- **Author intent (jsdoc):** Joins class names; a later Tailwind utility replaces an earlier one it conflicts with.
- **Contract (declared/inferred):** Returns `(...inputs: ClassValue[]) => any`

**Execution sequence:**
1. Stores as `cn`: Calls `cnFor(tokens)`.

<details>
<summary>Details & Provenance (`cn.ts:L37`, status: explained)</summary>

- Raw return type: `(...inputs: ClassValue[]) => any`
- Source span: `template/packages/ui/src/lib/cn.ts:37-37` (offsets `1364..1396`, hash `4234646c8c10`)

</details>

### `focusRing` (exported value)

- **Author intent (jsdoc):** The ring every control shows under keyboard focus.
- **Contract (declared/inferred):** Returns `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`

**Execution sequence:**
1. Sets `focusRing` to `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.

<details>
<summary>Details & Provenance (`cn.ts:L40`, status: explained)</summary>

- Raw return type: `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`
- Source span: `template/packages/ui/src/lib/cn.ts:40-40` (offsets `1456..1541`, hash `91be077b2121`)

</details>
