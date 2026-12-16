# helpers.ts

*Source: [packages/vibestack/src/remote/test/helpers.ts](../../../../../../packages/vibestack/src/remote/test/helpers.ts) · TypeScript · rev `aa7b687147c7`*

## Types & Contracts

- **`LaptopFixtureOptions`** *(interface)* — readonly `files: Record<string, string>`, readonly `remote: Record<string, unknown>`, readonly `machine?: Record<string, unknown>`, readonly `box?: string`, readonly `prepared?: boolean` · [helpers.ts:189–195](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L189-L195)

## Behavior

### `dirs`

*Returns `string[]`.*

Sets `dirs` to `[]`.

*Source: [helpers.ts:12](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L12)*

### `registerCleanup()`

Calls `afterAll(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, fo…`.

*Source: [helpers.ts:13–17](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L13-L17)*

### `repo(files)`

*Takes `files` (`Record<string, string>`); returns `string`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-test-"))` (as `dir`).
- Appends `dir` to `dirs`.
- Sets `run` to `(...args: string[]) => execFileSync("git", args, { cwd: dir, stdio: "pipe" })`.
- Calls `run("init", "-q", "-b", "main")`.
- Calls `run("config", "user.email", "t@example.com")`.
- Calls `run("config", "user.name", "t")`.
- **For each `[file, body]` in `Object.entries(files)`:**
  - Calls `write(dir, file, body)`.
- Calls `run("add", "-A")`.
- Calls `run("commit", "-q", "-m", "initial")`.
- Returns `dir`.

*Source: [helpers.ts:19–30](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L19-L30)*

### `write(dir, file, body)`

*Takes `dir` (`string`), `file` (`string`), and `body` (`string`).*

Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`, then calls `fs.writeFileSync(path.join(dir, file), body)`.

*Source: [helpers.ts:32–35](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L32-L35)*

### `fakeTools()`

*Returns `{ cache: any; bin: any; script: (name: string, body: string) => void; }`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-cache-"))` (as `cache`).
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-bin-"))` (as `bin`).
- Appends `cache` to `dirs`.
- Sets `script` to `(name: string, body: string) => { write(bin, name, `#!/bin/sh\n${body}\n`); fs.chmo…`.
- Returns `{ cache, bin, script }`.

*Source: [helpers.ts:37–43](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L37-L43)*

### `read(dir, file)`

*Takes `dir` (`string`) and `file` (`string`).*

Returns the result of `fs.readFileSync(path.join(dir, file), "utf8")`.

*Source: [helpers.ts:45](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L45)*

### `git(dir, args)`

*Takes `dir` (`string`) and `args` (`string[]`).*

Returns the result of `execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim()`.

*Source: [helpers.ts:46](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L46)*

### `opts`

*Returns `{ include: string[]; maxFileBytes: number; }`.*

Sets `opts` to `{ include: ["**/.env"], maxFileBytes: 1024 }`.

*Source: [helpers.ts:47](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L47)*

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [helpers.ts:48](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L48)*

### `until(readFn, what, ms?)`

*Takes `readFn` (`() => T | undefined`), `what` (`string`), and optional `ms` (`number`); asynchronously returns `Promise<T>`.*

- Sets `deadline` to `Date.now() + ms`.
- **For ; ; :**
  - Calls `readFn()` (as `value`).
  - Returns `value` if `value` is present.
  - Throws `Error` (``timed out waiting for ${what}``) if `Date.now()` exceeds `deadline`.
  - Awaits `sleep(25)`.

*Source: [helpers.ts:50–58](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L50-L58)*

### `BOOTSTRAP`

Calls `path.join(import.meta.dirname, "..", "bootstrap.sh")` (as `BOOTSTRAP`).

*Source: [helpers.ts:60](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L60)*

### `FAKE_NODE`

*Returns `"9.9.9"`.*

Sets `FAKE_NODE` to `"9.9.9"`.

*Source: [helpers.ts:61](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L61)*

### `hasXz`

*Returns `boolean`.*

Sets `hasXz` to `spawnSync("xz", ["--version"]).status === 0`.

*Source: [helpers.ts:62](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L62)*

### `fakeToolchain()`

*Returns `string`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-tools-"))` (as `dir`).
- Appends `dir` to `dirs`.
- Sets `script` to `(file: string, body: string) => { write(dir, file, body); fs.chmodSync(path.join(di…`.
- Sets `pnpm` to ``#!/bin/sh\necho "$*" >> "$HOME/pnpm-calls"\ncase "$1" in -v) echo 10.0.0 ;; instal…`.
- Calls `script(`dist/node-v${FAKE_NODE}/bin/node`, `#!/bin/bash\nif [ "$1" = -v ]; then echo v$…`.
- Calls `script(`dist/node-v${FAKE_NODE}/bin/npm`, `#!/usr/bin/env node\nprintf '%s' '${pnpm}' >…`.
- Calls `execFileSync("tar", ["-cJf", path.join(dir, "node.tar.xz"), "-C", path.join(dir, "dist"…`.
- Calls `script("bin/curl", `#!/bin/sh\n{ readlink "$HOME/.vibestack/node" || echo none; } >> "$…`.
- Calls `script("bin/sudo", "#!/bin/sh\nexit 1\n")`.
- Returns the result of `path.join(dir, "bin")`.

*Source: [helpers.ts:64–75](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L64-L75)*

### `jobKey(seed)`

*Takes `seed` (`string`); returns `JobKey`.*

Calls `seed.padEnd(32, "0")` (as `key`), throws `Error` (``not a job key: ${key}``) if `!isJobKey(key)`, and returns `key`.

*Source: [helpers.ts:77–81](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L77-L81)*

### `BOX`

Calls `path.join(import.meta.dirname, "..", "box.ts")` (as `BOX`).

*Source: [helpers.ts:83](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L83)*

### `GATE`

*Returns `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`.*

Sets `GATE` to `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`.

*Source: [helpers.ts:84](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L84)*

### `isAck(line)`

*Takes `line` (`Numbered<FromBox> | Link`); returns `boolean`.*

Returns `!("frame" in line) && line.t === "ack"`.

*Source: [helpers.ts:85](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L85)*

### `boxFor(script, setup?, files?)`

*Takes `script` (`string`), optional `setup` (`string[]`), and optional `files` (`Record<string, string>`); returns `{ dir: string; home: any; bare: any; request: RunRequest; worktree: any; advance: (changed: Record<string, string>) => any; }`.*

- Calls `repo({ "a.txt": "a\n", ...files })` (as `dir`).
- Calls `fs.mkdtempSync("/tmp/vsb-")` (as `home`).
- Appends `home` to `dirs`.
- Calls `path.join(home, ".vibestack", "repos", "r.git")` (as `bare`).
- Calls `execFileSync("git", ["init", "-q", "--bare", bare])`.
- Calls `execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir })`.
- Calls `git(dir, "rev-parse", "HEAD")` (as `state`).
- Sets `request` to `{ agent: "test", repoKey: "r", key: "k", worktree: path.join(home, "wt"), home, cwd…`.
- Sets `advance` to `(changed: Record<string, string>) => { for (const [file, body] of Object.entries(ch…`.
- Returns `{ dir, home, bare, request, worktree: path.join(home, "wt"), advance }`.

*Source: [helpers.ts:87–107](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L87-L107)*

### `link(home, runId, fresh, acknowledge?, client?, key?, env?)`

*Accepts props `home` (`string`), `runId` (`string`), `fresh` (`boolean`), optional `acknowledge` (`boolean`), optional `client` (`string`), optional `key` (`JobKey`), and optional `env` (`NodeJS.ProcessEnv`); returns `{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<FromBox>[…`.*

- Calls `spawn(process.execPath, [BOX, "run", runId, ...(fresh ? ["new", ...(key ? [key] : [])] …` (as `child`).
- Sets `outLines` to `[]`.
- Calls `child.stdout.on("data", lineReader((line) => outLines.push(decodeFromBox(line))))`.
- Calls `child.stdin.on("error", () => undefined)`.
- Sets `send` to `(frame: ToBox | Link, n?: number) => { if (child.stdin.writable) child.stdin.write(…`.
- Sets `hello` to `(seen: number) => send({ t: "hello", seen, client })`.
- Sets `frames` to `() => outLines.filter((line): line is Numbered<FromBox> => "frame" in line)`.
- Sets `acknowledging` to `acknowledge`.
- Calls `setInterval(() => { if (acknowledging && outLines.some(isAck)) send({ t: "ack", n: fram…` (as `ping`).
- Sets `fallSilent` to `() => { acknowledging = false; }`.
- Sets `closed` to `new Promise<void>((resolve) => child.on("close", () => { clearInterval(ping); resol…`.
- Sets `find` to `<T extends FromBox["t"]>(t: T) => frames().find((line) => line.frame.t === t)`.
- Returns `{ child, client, lines: outLines, send, hello, frames, find, closed, fallSilent }`.

*Source: [helpers.ts:109–128](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L109-L128)*

### `startRun(home, runId, request, acknowledge?, env?)`

*Takes `home` (`string`), `runId` (`string`), `request` (`RunRequest`), optional `acknowledge` (`boolean`), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<F…`.*

- Calls `link(home, runId, true, { acknowledge, key: request.job, env })` (as `first`).
- Calls `first.hello(0)`.
- Calls `first.send({ t: "start", run: request }, 1)`.
- **If** `acknowledge`:
  - Awaits `until(() => first.lines.find(isAck), "the box's ack")`.
  - Calls `first.send({ t: "ack", n: 0 })`.
- Returns `first`.

*Source: [helpers.ts:130–139](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L130-L139)*

### `text(frames, stream?)`

*Takes `frames` (`readonly Numbered<FromBox>[]`) and optional `stream` (`"out" | "err"`); returns `string`.*

Returns the result of `frames.map(({ frame }) => (frame.t === stream ? Buffer.from(frame.data, "base64").toStr…`.

*Source: [helpers.ts:141–142](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L141-L142)*

### `records(home)`

*Takes `home` (`string`); returns `RunRecord[]`.*

Calls `path.join(home, ".vibestack", "runs.jsonl")` (as `file`), then returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((line) => JSON…`.

*Source: [helpers.ts:144–147](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L144-L147)*

### `runsLeft(home)`

*Takes `home` (`string`); returns `any[]`.*

Returns `[ ...fs.readdirSync(path.join(home, ".vibestack", "runs")).filter((name) => name !== "by-…`.

*Source: [helpers.ts:149–152](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L149-L152)*

### `owned(home, runId)`

*Takes `home` (`string`) and `runId` (`string`).*

Returns the result of `fs.existsSync(path.join(home, ".vibestack", "runs", `${runId}.sock`))`.

*Source: [helpers.ts:154](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L154)*

### `onBox(home, args)`

*Takes `home` (`string`) and `args` (`string[]`).*

Returns the result of `JSON.parse(execFileSync(process.execPath, [BOX, ...args], { env: { ...process.env, HOME…`.

*Source: [helpers.ts:156–157](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L156-L157)*

### `finish(home, runId, request, env?)`

*Takes `home` (`string`), `runId` (`string`), `request` (`RunRequest`), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ record: RunRecord | null; out: string; err: string; phases: string[]; warm: string[]; result: { readonly t: "result"; readonly base: Sha; readonly result: Sha; readonly …`.*

- Awaits `startRun(home, runId, { ...request, job: jobKey(digest(runId, 32)) }, true, env)` (as `run`).
- Awaits `until(() => run.find("exit"), "the exit frame")` (as `exit`).
- Calls `run.send({ t: "bye" }, 2)`.
- Reads `run.closed`.
- Calls `text(run.frames(), "err")` (as `err`).
- Sets `result` to `run.find("result")?.frame`.
- Returns `{ record: exit.frame.t === "exit" ? exit.frame.record : null, out: text(run.frames()), er…`.

*Source: [helpers.ts:159–172](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L159-L172)*

### `lines(file)`

*Takes `file` (`string`).*

Returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n") : []`.

*Source: [helpers.ts:174](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L174)*

### `withServer(handler, body)`

*Takes `handler` (`http.RequestListener`) and `body` (`(apiUrl: string) => Promise<void>`).*

- Calls `http.createServer(handler)` (as `worker`).
- Reads `new Promise<void>((resolve) => worker.listen(0, "127.0.0.1", resolve))`.
- **Runs with guaranteed cleanup:**
  - Awaits `body(`http://127.0.0.1:${(worker.address() as { port: number }).port}`)`.
  **Always afterwards:**
    - Calls `worker.closeAllConnections()`.
    - Reads `new Promise((resolve) => worker.close(resolve))`.

*Source: [helpers.ts:176–185](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L176-L185)*

### `POOL`

*Returns `{ defaultProvider: string; providers: { pool: { kind: string; boxes: { name: string; host: string; }[]; }; }; homeFiles: never[]; }`.*

Sets `POOL` to `{ defaultProvider: "pool", providers: { pool: { kind: "ssh", boxes: [{ name: "b", h…`.

*Source: [helpers.ts:187](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L187)*

### `laptopFixture(files, remote, machine?, box?, prepared?)`

*Accepts props `files`, `remote`, optional `machine`, optional `box`, and optional `prepared`; returns `{ laptop: any; home: any; dir: string; startCli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => { child: any; said: { out: string; err: string; }; code: Promi…`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-laptop-"))` (as `laptop`).
- Calls `fs.mkdtempSync("/tmp/vsb-")` (as `home`).
- Appends `laptop` to `dirs`.
- Calls `repo({ "a.txt": "a\n", "vibestack.json": JSON.stringify({ remote: { setup: [], provisio…` (as `dir`).
- Calls `write(dir, ".git/vibestack-remote.json", "{}")`.
- Calls `write(laptop, ".config/vibestack/remote.json", JSON.stringify(machine))`.
- Calls `agentDigest(agentFiles())` (as `agent`).
- Calls `fs.mkdirSync(path.join(home, ".vibestack", "node", "bin"), { recursive: true })`.
- Calls `fs.symlinkSync(process.execPath, path.join(home, ".vibestack", "node", "bin", "node"))`.
- **If** `prepared`:
  - **For each `file` in `agentFiles()`:**
    - Calls `write(home, path.join(".vibestack", "agent", agent, path.basename(file)), fs.readFileSy…`.
  - Calls `write(laptop, path.join(".cache", "vibestack", "remote", "box", `${digest(box)}.json`),…`.
- Sets `startCli` to `(args: readonly string[], env: NodeJS.ProcessEnv = {}, cwd = dir) => { const child …`.
- Returns `{ laptop, home, dir, startCli }`.

*Source: [helpers.ts:197–222](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L197-L222)*

### `laptopFor(files, remote?, prepared?, control?, before?, boxEnv?)`

*Accepts props `files` (`Record<string, string>`), optional `remote` (`Record<string, unknown>`), optional `prepared` (`boolean`), optional `control` (`string`), optional `before` (`string`), and optional `boxEnv` (`string`); returns `{ laptop: any; home: any; dir: string; vsr: (...args: string[]) => { child: any; said: { out: string; err: string; }; code: Promise<number | null>; }; client: (command: string) =>…`.*

- Calls `laptopFixture({ files, remote, prepared })` (as `{ laptop, home, dir, startCli }`).
- Calls `write(laptop, "bin/ssh", `#!/bin/sh BOX="${home}" while [ $# -gt 0 ]; do case "$1" in -…`.
- Calls `fs.chmodSync(path.join(laptop, "bin", "ssh"), 0o755)`.
- Sets `vsr` to `(...args: string[]) => startCli(["exec", "vsr", ...args])`.
- Sets `client` to `(command: string) => vsr("sh", "-c", command)`.
- Sets `boxWorktree` to `() => path.join(home, "vs", fs.readdirSync(path.join(home, "vs"))[0]!)`.
- Returns `{ laptop, home, dir, vsr, client, boxWorktree }`.

*Source: [helpers.ts:224–246](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L224-L246)*

### `runOf(err)`

*Takes `err` (`string`); returns `string | undefined`.*

Returns `/(?:\(run|attached to run) ([\w-]+)/.exec(err)?.[1]`.

*Source: [helpers.ts:248](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L248)*

### `laptopWith(remote, files?, machine?, box?)`

*Takes `remote` (`Record<string, unknown>`), optional `files` (`Record<string, string>`), optional `machine` (`Record<string, unknown>`), and optional `box` (`string`); returns `{ laptop: any; home: any; dir: string; tool: (name: string, body: string) => void; cli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => Promise<{ out: string; …`.*

- Calls `laptopFixture({ files, remote, machine, box })` (as `{ laptop, home, dir, startCli }`).
- Sets `tool` to `(name: string, body: string) => { write(laptop, `bin/${name}`, `#!/bin/sh\n${body}`…`.
- Calls `tool("ssh", `while [ $# -gt 0 ]; do case "$1" in -O) [ ! -f "$HOME/boat-state" ] || [ -…`.
- Sets `cli` to `async (args: readonly string[], env: NodeJS.ProcessEnv = {}, cwd = dir) => { const …`.
- **`vsr(args, env, cwd)`** — Returns the result of `cli(["exec", "vsr", ...args], env, cwd)`.

*Source: [helpers.ts:250–269](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L250-L269)*
