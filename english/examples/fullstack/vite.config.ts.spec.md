# vite.config.ts

*Source: [examples/fullstack/vite.config.ts](../../../examples/fullstack/vite.config.ts) · TypeScript · rev `60bfe51a5464`*

## Behavior

### `declaredApi`

*Returns `{ [k: string]: any; }`.*

Calls `Object.fromEntries(instances.Endpoint.map(({ path }) => [`^${RegExp.escape(path)}(?:\\?…` (as `declaredApi`).

*Source: [vite.config.ts:9](../../../examples/fullstack/vite.config.ts#L9)*
