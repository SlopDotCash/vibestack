# spec.js

*Source: [packages/vibestack/bin/spec.js](../../../../packages/vibestack/bin/spec.js) · TypeScript · rev `7e7122f65dcb`*

## Behavior

### `compiled`

Calls `module.enableCompileCache?.()`.

*Source: [spec.js:7](../../../../packages/vibestack/bin/spec.js#L7)*

### `(module top-level)`

If `compiled?.directory`, updates `process.env.NODE_COMPILE_CACHE ??= compiled.directory`.

*Source: [spec.js:8](../../../../packages/vibestack/bin/spec.js#L8)*

### `dist`

Resolves path from `import.meta.dirname` / `"../dist/spec.js"`.

*Source: [spec.js:9](../../../../packages/vibestack/bin/spec.js#L9)*

### `(module top-level)`

Awaits `import(process.env.VIBESTACK_DEV !== "1" && fs.existsSync(dist) ? "../dist/spec.js" : "…`.

*Source: [spec.js:10](../../../../packages/vibestack/bin/spec.js#L10)*
