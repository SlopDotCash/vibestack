import { execFileSync } from "node:child_process";
import { lstatSync, mkdtempDisposableSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { writeTextIfChanged } from "vibestack/design/project";
import { checkoutReference, prepareCheckout } from "./checkout.ts";
import { order } from "./checkout-context.ts";
import { attestation, observedCheckout, verifiedCheckout } from "./checkout-observations.ts";
import { receiptFile, sourceRevision } from "./checkout-manifest.ts";

const repo = path.resolve(import.meta.dirname, "../../../..");
const root = path.join(repo, order);
const revision = sourceRevision(repo);
if (!revision) throw new Error("Commit the checkout sources before recording observations");
execFileSync("pnpm", ["install", "--ignore-workspace", "--frozen-lockfile", "--prefer-offline"], { cwd: root, stdio: "inherit" });
const pin = prepareCheckout(repo);
const reference = checkoutReference(repo, revision);
const run = (...args: string[]) => execFileSync("pnpm", ["exec", ...args], {
  cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024, env: { ...process.env, ALCHEMY_FAST_DISTILLED: "1" },
});
const cli = (...args: string[]) => run("node", "node_modules/vibestack/bin/spec.js", ...args);
using scratch = mkdtempDisposableSync(path.join(tmpdir(), "checkout-evidence-"));
function results(name: string, args: string[]): unknown {
  const file = path.join(scratch.path, name + ".json");
  run("vitest", "run", ...args, "--reporter=json", "--outputFile=" + file);
  return JSON.parse(readFileSync(file, "utf8"));
}
run("vite", "build");
const check = cli("check", "--json", "--frozen").trim().split("\n").at(-1);
if (!check) throw new Error("No frozen checkout check receipt");
cli("qa", "run", "--changed");
const evidence = observedCheckout(reference, repo, {
  check: JSON.parse(check),
  qa: JSON.parse(cli("qa", "trace", "--json")),
  app: results("order", []),
  worker: results("worker", ["-c", "deploy/vitest.config.ts"]),
  replay: JSON.parse(run("node", "--input-type=module", "-e", `import { initial, enabled, step } from "./gen/index.ts";
let o = initial;
for (const event of [{ type: "addItem", qty: 2 }, { type: "submit" }, { type: "pay", amount: 4 }]) {
  if (!enabled(o, event, "Shopper")) throw Error("Checkout setup refused");
  o = step(o, event, "Shopper");
}
if (o.status !== "Pending" || o.due !== 10 || o.paid !== 4) throw Error("Unexpected starting order");
process.stdout.write(JSON.stringify([0,5,6,7].map((cents) => {
  const event = { type: "pay", amount: cents };
  const allowed = enabled(o, event, "Shopper");
  const result = allowed ? step(o, event, "Shopper") : o;
  return { cents, allowed, state: result.status, paid: result.paid };
})));`)),
});
const claim = attestation(reference, revision, evidence);
const after = checkoutReference(repo, revision);
if (after.digest !== pin || sourceRevision(repo) !== revision) throw new Error("Checkout changed during observation");
verifiedCheckout(after, revision, claim);
const file = path.join(repo, receiptFile);
if (lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected checkout observations");
writeTextIfChanged(file, JSON.stringify(claim) + "\n");
const key = path.join(repo, "apps/site/.cache/checkout-reference.json");
if (lstatSync(key, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected reference revision");
const head = execFileSync("git", ["rev-parse", "--verify", "HEAD"], { cwd: repo, encoding: "utf8" }).trim();
writeTextIfChanged(key, JSON.stringify({ revision: head }) + "\n");
