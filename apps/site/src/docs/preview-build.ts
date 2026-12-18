import { createRequire } from "node:module";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";
import { chromium } from "playwright";
import { checkedRegistry } from "vibestack/stories/controls";
import { hash } from "./reference-inputs.ts";
import { asset, examples, fingerprint, output, pinned, ui, type Example, type PreviewManifest } from "./preview-page.ts";
import { exercise } from "./preview-observe.ts";

const read = (file: string) => readFileSync(file, "utf8");
const docs = "apps/site/src/docs/";
const entry = docs + "preview-example.tsx";
const design = "template/packages/design-system/generated/";

const nested: Partial<Record<Example["control"], string[]>> = {
  Dialog: ["Button", "Card"], Card: ["Progress", "ErrorMessage"], Form: ["Button"],
};

function sources(repo: string, control: Example["control"]) {
  const files = new Set([control, ...nested[control] ?? []]
    .map((name) => ui + "/src/components/" + name + ".tsx"));
  for (const file of files) {
    for (const [, imported] of read(path.join(repo, file)).matchAll(/from\s+["'](\.[^"']+)["']/g)) {
      const dep = path.join(path.dirname(file), imported);
      if (!dep.startsWith(ui + "/src/") || !/\.tsx?$/.test(dep)) throw new Error("Unexpected preview dependency " + dep);
      files.add(dep);
    }
  }
  return [...files];
}

async function bundle(repo: string, control: string, files: string[]) {
  const site = path.join(repo, "apps/site");
  const example = path.join(repo, entry);
  const style = path.join(repo, design + "theme.css");
  const css = read(style).replace('@import "tailwindcss";', '@import "tailwindcss" source(none);') +
    [entry, ...files].map((file) => '\n@source "' + path.relative(design, file) + '";').join("");
  const result = await build({
    configFile: false, oxc: { jsx: { development: false } }, envFile: false, publicDir: false, root: site, logLevel: "error",
    define: { PREVIEW_CONTROL: JSON.stringify(control), "process.env.NODE_ENV": '"production"' },
    plugins: [{ name: "preview-style", enforce: "pre", load(id) {
      if (id === example) return 'import "@repo/design-system/theme.css";\n' + read(id);
      if (id === style) return css;
      if (id.includes(".meta.tsx") || id.includes(".stories.tsx")) throw new Error("Story metadata cannot execute");
    } }, ...tailwindcss()],
    build: { write: false, minify: true, lib: { entry: example, formats: ["iife"], name: "Preview" } },
  });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!("output" in bundle)) throw new Error("Missing preview output");
  const filesOut = bundle.output;
  const script = filesOut.find((file) => file.type === "chunk");
  const styles = filesOut.find((file) => file.type === "asset");
  if (!script || !styles || filesOut.length !== 2 || typeof styles.source !== "string" || /<\/style/i.test(styles.source)) {
    throw new Error("Invalid preview bundle");
  }
  const stylesheet = styles.source;
  const code = script.code.replace(/<\/script/gi, "<\\/script");
  const integrity = createHash("sha256").update(code).digest("base64");
  const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; script-src 'sha256-" + integrity + "'";
  return ({ id, variant }: Example) => '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' +
    policy + '"><title>' + control + ' · ' + variant + '</title><style>' + stylesheet + '</style><body data-example="' + id +
    '" data-variant="' + variant + '"><main class="grid gap-4 p-6"></main><script>' + code + '</script></html>';
}

type Row = PreviewManifest["stories"][number] & { html: string };
interface Receipt { key: string; browser: string; rows: Row[]; digest: string }

function cached(file: string, key: string, expected: Example[]) {
  if (!existsSync(file)) return;
  try {
    const { digest, ...receipt } = JSON.parse(read(file)) as Receipt;
    if (receipt.key !== key || !receipt.browser || digest !== fingerprint(receipt) || receipt.rows.length !== expected.length) return;
    for (const [i, { html, asset: url, hash: checksum, observation, ...row }] of receipt.rows.entries()) {
      if (fingerprint(expected[i]) !== fingerprint(row) || hash(html) !== checksum || url !== asset(row.id, checksum) || !observation.trim()) return;
    }
    return receipt;
  } catch { return; }
}

function save(repo: string, file: string, value: string) {
  const dir = path.dirname(file);
  mkdirSync(dir, { recursive: true });
  if (realpathSync(dir) !== dir || !dir.startsWith(repo + path.sep)) throw new Error("Redirected preview path");
  if (existsSync(file) && realpathSync(file) === file && read(file) === value) return;
  const staging = file + "." + randomUUID();
  writeFileSync(staging, value, { flag: "wx" });
  renameSync(staging, file);
}

export async function renderExamples(repo: string, cases: Example[]) {
  const installed = createRequire(path.join(repo, entry));
  const local = (name: string) => realpathSync(path.join(repo, "apps/site/node_modules", name));
  if (local("@repo/ui") !== path.join(repo, ui) || local("@repo/design-system") !== path.join(repo, "template/packages/design-system") ||
    ["react", "react-dom"].some((name) => local(name) !== realpathSync(path.join(repo, ui, "node_modules", name))
      || installed.resolve(name + "/package.json") !== path.join(local(name), "package.json")) ||
    installed.resolve("@repo/ui") !== path.join(repo, ui, "src/index.ts") ||
    installed.resolve("@repo/design-system/theme.css") !== path.join(repo, design, "theme.css")) {
    throw new Error("Unexpected component preview package");
  }
  const pages = [];
  for (const control of new Set(cases.map((row) => row.control))) {
    const html = await bundle(repo, control, sources(repo, control));
    for (const row of cases.filter((item) => item.control === control)) pages.push({ ...row, html: html(row) });
  }
  return pages;
}

export async function preparePreviews(root: string) {
  const repo = realpathSync(root);
  const revision = pinned(repo);
  const registry = checkedRegistry(path.join(repo, ui));
  const all = examples(registry.controls);
  const inputs = (files: string[]) => files.map((file) => [file, hash(read(path.join(repo, file)))]);
  const shared = fingerprint([process.version, chromium.executablePath().split("/").find((part) => /chromium[-_a-z]*-\d+$/.test(part)), registry.palette, registry.versions, inputs([
    "pnpm-lock.yaml", ui + "/src/index.ts", ui + "/tsconfig.json", ui + "/styles.css", design + "theme.css", design + "tokens.css",
    entry, docs + "preview-observe.ts", docs + "preview-build.ts", docs + "preview-page.ts",
  ])]);
  const groups = registry.controls.map((item) => {
    const { control } = item;
    const files = sources(repo, control);
    const key = fingerprint([shared, item, inputs([...files, ui + "/src/components/" + control + ".meta.tsx"])]);
    const file = path.join(repo, "apps/site/.cache/component-previews", control + ".json");
    const cases = all.filter((row) => row.control === control);
    return { key, file, cases, prior: cached(file, key, cases) };
  });
  const pending = await renderExamples(repo, groups.flatMap((group) => group.prior ? [] : group.cases));
  const result = pending.length ? await exercise(pending) : undefined;
  const browser = result?.browser ?? groups[0].prior?.browser;
  if (!browser) throw new Error("Missing preview observations");
  if (pinned(repo) !== revision) throw new Error("Component source changed during observation");
  const stories: PreviewManifest["stories"] = [];
  let index = 0;
  for (const { prior, key, cases, file } of groups) {
    if (prior && prior.browser !== browser) throw new Error("Mixed preview browser versions");
    const rows = prior?.rows ?? cases.map((row) => {
      if (!result) throw new Error("Missing preview result");
      const { html } = pending[index];
      const checksum = hash(html);
      return { ...row, observation: result.observations[index++], hash: checksum, asset: asset(row.id, checksum), html };
    });
    const data = { key, browser, rows };
    if (!prior) save(repo, file, JSON.stringify({ ...data, digest: fingerprint(data) }));
    for (const { html, ...story } of rows) {
      save(repo, path.join(repo, output, path.basename(story.asset)), html);
      stories.push(story);
    }
  }
  const data = { revision, browser, stories };
  save(repo, path.join(repo, output, "manifest.json"), JSON.stringify({ ...data, digest: fingerprint(data) }));
  return { observed: pending.map((row) => row.id), reused: all.length - pending.length };
}
