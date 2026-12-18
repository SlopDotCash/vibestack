import { hash } from "node:crypto";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import type { ViteDevServer } from "vite";
import { checkout, components, home, referencePayload } from "./reference-shared.ts";

const read = (root: string, file: string) => {
  const full = path.join(root, "dist", file);
  if (!existsSync(full)) return;
  if (realpathSync(full) !== full) throw new Error("Redirected reference output " + file);
  return readFileSync(full, "utf8");
};

export function generatedPage(root: string, route: string) {
  if (route === checkout || !/^\/docs\/reference(?:\/[\w-]+)?$/.test(route)) return;
  const html = read(root, route + ".html");
  if (!html) return;
  const payload = html.match(/<script id="reference-data" type="application\/json">([^<]+)<\/script>/)?.[1];
  if (!payload || !referencePayload(route, payload).length) throw new Error("Missing reference data " + route);
  return { html, payload };
}

export function generatedNavigation(root: string, watch: (file: string) => void) {
  for (const route of [home, components]) watch(path.join(root, "dist", route + ".html"));
  return Boolean(generatedPage(root, home) && generatedPage(root, components));
}

export function serveReferenceAssets(server: ViteDevServer) {
  server.middlewares.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const file = req.url?.split("?")[0] ?? "";
    const preview = /^\/component-previews\/ui-[a-z0-9-]+--[a-z0-9-]+-([a-f0-9]{64})\.html$/.exec(file);
    if (!preview && !/^\/reference-search\/(?:[a-z0-9]|other)\.json$/.test(file)) return next();
    const body = read(server.config.root, file);
    if (!body || (preview && hash("sha256", body) !== preview[1])) {
      res.statusCode = 404;
      return res.end();
    }
    if (preview) {
      res.setHeader("X-Frame-Options", "SAMEORIGIN");
      res.setHeader("Content-Security-Policy", "sandbox allow-scripts; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src 'none'; frame-src 'none'");
    }
    res.setHeader("Content-Type", preview ? "text/html; charset=utf-8" : "application/json");
    res.end(body);
  });
}
