# spec.js

*Source: [packages/vibestack/bin/spec.js](../../../../packages/vibestack/bin/spec.js) · TypeScript · rev `7e7122f65dcb`*

## Behavior

### `compiled`

Calls `module.enableCompileCache?.()` (as `compiled`).

*Source: [spec.js:7](../../../../packages/vibestack/bin/spec.js#L7)*

### `(IfStatement)()`

Reads `if (compiled?.directory) process.env.NODE_COMPILE_CACHE ??= compiled.directory;`.

*Source: [spec.js:8](../../../../packages/vibestack/bin/spec.js#L8)*

### `dist`

Calls `path.resolve(import.meta.dirname, "../dist/spec.js")` (as `dist`).

*Source: [spec.js:9](../../../../packages/vibestack/bin/spec.js#L9)*

### `(module top-level)`

Awaits `import(process.env.VIBESTACK_DEV !== "1" && fs.existsSync(dist) ? "../dist/spec.js" : "…`.

*Source: [spec.js:10](../../../../packages/vibestack/bin/spec.js#L10)*
