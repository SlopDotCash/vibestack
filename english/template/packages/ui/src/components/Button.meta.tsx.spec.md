# Button.meta.tsx

*Source: [template/packages/ui/src/components/Button.meta.tsx](../../../../../../template/packages/ui/src/components/Button.meta.tsx) · TypeScript · rev `9ebbac8a4ad6`*

## Overview

```mermaid
flowchart LR
    disabledLink["disabledLink"]
    link["link"]
    loadingLink["loadingLink"]
    disabledLink --> link
    loadingLink --> link
```

## Behavior

### `link()`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `fn()`, then returns an object containing `asChild`, `onClick`, and `onClick`.

*Source: [Button.meta.tsx:5–8](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L5-L8)*

### `disabledLink`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `link()`.

*Source: [Button.meta.tsx:9](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L9)*

### `loadingLink`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `link()`.

*Source: [Button.meta.tsx:10](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L10)*

### `refusesChild(anchor, onClick)`

*Takes `anchor` (`HTMLElement`) and `onClick` (`ReturnType<typeof fn>`).*

Awaits `userEvent.click(anchor, { pointerEventsCheck: 0 })`, calls `anchor.focus()`, awaits `userEvent.keyboard("{Enter} ")`, and awaits `expect(onClick).not.toHaveBeenCalled()`.

*Source: [Button.meta.tsx:12–17](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L12-L17)*

### `meta`

| Key | Value |
| :--- | :--- |
| `examples` | { // `asChild` needs an element to become, which no type can supply… |
| `play` | { AsChild: async ({ args, canvasElement }: { args: ButtonProps; can… |

*Source: [Button.meta.tsx:19–49](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L19-L49)*
