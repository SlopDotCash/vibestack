import { existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect } from "vitest";
import { GITHUB_URL } from "../src/links.ts";
import { prerenderReference, renderReference } from "../src/docs/prerender.tsx";
import type { PreviewManifest } from "../src/docs/preview-page.ts";
import { routeOf, type Declaration, type ReferenceManifest } from "../src/docs/reference.ts";
import { emitReference, keepReference } from "../src/docs/reference-output.ts";
import { checkout, components, home, referencePayload, searchEntries } from "../src/docs/reference-shared.ts";
import { hash } from "../src/docs/reference-inputs.ts";

export async function checkPages(previews: PreviewManifest) {
  using scratch = mkdtempDisposableSync(path.join(tmpdir(), "reference-site-"));
  const root = realpathSync(scratch.path);
  const dist = path.join(root, "apps/site/dist");
  mkdirSync(dist, { recursive: true });
  const template = readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");
  const file = "src/control.vibe";
  const ui = "src/Control.tsx";
  const attack = "</script><img src=x onerror=alert(1)>& $\u0026 $1 $' $\u0060 \u2028";
  const revision = previews.revision;
  const declarations: Record<string, Declaration> = {};
  const routes: Record<string, string> = {};
  for (let line = 1; line <= 50; line++) {
    const name = line < 3 ? "Alpha" : "Alpha" + line;
    const source = line === 2 ? ui : file;
    const id = source + "#" + line;
    const route = routeOf(id);
    const url = GITHUB_URL + "/blob/" + revision + "/" + source + "#L" + line;
    routes[route] = id;
    declarations[id] = { id, route, name, owner: ".", kind: "function", evidence: "unknown",
      signature: line === 1 ? attack : name, hash: hash(id), source: { file: source, line, end: line, url },
      dependencies: [], tests: [], contracts: [], unknown: [] };
  }
  const data: ReferenceManifest = {
    revision, declarations, routes, redirects: {}, diagnostics: [], tools: { typescript: "", vibelang: "" }, digest: "",
    files: Object.fromEntries([file, ui].map((source) => [source,
      { owner: ".", kind: "source", emissions: {}, exports: {}, hash: hash(source), diagnostics: [] }])),
  };
  const run = () => emitReference(root, dist, template, [], { renderReference, prerenderReference }, data, previews, "layout");
  const read = (route: string) => readFileSync(path.join(dist, route + ".html"), "utf8");
  const readDocument = (route: string) => {
    const html = read(route);
    const raw = /<script id="reference-data" type="application\/json">(.+?)<\/script>/.exec(html)?.[1];
    expect(raw).toBeDefined();
    return referencePayload(route + "/", raw)[0];
  };
  const item = declarations[file + "#1"];
  const component = declarations[ui + "#2"];
  delete declarations[component.id];
  expect(run).toThrow(/TSX and VibeLang/);
  declarations[component.id] = component;
  expect(run()).toMatchObject({ rendered: 54, reused: 0, written: 55, shards: 1, languages: [
    { name: "TSX", files: 1, declarations: 1 }, { name: "VibeLang", files: 1, declarations: 49 },
  ] });
  expect(read(component.route)).toContain("TSX · function");
  const first = read(item.route);
  expect(first).toContain("VibeLang · function");
  expect(first).not.toContain("<img src=x");
  expect(first).toContain("&lt;/script&gt;");
  expect(readDocument(item.route).blocks).toContainEqual({ kind: "code", lang: "ts", text: attack });
  expect(readDocument(components).previews).toEqual(previews);
  expect(read(home + "/index-a")).toContain("index-a-2");
  expect(read(home + "/index-a-2")).toContain("Previous");
  expect(read(home)).toContain("Find a declaration");
  const rows = searchEntries(JSON.parse(readFileSync(path.join(dist, "reference-search/a.json"), "utf8")), "a");
  expect(rows.filter((entry) => entry.label === "Alpha")).toHaveLength(2);
  expect(() => searchEntries([{ ...rows[0], path: "javascript:alert(1)" }], "a")).toThrow(/Invalid/);
  expect(() => referencePayload(home, JSON.stringify(readDocument(item.route)))).toThrow(/Wrong/);
  expect(run()).toMatchObject({ rendered: 0, reused: 54, written: 0 });
  expect(read(item.route)).toBe(first);
  const tracked = [item.route + ".html", home + ".html", "reference-search/a.json"];
  const stamps = () => tracked.map((file) => {
    const { ino, mtimeNs } = statSync(path.join(dist, file), { bigint: true });
    return { ino, mtimeNs };
  });
  const original = stamps();
  const standalone = path.join(dist, checkout + ".html");
  writeFileSync(standalone, "old checkout");
  await expect(keepReference(root, dist, () => Promise.reject(new Error("client failed")))).rejects.toThrow("client failed");
  expect(stamps()).toEqual(original);
  expect(readFileSync(standalone, "utf8")).toBe("old checkout");
  const rebuild = () => keepReference(root, dist, () => {
    rmSync(dist, { recursive: true });
    mkdirSync(dist);
    return Promise.resolve("new client");
  });
  expect(await rebuild()).toBe("new client");
  expect(existsSync(standalone)).toBe(false);
  expect(run()).toMatchObject({ rendered: 0, reused: 54, written: 0 });
  expect(stamps()).toEqual(original);
  const alien = path.join(dist, "reference-search/unknown.json");
  writeFileSync(alien, "other");
  await rebuild();
  expect(existsSync(alien)).toBe(false);
  expect(run()).toMatchObject({ rendered: 0, reused: 54, written: 1 });
  item.signature = "valid";
  expect(run()).toMatchObject({ rendered: 1, reused: 53, written: 1 });
  const name = path.join(dist, item.route + ".html");
  writeFileSync(name, "stale");
  expect(run()).toMatchObject({ rendered: 0, written: 1 });
  expect(read(item.route)).toContain("valid");
  data.redirects[home + "/Components"] = item.route;
  expect(run).toThrow(/duplicate/);
  data.redirects = {};
  const old = declarations[file + "#50"];
  delete data.routes[old.route];
  delete data.declarations[old.id];
  expect(run().removed).toBe(1);
  expect(existsSync(path.join(dist, old.route + ".html"))).toBe(false);
  unlinkSync(name);
  symlinkSync(path.join(dist, home + ".html"), name);
  expect(run).toThrow(/Redirected/);
}
