import assert from "node:assert/strict";
import { hash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, test, type TestContext } from "node:test";
import { isSeq, parseDocument } from "yaml";
import { fallback, fallbackCommands, linuxSteps, required, splitJobs } from "./verification.ts";
import { verifyReceipts } from "./receipts.ts";
import { toolScripts } from "../../packages/vibestack/src/cache.ts";
import { bin, exec } from "../../packages/vibestack/src/run.ts";
import type { StopReason, StopWhy } from "../../packages/vibestack/src/remote/job.ts";
import { scanSpec } from "../../packages/vibestack/src/scan.ts";
import { filesUnder, tsApi } from "../../packages/vibestack/src/util.ts";
import { exampleCheckKeys, exampleNames, verifyReferenceLinks } from "./examples.ts";
import { PACKED, toolShards } from "./tools.ts";

const project = path.resolve(import.meta.dirname, "../..");
const read = (file: string, from = project): string => fs.readFileSync(path.join(from, file), "utf8");
const toolSource = "selftest/selftest.ts";
const docsSource = "selftest/selftests/docs.ts";
const examplesSource = "selftest/selftests/examples.ts";
const toolMetadata = "selftest/selftests/tools.ts";
const EXAMPLES = "examples";

async function testRepository(t: TestContext) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-ci-")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = async (...args: string[]) => {
    const result = await exec("git", ["-c", "user.name=CI", "-c", "user.email=ci@example.test", ...args], root);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  await git("init", "-q", "-b", "main");
  return { root, git };
}

async function runPool<T>(limit: number, jobs: readonly (() => Promise<T>)[]): Promise<T[]> {
  const results = new Array<T>(jobs.length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const index = next++;
      results[index] = await jobs[index]();
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker));
  return results;
}

describe("the documents name what exists", { concurrency: 4 }, () => {
  const DOCS = ["AGENTS.md", "SPEC.md", "README.md", "CONTRIBUTING.md", ...filesUnder(project, ".agents/skills").filter((file) => file.endsWith(".md"))];
  type Manifest = Partial<Record<"dependencies" | "devDependencies" | "scripts" | "exports", Record<string, string>>> & {
    pnpm?: { overrides?: Record<string, string> };
  };
  const manifest = (dir: string): Manifest => JSON.parse(read(path.join(dir, "package.json")));
  const within = (dir: string) => fs.existsSync(path.join(project, dir)) ? fs.readdirSync(path.join(project, dir), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `${dir}/${e.name}`) : [];

  const trackedEntries = async () => {
    const listed = await exec("git", ["ls-files", "--stage", "-z"], project);
    assert.equal(listed.status, 0, listed.stderr);
    return listed.stdout.split("\0").filter(Boolean).map((entry) => {
      const tab = entry.indexOf("\t");
      const [mode, object] = entry.slice(0, tab).split(" ");
      return { mode, object, file: entry.slice(tab + 1) };
    });
  };

  test("verification receipts only count successful required jobs and intact, correctly attributed evidence", verifyReceipts);

  test("a release retry builds the existing tag on main and refuses missing, unrelated or mismatched releases", async (t) => {
    const workflow = parseDocument(read(".github/workflows/release.yml")).toJS();
    const target = workflow.jobs.verification.steps.find((step: { id?: string }) => step.id === "target");
    assert.ok(target?.run && !target.if && !target["continue-on-error"]);
    assert.ok(Object.hasOwn(workflow.on, "workflow_dispatch"));
    assert.deepEqual(workflow.on.push.tags, ["v*"]);
    assert.equal(workflow.jobs.verification.if, "github.event_name == 'push' || github.ref == 'refs/heads/main'");
    if (process.platform === "win32") return;
    const { root, git } = await testRepository(t);
    for (const pkg of ["vibestack", "studio", "create-vibestack"]) {
      const dir = path.join(root, "packages", pkg);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ version: pkg === "studio" ? "1.0.0" : "2.0.0" }));
    }
    await git("add", "packages");
    await git("commit", "-qm", "mismatched versions");
    const mismatch = await git("rev-parse", "HEAD");
    fs.writeFileSync(path.join(root, "packages/studio/package.json"), '{"version":"2.0.0"}');
    await git("commit", "-qam", "release");
    const release = await git("rev-parse", "HEAD");
    await git("commit", "--allow-empty", "-qm", "workflow change");
    const main = await git("rev-parse", "HEAD");
    const run = async (sha: string, ref = "refs/heads/main", event = "workflow_dispatch") => {
      const output = path.join(root, "output");
      fs.writeFileSync(output, "");
      const result = await exec("bash", ["-c", target.run], root, {
        ...process.env, GITHUB_OUTPUT: output, GITHUB_EVENT_NAME: event, GITHUB_SHA: sha, GITHUB_REF: ref, GITHUB_REF_NAME: ref.split("/").at(-1)!,
      });
      return result.status === 0 ? read("output", root) : "refused";
    };
    assert.equal(await run(main), "refused");
    await git("tag", "-a", "v2.0.0", "-m", "release", release);
    const expected = "tag=v2.0.0\ncommit=" + release + "\n";
    assert.equal(await run(main), expected);
    assert.equal(await run(release, "refs/tags/v2.0.0", "push"), expected);
    assert.equal(await run(mismatch, "refs/tags/v2.0.0", "push"), "refused");
    assert.equal(await run(mismatch), "refused");
    assert.equal(await run(main, "refs/heads/other"), "refused");
  });

  test("the test inventory includes every tracked package suite and is checked after building", async () => {
    const inventory: Record<string, Record<string, { count: number }>> = JSON.parse(read("selftest/selftests/inventory.json"));
    const files = (await trackedEntries()).map((entry) => entry.file).filter((file) => /^packages\/.*\.test\.(?:tsx?|vibe)$/.test(file)).sort();
    const registered = Object.values(inventory).flatMap((suite) => Object.keys(suite));
    assert.deepEqual([...new Set(registered.filter((file) => !file.includes("/.cache/")))].sort(), files);
    for (const suite of Object.values(inventory)) {
      assert.ok(Object.keys(suite).length);
      for (const item of Object.values(suite)) assert.ok(item.count > 0);
    }
    for (const workflow of ["ci", "release"]) assert.ok(read(".github/workflows/" + workflow + ".yml").includes("run: node selftest/selftests/inventory.ts"));
  });

  test("incremental package builds repair missing and changed outputs while preserving intact emits", async (t) => {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-build-")));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    fs.symlinkSync(path.join(project, "node_modules"), path.join(root, "node_modules"), "junction");
    fs.mkdirSync(path.join(root, "src"));
    fs.writeFileSync(path.join(root, "tsconfig.build.json"), JSON.stringify({
      compilerOptions: { rootDir: "src", target: "es2023", module: "nodenext", declaration: true, types: [], skipLibCheck: true },
      include: ["src/main.ts", "src/old.ts"],
    }));
    const main = path.join(root, "src/main.ts");
    fs.writeFileSync(main, 'export { extra } from "./extra.js"; export const ok = 42;');
    fs.writeFileSync(path.join(root, "src/extra.ts"), "export const extra = 3;");
    fs.writeFileSync(path.join(root, "src/old.ts"), "export const old = 1;");
    for (const file of ["scripts/compile.mjs", "src/remote/lock.ts"]) {
      fs.cpSync(path.join(project, "packages/vibestack", file), path.join(root, "tool", file));
    }
    const compile = async () => {
      const result = await exec(process.execPath, ["--input-type=module", "-e", 'import fs from "node:fs"; import { compile } from "./tool/scripts/compile.mjs"; await compile(process.cwd(), (stage) => { fs.statSync(".cache/build.lock/owner"); fs.statSync(stage + "/main.js"); });'], root);
      assert.equal(result.status, 0, result.stdout + result.stderr);
    };
    await Promise.all([compile(), compile()]);
    assert.ok(!fs.existsSync(path.join(root, ".cache/build.lock")));
    const stage = path.join(root, ".cache/dist-stage");
    const emit = path.join(stage, "main.js");
    const original = read("main.js", stage);
    const declaration = read("main.d.ts", stage);
    assert.ok(declaration.includes("42"));
    fs.utimesSync(emit, 10, 10);
    await compile();
    assert.equal(fs.statSync(emit).mtimeMs, 10_000);
    fs.unlinkSync(emit);
    const info = path.join(root, ".cache/build.tsbuildinfo");
    const partial = [fs.readFileSync(path.join(root, "tsconfig.build.json")), fs.readFileSync(info)];
    for (const file of fs.readdirSync(stage).sort()) {
      const content = fs.readFileSync(path.join(stage, file));
      partial.push(Buffer.from(JSON.stringify([file, content.length])), content);
    }
    fs.writeFileSync(info + ".sha256", hash("sha256", Buffer.concat(partial)));
    await compile();
    assert.equal(read("main.js", stage), original);
    fs.writeFileSync(path.join(stage, "main.d.ts"), declaration.replace("42", "43"));
    await compile();
    assert.equal(read("main.d.ts", stage), declaration);
    fs.writeFileSync(main, "export const ok = 42;");
    await compile();
    assert.deepEqual(fs.readdirSync(stage).sort(), ["main.d.ts", "main.js", "old.d.ts", "old.js"]);
    fs.unlinkSync(path.join(root, "src/old.ts"));
    await compile();
    assert.deepEqual(fs.readdirSync(stage).sort(), ["main.d.ts", "main.js"]);
  });

  test("every template story has a source and journey and its modeled interface actions appear in the prototype", async () => {
    const trace = await exec(process.execPath, ["packages/vibestack/src/spec.ts", "qa", "trace", "template", "--json"], project);
    assert.equal(trace.status, 0, trace.stdout + trace.stderr);
    verifyReferenceLinks("template", trace.stdout);
  });

  test("every repository path, pnpm script and link in the documents and skills leads somewhere", () => {
    const workspace = ["packages", "template/packages", "template/apps"].flatMap(within).filter((dir) => fs.existsSync(path.join(project, dir, "package.json")));
    const nodeExamples = within(EXAMPLES).filter((dir) => fs.existsSync(path.join(project, dir, "package.json")));
    // What pnpm itself provides, and what a document proposes rather than names.
    const scripts = new Set(["install", "exec", "add", "pack", "create", "dlx", "publish", "vibestack", ...["", "template", ...workspace, ...nodeExamples].flatMap((dir) => Object.keys(manifest(dir).scripts ?? {}))]);
    const vibestackExports = new Set(Object.keys(manifest("packages/vibestack").exports ?? {}).filter((key) => key.startsWith("./")).map((key) => `vibestack/${key.slice(2)}`));
    const proposed = [
      "apps/billing",
      "packages/billing",
      "apps/app",
      "packages/cli",
      "packages/cli/src/commands",
      "packages/cli/src/commands/index.ts",
      "packages/cli/src/commands/deploy.ts",
      "packages/cli/test",
      "packages/ui",
      "packages/design-system",
      "packages/plugin-assistant",
      ".agents/.vibestack-manifest.json",
      "vibestack/README.md",
      "vibestack/LICENSE",
      "vibestack/version",
      "vibestack/major-version",
    ];
    const anchorCache = new Map<string, Set<string>>();
    const anchors = (file: string) => {
      let cached = anchorCache.get(file);
      if (cached) return cached;
      const seen = new Map<string, number>();
      cached = new Set<string>();
      for (const line of scanSpec(read(file))) {
        if (line.kind === "quint" || line.kind === "fenced") continue;
        if (!/^#{1,6} /.test(line.text)) continue;
        const base = line.text.replace(/^#+ /, "").toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        cached.add(count === 0 ? base : `${base}-${count}`);
      }
      anchorCache.set(file, cached);
      return cached;
    };
    const lost = DOCS.flatMap((doc) => {
      const lines = scanSpec(read(doc));
      const prose = lines.filter((line) => ["story", "rule", "prose"].includes(line.kind)).map((line) => line.text);
      const code = [...lines.filter((line) => ["quint", "fenced"].includes(line.kind)).map((line) => line.text), ...prose.flatMap((line) => [...line.matchAll(/(`+)(.+?)\1/g)].map((m) => m[2]))];
      const links = [...prose.join("\n").replace(/(`+).+?\1/g, "").matchAll(/\]\((?!https?:)([^)#\s]*)(?:#([^)\s]*))?\)/g)].filter(([, file, anchor]) => {
        const target = file ? path.join(path.dirname(doc), file) : doc;
        return !fs.existsSync(path.join(project, target)) || (anchor && !anchors(target).has(anchor));
      }).map((m) => m[0]);
      // gen/ and generated/ are written by the tools, so a fresh checkout has none; packages/vibestack/src/gen/ is the translator's source.
      const paths = code.flatMap((span) => [...span.matchAll(/(?<![\w./-])((?:vibestack|docs|packages|apps|template|examples|selftest|\.github|\.agents|\.claude)\/[\w./@-]*)(?![\w<*{…])/g)].map((m) => m[1].replace(/[.:]+$/, "")))
        .filter((file) => !fs.existsSync(path.join(project, file)) && !proposed.includes(file) && !vibestackExports.has(file) && !/^(?!packages\/vibestack\/src\/gen\/).*\/(gen|generated)(\/|$)/.test(file));
      const commands = code.flatMap((span) => [...span.matchAll(/\bpnpm (?:run )?([a-z][\w:-]*)/g)].map((m) => m[1])).filter((script) => !scripts.has(script)).map((script) => `pnpm ${script}`);
      return [...links, ...paths, ...commands].map((what) => `${doc}: ${what}`);
    });
    assert.deepEqual([...new Set(lost)], []);
  });

  test("every section a message, rule or document cites by its heading exists, so a document can be shortened without orphaning what points at it", async () => {
    const headings = (file: string) => new Set(read(file).split("\n").filter((line) => /^#{1,6} /.test(line)).map((line) => line.replace(/^#+ /, "").trim()));
    const files = (await trackedEntries()).map((entry) => entry.file).filter((file) => /\.(?:[cm]?[jt]sx?|vibe|md|ya?ml)$/.test(file) && !file.startsWith("selftest/fixtures/") && fs.existsSync(path.join(project, file)));
    const cited = files.flatMap((file) => [...read(file).replaceAll("\\`", "`").matchAll(/\b(AGENTS|SPEC|CONTRIBUTING|README)\.md, "([^"\n]+)"/g)].map(([, doc, heading]) => ({ file, doc: `${doc}.md`, heading })));
    assert.ok(cited.some((citation) => citation.doc === "AGENTS.md"), "the lint and check messages cite AGENTS.md by its headings");
    assert.deepEqual(cited.filter(({ doc, heading }) => !headings(doc).has(heading)).map(({ file, doc, heading }) => `${file}: ${doc}, "${heading}"`), []);
  });

  test("each skill says who it is and when to use it in frontmatter an agent can load: its directory's name, a description of at most 1024 characters, and no key the agents do not read", () => {
    const KEYS = new Set(["name", "description", "disable-model-invocation", "paths"]);
    const skills = fs.readdirSync(path.join(project, ".agents/skills"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const wrong = skills.flatMap((name) => {
      const text = read(`.agents/skills/${name}/SKILL.md`);
      const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1];
      if (!front) return [`${name}: no frontmatter`];
      const fields = Object.fromEntries(front.split("\n").filter((line) => /^[a-z-]+:/.test(line)).map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]));
      return [
        ...fields.name === name ? [] : [`${name}: name is ${fields.name}`],
        ...fields.description && fields.description.length <= 1024 ? [] : [`${name}: description is missing or longer than 1024 characters`],
        ...Object.keys(fields).filter((key) => !KEYS.has(key)).map((key) => `${name}: unknown key ${key}`),
        ...fields["disable-model-invocation"] === undefined || /^(true|false)$/.test(fields["disable-model-invocation"]) ? [] : [`${name}: disable-model-invocation is not a boolean`],
      ];
    });
    assert.ok(skills.includes("prove"));
    assert.deepEqual(wrong, []);
  });

  test("no Markdown document is added beside the spec trees, skills and fixtures: guidance goes in an existing document, a check or a tool's message", async () => {
    const documents = (await trackedEntries()).map((entry) => entry.file)
      .filter((file) => /\.mdx?$/.test(file) && !/(^|\/)spec\/|^\.agents\/skills\/|^selftest\/fixtures\/|^packages\/vibestack\/src\/std\//.test(file));
    const config = read("english/vocs.config.ts");
    const pages = new Set([...config.matchAll(/"link":\s*"(\/[^"]*)"/g)].map(([, route]) => route));
    const prefix = "english/src/pages/";
    const archive = documents.filter((file) => file.startsWith(prefix)).map((file) => file.slice(prefix.length)).sort();
    assert.equal(archive.length, 388);
    assert.equal(hash("sha256", archive.join("\n")), "b2e0ebab6d9ae9b5cc9085319133348581de8e5ebb0e94a75681dc9d66de434f", "The imported English archive is closed to new pages");
    assert.doesNotMatch(config, /checkDeadlinks:\s*false/);
    const route = (file: string) => "/" + file.replace(/(^|\/)index\.mdx$/, "").replace(/\.mdx$/, "");
    assert.deepEqual([...pages].sort(), archive.map(route).sort());
    for (const file of archive) {
      const text = read(prefix + file);
      assert.doesNotMatch(file, /(^|\/)\./);
      assert.doesNotMatch(text, /github\.com\/(?:lalalune|SlopDotCash)\/vibestack\/(blob|tree)\/(?![a-f0-9]{40}\/)/, file);
      const linked = (target: string) => assert.ok(pages.has(target.split("#")[0] || route(file)), file + " links to " + target);
      for (const [, target] of text.matchAll(/"route":"(\/[^"]+)"/g)) linked(target);
      for (const [, data] of text.matchAll(/^<ComponentPreview spec=\{(.*)\} \/>$/gm)) {
        JSON.parse(data, (_key: string, node: unknown) => {
          if (node && typeof node === "object" && "role" in node && node.role === "component" && "href" in node) {
            assert.equal(typeof node.href, "string");
            linked(String(node.href));
          }
          return node;
        });
      }
    }
    assert.deepEqual(documents.sort(), [
      "AGENTS.md",
      "CONTRIBUTING.md",
      "README.md",
      "SPEC.md",
      "apps/site/public/SKILL.md",
      "english/README.md",
      ...archive.map((file) => prefix + file),
      "examples/assistant/README.md",
      "examples/dashboard/README.md",
      "examples/everything-dev/README.md",
      "examples/fullstack/README.md",
      "examples/fullstack/design.md",
      "examples/order/README.md",
      "packages/create-vibestack/README.md",
      "template/README.md",
      "template/apps/app/README.md",
      "template/packages/design-system/design.md",
    ]);
  });

  test("the published SKILL.md starts pnpm dev in the background without asking and never for a read-only question or a headless environment, AGENTS.md never says to ask first, and no tracked document calls Studio Vibe Studio", async () => {
    const says = (file: string) => {
      const text = read(file).replace(/\s+/g, " ");
      return {
        startsUnasked: /start `pnpm dev`[^.]*? as a background task[^.]*? without asking/.test(text),
        asksFirst: /ask[^.]*? whether to start `pnpm dev`/.test(text),
        skipsHeadless: /skip[^.]*? read-only questions[^.]*? headless/i.test(text),
      };
    };
    assert.deepEqual(says("apps/site/public/SKILL.md"), { startsUnasked: true, asksFirst: false, skipsHeadless: true });
    assert.equal(says("AGENTS.md").asksFirst, false);
    const markdown = (await trackedEntries()).map((entry) => entry.file).filter((file) => file.endsWith(".md") && fs.existsSync(path.join(project, file)));
    assert.ok(markdown.includes("template/README.md"));
    assert.deepEqual(markdown.filter((file) => read(file).includes("Vibe Studio")), []);
  });

  test("AGENTS.md and the cleanup, proof, and published skills tell agents to read out rule changes with an explanation, auto-accept only explicit matching requests, and prompt the user to accept otherwise", () => {
    const readText = (file: string) => read(file).replace(/\s+/g, " ");
    const hasAcceptPolicy = (file: string) => {
      const text = readText(file);
      return /always read out[^.]*?explanation/i.test(text)
        && /explicitly asked to change a feature or how it works[^.]*?accurately reflect/i.test(text)
        && /do not auto-accept[^.]*?prompt the user to accept to finish/i.test(text);
    };
    const required = [
      "AGENTS.md",
      ".agents/skills/branches/SKILL.md",
      "apps/site/public/SKILL.md",
    ];
    assert.deepEqual(required.filter((file) => !hasAcceptPolicy(file)), []);
    assert.match(readText(".agents/skills/prove/SKILL.md"), /read out[^.]*?explain[^.]*?prompt the user to accept[^.]*?to finish/i);
  });

  test("the remote skill's tables match the remote code: a row for each key vibestack.json takes and each command it names, a message behind each failure row, and a row for each way the box stops or fails a run", async () => {
    const [{ KEYS, LIMITS, oomAdvice }, { stopLine }] = await Promise.all([import("../../packages/vibestack/src/remote/project.ts"), import("../../packages/vibestack/src/remote/box.ts")]);
    const skill = read(".agents/skills/remote/SKILL.md").split("\n");
    const rows = (header: string) => {
      const start = skill.indexOf(header);
      assert.ok(start >= 0, `the remote skill has a table headed ${header}`);
      const end = skill.findIndex((line, i) => i > start && !line.startsWith("|"));
      return skill.slice(start + 2, end).map((line) => line.split("|").slice(1, -1).map((cell) => [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]!)));
    };
    const keys = rows("| Key | Default | Means |");
    assert.deepEqual(keys.flatMap(([named]) => named!.map((key) => key.replace(/\.<script>$/, ""))).sort(), [...KEYS].sort(), "the config table has a row for each key of remote, and no other");
    assert.deepEqual(keys.find(([named]) => named!.includes("commands.<script>"))![2]!.filter((field) => /^[a-zA-Z]+$/.test(field)).sort(), ["watch", "local", ...Object.keys(LIMITS)].sort(), "the commands.<script> row lists what one command may set");
    const source = filesUnder(project, "packages/vibestack/src/remote").filter((file) => /\.(?:ts|sh)$/.test(file) && !file.includes("/test/")).map((file) => read(file)).join("\n");
    const verbs = rows("| When | Run |").flatMap(([, run]) => run!.map((command) => command.split(" ")[0]!)).filter((verb) => /^[a-z]+$/.test(verb) && verb !== "vsr");
    assert.deepEqual(verbs.filter((verb) => !source.includes(`case "${verb}":`)), [], "each command the skill says to run is one the remote CLI takes");
    const says = rows("| `[remote]` says | Do |").flatMap(([said]) => said!);
    const placeholder = /…|\bN(?=s?\b)|\bX\b|\bY\b|<[^>]*>/;
    const pieces = says.flatMap((said) => said.split(placeholder).map((piece) => piece.trim()).filter((piece) => piece.length >= 8));
    const printed = (piece: string) => [piece, piece.replace(/^\S+ /, "")].some((text) => text.length >= 8 && source.includes(text))
      || piece.split(/:\s*/).every((part) => part.length < 8 || source.includes(part));
    assert.deepEqual(pieces.filter((piece) => !printed(piece)), [], "each failure row quotes what the remote code prints, its first word or a prefix before a colon perhaps filled in at run time");
    const lifetime = (kind: "service" | "result") => ({ argv: ["pnpm", kind === "service" ? "dev" : "test"], script: kind === "service" ? "dev" : "test", needs: { lifetime: { kind, orphanMs: 12 * 3_600_000, ceilingMs: 1440 * 60_000, stallMs: 45 * 60_000 } } }) as never;
    const everyStop = { orphaned: 0, unclaimed: 0, preparing: 0, ceiling: 0, stalled: 0, listening: 0, cancelled: 0, superseded: 0 } satisfies Record<StopReason | Exclude<StopWhy, "moved">, 0>;
    const stops = [...(Object.keys(everyStop) as (keyof typeof everyStop)[]).map((reason) => stopLine(reason, lifetime("result"))), stopLine("orphaned", lifetime("service"))];
    const failures = ["box error: ", "live sync failed: ", "submodules not updated; the next run retries: ", "could not stop "];
    assert.deepEqual(failures.filter((failure) => !source.includes(failure)), [], "each failure listed here is one the remote code prints");
    const gb = 1024 ** 3, oom = { command: "`pnpm test`", limitBytes: 4 * gb, requestedBytes: 4 * gb, key: "remote.memoryGb" };
    failures.push(oomAdvice({ ...oom, cause: "slice", boxBytes: 16 * gb }), oomAdvice({ ...oom, cause: "limit", boxBytes: 4 * gb }), oomAdvice({ ...oom, cause: "limit", boxBytes: 16 * gb }));
    const leads = says.map((said) => said.split(placeholder)[0]!.trim()).filter((lead) => lead.length >= 8);
    assert.deepEqual([...stops, ...failures].filter((line) => !leads.some((lead) => line.startsWith(lead))), [], "each way the box stops or fails a run has a failure row saying what to do");
  });

  test("pushes queue verification without a filter runner and PRs require a successful filter", () => {
    const workflow = parseDocument(read(".github/workflows/ci.yml")).toJS();
    assert.match(workflow.concurrency.group, /github\.run_attempt == '1' && github\.ref \|\| github\.run_id/);
    assert.equal(workflow.concurrency["cancel-in-progress"], "${{ github.event_name == 'pull_request' || (github.event_name == 'push' && github.repository_id == '1455938965' && github.run_attempt == '1') }}");
    const offline = "github.event_name == 'push' && github.repository_id == '1455938965' && contains(github.event.head_commit.message, '[no deploy]')";
    for (const name of ["deploy-site", "deploy-examples"]) {
      const { concurrency } = parseDocument(read(".github/workflows/" + name + ".yml")).toJS();
      assert.equal(concurrency.group, name + "-${{ " + offline + " && format('verify-{0}', github.run_attempt == '1' && github.ref || github.run_id) || github.ref }}");
      assert.equal(concurrency["cancel-in-progress"], "${{ github.event_name == 'pull_request' || (" + offline + " && github.run_attempt == '1') }}");
    }
    const verifyExamples = parseDocument(read(".github/workflows/deploy-examples.yml")).toJS().jobs.verify.steps as { run?: string }[];
    const exercise = verifyExamples.find((s) => s.run?.includes("deploy/vitest.config.ts"))?.run ?? "";
    assert.match(exercise, /if \[\[ "\$ex" == order \]\]; then\s+pnpm exec playwright install --only-shell chromium\s+pnpm exec vibelang\s+else\s+pnpm build\s+fi\s+pnpm exec vitest run -c deploy\/vitest\.config\.ts/);
    type Step = { id?: string; name?: string; if?: string; run?: string; uses?: string; with?: Record<string, unknown> };
    const jobs: Record<string, { if: string; needs?: string; strategy?: unknown; "runs-on": string; steps: Step[] }> = workflow.jobs;
    assert.equal(jobs.changes.if, "${{ github.event_name == 'pull_request' && github.repository_id != '1455938965' }}");
    assert.equal(jobs["verify-docs"].if, "${{ needs.changes.outputs.docs_only == 'true' }}");
    const linux = jobs["verify-linux"];
    assert.equal(linux?.if, "${{ github.repository_id == '1455938965' }}");
    assert.equal(linux["runs-on"], "ubuntu-latest");
    assert.equal(linux.needs, undefined);
    assert.equal(linux.strategy, undefined);
    const windows = jobs["native-windows"];
    assert.equal(windows["runs-on"], "windows-latest");
    assert.equal(windows.needs, "changes");
    assert.equal(windows.if.replace(/\s+/g, " ").trim(), "${{ !cancelled() && (github.event_name == 'push' || github.repository_id == '1455938965' || (needs.changes.result == 'success' && needs.changes.outputs.docs_only != 'true' && (needs.changes.outputs.core == 'true' || needs.changes.outputs.native == 'true'))) }}");
    assert.equal(jobs.changes.steps[1].if, "github.event_name == 'pull_request'");
    for (const job of [linux, windows]) assert.deepEqual(job.steps.slice(0, 2), jobs.changes.steps);
    const docs = jobs["verify-docs"].steps.slice(1);
    assert.deepEqual(docs.map((step) => step.run ?? step.with), [{ job: "verify-docs", verification: "false" }, "pnpm selftest:docs", "pnpm lint:js"]);
    assert.deepEqual(linux.steps.slice(2, 5), docs.map((step) => ({ ...step, if: "steps.filter.outputs.docs_only == 'true'" })));
    assert.equal(linux.steps[5].id, "setup");
    assert.equal(linux.steps[5].if, "steps.filter.outputs.docs_only != 'true'");
    for (const name of linuxSteps) assert.equal(linux.steps.find((step) => step.name === name)?.if, "${{ !cancelled() && steps.setup.outcome == 'success' }}", name);
    const simulation = "vibestack-precompute-simulations";
    assert.ok(jobs[simulation].if.includes("github.repository_id != '1455938965'"));
    for (const [name, job] of Object.entries(jobs)) {
      if (name === "changes" || name === "verify-docs" || job === linux || job === windows) continue;
      const condition = job.if.replace(/\s+/g, " ");
      const push = name === simulation
        ? "github.event_name == 'push'"
        : "(github.event_name == 'push' && github.repository_id != '1455938965')";
      assert.ok(condition.startsWith("${{ !cancelled() && (" + push + " || (needs.changes.result == 'success' && needs.changes.outputs.docs_only != 'true'"), name);
    }
  });

  test("CI compares the actual PR merge with its base, including deleted paths, and checks every target on uncertain input", async (t) => {
    const steps: { id?: string; run: string; with: { "fetch-depth": number } }[] =
      parseDocument(read(".github/workflows/ci.yml")).toJS().jobs.changes.steps;
    const filter = steps.find((step) => step.id === "filter");
    assert.ok(filter);
    const depth = steps[0].with["fetch-depth"];
    assert.equal(depth, 2);
    if (process.platform === "win32") return;
    const { root, git } = await testRepository(t);
    fs.writeFileSync(path.join(root, "file"), "contents");
    const blob = await git("hash-object", "-w", "file");
    const add = (file: string) => git("update-index", "--add", "--cacheinfo", "100644", blob, file);
    const commit = async (...parents: string[]) => git("commit-tree", await git("write-tree"), "-m", "change", ...parents.flatMap((sha) => ["-p", sha]));
    const removed = "packages/create-vibestack/src/skeletons/evm.ts";
    await add(removed);
    const common = await commit();
    await add("pnpm-lock.yaml");
    const base = await commit(common);
    const run = async (dir: string, head: string, event = "pull_request") => {
      const output = path.join(root, "output");
      fs.writeFileSync(output, "");
      const result = await exec("bash", ["-eo", "pipefail", "-c", filter.run], dir, {
        ...process.env, EVENT_NAME: event, BASE_SHA: base, HEAD_SHA: head, RUNNER_TEMP: root, GITHUB_OUTPUT: output,
      });
      assert.equal(result.status, 0, result.stderr);
      return read("output", root).split("\n").filter((line) => line.endsWith("=true")).map((line) => line.split("=")[0]).sort();
    };
    const merge = async (file?: string, remove = false) => {
      await git("read-tree", common);
      if (file) await add(file);
      if (remove) await git("update-index", "--force-remove", removed);
      const head = await commit(common);
      await git("read-tree", await git("merge-tree", "--write-tree", base, head));
      await git("update-ref", "HEAD", await commit(base, head));
      return head;
    };
    const full = ["core", "create", "native", "studio", "web3"];
    const docs = await merge("README.md");
    const clone = path.join(root, "checkout");
    await git("clone", "--no-local", "--depth", String(depth), ".", clone);
    assert.deepEqual(await run(clone, docs), ["docs_only"]);
    assert.deepEqual(await run(clone, common), full);
    assert.deepEqual(await run(clone, docs, "push"), full);
    await git("-C", clone, "fetch", "--depth=1", "origin");
    assert.deepEqual(await run(clone, docs), full);
    assert.deepEqual(await run(root, await merge()), full);
    assert.deepEqual(await run(root, await merge(undefined, true)), ["create", "web3"]);
    assert.deepEqual(await run(root, await merge("packages/studio/src/a\nb.ts", true)), ["create", "studio", "web3"]);
    for (const file of ["packages/vibestack/src/cache.ts", ".github/workflows/ci.yml", "turbo.json", "selftest/selftests/examples.ts", "packages/create-vibestack/src/skeletons/shared.ts"]) {
      assert.deepEqual(await run(root, await merge(file)), ["core"], file);
    }
  });

  test("cache outages leave verification authoritative and incomplete package stores get a single frozen install", () => {
    type Step = { id?: string; uses?: string; run?: string; with?: Record<string, string>; "continue-on-error"?: boolean };
    const steps = (workflow: string) => {
      const jobs: Record<string, { steps: Step[] }> = parseDocument(workflow).toJS().jobs;
      return Object.values(jobs).flatMap((job) => job.steps);
    };
    const setup: Step[] = parseDocument(read(".github/actions/setup/action.yml")).toJS().runs.steps;
    assert.equal(setup.find((step) => step.uses === "foundry-rs/foundry-toolchain@v1")?.with?.version, "v1.7.1");
    assert.ok(setup.find((step) => step.id === "check-foundry")?.run?.includes("for tool in forge anvil cast"));
    const install = setup.find((step) => step.id === "install-workspace");
    assert.ok(install?.run);
    assert.equal(install.run.match(/pnpm install/g)?.length, 1);
    assert.match(install.run, /--frozen-lockfile --prefer-offline/);
    assert.doesNotMatch(install.run, /--offline\b/);
    assert.ok(!install["continue-on-error"]);
    const consumers = steps(read("template/.github/workflows/check.yml"));
    for (const step of [...setup, ...steps(read(".github/workflows/ci.yml")), ...consumers]) {
      if (step.uses?.startsWith("actions/cache")) assert.equal(step["continue-on-error"], true, step.id ?? step.uses);
    }
    for (const step of consumers) {
      if (step.run?.startsWith("pnpm install")) assert.match(step.run, /--frozen-lockfile .*--prefer-offline/);
      if (step.run?.includes("check --frozen")) assert.ok(!step["continue-on-error"]);
      assert.ok(!step.uses?.startsWith("actions/upload-artifact"));
    }
  });

  test("read-only Turbo access still keeps each pull request's own task results", async (t) => {
    const steps: { id: string; if: string; run: string; env: Record<string, string> }[] =
      parseDocument(read(".github/actions/setup/action.yml")).toJS().runs.steps;
    const cache = steps.find((step) => step.id === "turbo-cache");
    assert.ok(cache);
    assert.equal(cache.if.trim(), "(github.event_name == 'pull_request' && (env.TURBO_CACHE == 'local:rw' || env.TURBO_CACHE == 'local:rw,remote:r')) || " +
      "(github.event_name == 'push' && github.ref_type == 'branch' && env.TURBO_CACHE == 'local:rw')");
    assert.equal(cache.env.PR_NUMBER, "${{ github.event.pull_request.number }}");
    if (process.platform === "win32") return;
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "spec-job-cache-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    for (const pr of ["91", "92", ""]) {
      const output = path.join(root, pr || "push");
      const run = await exec("bash", ["-eu", "-c", cache.run], root, {
        ...process.env, JOB: "target-native", PR_NUMBER: pr, KEY_PREFIX: "demo-", RUNNER_OS: "Linux", RUNNER_ARCH: "X64",
        GITHUB_SHA: "abcdef", GITHUB_RUN_ATTEMPT: "2", GITHUB_OUTPUT: output,
      });
      assert.equal(run.status, 0, run.stderr);
      const prefix = "demo-turbo-Linux-X64-target-native-";
      const scope = pr ? `${prefix}pr-${pr}-` : "";
      assert.equal(fs.readFileSync(output, "utf8"), `pr-prefix=${scope}\nkey=${scope || prefix}abcdef-2\n`);
    }
  });

  test("the combined Linux job restores every verification cache and only uploads changed receipts", async (t) => {
    type Step = { id?: string; run: string; if: string; with?: { path?: string } };
    const setup: Step[] = parseDocument(read(".github/actions/setup/action.yml")).toJS().runs.steps;
    const jobs: Record<string, { steps: Step[] }> = parseDocument(read(".github/workflows/ci.yml")).toJS().jobs;
    const step = (steps: Step[], id: string) => {
      const selected = steps.find((item) => item.id === id);
      assert.ok(selected, id);
      return selected;
    };
    assert.match(step(setup, "gen-seed").if, /inputs\.ignore-scripts != 'true'/);
    const linux = jobs["verify-linux"].steps;
    const compare = step(linux, "spec-cache-changed");
    for (const { steps } of [jobs["verify-linux"], jobs.verify]) {
      assert.equal(step(steps, "spec-cache-changed").run, compare.run);
      const save = steps.find((item) => item.with?.path === "${{ steps.setup.outputs.spec-cache-path }}");
      assert.match(save?.if ?? "", /steps\.spec-cache-changed\.outcome == 'success' && steps\.spec-cache-changed\.outputs\.skip != 'true'/);
    }
    if (process.platform === "win32") return;
    const { root } = await testRepository(t);
    const action = ".github/actions/setup";
    fs.cpSync(path.join(project, action), path.join(root, action), { recursive: true });
    const output = path.join(root, "output");
    const run = async (script: string, env: NodeJS.ProcessEnv) => {
      fs.writeFileSync(output, "");
      const result = await exec("bash", ["-eo", "pipefail", "-c", script], root, {
        ...process.env, GITHUB_OUTPUT: output, GITHUB_ACTION_PATH: path.join(root, action), TMPDIR: root, ...env,
      });
      assert.equal(result.status, 0, result.stderr);
      return read("output", root);
    };
    for (const JOB of ["verify-tools-1", "verify-tools-2", "verify-tools-3"]) {
      const options = (install: string) => run(step(setup, "resolve-options").run, {
        JOB, VERIFICATION: "true", INSTALL_DAFNY: install, INSTALL_CHROMIUM: "",
      });
      assert.match(await options(""), /^install-dafny=true$/m, JOB + " can receive a proof test");
      assert.match(await options("false"), /^install-dafny=false$/m);
    }
    const paths = async (job: string, id: string) => {
      const script = step(setup, "spec-cache").run.replace(/\$\{\{[^}]+\}\}/g, "value");
      const result = await run(script, { JOB: job, GITHUB_JOB: id });
      const list = result.split("path<<EOF\n")[1]?.split("\nEOF")[0];
      assert.ok(list, id);
      return list;
    };
    const combined = await paths("verify", "verify-linux");
    const split = [await paths("selftest-a", "fixtures"), await paths("examples-rest", "examples"), await paths("verify-check", "verify")];
    assert.deepEqual(combined.split("\n").sort(), split.join("\n").split("\n").sort());
    const put = (file: string, content = "first") => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), content);
    };
    const receipt = "examples/order/.cache/qa/receipts.json";
    const inputs = ["template/.spec-cache/solve.json.gz", ".cache/selftest/.spec-cache/action-test.json.zst",
      "examples/order/.spec-cache/simulate-test.json.zst", "examples/order/.cache/qa/index.json", receipt];
    for (const file of inputs) put(file);
    const env = { CACHE_PATHS: combined };
    const inventory = (await run(step(setup, "spec-cache-inventory").run, env)).trim().slice("path=".length);
    const compareToRestore = () => run(compare.run, { ...env, INVENTORY: inventory });
    put("examples/order/.cache/qa/evidence/run/summary.json");
    put(".cache/selftest/.spec-cache/lock");
    assert.equal(await compareToRestore(), "skip=true\n");
    for (const file of inputs) {
      put(file, "other");
      assert.equal(await compareToRestore(), "", file);
      put(file);
    }
    assert.equal(await compareToRestore(), "skip=true\n");
  });

  test("each example pins Effect, VibeLang, Vite and Vitest where the tools do", () => {
    const pins = ({ dependencies, devDependencies }: Manifest) => Object.entries({ ...dependencies, ...devDependencies }).filter(([name]) => /^(@effect\/.+|effect|vibelang.*|vite|vitest)$/.test(name));
    const root = Object.fromEntries(pins(manifest("")));
    const template = parseDocument(read("template/pnpm-workspace.yaml"));
    const bombadil = manifest("packages/vibestack").devDependencies?.["@antithesishq/bombadil"];
    assert.ok(bombadil);
    for (const dir of within(EXAMPLES)) {
      assert.ok(fs.existsSync(path.join(project, dir, "package.json")), dir + " needs a package manifest");
      const pkg = manifest(dir);
      for (const [name, version] of pins(pkg)) assert.equal(version, root[name], `${dir}: ${name} ${version}, the tools ${root[name]}`);
      const { dependencies, devDependencies, pnpm } = pkg;
      if (dependencies?.["vibelang-runtime"] || devDependencies?.vibelang) assert.equal(devDependencies?.["@antithesishq/bombadil"], bombadil, dir + " must pin Bombadil before vibestack init");
      if (dependencies?.["@alchemy.run/cloudflare"] || devDependencies?.["@alchemy.run/cloudflare"]) {
        for (const peer of ["@effect/platform-bun", "@effect/platform-node-shared", "@effect/sql-d1", "unenv"]) {
          const pin = template.getIn(["overrides", peer]);
          assert.equal(typeof pin, "string", "missing template override for " + peer);
          assert.equal(pnpm?.overrides?.[peer], pin, dir + " must match the template override for " + peer);
        }
      }
      const ignored = read(`${dir}/.gitignore`).split("\n");
      for (const output of ["node_modules/", "gen/", ".cache/", ".spec-cache/", ".studio/", ".turbo/", "test/__traces__/"]) {
        assert.ok(ignored.includes(output), `${dir} ignores ${output} outside this repository`);
      }
    }
  });

  test("each selftest task is cached by what its tests read: the documents by every file they can name, each example by its own and the tools, the rest by all but the other examples; no workspace task by the selftest; every test runs in exactly one task, a new one in the rest, and each task of verify in exactly one job of CI, or two whose filters split its packages", async () => {
    const turbo = bin("turbo", project);
    const { scripts }: { scripts: Record<string, string> } = JSON.parse(read("package.json"));
    const listed = (script: string) => scripts[script].split(" ").slice(3);
    const exampleDirs = exampleNames(project);
    const targetSelftests = Object.keys(scripts).filter((script) => script.startsWith("selftest:targets:") || script === "selftest:diff-fuzz").sort();
    const selftests = Object.keys(scripts).filter((script) => script.startsWith("selftest:") && script !== "selftest:examples" && !targetSelftests.includes(script)).sort();
    const shards = selftests.filter((script) => script.startsWith("selftest:tools:"));
    const exampleTasks = selftests.filter((script) => script.startsWith("selftest:examples:"));
    const dry = await exec(turbo, ["run", ...listed("selftest"), "--dry=json", "--cache=local:w"], project, { ...process.env, TURBO_TELEMETRY_DISABLED: "1" });
    assert.equal(dry.status, 0, dry.stderr);
    const plan: { globalCacheInputs: { files: Record<string, string> }; tasks: { taskId: string; inputs: Record<string, string> }[] } = JSON.parse(dry.stdout);
    const global = Object.keys(plan.globalCacheInputs.files);
    const inputsOf = (task: string) => new Set([...global, ...Object.keys(plan.tasks.find((t) => t.taskId === `//#${task}`)!.inputs)]);
    const docs = inputsOf("selftest:docs");
    const examplesByName = Object.fromEntries(exampleDirs.map((name) => [name, inputsOf(`selftest:examples:${name}`)]));
    const tools = shards.map(inputsOf);
    const tracked = (await trackedEntries()).filter(({ mode, file }) =>
      mode !== "160000" && fs.lstatSync(path.join(project, file), { throwIfNoEntry: false })?.isFile()).map(({ file }) => file);
    const missed = (hashed: Set<string>, read: (file: string) => boolean) => tracked.filter((file) => read(file) && !hashed.has(file));
    const workspace = (file: string) => /^(template\/|packages\/create-vibestack\/|apps\/)/.test(file);
    const tokenFile = "template/packages/design-system/tokens.json";
    const registry = inputsOf("selftest:registry");
    assert.deepEqual(missed(registry, (file) => [
      "selftest/selftests/checked-form.ts", "selftest/selftests/checked-regions.ts", tokenFile, "template/tsconfig.base.json",
      "template/packages/ui/package.json", "template/packages/ui/styles.css", "template/packages/ui/tsconfig.json", "template/packages/ui/vite.config.ts",
    ].includes(file) || /^(?:(?:examples\/(?:order|fullstack)|template)\/spec|template\/packages\/ui\/src)\//.test(file)), []);
    const fixtureShards = Object.keys(toolShards).map((id) => ({ id, hashed: inputsOf(`selftest:tools:${id}`) }));
    const cli = inputsOf("selftest:tools:cli");
    const packed = inputsOf("selftest:tools:rest");
    const vibestackUnitTest = /^packages\/vibestack\/src\/(?:testing|stories|design|emulate|qa|remote|targets)\/test\//;
    const shardInput = (file: string) => ![docsSource, examplesSource].includes(file)
      && !vibestackUnitTest.test(file)
      && (/^(packages\/vibestack\/|selftest\/|examples\/order\/)/.test(file)
        || ["package.json", "tsconfig.json", "tsconfig.base.json", "turbo.json", "pnpm-workspace.yaml", "pnpm-lock.yaml", ".nvmrc"].includes(file));
    const toolInput = (file: string) => ![docsSource, examplesSource].includes(file)
      && !vibestackUnitTest.test(file)
      && ((!workspace(file) && !file.startsWith("patches/") && PACKED.includes(file)) || /^(packages\/vibestack\/|packages\/studio\/|selftest\/|examples\/order\/|\.agents\/skills\/)/.test(file));
    const exampleJourney = (name: string, file: string) => ["selftest/selftests/install.ts", "selftest/selftests/prototype-journey.ts"].includes(file)
      || (name === "order" && (file === "selftest/selftests/checked-form.ts" || file === tokenFile || file.startsWith("template/packages/ui/src/")));
    const exampleVibestackExcluded = (file: string) =>
      /^packages\/vibestack\/(?:assets\/|README\.md$|LICENSE$|src\/(?:(?:testing|stories|design|emulate|qa|targets|remote)\/test\/|(?:guard|device-web|package|compare|mutate)\.ts$))/.test(file)
      || /^packages\/vibestack\/src\/(?:gen\/solidity|targets\/(?:solidity|swift|kotlin))\.ts$/.test(file);
    assert.deepEqual({
      docs: missed(docs, () => true),
      examples: exampleDirs.flatMap((name) => missed(examplesByName[name], (file) => ![toolSource, docsSource, toolMetadata].includes(file) && (exampleJourney(name, file) || file.startsWith(`examples/${name}/`) || (file.startsWith("packages/vibestack/") && !exampleVibestackExcluded(file))))),
      otherExamplesInExample: exampleDirs.flatMap((name) => [...examplesByName[name]].filter((file) => file.startsWith("examples/") && !file.startsWith(`examples/${name}/`))),
      shards: fixtureShards.flatMap(({ id, hashed }) => missed(hashed, (file) => shardInput(file) || (id === "e" && file === tokenFile))),
      cli: missed(cli, (file) => shardInput(file) || /^(template\/|\.agents\/|eslint\.config\.js$|(?:apps|packages)\/[^/]+\/package\.json$)/.test(file)),
      packed: missed(packed, (file) => file === ".gitignore" || toolInput(file) || PACKED.includes(file) || /^(template\/|packages\/create-vibestack\/)/.test(file)),
      unstagedAppFiles: [...packed].filter((file) => file.startsWith("apps/") && !PACKED.includes(file)),
      readmeInFixtures: fixtureShards.some(({ hashed }) => hashed.has("README.md")),
      irrelevantInFixtures: fixtureShards.flatMap(({ hashed }) => [...hashed].filter((file) => /^(packages\/studio\/|\.agents\/|AGENTS\.md$|SPEC\.md$|LICENSE$)/.test(file))),
      workspaceInFixtures: fixtureShards.flatMap(({ id, hashed }) => [...hashed].filter((file) => workspace(file) && !(id === "e" && file === tokenFile))),
      examplesInTools: tools.flatMap((hashed) => [...hashed]).filter((file) => /^examples\/(?!order\/)/.test(file)),
      selftestInGlobal: global.filter((file) => /^(selftest\/|packages\/vibestack\/src\/remote-cache\.ts$)|\/test\//.test(file)),
      sharedSourcesInTools: tools.flatMap((hashed, i) => [docsSource, examplesSource].filter((file) => hashed.has(file)).map((file) => [shards[i], file])),
      independentSourcesInExamples: Object.values(examplesByName).flatMap((hashed) => [toolSource, docsSource, toolMetadata].filter((file) => hashed.has(file))),
    }, { docs: [], examples: [], otherExamplesInExample: [], shards: [], cli: [], packed: [], unstagedAppFiles: [], readmeInFixtures: false, irrelevantInFixtures: [], workspaceInFixtures: [], examplesInTools: [], selftestInGlobal: [], sharedSourcesInTools: [["selftest:tools:a", examplesSource]], independentSourcesInExamples: [] });
    const expectedSelftests = selftests.toSorted().map((task) => `//#${task}`);
    assert.deepEqual([shards, exampleTasks, listed("selftest:examples").sort(), listed("selftest").sort(), listed("verify").filter((task) => task.includes("selftest")).sort()],
      [["selftest:tools:a", "selftest:tools:b", "selftest:tools:c", "selftest:tools:cli", "selftest:tools:d", "selftest:tools:e", "selftest:tools:f", "selftest:tools:rest"], exampleDirs.map((name) => `selftest:examples:${name}`), exampleTasks.map((task) => `//#${task}`), expectedSelftests, expectedSelftests], "pnpm selftest, pnpm selftest:examples and pnpm verify cover every example in every language");
    const ciText = read(".github/workflows/ci.yml");
    type LinuxStep = { name?: string; id?: string; run?: string; with?: Record<string, string>; env?: Record<string, string>; "continue-on-error"?: boolean };
    const linux: LinuxStep[] = parseDocument(ciText).toJS().jobs["verify-linux"].steps;
    const setupOptions = linux.find((step) => step.id === "setup")?.with;
    assert.equal(setupOptions?.job, "verify");
    assert.equal(setupOptions?.["install-chromium"], "both");
    for (const tool of ["dafny", "foundry"]) assert.equal(setupOptions?.[`install-${tool}`], "true");
    const commands = linux.filter((step) => step.run?.startsWith("pnpm "));
    const pushTasks = commands.flatMap(({ run }) => run!.startsWith("pnpm selftest ") ? listed("selftest") : run!.split(" --")[0].split(" ").slice(2));
    assert.deepEqual(pushTasks.sort(), [...listed("verify"), ...targetSelftests.map((task) => `//#${task}`)].sort());
    assert.ok(commands.some(({ run }) => run?.startsWith("pnpm all check ") && run.includes(" -- --frozen")));
    assert.equal(commands.find(({ run }) => run?.includes("//#selftest:diff-fuzz"))?.env?.VIBESTACK_DIFF_FUZZ_COUNT, "500");
    assert.ok(linux.some(({ run }) => run?.includes("prototype-journey.ts") && run.includes('qa run "$project" --all --no-cache') && run.includes(".passing == .total")));
    assert.ok(linux.filter(({ run }) => run?.startsWith("pnpm ") || run?.includes("prototype-journey.ts")).every((step) => !step["continue-on-error"]));
    assert.deepEqual(linux.filter((step) => linuxSteps.some((name) => step.name === name)).map((step) => step.name), linuxSteps);
    const ciJobs: Record<string, { strategy?: { matrix: { include: {name: string; tasks: string}[] } }; steps: { id?: string; uses?: string; name?: string; run?: string; with?: Record<string, string> }[] }> = parseDocument(ciText).toJS().jobs;
    for (const job of Object.keys(required).filter((key) => key !== "verify-check")) {
      const { steps } = ciJobs[job];
      const saved = steps.filter((step) => step.uses === "actions/cache/save@v6").map((step) => step.with?.path);
      assert.ok(saved.includes(".turbo/cache"), `${job} saves its local Turbo cache`);
      assert.ok(steps.some((step) => step.id === "task-timings"), `${job} reports task timings`);
      if (job === "target-web3") {
        const setup = steps.find((step) => step.uses === "./.github/actions/setup");
        assert.equal(setup?.with?.["install-foundry"], "true", "Solidity checks require Foundry");
      }
      if (job === "diff-fuzz-pr") {
        const setup = steps.find((step) => step.uses === "./.github/actions/setup");
        assert.equal(setup?.with?.["install-dafny"], "true", "the differential run requires verification tools");
      }
    }
    const examples = ciJobs["vibestack-example-selftests"].steps;
    assert.ok(examples.some((step) => step.uses === "actions/cache/save@v6" && step.with?.path === "${{ steps.setup.outputs.spec-cache-path }}"));
    const artifacts = examples.find((step) => step.uses === "actions/upload-artifact@v7" && step.with?.name.startsWith("failures-"))?.with;
    assert.ok(artifacts);
    assert.ok(artifacts.name.includes("github.run_attempt"));
    for (const dir of ["test", "tests"]) {
      for (const item of ["counterexamples", "__traces__"]) assert.ok(artifacts.path.trim().split("\n").includes("examples/*/" + dir + "/" + item + "/"));
    }
    for (const task of targetSelftests) {
      assert.ok(ciText.includes(`pnpm ${task}`) || ciText.includes(`//#${task}`), `CI runs ${task}`);
    }
    const each = "the tools each check catches its own kind of mistake";
    const inShards = Object.fromEntries(Object.entries(toolShards).map(([id, shard]) => [`${each} ${shard}`, `selftest:tools:${id}`]));
    const toolText = read(toolSource);
    const registered = toolText.split(/^function /m)
      .filter((block) => /^eachCheck[A-F]?\(\)/.test(block))
      .flatMap((block) => [...block.matchAll(/^  test\("([^"]+)"/gm)].map(([, title]) => title));
    assert.deepEqual(registered.filter((title, index) => registered.indexOf(title) !== index), [], "each check fixture is registered once");
    const titles = (source: string) => [...source.matchAll(/^(?:if \(import\.meta\.main\) )?(?:describe|test)\("([^"]+)"/gm)].map(([, title]) => title);
    const cliTitle = "the tools the command line and what a failed proof leaves to start from";
    assert.ok(toolText.includes(`describe("${cliTitle.slice("the tools ".length)}",`), "the CLI shard selects a registered suite");
    const toolTitles = [...titles(toolText), ...Object.keys(inShards), "a new test", "the tools a new suite",
      `${cliTitle} a new test`, `${each} a new test`];
    const docsTitle = "the documents name what exists";
    const examplesTitle = "the standalone examples";
    assert.deepEqual(titles(read(docsSource)), [docsTitle]);
    assert.deepEqual(titles(read(examplesSource)), [examplesTitle]);
    assert.ok(toolTitles.every((title) => title !== docsTitle && title !== examplesTitle));
    const selectors = selftests.map((task) => {
      const parsed = scripts[task].match(/^node --test --test-(name|skip)-pattern="([^"]+)" (\S+)$/);
      assert.ok(parsed, task);
      const [, kind, pattern, file] = parsed;
      return { task, kind, pattern: new RegExp(pattern), file };
    });
    assert.deepEqual(exampleTasks, exampleDirs.map((name) => `selftest:examples:${name}`));
    const ranBy = (file: string, title: string) => selectors.filter((selector) =>
      selector.file === file && selector.pattern.test(`${title} `) === (selector.kind === "name")).map(({ task }) => task);
    assert.deepEqual(ranBy(docsSource, docsTitle), ["selftest:docs"]);
    const regionSource = "selftest/selftests/checked-regions.ts";
    const regionTitle = "the checked component registry binds each region in a browser";
    assert.deepEqual(titles(read(regionSource)), [regionTitle]);
    assert.deepEqual(ranBy(regionSource, regionTitle), ["selftest:registry"]);
    assert.deepEqual(exampleDirs.map((name) => [name, ranBy(examplesSource, `${examplesTitle} the ${name} example`)]),
      exampleDirs.map((name) => [name, [`selftest:examples:${name}`]]));
    assert.deepEqual(toolTitles.map((title) => [title, ranBy(toolSource, title)]),
      toolTitles.map((title) => [title, [title.startsWith(`${cliTitle} `) ? "selftest:tools:cli" : inShards[title] ?? "selftest:tools:rest"]]));
    const jobs: { task: string; filter?: string; shard?: string }[] = [...read(".github/workflows/ci.yml").matchAll(/^ +tasks: (.+)$(?:\n +filter: '?([^'\n]+)'?$)?(?:\n +shard: (\d+\/\d+)$)?/gm)]
      .flatMap(([, tasks, filter, shard]) => tasks.split(" ").map((task) => ({ task, filter, shard })));
    for (const task of [...exampleTasks, "selftest:registry"]) {
      assert.equal(jobs.filter((job) => job.task === "//#" + task).length, 1, task + " runs once in the example matrix");
    }
    const validShards = (shards: (string | undefined)[]) => {
      if (shards.length === 1 && !shards[0]) return true;
      const total = Number(shards[0]?.split("/")[1]);
      return total === shards.length && shards.every((s) => s !== undefined)
        && new Set(shards).size === total && shards.every((s) => s!.endsWith(`/${total}`) && Number(s!.split("/")[0]) >= 1 && Number(s!.split("/")[0]) <= total);
    };
    const splitOnce = (entries: typeof jobs) => {
      const byFilter = new Map<string | undefined, (string | undefined)[]>();
      for (const { filter, shard } of entries) {
        const list = byFilter.get(filter) ?? [];
        list.push(shard);
        byFilter.set(filter, list);
      }
      if (![...byFilter.values()].every((group) => validShards(group))) return false;
      const filters = [...byFilter.keys()];
      return filters.length === 1
        || filters.length === 2 && filters.every(Boolean) && filters.some((filter) => filters.includes(`!${filter}`));
    };
    assert.deepEqual([...new Set(jobs.map(({ task }) => task))].sort(), listed("verify").sort(), "CI's jobs run the tasks of pnpm verify between them");
    assert.deepEqual(jobs.filter(({ task }) => !splitOnce(jobs.filter((job) => job.task === task))), [],
      "each task of verify runs in one job of CI, or in two whose filters split the packages between them");
    const release = read(".github/workflows/release.yml");
    assert.ok(release.includes('install-foundry: ${{ needs.verification.outputs.verified != \'true\' }}'));
    const releaseJobs = parseDocument(release).toJS().jobs;
    const releaseSteps: (LinuxStep & { if?: string })[] = releaseJobs.release.steps;
    const gateSteps: (LinuxStep & { if?: string })[] = releaseJobs.verification.steps;
    assert.equal(releaseJobs.verification.outputs.tag, "${{ steps.target.outputs.tag }}");
    assert.equal(releaseJobs.verification.outputs.commit, "${{ steps.target.outputs.commit }}");
    assert.equal(gateSteps.find((step) => step.id === "verification")?.env?.RELEASE_COMMIT, "${{ steps.target.outputs.commit }}");
    for (const job of ["native-windows", "release"]) {
      assert.equal(releaseJobs[job].steps[0].with.ref, "${{ needs.verification.outputs.commit }}");
    }
    assert.equal(releaseJobs.release.env.RELEASE_TAG, "${{ needs.verification.outputs.tag }}");
    assert.match(releaseSteps.find((step) => step.run?.includes("vibestack#test:2"))?.run ?? "", / --concurrency=1$/);
    assert.deepEqual(splitJobs.toSorted(), [
      ...["verify", "vibestack-example-selftests", "vibestack-fixture-selftests"].flatMap((job) =>
        ciJobs[job].strategy!.matrix.include.map((entry) => entry.name)),
      ...Object.keys(required).filter((job) => job !== "verify-check"),
    ].sort());
    assert.equal(releaseJobs.verification.outputs.verified, "${{ steps.verification.outputs.verified }}");
    assert.deepEqual(releaseJobs.release.needs, ["verification", "native-windows"]);
    assert.equal(releaseJobs["native-windows"].needs, "verification");
    assert.equal(releaseJobs["native-windows"].if, "needs.verification.outputs.verified != 'true'");
    assert.equal(releaseJobs["native-windows"]["runs-on"], "windows-latest");
    const [checkout, ...native] = releaseJobs["native-windows"].steps as LinuxStep[];
    assert.deepEqual(ciJobs["native-windows"].steps, [
      { ...checkout, with: { "fetch-depth": 2 } },
      ciJobs.changes.steps[1],
      ...native.map((step) => ({ ...step, if: "github.event_name == 'push' || steps.filter.outputs.core == 'true' || steps.filter.outputs.native == 'true'" })),
    ]);
    assert.equal(releaseJobs.release.if.trim().replace(/\s+/g, " "),
      "${{ !cancelled() && needs.verification.result == 'success' && " +
      "((needs.verification.outputs.verified == 'true' && needs.native-windows.result == 'skipped') || " +
      "(needs.verification.outputs.verified != 'true' && needs.native-windows.result == 'success')) }}");
    const journeys = linux.find((step) => step.run?.includes("prototype-journey.ts"))!;
    assert.ok(releaseSteps.some((step) => step.run === journeys.run && step.if === "needs.verification.outputs.verified != 'true'" && !step["continue-on-error"]));
    const gate = "node selftest/selftests/verification.ts ";
    const publish = releaseSteps.find((step) => step.run?.includes("gh release create"));
    assert.ok(publish?.run?.includes('git fetch --no-tags origin "refs/tags/$RELEASE_TAG"\n' +
      'test "$(git rev-parse \'FETCH_HEAD^{commit}\')" = "$(git rev-parse HEAD)"\nset -o pipefail\n' +
      'gh api --paginate --slurp "repos/$GITHUB_REPOSITORY/releases?per_page=100" | GITHUB_REF_NAME="$RELEASE_TAG" ' + gate + 'release-tag\n' +
      'gh release create "$RELEASE_TAG" "$RUNNER_TEMP/release-tarballs"/*.tgz --verify-tag'));
    assert.doesNotMatch(release, /--clobber|gh release (?:upload|delete|edit)/);
    assert.ok(gateSteps.some((step) => step.id === "verification" && step.run === gate + "release" && !step.if && !step["continue-on-error"]));
    assert.ok(releaseSteps.some((step) => step.run === gate + "fallback" && step.if === "needs.verification.outputs.verified != 'true'" && !step["continue-on-error"]));
    assert.deepEqual(fallback.toSorted(), ["check", ...targetSelftests.map((task) => "//#" + task)].sort());
    const apps = ciJobs.verify.strategy?.matrix.include.find((entry) => entry.name === "verify-app-tests");
    const appTests = ["test", "test:browser", "@repo/app#test:deploy"];
    assert.equal(apps?.tasks, appTests.join(" "));
    const lint = listed("lint");
    assert.deepEqual(lint, ["//#lint:js", "//#lint:css"]);
    const options = ["--log-order=stream", "--concurrency=2", "--summarize"];
    assert.deepEqual(fallbackCommands, [
      ["build", "typecheck", ...appTests, ...options],
      ["check", "--only", ...options, "--", "--frozen"],
      [...lint, "//#analyze", ...options],
      [...fallback.filter((task) => task !== "check"), ...options],
    ]);
    for (const [job, tasks] of Object.entries(required)) {
      const item = ciJobs[job === "verify-check" ? "verify" : job];
      const step = item.steps.find((step) => step.id === "verify-tasks");
      assert.equal(step?.name, "Execute required verification", job);
      const matches = job === "verify-check" ? item.strategy?.matrix.include.find((entry) => entry.name === job)?.tasks : step?.run;
      assert.deepEqual(matches?.split(/\s+/).filter((arg) => arg === "check" || arg.startsWith("//#")).map((arg) => arg.replace(/^\/\/#/, "")), tasks, job);
    }
    const releaseSelftests = [
      ...[...release.matchAll(/^ +- run: pnpm all ((?:\/\/#selftest:\S+\s*)+)--only(?: --concurrency=\d+)?$/gm)]
        .flatMap(([, list]) => list.trim().split(/\s+/).map((task) => task.slice(3))),
    ].sort();
    assert.deepEqual(releaseSelftests, selftests.toSorted(), "release runs every selftest shard, docs, and examples with --only");
    const releasePrerequisites = release.match(/^ +- run: pnpm all (.+?)(?: --concurrency=\d+)?$/m)?.[1].split(" ").sort();
    assert.match(scripts.prepare, /^node packages\/vibestack\/src\/spec\.ts gen --install --skip-gen-on-pack vibestack#build(?: |$)/);
    assert.deepEqual(releasePrerequisites, ["create-vibestack#test", "create-vibestack#typecheck", "vibestack#test:1", "vibestack#test:2", "vibestack#test:3", "vibestack#typecheck", "vibestack-studio#test", "vibestack-studio#typecheck"], "release verifies vibestack, studio and create-vibestack before running selftests");
    const fuzz = read(".github/workflows/fuzz.yml");
    const nightly = fuzz.match(/^  vibestack-nightly-check:\n((?: {4}.*\n|\n)*)/m)?.[1] ?? "";
    assert.match(nightly, /task: ["']?\/\/#check["']?/);
    assert.match(nightly, /task: ["']?vibestack-studio#check["']?/);
    assert.match(nightly, /^ +- run: pnpm all \$\{\{ matrix\.task \}\} --only --continue -- --nightly$/m);
    assert.deepEqual(fuzz.match(/^ +shard: \[(.+)\]$/m)?.[1].split(", "), shards.map((task) => task.split(":")[2]), "the nightly run names every shard");
    const turboTasks = JSON.parse(read("turbo.json")).tasks;
    assert.equal(turboTasks["vibestack#checked-ui"].cache, false, "a restored directory can keep deleted UI files");
    assert.equal(turboTasks["vibestack#readme"].cache, false);
    assert.ok(turboTasks["//#selftest:diff-fuzz"].inputs.includes(".cache/toolchain.json"), "the differential oracle runs the Dafny verifier");
    for (const script of [scripts.prepare, scripts.build]) assert.ok(script.split(" ").includes("vibestack#readme"));
    for (const script of [scripts.prepare, scripts.build]) assert.ok(script.split(" ").includes("vibestack#checked-ui"));
    for (const task of targetSelftests) {
      assert.ok(turboTasks[`//#${task}`], `turbo.json defines //#${task}`);
    }
    const plans = async (directory: string, version: string) => {
      const dry = await exec(turbo, ["run", ...targetSelftests.map((task) => `//#${task}`), "--only", "--env-mode=strict", "--dry=json", "--cache=local:w"], project, {
        ...process.env, TURBO_TELEMETRY_DISABLED: "1", CI: "true",
        VIBESTACK_MEMORY_DIR: directory,
        VIBESTACK_KOTLIN_TOOLCHAIN: version, VIBESTACK_SWIFT_TOOLCHAIN: version, VIBESTACK_SOLIDITY_TOOLCHAIN: version,
        VIBESTACK_QUINT_ENGINE: version, VIBESTACK_DIFF_FUZZ_COUNT: "500", VIBESTACK_DIFF_FUZZ_SEED: "1",
      });
      assert.equal(dry.status, 0, dry.stderr);
      const tasks: { taskId: string; inputs: Record<string, string>; hash: string; environmentVariables: { configured: string[]; passthrough: string[] | null } }[] = JSON.parse(dry.stdout).tasks;
      return new Map(tasks.map((task) => [task.taskId.slice(3), task]));
    };
    const [targetPlan, moved, upgraded] = await Promise.all([plans("cache-a", "v1"), plans("cache-b", "v1"), plans("cache-a", "v2")]);
    for (const [name, task] of targetPlan) {
      assert.equal(task.hash, moved.get(name)?.hash, `${name} reuses a result when only the cache path changes`);
      assert.notEqual(task.hash, upgraded.get(name)?.hash, `${name} invalidates on a toolchain upgrade`);
      const env = task.environmentVariables;
      const keys = name === "selftest:targets:ts" ? ["VIBESTACK_QUINT_ENGINE"]
        : name === "selftest:targets:native" ? ["CI", "VIBESTACK_KOTLIN_TOOLCHAIN", "VIBESTACK_SWIFT_TOOLCHAIN"]
        : name === "selftest:targets:web3" ? ["CI", "VIBESTACK_SOLIDITY_TOOLCHAIN"]
        : ["CI", "VIBESTACK_QUINT_ENGINE", "VIBESTACK_DIFF_FUZZ_COUNT", "VIBESTACK_DIFF_FUZZ_SEED"];
      for (const key of keys) {
        assert.ok(env.configured.some((value) => value.startsWith(`${key}=`)), `${name} hashes ${key}`);
      }
      if (name !== "selftest:targets:ts") {
        const key = "VIBESTACK_MEMORY_DIR";
        assert.ok(env.passthrough?.some((value) => value.startsWith(`${key}=`)), `${name} receives ${key} in strict mode`);
      }
    }
    const local = await exec(process.execPath, ["packages/vibestack/src/spec.ts", "tasks", "//#selftest:targets:native", "//#selftest:targets:web3", "//#selftest:diff-fuzz", "--only", "--dry=json", "--cache=local:w"], project, {
      ...process.env, VIBESTACK_SWIFT_TOOLCHAIN: "", VIBESTACK_KOTLIN_TOOLCHAIN: "", VIBESTACK_SOLIDITY_TOOLCHAIN: "",
    });
    assert.equal(local.status, 0, local.stderr);
    const configured: string[] = JSON.parse(local.stdout).tasks.flatMap((task: { environmentVariables: { configured: string[] } }) => task.environmentVariables.configured);
    for (const key of ["VIBESTACK_SWIFT_TOOLCHAIN", "VIBESTACK_KOTLIN_TOOLCHAIN", "VIBESTACK_SOLIDITY_TOOLCHAIN", "VIBESTACK_QUINT_ENGINE"]) {
      assert.ok(configured.some((value) => value.startsWith(key + "=") && value !== key + "="), "local tasks detect " + key);
    }
    const targetInputs = (task: string) => new Set(Object.keys(targetPlan.get(task)!.inputs));
    const ts = tsApi();
    const imports = new Map<string, string[]>();
    for (const task of targetSelftests) {
      const inputs = targetInputs(task);
      const sources = new Set(scripts[task].split(" ").filter((arg) => arg.endsWith(".ts")).map((arg) => `packages/vibestack/${arg}`));
      for (const file of sources) {
        assert.ok(inputs.has(file), `${task} depends on ${file}`);
        if (!imports.has(file)) {
          const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest);
          const local = source.statements.flatMap((statement) => {
            if (!(ts.isImportDeclaration(statement) && !statement.importClause?.isTypeOnly || ts.isExportDeclaration(statement) && !statement.isTypeOnly)) return [];
            const spec = statement.moduleSpecifier;
            return spec && ts.isStringLiteral(spec) && spec.text.startsWith(".") && spec.text.endsWith(".ts")
              ? [path.posix.join(path.posix.dirname(file), spec.text)] : [];
          });
          imports.set(file, local);
        }
        for (const dependency of imports.get(file)!) sources.add(dependency);
      }
      assert.deepEqual([...inputs].filter((file) => file.includes("/.cache/") || file.includes("/node_modules/")), [], task);
    }
    for (const file of ["qa/markup.ts", "qa/stories.ts", "emulate/registry.ts", "emulate/server.ts"]) {
      const readers = targetSelftests.filter((task) => targetInputs(task).has(`packages/vibestack/src/${file}`));
      assert.deepEqual(readers, ["selftest:targets:ts", "selftest:targets:web3"], file);
    }
    for (const task of ["selftest:targets:native", "selftest:targets:web3"]) {
      assert.ok(targetInputs(task).has("packages/vibestack/src/cache.ts"));
      assert.ok(targetInputs(task).has("packages/vibestack/src/targets/stamps.ts"));
    }
    for (const file of tracked.filter((file) => file.startsWith("packages/vibestack/src/targets/test/"))) {
      const readers = targetSelftests.filter((task) => targetInputs(task).has(file));
      const owners = targetSelftests.filter((task) => file.endsWith("/_helpers.ts") || (file.endsWith("/_wire.ts") && task === "selftest:diff-fuzz") || (file.endsWith("/_reference.ts") && (task === "selftest:diff-fuzz" || task === "selftest:targets:ts")) || scripts[task].split(" ").includes(file.slice("packages/vibestack/".length)));
      assert.ok(owners.length > 0, `${file} needs a target test task`);
      assert.deepEqual(readers, owners, file);
      assert.ok(tools.every((hashed) => !hashed.has(file)), `tool shards do not run ${file}`);
    }
    assert.ok(targetInputs("selftest:targets:web3").has("packages/vibestack/src/gen/solidity.ts"));
    assert.ok(!targetInputs("selftest:targets:native").has("packages/vibestack/src/gen/solidity.ts"));
    for (const lang of ["swift", "kotlin"]) {
      const file = "packages/vibestack/src/targets/" + lang + ".ts";
      assert.ok(targetInputs("selftest:targets:native").has(file));
      assert.ok(!targetInputs("selftest:targets:web3").has(file));
    }
    const shardDeps = [...Object.keys(toolShards), "cli"].map((id) => turboTasks[`//#selftest:tools:${id}`].dependsOn.toSorted());
    const restDeps: string[] = turboTasks["//#selftest:tools:rest"].dependsOn.toSorted();
    for (const deps of shardDeps) assert.deepEqual(deps, ["vibestack#build"], "fixture shards only wait for vibestack build artifacts");
    assert.deepEqual(restDeps, ["create-vibestack#build", "vibestack#build", "vibestack-studio#build"], "rest only waits for packaged build artifacts");
    assert.deepEqual(fs.readdirSync(path.join(project, ".github/workflows")).filter((flow) => /\bdevelop\b/.test(read(`.github/workflows/${flow}`).replace(/^ +branches: \[[\w, ]+\]$/gm, ""))), [], "develop is named only where a workflow lists the branches that trigger it");
  });

  test("the site deploys when a repository file it renders changes", () => {
    const inputs: string[] = JSON.parse(read("turbo.json")).tasks["@repo/site#repository"].inputs;
    const sources = inputs.filter((input) => !input.startsWith("!")).map((input) => input.replace("$TURBO_ROOT$/", ""));
    const { on, jobs } = parseDocument(read(".github/workflows/deploy-site.yml")).toJS();
    assert.deepEqual(["push", "pull_request"].map((event) => sources.filter((source) => !on[event].paths.includes(source))), [[], []]);
    const reference = "pnpm --filter @repo/site reference";
    const steps: { run?: string }[] = jobs.verify.steps;
    const setup = steps.find(({ run }) => run?.includes(reference))?.run?.split(reference)[0];
    assert.ok(setup);
    const owners = exampleNames(project).filter((name) => name !== "order" && fs.existsSync(path.join(project, EXAMPLES, name, "pnpm-lock.yaml")));
    assert.deepEqual([...setup.matchAll(/\bexamples\/([\w-]+)/g)].map(([, name]) => name).sort(), owners);
    for (const name of owners) if (fs.existsSync(path.join(project, EXAMPLES, name, "pnpm-workspace.yaml"))) {
      assert.ok(setup.includes(`(cd examples/${name} && pnpm install --frozen-lockfile --ignore-scripts)`), name + " needs its own workspace install before reference extraction");
    }
  });

  test("closed PR verification retires on every CI target branch", () => {
    const ci = parseDocument(read(".github/workflows/ci.yml"));
    const retirement = parseDocument(read(".github/workflows/retire-merged-pr.yml"));
    const ciBranches = ci.getIn(["on", "pull_request", "branches"]);
    const retirementBranches = retirement.getIn(["on", "pull_request", "branches"]);
    const retirementEvents = retirement.getIn(["on", "pull_request", "types"]);
    assert.ok(isSeq(ciBranches) && ciBranches.items.length > 0, "CI declares its pull request branches");
    assert.ok(isSeq(retirementBranches), "retirement declares its pull request branches");
    assert.ok(isSeq(retirementEvents), "retirement declares its pull request events");
    assert.deepEqual(retirementEvents.toJSON(), ["closed"]);
    assert.deepEqual(new Set(retirementBranches.toJSON()), new Set(ciBranches.toJSON()), "retirement and CI cover the same PR branches");
    assert.doesNotMatch(read(".github/workflows/retire-merged-pr.yml"), /pull_request\.merged\s*==\s*true/, "closing an unmerged PR also retires its running CI");
  });

  test("tasks wait for the root's gen where needed; selftest edits keep the CLI build cached, and Studio only reacts to its inputs", async (context) => {
    const scripts = { build: "true", typecheck: "true", test: 'node -p "process.env.CHROME"', "test:browser": "true" };
    const turbo = bin("turbo", project);
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-docs-selftest-")));
    context.after(() => fs.rmSync(root, { recursive: true, force: true }));
    fs.mkdirSync(path.join(root, "template/spec/kit"), { recursive: true });
    fs.mkdirSync(path.join(root, "template/packages/kit"), { recursive: true });
    fs.writeFileSync(path.join(root, "template/spec/kit/index.md"), "# Kit\n");
    fs.writeFileSync(path.join(root, "template/packages/kit/package.json"), JSON.stringify({ name: "@repo/kit", scripts }));
    const initialized = await exec("git", ["init", "-q"], root);
    assert.equal(initialized.status, 0, initialized.stderr);
    for (const { mode, object, file } of await trackedEntries()) {
      const destination = path.join(root, file);
      if (mode === "160000") {
        fs.mkdirSync(destination, { recursive: true });
        const indexed = await exec("git", ["update-index", "--add", "--cacheinfo", mode, object, file], root);
        assert.equal(indexed.status, 0, indexed.stderr);
      } else if (fs.lstatSync(path.join(project, file), { throwIfNoEntry: false })) {
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.cpSync(path.join(project, file), destination, { verbatimSymlinks: true, mode: fs.constants.COPYFILE_FICLONE });
      }
    }
    const patch = "patches/fixture.patch";
    fs.mkdirSync(path.join(root, "patches"), { recursive: true });
    fs.writeFileSync(path.join(root, patch), "a workspace dependency patch\n");
    const staged = await exec("git", ["add", "-A"], root);
    assert.equal(staged.status, 0, staged.stderr);
    const browserPath = path.join(root, "custom browser path");
    const planIn = async (dir: string) => {
      const dry = await exec(turbo, ["run", "build", "typecheck", "test", "test:browser", "vibestack-studio#dev", "//#lint:js", "//#lint:css", "//#analyze", "//#selftest:tools:a", "//#selftest:tools:b", "//#selftest:tools:c", "//#selftest:tools:cli", "//#selftest:tools:d", "//#selftest:tools:e", "//#selftest:tools:f", "//#selftest:tools:rest", "//#selftest:docs", "//#selftest:examples:assistant", "//#selftest:examples:dashboard", "//#selftest:examples:everything-dev", "//#selftest:examples:fullstack", "//#selftest:examples:order", "--dry=json", "--cache=local:w"], dir, { ...process.env, TURBO_TELEMETRY_DISABLED: "1" });
      assert.equal(dry.status, 0, dry.stderr);
      const tasks: { taskId: string; hash: string; command: string; dependencies: string[]; inputs: Record<string, string>; resolvedTaskDefinition: { outputs: string[] } }[] = JSON.parse(dry.stdout).tasks;
      return new Map(tasks.map((task) => [task.taskId, task]));
    };
    const cloneRoot = () => {
      const copy = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-docs-clone-")));
      context.after(() => fs.rmSync(copy, { recursive: true, force: true }));
      fs.cpSync(root, copy, { recursive: true, verbatimSymlinks: true, mode: fs.constants.COPYFILE_FICLONE });
      return copy;
    };
    const [child, tasks, baseExampleKeys] = await Promise.all([
      exec(turbo, ["run", "@repo/kit#test", "--only", "--env-mode=strict", "--cache=local:rw", "--cache-dir=.turbo/cache", "--output-logs=full"], root,
        { ...process.env, CHROME: browserPath, TURBO_TELEMETRY_DISABLED: "1" }),
      planIn(root),
      exampleCheckKeys(root, turbo),
    ]);
    assert.equal(child.status, 0, child.stderr);
    assert.ok(child.stdout.includes(browserPath), child.stdout);
    const repository = "@repo/site#repository";
    const siteInputs = new Set(Object.keys(tasks.get(repository)!.inputs).map((file) => path.posix.join("apps/site", file)));
    const sources = (await trackedEntries()).map((entry) => entry.file)
      .filter((file) => /^(?:(?:apps|packages|examples|selftest|template)\/|package\.json$|pnpm-lock\.yaml$|tsconfig.*\.json$)/.test(file));
    assert.deepEqual(sources.filter((file) => !siteInputs.has(file)), [], "the site reference spans every tracked project and its tests");
    for (const task of ["@repo/site#test", "@repo/site#build"]) assert.ok(tasks.get(task)?.dependencies.includes(repository), task);
    const tools = new Set(toolScripts());
    for (const file of sources.filter((file) => /^packages\/vibestack\/src\/formal-[^/]+\.ts$/.test(file))) {
      assert.ok(tools.has(path.join(project, file)), file + " belongs in the verification cache");
      assert.ok(Object.hasOwn(tasks.get("//#gen")!.inputs, file), file + " changes template generation");
      assert.ok(Object.hasOwn(tasks.get("vibestack-studio#gen")!.inputs, path.posix.relative("packages/studio", file)), file + " changes Studio generation");
    }
    const packaged = tasks.get("vibestack#build")!;
    for (const file of sources.filter((file) => file.startsWith("template/patches/"))) {
      assert.ok(Object.hasOwn(packaged.inputs, path.posix.relative("packages/vibestack", file)), file + " changes the packaged patches");
      assert.ok(packaged.resolvedTaskDefinition.outputs.some((glob) => path.matchesGlob(file.replace("template/", "assets/"), glob)), file + " is restored with a cached build");
    }
    const { version }: { version: string } = JSON.parse(read("packages/vibestack/package.json"));
    assert.equal(parseDocument(read("pnpm-workspace.yaml")).getIn(["catalog", "vibestack"]), version);
    assert.equal(parseDocument(read("template/pnpm-workspace.yaml")).getIn(["catalog", "vibestack"]),
      `https://github.com/SlopDotCash/vibestack/releases/download/v${version}/vibestack-${version}.tgz`);
    for (const owner of ["app", "cli", "design-system", "ui"]) for (const task of ["build", "typecheck"]) {
      const id = `@repo/${owner}#${task}`;
      assert.ok(tasks.get(id)?.dependencies.includes("vibestack#build"), `${id} needs Vibestack ${version} exports`);
    }
    const reach = (id: string, seen = new Set<string>()): Set<string> => {
      for (const dependency of tasks.get(id)!.dependencies) if (!seen.has(dependency)) reach(dependency, seen.add(dependency));
      return seen;
    };
    const real = [...tasks.values()].filter((task) => task.command !== "<NONEXISTENT>" && !task.taskId.endsWith("#gen")).map((task) => task.taskId);
    const makeRunner = (dir: string) => {
      let previousPlan = tasks;
      let previousExampleKeys = baseExampleKeys;
      return {
        append: (file: string, text = "\nMore words.\n") => () => fs.appendFileSync(path.join(dir, file), text),
        changedBy: async (edit: () => void | Promise<void>) => {
          const before = previousPlan;
          await edit();
          previousPlan = await planIn(dir);
          return [...previousPlan].filter(([id, task]) => before.get(id)?.hash !== task.hash).map(([id]) => id).sort();
        },
        examplesChangedBy: async (edit: () => void) => {
          const before = previousExampleKeys;
          edit();
          previousExampleKeys = await exampleCheckKeys(dir, turbo);
          return [...previousExampleKeys].filter(([name, key]) => before.get(name) !== key).map(([name]) => name).sort();
        },
      };
    };
    const studio = (ids: string[]) => ids.filter((id) => tasks.get(id)?.command !== "<NONEXISTENT>" && /^(vibestack-studio#(?!check)|@repo\/(ui#(build|typecheck)|design-system#build)|\/\/#lint:css)/.test(id));
    const selftests = (ids: string[]) => ids.filter((id) => /^(?:\/\/#selftest:|vibestack#(?:build|test)$)/.test(id));
    const vibeDeclared = ["packages", "apps", "template/packages", "template/apps"].flatMap(within)
      .filter((dir) => fs.existsSync(path.join(root, dir, "tsconfig.json")) && read(`${dir}/tsconfig.json`, root).includes(".vibe/declarations"))
      .map((dir) => `${JSON.parse(read(`${dir}/package.json`, root)).name}#typecheck`);
    const [clone1, clone2, clone3] = [cloneRoot(), cloneRoot(), cloneRoot()];
    const r0 = makeRunner(root);
    const r1 = makeRunner(clone1);
    const r2 = makeRunner(clone2);
    const r3 = makeRunner(clone3);
    const order = path.join(EXAMPLES, "order");
    const [
      [patchChanged, prose, selftest, fixture, targetTest],
      [frameworkTest, docsOnly, exampleChecks, readme, prototype, workflow, tokens],
      [independentOwnerChanged, leftovers, exTool, exDocs],
      [exOrderVibe, exOrderLock, exRunTs, exExamplesSrc, exLock],
    ] = await Promise.all([
      (async () => [
        await r0.changedBy(r0.append(patch)),
        await r0.changedBy(r0.append("template/spec/kit/index.md")),
        await r0.changedBy(r0.append(toolSource, "\n")),
        await r0.changedBy(r0.append("selftest/fixtures/door.md")),
        await r0.changedBy(r0.append("packages/vibestack/src/targets/test/solidity.test.ts", "\n")),
      ] as const)(),
      (async () => [
        await r1.changedBy(r1.append("packages/vibestack/src/design/test/design.test.ts", "\n")),
        await r1.changedBy(r1.append(docsSource, "\n")),
        await r1.changedBy(r1.append(examplesSource, "\n")),
        await r1.changedBy(r1.append("README.md")),
        await r1.changedBy(r1.append("template/prototype/index.html", "\n")),
        await r1.changedBy(r1.append("template/.github/workflows/check.yml", "\n")),
        await r1.changedBy(r1.append("template/packages/design-system/tokens.json", "\n")),
      ] as const)(),
      (async () => [
        await r2.changedBy(() => {
          fs.mkdirSync(path.join(clone2, "template/packages/kit/spec"));
          fs.writeFileSync(path.join(clone2, "template/packages/kit/spec/index.md"), "# Standalone kit\n");
        }),
        await r2.changedBy(async () => {
          for (const dir of ["", "template/packages/ui/", "selftest/fixtures/"]) fs.writeFileSync(path.join(clone2, `${dir}.DS_Store`), "\0");
          fs.mkdirSync(path.join(clone2, "template/packages/ui/.cache/vitest/attachments"), { recursive: true });
          fs.writeFileSync(path.join(clone2, "template/packages/ui/.cache/vitest/attachments/failed.png"), "\0");
          assert.equal((await exec("git", ["add", "-A"], clone2)).status, 0);
        }),
        await r2.examplesChangedBy(r2.append(toolSource, "\n")),
        await r2.examplesChangedBy(r2.append(docsSource, "\n")),
      ] as const)(),
      (async () => [
        await r3.examplesChangedBy(r3.append(path.join(order, "src/app.vibe"), "\n")),
        await r3.examplesChangedBy(r3.append(path.join(order, "pnpm-lock.yaml"), "\n")),
        await r3.examplesChangedBy(r3.append("packages/vibestack/src/run.ts", "\n")),
        await r3.examplesChangedBy(r3.append(examplesSource, "\n")),
        await r3.examplesChangedBy(r3.append("pnpm-lock.yaml", "\n")),
      ] as const)(),
    ]);
    assert.ok(patchChanged.includes("//#selftest:tools:rest"));
    assert.ok(targetTest.includes("vibestack#typecheck"));
    assert.deepEqual(targetTest.filter((id) => id === "vibestack#build" || id.startsWith("//#selftest:tools:")), []);
    assert.deepEqual(selftests(docsOnly), ["//#selftest:docs"]);
    assert.deepEqual(selftests(exampleChecks), ["//#selftest:docs", "//#selftest:examples:assistant", "//#selftest:examples:dashboard", "//#selftest:examples:everything-dev", "//#selftest:examples:fullstack", "//#selftest:examples:order", "//#selftest:tools:a"]);
    assert.ok(tokens.includes("vibestack#checked-ui"));
    assert.deepEqual(tasks.get("//#selftest:examples:order")!.dependencies.toSorted(), ["vibestack#build", "vibestack#checked-ui"]);
    assert.deepEqual(selftests(tokens), ["//#selftest:docs", "//#selftest:examples:order", "//#selftest:tools:cli", "//#selftest:tools:e", "//#selftest:tools:rest", "vibestack#test"]);
    assert.deepEqual(selftests(prototype), ["//#selftest:docs", "//#selftest:tools:cli", "//#selftest:tools:rest"]);
    assert.deepEqual(selftests(workflow), ["//#selftest:docs", "//#selftest:tools:cli", "//#selftest:tools:rest"]);
    assert.deepEqual(await r3.examplesChangedBy(r3.append("template/packages/design-system/tokens.json", "\n")), ["order"]);
    assert.deepEqual(await r3.examplesChangedBy(r3.append("template/packages/ui/src/checked.tsx", "\n")), ["order"]);
    const exampleChanges = [exTool, exDocs, exOrderVibe, exOrderLock, exRunTs, exExamplesSrc, exLock];
    const names = exampleNames(root);
    assert.deepEqual(exampleChanges, [[], [], ["order"], ["order"], names, names, names]);
    const checked = path.join(clone1, "packages/vibestack/assets/checked-ui");
    const stale = path.join(checked, "src/stale.tsx");
    fs.mkdirSync(path.dirname(stale), { recursive: true });
    fs.writeFileSync(stale, "");
    const copied = await exec(process.execPath, ["packages/vibestack/scripts/checked-ui.mjs"], clone1);
    assert.equal(copied.status, 0, copied.stderr);
    assert.ok(!fs.existsSync(stale));
    assert.equal(read("tokens.json", checked), read("template/packages/design-system/tokens.json", clone1));
    assert.equal(read("src/checked.tsx", checked), read("template/packages/ui/src/checked.tsx", clone1));
    const packageReadme = path.join(clone1, "packages/vibestack/README.md");
    fs.writeFileSync(packageReadme, "previous readme");
    const refreshed = await exec(process.execPath, ["packages/vibestack/scripts/readme.mjs"], clone1);
    assert.equal(refreshed.status, 0, refreshed.stderr);
    assert.equal(fs.readFileSync(packageReadme, "utf8"), read("README.md", clone1));
    const traceDir = path.join(clone3, order, "test", "__traces__", "bombadil");
    fs.mkdirSync(traceDir, { recursive: true });
    fs.writeFileSync(path.join(traceDir, "prior.json"), "{}");
    assert.equal((await exampleCheckKeys(clone3, turbo, ["order"])).has("order"), false);
    assert.deepEqual({
      notWaiting: real.filter((id) => !reach(id).has("//#gen")).sort(),
      analyzeWaitsFor: tasks.get("//#analyze")!.dependencies.toSorted(),
      lintWaitsFor: vibeDeclared.filter((id) => tasks.get("//#lint:js")!.dependencies.includes(id)),
      devWaitsFor: tasks.get("vibestack-studio#dev")!.dependencies.toSorted(),
      prose: [studio(prose), prose.includes("@repo/kit#test"), prose.includes("//#analyze")],
      readme: [selftests(readme), readme.includes("//#analyze"), readme.filter((id) => id.startsWith("@repo/site#"))],
      selftest: [studio(selftest), selftest.includes("vibestack#build"), ["a", "b", "c", "cli", "d", "e", "f", "rest"].every((shard) => selftest.includes(`//#selftest:tools:${shard}`))],
      fixture: { studio: studio(fixture), build: fixture.includes("vibestack#build"), selftest: fixture.includes("//#selftest:tools:a") },
      frameworkTest: { build: frameworkTest.includes("vibestack#build"), test: frameworkTest.includes("vibestack#test") },
      independentOwner: independentOwnerChanged.includes("//#gen"),
      leftovers,
    }, {
      notWaiting: [
        "//#lint:css", "//#selftest:docs",
        "//#selftest:examples:assistant", "//#selftest:examples:dashboard", "//#selftest:examples:everything-dev", "//#selftest:examples:fullstack", "//#selftest:examples:order",
        "//#selftest:tools:a", "//#selftest:tools:b", "//#selftest:tools:c", "//#selftest:tools:cli", "//#selftest:tools:d", "//#selftest:tools:e", "//#selftest:tools:f", "//#selftest:tools:rest",
        "@repo/cli#typecheck", "@repo/design-system#build", "@repo/site#build", "@repo/site#test", "@repo/site#typecheck", "@repo/ui#typecheck",
        "create-vibestack#build", "create-vibestack#test", "create-vibestack#typecheck",
        "vibestack#build", "vibestack#checked-ui", "vibestack#test", "vibestack#typecheck",
        "vibestack-studio#build", "vibestack-studio#dev", "vibestack-studio#test", "vibestack-studio#typecheck",
      ],
      analyzeWaitsFor: ["//#gen", "@repo/design-system#build", "@repo/ui#gen", "vibestack#build", "vibestack-studio#gen"],
      lintWaitsFor: vibeDeclared, devWaitsFor: tasks.get("vibestack-studio#build")!.dependencies.toSorted(), prose: [[], true, true], readme: [["//#selftest:docs", "//#selftest:tools:rest"], false, ["@repo/site#build", "@repo/site#repository", "@repo/site#test"]], selftest: [[], false, true],
      fixture: { studio: ["vibestack-studio#test"], build: false, selftest: true },
      frameworkTest: { build: false, test: true },
      independentOwner: true, leftovers: [],
    }, "the owners' tasks, @repo/kit's among them, wait for the root's gen, and install's vibestack#build does not, so `gen --if-valid` after it keeps a half-edited spec from failing install");

  });

  test("prior proof exclusions cannot preserve stale generation and build keys", () => verifyGenerationInputs(project));
});

async function verifyGenerationInputs(root: string) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-gen-inputs-")));
  const tempDirs = [base];
  try {
    for (const file of [".nvmrc", "tsconfig.base.json"]) fs.cpSync(path.join(root, file), path.join(base, file));
    fs.cpSync(path.join(root, "template/package.json"), path.join(base, "package.json"));
    fs.cpSync(path.join(root, "template/pnpm-workspace.yaml"), path.join(base, "pnpm-workspace.yaml"));
    fs.cpSync(path.join(root, "template/turbo.json"), path.join(base, "turbo.json"));
    fs.mkdirSync(path.join(base, "spec/kit"), { recursive: true });
    fs.mkdirSync(path.join(base, "packages/kit"), { recursive: true });
    fs.mkdirSync(path.join(base, "apps/app"), { recursive: true });
    fs.mkdirSync(path.join(base, "packages/ui"), { recursive: true });
    fs.writeFileSync(path.join(base, "spec/kit/index.md"), "# Kit\n");
    fs.writeFileSync(path.join(base, "spec/kit/index.proof.dfy"), "lemma One() {}\n");
    fs.writeFileSync(path.join(base, "packages/kit/package.json"), JSON.stringify({ name: "@repo/kit", scripts: { build: "true", typecheck: "true", test: "true" } }));
    fs.writeFileSync(path.join(base, "apps/app/package.json"), JSON.stringify({ name: "@repo/app", scripts: { build: "true" } }));
    fs.writeFileSync(path.join(base, "packages/ui/package.json"), JSON.stringify({ name: "@repo/ui", scripts: { build: "true" } }));
    fs.cpSync(path.join(root, "packages/vibestack/src"), path.join(base, "packages/vibestack/src"), { recursive: true, mode: fs.constants.COPYFILE_FICLONE });
    fs.symlinkSync(path.join(project, "node_modules"), path.join(base, "node_modules"), "dir");
    const gitInit = await exec("git", ["init", "-q"], base);
    assert.equal(gitInit.status, 0, gitInit.stderr);
    const gitAdd = await exec("git", ["add", "-A"], base);
    assert.equal(gitAdd.status, 0, gitAdd.stderr);

    const cloneConsumer = () => {
      const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "spec-gen-inputs-case-")));
      tempDirs.push(dir);
      fs.cpSync(base, dir, { recursive: true, verbatimSymlinks: true, mode: fs.constants.COPYFILE_FICLONE });
      return dir;
    };
    const generationPlan = async (consumer: string, options: string[] = [], env: NodeJS.ProcessEnv = {}, direct = false) => {
      const command = direct ? ["run"] : [path.join(consumer, "packages/vibestack/src/spec.ts"), "tasks"];
      const dry = await exec(direct ? bin("turbo", project) : process.execPath, [...command, "//#gen", "@repo/kit#build", "//#lint:css", "--dry=json", "--cache=local:w", ...options], consumer, {
        ...process.env, TURBO_TOKEN: "", TURBO_ROOT_TURBO_JSON: undefined, GITHUB_ACTIONS: "true", GITHUB_JOB: "verify", GITHUB_WORKSPACE: consumer,
        GITHUB_REPOSITORY: "lalalune/vibestack", GITHUB_WORKFLOW_REF: "lalalune/vibestack/.github/workflows/ci.yml@refs/heads/main", ...env,
      });
      assert.equal(dry.status, 0, dry.stderr);
      const tasks: { taskId: string; hash: string; resolvedTaskDefinition: { cache: boolean; env: string[] } }[] = JSON.parse(dry.stdout).tasks;
      const generation = tasks.find(({ taskId }) => taskId === "//#gen");
      const build = tasks.find(({ taskId }) => taskId === "@repo/kit#build");
      const css = tasks.find(({ taskId }) => taskId === "//#lint:css");
      assert.ok(generation && build && css);
      assert.ok(build.resolvedTaskDefinition.cache);
      return { gen: generation.hash, build: build.hash, css: css.hash, cssEnv: css.resolvedTaskDefinition.env };
    };
    const changed = (before: { gen: string; build: string }, after: { gen: string; build: string }, file: string) => {
      assert.notEqual(after.gen, before.gen, `generation key for ${file}`);
      assert.notEqual(after.build, before.build, `dependent build key for ${file}`);
    };
    const prior = "prior turbo.jsonc";
    const selected = ["--root-turbo-json", prior];
    const customEnv = ["PRIOR_PROOF_TEST"];
    const writePriorConfig = (consumer: string, extraInputs: string[]) => {
      const config = JSON.parse(read("turbo.json", consumer));
      config.tasks["//#gen"].inputs.push(...extraInputs);
      config.tasks["//#lint:css"].env = customEnv;
      fs.writeFileSync(path.join(consumer, prior), JSON.stringify(config).replace(/^{/, "{\n// The project selects this config.\n"));
    };

    const jobs: (() => Promise<void>)[] = [
      ...[true, false].map((direct) => async () => {
        const consumer = cloneConsumer();
        if (!direct) {
          const config = JSON.parse(read("turbo.json", consumer));
          const gen = config.tasks["//#gen"];
          gen.inputs = gen.inputs.filter((file: string) => file !== "vibestack.json" && !file.includes("foundry.toml"));
          fs.writeFileSync(path.join(consumer, "turbo.json"), JSON.stringify(config));
        }
        const plan = () => generationPlan(consumer, [], { GITHUB_ACTIONS: undefined }, direct);
        const configure = (react: boolean) => fs.writeFileSync(path.join(consumer, "vibestack.json"), JSON.stringify({
          mode: "typescript", spec: { owners: { kit: { dir: "packages/kit", lang: "ts", faces: { react } }, app: { dir: "apps/app", lang: "swift" } } },
        }));
        configure(false);
        const original = await plan();
        configure(true);
        const withReact = await plan();
        changed(original, withReact, "vibestack.json owner faces");
        fs.writeFileSync(path.join(consumer, "packages/kit/foundry.toml"), '[profile.default]\nsrc = "src"\n');
        const withManifest = await plan();
        changed(withReact, withManifest, "packages/kit/foundry.toml");
        const member = "apps/app/Package.swift";
        fs.writeFileSync(path.join(consumer, member), "import PackageDescription\n");
        const withMember = await plan();
        changed(withManifest, withMember, member);
        assert.equal(withMember.css, original.css);
      }),
      async () => {
        const consumer = cloneConsumer();
        const canonical = await generationPlan(consumer);
        fs.appendFileSync(path.join(consumer, "spec/kit/index.proof.dfy"), "lemma Two() {}\n");
        assert.deepEqual(await generationPlan(consumer), canonical);
        fs.appendFileSync(path.join(consumer, "spec/kit/index.md"), "\nThis is still the kit.\n");
        changed(canonical, await generationPlan(consumer), "spec/kit/index.md");
      },
      async () => {
        const consumer = cloneConsumer();
        writePriorConfig(consumer, ["!spec/**/*.proof.dfy"]);
        const rootOnly = await generationPlan(consumer, selected);
        assert.deepEqual(rootOnly.cssEnv, customEnv);
        fs.appendFileSync(path.join(consumer, "spec/kit/index.proof.dfy"), "lemma Three() {}\n");
        assert.deepEqual(await generationPlan(consumer, selected), rootOnly);
        const standalone = path.join(consumer, "packages/kit/spec");
        fs.mkdirSync(standalone);
        changed(rootOnly, await generationPlan(consumer, selected), "empty packages/kit/spec with only the root proof exclusion");
        fs.rmdirSync(standalone);
        assert.deepEqual(await generationPlan(consumer, selected), rootOnly);
      },
      ...(["spec/kit", "apps/app/spec", "packages/ui/spec"] as const).map((area) => async () => {
        const consumer = cloneConsumer();
        writePriorConfig(consumer, ["!spec/**/*.proof.dfy", "!apps/*/spec/**/*.proof.dfy", "!packages/*/spec/**/*.proof.dfy"]);
        const attached = await generationPlan(consumer, selected);
        const file = `${area}/old.proof.dfy/model.md`;
        fs.mkdirSync(path.dirname(path.join(consumer, file)), { recursive: true });
        fs.writeFileSync(path.join(consumer, file), "# Hidden model\n");
        const before = await generationPlan(consumer, selected);
        changed(attached, before, file);
        fs.appendFileSync(path.join(consumer, file), "\nA second version of this model.\n");
        const after = await generationPlan(consumer, selected);
        changed(before, after, file);
        assert.deepEqual(after.cssEnv, customEnv);
        if (area === "spec/kit") {
          const [eqFlag, envVar, cwdFlag] = await Promise.all([
            generationPlan(consumer, [`--root-turbo-json=${prior}`]),
            generationPlan(consumer, [], { TURBO_ROOT_TURBO_JSON: prior }),
            generationPlan(consumer, [...selected, "--cwd=packages/kit"]),
          ]);
          assert.deepEqual(eqFlag, after);
          assert.deepEqual(envVar, after);
          assert.deepEqual(cwdFlag, after);
        }
      }),
      ...([{ pregen: "node -e 0" }, { gen: "node custom-generator.mjs" }] as const).map((override) => async () => {
        const consumer = cloneConsumer();
        writePriorConfig(consumer, ["!spec/**/*.proof.dfy", "!apps/*/spec/**/*.proof.dfy", "!packages/*/spec/**/*.proof.dfy"]);
        const manifest = JSON.parse(read("package.json", consumer));
        fs.writeFileSync(path.join(consumer, "package.json"), JSON.stringify({ ...manifest, scripts: { ...manifest.scripts, ...override } }));
        const attached = await generationPlan(consumer, selected);
        fs.mkdirSync(path.join(consumer, "packages/kit/spec"));
        changed(attached, await generationPlan(consumer, selected), "a generation task with a project-defined command or hook");
      }),
    ];
    await runPool(Math.min(8, Math.max(4, os.availableParallelism() * 2)), jobs);
  } finally {
    for (const dir of tempDirs) fs.rmSync(dir, { recursive: true, force: true });
  }
}
