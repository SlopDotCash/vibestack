import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createEmulatorServer, discoverWebsiteProviders, sendJson } from "../../packages/vibestack/src/emulate/index.ts";
import { exec } from "../../packages/vibestack/src/run.ts";

const project = path.resolve(import.meta.dirname, "../..");
const sourceCli = path.join(project, "packages/vibestack/src/spec.ts");

const cite = (specPath: string, title: string): string => `${specPath}, "${title}"`;

function runCli(root: string, ...args: string[]) {
  return exec(process.execPath, [sourceCli, ...args], root);
}

function writeFiles(root: string, files: Record<string, string>) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

function startResponsesFixture(response: { id: string; output_text: string }) {
  return createEmulatorServer({
    createInitial: () => ({ calls: 0 }),
    onRequest: (req, res, ctx) => {
      if (req.method === "GET" && req.pathname === "/api/emulators") {
        sendJson(res, 200, {
          version: 1,
          services: [{ service: "assistant", kind: "llm", port: 4371, baseUrlEnv: "ASSISTANT_ORIGIN", healthPath: "/health" }],
          baseUrlAliases: { assistant: ["ASSISTANT_URL", "HF_ENDPOINT"] },
          baseUrlPaths: { assistant: { CHAT_API_URL: "/v1", MODEL_DATA_URL: "/models/demo@latest/index.json" } },
        });
        return;
      }
      if (req.method === "GET" && req.pathname === "/api/catalog") {
        const run = req.headers["x-vibestack-namespace"];
        const readOnly = run === "qa-1";
        sendJson(res, 200, {
          version: 1,
          sites: [{
            id: "assistant", title: "Assistant", path: "/assistant/", apiPath: "/api/assistant",
            actions: readOnly ? ["read"] : ["ask"], readOnly,
            search: { label: "Search replies", field: run === "invalid-field" ? "" : "query" },
          }],
        });
        return;
      }
      if (req.method === "GET" && req.pathname === "/api/providers") {
        const run = req.headers["x-vibestack-namespace"];
        sendJson(res, 200, {
          version: 1,
          routes: [{
            id: "assistant", base: "/v1/responses", methods: run === "qa-1" ? ["GET /{id}"] : ["GET /{id}", "POST"],
            example: run === "invalid-example" ? "/v1/responses/42/extra" : "/v1/responses/42",
            source: "https://example.invalid/responses", scope: "Synthetic replies",
          }],
        });
        return;
      }
      if (req.method === "GET" && req.pathname === "/v1/responses/42") {
        sendJson(res, 200, { ...response, run: req.query.run });
        return;
      }
      if (req.method === "POST" && req.pathname === "/v1/responses") {
        ctx.getState().calls += 1;
        sendJson(res, 200, {
          ...response,
          usage: { total_tokens: 12 },
        });
        return;
      }
      if (req.method === "GET" && req.pathname === "/api/tasks") {
        const run = req.query.run;
        sendJson(res, 200, {
          version: 1, run: req.headers["x-vibestack-namespace"],
          tasks: [{
            id: "assistant", title: "Assistant", startPath: "/assistant/?run=" + run,
            instruction: "Read the reply.", requiresConfirmation: false, completed: run === "invalid-task" ? "false" : false,
          }],
        });
        return;
      }
      sendJson(res, 404, { error: "not found" });
    },
  });
}

export async function verifyEmulateAndQaCli() {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-emulate-qa-selftest-")));
  let liveStub: Awaited<ReturnType<typeof startResponsesFixture>> | undefined;
  let localEmulator: Awaited<ReturnType<typeof startResponsesFixture>> | undefined;

  try {
    [liveStub, localEmulator] = await Promise.all([
      startResponsesFixture({ id: "resp_live_001", output_text: "hello from live api" }),
      startResponsesFixture({ id: "resp_emu_001", output_text: "hello from emulator" }),
    ]);
    writeFiles(root, {
      "package.json": JSON.stringify({ name: "emulate-qa-fixture", private: true, type: "module" }, null, 2) + "\n",
      "spec/index.md": [
        "# Assistant",
        "",
        "## Story: Ask the assistant",
        "",
        "> As a user, I send a prompt and receive a reply.",
        "",
        "### Reply recorded",
        "",
        "```quint",
        "pure val initial: int = 0",
        "pure def ask(n: int): int = n + 1",
        "```",
        "",
      ].join("\n"),
      "src/openai.ts": [
        `// ${cite("spec/index.md", "Story: Ask the assistant")}`,
        'export const endpoint = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1/responses";',
        "export const apiKey = process.env.OPENAI_API_KEY;",
        "export async function ask(input: string, url = endpoint) {",
        '  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });',
        "  if (!response.ok) throw new Error(response.statusText);",
        "  return (await response.json()).output_text;",
        "}",
        "",
      ].join("\n"),
      "test/assistant.test.ts": [
        'import { expect, it } from "vitest";',
        'import { ask } from "../src/openai.ts";',
        'it("receives the reply to a prompt", async () => {',
        `  // ${cite("spec/index.md", "Story: Ask the assistant")}`,
        `  expect(await ask("hi", "${localEmulator.origin}/v1/responses")).toBe("hello from emulator");`,
        "});",
        "",
      ].join("\n"),
      "emulators/openai.ts": "export const version = 1;\n",
    });

    const uncoveredAudit = await runCli(root, "emulate", "audit", "--json");
    assert.equal(uncoveredAudit.status, 1, uncoveredAudit.stdout + uncoveredAudit.stderr);
    const uncoveredJson = JSON.parse(uncoveredAudit.stdout) as { ok: boolean; uncovered: { service: string }[] };
    assert.equal(uncoveredJson.ok, false);
    assert.ok(uncoveredJson.uncovered.some((item) => item.service === "openai"));

    writeFiles(root, {
      "emulators/manifest.json": JSON.stringify({
        version: 1,
        entries: [
          {
            service: "openai",
            kind: "llm",
            provider: "vibestack-custom",
            baseUrlEnv: "OPENAI_BASE_URL",
            files: ["emulators/openai.ts"],
            status: "unverified",
            contractHash: "",
          },
        ],
      }, null, 2) + "\n",
    });

    for (const args of [
      ["start", "openai", "--timeout", "5s"],
      ["stop", "openai", "--timeout", "1", "--timeout", "2"],
      ["twins", "--timeout", "3000"],
    ]) {
      const refused = await runCli(root, "emulate", ...args, "--json");
      assert.equal(refused.status, 2, refused.stdout + refused.stderr);
      assert.match(refused.stdout, /--timeout/);
    }
    const stopped = await runCli(root, "emulate", "stop", "openai", "--timeout", "3000", "--json");
    assert.equal(stopped.status, 0, stopped.stdout + stopped.stderr);
    assert.equal(JSON.parse(stopped.stdout).stopped[0].wasRunning, false);
    const options = { baseUrl: localEmulator.origin, site: "assistant" };
    const twins = await runCli(root, "emulate", "twins", options.site, "--url", options.baseUrl, "--run", "qa-1", "--json");
    assert.equal(twins.status, 0, twins.stdout + twins.stderr);
    const discovery = JSON.parse(twins.stdout) as {
      sites: { url: string; actionsUrl: string; readOnly?: boolean; actions: string[]; search?: unknown }[];
    };
    assert.equal(discovery.sites[0]?.readOnly, true);
    assert.deepEqual(discovery.sites[0]?.search, { label: "Search replies", field: "query" });
    assert.deepEqual(discovery.sites[0]?.actions, ["read"]);
    assert.equal(discovery.sites[0]?.url, `${localEmulator.origin}/assistant/?run=qa-1`);
    assert.equal(discovery.sites[0]?.actionsUrl, `${localEmulator.origin}/api/assistant/actions?run=qa-1`);
    const tasks = (run: string) => runCli(root, "emulate", "twins", "--tasks", "--url", options.baseUrl, "--run", run, "--json");
    const practice = await tasks("qa-1");
    assert.equal(practice.status, 0, practice.stdout + practice.stderr);
    assert.deepEqual(JSON.parse(practice.stdout).tasks, [{
      id: "assistant", title: "Assistant", url: discovery.sites[0]?.url, readOnly: true,
      instruction: "Read the reply.", requiresConfirmation: false, completed: false,
    }]);
    const rejected = await tasks("invalid-task");
    assert.equal(rejected.status, 1, rejected.stdout + rejected.stderr);
    assert.match(rejected.stdout, /completion status/);
    const invalid = await runCli(root, "emulate", "twins", "--url", localEmulator.origin, "--run", "invalid-field", "--json");
    assert.equal(invalid.status, 1, invalid.stdout + invalid.stderr);
    assert.match(invalid.stdout, /search requires a field name/);
    const refused = await runCli(root, "emulate", "twins", "--url", "https://outside.invalid", "--json");
    assert.equal(refused.status, 1, refused.stdout + refused.stderr);
    assert.match(refused.stdout, /loopback/);
    const badRun = await runCli(root, "emulate", "twins", "--url", localEmulator.origin, "--run", "a&run=b", "--json");
    assert.equal(badRun.status, 1, badRun.stdout + badRun.stderr);
    assert.match(badRun.stdout, /Twin run/);

    const { routes } = await discoverWebsiteProviders({ ...options, run: "qa-1" });
    assert.deepEqual(routes[0]?.methods, ["GET /{id}"]);
    assert.equal(routes[0]?.readOnly, true);
    const example = routes[0]?.exampleUrl;
    assert.equal(example, localEmulator.origin + "/v1/responses/42?run=qa-1");
    assert.equal((await (await fetch(example)).json() as { run: string }).run, "qa-1");
    await assert.rejects(discoverWebsiteProviders({ ...options, run: "invalid-example" }), /declared GET/);
    const directory = ["emulate", "twins", "assistant", "--tasks", "--providers", "--url", localEmulator.origin, "--json", "--run"];
    const lookup = await runCli(root, ...directory, "qa-1");
    assert.equal(lookup.status, 0, lookup.stdout + lookup.stderr);
    assert.deepEqual(JSON.parse(lookup.stdout), { ...JSON.parse(practice.stdout), routes });
    for (const run of ["invalid-task", "invalid-example"]) {
      const error = await runCli(root, ...directory, run);
      assert.equal(error.status, 1, error.stdout + error.stderr);
      assert.match(error.stdout, run === "invalid-task" ? /completion status/ : /declared GET/);
      assert.equal("routes" in JSON.parse(error.stdout), false);
    }
    const duplicateRun = await runCli(root, ...directory, "qa-1", "--run", "different");
    assert.equal(duplicateRun.status, 2, duplicateRun.stdout + duplicateRun.stderr);
    assert.match(duplicateRun.stdout, /repeated twins option/);

    const bind = ["emulate", "bindings", "assistant", "--url", localEmulator.origin, "--json"];
    const bindings = await runCli(root, ...bind, "--emulator-url", liveStub.origin);
    assert.equal(bindings.status, 0, bindings.stdout + bindings.stderr);
    assert.deepEqual(JSON.parse(bindings.stdout), {
      ok: true, service: "assistant", origin: liveStub.origin, healthUrl: liveStub.origin + "/health",
      environment: {
        ASSISTANT_ORIGIN: liveStub.origin, ASSISTANT_URL: liveStub.origin, CHAT_API_URL: liveStub.origin + "/v1",
        HF_ENDPOINT: liveStub.origin, MODEL_DATA_URL: liveStub.origin + "/models/demo@latest/index.json",
      },
    });
    const remote = await runCli(root, ...bind, "--emulator-url", "https://outside.invalid");
    assert.equal(remote.status, 1, remote.stdout + remote.stderr);
    assert.match(remote.stdout, /loopback/);
    const ambiguous = await runCli(root, ...bind, "--url", liveStub.origin);
    assert.equal(ambiguous.status, 2, ambiguous.stdout + ambiguous.stderr);
    assert.match(ambiguous.stdout, /repeated bindings option/);

    const coveredAudit = await runCli(root, "emulate", "audit", "--json");
    assert.equal(coveredAudit.status, 0, coveredAudit.stdout + coveredAudit.stderr);
    assert.equal((JSON.parse(coveredAudit.stdout) as { ok: boolean }).ok, true);

    const warnStatus = await runCli(root, "emulate", "status", "--json");
    assert.equal(warnStatus.status, 0, warnStatus.stdout + warnStatus.stderr);
    assert.equal((JSON.parse(warnStatus.stdout) as { summary: { unverified: number } }).summary.unverified, 1);

    const strictBefore = await runCli(root, "emulate", "status", "--strict-verified", "--json");
    assert.equal(strictBefore.status, 1, strictBefore.stdout + strictBefore.stderr);

    const captureRes = await runCli(
      root,
      "emulate",
      "capture",
      "--service",
      "openai",
      "--url",
      `${liveStub.origin}/v1/responses`,
      "--method",
      "POST",
      "--header",
      "Authorization: Bearer sk-live-secret-token-1234567890",
      "--body",
      '{"input":"hi"}',
      "--out",
      "emulators/captures/openai/post-v1-responses.json",
      "--json",
    );
    assert.equal(captureRes.status, 0, captureRes.stdout + captureRes.stderr);
    const captureText = fs.readFileSync(path.join(root, "emulators/captures/openai/post-v1-responses.json"), "utf8");
    assert.ok(!captureText.includes("sk-live-secret-token-1234567890"), "captured fixture must redact secrets");

    const verifyRes = await runCli(
      root,
      "emulate",
      "verify",
      "--service",
      "openai",
      "--capture",
      "emulators/captures/openai/post-v1-responses.json",
      "--emulator-url",
      localEmulator.origin,
      "--path",
      "/v1/responses",
      "--method",
      "POST",
      "--body",
      '{"input":"hi"}',
      "--json",
    );
    assert.equal(verifyRes.status, 0, verifyRes.stdout + verifyRes.stderr);
    assert.equal((JSON.parse(verifyRes.stdout) as { ok: boolean }).ok, true);

    const strictAfter = await runCli(root, "emulate", "status", "--strict-verified", "--json");
    assert.equal(strictAfter.status, 0, strictAfter.stdout + strictAfter.stderr);
    assert.equal((JSON.parse(strictAfter.stdout) as { summary: { verified: number } }).summary.verified, 1);

    fs.appendFileSync(path.join(root, "emulators/openai.ts"), "export const changed = true;\n");
    const staleAfter = await runCli(root, "emulate", "status", "--strict-verified", "--json");
    assert.equal(staleAfter.status, 1, staleAfter.stdout + staleAfter.stderr);
    assert.equal((JSON.parse(staleAfter.stdout) as { summary: { stale: number } }).summary.stale, 1);

    const qaPlan = await runCli(root, "qa", "plan", "--all", "--json");
    assert.equal(qaPlan.status, 0, qaPlan.stdout + qaPlan.stderr);
    const planJson = JSON.parse(qaPlan.stdout) as { ok: boolean; summary: { total: number; new: number }; stories: { id: string; status: string; journeyFiles: string[] }[] };
    assert.equal(planJson.ok, true);
    assert.equal(planJson.summary.total, 1);
    assert.equal(planJson.stories[0]?.id, cite("spec/index.md", "Story: Ask the assistant"));
    assert.equal(planJson.stories[0]?.status, "new");
    assert.deepEqual(planJson.stories[0]?.journeyFiles, ["test/assistant.test.ts"]);

    const qaRecord = await runCli(root, "qa", "record", "--story", "Ask the assistant", "--status", "pass", "--note", "verified in selftest", "--json");
    assert.equal(qaRecord.status, 0, qaRecord.stdout + qaRecord.stderr);
    assert.equal((JSON.parse(qaRecord.stdout) as { receipt: { manual: boolean } }).receipt.manual, true);

    const before = localEmulator.getState().calls;
    const qaRun = await runCli(root, "qa", "run", "--all", "--json");
    assert.equal(qaRun.status, 0, qaRun.stdout + qaRun.stderr);
    const ran = JSON.parse(qaRun.stdout) as { ranTestFiles: string[]; recorded: { storyId: string; status: string }[] };
    assert.deepEqual(ran.ranTestFiles, ["test/assistant.test.ts"]);
    assert.deepEqual(ran.recorded.map((r) => [r.storyId, r.status]), [[planJson.stories[0]?.id, "pass"]]);
    assert.equal(localEmulator.getState().calls, before + 1);

    const qaCached = await runCli(root, "qa", "status", "--json");
    assert.equal(qaCached.status, 0, qaCached.stdout + qaCached.stderr);
    assert.equal((JSON.parse(qaCached.stdout) as { summary: { cached: number } }).summary.cached, 1);

    const forced = await runCli(root, "qa", "run", "--all", "--no-cache", "--summary");
    assert.equal(forced.status, 0, forced.stdout + forced.stderr);
    assert.match(forced.stdout, /1\/1 stories passed \(1 test files, 0 cached skipped\)/);
    assert.equal(localEmulator.getState().calls, before + 2);

    fs.appendFileSync(path.join(root, "src/openai.ts"), "export const touched = true;\n");
    const qaStale = await runCli(root, "qa", "status", "--json");
    assert.equal(qaStale.status, 0, qaStale.stdout + qaStale.stderr);
    assert.equal((JSON.parse(qaStale.stdout) as { summary: { stale: number } }).summary.stale, 1);

    const qaClean = await runCli(root, "qa", "clean", "--json");
    assert.equal(qaClean.status, 0, qaClean.stdout + qaClean.stderr);
    assert.equal((JSON.parse(qaClean.stdout) as { removed: boolean }).removed, true);
  } finally {
    await Promise.allSettled([liveStub?.stop(), localEmulator?.stop()]);
    fs.rmSync(root, { recursive: true, force: true });
  }
}
