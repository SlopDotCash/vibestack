# ssh.ts

*Source: [packages/vibestack/src/remote/ssh.ts](../../../../../packages/vibestack/src/remote/ssh.ts) · TypeScript · rev `805e3e095734`*

## Types & Contracts

- **`SshTarget`** *(interface)* — readonly `host: string`, readonly `port: number | null`, readonly `user: string | null`, readonly `identityFile: string | null`, readonly `hostKeyAlias: string | null`, readonly `knownHostsFile: string | null` · [ssh.ts:8–16](../../../../../packages/vibestack/src/remote/ssh.ts#L8-L16)
- **`Box`** *(interface)* — readonly `name: string`, readonly `ssh: SshTarget` · [ssh.ts:18](../../../../../packages/vibestack/src/remote/ssh.ts#L18)
- **`BoxWant`** *(interface)* — readonly `worktree: Worktree`, readonly `memoryBytes: number`, readonly `cpus: number`, readonly `pinned: string | null` · [ssh.ts:20–25](../../../../../packages/vibestack/src/remote/ssh.ts#L20-L25)
- **`BoxStatus`** *(interface)* — `stoppedAt`: when the provider stopped it, for a stopped sandbox it can say so of. (readonly `name: string`, readonly `state: string`, readonly `detail: string`, readonly `stoppedAt?: number`) · [ssh.ts:28](../../../../../packages/vibestack/src/remote/ssh.ts#L28)
- **`Existing`** *(type)* — The box a worktree already has: reachable, stopped by its provider (`name`), or none yet. ({ readonly kind: "box"; readonly box: Box } | { readonly kind: "stopped"; readonly name: string } | { readonly kind: "n…) · [ssh.ts:31](../../../../../packages/vibestack/src/remote/ssh.ts#L31)
- **`Provider`** *(interface)* — readonly `name: string`, `acquire: Promise<Box>`, `existing: Promise<Existing>`, `recover: Promise<Box>`, `keepAlive: Promise<void>`, `stayOn: StayOn | null`, `list: Promise<BoxStatus[]>`, `stop: Promise<void>`, `destroy: Promise<void>`, `destroyIfStopped?: Promise<boolean>`, readonly `images: ImageStore | null` · [ssh.ts:33–52](../../../../../packages/vibestack/src/remote/ssh.ts#L33-L52)
- **`ImageStore`** *(interface)* — Saved copies of whole boxes, by name, that the provider starts new boxes from (image.ts). (`save: Promise<void>`, `remove: Promise<void>`, `list: Promise<string[]>`) · [ssh.ts:55–61](../../../../../packages/vibestack/src/remote/ssh.ts#L55-L61)

## Behavior

### `sshOptions(target)`

*Takes `target: SshTarget`; returns `string[]`.*

- Calls `ensureDir(controlDir())`.
- Computes `options` as `[ "-o", "ControlMaster=auto", "-o", `ControlPath=${path.join(controlDir(), "%C")}`,…`.
- If `target.port`, calls `options.push("-p", String(target.port))`.
- If `target.identityFile`, calls `options.push("-i", target.identityFile, "-o", "IdentitiesOnly=yes")`.
- If `target.hostKeyAlias`, calls `options.push("-o", `HostKeyAlias=${target.hostKeyAlias}`)`.
- If `target.knownHostsFile`, calls `options.push("-o", `UserKnownHostsFile=${target.knownHostsFile}`)`.
- Returns `options`.

*Source: [ssh.ts:63–83](../../../../../packages/vibestack/src/remote/ssh.ts#L63-L83)*

### `destination(target)`

*Takes `target: SshTarget`; returns `string`.*

Returns `target.user ? `${target.user}@${target.host}` : target.host`.

*Source: [ssh.ts:85](../../../../../packages/vibestack/src/remote/ssh.ts#L85)*

### `quote(arg)`

*Takes `arg: string`; returns `string`.*

Returns `/^[A-Za-z0-9_@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'``.

*Source: [ssh.ts:87](../../../../../packages/vibestack/src/remote/ssh.ts#L87)*

### `shellQuote(args)`

*Takes `args: readonly string[]`; returns `string`.*

Returns the result of `args.map(quote).join(" ")`.

*Source: [ssh.ts:88](../../../../../packages/vibestack/src/remote/ssh.ts#L88)*

### `gitSshCommand(target)`

For GIT_SSH_COMMAND: git appends the destination and the remote command.

*Takes `target: SshTarget`; returns `string`.*

Returns the result of `shellQuote(["ssh", ...sshOptions(target)])`.

*Source: [ssh.ts:91](../../../../../packages/vibestack/src/remote/ssh.ts#L91)*

### `repoUrl(target, repoKey)`

*Takes `target: SshTarget`, `repoKey: string`; returns `string`.*

Computes `host` as `target.host.includes(":") ? `[${target.host}]` : target.host`, then returns ``ssh://${target.user ? `${target.user}@` : ""}${host}${target.port ? `:${target.port}` : …`.

*Source: [ssh.ts:93–96](../../../../../packages/vibestack/src/remote/ssh.ts#L93-L96)*

### `sshRun(target, command, options)`

Runs one command on the box over the shared connection.

*Takes `target: SshTarget`, `command: string`, `options: { input?: string | Buffer; timeoutMs?: number }`; returns `Promise<{ code: number; stdout: Buffer; stderr: string; }>`.*

Returns `new Promise((resolve) => { const child = spawn("ssh", [...sshOptions(target), destination…`.

*Source: [ssh.ts:99–128](../../../../../packages/vibestack/src/remote/ssh.ts#L99-L128)*

### `sshControl(target, operation, extra)`

ssh -O control commands (forward, cancel, check, exit) on the master connection.

*Takes `target: SshTarget`, `operation: string`, `extra: string[]`; returns `Promise<boolean>`.*

Returns `new Promise((resolve) => { execFile("ssh", [...sshOptions(target), "-O", operation, ...ex…`.

*Source: [ssh.ts:131–135](../../../../../packages/vibestack/src/remote/ssh.ts#L131-L135)*
