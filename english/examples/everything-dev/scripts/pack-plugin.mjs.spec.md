# pack-plugin.mjs

*Source: [examples/everything-dev/scripts/pack-plugin.mjs](../../../../examples/everything-dev/scripts/pack-plugin.mjs) · TypeScript · rev `aec6fb335d0d`*

## Behavior

### `root`

Calls `path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")` (as `root`).

*Source: [pack-plugin.mjs:6](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L6)*

### `uiIndex`

Calls `path.join(root, "apps", "app", "ui", "dist", "index.html")` (as `uiIndex`).

*Source: [pack-plugin.mjs:7](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L7)*

### `(IfStatement)()`

Reads `if (!fs.existsSync(uiIndex)) { throw new Error(`Missing built UI bundle at ${uiIndex}. Run \`pnpm b…`.

*Source: [pack-plugin.mjs:8–10](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L8-L10)*

### `manifestPath`

Calls `path.join(root, "apps", "app", "bos.app.ts")` (as `manifestPath`).

*Source: [pack-plugin.mjs:12](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L12)*

### `(IfStatement)()`

Reads `if (!fs.existsSync(manifestPath)) { throw new Error(`Missing plugin manifest at ${manifestPath}.`);…`.

*Source: [pack-plugin.mjs:13–15](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L13-L15)*

### `(IfStatement)()`

Reads `if ( !manifest || typeof manifest.id !== "string" || manifest.id.length === 0 || !Array.isArray(man…`.

*Source: [pack-plugin.mjs:19–28](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L19-L28)*

### `(module top-level)`

Calls `process.stdout.write( `${JSON.stringify({ ok: true, id: manifest.id, mounts: manifest.m…`.

*Source: [pack-plugin.mjs:30–32](../../../../examples/everything-dev/scripts/pack-plugin.mjs#L30-L32)*
