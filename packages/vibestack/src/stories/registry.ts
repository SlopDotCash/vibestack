import { lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { packageLocation } from "../installed.ts";
import { digest, fileDigest, manifest } from "../util.ts";
import type { ComponentIndex } from "./emit.ts";

const profile = <R extends string>(role: R, keyboard: string[], tokens: string[], authority: string) => ({ role, keyboard, tokens, authority });

export const formControls = {
  Button: profile("button", ["Enter", "Space"], ["primary", "primary-foreground", "ring"], "request submission"),
  LabeledField: profile("textbox", ["type", "Enter"], ["input", "ring", "destructive"], "local input"),
  Form: profile("form", ["Enter"], [], "local guard and request, never acceptance"),
  Dialog: profile("dialog", ["Enter", "Tab", "Shift+Tab", "Escape"], ["popover", "popover-foreground", "ring"], "local disclosure"),
  Status: profile("status", [], ["muted-foreground", "destructive"], "present a model outcome"),
};

export const regions = {
  list: {
    List: profile("list", [], ["foreground"], "local projection"),
    ListItem: profile("listitem", [], ["border"], "local pending state"),
    Checkbox: profile("checkbox", ["Space"], ["background", "input", "ring", "primary", "primary-foreground", "destructive"], "request a local edit, never acceptance"),
    Alert: profile("alert", [], ["warn", "info", "foreground", "muted"], "present a refusal"),
  },
  reply: {
    Card: profile("region", [], ["card", "card-foreground", "border"], "group reply state"),
    Progress: profile("progressbar", [], ["primary", "secondary"], "in flight, no delivery guarantee"),
    ErrorMessage: profile("alert", [], ["destructive", "foreground", "muted"], "present a failed attempt"),
  },
};

const profiles = { ...formControls, ...regions.list, ...regions.reply };
type Control = keyof typeof profiles;

export function reviewed(index: ComponentIndex, control: Control) {
  const matches = index.components.filter((c) => c.name === control);
  const component = matches[0];
  const contract = component?.checked;
  if (!contract || matches.length !== 1 || component.diagnostics.length || contract.overrides.length || !contract.mandatory.length
    || component.package !== "@repo/ui" || component.source.file !== "src/components/" + control + ".tsx") {
    throw new Error(control + ": missing, ambiguous or unverified source, mandatory states or overrides. " + (component?.diagnostics.join(" ") ?? ""));
  }
  return contract;
}

function sources(root: string, dir = "") {
  const files: [string, string][] = [];
  for (const name of readdirSync(join(root, dir)).sort()) {
    if (!dir && name === "node_modules") continue;
    const path = dir ? dir + "/" + name : name;
    const file = join(root, path);
    const stat = lstatSync(file);
    if (stat.isFile()) files.push([path, fileDigest(file)]);
    else if (stat.isDirectory() && name !== "node_modules") files.push(...sources(root, path));
    else throw new Error("Unreviewed source path: " + path);
  }
  return files;
}

function installed(ui: string) {
  const pending = new Map([[ui, 0]]);
  const versions = [];
  for (const from of pending.keys()) {
    const pkg = manifest(from);
    const names = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.optionalDependencies }).sort();
    const dependencies = names.map((name) => {
      if (!/^(?:@[\w.-]+\/)?[\w-][\w.-]*$/.test(name)) throw new Error("Invalid dependency name");
      const dir = packageLocation(name, from);
      if (!dir) {
        if (pkg.peerDependenciesMeta?.[name]?.optional || pkg.optionalDependencies?.[name]) return null;
        throw new Error("Missing installed UI dependency: " + name);
      }
      if (manifest(dir).name !== name || typeof manifest(dir).version !== "string") throw new Error("Invalid installed UI dependency: " + name);
      if (!pending.has(dir)) pending.set(dir, pending.size);
      return { name, index: pending.get(dir)! };
    });
    if (from !== ui) versions.push({ name: String(pkg.name), version: String(pkg.version), dependencies, hash: digest(JSON.stringify(sources(from))) });
  }
  return versions;
}

export function inventory(index: ComponentIndex, ui: string) {
  const root = realpathSync(ui);
  const pkg = manifest(root);
  const aliases = ["@repo/design-system", "@vibestack/design-system"].filter((name) => pkg.devDependencies?.[name]);
  if (aliases.length !== 1 || pkg.name !== "@repo/ui" || pkg.exports?.["."] !== "./src/index.ts") throw new Error("Unreviewed UI package");
  const file = createRequire(join(root, "src/lib/cn.ts")).resolve(aliases[0] + "/tokens.json");
  const tokens: { color: Record<string, Record<string, unknown>> } = JSON.parse(readFileSync(file, "utf8"));
  const controls = (Object.keys(profiles) as Control[]).map((control) => {
    const contract = reviewed(index, control);
    const profile = profiles[control];
    for (const name of profile.tokens) {
      if (!["light", "dark"].every((theme) => typeof tokens.color[theme]?.[name] === "string")) throw new Error("Missing color: " + name);
    }
    const component = index.components.find((c) => c.name === control)!;
    const stories = contract.mandatory.map((name) => {
      const id = component.stories.find((s) => s.name.toLowerCase() === name.toLowerCase())?.id;
      if (!id) throw new Error("Missing mandatory story: " + control + " " + name);
      return id;
    });
    const storyRoles = contract.mandatory.map((name) =>
      control === "Alert" && name === "Refusal status" ? "status" as const : profile.role);
    return { control, ...profile, contract, stories, storyRoles };
  });
  if (index.components.filter((c) => c.checked).length !== controls.length) throw new Error("Unexpected checked component");
  const local = ["package.json", "src", "styles.css", "tsconfig.json", "vite.config.ts"].map((path) => {
    const entry = join(root, path);
    if (realpathSync(entry) !== entry) throw new Error("Unreviewed path: " + path);
    return path === "src" ? sources(root, path) : fileDigest(entry);
  });
  const versions = installed(root);
  const palette = fileDigest(file);
  return { controls, versions, palette, hash: digest(JSON.stringify({ controls, versions, palette, local })) };
}
