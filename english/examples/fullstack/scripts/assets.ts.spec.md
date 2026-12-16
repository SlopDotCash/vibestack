# assets.ts

*Source: [examples/fullstack/scripts/assets.ts](../../../../examples/fullstack/scripts/assets.ts) · TypeScript · rev `a2dbb22943fc`*

## Overview

```mermaid
flowchart LR
    build["build"]
    fingerprint["fingerprint"]
    prepare["prepare"]
    build --> fingerprint
    prepare --> build
```

## Behavior

### `fingerprint(root, inputs)`

*Takes `root` (text) and `inputs` (list of text).*

- Transforms each item of `Object.keys(process.env).filter((name) => /^(VITE_|NODE_|API_URL$|CI$)/.test(name))
    .sort()`.
- Calls `createHash("sha256").update(JSON.stringify([process.version, process.platform, process.…`.
- Walks through each file in `fs.globSync([ "package.json", "pnpm-lock.yaml", "pnpm-works…`:
  - Builds a temporary path alongside the destination.
  - Sets the digest to `hashAssetDirectory(target).hash` when `fs.statSync(target).isDirectory()`, otherwise `createHash("s…`.
  - Calls `hash.update(JSON.stringify([file, digest]))`.
- Delegates to `hash.digest("hex")`.

*Source: [assets.ts:11–25](../../../../examples/fullstack/scripts/assets.ts#L11-L25)*

### `build(root, name, inputs, outputs, args)`

*Takes `root` (text), `name` (text), `inputs` (list of text), `outputs` (list of text), and `args` (list of text).*

```mermaid
flowchart TD
    s1(["build"])
    s2["Builds path from root / .cache / build / name"]
    s1 --> s2
    s3["fingerprint(root, inputs)"]
    s2 --> s3
    s4["Set result()"]
    s3 --> s4
    s5{"fs.existsSync(receipt)?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the name is server?"}
    s5 --> s7
    s8["fs.rmSync(path.join(root, .cache/tsbuildinf…"]
    s7 -- "Yes" --> s8
    s9["execFileSync(pnpm, [-s, ...args], { cwd: root…"]
    s7 --> s9
    s10["result()"]
    s9 --> s10
    s11{"the before is not fingerprint(root, inputs)?"}
    s10 --> s11
    s12["Fail: an error (Inputs changed during ${nam…"]
    s11 -- "Yes" --> s12
    s13["Creates directory path.dirname(receipt)"]
    s11 --> s13
    s14["Writes file receipt"]
    s13 --> s14
```

- Builds a temporary path alongside the destination.
- Calls `fingerprint(root, inputs)`.
- Helper **`result()`** — Serializes `[before, ...outputs.map((dir) => hashAssetDirectory(path.jo…` to JSON.
- When `fs.existsSync(receipt)`:
  - Tries to returns if `fs.readFileSync(receipt, "utf8")` is `result()`; if that fails, calls `fs.rmSync(receipt, { force: true })`.
- If the name is "server", calls `fs.rmSync(path.join(root, ".cache/tsbuildinfo/tsconfig.tsbuildinfo"), { force: true })`.
- Calls `execFileSync(pnpm, ["-s", ...args], { cwd: root, stdio: "inherit", shell: windows })`.
- Calls `result()`.
- Throws an error (`Inputs changed during ${name} build. Retry the command.`) if the before is not `fingerprint(root, inputs)`.
- Creates directory `path.dirname(receipt)`.
- Writes file `receipt`.

*Source: [assets.ts:27–44](../../../../examples/fullstack/scripts/assets.ts#L27-L44)*

### `prepare(root, mode)`

*Takes `root` (text) and `mode` (text).*

```mermaid
flowchart TD
    s1(["prepare"])
    s2["buildTokenProject(root)"]
    s1 --> s2
    s3["Set source"]
    s2 --> s3
    s4{"the mode is test?"}
    s3 --> s4
    s5["build(root, stories, [src/web], [generated/…"]
    s4 -- "Yes" --> s5
    s6{"the mode is dev or the mode is start or the…?"}
    s4 --> s6
    s7["build(root, server, [...source, test], [dis…"]
    s6 -- "Yes" --> s7
    s8{"the mode is not dev?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
```

- Calls `buildTokenProject(root)`.
- Sets the source to `["src", "gen/*.{ts,vibe,json}"]`.
- If the mode is "test", calls `build(root, "stories", ["src/web"], ["generated/stories"], ["run", "stories"])`.
- If the mode is "dev" or the mode is "start" or the mode is "build", calls `build(root, "server", [...source, "test"], ["dist/src", "dist/gen", "dist/test"], ["exe…`.
- When the mode is not "dev":
  - Sets the directory to "test-web" when the mode is "test", otherwise "web".
  - Calls `build(root, dir, [...source, "tokens.json", "generated/*.css", "vite.config.ts", ".env*…`.

*Source: [assets.ts:46–60](../../../../examples/fullstack/scripts/assets.ts#L46-L60)*

### `(module top-level)`

- When `import.meta.main`:
  - Sets the mode to process.argv[2] ?? "build.
  - Calls `prepare(process.cwd(), mode)`.
  - When the mode is "dev":
    - Calls `spawn(process.execPath, ["dist/src/main.js"], { stdio: "inherit", env: { ...process.env…`.
    - Calls `spawn(pnpm, ["exec", "vite"], { stdio: "inherit", shell: windows })`.
    - Helper **`stop(code)`:**
      - Calls `api.kill()`.
      - Calls `web.kill()`.
      - Calls `process.exit(code ?? 0)`.
    - Calls `process.on("SIGINT", () => stop())`.
    - Calls `process.on("SIGTERM", () => stop())`.
    - Calls `api.on("exit", stop)`.
    - Calls `web.on("exit", stop)`.

*Source: [assets.ts:62–78](../../../../examples/fullstack/scripts/assets.ts#L62-L78)*
