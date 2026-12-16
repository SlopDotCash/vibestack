# cli.ts

*Source: [packages/vibestack/src/remote/cli.ts](../../../../../packages/vibestack/src/remote/cli.ts) · TypeScript · rev `b1cdd0e27033`*

## Types & Contracts

- **`Install`** *(interface)* — Where the installed client was copied from, recorded by setup in the install dir. (readonly `source: string`, readonly `checkout: string`, readonly `version: string`) · [cli.ts:139](../../../../../packages/vibestack/src/remote/cli.ts#L139)

## Behavior

### `dim(text)`

*Takes `text` (`string`); returns `string`.*

Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

*Source: [cli.ts:20](../../../../../packages/vibestack/src/remote/cli.ts#L20)*

### `note(text)`

*Takes `text` (`string`).*

Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

*Source: [cli.ts:21](../../../../../packages/vibestack/src/remote/cli.ts#L21)*

### `probePnpmInLoginShell()`

*Returns `string`.*

- Sets `loginShell` to `process.env.SHELL?.trim() || "sh"`.
- Calls `spawnSync(loginShell, ["-lc", "command -v pnpm"], { encoding: "utf8" })` (as `primary`).
- If `primary.status` is `0` and `primary.stdout.trim()`, returns the result of `primary.stdout.trim()`.
- **If** `loginShell` is not "sh":
  - Calls `spawnSync("sh", ["-lc", "command -v pnpm"], { encoding: "utf8" })` (as `fallback`).
  - If `fallback.status` is `0`, returns the result of `fallback.stdout.trim()`.
- Returns `""`.

*Source: [cli.ts:22–31](../../../../../packages/vibestack/src/remote/cli.ts#L22-L31)*

### `shareDir()`

Returns the result of `path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share"), "vib…`.

*Source: [cli.ts:34](../../../../../packages/vibestack/src/remote/cli.ts#L34)*

### `binDir()`

Returns `process.env.VIBESTACK_BIN_DIR || path.join(os.homedir(), ".local", "bin")`.

*Source: [cli.ts:35](../../../../../packages/vibestack/src/remote/cli.ts#L35)*

### `USAGE`

*Returns `"usage: vibestack-remote <command> (or: vibestack remote <command>)\n\nRun builds, tests, model checking and dev servers on remote boxes while your\nagents keep running here. pnpm…`.*

Sets `USAGE` to ``usage: vibestack-remote <command> (or: vibestack remote <command>) Run builds, tes…`.

*Source: [cli.ts:37–75](../../../../../packages/vibestack/src/remote/cli.ts#L37-L75)*

### `option(args, name)`

*Takes `args` (`string[]`) and `name` (`string`); returns `string | undefined`.*

- Calls `args.indexOf(name)` (as `index`).
- Returns `undefined` if `index` is below `0`.
- Calls `args.splice(index, 2)` (as `[, value]`).
- Throws `Error` (``${name} needs a value``) if `value` is missing.
- Returns `value`.

*Source: [cli.ts:77–83](../../../../../packages/vibestack/src/remote/cli.ts#L77-L83)*

### `gb(bytes)`

*Takes `bytes` (`number`); returns `string`.*

Returns ``${(bytes / GB).toFixed(1)} GB``.

*Source: [cli.ts:86](../../../../../packages/vibestack/src/remote/cli.ts#L86)*

### `planLine(plan)`

*Takes `plan` (`BoatPlan`); returns `string`.*

Returns ``${plan.plan ?? "unknown plan"}, ${plan.activeSandboxes ?? "?"} of ${plan.maxActiveSandbo…`.

*Source: [cli.ts:90–91](../../../../../packages/vibestack/src/remote/cli.ts#L90-L91)*

### `largestBoat(available, maxType?)`

The largest boat type the plan allows, within `maxType`.

*Takes `available` (`readonly BoatType[]`) and optional `maxType` (`BoatType`); returns `{ type: BoatType; memoryGb: number; cpus: number; rate?: number; } | null`.*

Returns `BOAT_TYPES.slice(0, BOAT_TYPES.findIndex((t) => t.type === maxType) + 1).filter((t) => av…`.

*Source: [cli.ts:94–96](../../../../../packages/vibestack/src/remote/cli.ts#L94-L96)*

### `providerConfig(machine, marker)`

*Takes `machine` (`MachineConfig`) and `marker` (`RepoMarker | null`); asynchronously returns `Promise<ProviderConfig>`.*

Awaits `import("./provider.ts")` (as `{ providerFor }`), then returns `machine.providers[providerFor(machine, marker).name]`.

*Source: [cli.ts:98–101](../../../../../packages/vibestack/src/remote/cli.ts#L98-L101)*

### `requireWorktree(cwd)`

*Takes `cwd` (`string`); returns `Worktree`.*

Calls `findWorktree(cwd)` (as `worktree`), throws `Error` (`"not inside a git worktree"`) if `worktree` is missing or false, and returns `worktree`.

*Source: [cli.ts:103–107](../../../../../packages/vibestack/src/remote/cli.ts#L103-L107)*

### `exec(tool, args, cwd)`

*Takes `tool` (`Tool`), `args` (`string[]`), and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `remoteOff()` (as `off`).
- Sets `local` to `() => (tool === "vsr" ? runLocal(args, cwd) : runLocal([tool === "pnpx" ? "pnpx" : …`.
- Sets `builtin` to `null`.
- Tries to updates `builtin = route(tool, args, () => { throw NEEDS_PROJECT; })`; if that fails, throws `error` if `error` is not `NEEDS_PROJECT`.
- If `builtin?.where` is "runner", returns the result of `main([builtin.command, ...builtin.args], cwd)` — ------------------------------------------------------------- main.
- If `builtin?.where` is "local" or `off`, returns the result of `local()`.
- Sets `common` to `process.env.VIBESTACK_REMOTE_COMMON`.
- If `common` and `!readMarker({ commonDir: common })`, returns the result of `local()`.
- Calls `findWorktree(cwd)` (as `worktree`).
- If `worktree` is missing or false or `!readMarker(worktree)`, returns the result of `local()`.
- Calls `readProjectLayers(worktree)` (as `layers`).
- Sets `decision` to `builtin ?? route(tool, args, (script) => requirementsFor(layers, script))`.
- If `decision.where` is "runner", returns the result of `main([decision.command, ...decision.args], cwd)` — ------------------------------------------------------------- main.
- If `off` or `decision.where` is "local", returns the result of `local()`.
- Awaits `import("./client.ts")` (as `{ runRemote }`).
- Returns the result of `runRemote({ argv: decision.argv, script: decision.script, worktree, cwd, env: process.e…`.

*Source: [cli.ts:113–134](../../../../../packages/vibestack/src/remote/cli.ts#L113-L134)*

### `readInstall()`

*Returns `Install | null`.*

- Tries to returns the result of `JSON.parse(fs.readFileSync(path.join(shareDir(), "current", "source.json"), "utf8"))`; if that fails, returns `null`.

*Source: [cli.ts:141–143](../../../../../packages/vibestack/src/remote/cli.ts#L141-L143)*

### `clientFiles(dir)`

What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim.

*Takes `dir` (`string`); returns `any[]`.*

Returns the result of `[ ...fs.readdirSync(dir).filter((name) => /\.(?:ts|js|sh)$/.test(name) && !name.endsWit…`.

*Source: [cli.ts:146–148](../../../../../packages/vibestack/src/remote/cli.ts#L146-L148)*

### `withBlock(text, start, end, block)`

`text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.

*Takes `text` (`string`), `start` (`string`), `end` (`string`), and `block` (`string`); returns `string`.*

Calls `text.indexOf(start)` (as `at`), calls `text.indexOf(end, at)` (as `until`), returns `text.slice(0, at) + block + text.slice(until + end.length)` if `at` is at least `0` and `until` exceeds `at`, and returns ``${text}${text && !text.endsWith("\n") ? "\n" : ""}${block}\n``.

*Source: [cli.ts:160–165](../../../../../packages/vibestack/src/remote/cli.ts#L160-L165)*

### `withShellBlock(text, bin)`

*Takes `text` (`string`) and `bin` (`string`); returns `string`.*

Calls `shellQuote([bin])` (as `quoted`), then returns the result of `withBlock(text, SHELL_BLOCK_START, SHELL_BLOCK_END, [ SHELL_BLOCK_START, `__vs_bin=${qu…` — `text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.

*Source: [cli.ts:167–177](../../../../../packages/vibestack/src/remote/cli.ts#L167-L177)*

### `AGENT_GUIDANCE`

What every agent on this machine is told, in its own global instructions, about repositories whose commands run on boxes.

*Returns `"<!-- >>> vibestack remote >>> -->\n## Remote boxes (vibestack-remote)\n\nWhere `vibestack-remote status` says `enabled`, `pnpm`/`npx`/`pnpx`/`vsr` run builds, tests and proofs on…`.*

Sets `AGENT_GUIDANCE` to ``${AGENT_BLOCK_START} ## Remote boxes (vibestack-remote) Where \`vibestack-remote s…`.

*Source: [cli.ts:182–190](../../../../../packages/vibestack/src/remote/cli.ts#L182-L190)*

### `withAgentBlock(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `withBlock(text, AGENT_BLOCK_START, AGENT_BLOCK_END, AGENT_GUIDANCE)` — `text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.

*Source: [cli.ts:192](../../../../../packages/vibestack/src/remote/cli.ts#L192)*

### `agentInstructions()`

The global instruction file each agent installed here reads: Claude Code's, Codex's (its override when it has one) and Gemini's, which Antigravity shares.

*Returns `string[]`.*

Calls `os.homedir()` (as `home`), sets `codex` to `process.env.CODEX_HOME || path.join(home, ".codex")`, and returns the result of `[ path.join(process.env.CLAUDE_CONFIG_DIR || path.join(home, ".claude"), "CLAUDE.md"), …`.

*Source: [cli.ts:195–203](../../../../../packages/vibestack/src/remote/cli.ts#L195-L203)*

### `routeAgents()`

Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are.

*Returns `string[]`.*

Returns the result of `agentInstructions().filter((file) => { try { const before = fs.existsSync(file) ? fs.re…`.

*Source: [cli.ts:206–218](../../../../../packages/vibestack/src/remote/cli.ts#L206-L218)*

### `routeShells()`

Writes the shim block into zsh's file for every shell and bash's login file; says which it changed.

*Returns `string[]`.*

Calls `os.homedir()` (as `home`), sets `files` to `[path.join(home, ".zshenv"), path.join(home, fs.existsSync(path.join(home, ".bash_p…`, and returns the result of `files.filter((file) => { const before = fs.existsSync(file) ? fs.readFileSync(file, "ut…`.

*Source: [cli.ts:221–230](../../../../../packages/vibestack/src/remote/cli.ts#L221-L230)*

### `setup()`

*Asynchronously returns `Promise<number>`.*

- Awaits `import("./agent.ts")` (as `{ agentDigest }`).
- Calls `readInstall()` (as `installed`).
- Sets `source` to `HERE.startsWith(shareDir()) && installed && fs.existsSync(installed.source) ? insta…`.
- Calls `clientFiles(source)` — What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim. (as `files`).
- Calls `agentDigest(files)` (as `version`).
- Calls `path.join(shareDir(), version)` (as `target`).
- Calls `fs.mkdirSync(target, { recursive: true })`.
- **If** `source` is not `target`:
  - **For each `file` in `files`:**
    - Calls `fs.copyFileSync(file, path.join(target, path.basename(file)))`.
- Calls `fs.writeFileSync(path.join(target, "source.json"), JSON.stringify({ source, checkout: f…`.
- Calls `path.join(shareDir(), "current")` (as `current`).
- Sets `nextCurrent` to ``${current}.next.${process.pid}.${randomBytes(4).toString("hex")}``.
- **Tries the following:**
  - Calls `fs.symlinkSync(target, nextCurrent)`.
  - Calls `fs.renameSync(nextCurrent, current)`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(nextCurrent, { force: true })`.
    - Throws `error`.
- Sets `versionCutoff` to `Date.now() - 7 * 24 * 60 * 60 * 1000`.
- **Tries the following:**
  - **For each `dirEntry` in `fs.readdirSync(shareDir(), { withFileTypes: true })`:**
    - If `dirEntry.name` is `version` or `dirEntry.name` is "current", skips to the next iteration.
    - Calls `path.join(shareDir(), dirEntry.name)` (as `oldPath`).
    - Calls `fs.lstatSync(oldPath, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` and `stat.mtimeMs` is below `versionCutoff`, calls `fs.rmSync(oldPath, { recursive: true, force: true })`.
  **On failure:** handles it with ``.
- Sets `entry` to `"cli.ts"` when `fs.existsSync(path.join(current, "cli.ts"))`, otherwise `"cli.js"`.
- Calls `fs.readFileSync(path.join(source, "shim.sh"), "utf8") .replaceAll("__NODE__", process.e…` (as `shim`).
- Calls `fs.mkdirSync(binDir(), { recursive: true })`.
- Calls `path.join(binDir(), "vibestack-remote")` (as `admin`).
- If `!fs.existsSync(admin)` or `fs.readFileSync(admin, "utf8").includes("vibestack remote shim")`, calls `fs.writeFileSync(admin, `#!/bin/sh\n# vibestack remote shim: generated by \`vibestack r…`.
- **For each `tool` in `SHIMMED`:**
  - Calls `path.join(binDir(), tool)` (as `file`).
  - **If** `fs.existsSync(file)` and `!fs.readFileSync(file, "utf8").includes("vibestack remote shim")`:
    - Calls `note(`${file} exists and is not a vibestack shim; leaving it alone`)`.
    - Skips to the next iteration.
  - Calls `fs.writeFileSync(file, shim, { mode: 0o755 })`.
- Calls `routeShells()` — Writes the shim block into zsh's file for every shell and bash's login file; says which it changed. (as `routed`).
- If `routed.length`, calls `console.log(`pnpm, npx, pnpx and vsr now reach the shims in every shell: ${routed.map((…`.
- Calls `routeAgents()` — Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are. (as `told`).
- If `told.length`, calls `console.log(`agents learn how to use the boxes from: ${told.map((file) => file.replace(…`.
- Calls `probePnpmInLoginShell()` (as `resolved`).
- Calls `console.log(`installed the client from ${source} in ${target}`)`.
- Calls `console.log(`shims: ${SHIMMED.map((tool) => path.join(binDir(), tool)).join(", ")}; man…`.
- If `resolved` is not `path.join(binDir(), "pnpm")`, calls `console.log(`\nnote: \`pnpm\` resolves to ${resolved || "nothing"} in a login shell; pu…`.
- Calls `loadMachine()` (as `machine`).
- If `!Object.keys(machine.providers).length`, calls `console.log("\nnext: `vibestack-remote add boat` (or `add ssh <host>`), then `vibestack…`.
- Returns `0`.

*Source: [cli.ts:232–289](../../../../../packages/vibestack/src/remote/cli.ts#L232-L289)*

### `run(command, args, options?)`

------------------------------------------------------------- providers

*Takes `command` (`string`), `args` (`string[]`), and optional `options` (`{ shell?: boolean }`); returns `Promise<number>`.*

Returns `new Promise((resolve) => { const child = spawn(command, args, { stdio: "inherit", shell: …`.

*Source: [cli.ts:293–299](../../../../../packages/vibestack/src/remote/cli.ts#L293-L299)*

### `add(args)`

*Takes `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Calls `args.shift()` (as `kind`).
- **If** `kind` is "boat":
  - Awaits `import("./boat.ts")` (as `{ boatPlan }`).
  - Calls `option(args, "--max-type")` (as `maxType`).
  - Calls `option(args, "--idle-minutes")` (as `idle`).
  - Sets `name` to `option(args, "--name") ?? "boat"`.
  - **If** `spawnSync("boat", ["--version"], { stdio: "ignore" }).status` is not `0`:
    - Calls `console.log("installing the boat CLI from https://boat.dev/install")`.
    - Awaits `run("sh", ["-c", "curl -fsSL https://boat.dev/install | sh"])` — ------------------------------------------------------------- providers.
    - **If** `spawnSync("boat", ["--version"], { stdio: "ignore" }).status` is not `0`:
      - Calls `console.error("the boat CLI did not install")`.
      - Returns `1`.
  - **If** `spawnSync("boat", ["limits", "--json"], { stdio: "ignore" }).status` is not `0`:
    - Calls `console.log("logging in to boat.dev in your browser")`.
    - Returns `1` if `await run("boat", ["login"])` is not `0`.
  - Throws `Error` if `maxType` and `!BOAT_TYPES.some((t) => t.type === maxType)`.
  - Awaits `boatPlan()` (as `plan`).
  - Sets `chosen` to `BOAT_TYPES.find((t) => t.type === maxType) ?? largestBoat(plan.available)`.
  - Awaits `withLocalLock("machine-config", () => { const machine = loadMachine(); const previous =…`.
  - Calls `console.log(`provider ${name}: boat.dev sandboxes, one per worktree${chosen ? `, up to …`.
  - Calls `console.log(`plan: ${planLine(plan)}`)`.
  - Returns `0`.
- **If** `kind` is "ssh":
  - Awaits `import("./ssh.ts")` (as `{ sshRun }`).
  - Calls `args.shift()` (as `host`).
  - Throws `Error` if `host` is missing or false.
  - Sets `providerName` to `option(args, "--provider") ?? "pool"`.
  - Sets `name` to `option(args, "--name") ?? host.replace(/[^A-Za-z0-9._-]/g, "-")`.
  - Calls `option(args, "--user")` (as `user`).
  - Calls `option(args, "--port")` (as `port`).
  - Calls `option(args, "--identity")` (as `identityFile`).
  - Awaits `withLocalLock("machine-config", () => { const machine = loadMachine(); const existing =…`.
  - Awaits `sshRun({ host, port: port ? Number(port) : null, user: user ?? null, identityFile: iden…` (as `probe`).
  - Calls `console.log(probe.code === 0 ? `box ${name}: ${probe.stdout.toString().trim().split("\n…`.
  - Returns `0`.
- Throws `Error`.

*Source: [cli.ts:301–358](../../../../../packages/vibestack/src/remote/cli.ts#L301-L358)*

### `enable(args, cwd)`

------------------------------------------------------------- repository

*Takes `args` (`string[]`) and `cwd` (`string`); returns `number`.*

- Calls `requireWorktree(cwd)` (as `worktree`).
- Calls `option(args, "--provider")` (as `provider`).
- Calls `option(args, "--box")` (as `box`).
- Calls `option(args, "--config")` (as `config`).
- Calls `loadMachine()` (as `machine`).
- Sets `name` to `provider ?? machine.defaultProvider`.
- Throws `Error` if `name` is missing or false or `!machine.providers[name]`.
- Sets `project` to `config ? parseRemoteProject((JSON.parse(fs.readFileSync(config, "utf8")) as { remot…`.
- Calls `writeMarker(worktree, { ...readMarker(worktree), provider: name, ...(box ? { box } : {}…`.
- Calls `console.log(`enabled: pnpm, npx and pnpx in every worktree of ${path.basename(path.dirn…`.
- If `project`, calls `console.log(`remote config from ${config} applies to every worktree; a branch's own vib…`.
- If `probePnpmInLoginShell()` is not `path.join(binDir(), "pnpm")`, calls `console.log("note: the shims are not first on PATH yet; run `vibestack-remote setup`")`.
- Returns `0`.

*Source: [cli.ts:362–378](../../../../../packages/vibestack/src/remote/cli.ts#L362-L378)*

### `disable(cwd)`

*Takes `cwd` (`string`); returns `number`.*

Calls `requireWorktree(cwd)` (as `worktree`), calls `writeMarker(worktree, null)`, calls `console.log("disabled: commands in this repository run locally")`, and returns `0`.

*Source: [cli.ts:380–385](../../../../../packages/vibestack/src/remote/cli.ts#L380-L385)*

### `boatSync(args)`

`boat` with JSON output, without its self-update.

*Takes `args` (`readonly string[]`); returns `{ code: any; stdout: any; stderr: any; }`.*

Calls `spawnSync("boat", [...args], { encoding: "utf8", timeout: 30_000, env: { ...process.env…` (as `out`), then returns `{ code: out.status ?? 1, stdout: out.stdout ?? "", stderr: out.stderr ?? "" }`.

*Source: [cli.ts:390–393](../../../../../packages/vibestack/src/remote/cli.ts#L390-L393)*

### `status(cwd)`

Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`.

*Takes `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `requireWorktree(cwd)` (as `worktree`).
- Calls `readMarker(worktree)` (as `marker`).
- Calls `console.log(`worktree ${worktree.path}`)`.
- Calls `console.log(`remote ${marker ? `enabled (${marker.provider ?? "default provider"})` : "…`.
- Returns `0` if `marker` is missing or false.
- Runs `import("./agent.ts")` and `import("./boat.ts")` and `import("./client.ts")` and `import("./ssh.ts")` concurrently (as `[{ agentDigest, agentFiles }, { boatPla…`).
- Sets `agentCommand` to ``node=.vibestack/node/bin/node; d=.vibestack/agent/${agentDigest(agentFiles())}; te…`.
- Sets `out` to `undefined`.
- **If** `(await providerConfig(loadMachine(), marker)).kind` is "boat":
  - Calls `console.log(`plan ${planLine(await boatPlan())}`)`.
  - Runs `import("./provider.ts")` and `import("./image.ts")` concurrently (as `[{ providerFor }, { describeImage }]`).
  - Calls `describeImage(providerFor(loadMachine(), marker).name, worktree)` (as `image`).
  - Calls `console.log(`image ${image.line}`)`.
  - If `image.failure`, calls `console.log(` ${image.failure}`)`.
  - Calls `readState<{ id: string; type?: BoatType }>("boat", worktree.key)` (as `known`).
  - **If** `known` is missing or false:
    - Calls `console.log("sandbox no sandbox yet (created on the first command)")`.
    - Returns `0`.
  - Sets `info` to `jsonValues(boatSync(["info", known.id, "--json"]).stdout)[0]`.
  - Calls `String(findKey(info, "state") ?? "unknown")` (as `state`).
  - Calls `BOAT_ON.test(state)` (as `active`).
  - Sets `autoStop` to `findKey(info, "archiveAfter")` when `active`, otherwise `undefined`.
  - Calls `console.log(`sandbox ${known.id} ${String(findKey(info, "type") ?? known.type ?? "")}, …`.
  - Returns `0` if `active` is missing or false.
  - Updates `out = boatSync(["ssh", known.id, agentCommand])`.
- **Otherwise:**
  - Awaits `acquireBox(worktree)` (as `{ box, provider }`).
  - Calls `console.log(`box ${box.name} via ${provider.name} (${destination(box.ssh)})`)`.
  - Awaits `sshRun(box.ssh, agentCommand, { timeoutMs: 30_000 })` (as `result`).
  - Updates `out = { ...result, stdout: result.stdout.toString() }`.
- **If** `out.code` is not `0` or `out.stdout.trim()` is "missing":
  - Calls `console.log(out.code === 0 ? "agent not installed yet (runs on the first command)" : `a…`.
  - Returns `0`.
- Calls `JSON.parse(out.stdout)` (as `info`).
- Calls `console.log(`machine ${info.hostname} ${info.arch}, ${info.cpus} cpus, load ${info.load…`.
- Calls `console.log(`memory ${gb(info.availableBytes)} free of ${gb(info.capacityBytes)}; disk …`.
- Calls `console.log(`running ${info.runs.length ? "" : "nothing"}`)`.
- **For each `r` in `info.runs`:**
  - Calls `console.log(` ${gb(r.rssBytes).padStart(8)} of ${gb(r.reservedBytes).padEnd(8)} ${Math.…`.
- Returns `0`.

*Source: [cli.ts:396–447](../../../../../packages/vibestack/src/remote/cli.ts#L396-L447)*

### `readRuns()`

*Returns `(RunRecord & { repo?: string; })[]`.*

Calls `path.join(cacheDir(), "runs.jsonl")` (as `file`), returns `[]` if `!fs.existsSync(file)`, and returns the result of `fs.readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((line) => { try { ret…`.

*Source: [cli.ts:449–453](../../../../../packages/vibestack/src/remote/cli.ts#L449-L453)*

### `quantile(values, q)`

*Takes `values` (`number[]`) and `q` (`number`); returns `number`.*

Calls `[...values].sort((a, b) => a - b)` (as `sorted`), then returns `sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0`.

*Source: [cli.ts:455–458](../../../../../packages/vibestack/src/remote/cli.ts#L455-L458)*

### `completedPeaks(runs)`

*Takes `runs` (`readonly Pick<RunRecord, "outcome" | "peakBytes" | "swapPea…`); returns `number[]`.*

Returns the result of `runs.filter((r) => r.outcome !== "oom" && r.outcome !== "cancelled") .map((r) => r.peak…`.

*Source: [cli.ts:460–463](../../../../../packages/vibestack/src/remote/cli.ts#L460-L463)*

### `suggestLimit(runs, largestBoxBytes)`

Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted.

*Takes `runs` (`readonly Pick<RunRecord, "outcome" | "peakBytes" | "swapPea…`) and `largestBoxBytes` (`number | null`); returns `{ gb: number; capped: boolean; } | null`.*

- Calls `completedPeaks(runs)` (as `completed`).
- Calls `Math.max(0, ...runs.filter((r) => r.outcome === "oom" && r.oomCause !== "slice").map((r…` (as `oomLimit`).
- Returns `null` if `completed.length` is missing or false and `oomLimit` is missing or false.
- Calls `Math.max(1, Math.ceil((Math.max(quantile(completed, 0.95), oomLimit) * 1.3) / GB))` (as `wanted`).
- Sets `cap` to `Math.max(1, Math.floor((largestBoxBytes * FIT) / GB))` when `largestBoxBytes`, otherwise `Infinity`.
- Returns `{ gb: Math.min(wanted, cap), capped: wanted > cap }`.

*Source: [cli.ts:469–476](../../../../../packages/vibestack/src/remote/cli.ts#L469-L476)*

### `largestBox(worktree, runs)`

The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen.

*Takes `worktree` (`Worktree | null`) and `runs` (`readonly RunRecord[]`); asynchronously returns `Promise<{ bytes: number; name: string; } | null>`.*

- Sets `config` to `await providerConfig(loadMachine(), readMarker(worktree))` when `worktree`, otherwise `null`.
- **If** `config?.kind` is "boat":
  - Awaits `import("./boat.ts")` (as `{ boatPlan }`).
  - Calls `largestBoat((await boatPlan()).available, config.maxType)` — The largest boat type the plan allows, within `maxType`. (as `top`).
  - Returns `top && { bytes: top.memoryGb * GB, name: `boat ${top.type}` }`.
- Calls `Math.max(0, ...runs.map((r) => r.boxMemoryBytes))` (as `seen`).
- Returns `seen ? { bytes: seen, name: "the largest box" } : null`.

*Source: [cli.ts:479–488](../../../../../packages/vibestack/src/remote/cli.ts#L479-L488)*

### `stats(args, cwd)`

*Takes `args` (`string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `findWorktree(cwd)` (as `worktree`).
- Calls `args.includes("--write")` (as `write`).
- Calls `readRuns().filter((r) => !worktree || r.repo === worktree.repoKey)` (as `runs`).
- **If** `runs.length` is missing or false:
  - Calls `console.log("no remote runs recorded yet")`.
  - Returns `0`.
- Sets `groups` to `new Map<string, typeof runs>()`.
- **For each `r` in `runs`:**
  - Sets `name` to `r.script ?? r.argv.slice(0, 2).join(" ")`.
  - Calls `groups.get(name)` (as `group`).
  - **If** `group` is missing or false:
    - Updates `group = []`.
    - Saves `name` in `groups`.
  - Appends `r` to `group`.
- Awaits `largestBox(worktree && readMarker(worktree) ? worktree : null, runs)` — The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen. (as `largest`).
- Calls `console.log(`${"command".padEnd(24)} ${"runs".padStart(5)} ${"oom".padStart(4)} ${"p95 …`.
- Sets `commands` to `{}`.
- Sets `capped` to `false`.
- **For each `[name, list]` in `[...groups].sort()`:**
  - Calls `completedPeaks(list)` (as `peaks`).
  - Calls `suggestLimit(list, largest?.bytes ?? null)` — Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted. (as `suggestion`).
  - Updates `capped ||= Boolean(suggestion?.capped)`.
  - Sets `script` to `list.find((r) => r.script)?.script`.
  - If `suggestion` and `script`, updates `commands[script] = { memoryGb: suggestion.gb }`.
  - Calls `console.log(`${name.slice(0, 24).padEnd(24)} ${String(list.length).padStart(5)} ${Strin…`.
- If `capped` and `largest`, calls `console.log(`\ncapped at ${Math.floor((largest.bytes * FIT) / GB)} GB, ${FIT * 100}% of…`.
- Returns `0` if `!Object.keys(commands).length`.
- **If** `write` and `worktree`:
  - Calls `path.join(worktree.path, "vibestack.json")` (as `file`).
  - Sets `config` to `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, u…`.
  - Sets `remote` to `config.remote ?? {}`.
  - Sets `existing` to `remote.commands ?? {}`.
  - **For each `[name, value]` in `Object.entries(commands)`:**
    - Updates `existing[name] = { ...existing[name], ...value }`.
  - Updates `config.remote = { ...remote, commands: existing }`.
  - Calls `fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n")`.
  - Calls `console.log(`\nwrote remote.commands memory limits to ${file}`)`.
- **Otherwise:**
  - Calls `console.log(`\nfor vibestack.json (or run with --write):\n${JSON.stringify({ remote: { …`.
- Returns `0`.

*Source: [cli.ts:490–534](../../../../../packages/vibestack/src/remote/cli.ts#L490-L534)*

### `turboPassesChrome(worktree)`

Whether the worktree's turbo.json lets CHROME, the browser the box runs page explores in, reach the tasks it starts; true with none or a loose one.

*Takes `worktree` (`string`); returns `boolean`.*

- Sets `config` to `undefined`.
- Tries to updates `config = JSON.parse(fs.readFileSync(path.join(worktree, "turbo.json"…`; if that fails, returns `true`.
- Returns `config.envMode === "loose" || (Array.isArray(config.globalPassThroughEnv) && config.globa…`.

*Source: [cli.ts:537–541](../../../../../packages/vibestack/src/remote/cli.ts#L537-L541)*

### `doctor(cwd)`

*Takes `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Runs `import("./agent.ts")` and `import("./boat.ts")` and `import("./client.ts")` and `import("./ssh.ts")` concurrently (as `[{ agentDigest }, { boatPlan }, { acqui…`).
- Sets `failed` to `0`.
- Sets `check` to `(ok: boolean, label: string, detail = "") => { if (!ok) failed++; console.log(`${ok…`.
- Calls `probePnpmInLoginShell()` (as `resolved`).
- Calls `check(resolved === path.join(binDir(), "pnpm"), "pnpm shim first on PATH", resolved || …`.
- Calls `readInstall()` (as `install`).
- Sets `stale` to `install !== null && fs.existsSync(install.source) && agentDigest(clientFiles(instal…`.
- Calls `check(fs.existsSync(path.join(shareDir(), "current")) && !stale, "client installed", st…`.
- Calls `loadMachine()` (as `machine`).
- Returns `1` if `!check(Object.keys(machine.providers).length > 0, "provider configured", Object.keys(machine.providers).join(", ") || "run `vibestack-remot…`.
- Calls `findWorktree(cwd)` (as `worktree`).
- **If** `worktree` is missing or false:
  - Calls `console.log("- not in a git worktree; skipping repository checks")`.
  - Returns `failed ? 1 : 0`.
- Calls `readMarker(worktree)` (as `marker`).
- Returns `1` if `!check(Boolean(marker), "repository enabled", marker ? marker.provider ?? machine.defaultProvider : "run `vibestack-remote enable`")`.
- **Tries the following:**
  - Sets `raw` to `fs.existsSync(path.join(worktree.path, "vibestack.json")) ? (JSON.parse(fs.readFile…`.
  - If `raw` is present, calls `parseRemoteProject(raw, "vibestack.json: remote", "strict")`.
  **If `error (error)` occurs:**
    - Calls `check(false, "vibestack.json remote", (error as Error).message)`.
- Calls `readProjectLayers(worktree)` (as `layers`).
- Calls `requirementsFor(layers, null)` (as `needs`).
- Calls `boxRequirements(layers)` (as `largestNeed`).
- Calls `check(true, "project requirements", `${gb(needs.memoryBytes)} per run, ${gb(largestNeed…`.
- If `!turboPassesChrome(worktree.path)`, calls `console.log("- note: turbo.json runs tasks in strict env mode without CHROME in globalP…`.
- Awaits `providerConfig(machine, marker)` (as `config`).
- **If** `config.kind` is "boat":
  - Awaits `boatPlan()` (as `plan`).
  - Calls `check(plan.maxActiveSandboxes !== null, "boat plan", plan.maxActiveSandboxes !== null ?…`.
  - Calls `largestBoat(plan.available, config.maxType)` — The largest boat type the plan allows, within `maxType`. (as `top`).
  - Sets `fits` to `top !== null && largestNeed.memoryBytes <= top.memoryGb * GB * FIT`.
  - Calls `check(top !== null, "largest box", `${top ? `${top.type} (${top.memoryGb} GB)` : "none …`.
  - Runs `import("./provider.ts")` and `import("./image.ts")` concurrently (as `[{ providerFor }, { describeImage }]`).
  - Calls `describeImage(providerFor(machine, marker).name, worktree)` (as `image`).
  - Calls `check(image.failure === null, "image for new sandboxes", image.failure ? `${image.failu…`.
- Sets `acquired` to `undefined`.
- **Tries the following:**
  - Updates `acquired = await acquireBox(worktree)`.
  **If `error (error)` occurs:**
    - Calls `check(false, "box", (error as Error).message)`.
    - Returns `1`.
- Awaits `sshRun(acquired.box.ssh, "uname -m; nproc; .vibestack/node/bin/node -v 2>/dev/null || e…` (as `probe`).
- Returns `1` if `!check(probe.code === 0, "ssh to box", probe.code === 0 ? `${acquired.box.name} (${destination(acquired.box.ssh)})` : probe.stderr.trim())`.
- Calls `probe.stdout.toString().trim().split("\n")` (as `[arch, cpus, node, scope, linger]`).
- Calls `check(arch === "x86_64", "box architecture", `${arch} with ${cpus} cpus${arch === "x86_…`.
- Calls `check(node !== "no-node", "box toolchain", node === "no-node" ? "bootstraps on the firs…`.
- Sets `limits` to `"off (no linger)"` when `linger` is not "linger", otherwise `scope === "scoped" ? "systemd user scopes…`.
- Calls `check(limits === "systemd user scopes" || node === "no-node", "per-run memory limits", …`.
- Calls `spawnSync("gh", ["auth", "token"], { encoding: "utf8" })` (as `token`).
- Calls `console.log(token.status === 0 ? "✓ GitHub token for the box's fetches from origin: gh …`.
- Returns `failed ? 1 : 0`.

*Source: [cli.ts:543–605](../../../../../packages/vibestack/src/remote/cli.ts#L543-L605)*

### `shell(cwd)`

*Takes `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Runs `import("./client.ts")` and `import("./ssh.ts")` concurrently (as `[{ acquireBox }, { destination, sshOpti…`).
- Calls `requireWorktree(cwd)` (as `worktree`).
- Awaits `acquireBox(worktree)` (as `{ box }`).
- Calls `path.relative(worktree.path, cwd)` (as `rel`).
- Sets `command` to ``cd ${shellQuote([path.join(worktree.path, rel)])} 2>/dev/null || cd ~/vs/${worktre…`.
- Returns the result of `run("ssh", [...sshOptions(box.ssh), "-t", destination(box.ssh), command])` — ------------------------------------------------------------- providers.

*Source: [cli.ts:607–614](../../../../../packages/vibestack/src/remote/cli.ts#L607-L614)*

### `boatAction(action, cwd, args)`

*Takes `action` (`"stop" | "destroy" | "template"`), `cwd` (`string`), and `args` (`readonly string[]`); asynchronously returns `Promise<number>`.*

- Runs `import("./provider.ts")` and `import("./client.ts")` and `import("./image.ts")` concurrently (as `[{ providerFor }, { sealBox }, { saveIm…`).
- Calls `requireWorktree(cwd)` (as `worktree`).
- Calls `loadMachine()` (as `machine`).
- Calls `providerFor(machine, readMarker(worktree))` (as `provider`).
- **If** `action` is "template":
  - Awaits `saveImage({ provider, worktree, seal: () => sealBox(worktree), force: !args.includes("-…` (as `saved`).
  - **If** `saved.kind` is "busy":
    - Calls `console.log(`not saved: ${saved.jobs} run${saved.jobs === 1 ? " is" : "s are"} still wr…`.
  - **Otherwise:**
    - **If** `saved.kind` is "fresh":
      - Calls `console.log(`image ${saved.image.name} is up to date with this worktree's box`)`.
    - **Otherwise:**
      - Calls `console.log(`saved image ${saved.image.name} in ${Math.round(saved.snapshotMs / 1000)}s…`.
  - Returns `0`.
- Calls `readState<{ id: string }>("boat", worktree.key)` (as `known`).
- **If** `known` is missing or false:
  - Calls `console.log("this worktree has no sandbox")`.
  - Returns `0`.
- Reads `action === "stop" ? provider.stop(known.id) : provider.destroy(known.id)`.
- If `action` is "destroy", calls `fs.rmSync(path.join(cacheDir(), "boat", `${worktree.key}.json`), { force: true })`.
- Calls `console.log(`${action === "stop" ? "stopped" : "deleted"} ${known.id}`)`.
- Returns `0`.

*Source: [cli.ts:616–637](../../../../../packages/vibestack/src/remote/cli.ts#L616-L637)*

### `stoppedToDelete(boxes, worktreeOf, exists, now, afterMs)`

Pure. The stopped sandboxes vibestack made that gc deletes: one whose worktree this machine no longer has, and any stopped longer than `afterMs`, another machine's too, when nothing can still collect a result or output from it. A running or idle sandbox is never one: it may hold a run, or a worktree's next command.

*Takes `boxes` (`readonly BoxStatus[]`), `worktreeOf` (`(id: string) => string | undefined`), `exists` (`(worktree: string) => boolean`), `now` (`number`), and `afterMs` (`number`); returns `BoxStatus[]`.*

Returns the result of `boxes.filter((box) => { if (!box.detail.startsWith("vs ") || !/^stopped$/i.test(box.sta…`.

*Source: [cli.ts:647–653](../../../../../packages/vibestack/src/remote/cli.ts#L647-L653)*

### `gc(args)`

Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc.

*Takes `args` (`string[]`); asynchronously returns `Promise<number>`.*

- Awaits `import("./provider.ts")` (as `{ providerFor }`).
- Calls `loadMachine()` (as `machine`).
- Calls `Object.entries(machine.providers).filter(([, config]) => config.kind === "boat")` (as `boats`).
- Returns `0` if `boats.length` is missing or false.
- Sets `failed` to `0`.
- Calls `path.join(cacheDir(), "boat")` (as `dir`).
- **For each `boat` in `boats`:**
  - Calls `providerFor(machine, { provider: boat[0] })` (as `provider`).
  - Calls `(fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((name) => name.endsWith(".json")…` (as `states`).
  - Sets `destroy` to `(id: string, what: string) => provider.destroy(id).then(() => { console.log(`delete…`.
  - Awaits `provider.list()` (as `listed`).
  - Sets `config` to `boat[1]` when `boat[1].kind` is "boat", otherwise `null`.
  - Sets `afterMs` to `(config?.deleteStoppedAfterHours ?? DELETE_STOPPED_AFTER_HOURS) * 3_600_000`.
  - Sets `recorded` to `new Map(states.map((state) => [state.id, state]))`.
  - Sets `deleted` to `new Set<string>()`.
  - Sets `deleteStopped` to `async (box: BoxStatus): Promise<boolean> => { const state = recorded.get(box.name);…`.
  - **For each `box` in `stoppedToDelete(listed, (id) => recorded.get(id)?.worktree,…`:**
    - **If** `await deleteStopped(box)`:
      - Calls `deleted.add(box.name)`.
      - Removes `box.name` from `recorded`.
  - Calls `writeState("sweep", "boat", { at: Date.now() })`.
  - If `args.includes("--stopped")`, skips to the next iteration.
  - **For each `state` in `states.filter((known) => recorded.has(known.id))`:**
    - If `state.worktree` and `fs.existsSync(state.worktree)`, skips to the next iteration.
    - If `await destroy(state.id, state.worktree ?? "unknown worktree")`, calls `fs.rmSync(state.file, { force: true })`.
  - Sets `known` to `new Set(states.map((state) => state.id))`.
  - Calls `listed.filter((box) => box.detail.startsWith("vs ") && !known.has(box.name) && !deleted…` (as `orphans`).
  - **For each `box` in `orphans`:**
    - **If** `args.includes("--yes")`:
      - Awaits `destroy(box.name, `${box.detail}, ${box.state}`)`.
    - **Otherwise:**
      - Calls `console.log(`unrecorded ${box.name} (${box.detail}, ${box.state})`)`.
  - If `orphans.length` and `!args.includes("--yes")`, calls `console.log("these sandboxes match no worktree on this machine; `vibestack-remote gc --…`.
- Returns `failed ? 1 : 0`.

*Source: [cli.ts:656–720](../../../../../packages/vibestack/src/remote/cli.ts#L656-L720)*

### `age(since)`

------------------------------------------------------------- runs

*Takes `since` (`number`); returns `string`.*

Calls `Math.max(0, Math.round((Date.now() - since) / 60_000))` (as `minutes`), then returns `minutes < 120 ? `${minutes}m` : `${Math.round(minutes / 60)}h``.

*Source: [cli.ts:724–727](../../../../../packages/vibestack/src/remote/cli.ts#L724-L727)*

### `remoteWorktree(cwd)`

The worktree a question about runs on a box is asked in: one of a repository that runs remotely.

*Takes `cwd` (`string`); returns `Worktree`.*

Calls `requireWorktree(cwd)` (as `worktree`), throws `Error` if `!readMarker(worktree)`, and returns `worktree`.

*Source: [cli.ts:730–734](../../../../../packages/vibestack/src/remote/cli.ts#L730-L734)*

### `answered(ask, say)`

A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.

*Takes `ask` (`() => Promise<number>`) and `say` (`(why: NoBox["why"]) => string`); asynchronously returns `Promise<number>`.*

- Awaits `import("./client.ts")` (as `{ NoBox: Missing }`).
- **Tries the following:**
  - Returns the result of `ask()`.
  **If `error (error)` occurs:**
    - Throws `error` if `!(error instanceof Missing)`.
    - Calls `console.log(`${error.message}${say(error.why)}`)`.
    - Returns `0`.

*Source: [cli.ts:737–746](../../../../../packages/vibestack/src/remote/cli.ts#L737-L746)*

### `runs(cwd)`

*Takes `cwd` (`string`); asynchronously returns `Promise<number>`.*

Calls `remoteWorktree(cwd)` — The worktree a question about runs on a box is asked in: one of a repository that runs remotely. (as `worktree`), awaits `import("./client.ts")` (as `{ boxJobs }`), and returns the result of `answered(async () => { const jobs = await boxJobs(worktree); if (!jobs.length) { consol…` — A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.

*Source: [cli.ts:748–761](../../../../../packages/vibestack/src/remote/cli.ts#L748-L761)*

### `pickJob(worktree, id, orFinished, resume)`

The run `id` names, else the newest live run, else (to follow one, never to drop one) the newest finished run. `resume`: wake a stopped sandbox to look.

*Takes `worktree` (`Worktree`), `id` (`string | undefined`), `orFinished` (`boolean`), and `resume` (`boolean`); asynchronously returns `Promise<JobListing>`.*

- Awaits `import("./client.ts")` (as `{ boxJobs }`).
- Awaits `boxJobs(worktree, resume)` (as `jobs`).
- Sets `job` to `jobs.find((candidate) => candidate.runId === id)` when `id`, otherwise `jobs.findLast((candidate) =…`.
- Returns `job` if `job`.
- Throws `Error` if `id`.
- Throws `Error`.

*Source: [cli.ts:764–771](../../../../../packages/vibestack/src/remote/cli.ts#L764-L771)*

### `attach(args, cwd)`

*Takes `args` (`string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Awaits `import("./client.ts")` (as `{ attachJob }`).
- Calls `remoteWorktree(cwd)` — The worktree a question about runs on a box is asked in: one of a repository that runs remotely. (as `worktree`).
- Calls `option(args, "--tail")` (as `tail`).
- Throws `Error` (`"--tail takes a number of lines"`) if `tail` is present and `!/^\d+$/.test(tail)`.
- Returns the result of `attachJob(worktree, await pickJob(worktree, args[0], true, true), tail === undefined ? …`.

*Source: [cli.ts:773–779](../../../../../packages/vibestack/src/remote/cli.ts#L773-L779)*

### `cancel(args, cwd)`

*Takes `args` (`string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

Awaits `import("./client.ts")` (as `{ cancelJob }`), calls `remoteWorktree(cwd)` — The worktree a question about runs on a box is asked in: one of a repository that runs remotely. (as `worktree`), and returns the result of `answered(async () => { const job = await pickJob(worktree, args[0], false, false); cons…` — A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.

*Source: [cli.ts:781–790](../../../../../packages/vibestack/src/remote/cli.ts#L781-L790)*

### `pull(args, cwd)`

`vsr pull [glob...]`: the globs are relative to the current directory, as a shell's are.

*Takes `args` (`string[]`) and `cwd` (`string`); asynchronously returns `Promise<number>`.*

- Calls `remoteWorktree(cwd)` — The worktree a question about runs on a box is asked in: one of a repository that runs remotely. (as `worktree`).
- Finds the matching item in `args` ((glob) => glob.startsWith("/") || glob.split("/").includes(…) (as `bad`).
- Throws `Error` if `bad`.
- Calls `path.relative(fs.realpathSync(worktree.path), fs.realpathSync(cwd)).split(path.sep).joi…` (as `here`).
- Awaits `import("./client.ts")` (as `{ pullOutputs }`).
- Returns the result of `pullOutputs(worktree, here ? args.map((glob) => `${here}/${glob}`) : args)`.

*Source: [cli.ts:793–800](../../../../../packages/vibestack/src/remote/cli.ts#L793-L800)*

### `main(argv, cwd?)`

------------------------------------------------------------- main

*Takes `argv` (`readonly string[]`) and optional `cwd`; asynchronously returns `Promise<number>`.*

- Sets `args` to `[...argv]`.
- Calls `args.shift()` (as `command`).
- **Tries the following:**
  - **Branches on `command`:**
    **When `"exec"`:**
      - Calls `args.shift()` (as `tool`).
      - Throws `Error` (``exec takes one of ${SHIMMED.join(", ")}``) if `!SHIMMED.includes(tool)`.
      - Returns the result of `exec(tool, args, cwd)`.
    **When `"run"`:**
      - Returns the result of `exec("vsr", args[0] === "--" ? args.slice(1) : args, cwd)`.
    **When `"setup"`:**
      - Returns the result of `setup()`.
    **When `"add"`:**
      - Returns the result of `add(args)`.
    **When `"enable"`:**
      - Returns the result of `enable(args, cwd)` — ------------------------------------------------------------- repository.
    **When `"disable"`:**
      - Returns the result of `disable(cwd)`.
    **When `"status"`:**
      - Returns the result of `status(cwd)` — Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`..
    **When `"stats"`:**
      - Returns the result of `stats(args, cwd)`.
    **When `"doctor"`:**
      - Returns the result of `doctor(cwd)`.
    **When `"shell"`:**
      - Returns the result of `shell(cwd)`.
    **When `"runs"`:**
    **When `"attach"`:**
    **When `"cancel"`:**
    **When `"pull"`:**
      - **If** `args.some((arg) => arg === "--help" || arg === "-h")`:
        - Calls `console.log(USAGE)`.
        - Returns `0`.
      - Returns the result of `{ runs: () => runs(cwd), attach: () => attach(args, cwd), cancel: () => cancel(args, cw…`.
    **When `"stop"`:**
    **When `"destroy"`:**
    **When `"template"`:**
      - Returns the result of `boatAction(command, cwd, args)`.
    **When `"gc"`:**
      - Returns the result of `gc(args)` — Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc..
    **When `undefined`:**
    **When `"help"`:**
    **When `"--help"`:**
    **When `"-h"`:**
      - Calls `console.log(USAGE)`.
      - Returns `0`.
    **Default:**
      - Calls `console.error(USAGE)`.
      - Returns `2`.
  **If `error (error)` occurs:**
    - Calls `note((error as Error).message)`.
    - Returns `command === "exec" || command === "run" ? EXIT_UNAVAILABLE : 1`.

*Source: [cli.ts:804–836](../../../../../packages/vibestack/src/remote/cli.ts#L804-L836)*

### `(IfStatement)()`

Reads `if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.me…`.

*Source: [cli.ts:838–843](../../../../../packages/vibestack/src/remote/cli.ts#L838-L843)*
