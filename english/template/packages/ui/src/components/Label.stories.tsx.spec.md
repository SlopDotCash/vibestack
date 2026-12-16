# Label.stories.tsx

*Source: [template/packages/ui/src/components/Label.stories.tsx](../../../../../../template/packages/ui/src/components/Label.stories.tsx) · TypeScript · rev `dae1a9181e45`*

## Behavior

### `checked`

Calls `fn()`.

*Source: [Label.stories.tsx:8](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L8)*

### `Default`

A label names the control it wraps, which no value of `children` derived from its type shows.

| Key | Value |
| :--- | :--- |
| `args` | { children: <><Checkbox onCheckedChange={checked} />Gift wrap</> } |
| `play` | async ({ canvasElement }: { canvasElement: HTMLElement }) => { chec… |

*Source: [Label.stories.tsx:11–24](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L11-L24)*

### `WithInput`

| Key | Value |
| :--- | :--- |
| `args` | { htmlFor: "quantity", children: <>Quantity<Input id="quantity" /><… |
| `play` | async ({ canvasElement }: { canvasElement: HTMLElement }) => { cons… |

*Source: [Label.stories.tsx:26–34](../../../../../../template/packages/ui/src/components/Label.stories.tsx#L26-L34)*
