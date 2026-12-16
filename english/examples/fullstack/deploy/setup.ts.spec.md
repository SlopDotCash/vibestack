# setup.ts

*Source: [examples/fullstack/deploy/setup.ts](../../../../examples/fullstack/deploy/setup.ts) · TypeScript · rev `936eca9375ac`*

## Behavior

### `prepareAssets()`

Computes `windows` as `process.platform === "win32"`, then calls `execFileSync(windows ? "pnpm.cmd" : "pnpm", ["run", "build:web"], { cwd: path.resolve(i…`.

*Source: [setup.ts:4–12](../../../../examples/fullstack/deploy/setup.ts#L4-L12)*
