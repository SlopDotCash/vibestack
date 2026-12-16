# cli.ts

*Source: [packages/vibestack/src/emulate/cli.ts](../../../../../packages/vibestack/src/emulate/cli.ts) · TypeScript · rev `8be85e1e7d56`*

## Types & Contracts

- **`EmulateCliIo`** *(interface)* — Injectable I/O hooks for testing {@link runEmulateCommand} cleanly. (readonly `stdout?: (chunk: string) => void`, readonly `stderr?: (chunk: string) => void`, readonly `fetchImpl?: typeof fetch`) · [cli.ts:31–35](../../../../../packages/vibestack/src/emulate/cli.ts#L31-L35)
- **`CliUsageError`** *(class)* — extends Error · [cli.ts:69–74](../../../../../packages/vibestack/src/emulate/cli.ts#L69-L74)
- **`ParsedFlags`** *(interface)* — readonly `positionals: string[]`, readonly `booleans: Set<string>`, readonly `values: Map<string, string[]>` · [cli.ts:76–80](../../../../../packages/vibestack/src/emulate/cli.ts#L76-L80)

## Behavior

### `EMULATE_USAGE`

*Returns `"usage: vibestack emulate <command> [options]\n\nManage, audit, capture, and verify stateful external-service emulators.\n\nCommands:\n audit [--manifest <path>] [--json]\n Scan s…`.*

Sets `EMULATE_USAGE` to ``usage: vibestack emulate <command> [options] Manage, audit, capture, and verify st…`.

*Source: [cli.ts:37–67](../../../../../packages/vibestack/src/emulate/cli.ts#L37-L67)*

### `parseFlags(args)`

*Takes `args` (`readonly string[]`); returns `ParsedFlags`.*

- Sets `positionals` to `[]`.
- Sets `booleans` to `new Set<string>()`.
- Sets `values` to `new Map<string, string[]>()`.
- Sets `pushValue` to `(key: string, val: string): void => { const list = values.get(key) ?? []; list.push…`.
- **For let i = 0; i < args.length; i += 1:**
  - Sets `arg` to `args[i]`.
  - **If** `arg` is "--":
    - Appends `...args.slice(i + 1)` to `positionals`.
    - Exits the loop.
  - **If** `arg` starts with `"--"`:
    - Calls `arg.slice(2)` (as `stripped`).
    - Calls `stripped.indexOf("=")` (as `eq`).
    - **If** `eq` is at least `0`:
      - Calls `stripped.slice(0, eq)` (as `key`).
      - Calls `stripped.slice(eq + 1)` (as `val`).
      - Throws `CliUsageError` (``unknown option: --${key}``) if `VALUE_FLAGS` does not contain `key`.
      - Calls `pushValue(key, val)`.
    - **Otherwise:**
      - **If** `VALUE_FLAGS` already contains `stripped`:
        - Sets `next` to `args[i + 1]`.
        - Throws `CliUsageError` (``--${stripped} requires a value``) if `next` is missing.
        - Calls `pushValue(stripped, next)`.
        - Updates `i += 1`.
      - **Otherwise:**
        - **If** `BOOLEAN_FLAGS` already contains `stripped`:
          - Calls `booleans.add(stripped)`.
        - **Otherwise:**
          - Throws `CliUsageError` (``unknown option: --${stripped}``).
    - Skips to the next iteration.
  - **If** `arg` is "-h":
    - Calls `booleans.add("help")`.
    - Skips to the next iteration.
  - Throws `CliUsageError` (``unknown option: ${arg}``) if `arg` starts with `"-"`.
  - Appends `arg` to `positionals`.
- Returns `{ positionals, booleans, values }`.

*Source: [cli.ts:105–154](../../../../../packages/vibestack/src/emulate/cli.ts#L105-L154)*

### `getFlag(parsed, name)`

*Takes `parsed` (`ParsedFlags`) and `name` (`string`); returns `string | undefined`.*

Calls `parsed.values.get(name)` (as `list`), then returns `list && list.length > 0 ? list[list.length - 1] : undefined`.

*Source: [cli.ts:156–159](../../../../../packages/vibestack/src/emulate/cli.ts#L156-L159)*

### `twinBaseUrl(root, parsed, manifestPath)`

*Takes `root` (`string`), `parsed` (`ParsedFlags`), and `manifestPath` (`string`); returns `string | undefined`.*

- Calls `getFlag(parsed, "service")` (as `service`).
- Calls `getFlag(parsed, "url")` (as `url`).
- **If** `url` is present:
  - Throws `CliUsageError` ("twins takes either --url or --service") if `service` is present.
  - Returns `url`.
- Calls `loadManifest(root, manifestPath).entries.filter((entry) => service === undefined ? entr…` (as `entries`).
- Throws `CliUsageError` ("Select one website emulator with --service <name>") if `entries.length` exceeds `1`.
- Sets `entry` to `entries[0]`.
- **If** `entry` is missing or false:
  - Throws `Error` if `service` is present or `parsed.values` already contains `"manifest"`.
  - Returns `undefined`.
- Sets `configured` to `process.env[entry.baseUrlEnv]`.
- Returns `configured` if `configured` is present.
- Throws `Error` if `entry.port` is missing or false.
- Returns ``http://127.0.0.1:${entry.port}``.

*Source: [cli.ts:161–184](../../../../../packages/vibestack/src/emulate/cli.ts#L161-L184)*

### `getAllFlags(parsed, name)`

*Takes `parsed` (`ParsedFlags`) and `name` (`string`); returns `readonly string[]`.*

Returns `parsed.values.get(name) ?? []`.

*Source: [cli.ts:186–188](../../../../../packages/vibestack/src/emulate/cli.ts#L186-L188)*

### `parseHeaderFlags(rawHeaders)`

*Takes `rawHeaders` (`readonly string[]`); returns `Record<string, string>`.*

- Sets `out` to `{}`.
- **For each `raw` in `rawHeaders`:**
  - Calls `raw.indexOf(":")` (as `colon`).
  - Throws `Error` if `colon` is at most `0`.
  - Calls `raw.slice(0, colon).trim()` (as `key`).
  - Calls `raw.slice(colon + 1).trim()` (as `val`).
  - Throws `Error` if `key` is missing or false.
  - Updates `out[key] = val`.
- Returns `out`.

*Source: [cli.ts:190–201](../../../../../packages/vibestack/src/emulate/cli.ts#L190-L201)*

### `parseBodyFlag(raw)`

*Takes `raw` (`string | undefined`).*

Returns `undefined` if `raw` is missing or `raw.trim()` is "", then returns the result of `tryParseJsonHeuristic(raw, { primitives: true })`.

*Source: [cli.ts:203–206](../../../../../packages/vibestack/src/emulate/cli.ts#L203-L206)*

### `sanitizeFilenameSegment(input)`

*Takes `input` (`string`); returns `string`.*

Returns `input .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|-+$/g, "") || "root"`.

*Source: [cli.ts:208–215](../../../../../packages/vibestack/src/emulate/cli.ts#L208-L215)*

### `defaultCaptureFile(service, method, rawUrl)`

*Takes `service` (`string`), `method` (`string`), and `rawUrl` (`string`); returns `string`.*

- Sets `pathSlug` to `undefined`.
- **Tries the following:**
  - Sets `parsed` to `new URL(rawUrl)`.
  - Updates `pathSlug = sanitizeFilenameSegment(parsed.pathname)`.
  **On failure:**
    - Updates `pathSlug = "endpoint"`.
- Returns the result of `path.posix.join("emulators", "captures", sanitizeFilenameSegment(service), `${method.to…`.

*Source: [cli.ts:217–226](../../../../../packages/vibestack/src/emulate/cli.ts#L217-L226)*

### `resolveEmulatorTarget(emulatorUrl, explicitPath, captureUrl)`

*Takes `emulatorUrl` (`string`), `explicitPath` (`string | undefined`), and `captureUrl` (`string`); returns `{ readonly origin: string; readonly requestPath: string; }`.*

- Sets `parsedEmu` to `new URL(emulatorUrl)`.
- Sets `origin` to `parsedEmu.origin`.
- Returns `{ origin, requestPath: explicitPath.startsWith("/") ? explicitPath : `/${explicitPath}` }` if `explicitPath`.
- Returns `{ origin, requestPath: `${parsedEmu.pathname}${parsedEmu.search}` }` if `parsedEmu.pathname` and `parsedEmu.pathname` is not "/".
- **Tries the following:**
  - Sets `parsedCapture` to `new URL(captureUrl)`.
  - Returns `{ origin, requestPath: `${parsedCapture.pathname}${parsedCapture.search}` }`.
  **On failure:**
    - Returns `{ origin, requestPath: "/" }`.

*Source: [cli.ts:228–247](../../../../../packages/vibestack/src/emulate/cli.ts#L228-L247)*

### `envNameForService(service)`

*Takes `service` (`string`); returns `string`.*

Returns ``${service.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_BASE_URL``.

*Source: [cli.ts:249–251](../../../../../packages/vibestack/src/emulate/cli.ts#L249-L251)*

### `collectCaptureFiles(dirPath)`

*Takes `dirPath` (`string`); returns `string[]`.*

Sets `out` to `[]`, sets `walk` to `(dir: string): void => { for (const entry of fs.readdirSync(dir, { withFileTypes: t…`, calls `walk(dirPath)`, and returns the result of `out.sort()`.

*Source: [cli.ts:253–264](../../../../../packages/vibestack/src/emulate/cli.ts#L253-L264)*

### `loadAndValidateCapture(filePath, displayLabel)`

*Takes `filePath` (`string`) and `displayLabel` (`string`); returns `CapturedExchange`.*

- Sets `raw` to `undefined`.
- Tries to updates `raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown`; if that fails, throws `Error`.
- Returns the result of `validateCapturedExchange(raw, displayLabel)`.

*Source: [cli.ts:266–277](../../../../../packages/vibestack/src/emulate/cli.ts#L266-L277)*

### `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, fetchImpl?)`

*Takes `parsed` (`ParsedFlags`), `resolvedRoot` (`string`), `manifestPath` (`string`), `json` (`boolean`), `out` (`(line: string) => void`), and optional `fetchImpl` (`typeof fetch`); asynchronously returns `Promise<number>`.*

- Calls `getFlag(parsed, "service")` (as `service`).
- Calls `getFlag(parsed, "capture")` (as `captureFlag`).
- Calls `getFlag(parsed, "emulator-url")` (as `emulatorUrl`).
- Throws `Error` (`"verify requires --service <name>"`) if `service` is missing or false.
- Throws `Error` (`"verify requires --capture <file|dir>"`) if `captureFlag` is missing or false.
- Throws `Error` (`"verify requires --emulator-url <url>"`) if `emulatorUrl` is missing or false.
- Calls `path.resolve(resolvedRoot, captureFlag)` (as `captureAbs`).
- Calls `fs.statSync(captureAbs, { throwIfNoEntry: false })` (as `captureStat`).
- Throws `Error` (``Capture path not found: ${captureFlag}``) if `captureStat` is missing or false.
- Calls `captureStat.isDirectory()` (as `isDir`).
- Sets `captureFiles` to `collectCaptureFiles(captureAbs)` when `isDir`, otherwise `[captureAbs]`.
- Throws `Error` if `captureFiles` is empty.
- Calls `getFlag(parsed, "path")` (as `explicitPath`).
- Calls `getFlag(parsed, "method")` (as `explicitMethod`).
- Calls `parseHeaderFlags(getAllFlags(parsed, "header"))` (as `headers`).
- Calls `parseBodyFlag(getFlag(parsed, "body"))` (as `body`).
- Calls `getAllFlags(parsed, "ignore-key")` (as `ignoreKeys`).
- Calls `parsed.booleans.has("allow-extra-keys")` (as `allowExtraKeys`).
- Sets `runs` to `[]`.
- **For each `fileAbs` in `captureFiles`:**
  - Sets `displayLabel` to `path.relative(resolvedRoot, fileAbs).split(path.sep).join("/") || captureFlag`.
  - Calls `loadAndValidateCapture(fileAbs, displayLabel)` (as `realCapture`).
  - Calls `resolveEmulatorTarget( emulatorUrl, explicitPath, realCapture.request.url, )` (as `{ origin, requestPath }`).
  - Calls `(explicitMethod ?? realCapture.request.method ?? "GET").toUpperCase()` (as `method`).
  - Awaits `verifyEmulatorParity({ realCapture, emulatorOrigin: origin, path: requestPath, method, …` (as `parity`).
  - Appends `{ file: displayLabel, method, requestPath, parity }` to `runs`.
- Calls `runs.every((r) => r.parity.ok)` (as `allOk`).
- Sets `latestVerifiedAt` to `runs[runs.length - 1]!.parity.verifiedAt`.
- Sets `stampedEntry` to `undefined`.
- Sets `manifestWarning` to `undefined`.
- **If** `allOk`:
  - Calls `loadManifest(resolvedRoot, manifestPath)` (as `manifest`).
  - Finds the matching item in `manifest.entries` ((e) => e.service === service) (as `existing`).
  - Sets `files` to `existing?.files ?? []`.
  - **If** `files` is empty:
    - Updates `manifestWarning = `not stamped verified in ${manifestPath}: emulator entry "$…`.
  - **Otherwise:**
    - Calls `computeContractHash(resolvedRoot, files)` (as `contractHash`).
    - Calls `runs.map((r) => `${r.method} ${r.requestPath.split("?")[0]}`)` (as `newEndpoints`).
    - Calls `[...new Set([...(existing?.verifiedEndpoints ?? []), ...newEndpoints])].sort()` (as `endpoints`).
    - Calls `path .relative(resolvedRoot, isDir ? captureAbs : path.dirname(captureAbs)) .split(path…` (as `defaultCapturesDir`).
    - Updates `stampedEntry = { service, kind: existing?.kind ?? "http", provider: existi…`.
    - Calls `saveManifest(resolvedRoot, upsertManifestEntry(manifest, stampedEntry), manifestPath)`.
- **If** `isDir` is missing or false:
  - Sets `single` to `runs[0]`.
  - **If** `json`:
    - Calls `out( JSON.stringify( { ok: single.parity.ok, service, emulatorUrl: single.parity.emulat…`.
  - **Otherwise:**
    - **If** `single.parity.ok`:
      - Calls `out(`✓ Verified ${service} (${single.method} ${single.requestPath}) against ${captureFl…`.
      - **If** `stampedEntry`:
        - Calls `out(` stamped verified in ${manifestPath} (contractHash: ${stampedEntry.contractHash.sl…`.
      - **Otherwise:**
        - If `manifestWarning`, calls `out(` note: ${manifestWarning}`)`.
    - **Otherwise:**
      - Calls `out(`✗ Parity mismatch for ${service} (${single.method} ${single.requestPath}):`)`.
      - **For each `issue` in `single.parity.issues`:**
        - Calls `out(` - ${issue.message}`)`.
  - Returns `single.parity.ok ? 0 : 1`.
- Calls `runs.flatMap((r) => r.parity.issues.map((issue) => ({ ...issue, file: r.file })))` (as `allIssues`).
- **If** `json`:
  - Calls `out( JSON.stringify( { ok: allOk, service, captureDir: path.relative(resolvedRoot, capt…`.
- **Otherwise:**
  - **For each `r` in `runs`:**
    - **If** `r.parity.ok`:
      - Calls `out(`✓ Verified ${service} (${r.method} ${r.requestPath}) against ${r.file}`)`.
    - **Otherwise:**
      - Calls `out(`✗ Parity mismatch for ${service} (${r.method} ${r.requestPath}) [${r.file}]:`)`.
      - **For each `issue` in `r.parity.issues`:**
        - Calls `out(` - ${issue.message}`)`.
  - **If** `allOk`:
    - **If** `stampedEntry`:
      - Calls `out( ` stamped verified in ${manifestPath} (${runs.length} captures, contractHash: ${st…`.
    - **Otherwise:**
      - If `manifestWarning`, calls `out(` note: ${manifestWarning}`)`.
- Returns `allOk ? 0 : 1`.

*Source: [cli.ts:279–466](../../../../../packages/vibestack/src/emulate/cli.ts#L279-L466)*

### `runEmulateCommand(args, root, io?)`

*Takes `args` (`readonly string[]`), `root` (`string`), and optional `io` (`EmulateCliIo`); asynchronously returns `Promise<number>`.*

- Sets `writeOut` to `io?.stdout ?? ((text: string) => { process.stdout.write(text); })`.
- Sets `writeErr` to `io?.stderr ?? ((text: string) => { process.stderr.write(text); })`.
- Sets `out` to `(line: string): void => { writeOut(`${line}\n`); }`.
- Sets `err` to `(line: string): void => { writeErr(`${line}\n`); }`.
- Calls `path.resolve(root)` (as `resolvedRoot`).
- Sets `[subcommand, ...rest]` to `args`.
- **If** `subcommand` is missing or false or `subcommand` is "--help" or `subcommand` is "-h" or `subcommand` is "help":
  - Calls `out(EMULATE_USAGE)`.
  - Returns `0`.
- Sets `fail` to `(error: unknown, json: boolean, exitCode = 1): number => { const message = redactSt…`.
- Calls `rest.includes("--json")` (as `wantsJson`).
- Sets `parsed` to `undefined`.
- Tries to updates `parsed = parseFlags(rest)`; if that fails, returns the result of `fail(error, wantsJson, error instanceof CliUsageError ? 2 : 1)`.
- **If** `parsed.booleans` already contains `"help"`:
  - Calls `out(EMULATE_USAGE)`.
  - Returns `0`.
- Calls `parsed.booleans.has("json")` (as `json`).
- Sets `manifestPath` to `getFlag(parsed, "manifest") ?? DEFAULT_MANIFEST_PATH`.
- **Tries the following:**
  - **If** `subcommand` is "audit":
    - Calls `auditExternalServices(resolvedRoot, { manifestPath })` (as `audit`).
    - **If** `json`:
      - Calls `out(JSON.stringify(audit, null, 2))`.
    - **Otherwise:**
      - Calls `out(`External service audit (${audit.scannedFiles} src files scanned):`)`.
      - If `audit.services` is empty, calls `out(" No external services detected.")`.
      - **For each `svc` in `audit.covered`:**
        - Sets `status` to `svc.manifestEntry?.effectiveStatus ?? "unknown"`.
        - Calls `out(` ✓ ${svc.service} (${status}, ${svc.references.length} ref${svc.references.length …`.
      - **For each `svc` in `audit.uncovered`:**
        - Sets `first` to `svc.references[0]`.
        - Sets `where` to `` — e.g. ${first.file}:${first.line} (${first.kind}: ${first.value})`` when `first`, otherwise `""`.
        - Calls `out(` ✗ ${svc.service} (uncovered${where})`)`.
      - If `audit.uncovered` is non-empty, calls `out(`\n${audit.uncovered.length} uncovered external service(s). Register emulators in $…`.
    - Returns `audit.ok ? 0 : 1`.
  - **If** `subcommand` is "status":
    - Calls `parsed.booleans.has("strict-verified")` (as `strictVerified`).
    - Calls `loadManifest(resolvedRoot, manifestPath)` (as `manifest`).
    - Calls `resolveManifestStatus(resolvedRoot, manifest, manifestPath)` (as `status`).
    - Sets `hasWarnings` to `status.summary.unverified > 0 || status.summary.stale > 0`.
    - Sets `ok` to `!strictVerified || !hasWarnings`.
    - **If** `json`:
      - Calls `out( JSON.stringify( { ok, strictVerified, ...status, }, null, 2, ), )`.
    - **Otherwise:**
      - Calls `out( `Emulator status (${status.manifestPath}): ${status.summary.verified} verified, ` …`.
      - If `status.entries` is empty, calls `out(" No emulators registered.")`.
      - **For each `entry` in `status.entries`:**
        - Sets `badge` to `"✓"` when `entry.effectiveStatus` is "verified", otherwise `"!"`.
        - Sets `detail` to `` — ${entry.reason}`` when `entry.reason`, otherwise `entry.verifiedAt ? ` (verified ${entry.verifi…`.
        - Calls `out(` ${badge} ${entry.service} [${entry.effectiveStatus}] (${entry.provider}, ${entry.…`.
      - If `hasWarnings`, calls `out( `\nwarning: ${status.summary.unverified} unverified and ${status.summary.stale} st…`.
    - Returns `ok ? 0 : 1`.
  - **If** `subcommand` is "twins":
    - Throws `CliUsageError` ("twins takes at most one site name") if `parsed.positionals.length` exceeds `1`.
    - Awaits `discoverWebsiteTwins({ baseUrl: twinBaseUrl(resolvedRoot, parsed, manifestPath), run: g…` (as `result`).
    - **If** `json`:
      - Calls `out(JSON.stringify({ ok: true, ...result }, null, 2))`.
    - **Otherwise:**
      - Calls `out(`Website twins for run "${result.run}"`)`.
      - **For each `site` in `result.sites`:**
        - Calls `out(` ${site.id} (${site.title})${site.readOnly ? " [read-only]" : ""} ${site.url}`)`.
        - If `site.search`, calls `out(` ${site.search.label} (name=${site.search.field})`)`.
        - Calls `out(` GET ${site.stateUrl}`)`.
        - Calls `out(` POST ${site.actionsUrl} ${site.actions.join(", ")}`)`.
        - Calls `out(` POST ${site.resetUrl}`)`.
    - Returns `0`.
  - **If** `subcommand` is "capture":
    - Calls `getFlag(parsed, "service")` (as `service`).
    - Calls `getFlag(parsed, "url")` (as `url`).
    - Throws `Error` (`"capture requires --service <name>"`) if `service` is missing or false.
    - Throws `Error` (`"capture requires --url <url>"`) if `url` is missing or false.
    - Calls `(getFlag(parsed, "method") ?? "GET").toUpperCase()` (as `method`).
    - Calls `parseHeaderFlags(getAllFlags(parsed, "header"))` (as `headers`).
    - Calls `parseBodyFlag(getFlag(parsed, "body"))` (as `body`).
    - Sets `outRel` to `getFlag(parsed, "out") ?? defaultCaptureFile(service, method, url)`.
    - Calls `path.resolve(resolvedRoot, outRel)` (as `outAbs`).
    - Awaits `captureExchange({ method, url, headers, body, fetchImpl: io?.fetchImpl, })` (as `exchange`).
    - Calls `saveCapture(outAbs, exchange)`.
    - Sets `result` to `{ ok: true, service, outFile: path.relative(resolvedRoot, outAbs).split(path.sep).j…`.
    - **If** `json`:
      - Calls `out(JSON.stringify(result, null, 2))`.
    - **Otherwise:**
      - Calls `out(`✓ Captured ${method} ${exchange.request.url} -> HTTP ${exchange.response.status} (…`.
      - Calls `out(` wrote redacted contract capture to ${result.outFile}`)`.
    - Returns `0`.
  - If `subcommand` is "verify", returns the result of `runVerifySubcommand(parsed, resolvedRoot, manifestPath, json, out, io?.fetchImpl)`.
  - **If** `subcommand` is "start" or `subcommand` is "stop":
    - Sets `service` to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
    - Calls `getFlag(parsed, "timeout")` (as `timeoutRaw`).
    - Sets `timeoutMs` to `undefined`.
    - **If** `timeoutRaw` is present:
      - Calls `Number.parseInt(timeoutRaw, 10)` (as `parsedTimeout`).
      - Throws `CliUsageError` if `parsedTimeout` is not finite or `parsedTimeout` is at most `0`.
      - Updates `timeoutMs = parsedTimeout`.
    - **If** `subcommand` is "start":
      - Awaits `startEmulators(resolvedRoot, { service, manifestPath, timeoutMs, fetchImpl: io?.fetchIm…` (as `started`).
      - **If** `json`:
        - Calls `out(JSON.stringify({ ok: true, started }, null, 2))`.
      - **Otherwise:**
        - **For each `proc` in `started`:**
          - Sets `verb` to `"Already running"` when `proc.alreadyRunning`, otherwise `"Started"`.
          - Sets `where` to `` at ${proc.url}`` when `proc.url`, otherwise `""`.
          - Calls `out(`✓ ${verb} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
      - Returns `0`.
    - Awaits `stopEmulators(resolvedRoot, { service, timeoutMs })` (as `stopped`).
    - **If** `json`:
      - Calls `out(JSON.stringify({ ok: true, stopped }, null, 2))`.
    - **Otherwise:**
      - **If** `stopped` is empty:
        - Calls `out("No running emulators to stop.")`.
      - **Otherwise:**
        - **For each `item` in `stopped`:**
          - **If** `item.wasRunning`:
            - Calls `out(`✓ Stopped ${item.service} (pid ${item.pid})`)`.
          - **Otherwise:**
            - **If** `item.stopped`:
              - Calls `out(`- Cleaned stale state for ${item.service}`)`.
            - **Otherwise:**
              - Calls `out(`- ${item.service} is not running`)`.
    - Returns `0`.
  - **If** `subcommand` is "ps":
    - Sets `service` to `getFlag(parsed, "service") ?? parsed.positionals[0]`.
    - Awaits `listEmulatorProcesses(resolvedRoot, { service, fetchImpl: io?.fetchImpl })` (as `status`).
    - **If** `json`:
      - Calls `out( JSON.stringify( { ok: true, total: status.running.length, running: status.running,…`.
    - **Otherwise:**
      - **If** `status.running` is empty:
        - Calls `out("No running emulators.")`.
      - **Otherwise:**
        - **For each `proc` in `status.running`:**
          - Sets `badge` to `"✓"` when `proc.healthy`, otherwise `"!"`.
          - Sets `where` to `` ${proc.url}`` when `proc.url`, otherwise `""`.
          - Calls `out(` ${badge} ${proc.service} (pid ${proc.pid}${where}) [${proc.baseUrlEnv}]`)`.
    - Returns `0`.
  **If `error (error)` occurs:**
    - Returns the result of `fail(error, json, error instanceof CliUsageError ? 2 : 1)`.
- **If** `json`:
  - Calls `out(JSON.stringify({ ok: false, error: `unknown emulate command: ${subcommand}` }))`.
- **Otherwise:**
  - Calls `err(`unknown emulate command: ${subcommand}\n\n${EMULATE_USAGE}`)`.
- Returns `1`.

*Source: [cli.ts:468–722](../../../../../packages/vibestack/src/emulate/cli.ts#L468-L722)*
