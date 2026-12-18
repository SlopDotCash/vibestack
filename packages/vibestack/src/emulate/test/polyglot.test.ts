import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { preflight } from "../../preflight.ts";
import {
  assertNoSecrets,
  auditExternalServices,
  captureExchange,
  computeContractHash,
  createEmulatorServer,
  emulatorStartTimeoutMs,
  findSecrets,
  loadManifest,
  REDACTED,
  redactHeaders,
  redactPayload,
  redactStringSecrets,
  redactUrl,
  runEmulateCommand,
  saveManifest,
  SecretLeakError,
  sendJson,
  stopEmulators,
  stripCommentsPreservingLines,
  verifyEmulatorParity,
  type RunningEmulator,
} from "../index.ts";

const cleanupDirs: string[] = [];
const runningServers: RunningEmulator<any>[] = [];

function writeFiles(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const dest = path.join(root, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  }
}

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  cleanupDirs.push(dir);
  return dir;
}

afterEach(async () => {
  for (const server of runningServers.splice(0)) {
    await server.stop();
  }
  for (const dir of cleanupDirs.splice(0)) {
    await stopEmulators(dir).catch(() => undefined);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("emulate/polyglot audit & comment stripping", () => {
  it("keeps native multiline strings and source positions while stripping nested comments", () => {
    for (const ext of [".swift", ".kt"]) {
      const lines = stripCommentsPreservingLines([
        "/* hidden /* import Stripe */",
        "  https://api.slack.com/api */",
        'let endpoint = """',
        "https://api.openai.com/v1#model // literal",
        '""" // ANTHROPIC_API_KEY',
        'let url = "https://api.resend.com/emails#frag" /* TWILIO_API_KEY */',
      ].join("\n"), ext);
      expect(lines).toHaveLength(6);
      expect(lines.join("\n")).not.toMatch(/Stripe|slack|ANTHROPIC|TWILIO/);
      expect(lines[3]).toContain("https://api.openai.com/v1#model // literal");
      expect(lines[5]).toContain("https://api.resend.com/emails#frag");
    }
  });

  it("discovers native and contract manifests, nested modules and advisories with and without explicit owners", () => {
    for (const declared of [false, true]) {
      const root = makeTempDir("vs-emu-native-");
      const base = declared ? "clients/" : "";
      const iosDir = declared ? "clients/ios/" : "";
      const ios = iosDir + "Sources/Core/Client.swift";
      const android = base + "core/net/src/main/kotlin/Client.kt";
      if (declared) writeFiles(root, {
        "vibestack.json": JSON.stringify({ spec: { owners: {
          ios: { dir: "clients/ios", lang: "swift" },
          android: { dir: "clients/core/net", lang: "kotlin" },
          vault: { dir: "evm", lang: "solidity" },
        } } }),
      });
      const contracts = declared ? "evm/" : "";
      writeFiles(root, {
        "apps/web/src/sdk.ts": 'import {\n  Client,\n} from "openai";\n',
        [iosDir + "Package.swift"]: "// swift-tools-version: 5.9\n",
        [ios]: "/* outside /* import Stripe */ end */\nimport OpenAI\nlet session = URLSession.shared",
        [base + "settings.gradle.kts"]: 'include(":core:net")\n',
        [android]: "import com.stripe.Stripe\nimport retrofit2.Retrofit\nimport okhttp3.OkHttpClient",
        [contracts + "foundry.toml"]: '[profile.default]\nsrc = "contracts_src"\n',
        [contracts + "contracts_src/Feed.sol"]: 'string constant FEED = "https://api.chainlink.network/v1";',
        [contracts + "out/Ignored.sol"]: 'string constant URL = "https://api.slack.com/api";',
      });
      const audit = auditExternalServices(root);
      expect(audit.scannedFiles).toBe(4);
      expect(audit.uncovered.map((s) => s.service)).toEqual(["chainlink", "openai", "stripe"]);
      expect(audit.httpClients.map((c) => c.service).sort()).toEqual(["URLSession", "okhttp3", "retrofit2"]);
      expect(audit.warnings).toHaveLength(2);
      saveManifest(root, { version: 1, entries: [{
        service: "openai", kind: "llm", provider: "vibestack-custom", baseUrlEnv: "OPENAI_BASE_URL",
        files: [], status: "unverified", contractHash: "",
      }] });
      const covered = auditExternalServices(root);
      expect(covered.covered.map((s) => s.service)).toEqual(["openai"]);
      expect(covered.covered[0]!.references).toContainEqual(expect.objectContaining({ file: "apps/web/src/sdk.ts", line: 3, kind: "sdk" }));
      expect(covered.warnings).toEqual([expect.stringContaining(android)]);
      fs.appendFileSync(path.join(root, android), '\nval base = System.getenv("STRIPE_BASE_URL")');
      expect(auditExternalServices(root).warnings).toEqual([]);
    }
  });

  it("ignores unrelated source languages and build trees in a supported workspace", () => {
    const root = makeTempDir("vs-emu-boundaries-");
    writeFiles(root, {
      "pnpm-workspace.yaml": "packages:\n  - 'apps/*'\n",
      "apps/client/src/mail.ts": 'import { Resend } from "resend";',
      "apps/client/src/legacy.py": 'endpoint = "https://api.twilio.com/v1"',
      "apps/client/src/legacy.rs": 'const ENDPOINT: &str = "https://api.stripe.com/v1";',
      "apps/client/src/target/vendor.ts": 'import { Client } from "openai";',
      "apps/client/src/.venv/vendor.ts": 'import { Client } from "openai";',
      "Cargo.toml": '[workspace]\nmembers = ["crates/*"]\n',
      "crates/foreign/src/client.ts": 'import { Client } from "openai";',
      "pyproject.toml": '[tool.hatch.build.targets.wheel]\npackages = ["scripts"]\n',
      "scripts/client.ts": 'import { Client } from "openai";',
    });
    const audit = auditExternalServices(root);
    expect(audit.scannedFiles).toBe(1);
    expect(audit.uncovered.map((service) => service.service)).toEqual(["resend"]);
  });

  it("rejects symlinks escaping project root in computeContractHash", () => {
    const outside = makeTempDir("vs-emu-outside-");
    const secretFile = path.join(outside, "secret.txt");
    fs.writeFileSync(secretFile, "top-secret", "utf8");

    const root = makeTempDir("vs-emu-root-");
    fs.mkdirSync(path.join(root, "emulators"), { recursive: true });
    fs.symlinkSync(secretFile, path.join(root, "emulators", "escape.ts"));
    fs.symlinkSync(path.join(outside, "nonexistent.ts"), path.join(root, "emulators", "dangling.ts"));

    expect(() => computeContractHash(root, ["emulators/escape.ts"])).toThrow(/escapes project root via symlink/i);
    expect(() => computeContractHash(root, ["emulators/dangling.ts"])).toThrow(/escapes project root via symlink/i);

    // In-root symlink remains allowed
    fs.writeFileSync(path.join(root, "emulators", "real.ts"), "export const x = 1;\n", "utf8");
    fs.symlinkSync(path.join(root, "emulators", "real.ts"), path.join(root, "emulators", "alias.ts"));
    expect(computeContractHash(root, ["emulators/alias.ts"])).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("redact/polyglot & web3 secret redaction", () => {
  const pypiToken = `pypi-AgEI${"test".repeat(8)}`;
  const cratesToken = `cio${"test".repeat(8)}`;
  const npmToken = `npm_${"test".repeat(8)}`;
  const alchemyUrl = `https://eth-mainnet.g.alchemy.com/v2/${"test".repeat(6)}`;
  const infuraUrl = `https://mainnet.infura.io/v3/${"test".repeat(6)}`;
  const heliusUrl = `https://mainnet.helius-rpc.com/?api-key=${"test".repeat(6)}`;
  const evmPrivKey = `0x${"ab".repeat(32)}`;
  const evmPublicAddr = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
  const solanaKeypair = Array.from({ length: 64 }, (_, i) => (i * 7) % 256);

  it("redacts and detects PyPI, Crates, npm, and Web3 RPC provider URL keys", () => {
    expect(redactStringSecrets(`token=${pypiToken}`)).toBe(`token=${REDACTED}`);
    expect(redactStringSecrets(`token=${cratesToken}`)).toBe(`token=${REDACTED}`);
    expect(redactStringSecrets(`token=${npmToken}`)).toBe(`token=${REDACTED}`);
    expect(redactUrl(alchemyUrl)).toBe(`https://eth-mainnet.g.alchemy.com/v2/${REDACTED}`);
    expect(redactUrl(infuraUrl)).toBe(`https://mainnet.infura.io/v3/${REDACTED}`);
    expect(redactUrl(heliusUrl)).toBe(`https://mainnet.helius-rpc.com/?api-key=${REDACTED}`);

    expect(findSecrets(pypiToken).some((m) => m.reason === "pypi-token")).toBe(true);
    expect(findSecrets(cratesToken).some((m) => m.reason === "crates-token")).toBe(true);
    expect(findSecrets(npmToken).some((m) => m.reason === "npm-token")).toBe(true);
    expect(findSecrets(alchemyUrl).some((m) => m.reason === "rpc-provider-url-key")).toBe(true);
    expect(findSecrets(infuraUrl).some((m) => m.reason === "rpc-provider-url-key")).toBe(true);
    expect(findSecrets(heliusUrl).length).toBeGreaterThan(0);

    expect(() => assertNoSecrets(redactUrl(alchemyUrl))).not.toThrow();
    expect(() => assertNoSecrets(redactUrl(infuraUrl))).not.toThrow();
    expect(() => assertNoSecrets(redactUrl(heliusUrl))).not.toThrow();
  });

  it("redacts contextual EVM private keys, Solana 64-byte keypairs, and Web3 headers without false positives", () => {
    const raw = {
      deployer: evmPrivKey,
      signer: "cd".repeat(32),
      publicAddress: evmPublicAddr,
      deployerAddress: evmPublicAddr,
      txHash: evmPrivKey,
      keypair: solanaKeypair,
      secretKey: solanaKeypair,
      histogram: solanaKeypair,
      headers: {
        "x-helius-api-key": "helius-live-99999",
        "x-alchemy-token": "alchemy-tok-88888",
        "content-type": "application/json",
      },
    };

    const matches = findSecrets(raw);
    expect(matches.some((m) => m.path === "$.deployer" && m.reason === "evm-private-key")).toBe(true);
    expect(matches.some((m) => m.path === "$.signer" && m.reason === "evm-private-key")).toBe(true);
    expect(matches.some((m) => m.path === "$.keypair" && m.reason === "solana-keypair-bytes")).toBe(true);
    expect(matches.some((m) => m.path === "$.secretKey" && m.reason === "solana-keypair-bytes")).toBe(true);
    expect(matches.some((m) => m.path === "$.headers.x-helius-api-key")).toBe(true);
    expect(matches.some((m) => m.path === "$.headers.x-alchemy-token")).toBe(true);
    // No false positives on public addresses, tx hashes, or non-secret numeric arrays
    expect(matches.some((m) => m.path === "$.publicAddress")).toBe(false);
    expect(matches.some((m) => m.path === "$.deployerAddress")).toBe(false);
    expect(matches.some((m) => m.path === "$.txHash")).toBe(false);
    expect(matches.some((m) => m.path === "$.histogram")).toBe(false);

    const scrubbed = redactPayload(raw);
    expect(scrubbed.deployer).toBe(REDACTED);
    expect(scrubbed.signer).toBe(REDACTED);
    expect(scrubbed.publicAddress).toBe(evmPublicAddr);
    expect(scrubbed.deployerAddress).toBe(evmPublicAddr);
    expect(scrubbed.txHash).toBe(evmPrivKey);
    expect(scrubbed.keypair).toBe(REDACTED);
    expect(scrubbed.secretKey).toBe(REDACTED);
    expect(scrubbed.histogram).toEqual(solanaKeypair);
    expect(scrubbed.headers["x-helius-api-key"]).toBe(REDACTED);
    expect(scrubbed.headers["x-alchemy-token"]).toBe(REDACTED);

    expect(() => assertNoSecrets(scrubbed)).not.toThrow();
    expect(() => assertNoSecrets(raw)).toThrow(SecretLeakError);

    const hdrs = redactHeaders({
      "X-Helius-Api-Key": "secret-helius",
      "X-Alchemy-Token": "secret-alchemy",
      "X-Custom": `endpoint ${alchemyUrl}`,
    });
    expect(hdrs["x-helius-api-key"]).toBe(REDACTED);
    expect(hdrs["x-alchemy-token"]).toBe(REDACTED);
    expect(hdrs["x-custom"]).toBe(`endpoint https://eth-mainnet.g.alchemy.com/v2/${REDACTED}`);
  });

  it("scrubs Web3/polyglot secrets through captureExchange and verifyEmulatorParity", async () => {
    const srv = await createEmulatorServer<{ calls: number }>({
      createInitial: () => ({ calls: 0 }),
      onRequest: (req, res, ctx) => {
        ctx.setState({ calls: ctx.getState().calls + 1 });
        if (req.pathname === "/rpc-raw") {
          sendJson(res, 200, {
            rpc: alchemyUrl,
            deployer: evmPrivKey,
            keypair: solanaKeypair,
            npmToken,
            txHash: evmPrivKey,
          });
          return;
        }
        sendJson(res, 200, {
          rpc: "https://rpc.example/v2/emulated",
          deployer: "emulated-deployer",
          keypair: Array<number>(64).fill(0),
          npmToken: "emulated-token",
          txHash: evmPrivKey,
        });
      },
    });
    runningServers.push(srv);

    const capture = await captureExchange({
      url: `${srv.origin}/rpc-raw?api-key=secretHeliusKey1234`,
      method: "POST",
      headers: {
        "x-helius-api-key": "helius-live-key",
        "x-alchemy-token": "alchemy-live-token",
      },
      body: { signer: evmPrivKey, pypi: pypiToken },
    });

    expect(() => assertNoSecrets(capture)).not.toThrow();
    expect(capture.request.headers["x-helius-api-key"]).toBe(REDACTED);
    expect(capture.request.headers["x-alchemy-token"]).toBe(REDACTED);
    expect(capture.response.body).toMatchObject({
      rpc: `https://eth-mainnet.g.alchemy.com/v2/${REDACTED}`,
      deployer: REDACTED,
      keypair: REDACTED,
      npmToken: REDACTED,
      txHash: evmPrivKey,
    });

    const parity = await verifyEmulatorParity({
      realCapture: capture,
      emulatorOrigin: srv.origin,
      path: "/rpc-emu",
      method: "POST",
    });
    expect(parity.ok).toBe(true);
  });

  it("covers gRPC while keeping HTTP, WebSocket and dynamic URL boundaries in a Swift client", () => {
    const root = makeTempDir("vs-emu-proto-swift-");
    writeFiles(root, {
      "Package.swift": "// swift-tools-version: 5.9\n",
      "emulators/server.mjs": "export const port = 50051;\n",
      "Sources/Api/Network.swift": [
        "let session = URLSession.shared",
        'let http = "http://api.stripe.com/v1/charges"',
        'let ws = "ws://realtime.deepgram.com/v1/listen"',
        'let rpc = "grpc://payments.acme.io:443"',
        'let api = "https://api.openai.com/v1/runs/{run_id}"',
        'let host = "http://{addr}/health"',
        'let local = "http://127.0.0.1:8000/health"',
        'let ipv6 = "http://[::1]:8000/health"',
      ].join("\n"),
    });
    const audit = checkTransports(root, "emulators/server.mjs", "node emulators/server.mjs");
    expect(audit.httpClients.map((c) => c.service)).toEqual(["URLSession"]);
    expect(audit.covered[0]!.references).toContainEqual(expect.objectContaining({ line: 4, value: "grpc://payments.acme.io:443" }));
  });

  function checkTransports(root: string, entrypoint: string, startCommand: string) {
    saveManifest(root, {
      version: 1,
      entries: [
        {
          service: "acme",
          kind: "grpc",
          provider: "vibestack-custom",
          baseUrlEnv: "ACME_GRPC_URL",
          files: [entrypoint],
          status: "unverified",
          contractHash: computeContractHash(root, [entrypoint]),
          startCommand,
          port: 50051,
          healthPath: "/health",
        },
      ],
    });

    const loaded = loadManifest(root);
    expect(loaded.entries[0]).toMatchObject({
      service: "acme",
      kind: "grpc",
      startCommand,
      port: 50051,
      healthPath: "/health",
    });

    const audit = auditExternalServices(root);
    expect(audit.covered.map((s) => s.service)).toContain("acme");
    expect(audit.uncovered.map((s) => s.service)).toEqual(["deepgram", "openai", "stripe"]);
    expect(audit.services.some((s) => s.service === "addr")).toBe(false);
    expect(audit.services.some((s) => s.service.includes("127"))).toBe(false);
    expect(audit.services.some((s) => s.service.includes("::1"))).toBe(false);

    return audit;
  }

  it("manages emulator process lifecycle via vibestack emulate start, ps, and stop with readiness probes", async () => {
    expect(emulatorStartTimeoutMs("website")).toBe(180_000);
    expect(emulatorStartTimeoutMs("website", 500)).toBe(500);
    for (const kind of ["http", "ws", "grpc", "llm", "voice", "image", "maps", "custom"] as const) {
      expect(emulatorStartTimeoutMs(kind)).toBe(10_000);
      expect(emulatorStartTimeoutMs(kind, 120_000)).toBe(120_000);
    }
    const net = await import("node:net");
    const freePort = await new Promise<number>((resolve, reject) => {
      const s = net.createServer();
      s.listen(0, "127.0.0.1", () => {
        const addr = s.address();
        const port = typeof addr === "object" && addr ? addr.port : 0;
        s.close((err) => (err ? reject(err) : resolve(port)));
      });
      s.on("error", reject);
    });

    const root = makeTempDir("emulate-lifecycle-");
    writeFiles(root, {
      "emulators/mock.mjs": [
        'import http from "node:http";',
        "const port = Number(process.env.PORT);",
        "const server = http.createServer((req, res) => {",
        '  if (req.url === "/health") { res.writeHead(200); res.end("ok"); return; }',
        '  res.writeHead(200, { "content-type": "application/json" });',
        '  res.end(JSON.stringify({ service: process.env.EMU_TAG ?? "default" }));',
        "});",
        'server.listen(port, "127.0.0.1");',
      ].join("\n"),
    });

    saveManifest(root, {
      version: 1,
      entries: [
        {
          service: "telemetry",
          kind: "http",
          provider: "vibestack-custom",
          baseUrlEnv: "TELEMETRY_BASE_URL",
          files: ["emulators/mock.mjs"],
          status: "unverified",
          contractHash: computeContractHash(root, ["emulators/mock.mjs"]),
          startCommand: `EMU_TAG="v1" "${process.execPath}" emulators/mock.mjs`,
          port: freePort,
          healthPath: "/health",
        },
      ],
    });

    const runCli = async (args: string[]): Promise<{ code: number; stdout: string; stderr: string }> => {
      let stdout = "";
      let stderr = "";
      const code = await runEmulateCommand(args, root, {
        stdout: (c) => { stdout += c; },
        stderr: (c) => { stderr += c; },
      });
      return { code, stdout, stderr };
    };

    for (const timeout of ["0", "-1", "1.5", "15s", "1e3", "9007199254740992"]) {
      const rejected = await runCli(["start", "telemetry", "--timeout", timeout, "--json"]);
      expect(rejected.code).toBe(2);
      expect(rejected.stdout).toContain("--timeout");
    }
    const original = loadManifest(root);
    const server = original.entries[0]!;
    const old = { ...server, service: "z-old", startCommand: 'MODE="local test" python3.13 emulators/legacy.py' };
    saveManifest(root, { version: 1, entries: [server, old] });
    const key = "emulators/manifest.json.entries[1].startCommand";
    expect(preflight(root).issues).toContainEqual(expect.objectContaining({ area: "python", path: key }));
    const batch = await runCli(["start", "--json"]);
    expect(batch.code).toBe(1);
    expect(batch.stdout).toContain(key);
    expect(batch.stdout).toContain("Migration required");
    expect(batch.stdout).not.toContain("local test");
    const alternate = "emulators/alternate.json";
    saveManifest(root, { version: 1, entries: [{ ...old, startCommand: "cargo run" }] }, alternate);
    const selected = await runCli(["start", "--manifest", alternate, "z-old", "--json"]);
    expect(selected.code).toBe(1);
    expect(selected.stdout).toContain(alternate + ".entries[0].startCommand");
    expect(selected.stdout).toContain("Rust generation");
    expect(fs.existsSync(path.join(root, ".spec-cache"))).toBe(false);
    const startRes = await runCli(["start", "telemetry", "--json"]);
    expect(startRes.code, startRes.stderr).toBe(0);
    saveManifest(root, { version: 1, entries: [{ ...server, notes: "python and cargo", startCommand: server.startCommand + ' "python" "cargo"' }] });
    expect(preflight(root).compatible).toBe(true);
    const startJson = JSON.parse(startRes.stdout) as { ok: boolean; started: Array<{ service: string; pid: number; healthy: boolean; alreadyRunning: boolean; url: string }> };
    expect(startJson.ok).toBe(true);
    expect(startJson.started).toHaveLength(1);
    expect(startJson.started[0]).toMatchObject({
      service: "telemetry",
      healthy: true,
      alreadyRunning: false,
      url: `http://127.0.0.1:${freePort}`,
    });

    const liveResp = await fetch(`http://127.0.0.1:${freePort}/ping`);
    expect(await liveResp.json()).toEqual({ service: "v1" });

    // Second start is idempotent and returns the same PID
    const startAgain = await runCli(["start", "telemetry", "--json"]);
    expect(startAgain.code).toBe(0);
    const startAgainJson = JSON.parse(startAgain.stdout) as { started: Array<{ pid: number; alreadyRunning: boolean }> };
    expect(startAgainJson.started[0]!.alreadyRunning).toBe(true);
    expect(startAgainJson.started[0]!.pid).toBe(startJson.started[0]!.pid);

    // ps reports the running healthy emulator
    const psRes = await runCli(["ps", "--json"]);
    expect(psRes.code).toBe(0);
    const psJson = JSON.parse(psRes.stdout) as { ok: boolean; total: number; running: Array<{ service: string; running: boolean; healthy: boolean }> };
    expect(psJson.ok).toBe(true);
    expect(psJson.total).toBe(1);
    expect(psJson.running[0]).toMatchObject({ service: "telemetry", running: true, healthy: true });

    // stop shuts it down and cleans PID state
    expect((await runCli(["stop", "telemetry", "--timeout", "1", "--timeout", "2"])).code).toBe(2);
    expect((await runCli(["ps", "--timeout", "1000"])).code).toBe(2);
    const stopRes = await runCli(["stop", "telemetry", "--json"]);
    expect(stopRes.code).toBe(0);
    const stopJson = JSON.parse(stopRes.stdout) as { ok: boolean; stopped: Array<{ service: string; stopped: boolean; wasRunning: boolean }> };
    expect(stopJson.ok).toBe(true);
    expect(stopJson.stopped[0]).toMatchObject({ service: "telemetry", stopped: true, wasRunning: true });

    const psAfter = await runCli(["ps", "--json"]);
    expect(psAfter.code).toBe(0);
    expect((JSON.parse(psAfter.stdout) as { total: number }).total).toBe(0);
    expect((await runCli(["start", "telemetry", "--timeout", "180000", "--json"])).code).toBe(0);
    expect((await runCli(["stop", "telemetry", "--timeout", "3000", "--json"])).code).toBe(0);
  });
});
