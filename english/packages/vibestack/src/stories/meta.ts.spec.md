# meta.ts

What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect.

*Source: [packages/vibestack/src/stories/meta.ts](../../../../../packages/vibestack/src/stories/meta.ts) · TypeScript · rev `953fc8133f23`*

## Types & Contracts

- **`ComponentMeta`** *(interface)* — What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect. (`args?: Partial<Props>`, `examples?: Record<string, Partial<Props>>`, `states?: Record<string, Props>`, `bounds?: { [K in keyof Props]?: readonly [min: number, max: number] }`, `schema?: unknown`, `decorator?: (story: () => any) => unknown`, `play?: Record<string, (context: any) => unknown>`) · [meta.ts:5–20](../../../../../packages/vibestack/src/stories/meta.ts#L5-L20)
