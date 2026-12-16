# agent.ts

*Source: [packages/vibestack/src/remote/agent.ts](../../../../../packages/vibestack/src/remote/agent.ts) · TypeScript · rev `de0430b32f74`*

## Behavior

### `AGENT_ENTRY`

box.ts from source, box.js from the published dist.

*Returns "box.ts" or "box.js".*

Sets the agent entry (`AGENT_ENTRY`) to "box.ts" when `fs.existsSync(path.join(HERE, "box.ts"))`, otherwise "box.js".

*Source: [agent.ts:10](../../../../../packages/vibestack/src/remote/agent.ts#L10)*

### `agentFiles()`

Absolute paths of the agent's files: this directory's modules and bootstrap.sh, without tests or declarations.

*Returns list of text.*

Transforms each item of `fs.readdirSync(HERE)
    .filter((name) => /\.(?:ts|js|sh)$/.test(name) && !name.endsWith(".d.ts") && name !== "shim.sh")
    .sort()`.

*Source: [agent.ts:13–18](../../../../../packages/vibestack/src/remote/agent.ts#L13-L18)*

### `agentDigest(files)`

*Takes `files` (list of text); returns text.*

- Calls `createHash("sha256")`.
- Walks through each file in the files:
  - Calls `hash.update(path.basename(file)).update("\0").update(fs.readFileSync(file)).update("\0")`.
- Delegates to `hash.digest("hex").slice(0, 16)`.

*Source: [agent.ts:20–24](../../../../../packages/vibestack/src/remote/agent.ts#L20-L24)*

### `bootstrapDigest(files)`

*Takes `files` (list of text); returns text.*

Finds the entry in the files where `path.basename(file)` is "bootstrap.sh", then returns `bootstrap ? createHash("sha256").update(fs.readFileSync(bootstrap)).digest("hex").slice(0…`.

*Source: [agent.ts:26–29](../../../../../packages/vibestack/src/remote/agent.ts#L26-L29)*
