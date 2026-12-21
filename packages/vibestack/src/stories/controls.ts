import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { withStableInstallation } from "../cache.ts";
import { loadConfig } from "../config.ts";
import { located, readSpecs } from "../parse.ts";
import { digest, fileDigestIfExists, manifest, tsApi } from "../util.ts";
import { generating } from "../pipeline.ts";
import { requirementsOf } from "../qa/requirements.ts";
import { generator, type ComponentIndex } from "./emit.ts";
import { formControls, inventory, regions, reviewed } from "./registry.ts";
import type { Model } from "../gen.ts";
import type { FormalRule } from "../formal-english.ts";
import type { Requirements } from "../qa/requirements.ts";

type Control = keyof typeof formControls;
const names = Object.keys(formControls) as Control[];

export interface FormPlan {
  spec: string;
  story: string;
  controls: Record<Control, { name: string; quint: string; rule: string }>;
  retry: string;
  details: string | ((rule: FormalRule) => string);
  retryLabel: string;
  pending: string;
  uncertain: string;
  messages: Record<string, string>;
}

function exact(record: object, fields: string[]) {
  if (!record || Object.keys(record).length !== fields.length || !fields.every((key) => Object.hasOwn(record, key))) {
    throw new Error("Expected only " + fields.join(", ") + " in checked form");
  }
}

function bindControls(index: ComponentIndex, requirements: Requirements, model: Model, plan: FormPlan & { details: string }) {
  exact(plan, ["spec", "story", "controls", "retry", "details", "retryLabel", "pending", "uncertain", "messages"]);
  exact(plan.controls, names);
  const spec = requirements.find((entry) => entry.file === plan.spec && entry.name === model.name);
  if (!spec || !plan.story.startsWith("Story: ") || !plan.details.trim() || !plan.retryLabel.trim()) throw new Error("Missing form description or spec");
  const story = spec.file + ", " + JSON.stringify(plan.story);
  const journey = names.map((control) => {
    const contract = reviewed(index, control);
    const item = plan.controls[control];
    exact(item, ["name", "quint", "rule"]);
    const bound = spec.rules.filter((rule) => rule.story === plan.story && rule.heading === item.rule && rule.definitions.includes(item.quint));
    if (!item.name.trim() || bound.length !== 1) throw new Error(control + ": expected an exact story and rule binding for " + item.quint);
    const { id: requirement, hash } = bound[0];
    return { control, role: formControls[control].role, name: item.name, story, quint: item.quint, requirement, hash, contract };
  });
  const { Button, Dialog, LabeledField, Form, Status } = plan.controls;
  if (model.transitions.find((entry) => entry.name === Button.quint)?.guard !== Dialog.quint || Button.rule !== Dialog.rule) {
    throw new Error("Button needs its transition and Dialog its exact guard");
  }
  const selected = spec.rules.find((rule) => rule.story === plan.story && rule.definitions.includes(LabeledField.quint));
  if (!selected?.dependencies.some((dep) => dep.file === spec.file && dep.names.includes(Dialog.quint))) {
    throw new Error("The ready rule must depend on the bound action guard");
  }
  const fun = (name: string) => {
    const fn = model.declarations.funs.find((f) => f.name === name);
    if (!fn || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) throw new Error("Missing generated function for " + name);
    return fn;
  };
  const signature = (name: string, args: string[], returns: string) => {
    const fn = fun(name);
    if (fn.returnType !== returns || fn.params.length !== args.length || fn.params.some(({ type }, i) => type !== args[i])) {
      throw new Error("Wrong generated signature for " + name);
    }
  };
  const [form, target, access] = fun(LabeledField.quint).params.map((p) => p.type);
  const readyArgs = [form, target, access, "number"];
  signature(LabeledField.quint, readyArgs, "boolean");
  signature(Form.quint, [...readyArgs, "number"], form);
  signature(plan.retry, [form, access], "boolean");
  const reply = fun(Status.quint).params.at(-1)!.type;
  signature(Status.quint, [form, "number", "number", "number", reply], form);
  if (!spec.rules.some((rule) => rule.story === plan.story && rule.definitions.includes(Form.quint)
    && rule.definitions.includes(LabeledField.quint) && rule.definitions.includes(plan.retry))) throw new Error("Retry must belong to the submit rule");
  const declared = (name: string) => model.declarations.types.find((t) => t.name === name)?.shape;
  const fields = declared(form);
  if (!fields || fields.kind !== "record") throw new Error("Expected a form record");
  const field = (key: string) => {
    const type = fields.fields.find((f) => f.name === key)?.type;
    return type?.kind === "value" ? type.name : undefined;
  };
  const phases = declared(field("phase") ?? "");
  if (phases?.kind !== "literals" || ["ticket", "amount"].some((name) => field(name) !== "number")
    || !phases.values.includes(plan.pending) || !phases.values.includes(plan.uncertain) || plan.pending === plan.uncertain) throw new Error("Invalid ticket, amount or phase");
  exact(plan.messages, phases.values);
  if (Object.values(plan.messages).some((message) => !message.trim())) throw new Error("Each phase needs a status");
  return { journey, form, target, access, reply };
}

function formInputs(root: string, ui: string, output: string, specs = readSpecs(root)) {
  const pkg = manifest(ui);
  const entry = join(realpathSync(ui), "src/index.ts");
  const source = resolve(output, "presenter.ts");
  const ts = tsApi();
  const project = ts.findConfigFile(resolve(output), ts.sys.fileExists);
  const options = project && ts.getParsedCommandLineOfConfigFile(project, {}, {
    ...ts.sys, readDirectory: () => [], onUnRecoverableConfigFileDiagnostic(error) { throw new Error(String(error.messageText)); },
  })?.options;
  const imported = ts.resolveModuleName("@repo/ui", source, options || { module: ts.ModuleKind.NodeNext }, ts.sys).resolvedModule;
  if (pkg.name !== "@repo/ui" || pkg.exports?.["."] !== "./src/index.ts" || realpathSync(entry) !== entry
    || createRequire(source).resolve("@repo/ui") !== entry || !imported || realpathSync(imported.resolvedFileName) !== entry) {
    throw new Error("Checked form requires the reviewed @repo/ui entry point");
  }
  const config = [...new Set([root, ui, output])].flatMap((base) =>
    ["package.json", "vibestack.json", "tsconfig.json", "vite.config.ts", "pnpm-lock.yaml", "pnpm-workspace.yaml"]
      .map((name) => fileDigestIfExists(join(base, name))));
  const paths = specs.map((spec) => realpathSync(located(root, spec.file)));
  return digest(JSON.stringify({ specs, paths, entry, config, resolution: loadConfig(root) }));
}

export async function checkedForms(root: string, ui: string, output = ui) {
  const specs = readSpecs(root);
  const inputs = formInputs(root, ui, output, specs);
  const requirements = requirementsOf(root, specs);
  const models = await withStableInstallation(async () => {
    const generated = new Map<string, Model>();
    for await (const { spec, model, error } of generating({ root, fresh: false, used: new Set() }, specs, root, new Map())) {
      if (error) throw error;
      generated.set(spec.file, model);
    }
    return generated;
  });
  const catalog = generator({ root: ui });
  return (input: FormPlan) => {
    const model = models.get(input.spec);
    if (!model) throw new Error("Missing spec for checked form: " + input.spec);
    let details = input.details;
    if (typeof details === "function") {
      const matches = specs.find((s) => s.file === input.spec)!.rules.filter((r) =>
        r.story === input.story && r.formal?.action === input.controls.Button.quint && r.formal.guard === input.controls.Dialog.quint);
      const rule = matches[0]?.formal;
      if (matches.length !== 1 || rule?.version !== 1) throw new Error("Expected one controlled rule in version 1 for the form description");
      details = details(structuredClone(rule));
    }
    const plan = { ...input, details };
    const { index } = catalog();
    const description = bindControls(index, requirements, model, plan);
    if (formInputs(root, ui, output) !== inputs) throw new Error("Checked form inputs changed. Rebuild the model before binding controls.");
    return {
      journey: description.journey,
      source: presenter(model.name, plan, description),
      modules: new Map([...models.values()].map((m) => [m.name + ".ts", m.ts])),
    };
  };
}

function presenter(moduleName: string, plan: FormPlan, { journey, form, target, access, reply }: ReturnType<typeof bindControls>) {
  const bindings = Object.fromEntries(journey.map(({ control, name, story, quint, requirement }) => [control, { name, story, quint, requirement }]));
  const { Form, LabeledField, Status } = plan.controls;
  return [
    `import * as model from "./${moduleName}.ts";`,
    'import { checkedForm } from "@repo/ui";',
    'import type { ProfilerOnRenderCallback } from "react";',
    `const bindings = ${JSON.stringify(bindings)} as const;`,
    `const messages = ${JSON.stringify(plan.messages)} as const;`,
    `export interface Snapshot { form: model.${form}; target: model.${target}; access: model.${access}; value: string }`,
    'export function select({ form, target, access, value }: Snapshot) {',
    '  const amount = Number(value);',
    '  const invalid = !/^(?:0|[1-9][0-9]*)$/.test(value) || !Number.isSafeInteger(amount);',
    `  const busy = form.phase === ${JSON.stringify(plan.pending)};`,
    `  const retry = form.phase === ${JSON.stringify(plan.uncertain)};`,
    `  const ready = !invalid && !busy && Number.isSafeInteger(form.ticket + 1) && (retry ? amount === form.amount && model.${plan.retry}(form, access) : model.${LabeledField.quint}(form, target, access, amount));`,
    '  return { ready, disabled: !ready, busy, retry, value, invalid, message: messages[form.phase] };',
    '}',
    'export function createForm(initial: Snapshot, send: (accepted: Snapshot) => void, onRender?: ProfilerOnRenderCallback) {',
    '  let snapshot = initial;',
    '  let view = select(initial);',
    '  const listeners = new Set<() => void>();',
    '  function update(next: Snapshot) {',
    '    const selected = select(next);',
    '    snapshot = next;',
    '    view = selected;',
    '    for (const notify of listeners) notify();',
    '  }',
    '  function submit() {',
    '    const current = snapshot;',
    '    if (!select(current).ready) return false;',
    '    const { form, target, access, value } = current;',
    `    const next = model.${Form.quint}(form, target, access, Number(value), form.ticket + 1);`,
    `    if (next.phase !== ${JSON.stringify(plan.pending)} || next.ticket !== form.ticket + 1) return false;`,
    '    const accepted = { ...current, form: next };',
    '    update(accepted);',
    '    send(accepted);',
    '    return true;',
    '  }',
    `  function finish(principal: number, ticket: number, revision: number, reply: model.${reply}) {`,
    `    const form = model.${Status.quint}(snapshot.form, principal, ticket, revision, reply);`,
    '    update({ ...snapshot, form });',
    '  }',
    '  const read = () => view;',
    '  const Form = checkedForm(bindings, { read, submit,',
    '    edit(value) { if (!view.busy && !view.retry) update({ ...snapshot, value }); },',
    '    subscribe(notify) { listeners.add(notify); return () => { listeners.delete(notify); }; },',
    `  }, ${JSON.stringify(plan.details)}, ${JSON.stringify(plan.retryLabel)}, onRender);`,
    '  return { Form, read, update, finish, submit, get: () => snapshot };',
    '}',
    '',
  ].join("\n");
}

interface Target {
  name: string;
  spec: string;
  story: string;
  rule: string;
  quint: string;
}

type Region = keyof typeof regions;
type RegionPlan<K extends Region> = { region: K; controls: Record<keyof (typeof regions)[K], Target> };

export function checkedRegistry(ui: string) {
  return inventory(generator({ root: ui })().index, ui);
}

export function checkedRegion<K extends Region>(root: string, ui: string, plan: RegionPlan<K>, reviewedHash: string) {
  exact(plan, ["region", "controls"]);
  if (!Object.hasOwn(regions, plan.region)) throw new Error("Unknown checked region");
  const keys = Object.keys(regions[plan.region]);
  exact(plan.controls, keys);
  const registry = checkedRegistry(ui);
  if (registry.hash !== reviewedHash) throw new Error("Checked registry changed. Review its inputs before binding.");
  const requirements = requirementsOf(root);
  type Key = keyof (typeof regions)[K];
  const bindings = keys.map((control) => {
    const target = plan.controls[control as Key];
    exact(target, ["name", "spec", "story", "rule", "quint"]);
    const spec = requirements.find((entry) => entry.file === target.spec);
    const bound = spec?.rules.filter((rule) => rule.story === target.story && rule.heading === target.rule && rule.definitions.includes(target.quint));
    if (!target.name.trim() || !target.story.startsWith("Story: ") || bound?.length !== 1) throw new Error("Expected a named story and rule for " + control);
    const story = target.spec + ", " + JSON.stringify(target.story);
    return { control, binding: { name: target.name, story, quint: target.quint, requirement: bound[0].id }, hash: bound[0].hash };
  });
  return {
    hash: digest(JSON.stringify([registry.hash, bindings])),
    controls: Object.fromEntries(bindings.map(({ control, binding }) => [control, binding])) as Record<Key, typeof bindings[number]["binding"]>,
  };
}
