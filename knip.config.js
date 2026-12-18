// Knip reads .vibe files through VibeLang's own compiler, which gives it a module's imports and exports without bodies.
// Each exception below names something Knip cannot follow:
//   ignore examples/**                      standalone projects with their own install, outside the workspace
//   ignore **/test/fixtures/**              inputs the tools' tests read as text, never imported
//   ignoreIssues server.vibe exports        AGENTS is used in its own file, in a body ignoreExportsUsedInFile cannot see
//   @informalsystems/quint                  run as an executable by units.ts
//   root @vitest/browser                    loaded by Vitest's browser mode, beside @vitest/browser-playwright
//   tailwindcss (ui, design-system, studio, apps)  resolved by @tailwindcss/vite and the lint plugin from CSS
//   entry *.schema, *.contract              imported by the tests generate.ts writes under .cache/
//   design-system eslint, eslint-plugin-better-tailwindcss, typescript-eslint  loaded by name in design.test.ts
import vibelang from "vibelang/knip"

export default {
  compilers: { vibe: vibelang, vibex: vibelang },
  "ignore": [
    "examples/**",
    "**/test/fixtures/**"
  ],
  "ignoreExportsUsedInFile": true,
  "ignoreIssues": {
    "packages/studio/src/server.vibe": ["exports"]
  },
  "workspaces": {
    ".": {
      "entry": [
        "selftest/selftests/*.ts"
      ],
      "project": [
        "selftest/**/*.{ts,vibe,vibex}"
      ],
      "ignoreBinaries": [
        "alchemy",
        "boat",
        "systemd-run",
        "xz"
      ],
      "ignoreDependencies": [
        "@informalsystems/quint",
        "@vitest/browser",
        "jscpd",
        "madge",
        "vibelang-runtime",
        "vibelang-vite"
      ]
    },
    "packages/vibestack": {
      "entry": [
        "src/alchemy.ts",
        "src/lsc-worker.ts",
        "src/conform-worker.ts",
        "src/memory-preload.ts",
        "src/design/cli.ts",
        "src/stories/cli.ts",
        "src/remote-cache.ts",
        "src/remote/box.ts",
        "src/chromium.ts",
        "src/formal.ts",
        "src/eslint.ts",
        "src/config.ts",
        "src/vite.ts",
        "src/machine.ts",
        "src/{emulate,qa}/index.ts",
        "src/testing/{index,vitest,generate,plain-properties}.ts",
        "src/stories/{meta,storybook}.ts",
        "src/design/{eslint,tokens,project}.ts",
        "src/*/test/*.test.ts",
        "src/testing/test/fixture/*/src/*.{schema,contract}.{ts,vibe}"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex}",
        "scripts/*.mjs"
      ],
      "ignoreDependencies": [
        "@antithesishq/bombadil"
      ]
    },
    "packages/studio": {
      "entry": [
        "src/main.vibe",
        "src/project.ts",
        "src/doc.ts",
        "scripts/lemmascript.mjs",
        "pack-page.ts"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex,css}",
        "test/**/*.{ts,tsx,vibe,vibex}",
        "scripts/*.mjs"
      ],
      "ignoreDependencies": [
        "tailwindcss",
        "ts-morph"
      ]
    },
    "packages/create-vibestack": {
      "entry": [
        "src/cli.ts",
        "test/*.test.ts"
      ],
      "project": [
        "src/**/*.{ts,vibe,vibex}",
        "test/**/*.{ts,vibe,vibex}",
        "scripts/*.mjs"
      ]
    },
    "template/packages/ui": {
      "entry": [
        "src/**/*.{meta,stories}.tsx"
      ],
      "project": [
        "**/*.{ts,tsx,vibe,vibex,css}"
      ],
      "ignoreDependencies": [
        "tailwindcss"
      ]
    },
    "template/packages/design-system": {
      "ignoreDependencies": [
        "eslint",
        "eslint-plugin-better-tailwindcss",
        "tailwindcss",
        "typescript-eslint"
      ]
    },
    "template/packages/cli": {
      "entry": [
        "test/**/*.test.ts"
      ],
      "project": [
        "src/**/*.{ts,vibe,vibex}",
        "test/**/*.{ts,vibe,vibex}"
      ]
    },
    "apps/*": {
      "entry": [
        "alchemy.run.ts",
        "src/docs/preview-example.tsx",
        "deploy/**/*.ts"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex,css}",
        "deploy/**/*.ts"
      ],
      "ignoreDependencies": [
        "tailwindcss"
      ]
    },
    "template/apps/*": {
      "entry": [
        "test/**/*.test.{ts,tsx,vibe}",
        "test/drivers/*.ts",
        "deploy/**/*.ts",
        "src/**/*.{schema,contract}.{ts,vibe}"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex,css}",
        "test/**/*.{ts,tsx,vibe,vibex}",
        "deploy/**/*.ts"
      ],
      "ignoreDependencies": [
        "tailwindcss"
      ]
    }
  }
}
