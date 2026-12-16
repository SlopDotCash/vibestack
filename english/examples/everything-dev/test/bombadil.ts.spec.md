# bombadil.ts

*Source: [examples/everything-dev/test/bombadil.ts](../../../../examples/everything-dev/test/bombadil.ts) · TypeScript · rev `27760d27bdc0`*

## Overview

```mermaid
flowchart LR
    journeyMatchesTheModel["journeyMatchesTheModel"]
    journeyBound["journeyBound"]
    counterIsNeverNegative["counterIsNeverNegative"]
    counterReading["counterReading"]
    totalUpdatesIsNeverNegative["totalUpdatesIsNeverNegative"]
    journeyMatchesTheModel --> journeyBound
    counterIsNeverNegative --> counterReading
    totalUpdatesIsNeverNegative --> counterReading
```

## Behavior

### `journeyBound`

spec/counter/index.md, "Story: Manage verified plugin counter"

Calls `extract(({ document }) => { const root = document.getElementById("root"); if (!root || …`.

*Source: [bombadil.ts:7–12](../../../../examples/everything-dev/test/bombadil.ts#L7-L12)*

### `journeyMatchesTheModel`

Calls `always(() => journeyBound.current)`.

*Source: [bombadil.ts:14](../../../../examples/everything-dev/test/bombadil.ts#L14)*

### `counterReading`

Calls `extract(({ document }) => { const valueEl = document.querySelector<HTMLElement>('output…`.

*Source: [bombadil.ts:16–26](../../../../examples/everything-dev/test/bombadil.ts#L16-L26)*

### `counterIsNeverNegative`

Calls `always( () => !counterReading.current.mounted || (Number.isInteger(counterReading.curre…`.

*Source: [bombadil.ts:28–30](../../../../examples/everything-dev/test/bombadil.ts#L28-L30)*

### `totalUpdatesIsNeverNegative`

Calls `always( () => !counterReading.current.mounted || (Number.isInteger(counterReading.curre…`.

*Source: [bombadil.ts:32–34](../../../../examples/everything-dev/test/bombadil.ts#L32-L34)*
