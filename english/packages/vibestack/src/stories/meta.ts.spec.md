# meta.ts

What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect.

*Source: [packages/vibestack/src/stories/meta.ts](../../../../../packages/vibestack/src/stories/meta.ts) · TypeScript · rev `953fc8133f23`*

## Data Shapes & Contracts

### `ComponentMeta` *(Data Shape)* · [meta.ts:5–20](../../../../../packages/vibestack/src/stories/meta.ts#L5-L20)

What a component says about itself beyond its types, in `<Component>.meta.ts(x)` beside it, as `export const meta: ComponentMeta<Props>`. The story generator, tests, docs and the editor read the same object, so it names nothing from Storybook, React or Effect.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **args** | `Partial<Props>` | optional |
| **examples** | map from text to `Partial<Props>` | optional |
| **states** | map from text to `Props` | optional |
| **bounds** | `{ [K in keyof Props]?: readonly [min: number, max: number] }` | optional |
| **schema** | any value | optional |
| **decorator** | function returning `any) => unknown` | optional |
| **play** | map from text to function returning any value | optional |
