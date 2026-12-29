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

/** Files and directories that hold credentials, excluded from a copy like `.env` is. */
const CREDENTIAL_ENTRIES = new Set([
  ".envrc", ".netrc", ".npmrc", ".pypirc", ".aws", ".ssh", ".gnupg",
  "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519",
]);

export function excludedEntry(name: string): boolean {
  return EXCLUDED_ENTRIES.has(name)
    || CREDENTIAL_ENTRIES.has(name)
    || name.startsWith(".coverage.")
    || name.endsWith(".egg-info")
    || name.endsWith(".vibe.node.d.ts")
    || /\.(?:py[co]|tsbuildinfo)$/.test(name)
    || name === ".env" || (name.startsWith(".env.") && name !== ".env.example");
}
