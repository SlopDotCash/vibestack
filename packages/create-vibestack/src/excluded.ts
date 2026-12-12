const EXCLUDED_ENTRIES = new Set([
  ".git",
  "node_modules",
  "dist",
  "gen",
  ".cache",
  ".turbo",
  ".spec-cache",
  ".vibe",
  "generated",
  "storybook-static",
  ".DS_Store",
  ".studio",
  ".lemmascript",
  "_apalache-out",
  "__traces__",
  ".alchemy",
  ".wrangler",
  "target",
  ".venv",
  ".hypothesis",
  ".pytest_cache",
  ".mypy_cache",
  ".ty_cache",
  ".coverage",
  "coverage",
  ".ruff_cache",
  "__pycache__",
]);

export function excludedEntry(name: string): boolean {
  return EXCLUDED_ENTRIES.has(name)
    || name.startsWith(".coverage.")
    || name.endsWith(".egg-info")
    || name.endsWith(".vibe.node.d.ts")
    || /\.(?:py[co]|tsbuildinfo)$/.test(name)
    || name === ".env" || (name.startsWith(".env.") && name !== ".env.example");
}
