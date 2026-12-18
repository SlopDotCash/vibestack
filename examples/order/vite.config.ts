import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import vibelang from "vibelang-vite";
import { vibestackVite } from "vibestack/vite";
import { defineConfig } from "vite";

export default defineConfig({
  root: "src/web",
  base: "/checkout/",
  plugins: [vibelang({ project: "../../tsconfig.json" }), react(), tailwindcss(), ...vibestackVite()],
  resolve: { alias: { "@vibestack/design-system/tokens.json": join(import.meta.dirname, "generated/checkout/tokens.json") } },
  build: { outDir: "../../dist/web/checkout", emptyOutDir: true },
});
