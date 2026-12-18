import { cpSync, mkdirSync, mkdtempDisposableSync, readFileSync, realpathSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { checkedRegistry } from "vibestack/stories/controls";
import { renderExamples } from "../src/docs/preview-build.ts";
import { PreviewGallery } from "../src/docs/preview-gallery.tsx";
import { exercise } from "../src/docs/preview-observe.ts";
import { asset, examples, fingerprint, previewPage, ui, verifyPreviews } from "../src/docs/preview-page.ts";
import { hash } from "../src/docs/reference-inputs.ts";
import { home, referencePayload, searchBucket } from "../src/docs/reference-shared.ts";
import { checkPages } from "./reference-output.ts";

it("looks up only shards advertised on the reference home page", () => {
  const page = { file: "reference", path: home, title: [], blocks: [], sections: [], label: "Source", slug: "reference" };
  const read = (letters: string[]) => referencePayload(home, JSON.stringify({ ...page, letters }))[0].letters;
  const letters = read(["a", "other"]) ?? [];
  expect(searchBucket("Alpha", letters)).toBe("a");
  expect(searchBucket("!", letters)).toBe("other");
  expect(searchBucket("zzz", letters)).toBeUndefined();
  expect(searchBucket("999", letters)).toBeUndefined();
  expect(searchBucket("!", ["a"])).toBeUndefined();
  expect(() => read(["../bad"])).toThrow(/Invalid search directory/);
  expect(() => referencePayload(home, JSON.stringify(page))).toThrow(/Invalid search directory/);
});

it("rejects a nested package hiding the reviewed preview import", async () => {
  using work = mkdtempDisposableSync(path.join(tmpdir(), "preview-import-"));
  const root = realpathSync(work.path);
  const repo = path.resolve(import.meta.dirname, "../../..");
  const deps = path.join(root, "apps/site/node_modules");
  const design = "template/packages/design-system";
  for (const file of [ui + "/package.json", ui + "/src/index.ts", design + "/package.json", design + "/generated/theme.css"]) {
    cpSync(path.join(repo, file), path.join(root, file));
  }
  mkdirSync(path.join(deps, "@repo"), { recursive: true });
  symlinkSync(path.join(root, ui), path.join(deps, "@repo/ui"), "junction");
  symlinkSync(path.join(root, design), path.join(deps, "@repo/design-system"), "junction");
  symlinkSync(path.join(repo, ui, "node_modules"), path.join(root, ui, "node_modules"), "junction");
  for (const name of ["react", "react-dom"]) {
    symlinkSync(realpathSync(path.join(repo, "apps/site/node_modules", name)), path.join(deps, name), "junction");
  }
  await expect(renderExamples(root, [])).resolves.toEqual([]);
  const nested = path.join(root, "apps/site/src/docs/node_modules/@repo/ui");
  for (const file of ["package.json", "src/index.ts"]) cpSync(path.join(root, ui, file), path.join(nested, file));
  await expect(renderExamples(root, [])).rejects.toThrow(/Unexpected component preview package/);
});

it("exercises each mandatory component state in an isolated frame and rejects stale or inert previews", { timeout: 90_000 }, async () => {
  const repo = path.resolve(import.meta.dirname, "../../..");
  const { controls } = checkedRegistry(path.join(repo, ui));
  const rows = examples(controls);
  expect(controls).toHaveLength(12);
  expect(rows).toHaveLength(20);
  expect(rows.find((row) => row.control === "Alert" && row.variant === "Refusal status")?.role).toBe("status");
  expect(() => examples(controls.slice(1))).toThrow(/Missing/);
  expect(() => examples([controls[0], ...controls.slice(0, -1)])).toThrow(/duplicate/);
  const pages = await renderExamples(repo, rows);
  const { observations, browser } = await exercise(pages);
  expect(observations).toHaveLength(rows.length);
  const assets = new Map<string, string>();
  const stories = pages.map(({ html, ...row }, i) => {
    const checksum = hash(html);
    const url = asset(row.id, checksum);
    assets.set(path.basename(url), html);
    return { ...row, hash: checksum, asset: url, observation: observations[i] };
  });
  const revision = "a".repeat(40);
  const data = { revision, browser, stories };
  const manifest = { ...data, digest: fingerprint(data) };
  const read = (file: string) => assets.get(file) ?? "";
  const page = previewPage(verifyPreviews(manifest, revision, read));
  expect(page.sections).toHaveLength(12);
  expect(page.path).toBe("/docs/reference/components");
  await checkPages(manifest);
  const gallery = renderToStaticMarkup(<PreviewGallery manifest={manifest} />);
  expect(gallery).not.toContain("<iframe");
  for (const row of stories) {
    expect(gallery).toContain(row.control + " · " + row.variant);
    expect(JSON.stringify(page.blocks)).toContain(row.observation);
    expect(readFileSync(path.join(repo, ui, "src/components", row.control + ".meta.tsx"), "utf8")).toContain(row.variant);
  }
  expect(() => verifyPreviews(manifest, "b".repeat(40), read)).toThrow(/Stale/);
  expect(() => verifyPreviews(manifest, revision, () => "")).toThrow(/Stale/);
  const changed = structuredClone(manifest);
  changed.stories[0].observation = "Other";
  expect(() => verifyPreviews(changed, revision, read)).toThrow(/Stale/);
  const checkbox = pages.find((row) => row.control === "Checkbox" && row.variant === "Off");
  if (!checkbox) throw new Error("Missing checkbox");
  const inert = '<style>body { --primary: blue }</style><button role="checkbox" aria-checked="false" aria-label="Gift wrap">Gift wrap</button>';
  await expect(exercise([{ ...checkbox, html: '<body data-example="' + checkbox.id + '">' + inert }])).rejects.toThrow(/strictly equal/);
});
