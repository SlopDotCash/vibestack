import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compileScratchSpecs } from "../../compare.ts";
import { prepareCases } from "../../proposal-cases.ts";
import { actions, migrateAction } from "./_scoped-actions.ts";

async function migrated(index: number) {
  using scratch = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "proposal-actions-"));
  const fixture = actions[index];
  const [owner, file, , id] = fixture;
  fs.cpSync(path.resolve(import.meta.dirname, "../../../../..", owner, "spec"), path.join(scratch.path, "spec"), { recursive: true });
  const target = path.join(scratch.path, file);
  fs.writeFileSync(target, migrateAction(fs.readFileSync(target, "utf8"), fixture));
  const run = await compileScratchSpecs(scratch.path);
  const rule = run.specs.find((s) => s.file === file)?.rules.find((r) => r.formal?.id === id)?.formal;
  if (rule?.version !== 2) throw new Error("missing migrated fixture " + id);
  return prepareCases(run, rule);
}

describe("typed proposal examples", () => {
  it("checks the actor, case shape and exact numeric inputs before calling Quint", async () => {
    const { slots, given, outcomes } = await migrated(0);
    const old = { status: "Draft", units: 1, due: 5, paid: 0 };
    expect(slots.map((s) => s.name)).toEqual(["old", "by"]);
    expect(given.properties.by).toEqual({ type: "string", enum: ["Shopper", "Staff"] });
    await expect(outcomes([{ given: { old, by: "Shopper" } }, { given: { old, by: "Staff" } }])).resolves.toEqual([
      { allowed: true, after: { ...old, status: "Pending" } }, { allowed: false, after: old },
    ]);
    for (const input of [{ old }, { old, by: "Unknown" }, { old, input: {}, by: "Shopper" },
      { old: { ...old, units: 1.5 }, by: "Shopper" }, { old: { ...old, due: 2 ** 53 }, by: "Staff" }]) {
      await expect(outcomes([{ given: input }])).rejects.toThrow("invalid proposal case");
    }
  }, 45_000);

  it("runs imported helpers with sum inputs and distinguishes a logged refusal from a disabled duplicate", async () => {
    const { given, outcomes } = await migrated(2);
    const old = { todos: [], version: 0, log: [] };
    const op = { tag: "Create", id: "x", title: "Milk" };
    const input = { client: "a", seq: 1, op };
    const accepted = { todos: [{ id: "x", title: "Milk", done: false, deleted: false }], version: 1, log: [{ ...input, ok: true }] };
    const again = { ...input, seq: 2 };
    expect(given.required).toEqual(["old", "input"]);
    expect(given.properties.input).toMatchObject({ properties: { op: { oneOf: expect.any(Array) } } });
    await expect(outcomes([{ given: { old, input } }, { given: { old: accepted, input } }, { given: { old: accepted, input: again } }])).resolves.toEqual([
      { allowed: true, after: accepted },
      { allowed: false, after: accepted },
      { allowed: true, after: { ...accepted, log: [...accepted.log, { ...again, ok: false }] } },
    ]);
    for (const invalid of [{ ...op, tag: "Upsert" }, { tag: "Create", id: "x" }, { ...op, done: false }, { ...op, title: 'a")' },
      { ...op, title: "a\\b" }, { ...op, title: "a\nb" }, { ...op, title: "a".repeat(257) }]) {
      await expect(outcomes([{ given: { old, input: { ...input, op: invalid } } }])).rejects.toThrow("invalid proposal case");
    }
    await expect(outcomes([{ given: { old: { ...old, log: [false] }, input } }])).rejects.toThrow("invalid proposal case");
    await expect(outcomes([{ given: { old: { ...old, version: Number.MAX_SAFE_INTEGER }, input } }])).rejects.toThrow(/beyond 2\^53/);
  }, 45_000);

  it("evaluates the local view before the imported predicate and preserves pending edit order", async () => {
    const { outcomes } = await migrated(1);
    const create = { tag: "Create", id: "q", title: "First" };
    const update = { tag: "Rename", id: "q", title: "Second" };
    const pending = [{ seq: 1, op: create }];
    const old = { confirmed: [], seen: 0, pending, online: false, made: 1, refusals: 0 };
    await expect(outcomes([{ given: { old, input: { op: update } } }, { given: { old, input: { op: create } } }])).resolves.toEqual([
      { allowed: true, after: { ...old, made: 2, pending: [...pending, { seq: 2, op: update }] } },
      { allowed: false, after: old },
    ]);
  }, 45_000);

  it("allows only synthetic names in both the old state and input, keeping the opaque reply out of evaluation", async () => {
    const { given, outcomes } = await migrated(3);
    const old = { name: "", sent: 0, net: [], heard: "" };
    const input = { name: "sample" };
    const busy = { ...old, sent: 1, net: [0, 0] };
    expect(given.properties.input).toMatchObject({ properties: { name: { enum: ["", "sample"] } } });
    await expect(outcomes([{ given: { old, input } }, { given: { old: busy, input } }])).resolves.toEqual([
      { allowed: true, after: { ...old, name: "sample" } }, { allowed: false, after: busy },
    ]);
    await expect(outcomes([{ given: { old, input: { name: "Ada" } } }])).rejects.toThrow("invalid proposal case");
    await expect(outcomes([{ given: { old: { ...old, name: "Ada" }, input } }])).rejects.toThrow("invalid proposal case");
  }, 45_000);
});
