import { readFileSync, realpathSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import type { prerenderDocs } from "./src/docs/prerender.tsx";

const PRERENDER_DIR = "node_modules/.prerender";
const SITE = import.meta.dirname;
const REPOSITORY = path.resolve(SITE, "../..");
const REPOSITORY_TASK = "@repo/site#repository";
const TURBO_ROOT = "$TURBO_ROOT$/";

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const readJson = (file: string): unknown => JSON.parse(readFileSync(file, "utf8"));

function repositoryInputs(): readonly string[] {
  const turbo = readJson(path.join(REPOSITORY, "turbo.json"));
  const tasks = isRecord(turbo) ? turbo.tasks : undefined;
  const task = isRecord(tasks) ? tasks[REPOSITORY_TASK] : undefined;
  const inputs = isRecord(task) && Array.isArray(task.inputs) ? task.inputs : [];
  const rooted = inputs.filter((input): input is string => typeof input === "string" && input.startsWith(TURBO_ROOT));
  if (rooted.length === 0 || rooted.length !== inputs.length) throw new Error(`turbo.json's ${REPOSITORY_TASK} must list each repository file the site reads, from ${TURBO_ROOT}`);
  return rooted.map((input) => input.slice(TURBO_ROOT.length));
}

function workspaceDirectories(): readonly string[] {
  const manifest = readJson(path.join(SITE, "package.json"));
  const dependencies = isRecord(manifest) && isRecord(manifest.dependencies) ? manifest.dependencies : {};
  return Object.entries(dependencies).flatMap(([name, version]) =>
    typeof version === "string" && version.startsWith("workspace:") ? [realpathSync(path.join(SITE, "node_modules", name))] : [],
  );
}

let cachedInputs: readonly string[] | undefined;
let cachedOwners: readonly string[] | undefined;

const repositoryInputsListed: Plugin = {
  name: "repository-inputs-listed",
  apply: "build",
  buildEnd() {
    const inputs = (cachedInputs ??= repositoryInputs());
    const owners = (cachedOwners ??= [SITE, ...workspaceDirectories()]);
    const unlisted = [...this.getModuleIds()]
      .map((id) => id.replace(/\?.*$/, ""))
      .filter((file) => path.isAbsolute(file) && !file.split(path.sep).includes("node_modules") && !owners.some((owner) => file.startsWith(`${owner}${path.sep}`)))
      .map((file) => path.relative(REPOSITORY, file))
      .filter((file) => !inputs.some((input) => path.matchesGlob(file, input)));
    if (unlisted.length > 0) this.error(`The site reads ${unlisted.join(", ")}, which turbo.json's ${REPOSITORY_TASK} does not list: a change there would not rebuild the site`);
  },
};

interface Prerender {
  readonly prerenderDocs: typeof prerenderDocs;
}

const isPrerender = (module: unknown): module is Prerender =>
  typeof module === "object" && module !== null && "prerenderDocs" in module && typeof module.prerenderDocs === "function";

export default defineConfig({
  plugins: [react(), tailwindcss(), repositoryInputsListed],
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
      await Promise.all([builder.build(client), builder.build(ssr)]);
      const root = builder.config.root;
      const dist = path.resolve(root, client.config.build.outDir);
      const prerender: unknown = await import(pathToFileURL(path.resolve(root, PRERENDER_DIR, "prerender.js")).href);
      if (!isPrerender(prerender)) throw new Error(`${PRERENDER_DIR}/prerender.js does not export prerenderDocs`);
      const template = await readFile(path.join(dist, "index.html"), "utf8");
      await Promise.all(prerender.prerenderDocs(template).map(async (page) => {
        const file = path.join(dist, page.file);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, page.html);
      }));
    },
  },
});
