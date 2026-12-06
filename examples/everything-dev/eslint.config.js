import js from "@eslint/js";
import tseslint from "typescript-eslint";
import { vibestackConfig } from "vibestack/eslint";

export default vibestackConfig({
  root: import.meta.dirname,
  uiPackage: "",
  untyped: ["*.{js,ts}", "**/*.config.{js,ts}", "emulators/**", "scripts/**"],
  plugins: { js, tseslint },
});
