# Label.stories.tsx

*Source: [template/packages/ui/src/components/Label.stories.tsx](../../../../../../template/packages/ui/src/components/Label.stories.tsx) · TypeScript · rev `dae1a9181e45`*

## Behavior

### `checked`

Calls `fn()` (as `checked`).

*Source: [Label.stories.tsx:8](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L8)*

### `Default`

A label names the control it wraps, which no value of `children` derived from its type shows.

*Returns `{ args: { children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`.*

Computes `Default` as `{ args: { children: <><Checkbox onCheckedChange={checked} />Gift wrap</> }, play: a…`.

*Source: [Label.stories.tsx:11–24](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L11-L24)*

### `WithInput`

*Returns `{ args: { htmlFor: string; children: any; }; play: ({ canvasElement }: { canvasElement: HTMLElement; }) => Promise<void>; }`.*

Computes `WithInput` as `{ args: { htmlFor: "quantity", children: <>Quantity<Input id="quantity" /></> }, pl…`.

*Source: [Label.stories.tsx:26–34](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L26-L34)*
