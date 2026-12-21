import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { reviewCommand } from "../../review-cli.ts";
import { actions, migrateAction } from "./_scoped-actions.ts";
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
const aboveOneCent = (limit: string) => {
  const p = proposal();
  p.edits[0].sentence = payment.split("\n")[7].replace("greater than 0", "greater than 1");
  p.cases[1].given.amount = 1;
  return read(p, context("Allow payment exactly when the amount is greater than " + limit));
};

describe("controlled rule proposals", () => {
  it("checks both readings with Quint and keeps the review unaccepted with linked ranges and the changed case", async () => {
    const ctx = context();
    expect(boundaryChoices(ctx)).toEqual([sentence]);
    const request = proposalRequest(context("Allow exactly when the amount is at least 2 cents."));
    expect(request.schema.properties.edits).toMatchObject({ items: { properties: { sentence: { type: "string", maxLength: 1200 } } } });
    const r = await read(proposal(), ctx);
    expect(r).toMatchObject({ decision: "review", accepted: false, proof: "pending", original: strict, origin: { method: "offline" } });
    expect(r.mappings).toMatchObject([{ start: 0, end: strict.length, text: strict, components: ["Button"], clauses: [{ id: clause, role: "guard" }] }]);
    expect(r.mappings[0].clauses[0].projection).toContain("pure def canPay(");
    expect(r.mappings[0].clauses[0]).toMatchObject({ declaration: "index.canPay", generated: { file: "index.qnt" } });
    expect(r.roundTrip).toMatchObject({ matches: true, projected: r.proposed, quint: expect.stringContaining("amount <") });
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
    const separate = await read(p, context("Only shoppers may pay. Ship exactly when full."));
    expect(separate.open[0]).toContain("necessary only");
    const lower = await read(proposal(), context("Allow payment exactly when the amount is at least 1 cent."));
    expect(lower.open[0]).toContain("is at least");
    const two = context("Allow payment exactly when the amount is at least two cents.");
    expect(boundaryChoices(two)).toEqual([]);
    const wrong = proposal();
    wrong.edits[0].sentence = sentence.replace("greater than 0", "at least 20");
    expect((await read(wrong, two)).open[0]).toContain("is at least 2”");
  });
  it("keeps questions and ambiguous quantities unresolved even with a valid witness", async () => {
    expect((await aboveOneCent("one cent.")).decision).toBe("review");
    for (const limit of ["1 cent?!", "1 cent?”", "1,000 cents.", "1.75 cents.", "1/2 cent.", "one hundred cents.", "thirteen cents."]) {
      expect(await aboveOneCent(limit)).toMatchObject({ decision: "unresolved", accepted: false, observations: [] });
    }
    expect(boundaryChoices(context("Allow payment exactly when the amount is at least 0.5 cents."))).toEqual([]);
  });
  it("distinguishes quantities, declared units and relative bounds", async () => {
    expect((await aboveOneCent("1 cent.")).decision).toBe("review");
    await expect(aboveOneCent("1 dollar.")).rejects.toThrow("currency");
    for (const limit of ["1 unit.", "a dozen cents.", "１，０００ cents.", "1 cent‽", "1 plus 1 cents.", "the outstanding balance."]) {
      expect(await aboveOneCent(limit)).toMatchObject({ decision: "unresolved", accepted: false, observations: [] });
    }
    expect(boundaryChoices(context("Allow payment exactly when the amount is less than a dozen cents."))).toEqual([]);
    expect(boundaryChoices(context("Allow payment exactly when the amount is less than due minus paid."))).toEqual([sentence]);
    expect(boundaryChoices(context("Allow payment exactly when the amount is no less than due minus paid."))).toEqual([]);
    expect(boundaryChoices(context("Allow payment exactly when the amount is not at least due minus paid."))).toEqual([sentence]);
    const shifted = proposal();
    shifted.edits[0].sentence = sentence.replace("0 cents", "0 cents plus 1 cents");
    const checked = await read(shifted, context("Allow payment exactly when the amount is greater than 0 cents."));
    expect(checked).toMatchObject({ decision: "unresolved", observations: [] });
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
    const hidden = proposal();
    const status = id + "#update/status";
    hidden.mappings[0].clauses.push(status);
    hidden.edits.push({ clause: status, sentence: "Set status to if old.paid plus amount is old.due then OnHold else Pending." });
    expect((await read(hidden)).open).toEqual([expect.stringContaining(status)]);
    hidden.edits[1].sentence = "Set status to OnHold.";
    expect((await read(hidden)).decision).toBe("review");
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

function workspace(bound = false) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "review-payment-"));
  const file = "spec/index.md";
  const spec = path.join(root, file);
  const reply = path.join(root, "reply.json");
  const src = path.join(root, "src/payment.ts");
  fs.mkdirSync(path.join(root, "src"));
  fs.mkdirSync(path.join(root, "spec"));
  fs.writeFileSync(spec, bound ? checkout().replace("### A payment never exceeds the balance", "$&\nBind LemmaScript src/payment.ts#paymentAllowed equals guard.") : checkout());
  fs.writeFileSync(src, [
    'import { type Order, type Role, canPay } from "../gen/index.ts";', "//@ pure",
    "export function paymentAllowed(o: Order, amount: number, by: Role): boolean {",
    "  //@ requires inv(o)", "  //@ ensures \\result === (amount <= o.due - o.paid)", "  return canPay(o, amount, by);", "}",
  ].join("\n"));
  const control = path.join(root, "src/form.tsx");
  fs.writeFileSync(control, '<button data-story=\'spec/index.md, "Story: Check out"\' data-quint="pay">Pay</button>');
  const run = async (args: string[], text = strict, signal?: AbortSignal) => {
    const response = await reviewCommand([file, id, ...args, "--json"], root, Readable.from([Buffer.from(text)]), signal);
    return { status: response.status, output: response.output, review: JSON.parse(response.output) };
  };
  const inspect = (...args: string[]) => run(["--offline", reply, ...args]);
  const prepare = async () => {
    const { review } = await run(["--request"]);
    expect(review.request).toMatch(/^[a-f0-9]{64}$/);
    const envelope = { request: review.request, proposal: proposal() };
    envelope.proposal.mappings[0].components = [];
    fs.writeFileSync(reply, JSON.stringify(envelope));
    return envelope;
  };
  return { root, spec, reply, src, control, run, inspect, prepare, dispose: () => fs.rmSync(root, { recursive: true, force: true }) };
}

describe("review decisions", () => {
  it("ties every line to the saved source, witness, contract and controls and applies the exact comparison without sign-off", async () => {
    const w = workspace(true);
    try {
      await w.prepare();
      const previous = fs.readFileSync(w.spec, "utf8");
      const projected = (await w.run(["--project"])).review;
      expect(projected).toMatchObject({ matches: true, accepted: false, written: false, decision: "read-only" });
      expect(projected.projected).toEqual(projected.original);
      expect(projected.quint).toContain("amount <=");
      const contract = fs.readFileSync(w.src, "utf8");
      const { review: r } = await w.inspect();
      expect(r).toMatchObject({ decision: "review", accepted: false, written: false, proof: "pending" });
      expect(r.saved.controls).toEqual([expect.objectContaining({ file: "src/form.tsx", line: 1, direct: true })]);
      expect(r.contracts[0]).toMatchObject({ ref: "src/payment.ts#paymentAllowed", status: "new contract", proof: "pending" });
      expect(r.contracts[0].suggestedAnnotation).toMatchObject({ line: 5, after: expect.stringContaining(" < ") });
      expect(r.contracts[0].clauses.at(-1)).toMatchObject({ role: "ensures", line: 5 });
      expect(r.changes).toHaveLength(1);
      expect(r.changes[0].from).toEqual(previous.split("\n")[r.changes[0].line - 1]);
      expect(r.changes[0].to).toEqual(sentence);
      expect(r.changedWitnesses).toEqual([expect.objectContaining({ given: { ...given, amount: 6 } })]);
      expect(r.meaning.hash).not.toBe(r.saved.meaning.hash);
      expect((await w.inspect("--apply", "0".repeat(64))).status).toBe(1);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(previous);
      expect((await w.inspect("--apply", r.confirmation)).review).toMatchObject({ decision: "applied", written: true, accepted: false });
      expect(fs.readFileSync(w.spec, "utf8")).toBe(previous.replace("at most", "less than"));
      expect(fs.readFileSync(w.src, "utf8")).toBe(contract);
      expect(fs.readdirSync(path.dirname(w.spec))).toEqual(["index.md"]);
      expect((await w.inspect("--apply", r.confirmation)).review.decision).toBe("conflict");
    } finally { w.dispose(); }
  });

  it("checks owner compatibility again before applying the reviewed rule", async () => {
    const w = workspace();
    try {
      await w.prepare();
      const saved = fs.readFileSync(w.spec, "utf8");
      const { confirmation } = (await w.inspect()).review;
      fs.writeFileSync(path.join(w.root, "Anchor.toml"), "[workspace]");
      const blocked = await w.inspect("--apply", confirmation);
      expect(blocked.status).toBe(1);
      expect(blocked.review).toMatchObject({ decision: "unsupported", written: false, accepted: false });
      expect(fs.readFileSync(w.spec, "utf8")).toBe(saved);
      expect(fs.readdirSync(path.dirname(w.spec))).toEqual(["index.md"]);
    } finally { w.dispose(); }
  });

  it("reopens a moved base as a conflict and requires new evidence after a non-writing rebase", async () => {
    const w = workspace();
    try {
      const envelope = await w.prepare();
      const first = (await w.inspect()).review;
      fs.appendFileSync(w.spec, "\nAnother author's edit.\n");
      const changed = fs.readFileSync(w.spec, "utf8");
      expect((await w.inspect()).review.decision).toBe("conflict");
      expect((await w.inspect("--apply", first.confirmation)).review.decision).toBe("conflict");
      expect((await w.inspect("--rebase", "--apply", first.confirmation)).status).toBe(1);
      const rebased = (await w.inspect("--rebase")).review;
      expect(rebased).toMatchObject({ decision: "review", rebased: true, written: false });
      expect(rebased.confirmation).not.toBe(first.confirmation);
      fs.writeFileSync(w.reply, JSON.stringify({ ...envelope, request: rebased.request }));
      expect((await w.inspect("--apply", first.confirmation)).status).toBe(1);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(changed);
      expect((await w.inspect("--apply", rebased.confirmation)).status).toBe(0);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(changed.replace("at most", "less than"));
    } finally { w.dispose(); }
  });

  it("invalidates reused replies after contract, markup or imported source changes and refuses a generated owner or link", async () => {
    const w = workspace(true);
    try {
      const imported = path.join(w.root, "spec/types.md");
      fs.writeFileSync(imported, "# Limits\n## Domain\n### Amount\n```quint\npure val limit = 1\n```\n");
      fs.writeFileSync(w.spec, fs.readFileSync(w.spec, "utf8").replace("type Status", 'import types.* from "./types"\ntype Status'));
      for (const file of [w.src, w.control, imported]) {
        await w.prepare();
        fs.appendFileSync(file, "\n");
        expect((await w.inspect()).review.decision).toBe("conflict");
      }
      await w.prepare();
      fs.appendFileSync(w.src, "// @generated\n");
      expect((await w.inspect("--rebase")).status).toBe(1);
      fs.renameSync(w.spec, path.join(w.root, "backup"));
      fs.symlinkSync(path.join(w.root, "backup"), w.spec);
      expect((await w.run(["--request"])).status).toBe(1);
    } finally { w.dispose(); }
  });

  it("keeps unresolved, hostile, truncated and private inputs out of decisions, diagnostics and saved files", async () => {
    const w = workspace();
    try {
      const env = await w.prepare();
      const before = fs.readFileSync(w.spec, "utf8");
      const sentinel = "example-private-marker";
      const secret = "password=" + sentinel;
      for (const text of [
        JSON.stringify(env).slice(0, -1), JSON.stringify({ ...env, command: "touch UNEXPECTED" }),
        JSON.stringify({ ...env, proposal: { ...env.proposal, assumptions: [secret] } }),
        JSON.stringify({ ...env, proposal: { ...env.proposal, edits: [{ clause, sentence: "Allow exactly when " + sentinel + "." }] } }),
      ]) {
        fs.writeFileSync(w.reply, text);
        const response = await w.inspect("--apply", "0".repeat(64));
        expect(response.status).toBe(1);
        expect(response.output).not.toContain(sentinel);
      }
      expect((await w.run(["--request"], secret)).output).not.toContain(sentinel);
      env.proposal.questions.push("Which side owns the last cent?");
      fs.writeFileSync(w.reply, JSON.stringify(env));
      expect((await w.inspect()).review).toMatchObject({ decision: "unresolved", written: false });
      expect((await w.inspect()).review.confirmation).toBeUndefined();
      expect((await w.inspect("--apply", "0".repeat(64))).status).toBe(1);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(before);
    } finally { w.dispose(); }
  });

  it("supports reject, offline fallback and cancellation without persisting a draft", async () => {
    const w = workspace();
    try {
      const before = fs.readFileSync(w.spec, "utf8");
      expect((await w.run(["--reject"])).review.decision).toBe("rejected");
      expect((await w.run(["--cancel"])).review.decision).toBe("cancelled");
      expect((await w.run(["--local", "local:test"], strict, AbortSignal.abort())).review.decision).toBe("cancelled");
      expect((await w.run(["--local", "local:test", "--port", "0"])).review.decision).toBe("unavailable");
      await w.prepare();
      expect((await w.inspect()).status).toBe(0);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(before);
    } finally { w.dispose(); }
  });

  it("refuses a file edited during a provider response, protects another editor, and lets an explicit cancellation win", async () => {
    const w = workspace();
    const model = "local:test";
    const abort = new AbortController();
    const server = createServer((req, res) => {
      if (req.url === "/api/tags") return res.end(JSON.stringify({ models: [{ name: model, digest: "a".repeat(64) }] }));
      req.resume();
      req.on("end", () => {
        const reply = proposal();
        reply.mappings[0].components = [];
        fs.appendFileSync(w.spec, "\nEdited concurrently.\n");
        res.end(JSON.stringify({ model, done: true, done_reason: "stop", response: JSON.stringify(reply) }));
      });
    });
    try {
      server.listen(0, "127.0.0.1");
      await once(server, "listening");
      const address = server.address();
      if (!address || typeof address === "string") throw new Error("missing loopback port");
      const args = ["--local", model, "--port", String(address.port)];
      expect((await w.run(args)).review.decision).toBe("conflict");
      const after = fs.readFileSync(w.spec, "utf8");
      expect(after).toContain("Edited concurrently.");
      server.once("request", () => abort.abort());
      expect((await w.run(args, strict, abort.signal)).review.decision).toBe("cancelled");
      const envelope = await w.prepare();
      const r = (await w.inspect()).review;
      expect(r.confirmation).toMatch(/^[a-f0-9]{64}$/);
      const lock = w.spec + ".review-lock";
      fs.writeFileSync(lock, "another editor");
      expect((await w.inspect("--apply", r.confirmation)).review.decision).toBe("conflict");
      expect(fs.readFileSync(lock, "utf8")).toBe("another editor");
      fs.unlinkSync(lock);
      envelope.proposal.assumptions.push("No refunds.");
      fs.writeFileSync(w.reply, JSON.stringify(envelope));
      expect((await w.inspect("--apply", r.confirmation)).status).toBe(1);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(after);
    } finally {
      server.closeAllConnections();
      server.close();
      await once(server, "close");
      w.dispose();
    }
  });

  it("projects a version 2 action against its typed model without allowing an annotation or proposal edit", async () => {
    const [owner, file, , action] = actions[2];
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "review-scope-"));
    try {
      fs.cpSync(path.resolve(import.meta.dirname, "../../../../..", owner, "spec"), path.join(root, "spec"), { recursive: true });
      const target = path.join(root, file);
      const source = migrateAction(fs.readFileSync(target, "utf8"), actions[2]);
      fs.writeFileSync(target, source);
      const projection = await reviewCommand([file, action, "--project"], root);
      const saved = JSON.parse(projection.output);
      expect(saved).toMatchObject({ decision: "read-only", accepted: false, matches: true });
      expect(saved.projected).toContain("no entry in old.log");
      expect(saved.saved.definitions.some((d: { file: string }) => d.file !== file)).toBe(true);
      expect((await reviewCommand([file, action, "--project", "--apply", "0".repeat(64)], root)).status).toBe(1);
      expect(fs.readFileSync(target, "utf8")).toBe(source);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it("applies a confirmed version 2 comparison only after typed projection and distinguishing examples", async () => {
    const w = workspace();
    try {
      const file = "spec/index.md";
      const action = "checkout.submit";
      const before = checkout([
        "Rule " + action + " version 2.", ...actions[0][4], "Emit nothing.", "On refusal keep all and emit nothing.",
      ].join("\n"));
      fs.writeFileSync(w.spec, before);
      const words = "A shopper can submit a draft exactly when it has at least two units.";
      const run = async (...options: string[]) => {
        const result = await reviewCommand([file, action, ...options], w.root, Readable.from([Buffer.from(words)]));
        return JSON.parse(result.output);
      };
      const { request, dictionary } = await run("--request");
      expect(dictionary.slots.map((s: { name: string }) => s.name)).toEqual(["old", "by"]);
      const changed = actions[0][4][1].replace("greater than 0", "at least 2");
      const guard = action + "#guard";
      const sample = (units: number) => ({ given: { old: { status: "Draft", units, due: units * 5, paid: 0 }, by: "Shopper" }, allowed: units >= 2 });
      const inspect = async (sentence: string, cases = [sample(1), sample(2)]) => {
        const proposal = { rule: action, edits: [{ clause: guard, sentence }], questions: [], assumptions: [], cases,
          mappings: [{ index: 0, clauses: [guard], components: [] }] };
        fs.writeFileSync(w.reply, JSON.stringify({ request, proposal }));
        return run("--offline", w.reply);
      };
      for (const invalid of [changed.replace("old.units", "old.status"), "Allow exactly when call forged(old).", "Allow exactly when true."])
        expect((await inspect(invalid)).decision).toBe("invalid");
      expect((await inspect(changed, [sample(0), sample(2)])).decision).toBe("unresolved");
      const comparison = await inspect(changed);
      expect(comparison).toMatchObject({ grammar: 2, decision: "review", accepted: false, written: false, roundTrip: { matches: true } });
      expect(comparison.changedWitnesses).toMatchObject([{ previous: { allowed: true }, proposed: { allowed: false, after: sample(1).given.old } }]);
      expect(fs.readFileSync(w.spec, "utf8")).toBe(before);
      expect(await run("--offline", w.reply, "--apply", comparison.confirmation)).toMatchObject({ written: true, accepted: false });
      expect(fs.readFileSync(w.spec, "utf8")).toBe(before.replace(actions[0][4][1], changed));
      expect((await run("--offline", w.reply)).decision).toBe("conflict");
    } finally { w.dispose(); }
  }, 45_000);
});
