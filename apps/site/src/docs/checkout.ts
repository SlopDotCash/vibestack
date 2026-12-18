import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import type * as Emit from "vibelang/emit";
import { contractBindings, readSpecs } from "vibestack/formal";
import { discoverStories, indexedRequirements } from "vibestack/qa";
import { GITHUB_URL } from "../links.ts";
import { fingerprint, fromOrder, manifest, order, ui } from "./checkout-context.ts";

export { prepareCheckout } from "./checkout-context.ts";

export interface CheckoutSource { file: string; line: number; end: number; url: string }
export interface CheckoutSection { id: string; title: string; text: string; source: CheckoutSource; related: string[] }
export interface CheckoutReference {
  digest: string;
  ruleId: string;
  ruleHash: string;
  balanceLimit: "is at most" | "is less than";
  roles: string[];
  assumptions: string[];
  sections: CheckoutSection[];
  tests: { name: string; source: CheckoutSource; related: string[] }[];
  control: { key: string; name: string; story: string; quint: string; variant: string; variants: string[]; sourceHash: string; source: CheckoutSource };
}

function need(ok: unknown, label: string): asserts ok {
  if (!ok) throw new Error("Missing, stale or ambiguous checkout " + label);
}

function one<T>(items: T[], label: string) {
  need(items.length === 1, label);
  return items[0];
}

function nodes<T extends ts.Node>(root: ts.Node, matches: (n: ts.Node) => n is T) {
  const found: T[] = [];
  function visit(n: ts.Node) {
    if (matches(n)) found.push(n);
    n.forEachChild(visit);
  }
  visit(root);
  return found;
}

function prop(node: ts.Node, key: string) {
  return one(nodes(node, ts.isPropertyAssignment).filter((p) => p.name.getText().replaceAll('"', "") === key), key).initializer;
}

function literal(node: ts.Node) {
  need(ts.isStringLiteral(node), "control literal");
  return node.text;
}

const row = (file: ts.SourceFile, pos: number) => file.getLineAndCharacterOfPosition(pos).line + 1;
const first = (node: ts.Node) => row(node.getSourceFile(), node.getStart());
const last = (node: ts.Node) => row(node.getSourceFile(), node.getEnd());

function roleOrigin(root: string) {
  const source = (file: string) => path.join(root, file);
  const ledger = source("src/ledger.ts");
  const app = source(".vibe/declarations/src/app.d.vibe.ts");
  const auth = source(".vibe/declarations/src/sign-in.auth.d.vibe.ts");
  const model = source("gen/index.ts");
  const options = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowArbitraryExtensions: true, types: [], noLib: true };
  const host = ts.createCompilerHost(options, true);
  host.fileExists = (file) => file.startsWith(root + path.sep) && !file.includes("/node_modules/") && ts.sys.fileExists(file);
  const program = ts.createProgram([ledger, app, auth, model], options, host);
  const checker = program.getTypeChecker();
  const file = (name: string) => {
    const body = program.getSourceFile(name);
    need(body, path.basename(name));
    return body;
  };
  const book = file(app);
  const dispatch = one(nodes(book, ts.isMethodSignature).filter((n) => n.name.getText() === "dispatch"), "OrderBook.dispatch");
  const signedIn = one(nodes(file(auth), ts.isFunctionDeclaration).filter((n) => n.name?.text === "signedIn"), "signedIn");
  const sent = one(nodes(file(ledger), ts.isInterfaceDeclaration).filter((n) => n.name.text === "Sent"), "ledger.Sent");
  const by = one(nodes(sent, ts.isPropertySignature).filter((n) => n.name.getText() === "by"), "Sent.by");
  const role = one(nodes(file(model), ts.isTypeAliasDeclaration).filter((n) => n.name.text === "Role"), "Role");
  for (const entry of [dispatch, signedIn, by]) {
    const ref = one(nodes(entry, ts.isTypeReferenceNode).filter((n) => n.typeName.getText() === "Role"), "Role reference");
    const alias = checker.getSymbolAtLocation(ref.typeName);
    need(alias && alias.flags & ts.SymbolFlags.Alias && checker.getAliasedSymbol(alias).declarations?.[0] === role, "Role origin");
  }
  need(ts.isUnionTypeNode(role.type), "role union");
  const roles = role.type.types.map((member) => {
    need(ts.isLiteralTypeNode(member), "role literal");
    return literal(member.literal);
  });
  return { roles, dispatch: dispatch.getText(), signedIn: signedIn.getText(), sent };
}

export function checkoutReference(repository: string, revision: string, watch?: (file: string) => void): CheckoutReference {
  need(/^[\da-f]{40}$/.test(revision), "source revision");
  const repo = realpathSync(repository);
  const root = path.join(repo, order);
  const read = (file: string) => readFileSync(path.join(repo, file), "utf8");
  const digest = fingerprint(repo, true, watch);
  watch?.(path.join(repo, manifest));
  need(realpathSync(path.join(repo, manifest)) === path.join(repo, manifest) && read(manifest) === digest + "\n", "generation manifest");
  const source = (file: string, line: number, end = line): CheckoutSource => {
    need(line > 0 && end >= line && end <= read(file).split("\n").length, file + " location");
    return { file, line, end, url: GITHUB_URL + "/blob/" + revision + "/" + file + "#L" + line + (end > line ? "-L" + end : "") };
  };
  const at = (file: string, line: number, end = line) => source(order + "/" + file, line, end);
  const lineOf = (file: string, pattern: RegExp) => one(read(order + "/" + file).split("\n").flatMap((s, i) => pattern.test(s) ? [i + 1] : []), file + " declaration");
  const parse = (file: string) => ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
  const origin = (node: ts.Node) => source(node.getSourceFile().fileName, first(node), last(node));
  const specs = readSpecs(root);
  const spec = one(specs.filter((s) => s.file === "spec/index.md"), "spec");
  const requirement = one(indexedRequirements(root, specs).filter((s) => s.file === spec.file).flatMap((s) => s.rules).filter((r) => r.id === "checkout.payment"), "rule");
  const rule = one(spec.rules.filter((r) => r.formal?.id === requirement.id), "controlled rule");
  const formal = rule.formal;
  need(formal?.version === 1, "version 1 formal guard");
  const guard = formal.condition;
  need(guard.kind === "binary" && guard.op === "and", "payment conditions");
  const limit = guard.right;
  need(limit.kind === "binary" && (limit.op === "is at most" || limit.op === "is less than") &&
    limit.left.kind === "ref" && limit.left.name === "amount" &&
    limit.right.kind === "binary" && limit.right.op === "minus" &&
    limit.right.left.kind === "ref" && limit.right.left.name === "old.due" &&
    limit.right.right.kind === "ref" && limit.right.right.name === "old.paid", "typed balance limit");
  const clauses = formal.clauses;
  const location = at(spec.file, clauses[0].span.line, clauses[clauses.length - 1].span.line);
  const english = read(location.file).split("\n").slice(location.line - 1, location.end).join("\n");
  need(read(order + "/gen/index.qnt").includes(requirement.quint), "lowered Quint");
  const story = one(discoverStories(root, { specs }).filter((s) => s.id === spec.file + ", " + JSON.stringify(rule.story)), "story");
  const { roles, dispatch, signedIn, sent } = roleOrigin(root);
  const line = lineOf(spec.file, /^type Role\s*=/);
  const role = read(order + "/" + spec.file).split("\n")[line - 1];
  need(role === "type Role = " + roles.join(" | ") && formal.actor.domain.kind === "enum" && formal.actor.domain.variants.join("|") === roles.join("|"), "role variants");
  const sections: CheckoutSection[] = [];
  const add = (id: string, title: string, text: string, source: CheckoutSource, ...related: string[]) => {
    need(!sections.some((part) => part.id === id), id + " anchor");
    sections.push({ id, title, text, source, related });
  };
  add("story", rule.story, story.prose.trim(), at(spec.file, story.line, story.rules[0].line - 1), "rule", "control");
  add("rule", requirement.heading, english, location, "quint", "role", "control");
  add("quint", "Lowered Quint", requirement.quint, location, "rule", "generated", "worker");
  const model = parse(order + "/gen/index.ts");
  const bindings = contractBindings(specs).filter((b) => b.rule === formal);
  const bound = bindings.map((b) => {
    need(b.file === "src/ledger.ts", "checkout ledger binding");
    return b.declaration;
  });
  const generated = (bound.length ? [formal.guard, formal.action] : [formal.action]).map((name) =>
    one(nodes(model, ts.isFunctionDeclaration).filter((fn) => fn.name?.text === name), "generated " + name).getText());
  add("generated", "Generated LemmaScript obligations", generated.join("\n\n"), location, "quint", "balance", ...bound);
  add("role", "Order roles", role, at(spec.file, line), "service", "sender", "ledger");
  add("service", "OrderBook.dispatch", dispatch, at("src/app.vibe", lineOf("src/app.vibe", /^  dispatch\(/)), "sender", "ledger");
  add("sender", "Signed-in sender", signedIn, at("src/sign-in.auth.vibe", lineOf("src/sign-in.auth.vibe", /^export function signedIn</)), "role");
  const contracts = ["replay", "balance", ...bound];
  add("ledger", "Recorded event", sent.getText(), at("src/ledger.ts", first(sent), last(sent)), "role", ...contracts);
  for (const name of contracts) {
    const fn = one(nodes(sent.getSourceFile(), ts.isFunctionDeclaration).filter((n) => n.name?.text === name), name);
    const start = first(fn) - Number(sent.getSourceFile().text.split("\n")[first(fn) - 2]?.trim() === "//@ pure");
    const text = sent.getSourceFile().text.split("\n").slice(start - 1, last(fn)).join("\n");
    const binding = bindings.find((b) => b.declaration === name);
    const title = "Ledger contract for " + name + (binding ? " · " + binding.mode + " " + formal.id + "#" + binding.selector : "");
    add(name, title, text, at("src/ledger.ts", start, last(fn)), "ledger", "quint");
  }
  const worker = parse(order + "/deploy/worker.ts");
  const decision = one(nodes(worker, ts.isMethodDeclaration).filter((fn) => fn.name.getText() === "dispatch"), "worker dispatch");
  add("worker", "Persist a decision", decision.getText(), origin(decision), "quint", "ledger");
  const client = parse(order + "/src/web/checkout.ts");
  const send = one(nodes(client, ts.isFunctionDeclaration).filter((fn) => fn.name?.text === "pay"), "payment client");
  add("client", "Payment response", send.getText(), origin(send), "control", "worker");
  const control = paymentControl(repo, parse, origin);
  need(control.quint === formal.action && control.story === story.id, "payment binding");
  add("control", "Checked payment action", control.name + " · " + control.quint, control.source, "rule", "client");
  const tests = checkoutTests(repo, story.id, story.journeyFiles, read, at);
  need(digest === fingerprint(repo, true) && read(manifest) === digest + "\n", "inputs changed during extraction");
  const requires = sections.flatMap((entry) => [...entry.text.matchAll(/^\s*\/\/@ requires (.+)$/gm)].map((match) => entry.id + " requires " + match[1]));
  return { digest, ruleId: requirement.id, ruleHash: requirement.hash, balanceLimit: limit.op, roles,
    assumptions: [...requirement.assumptions, ...requires], sections, tests, control };
}

function paymentControl(repo: string, parse: (file: string) => ts.SourceFile, origin: (node: ts.Node) => CheckoutSource) {
  const key = "Button";
  const component = ui + "/components/Button";
  const metadata = parse(component + ".meta.tsx");
  const checked = prop(metadata, "checked");
  const supported = prop(checked, "variants");
  need(ts.isArrayLiteralExpression(supported), "checked variants");
  const variants = supported.elements.map(literal);
  const sourceHash = literal(prop(checked, "sourceHash"));
  const button = parse(component + ".tsx");
  const variant = literal(prop(prop(button, "defaultVariants"), "variant"));
  const renderer = parse(ui + "/checked.tsx");
  const submit = one(nodes(renderer, ts.isJsxOpeningElement).filter((node) => node.tagName.getText() === key &&
    node.attributes.properties.some((p) => ts.isJsxAttribute(p) && p.name.getText() === "type" && p.initializer?.getText() === '"submit"')), "submit button");
  need(!submit.attributes.properties.some((p) => ts.isJsxAttribute(p) && p.name.getText() === "variant") && variants.includes(variant), "button variant");
  const assets = path.dirname(fromOrder(repo).resolve("vibestack/stories/checked-ui"));
  for (const file of [renderer, button, metadata]) {
    const rel = file.fileName.slice(ui.length + 1);
    need(readFileSync(path.join(assets, "src", rel), "utf8") === file.text, "packaged " + rel);
    if (file !== metadata) need(parse(order + "/generated/checkout/src/" + rel).text === file.text, "rendered " + rel);
  }
  const plan = prop(prop(parse(order + "/scripts/checkout.ts"), "controls"), key);
  const binding = prop(parse(order + "/generated/checkout/presenter.ts"), key);
  const name = literal(prop(binding, "name"));
  const quint = literal(prop(binding, "quint"));
  const story = literal(prop(binding, "story"));
  need(name === literal(prop(plan, "name")) && quint === literal(prop(plan, "quint")) && literal(prop(binding, "requirement")) === "checkout.payment", "checked binding");
  return { key, name, story, quint, variant, variants, sourceHash, source: origin(plan) };
}

function checkoutTests(repo: string, story: string, files: string[], read: (file: string) => string,
  at: (file: string, line: number, end: number) => CheckoutSource) {
  const result: CheckoutReference["tests"] = [];
  for (const file of ["test/app.test.vibe", "deploy/worker.test.ts"]) {
    if (!files.includes(file)) continue;
    const source = read(order + "/" + file);
    const vibe = file.endsWith(".vibe");
    const compiler = fromOrder(repo)("vibelang/emit") as typeof Emit;
    const output = vibe ? compiler.emitModule(path.join(repo, order, file)) : undefined;
    const position = output && compiler.sourcePosition(output.map);
    const code = ts.createSourceFile(file + (vibe ? ".js" : ""), output ? output.code : source, ts.ScriptTarget.Latest, true);
    const line = (pos: number): number => {
      const { line, character } = code.getLineAndCharacterOfPosition(pos);
      return position ? position(line + 1, character).line : line + 1;
    };
    const lines = source.split("\n");
    for (const call of nodes(code, ts.isCallExpression)) {
      if (call.expression.getText() !== (vibe ? "it.effect" : "test") || !ts.isStringLiteral(call.arguments[0])) continue;
      const name = call.arguments[0].text;
      const start = line(call.getStart());
      const end = line(call.getEnd() - 1);
      const cites = lines.slice(start - 2, end).some((s) => s.trimStart().startsWith("//") && s.includes(story));
      if (!cites && !name.includes(story)) continue;
      need(lines.slice(start - 1, end).join("\n").includes(name), "test origin");
      const browser = !vibe && nodes(call, ts.isCallExpression).some((c) => c.expression.getText() === "chromium.launch");
      const related = vibe ? ["service", "sender", "balance"] : browser ? ["control", "client", "worker"] : ["worker", "ledger"];
      result.push({ name, source: at(file, start, end), related });
    }
  }
  return result;
}
