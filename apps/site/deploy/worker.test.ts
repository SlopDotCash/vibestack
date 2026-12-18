import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Providers } from "@alchemy.run/cloudflare/Providers";
import * as Workers from "@alchemy.run/cloudflare/Workers";
import * as Test from "@alchemy.run/test/Vitest";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";
import { expect } from "vitest";
import { hashAssetDirectory, resolveStage, verifyDeploymentEndpoints, workerOnlyProviders } from "vibestack/alchemy";
import { SITE_PROBES } from "./probes.ts";

const distDir = path.resolve(import.meta.dirname, "../dist");
const stage = resolveStage({ mode: "test", cwd: path.resolve(import.meta.dirname, "..") }).stage;
const providers = await workerOnlyProviders<Providers>({ from: import.meta.url });

const SiteWorkerdStack = Alchemy.Stack(
  "VibestackSiteWorkerdTest",
  {
    providers,
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const assets = hashAssetDirectory(distDir);
    const worker = yield* Workers.Worker("Site", {
      assets: {
        directory: assets.directory,
        hash: assets.hash,
        notFoundHandling: "404-page",
      },
      workersDev: true,
    });
    return { url: worker.url, assetHash: assets.hash };
  }),
);

const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers,
  dev: true,
  sidecar: false,
  stage,
});

const stack = beforeAll(deploy(SiteWorkerdStack));
afterAll(destroy(SiteWorkerdStack));

test("serves the landing page, SKILL.md, the docs routes, and a 404 for a path it has no page for, in local workerd", Effect.gen(function* () {
  const outputs = yield* stack;
  expect(outputs?.url).toMatch(/^http:\/\/(?:localhost|127\.0\.0\.1):/);
  const url = outputs?.url;
  if (!url) throw new Error("Missing local workerd URL");
  const reference = existsSync(path.join(distDir, "docs/reference.html"));
  const previews = reference
    ? readdirSync(path.join(distDir, "component-previews")).filter((file) => file.endsWith(".html"))
    : [];
  if (reference) expect(previews.length).toBeGreaterThan(0);
  const frames = previews.map((file) => ({
    path: "/component-previews/" + file,
    expectedStatus: 200,
    expectedHeaders: {
      "x-frame-options": /^SAMEORIGIN$/,
      "content-security-policy": /^sandbox allow-scripts; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src 'none'; frame-src 'none'$/,
    },
    bodyIncludes: ["script-src 'sha256-"],
  }));
  const receipt = yield* Effect.promise(() =>
    verifyDeploymentEndpoints(
      url,
      [...SITE_PROBES, ...frames, { path: "/unknown-route", expectedStatus: 404, bodyIncludes: ["Page not found"] }],
      { assetHash: outputs.assetHash },
    ),
  );
  expect(receipt.ok).toBe(true);
  expect(receipt.probes).toHaveLength(SITE_PROBES.length + frames.length + 1);
}));
