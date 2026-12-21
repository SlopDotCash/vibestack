import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import type { DocPage, Block } from "virtual:docs-data";
import type { checkedRegistry } from "vibestack/stories/controls";
import { GITHUB_URL } from "../links.ts";
import { hash } from "./reference-inputs.ts";
import { text, paragraph, table, link } from "./reference-blocks.ts";

type Control = ReturnType<typeof checkedRegistry>["controls"][number]["control"];
const fixtures = {
  Button: ["Pay", "Disabled loading"], LabeledField: ["Amount in cents", "Invalid locked"],
  Form: ["Payment", "Busy locked"], Dialog: ["Delete the order?", "Open"], Status: ["Payment status", "Refused"],
  List: ["Things to do", "Empty", "Populated"], ListItem: ["Task", "Pending", "Confirmed"],
  Checkbox: ["Gift wrap", "Off", "On", "Off locked", "On locked"], Alert: ["Sync", "Refused", "Refusal status"],
  Card: ["Reply", "Pending", "Failed", "Received"], Progress: ["Upload", "Unknown"], ErrorMessage: ["Reply failed", "Failed"],
} satisfies Record<Control, string[]>;

export interface Example {
  id: string;
  control: Control;
  variant: string;
  name: string;
  role: ReturnType<typeof checkedRegistry>["controls"][number]["role"];
}

export const ui = "template/packages/ui";
export const output = "apps/site/dist/component-previews";
export const asset = (id: string, digest: string) => "/component-previews/" + id + "-" + digest + ".html";
export const fingerprint = (data: unknown) => hash(JSON.stringify(data));
export interface PreviewManifest {
  revision: string;
  digest: string;
  browser: string;
  stories: (Example & { asset: string; hash: string; observation: string })[];
}

export function examples(controls: ReturnType<typeof checkedRegistry>["controls"]) {
  const seen = new Set<string>();
  if (controls.length !== Object.keys(fixtures).length) throw new Error("Missing or duplicate preview controls");
  const rows = controls.flatMap(({ control, storyRoles, stories, contract }) => {
    const [name, ...variants] = fixtures[control];
    if (fingerprint(variants) !== fingerprint(contract.mandatory) || stories.length !== variants.length || storyRoles.length !== stories.length) {
      throw new Error(control + ": preview variants do not match the reviewed examples");
    }
    return variants.map((variant, i) => {
      const id = stories[i];
      if (!/^ui-[a-z0-9-]+--[a-z0-9-]+$/.test(id) || seen.has(id)) throw new Error("Invalid or duplicate preview " + id);
      seen.add(id);
      return { id, control, role: storyRoles[i], name, variant };
    });
  });
  validate(rows);
  return rows;
}

function validate(rows: Example[]) {
  const expected = Object.entries(fixtures).flatMap(([control, [name, ...variants]]) =>
    variants.map((variant) => [control, name, variant]));
  const actual = rows.map(({ control, name, variant }) => [control, name, variant]);
  if (fingerprint(actual) !== fingerprint(expected) || new Set(rows.map((row) => row.id.toLowerCase())).size !== rows.length) {
    throw new Error("Missing or ambiguous component previews");
  }
}

export function pinned(repo: string) {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
  const revision = git("rev-parse", "HEAD");
  if (!/^[0-9a-f]{40}$/.test(revision) || git("status", "--porcelain", "--untracked-files=all", "--",
    ui, "template/packages/design-system", "pnpm-lock.yaml", "apps/site/src/docs/preview*")) {
    throw new Error("Expected a pinned component preview revision");
  }
  return revision;
}

export function readPreviews(repo: string, revision: string): PreviewManifest {
  const read = (file: string) => {
    const target = path.join(repo, output, file);
    if (realpathSync(target) !== target) throw new Error("Redirected preview " + file);
    return readFileSync(target, "utf8");
  };
  if (pinned(repo) !== revision) throw new Error("Stale preview source");
  return verifyPreviews(JSON.parse(read("manifest.json")) as PreviewManifest, revision, read);
}

export function verifyPreviews(manifest: PreviewManifest, revision: string, read: (file: string) => string) {
  const { digest, ...content } = manifest;
  if (digest !== fingerprint(content) || manifest.revision !== revision || !/^[0-9a-f]{40}$/.test(revision) || !/^\d+(?:\.\d+)+$/.test(manifest.browser)) {
    throw new Error("Stale component preview manifest");
  }
  validate(manifest.stories);
  for (const row of manifest.stories) {
    if (!/^ui-[a-z0-9-]+--[a-z0-9-]+$/.test(row.id) || !/^[a-f0-9]{64}$/.test(row.hash) ||
      row.asset !== asset(row.id, row.hash) || !row.observation.trim() || hash(read(path.basename(row.asset))) !== row.hash) {
      throw new Error("Stale component preview " + row.id);
    }
  }
  return manifest;
}

export function previewPage({ stories, revision, browser }: PreviewManifest): DocPage {
  const blocks: Block[] = [paragraph(text("These examples use the shared components in isolation. Chromium " + browser +
    " checked the states below. They do not exercise an application, save data or establish a proof."))];
  const sections = Array.from(new Set(stories.map((row) => row.control)), (label) => {
    const slug = label.toLowerCase();
    const source = GITHUB_URL + "/blob/" + revision + "/" + ui + "/src/components/" + label;
    blocks.push({ kind: "heading", depth: 3, slug, children: [text(label)] },
      table(["State", "Accessible name", "Observed result"], stories.filter((row) => row.control === label).map((row) =>
        [[text(row.variant)], [text(row.name)], [text(row.observation)]])),
      paragraph(link("Component", source + ".tsx"), text(" · "), link("Declared states", source + ".meta.tsx")));
    return { slug, label };
  });
  return { path: "/docs/reference/components", file: "reference", slug: "components", label: "Components",
    title: [text("Components")], sections, blocks };
}
