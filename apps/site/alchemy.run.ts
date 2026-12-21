import path from "node:path";
import type { Providers } from "@alchemy.run/cloudflare/Providers";
import * as Workers from "@alchemy.run/cloudflare/Workers";
import * as Alchemy from "alchemy";
import type { State } from "alchemy/State/State";
import * as Effect from "effect/Effect";
import {
  assertStageGuard,
  hashAssetDirectory,
  resolveAlchemyStateLayer,
  resolveStage,
  verifyDeploymentEndpoints,
  workerOnlyProviders,
} from "vibestack/alchemy";
import { SITE_PROBES } from "./deploy/probes.ts";

const distDir = path.resolve(import.meta.dirname, "dist");

const VerifySite = Alchemy.Action(
  "VerifySite",
  (input: { readonly url: string | undefined; readonly assetHash: string }) =>
    Effect.tryPromise(async () => {
      if (!input.url) throw new Error("Deployed site worker did not return a URL");
      return verifyDeploymentEndpoints(input.url, SITE_PROBES, { assetHash: input.assetHash });
    }),
);

const providers = await workerOnlyProviders<Providers>({ from: import.meta.url });

const state = await resolveAlchemyStateLayer<State>({
  from: import.meta.url,
  defaultPrefix: "alchemy/vibestack-site/",
});

export default Alchemy.Stack(
  "VibestackSite",
  {
    providers,
    state,
  },
  Effect.gen(function* () {
    const ctx = yield* Alchemy.AlchemyContext;
    const stageName = yield* Alchemy.Stage;
    const stageTarget = resolveStage({ stage: stageName, cwd: import.meta.dirname });
    const configuredDomain = process.env.SITE_DOMAIN?.trim();
    const bindDomain = stageTarget.kind === "production" && configuredDomain ? configuredDomain : undefined;

    assertStageGuard(stageTarget, {
      domains: bindDomain ? [bindDomain] : [],
      productionDomains: ["vibestack.fun", "www.vibestack.fun"],
    });

    const assets = hashAssetDirectory(distDir);
    const site = yield* Workers.Worker("Site", {
      assets: {
        directory: assets.directory,
        hash: assets.hash,
        notFoundHandling: "404-page",
      },
      workersDev: stageTarget.kind !== "production",
      ...(bindDomain ? { domain: bindDomain } : {}),
    }).pipe(Alchemy.AdoptPolicy.adopt(true));

    if (ctx.dev) {
      return { url: site.url, stage: stageTarget.stage, assetHash: assets.hash };
    }
    const receipt = yield* VerifySite({ url: site.url, assetHash: assets.hash });
    return { url: site.url, stage: stageTarget.stage, assetHash: assets.hash, receipt };
  }),
);
