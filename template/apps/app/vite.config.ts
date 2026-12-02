import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import vibelang from "vibelang-vite";
import { buildTokenProject } from "vibestack/design/project";
import { defineConfig, normalizePath, type Plugin } from "vite";

const tokens = normalizePath(fileURLToPath(import.meta.resolve("@repo/design-system/tokens.json")));
const designSystem = dirname(tokens);

const designTokens: Plugin = {
  name: "design-tokens",
  apply: "serve",
  configureServer(server) {
    server.watcher.add(tokens);
  },
  hotUpdate({ file, modules }) {
    if (file !== tokens || this.environment.name !== "client") return;
    const rewritten = buildTokenProject(designSystem);
    return [...modules, ...rewritten.flatMap((written) => [...(this.environment.moduleGraph.getModulesByFile(normalizePath(written)) ?? [])])];
  },
};

export default defineConfig({ plugins: [vibelang(), react(), tailwindcss(), designTokens] });
