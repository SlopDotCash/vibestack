# Module Specification: `ssh.ts`

- **Source:** `packages/vibestack/src/remote/ssh.ts` (TypeScript, rev `805e3e095734`)
- **Coverage:** 15 explained · 0 partial · 0 opaque (15 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `SshTarget` | readonly `host: string`, readonly `port: number \| null`, readonly `user: string \| null`, readonly `identityFile: string \| null`, readonly `hostKeyAlias: string \| null`, readonly `knownHostsFile: string \| null` | `ssh.ts:L8-L16` |
| export interface | `Box` | readonly `name: string`, readonly `ssh: SshTarget` | `ssh.ts:L18` |
| export interface | `BoxWant` | readonly `worktree: Worktree`, readonly `memoryBytes: number`, readonly `cpus: number`, readonly `pinned: string \| null` | `ssh.ts:L20-L25` |
| export interface | `BoxStatus` | readonly `name: string`, readonly `state: string`, readonly `detail: string`, readonly `stoppedAt?: number` — *Intent: `stoppedAt`: when the provider stopped it, for a stopped sandbox it can say so of.* | `ssh.ts:L28` |
| export type | `Existing` | { readonly kind: "box"; readonly box: Box } \| { readonly kind: "stopped"; readonly name: string } \| { readonly kind: "n… — *Intent: The box a worktree already has: reachable, stopped by its provider (`name`), or none yet.* | `ssh.ts:L31` |
| export interface | `Provider` | readonly `name: string`, `acquire: Promise<Box>`, `existing: Promise<Existing>`, `recover: Promise<Box>`, `keepAlive: Promise<void>`, `stayOn: StayOn \| null`, `list: Promise<BoxStatus[]>`, `stop: Promise<void>`, `destroy: Promise<void>`, `destroyIfStopped?: Promise<boolean>`, readonly `images: ImageStore \| null` | `ssh.ts:L33-L52` |
| export interface | `ImageStore` | `save: Promise<void>`, `remove: Promise<void>`, `list: Promise<string[]>` — *Intent: Saved copies of whole boxes, by name, that the provider starts new boxes from (image.ts).* | `ssh.ts:L55-L61` |

## Behaviors

### `sshOptions` (exported function)

- **Inputs:** `target: SshTarget`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Calls `ensureDir(controlDir())`.
2. Sets `options` to `[ "-o", "ControlMaster=auto", "-o", `ControlPath=${path.join(controlDir(), "%C")}`,…`.
3. **If** `target.port`:
   1. Calls `options.push("-p", String(target.port))`.
4. **If** `target.identityFile`:
   1. Calls `options.push("-i", target.identityFile, "-o", "IdentitiesOnly=yes")`.
5. **If** `target.hostKeyAlias`:
   1. Calls `options.push("-o", `HostKeyAlias=${target.hostKeyAlias}`)`.
6. **If** `target.knownHostsFile`:
   1. Calls `options.push("-o", `UserKnownHostsFile=${target.knownHostsFile}`)`.
7. Returns `options`.

<details>
<summary>Details & Provenance (`ssh.ts:L63-L83`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/ssh.ts:63-83` (offsets `2853..3792`, hash `361085171302`)

</details>

### `destination` (exported function)

- **Inputs:** `target: SshTarget`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `target.user ? `${target.user}@${target.host}` : target.host`.

<details>
<summary>Details & Provenance (`ssh.ts:L85`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/ssh.ts:85-85` (offsets `3794..3906`, hash `8712009ca0c2`)

</details>

### `quote` (function)

- **Inputs:** `arg: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^[A-Za-z0-9_@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'``.

<details>
<summary>Details & Provenance (`ssh.ts:L87`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/ssh.ts:87-87` (offsets `3908..4022`, hash `1b8356c4889b`)

</details>

### `shellQuote` (exported function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `args.map(quote).join(" ")`.

<details>
<summary>Details & Provenance (`ssh.ts:L88`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/ssh.ts:88-88` (offsets `4023..4104`, hash `1b2d0c0be8ad`)

</details>

### `gitSshCommand` (exported function)

- **Author intent (jsdoc):** For GIT_SSH_COMMAND: git appends the destination and the remote command.
- **Inputs:** `target: SshTarget`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `shellQuote(["ssh", ...sshOptions(target)])`.

<details>
<summary>Details & Provenance (`ssh.ts:L91`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/ssh.ts:91-91` (offsets `4186..4281`, hash `4623945f2e46`)

</details>

### `repoUrl` (exported function)

- **Inputs:** `target: SshTarget`, `repoKey: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `host` to `target.host.includes(":") ? `[${target.host}]` : target.host`.
2. Returns ``ssh://${target.user ? `${target.user}@` : ""}${host}${target.port ? `:${target.port}` : …`.

<details>
<summary>Details & Provenance (`ssh.ts:L93-L96`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/ssh.ts:93-96` (offsets `4283..4569`, hash `d2e72dbce3c2`)

</details>

### `sshRun` (exported function)

- **Author intent (jsdoc):** Runs one command on the box over the shared connection.
- **Inputs:** `target: SshTarget`, `command: string`, `options: { input?: string | Buffer; timeoutMs?: number }`
- **Contract (declared/inferred):** Returns `Promise<{ code: number; stdout: Buffer; stderr: string; }>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const child = spawn("ssh", [...sshOptions(target), destination…`.

<details>
<summary>Details & Provenance (`ssh.ts:L99-L128`, status: explained)</summary>

- Raw return type: `Promise<{ code: number; stdout: Buffer; stderr: string; }>`
- Source span: `packages/vibestack/src/remote/ssh.ts:99-128` (offsets `4634..6183`, hash `38777ae5d313`)

</details>

### `sshControl` (exported function)

- **Author intent (jsdoc):** ssh -O control commands (forward, cancel, check, exit) on the master connection.
- **Inputs:** `target: SshTarget`, `operation: string`, `extra: string[]`
- **Contract (declared/inferred):** Returns `Promise<boolean>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { execFile("ssh", [...sshOptions(target), "-O", operation, ...ex…`.

<details>
<summary>Details & Provenance (`ssh.ts:L131-L135`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/ssh.ts:131-135` (offsets `6273..6566`, hash `5429fb636733`)

</details>
