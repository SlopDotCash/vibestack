import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, unlinkSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import path from "node:path";
import type { DocPage } from "virtual:docs-data";
import { writeTextIfChanged } from "vibestack/design/project";
import type { prerenderReference, renderReference } from "./prerender.tsx";
import { readCache, saveCache } from "./reference-context.ts";
import { hash } from "./reference-inputs.ts";
import { referenceDirectory } from "./reference-directory.ts";
import { referencePage } from "./reference-page.ts";
import { checkout, components, declarationRoute, type ReferenceDoc } from "./reference-shared.ts";
import { previewPage, type PreviewManifest } from "./preview-page.ts";
import type { ReferenceManifest } from "./reference.ts";

export interface Renderer {
  readonly renderReference: typeof renderReference;
  readonly prerenderReference: typeof prerenderReference;
}

interface PageCache {
  pages: Record<string, { key: string; body: string }>;
  outputs: Record<string, string>;
}

const address = /^\/docs\/reference(?:\/[\w-]+)?$/;
const managed = /^(?:docs\/reference(?:\/[\w-]+)?\.html|reference-search\/(?:[a-z0-9]|other)\.json)$/;
function target(dist: string, file: string) {
  if (!managed.test(file) || file === checkout.slice(1) + ".html") throw new Error("Unmanaged reference output " + file);
  let absolute = dist;
  for (const part of file.split("/")) {
    absolute = path.join(absolute, part);
    if (lstatSync(absolute, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected reference output " + file);
  }
  return absolute;
}

export function emitReference(
  repo: string, dist: string, template: string, preloads: readonly string[] | undefined,
  renderer: Renderer, data: ReferenceManifest, previews: PreviewManifest, rendererKey: string,
) {
  if (dist !== path.join(repo, "apps/site/dist") || realpathSync(dist) !== dist) throw new Error("Expected the local site output");
  const { pages, buckets } = referenceDirectory(data);
  const previous = readCache<PageCache>(repo, "pages");
  const cache: PageCache = { pages: {}, outputs: {} };
  const reserved = new Set([checkout]);
  const stats = { rendered: 0, reused: 0, written: 0, removed: 0, shards: buckets.size };
  const common = hash(rendererKey + renderer.renderReference({ ...pages[0], blocks: [] }));
  const reserve = (route: string) => {
    if (!address.test(route) || reserved.has(route.toLowerCase())) throw new Error("Invalid or duplicate reference output " + route);
    reserved.add(route.toLowerCase());
  };
  for (const page of pages) reserve(page.path);
  reserve(components);
  for (const route of Object.keys(data.routes)) {
    if (!declarationRoute.test(route)) throw new Error("Unexpected declaration route " + route);
    reserve(route);
  }
  for (const [route, to] of Object.entries(data.redirects)) {
    reserve(route);
    if (!Object.hasOwn(data.routes, to)) throw new Error("Missing reference successor " + to);
  }
  const emit = (file: string, text: string) => {
    const name = target(dist, file);
    cache.outputs[file] = hash(text);
    mkdirSync(path.dirname(name), { recursive: true });
    if (writeTextIfChanged(name, text)) stats.written++;
  };
  const render = (page: ReferenceDoc, canonical: DocPage = page, token?: string) => {
    const key = hash(common + JSON.stringify(canonical));
    const prior = previous?.pages[page.path];
    let body: string;
    if (prior?.key === key) {
      body = gunzipSync(Buffer.from(prior.body, "base64")).toString("utf8");
      cache.pages[page.path] = prior;
      stats.reused++;
    } else {
      body = renderer.renderReference(canonical);
      cache.pages[page.path] = { key, body: gzipSync(body, { level: 1 }).toString("base64") };
      stats.rendered++;
    }
    const current = token ? body.replaceAll(token, data.revision) : body;
    emit(page.path.slice(1) + ".html", renderer.prerenderReference(template, page, current, preloads));
  };
  for (const page of pages) render(page);
  render({ ...previewPage(previews), previews });
  for (const [letter, rows] of buckets) emit("reference-search/" + letter + ".json", JSON.stringify(rows));
  for (const route of Object.keys(data.routes)) {
    const token = hash("revision/" + route).slice(0, 40);
    const page = referencePage(data, route);
    if (!page || JSON.stringify(page).includes(token)) throw new Error("Invalid revision slot " + route);
    render(page, referencePage(data, route, token), token);
  }
  for (const [route, to] of Object.entries(data.redirects)) {
    emit(route.slice(1) + ".html", '<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title>' +
      '<meta http-equiv="refresh" content="0;url=' + to + '"><a href="' + to + '">Read the updated declaration</a></html>');
  }
  for (const [file, digest] of Object.entries(previous?.outputs ?? {})) {
    if (Object.hasOwn(cache.outputs, file)) continue;
    const name = target(dist, file);
    if (!existsSync(name)) continue;
    if (hash(readFileSync(name, "utf8")) !== digest) throw new Error("Stale output was edited " + file);
    unlinkSync(name);
    stats.removed++;
  }
  saveCache(repo, "pages", cache);
  return stats;
}
