import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { contractBindings, readSpecs } from "vibestack/formal";
import { writeTextIfChanged } from "vibestack/design/project";
import { referenceCompiler } from "./reference-inputs.ts";

export const order = "examples/order";
export const ui = "template/packages/ui/src";
export const manifest = "apps/site/.cache/checkout-reference.sha256";
export const fromOrder = (repo: string) => createRequire(path.join(repo, order, "package.json"));

const authored = ["package.json", "pnpm-lock.yaml", "tsconfig.json", "vite.config.ts", "vitest.config.ts", "alchemy.run.ts",
  "spec", "src", "test", "deploy", "scripts", "prototype"];
const generated = ["gen/index.ts", "gen/_machine.ts", "gen/index.qnt", "gen/index.effect.vibe", "generated/checkout"];
const declarations = ["gen/index.effect", "src/app", "src/sign-in.auth", "src/routes"].map((file) => ".vibe/declarations/" + file + ".d.vibe.ts");

function inputDigest(repo: string, roots: string[], watch?: (file: string) => void) {
  const hash = createHash("sha256").update("checkout-reference-v1");
  const add = (file: string) => {
    const abs = path.join(repo, file);
    const stat = lstatSync(abs, { throwIfNoEntry: false });
    if (!stat || realpathSync(abs) !== abs) throw new Error("Missing or redirected checkout input: " + file);
    if (stat.isDirectory()) {
      for (const child of readdirSync(abs).sort()) {
        if (!child.startsWith(".") && child !== "__traces__" && child !== "node_modules") add(file + "/" + child);
      }
    } else {
      if (!stat.isFile()) throw new Error("Invalid checkout input: " + file);
      watch?.(abs);
      hash.update(JSON.stringify([file, createHash("sha256").update(readFileSync(abs)).digest("hex")]));
    }
  };
  for (const root of roots) add(root);
  return hash.digest("hex");
}

const inOrder = (file: string) => order + "/" + file;

export function fingerprint(repo: string, prepared: boolean, watch?: (file: string) => void) {
  const local = prepared ? [...authored, ...generated, ...declarations] : authored;
  return inputDigest(repo, [...local.map(inOrder), ui, "template/packages/design-system/tokens.json",
    "packages/vibestack/src/std", "packages/vibestack/package.json"], watch);
}

export function checkoutSpecs(root: string) {
  const specs = readSpecs(root);
  const bindings = contractBindings(specs);
  for (const { spec, rule, file } of bindings) {
    if (spec === "spec/index.md" && rule.id === "checkout.payment" && file !== "src/ledger.ts") throw new Error("Invalid checkout ledger binding");
  }
  return { specs, bindings };
}

export function prepareCheckout(repository: string): string {
  const repo = realpathSync(repository);
  const root = path.join(repo, order);
  const before = fingerprint(repo, false);
  checkoutSpecs(root);
  execFileSync("pnpm", ["run", "gen"], { cwd: root, stdio: "inherit" });
  const model = inputDigest(repo, generated.map(inOrder));
  const compiler = referenceCompiler(fromOrder(repo));
  const result = compiler.run(root, ["--noEmit", "-p", "tsconfig.json", "--pretty", "false", "--explainFiles"], 8 * 1024 * 1024);
  if (result.error) throw result.error;
  const { imports, diagnostics } = compiler.project.parseExplainFiles(result.stdout + "\n" + result.stderr, root);
  for (const issue of diagnostics) process.stderr.write(compiler.project.formatDiagnostic(issue) + "\n");
  if (result.status !== 0 || diagnostics.some((issue) => issue.category === "error")) throw new Error("Cannot resolve checkout imports");
  const digest = fingerprint(repo, true);
  for (const [file, target] of [
    ["gen/index.effect.vibe", "gen/index.ts"],
    ["src/app.vibe", "gen/index.effect.vibe"],
    ["src/app.vibe", "src/ledger.ts"],
    ["src/sign-in.auth.vibe", "gen/index.effect.vibe"],
    ["src/ledger.ts", "gen/index.ts"],
    ["test/app.test.vibe", "src/app.vibe"],
    ["test/app.test.vibe", "src/sign-in.auth.vibe"],
    ["test/app.test.vibe", "src/routes.vibe"],
  ]) {
    const source = path.join(root, file);
    const dest = path.join(root, target);
    const matches = imports.filter((edge) => edge.importer === source && path.resolve(path.dirname(source), edge.specifier) === dest);
    if (!matches.length || matches.some((edge) => edge.file !== dest)) throw new Error("Unresolved checkout import: " + file + " → " + target);
  }
  if (before !== fingerprint(repo, false) || model !== inputDigest(repo, generated.map(inOrder)) || digest !== fingerprint(repo, true)) {
    throw new Error("Checkout inputs changed during generation");
  }
  const target = path.join(repo, manifest);
  if ([path.dirname(target), target].some((file) => lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink())) {
    throw new Error("Redirected checkout manifest");
  }
  writeTextIfChanged(target, digest + "\n");
  return digest;
}
