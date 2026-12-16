# pack-plugin.mjs

*Source: [examples/everything-dev/scripts/pack-plugin.mjs](../../../../examples/everything-dev/scripts/pack-plugin.mjs) · TypeScript · rev `aec6fb335d0d`*

## Overview

```mermaid
flowchart LR
    uiIndex["uiIndex"]
    root["root"]
    manifestPath["manifestPath"]
    uiIndex --> root
    manifestPath --> root
```

## Behavior

### `root`

Resolves path from `path.dirname(fileURLToPath(import.meta.…` / `".."`.

*Source: [pack-plugin.mjs:6](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L6)*

### `uiIndex`

Builds a temporary path alongside the destination.

*Source: [pack-plugin.mjs:7](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L7)*

### `(module top-level)`

Throws an error if `!fs.existsSync(uiIndex)`.

*Source: [pack-plugin.mjs:8–10](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L8-L10)*

### `manifestPath`

Builds a temporary path alongside the destination.

*Source: [pack-plugin.mjs:12](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L12)*

### `(module top-level)`

Throws an error (`Missing plugin manifest at ${manifestPath}.`) if `!fs.existsSync(manifestPath)`.

*Source: [pack-plugin.mjs:13–15](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L13-L15)*

### `(module top-level)`

Throws an error if the manifest is missing or the manifest's ID is not a string or the manifest's ID is empty or the manifest's mounts is not an array or the manifest's mounts length is `0…`.

*Source: [pack-plugin.mjs:19–28](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L19-L28)*

### `(module top-level)`

Calls `process.stdout.write( `${JSON.stringify({ ok: true, id: manifest.id, mounts: manifest.m…`.

*Source: [pack-plugin.mjs:30–32](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L30-L32)*
