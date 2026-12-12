import { project } from "vibestack/testing/vitest";
import { prepare } from "./scripts/assets.ts";

const root = import.meta.dirname;
prepare(root, "test");

export default project({ root });
