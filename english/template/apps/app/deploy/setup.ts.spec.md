# setup.ts

*Source: [template/apps/app/deploy/setup.ts](../../../../../template/apps/app/deploy/setup.ts) · TypeScript · rev `89ed6e8a11ab`*

## Behavior

### `prepareAssets()`

Returns if `process.env.TURBO_HASH` and `existsSync(path.resolve(import.meta.dirname, "../dist/index.html"))`, computes `windows` as `process.platform === "win32"`, and calls `execFileSync(windows ? "pnpm.cmd" : "pnpm", ["--filter", "{.}...", "run", "build"], { c…`.

*Source: [setup.ts:5–14](../../../../../template/apps/app/deploy/setup.ts#L5-L14)*
