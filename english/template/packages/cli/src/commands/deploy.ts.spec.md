# Module Specification: `deploy.ts`

- **Source:** `template/packages/cli/src/commands/deploy.ts` (TypeScript, rev `c9647a59efa3`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `DeployFlags` | readonly `stage: string \| undefined`, readonly `"dry-run": boolean`, readonly `verify: boolean`, readonly `destroy: boolean`, readonly `url: string \| undefined` | `deploy.ts:L9-L15` |
| interface | `DeploySummary` | readonly `action: "plan" \| "deploy" \| "destroy"`, readonly `stage: StageTarget["stage"]`, readonly `stageKind: StageTarget["kind"]`, readonly `config: string`, readonly `exitCode: number`, readonly `url?: string`, readonly `receipt?: DeploymentReceipt`, readonly `output?: string` | `deploy.ts:L17-L26` |

## Behaviors

### `isAppUrl` (function)

- **Inputs:** `candidate: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!candidate.includes("alchemy.run") && !candidate.includes("cloudflare.com/client/v4") && …`.

<details>
<summary>Details & Provenance (`deploy.ts:L30-L34`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `template/packages/cli/src/commands/deploy.ts:30-34` (offsets `896..1095`, hash `ffedc3609387`)

</details>

### `extractDeployedUrl` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `clean`: Calls `stripVTControlCharacters(output)`.
2. **Loops (for-of)** over `const line of clean.split(/\r?\n/).toReversed()`:
   1. Stores as `trimmed`: Calls `line.trim()`.
   2. **If** `!trimmed.startsWith("{")`:
      1. **[Opaque expression]** `continue;` (`deploy.ts:L40`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(trimmed)`.
      2. **If** `typeof parsed === "object" && parsed !== null && "url" in parsed && typeof pars…`:
         1. Returns `parsed.url`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`deploy.ts:L47`).
3. Stores as `matches`: Calls `clean.match(/https?:\/\/[^\s"'<>]+/g)`.
4. **If** `!matches`:
   1. Returns `undefined`.
5. **Loops (for-of)** over `const candidate of matches.toReversed()`:
   1. Stores as `cleaned`: Calls `candidate.replace(/[.,);\]}]+$/, "")`.
   2. **If** `isAppUrl(cleaned)`:
      1. Returns `cleaned`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`deploy.ts:L36-L57`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/commands/deploy.ts:36-57` (offsets `1097..1922`, hash `f3d31337d49c`)

</details>

### `summarizeOutput` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `clean`: Calls `stripVTControlCharacters(output).trim()`.
2. **If** `clean.length === 0`:
   1. Returns `undefined`.
3. Returns `clean.length > MAX_SUMMARY_OUTPUT ? clean.slice(-MAX_SUMMARY_OUTPUT) : clean`.

<details>
<summary>Details & Provenance (`deploy.ts:L59-L63`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/commands/deploy.ts:59-63` (offsets `1924..2176`, hash `8c4901cc6550`)

</details>

### `runAlchemy` (function)

- **Inputs:** `bin: ResolvedBin`, `args: readonly string[]`, `cwd: string`, `options: { readonly capture: boolean; readonly tee: bool…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly exitCode: number; readonly output: string; readonly error?: Error; }>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const child = spawn(bin.command, [...bin.prefixArgs, ...args],…`.

<details>
<summary>Details & Provenance (`deploy.ts:L65-L98`, status: explained)</summary>

- Raw return type: `Promise<{ readonly exitCode: number; readonly output: string; readonly error?: Error; }>`
- Source span: `template/packages/cli/src/commands/deploy.ts:65-98` (offsets `2178..3386`, hash `068f8042b9ca`)

</details>

### `runDeploy` (exported function)

- **Inputs:** `{ flags }: { readonly flags: DeployFlags; readonly positio…`, `ctx: CliContext`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult>`

**Execution sequence:**
1. **If** `flags["dry-run"] && flags.destroy`:
   1. Returns `{ ok: false, message: "Cannot combine --dry-run and --destroy.", exitCode: 2 }`.
2. **If** `flags.verify && (flags["dry-run"] || flags.destroy)`:
   1. Returns `{ ok: false, message: "Cannot combine --verify with --dry-run or --destroy.", exitCode: 2…`.
3. **If** `flags.stage !== undefined && flags.stage.trim().length === 0`:
   1. Returns `{ ok: false, message: "Flag --stage requires a non-empty stage name.", exitCode: 2 }`.
4. **If** `flags.url !== undefined && flags.url.trim().length === 0`:
   1. Returns `{ ok: false, message: "Flag --url requires a non-empty URL.", exitCode: 2 }`.
5. Stores as `{ resolveStage, verifyDeploymentEndpoin…`: Awaits `import("vibestack/alchemy")`.
6. Stores as `configPath`: Calls `path.join(ctx.rootDir, "alchemy.run.ts")`.
7. Stores as `target`: Calls `resolveStage({ stage: flags.stage, cwd: ctx.rootDir })`.
8. **If** `flags.verify && flags.url && !flags.destroy && !flags["dry-run"]`:
   1. Stores as `receipt`: Awaits `verifyDeploymentEndpoints( flags.url, [{ path: "/", expectedStatus: 200 }], { throwOnFa…`.
   2. Sets `data` to `{ action: "deploy", stage: target.stage, stageKind: target.kind, config: path.relat…`.
   3. Returns `receipt.ok ? { ok: true, data, lines: [`verified ${flags.url} (${String(receipt.probes.le…`.
9. **If** `!fs.existsSync(configPath)`:
   1. Returns `{ ok: false, message: `No alchemy.run.ts found in ${ctx.rootDir}.`, exitCode: 1 }`.
10. Stores as `alchemyBin`: Calls `resolveBinCommand(ctx.rootDir, "alchemy", "alchemy")`.
11. **If** `!alchemyBin`:
   1. Returns `{ ok: false, message: "alchemy binary not found in node_modules/.bin. Run pnpm install.",…`.
12. Sets `action` to `flags["dry-run"] ? "plan" : flags.destroy ? "destroy" : "deploy"`.
13. Sets `args` to `["--fast-distilled", action, "--stage", target.stage, "--config", configPath]`.
14. **If** `action !== "plan"`:
   1. Calls `args.push("--yes", "--no-input")`.
15. **If** `ctx.json`:
   1. Calls `args.push("--log-format", "json")`.
16. Sets `capture` to `ctx.json || (flags.verify && !flags.url && action === "deploy")`.
17. Stores as `result`: Awaits `runAlchemy(alchemyBin, args, ctx.rootDir, { capture, tee: capture && !ctx.json })`.
18. **If** `result.error`:
   1. Returns `{ ok: false, message: result.error.message, exitCode: 1 }`.
19. Sets `exitCode` to `result.exitCode`.
20. Sets `detectedUrl` to `flags.url ?? extractDeployedUrl(result.output)`.
21. Sets `output` to `capture ? summarizeOutput(result.output) : undefined`.
22. **If** `exitCode !== 0`:
   1. Sets `data` to `{ action, stage: target.stage, stageKind: target.kind, config: path.relative(ctx.ro…`.
   2. Returns `{ ok: false, message: `alchemy ${action} for stage "${target.stage}" exited with code ${S…`.
23. Sets `receipt` to `undefined`.
24. **If** `flags.verify && action === "deploy"`:
   1. **If** `!detectedUrl`:
      1. Returns `{ ok: false, message: "Post-deploy verification requested (--verify), but no deployed URL…`.
   2. Mutates state: receipt = await verifyDeploymentEndpoints( detectedUrl, [{ path: "/",….
25. Sets `data` to `{ action, stage: target.stage, stageKind: target.kind, config: path.relative(ctx.ro…`.
26. **If** `receipt && !receipt.ok`:
   1. Returns `{ ok: false, message: `Post-deploy verification failed for ${detectedUrl}.`, exitCode: 1,…`.
27. Returns `{ ok: true, data, lines: [`alchemy ${action} succeeded for stage ${target.stage}${detecte…`.

<details>
<summary>Details & Provenance (`deploy.ts:L100-L220`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/deploy.ts:100-220` (offsets `3388..7799`, hash `8ae11db9e7c5`)

</details>
