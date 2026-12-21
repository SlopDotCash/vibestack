import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import js from "@eslint/js"
import boundaries from "eslint-plugin-boundaries"
import tseslint from "typescript-eslint"
import { STACK_IMPORT_PATTERNS, vibestackConfig } from "./packages/vibestack/src/eslint.ts"

const VALUE_FLAGS = new Set(["-c", "--config", "--cache-location", "--cache-strategy", "--concurrency", "--max-warnings", "-f", "--format", "-o", "--output-file", "--ext", "--parser", "--parser-options", "--plugin", "--rule", "--env", "--global", "--ignore-pattern", "--resolve-plugins-relative-to", "--rulesdir", "--stats", "--flag", "--report-unused-disable-directives-severity", "--report-unused-inline-configs"])
const SCAN_EXCLUDES = ["**/node_modules/**", "**/.git/**", "**/dist/**", "**/gen/**", "**/generated/**", "**/.vibe/**", "**/.cache/**", "**/.spec-cache/**", "**/.turbo/**", "**/storybook-static/**", "**/test/fixture/**", "**/test/fixtures/**", "assets/**", "template/**", "fixtures/**"]

function cliTargets() {
  const bin = path.basename(process.argv[1] ?? "")
  if (!bin.startsWith("eslint")) return null
  const targets = []
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i]
    if (arg === "--") {
      targets.push(...process.argv.slice(i + 1))
      break
    }
    if (arg.startsWith("-")) {
      if (!arg.includes("=") && VALUE_FLAGS.has(arg)) i++
      continue
    }
    targets.push(arg)
  }
  if (targets.length === 0) return null
  const cwd = process.cwd()
  if (targets.some((target) => path.resolve(cwd, target) === import.meta.dirname)) return null
  return targets
}

function detectNeededPlugins(targets) {
  if (!targets) return { needsUi: true, needsVibe: true }
  const cwd = process.cwd()
  let needsUi = false
  let needsVibe = false
  for (const target of targets) {
    const abs = path.resolve(cwd, target)
    const stat = fs.statSync(abs, { throwIfNoEntry: false })
    if (!stat) return { needsUi: true, needsVibe: true }
    if (stat.isFile()) {
      if (abs.endsWith(".tsx") || path.basename(abs) === "cn.ts") needsUi = true
      if (abs.endsWith(".vibe") || abs.endsWith(".vibex")) needsVibe = true
      continue
    }
    if (stat.isDirectory()) {
      const matched = fs.globSync(["**/*.{tsx,vibe,vibex}", "**/cn.ts"], { cwd: abs, exclude: SCAN_EXCLUDES })
      if (matched.some((file) => file.endsWith(".tsx") || path.basename(file) === "cn.ts")) needsUi = true
      if (matched.some((file) => file.endsWith(".vibe") || file.endsWith(".vibex"))) needsVibe = true
    }
  }
  return { needsUi, needsVibe }
}

const { needsUi, needsVibe } = detectNeededPlugins(cliTargets())
const [react, reactHooks, refresh, tailwind] = needsUi
  ? await Promise.all([
    import("@eslint-react/eslint-plugin").then((m) => m.default),
    import("eslint-plugin-react-hooks").then((m) => m.default),
    import("eslint-plugin-react-refresh").then((m) => m.default),
    import("eslint-plugin-better-tailwindcss").then((m) => m.default),
  ])
  : []
const vibelang = needsVibe ? (await import("vibelang/eslint")).default : undefined

const monorepo = 'CONTRIBUTING.md, "The monorepo"'
const noReact = { patterns: [...STACK_IMPORT_PATTERNS, { regex: "^react(?:-dom)?(?:/|$)", message: `Tool and domain code does not import React: ${monorepo}.` }] }
const untyped = ["*.{js,ts}", "template/*.{js,ts}", "**/alchemy.run.ts", "**/deploy/**", "packages/*/scripts/**", "packages/vibestack/bin/**", "packages/vibestack/vitest*.config.ts", "packages/create-vibestack/vitest.config.ts", "**/.storybook/**", "template/packages/design-system/**", "packages/vibestack/src/design/test/**", "packages/vibestack/src/stories/test/**"]
const tsx = ["apps/**/*.{ts,tsx}", "template/packages/ui/**/*.{ts,tsx}", "template/apps/**/*.{ts,tsx}", "packages/studio/src/page/**/*.{ts,tsx}"]
const own = ["apps/**", "template/apps/**", "template/packages/**"]
const commented = {
  "template/apps/app/src/App.tsx": 4,
  "template/apps/app/src/greeter.vibe": 5,
  "template/apps/app/src/greeting.ts": 1,
  "template/apps/app/src/link.contract.ts": 2,
  "template/apps/app/src/link.ts": 3,
  "template/apps/app/test/app.browser.test.tsx": 5,
  "template/apps/app/test/app.test.vibe": 4,
  "template/apps/app/test/bombadil.ts": 4,
  "template/apps/app/test/drivers/app.ts": 5,
  "template/packages/ui/.storybook/preview.ts": 1,
  "template/packages/ui/src/components/Button.meta.tsx": 4,
  "template/packages/ui/src/components/Button.tsx": 1,
  "template/packages/ui/src/components/Card.meta.tsx": 1,
  "template/packages/ui/src/components/Dialog.meta.tsx": 2,
  "template/packages/ui/src/components/Progress.tsx": 1,
  "template/packages/ui/src/lib/cn.ts": 2,
  "template/packages/ui/vite.config.ts": 1,
  "template/packages/ui/vitest.config.ts": 1,
}
const loose = Object.fromEntries(["no-explicit-any", "no-unsafe-argument", "no-unsafe-assignment", "no-unsafe-call", "no-unsafe-member-access", "no-unsafe-return"].map((rule) => [`@typescript-eslint/${rule}`, "off"]))

export default vibestackConfig({
  root: import.meta.dirname,
  design: needsUi ? "template/packages/design-system" : undefined,
  uiPackage: "template/packages/ui",
  tsx,
  own,
  untyped,
  ignores: ["!packages/vibestack/src/gen/", "**/test/fixture/", "**/test/fixtures/", "packages/vibestack/assets/", "packages/create-vibestack/template/", "packages/create-vibestack/targets/", "examples/", "selftest/fixtures/"],
  commented,
  plugins: {
    js,
    tseslint,
    ...(vibelang ? { vibelang } : {}),
    ...(needsUi ? { react, reactHooks, refresh, tailwind } : {}),
  },
  extra: [
    {
      plugins: { boundaries },
      settings: {
        "boundaries/elements": [
          { type: "package", pattern: ["apps/*", "template/packages/*", "template/apps/*", "packages/create-vibestack"], capture: ["name"] },
          { type: "studio", pattern: "packages/studio" },
          { type: "tool", pattern: "packages/vibestack" },
          { type: "selftest", pattern: "selftest" },
        ],
      },
      rules: {
        "boundaries/dependencies": ["error", {
          default: "disallow",
          policies: [
            { from: { file: { path: "packages/create-vibestack/scripts/build.mjs" } }, allow: { to: { file: { path: "packages/vibestack/scripts/compile.mjs" } } } },
            { from: { element: { type: "package" } }, allow: { to: { element: { type: "package", captured: { name: "{{ from.element.captured.name }}" } } } } },
            { from: { element: { types: ["tool", "studio", "selftest"] } }, allow: { to: { element: { types: ["tool", "studio", "selftest"] } } } },
          ],
        }],
        "boundaries/no-unknown-dependencies": "error",
      },
    },
    { files: ["selftest/**"], rules: { "max-lines-per-function": "off" } },
    {
      files: ["packages/vibestack/**", "packages/studio/**", "packages/create-vibestack/**", "selftest/**"],
      ignores: ["**/*.tsx"],
      rules: {
        ...loose,
        "@typescript-eslint/no-unnecessary-type-assertion": "off",
        "@typescript-eslint/no-redundant-type-constituents": "off",
        "@typescript-eslint/no-unsafe-enum-comparison": "off",
        "@typescript-eslint/prefer-promise-reject-errors": "off",
        "@typescript-eslint/unbound-method": "off",
        "@typescript-eslint/no-base-to-string": "off",
      },
    },
    {
      files: ["packages/vibestack/**", "packages/studio/src/**", "packages/create-vibestack/**"],
      ignores: ["packages/studio/src/page/**"],
      rules: { "no-restricted-imports": ["error", noReact] },
    },
    ...(refresh
      ? (Array.isArray(refresh.configs.vite) ? refresh.configs.vite : [refresh.configs.vite]).map((entry) => ({
        ...entry,
        files: ["packages/studio/src/page/**/*.tsx"],
        ignores: ["**/test/**"],
      }))
      : []),
  ],
})
