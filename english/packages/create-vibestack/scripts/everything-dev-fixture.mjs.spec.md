# everything-dev-fixture.mjs

*Source: [packages/create-vibestack/scripts/everything-dev-fixture.mjs](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs) · TypeScript · rev `2fde03b04d37`*

## Behavior

### `here`

Calls `path.dirname(fileURLToPath(import.meta.url))` (as `here`).

*Source: [everything-dev-fixture.mjs:10](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L10)*

### `(module top-level)`

Reads `delete process.env[BOS_ENV]`.

*Source: [everything-dev-fixture.mjs:24](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L24)*

### `(TryStatement)()`

Reads `try { for (const rel of RECORDED) { const file = path.join(shell, rel); if (!fs.existsSync(file)) t…`.

*Source: [everything-dev-fixture.mjs:28–36](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L28-L36)*

### `out`

Calls `path.join(here, "../test/fixtures/everything-dev-shell.json")` (as `out`).

*Source: [everything-dev-fixture.mjs:37](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L37)*

### `(module top-level)`

Calls `fs.mkdirSync(path.dirname(out), { recursive: true })`.

*Source: [everything-dev-fixture.mjs:38](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L38)*

### `(module top-level)`

Calls `fs.writeFileSync(out, `${JSON.stringify({ args: bosInitArgs("my-counter"), files }, nul…`.

*Source: [everything-dev-fixture.mjs:39](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L39)*

### `(module top-level)`

Calls `process.stdout.write(`Recorded ${Object.keys(files).length} files in ${path.relative(pr…`.

*Source: [everything-dev-fixture.mjs:40](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L40)*
