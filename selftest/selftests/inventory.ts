import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createVitest } from "vitest/node";

const root = path.resolve(import.meta.dirname, "../..");
type Inventory = Record<string, Record<string, { count: number; sha256: string }>>;
const packages = ["vibestack", "studio", "create-vibestack", "targets"];
const relative = (file: string) => path.relative(root, file).split(path.sep).join("/");

export async function inventory(): Promise<Inventory> {
  const result: Inventory = {};
  for (const name of packages) {
    const target = name === "targets", dir = path.join(root, "packages", target ? "vibestack" : name);
    const suite = await createVitest("test", {
      root: dir, config: path.join(dir, target ? "vitest.targets.config.ts" : "vitest.config.ts"),
      watch: false, maxWorkers: 2, reporters: [], passWithNoTests: false,
    });
    try {
      const specs = await suite.getRelevantTestSpecifications();
      const { testModules, unhandledErrors } = await suite.collect([], { staticParse: false });
      assert.deepEqual(unhandledErrors, []);
      assert.ok(specs.length, "empty test inventory for " + name);
      const files = new Map<string, string[]>();
      for (const item of testModules) {
        const rel = relative(item.moduleId);
        assert.ok(rel.startsWith("packages/"), rel);
        assert.deepEqual(item.errors(), [], rel);
        const cases = files.get(rel) ?? [];
        for (const test of item.children.allTests()) cases.push([test.project.name, test.fullName].join("/"));
        assert.ok(cases.length, "no cases registered by " + rel);
        files.set(rel, cases);
      }
      assert.deepEqual([...files.keys()].sort(), [...new Set(specs.map((s) => relative(s.moduleId)))].sort());
      result[name] = Object.fromEntries([...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([rel, cases]) => [
        rel, { count: cases.length, sha256: createHash("sha256").update(JSON.stringify(cases.sort())).digest("hex") },
      ]));
    } finally { await suite.close(); }
  }
  return result;
}

if (import.meta.main) {
  const cases = await inventory(), file = path.join(import.meta.dirname, "inventory.json");
  if (process.argv[2] === "--write") fs.writeFileSync(file, JSON.stringify(cases, null, 2) + "\n");
  else assert.deepEqual(cases, JSON.parse(fs.readFileSync(file, "utf8")), "Changed test inventory. Inspect each difference before regenerating with node selftest/selftests/inventory.ts --write");
  for (const [name, files] of Object.entries(cases)) {
    process.stdout.write(name + " " + Object.keys(files).length + " files " + Object.values(files).reduce((sum, f) => sum + f.count, 0) + " cases\n");
  }
}
