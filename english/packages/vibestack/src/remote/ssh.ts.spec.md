# ssh.ts

*Source: [packages/vibestack/src/remote/ssh.ts](../../../../../packages/vibestack/src/remote/ssh.ts) · TypeScript · rev `805e3e095734`*

## Overview

```mermaid
flowchart LR
    shellQuote["shellQuote"]
    quote["quote"]
    gitSshCommand["gitSshCommand"]
    sshOptions["sshOptions"]
    shellQuote --> quote
    gitSshCommand --> sshOptions
    gitSshCommand --> shellQuote
```

## Data Shapes & Contracts

### `SshTarget` *(Data Shape)* · [ssh.ts:8–16](../../../../../packages/vibestack/src/remote/ssh.ts#L8-L16)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **host** | text | required, read-only |
| **port** | number or none | required, read-only |
| **user** | text or none | required, read-only |
| **identityFile** | text or none | required, read-only |
| **hostKeyAlias** | text or none | required, read-only |
| **knownHostsFile** | text or none | required, read-only |

### `Box` *(Data Shape)* · [ssh.ts:18](../../../../../packages/vibestack/src/remote/ssh.ts#L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **ssh** | `SshTarget` | required, read-only |

### `BoxWant` *(Data Shape)* · [ssh.ts:20–25](../../../../../packages/vibestack/src/remote/ssh.ts#L20-L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **worktree** | `Worktree` | required, read-only |
| **memoryBytes** | number | required, read-only |
| **cpus** | number | required, read-only |
| **pinned** | text or none | required, read-only |

### `BoxStatus` *(Data Shape)* · [ssh.ts:28](../../../../../packages/vibestack/src/remote/ssh.ts#L28)

`stoppedAt`: when the provider stopped it, for a stopped sandbox it can say so of.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **state** | text | required, read-only |
| **detail** | text | required, read-only |
| **stoppedAt** | number | optional, read-only |

### `Provider` *(Data Shape)* · [ssh.ts:33–52](../../../../../packages/vibestack/src/remote/ssh.ts#L33-L52)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **acquire** | async `Box` | required |
| **existing** | async `Existing` | required |
| **recover** | async `Box` | required |
| **keepAlive** | async completion | required |
| **stayOn** | `StayOn` or none | required |
| **list** | async list of `BoxStatus` | required |
| **stop** | async completion | required |
| **destroy** | async completion | required |
| **destroyIfStopped** | async yes/no flag | optional |
| **images** | `ImageStore` or none | required, read-only |

### `ImageStore` *(Data Shape)* · [ssh.ts:55–61](../../../../../packages/vibestack/src/remote/ssh.ts#L55-L61)

Saved copies of whole boxes, by name, that the provider starts new boxes from (image.ts).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **save** | async completion | required |
| **remove** | async completion | required |
| **list** | async list of text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Existing`** | type | The box a worktree already has: reachable, stopped by its provider (`name`), or none yet. (`{ readonly kind: "box"; readonly box: Box } \| { readonly kind: "stopped"; readonly name: string } \| { readonly kind: "none" }`) | [ssh.ts:31](../../../../../packages/vibestack/src/remote/ssh.ts#L31) |

## Behavior

### `sshOptions(target)`

*Takes `target` (`SshTarget`); returns list of text.*

```mermaid
flowchart TD
    s1(["sshOptions"])
    s2["ensureDir(controlDir())"]
    s1 --> s2
    s3["Set options"]
    s2 --> s3
    s4{"target.port?"}
    s3 --> s4
    s5["Appends -p to options"]
    s4 -- "Yes" --> s5
    s6{"target.identityFile?"}
    s4 --> s6
    s7["Appends -i to options"]
    s6 -- "Yes" --> s7
    s8{"target.hostKeyAlias?"}
    s6 --> s8
    s9["Appends -o to options"]
    s8 -- "Yes" --> s9
    s10{"target.knownHostsFile?"}
    s8 --> s10
    s11["Appends -o to options"]
    s10 -- "Yes" --> s11
    s12(["Return options"])
    s10 --> s12
```

- Calls `ensureDir(controlDir())`.
- Sets the options to `[ "-o", "ControlMaster=auto", "-o", `ControlPath=${path.join(controlDir(), "%C")}`,…`.
- If `target.port`, appends "-p" to the options.
- If `target.identityFile`, appends "-i" to the options.
- If `target.hostKeyAlias`, appends "-o" to the options.
- If `target.knownHostsFile`, appends "-o" to the options.
- Returns the options.

*Source: [ssh.ts:63–83](../../../../../packages/vibestack/src/remote/ssh.ts#L63-L83)*

### `destination(target)`

*Takes `target` (`SshTarget`); returns text.*

Returns `target.user ? `${target.user}@${target.host}` : target.host`.

*Source: [ssh.ts:85](../../../../../packages/vibestack/src/remote/ssh.ts#L85)*

### `quote(arg)`

*Takes `arg` (text); returns text.*

Returns `/^[A-Za-z0-9_@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'``.

*Source: [ssh.ts:87](../../../../../packages/vibestack/src/remote/ssh.ts#L87)*

### `shellQuote(args)`

*Takes `args` (list of text); returns text.*

Joins `args.map(quote)` with " ".

*Source: [ssh.ts:88](../../../../../packages/vibestack/src/remote/ssh.ts#L88)*

### `gitSshCommand(target)`

For GIT_SSH_COMMAND: git appends the destination and the remote command.

*Takes `target` (`SshTarget`); returns text.*

Delegates to `shellQuote(["ssh", ...sshOptions(target)])`.

*Source: [ssh.ts:91](../../../../../packages/vibestack/src/remote/ssh.ts#L91)*

### `repoUrl(target, repoKey)`

*Takes `target` (`SshTarget`) and `repoKey` (text); returns text.*

Sets the host to ``[${target.host}]`` when `target.host.includes(":")`, otherwise the target's host, then returns ``ssh://${target.user ? `${target.user}@` : ""}${host}${target.port ? `:${target.port}` : …`.

*Source: [ssh.ts:93–96](../../../../../packages/vibestack/src/remote/ssh.ts#L93-L96)*

### `sshRun(target, command, options?)`

Runs one command on the box over the shared connection.

*Takes `target` (`SshTarget`), `command` (text), and optional `options` (`{ input?: string | Buffer; timeoutMs?: number }`); asynchronously returns `{ code: number; stdout: Buffer; stderr: string; }`.*

Returns `new Promise((resolve) => { const child = spawn("ssh", [...sshOptions(target), destination…`.

*Source: [ssh.ts:99–128](../../../../../packages/vibestack/src/remote/ssh.ts#L99-L128)*

### `sshControl(target, operation, extra?)`

ssh -O control commands (forward, cancel, check, exit) on the master connection.

*Takes `target` (`SshTarget`), `operation` (text), and optional `extra` (list of text); asynchronously returns yes/no flag.*

Returns `new Promise((resolve) => { execFile("ssh", [...sshOptions(target), "-O", operation, ...ex…`.

*Source: [ssh.ts:131–135](../../../../../packages/vibestack/src/remote/ssh.ts#L131-L135)*
