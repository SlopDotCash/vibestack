import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { exec } from "../../run.ts";
import { englishSpec, ruleTokens } from "../../formal-rules.ts";
import { comparisonReferences, parseSpec } from "../../parse.ts";
import { describe, expect, it } from "vitest";
import { draftContext, draftRequest, draftSource, reviewDraft, showDraft } from "../../draft.ts";
import { offlineProposal } from "../../propose.ts";
import { checkout, payment } from "./fixture/payment.ts";

const file = "spec/index.md";
const key = "Story: Private vote / Record a vote";
const words = "Accept a score exactly when voting is enabled and the score is greater than zero. Append the score and preserve enabled.";
const voting = [
  "# Votes", "## State", "### Ballot", "```quint",
  "type Ballot = { votes: List[int], enabled: bool }",
  "pure val initial: Ballot = { votes: List(), enabled: true }",
  "pure def secretHelper(x: int): bool = x > 0", "// type Hidden = { password: str }", "```",
  "## Story: Private vote", "### Record a vote", words, "", "### A later rule", "Private details.",
].join("\r\n");
const context = (text = "", source = voting) => draftContext(file, { [file]: source }, key, text);
const vote = () => ({
  sentences: [
    "Rule poll.vote version 2.", "Action recordVote changes Ballot as b.", "Input score uses int.",
    "Allow exactly when old.enabled and input.score is greater than 0.",
    "Append to votes input.score.", "Keep enabled.", "Emit nothing.", "On refusal keep all and emit nothing.",
  ],
  mappings: [
    { index: 0, clauses: ["poll.vote#action", "poll.vote#input/score", "poll.vote#guard"] },
    { index: 1, clauses: ["poll.vote#update/votes", "poll.vote#frame"] },
  ],
  assumptions: [] as string[], questions: [] as string[],
});
const read = (proposal: unknown, ctx = context()) => {
  const raw = JSON.stringify(proposal);
  return reviewDraft(ctx, raw, { method: "offline", model: "author", digest: "a".repeat(64) });
};

describe("drafting controlled English from a prose-only rule", () => {
  it("discloses only the submitted words and local types and binds the reply to the source and selection", () => {
    const mixed = voting.replace("# Votes\r\n", "# Votes\n");
    const inserted = draftSource(context("", mixed), vote().sentences);
    expect(inserted).toBe(mixed.replace(words, words + "\r\n\r\n```formal\r\n" + vote().sentences.join("\r\n") + "\r\n```"));
    const ctx = context("Use this wording.");
    const request = draftRequest(ctx);
    expect(request.dictionary).toEqual({
      requirements: [{ index: 0, text: "Use this wording.", start: 0, end: 17 }],
      records: [{ name: "Ballot", fields: [{ name: "votes", type: "List[int]" }, { name: "enabled", type: "bool" }] }], enums: [],
    });
    for (const hidden of [file, key, "Private", "Hidden", words, "secretHelper", "pure val"]) expect(JSON.stringify(request)).not.toContain(hidden);
    expect(draftRequest(context()).dictionary.requirements.map((r) => r.text).join(" ")).toBe(words);
    const envelope = JSON.stringify({ request: ctx.request, proposal: vote() });
    expect(() => offlineProposal(context("Use this wording.", voting + " More."), envelope)).toThrow("stale");
    expect(() => offlineProposal(context(), envelope)).toThrow("stale");
    expect(() => context("Send password=private")).toThrow("private");
    expect(() => context("", voting.replace(words, "Go. <!-- hidden -->"))).toThrow("comments");
  });

  it("requires the unique full heading and refuses existing owners and even empty or illustrative fences", () => {
    expect(() => draftContext(file, { [file]: voting }, "Record a vote")).toThrow("prose-only");
    for (const block of ["```quint\n```", "~~~text\nexample only\n~~~", "```quint\npure val n = 1\n```", "```formal\n" + vote().sentences.join("\n") + "\n```"])
      expect(() => context("", voting.replace(words, words + "\n" + block))).toThrow("prose-only");
    expect(() => context("", voting + "\n### Record a vote\nAgain")).toThrow("duplicate rule");
    expect(() => context("", voting.replace("votes: List[int]", "votes: Set[int]"))).toThrow("state record");
  });

  it("projects an ordered append through typed Quint and keeps the source and evidence separate", async () => {
    const ctx = context();
    const p = vote();
    const envelope = offlineProposal(ctx, JSON.stringify({ request: ctx.request, proposal: p }));
    const r = await reviewDraft(ctx, envelope.raw, envelope.origin);
    expect(r).toMatchObject({ accepted: false, proof: "pending", written: false, decision: "review", original: words, key, grammar: 2, roundTrip: { matches: true } });
    expect(r.roundTrip?.projected).toEqual(r.proposed);
    expect(r.roundTrip?.quint).toContain("b.votes.append(score)");
    expect(r.roundTrip?.quint).not.toContain("secretHelper");
    expect(r.mappings[0].clauses[2].projection).toContain("pure def canRecordVote(");
    expect(r.mappings.map((m) => r.original.slice(m.start, m.end))).toEqual(r.mappings.map((m) => m.text));
    expect(r.mappings[1].clauses[0].span.line).toBe(19);
    expect(r.mappings[1].clauses[0].generated).toMatchObject({ line: 19 });
    expect(showDraft(r)).toContain("No cases were evaluated.");
    expect(ctx.texts[file]).toBe(voting);
    const instruction = draftRequest(ctx).instruction;
    const sample = instruction.match(/“([^”]+)” (\{.+\})$/);
    if (!sample) throw new Error("missing list example");
    const sensor = [
      "# Readings", "## State", "### Sensor", "```rules",
      "Record Sensor has readings of List[integer], active of boolean.",
      "Value initial of Sensor equals { readings set to List(), active set to true }.", "```",
      "## Story: Collect readings", "### Sample limit", sample[1],
    ].join("\n");
    const demo = await read(JSON.parse(sample[2]), draftContext(file, { [file]: sensor }, "Story: Collect readings / Sample limit"));
    expect(demo).toMatchObject({ rule: "lab.collect", open: [], roundTrip: { matches: true } });
    expect(demo.roundTrip?.quint).toContain("s.readings.append(sample)");
  });

  it("uses the bounded version 1 grammar and leaves a one-way requirement and questions unresolved", async () => {
    const source = checkout().replace("```formal\n" + payment + "\n```", "Only shoppers pay in cents.");
    const ctx = draftContext(file, { [file]: source }, "Story: Check out / A payment never exceeds the balance");
    const p = {
      sentences: payment.split("\n"),
      mappings: [{ index: 0, clauses: ["action", "field/status", "field/units", "field/due", "field/paid", "input/amount", "guard", "update/paid", "update/status", "frame"].map((s) => "checkout.payment#" + s) }],
      assumptions: ["The maximum balance is 300 cents."], questions: ["Is a partial payment allowed?"],
    };
    const r = await read(p, ctx);
    expect(r).toMatchObject({ rule: "checkout.payment", decision: "unresolved", accepted: false, assumptions: p.assumptions, grammar: 1, roundTrip: { matches: true } });
    expect(r.open).toEqual([p.questions[0], expect.stringContaining("necessary only")]);
    expect(r.roundTrip?.projected).toEqual(r.proposed);
    expect(r.roundTrip?.quint).toContain("pure def canPay(");
  });

  it("supports clarification without inventing an action, a projection or proof", async () => {
    const questions = ["Which values are allowed?"];
    const pending = { sentences: [], mappings: [], assumptions: [], questions };
    const r = await read(pending);
    expect(r).toMatchObject({ decision: "unresolved", accepted: false, written: false, open: questions, rule: null, roundTrip: null, proposed: null });
    expect(r.mappings.map((m) => m.clauses)).toEqual([[], []]);
    expect(showDraft(r)).not.toContain("Generated Quint");
    await expect(read({ ...pending, questions: [] })).rejects.toThrow("ask a question");
    await expect(read({ ...pending, mappings: vote().mappings })).rejects.toThrow("mappings empty");
  });

  it("rejects unbound references, arbitrary calls, false types and executable or malformed replies", async () => {
    for (const [guard, error] of [
      ["call secretHelper(input.score)", "helpers"], ["call unknown(input.score)", "helpers"],
      ["old.unknown", "unbound"], ["input.score >= 0", "unsupported expression"],
      ["true.\npure val injected = true", "sentences"], ["true. ```quint", "fences"],
    ]) {
      const p = vote();
      p.sentences[3] = "Allow exactly when " + guard + ".";
      await expect(read(p)).rejects.toThrow(error);
    }
    const p = vote();
    p.sentences[2] = "Input score uses Foreign.";
    await expect(read(p)).rejects.toThrow("dictionary");
    p.sentences[2] = "Input score uses bool.";
    await expect(read(p)).rejects.toThrow(/guard|score|bool/);
    await expect(read(vote(), context("", voting.replace("List[int]", "List[Undeclared]")))).rejects.toThrow("dictionary");
    await expect(read({ ...vote(), components: ["Button"] })).rejects.toThrow("draft");
    await expect(read({ ...vote(), quint: "pure val forged = true" })).rejects.toThrow("draft");
    await expect(read({ ...vote(), assumptions: ["password=private"] })).rejects.toThrow("secrets");
  });

  it("keeps each negated comparison and its complete bound separate from unrelated booleans", async () => {
    const proposal = vote();
    for (const [original, correct, incorrect] of [
      ["not greater than three", "at most 3", "greater than 3"],
      ["no fewer than 3", "at least 3", "less than 3"],
      ["at least 3", "at least 3", "at least 3 plus 1"],
      ["at most 3", "at most 3", "at most (3 minus 1)"],
    ]) {
      const prose = words.replace("is enabled", "is not enabled").replace("greater than zero", original);
      const ctx = context("", voting.replace(words, prose));
      const guard = "Allow exactly when old.enabled is false and input.score is ";
      proposal.sentences[3] = guard + incorrect + ".";
      const unresolved = await read(proposal, ctx);
      expect(unresolved).toMatchObject({ decision: "unresolved", written: false, roundTrip: { matches: true } });
      expect(unresolved).not.toHaveProperty("confirmation");
      proposal.sentences[3] = guard + correct + ".";
      expect(await read(proposal, ctx)).toMatchObject({ confirmation: expect.stringMatching(/^[a-f0-9]{64}$/) });
    }
  });

  it("refuses missing, unbound, duplicate or contradictory mappings", async () => {
    const p = vote();
    p.mappings[1].index = 0;
    await expect(read(p)).rejects.toThrow("source range");
    p.mappings[1].index = 1;
    p.mappings[1].clauses.push("poll.vote#frame");
    await expect(read(p)).rejects.toThrow("duplicate mapping");
    p.mappings[1].clauses.pop();
    p.mappings[1].clauses[0] = "poll.vote#update/unknown";
    await expect(read(p)).rejects.toThrow("unknown clause");
    p.mappings[1].clauses.shift();
    await expect(read(p)).rejects.toThrow("source phrase");
    await expect(read(vote(), context("Voting cannot be enabled. Append the score."))).rejects.toThrow("negation");
  });
});

describe("the English source of a machine", () => {
  it.each([
    ["pure def ready(x: int,\n    y: int,\n    z: int): bool =\n  x + y == z", "Check ready(x of integer,\n    y of integer,\n    z of integer) when\n  x plus y is z."],
    ["pure def total(x: int,\n  y: int): int = x + y", "Compute total(x of integer,\n  y of integer) returning integer using x plus y."],
    ["pure def opposite(x: bool, y: bool): bool = x == not(y)", "Check opposite(x of boolean, y of boolean) when x is equal to not(y)."],
    ["pure def unequal(x: bool, y: bool): bool = x !=(y)", "Check unequal(x of boolean, y of boolean) when x is not(y)."],
    ["pure def save(copy: Ballot): Ballot = { ...copy, enabled: true }", "Compute save(copy of Ballot) returning Ballot using { copy of copy, enabled set to true }."],
    ["pure def saved(copy: Ballot,\n  b: bool): Ballot =\n  { ...copy, enabled: b }", "Compute saved(copy of Ballot,\n  b of boolean) returning Ballot using\n  { copy of copy, enabled set to b }."],
    ["pure def onlyEnabled(s: Ballot, t: Ballot): bool = (\n  s.enabled != t.enabled\n) and { ...s, enabled: true } == { ...t, enabled: true }", "Check onlyEnabled(s of Ballot, t of Ballot) when (\n  s.enabled is not t.enabled\n) and { copy of s, enabled set to true } is { copy of t, enabled set to true }."],
    ["type Review = { copy: bool }", "Record Review has copy of boolean."],
    ['pure val message = "is equal to not(x), copy of s"', 'Value message equals "is equal to not(x), copy of s".'],
  ])("preserves the model and source lines for %s", (quint, english) => {
    const source = voting.replace("pure def secretHelper(x: int): bool = x > 0", quint);
    const translated = englishSpec(file, source);
    expect(translated).toContain(english + "\nNote type Hidden");
    expect(parseSpec("", file, translated).code).toBe(parseSpec("", file, source).code);
  });

  it("keeps a record spread after an unindented closer in English that 0.7.0 printed", () => {
    const code = (fence: string, body: string) => parseSpec("", file, "# Door\n## Enter\n### Gate\n```" + fence + "\n" + body + "\n```").code;
    expect(code("rules", "Check same(s of Ballot, t of Ballot) when (\n  true\n) and { copy of s, enabled of true } is { copy of t, enabled of true }."))
      .toBe(code("quint", "pure def same(s: Ballot, t: Ballot): bool = (\n  true\n) and { ...s, enabled: true } == { ...t, enabled: true }"));
  });

  it("refuses an incomplete signature without consuming the next declaration", () => {
    const rule = (body: string) => parseSpec("", file, "# Door\n## Enter\n### Gate\n```rules\n" + body + "\n```");
    for (const next of ["Value a equals 1.", "Check another(y of integer) when true.", "x of integer) when true.", "  y of integer"])
      expect(() => rule("Check ready(x of integer,\n" + next)).toThrow(/index\.md:5:/);
    expect(() => rule("Check ready(x of integer,\n  y: int) when true.")).toThrow(/index\.md:6:/);
  });

  it("keeps every source line and resolves imports at their original columns", () => {
    const original = voting.replace("type Ballot", 'import helpers.* from "./helpers"\r\ntype Ballot')
      .replace("pure def secretHelper", 'pure val label = "greater than 0. is not /*"\r\npure def secretHelper');
    const translated = englishSpec(file, original);
    expect(englishSpec(file, translated)).toBe(translated);
    expect(translated).toContain("Record Ballot has votes of List[integer], enabled of boolean.");
    expect(translated).not.toContain("```quint");
    const before = parseSpec("", file, original);
    const after = parseSpec("", file, translated);
    expect(after.code).toBe(before.code);
    expect(after.rules.map(({ code, line }) => [code, line])).toEqual(before.rules.map(({ code, line }) => [code, line]));
    const [use] = comparisonReferences(translated).imports;
    expect(translated.split("\n")[use.pathLine! - 1].slice(use.pathColumn, use.pathColumn! + use.pathLength!)).toBe('"./helpers"');
    const source = after.rules[0].sentences!.join("\n");
    const tokens = ruleTokens(source);
    expect(tokens.map((t) => t.text).join("")).toBe(source);
    expect(tokens.filter((t) => t.kind === "literal").map((t) => t.text)).toContain('"greater than 0. is not /*"');
    expect(tokens.find((t) => t.text === "Ballot")?.kind).toBe("noun");
    expect(tokens.find((t) => t.text === "secretHelper")?.kind).toBe("verb");
    expect(tokens.every((t) => source.startsWith(t.text, t.at))).toBe(true);
  });

  it("refuses mixed owners, silent passthrough and incomplete rules at the source line", () => {
    const rule = (body: string) => parseSpec("", file, "# Door\n## Enter\n### Gate\n```rules\n" + body + "\n```");
    for (const bad of ["Kind A equals integer.", "Value a means 1.", "Value a equals 1", "Value x equals 1 == 2.", "pure val bad = 1.", 'Value s equals "unfinished.', "Value x equals 1. // val y", "Value n equals 1.\n  pure val injected = 1."])
      expect(() => rule(bad)).toThrow(/index\.md:[56]:/);
    expect(() => rule("Value n equals 2.\n```\n```quint\npure val m = 1")).toThrow("one language");
    expect(() => englishSpec(file, voting.replace("votes: List", "votes:List"))).toThrow(/unsupported|preserve/);
    for (const name of ["rules-example", "rules.json", "rules:sample"]) {
      const text = "~~~" + name + "\nexample text\n~~~\n" + voting;
      expect(parseSpec("", file, text).code).toBe(parseSpec("", file, voting).code);
    }
    expect(() => parseSpec("", file, "~~~rules extra\nValue n equals 1.\n~~~")).toThrow("bare rules");
    expect(englishSpec(file, "~~~text\n```quint\n~~~")).toBe("~~~text\n```quint\n~~~");
  });

  it("converts one selected spec even when a rule tells users not to edit", async () => {
    using dir = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "english-source-"));
    fs.mkdirSync(path.join(dir.path, "spec"));
    const text = voting.replace("type Ballot", 'pure val warning = "Do not edit"\ntype Ballot');
    fs.writeFileSync(path.join(dir.path, file), text);
    fs.writeFileSync(path.join(dir.path, "spec/other.md"), Buffer.from([255]));
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const run = (selected: string) => exec(process.execPath, [cli, "english", selected], dir.path, undefined, "");
    const result = await run(file);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toBe(englishSpec(file, text));
    expect((await run("spec/../" + file)).status).toBe(1);
    expect(fs.readFileSync(path.join(dir.path, file), "utf8")).toBe(text);
  }, 30_000);

  it("writes only a checked draft for the exact saved words and leaves approval untouched", async () => {
    using dir = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "draft-source-"));
    fs.mkdirSync(path.join(dir.path, "spec"));
    const target = path.join(dir.path, file);
    const source = englishSpec(file, voting);
    fs.writeFileSync(target, source);
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const run = (...args: string[]) => exec(process.execPath, [cli, "propose", file, key, "--json", ...args], dir.path, undefined, "");
    const request = await run("--request");
    expect(request.status).toBe(0);
    const saved = JSON.parse(request.stdout);
    fs.writeFileSync(path.join(dir.path, "reply.json"), JSON.stringify({ request: saved.request, proposal: vote() }));
    const inspect = await run("--offline", "reply.json");
    expect(inspect.status, inspect.stderr).toBe(0);
    const { confirmation } = JSON.parse(inspect.stdout);
    expect(confirmation).toMatch(/^[a-f0-9]{64}$/);
    const apply = (token: string) => run("--offline", "reply.json", "--apply", token);
    expect((await apply("0".repeat(64))).status).toBe(1);
    expect(fs.readFileSync(target, "utf8")).toBe(source);
    const result = await apply(confirmation);
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject({ written: true, accepted: false, proof: "pending" });
    const written = fs.readFileSync(target, "utf8");
    expect(written).toContain(words + "\n\n```formal\nRule poll.vote");
    expect(parseSpec("", file, written).rules[1].defs).toEqual(["canRecordVote", "recordVote"]);
    expect(fs.existsSync(path.join(dir.path, "spec/lock.json"))).toBe(false);
    expect((await apply(confirmation)).status).toBe(1);
    expect(fs.readFileSync(target, "utf8")).toBe(written);
  }, 60_000);
});
