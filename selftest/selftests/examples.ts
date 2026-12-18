import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { parse as parseYaml } from "yaml";
import { act } from "../../packages/vibestack/src/action.ts";
import { entry, recall, store } from "../../packages/vibestack/src/cache.ts";
import { witnessAction, witnessFile } from "../../packages/vibestack/src/gen/harness.ts";
import { parseIrJson } from "../../packages/vibestack/src/gen/types.ts";
import { modules } from "../../packages/vibestack/src/parse.ts";
import { generated, readSpecs } from "../../packages/vibestack/src/pipeline.ts";
import { bin, exec } from "../../packages/vibestack/src/run.ts";
import { harnessFiles, simulate } from "../../packages/vibestack/src/simulate.ts";
import { sha, workspacePackages } from "../../packages/vibestack/src/util.ts";
import { isolatedInstalls } from "./install.ts";
import { verifyJourneys } from "./prototype-journey.ts";

const EXAMPLES = "examples";
const TASK_PREFIX = "//#selftest:examples:";

type ReferenceStory = { id: string; links: string; journeyFiles: string[]; bindings: { file: string; line: number; quint?: string }[] };

export function verifyReferenceLinks(name: string, trace: string) {
  const { stories } = JSON.parse(trace) as { stories: ReferenceStory[] };
  assert.deepEqual(stories.filter((story) => story.links !== "linked").map((story) => story.id), [], name + " needs source and a journey for every story");
  assert.ok(stories.some((story) => story.bindings.some((binding) => binding.file.startsWith("prototype/"))), name + " needs a linked prototype");
  const worker = "deploy/worker.test.ts";
  if (fs.existsSync(path.resolve(import.meta.dirname, "../..", EXAMPLES, name, worker))) {
    assert.ok(stories.some((s) => s.journeyFiles.includes(worker)), name + " must run its Worker through a linked QA journey");
  }
  for (const { id, bindings } of stories) {
    const prototype = new Set(bindings.filter((binding) => binding.file.startsWith("prototype/")).map((binding) => binding.quint));
    for (const { file, line, quint } of bindings) {
      assert.ok(quint, name + "/" + file + ":" + line + " add the modeled action for " + id);
      assert.ok(prototype.has(quint), name + "/" + file + ":" + line + " show " + quint + " in the prototype for " + id);
    }
  }
  return stories.map((story) => story.id).sort();
}

export function exampleNames(root: string): string[] {
  return fs.readdirSync(path.join(root, EXAMPLES), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export async function exampleCheckKeys(root: string, turbo: string, selected?: readonly string[]): Promise<Map<string, string>> {
  const names = selected ? [...selected] : exampleNames(root);
  if (!names.length) return new Map();
  const taskIds = names.map((name) => `${TASK_PREFIX}${name}`);
  const env: NodeJS.ProcessEnv = { ...process.env, TURBO_TELEMETRY_DISABLED: "1" };
  const planned = await exec(turbo, ["run", ...taskIds, "--dry=json", "--cache=local:w"], root, env);
  assert.equal(planned.status, 0, planned.stderr);
  const Schema = await import("effect/Schema");
  const plan = Schema.decodeUnknownSync(Schema.Struct({
    globalCacheInputs: Schema.Record(Schema.String, Schema.Unknown),
    tasks: Schema.Array(Schema.Struct({
      taskId: Schema.String,
      hashOfExternalDependencies: Schema.String,
      inputs: Schema.Record(Schema.String, Schema.String),
      command: Schema.String,
      dependencies: Schema.Array(Schema.String),
      envMode: Schema.String,
      environmentVariables: Schema.Record(Schema.String, Schema.Unknown),
      resolvedTaskDefinition: Schema.Struct({ cache: Schema.Boolean }),
    })),
  }))(JSON.parse(planned.stdout));
  const result = new Map<string, string>();
  for (const name of names) {
    const task = plan.tasks.find(({ taskId }) => taskId === `${TASK_PREFIX}${name}`);
    assert.ok(task, `${TASK_PREFIX}${name}`);
    if (task.dependencies.some((dep) => dep !== "vibestack#build" && !(name === "order" && dep === "vibestack#checked-ui")) || !task.resolvedTaskDefinition.cache) continue;
    if (fs.existsSync(path.join(root, EXAMPLES, name, "test/__traces__/bombadil"))) continue;
    const { inputs, ...settings } = task;
    const sorted = Object.entries(inputs).sort(([a], [b]) => a.localeCompare(b));
    result.set(name, sha(JSON.stringify(plan.globalCacheInputs), JSON.stringify(settings), JSON.stringify(sorted)));
  }
  return result;
}

function rootStoreDir(project: string): string | undefined {
  const manifest = path.join(project, "node_modules/.modules.yaml");
  if (!fs.existsSync(manifest)) return undefined;
  const parsed = parseYaml(fs.readFileSync(manifest, "utf8")) as { storeDir?: unknown } | null;
  return typeof parsed?.storeDir === "string" && path.isAbsolute(parsed.storeDir) ? parsed.storeDir : undefined;
}

export function verifiedTraces(dir: string, prefix = ""): string[] {
  const cli = prefix !== "";
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith(".itf.json"))
    .sort((a, b) => Number.parseInt(a.slice(prefix.length), 10) - Number.parseInt(b.slice(prefix.length), 10));
  return files.flatMap((file) => {
    const body = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const traces = file === "bundle.itf.json" ? body : [body];
    assert.ok(Array.isArray(traces));
    return traces.map((trace) => {
      const meta = trace["#meta"];
      assert.ok(Array.isArray(trace.states) && trace.states.length > 0);
      if (cli) {
        assert.equal(typeof meta.timestamp, "number");
        assert.equal(typeof meta.description, "string");
        delete meta.timestamp;
        delete meta.description;
      } else {
        assert.match(meta.engine, /^quint-ts\//);
        assert.match(meta.seed, /^\d+$/);
        assert.equal(typeof meta.stoppedEarly, "boolean");
        delete meta.engine;
        delete meta.seed;
        delete meta.stoppedEarly;
      }
      return JSON.stringify(trace);
    });
  });
}

export async function verifySimulatorParity(label: string, root: string, quint: string): Promise<{ typechecked: number; simulated: number }> {
  const apart = (files: Record<string, { text: string }>) => {
    const dir = fs.realpathSync(fs.mkdtempSync(path.join(root, "apart-")));
    for (const [file, { text }] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), text);
    }
    return dir;
  };
  const memory = { root, fresh: true, used: new Set<string>() };
  const specs = readSpecs(root);
  fs.mkdirSync(path.join(root, "gen"), { recursive: true });
  for (const spec of specs) fs.writeFileSync(path.join(root, "gen", `${spec.name}.qnt`), spec.qnt);
  const checked = await Promise.all(specs.map(async (spec) => {
    const files = modules(spec, specs);
    const args = ["typecheck", "--out", "ir.json", `${spec.name}.qnt`];
    const dir = apart(files);
    const [cli, worker] = await Promise.all([
      exec(quint, args, dir),
      act(memory, "simulator", args, { tempPrefix: "vibestack-typecheck-" }, files),
    ]);
    const irText = worker.files["ir.json"];
    assert.deepEqual([worker.status, irText === fs.readFileSync(path.join(dir, "ir.json"), "utf8")], [cli.status, true], `${label}: ${spec.name}`);
    return { spec, ir: parseIrJson(irText) };
  }));
  const models = new Map();
  const prepared = [];
  for (const { spec, ir } of checked) {
    const model = generated(root, spec, ir, models);
    prepared.push({ spec, model });
  }
  const examples: Record<string, string[]> = {
    assistant: ["sometimesPaid", "sometimesRestartedAfterPaying"],
    fullstack: ["sometimesBothTabsAgree", "sometimesARefusedEdit", "sometimesALoneUsersEditsWereAccepted"],
    dashboard: ["sometimesAnOwnerIsToldOfAnEdit", "sometimesAHeadsUpGoesOut", "sometimesADueDayReminderGoesOut"],
  };
  const pending = new Set(examples[label]);
  const counts = await Promise.all(prepared.map(async ({ spec, model }) => {
    if (!model.harness.includes("val inv")) return { typechecked: 1, simulated: 0 };
    const compare = async (run: Awaited<ReturnType<typeof simulate>>, files: ReturnType<typeof harnessFiles>, main: string, name: string, traces: number) => {
      const reference = apart(files);
      const said = await exec(quint, ["run", main, ...run.again.split(` gen/${main} `)[1].split(" "), "--out-itf", "cli-{seq}.itf.json"], reference);
      assert.equal(said.status, run.broken ? 1 : 0, `${label}: ${spec.name}: ${said.stderr}`);
      const written = verifiedTraces(path.join(root, `gen/traces/${model.name}.${name}`));
      assert.equal(written.length, run.broken ? 1 : traces, `${label}: ${spec.name}`);
      assert.deepEqual(written, verifiedTraces(reference, "cli-"), `${label}: ${spec.name}: ${run.again}`);
    };
    const harness = { memory, model, files: harnessFiles(spec, specs, model) };
    const run = await simulate(harness, "inv", 5, 50);
    await compare(run, harness.files, `${model.name}.run.qnt`, "inv.step", 5);
    if (model.witness) {
      const guided = { memory, model, files: harnessFiles(spec, specs, model, model.witness), main: witnessFile(model.name) };
      for (const [goal, route] of model.witness.paths) {
        if (!pending.delete(goal)) continue;
        const step = witnessAction(goal);
        const invariant = `never_${goal}`;
        const safe = await simulate(guided, "inv", 1, 1, step, false, route.length);
        const reached = await simulate(guided, invariant, 1, 1, step, false, route.length);
        assert.deepEqual(reached.traces, safe.traces, goal);
        assert.deepEqual(reached.traces[0].slice(1).map((s) => s.event?.type), route, goal);
        await compare(reached, guided.files, guided.main, `${invariant}.${step}`, 1);
        const short = await simulate(guided, invariant, 1, 1, step, false, route.length - 1);
        assert.deepEqual([safe.broken, reached.broken, short.broken], [false, true, false], goal);
        assert.deepEqual(short.traces[0], reached.traces[0].slice(0, -1), goal);
      }
    }
    return { typechecked: 1, simulated: 1 };
  }));
  assert.deepEqual([...pending], [], `${label} needs a runnable path for each example`);
  return {
    typechecked: counts.reduce((sum, item) => sum + item.typechecked, 0),
    simulated: counts.reduce((sum, item) => sum + item.simulated, 0),
  };
}

async function verifyExampleSimulatorParity(project: string, name: string, onCleanup: (fn: () => void) => void): Promise<void> {
  const specSource = path.join(project, EXAMPLES, name, "spec");
  if (!fs.existsSync(specSource)) return;
  const quint = path.join(project, "node_modules/.bin", process.platform === "win32" ? "quint.cmd" : "quint");
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `spec-example-parity-${name}-`)));
  onCleanup(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(specSource, path.join(root, "spec"), { recursive: true, mode: fs.constants.COPYFILE_FICLONE });
  const { typechecked, simulated } = await verifySimulatorParity(name, root, quint);
  assert.ok(typechecked >= 1 && simulated >= 1, `${name}: ${JSON.stringify({ typechecked, simulated })}`);
}

if (import.meta.main) describe("the standalone examples", { concurrency: Math.min(4, os.availableParallelism()) }, () => {
  isolatedInstalls();
  const project = path.resolve(import.meta.dirname, "../..");
  const turbo = () => bin("turbo", project);
  const storeDir = rootStoreDir(project);
  const completed: { name: string; key: string; memory: { root: string; fresh: boolean; used: Set<string> }; receipt: Awaited<ReturnType<typeof entry>> }[] = [];
  after(async () => {
    if (!completed.length) return;
    const current = await exampleCheckKeys(project, turbo(), completed.map((item) => item.name));
    for (const item of completed) if (current.get(item.name) === item.key) store(item.memory, item.receipt, true);
  });
  for (const name of exampleNames(project)) {
    test(`the ${name} example installs from its own lock file and passes its check with --frozen against its committed spec/lock.json, its page explored where it has one`, async (context) => {
      const example = path.join(project, EXAMPLES, name);
      const memory = { root: example, fresh: false, used: new Set<string>() };
      const key = (await exampleCheckKeys(project, turbo(), [name])).get(name);
      const receipt = key ? await entry(example, "tests", "standalone example check", { inputs: key }) : undefined;
      if (receipt && recall(memory, receipt) === true) {
        context.diagnostic("Reused a complete standalone install and check for these inputs");
        return;
      }
      assert.ok(fs.existsSync(path.join(example, "package.json")), name + " needs a package manifest");
      const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
      const runVibestack = (args: string[]) => exec(pnpm, ["exec", "vibestack", ...args], example);
      const hasOwnWorkspace = fs.existsSync(path.join(example, "pnpm-workspace.yaml"));
      const installArgs = [
        "install",
        "--frozen-lockfile",
        "--prefer-offline",
        ...(hasOwnWorkspace ? [] : ["--ignore-workspace"]),
        ...(storeDir ? ["--store-dir", storeDir] : []),
      ];
      const installed = await exec(pnpm, installArgs, example);
      assert.equal(installed.status, 0, installed.stdout + installed.stderr);
      const checked = await exec(pnpm, ["check", "--frozen"], example);
      assert.equal(checked.status, 0, `${checked.stdout}${checked.stderr}`.trim().split("\n").slice(-80).join("\n"));
      const postChecks: Promise<void>[] = [];
      if (fs.existsSync(path.join(example, "emulators/manifest.json"))) {
        postChecks.push(
          runVibestack(["emulate", "status", "--json"]).then((emuStatus) => {
            assert.equal(emuStatus.status, 0, `${emuStatus.stdout}${emuStatus.stderr}`);
            const parsed = JSON.parse(emuStatus.stdout) as { ok?: boolean; summary?: { stale?: number } };
            assert.equal(parsed.ok, true, `${name} emulate status: ${emuStatus.stdout}`);
            assert.equal(parsed.summary?.stale, 0, `${name} has stale emulators: ${emuStatus.stdout}`);
          }),
          runVibestack(["emulate", "audit", "--json"]).then((emuAudit) => {
            assert.equal(emuAudit.status, 0, `${emuAudit.stdout}${emuAudit.stderr}`);
            assert.equal((JSON.parse(emuAudit.stdout) as { ok?: boolean }).ok, true, `${name} emulate audit: ${emuAudit.stdout}`);
          }),
        );
      }
      postChecks.push((async () => {
        const trace = await runVibestack(["qa", "trace", "--json"]);
        assert.equal(trace.status, 0, trace.stdout + trace.stderr);
        const implemented = verifyReferenceLinks(name, trace.stdout);
        const qa = await runVibestack(["qa", "run", "--json"]);
        assert.equal(qa.status, 0, qa.stdout + qa.stderr);
        const checked = JSON.parse(qa.stdout) as { ok: boolean; plan: { stories: { id: string; status: string; fingerprint: string }[] }; recorded: { storyId: string; status: string }[] };
        assert.ok(checked.ok, name + " qa run: " + qa.stdout);
        const passed = new Set(checked.recorded.filter((r) => r.status === "pass").map((r) => r.storyId));
        for (const entry of checked.plan.stories) if (entry.status === "cached") passed.add(entry.id);
        assert.deepEqual([...passed].sort(), implemented);
        const after = await runVibestack(["qa", "trace", "--json"]);
        assert.equal(after.status, 0, after.stdout + after.stderr);
        const current = JSON.parse(after.stdout) as { summary: { passing: number }; stories: { id: string; qa: { status: string; fingerprint: string } }[] };
        assert.deepEqual(current.stories.filter((s) => s.qa.status === "cached").map((s) => s.id).sort(), implemented, name);
        assert.equal(current.summary.passing, implemented.length, name);
        const planned = new Map(checked.plan.stories.map(({ id, fingerprint }) => [id, fingerprint]));
        for (const { id, qa } of current.stories) {
          assert.equal(qa.fingerprint, planned.get(id), name + " rerun QA after refreshing the inputs for " + id);
        }
        await verifyJourneys(name, example);
        if (name === "order") {
          const { checkedJourney } = await import("./checked-form.ts");
          const { commits } = await checkedJourney(project);
          context.diagnostic("Checked form commits " + JSON.stringify(commits));
        }
      })());
      if (name === "everything-dev") {
        const ui = fs.realpathSync(path.join(example, "apps/app/ui"));
        assert.ok(workspacePackages(path.join(example, "apps/app/api")).some(({ directory }) => directory === ui),
          "the counter API test receipt must include the UI its browser journey builds");
        postChecks.push(
          exec(pnpm, ["run", "typecheck"], example).then((tc) => {
            assert.equal(tc.status, 0, `${name} typecheck:\n${tc.stdout}${tc.stderr}`);
          }),
          exec(pnpm, ["run", "lint"], example).then((lint) => {
            assert.equal(lint.status, 0, `${name} lint:\n${lint.stdout}${lint.stderr}`);
          }),
        );
      }
      await Promise.all(postChecks);
      if (receipt && key) completed.push({ name, key, memory, receipt });
    });
    if (name !== "order") {
      test(`the ${name} example simulator workers write the IR quint typecheck writes and the traces quint run writes byte for byte apart from execution metadata`, async (context) => {
        await verifyExampleSimulatorParity(project, name, (fn) => context.after(fn));
      });
    }
  }
});
