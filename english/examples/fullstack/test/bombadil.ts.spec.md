# bombadil.ts

*Source: [examples/fullstack/test/bombadil.ts](../../../../examples/fullstack/test/bombadil.ts) · TypeScript · rev `5e5a2a5c1053`*

## Overview

```mermaid
flowchart LR
    journeyMatchesTheModel["journeyMatchesTheModel"]
    journeyBound["journeyBound"]
    blankTitleCannotBeAdded["blankTitleCannotBeAdded"]
    blankTitleRefused["blankTitleRefused"]
    journeyMatchesTheModel --> journeyBound
    blankTitleCannotBeAdded --> blankTitleRefused
```

## Behavior

### `journeyBound`

spec/client.md, "Story: Edit the list in the browser"

Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …`.

*Source: [bombadil.ts:7–12](../../../../examples/fullstack/test/bombadil.ts#L7-L12)*

### `journeyMatchesTheModel`

Calls `always(() => journeyBound.current)`.

*Source: [bombadil.ts:14](../../../../examples/fullstack/test/bombadil.ts#L14)*

### `blankTitleRefused`

Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …`.

*Source: [bombadil.ts:16–23](../../../../examples/fullstack/test/bombadil.ts#L16-L23)*

### `blankTitleCannotBeAdded`

Calls `always(() => blankTitleRefused.current)`.

*Source: [bombadil.ts:25](../../../../examples/fullstack/test/bombadil.ts#L25)*
