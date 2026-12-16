# vitest.config.ts

*Source: [template/packages/ui/vitest.config.ts](../../../../template/packages/ui/vitest.config.ts) · TypeScript · rev `0f5008ee3b64`*

## Behavior

### `base`

The generated stories: mounted in happy-dom, and played with axe in Chromium. Behaviour is each story's `play`, in its `.meta.tsx`.

Calls `project({ root: import.meta.dirname, plugins: [tailwindcss()] })` (as `base`).

*Source: [vitest.config.ts:6](../../../../template/packages/ui/vitest.config.ts#L6)*
