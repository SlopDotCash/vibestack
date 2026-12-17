import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { declarations } from "../../gen/declarations.ts";
import { digest } from "../../util.ts";
import { readSpecs } from "../../parse.ts";
import { computeStoryFingerprint, planQa, recordQaReceipt, scanQa } from "../cache.ts";
import { runQaCommand } from "../cli.ts";
import { publishDeclarations, recordEvidence, SNAPSHOT_PATH } from "../snapshot.ts";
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
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "qa-dependencies-")));
  projects.push(root);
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
  put(SNAPSHOT_PATH, JSON.stringify({ schema: 1, hash: digest(JSON.stringify(data)), data }));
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
