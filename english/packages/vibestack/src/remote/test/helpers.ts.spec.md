# Module Specification: `helpers.ts`

- **Source:** `packages/vibestack/src/remote/test/helpers.ts` (TypeScript, rev `aa7b687147c7`)
- **Coverage:** 33 explained · 2 partial · 0 opaque (35 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `LaptopFixtureOptions` | readonly `files: Record<string, string>`, readonly `remote: Record<string, unknown>`, readonly `machine?: Record<string, unknown>`, readonly `box?: string`, readonly `prepared?: boolean` | `helpers.ts:L189-L195` |

## Behaviors

### `dirs` (exported value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `[]`.

<details>
<summary>Details & Provenance (`helpers.ts:L12`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:12-12` (offsets `533..566`, hash `2e7cba77da59`)

</details>

### `registerCleanup` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `afterAll(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, fo…`.

<details>
<summary>Details & Provenance (`helpers.ts:L13-L17`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:13-17` (offsets `567..749`, hash `8d9fe58bfa85`)

</details>

### `repo` (exported function)

- **Inputs:** `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `dir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-test-"))`.
2. Calls `dirs.push(dir)`.
3. Sets `run` to `(...args: string[]) => execFileSync("git", args, { cwd: dir, stdio: "pipe" })`.
4. Calls `run("init", "-q", "-b", "main")`.
5. Calls `run("config", "user.email", "t@example.com")`.
6. Calls `run("config", "user.name", "t")`.
7. **Loops (for-of)** over `const [file, body] of Object.entries(files)`:
   1. Calls `write(dir, file, body)`.
8. Calls `run("add", "-A")`.
9. Calls `run("commit", "-q", "-m", "initial")`.
10. Returns `dir`.

<details>
<summary>Details & Provenance (`helpers.ts:L19-L30`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:19-30` (offsets `751..1260`, hash `48840178947b`)

</details>

### `write` (exported function)

- **Inputs:** `dir: string`, `file: string`, `body: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`.
2. Calls `fs.writeFileSync(path.join(dir, file), body)`.

<details>
<summary>Details & Provenance (`helpers.ts:L32-L35`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:32-35` (offsets `1262..1453`, hash `8a311558a287`)

</details>

### `fakeTools` (exported function)

- **Contract (declared/inferred):** Returns `{ cache: any; bin: any; script: (name: string, body: string) => void; }`

**Execution sequence:**
1. Stores as `cache`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-cache-"))`.
2. Stores as `bin`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-bin-"))`.
3. Calls `dirs.push(cache, bin)`.
4. Sets `script` to `(name: string, body: string) => { write(bin, name, `#!/bin/sh\n${body}\n`); fs.chmo…`.
5. Returns `{ cache, bin, script }`.

<details>
<summary>Details & Provenance (`helpers.ts:L37-L43`, status: explained)</summary>

- Raw return type: `{ cache: any; bin: any; script: (name: string, body: string) => void; }`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:37-43` (offsets `1455..1819`, hash `0f346d2953cc`)

</details>

### `read` (exported function)

- **Inputs:** `dir: string`, `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `fs.readFileSync(path.join(dir, file), "utf8")`.

<details>
<summary>Details & Provenance (`helpers.ts:L45`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:45-45` (offsets `1821..1918`, hash `7bb86e6d0504`)

</details>

### `git` (exported function)

- **Inputs:** `dir: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim()`.

<details>
<summary>Details & Provenance (`helpers.ts:L46`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:46-46` (offsets `1919..2039`, hash `427b36bfadec`)

</details>

### `opts` (exported value)

- **Contract (declared/inferred):** Returns `{ include: string[]; maxFileBytes: number; }`

**Execution sequence:**
1. Sets `opts` to `{ include: ["**/.env"], maxFileBytes: 1024 }`.

<details>
<summary>Details & Provenance (`helpers.ts:L47`, status: explained)</summary>

- Raw return type: `{ include: string[]; maxFileBytes: number; }`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:47-47` (offsets `2040..2105`, hash `c10f3441ba25`)

</details>

### `sleep` (exported function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`helpers.ts:L48`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:48-48` (offsets `2106..2193`, hash `4554a9ecb2f2`)

</details>

### `until` (exported function)

- **Inputs:** `readFn: () => T | undefined`, `what: string`, `ms: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Sets `deadline` to `Date.now() + ms`.
2. **Loops (for)** over `; ; `:
   1. Stores as `value`: Calls `readFn()`.
   2. **If** `value !== undefined`:
      1. Returns `value`.
   3. **If** `Date.now() > deadline`:
      1. **Throws** `new Error(`timed out waiting for ${what}`)`.
   4. Awaits `sleep(25)`.

<details>
<summary>Details & Provenance (`helpers.ts:L50-L58`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:50-58` (offsets `2195..2524`, hash `cedf103a8874`)

</details>

### `BOOTSTRAP` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `BOOTSTRAP`: Calls `path.join(import.meta.dirname, "..", "bootstrap.sh")`.

<details>
<summary>Details & Provenance (`helpers.ts:L60`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:60-60` (offsets `2526..2604`, hash `5a7cc245b885`)

</details>

### `FAKE_NODE` (exported value)

- **Contract (declared/inferred):** Returns `"9.9.9"`

**Execution sequence:**
1. Sets `FAKE_NODE` to `"9.9.9"`.

<details>
<summary>Details & Provenance (`helpers.ts:L61`, status: explained)</summary>

- Raw return type: `"9.9.9"`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:61-61` (offsets `2605..2638`, hash `7a9a7352c40c`)

</details>

### `hasXz` (exported value)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `hasXz` to `spawnSync("xz", ["--version"]).status === 0`.

<details>
<summary>Details & Provenance (`helpers.ts:L62`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:62-62` (offsets `2639..2704`, hash `6e617f91cfee`)

</details>

### `fakeToolchain` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `dir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-tools-"))`.
2. Calls `dirs.push(dir)`.
3. Sets `script` to `(file: string, body: string) => { write(dir, file, body); fs.chmodSync(path.join(di…`.
4. Sets `pnpm` to ``#!/bin/sh\necho "$*" >> "$HOME/pnpm-calls"\ncase "$1" in -v) echo 10.0.0 ;; instal…`.
5. Calls `script(`dist/node-v${FAKE_NODE}/bin/node`, `#!/bin/bash\nif [ "$1" = -v ]; then echo v$…`.
6. Calls `script(`dist/node-v${FAKE_NODE}/bin/npm`, `#!/usr/bin/env node\nprintf '%s' '${pnpm}' >…`.
7. Calls `execFileSync("tar", ["-cJf", path.join(dir, "node.tar.xz"), "-C", path.join(dir, "dist"…`.
8. Calls `script("bin/curl", `#!/bin/sh\n{ readlink "$HOME/.vibestack/node" || echo none; } >> "$…`.
9. Calls `script("bin/sudo", "#!/bin/sh\nexit 1\n")`.
10. Returns result of: Calls `path.join(dir, "bin")`.

<details>
<summary>Details & Provenance (`helpers.ts:L64-L75`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:64-75` (offsets `2706..3725`, hash `13a0d6d131d3`)

</details>

### `jobKey` (exported function)

- **Inputs:** `seed: string`
- **Contract (declared/inferred):** Returns `JobKey`

**Execution sequence:**
1. Stores as `key`: Calls `seed.padEnd(32, "0")`.
2. **If** `!isJobKey(key)`:
   1. **Throws** `new Error(`not a job key: ${key}`)`.
3. Returns `key`.

<details>
<summary>Details & Provenance (`helpers.ts:L77-L81`, status: explained)</summary>

- Raw return type: `JobKey`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:77-81` (offsets `3727..3893`, hash `7ac0a3cef75a`)

</details>

### `BOX` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `BOX`: Calls `path.join(import.meta.dirname, "..", "box.ts")`.

<details>
<summary>Details & Provenance (`helpers.ts:L83`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:83-83` (offsets `3895..3961`, hash `9c78e9aae71c`)

</details>

### `GATE` (exported value)

- **Contract (declared/inferred):** Returns `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`

**Execution sequence:**
1. Sets `GATE` to `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`.

<details>
<summary>Details & Provenance (`helpers.ts:L84`, status: explained)</summary>

- Raw return type: `"n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done"`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:84-84` (offsets `3962..4057`, hash `081e4d1e95b7`)

</details>

### `isAck` (exported function)

- **Inputs:** `line: Numbered<FromBox> | Link`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!("frame" in line) && line.t === "ack"`.

<details>
<summary>Details & Provenance (`helpers.ts:L85`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:85-85` (offsets `4058..4154`, hash `5973f62deba4`)

</details>

### `boxFor` (exported function)

- **Inputs:** `script: string`, `setup: string[]`, `files: Record<string, string>`
- **Contract (declared/inferred):** Returns `{ dir: string; home: any; bare: any; request: RunRequest; worktree: any; advance: (changed: Record<string, string>) => any; }`

**Execution sequence:**
1. Stores as `dir`: Calls `repo({ "a.txt": "a\n", ...files })`.
2. Stores as `home`: Calls `fs.mkdtempSync("/tmp/vsb-")`.
3. Calls `dirs.push(home)`.
4. Stores as `bare`: Calls `path.join(home, ".vibestack", "repos", "r.git")`.
5. Calls `execFileSync("git", ["init", "-q", "--bare", bare])`.
6. Calls `execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir })`.
7. Stores as `state`: Calls `git(dir, "rev-parse", "HEAD")`.
8. Sets `request` to `{ agent: "test", repoKey: "r", key: "k", worktree: path.join(home, "wt"), home, cwd…`.
9. Sets `advance` to `(changed: Record<string, string>) => { for (const [file, body] of Object.entries(ch…`.
10. Returns `{ dir, home, bare, request, worktree: path.join(home, "wt"), advance }`.

<details>
<summary>Details & Provenance (`helpers.ts:L87-L107`, status: explained)</summary>

- Raw return type: `{ dir: string; home: any; bare: any; request: RunRequest; worktree: any; advance: (changed: Record<string, string>) => any; }`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:87-107` (offsets `4156..5479`, hash `4f5ea453c080`)

</details>

### `link` (exported function)

- **Inputs:** `home: string`, `runId: string`, `fresh: boolean`, `{ acknowledge = true, client = …: { acknowledge?: boolean; client?: string; key?:…`
- **Contract (declared/inferred):** Returns `{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<FromBox>[…`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(process.execPath, [BOX, "run", runId, ...(fresh ? ["new", ...(key ? [key] : [])] …`.
2. Sets `outLines` to `[]`.
3. Calls `child.stdout.on("data", lineReader((line) => outLines.push(decodeFromBox(line))))`.
4. Calls `child.stdin.on("error", () => undefined)`.
5. Sets `send` to `(frame: ToBox | Link, n?: number) => { if (child.stdin.writable) child.stdin.write(…`.
6. Sets `hello` to `(seen: number) => send({ t: "hello", seen, client })`.
7. Sets `frames` to `() => outLines.filter((line): line is Numbered<FromBox> => "frame" in line)`.
8. Sets `acknowledging` to `acknowledge`.
9. Stores as `ping`: Calls `setInterval(() => { if (acknowledging && outLines.some(isAck)) send({ t: "ack", n: fram…`.
10. Sets `fallSilent` to `() => { acknowledging = false; }`.
11. Sets `closed` to `new Promise<void>((resolve) => child.on("close", () => { clearInterval(ping); resol…`.
12. Sets `find` to `<T extends FromBox["t"]>(t: T) => frames().find((line) => line.frame.t === t)`.
13. Returns `{ child, client, lines: outLines, send, hello, frames, find, closed, fallSilent }`.

<details>
<summary>Details & Provenance (`helpers.ts:L109-L128`, status: explained)</summary>

- Raw return type: `{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<FromBox>[…`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:109-128` (offsets `5481..7029`, hash `cc7af8d99472`)

</details>

### `startRun` (exported function)

- **Inputs:** `home: string`, `runId: string`, `request: RunRequest`, `acknowledge: boolean`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<F…`

**Execution sequence:**
1. Stores as `first`: Calls `link(home, runId, true, { acknowledge, key: request.job, env })`.
2. Calls `first.hello(0)`.
3. Calls `first.send({ t: "start", run: request }, 1)`.
4. **If** `acknowledge`:
   1. Awaits `until(() => first.lines.find(isAck), "the box's ack")`.
   2. Calls `first.send({ t: "ack", n: 0 })`.
5. Returns `first`.

<details>
<summary>Details & Provenance (`helpers.ts:L130-L139`, status: explained)</summary>

- Raw return type: `Promise<{ child: any; client: string; lines: (Numbered<FromBox> | Link)[]; send: (frame: ToBox | Link, n?: number) => void; hello: (seen: number) => void; frames: () => Numbered<F…`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:130-139` (offsets `7031..7452`, hash `bdae3b79a599`)

</details>

### `text` (exported function)

- **Inputs:** `frames: readonly Numbered<FromBox>[]`, `stream: "out" | "err"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `frames.map(({ frame }) => (frame.t === stream ? Buffer.from(frame.data, "base64").toStr…`.

<details>
<summary>Details & Provenance (`helpers.ts:L141-L142`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:141-142` (offsets `7454..7658`, hash `fffb5a937a04`)

</details>

### `records` (exported function)

- **Inputs:** `home: string`
- **Contract (declared/inferred):** Returns `RunRecord[]`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(home, ".vibestack", "runs.jsonl")`.
2. Returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((line) => JSON…`.

<details>
<summary>Details & Provenance (`helpers.ts:L144-L147`, status: explained)</summary>

- Raw return type: `RunRecord[]`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:144-147` (offsets `7660..7909`, hash `bdf5e33b2018`)

</details>

### `runsLeft` (exported function)

- **Inputs:** `home: string`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns `[ ...fs.readdirSync(path.join(home, ".vibestack", "runs")).filter((name) => name !== "by-…`.

<details>
<summary>Details & Provenance (`helpers.ts:L149-L152`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:149-152` (offsets `7911..8195`, hash `af7f61d59c7c`)

</details>

### `owned` (exported function)

- **Inputs:** `home: string`, `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `fs.existsSync(path.join(home, ".vibestack", "runs", `${runId}.sock`))`.

<details>
<summary>Details & Provenance (`helpers.ts:L154`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:154-154` (offsets `8197..8321`, hash `a9db2c2c7cfc`)

</details>

### `onBox` (exported function)

- **Inputs:** `home: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Returns result of: Calls `JSON.parse(execFileSync(process.execPath, [BOX, ...args], { env: { ...process.env, HOME…`.

<details>
<summary>Details & Provenance (`helpers.ts:L156-L157`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:156-157` (offsets `8323..8553`, hash `49f6224a03c8`)

</details>

### `finish` (exported function)

- **Inputs:** `home: string`, `runId: string`, `request: RunRequest`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ record: RunRecord | null; out: string; err: string; phases: string[]; warm: string[]; result: { readonly t: "result"; readonly base: Sha; readonly result: Sha; readonly …`

**Execution sequence:**
1. Stores as `run`: Awaits `startRun(home, runId, { ...request, job: jobKey(digest(runId, 32)) }, true, env)`.
2. Stores as `exit`: Awaits `until(() => run.find("exit"), "the exit frame")`.
3. Calls `run.send({ t: "bye" }, 2)`.
4. **[Opaque expression]** `run.closed` (`helpers.ts:L163`).
5. Stores as `err`: Calls `text(run.frames(), "err")`.
6. Sets `result` to `run.find("result")?.frame`.
7. Returns `{ record: exit.frame.t === "exit" ? exit.frame.record : null, out: text(run.frames()), er…`.

<details>
<summary>Details & Provenance (`helpers.ts:L159-L172`, status: partial)</summary>

- Raw return type: `Promise<{ record: RunRecord | null; out: string; err: string; phases: string[]; warm: string[]; result: { readonly t: "result"; readonly base: Sha; readonly result: Sha; readonly …`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:159-172` (offsets `8555..9367`, hash `eca2ef8634e4`)

</details>

### `lines` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n") : []`.

<details>
<summary>Details & Provenance (`helpers.ts:L174`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:174-174` (offsets `9369..9486`, hash `84b4fcdbc5e7`)

</details>

### `withServer` (exported function)

- **Inputs:** `handler: http.RequestListener`, `body: (apiUrl: string) => Promise<void>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `worker`: Calls `http.createServer(handler)`.
2. **[Opaque expression]** `new Promise<void>((resolve) => worker.listen(0, "127.0.0.1", resolve))` (`helpers.ts:L178`).
3. **Ensures cleanup afterwards** around:
   1. Awaits `body(`http://127.0.0.1:${(worker.address() as { port: number }).port}`)`.
   **Always afterwards (finally):**
      1. Calls `worker.closeAllConnections()`.
      2. **[Opaque expression]** `new Promise((resolve) => worker.close(resolve))` (`helpers.ts:L183`).

<details>
<summary>Details & Provenance (`helpers.ts:L176-L185`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:176-185` (offsets `9488..9923`, hash `f9e691da19ce`)

</details>

### `POOL` (exported value)

- **Contract (declared/inferred):** Returns `{ defaultProvider: string; providers: { pool: { kind: string; boxes: { name: string; host: string; }[]; }; }; homeFiles: never[]; }`

**Execution sequence:**
1. Sets `POOL` to `{ defaultProvider: "pool", providers: { pool: { kind: "ssh", boxes: [{ name: "b", h…`.

<details>
<summary>Details & Provenance (`helpers.ts:L187`, status: explained)</summary>

- Raw return type: `{ defaultProvider: string; providers: { pool: { kind: string; boxes: { name: string; host: string; }[]; }; }; homeFiles: never[]; }`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:187-187` (offsets `9925..10068`, hash `ca205e025bd2`)

</details>

### `laptopFixture` (exported function)

- **Inputs:** `{ files, remote, machine = POOL…: LaptopFixtureOptions`
- **Contract (declared/inferred):** Returns `{ laptop: any; home: any; dir: string; startCli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => { child: any; said: { out: string; err: string; }; code: Promi…`

**Execution sequence:**
1. Stores as `laptop`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-laptop-"))`.
2. Stores as `home`: Calls `fs.mkdtempSync("/tmp/vsb-")`.
3. Calls `dirs.push(laptop, home)`.
4. Stores as `dir`: Calls `repo({ "a.txt": "a\n", "vibestack.json": JSON.stringify({ remote: { setup: [], provisio…`.
5. Calls `write(dir, ".git/vibestack-remote.json", "{}")`.
6. Calls `write(laptop, ".config/vibestack/remote.json", JSON.stringify(machine))`.
7. Stores as `agent`: Calls `agentDigest(agentFiles())`.
8. Calls `fs.mkdirSync(path.join(home, ".vibestack", "node", "bin"), { recursive: true })`.
9. Calls `fs.symlinkSync(process.execPath, path.join(home, ".vibestack", "node", "bin", "node"))`.
10. **If** `prepared`:
   1. **Loops (for-of)** over `const file of agentFiles()`:
      1. Calls `write(home, path.join(".vibestack", "agent", agent, path.basename(file)), fs.readFileSy…`.
   2. Calls `write(laptop, path.join(".cache", "vibestack", "remote", "box", `${digest(box)}.json`),…`.
11. Sets `startCli` to `(args: readonly string[], env: NodeJS.ProcessEnv = {}, cwd = dir) => { const child …`.
12. Returns `{ laptop, home, dir, startCli }`.

<details>
<summary>Details & Provenance (`helpers.ts:L197-L222`, status: explained)</summary>

- Raw return type: `{ laptop: any; home: any; dir: string; startCli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => { child: any; said: { out: string; err: string; }; code: Promi…`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:197-222` (offsets `10301..12165`, hash `87b373986e74`)

</details>

### `laptopFor` (exported function)

- **Inputs:** `files: Record<string, string>`, `{ remote = {}, prepared = true,…: { remote?: Record<string, unknown>; prepared?: …`
- **Contract (declared/inferred):** Returns `{ laptop: any; home: any; dir: string; vsr: (...args: string[]) => { child: any; said: { out: string; err: string; }; code: Promise<number | null>; }; client: (command: string) =>…`

**Execution sequence:**
1. Stores as `{ laptop, home, dir, startCli }`: Calls `laptopFixture({ files, remote, prepared })`.
2. Calls `write(laptop, "bin/ssh", `#!/bin/sh BOX="${home}" while [ $# -gt 0 ]; do case "$1" in -…`.
3. Calls `fs.chmodSync(path.join(laptop, "bin", "ssh"), 0o755)`.
4. Sets `vsr` to `(...args: string[]) => startCli(["exec", "vsr", ...args])`.
5. Sets `client` to `(command: string) => vsr("sh", "-c", command)`.
6. Sets `boxWorktree` to `() => path.join(home, "vs", fs.readdirSync(path.join(home, "vs"))[0]!)`.
7. Returns `{ laptop, home, dir, vsr, client, boxWorktree }`.

<details>
<summary>Details & Provenance (`helpers.ts:L224-L246`, status: explained)</summary>

- Raw return type: `{ laptop: any; home: any; dir: string; vsr: (...args: string[]) => { child: any; said: { out: string; err: string; }; code: Promise<number | null>; }; client: (command: string) =>…`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:224-246` (offsets `12167..13157`, hash `18a72c834ce0`)

</details>

### `runOf` (exported function)

- **Inputs:** `err: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `/(?:\(run|attached to run) ([\w-]+)/.exec(err)?.[1]`.

<details>
<summary>Details & Provenance (`helpers.ts:L248`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:248-248` (offsets `13159..13249`, hash `fd2bf1d72f66`)

</details>

### `laptopWith` (exported function)

- **Inputs:** `remote: Record<string, unknown>`, `files: Record<string, string>`, `machine: Record<string, unknown>`, `box: string`
- **Contract (declared/inferred):** Returns `{ laptop: any; home: any; dir: string; tool: (name: string, body: string) => void; cli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => Promise<{ out: string; …`

**Execution sequence:**
1. Stores as `{ laptop, home, dir, startCli }`: Calls `laptopFixture({ files, remote, machine, box })`.
2. Sets `tool` to `(name: string, body: string) => { write(laptop, `bin/${name}`, `#!/bin/sh\n${body}`…`.
3. Calls `tool("ssh", `while [ $# -gt 0 ]; do case "$1" in -O) [ ! -f "$HOME/boat-state" ] || [ -…`.
4. Sets `cli` to `async (args: readonly string[], env: NodeJS.ProcessEnv = {}, cwd = dir) => { const …`.
5. **Implements service methods:**
   **Method** `vsr(args, env, cwd)`:
      1. Returns result of: Calls `cli(["exec", "vsr", ...args], env, cwd)`.

<details>
<summary>Details & Provenance (`helpers.ts:L250-L269`, status: explained)</summary>

- Raw return type: `{ laptop: any; home: any; dir: string; tool: (name: string, body: string) => void; cli: (args: readonly string[], env?: NodeJS.ProcessEnv, cwd?: string) => Promise<{ out: string; …`
- Source span: `packages/vibestack/src/remote/test/helpers.ts:250-269` (offsets `13251..14355`, hash `a42171583b42`)

</details>
