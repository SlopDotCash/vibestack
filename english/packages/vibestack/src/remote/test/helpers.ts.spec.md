# helpers.ts

*Source: [packages/vibestack/src/remote/test/helpers.ts](../../../../../../packages/vibestack/src/remote/test/helpers.ts) · TypeScript · rev `aa7b687147c7`*

## Data Shapes & Contracts

### `LaptopFixtureOptions` *(Data Shape)* · [helpers.ts:189–195](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L189-L195)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | map from text to text | required, read-only |
| **remote** | map from text to any value | required, read-only |
| **machine** | map from text to any value | optional, read-only |
| **box** | text | optional, read-only |
| **prepared** | yes/no flag | optional, read-only |

## Behavior

### `dirs`

*Returns list of text.*

Sets the dirs to an empty list.

*Source: [helpers.ts:12](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L12)*

### `registerCleanup()`

Calls `afterAll(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, fo…`.

*Source: [helpers.ts:13–17](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L13-L17)*

### `repo(files)`

*Takes `files` (map from text to text); returns text.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-test-"))`.
- Appends the directory to the dirs.
- Helper **`run(args)`** — Delegates to `execFileSync("git", args, { cwd: dir, stdio: "pipe" })`.
- Calls `run("init", "-q", "-b", "main")`.
- Calls `run("config", "user.email", "t@example.com")`.
- Calls `run("config", "user.name", "t")`.
- Walks through each entry (`file` and `body`) in `Object.entries(files)`:
  - Calls `write(dir, file, body)`.
- Calls `run("add", "-A")`.
- Calls `run("commit", "-q", "-m", "initial")`.
- Returns the directory.

*Source: [helpers.ts:19–30](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L19-L30)*

### `write(dir, file, body)`

*Takes `dir` (text), `file` (text), and `body` (text).*

Creates directory `path.dirname(path.join(dir, file))`, then writes file `path.join(dir, file)`.

*Source: [helpers.ts:32–35](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L32-L35)*

### `fakeTools()`

*Returns `{ cache: any; bin: any; script: (name: string, body: string) => void; }`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-cache-"))`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-bin-"))`.
- Appends the cache to the dirs.
- Helper **`script(name, body)`** — Calls `write(bin, name, `#!/bin/sh\n${body}\n`)`, then calls `fs.chmodSync(path.join(bin, name), 0o755)`.
- Returns `cache`, `bin`, and `script`.

*Source: [helpers.ts:37–43](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L37-L43)*

### `read(dir, file)`

*Takes `dir` (text) and `file` (text).*

Reads file `path.join(dir, file)`.

*Source: [helpers.ts:45](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L45)*

### `git(dir, args)`

*Takes `dir` (text) and `args` (list of text).*

Trims whitespace from `execFileSync("git", args, { cwd: dir, encoding: "utf8" })`.

*Source: [helpers.ts:46](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L46)*

### `opts`

| Key | Value |
| :--- | :--- |
| `include` | ["**/.env"] |
| `maxFileBytes` | 1024 |

*Source: [helpers.ts:47](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L47)*

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [helpers.ts:48](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L48)*

### `until(readFn, what, ms?)`

*Takes `readFn` (optional function returning `T`), `what` (text), and optional `ms` (number); asynchronously returns `T`.*

- Sets the deadline to `Date.now() + ms`.
- For ; ; :
  - Calls `readFn()`.
  - Returns the value if the value is present.
  - Throws an error (`timed out waiting for ${what}`) if the current time exceeds the deadline.
  - Awaits `sleep(25)`.

*Source: [helpers.ts:50–58](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L50-L58)*

### `BOOTSTRAP`

Builds a temporary path alongside the destination.

*Source: [helpers.ts:60](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L60)*

### `FAKE_NODE`

*Returns `"9.9.9"`.*

Sets the fake node (`FAKE_NODE`) to "9.9.9".

*Source: [helpers.ts:61](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L61)*

### `hasXz`

*Returns yes/no flag.*

Sets the has xz to whether `spawnSync("xz", ["--version"]).status` is 0.

*Source: [helpers.ts:62](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L62)*

### `fakeToolchain()`

*Returns text.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-tools-"))`.
- Appends the directory to the dirs.
- Helper **`script(file, body)`** — Calls `write(dir, file, body)`, then calls `fs.chmodSync(path.join(dir, file), 0o755)`.
- Sets the pnpm to whether ``#!/bin/sh\necho "$*" >> "$HOME/pnpm-calls"\ncase "$1" in -v) echo 10.0.0 ;; instal…`.
- Calls `script(`dist/node-v${FAKE_NODE}/bin/node`, `#!/bin/bash\nif [ "$1" = -v ]; then echo v$…`.
- Calls `script(`dist/node-v${FAKE_NODE}/bin/npm`, `#!/usr/bin/env node\nprintf '%s' '${pnpm}' >…`.
- Calls `execFileSync("tar", ["-cJf", path.join(dir, "node.tar.xz"), "-C", path.join(dir, "dist"…`.
- Calls `script("bin/curl", `#!/bin/sh\n{ readlink "$HOME/.vibestack/node" || echo none; } >> "$…`.
- Calls `script("bin/sudo", "#!/bin/sh\nexit 1\n")`.
- Builds a temporary path alongside the destination.

*Source: [helpers.ts:64–75](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L64-L75)*

### `jobKey(seed)`

*Takes `seed` (text); returns `JobKey`.*

Calls `seed.padEnd(32, "0")`, throws an error (`not a job key: ${key}`) if the key is not a job key, and returns the key.

*Source: [helpers.ts:77–81](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L77-L81)*

### `BOX`

Builds a temporary path alongside the destination.

*Source: [helpers.ts:83](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L83)*

### `GATE`

*Returns `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`.*

Sets the gate (`GATE`) to "n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done".

*Source: [helpers.ts:84](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L84)*

### `isAck(line)`

*Takes `line` (`Numbered<FromBox>` or `Link`); returns yes/no flag.*

Returns !("frame" in line) && line.t === "ack.

*Source: [helpers.ts:85](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L85)*

### `boxFor(script, setup?, files?)`

*Takes `script` (text), optional `setup` (list of text), and optional `files` (map from text to text); returns `{ dir: string; home: any; bare: any; request: RunRequest; worktree: any; advance: (changed: Record<string, string>) => any; }`.*

- Calls `repo({ "a.txt": "a\n", ...files })`.
- Calls `fs.mkdtempSync("/tmp/vsb-")`.
- Appends the home to the dirs.
- Builds a temporary path alongside the destination.
- Calls `execFileSync("git", ["init", "-q", "--bare", bare])`.
- Calls `execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir })`.
- Calls `git(dir, "rev-parse", "HEAD")`.
- Sets the request to an object containing `agent`, `repoKey`, `key`, `worktree`, and `home`.
- Helper **`advance(changed)`:**
  - Walks through each entry (`file` and `body`) in `Object.entries(changed)`:
    - Calls `write(dir, file, body)`.
  - Calls `execFileSync("git", ["commit", "-q", "-a", "-m", "next"], { cwd: dir })`.
  - Calls `execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir })`.
  - Delegates to `git(dir, "rev-parse", "HEAD")`.
- Returns an object containing `dir`, `bare`, `worktree`, and `advance`.

*Source: [helpers.ts:87–107](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L87-L107)*

### `link(home, runId, fresh, acknowledge?, client?, key?, env?)`

*Accepts props `home` (text), `runId` (text), `fresh` (yes/no flag), optional `acknowledge` (yes/no flag), optional `client` (text), optional `key` (`JobKey`), and optional `env` (`NodeJS.ProcessEnv`); returns `{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<FromBox>[…`.*

- Calls `spawn(process.execPath, [BOX, "run", runId, ...(fresh ? ["new", ...(key ? [key] : [])] …`.
- Sets the out lines to an empty list.
- Calls `child.stdout.on("data", lineReader((line) => outLines.push(decodeFromBox(line))))`.
- Calls `child.stdin.on("error", () => undefined)`.
- Helper **`send(frame, n)`** — If `child.stdin.writable`, calls `child.stdin.write(encode(frame, n))`.
- Helper **`hello(seen)`** — Delegates to `send({ t: "hello", seen, client })`.
- Helper **`frames()`** — Filters the out lines to items `(line): line is Numbered<FromBox> => "frame" in line`.
- Sets the acknowledging to the acknowledge.
- Calls `setInterval(() => { if (acknowledging && outLines.some(isAck)) send({ t: "ack", n: fram…`.
- Helper **`fallSilent()`** — Updates the acknowledging to false.
- Sets the closed to `new Promise<void>((resolve) => child.on("close", () => { clearInterval(ping); resol…`.
- Helper **`find(t)`** — Finds the entry in `frames()` where its frame t is `t`.
- Returns an object containing `child`, `lines`, `send`, `frames`, and `closed`.

*Source: [helpers.ts:109–128](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L109-L128)*

### `startRun(home, runId, request, acknowledge?, env?)`

*Takes `home` (text), `runId` (text), `request` (`RunRequest`), optional `acknowledge` (yes/no flag), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<F…`.*

- Calls `link(home, runId, true, { acknowledge, key: request.job, env })`.
- Calls `first.hello(0)`.
- Calls `first.send({ t: "start", run: request }, 1)`.
- When the acknowledge exists:
  - Awaits `until(() => first.lines.find(isAck), "the box's ack")`.
  - Calls `first.send({ t: "ack", n: 0 })`.
- Returns the first.

*Source: [helpers.ts:130–139](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L130-L139)*

### `text(frames, stream?)`

*Takes `frames` (list of `Numbered<FromBox>`) and optional `stream` ("out" or "err"); returns text.*

Joins `frames.map(({ frame }) => (frame.t === stream ? Buffer.from(frame.data, "base64").toString() : ""))` with "".

*Source: [helpers.ts:141–142](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L141-L142)*

### `records(home)`

*Takes `home` (text); returns list of `RunRecord`.*

Builds a temporary path alongside the destination, then returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((line) => JSON…`.

*Source: [helpers.ts:144–147](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L144-L147)*

### `runsLeft(home)`

*Takes `home` (text); returns list of any value.*

Returns `[ ...fs.readdirSync(path.join(home, ".vibestack", "runs")).filter((name) => name !== "by-…`.

*Source: [helpers.ts:149–152](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L149-L152)*

### `owned(home, runId)`

*Takes `home` (text) and `runId` (text).*

Checks whether `path.join(home, ".vibestack", "runs", `${runId}.sock`)` exists.

*Source: [helpers.ts:154](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L154)*

### `onBox(home, args)`

*Takes `home` (text) and `args` (list of text).*

Parses `execFileSync(process.execPath, [BOX, ...args], { env: { ...…` as JSON.

*Source: [helpers.ts:156–157](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L156-L157)*

### `finish(home, runId, request, env?)`

*Takes `home` (text), `runId` (text), `request` (`RunRequest`), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<{ record: RunRecord | null; out: string; err: string; phases: string[]; warm: string[]; result: { readonly t: "result"; readonly base: Sha; readonly result: Sha; readonly …`.*

- Awaits `startRun(home, runId, { ...request, job: jobKey(digest(runId, 32)) }, true, env)`.
- Awaits `until(() => run.find("exit"), "the exit frame")`.
- Calls `run.send({ t: "bye" }, 2)`.
- Reads `run.closed`.
- Calls `text(run.frames(), "err")`.
- Sets the result to `run.find("result")?.frame`.
- Returns an object containing `record` and `out`.

*Source: [helpers.ts:159–172](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L159-L172)*

### `lines(file)`

*Takes `file` (text).*

Returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n") : []`.

*Source: [helpers.ts:174](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L174)*

### `withServer(handler, body)`

*Takes `handler` (`http.RequestListener`) and `body` (function returning async completion).*

- Calls `http.createServer(handler)`.
- Reads `new Promise<void>((resolve) => worker.listen(0, "127.0.0.1", resolve))`.
- Runs with guaranteed cleanup:
  - Awaits `body(`http://127.0.0.1:${(worker.address() as { port: number }).port}`)`.
  Always afterwards:
    - Calls `worker.closeAllConnections()`.
    - Reads `new Promise((resolve) => worker.close(resolve))`.

*Source: [helpers.ts:176–185](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L176-L185)*

### `POOL`

| Key | Value |
| :--- | :--- |
| `defaultProvider` | "pool" |
| `providers` | { pool: { kind: "ssh", boxes: [{ name: "b", host: "box.test" }] } } |
| `homeFiles` | [] |

*Source: [helpers.ts:187](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L187)*

### `laptopFixture(files, remote, machine?, box?, prepared?)`

*Accepts props `files`, `remote`, optional `machine`, optional `box`, and optional `prepared`; returns `{ laptop: any; home: any; dir: string; startCli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => { child: any; said: { out: string; err: string; }; code: Promi…`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-laptop-"))`.
- Calls `fs.mkdtempSync("/tmp/vsb-")`.
- Appends the laptop to the dirs.
- Calls `repo({ "a.txt": "a\n", "vibestack.json": JSON.stringify({ remote: { setup: [], provisio…`.
- Calls `write(dir, ".git/vibestack-remote.json", "{}")`.
- Calls `write(laptop, ".config/vibestack/remote.json", JSON.stringify(machine))`.
- Calls `agentDigest(agentFiles())`.
- Creates directory `path.join(home, ".vibestack", "node", "bin")`.
- Calls `fs.symlinkSync(process.execPath, path.join(home, ".vibestack", "node", "bin", "node"))`.
- When the prepared exists:
  - Walks through each file in `agentFiles()`:
    - Calls `write(home, path.join(".vibestack", "agent", agent, path.basename(file)), fs.readFileSy…`.
  - Calls `write(laptop, path.join(".cache", "vibestack", "remote", "box", `${digest(box)}.json`),…`.
- Helper **`startCli(args, env, cwd)`:**
  - Calls `spawn(process.execPath, [path.join(import.meta.dirname, "..", "cli.ts"), ...args], { cw…`.
  - Sets the said to `{ out: "", err: "" }`.
  - Helper **`child.stdout.on("data")`** — Updates `said.out += chunk.toString()`.
  - Helper **`child.stderr.on("data")`** — Updates `said.err += chunk.toString()`.
  - Returns an object containing `child` and `code`.
- Returns `laptop`, `home`, `dir`, and `startCli`.

*Source: [helpers.ts:197–222](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L197-L222)*

### `laptopFor(files, remote?, prepared?, control?, before?, boxEnv?)`

*Accepts props `files` (map from text to text), optional `remote` (map from text to any value), optional `prepared` (yes/no flag), optional `control` (text), optional `before` (text), and optional `boxEnv` (text); returns `{ laptop: any; home: any; dir: string; vsr: (...args: string[]) => { child: any; said: { out: string; err: string; }; code: Promise<number | null>; }; client: (command: string) =>…`.*

- Calls `laptopFixture({ files, remote, prepared })`.
- Calls `write(laptop, "bin/ssh", `#!/bin/sh BOX="${home}" while [ $# -gt 0 ]; do case "$1" in -…`.
- Calls `fs.chmodSync(path.join(laptop, "bin", "ssh"), 0o755)`.
- Helper **`vsr(args)`** — Delegates to `startCli(["exec", "vsr", ...args])`.
- Helper **`client(command)`** — Delegates to `vsr("sh", "-c", command)`.
- Helper **`boxWorktree()`** — Builds a temporary path alongside the destination.
- Returns `laptop`, `home`, `dir`, `vsr`, `client`, and `boxWorktree`.

*Source: [helpers.ts:224–246](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L224-L246)*

### `runOf(err)`

*Takes `err` (text); returns optional text.*

Returns `/(?:\(run|attached to run) ([\w-]+)/.exec(err)?.[1]`.

*Source: [helpers.ts:248](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L248)*

### `laptopWith(remote, files?, machine?, box?)`

*Takes `remote` (map from text to any value), optional `files` (map from text to text), optional `machine` (map from text to any value), and optional `box` (text); returns `{ laptop: any; home: any; dir: string; tool: (name: string, body: string) => void; cli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => Promise<{ out: string; …`.*

- Calls `laptopFixture({ files, remote, machine, box })`.
- Helper **`tool(name, body)`** — Calls `write(laptop, `bin/${name}`, `#!/bin/sh\n${body}`)`, then calls `fs.chmodSync(path.join(laptop, "bin", name), 0o755)`.
- Calls `tool("ssh", `while [ $# -gt 0 ]; do case "$1" in -O) [ ! -f "$HOME/boat-state" ] || [ -…`.
- Helper **`cli(args, env, cwd)`** — Calls `startCli(args, { VSR_UPLOAD_HISTORY: "", ...env }, cwd)`, then returns `{ code: await run.code, ...run.said }`.
- **`vsr(args, env, cwd)`** — Delegates to `cli(["exec", "vsr", ...args], env, cwd)`.

*Source: [helpers.ts:250–269](../../../../../../packages/vibestack/src/remote/test/helpers.ts#L250-L269)*
