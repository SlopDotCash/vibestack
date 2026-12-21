import { cpSync, lstatSync, mkdirSync, mkdtempDisposableSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTokenProject, writeTextIfChanged } from "vibestack/design/project";
import { checkedForms, type FormPlan } from "vibestack/stories/controls";
import { checkoutPath } from "./checkout-path.ts";

// spec/index.md, "Story: Check out"
const guard = "A payment never exceeds the balance";
const submission = "A signed-in shopper sends a payment once";
const plan: FormPlan = {
  spec: "spec/index.md",
  story: "Story: Check out",
  controls: {
    Button: { name: "Pay", quint: "pay", rule: guard },
    Dialog: { name: "Payment details", quint: "canPay", rule: guard },
    LabeledField: { name: "Amount in cents", quint: "paymentReady", rule: submission },
    Form: { name: "Payment", quint: "beginPayment", rule: submission },
    Status: { name: "Payment status", quint: "finishPayment", rule: "Late replies never roll the order back" },
  },
  retry: "retryReady",
  retryLabel: "Retry payment",
  details({ id, condition }) {
    const upper = condition.kind === "binary" && condition.op === "and" && condition.right;
    if (id !== "checkout.payment" || !upper || upper.kind !== "binary" || upper.left.kind !== "ref" || upper.left.name !== "amount" ||
        upper.right.kind !== "binary" || upper.right.op !== "minus" || upper.right.left.kind !== "ref" || upper.right.left.name !== "old.due" ||
        upper.right.right.kind !== "ref" || upper.right.right.name !== "old.paid") throw new Error("Review the payment limit before describing this form");
    if (upper.op === "is at most") return "Pay part or all of the balance in whole cents.";
    if (upper.op === "is less than") return "Pay less than the balance in whole cents.";
    throw new Error("Review the payment comparison before describing this form");
  },
  pending: "Sending",
  uncertain: "Uncertain",
  messages: { Editing: "Enter whole cents", Sending: "Sending payment", Uncertain: "Check payment", Declined: "Payment declined", Confirmed: "Payment confirmed" },
};

const root = dirname(import.meta.dirname);
const generated = join(root, "generated");
const ui = join(generated, "checkout");
const assets = dirname(fileURLToPath(import.meta.resolve("vibestack/stories/checked-ui")));

function directory(path: string) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (stat && !stat.isDirectory()) throw new Error("Expected a regular directory: " + path);
  if (!stat) mkdirSync(path);
}

function files(path: string) {
  return readdirSync(path, { recursive: true, withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return [];
    if (!entry.isFile()) throw new Error("Expected a regular checkout file: " + entry.name);
    return [relative(path, join(entry.parentPath, entry.name))];
  });
}

const sources = files(assets);
using scratch = mkdtempDisposableSync(join(root, ".checkout-"));
const stage = join(scratch.path, "ui");
cpSync(assets, stage, { recursive: true });
writeTextIfChanged(join(stage, "tsconfig.json"), JSON.stringify({ extends: "../../tsconfig.json", include: ["src"] }));
buildTokenProject(stage);
if (process.env.PATH) process.env.PATH = checkoutPath(root, process.env.PATH);
const compile = await checkedForms(root, stage);
const { source } = compile(plan);

directory(generated);
directory(ui);
files(ui);
for (const file of [...sources, "tsconfig.json", "generated/theme.css", "generated/tokens.css"]) {
  if (!file.endsWith(".meta.tsx")) writeTextIfChanged(join(ui, file), readFileSync(join(stage, file), "utf8"));
}
writeTextIfChanged(join(ui, "index.ts"), `export * from "${relative(ui, join(root, "gen", "index.ts")).split(sep).join("/")}";\n`);
writeTextIfChanged(join(ui, "presenter.ts"), source);
