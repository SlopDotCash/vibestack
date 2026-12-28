import path from "node:path";
import { readCheckout } from "./checkout-manifest.ts";
import { preparePreviews } from "./preview-build.ts";
import { readPreviews } from "./preview-page.ts";
import { buildReference, type ReferenceHistory } from "./reference.ts";
import { prepareReferenceContext, saveCache } from "./reference-context.ts";
import { codeFile, hash, sourceInputs } from "./reference-inputs.ts";
import { emitReference, type Renderer } from "./reference-output.ts";

export { keepReference } from "./reference-output.ts";

export async function publishReference(
  repo: string, dist: string, template: string, preloads: readonly string[] | undefined, renderer: Renderer,
) {
  const tree = sourceInputs(repo);
  if (tree.root !== repo || dist !== path.join(repo, "apps/site/dist")) throw new Error("Expected the site's reference directory");
  const historyFile = "apps/site/reference-history.json";
  const history = tree.inputs.has(historyFile) ? JSON.parse(tree.source(historyFile)) as ReferenceHistory : undefined;
  const context = prepareReferenceContext(tree);
  const data = buildReference(tree, history, context);
  const gallery = await preparePreviews(repo);
  const previews = readPreviews(repo, tree.revision);
  tree.check();
  if (tree.revision !== data.revision || !readCheckout(repo, () => {})?.evidence) throw new Error("Stale checkout or reference");
  const layout = [...tree.inputs].filter(([file]) => file === "pnpm-lock.yaml" ||
    /^(?:apps\/site|template\/packages\/ui)\/src\//.test(file) && codeFile.test(file));
  const { routes: referenceRoutes, ...pageStats } = emitReference(repo, dist, template, preloads, renderer, data, previews, hash(JSON.stringify(layout)));
  tree.check();
  const report = {
    revision: data.revision, digest: data.digest, tools: data.tools,
    files: Object.keys(data.files).length, routes: Object.keys(data.routes).length, redirects: data.redirects,
    unknown: Object.values(data.declarations).filter((item) => item.unknown.length).map((item) => item.id),
    diagnostics: data.diagnostics, compiler: context.stats, pages: pageStats, gallery,
  };
  saveCache(repo, "report", report);
  process.stdout.write("Reference " + JSON.stringify({ ...report, diagnostics: data.diagnostics.length, unknown: report.unknown.length }) + "\n");
  return referenceRoutes;
}
