import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import type { prerenderDocs } from "./src/docs/prerender.tsx";

const PRERENDER_DIR = "node_modules/.prerender";

interface Prerender {
  readonly prerenderDocs: typeof prerenderDocs;
}

const isPrerender = (module: unknown): module is Prerender =>
  typeof module === "object" && module !== null && "prerenderDocs" in module && typeof module.prerenderDocs === "function";

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
      await builder.build(client);
      await builder.build(ssr);
      const root = builder.config.root;
      const dist = path.resolve(root, client.config.build.outDir);
      const prerender: unknown = await import(pathToFileURL(path.resolve(root, PRERENDER_DIR, "prerender.js")).href);
      if (!isPrerender(prerender)) throw new Error(`${PRERENDER_DIR}/prerender.js does not export prerenderDocs`);
      const template = await readFile(path.join(dist, "index.html"), "utf8");
      for (const page of prerender.prerenderDocs(template)) {
        const file = path.join(dist, page.file);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, page.html);
      }
    },
  },
});
