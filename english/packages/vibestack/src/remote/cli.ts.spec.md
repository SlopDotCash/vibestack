# cli.ts

*Source: [packages/vibestack/src/remote/cli.ts](../../../../../packages/vibestack/src/remote/cli.ts) · TypeScript · rev `b1cdd0e27033`*

## Data Shapes & Contracts

### `Install` *(Data Shape)* · [cli.ts:139](../../../../../packages/vibestack/src/remote/cli.ts#L139)

Where the installed client was copied from, recorded by setup in the install dir.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **source** | text | required, read-only |
| **checkout** | text | required, read-only |
| **version** | text | required, read-only |

## Behavior

### `dim(text)`

*Takes `text` (text); returns text.*

Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

*Source: [cli.ts:20](../../../../../packages/vibestack/src/remote/cli.ts#L20)*

### `note(text)`

*Takes `text` (text).*

Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

*Source: [cli.ts:21](../../../../../packages/vibestack/src/remote/cli.ts#L21)*

### `probePnpmInLoginShell()`

*Returns text.*

```mermaid
flowchart TD
    s1(["probePnpmInLoginShell"])
    s2["Set login shell"]
    s1 --> s2
    s3["spawnSync(loginShell, [-lc, command -v pnpm],…"]
    s2 --> s3
    s4{"the primary's status is 0 and primary.stdou…?"}
    s3 --> s4
    s5["Trims whitespace from primary.stdout"]
    s4 -- "Yes" --> s5
    s6{"the login shell is not sh?"}
    s4 --> s6
    s7["spawnSync(sh, [-lc, command -v pnpm], { enc…"]
    s6 -- "Yes" --> s7
    s8(["Return "])
    s6 --> s8
```

- Sets the login shell to process.env.SHELL?.trim() || "sh.
- Calls `spawnSync(loginShell, ["-lc", "command -v pnpm"], { encoding: "utf8" })`.
- If the primary's status is 0 and `primary.stdout.trim()`, trims whitespace from `primary.stdout`.
- When the login shell is not "sh":
  - Calls `spawnSync("sh", ["-lc", "command -v pnpm"], { encoding: "utf8" })`.
  - If the fallback's status is 0, trims whitespace from `fallback.stdout`.
- Returns "".

*Source: [cli.ts:22–31](../../../../../packages/vibestack/src/remote/cli.ts#L22-L31)*

### `shareDir()`

Builds a temporary path alongside the destination.

*Source: [cli.ts:34](../../../../../packages/vibestack/src/remote/cli.ts#L34)*

### `binDir()`

Returns whether `process.env.VIBESTACK_BIN_DIR` or `path.join(os.homedir(), ".local", "bin")`.

*Source: [cli.ts:35](../../../../../packages/vibestack/src/remote/cli.ts#L35)*

### `USAGE`

*Returns `"usage: vibestack-remote <command> (or: vibestack remote <command>)\n\nRun builds, tests, model checking and dev servers on remote boxes while your\nagents keep running here. pnpm…`.*

Sets the usage (`USAGE`) to ``usage: vibestack-remote <command> (or: vibestack remote <command>) Run builds, tes…`.

*Source: [cli.ts:37–75](../../../../../packages/vibestack/src/remote/cli.ts#L37-L75)*

### `option(args, name)`

*Takes `args` (list of text) and `name` (text); returns optional text.*

- Calls `args.indexOf(name)`.
- Returns nothing (`undefined`) if the index is below 0.
- Calls `args.splice(index, 2)`.
- Throws an error (`${name} needs a value`) if the value is missing.
- Returns the value.

*Source: [cli.ts:77–83](../../../../../packages/vibestack/src/remote/cli.ts#L77-L83)*

### `gb(bytes)`

*Takes `bytes` (number); returns text.*

Returns ``${(bytes / GB).toFixed(1)} GB``.

*Source: [cli.ts:86](../../../../../packages/vibestack/src/remote/cli.ts#L86)*

### `planLine(plan)`

*Takes `plan` (`BoatPlan`); returns text.*

Returns ``${plan.plan ?? "unknown plan"}, ${plan.activeSandboxes ?? "?"} of ${plan.maxActiveSandbo…`.

*Source: [cli.ts:90–91](../../../../../packages/vibestack/src/remote/cli.ts#L90-L91)*

### `largestBoat(available, maxType?)`

The largest boat type the plan allows, within `maxType`.

*Takes `available` (list of `BoatType`) and optional `maxType` (`BoatType`); returns `{ type: BoatType; memoryGb: number; cpus: number; rate?: number; }` or none.*

Returns `BOAT_TYPES.slice(0, BOAT_TYPES.findIndex((t) => t.type === maxType) + 1).filter((t) => av…`.

*Source: [cli.ts:94–96](../../../../../packages/vibestack/src/remote/cli.ts#L94-L96)*

### `providerConfig(machine, marker)`

*Takes `machine` (`MachineConfig`) and `marker` (`RepoMarker` or none); asynchronously returns `ProviderConfig`.*

Awaits `import("./provider.ts")`, then returns `machine.providers[providerFor(machine, marker).name]`.

*Source: [cli.ts:98–101](../../../../../packages/vibestack/src/remote/cli.ts#L98-L101)*

### `requireWorktree(cwd)`

*Takes `cwd` (text); returns `Worktree`.*

Calls `findWorktree(cwd)`, throws an error ("not inside a git worktree") if the worktree is missing, and returns the worktree.

*Source: [cli.ts:103–107](../../../../../packages/vibestack/src/remote/cli.ts#L103-L107)*

### `exec(tool, args, cwd)`

*Takes `tool` (`Tool`), `args` (list of text), and `cwd` (text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["exec"])
    s2["remoteOff()"]
    s1 --> s2
    s3["Set local()"]
    s2 --> s3
    s4["Set builtin"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6{"the builtin's where is runner?"}
    s5 --> s6
    s7["main([builtin.command, ...builtin.args], cw…"]
    s6 -- "Yes" --> s7
    s8{"the builtin's where is local or the off exi…?"}
    s6 --> s8
    s9["local()"]
    s8 -- "Yes" --> s9
    s10["Set common"]
    s8 --> s10
    s11{"the common exists and !readMarker({ commonD…?"}
    s10 --> s11
    s12["local()"]
    s11 -- "Yes" --> s12
    s13["findWorktree(cwd)"]
    s11 --> s13
    s14{"the worktree is missing or !readMarker(work…?"}
    s13 --> s14
    s15["local()"]
    s14 -- "Yes" --> s15
    s16["readProjectLayers(worktree)"]
    s14 --> s16
    s17["Set decision"]
    s16 --> s17
    s18{"the decision's where is runner?"}
    s17 --> s18
    s19["main([decision.command, ...decision.args], …"]
    s18 -- "Yes" --> s19
    s20{"the off exists or the decision's where is l…?"}
    s18 --> s20
    s21["local()"]
    s20 -- "Yes" --> s21
    s22["import(./client.ts)"]
    s20 --> s22
    s23["runRemote({ argv: decision.argv, script: deci…"]
    s22 --> s23
```

- Calls `remoteOff()`.
- Helper **`local()`** — Returns whether `tool === "vsr" ? runLocal(args, cwd) : runLocal([tool === "pnpx" ? "pnpx" : tool, ...args…`.
- Sets the builtin to nothing (`null`).
- Tries to updates the builtin to `route(tool, args, () => { throw NEEDS_PROJECT; })`; if that fails, throws `error` if the error is not the needs project (`NEEDS_PROJECT`).
- If the builtin's where is "runner", delegates to `main([builtin.command, ...builtin.args], cwd)` (------------------------------------------------------------- main).
- If the builtin's where is "local" or the off exists, delegates to `local()`.
- Sets the common to the process's environment vibestack remote common.
- If the common exists and `!readMarker({ commonDir: common })`, delegates to `local()`.
- Calls `findWorktree(cwd)`.
- If the worktree is missing or `!readMarker(worktree)`, delegates to `local()`.
- Calls `readProjectLayers(worktree)`.
- Sets the decision to the builtin (falling back to `route(tool, args, (script) => requirementsFor(layers, script))`).
- If the decision's where is "runner", delegates to `main([decision.command, ...decision.args], cwd)` (------------------------------------------------------------- main).
- If the off exists or the decision's where is "local", delegates to `local()`.
- Awaits `import("./client.ts")`.
- Delegates to `runRemote({ argv: decision.argv, script: decision.script, worktree, cwd, env: process.e…`.

*Source: [cli.ts:113–134](../../../../../packages/vibestack/src/remote/cli.ts#L113-L134)*

### `readInstall()`

*Returns `Install` or none.*

- Tries to parses `fs.readFileSync(path.join(shareDir(), "current", "source.js…` as JSON; if that fails, returns nothing (`null`).

*Source: [cli.ts:141–143](../../../../../packages/vibestack/src/remote/cli.ts#L141-L143)*

### `clientFiles(dir)`

What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim.

*Takes `dir` (text); returns list of any value.*

Transforms each item of `[
  ...fs.readdirSync(dir).filter((name) => /\.(?:ts|js|sh)$/.test(name) && !name.endsWith(".d.ts") && name !== "shim.sh").sort(), "shim.sh",
]`.

*Source: [cli.ts:146–148](../../../../../packages/vibestack/src/remote/cli.ts#L146-L148)*

### `withBlock(text, start, end, block)`

`text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.

*Takes `text` (text), `start` (text), `end` (text), and `block` (text); returns text.*

Calls `text.indexOf(start)`, calls `text.indexOf(end, at)`, and returns `text.slice(0, at) + block + text.slice(until + end.length)` when the at is at least 0 and the until exceeds the at, otherwise returns whether ``${text}${text && !text.endsWith("\n") ? "\n" : ""}${block}\n``.

*Source: [cli.ts:160–165](../../../../../packages/vibestack/src/remote/cli.ts#L160-L165)*

### `withShellBlock(text, bin)`

*Takes `text` (text) and `bin` (text); returns text.*

Calls `shellQuote([bin])`, then delegates to `withBlock(text, SHELL_BLOCK_START, SHELL_BLOCK_END, [ SHELL_BLOCK_START, `__vs_bin=${qu…` (`text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.).

*Source: [cli.ts:167–177](../../../../../packages/vibestack/src/remote/cli.ts#L167-L177)*

### `AGENT_GUIDANCE`

What every agent on this machine is told, in its own global instructions, about repositories whose commands run on boxes.

*Returns `"<!-- >>> vibestack remote >>> -->\n## Remote boxes (vibestack-remote)\n\nWhere `vibestack-remote status` says `enabled`, `pnpm`/`npx`/`pnpx`/`vsr` run builds, tests and proofs on…`.*

Sets the agent guidance (`AGENT_GUIDANCE`) to ``${AGENT_BLOCK_START} ## Remote boxes (vibestack-remote) Where \`vibestack-remote s…`.

*Source: [cli.ts:182–190](../../../../../packages/vibestack/src/remote/cli.ts#L182-L190)*

### `withAgentBlock(text)`

*Takes `text` (text); returns text.*

Delegates to `withBlock(text, AGENT_BLOCK_START, AGENT_BLOCK_END, AGENT_GUIDANCE)` (`text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.).

*Source: [cli.ts:192](../../../../../packages/vibestack/src/remote/cli.ts#L192)*

### `agentInstructions()`

The global instruction file each agent installed here reads: Claude Code's, Codex's (its override when it has one) and Gemini's, which Antigravity shares.

*Returns list of text.*

Calls `os.homedir()`, sets the codex to whether `process.env.CODEX_HOME` or `path.join(home, ".codex")`, and filters `[
    path.join(process.env.CLAUDE_CONFIG_DIR || path.join(home, ".claude"), "CLAUDE.md"),
    path.join(codex, fs.existsSync(path.join(codex, "AGENTS.override.md")) ? "AGENTS.override.md" : "AGENTS.md"),
    path.join(home, ".gemini", "GEMINI.md"),
  ]` to items where `fs.existsSync(path.dirname(file))`.

*Source: [cli.ts:195–203](../../../../../packages/vibestack/src/remote/cli.ts#L195-L203)*

### `routeAgents()`

Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are.

*Returns list of text.*

Filters `agentInstructions()` to items where `{ try { const before = fs.existsSync(file) ? fs.r…`.

*Source: [cli.ts:206–218](../../../../../packages/vibestack/src/remote/cli.ts#L206-L218)*

### `routeShells()`

Writes the shim block into zsh's file for every shell and bash's login file; says which it changed.

*Returns list of text.*

Calls `os.homedir()`, sets the files to `[path.join(home, ".zshenv"), path.join(home, fs.existsSync(path.join(home, ".bash_p…`, and filters the files to items where `{ const before = fs.existsSync(file) ? fs.readFil…`.

*Source: [cli.ts:221–230](../../../../../packages/vibestack/src/remote/cli.ts#L221-L230)*

### `setup()`

*Asynchronously returns number.*

```mermaid
flowchart TD
    s1(["setup"])
    s2["import(./agent.ts)"]
    s1 --> s2
    s3["readInstall()"]
    s2 --> s3
    s4["Set source"]
    s3 --> s4
    s5["clientFiles(source)"]
    s4 --> s5
    s6["agentDigest(files)"]
    s5 --> s6
    s7["Builds path from shareDir() / version"]
    s6 --> s7
    s8["Creates directory target"]
    s7 --> s8
    s9{"the source is not the target?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["Writes file path.join(target, source.json)"]
    s9 --> s11
    s12["Builds path from shareDir() / current"]
    s11 --> s12
    s13["Set next current"]
    s12 --> s13
    s14["Protected scope + error handlers"]
    s13 --> s14
    s15["Set version cutoff"]
    s14 --> s15
    s16["Protected scope + error handlers"]
    s15 --> s16
    s17["Set entry"]
    s16 --> s17
    s18["fs.readFileSync(path.join(source, shim.sh), u…"]
    s17 --> s18
    s19["Creates directory binDir()"]
    s18 --> s19
    s20["Builds path from binDir() / vibestack-remote"]
    s19 --> s20
    s21{"!fs.existsSync(admin) or fs.readFileSync(ad…?"}
    s20 --> s21
    s22["Writes file admin"]
    s21 -- "Yes" --> s22
    s23["For each tool in SHIMMED"]
    s21 --> s23
    s24["routeShells()"]
    s23 --> s24
    s25{"routed.length?"}
    s24 --> s25
    s26["console.log(pnpm, npx, pnpx and vsr now rea…"]
    s25 -- "Yes" --> s26
```

- Awaits `import("./agent.ts")`.
- Calls `readInstall()`.
- Sets the source to whether `HERE.startsWith(shareDir())` and the installed exists and `fs.existsSync(installed.source) ? insta…`.
- Calls `clientFiles(source)` (What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim.).
- Calls `agentDigest(files)`.
- Builds a temporary path alongside the destination.
- Creates directory `target`.
- When the source is not the target:
  - Walks through each file in the files:
    - Calls `fs.copyFileSync(file, path.join(target, path.basename(file)))`.
- Writes file `path.join(target, "source.json")`.
- Builds a temporary path alongside the destination.
- Sets the next current to ``${current}.next.${process.pid}.${randomBytes(4).toString("hex")}``.
- Tries the following:
  - Calls `fs.symlinkSync(target, nextCurrent)`.
  - Calls `fs.renameSync(nextCurrent, current)`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(nextCurrent, { force: true })`.
    - Throws `error`.
- Sets the version cutoff to `Date.now() - 7 * 24 * 60 * 60 * 1000`.
- Tries the following:
  - Walks through each directory entry in `fs.readdirSync(shareDir(), { withFileTypes: true })`:
    - When `!(dirEntry.name === version || dirEntry.name === "current")`:
      - Builds a temporary path alongside the destination.
      - Calls `fs.lstatSync(oldPath, { throwIfNoEntry: false })`.
      - If the stat exists and the stat's mtime milliseconds is below the version cutoff, calls `fs.rmSync(oldPath, { recursive: true, force: true })`.
  On failure: handles it with ``.
- Sets the entry to "cli.ts" when `fs.existsSync(path.join(current, "cli.ts"))`, otherwise "cli.js".
- Calls `fs.readFileSync(path.join(source, "shim.sh"), "utf8") .replaceAll("__NODE__", process.e…`.
- Creates directory `binDir()`.
- Builds a temporary path alongside the destination.
- If `!fs.existsSync(admin)` or `fs.readFileSync(admin, "utf8").includes("vibestack remote shim")`, writes file `admin`.
- Walks through each tool in the shimmed (`SHIMMED`):
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(file)` and `!fs.readFileSync(file, "utf8").includes("vibestack remote shim")`:
    - Calls `note(`${file} exists and is not a vibestack shim; leaving it alone`)`.
    - Skips to the next iteration.
  - Writes file `file`.
- Calls `routeShells()` (Writes the shim block into zsh's file for every shell and bash's login file; says which it changed.).
- If `routed.length`, calls `console.log(`pnpm, npx, pnpx and vsr now reach the shims in every shell: ${routed.map((…`.
- Calls `routeAgents()` (Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are.).
- If `told.length`, calls `console.log(`agents learn how to use the boxes from: ${told.map((file) => file.replace(…`.
- Calls `probePnpmInLoginShell()`.
- Calls `console.log(`installed the client from ${source} in ${target}`)`.
- Calls `console.log(`shims: ${SHIMMED.map((tool) => path.join(binDir(), tool)).join(", ")}; man…`.
- If the resolved is not `path.join(binDir(), "pnpm")`, calls `console.log(`\nnote: \`pnpm\` resolves to ${resolved || "nothing"} in a login shell; pu…`.
- Calls `loadMachine()`.
- If `!Object.keys(machine.providers).length`, calls `console.log("\nnext: `vibestack-remote add boat` (or `add ssh <host>`), then `vibestack…`.
- Returns 0.

*Source: [cli.ts:232–289](../../../../../packages/vibestack/src/remote/cli.ts#L232-L289)*

### `run(command, args, options?)`

------------------------------------------------------------- providers

*Takes `command` (text), `args` (list of text), and optional `options` (`{ shell?: boolean }`); asynchronously returns number.*

Returns `new Promise((resolve) => { const child = spawn(command, args, { stdio: "inherit", shell: …`.

*Source: [cli.ts:293–299](../../../../../packages/vibestack/src/remote/cli.ts#L293-L299)*

### `add(args)`

*Takes `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["add"])
    s2["args.shift()"]
    s1 --> s2
    s3{"the kind is boat?"}
    s2 --> s3
    s4["import(./boat.ts)"]
    s3 -- "Yes" --> s4
    s5{"the kind is ssh?"}
    s3 --> s5
    s6["import(./ssh.ts)"]
    s5 -- "Yes" --> s6
    s7["Fail: an error (usage: vibestack-remote add boa…"]
    s5 --> s7
```

- Calls `args.shift()`.
- When the kind is "boat":
  - Awaits `import("./boat.ts")`.
  - Calls `option(args, "--max-type")`.
  - Calls `option(args, "--idle-minutes")`.
  - Sets the name to option(args, "--name") ?? "boat.
  - When `spawnSync("boat", ["--version"], { stdio: "ignore" }).status` is not 0:
    - Calls `console.log("installing the boat CLI from https://boat.dev/install")`.
    - Awaits `run("sh", ["-c", "curl -fsSL https://boat.dev/install | sh"])` (------------------------------------------------------------- providers).
    - When `spawnSync("boat", ["--version"], { stdio: "ignore" }).status` is not 0:
      - Calls `console.error("the boat CLI did not install")`.
      - Returns 1.
  - When `spawnSync("boat", ["limits", "--json"], { stdio: "ignore" }).status` is not 0:
    - Calls `console.log("logging in to boat.dev in your browser")`.
    - Returns 1 if `await run("boat", ["login"])` is not 0.
  - Throws an error ("--max-type is small, default, large or xlarge") if the maximum type exists and `!BOAT_TYPES.some((t) => t.type === maxType)`.
  - Awaits `boatPlan()`.
  - Sets the chosen to `BOAT_TYPES.find((t) => t.type === maxType)` (falling back to `largestBoat(plan.available)`).
  - Helper **`withLocalLock("machine-config")`:**
    - Calls `loadMachine()`.
    - Sets the previous to `machine.providers[name]`.
    - Updates `machine.providers[name] = { kind: "boat", ...(previous?.kind === "boat" ? previous : …`.
    - Updates `machine.defaultProvider ||= name`.
    - Calls `saveMachine(machine)`.
  - Calls `console.log(`provider ${name}: boat.dev sandboxes, one per worktree${chosen ? `, up to …`.
  - Calls `console.log(`plan: ${planLine(plan)}`)`.
  - Returns 0.
- When the kind is "ssh":
  - Awaits `import("./ssh.ts")`.
  - Calls `args.shift()`.
  - Throws an error if the host is missing.
  - Sets the provider name to option(args, "--provider") ?? "pool.
  - Sets the name to `option(args, "--name")` (falling back to `host.replace(/[^A-Za-z0-9._-]/g, "-")`).
  - Calls `option(args, "--user")`.
  - Calls `option(args, "--port")`.
  - Calls `option(args, "--identity")`.
  - Helper **`withLocalLock("machine-config")`:**
    - Calls `loadMachine()`.
    - Sets the existing to `machine.providers[providerName]`.
    - Sets the boxes to `existing.boxes.filter((box) => box.name !== name)` when the existing's kind is "ssh", otherwise an empty list.
    - Appends an object containing `name`, `user`, and `port` to the boxes.
    - Updates `machine.providers[providerName] = { kind: "ssh", boxes }`.
    - Updates `machine.defaultProvider ||= providerName`.
    - Calls `saveMachine(machine)`.
  - Awaits `sshRun({ host, port: port ? Number(port) : null, user: user ?? null, identityFile: iden…`.
  - Calls `console.log(probe.code === 0 ? `box ${name}: ${probe.stdout.toString().trim().split("\n…`.
  - Returns 0.
- Throws an error ("usage: vibestack-remote add boat | add ssh <host>").

*Source: [cli.ts:301–358](../../../../../packages/vibestack/src/remote/cli.ts#L301-L358)*

### `enable(args, cwd)`

------------------------------------------------------------- repository

*Takes `args` (list of text) and `cwd` (text); returns number.*

```mermaid
flowchart TD
    s1(["enable"])
    s2["requireWorktree(cwd)"]
    s1 --> s2
    s3["option(args, --provider)"]
    s2 --> s3
    s4["option(args, --box)"]
    s3 --> s4
    s5["option(args, --config)"]
    s4 --> s5
    s6["loadMachine()"]
    s5 --> s6
    s7["Set name"]
    s6 --> s7
    s8{"the name is missing or !machine.providers[n…?"}
    s7 --> s8
    s9["Fail: an error"]
    s8 -- "Yes" --> s9
    s10["Set project"]
    s8 --> s10
    s11["writeMarker(worktree, { ...readMarker(worktre…"]
    s10 --> s11
    s12["console.log(enabled: pnpm, npx and pnpx in ev…"]
    s11 --> s12
    s13{"the project exists?"}
    s12 --> s13
    s14["console.log(remote config from ${config} ap…"]
    s13 -- "Yes" --> s14
    s15{"probePnpmInLoginShell() is not path.join(bi…?"}
    s13 --> s15
    s16["console.log(note: the shims are not first o…"]
    s15 -- "Yes" --> s16
    s17(["Return 0"])
    s15 --> s17
```

- Calls `requireWorktree(cwd)`.
- Calls `option(args, "--provider")`.
- Calls `option(args, "--box")`.
- Calls `option(args, "--config")`.
- Calls `loadMachine()`.
- Sets the name to the provider (falling back to the machine's default provider).
- Throws an error if the name is missing or `!machine.providers[name]`.
- Sets the project to `config ? parseRemoteProject((JSON.parse(fs.readFileSync(config, "utf8")) as { remot…`.
- Calls `writeMarker(worktree, { ...readMarker(worktree), provider: name, ...(box ? { box } : {}…`.
- Calls `console.log(`enabled: pnpm, npx and pnpx in every worktree of ${path.basename(path.dirn…`.
- If the project exists, calls `console.log(`remote config from ${config} applies to every worktree; a branch's own vib…`.
- If `probePnpmInLoginShell()` is not `path.join(binDir(), "pnpm")`, calls `console.log("note: the shims are not first on PATH yet; run `vibestack-remote setup`")`.
- Returns 0.

*Source: [cli.ts:362–378](../../../../../packages/vibestack/src/remote/cli.ts#L362-L378)*

### `disable(cwd)`

*Takes `cwd` (text); returns number.*

Calls `requireWorktree(cwd)`, calls `writeMarker(worktree, null)`, calls `console.log("disabled: commands in this repository run locally")`, and returns 0.

*Source: [cli.ts:380–385](../../../../../packages/vibestack/src/remote/cli.ts#L380-L385)*

### `boatSync(args)`

`boat` with JSON output, without its self-update.

*Takes `args` (list of text); returns `{ code: any; stdout: any; stderr: any; }`.*

Calls `spawnSync("boat", [...args], { encoding: "utf8", timeout: 30_000, env: { ...process.env…`, then returns an object containing `code`, `stdout`, and `stderr`.

*Source: [cli.ts:390–393](../../../../../packages/vibestack/src/remote/cli.ts#L390-L393)*

### `status(cwd)`

Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`.

*Takes `cwd` (text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["status"])
    s2["requireWorktree(cwd)"]
    s1 --> s2
    s3["readMarker(worktree)"]
    s2 --> s3
    s4["console.log(worktree ${worktree.path})"]
    s3 --> s4
    s5["console.log(remote ${marker ? enabled (${mark…"]
    s4 --> s5
    s6{"the marker is missing?"}
    s5 --> s6
    s7["Return 0"]
    s6 -- "Yes" --> s7
    s8["concurrent"]
    s6 --> s8
    s9["Set agent command"]
    s8 --> s9
    s10["Set out"]
    s9 --> s10
    s11{"(await providerConfig(loadMachine(), marker…?"}
    s10 --> s11
    s12["console.log(plan ${planLine(await boatPlan(…"]
    s11 -- "Yes" --> s12
    s13{"the out's code is not 0 or out.stdout.trim(…?"}
    s11 --> s13
    s14["console.log(out.code === 0 ? agent not inst…"]
    s13 -- "Yes" --> s14
    s15["Parses out.stdout as JSON"]
    s13 --> s15
    s16["console.log(machine ${info.hostname} ${info.a…"]
    s15 --> s16
    s17["console.log(memory ${gb(info.availableBytes)}…"]
    s16 --> s17
    s18["console.log(running ${info.runs.length ? : no…"]
    s17 --> s18
    s19["For each r in info.runs"]
    s18 --> s19
    s20(["Return 0"])
    s19 --> s20
```

- Calls `requireWorktree(cwd)`.
- Calls `readMarker(worktree)`.
- Calls `console.log(`worktree ${worktree.path}`)`.
- Calls `console.log(`remote ${marker ? `enabled (${marker.provider ?? "default provider"})` : "…`.
- Returns 0 if the marker is missing.
- Runs `import("./agent.ts")` and `import("./boat.ts")` and `import("./client.ts")` and `import("./ssh.ts")` concurrently.
- Sets the agent command to ``node=.vibestack/node/bin/node; d=.vibestack/agent/${agentDigest(agentFiles())}; te…`.
- Sets the out to nothing (`undefined`).
- When `(await providerConfig(loadMachine(), marker)).kind` is "boat":
  - Calls `console.log(`plan ${planLine(await boatPlan())}`)`.
  - Runs `import("./provider.ts")` and `import("./image.ts")` concurrently.
  - Calls `describeImage(providerFor(loadMachine(), marker).name, worktree)`.
  - Calls `console.log(`image ${image.line}`)`.
  - If `image.failure`, calls `console.log(` ${image.failure}`)`.
  - Calls `readState<{ id: string; type?: BoatType }>("boat", worktree.key)`.
  - When the known is missing:
    - Calls `console.log("sandbox no sandbox yet (created on the first command)")`.
    - Returns 0.
  - Sets the info to `jsonValues(boatSync(["info", known.id, "--json"]).stdout)[0]`.
  - Calls `String(findKey(info, "state") ?? "unknown")`.
  - Calls `BOAT_ON.test(state)`.
  - Sets the auto stop to `findKey(info, "archiveAfter")` when the active exists, otherwise nothing (`undefined`).
  - Calls `console.log(`sandbox ${known.id} ${String(findKey(info, "type") ?? known.type ?? "")}, …`.
  - Returns 0 if the active is missing.
  - Updates the out to `boatSync(["ssh", known.id, agentCommand])`.
- Otherwise:
  - Awaits `acquireBox(worktree)`.
  - Calls `console.log(`box ${box.name} via ${provider.name} (${destination(box.ssh)})`)`.
  - Awaits `sshRun(box.ssh, agentCommand, { timeoutMs: 30_000 })`.
  - Updates the out to `{ ...result, stdout: result.stdout.toString() }`.
- When the out's code is not 0 or `out.stdout.trim()` is "missing":
  - Calls `console.log(out.code === 0 ? "agent not installed yet (runs on the first command)" : `a…`.
  - Returns 0.
- Parses `out.stdout` as JSON.
- Calls `console.log(`machine ${info.hostname} ${info.arch}, ${info.cpus} cpus, load ${info.load…`.
- Calls `console.log(`memory ${gb(info.availableBytes)} free of ${gb(info.capacityBytes)}; disk …`.
- Calls `console.log(`running ${info.runs.length ? "" : "nothing"}`)`.
- Walks through each `r` in the info's runs:
  - Calls `console.log(` ${gb(r.rssBytes).padStart(8)} of ${gb(r.reservedBytes).padEnd(8)} ${Math.…`.
- Returns 0.

*Source: [cli.ts:396–447](../../../../../packages/vibestack/src/remote/cli.ts#L396-L447)*

### `readRuns()`

*Returns list of `(RunRecord & { repo?: string; })`.*

Builds a temporary path alongside the destination, returns an empty list if `!fs.existsSync(file)`, and delegates to `fs.readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((line) => { try { ret…`.

*Source: [cli.ts:449–453](../../../../../packages/vibestack/src/remote/cli.ts#L449-L453)*

### `quantile(values, q)`

*Takes `values` (list of number) and `q` (number); returns number.*

Sorts `[...values]`, then returns `sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]` (falling back to 0).

*Source: [cli.ts:455–458](../../../../../packages/vibestack/src/remote/cli.ts#L455-L458)*

### `completedPeaks(runs)`

*Takes `runs` (`Pick<RunRecord, "outcome"` or `"peakBytes"` or `"swapPea…`); returns list of number.*

Filters `runs.filter((r) => r.outcome !== "oom" && r.outcome !== "cancelled")
    .map((r) => r.peakBytes + (r.swapPeakBytes ?? 0))` to items where the peak exceeds 0.

*Source: [cli.ts:460–463](../../../../../packages/vibestack/src/remote/cli.ts#L460-L463)*

### `suggestLimit(runs, largestBoxBytes)`

Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted.

*Takes `runs` (`Pick<RunRecord, "outcome"` or `"peakBytes"` or `"swapPea…`) and `largestBoxBytes` (number or none); returns `{ gb: number; capped: boolean; }` or none.*

- Calls `completedPeaks(runs)`.
- Takes the larger of `0` and `...runs.filter((r) => r.outcome === "oom" && r.…`.
- Returns nothing (`null`) if the completed's length is missing and the oom limit is missing.
- Takes the larger of `1` and `Math.ceil((Math.max(quantile(completed, 0.95), …`.
- Sets the cap to `Math.max(1, Math.floor((largestBoxBytes * FIT) / GB))` when the largest box bytes exists, otherwise `Infinity`.
- Returns an object containing `gb` and `capped`.

*Source: [cli.ts:469–476](../../../../../packages/vibestack/src/remote/cli.ts#L469-L476)*

### `largestBox(worktree, runs)`

The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen.

*Takes `worktree` (`Worktree` or none) and `runs` (list of `RunRecord`); asynchronously returns `{ bytes: number; name: string; }` or none.*

- Sets the config to `await providerConfig(loadMachine(), readMarker(worktree))` when the worktree exists, otherwise nothing (`null`).
- When the config's kind is "boat":
  - Awaits `import("./boat.ts")`.
  - Calls `largestBoat((await boatPlan()).available, config.maxType)` (The largest boat type the plan allows, within `maxType`.).
  - Returns whether the top exists and `{ bytes: top.memoryGb * GB, name: `boat ${top.type}` }`.
- Takes the larger of `0` and `...runs.map((r) => r.boxMemoryBytes)`.
- Returns `seen ? { bytes: seen, name: "the largest box" } : null`.

*Source: [cli.ts:479–488](../../../../../packages/vibestack/src/remote/cli.ts#L479-L488)*

### `stats(args, cwd)`

*Takes `args` (list of text) and `cwd` (text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["stats"])
    s2["findWorktree(cwd)"]
    s1 --> s2
    s3["args.includes(--write)"]
    s2 --> s3
    s4["Filters readRuns() ((r) = !worktree // r.repo…"]
    s3 --> s4
    s5{"the runs' length is missing?"}
    s4 --> s5
    s6["console.log(no remote runs recorded yet)"]
    s5 -- "Yes" --> s6
    s7["Set groups"]
    s5 --> s7
    s8["For each r in runs"]
    s7 --> s8
    s9["largestBox(worktree && readMarker(worktree) ?…"]
    s8 --> s9
    s10["console.log(${command.padEnd(24)} ${runs.padS…"]
    s9 --> s10
    s11["Set commands"]
    s10 --> s11
    s12["Set capped"]
    s11 --> s12
    s13["For each [name, list] in [...groups].sort()"]
    s12 --> s13
    s14{"the capped exists and the largest exists?"}
    s13 --> s14
    s15["console.log(\ncapped at ${Math.floor((large…"]
    s14 -- "Yes" --> s15
    s16{"!Object.keys(commands).length?"}
    s14 --> s16
    s17["Return 0"]
    s16 -- "Yes" --> s17
    s18{"the write exists and the worktree exists?"}
    s16 --> s18
    s19["Builds path from worktree.path / vibestack.…"]
    s18 -- "Yes" --> s19
    s20(["Return 0"])
    s18 --> s20
```

- Calls `findWorktree(cwd)`.
- Calls `args.includes("--write")`.
- Filters `readRuns()` to items where the worktree is missing or its repository is the worktree's repository key.
- When the runs' length is missing:
  - Calls `console.log("no remote runs recorded yet")`.
  - Returns 0.
- Sets the groups to `new Map<string, typeof runs>()`.
- Walks through each `r` in the runs:
  - Sets the name to its script (falling back to `r.argv.slice(0, 2).join(" ")`).
  - Looks up the name in the groups.
  - When the group is missing:
    - Updates the group to an empty list.
    - Saves the name in the groups.
  - Appends `r` to the group.
- Awaits `largestBox(worktree && readMarker(worktree) ? worktree : null, runs)` (The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen.).
- Calls `console.log(`${"command".padEnd(24)} ${"runs".padStart(5)} ${"oom".padStart(4)} ${"p95 …`.
- Sets the commands to an empty object.
- Sets the capped to false.
- Walks through each entry (`name` and `list`) in `[...groups].sort()`:
  - Calls `completedPeaks(list)`.
  - Calls `suggestLimit(list, largest?.bytes ?? null)` (Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted.).
  - Updates `capped ||= Boolean(suggestion?.capped)`.
  - Sets the script to `list.find((r) => r.script)?.script`.
  - If the suggestion exists and the script exists, updates `commands[script] = { memoryGb: suggestion.gb }`.
  - Calls `console.log(`${name.slice(0, 24).padEnd(24)} ${String(list.length).padStart(5)} ${Strin…`.
- If the capped exists and the largest exists, calls `console.log(`\ncapped at ${Math.floor((largest.bytes * FIT) / GB)} GB, ${FIT * 100}% of…`.
- Returns 0 if `!Object.keys(commands).length`.
- When the write exists and the worktree exists:
  - Builds a temporary path alongside the destination.
  - Sets the config to `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, u…`.
  - Sets the remote to the config's remote (falling back to an empty object).
  - Sets the existing to the remote's commands (falling back to an empty object).
  - Walks through each entry (`name` and `value`) in `Object.entries(commands)`:
    - Updates `existing[name] = { ...existing[name], ...value }`.
  - Updates `config.remote = { ...remote, commands: existing }`.
  - Writes file `file`.
  - Calls `console.log(`\nwrote remote.commands memory limits to ${file}`)`.
- Otherwise:
  - Calls `console.log(`\nfor vibestack.json (or run with --write):\n${JSON.stringify({ remote: { …`.
- Returns 0.

*Source: [cli.ts:490–534](../../../../../packages/vibestack/src/remote/cli.ts#L490-L534)*

### `turboPassesChrome(worktree)`

Whether the worktree's turbo.json lets CHROME, the browser the box runs page explores in, reach the tasks it starts; true with none or a loose one.

*Takes `worktree` (text); returns yes/no flag.*

- Sets the config to nothing (`undefined`).
- Tries to updates the config to `JSON.parse(fs.readFileSync(path.join(worktree, "turbo.json"…`; if that fails, returns true.
- Returns whether the config's environment mode is "loose" or `(Array.isArray(config.globalPassThroughEnv) && config.globa…`.

*Source: [cli.ts:537–541](../../../../../packages/vibestack/src/remote/cli.ts#L537-L541)*

### `doctor(cwd)`

*Takes `cwd` (text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["doctor"])
    s2["concurrent"]
    s1 --> s2
    s3["Set failed"]
    s2 --> s3
    s4["Set check(ok, label, detail)"]
    s3 --> s4
    s5["probePnpmInLoginShell()"]
    s4 --> s5
    s6["check(resolved === path.join(binDir(), pnpm),…"]
    s5 --> s6
    s7["readInstall()"]
    s6 --> s7
    s8["Set stale"]
    s7 --> s8
    s9["check(fs.existsSync(path.join(shareDir(), cur…"]
    s8 --> s9
    s10["loadMachine()"]
    s9 --> s10
    s11{"!check(Object.keys(machine.providers).lengt…?"}
    s10 --> s11
    s12["Return 1"]
    s11 -- "Yes" --> s12
    s13["findWorktree(cwd)"]
    s11 --> s13
    s14{"the worktree is missing?"}
    s13 --> s14
    s15["console.log(- not in a git worktree; skippi…"]
    s14 -- "Yes" --> s15
    s16["readMarker(worktree)"]
    s14 --> s16
    s17{"!check(Boolean(marker), repository enabled,…?"}
    s16 --> s17
    s18["Return 1"]
    s17 -- "Yes" --> s18
    s19["Protected scope + error handlers"]
    s17 --> s19
    s20["readProjectLayers(worktree)"]
    s19 --> s20
    s21["requirementsFor(layers, null)"]
    s20 --> s21
    s22["boxRequirements(layers)"]
    s21 --> s22
    s23["check(true, project requirements, ${gb(needs.…"]
    s22 --> s23
    s24{"!turboPassesChrome(worktree.path)?"}
    s23 --> s24
    s25["console.log(- note: turbo.json runs tasks i…"]
    s24 -- "Yes" --> s25
```

- Runs `import("./agent.ts")` and `import("./boat.ts")` and `import("./client.ts")` and `import("./ssh.ts")` concurrently.
- Sets the failed to 0.
- Helper **`check(ok, label, detail)`:**
  - If the ok is missing, increments the failed.
  - Calls `console.log(`${ok ? "✓" : "✗"} ${label}${detail ? `: ${detail}` : ""}`)`.
  - Returns the ok.
- Calls `probePnpmInLoginShell()`.
- Calls `check(resolved === path.join(binDir(), "pnpm"), "pnpm shim first on PATH", resolved || …`.
- Calls `readInstall()`.
- Sets the stale to whether the install is set and `fs.existsSync(install.source)` and `agentDigest(clientFiles(instal…`.
- Calls `check(fs.existsSync(path.join(shareDir(), "current")) && !stale, "client installed", st…`.
- Calls `loadMachine()`.
- Returns 1 if `!check(Object.keys(machine.providers).length > 0, "provider configured", Object.keys(machine.providers).join(", ") || "run `vibestack-remot…`.
- Calls `findWorktree(cwd)`.
- When the worktree is missing:
  - Calls `console.log("- not in a git worktree; skipping repository checks")`.
  - Returns `failed ? 1 : 0`.
- Calls `readMarker(worktree)`.
- Returns 1 if `!check(Boolean(marker), "repository enabled", marker ? marker.provider ?? machine.defaultProvider : "run `vibestack-remote enable`")`.
- Tries the following:
  - Sets the raw to `fs.existsSync(path.join(worktree.path, "vibestack.json")) ? (JSON.parse(fs.readFile…`.
  - If the raw is present, calls `parseRemoteProject(raw, "vibestack.json: remote", "strict")`.
  If `error (error)` occurs:
    - Calls `check(false, "vibestack.json remote", (error as Error).message)`.
- Calls `readProjectLayers(worktree)`.
- Calls `requirementsFor(layers, null)`.
- Calls `boxRequirements(layers)`.
- Calls `check(true, "project requirements", `${gb(needs.memoryBytes)} per run, ${gb(largestNeed…`.
- If `!turboPassesChrome(worktree.path)`, calls `console.log("- note: turbo.json runs tasks in strict env mode without CHROME in globalP…`.
- Awaits `providerConfig(machine, marker)`.
- When the config is a boat:
  - Awaits `boatPlan()`.
  - Calls `check(plan.maxActiveSandboxes !== null, "boat plan", plan.maxActiveSandboxes !== null ?…`.
  - Calls `largestBoat(plan.available, config.maxType)` (The largest boat type the plan allows, within `maxType`.).
  - Sets the fits to whether the top is set and the largest need's memory bytes is at most `top.memoryGb * GB * FIT`.
  - Calls `check(top !== null, "largest box", `${top ? `${top.type} (${top.memoryGb} GB)` : "none …`.
  - Runs `import("./provider.ts")` and `import("./image.ts")` concurrently.
  - Calls `describeImage(providerFor(machine, marker).name, worktree)`.
  - Calls `check(image.failure === null, "image for new sandboxes", image.failure ? `${image.failu…`.
- Sets the acquired to nothing (`undefined`).
- Tries the following:
  - Updates the acquired to `await acquireBox(worktree)`.
  If `error (error)` occurs:
    - Calls `check(false, "box", (error as Error).message)`.
    - Returns 1.
- Awaits `sshRun(acquired.box.ssh, "uname -m; nproc; .vibestack/node/bin/node -v 2>/dev/null || e…`.
- Returns 1 if `!check(probe.code === 0, "ssh to box", probe.code === 0 ? `${acquired.box.name} (${destination(acquired.box.ssh)})` : probe.stderr.trim())`.
- Splits `probe.stdout.toString().trim()` on "\n".
- Calls `check(arch === "x86_64", "box architecture", `${arch} with ${cpus} cpus${arch === "x86_…`.
- Calls `check(node !== "no-node", "box toolchain", node === "no-node" ? "bootstraps on the firs…`.
- Sets the limits to "off (no linger)" when the linger is not "linger", otherwise whether the scope is `"scoped" ? "systemd user scopes…`.
- Calls `check(limits === "systemd user scopes" || node === "no-node", "per-run memory limits", …`.
- Calls `spawnSync("gh", ["auth", "token"], { encoding: "utf8" })`.
- Calls `console.log(token.status === 0 ? "✓ GitHub token for the box's fetches from origin: gh …`.
- Returns `failed ? 1 : 0`.

*Source: [cli.ts:543–605](../../../../../packages/vibestack/src/remote/cli.ts#L543-L605)*

### `shell(cwd)`

*Takes `cwd` (text); asynchronously returns number.*

- Runs `import("./client.ts")` and `import("./ssh.ts")` concurrently.
- Calls `requireWorktree(cwd)`.
- Awaits `acquireBox(worktree)`.
- Computes relative path from `worktree.path` to `cwd`.
- Sets the command to whether ``cd ${shellQuote([path.join(worktree.path, rel)])} 2` exceeds `/dev/null || cd ~/vs/${worktre…`.
- Delegates to `run("ssh", [...sshOptions(box.ssh), "-t", destination(box.ssh), command])` (------------------------------------------------------------- providers).

*Source: [cli.ts:607–614](../../../../../packages/vibestack/src/remote/cli.ts#L607-L614)*

### `boatAction(action, cwd, args)`

*Takes `action` ("stop", "destroy", or "template"), `cwd` (text), and `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["boatAction"])
    s2["concurrent"]
    s1 --> s2
    s3["requireWorktree(cwd)"]
    s2 --> s3
    s4["loadMachine()"]
    s3 --> s4
    s5["providerFor(machine, readMarker(worktree))"]
    s4 --> s5
    s6{"the action is template?"}
    s5 --> s6
    s7["saveImage({ provider, worktree, seal: () = …"]
    s6 -- "Yes" --> s7
    s8["readState{ id: string }(boat, worktree.key)"]
    s6 --> s8
    s9{"the known is missing?"}
    s8 --> s9
    s10["console.log(this worktree has no sandbox)"]
    s9 -- "Yes" --> s10
    s11["action === stop ? provider.stop(known.id) : p…"]
    s9 --> s11
    s12{"the action is destroy?"}
    s11 --> s12
    s13["fs.rmSync(path.join(cacheDir(), boat, ${wor…"]
    s12 -- "Yes" --> s13
    s14["console.log(${action === stop ? stopped : del…"]
    s12 --> s14
    s15(["Return 0"])
    s14 --> s15
```

- Runs `import("./provider.ts")` and `import("./client.ts")` and `import("./image.ts")` concurrently.
- Calls `requireWorktree(cwd)`.
- Calls `loadMachine()`.
- Calls `providerFor(machine, readMarker(worktree))`.
- When the action is "template":
  - Awaits `saveImage({ provider, worktree, seal: () => sealBox(worktree), force: !args.includes("-…`.
  - When the saved is a busy:
    - Calls `console.log(`not saved: ${saved.jobs} run${saved.jobs === 1 ? " is" : "s are"} still wr…`.
  - Otherwise:
    - When the saved is a fresh:
      - Calls `console.log(`image ${saved.image.name} is up to date with this worktree's box`)`.
    - Otherwise:
      - Calls `console.log(`saved image ${saved.image.name} in ${Math.round(saved.snapshotMs / 1000)}s…`.
  - Returns 0.
- Calls `readState<{ id: string }>("boat", worktree.key)`.
- When the known is missing:
  - Calls `console.log("this worktree has no sandbox")`.
  - Returns 0.
- Reads `action === "stop" ? provider.stop(known.id) : provider.destroy(known.id)`.
- If the action is "destroy", calls `fs.rmSync(path.join(cacheDir(), "boat", `${worktree.key}.json`), { force: true })`.
- Calls `console.log(`${action === "stop" ? "stopped" : "deleted"} ${known.id}`)`.
- Returns 0.

*Source: [cli.ts:616–637](../../../../../packages/vibestack/src/remote/cli.ts#L616-L637)*

### `stoppedToDelete(boxes, worktreeOf, exists, now, afterMs)`

Pure. The stopped sandboxes vibestack made that gc deletes: one whose worktree this machine no longer has, and any stopped longer than `afterMs`, another machine's too, when nothing can still collect a result or output from it. A running or idle sandbox is never one: it may hold a run, or a worktree's next command.

*Takes `boxes` (list of `BoxStatus`), `worktreeOf` (optional function returning text), `exists` (function returning yes/no flag), `now` (number), and `afterMs` (number); returns list of `BoxStatus`.*

Filters the boxes to items where `{ if (!box.detail.startsWith("vs ") || !/^stopped$…`.

*Source: [cli.ts:647–653](../../../../../packages/vibestack/src/remote/cli.ts#L647-L653)*

### `gc(args)`

Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc.

*Takes `args` (list of text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["gc"])
    s2["import(./provider.ts)"]
    s1 --> s2
    s3["loadMachine()"]
    s2 --> s3
    s4["Filters Object.entries(machine.providers) (([…"]
    s3 --> s4
    s5{"the boats' length is missing?"}
    s4 --> s5
    s6["Return 0"]
    s5 -- "Yes" --> s6
    s7["Set failed"]
    s5 --> s7
    s8["Builds path from cacheDir() / boat"]
    s7 --> s8
    s9["For each boat in boats"]
    s8 --> s9
    s10(["Return failed ? 1 : 0"])
    s9 --> s10
```

- Awaits `import("./provider.ts")`.
- Calls `loadMachine()`.
- Filters `Object.entries(machine.providers)` to items `([, config]) => config.kind === "boat"`.
- Returns 0 if the boats' length is missing.
- Sets the failed to 0.
- Builds a temporary path alongside the destination.
- Walks through each boat in the boats:
  - Calls `providerFor(machine, { provider: boat[0] })`.
  - Calls `(fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((name) => name.endsWith(".json")…`.
  - Helper **`destroy(id, what)`** — Delegates to `provider.destroy(id).then(() => { console.log(`deleted ${id} (${what})`); return true; …`.
  - Awaits `provider.list()`.
  - Sets the config to `boat[1]` when `boat[1].kind` is "boat", otherwise nothing (`null`).
  - Sets the after milliseconds to `(config?.deleteStoppedAfterHours ?? DELETE_STOPPED_AFTER_HOURS) * 3_600_000`.
  - Sets the recorded to `new Map(states.map((state) => [state.id, state]))`.
  - Sets the deleted to `new Set<string>()`.
  - Helper **`deleteStopped(box)`:**
    - Looks up the box's name in the recorded.
    - Helper **`check()`:**
      - Tries the following:
        - Awaits `(provider.destroyIfStopped ?? (async (id: string) => { await provider.destroy(id); retu…`.
        - If the done exists, calls `console.log(`deleted ${box.name} (${box.detail}, stopped)`)`.
        - Returns the done.
        If `error (error)` occurs:
          - Increments the failed.
          - Calls `note(`could not delete ${box.name}: ${(error as Error).message}`)`.
          - Returns false.
    - If the state is missing, delegates to `check()`.
    - Delegates to `withLocalLock(`boat-${path.basename(state.file, ".json")}`, async () => { if (!(await c…`.
  - Walks through each box in `stoppedToDelete(listed, (id) => recorded.get(id)?.worktree,…`:
    - When `await deleteStopped(box)`:
      - Adds its name to the deleted.
      - Removes its name from the recorded.
  - Calls `writeState("sweep", "boat", { at: Date.now() })`.
  - When `!(args.includes("--stopped"))`:
    - Walks through each state in `states.filter((known) => recorded.has(known.id))`:
      - If `!(state.worktree && fs.existsSync(state.worktree))`, if `await destroy(state.id, state.worktree ?? "unknown worktree")`, calls `fs.rmSync(state.file, { force: true })`.
    - Sets the known to `new Set(states.map((state) => state.id))`.
    - Filters the listed to items where its detail starts with "vs " and `!known.has(box.nam…`.
    - Walks through each box in the orphans:
      - When `args.includes("--yes")`:
        - Awaits `destroy(box.name, `${box.detail}, ${box.state}`)`.
      - Otherwise:
        - Calls `console.log(`unrecorded ${box.name} (${box.detail}, ${box.state})`)`.
    - If `orphans.length` and `!args.includes("--yes")`, calls `console.log("these sandboxes match no worktree on this machine; `vibestack-remote gc --…`.
- Returns `failed ? 1 : 0`.

*Source: [cli.ts:656–720](../../../../../packages/vibestack/src/remote/cli.ts#L656-L720)*

### `age(since)`

------------------------------------------------------------- runs

*Takes `since` (number); returns text.*

Takes the larger of `0` and `Math.round((Date.now() - since) / 60_000)`, then returns whether the minutes is below `120 ? `${minutes}m` : `${Math.round(minutes / 60)}h``.

*Source: [cli.ts:724–727](../../../../../packages/vibestack/src/remote/cli.ts#L724-L727)*

### `remoteWorktree(cwd)`

The worktree a question about runs on a box is asked in: one of a repository that runs remotely.

*Takes `cwd` (text); returns `Worktree`.*

Calls `requireWorktree(cwd)`, throws an error if `!readMarker(worktree)`, and returns the worktree.

*Source: [cli.ts:730–734](../../../../../packages/vibestack/src/remote/cli.ts#L730-L734)*

### `answered(ask, say)`

A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.

*Takes `ask` (function returning async number) and `say` (function returning text); asynchronously returns number.*

- Awaits `import("./client.ts")`.
- Tries the following:
  - Delegates to `ask()`.
  If `error (error)` occurs:
    - Throws `error` if `!(error instanceof Missing)`.
    - Calls `console.log(`${error.message}${say(error.why)}`)`.
    - Returns 0.

*Source: [cli.ts:737–746](../../../../../packages/vibestack/src/remote/cli.ts#L737-L746)*

### `runs(cwd)`

*Takes `cwd` (text); asynchronously returns number.*

Calls `remoteWorktree(cwd)` (The worktree a question about runs on a box is asked in: one of a repository that runs remotely.), awaits `import("./client.ts")`, and delegates to `answered(async () => { const jobs = await boxJobs(worktree); if (!jobs.length) { consol…` (A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.).

*Source: [cli.ts:748–761](../../../../../packages/vibestack/src/remote/cli.ts#L748-L761)*

### `pickJob(worktree, id, orFinished, resume)`

The run `id` names, else the newest live run, else (to follow one, never to drop one) the newest finished run. `resume`: wake a stopped sandbox to look.

*Takes `worktree` (`Worktree`), `id` (optional text), `orFinished` (yes/no flag), and `resume` (yes/no flag); asynchronously returns `JobListing`.*

- Awaits `import("./client.ts")`.
- Awaits `boxJobs(worktree, resume)`.
- Sets the job to `jobs.find((candidate) => candidate.runId === id)` when the ID exists, otherwise `jobs.findLast((candidate) =…`.
- Returns the job if the job exists.
- Throws an error if the ID exists.
- Throws an error.

*Source: [cli.ts:764–771](../../../../../packages/vibestack/src/remote/cli.ts#L764-L771)*

### `attach(args, cwd)`

*Takes `args` (list of text) and `cwd` (text); asynchronously returns number.*

- Awaits `import("./client.ts")`.
- Calls `remoteWorktree(cwd)` (The worktree a question about runs on a box is asked in: one of a repository that runs remotely.).
- Calls `option(args, "--tail")`.
- Throws an error ("--tail takes a number of lines") if the tail is set and `!/^\d+$/.test(tail)`.
- Delegates to `attachJob(worktree, await pickJob(worktree, args[0], true, true), tail === undefined ? …`.

*Source: [cli.ts:773–779](../../../../../packages/vibestack/src/remote/cli.ts#L773-L779)*

### `cancel(args, cwd)`

*Takes `args` (list of text) and `cwd` (text); asynchronously returns number.*

Awaits `import("./client.ts")`, calls `remoteWorktree(cwd)` (The worktree a question about runs on a box is asked in: one of a repository that runs remotely.), and delegates to `answered(async () => { const job = await pickJob(worktree, args[0], false, false); cons…` (A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.).

*Source: [cli.ts:781–790](../../../../../packages/vibestack/src/remote/cli.ts#L781-L790)*

### `pull(args, cwd)`

`vsr pull [glob...]`: the globs are relative to the current directory, as a shell's are.

*Takes `args` (list of text) and `cwd` (text); asynchronously returns number.*

- Calls `remoteWorktree(cwd)` (The worktree a question about runs on a box is asked in: one of a repository that runs remotely.).
- Finds the entry in the arguments where the glob starts with "/" or `glob.split("/").includes(…`.
- Throws an error if the bad exists.
- Joins `path.relative(fs.realpathSync(worktree.path), fs.realpathSync(cwd)).split(path.sep)` with "/".
- Awaits `import("./client.ts")`.
- Delegates to `pullOutputs(worktree, here ? args.map((glob) => `${here}/${glob}`) : args)`.

*Source: [cli.ts:793–800](../../../../../packages/vibestack/src/remote/cli.ts#L793-L800)*

### `main(argv, cwd?)`

------------------------------------------------------------- main

*Takes `argv` (list of text) and optional `cwd`; asynchronously returns number.*

```mermaid
flowchart TD
    s1(["main"])
    s2["Set arguments"]
    s1 --> s2
    s3["args.shift()"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Sets the arguments to `[...argv]`.
- Calls `args.shift()`.
- Tries the following:
  - Branches on the command:
    When `"exec"`:
      - Calls `args.shift()`.
      - Throws an error (`exec takes one of ${SHIMMED.join(", ")}`) if `!SHIMMED.includes(tool)`.
      - Delegates to `exec(tool, args, cwd)`.
    When `"run"`:
      - Delegates to `exec("vsr", args[0] === "--" ? args.slice(1) : args, cwd)`.
    When `"setup"`:
      - Delegates to `setup()`.
    When `"add"`:
      - Delegates to `add(args)`.
    When `"enable"`:
      - Delegates to `enable(args, cwd)` (------------------------------------------------------------- repository).
    When `"disable"`:
      - Delegates to `disable(cwd)`.
    When `"status"`:
      - Delegates to `status(cwd)` (Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`.).
    When `"stats"`:
      - Delegates to `stats(args, cwd)`.
    When `"doctor"`:
      - Delegates to `doctor(cwd)`.
    When `"shell"`:
      - Delegates to `shell(cwd)`.
    When `"runs"`:
    When `"attach"`:
    When `"cancel"`:
    When `"pull"`:
      - When `args.some((arg) => arg === "--help" || arg === "-h")`:
        - Calls `console.log(USAGE)`.
        - Returns 0.
      - Delegates to `{ runs: () => runs(cwd), attach: () => attach(args, cwd), cancel: () => cancel(args, cw…`.
    When `"stop"`:
    When `"destroy"`:
    When `"template"`:
      - Delegates to `boatAction(command, cwd, args)`.
    When `"gc"`:
      - Delegates to `gc(args)` (Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc.).
    When `undefined`:
    When `"help"`:
    When `"--help"`:
    When `"-h"`:
      - Calls `console.log(USAGE)`.
      - Returns 0.
    Default:
      - Calls `console.error(USAGE)`.
      - Returns 2.
  If `error (error)` occurs:
    - Calls `note((error as Error).message)`.
    - Returns whether the command is "exec" or the command is `"run" ? EXIT_UNAVAILABLE : 1`.

*Source: [cli.ts:804–836](../../../../../packages/vibestack/src/remote/cli.ts#L804-L836)*

### `(module top-level)`

If `process.argv[1]` and `fs.realpathSync(process.argv[1])` is `fs.realpathSync(fileURLToPath(import.meta.url))`, calls `main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error: unknow…`.

*Source: [cli.ts:838–843](../../../../../packages/vibestack/src/remote/cli.ts#L838-L843)*
