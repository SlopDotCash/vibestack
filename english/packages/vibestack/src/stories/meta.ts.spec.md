# Module Specification: `meta.ts`

- **Source:** `packages/vibestack/src/stories/meta.ts` (TypeScript, rev `953fc8133f23`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)
- **Author intent (comment):** What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect.

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ComponentMeta` | `args?: Partial<Props>`, `examples?: Record<string, Partial<Props>>`, `states?: Record<string, Props>`, `bounds?: { [K in keyof Props]?: readonly [min: number, max: number] }`, `schema?: unknown`, `decorator?: (story: () => any) => unknown`, `play?: Record<string, (context: any) => unknown>` — *Intent: What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect.* | `meta.ts:L5-L20` |
