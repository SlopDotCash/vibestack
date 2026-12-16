# Button.meta.tsx

*Source: [template/packages/ui/src/components/Button.meta.tsx](../../../../../../template/packages/ui/src/components/Button.meta.tsx) · TypeScript · rev `9ebbac8a4ad6`*

## Behavior

### `link()`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `fn()` (as `onClick`), then returns `{ asChild: true, onClick, children: <a href="#orders" onClick={onClick}>Orders</a> }`.

*Source: [Button.meta.tsx:5–8](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L5-L8)*

### `disabledLink`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `link()` (as `disabledLink`).

*Source: [Button.meta.tsx:9](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L9)*

### `loadingLink`

*Returns `{ asChild: boolean; onClick: any; children: any; }`.*

Calls `link()` (as `loadingLink`).

*Source: [Button.meta.tsx:10](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L10)*

### `refusesChild(anchor, onClick)`

*Takes `anchor` (`HTMLElement`) and `onClick` (`ReturnType<typeof fn>`).*

Awaits `userEvent.click(anchor, { pointerEventsCheck: 0 })`, calls `anchor.focus()`, awaits `userEvent.keyboard("{Enter} ")`, and awaits `expect(onClick).not.toHaveBeenCalled()`.

*Source: [Button.meta.tsx:12–17](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L12-L17)*

### `meta`

*Returns `ComponentMeta<any>`.*

Sets `meta` to `{ examples: { // `asChild` needs an element to become, which no type can supply. As…`.

*Source: [Button.meta.tsx:19–49](../../../../../../template/packages/ui/src/components/Button.meta.tsx#L19-L49)*
