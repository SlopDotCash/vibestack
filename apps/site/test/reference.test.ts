import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { compilerCache } from "../src/docs/reference-context.ts";
import { compileVibe, hash, sourceInputs, vibeMapSource, type Diagnostic } from "../src/docs/reference-inputs.ts";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { MarkdownBlock } from "../src/docs/Markdown.tsx";
import { buildReference, referenceRoutes, routeOf, validateReference } from "../src/docs/reference.ts";
import { referencePage } from "../src/docs/reference-page.ts";

it("pins compiler declarations, contracts and owner-specific test references without inferring a proof", { timeout: 120_000 }, () => {
  const data = buildReference(sourceInputs(path.resolve(import.meta.dirname, "../../..")));
  const { revision, declarations, files, routes } = validateReference(data, data.revision);
  const get = (id: string) => {
    const item = declarations[id];
    if (!item) throw new Error("No declaration " + id);
    return item;
  };
  const order = "examples/order/";
  const service = get(order + "src/app.vibe#OrderBook");
  const app = get("template/apps/app/src/App.tsx#App");
  const typed = get("template/apps/app/src/greeter.vibe#typed");
  const arrived = get("template/apps/app/src/via.auth.vibe#arrived");
  expect(app.dependencies).toContain(typed.id);
  expect(typed.consumers).toContain(app.id);
  expect(typed.dependencies).toContain(arrived.id);
  expect(arrived.consumers).toContain(typed.id);
  expect(typed.summary).toContain("An event typed into the page");
  expect(app.summary).toContain("The greeter");
  expect(service.signature).toContain("send<E extends Event>");
  expect(service.signature).toContain('Sender<(typeof admits)[E["type"]][number]>');
  expect(service.kind).toBe("Service");
  expect(get("examples/fullstack/src/web/sync.vibe#Tab").signature).toContain("readonly changes: Stream.Stream<Client>");
  const role = get(order + "spec/index.md#Role");
  expect(role.signature).toContain("type Role = Shopper | Staff");
  expect(role.source.url).toContain("/blob/" + revision + "/examples/order/spec/index.md#L");
  for (const item of [service, get(order + "src/ledger.ts#Sent"), get(order + "src/sign-in.auth.vibe#signedIn")]) {
    expect(item.dependencies.filter((id) => id.endsWith("#Role"))).toEqual([role.id]);
  }
  for (const owner of ["examples/order", "examples/dashboard"]) {
    const sender = get(owner + "/src/sign-in.auth.vibe#signedIn");
    expect(sender.tests.some((t) => t.file.endsWith(".test.vibe"))).toBe(true);
    expect(sender.tests.every((t) => t.file.startsWith(owner + "/"))).toBe(true);
  }
  const tasks = get("packages/vibestack/src/tasks.ts#runTasks");
  const caller = tasks.tests.find((test) => test.file === "selftest/selftest.ts");
  if (!caller) throw new Error("Missing workspace test for runTasks");
  expect(readFileSync(path.resolve(import.meta.dirname, "../../..", caller.file), "utf8").split("\n")[caller.line - 1]).toContain("runTasks(");
  expect(tasks.evidence).toBe("unknown");
  for (const item of Object.values(declarations)) if (item.source.file.startsWith("examples/")) {
    for (const test of item.tests) expect(files[test.file].owner).toBe(item.owner);
  }
  const payment = get(order + "spec/index.md#canPay");
  expect(payment.dependencies).toContain(order + "spec/index.md#Status");
  expect(payment.dependencies).toContain(role.id);
  expect(payment.unknown).toEqual([]);
  const route = get(order + "spec/index.md#holdRoute");
  expect(route.dependencies).toContain("packages/vibestack/src/std/kinds/endpoint.md#Method");
  expect(route.dependencies).toContain("packages/vibestack/src/std/machine.md#MachineRef");
  const balance = get(order + "src/ledger.ts#balance");
  const memory = get(order + "src/app.vibe#OrderBookMemory");
  for (const name of ["balance", "replay"]) {
    const adapter = get(order + "src/app.vibe#ledger." + name);
    const target = get(order + "src/ledger.ts#" + name);
    expect(memory.dependencies).toContain(adapter.id);
    expect(adapter.dependencies).toContain(target.id);
    expect(target.consumers).toContain(adapter.id);
    const lines = readFileSync(path.resolve(import.meta.dirname, "../../..", adapter.source.file), "utf8").split("\n");
    expect(lines[adapter.source.line - 1]).toContain("export function " + name + "(");
  }
  expect(get("examples/fullstack/test/served.vibe#served").dependencies).toContain("examples/fullstack/test/served.vibe#node.makeControl");
  expect(get("examples/fullstack/src/server.vibe#listening").name).toBe("listening");
  expect(balance.contracts).toContain("requires inv(order)");
  expect(balance.contracts.filter((clause) => clause.startsWith("ensures "))).toHaveLength(3);
  expect(get(order + "src/ledger.ts#replay").contracts).toContain("invariant inv(order)");
  expect(files["packages/vibestack/src/formal.ts"].exports.readSpecs).toBe("packages/vibestack/src/parse.ts#readSpecs");
  expect(get("packages/vibestack/src/gen/vibe.ts#effectAdapterVibe").source.file).toBe("packages/vibestack/src/gen/vibe.ts");
  expect(files["packages/vibestack/src/gen/vibe.ts"].emissions).toEqual({});
  expect(Object.keys(files[service.source.file].emissions)).toContain(service.source.file + ".d.ts");
  expect(Object.values(declarations).some((item) => item.proof?.file === "examples/fullstack/spec/client.proof.dfy")).toBe(true);
  expect(Object.keys(routes)).toHaveLength(Object.keys(declarations).length);
  expect(new Set(Object.keys(routes).map((route) => route.toLowerCase())).size).toBe(Object.keys(routes).length);
  expect(get("apps/site/src/docs/Steps.tsx#Steps").dependencies).toContain("template/packages/ui/src/components/Button.tsx#Button");
  const emulator = "examples/everything-dev/emulators/webhook-emulator";
  const start = get(emulator + ".d.mts#startWebhookEmulator");
  expect(start.route).not.toBe(get(emulator + ".mjs#startWebhookEmulator").route);
  expect(start.dependencies).toContain(emulator + ".d.mts#StartWebhookEmulatorOptions");
  expect(start.dependencies).toContain(emulator + ".d.mts#WebhookEmulatorState");
  expect(get(emulator + ".d.mts#WebhookEmulatorState").dependencies).toContain(emulator + ".d.mts#WebhookDelivery");
  const openType = "Signature contains any or unknown";
  const checksum = get("apps/site/src/docs/checkout-observations.ts#checksum");
  expect(checksum.signature).toContain("(value: unknown) => string");
  expect(checksum.unknown).toContain(openType);
  const fingerprint = get("apps/site/src/docs/checkout-context.ts#fingerprint");
  expect(fingerprint.signature).toMatch(/\): string$/);
  expect(fingerprint.unknown).not.toContain(openType);
  for (const id of ["apps/site/src/docs/reference.ts#Declaration", "packages/vibestack/src/compare.ts#ComparisonVerdict",
    "template/packages/ui/src/components/Progress.tsx#ProgressProps"]) expect(get(id).unknown).not.toContain(openType);
  expect(get("packages/vibestack/src/gen/types.ts#Json").unknown).toContain(openType);
  expect(get("apps/site/src/docs/checkout-observations.ts#checkoutMeasurements").unknown).toContain(openType);
  const wildcards = data.diagnostics.filter((issue) => issue.text.startsWith("Unresolved wildcard export"));
  expect(wildcards).toContainEqual(expect.objectContaining({ file: "packages/studio/scripts/lemmascript.mjs",
    code: "alias", severity: "warning", text: 'Unresolved wildcard export from "lemmascript/tools/dist/config.js"' }));
  expect(wildcards.some((issue) => issue.file === "template/packages/ui/src/index.ts")).toBe(false);
  const unresolved = get("examples/order/deploy/lib.ts#Event");
  expect(unresolved.kind).toBe("Unresolved export");
  expect(JSON.stringify(referencePage(data, unresolved.route))).toContain("Unresolved export Event");
  const upper = get("apps/site/src/docs/Markdown.tsx#Inlines");
  const lower = get("apps/site/src/docs/markdown.ts#plainText");
  expect(upper.route.toLowerCase()).not.toBe(lower.route.toLowerCase());
  expect(routeOf("Markdown.ts#x")).not.toBe(routeOf("markdown.ts#x"));
  expect(referencePage(data, "/docs/reference/absent")).toBeUndefined();
  expect(referencePage(data, balance.route + "/")?.path).toBe(balance.route);
  expect(referenceRoutes([upper], { routes: { "/docs/reference/old": "before" }, renamed: { before: upper.id } }).redirects["/docs/reference/old"]).toBe(upper.route);
  expect(() => referenceRoutes([upper, { ...lower, route: upper.route.replace("/docs/reference/a", "/docs/reference/A") }])).toThrow(/route/);
  expect(() => referenceRoutes([upper], { routes: { "/docs/reference/../bad": upper.id } })).toThrow(/route/);
  const render = (route: string) => referencePage(data, route)?.blocks.map((block) => renderToStaticMarkup(createElement(MarkdownBlock, { block }))).join("");
  expect(render(service.route)).toContain("send&lt;E extends Event&gt;");
  expect(render(payment.route)).toContain("Story: Check out · A payment never exceeds the balance");
  expect(render(payment.route)).toContain("Allow exactly when");
  expect(render(app.route)).toContain('href="' + typed.route + '"');
  expect(render(typed.route)).toContain('href="' + app.route + '"');
  expect(render(typed.route)).toContain('href="' + arrived.route + '"');
  expect(render(balance.route)).toContain("No proof or test result");
  expect(() => validateReference(data, "other")).toThrow(/Stale/);
  const validate = () => validateReference({ ...data, digest: hash(JSON.stringify({ ...data, digest: undefined })) }, revision);
  const consumers = typed.consumers;
  delete typed.consumers;
  expect(validate).toThrow(/dependency/);
  typed.consumers = consumers;
  const file = files[typed.source.file];
  const declaration = typed.source.file + ".d.ts";
  const mapped = file.emissions[declaration];
  delete file.emissions[declaration];
  expect(validate).toThrow(/Missing mapped VibeLang/);
  file.emissions[declaration] = mapped;
  expect(validate().revision).toBe(revision);
  balance.signature += "</code><script>bad()</script>";
  expect(render(balance.route)).toContain("&lt;script&gt;");
  expect(() => validateReference(data, revision)).toThrow(/Stale/);
});

function mappedJsx(emissions: ReturnType<typeof compileVibe>["emissions"], file: string, format: "commonjs" | "module") {
  const js = emissions.get(file + ".js");
  if (!js) throw new Error("No emitted JSX");
  expect(js.code).toContain(format === "module" ? 'from "react/jsx-runtime"' : 'require("react/jsx-runtime")');
  const line = js.code.split("\n").findIndex((value) => value.includes("function Greeting(name)"));
  const point = js.map.findEntry(line, 35);
  if (!point || !("originalSource" in point)) throw new Error("No JSX source location");
  expect(point.originalLine).toBe(0);
  expect(point.originalSource).toContain(file);
}

it("reads compiler declarations and mapped JSX for a .vibex input", () => {
  const file = "src/greeting.vibex";
  expect(vibeMapSource([file])).toBe(file);
  expect(vibeMapSource(["src/view.vibe"])).toBe("src/view.vibe");
  for (const sources of [[], [null], [file, null], ["src/other.ts"]]) expect(vibeMapSource(sources)).toBeUndefined();
  const inputs = new Map([
    ["tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "react-jsx", module: "nodenext", skipLibCheck: true }, include: ["src"] })],
    [file, "export function Greeting(name: string) { return <span>{name}</span> }"],
  ]);
  const { emissions } = compileVibe({ files: [file], inputs, source: (name) => inputs.get(name) ?? "" }, []);
  expect(emissions.get(file + ".d.ts")?.code).toContain("Greeting(name: string)");
  mappedJsx(emissions, file, "commonjs");
});

it("uses each installed JSX runtime only in the project declaring it", { timeout: 30_000 }, () => {
  const root = path.resolve(import.meta.dirname, "../../..");
  const source = "export function Greeting(name: string) { return <span>{name}</span> }";
  const config = JSON.stringify({ compilerOptions: { jsx: "react-jsx", module: "nodenext", skipLibCheck: true }, include: ["src"] });
  const files = ["apps/site/src/greeting.vibex", "sibling/src/greeting.vibex"];
  const inputs = new Map([
    ["apps/site/package.json", readFileSync(path.join(root, "apps/site/package.json"), "utf8")],
    ["apps/site/tsconfig.json", config], ["sibling/tsconfig.json", config],
    [files[0], source], [files[1], source],
  ]);
  const reads = new Set<string>();
  const diagnostics: Diagnostic[] = [];
  using workspace = mkdtempDisposableSync(path.join(tmpdir(), "reference-compiler-"));
  const cache = compilerCache(workspace.path);
  const tree = { root, files, inputs, source: (key: string) => inputs.get(key) ?? "", reads };
  const { emissions, projects } = compileVibe(tree, diagnostics, cache);
  expect(projects).toBe(2);
  expect(emissions.get(files[0] + ".d.ts")?.code).toContain("JSX.Element");
  mappedJsx(emissions, files[0], "module");
  mappedJsx(emissions, files[1], "commonjs");
  expect([...reads].some((file) => file.endsWith("/@types/react/jsx-runtime.d.ts"))).toBe(true);
  expect(diagnostics.filter((issue) => issue.file === files[0])).toEqual([]);
  expect(diagnostics.some((issue) => issue.file === files[1] && issue.code === "TS2875")).toBe(true);
  const warm: Diagnostic[] = [];
  const second = compileVibe(tree, warm, cache);
  expect(second.projects).toBe(0);
  expect(warm).toEqual(diagnostics);
  mappedJsx(second.emissions, files[0], "module");
  mappedJsx(second.emissions, files[1], "commonjs");
  const added = "sibling/src/added.vibe";
  files.push(added);
  inputs.set(added, "export function added(): number { return 1 }");
  const changed = compileVibe(tree, [], cache);
  expect(changed.projects).toBe(1);
  expect(changed.emissions.get(added + ".d.ts")?.code).toContain("added(): number");
  files.pop();
  inputs.delete(added);
  const restored = compileVibe(tree, [], cache);
  expect(restored.projects).toBe(1);
  expect(restored.emissions.has(added + ".d.ts")).toBe(false);
});

it("invalidates a cached Vibe declaration when package resolution changes", { timeout: 30_000 }, () => {
  using work = mkdtempDisposableSync(path.join(tmpdir(), "reference-package-"));
  const root = work.path;
  const cache = compilerCache(root);
  const file = "example/src/main.vibe";
  const inputs = new Map([
    ["example/package.json", JSON.stringify({ type: "module", dependencies: { shape: "1" } })],
    ["example/tsconfig.json", JSON.stringify({ compilerOptions: { module: "nodenext", skipLibCheck: true }, include: ["src"] })],
    [file, 'import { size } from "shape"\nexport const value = size'],
  ]);
  const run = () => {
    const diagnostics: Diagnostic[] = [];
    const { emissions, projects } = compileVibe({ root, files: [file], inputs, source: (key) => inputs.get(key) ?? "" }, diagnostics, cache);
    return { diagnostics, projects, code: emissions.get(file + ".d.ts")?.code };
  };
  expect(run().diagnostics.map((issue) => issue.code)).toContain("TS2307");
  expect(run().projects).toBe(0);
  const dir = path.join(root, "example/node_modules/shape");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "shape", type: "module", types: "index.d.ts" }));
  const source = path.join(dir, "index.d.ts");
  writeFileSync(source, "export declare const size: 1;");
  const installed = run();
  expect(installed.projects).toBe(1);
  expect(installed.diagnostics.map((issue) => issue.code)).not.toContain("TS2307");
  expect(installed.code).toContain("export declare const value: 1;");
  writeFileSync(source, "export declare const size: 2;");
  const edited = run();
  expect(edited.projects).toBe(1);
  expect(edited.code).toContain("export declare const value: 2;");
  expect(run().projects).toBe(0);
});
