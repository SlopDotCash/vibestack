import { createServer } from "node:http";
import { once } from "node:events";
import { describe, expect, it } from "vitest";
import { boundaryChoices, proposalContext, proposalData, reviewProposal } from "../../proposal.ts";
import { localProposal, offlineProposal, proposalRequest, showProposal } from "../../propose.ts";
import { checkout, payment } from "./fixture/payment.ts";

const id = "checkout.payment";
const clause = id + "#guard";
const sentence = payment.split("\n")[7].replace("at most", "less than");
const strict = "Allow a shopper to pay exactly when Pending and the amount in cents is positive and less than the outstanding balance.";
const context = (text = strict, source = checkout()) => proposalContext("spec/index.md", source, id, text, ["Button"]);
const given = { status: "Pending", units: 2, due: 10, paid: 4, by: "Shopper", amount: 5 };
const proposal = () => ({
  rule: id, edits: [{ clause, sentence }], mappings: [{ index: 0, clauses: [clause], components: ["Button"] }],
  cases: [{ given: { ...given }, allowed: true }, { given: { ...given, amount: 6 }, allowed: false }, { given: { ...given, by: "Staff" }, allowed: false }],
  questions: [] as string[], assumptions: [] as string[],
});
const read = (p: unknown, ctx = context()) => {
  const reply = offlineProposal(ctx, JSON.stringify({ request: ctx.request, proposal: p }));
  return reviewProposal(ctx, reply.raw, reply.origin);
};

describe("controlled rule proposals", () => {
  it("checks both readings with Quint and keeps the review unaccepted with linked ranges and the changed case", async () => {
    const ctx = context();
    expect(boundaryChoices(ctx)).toEqual([sentence]);
    const r = await read(proposal(), ctx);
    expect(r).toMatchObject({ decision: "review", accepted: false, proof: "pending", original: strict, origin: { method: "offline" } });
    expect(r.mappings).toMatchObject([{ start: 0, end: strict.length, text: strict, components: ["Button"], clauses: [{ id: clause, role: "guard" }] }]);
    expect(r.mappings[0].clauses[0].projection).toContain("pure def canPay(");
    expect(r.observations.map((c) => [c.previous.allowed, c.proposed.allowed, c.changed])).toEqual([[true, true, false], [true, false, true], [false, false, false]]);
    expect(r.observations[1]).toMatchObject({ previous: { after: { paid: 10, status: "Paid" } }, proposed: { after: { paid: 4, status: "Pending" } } });
    expect(showProposal(r)).toContain("Changed ");
    expect((await read(proposal())).receipt).toEqual(r.receipt);
    expect(ctx.source).toBe(checkout());
  });
  it("maps all sentences including unresolved spans, with no invented sufficiency or proof", async () => {
    const text = "Only shoppers may pay.\nWhat happens on a retry?";
    const p = proposal();
    p.mappings.push({ index: 1, clauses: [], components: [] });
    p.assumptions.push("The balance is in cents.");
    const r = await read(p, context(text));
    expect(r.open).toEqual([expect.stringContaining("necessary only"), "Resolve sentence 2"]);
    expect(r.mappings.map((m) => text.slice(m.start, m.end))).toEqual(text.split("\n"));
    expect(r).toMatchObject({ decision: "unresolved", accepted: false, observations: [], assumptions: p.assumptions });
    await expect(read(proposal(), context(text))).rejects.toThrow("mappings");
  });
  it("submits only the explicitly selected context and rejects stale requests", () => {
    const ctx = context(strict, checkout().replace("# Order", "# Private heading"));
    const prompt = JSON.stringify(proposalRequest(ctx));
    expect(prompt).not.toContain("Private heading");
    expect(prompt).not.toContain("pure val initial");
    expect(prompt).not.toContain("spec/index.md");
    expect(() => offlineProposal(context(), JSON.stringify({ request: ctx.request, proposal: proposal() }))).toThrow("stale");
    expect(() => proposalContext("spec/index.md", checkout(), id, strict, ["Unregistered"])).toThrow("component");
    expect(() => context("Use https://example.invalid/?access_token=privateValueThatShouldNotBeSent")).toThrow("private");
  });
  it("refuses a missing negation, foreign currency, invented action and arbitrary helper", async () => {
    await expect(read(proposal(), context("A Shopper must not pay."))).rejects.toThrow("negation");
    await expect(read(proposal(), context("Allow at most 6 dollars."))).rejects.toThrow("currency");
    const p = proposal();
    p.edits[0].clause = id + "#action";
    p.edits[0].sentence = "Action refund changes Order as o with actor by of Role.";
    await expect(read(p)).rejects.toThrow("clause");
    p.edits[0] = { clause, sentence: sentence.replace("old.paid", "overdraft(o)") };
    await expect(read(p)).rejects.toThrow("unbound");
    p.edits[0].sentence = sentence + "\n" + "pure val forged = true";
    await expect(read(p)).rejects.toThrow("sentence");
  });
  it("blocks unreferenced edits, duplicate evidence, an invalid or dishonest case and an uncovered change", async () => {
    const p = proposal();
    p.mappings[0].clauses = [id + "#output"];
    await expect(read(p)).rejects.toThrow("source phrase");
    p.mappings[0].clauses = [clause, clause];
    await expect(read(p)).rejects.toThrow("duplicate");
    p.mappings[0].clauses = [clause];
    p.cases[1].given.status = "Unknown";
    await expect(read(p)).rejects.toThrow("status");
    p.cases[1].given.status = "Pending";
    p.cases[1].allowed = true;
    await expect(read(p)).rejects.toThrow("disagrees");
    p.cases.splice(1, 1);
    expect((await read(p)).open[0]).toContain("distinguishes");
    p.cases.pop();
    await expect(read(p)).rejects.toThrow("accepted and a refused");
  });
  it("rejects truncated, duplicate, overloaded, rounded or executable replies", async () => {
    for (const raw of ['{"a":', '{"a":1,"\\u0061":2}', '{"__proto__":{}}', "[1.00000000000000001]", "[1e2]", "[9007199254740992]", "[".repeat(100), " ".repeat(70000)]) {
      expect(() => proposalData(raw)).toThrow();
    }
    await expect(read({ ...proposal(), command: "run" })).rejects.toThrow("response");
  });
  it("stops on a truncated, redirected, cancelled or unavailable loopback provider", async () => {
    let redirected = false;
    const model = "local:test";
    const server = createServer((req, res) => {
      if (req.url === "/api/tags") return res.end(JSON.stringify({ models: [{ name: model, digest: "a".repeat(64) }] }));
      if (redirected) { res.writeHead(307, { location: "/never" }); return res.end(); }
      res.end(JSON.stringify({ model, done: true, done_reason: "length", response: JSON.stringify(proposal()) }));
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("missing loopback port");
    const { port } = address;
    try {
      await expect(localProposal(context(), "remote:cloud", port)).rejects.toThrow("installed local");
      await expect(localProposal(context(), model, port)).rejects.toThrow("truncated");
      redirected = true;
      await expect(localProposal(context(), model, port)).rejects.toThrow("unavailable");
      await expect(localProposal(context(), model, port, AbortSignal.abort())).rejects.toThrow("cancelled");
    } finally { server.closeAllConnections(); server.close(); await once(server, "close"); }
    await expect(localProposal(context(), model, port)).rejects.toThrow("unavailable");
  });
});
