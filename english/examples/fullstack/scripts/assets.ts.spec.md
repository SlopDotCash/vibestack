# assets.ts

*Source: [examples/fullstack/scripts/assets.ts](../../../../examples/fullstack/scripts/assets.ts) · TypeScript · rev `a2dbb22943fc`*

## Behavior

### `fingerprint(root, inputs)`

*Takes `root` (`string`) and `inputs` (`string[]`).*

- Calls `Object.keys(process.env).filter((name) => /^(VITE_|NODE_|API_URL$|CI$)/.test(name)) .so…`.
- Calls `createHash("sha256").update(JSON.stringify([process.version, process.platform, process.…`.
- Walks through each file in `fs.globSync([ "package.json", "pnpm-lock.yaml", "pnpm-works…`:
  - Calls `path.join(root, file)`.
  - Sets the digest to `hashAssetDirectory(target).hash` when `fs.statSync(target).isDirectory()`, otherwise `createHash("s…`.
  - Calls `hash.update(JSON.stringify([file, digest]))`.
- Delegates to `hash.digest("hex")`.

*Source: [assets.ts:11–25](../../../../examples/fullstack/scripts/assets.ts#L11-L25)*

### `build(root, name, inputs, outputs, args)`

*Takes `root` (`string`), `name` (`string`), `inputs` (`string[]`), `outputs` (`string[]`), and `args` (`string[]`).*

- Calls `path.join(root, ".cache", "build", name)`.
- Calls `fingerprint(root, inputs)`.
- Sets the result to `() => JSON.stringify([before, ...outputs.map((dir) => hashAssetDirectory(path.join(…`.
- When `fs.existsSync(receipt)`:
  - Tries to returns if `fs.readFileSync(receipt, "utf8")` is `result()`; if that fails, calls `fs.rmSync(receipt, { force: true })`.
- If the name is "server", calls `fs.rmSync(path.join(root, ".cache/tsbuildinfo/tsconfig.tsbuildinfo"), { force: true })`.
- Calls `execFileSync(pnpm, ["-s", ...args], { cwd: root, stdio: "inherit", shell: windows })`.
- Calls `result()`.
- Throws an error (`Inputs changed during ${name} build. Retry the command.`) if the before is not `fingerprint(root, inputs)`.
- Calls `fs.mkdirSync(path.dirname(receipt), { recursive: true })`.
- Calls `fs.writeFileSync(receipt, evidence)`.

*Source: [assets.ts:27–44](../../../../examples/fullstack/scripts/assets.ts#L27-L44)*

### `prepare(root, mode)`

*Takes `root` (`string`) and `mode` (`string`).*

- Calls `buildTokenProject(root)`.
- Sets the source to `["src", "gen/*.{ts,vibe,json}"]`.
- If the mode is "test", calls `build(root, "stories", ["src/web"], ["generated/stories"], ["run", "stories"])`.
- If the mode is "dev" or the mode is "start" or the mode is "build", calls `build(root, "server", [...source, "test"], ["dist/src", "dist/gen", "dist/test"], ["exe…`.
- When the mode is not "dev":
  - Sets the directory to "test-web" when the mode is "test", otherwise "web".
  - Calls `build(root, dir, [...source, "tokens.json", "generated/*.css", "vite.config.ts", ".env*…`.

*Source: [assets.ts:46–60](../../../../examples/fullstack/scripts/assets.ts#L46-L60)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const mode = process.argv[2] ?? "build"; prepare(process.cwd(), mode); if (…`.

*Source: [assets.ts:62–78](../../../../examples/fullstack/scripts/assets.ts#L62-L78)*
