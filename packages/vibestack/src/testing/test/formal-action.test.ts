import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { compileScratchSpecs, scratchTypecheck } from "../../compare.ts";
import { checkContracts } from "../../contract.ts";
import { actionSupport, bindAction, lowerAction, printAction } from "../../formal-action.ts";
import { parseSpec } from "../../parse.ts";
import { proposalContext } from "../../proposal.ts";
import { ruleMeaning } from "../../review.ts";
import { loadGeneratedTsModule } from "../../targets/test/_helpers.ts";
import { actions, migrateAction } from "./_scoped-actions.ts";

const repo = path.resolve(import.meta.dirname, "../../../../..");
const dirs: string[] = [];
function temp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "formal-action-"));
  dirs.push(dir);
  return dir;
}
afterEach(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });

const [owner, file, , id] = actions[2];
const server = migrateAction(fs.readFileSync(path.join(repo, owner, file), "utf8"), actions[2]);
const parse = (text: string) => parseSpec("", file, text).rules.find((r) => r.formal?.id === id)!.formal!;

describe("controlled collection actions", () => {
  it("publishes the checked clause roles and examples for each grammar version", () => {
    const guide = fs.readFileSync(path.join(repo, "SPEC.md"), "utf8");
    const rows = Object.entries(actionSupport).map(([role, v]) => "| " + role + " | " + v[1] + " | " + (v[2] ?? "Unsupported") + " |");
    expect(guide).toContain(["| Clause | Version 1 | Version 2 |", "| --- | --- | --- |", ...rows, ""].join("\n"));
    const examples = [...guide.matchAll(/^```formal\n([\s\S]*?)\n```$/gm)].map((m) => m[1]);
    const versions = actions.flatMap((fixture) => {
      const [project, source] = fixture;
      const text = migrateAction(fs.readFileSync(path.join(repo, project, source), "utf8"), fixture);
      return parseSpec("", source, text).rules.flatMap((r) => r.formal ?? []);
    });
    for (const v of [1, 2] as const) {
      const supported = Object.entries(actionSupport).filter(([, entry]) => entry[v]).map(([role]) => role);
      const covered = versions.filter((r) => r.version === v).flatMap((r) => r.clauses.map((c) => c.role));
      expect(new Set(covered)).toEqual(new Set(supported));
      const example = versions.find((r) => r.version === v && examples.includes(r.clauses.map((c) => c.sentence).join("\n")));
      expect(example).toBeDefined();
    }
  });

  it.each([
    ["no entry in", "no client in", "ambiguous"],
    ["no entry in", "no allows in", "ambiguous"],
    ["entry.seq is input.seq", "some other in old.log satisfies (true)", "nested binding"],
    ["Set todos to if call allows(old, input.client, input.seq, input.op) then call applyOp(old.todos, input.op) else old.todos.\n", "", "incomplete frame"],
    ["old.version plus 1", "old.version" + " plus 1".repeat(50), "too deeply"],
    ["no entry in", "some old in", "ambiguous"],
    ["entry.seq is", "entry.value is other or entry.seq is", "unbound"],
    ["entry.seq is", "entry.seq is 1 or entry.seq is", "parentheses"],
    ["old.log", "new.log", "unbound"],
    ["input.seq", "seq", "unbound"],
    ["client: input.client, seq:", "client: input.client, client:", "repeated record field"],
    ["Append to log", "Append to missing", "unknown or repeated"],
    ["Keep none.", "Keep log.", "repeated field"],
    ["Append to log", "Queue to log", "expected Keep"],
    ["Emit nothing.", "Emit input.seq.", "only Emit nothing"],
    ["On refusal keep all", "On refusal append", "refusal frame"],
    ["old.version plus 1", "old.version plus 9007199254740992", "unbound"],
    ["Input seq", "Input by", "shadowed"],
    ["call allows", "call input", "ambiguous helper"],
    ["call allows", "call std_allows", "expected a name"],
    ["Emit nothing.", "Eventually log it.", "only Emit nothing"],
  ])("refuses unsupported or ambiguous %s changed to %s", (a, b, why) => {
    expect(() => parse(server.replace(a, b))).toThrow(why);
  });

  it("keeps the key scope, list order, negation and old-state references explicit", () => {
    const original = parse(server);
    const positive = parse(server.replace("no entry", "some entry"));
    expect(original.clauses.map((c) => c.id)).toEqual(positive.clauses.map((c) => c.id));
    const projection = (text: string) => lowerAction(parse(text)).join("\n");
    expect(projection(server)).toContain("not(s.log.some(entry => ((entry.client == client) and (entry.seq == seq))))");
    expect(projection(server)).toContain("log: s.log.append({ client: client, seq: seq, op: op, ok: allows(s, client, seq, op) })");
    expect(projection(server.replace("no entry", "some entry"))).not.toContain("not(s.log.some");
    expect(projection(server.replace("entry.client is", "entry.client is not"))).toContain("entry.client != client");
    expect(() => proposalContext(file, server, id, "Change a client.")).toThrow("version 1");
  });

  it("requires a version 1 rule for a LemmaScript binding and identifies the attempted source", async () => {
    const spec = parseSpec("", file, server.replace("```formal", "Bind LemmaScript src/api.ts#canRequest equals guard.\n\n```formal"));
    await expect(checkContracts(temp(), [spec], [], [], new AbortController().signal)).rejects.toThrow(/server.md:\d+ .*version 1/);
  });

  it("isolates concurrent reviews with the same module name and refuses missing or nonlocal inputs", async () => {
    const input = (value: string) => ({ text: `module order { pure val total: int = ${value} }`, key: value });
    const runs = await Promise.all(["2", "true", "3"].map((v) => scratchTypecheck("order.qnt", { "order.qnt": input(v) })));
    expect(runs.map((r) => r.status)).toEqual([0, 1, 0]);
    expect(runs[1].files["ir.json"]).toMatch(/bool/);
    await expect(scratchTypecheck("order.qnt", {})).rejects.toThrow("Missing scratch module");
    await expect(scratchTypecheck("order.qnt", { "order.qnt": input("2"), "../other.qnt": input("3") })).rejects.toThrow("local Quint module");
  });

  it("points to a mistyped expression and keeps opaque replies outside the migration", async () => {
    const root = temp();
    const echo = actions[3];
    fs.cpSync(path.join(repo, echo[0], "spec"), path.join(root, "spec"), { recursive: true });
    const target = path.join(root, echo[1]);
    const text = migrateAction(fs.readFileSync(target, "utf8"), echo);
    fs.writeFileSync(target, text.replace("Set name to input.name.", "Set name to true."));
    await expect(compileScratchSpecs(root)).rejects.toThrow(/echo.md:\d+:1 .*echo.enter#update\/name/);
    fs.writeFileSync(target, text.replace("old.sent is 0", 'call reply(old.sent) is not ""'));
    await expect(compileScratchSpecs(root)).rejects.toThrow("unsupported or opaque helper reply");
  }, 45_000);

  for (const project of new Set(actions.map(([app]) => app))) {
    it("binds typed expressions and preserves the reviewed behavior of " + project, async () => {
      const root = temp();
      fs.cpSync(path.join(repo, project, "spec"), path.join(root, "spec"), { recursive: true });
      const before = await compileScratchSpecs(root);
      const fixtures = actions.filter(([app]) => app === project);
      for (const fixture of fixtures) {
        const target = path.join(root, fixture[1]);
        fs.writeFileSync(target, migrateAction(fs.readFileSync(target, "utf8"), fixture));
      }
      const after = await compileScratchSpecs(root);
      const definitions = (run: typeof before) => run.specs.flatMap((s) => s.rules.map((r) => [s.name, r.key, r.defs]));
      expect(definitions(after)).toEqual(definitions(before));
      for (const [, source, guard, stable] of fixtures) {
        const spec = after.specs.find((s) => s.file === source)!;
        const rule = spec.rules.find((r) => r.formal?.id === stable)!;
        const action = rule.formal!;
        if (action.version !== 2) throw new Error("missing structured action");
        const model = after.models.get(spec.name)!;
        const original = before.models.get(spec.name)!;
        const signature = (m: typeof model) => m.transitions.map((t) => [t.name, t.guard, t.guardParams, t.emits, t.params.map((p) => p.name)]);
        expect(signature(model)).toEqual(signature(original));
        expect(ruleMeaning(spec, rule, after.specs).id).toBe(stable);
        const clauses = bindAction(action, model.ir, spec.qnt);
        for (const c of clauses) expect(actionSupport[c.role][action.version]).toBeTruthy();
        if (stable === "collaboration.request") {
          expect(clauses.find((c) => c.id.endsWith("/todos"))?.references).toEqual(expect.arrayContaining(["todo::applyOp", "server::allows"]));
          expect(clauses.find((c) => c.id.endsWith("/op"))?.references).toContain("todo.Op");
          const stale = { ...model.ir, links: model.ir.links.filter((l) => l.module !== "todo") };
          const updateSpan = action.clauses.find((c) => c.id.endsWith("/todos"))!.span;
          expect(() => bindAction(action, stale, spec.qnt)).toThrow(updateSpan.file + ":" + updateSpan.line + ":");
          expect(() => bindAction(action, stale, spec.qnt)).toThrow("unsupported or opaque helper applyOp");
          expect(() => bindAction(action, model.ir, "")).toThrow("missing generated line");
          const alternative = parse(server.replace("no entry", "some entry"));
          expect(printAction(alternative, model.ir)).toEqual(printAction(action));
          expect(() => bindAction(alternative, model.ir, spec.qnt)).toThrow("typed projection disagrees");
          const previous = ruleMeaning(spec, rule, after.specs);
          const changed = after.specs.map((s) => s !== spec ? s : parseSpec(root, s.file, fs.readFileSync(path.join(root, s.file), "utf8").replace("and opAllowed(s.todos, op)", "and false")));
          const updated = changed.find((s) => s.file === source)!;
          expect(ruleMeaning(updated, updated.rules.find((r) => r.formal?.id === stable)!, changed).hash).not.toBe(previous.hash);
        }
        const lines = fs.readFileSync(path.join(root, source), "utf8").split("\n");
        for (const c of clauses) {
          expect(lines[c.span.line - 1]).toBe(c.sentence);
          expect(c.generated.end).toBeGreaterThan(c.generated.column);
          expect(c.declaration).toBe(spec.name + "." + (c.role === "guard" ? guard : action.action));
        }
        const typed = printAction(action, model.ir);
        expect(typed).toBe(printAction(action));
        const surface = lines.join("\n").replace(action.clauses.map((c) => c.sentence).join("\n"), typed);
        const reread = parseSpec(root, source, surface).rules.find((r) => r.formal?.id === stable)!.formal!;
        expect(lowerAction(reread)).toEqual(lowerAction(action));
        expect(reread.clauses.map((c) => c.id)).toEqual(action.clauses.map((c) => c.id));
        const programs = [await loadGeneratedTsModule(temp(), before.models, spec.name), await loadGeneratedTsModule(temp(), after.models, spec.name)];
        const check = (state: object, raw: object, allowed: boolean, result: object, by?: string) => {
          for (const { step, enabled } of programs) {
            if (typeof step !== "function" || typeof enabled !== "function") throw new Error("missing typed dispatch");
            const event = { type: action.action, ...raw };
            expect(enabled(state, event, by)).toBe(allowed);
            expect(step(state, event, by)).toEqual(result);
          }
        };
        const op = { tag: "Create", id: "a", title: "Milk" };
        if (stable === "checkout.submit") {
          const payment = spec.rules.find((r) => r.formal?.id === "checkout.payment")!.formal!;
          expect(payment.version).toBe(1);
          expect(new Set(payment.clauses.map((c) => c.role))).toEqual(new Set(Object.keys(actionSupport)));
          expect(printAction(payment, model.ir)).toBe(printAction(payment));
          const draft = { status: "Draft", units: 1, due: 5, paid: 0 };
          check(draft, {}, true, { ...draft, status: "Pending" }, "Shopper");
          check(draft, {}, false, draft, "Staff");
          const empty = { ...draft, units: 0, due: 0 };
          check(empty, {}, false, empty, "Shopper");
        } else if (stable === "collaboration.queue") {
          const client = { confirmed: [], seen: 0, pending: [], online: false, made: 0, refusals: 0 };
          const queued = { ...client, pending: [{ seq: 1, op }], made: 1 };
          check(client, { op }, true, queued);
          check(queued, { op }, false, queued);
          const rename = { tag: "Rename", id: "a", title: "Oats" };
          check(queued, { op: rename }, true, { ...queued, pending: [...queued.pending, { seq: 2, op: rename }], made: 2 });
        } else if (stable === "collaboration.request") {
          const request = { client: "a", seq: 1, op };
          const accepted = { todos: [{ id: "a", title: "Milk", done: false, deleted: false }], version: 1, log: [{ ...request, ok: true }] };
          check({ todos: [], version: 0, log: [] }, request, true, accepted);
          check(accepted, request, false, accepted);
          check(accepted, { ...request, op: { ...op, title: "Oats" } }, false, accepted);
          for (const next of [{ ...request, seq: 2 }, { ...request, client: "b" }]) {
            const refused = { ...accepted, log: [...accepted.log, { ...next, ok: false }] };
            check(accepted, next, true, refused);
            check(refused, next, false, refused);
          }
        } else {
          const e = { name: "", sent: 0, net: [], heard: "" };
          check(e, { name: "Ada" }, true, { ...e, name: "Ada" });
          const sent = { ...e, name: "Ada", sent: 1, net: [0, 0] };
          check(sent, { name: "Grace" }, false, sent);
          expect(model.opaques.map((o) => o.name)).toEqual(["reply"]);
          expect([...model.fair]).toEqual([["deliver", "strong"], ["resend", "weak"]]);
        }
      }
    }, 90_000);
  }
});
