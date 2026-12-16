# bombadil.ts

*Source: [examples/fullstack/test/bombadil.ts](../../../../examples/fullstack/test/bombadil.ts) · TypeScript · rev `5e5a2a5c1053`*

## Behavior

### `journeyBound`

spec/client.md, "Story: Edit the list in the browser"

Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …` (as `journeyBound`).

*Source: [bombadil.ts:7–12](../../../../examples/fullstack/test/bombadil.ts#L7-L12)*

### `journeyMatchesTheModel`

Calls `always(() => journeyBound.current)` (as `journeyMatchesTheModel`).

*Source: [bombadil.ts:14](../../../../examples/fullstack/test/bombadil.ts#L14)*

### `blankTitleRefused`

Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …` (as `blankTitleRefused`).

*Source: [bombadil.ts:16–23](../../../../examples/fullstack/test/bombadil.ts#L16-L23)*

### `blankTitleCannotBeAdded`

Calls `always(() => blankTitleRefused.current)` (as `blankTitleCannotBeAdded`).

*Source: [bombadil.ts:25](../../../../examples/fullstack/test/bombadil.ts#L25)*
