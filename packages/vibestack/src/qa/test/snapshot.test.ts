import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { declarations } from "../../gen/declarations.ts";
import { GENERATED_AGENT_DIRECTORIES, GENERATED_AGENT_IGNORES, linkProjectAgents } from "../../skill-links.ts";
import { digest } from "../../util.ts";
import { readSpecs } from "../../parse.ts";
import { computeStoryFingerprint, planQa, recordQaReceipt, recordQaReceipts, scanQa } from "../cache.ts";
import { runQaCommand } from "../cli.ts";
import { requirementsOf } from "../requirements.ts";
import { currentEvidence, indexedRequirements, observeInvariants, publishDeclarations, recordEvidence, SNAPSHOT_PATH } from "../snapshot.ts";
import { discoverStories } from "../stories.ts";

const projects: string[] = [];
afterEach(() => {
  for (const root of projects.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

const story = 'spec/index.md, "Story: Submit"';
const helper = "# Limits\n\n## Domain\n\n### Threshold\n\nA positive amount.\n\n```quint\npure def enough(n: int): bool = n > 0\n```\n";
const view = `// ${story}
import { label } from "@label";
import "./base.css";
import "./link";
export const Submit = () => <button data-story='${story}' data-quint="submit">{label}</button>;
`;

function fixture() {
  const parent = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "qa-dependencies-")));
  projects.push(parent);
  const root = path.join(parent, "project");
  const put = (file: string, data: string) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), data);
  };
  const remove = (file: string) => fs.unlinkSync(path.join(root, file));
  put("package.json", '{"name":"sample"}');
  put("tsconfig.json", '{"compilerOptions":{"paths":{"@label":["./src/first.ts"]}}}');
  put("spec/index.md", '# Example\n\n## Domain\n\n### Imports\n\n```quint\nimport limits.* from "./limits"\n```\n\n## Story: Submit\n\n### Positive only\n\n```quint\npure def submit(n: int): bool = enough(n)\n```\n');
  put("spec/limits.md", helper);
  put("spec/other.md", "# Other\n\n## Story: Other\n\n### Independent\n\n```quint\npure val other = 1\n```\n");
  put("src/Submit.tsx", view);
  put("src/first.ts", 'export const label = "Submit";');
  put("src/second.ts", 'export const label = "Pay";');
  fs.symlinkSync("first.ts", path.join(root, "src/link.ts"));
  put("src/base.css", '@import "./theme/palette.css";\n@source "../generated";\n@source not "../generated/**/*.meta.tsx";');
  put("src/theme/palette.css", '@import "./deep/colors.css";');
  put("src/theme/deep/colors.css", "@theme { --color-accent: red; }");
  put("generated/button.html", '<button class="text-accent"></button>');
  put("test/submit.test.ts", `// ${story}\nimport { it, expect } from "vitest";\nit("submits", () => expect(2).toBe(2));`);
  const disk = () => JSON.parse(fs.readFileSync(path.join(root, SNAPSHOT_PATH), "utf8"));
  const plan = (branch = "main") => {
    const result = planQa(root, { branch });
    expect(result.shadow).toMatchObject({ published: true, matches: true });
    expect(result.stories.map((entry) => entry.fingerprint)).toEqual(
      discoverStories(root).map((item) => computeStoryFingerprint(root, item).fingerprint));
    return result;
  };
  return { root, put, remove, plan, disk };
}

it("checks nested themes, generated Tailwind members, new and removed files against full resolution", () => {
  const { plan, put, remove, disk } = fixture();
  expect(plan().shadow?.fallback).toBe("cold");
  expect(plan().shadow?.work).toMatchObject({ full: 2, candidates: 0 });
  expect(disk().data.styles["src/theme/deep/colors.css"].tokens[0][0]).toBe("--color-accent");
  expect(disk().data.reverse["src/theme/deep/colors.css"]).toContain("src/theme/palette.css");
  const only = () => expect(plan().shadow?.full).toEqual([story]);
  put("src/theme/deep/colors.css", "@theme { --color-accent: green; }");
  only();
  put("generated/button.html", '<button class="text-muted"></button>');
  only();
  put("generated/extra.tsx", "export const size = 'p-2';");
  only();
  remove("generated/extra.tsx");
  only();
  put("generated/test.meta.tsx", "export const example = 'p-1';");
  expect(plan().shadow?.full).toEqual([]);
  put("data.unknown", "external input");
  expect(plan().shadow?.fallback).toBe("unknown input");
  put("design/tokens.json", '{"color":"red"}');
  put("design/generated/theme.css", "@theme { --color-accent: red; }");
  only();
  put("design/tokens.json", '{"color":"blue"}');
  only();
  put("src/base.css", '@import "./unresolved.css";');
  expect(plan().shadow?.fallback).toBe("unresolved dependency");
});

function styleFixture() {
  const { root, plan, put, remove } = fixture();
  const current = () => plan().stories.find((entry) => entry.story.id === story)!;
  const pass = () => {
    recordQaReceipt(root, { storyId: story, branch: "main", status: "pass", fingerprint: current().fingerprint, testFiles: ["test/submit.test.ts"] });
    expect(current().status).toBe("cached");
  };
  return { root, put, remove, pass, current };
}

it("keeps QA current across ignored proof scratch changes and observes explicit sources and ignore overrides", () => {
  const { root, put, remove, pass, current } = styleFixture();
  put("src/generated/theme.css", '@import "tailwindcss";');
  put("src/base.css", '@import "./generated/theme.css";\n@source "./";');
  put("gen/package.json", '{"type":"module"}\n');
  const trace = "gen/traces/result.json";
  put(".gitignore", "gen/\n!.env.example");
  put(trace, '"w-[129px]"');
  const proof = "gen/proof/pay";
  put(proof + "/pay.dfy", '"w-[130px]"');
  pass();
  const scratch = ["audit/pay.dfy", "verify/pay.dfy", "gen/pay.ts", "check/lemmascript.json", "imported/tsconfig.json", "isolated/pay.isolated.dfy", "alone/pay.alone.dfy",
    ...["audit", "verify", "isolated", "alone"].map((stage) => stage + "/proof_lib.doo")];
  for (const file of scratch) put(proof + "/" + file, '"w-[131px]"');
  expect(current().status).toBe("cached");
  pass();
  const cold = current().fingerprint;
  for (const file of scratch) remove(proof + "/" + file);
  for (const dir of ["audit", "verify"]) fs.rmdirSync(path.join(root, proof, dir));
  expect(current()).toMatchObject({ status: "cached", fingerprint: cold });
  const audit = proof + "/audit/pay.dfy";
  for (const file of [proof + "/pay.dfy", proof + "/audit/card.html", proof + "/audit/other.dfy", proof + "/audit/other.doo", proof + "/proof_lib.doo"]) {
    pass();
    put(file, '"w-[132px]"');
    expect(current().status).toBe("stale");
  }
  put("../.ignore", "!project/gen/");
  pass();
  put(audit, '"w-[138px]"');
  expect(current().status).toBe("stale");
  pass();
  put("../.ignore", "gen/");
  expect(current().status).toBe("stale");
  remove("../.ignore");
  put(".ignore", "!gen/");
  pass();
  put(audit, '"w-[134px]"');
  expect(current().status).toBe("stale");
  pass();
  put(trace, '"w-[132px]"');
  expect(current().status).toBe("stale");
  pass();
  put(".ignore", "gen/");
  expect(current().status).toBe("stale");
  remove(".ignore");
  put("src/base.css", '@import "tailwindcss";\n@source "../gen/proof/**/*.dfy";');
  pass();
  put(proof + "/check/pay.ts", '"w-[135px]"');
  expect(current().status).toBe("stale");
  pass();
  put(audit, '"w-[136px]"');
  expect(current().status).toBe("stale");
  put("src/theme/palette.css", '@import "tailwindcss";');
  put("src/base.css", '@import "./theme/palette.css";\n@source "../gen/example.ts";');
  pass();
  put(audit, '"w-[137px]"');
  expect(current().status).toBe("stale");
  put("src/base.css", '@import "tailwindcss";\n@source "../gen/proof/**/proof_lib.doo";');
  pass();
  put(proof + "/verify/proof_lib.doo", '"w-[139px]"');
  expect(current().status).toBe("stale");
});

it("reuses an implicit Tailwind scan after linking a starter and checks the actual tool inputs", () => {
  const { root, put, remove, pass, current } = styleFixture();
  put("src/base.css", '@import "tailwindcss";');
  put(".gitignore", GENERATED_AGENT_IGNORES.join("\n"));
  put("AGENTS.md", "Check the app.");
  const skill = ".agents/skills/prove/SKILL.md";
  const manifest = ".agents/.vibestack-manifest.json";
  const hook = ".codex/hooks.json";
  for (const file of [skill, manifest, hook, ".agents/claude-settings.json"]) put(file, "{}");
  fs.mkdirSync(path.join(root, ".muse/skills"), { recursive: true });
  linkProjectAgents(root);
  expect(fs.existsSync(path.join(root, ".muse/skills/prove/SKILL.md"))).toBe(true);
  for (const agent of GENERATED_AGENT_DIRECTORIES) expect(fs.existsSync(path.join(root, agent, "skills"))).toBe(true);
  pass();
  for (const file of [skill, manifest, hook]) {
    put(file, '"w-[117px]"');
    expect(current().status).toBe("stale");
    pass();
  }
  put(".claude/worktrees/copy/card.html", "test");
  expect(current().status).toBe("cached");
  put("src/base.css", '@import "tailwindcss" source(none);\n@source "../.claude/worktrees";');
  expect(current().reason).toBe("unresolved style input in src/base.css");
  put("src/base.css", '@import "tailwindcss";');
  remove(".codex/skills");
  for (const target of ["../../outside", "skills"]) {
    fs.symlinkSync(target, path.join(root, ".codex/skills"), "dir");
    expect(current().reason).toBe("unresolved style input in src/base.css");
    remove(".codex/skills");
  }
});

it("tracks Tailwind inputs beneath local directory links and refuses unresolved sources", () => {
  const { root, put, remove, pass, current } = styleFixture();
  const source = (pattern: string) => put("src/base.css", '@import "tailwindcss" source(none);\n@source "../' + pattern + '";');
  const alias = (target: string) => fs.symlinkSync(target, path.join(root, "alias"), "dir");
  put("gen/package.json", '{"type":"module"}\n');
  put(".gitignore", "gen/\n");
  const proof = "gen/proof/pay/verify/pay.dfy";
  put(proof, '"w-[130px]"');
  alias("gen");
  source("alias/**/*.dfy");
  pass();
  put(proof, '"w-[131px]"');
  expect(current().status).toBe("stale");
  remove("alias");
  const card = "cards/sub/card.html";
  put(card, '"w-[132px]"');
  alias("cards");
  const patterns = ["alias/sub/card.html", "alias/sub/*.html", "alias/**/*", "{alias,src}/**/*.html", "alias/{sub,icons}", "cards/{sub,icons}"];
  if (process.platform === "darwin" || process.platform === "win32") patterns.push("ALIAS/SUB/card.html", "CARDS/SUB/card.html");
  for (const pattern of patterns) {
    source(pattern);
    pass();
    put(card, JSON.stringify(pattern));
    expect(current().status).toBe("stale");
  }
  source("alias/sub/*.html");
  pass();
  put("cards/sub/other.txt", "unrelated");
  expect(current().status).toBe("cached");
  put("cards/.gitignore", "sub/");
  expect(current().status).toBe("stale");
  pass();
  put("other/sub/card.html", '"w-[134px]"');
  remove("alias");
  alias("other");
  expect(current().status).toBe("stale");
  pass();
  remove("alias");
  alias("../outside");
  expect(current().status).toBe("stale");
  source("icons/*.html");
  pass();
  put("../outside/sub/card.html", '"w-[136px]"');
  expect(current().status).toBe("cached");
  remove("alias");
  alias("cards");
  source("alias/**/*.html");
  pass();
  put("cards/dist/card.html", '"w-[137px]"');
  expect(current()).toMatchObject({ status: "stale", reason: "unresolved style input in src/base.css" });
  source("icons/*.html");
  pass();
  put("src/base.css", '@import "tailwindcss";');
  expect(current().status).toBe("stale");
  remove("alias");
  expect(current().reason).toBe("unresolved style input in src/base.css");
  put(".gitignore", "gen/\ndist/\n");
  pass();
  put("cards/dist/card.html", '"w-[138px]"');
  expect(current().status).toBe("cached");
  put(".ignore", "!cards/dist/");
  expect(current().reason).toBe("unresolved style input in src/base.css");
});

it("invalidates a passing QA result for implicit and explicit Tailwind sources", () => {
  const { root, put, remove, pass, current } = styleFixture();
  const card = "cards/size.html";
  put("src/base.css", '@import "tailwindcss";\n@source "./";\n@source not "../ignored";');
  pass();
  put(card, '<p class="w-[117px]"></p>');
  expect(current().status).toBe("stale");
  pass();
  put("ignored/size.html", '<p class="w-[128px]"></p>');
  expect(current().status).toBe("cached");
  put(card, '<p class="w-[129px]"></p>');
  expect(current().status).toBe("stale");
  pass();
  remove(card);
  expect(current().status).toBe("stale");
  put("gen/package.json", '{"type":"module"}\n');
  const trace = "gen/traces/result.json";
  put(".gitignore", "gen/\n!.env.example");
  put(trace, '"w-[117px]"');
  pass();
  put(trace, '"w-[129px]"');
  expect(current().status).toBe("cached");
  put("vite.config.ts", 'export default defineConfig({ root: "src/web", plugins: [...tools()] });');
  pass();
  put(trace, '"w-[130px]"');
  expect(current().status).toBe("cached");
  for (const [index, config] of ['{ root: "gen/traces" }', '{ root: "src/../gen/traces" }', "{ ...options }", '{ ["ro"+"ot"]: base }', "options"].entries()) {
    put("vite.config.ts", "export default " + config + ";");
    pass();
    put(trace, JSON.stringify("w-[" + (135 + index) + "px]"));
    expect(current().status).toBe("stale");
  }
  remove("vite.config.ts");
  put(".gitignore", "gen/\n!gen/");
  expect(current().status).toBe("stale");
  pass();
  put(trace, '"w-[130px]"');
  expect(current().status).toBe("stale");
  put(".gitignore", "gen/\ntest-output/");
  put("test-output/card.html", '<p class="w-[115px]"></p>');
  pass();
  put("test-output/card.html", '<p class="w-[116px]"></p>');
  expect(current().status).toBe("stale");
  put("gen/.gitignore", "!traces/");
  pass();
  put(trace, '"w-[133px]"');
  expect(current().status).toBe("stale");
  remove("gen/.gitignore");
  put(".gitignore", "/gen/");
  put("src/base.css", '@import "tailwindcss";\n@source "../gen/traces";');
  pass();
  put(trace, '"w-[131px]"');
  expect(current().status).toBe("stale");
  for (const pattern of ["../gen", "../gen/**/*.json"]) {
    put("src/base.css", '@import "tailwindcss" source(none);\n@source "' + pattern + '";');
    put(".gitignore", "gen/");
    pass();
    put(".gitignore", "gen/traces/");
    expect(current().status).toBe("stale");
    pass();
    put(".gitignore", "gen/");
    expect(current().status).toBe("stale");
  }
  remove(".gitignore");
  put("src/base.css", '@import "tailwindcss" source(none);\n@source "../cards";');
  pass();
  put("other/size.html", '<p class="w-[132px]"></p>');
  expect(current().status).toBe("cached");
  put("cards/size.astro", '<p class="w-[133px]"></p>');
  expect(current().status).toBe("stale");
  for (const name of ["cards/size", "cards/size.njk"]) {
    put(name, '<p class="w-[135px]"></p>');
    pass();
    put(name, '<p class="w-[136px]"></p>');
    expect(current().status).toBe("stale");
  }
  pass();
  put("cards/generated/card.astro", '"w-[137px]"');
  expect(current().status).toBe("stale");
  pass();
  put("cards/generated/output", '"w-[138px]"');
  expect(current().status).toBe("stale");
  pass();
  put("cards/.cache/size", '"w-[139px]"');
  expect(current().reason).toBe("unresolved style input in src/base.css");
  put("src/base.css", '@import "tailwindcss" source(none);\n@source "../cards";\n@source not "../cards/.cache";\n@source not "../cards/generated";');
  pass();
  for (const file of ["other/size.njk", "cards/.env", "cards/.cache/size", "cards/generated/output"]) put(file, "private");
  expect(current().status).toBe("cached");
  put(".gitignore", "cards/");
  put("other/.gitignore", "size.html");
  expect(current().status).toBe("cached");
  put(".gitignore", "other/\ncards/missing.md");
  expect(current().status).toBe("cached");
  put(".gitignore", "cards/size.astro");
  expect(current().status).toBe("stale");
  put(".gitignore", "*.astro");
  expect(current().status).toBe("stale");
  put(".gitignore", "/size.astro");
  expect(current().status).toBe("cached");
  put(".gitignore", "cards/");
  expect(current().status).toBe("cached");
  put("cards/.gitignore", "size.njk");
  expect(current().status).toBe("stale");
  pass();
  put("cards/.gitignore", "size.astro");
  expect(current().status).toBe("stale");
  pass();
  remove("cards/.gitignore");
  expect(current().status).toBe("stale");
  pass();
  fs.symlinkSync("../../outside", path.join(root, "cards/.gitignore"));
  expect(current().status).toBe("stale");
  remove("cards/.gitignore");
  expect(current().status).toBe("cached");
  fs.symlinkSync("../../outside", path.join(root, "cards/link"));
  expect(current().status).toBe("stale");
  remove("cards/link");
  expect(current().status).toBe("cached");
  for (const pattern of ["../cards/.env", "../cards/.env*", "../cards/.*"]) {
    put("src/base.css", '@import "tailwindcss" source(none);\n@source "' + pattern + '";');
    expect(current().reason).toBe("unresolved style input in src/base.css");
    const snapshot = JSON.parse(fs.readFileSync(path.join(root, SNAPSHOT_PATH), "utf8"));
    expect(Object.hasOwn(snapshot.data.inputs.files, "cards/.env")).toBe(false);
  }
});

it("indexes body changes independently of imported prose, bindings, aliases and symlinks", async () => {
  const { root, put, plan, disk, remove } = fixture();
  const initial = plan();
  expect(initial.stories[0].trackedFiles).toContain("src/first.ts");
  const meaning = () => disk().data.requirements.find((spec: { name: string }) => spec.name === "index").rules.at(-1).hash;
  const before = meaning();
  put("spec/limits.md", helper.replace("positive", "strictly positive"));
  expect(plan().shadow?.full).toEqual([story]);
  expect(meaning()).toBe(before);
  put("spec/limits.md", helper.replace("> 0", "> 1"));
  expect(plan().shadow?.full).toEqual([story]);
  expect(meaning()).not.toBe(before);
  put("tsconfig.json", '{"compilerOptions":{"paths":{"@label":["./src/second.ts"]}}}');
  expect(plan().shadow?.fallback).toBe("resolver, branch or tools");
  expect(disk().data.imports["src/Submit.tsx"]).toContain("src/second.ts");
  expect(disk().data.misses).toContain("src/link");
  remove("src/link.ts");
  fs.symlinkSync("second.ts", path.join(root, "src/link.ts"));
  expect(plan().shadow?.full).toEqual([story]);
  expect(disk().data.inputs.links["src/link.ts"]).toBe("src/second.ts");
  put("src/Submit.tsx", view.replace('data-quint="submit"', 'data-quint="missing"'));
  const result = plan();
  expect(result.shadow?.full).toEqual([story]);
  let json = "";
  await runQaCommand(["trace", "--json", "--branch", "main"], root, { stdout: (chunk) => { json += chunk; } });
  const trace = JSON.parse(json);
  expect(trace.stories[0].rules[0]).toMatchObject({ hash: meaning(), references: ["limits::enough"] });
  expect(trace.stories[0].qa.fingerprint).toBe(result.stories[0].fingerprint);
  expect(trace.problems.join(" ")).toContain("missing");
  expect(trace.shadow).toMatchObject({ matches: true, published: false });
});

it("refuses concurrent edits and stale publishers, recovers after an interrupted or corrupt write", () => {
  const { root, put, disk, plan } = fixture();
  plan();
  const original = disk().hash;
  const first = scanQa(root, "main");
  put("src/first.ts", 'export const label = "Send";');
  expect(first.publish([], true)).toMatchObject({ current: false, published: false });
  expect(first.publish()?.published).toBe(false);
  expect(disk().hash).toBe(original);
  const stale = scanQa(root, "another");
  plan();
  expect(stale.publish()?.published).toBe(false);
  put(SNAPSHOT_PATH + ".tmp", "{");
  expect(plan().shadow?.work.candidates).toBe(0);
  put(SNAPSHOT_PATH, "{");
  expect(plan().shadow?.fallback).toBe("cold");
  const { data } = disk();
  delete data.identity;
  data.reverse = { "src/Submit.tsx": [42] };
  data.identity = digest(JSON.stringify(data));
  put(SNAPSHOT_PATH, JSON.stringify({ schema: disk().schema, hash: digest(JSON.stringify(data)), data }));
  expect(plan().shadow?.fallback).toBe("cold");
  expect(plan("another").shadow?.fallback).toBe("resolver, branch or tools");
  put("turbo.json", '{"tasks":{"test":{"env":["QA_EXAMPLE"]}}}');
  plan("another");
  const environment = process.env.QA_EXAMPLE;
  try {
    const runtime = scanQa(root, "another");
    process.env.QA_EXAMPLE = environment + "-changed";
    expect(runtime.publish()?.published).toBe(false);
    expect(plan("another").shadow?.fallback).toBe("resolver, branch or tools");
  } finally {
    if (environment === undefined) delete process.env.QA_EXAMPLE;
    else process.env.QA_EXAMPLE = environment;
  }
  plan("another");
  const changedTools = scanQa(root, "another");
  put("node_modules/vitest/package.json", '{"version":"999.0.0"}');
  expect(changedTools.publish()?.published).toBe(false);
  expect(plan("another").shadow?.fallback).toBe("resolver, branch or tools");
});

it("attaches typed declarations and scoped evidence without accepting any review", () => {
  const { root, disk, plan, put } = fixture();
  const types = declarations();
  types.consts.push({ name: "maximum", type: "number", doc: "" });
  publishDeclarations(root, readSpecs(root), new Map([["index", { declarations: types }]]));
  const result = plan();
  expect(disk().data.modules.index.consts).toEqual(types.consts);
  const receipt = recordQaReceipt(root, {
    branch: "main", status: "pass", storyId: story, testFiles: ["test/submit.test.ts"], fingerprint: result.stories[0].fingerprint,
  });
  recordEvidence(root, result.shadow, result.shadow, [receipt]);
  const checks = path.join(root, ".cache/qa/checks");
  const entries = fs.readdirSync(checks, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".json"));
  expect(entries.length).toBe(1);
  expect(JSON.parse(fs.readFileSync(path.join(checks, entries[0]), "utf8")).data).toMatchObject({
    requirement: "index::submit", kind: "journey", owner: ".", verdict: "pass", witness: story,
    artifactHash: expect.stringMatching(/^[a-f0-9]{64}$/), limits: { tests: ["test/submit.test.ts"] },
  });
  put("spec/limits.md", helper.replace("> 0", "> 1"));
  expect(plan().stories[0].status).toBe("stale");
  expect(disk().data.modules).toBeUndefined();
  expect(fs.existsSync(path.join(root, "spec/lock.json"))).toBe(false);
});

it("rejects a moved checkout or descriptor and an edit between verification and evidence recording", () => {
  const { root, plan, put } = fixture();
  const branch = process.env.VIBESTACK_REMOTE_BRANCH;
  try {
    process.env.VIBESTACK_REMOTE_BRANCH = "before";
    const moving = scanQa(root, "main");
    process.env.VIBESTACK_REMOTE_BRANCH = "after";
    expect(moving.publish()?.published).toBe(false);
  } finally {
    if (branch === undefined) delete process.env.VIBESTACK_REMOTE_BRANCH;
    else process.env.VIBESTACK_REMOTE_BRANCH = branch;
  }
  const scanned = scanQa(root, "main");
  publishDeclarations(root, readSpecs(root), new Map([["index", { declarations: declarations() }]]));
  expect(scanned.publish()?.published).toBe(false);
  const result = plan();
  const receipt = recordQaReceipt(root, {
    storyId: story, status: "pass", fingerprint: result.stories[0].fingerprint, branch: "main",
  });
  put("src/first.ts", "export const label = 'Changed';");
  recordEvidence(root, result.shadow, result.shadow, [receipt]);
  expect(fs.existsSync(path.join(root, ".cache/qa/checks"))).toBe(false);
  expect(plan().stories[0].status).toBe("stale");
});

it("retires the final removed spec from the index and keeps trace's missing-spec diagnostic", async () => {
  const { root, plan, disk, remove } = fixture();
  plan();
  for (const file of ["spec/index.md", "spec/other.md", "spec/limits.md"]) remove(file);
  expect(plan().stories).toEqual([]);
  expect(disk().data.requirements).toEqual([]);
  let text = "";
  const exit = await runQaCommand(["trace", "--json"], root, { stdout: (chunk) => { text += chunk; } });
  expect(exit).toBe(1);
  expect(JSON.parse(text).error).toContain("there are no specs");
});

it("reuses only unchanged story closures and markup, even when two stories share one spec", () => {
  const { root, put, plan } = fixture();
  const spec = fs.readFileSync(path.join(root, "spec/index.md"), "utf8");
  const combined = spec + "\n## Story: Separate\n\n### Different\n\n```quint\npure val separate = 1\n```\n";
  put("spec/index.md", combined);
  put("generated/.gitignore", "button.html");
  put("generated/pay.dfy", '"w-[110px]"');
  put("generated/card.astro", '"w-[112px]"');
  put("generated/_headers", '"w-[113px]"');
  expect(plan().shadow?.work).toMatchObject({ evaluated: 3, reused: 0, markupParsed: 1 });
  expect(plan().shadow?.work).toMatchObject({ evaluated: 0, reused: 3, markupParsed: 0, markupReused: 1 });
  for (const file of ["pay.dfy", "card.astro", "_headers"]) {
    put("generated/" + file, '"w-[116px]"');
    expect(plan().shadow).toMatchObject({ selected: [story], work: { evaluated: 1, reused: 2 } });
  }
  put("generated/.gitignore", "*.html");
  expect(plan().shadow).toMatchObject({ selected: [story], work: { evaluated: 1, reused: 2 } });
  put("spec/index.md", combined.replace("separate = 1", "separate = 2"));
  expect(plan().shadow).toMatchObject({ selected: ['spec/index.md, "Story: Separate"'], work: { evaluated: 1, reused: 2 } });
  put("src/first.ts", 'export const label = "Pay";');
  expect(plan().shadow).toMatchObject({ selected: [story], work: { evaluated: 1, reused: 2 } });
  put("src/transfer.ts", "// " + story);
  expect(plan().shadow?.work.reused).toBe(0);
  const other = 'spec/other.md, "Story: Other"';
  put("src/transfer.ts", "// " + other);
  expect(plan().shadow).toMatchObject({ selected: [story, other], work: { evaluated: 2, reused: 1 } });
  expect(planQa(root, { noCache: true }).shadow?.work.reused).toBe(0);
  expect(planQa(root, { maxImportDepth: 0 }).shadow).toMatchObject({ published: false, work: { reused: 0 } });
});

it("refuses mixed snapshots, stale evidence and altered or redirected receipts", () => {
  const { root, put, remove, plan } = fixture();
  const first = plan();
  const prior = fs.readFileSync(path.join(root, ".cache/qa/index.json"), "utf8");
  put("src/first.ts", 'export const label = "Send";');
  const second = plan();
  expect(currentEvidence(first.shadow, first.shadow)).toBeFalsy();
  put(".cache/qa/index.json", prior);
  expect(plan().shadow?.work.reused).toBe(0);
  const receipt = { branch: "main", status: "pass", storyId: story, fingerprint: second.stories[0].fingerprint } as const;
  expect(() => recordQaReceipts(root, [receipt], () => false)).toThrow("inputs changed");
  expect(plan().stories[0].status).toBe("new");
  recordQaReceipt(root, { ...receipt, manual: true });
  const file = ".cache/qa/receipts.json";
  const saved = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  delete saved.branches.main[story].manual;
  put(file, JSON.stringify(saved));
  expect(plan().stories[0].selected).toBe(true);
  recordQaReceipt(root, receipt);
  expect(plan().stories[0].status).toBe("cached");
  put("node_modules/vitest/package.json", '{"version":"999.0.1"}');
  expect(plan().stories[0].status).toBe("stale");
  remove(file);
  fs.symlinkSync("index.json", path.join(root, file));
  expect(planQa(root, { branch: "main" }).shadow).toBeUndefined();
  expect(() => recordQaReceipt(root, receipt)).toThrow("redirected");
});

it("invalidates settled stories and pass receipts when a conventional native owner appears without package.json", () => {
  const { root, put, remove, disk } = fixture();
  const spec = "spec/mobile/index.md";
  put(spec, "# Phone\n\n## Story: Open\n\n### Start\n\n```quint\npure val canOpen = true\n```\n");
  put("test/mobile.test.ts", '// spec/mobile/index.md, "Story: Open"\nimport { it, expect } from "vitest";\nit("opens", () => expect(2).toBe(2));');
  const entry = () => planQa(root, { branch: "main" }).stories.find((row) => row.story.spec === spec)!;
  vi.setSystemTime(Date.now() + 5000);
  try {
    const initial = entry();
    recordQaReceipt(root, { storyId: initial.story.id, fingerprint: initial.fingerprint, status: "pass", branch: "main" });
    expect(entry().status).toBe("cached");
    expect(scanQa(root, "main").specs).toBeUndefined();
    for (const file of ["Package.swift", "foundry.toml", "build.gradle.kts"]) {
      put("apps/mobile/" + file, "");
      const current = entry();
      const fresh = discoverStories(root).find((item) => item.spec === spec)!;
      expect(current).toMatchObject({ story: { owner: "apps/mobile" }, status: "stale", selected: true });
      expect(current.fingerprint).toBe(computeStoryFingerprint(root, fresh).fingerprint);
      expect(disk().data.stories[current.story.id].owner).toBe("apps/mobile");
      remove("apps/mobile/" + file);
      expect(entry()).toMatchObject({ fingerprint: initial.fingerprint, status: "cached" });
    }
  } finally { vi.useRealTimers(); }
});

it("shares frozen requirements across readers while rechecking permissions, transitive imports and owners", () => {
  const { root, put, remove } = fixture();
  const base = helper.replace("n > 0", "canRead(n)").replace("pure def", 'import actor.* from "./actor"\npure def');
  const role = helper.replace("enough", "canRead");
  put("spec/limits.md", base);
  put("spec/actor.md", role);
  put("spec/help/index.md", helper.replace("enough", "help"));
  const first = indexedRequirements(root);
  const row = (rows: typeof first, name: string) => rows.find((entry) => entry.name === name)!;
  const grant = (rows: typeof first) => row(rows, "index").rules.at(-1)!.hash;
  const warm = requirementsOf(root);
  expect(row(warm, "index")).toBe(row(first, "index"));
  expect(Object.isFrozen(row(first, "index").rules[0].dependencies)).toBe(true);
  put("spec/actor.md", role.replace("n > 0", "n == 2"));
  const changed = indexedRequirements(root);
  expect(grant(changed)).not.toBe(grant(first));
  expect(row(changed, "other")).toBe(row(first, "other"));
  put("spec/actor.md", role);
  expect(indexedRequirements(root)).toEqual(first);
  put("apps/help/Package.swift", "");
  expect(indexedRequirements(root).find((entry) => entry.file === "spec/help/index.md")!.owner).toBe("apps/help");
  remove("apps/help/Package.swift");
  expect(indexedRequirements(root)).toEqual(first);
});

it("discards bounded observations when ownership changes during the run", () => {
  const { root, put, remove } = fixture();
  const file = "spec/mobile/index.md";
  put(file, "# Mobile\n\n## Domain\n\n### Enough\n\n```quint\npure def alwaysEnough(n: int): bool = n >= 0\n```\n");
  const specs = readSpecs(root);
  const start = () => observeInvariants(root, specs, specs.find((s) => s.file === file)!, ["alwaysEnough"])!;
  const finish = (run: ReturnType<typeof start>, seed: number) =>
    run({ seed, steps: 1, samples: 1, probeSteps: 1, probeSamples: 1, sampledChoices: [], retained: 0 }, "metadata", { seed });
  const initial = start();
  put("apps/mobile/Package.swift", "");
  finish(initial, 1);
  finish(start(), 2);
  const moved = start();
  remove("apps/mobile/Package.swift");
  finish(moved, 3);
  finish(start(), 4);
  const dir = path.join(root, ".cache/qa/checks");
  const results = fs.readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json")).map((f) => {
    const { data } = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    return [data.limits.seed, data.owner];
  });
  expect(results.sort()).toEqual([[2, "apps/mobile"], [4, "."]]);
});

it("refuses stale QA evidence when an owner uses a name omitted from the source inventory", () => {
  const { root, put } = fixture();
  const spec = "spec/build/index.md";
  put(spec, "# Build\n\n## Story: Start\n\n### Guard\n\n```quint\npure val canStart = true\n```\n");
  fs.mkdirSync(path.join(root, "apps"));
  const before = planQa(root, { branch: "main" });
  const pending = scanQa(root, "main");
  put("apps/build/Package.swift", "");
  expect(currentEvidence(before.shadow, before.shadow)).toBe(false);
  expect(pending.publish()).toMatchObject({ current: false, published: false });
  const next = planQa(root, { branch: "main" });
  expect(next.stories.find((s) => s.story.spec === spec)!.story.owner).toBe("apps/build");
  expect(currentEvidence(next.shadow, next.shadow)).toBe(true);
});
