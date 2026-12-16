# bombadil.ts

*Source: [template/apps/app/test/bombadil.ts](../../../../../template/apps/app/test/bombadil.ts) · TypeScript · rev `bd4b6ffa3c64`*

## Behavior

### `greetings`

Calls `extract(({ window }) => (JSON.parse(window.localStorage.getItem("greeter") ?? "null") a…` (as `greetings`).

*Source: [bombadil.ts:8](../../../../../template/apps/app/test/bombadil.ts#L8)*

### `emptyNameRefused`

Calls `extract(({ document }) => { const name = document.querySelector<HTMLInputElement>('inpu…` (as `emptyNameRefused`).

*Source: [bombadil.ts:10–14](../../../../../template/apps/app/test/bombadil.ts#L10-L14)*

### `greetingsAreNeverLost`

No action loses a greeting, a reload or a step back included. A page opened from a link greets once it has loaded, so the greeting it adds can land with the next action's: how many an action adds is the spec's to prove, not the page's.

Calls `always(now(() => { const before = greetings.current; return next(() => greetings.curren…` (as `greetingsAreNeverLost`).

*Source: [bombadil.ts:20–23](../../../../../template/apps/app/test/bombadil.ts#L20-L23)*

### `emptyNameCannotBeGreeted`

Greet is never offered for an empty name.

Calls `always(() => emptyNameRefused.current)` (as `emptyNameCannotBeGreeted`).

*Source: [bombadil.ts:26](../../../../../template/apps/app/test/bombadil.ts#L26)*
