// Records the files of a real `bos init` shell that --target everything-dev builds on into
// test/fixtures/everything-dev-shell.json, which the tests' stub `bos` (test/fixtures/bos-init-stub.mjs) writes back.
//   node scripts/everything-dev-fixture.mjs            runs the pinned bos init (needs the network)
//   node scripts/everything-dev-fixture.mjs <shell>    records a shell already scaffolded with bosInitArgs("my-counter")
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { BOS_ENV, SHELL_FILES, bosInitArgs, stageEverythingDevShell } = await import(path.join(here, "../src/everything-dev/bos-init.ts"));

/** What the overlay reads or must leave alone, beyond the files it builds on. */
const RECORDED = [
  ...SHELL_FILES,
  ".gitignore",
  ".env.example",
  ".bos/sync-snapshot.json",
  "api/tests/types.d.ts",
  "ui/src/routes/_public.tsx",
  "ui/src/lib/api-types.gen.ts",
];

delete process.env[BOS_ENV];
const stage = process.argv[2] === undefined ? await stageEverythingDevShell("my-counter") : undefined;
const shell = stage?.dir ?? process.argv[2];
const files = {};
try {
  for (const rel of RECORDED) {
    const file = path.join(shell, rel);
    if (!fs.existsSync(file)) throw new Error(`${shell} has no ${rel}`);
    files[rel] = fs.readFileSync(file, "utf8");
  }
} finally {
  stage?.dispose();
}
const out = path.join(here, "../test/fixtures/everything-dev-shell.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ args: bosInitArgs("my-counter"), files }, null, 2)}\n`);
process.stdout.write(`Recorded ${Object.keys(files).length} files in ${path.relative(process.cwd(), out)}\n`);
