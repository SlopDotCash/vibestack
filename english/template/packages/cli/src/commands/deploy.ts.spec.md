# deploy.ts

*Source: [template/packages/cli/src/commands/deploy.ts](../../../../../../template/packages/cli/src/commands/deploy.ts) · TypeScript · rev `c9647a59efa3`*

## Data Shapes & Contracts

### `DeployFlags` *(Data Shape)* · [deploy.ts:9–15](../../../../../../template/packages/cli/src/commands/deploy.ts#L9-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stage** | optional text | required, read-only |
| **"dry-run"** | yes/no flag | required, read-only |
| **verify** | yes/no flag | required, read-only |
| **destroy** | yes/no flag | required, read-only |
| **url** | optional text | required, read-only |

### `DeploySummary` *(Data Shape)* · [deploy.ts:17–26](../../../../../../template/packages/cli/src/commands/deploy.ts#L17-L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **action** | "plan", "deploy", or "destroy" | required, read-only |
| **stage** | `StageTarget["stage"]` | required, read-only |
| **stageKind** | `StageTarget["kind"]` | required, read-only |
| **config** | text | required, read-only |
| **exitCode** | number | required, read-only |
| **url** | text | optional, read-only |
| **receipt** | `DeploymentReceipt` | optional, read-only |
| **output** | text | optional, read-only |

## Behavior

### `isAppUrl(candidate)`

*Takes `candidate` (text); returns yes/no flag.*

Returns whether `!candidate.includes("alchemy.run")` and `!candidate.includes("cloudflare.com/client/v4")` and `…`.

*Source: [deploy.ts:30–34](../../../../../../template/packages/cli/src/commands/deploy.ts#L30-L34)*

### `extractDeployedUrl(output)`

*Takes `output` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["extractDeployedUrl"])
    s2["stripVTControlCharacters(output)"]
    s1 --> s2
    s3["For each line in clean.split(/\r?\n/).toRever…"]
    s2 --> s3
    s4["clean.match(/https?:\/\/[^\s']+/g)"]
    s3 --> s4
    s5{"the matches is missing?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["For each candidate in matches.toReversed()"]
    s5 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- Calls `stripVTControlCharacters(output)`.
- Walks through each line in `clean.split(/\r?\n/).toReversed()`:
  - Trims whitespace from `line`.
  - When the trimmed starts with "{":
    - Tries the following:
      - Parses `trimmed` as JSON.
      - Returns the parsed's URL if the parsed is an object and the parsed is set and `"url" in parsed` and the parsed's URL is a string and `/^https?:\/\//.test(parsed.url)` and `is…`.
      On failure:
        - Skips to the next iteration.
- Calls `clean.match(/https?:\/\/[^\s"'<>]+/g)`.
- Returns nothing (`undefined`) if the matches is missing.
- Walks through each candidate in `matches.toReversed()`:
  - Calls `candidate.replace(/[.,);\]}]+$/, "")`.
  - Returns the cleaned if the cleaned is an app URL.
- Returns nothing (`undefined`).

*Source: [deploy.ts:36–57](../../../../../../template/packages/cli/src/commands/deploy.ts#L36-L57)*

### `summarizeOutput(output)`

*Takes `output` (text); returns optional text.*

Trims whitespace from `stripVTControlCharacters(output)`, then returns nothing (`undefined`) when the clean is empty, otherwise returns whether the clean's length exceeds `MAX_SUMMARY_OUTPUT ? clean.slice(-MAX_SUMMARY_OUTPUT) : clean`.

*Source: [deploy.ts:59–63](../../../../../../template/packages/cli/src/commands/deploy.ts#L59-L63)*

### `runAlchemy(bin, args, cwd, options)`

*Takes `bin` (`ResolvedBin`), `args` (list of text), `cwd` (text), and `options` (`{ readonly capture: boolean; readonly tee: boolean }`); asynchronously returns `{ readonly exitCode: number; readonly output: string; readonly error?: Error; }`.*

Returns `new Promise((resolve) => { const child = spawn(bin.command, [...bin.prefixArgs, ...args],…`.

*Source: [deploy.ts:65–98](../../../../../../template/packages/cli/src/commands/deploy.ts#L65-L98)*

### `runDeploy(flags, ctx)`

*Accepts props `flags` (`DeployFlags`) and `ctx` (`CliContext`); asynchronously returns `CommandResult`.*

```mermaid
flowchart TD
    s1(["runDeploy"])
    s2{"flags[dry-run] and flags.destroy?"}
    s1 --> s2
    s3["Return { ok: false, message: Cannot combine…"]
    s2 -- "Yes" --> s3
    s4{"flags.verify and flags[dry-run] or flags.de…?"}
    s2 --> s4
    s5["Return { ok: false, message: Cannot combine…"]
    s4 -- "Yes" --> s5
    s6{"the flags' stage is present and flags.stage…?"}
    s4 --> s6
    s7["Return { ok: false, message: Flag --stage r…"]
    s6 -- "Yes" --> s7
    s8{"the flags' URL is present and flags.url.tri…?"}
    s6 --> s8
    s9["Return { ok: false, message: Flag --url req…"]
    s8 -- "Yes" --> s9
    s10["import(vibestack/alchemy)"]
    s8 --> s10
    s11["Builds path from ctx.rootDir / alchemy.run.ts"]
    s10 --> s11
    s12["resolveStage({ stage: flags.stage, cwd: ctx.r…"]
    s11 --> s12
    s13{"flags.verify and flags.url and the flags' d…?"}
    s12 --> s13
    s14["verifyDeploymentEndpoints( flags.url, [{ pa…"]
    s13 -- "Yes" --> s14
    s15{"!fs.existsSync(configPath)?"}
    s13 --> s15
    s16["Return { ok: false, message: No alchemy.run…"]
    s15 -- "Yes" --> s16
    s17["resolveBinCommand(ctx.rootDir, alchemy, alche…"]
    s15 --> s17
    s18{"the alchemy bin is missing?"}
    s17 --> s18
    s19["Return { ok: false, message: alchemy binary…"]
    s18 -- "Yes" --> s19
    s20["Set action"]
    s18 --> s20
    s21["Set arguments"]
    s20 --> s21
    s22{"the action is not plan?"}
    s21 --> s22
    s23["Appends --yes to args"]
    s22 -- "Yes" --> s23
    s24{"ctx.json?"}
    s22 --> s24
    s25["Appends --log-format to args"]
    s24 -- "Yes" --> s25
```

- Returns an object containing `ok`, `message`, and `exitCode` if `flags["dry-run"]` and `flags.destroy`.
- Returns an object containing `ok`, `message`, and `exitCode` if `flags.verify` and `flags["dry-run"]` or `flags.destroy`.
- Returns an object containing `ok`, `message`, and `exitCode` if the flags' stage is present and `flags.stage.trim().length` is 0.
- Returns an object containing `ok`, `message`, and `exitCode` if the flags' URL is present and `flags.url.trim().length` is 0.
- Awaits `import("vibestack/alchemy")`.
- Builds a temporary path alongside the destination.
- Calls `resolveStage({ stage: flags.stage, cwd: ctx.rootDir })`.
- When `flags.verify` and `flags.url` and the flags' destroy is missing and `!flags["dry-run"]`:
  - Awaits `verifyDeploymentEndpoints( flags.url, [{ path: "/", expectedStatus: 200 }], { throwOnFa…`.
  - Sets the data to an object containing `action`, `stage`, `stageKind`, and `config`.
  - Returns `receipt.ok ? { ok: true, data, lines: [`verified ${flags.url} (${String(receipt.probes.le…`.
- Returns an object containing `ok`, `message`, and `exitCode` if `!fs.existsSync(configPath)`.
- Calls `resolveBinCommand(ctx.rootDir, "alchemy", "alchemy")`.
- Returns an object containing `ok` and `message` if the alchemy bin is missing.
- Sets the action to "plan" when `flags["dry-run"]`, otherwise flags.destroy ? "destroy" : "deploy.
- Sets the arguments to `["--fast-distilled", action, "--stage", target.stage, "--config", configPath]`.
- If the action is not "plan", appends "--yes" to the arguments.
- If `ctx.json`, appends "--log-format" to the arguments.
- Sets the capture to whether `ctx.json` or `flags.verify` and the flags' URL is missing and the action is "deploy".
- Awaits `runAlchemy(alchemyBin, args, ctx.rootDir, { capture, tee: capture && !ctx.json })`.
- Returns an object containing `ok`, `message`, and `exitCode` if `result.error`.
- Sets the exit code to the result's exit code.
- Sets the detected URL to the flags' URL (falling back to `extractDeployedUrl(result.output)`).
- Sets the output to `summarizeOutput(result.output)` when the capture exists, otherwise nothing (`undefined`).
- When the exit code is not 0:
  - Sets the data to an object containing `action`, `stageKind`, and `config`.
  - Returns an object containing `ok`, `message`, and `action`.
- Sets the receipt to nothing (`undefined`).
- When `flags.verify` and the action is "deploy":
  - Returns an object containing `ok` and `message` if the detected URL is missing.
  - Updates the receipt to `await verifyDeploymentEndpoints( detectedUrl, [{ path: "/",…`.
- Sets the data to an object containing `action`, `stageKind`, and `config`.
- Returns an object containing `ok`, `message`, `detectedUrl`, and `exitCode` when the receipt exists and the receipt's ok is missing, otherwise returns an object containing `ok`, `data`, and `action`.

*Source: [deploy.ts:100–220](../../../../../../template/packages/cli/src/commands/deploy.ts#L100-L220)*
