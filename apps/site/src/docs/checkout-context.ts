import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type * as Project from "vibelang/project";
import { writeTextIfChanged } from "vibestack/design/project";

export const order = "examples/order";
export const ui = "template/packages/ui/src";
export const manifest = "apps/site/.cache/checkout-reference.sha256";
export const fromOrder = (repo: string) => createRequire(path.join(repo, order, "package.json"));

const authored = ["package.json", "pnpm-lock.yaml", "tsconfig.json", "vite.config.ts", "vitest.config.ts", "alchemy.run.ts",
  "spec", "src", "test", "deploy", "scripts", "prototype"];
const generated = ["gen/index.ts", "gen/_machine.ts", "gen/index.qnt", "gen/index.effect.vibe", "generated/checkout",
  ...["gen/index.effect", "src/app", "src/sign-in.auth", "src/routes"].map((file) => ".vibe/declarations/" + file + ".d.vibe.ts")];

export function fingerprint(repo: string, prepared: boolean, watch?: (file: string) => void) {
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
  for (const file of [...authored, ...(prepared ? generated : [])]) add(order + "/" + file);
  for (const file of [ui, "template/packages/design-system/tokens.json", "packages/vibestack/src/std", "packages/vibestack/package.json"]) add(file);
  return hash.digest("hex");
}

export function prepareCheckout(repository: string): string {
  const repo = realpathSync(repository);
  const root = path.join(repo, order);
  const before = fingerprint(repo, false);
  for (const args of [["gen"], ["exec", "vibelang", "--noEmit", "-p", "tsconfig.json"]]) {
    execFileSync("pnpm", args, { cwd: root, stdio: "inherit" });
  }
  const digest = fingerprint(repo, true);
  const compiler = fromOrder(repo)("vibelang/project") as typeof Project;
  const { imports, errors } = compiler.projectImports({ project: path.join(root, "tsconfig.json") });
  if (errors.length) throw new Error("Cannot resolve checkout imports");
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
  if (before !== fingerprint(repo, false) || digest !== fingerprint(repo, true)) throw new Error("Checkout inputs changed during generation");
  const target = path.join(repo, manifest);
  if ([path.dirname(target), target].some((file) => lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink())) {
    throw new Error("Redirected checkout manifest");
  }
  writeTextIfChanged(target, digest + "\n");
  return digest;
}
