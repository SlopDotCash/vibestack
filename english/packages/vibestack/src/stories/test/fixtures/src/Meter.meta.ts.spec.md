# Meter.meta.ts

*Source: [packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts) · TypeScript · rev `bbfdd9886f6b`*

## Behavior

### `meta`

| Key | Value |
| :--- | :--- |
| `args` | { unit: "mb" } |
| `examples` | { "Half full": { value: 50 } } |
| `states` | { Failed: { value: 0, unit: "kb", error: "No disk" } } |
| `bounds` | { value: [0, full] } |
| `schema` | Schema.Struct({ value: Schema.Int }) |
| `decorator` | (story) => story() |
| `play` | { "Half full": () => undefined, Loading: () => undefined } |

*Source: [Meter.meta.ts:7–15](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Meter.meta.ts#L7-L15)*
