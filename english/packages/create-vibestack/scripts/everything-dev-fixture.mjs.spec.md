# everything-dev-fixture.mjs

*Source: [packages/create-vibestack/scripts/everything-dev-fixture.mjs](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs) · TypeScript · rev `2fde03b04d37`*

## Behavior

### `here`

Gets the parent directory of `fileURLToPath(import.meta.url)`.

*Source: [everything-dev-fixture.mjs:10](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L10)*

### `(module top-level)`

Reads `delete process.env[BOS_ENV]`.

*Source: [everything-dev-fixture.mjs:24](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L24)*

### `(module top-level)`

- Runs with guaranteed cleanup:
  - Walks through each direction in the recorded (`RECORDED`):
    - Builds a temporary path alongside the destination.
    - Throws an error (`${shell} has no ${rel}`) if `!fs.existsSync(file)`.
    - Updates `files[rel] = fs.readFileSync(file, "utf8")`.
  Always afterwards: calls `stage?.dispose()`.

*Source: [everything-dev-fixture.mjs:28–36](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L28-L36)*

### `out`

Builds a temporary path alongside the destination.

*Source: [everything-dev-fixture.mjs:37](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L37)*

### `(module top-level)`

Creates directory `path.dirname(out)`.

*Source: [everything-dev-fixture.mjs:38](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L38)*

### `(module top-level)`

Writes file `out`.

*Source: [everything-dev-fixture.mjs:39](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L39)*

### `(module top-level)`

Calls `process.stdout.write(`Recorded ${Object.keys(files).length} files in ${path.relative(pr…`.

*Source: [everything-dev-fixture.mjs:40](../../../../packages/create-vibestack/scripts/everything-dev-fixture.mjs#L40)*
