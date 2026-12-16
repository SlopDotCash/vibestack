# cn.ts

*Source: [examples/fullstack/src/web/lib/cn.ts](../../../../../../examples/fullstack/src/web/lib/cn.ts) · TypeScript · rev `e4f514c3ffc4`*

## Behavior

### `cn(inputs)`

Joins class names; a later Tailwind utility replaces an earlier one it conflicts with.

*Takes `inputs: ClassValue[]`.*

Returns the result of `twMerge(clsx(inputs))`.

*Source: [cn.ts:5](../../../../../../examples/fullstack/src/web/lib/cn.ts#L5)*

### `focusRing`

The ring every control shows under keyboard focus.

*Returns `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.*

Computes `focusRing` as `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.

*Source: [cn.ts:8](../../../../../../examples/fullstack/src/web/lib/cn.ts#L8)*
