import { project } from "vibestack/testing/vitest";
import { siteDocsPlugin } from "./src/docs/plugin.ts";

export default project({ root: import.meta.dirname, plugins: [siteDocsPlugin()] });
