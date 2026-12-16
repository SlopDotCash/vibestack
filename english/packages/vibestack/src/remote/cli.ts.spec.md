# Module Specification: `cli.ts`

- **Source:** `packages/vibestack/src/remote/cli.ts` (TypeScript, rev `b1cdd0e27033`)
- **Coverage:** 59 explained · 1 partial · 1 opaque (61 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Install` | readonly `source: string`, readonly `checkout: string`, readonly `version: string` — *Intent: Where the installed client was copied from, recorded by setup in the install dir.* | `cli.ts:L139` |

## Behaviors

### `dim` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

<details>
<summary>Details & Provenance (`cli.ts:L20`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:20-20` (offsets `1025..1115`, hash `0e42fd3a8135`)

</details>

### `note` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

<details>
<summary>Details & Provenance (`cli.ts:L21`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/cli.ts:21-21` (offsets `1116..1211`, hash `4a8599be26d2`)

</details>

### `probePnpmInLoginShell` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `loginShell` to `process.env.SHELL?.trim() || "sh"`.
2. Stores as `primary`: Calls `spawnSync(loginShell, ["-lc", "command -v pnpm"], { encoding: "utf8" })`.
3. **If** `primary.status === 0 && primary.stdout.trim()`:
   1. Returns result of: Calls `primary.stdout.trim()`.
4. **If** `loginShell !== "sh"`:
   1. Stores as `fallback`: Calls `spawnSync("sh", ["-lc", "command -v pnpm"], { encoding: "utf8" })`.
   2. **If** `fallback.status === 0`:
      1. Returns result of: Calls `fallback.stdout.trim()`.
5. Returns `""`.

<details>
<summary>Details & Provenance (`cli.ts:L22-L31`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:22-31` (offsets `1212..1682`, hash `1c4a2977426c`)

</details>

### `shareDir` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share"), "vib…`.

<details>
<summary>Details & Provenance (`cli.ts:L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/cli.ts:34-34` (offsets `1718..1847`, hash `c403ade4d4e0`)

</details>

### `binDir` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `process.env.VIBESTACK_BIN_DIR || path.join(os.homedir(), ".local", "bin")`.

<details>
<summary>Details & Provenance (`cli.ts:L35`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/cli.ts:35-35` (offsets `1848..1943`, hash `2a8e0255df2c`)

</details>

### `USAGE` (exported value)

- **Contract (declared/inferred):** Returns `"usage: vibestack-remote <command> (or: vibestack remote <command>)\n\nRun builds, tests, model checking and dev servers on remote boxes while your\nagents keep running here. pnpm…`

**Execution sequence:**
1. Sets `USAGE` to ``usage: vibestack-remote <command> (or: vibestack remote <command>) Run builds, tes…`.

<details>
<summary>Details & Provenance (`cli.ts:L37-L75`, status: explained)</summary>

- Raw return type: `"usage: vibestack-remote <command> (or: vibestack remote <command>)\n\nRun builds, tests, model checking and dev servers on remote boxes while your\nagents keep running here. pnpm…`
- Source span: `packages/vibestack/src/remote/cli.ts:37-75` (offsets `1945..5129`, hash `226d807907e4`)

</details>

### `option` (function)

- **Inputs:** `args: string[]`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `index`: Calls `args.indexOf(name)`.
2. **If** `index < 0`:
   1. Returns `undefined`.
3. Stores as `[, value]`: Calls `args.splice(index, 2)`.
4. **If** `value === undefined`:
   1. **Throws** `new Error(`${name} needs a value`)`.
5. Returns `value`.

<details>
<summary>Details & Provenance (`cli.ts:L77-L83`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/remote/cli.ts:77-83` (offsets `5131..5383`, hash `e0efbb76374f`)

</details>

### `gb` (function)

- **Inputs:** `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${(bytes / GB).toFixed(1)} GB``.

<details>
<summary>Details & Provenance (`cli.ts:L86`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:86-86` (offsets `5407..5469`, hash `088d197021fb`)

</details>

### `planLine` (function)

- **Inputs:** `plan: BoatPlan`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${plan.plan ?? "unknown plan"}, ${plan.activeSandboxes ?? "?"} of ${plan.maxActiveSandbo…`.

<details>
<summary>Details & Provenance (`cli.ts:L90-L91`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:90-91` (offsets `5596..5839`, hash `da49dc9c90c5`)

</details>

### `largestBoat` (exported function)

- **Author intent (jsdoc):** The largest boat type the plan allows, within `maxType`.
- **Inputs:** `available: readonly BoatType[]`, `maxType: BoatType`
- **Contract (declared/inferred):** Returns `{ type: BoatType; memoryGb: number; cpus: number; rate?: number; } | null`

**Execution sequence:**
1. Returns `BOAT_TYPES.slice(0, BOAT_TYPES.findIndex((t) => t.type === maxType) + 1).filter((t) => av…`.

<details>
<summary>Details & Provenance (`cli.ts:L94-L96`, status: explained)</summary>

- Raw return type: `{ type: BoatType; memoryGb: number; cpus: number; rate?: number; } | null`
- Source span: `packages/vibestack/src/remote/cli.ts:94-96` (offsets `5905..6138`, hash `031b56bb59f0`)

</details>

### `providerConfig` (function)

- **Inputs:** `machine: MachineConfig`, `marker: RepoMarker | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ProviderConfig>`

**Execution sequence:**
1. Stores as `{ providerFor }`: Awaits `import("./provider.ts")`.
2. Returns `machine.providers[providerFor(machine, marker).name]`.

<details>
<summary>Details & Provenance (`cli.ts:L98-L101`, status: explained)</summary>

- Raw return type: `Promise<ProviderConfig>`
- Source span: `packages/vibestack/src/remote/cli.ts:98-101` (offsets `6140..6370`, hash `b2831ff47a5e`)

</details>

### `requireWorktree` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `Worktree`

**Execution sequence:**
1. Stores as `worktree`: Calls `findWorktree(cwd)`.
2. **If** `!worktree`:
   1. **Throws** `new Error("not inside a git worktree")`.
3. Returns `worktree`.

<details>
<summary>Details & Provenance (`cli.ts:L103-L107`, status: explained)</summary>

- Raw return type: `Worktree`
- Source span: `packages/vibestack/src/remote/cli.ts:103-107` (offsets `6372..6543`, hash `b24997563072`)

</details>

### `exec` (function)

- **Inputs:** `tool: Tool`, `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `off`: Calls `remoteOff()`.
2. Sets `local` to `() => (tool === "vsr" ? runLocal(args, cwd) : runLocal([tool === "pnpx" ? "pnpx" : …`.
3. Sets `builtin` to `null`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: builtin = route(tool, args, () => { throw NEEDS_PROJECT; }).
   **On failure** (`error (error)`):
      1. **If** `error !== NEEDS_PROJECT`:
         1. **Throws** `error`.
5. **If** `builtin?.where === "runner"`:
   1. Returns result of: Calls `main([builtin.command, ...builtin.args], cwd)`. *(callee intent: ------------------------------------------------------------- main)*
6. **If** `builtin?.where === "local" || off`:
   1. Returns result of: Calls `local()`.
7. Sets `common` to `process.env.VIBESTACK_REMOTE_COMMON`.
8. **If** `common && !readMarker({ commonDir: common })`:
   1. Returns result of: Calls `local()`.
9. Stores as `worktree`: Calls `findWorktree(cwd)`.
10. **If** `!worktree || !readMarker(worktree)`:
   1. Returns result of: Calls `local()`.
11. Stores as `layers`: Calls `readProjectLayers(worktree)`.
12. Sets `decision` to `builtin ?? route(tool, args, (script) => requirementsFor(layers, script))`.
13. **If** `decision.where === "runner"`:
   1. Returns result of: Calls `main([decision.command, ...decision.args], cwd)`. *(callee intent: ------------------------------------------------------------- main)*
14. **If** `off || decision.where === "local"`:
   1. Returns result of: Calls `local()`.
15. Stores as `{ runRemote }`: Awaits `import("./client.ts")`.
16. Returns result of: Calls `runRemote({ argv: decision.argv, script: decision.script, worktree, cwd, env: process.e…`.

<details>
<summary>Details & Provenance (`cli.ts:L113-L134`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:113-134` (offsets `6675..7911`, hash `79e48ab62a75`)

</details>

### `readInstall` (function)

- **Contract (declared/inferred):** Returns `Install | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(fs.readFileSync(path.join(shareDir(), "current", "source.json"), "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`cli.ts:L141-L143`, status: explained)</summary>

- Raw return type: `Install | null`
- Source span: `packages/vibestack/src/remote/cli.ts:141-143` (offsets `8174..8357`, hash `25629b6a56ae`)

</details>

### `clientFiles` (function)

- **Author intent (jsdoc):** What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns result of: Calls `[ ...fs.readdirSync(dir).filter((name) => /\.(?:ts|js|sh)$/.test(name) && !name.endsWit…`.

<details>
<summary>Details & Provenance (`cli.ts:L146-L148`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/remote/cli.ts:146-148` (offsets `8467..8684`, hash `266d9d21d88e`)

</details>

### `withBlock` (function)

- **Author intent (jsdoc):** `text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.
- **Inputs:** `text: string`, `start: string`, `end: string`, `block: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `at`: Calls `text.indexOf(start)`.
2. Stores as `until`: Calls `text.indexOf(end, at)`.
3. **If** `at >= 0 && until > at`:
   1. Returns `text.slice(0, at) + block + text.slice(until + end.length)`.
4. Returns ``${text}${text && !text.endsWith("\n") ? "\n" : ""}${block}\n``.

<details>
<summary>Details & Provenance (`cli.ts:L160-L165`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:160-165` (offsets `9327..9656`, hash `c971d3158c92`)

</details>

### `withShellBlock` (exported function)

- **Inputs:** `text: string`, `bin: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `quoted`: Calls `shellQuote([bin])`.
2. Returns result of: Calls `withBlock(text, SHELL_BLOCK_START, SHELL_BLOCK_END, [ SHELL_BLOCK_START, `__vs_bin=${qu…`. *(callee intent: `text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.)*

<details>
<summary>Details & Provenance (`cli.ts:L167-L177`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:167-177` (offsets `9658..10163`, hash `415003f41224`)

</details>

### `AGENT_GUIDANCE` (exported value)

- **Author intent (jsdoc):** What every agent on this machine is told, in its own global instructions, about repositories whose commands run on boxes.
- **Contract (declared/inferred):** Returns `"<!-- >>> vibestack remote >>> -->\n## Remote boxes (vibestack-remote)\n\nWhere `vibestack-remote status` says `enabled`, `pnpm`/`npx`/`pnpx`/`vsr` run builds, tests and proofs on…`

**Execution sequence:**
1. Sets `AGENT_GUIDANCE` to ``${AGENT_BLOCK_START} ## Remote boxes (vibestack-remote) Where \`vibestack-remote s…`.

<details>
<summary>Details & Provenance (`cli.ts:L182-L190`, status: explained)</summary>

- Raw return type: `"<!-- >>> vibestack remote >>> -->\n## Remote boxes (vibestack-remote)\n\nWhere `vibestack-remote status` says `enabled`, `pnpm`/`npx`/`pnpx`/`vsr` run builds, tests and proofs on…`
- Source span: `packages/vibestack/src/remote/cli.ts:182-190` (offsets `10418..11182`, hash `1a810a0fc979`)

</details>

### `withAgentBlock` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `withBlock(text, AGENT_BLOCK_START, AGENT_BLOCK_END, AGENT_GUIDANCE)`. *(callee intent: `text` with `block`, which starts with `start` and ends with `end`, in place of the one it holds, or after it.)*

<details>
<summary>Details & Provenance (`cli.ts:L192`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:192-192` (offsets `11184..11308`, hash `92c3e6df30eb`)

</details>

### `agentInstructions` (function)

- **Author intent (jsdoc):** The global instruction file each agent installed here reads: Claude Code's, Codex's (its override when it has one) and Gemini's, which Antigravity shares.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `home`: Calls `os.homedir()`.
2. Sets `codex` to `process.env.CODEX_HOME || path.join(home, ".codex")`.
3. Returns result of: Calls `[ path.join(process.env.CLAUDE_CONFIG_DIR || path.join(home, ".claude"), "CLAUDE.md"), …`.

<details>
<summary>Details & Provenance (`cli.ts:L195-L203`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/cli.ts:195-203` (offsets `11472..11928`, hash `ca2034cf41ce`)

</details>

### `routeAgents` (function)

- **Author intent (jsdoc):** Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `agentInstructions().filter((file) => { try { const before = fs.existsSync(file) ? fs.re…`.

<details>
<summary>Details & Provenance (`cli.ts:L206-L218`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/cli.ts:206-218` (offsets `12063..12519`, hash `5ea7e7576be5`)

</details>

### `routeShells` (function)

- **Author intent (jsdoc):** Writes the shim block into zsh's file for every shell and bash's login file; says which it changed.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `home`: Calls `os.homedir()`.
2. Sets `files` to `[path.join(home, ".zshenv"), path.join(home, fs.existsSync(path.join(home, ".bash_p…`.
3. Returns result of: Calls `files.filter((file) => { const before = fs.existsSync(file) ? fs.readFileSync(file, "ut…`.

<details>
<summary>Details & Provenance (`cli.ts:L221-L230`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/cli.ts:221-230` (offsets `12628..13091`, hash `b9923870f3fa`)

</details>

### `setup` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ agentDigest }`: Awaits `import("./agent.ts")`.
2. Stores as `installed`: Calls `readInstall()`.
3. Sets `source` to `HERE.startsWith(shareDir()) && installed && fs.existsSync(installed.source) ? insta…`.
4. Stores as `files`: Calls `clientFiles(source)`. *(callee intent: What setup copies from `dir`: the agent's files, chosen as agentFiles() chooses them, then the shim.)*
5. Stores as `version`: Calls `agentDigest(files)`.
6. Stores as `target`: Calls `path.join(shareDir(), version)`.
7. Calls `fs.mkdirSync(target, { recursive: true })`.
8. **If** `source !== target`:
   1. **Loops (for-of)** over `const file of files`:
      1. Calls `fs.copyFileSync(file, path.join(target, path.basename(file)))`.
9. Calls `fs.writeFileSync(path.join(target, "source.json"), JSON.stringify({ source, checkout: f…`.
10. Stores as `current`: Calls `path.join(shareDir(), "current")`.
11. Sets `nextCurrent` to ``${current}.next.${process.pid}.${randomBytes(4).toString("hex")}``.
12. **Runs protected scope** with failure handling:
   1. Calls `fs.symlinkSync(target, nextCurrent)`.
   2. Calls `fs.renameSync(nextCurrent, current)`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(nextCurrent, { force: true })`.
      2. **Throws** `error`.
13. Sets `versionCutoff` to `Date.now() - 7 * 24 * 60 * 60 * 1000`.
14. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const dirEntry of fs.readdirSync(shareDir(), { withFileTypes: true …`:
      1. **If** `dirEntry.name === version || dirEntry.name === "current"`:
         1. **[Opaque expression]** `continue;` (`cli.ts:L255`).
      2. Stores as `oldPath`: Calls `path.join(shareDir(), dirEntry.name)`.
      3. Stores as `stat`: Calls `fs.lstatSync(oldPath, { throwIfNoEntry: false })`.
      4. **If** `stat && stat.mtimeMs < versionCutoff`:
         1. Calls `fs.rmSync(oldPath, { recursive: true, force: true })`.
   **On failure** (`any exception`): handles via `undefined`.
15. Sets `entry` to `fs.existsSync(path.join(current, "cli.ts")) ? "cli.ts" : "cli.js"`.
16. Stores as `shim`: Calls `fs.readFileSync(path.join(source, "shim.sh"), "utf8") .replaceAll("__NODE__", process.e…`.
17. Calls `fs.mkdirSync(binDir(), { recursive: true })`.
18. Stores as `admin`: Calls `path.join(binDir(), "vibestack-remote")`.
19. **If** `!fs.existsSync(admin) || fs.readFileSync(admin, "utf8").includes("vibestack rem…`:
   1. Calls `fs.writeFileSync(admin, `#!/bin/sh\n# vibestack remote shim: generated by \`vibestack r…`.
20. **Loops (for-of)** over `const tool of SHIMMED`:
   1. Stores as `file`: Calls `path.join(binDir(), tool)`.
   2. **If** `fs.existsSync(file) && !fs.readFileSync(file, "utf8").includes("vibestack remot…`:
      1. Calls `note(`${file} exists and is not a vibestack shim; leaving it alone`)`.
      2. **[Opaque expression]** `continue;` (`cli.ts:L272`).
   3. Calls `fs.writeFileSync(file, shim, { mode: 0o755 })`.
21. Stores as `routed`: Calls `routeShells()`. *(callee intent: Writes the shim block into zsh's file for every shell and bash's login file; says which it changed.)*
22. **If** `routed.length`:
   1. Calls `console.log(`pnpm, npx, pnpx and vsr now reach the shims in every shell: ${routed.map((…`.
23. Stores as `told`: Calls `routeAgents()`. *(callee intent: Writes the guidance into each agent's global instructions; says which it changed, and leaves any it cannot write as they are.)*
24. **If** `told.length`:
   1. Calls `console.log(`agents learn how to use the boxes from: ${told.map((file) => file.replace(…`.
25. Stores as `resolved`: Calls `probePnpmInLoginShell()`.
26. Calls `console.log(`installed the client from ${source} in ${target}`)`.
27. Calls `console.log(`shims: ${SHIMMED.map((tool) => path.join(binDir(), tool)).join(", ")}; man…`.
28. **If** `resolved !== path.join(binDir(), "pnpm")`:
   1. Calls `console.log(`\nnote: \`pnpm\` resolves to ${resolved || "nothing"} in a login shell; pu…`.
29. Stores as `machine`: Calls `loadMachine()`.
30. **If** `!Object.keys(machine.providers).length`:
   1. Calls `console.log("\nnext: `vibestack-remote add boat` (or `add ssh <host>`), then `vibestack…`.
31. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L232-L289`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:232-289` (offsets `13093..16880`, hash `6a859bae0ec1`)

</details>

### `run` (function)

- **Author intent (comment):** ------------------------------------------------------------- providers
- **Inputs:** `command: string`, `args: string[]`, `options: { shell?: boolean }`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const child = spawn(command, args, { stdio: "inherit", shell: …`.

<details>
<summary>Details & Provenance (`cli.ts:L293-L299`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:293-299` (offsets `16958..17290`, hash `dce42765a54e`)

</details>

### `add` (function)

- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `kind`: Calls `args.shift()`.
2. **If** `kind === "boat"`:
   1. Stores as `{ boatPlan }`: Awaits `import("./boat.ts")`.
   2. Stores as `maxType`: Calls `option(args, "--max-type")`.
   3. Stores as `idle`: Calls `option(args, "--idle-minutes")`.
   4. Sets `name` to `option(args, "--name") ?? "boat"`.
   5. **If** `spawnSync("boat", ["--version"], { stdio: "ignore" }).status !== 0`:
      1. Calls `console.log("installing the boat CLI from https://boat.dev/install")`.
      2. Awaits `run("sh", ["-c", "curl -fsSL https://boat.dev/install | sh"])`. *(callee intent: ------------------------------------------------------------- providers)*
      3. **If** `spawnSync("boat", ["--version"], { stdio: "ignore" }).status !== 0`:
         1. Calls `console.error("the boat CLI did not install")`.
         2. Returns `1`.
   6. **If** `spawnSync("boat", ["limits", "--json"], { stdio: "ignore" }).status !== 0`:
      1. Calls `console.log("logging in to boat.dev in your browser")`.
      2. **If** `await run("boat", ["login"]) !== 0`:
         1. Returns `1`.
   7. **If** `maxType && !BOAT_TYPES.some((t) => t.type === maxType)`:
      1. **Throws** `new Error("--max-type is small, default, large or xlarge")`.
   8. Stores as `plan`: Awaits `boatPlan()`.
   9. Sets `chosen` to `BOAT_TYPES.find((t) => t.type === maxType) ?? largestBoat(plan.available)`.
   10. Awaits `withLocalLock("machine-config", () => { const machine = loadMachine(); const previous =…`.
   11. Calls `console.log(`provider ${name}: boat.dev sandboxes, one per worktree${chosen ? `, up to …`.
   12. Calls `console.log(`plan: ${planLine(plan)}`)`.
   13. Returns `0`.
3. **If** `kind === "ssh"`:
   1. Stores as `{ sshRun }`: Awaits `import("./ssh.ts")`.
   2. Stores as `host`: Calls `args.shift()`.
   3. **If** `!host`:
      1. **Throws** `new Error("usage: vibestack-remote add ssh <host> [--name N] [--user U] [--port…`.
   4. Sets `providerName` to `option(args, "--provider") ?? "pool"`.
   5. Sets `name` to `option(args, "--name") ?? host.replace(/[^A-Za-z0-9._-]/g, "-")`.
   6. Stores as `user`: Calls `option(args, "--user")`.
   7. Stores as `port`: Calls `option(args, "--port")`.
   8. Stores as `identityFile`: Calls `option(args, "--identity")`.
   9. Awaits `withLocalLock("machine-config", () => { const machine = loadMachine(); const existing =…`.
   10. Stores as `probe`: Awaits `sshRun({ host, port: port ? Number(port) : null, user: user ?? null, identityFile: iden…`.
   11. Calls `console.log(probe.code === 0 ? `box ${name}: ${probe.stdout.toString().trim().split("\n…`.
   12. Returns `0`.
4. **Throws** `new Error("usage: vibestack-remote add boat | add ssh <host>")`.

<details>
<summary>Details & Provenance (`cli.ts:L301-L358`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:301-358` (offsets `17292..20896`, hash `220b809b3585`)

</details>

### `enable` (function)

- **Author intent (comment):** ------------------------------------------------------------- repository
- **Inputs:** `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `worktree`: Calls `requireWorktree(cwd)`.
2. Stores as `provider`: Calls `option(args, "--provider")`.
3. Stores as `box`: Calls `option(args, "--box")`.
4. Stores as `config`: Calls `option(args, "--config")`.
5. Stores as `machine`: Calls `loadMachine()`.
6. Sets `name` to `provider ?? machine.defaultProvider`.
7. **If** `!name || !machine.providers[name]`:
   1. **Throws** `new Error("add a provider first: `vibestack-remote add boat` or `vibestack-remo…`.
8. Sets `project` to `config ? parseRemoteProject((JSON.parse(fs.readFileSync(config, "utf8")) as { remot…`.
9. Calls `writeMarker(worktree, { ...readMarker(worktree), provider: name, ...(box ? { box } : {}…`.
10. Calls `console.log(`enabled: pnpm, npx and pnpx in every worktree of ${path.basename(path.dirn…`.
11. **If** `project`:
   1. Calls `console.log(`remote config from ${config} applies to every worktree; a branch's own vib…`.
12. **If** `probePnpmInLoginShell() !== path.join(binDir(), "pnpm")`:
   1. Calls `console.log("note: the shims are not first on PATH yet; run `vibestack-remote setup`")`.
13. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L362-L378`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/cli.ts:362-378` (offsets `20975..22196`, hash `5693d02a258a`)

</details>

### `disable` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `worktree`: Calls `requireWorktree(cwd)`.
2. Calls `writeMarker(worktree, null)`.
3. Calls `console.log("disabled: commands in this repository run locally")`.
4. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L380-L385`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/cli.ts:380-385` (offsets `22198..22391`, hash `400f908a11ed`)

</details>

### `boatSync` (function)

- **Author intent (jsdoc):** `boat` with JSON output, without its self-update.
- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `{ code: any; stdout: any; stderr: any; }`

**Execution sequence:**
1. Stores as `out`: Calls `spawnSync("boat", [...args], { encoding: "utf8", timeout: 30_000, env: { ...process.env…`.
2. Returns `{ code: out.status ?? 1, stdout: out.stdout ?? "", stderr: out.stderr ?? "" }`.

<details>
<summary>Details & Provenance (`cli.ts:L390-L393`, status: explained)</summary>

- Raw return type: `{ code: any; stdout: any; stderr: any; }`
- Source span: `packages/vibestack/src/remote/cli.ts:390-393` (offsets `22526..22793`, hash `d99c181359c0`)

</details>

### `status` (function)

- **Author intent (jsdoc):** Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `worktree`: Calls `requireWorktree(cwd)`.
2. Stores as `marker`: Calls `readMarker(worktree)`.
3. Calls `console.log(`worktree ${worktree.path}`)`.
4. Calls `console.log(`remote ${marker ? `enabled (${marker.provider ?? "default provider"})` : "…`.
5. **If** `!marker`:
   1. Returns `0`.
6. Stores as `[{ agentDigest, agentFiles }, { boatPla…`: **Runs concurrently**: `import("./agent.ts")`, `import("./boat.ts")`, `import("./client.ts")`, `import("./ssh.ts")`
7. Sets `agentCommand` to ``node=.vibestack/node/bin/node; d=.vibestack/agent/${agentDigest(agentFiles())}; te…`.
8. Sets `out` to `undefined`.
9. **If** `(await providerConfig(loadMachine(), marker)).kind === "boat"`:
   1. Calls `console.log(`plan ${planLine(await boatPlan())}`)`.
   2. Stores as `[{ providerFor }, { describeImage }]`: **Runs concurrently**: `import("./provider.ts")`, `import("./image.ts")`
   3. Stores as `image`: Calls `describeImage(providerFor(loadMachine(), marker).name, worktree)`.
   4. Calls `console.log(`image ${image.line}`)`.
   5. **If** `image.failure`:
      1. Calls `console.log(` ${image.failure}`)`.
   6. Stores as `known`: Calls `readState<{ id: string; type?: BoatType }>("boat", worktree.key)`.
   7. **If** `!known`:
      1. Calls `console.log("sandbox no sandbox yet (created on the first command)")`.
      2. Returns `0`.
   8. Sets `info` to `jsonValues(boatSync(["info", known.id, "--json"]).stdout)[0]`.
   9. Stores as `state`: Calls `String(findKey(info, "state") ?? "unknown")`.
   10. Stores as `active`: Calls `BOAT_ON.test(state)`.
   11. Sets `autoStop` to `active ? findKey(info, "archiveAfter") : undefined`.
   12. Calls `console.log(`sandbox ${known.id} ${String(findKey(info, "type") ?? known.type ?? "")}, …`.
   13. **If** `!active`:
      1. Returns `0`.
   14. Mutates state: out = boatSync(["ssh", known.id, agentCommand]).
   **Otherwise:**
      1. Stores as `{ box, provider }`: Awaits `acquireBox(worktree)`.
      2. Calls `console.log(`box ${box.name} via ${provider.name} (${destination(box.ssh)})`)`.
      3. Stores as `result`: Awaits `sshRun(box.ssh, agentCommand, { timeoutMs: 30_000 })`.
      4. Mutates state: out = { ...result, stdout: result.stdout.toString() }.
10. **If** `out.code !== 0 || out.stdout.trim() === "missing"`:
   1. Calls `console.log(out.code === 0 ? "agent not installed yet (runs on the first command)" : `a…`.
   2. Returns `0`.
11. Stores as `info`: Calls `JSON.parse(out.stdout)`.
12. Calls `console.log(`machine ${info.hostname} ${info.arch}, ${info.cpus} cpus, load ${info.load…`.
13. Calls `console.log(`memory ${gb(info.availableBytes)} free of ${gb(info.capacityBytes)}; disk …`.
14. Calls `console.log(`running ${info.runs.length ? "" : "nothing"}`)`.
15. **Loops (for-of)** over `const r of info.runs`:
   1. Calls `console.log(` ${gb(r.rssBytes).padStart(8)} of ${gb(r.reservedBytes).padEnd(8)} ${Math.…`.
16. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L396-L447`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:396-447` (offsets `22896..26388`, hash `976a63634809`)

</details>

### `readRuns` (function)

- **Contract (declared/inferred):** Returns `(RunRecord & { repo?: string; })[]`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(cacheDir(), "runs.jsonl")`.
2. **If** `!fs.existsSync(file)`:
   1. Returns `[]`.
3. Returns result of: Calls `fs.readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((line) => { try { ret…`.

<details>
<summary>Details & Provenance (`cli.ts:L449-L453`, status: explained)</summary>

- Raw return type: `(RunRecord & { repo?: string; })[]`
- Source span: `packages/vibestack/src/remote/cli.ts:449-453` (offsets `26390..26686`, hash `bee1afd224d7`)

</details>

### `quantile` (function)

- **Inputs:** `values: number[]`, `q: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `sorted`: Calls `[...values].sort((a, b) => a - b)`.
2. Returns `sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0`.

<details>
<summary>Details & Provenance (`cli.ts:L455-L458`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/cli.ts:455-458` (offsets `26688..26876`, hash `1b9e86bea7e0`)

</details>

### `completedPeaks` (function)

- **Inputs:** `runs: readonly Pick<RunRecord, "outcome" | "peakBytes…`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Returns result of: Calls `runs.filter((r) => r.outcome !== "oom" && r.outcome !== "cancelled") .map((r) => r.peak…`.

<details>
<summary>Details & Provenance (`cli.ts:L460-L463`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `packages/vibestack/src/remote/cli.ts:460-463` (offsets `26878..27152`, hash `d112ce0f8975`)

</details>

### `suggestLimit` (exported function)

- **Author intent (jsdoc):** Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted.
- **Inputs:** `runs: readonly Pick<RunRecord, "outcome" | "peakBytes…`, `largestBoxBytes: number | null`
- **Contract (declared/inferred):** Returns `{ gb: number; capped: boolean; } | null`

**Execution sequence:**
1. Stores as `completed`: Calls `completedPeaks(runs)`.
2. Stores as `oomLimit`: Calls `Math.max(0, ...runs.filter((r) => r.outcome === "oom" && r.oomCause !== "slice").map((r…`.
3. **If** `!completed.length && !oomLimit`:
   1. Returns `null`.
4. Stores as `wanted`: Calls `Math.max(1, Math.ceil((Math.max(quantile(completed, 0.95), oomLimit) * 1.3) / GB))`.
5. Sets `cap` to `largestBoxBytes ? Math.max(1, Math.floor((largestBoxBytes * FIT) / GB)) : Infinity`.
6. Returns `{ gb: Math.min(wanted, cap), capped: wanted > cap }`.

<details>
<summary>Details & Provenance (`cli.ts:L469-L476`, status: explained)</summary>

- Raw return type: `{ gb: number; capped: boolean; } | null`
- Source span: `packages/vibestack/src/remote/cli.ts:469-476` (offsets `27389..28079`, hash `1fce9815549d`)

</details>

### `largestBox` (function)

- **Author intent (jsdoc):** The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen.
- **Inputs:** `worktree: Worktree | null`, `runs: readonly RunRecord[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ bytes: number; name: string; } | null>`

**Execution sequence:**
1. Sets `config` to `worktree ? await providerConfig(loadMachine(), readMarker(worktree)) : null`.
2. **If** `config?.kind === "boat"`:
   1. Stores as `{ boatPlan }`: Awaits `import("./boat.ts")`.
   2. Stores as `top`: Calls `largestBoat((await boatPlan()).available, config.maxType)`. *(callee intent: The largest boat type the plan allows, within `maxType`.)*
   3. Returns `top && { bytes: top.memoryGb * GB, name: `boat ${top.type}` }`.
3. Stores as `seen`: Calls `Math.max(0, ...runs.map((r) => r.boxMemoryBytes))`.
4. Returns `seen ? { bytes: seen, name: "the largest box" } : null`.

<details>
<summary>Details & Provenance (`cli.ts:L479-L488`, status: explained)</summary>

- Raw return type: `Promise<{ bytes: number; name: string; } | null>`
- Source span: `packages/vibestack/src/remote/cli.ts:479-488` (offsets `28204..28800`, hash `5577e49e7335`)

</details>

### `stats` (function)

- **Inputs:** `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `worktree`: Calls `findWorktree(cwd)`.
2. Stores as `write`: Calls `args.includes("--write")`.
3. Stores as `runs`: Calls `readRuns().filter((r) => !worktree || r.repo === worktree.repoKey)`.
4. **If** `!runs.length`:
   1. Calls `console.log("no remote runs recorded yet")`.
   2. Returns `0`.
5. Sets `groups` to `new Map<string, typeof runs>()`.
6. **Loops (for-of)** over `const r of runs`:
   1. Sets `name` to `r.script ?? r.argv.slice(0, 2).join(" ")`.
   2. Stores as `group`: Calls `groups.get(name)`.
   3. **If** `!group`:
      1. Mutates state: group = [].
      2. Mutates state: Stores `name` → `group` in `groups`.
   4. Calls `group.push(r)`.
7. Stores as `largest`: Awaits `largestBox(worktree && readMarker(worktree) ? worktree : null, runs)`. *(callee intent: The memory of the largest box this repository's provider can supply; for SSH boxes, the largest one a run has seen.)*
8. Calls `console.log(`${"command".padEnd(24)} ${"runs".padStart(5)} ${"oom".padStart(4)} ${"p95 …`.
9. Sets `commands` to `{}`.
10. Sets `capped` to `false`.
11. **Loops (for-of)** over `const [name, list] of [...groups].sort()`:
   1. Stores as `peaks`: Calls `completedPeaks(list)`.
   2. Stores as `suggestion`: Calls `suggestLimit(list, largest?.bytes ?? null)`. *(callee intent: Pure. The memoryGb to suggest from a command's runs: its p95 peak including swap, plus 30%, capped to fit the largest box. A run killed at its own limit counts as a peak there. A run killed by shared pressure is omitted.)*
   3. Mutates state: capped ||= Boolean(suggestion?.capped).
   4. Sets `script` to `list.find((r) => r.script)?.script`.
   5. **If** `suggestion && script`:
      1. Mutates state: commands[script] = { memoryGb: suggestion.gb }.
   6. Calls `console.log(`${name.slice(0, 24).padEnd(24)} ${String(list.length).padStart(5)} ${Strin…`.
12. **If** `capped && largest`:
   1. Calls `console.log(`\ncapped at ${Math.floor((largest.bytes * FIT) / GB)} GB, ${FIT * 100}% of…`.
13. **If** `!Object.keys(commands).length`:
   1. Returns `0`.
14. **If** `write && worktree`:
   1. Stores as `file`: Calls `path.join(worktree.path, "vibestack.json")`.
   2. Sets `config` to `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, u…`.
   3. Sets `remote` to `config.remote ?? {}`.
   4. Sets `existing` to `remote.commands ?? {}`.
   5. **Loops (for-of)** over `const [name, value] of Object.entries(commands)`:
      1. Mutates state: existing[name] = { ...existing[name], ...value }.
   6. Mutates state: config.remote = { ...remote, commands: existing }.
   7. Calls `fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n")`.
   8. Calls `console.log(`\nwrote remote.commands memory limits to ${file}`)`.
   **Otherwise:**
      1. Calls `console.log(`\nfor vibestack.json (or run with --write):\n${JSON.stringify({ remote: { …`.
15. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L490-L534`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:490-534` (offsets `28802..31668`, hash `b5850fd0caa6`)

</details>

### `turboPassesChrome` (exported function)

- **Author intent (jsdoc):** Whether the worktree's turbo.json lets CHROME, the browser the box runs page explores in, reach the tasks it starts; true with none or a loose one.
- **Inputs:** `worktree: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `config` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: config = JSON.parse(fs.readFileSync(path.join(worktree, "turbo.json"….
   **On failure** (`any exception`):
      1. Returns `true`.
3. Returns `config.envMode === "loose" || (Array.isArray(config.globalPassThroughEnv) && config.globa…`.

<details>
<summary>Details & Provenance (`cli.ts:L537-L541`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/cli.ts:537-541` (offsets `31825..32224`, hash `7c0e7d22918a`)

</details>

### `doctor` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `[{ agentDigest }, { boatPlan }, { acqui…`: **Runs concurrently**: `import("./agent.ts")`, `import("./boat.ts")`, `import("./client.ts")`, `import("./ssh.ts")`
2. Sets `failed` to `0`.
3. Sets `check` to `(ok: boolean, label: string, detail = "") => { if (!ok) failed++; console.log(`${ok…`.
4. Stores as `resolved`: Calls `probePnpmInLoginShell()`.
5. Calls `check(resolved === path.join(binDir(), "pnpm"), "pnpm shim first on PATH", resolved || …`.
6. Stores as `install`: Calls `readInstall()`.
7. Sets `stale` to `install !== null && fs.existsSync(install.source) && agentDigest(clientFiles(instal…`.
8. Calls `check(fs.existsSync(path.join(shareDir(), "current")) && !stale, "client installed", st…`.
9. Stores as `machine`: Calls `loadMachine()`.
10. **If** `!check(Object.keys(machine.providers).length > 0, "provider configured", Object…`:
   1. Returns `1`.
11. Stores as `worktree`: Calls `findWorktree(cwd)`.
12. **If** `!worktree`:
   1. Calls `console.log("- not in a git worktree; skipping repository checks")`.
   2. Returns `failed ? 1 : 0`.
13. Stores as `marker`: Calls `readMarker(worktree)`.
14. **If** `!check(Boolean(marker), "repository enabled", marker ? marker.provider ?? machi…`:
   1. Returns `1`.
15. **Runs protected scope** with failure handling:
   1. Sets `raw` to `fs.existsSync(path.join(worktree.path, "vibestack.json")) ? (JSON.parse(fs.readFile…`.
   2. **If** `raw !== undefined`:
      1. Calls `parseRemoteProject(raw, "vibestack.json: remote", "strict")`.
   **On failure** (`error (error)`):
      1. Calls `check(false, "vibestack.json remote", (error as Error).message)`.
16. Stores as `layers`: Calls `readProjectLayers(worktree)`.
17. Stores as `needs`: Calls `requirementsFor(layers, null)`.
18. Stores as `largestNeed`: Calls `boxRequirements(layers)`.
19. Calls `check(true, "project requirements", `${gb(needs.memoryBytes)} per run, ${gb(largestNeed…`.
20. **If** `!turboPassesChrome(worktree.path)`:
   1. Calls `console.log("- note: turbo.json runs tasks in strict env mode without CHROME in globalP…`.
21. Stores as `config`: Awaits `providerConfig(machine, marker)`.
22. **If** `config.kind === "boat"`:
   1. Stores as `plan`: Awaits `boatPlan()`.
   2. Calls `check(plan.maxActiveSandboxes !== null, "boat plan", plan.maxActiveSandboxes !== null ?…`.
   3. Stores as `top`: Calls `largestBoat(plan.available, config.maxType)`. *(callee intent: The largest boat type the plan allows, within `maxType`.)*
   4. Sets `fits` to `top !== null && largestNeed.memoryBytes <= top.memoryGb * GB * FIT`.
   5. Calls `check(top !== null, "largest box", `${top ? `${top.type} (${top.memoryGb} GB)` : "none …`.
   6. Stores as `[{ providerFor }, { describeImage }]`: **Runs concurrently**: `import("./provider.ts")`, `import("./image.ts")`
   7. Stores as `image`: Calls `describeImage(providerFor(machine, marker).name, worktree)`.
   8. Calls `check(image.failure === null, "image for new sandboxes", image.failure ? `${image.failu…`.
23. Sets `acquired` to `undefined`.
24. **Runs protected scope** with failure handling:
   1. Mutates state: acquired = await acquireBox(worktree).
   **On failure** (`error (error)`):
      1. Calls `check(false, "box", (error as Error).message)`.
      2. Returns `1`.
25. Stores as `probe`: Awaits `sshRun(acquired.box.ssh, "uname -m; nproc; .vibestack/node/bin/node -v 2>/dev/null || e…`.
26. **If** `!check(probe.code === 0, "ssh to box", probe.code === 0 ? `${acquired.box.name}…`:
   1. Returns `1`.
27. Stores as `[arch, cpus, node, scope, linger]`: Calls `probe.stdout.toString().trim().split("\n")`.
28. Calls `check(arch === "x86_64", "box architecture", `${arch} with ${cpus} cpus${arch === "x86_…`.
29. Calls `check(node !== "no-node", "box toolchain", node === "no-node" ? "bootstraps on the firs…`.
30. Sets `limits` to `linger !== "linger" ? "off (no linger)" : scope === "scoped" ? "systemd user scopes…`.
31. Calls `check(limits === "systemd user scopes" || node === "no-node", "per-run memory limits", …`.
32. Stores as `token`: Calls `spawnSync("gh", ["auth", "token"], { encoding: "utf8" })`.
33. Calls `console.log(token.status === 0 ? "✓ GitHub token for the box's fetches from origin: gh …`.
34. Returns `failed ? 1 : 0`.

<details>
<summary>Details & Provenance (`cli.ts:L543-L605`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:543-605` (offsets `32226..37808`, hash `c05878500e28`)

</details>

### `shell` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `[{ acquireBox }, { destination, sshOpti…`: **Runs concurrently**: `import("./client.ts")`, `import("./ssh.ts")`
2. Stores as `worktree`: Calls `requireWorktree(cwd)`.
3. Stores as `{ box }`: Awaits `acquireBox(worktree)`.
4. Stores as `rel`: Calls `path.relative(worktree.path, cwd)`.
5. Sets `command` to ``cd ${shellQuote([path.join(worktree.path, rel)])} 2>/dev/null || cd ~/vs/${worktre…`.
6. Returns result of: Calls `run("ssh", [...sshOptions(box.ssh), "-t", destination(box.ssh), command])`. *(callee intent: ------------------------------------------------------------- providers)*

<details>
<summary>Details & Provenance (`cli.ts:L607-L614`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:607-614` (offsets `37810..38428`, hash `cb39bb9348a1`)

</details>

### `boatAction` (function)

- **Inputs:** `action: "stop" | "destroy" | "template"`, `cwd: string`, `args: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `[{ providerFor }, { sealBox }, { saveIm…`: **Runs concurrently**: `import("./provider.ts")`, `import("./client.ts")`, `import("./image.ts")`
2. Stores as `worktree`: Calls `requireWorktree(cwd)`.
3. Stores as `machine`: Calls `loadMachine()`.
4. Stores as `provider`: Calls `providerFor(machine, readMarker(worktree))`.
5. **If** `action === "template"`:
   1. Stores as `saved`: Awaits `saveImage({ provider, worktree, seal: () => sealBox(worktree), force: !args.includes("-…`.
   2. **If** `saved.kind === "busy"`:
      1. Calls `console.log(`not saved: ${saved.jobs} run${saved.jobs === 1 ? " is" : "s are"} still wr…`.
      **Otherwise:**
         1. **If** `saved.kind === "fresh"`:
            1. Calls `console.log(`image ${saved.image.name} is up to date with this worktree's box`)`.
            **Otherwise:**
               1. Calls `console.log(`saved image ${saved.image.name} in ${Math.round(saved.snapshotMs / 1000)}s…`.
   3. Returns `0`.
6. Stores as `known`: Calls `readState<{ id: string }>("boat", worktree.key)`.
7. **If** `!known`:
   1. Calls `console.log("this worktree has no sandbox")`.
   2. Returns `0`.
8. **[Opaque expression]** `action === "stop" ? provider.stop(known.id) : provider.destroy(known.id)` (`cli.ts:L633`).
9. **If** `action === "destroy"`:
   1. Calls `fs.rmSync(path.join(cacheDir(), "boat", `${worktree.key}.json`), { force: true })`.
10. Calls `console.log(`${action === "stop" ? "stopped" : "deleted"} ${known.id}`)`.
11. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L616-L637`, status: partial)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:616-637` (offsets `38430..40095`, hash `beb53f4fab91`)

</details>

### `stoppedToDelete` (exported function)

- **Author intent (jsdoc):** Pure. The stopped sandboxes vibestack made that gc deletes: one whose worktree this machine no longer has, and any stopped longer than `afterMs`, another machine's too, when nothing can still collect a result or output from it. A running or idle sandbox is never one: it may hold a run, or a worktree's next command.
- **Inputs:** `boxes: readonly BoxStatus[]`, `worktreeOf: (id: string) => string | undefined`, `exists: (worktree: string) => boolean`, `now: number`, `afterMs: number`
- **Contract (declared/inferred):** Returns `BoxStatus[]`

**Execution sequence:**
1. Returns result of: Calls `boxes.filter((box) => { if (!box.detail.startsWith("vs ") || !/^stopped$/i.test(box.sta…`.

<details>
<summary>Details & Provenance (`cli.ts:L647-L653`, status: explained)</summary>

- Raw return type: `BoxStatus[]`
- Source span: `packages/vibestack/src/remote/cli.ts:647-653` (offsets `40610..41097`, hash `f238d8d50da1`)

</details>

### `gc` (function)

- **Author intent (jsdoc):** Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc.
- **Inputs:** `args: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ providerFor }`: Awaits `import("./provider.ts")`.
2. Stores as `machine`: Calls `loadMachine()`.
3. Stores as `boats`: Calls `Object.entries(machine.providers).filter(([, config]) => config.kind === "boat")`.
4. **If** `!boats.length`:
   1. Returns `0`.
5. Sets `failed` to `0`.
6. Stores as `dir`: Calls `path.join(cacheDir(), "boat")`.
7. **Loops (for-of)** over `const boat of boats`:
   1. Stores as `provider`: Calls `providerFor(machine, { provider: boat[0] })`.
   2. Stores as `states`: Calls `(fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((name) => name.endsWith(".json")…`.
   3. Sets `destroy` to `(id: string, what: string) => provider.destroy(id).then(() => { console.log(`delete…`.
   4. Stores as `listed`: Awaits `provider.list()`.
   5. Sets `config` to `boat[1].kind === "boat" ? boat[1] : null`.
   6. Sets `afterMs` to `(config?.deleteStoppedAfterHours ?? DELETE_STOPPED_AFTER_HOURS) * 3_600_000`.
   7. Sets `recorded` to `new Map(states.map((state) => [state.id, state]))`.
   8. Sets `deleted` to `new Set<string>()`.
   9. Sets `deleteStopped` to `async (box: BoxStatus): Promise<boolean> => { const state = recorded.get(box.name);…`.
   10. **Loops (for-of)** over `const box of stoppedToDelete(listed, (id) => recorded.get(id)?…`:
      1. **If** `await deleteStopped(box)`:
         1. Calls `deleted.add(box.name)`.
         2. Mutates state: Removes `box.name` from `recorded`.
   11. Calls `writeState("sweep", "boat", { at: Date.now() })`.
   12. **If** `args.includes("--stopped")`:
      1. **[Opaque expression]** `continue;` (`cli.ts:L706`).
   13. **Loops (for-of)** over `const state of states.filter((known) => recorded.has(known.id))`:
      1. **If** `state.worktree && fs.existsSync(state.worktree)`:
         1. **[Opaque expression]** `continue;` (`cli.ts:L708`).
      2. **If** `await destroy(state.id, state.worktree ?? "unknown worktree")`:
         1. Calls `fs.rmSync(state.file, { force: true })`.
   14. Sets `known` to `new Set(states.map((state) => state.id))`.
   15. Stores as `orphans`: Calls `listed.filter((box) => box.detail.startsWith("vs ") && !known.has(box.name) && !deleted…`.
   16. **Loops (for-of)** over `const box of orphans`:
      1. **If** `args.includes("--yes")`:
         1. Awaits `destroy(box.name, `${box.detail}, ${box.state}`)`.
         **Otherwise:**
            1. Calls `console.log(`unrecorded ${box.name} (${box.detail}, ${box.state})`)`.
   17. **If** `orphans.length && !args.includes("--yes")`:
      1. Calls `console.log("these sandboxes match no worktree on this machine; `vibestack-remote gc --…`.
8. Returns `failed ? 1 : 0`.

<details>
<summary>Details & Provenance (`cli.ts:L656-L720`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:656-720` (offsets `41209..44743`, hash `65f0648d8c53`)

</details>

### `age` (function)

- **Author intent (comment):** ------------------------------------------------------------- runs
- **Inputs:** `since: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `minutes`: Calls `Math.max(0, Math.round((Date.now() - since) / 60_000))`.
2. Returns `minutes < 120 ? `${minutes}m` : `${Math.round(minutes / 60)}h``.

<details>
<summary>Details & Provenance (`cli.ts:L724-L727`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/cli.ts:724-727` (offsets `44816..44998`, hash `423b3dafde75`)

</details>

### `remoteWorktree` (function)

- **Author intent (jsdoc):** The worktree a question about runs on a box is asked in: one of a repository that runs remotely.
- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `Worktree`

**Execution sequence:**
1. Stores as `worktree`: Calls `requireWorktree(cwd)`.
2. **If** `!readMarker(worktree)`:
   1. **Throws** `new Error("remote is not enabled for this repository (`vibestack-remote enable`…`.
3. Returns `worktree`.

<details>
<summary>Details & Provenance (`cli.ts:L730-L734`, status: explained)</summary>

- Raw return type: `Worktree`
- Source span: `packages/vibestack/src/remote/cli.ts:730-734` (offsets `45104..45362`, hash `35afd5a5939d`)

</details>

### `answered` (function)

- **Author intent (jsdoc):** A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.
- **Inputs:** `ask: () => Promise<number>`, `say: (why: NoBox["why"]) => string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ NoBox: Missing }`: Awaits `import("./client.ts")`.
2. **Runs protected scope** with failure handling:
   1. Returns result of: Awaits `ask()`.
   **On failure** (`error (error)`):
      1. **If** `!(error instanceof Missing)`:
         1. **Throws** `error`.
      2. Calls `console.log(`${error.message}${say(error.why)}`)`.
      3. Returns `0`.

<details>
<summary>Details & Provenance (`cli.ts:L737-L746`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:737-746` (offsets `45515..45855`, hash `128c3fe4bcf2`)

</details>

### `runs` (function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `worktree`: Calls `remoteWorktree(cwd)`. *(callee intent: The worktree a question about runs on a box is asked in: one of a repository that runs remotely.)*
2. Stores as `{ boxJobs }`: Awaits `import("./client.ts")`.
3. Returns result of: Calls `answered(async () => { const jobs = await boxJobs(worktree); if (!jobs.length) { consol…`. *(callee intent: A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.)*

<details>
<summary>Details & Provenance (`cli.ts:L748-L761`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:748-761` (offsets `45857..46628`, hash `747d52da71c9`)

</details>

### `pickJob` (function)

- **Author intent (jsdoc):** The run `id` names, else the newest live run, else (to follow one, never to drop one) the newest finished run. `resume`: wake a stopped sandbox to look.
- **Inputs:** `worktree: Worktree`, `id: string | undefined`, `orFinished: boolean`, `resume: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<JobListing>`

**Execution sequence:**
1. Stores as `{ boxJobs }`: Awaits `import("./client.ts")`.
2. Stores as `jobs`: Awaits `boxJobs(worktree, resume)`.
3. Sets `job` to `id ? jobs.find((candidate) => candidate.runId === id) : jobs.findLast((candidate) =…`.
4. **If** `job`:
   1. Returns `job`.
5. **If** `id`:
   1. **Throws** `new Error(`the box has no run ${id} for this worktree; \`vibestack-remote runs\…`.
6. **Throws** `new Error(jobs.length ? "no run of this worktree is live; `vibestack-remote can…`.

<details>
<summary>Details & Provenance (`cli.ts:L764-L771`, status: explained)</summary>

- Raw return type: `Promise<JobListing>`
- Source span: `packages/vibestack/src/remote/cli.ts:764-771` (offsets `46790..47469`, hash `df0703ff89bb`)

</details>

### `attach` (function)

- **Inputs:** `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ attachJob }`: Awaits `import("./client.ts")`.
2. Stores as `worktree`: Calls `remoteWorktree(cwd)`. *(callee intent: The worktree a question about runs on a box is asked in: one of a repository that runs remotely.)*
3. Stores as `tail`: Calls `option(args, "--tail")`.
4. **If** `tail !== undefined && !/^\d+$/.test(tail)`:
   1. **Throws** `new Error("--tail takes a number of lines")`.
5. Returns result of: Calls `attachJob(worktree, await pickJob(worktree, args[0], true, true), tail === undefined ? …`.

<details>
<summary>Details & Provenance (`cli.ts:L773-L779`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:773-779` (offsets `47471..47897`, hash `c55786f885b2`)

</details>

### `cancel` (function)

- **Inputs:** `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `{ cancelJob }`: Awaits `import("./client.ts")`.
2. Stores as `worktree`: Calls `remoteWorktree(cwd)`. *(callee intent: The worktree a question about runs on a box is asked in: one of a repository that runs remotely.)*
3. Returns result of: Calls `answered(async () => { const job = await pickJob(worktree, args[0], false, false); cons…`. *(callee intent: A worktree with no sandbox, or a stopped one, has nothing running: for a question about what runs, that is the answer, and `say` adds the rest.)*

<details>
<summary>Details & Provenance (`cli.ts:L781-L790`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:781-790` (offsets `47899..48430`, hash `c7c9e10ed9a8`)

</details>

### `pull` (function)

- **Author intent (jsdoc):** `vsr pull [glob...]`: the globs are relative to the current directory, as a shell's are.
- **Inputs:** `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `worktree`: Calls `remoteWorktree(cwd)`. *(callee intent: The worktree a question about runs on a box is asked in: one of a repository that runs remotely.)*
2. Stores as `bad`: Calls `args.find((glob) => glob.startsWith("/") || glob.split("/").includes(".."))`.
3. **If** `bad`:
   1. **Throws** `new Error(`pull takes globs relative to this directory, inside the worktree, no…`.
4. Stores as `here`: Calls `path.relative(fs.realpathSync(worktree.path), fs.realpathSync(cwd)).split(path.sep).joi…`.
5. Stores as `{ pullOutputs }`: Awaits `import("./client.ts")`.
6. Returns result of: Calls `pullOutputs(worktree, here ? args.map((glob) => `${here}/${glob}`) : args)`.

<details>
<summary>Details & Provenance (`cli.ts:L793-L800`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:793-800` (offsets `48528..49086`, hash `15ee921dbc01`)

</details>

### `main` (exported function)

- **Author intent (comment):** ------------------------------------------------------------- main
- **Inputs:** `argv: readonly string[]`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `args` to `[...argv]`.
2. Stores as `command`: Calls `args.shift()`.
3. **Runs protected scope** with failure handling:
   1. **Matches** `command`:
      **When** `"exec"`:
         1. Stores as `tool`: Calls `args.shift()`.
         2. **If** `!SHIMMED.includes(tool)`:
            1. **Throws** `new Error(`exec takes one of ${SHIMMED.join(", ")}`)`.
         3. Returns result of: Awaits `exec(tool, args, cwd)`.
      **When** `"run"`:
         1. Returns result of: Awaits `exec("vsr", args[0] === "--" ? args.slice(1) : args, cwd)`.
      **When** `"setup"`:
         1. Returns result of: Awaits `setup()`.
      **When** `"add"`:
         1. Returns result of: Awaits `add(args)`.
      **When** `"enable"`:
         1. Returns result of: Calls `enable(args, cwd)`. *(callee intent: ------------------------------------------------------------- repository)*
      **When** `"disable"`:
         1. Returns result of: Calls `disable(cwd)`.
      **When** `"status"`:
         1. Returns result of: Awaits `status(cwd)`. *(callee intent: Never creates, resumes or wakes a box: boat's sandbox comes from local state and `boat info`.)*
      **When** `"stats"`:
         1. Returns result of: Awaits `stats(args, cwd)`.
      **When** `"doctor"`:
         1. Returns result of: Awaits `doctor(cwd)`.
      **When** `"shell"`:
         1. Returns result of: Awaits `shell(cwd)`.
      **When** `"runs"`:
      **When** `"attach"`:
      **When** `"cancel"`:
      **When** `"pull"`:
         1. **If** `args.some((arg) => arg === "--help" || arg === "-h")`:
            1. Calls `console.log(USAGE)`.
            2. Returns `0`.
         2. Returns result of: Awaits `{ runs: () => runs(cwd), attach: () => attach(args, cwd), cancel: () => cancel(args, cw…`.
      **When** `"stop"`:
      **When** `"destroy"`:
      **When** `"template"`:
         1. Returns result of: Awaits `boatAction(command, cwd, args)`.
      **When** `"gc"`:
         1. Returns result of: Awaits `gc(args)`. *(callee intent: Local state is removed only once its sandbox is deleted, so a failed delete is retried by the next gc.)*
      **When** `undefined`:
      **When** `"help"`:
      **When** `"--help"`:
      **When** `"-h"`:
         1. Calls `console.log(USAGE)`.
         2. Returns `0`.
      **When** `default`:
         1. Calls `console.error(USAGE)`.
         2. Returns `2`.
   **On failure** (`error (error)`):
      1. Calls `note((error as Error).message)`.
      2. Returns `command === "exec" || command === "run" ? EXIT_UNAVAILABLE : 1`.

<details>
<summary>Details & Provenance (`cli.ts:L804-L836`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/cli.ts:804-836` (offsets `49159..50750`, hash `1a63c9fbceab`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.me…` (`cli.ts:L838-L843`).

<details>
<summary>Details & Provenance (`cli.ts:L838-L843`, status: opaque)</summary>

- Source span: `packages/vibestack/src/remote/cli.ts:838-843` (offsets `50752..51050`, hash `c1190bcd4ec4`)

</details>
