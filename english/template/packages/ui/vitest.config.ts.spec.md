# Module Specification: `vitest.config.ts`

- **Source:** `template/packages/ui/vitest.config.ts` (TypeScript, rev `0f5008ee3b64`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `base` (value)

- **Author intent (jsdoc):** The generated stories: mounted in happy-dom, and played with axe in Chromium. Behaviour is each story's `play`, in its `.meta.tsx`.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `base`: Calls `project({ root: import.meta.dirname, plugins: [tailwindcss()] })`.

<details>
<summary>Details & Provenance (`vitest.config.ts:L6`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/vitest.config.ts:6-6` (offsets `283..361`, hash `baa48e3f96e9`)

</details>
