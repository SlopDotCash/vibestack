import type { DocPage, Block, Inline } from "virtual:docs-data";
import type { readCheckout } from "./checkout-manifest.ts";

export const checkoutFile = "examples/order/src/app.vibe";
export const checkoutGroup = { file: checkoutFile, label: "Reference" };

const text = (value: string): Inline => ({ kind: "text", text: value });
const code = (value: string): Inline => ({ kind: "code", text: value });
const link = (label: string, href: string): Inline => ({
  kind: "link", children: [text(label)], href, external: href.startsWith("https://"),
});
const paragraph = (...children: Inline[]): Block => ({ kind: "paragraph", children });
const lines = (value: string, lang: string): Block => ({ kind: "code", lang, text: value });
const table = (header: string[], rows: Inline[][][]): Block => ({
  kind: "table", align: header.map(() => "left"), header: header.map((cell) => [text(cell)]), rows,
});

export function checkoutPage(input: ReturnType<typeof readCheckout>): DocPage {
  const blocks: Block[] = [];
  const sections: { slug: string; label: string }[] = [];
  const heading = (slug: string, label: string, depth = 3) => {
    if (depth === 3) sections.push({ slug, label });
    blocks.push({ kind: "heading", depth, slug, children: [text(label)] });
  };
  const page = {
    path: "/docs/reference/checkout", file: checkoutFile, slug: "checkout", label: "Order checkout",
    title: [text("Order checkout")], sections, blocks,
  } as const;
  if (!input) {
    blocks.push(paragraph(text("The source revision or generated declarations are missing. No execution or proof result is available for this build.")),
      lines("pnpm --filter @repo/site reference", "sh"));
    return page;
  }
  const { reference, evidence, revision } = input;
  const { control, ruleId, ruleHash, digest, assumptions, tests } = reference;
  const section = (id: string) => {
    const entry = reference.sections.find((part) => part.id === id);
    if (!entry) throw new Error("Unresolved checkout section " + id);
    return entry;
  };
  const cited = (id: string, depth = 4) => {
    const { title, source, related, text: excerpt } = section(id);
    heading(id, title, depth);
    const lang = id === "quint" || id === "role" ? "quint" : id === "rule" ? "text" : source.file.endsWith(".vibe") && id !== "service" ? "vibe" : "ts";
    const label = (id === "quint" || id === "generated" ? "Derived from " : "") +
      source.file.replace("examples/order/", "") + " L" + source.line + (source.end === source.line ? "" : "–" + source.end);
    blocks.push(id === "story" || id === "control" ? paragraph(text(excerpt)) : lines(excerpt, lang),
      paragraph(link(label, source.url), ...related.flatMap((to) => [text(" · "), link(section(to).title, "#" + to)])));
  };
  blocks.push(paragraph(text("Follow a payment from the "), link("English rule", "#rule"), text(" to the "),
    link("Pay button", "#control"), text(" and the "), link("stored decision", "#worker"), text(".")));
  heading("decision", "Paying a 6¢ balance");
  blocks.push(paragraph(text("Two items cost 10¢. A shopper has paid 4¢. Each row starts from that same pending order.")));
  if (evidence) {
    blocks.push(table(["Payment", "Model decision", "Total paid", "Balance"], evidence.observations.map((row) => [
      [text(row.cents + "¢")], [text(row.decision)], [text(row.paid + "¢")], [text((10 - row.paid) + "¢")],
    ])));
    const exact = evidence.observations.find((item) => item.cents === 6);
    blocks.push(paragraph(text(exact?.decision === "Paid"
      ? "The current rule allows the final cent. Requiring less than the balance would refuse the 6¢ payment."
      : "This rule refuses the exact balance. The 5¢ payment still leaves 1¢ to pay.")));
  } else blocks.push(paragraph(text("No boundary replay is recorded for this revision.")));
  heading("evidence", "What was checked");
  if (evidence) {
    blocks.push(table(["Method", "Scope"], [
      [[text("Browser")], [text("Chromium checked the "), code(control.variant), text(" variant of "), link(control.name, "#control"),
        text(". With 6¢ due it blocked 0¢ and 7¢, then recorded 5¢ in local SQLite.")]],
      [[text("Sampled agreement")], [text(evidence.traces + " Quint traces replayed in TypeScript across " + evidence.definitions + " definitions.")]],
      [[text("Proof")], [text(evidence.model + " generated obligations and " + evidence.ledger + " ledger obligations. See the "), link("caller requirements", "#assumptions"), text(".")]],
      [[text("Tests")], [text(evidence.cases.length + " linked cases passed. The source links below identify the executed cases.")]],
    ]));
  } else blocks.push(paragraph(text("These links describe the source. No matching test, replay or proof receipt is available.")));
  heading("assumptions", "Caller requirements", 4);
  blocks.push(...(assumptions.length ? assumptions.map((assumption) => paragraph(code(assumption))) :
    [paragraph(text("No caller requirements are declared for this rule."))]));
  blocks.push(paragraph(text("The proof covers the translated logic. Network delivery, rendering and durable storage are checked separately in local tests.")));
  heading("cases", "Linked cases", 4);
  blocks.push({ kind: "list", ordered: false, start: 1, items: tests.map(({ name, source, related }) => [
    paragraph(link(name, source.url), text(" · " + (evidence ? "Passed" : "Source only")),
      ...related.map((id) => link(" · " + section(id).title, "#" + id))),
  ]) });
  heading("replay-case", "Replay the checkout");
  blocks.push(lines("cd examples/order\npnpm check --frozen\npnpm test:deploy", "sh"),
    paragraph(text("The worker test serves the built checkout in local workerd. It uses a temporary order and sends no external payments.")));
  cited("story", 3);
  for (const id of ["rule", "quint", "generated"]) cited(id);
  cited("control", 3);
  blocks.push(paragraph(text("Supported button variants include "),
    ...control.variants.flatMap((value, i) => [...(i ? [text(", ")] : []), code(value)]), text(".")));
  cited("client");
  cited("worker");
  cited("role", 3);
  cited("service");
  cited("sender");
  cited("ledger", 3);
  for (const id of section("ledger").related) if (id !== "role") cited(id);
  heading("origins", "Source and build");
  blocks.push(lines(["Revision  " + revision, "Rule      " + ruleId, "Rule hash " + ruleHash, "Inputs    " + digest,
    "Button    " + control.sourceHash, ...(evidence ? ["QA        " + evidence.qa] : [])].join("\n"), "text"));
  return page;
}
