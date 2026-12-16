# bos-init-stub.mjs

*Source: [packages/create-vibestack/test/fixtures/bos-init-stub.mjs](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs) · TypeScript · rev `2b7f813c2c85`*

## Overview

```mermaid
flowchart LR
    expected["expected"]
    fixture["fixture"]
    args["args"]
    expected --> fixture
    expected --> args
```

## Behavior

### `fixture`

Parses `fs.readFileSync(new URL("everything-dev-shell.json", import…` as JSON.

*Source: [bos-init-stub.mjs:17](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L17)*

### `args`

Calls `process.argv.slice(2)`.

*Source: [bos-init-stub.mjs:18](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L18)*

### `(module top-level)`

If `process.env.BOS_STUB_LOG`, calls `fs.appendFileSync(process.env.BOS_STUB_LOG, `${JSON.stringify(args)}\n`)`.

*Source: [bos-init-stub.mjs:19](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L19)*

### `(module top-level)`

- When the process's environment bos no banner is not "1":
  - Calls `process.stderr.write("bos stub: BOS_NO_BANNER is not 1\n")`.
  - Calls `process.exit(2)`.

*Source: [bos-init-stub.mjs:20–23](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L20-L23)*

### `expected`

Transforms each item of the fixture's arguments.

*Source: [bos-init-stub.mjs:25](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L25)*

### `(module top-level)`

- When `JSON.stringify(args)` is not `JSON.stringify(expected)`:
  - Calls `process.stderr.write(`bos stub: unexpected arguments ${JSON.stringify(args)}\n`)`.
  - Calls `process.exit(2)`.

*Source: [bos-init-stub.mjs:26–29](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L26-L29)*

### `(module top-level)`

- When the mode is "fail":
  - Calls `process.stdout.write("Resolving template from FastKV…\n")`.
  - Calls `process.stderr.write("TypeError: fetch failed\n cause: Error: getaddrinfo ENOTFOUND api…`.
  - Calls `process.exit(1)`.

*Source: [bos-init-stub.mjs:32–36](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L32-L36)*

### `(module top-level)`

If the mode is "empty", calls `process.exit(0)`.

*Source: [bos-init-stub.mjs:37](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L37)*

### `(module top-level)`

- When the mode is "leave":
  - Calls `spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "inherit" })`.
  - Calls `fs.appendFileSync(process.env.BOS_STUB_PIDS ?? "/dev/null", `${child.pid}\n`)`.
  - Calls `child.unref()`.
  - Calls `process.exit(0)`.

*Source: [bos-init-stub.mjs:38–43](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L38-L43)*

### `(module top-level)`

- When the mode is "orphan":
  - Calls `spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" })`.
  - Calls `fs.appendFileSync(process.env.BOS_STUB_PIDS ?? "/dev/null", `${child.pid}\n`)`.

*Source: [bos-init-stub.mjs:44–47](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L44-L47)*

### `(module top-level)`

- When the mode is "hang" or the mode is "orphan":
  - Calls `setInterval(() => {}, 1000)`.
- Otherwise:
  - Builds a temporary path alongside the destination.
  - Sets the files to `{ ...fixture.files }`.
  - Walks through each entry (`rel` and `content`) in `Object.entries(files)`:
    - Updates `files[rel] = rel === "bos.app.ts" || rel === "package.json" ? content.re…`.
  - If the mode is "release", updates `files["bos.app.ts"] = files["bos.app.ts"].replace('release: "2.0.0-rc.48"', 'rele…`.
  - If the mode is "drift", updates `files["api/src/index.ts"] = files["api/src/index.ts"].replace("return DatabaseLive(conf…`.
  - If the mode is "ships", updates `files["vibestack.json"] = "{}\n"`.
  - Walks through each entry (`rel` and `content`) in `Object.entries(files)`:
    - Creates directory `path.dirname(path.join(shell, rel))`.
    - Writes file `path.join(shell, rel)`.
  - Calls `process.stdout.write(" Next steps:\n pnpm install\n")`.

*Source: [bos-init-stub.mjs:48–63](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L48-L63)*
