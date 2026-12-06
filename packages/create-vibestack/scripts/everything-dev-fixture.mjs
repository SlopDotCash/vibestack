// Records the files of a real `bos init` shell that --target everything-dev builds on into
// test/fixtures/everything-dev-shell.json, which the tests' stub `bos` (test/fixtures/bos-init-stub.mjs) writes back.
//   node scripts/everything-dev-fixture.mjs            runs the pinned bos init (needs the network)
//   node scripts/everything-dev-fixture.mjs <shell>    records a shell already scaffolded with bosInitArgs("my-counter")
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { EVERYTHING_DEV_CLI_PIN, SHELL_FILES, bosInitArgs } = await import(path.join(here, "../src/everything-dev/bos-init.ts"));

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

let shell = process.argv[2];
let stage;
if (shell === undefined) {
  stage = fs.mkdtempSync(path.join(os.tmpdir(), "everything-dev-fixture-"));
  const run = spawnSync("pnpm", [`--package=everything-dev@${EVERYTHING_DEV_CLI_PIN}`, "dlx", "bos", ...bosInitArgs("my-counter")], {
    cwd: stage,
    env: { ...process.env, BOS_NO_BANNER: "1" },
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (run.status !== 0) process.exit(run.status ?? 1);
  shell = path.join(stage, "shell");
}

const files = {};
for (const rel of RECORDED) {
  const file = path.join(shell, rel);
  if (!fs.existsSync(file)) throw new Error(`${shell} has no ${rel}`);
  files[rel] = fs.readFileSync(file, "utf8");
}
const out = path.join(here, "../test/fixtures/everything-dev-shell.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ args: bosInitArgs("my-counter"), files }, null, 2)}\n`);
if (stage !== undefined) fs.rmSync(stage, { recursive: true, force: true });
process.stdout.write(`Recorded ${Object.keys(files).length} files in ${path.relative(process.cwd(), out)}\n`);
