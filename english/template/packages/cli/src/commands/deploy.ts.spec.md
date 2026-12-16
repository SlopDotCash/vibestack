# deploy.ts

*Source: [template/packages/cli/src/commands/deploy.ts](../../../../../../template/packages/cli/src/commands/deploy.ts) · TypeScript · rev `c9647a59efa3`*

## Types & Contracts

- **`DeployFlags`** *(interface)* — readonly `stage: string | undefined`, readonly `"dry-run": boolean`, readonly `verify: boolean`, readonly `destroy: boolean`, readonly `url: string | undefined` · [deploy.ts:9–15](../../../../../../template/packages/cli/src/commands/deploy.ts#L9-L15)
- **`DeploySummary`** *(interface)* — readonly `action: "plan" | "deploy" | "destroy"`, readonly `stage: StageTarget["stage"]`, readonly `stageKind: StageTarget["kind"]`, readonly `config: string`, readonly `exitCode: number`, readonly `url?: string`, readonly `receipt?: DeploymentReceipt`, readonly `output?: string` · [deploy.ts:17–26](../../../../../../template/packages/cli/src/commands/deploy.ts#L17-L26)

## Behavior

### `isAppUrl(candidate)`

*Takes `candidate` (`string`); returns `boolean`.*

Returns `!candidate.includes("alchemy.run") && !candidate.includes("cloudflare.com/client/v4") && …`.

*Source: [deploy.ts:30–34](../../../../../../template/packages/cli/src/commands/deploy.ts#L30-L34)*

### `extractDeployedUrl(output)`

*Takes `output` (`string`); returns `string | undefined`.*

- Calls `stripVTControlCharacters(output)` (as `clean`).
- **For each `line` in `clean.split(/\r?\n/).toReversed()`:**
  - Calls `line.trim()` (as `trimmed`).
  - If `trimmed` does not start with `"{"`, skips to the next iteration.
  - **Tries the following:**
    - Calls `JSON.parse(trimmed)` (as `parsed`).
    - Returns `parsed.url` if `parsed` is an object and `parsed` is not null and `"url" in parsed` and `parsed.url` is a string and `/^https?:\/\//.test(parsed.url)` and `is…`.
    **On failure:**
      - Skips to the next iteration.
- Calls `clean.match(/https?:\/\/[^\s"'<>]+/g)` (as `matches`).
- Returns `undefined` if `matches` is missing or false.
- **For each `candidate` in `matches.toReversed()`:**
  - Calls `candidate.replace(/[.,);\]}]+$/, "")` (as `cleaned`).
  - Returns `cleaned` if `isAppUrl(cleaned)`.
- Returns `undefined`.

*Source: [deploy.ts:36–57](../../../../../../template/packages/cli/src/commands/deploy.ts#L36-L57)*

### `summarizeOutput(output)`

*Takes `output` (`string`); returns `string | undefined`.*

Calls `stripVTControlCharacters(output).trim()` (as `clean`), returns `undefined` if `clean` is empty, and returns `clean.length > MAX_SUMMARY_OUTPUT ? clean.slice(-MAX_SUMMARY_OUTPUT) : clean`.

*Source: [deploy.ts:59–63](../../../../../../template/packages/cli/src/commands/deploy.ts#L59-L63)*

### `runAlchemy(bin, args, cwd, options)`

*Takes `bin` (`ResolvedBin`), `args` (`readonly string[]`), `cwd` (`string`), and `options` (`{ readonly capture: boolean; readonly tee: boolean }`); asynchronously returns `Promise<{ readonly exitCode: number; readonly output: string; readonly error?: Error; }>`.*

Returns `new Promise((resolve) => { const child = spawn(bin.command, [...bin.prefixArgs, ...args],…`.

*Source: [deploy.ts:65–98](../../../../../../template/packages/cli/src/commands/deploy.ts#L65-L98)*

### `runDeploy(flags, ctx)`

*Accepts props `flags` (`DeployFlags`) and `ctx` (`CliContext`); asynchronously returns `Promise<CommandResult>`.*

- Returns `{ ok: false, message: "Cannot combine --dry-run and --destroy.", exitCode: 2 }` if `flags["dry-run"]` and `flags.destroy`.
- Returns `{ ok: false, message: "Cannot combine --verify with --dry-run or --destroy.", exitCode: 2…` if `flags.verify` and `flags["dry-run"]` or `flags.destroy`.
- Returns `{ ok: false, message: "Flag --stage requires a non-empty stage name.", exitCode: 2 }` if `flags.stage` is present and `flags.stage.trim().length` is `0`.
- Returns `{ ok: false, message: "Flag --url requires a non-empty URL.", exitCode: 2 }` if `flags.url` is present and `flags.url.trim().length` is `0`.
- Awaits `import("vibestack/alchemy")` (as `{ resolveStage, verifyDeploymentEndpoin…`).
- Calls `path.join(ctx.rootDir, "alchemy.run.ts")` (as `configPath`).
- Calls `resolveStage({ stage: flags.stage, cwd: ctx.rootDir })` (as `target`).
- **If** `flags.verify` and `flags.url` and `flags.destroy` is missing or false and `!flags["dry-run"]`:
  - Awaits `verifyDeploymentEndpoints( flags.url, [{ path: "/", expectedStatus: 200 }], { throwOnFa…` (as `receipt`).
  - Sets `data` to `{ action: "deploy", stage: target.stage, stageKind: target.kind, config: path.relat…`.
  - Returns `receipt.ok ? { ok: true, data, lines: [`verified ${flags.url} (${String(receipt.probes.le…`.
- Returns `{ ok: false, message: `No alchemy.run.ts found in ${ctx.rootDir}.`, exitCode: 1 }` if `!fs.existsSync(configPath)`.
- Calls `resolveBinCommand(ctx.rootDir, "alchemy", "alchemy")` (as `alchemyBin`).
- Returns `{ ok: false, message: "alchemy binary not found in node_modules/.bin. Run pnpm install.",…` if `alchemyBin` is missing or false.
- Sets `action` to `"plan"` when `flags["dry-run"]`, otherwise `flags.destroy ? "destroy" : "deploy"`.
- Sets `args` to `["--fast-distilled", action, "--stage", target.stage, "--config", configPath]`.
- If `action` is not "plan", appends `"--yes"` to `args`.
- If `ctx.json`, appends `"--log-format"` to `args`.
- Sets `capture` to `ctx.json || (flags.verify && !flags.url && action === "deploy")`.
- Awaits `runAlchemy(alchemyBin, args, ctx.rootDir, { capture, tee: capture && !ctx.json })` (as `result`).
- Returns `{ ok: false, message: result.error.message, exitCode: 1 }` if `result.error`.
- Sets `exitCode` to `result.exitCode`.
- Sets `detectedUrl` to `flags.url ?? extractDeployedUrl(result.output)`.
- Sets `output` to `summarizeOutput(result.output)` when `capture`, otherwise `undefined`.
- **If** `exitCode` is not `0`:
  - Sets `data` to `{ action, stage: target.stage, stageKind: target.kind, config: path.relative(ctx.ro…`.
  - Returns `{ ok: false, message: `alchemy ${action} for stage "${target.stage}" exited with code ${S…`.
- Sets `receipt` to `undefined`.
- **If** `flags.verify` and `action` is "deploy":
  - Returns `{ ok: false, message: "Post-deploy verification requested (--verify), but no deployed URL…` if `detectedUrl` is missing or false.
  - Updates `receipt = await verifyDeploymentEndpoints( detectedUrl, [{ path: "/",…`.
- Sets `data` to `{ action, stage: target.stage, stageKind: target.kind, config: path.relative(ctx.ro…`.
- Returns `{ ok: false, message: `Post-deploy verification failed for ${detectedUrl}.`, exitCode: 1,…` if `receipt` and `receipt.ok` is missing or false.
- Returns `{ ok: true, data, lines: [`alchemy ${action} succeeded for stage ${target.stage}${detecte…`.

*Source: [deploy.ts:100–220](../../../../../../template/packages/cli/src/commands/deploy.ts#L100-L220)*
