# cn.ts

*Source: [template/packages/ui/src/lib/cn.ts](../../../../../../template/packages/ui/src/lib/cn.ts) · TypeScript · rev `392ee4a31103`*

## Behavior

### `cnFor(groups)`

*Takes `groups` (map from text to any value); returns function returning any value.*

- Helper **`names(group)`** — Lists the keys of `groups[group] ?? {}`.
- Calls `names("text")`.
- Calls `names("rounded")`.
- Filters `names("shadow")` to items where the default shadows (`DEFAULT_SHADOWS`) does not contain the name.
- Calls `names("blur")`.
- Calls `names("animate")`.
- Calls `names("weight")`.
- Calls `names("leading")`.
- Calls `names("tracking")`.
- Calls `names("z")`.
- Returns `(...inputs: ClassValue[]) => twMerge(clsx(inputs))` if `text.length + radius.length + shadow.length + blur.length + animate.length + fontWeight.length + leading.length + tracking.length + z.lengt…`.
- Calls `extendTailwindMerge({ extend: { theme: { text, radius, shadow, blur, animate, "font-wei…`.
- Returns `(...inputs: ClassValue[]) => merge(clsx(inputs))`.

*Source: [cn.ts:7–34](../../../../../../template/packages/ui/src/lib/cn.ts#L7-L34)*

### `cn`

Joins class names; a later Tailwind utility replaces an earlier one it conflicts with.

*Returns function returning any value.*

Calls `cnFor(tokens)`.

*Source: [cn.ts:37](../../../../../../template/packages/ui/src/lib/cn.ts#L37)*

### `focusRing`

The ring every control shows under keyboard focus.

*Returns `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.*

Sets the focus ring to "outline-none focus-visible:ring-2 focus-visible:ring-ring".

*Source: [cn.ts:40](../../../../../../template/packages/ui/src/lib/cn.ts#L40)*
