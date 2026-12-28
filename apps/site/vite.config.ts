import { existsSync, readFileSync, realpathSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { siteDocsPlugin } from "./src/docs/plugin.ts";
import { writeSiteFiles } from "./src/docs/site-files.ts";
import type { DocPage } from "./src/docs/pages.ts";
import type { prerenderReference, prerenderSite, renderReference, RoutePreloads } from "./src/docs/prerender.tsx";
import { receiptFile } from "./src/docs/checkout-manifest.ts";
import type * as Reference from "./src/docs/reference-run.ts";

const PRERENDER_DIR = "node_modules/.prerender";
const SITE = import.meta.dirname;
const REPOSITORY = path.resolve(SITE, "../..");
const REPOSITORY_TASK = "@repo/site#repository";
const TURBO_ROOT = "$TURBO_ROOT$/";

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const readJson = (file: string): unknown => JSON.parse(readFileSync(file, "utf8"));

function repositoryInputs() {
  const turbo = readJson(path.join(REPOSITORY, "turbo.json"));
  const tasks = isRecord(turbo) ? turbo.tasks : undefined;
  const task = isRecord(tasks) ? tasks[REPOSITORY_TASK] : undefined;
  const inputs = isRecord(task) && Array.isArray(task.inputs) ? task.inputs : [];
  const rooted = (prefix: string) => inputs.filter((input): input is string => typeof input === "string" && input.startsWith(prefix))
    .map((input) => input.slice(prefix.length));
  const included = rooted(TURBO_ROOT);
  const excluded = rooted("!" + TURBO_ROOT);
  if (!included.length || included.length + excluded.length !== inputs.length) throw new Error(`turbo.json's ${REPOSITORY_TASK} must list each repository file the site reads, from ${TURBO_ROOT}`);
  const inputsFor = (name: string): unknown[] => {
    const entry = isRecord(tasks) ? tasks["@repo/site#" + name] : undefined;
    return isRecord(entry) && Array.isArray(entry.inputs) ? entry.inputs : [];
  };
  const tests = inputsFor("test");
  const derived = inputsFor("build").filter((input): input is string =>
    typeof input === "string" && input.startsWith(TURBO_ROOT) && tests.includes(input));
  return (file: string) => derived.some((input) => path.matchesGlob(file, input.slice(TURBO_ROOT.length))) ||
    included.some((input) => path.matchesGlob(file, input)) && !excluded.some((input) => path.matchesGlob(file, input));
}

function workspaceDirectories(): readonly string[] {
  const manifest = readJson(path.join(SITE, "package.json"));
  const dependencies = isRecord(manifest) && isRecord(manifest.dependencies) ? manifest.dependencies : {};
  return Object.entries(dependencies).flatMap(([name, version]) =>
    typeof version === "string" && version.startsWith("workspace:") ? [realpathSync(path.join(SITE, "node_modules", name))] : [],
  );
}

let cachedInputs: ReturnType<typeof repositoryInputs> | undefined;
let cachedOwners: readonly string[] | undefined;
const watchedRepoFiles = new Set<string>();

interface BundledChunk {
  readonly type: "chunk";
  readonly fileName: string;
  readonly facadeModuleId: string | null;
  readonly imports: readonly string[];
}

function isBundledChunk(item: unknown): item is BundledChunk {
  return (
    typeof item === "object"
    && item !== null
    && "type" in item
    && item.type === "chunk"
    && "fileName" in item
    && typeof item.fileName === "string"
    && "imports" in item
    && Array.isArray(item.imports)
  );
}

function extractRoutePreloads(clientOutput: unknown): RoutePreloads {
  const bundles = Array.isArray(clientOutput) ? clientOutput : [clientOutput];
  const chunks: BundledChunk[] = [];
  for (const bundle of bundles) {
    if (isRecord(bundle) && Array.isArray(bundle.output)) {
      for (const item of bundle.output) {
        if (isBundledChunk(item)) chunks.push(item);
      }
    }
  }
  const collect = (predicate: (id: string) => boolean): string[] => {
    const target = chunks.find((chunk) => chunk.facadeModuleId && predicate(chunk.facadeModuleId));
    if (!target) return [];
    const seen = new Set<string>();
    const queue = [target.fileName];
    while (queue.length > 0) {
      const fileName = queue.shift();
      if (!fileName || seen.has(fileName)) continue;
      seen.add(fileName);
      const found = chunks.find((chunk) => chunk.fileName === fileName);
      if (found) queue.push(...found.imports);
    }
    return [...seen].map((fileName) => `/${fileName}`);
  };
  return {
    home: collect((id) => id.endsWith("/src/App.tsx")),
    docs: collect((id) => id.endsWith("/src/docs/DocsPage.tsx")),
    docFiles: {
      "README.md": collect((id) => id.endsWith("virtual:docs-file/README.md")),
      "SPEC.md": collect((id) => id.endsWith("virtual:docs-file/SPEC.md")),
      "examples/order/src/app.vibe": collect((id) => id.endsWith("virtual:docs-file/examples/order/src/app.vibe")),
    },
    studioDoc: collect((id) => id.endsWith("/src/docs/StatesFigure.tsx")),
  };
}

const repositoryInputsListed: Plugin = {
  name: "repository-inputs-listed",
  apply: "build",
  buildEnd() {
    const listed = (cachedInputs ??= repositoryInputs());
    const owners = (cachedOwners ??= [SITE, ...workspaceDirectories()]);
    const allIds = [...new Set([...this.getModuleIds(), ...watchedRepoFiles])];
    const unlisted = allIds
      .map((id) => id.replace(/\?.*$/, ""))
      .filter((file) => path.isAbsolute(file) && !file.split(path.sep).includes("node_modules") && !owners.some((owner) => file.startsWith(`${owner}${path.sep}`)))
      .map((file) => path.relative(REPOSITORY, file))
      .filter((file) => !listed(file));
    if (unlisted.length > 0) this.error(`The site reads ${unlisted.join(", ")}, which turbo.json's ${REPOSITORY_TASK} does not list: a change there would not rebuild the site`);
  },
};

interface Prerender {
  readonly prerenderSite: typeof prerenderSite;
  readonly renderReference: typeof renderReference;
  readonly prerenderReference: typeof prerenderReference;
  readonly SITE_DOC_PAGES: readonly DocPage[];
}

const isPrerender = (module: unknown): module is Prerender =>
  typeof module === "object" && module !== null && "prerenderSite" in module && typeof module.prerenderSite === "function"
  && "renderReference" in module && typeof module.renderReference === "function"
  && "prerenderReference" in module && typeof module.prerenderReference === "function"
  && Array.isArray((module as Prerender).SITE_DOC_PAGES);

export default defineConfig({
  plugins: [siteDocsPlugin(watchedRepoFiles), react(), tailwindcss(), repositoryInputsListed],
  build: { assetsDir: "assets/site" },
  environments: {
    ssr: {
      build: {
        outDir: PRERENDER_DIR,
        emptyOutDir: true,
        rolldownOptions: { input: { prerender: "src/docs/prerender.tsx" } },
      },
    },
  },
  builder: {
    async buildApp(builder) {
      const { client, ssr } = builder.environments;
      if (!client || !ssr) throw new Error("The site builds a client and a prerender environment");
      const root = builder.config.root;
      const dist = path.resolve(root, client.config.build.outDir);
      const reference = existsSync(path.join(REPOSITORY, receiptFile))
        ? await import(pathToFileURL(path.resolve(root, "src/docs/reference-run.ts")).href) as typeof Reference : undefined;
      const build = () => builder.build(client);
      const [clientOutput] = await Promise.all([
        reference ? reference.keepReference(REPOSITORY, dist, build) : build(), builder.build(ssr),
      ]);
      const prerender: unknown = await import(pathToFileURL(path.resolve(root, PRERENDER_DIR, "prerender.js")).href);
      if (!isPrerender(prerender)) throw new Error(`${PRERENDER_DIR}/prerender.js does not export prerenderSite`);
      const template = await readFile(path.join(dist, "index.html"), "utf8");
      const preloads = extractRoutePreloads(clientOutput);
      await Promise.all(prerender.prerenderSite(template, preloads).map(async (page) => {
        const file = path.join(dist, page.file);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, page.html);
      }));
      const referenceRoutes = (await reference?.publishReference(REPOSITORY, dist, template, preloads.docs, prerender)) ?? [];
      const written = await writeSiteFiles(dist, prerender.SITE_DOC_PAGES, referenceRoutes);
      process.stdout.write("Site files " + JSON.stringify({ sitemap: written.length }) + "\n");
    },
  },
});
