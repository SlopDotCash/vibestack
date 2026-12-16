# bos-init-stub.mjs

*Source: [packages/create-vibestack/test/fixtures/bos-init-stub.mjs](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs) · TypeScript · rev `2b7f813c2c85`*

## Behavior

### `fixture`

Calls `JSON.parse(fs.readFileSync(new URL("everything-dev-shell.json", import.meta.url), "utf8…` (as `fixture`).

*Source: [bos-init-stub.mjs:17](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L17)*

### `args`

Calls `process.argv.slice(2)` (as `args`).

*Source: [bos-init-stub.mjs:18](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L18)*

### `(IfStatement)()`

Reads `if (process.env.BOS_STUB_LOG) fs.appendFileSync(process.env.BOS_STUB_LOG, `${JSON.stringify(args)}\…`.

*Source: [bos-init-stub.mjs:19](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L19)*

### `(IfStatement)()`

Reads `if (process.env.BOS_NO_BANNER !== "1") { process.stderr.write("bos stub: BOS_NO_BANNER is not 1\n")…`.

*Source: [bos-init-stub.mjs:20–23](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L20-L23)*

### `expected`

Calls `fixture.args.map((arg) => (arg === "my-counter" ? domain : arg))` (as `expected`).

*Source: [bos-init-stub.mjs:25](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L25)*

### `(IfStatement)()`

Reads `if (JSON.stringify(args) !== JSON.stringify(expected)) { process.stderr.write(`bos stub: unexpected…`.

*Source: [bos-init-stub.mjs:26–29](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L26-L29)*

### `(IfStatement)()`

Reads `if (mode === "fail") { process.stdout.write("Resolving template from FastKV…\n"); process.stderr.wr…`.

*Source: [bos-init-stub.mjs:32–36](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L32-L36)*

### `(IfStatement)()`

Reads `if (mode === "empty") process.exit(0);`.

*Source: [bos-init-stub.mjs:37](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L37)*

### `(IfStatement)()`

Reads `if (mode === "leave") { const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]…`.

*Source: [bos-init-stub.mjs:38–43](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L38-L43)*

### `(IfStatement)()`

Reads `if (mode === "orphan") { const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"…`.

*Source: [bos-init-stub.mjs:44–47](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L44-L47)*

### `(IfStatement)()`

Reads `if (mode === "hang" || mode === "orphan") setInterval(() => {}, 1000); else { const shell = path.jo…`.

*Source: [bos-init-stub.mjs:48–63](../../../../../packages/create-vibestack/test/fixtures/bos-init-stub.mjs#L48-L63)*
