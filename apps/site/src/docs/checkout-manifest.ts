import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { checkoutReference } from "./checkout.ts";
import { manifest, order, ui } from "./checkout-context.ts";
import { verifiedCheckout } from "./checkout-observations.ts";

export const receiptFile = "apps/site/.cache/checkout-evidence.json";

export function sourceRevision(repo: string) {
  if (!existsSync(path.join(repo, ".git"))) return;
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
  const inputs = [order, ui, "template/packages/design-system", "packages/vibestack/src", "packages/vibestack/package.json",
    "packages/vibestack/scripts", "pnpm-lock.yaml", "pnpm-workspace.yaml", ".nvmrc"];
  if (git("status", "--porcelain", "--untracked-files=all", "--", ...inputs)) return;
  const revision = git("log", "-1", "--format=%H", "--", ...inputs);
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error("Expected a pinned checkout source revision");
  return revision;
}

export function readCheckout(repo: string, watch: (file: string) => void) {
  const file = path.join(repo, receiptFile);
  const context = path.join(repo, manifest);
  watch(file);
  watch(context);
  if (!existsSync(context) && !existsSync(file)) return;
  const revision = sourceRevision(repo);
  if (!revision) throw new Error("Checkout evidence requires clean, pinned source files. Run the site reference command after committing the changes.");
  const reference = checkoutReference(repo, revision, watch);
  if (!existsSync(file)) return { reference, revision };
  if (realpathSync(file) !== file) throw new Error("Redirected checkout observations");
  const claim: unknown = JSON.parse(readFileSync(file, "utf8"));
  return { reference, revision, evidence: verifiedCheckout(reference, revision, claim) };
}
