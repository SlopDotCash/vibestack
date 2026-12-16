# cn.ts

*Source: [template/packages/ui/src/lib/cn.ts](../../../../../../template/packages/ui/src/lib/cn.ts) · TypeScript · rev `392ee4a31103`*

## Behavior

### `cnFor(groups)`

*Takes `groups: Record<string, unknown>`; returns `(...inputs: ClassValue[]) => any`.*

- Computes `names` as `(group: string) => Object.keys(groups[group] ?? {})`.
- Calls `names("text")` (as `text`).
- Calls `names("rounded")` (as `radius`).
- Calls `names("shadow").filter((name) => !DEFAULT_SHADOWS.has(name))` (as `shadow`).
- Calls `names("blur")` (as `blur`).
- Calls `names("animate")` (as `animate`).
- Calls `names("weight")` (as `fontWeight`).
- Calls `names("leading")` (as `leading`).
- Calls `names("tracking")` (as `tracking`).
- Calls `names("z")` (as `z`).
- Returns `(...inputs: ClassValue[]) => twMerge(clsx(inputs))` if `text.length + radius.length + shadow.length + blur.length + animate.length + fontWeight.length + leading.length + tracking.length + z.lengt…`.
- Calls `extendTailwindMerge({ extend: { theme: { text, radius, shadow, blur, animate, "font-wei…` (as `merge`).
- Returns `(...inputs: ClassValue[]) => merge(clsx(inputs))`.

*Source: [cn.ts:7–34](../../../../../../template/packages/ui/src/lib/cn.ts#L7-L34)*

### `cn`

Joins class names; a later Tailwind utility replaces an earlier one it conflicts with.

*Returns `(...inputs: ClassValue[]) => any`.*

Calls `cnFor(tokens)` (as `cn`).

*Source: [cn.ts:37](../../../../../../template/packages/ui/src/lib/cn.ts#L37)*

### `focusRing`

The ring every control shows under keyboard focus.

*Returns `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.*

Computes `focusRing` as `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.

*Source: [cn.ts:40](../../../../../../template/packages/ui/src/lib/cn.ts#L40)*
