import { describe, expect, it } from "vitest";
import { draftContext, draftRequest, reviewDraft, showDraft } from "../../draft.ts";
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
