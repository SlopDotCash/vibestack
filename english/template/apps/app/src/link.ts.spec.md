# link.ts

The address, relative to the page, of a link that greets `name`.

*Source: [template/apps/app/src/link.ts](../../../../../template/apps/app/src/link.ts) · TypeScript · rev `ba9eb68a50e1`*

## Behavior

### `linkTo(name)`

The address, relative to the page, of a link that greets `name`.

*Takes `name` (`string`); returns `string`.*

Returns ``?${new URLSearchParams({ name })}``.

*Source: [link.ts:5](../../../../../template/apps/app/src/link.ts#L5)*

### `nameIn(search)`

The name a link carries, or "" where it carries none.

*Takes `search` (`string`); returns `string`.*

Returns `new URLSearchParams(search).get("name") ?? ""`.

*Source: [link.ts:8](../../../../../template/apps/app/src/link.ts#L8)*
