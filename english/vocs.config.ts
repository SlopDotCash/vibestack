import { defineConfig } from 'vocs/config'

export default defineConfig({
  title: "VibeStack Docs",
  description: "Auto-generated plain-English architecture, UI previews, and test-linked specifications.",
  accentColor: 'light-dark(#4f46e5, #818cf8)',
  colorScheme: 'light dark',
  renderStrategy: 'full-static',
  checkDeadlinks: false,
  codeHighlight: {
    langs: ['bash', 'json', 'jsx', 'markdown', 'md', 'mdx', 'sh', 'ts', 'tsx'],
  },
  sidebar: [
  {
    "text": "Start Here",
    "collapsed": false,
    "items": [
      {
        "text": "Overview",
        "link": "/"
      },
      {
        "text": "System Architecture",
        "link": "/guides/architecture"
      },
      {
        "text": "Key End-to-End Flows",
        "link": "/guides/flows"
      }
    ]
  },
  {
    "text": "Subsystem Guides",
    "collapsed": false,
    "items": [
      {
        "text": "packages/vibestack",
        "link": "/guides/subsystems/packages-vibestack"
      },
      {
        "text": "packages/studio",
        "link": "/guides/subsystems/packages-studio"
      },
      {
        "text": "apps/site",
        "link": "/guides/subsystems/apps-site"
      },
      {
        "text": "template",
        "link": "/guides/subsystems/template"
      },
      {
        "text": "examples/fullstack",
        "link": "/guides/subsystems/examples-fullstack"
      },
      {
        "text": "packages/create-vibestack",
        "link": "/guides/subsystems/packages-create-vibestack"
      },
      {
        "text": "examples/everything-dev",
        "link": "/guides/subsystems/examples-everything-dev"
      },
      {
        "text": "selftest",
        "link": "/guides/subsystems/selftest"
      },
      {
        "text": "examples/assistant",
        "link": "/guides/subsystems/examples-assistant"
      },
      {
        "text": "examples/order",
        "link": "/guides/subsystems/examples-order"
      }
    ]
  },
  {
    "text": "Apps",
    "collapsed": true,
    "items": [
      {
        "text": "site",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/apps-site"
          },
          {
            "text": "App.tsx",
            "link": "/apps/site/src/App"
          },
          {
            "text": "DocsPage.tsx",
            "link": "/apps/site/src/docs/DocsPage"
          },
          {
            "text": "ExplainerVideo.tsx",
            "link": "/apps/site/src/ExplainerVideo"
          },
          {
            "text": "figures.tsx",
            "link": "/apps/site/src/docs/figures"
          },
          {
            "text": "links.ts",
            "link": "/apps/site/src/links"
          },
          {
            "text": "markdown.ts",
            "link": "/apps/site/src/docs/markdown"
          },
          {
            "text": "Markdown.tsx",
            "link": "/apps/site/src/docs/Markdown"
          },
          {
            "text": "pages.ts",
            "link": "/apps/site/src/docs/pages"
          },
          {
            "text": "plugin.ts",
            "link": "/apps/site/src/docs/plugin"
          },
          {
            "text": "prerender.tsx",
            "link": "/apps/site/src/docs/prerender"
          },
          {
            "text": "probes.ts",
            "link": "/apps/site/deploy/probes"
          },
          {
            "text": "Site.tsx",
            "link": "/apps/site/src/Site"
          },
          {
            "text": "SiteHeader.tsx",
            "link": "/apps/site/src/SiteHeader"
          },
          {
            "text": "StackFooter.tsx",
            "link": "/apps/site/src/StackFooter"
          },
          {
            "text": "StateCanvas.tsx",
            "link": "/apps/site/src/StateCanvas"
          },
          {
            "text": "StatesFigure.tsx",
            "link": "/apps/site/src/docs/StatesFigure"
          },
          {
            "text": "Steps.tsx",
            "link": "/apps/site/src/docs/Steps"
          },
          {
            "text": "studioData.ts",
            "link": "/apps/site/src/studioData"
          },
          {
            "text": "StudioWindow.tsx",
            "link": "/apps/site/src/StudioWindow"
          },
          {
            "text": "theme.js",
            "link": "/apps/site/public/theme"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "alchemy.run.ts",
                "link": "/apps/site/alchemy.run"
              },
              {
                "text": "main.tsx",
                "link": "/apps/site/src/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/apps/site/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/apps/site/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/apps/site/vitest.config"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "text": "Examples",
    "collapsed": true,
    "items": [
      {
        "text": "assistant",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/examples-assistant"
          },
          {
            "text": "actors.auth.vibe",
            "link": "/examples/assistant/src/actors.auth"
          },
          {
            "text": "agent.vibe",
            "link": "/examples/assistant/src/agent"
          },
          {
            "text": "assistant.ts",
            "link": "/examples/assistant/test/drivers/assistant"
          },
          {
            "text": "demo.vibe",
            "link": "/examples/assistant/src/demo"
          },
          {
            "text": "durable.vibe",
            "link": "/examples/assistant/src/durable"
          },
          {
            "text": "emulator.ts",
            "link": "/examples/assistant/test/emulator"
          },
          {
            "text": "lib.ts",
            "link": "/examples/assistant/deploy/lib"
          },
          {
            "text": "scripted.vibe",
            "link": "/examples/assistant/src/scripted"
          },
          {
            "text": "worker.ts",
            "link": "/examples/assistant/deploy/worker"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "alchemy.run.ts",
                "link": "/examples/assistant/alchemy.run"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/assistant/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/assistant/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "dashboard",
        "collapsed": true,
        "items": [
          {
            "text": "emulator.ts",
            "link": "/examples/dashboard/test/emulator"
          },
          {
            "text": "lib.ts",
            "link": "/examples/dashboard/deploy/lib"
          },
          {
            "text": "notify.vibe",
            "link": "/examples/dashboard/src/notify"
          },
          {
            "text": "sign-in.auth.vibe",
            "link": "/examples/dashboard/src/sign-in.auth"
          },
          {
            "text": "worker.ts",
            "link": "/examples/dashboard/deploy/worker"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "alchemy.run.ts",
                "link": "/examples/dashboard/alchemy.run"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/dashboard/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/dashboard/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "everything-dev",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/examples-everything-dev"
          },
          {
            "text": "App.tsx",
            "link": "/examples/everything-dev/apps/app/ui/src/App"
          },
          {
            "text": "audit.egress.ts",
            "link": "/examples/everything-dev/apps/app/api/src/audit.egress"
          },
          {
            "text": "auth.ts",
            "link": "/examples/everything-dev/apps/app/api/src/auth"
          },
          {
            "text": "bombadil.ts",
            "link": "/examples/everything-dev/test/bombadil"
          },
          {
            "text": "bos.app.ts",
            "link": "/examples/everything-dev/apps/app/bos.app"
          },
          {
            "text": "contract.ts",
            "link": "/examples/everything-dev/apps/app/api/src/contract"
          },
          {
            "text": "counter.ts",
            "link": "/examples/everything-dev/apps/app/api/test/drivers/counter"
          },
          {
            "text": "pack-plugin.mjs",
            "link": "/examples/everything-dev/scripts/pack-plugin"
          },
          {
            "text": "server.ts",
            "link": "/examples/everything-dev/apps/app/api/src/server"
          },
          {
            "text": "service.ts",
            "link": "/examples/everything-dev/apps/app/api/src/service"
          },
          {
            "text": "storage.ts",
            "link": "/examples/everything-dev/apps/app/api/src/storage"
          },
          {
            "text": "webhook-emulator.mjs",
            "link": "/examples/everything-dev/emulators/webhook-emulator"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "eslint.config.js",
                "link": "/examples/everything-dev/eslint.config"
              },
              {
                "text": "main.tsx",
                "link": "/examples/everything-dev/apps/app/ui/src/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/examples/everything-dev/apps/app/ui/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/everything-dev/apps/app/api/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "fullstack",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/examples-fullstack"
          },
          {
            "text": "AddTodo.tsx",
            "link": "/examples/fullstack/src/web/components/AddTodo"
          },
          {
            "text": "assets.ts",
            "link": "/examples/fullstack/scripts/assets"
          },
          {
            "text": "bombadil.ts",
            "link": "/examples/fullstack/test/bombadil"
          },
          {
            "text": "Button.meta.tsx",
            "link": "/examples/fullstack/src/web/components/Button.meta"
          },
          {
            "text": "Button.tsx",
            "link": "/examples/fullstack/src/web/components/Button"
          },
          {
            "text": "Checkbox.meta.tsx",
            "link": "/examples/fullstack/src/web/components/Checkbox.meta"
          },
          {
            "text": "Checkbox.tsx",
            "link": "/examples/fullstack/src/web/components/Checkbox"
          },
          {
            "text": "client.ts",
            "link": "/examples/fullstack/test/drivers/client"
          },
          {
            "text": "clients.ts",
            "link": "/examples/fullstack/src/web/components/clients"
          },
          {
            "text": "cn.ts",
            "link": "/examples/fullstack/src/web/lib/cn"
          },
          {
            "text": "Input.meta.tsx",
            "link": "/examples/fullstack/src/web/components/Input.meta"
          },
          {
            "text": "Input.tsx",
            "link": "/examples/fullstack/src/web/components/Input"
          },
          {
            "text": "lib.ts",
            "link": "/examples/fullstack/deploy/lib"
          },
          {
            "text": "main.vibe",
            "link": "/examples/fullstack/src/main"
          },
          {
            "text": "preview.ts",
            "link": "/examples/fullstack/.storybook/preview"
          },
          {
            "text": "protocol.vibe",
            "link": "/examples/fullstack/src/protocol"
          },
          {
            "text": "served.vibe",
            "link": "/examples/fullstack/test/served"
          },
          {
            "text": "server.ts",
            "link": "/examples/fullstack/test/drivers/server"
          },
          {
            "text": "server.vibe",
            "link": "/examples/fullstack/src/server"
          },
          {
            "text": "setup.ts",
            "link": "/examples/fullstack/deploy/setup"
          },
          {
            "text": "sync.vibe",
            "link": "/examples/fullstack/src/web/sync"
          },
          {
            "text": "SyncStatus.meta.tsx",
            "link": "/examples/fullstack/src/web/components/SyncStatus.meta"
          },
          {
            "text": "SyncStatus.tsx",
            "link": "/examples/fullstack/src/web/components/SyncStatus"
          },
          {
            "text": "TodoList.meta.tsx",
            "link": "/examples/fullstack/src/web/components/TodoList.meta"
          },
          {
            "text": "TodoList.tsx",
            "link": "/examples/fullstack/src/web/components/TodoList"
          },
          {
            "text": "TodoPage.meta.tsx",
            "link": "/examples/fullstack/src/web/components/TodoPage.meta"
          },
          {
            "text": "TodoPage.tsx",
            "link": "/examples/fullstack/src/web/components/TodoPage"
          },
          {
            "text": "TodoRow.meta.tsx",
            "link": "/examples/fullstack/src/web/components/TodoRow.meta"
          },
          {
            "text": "TodoRow.tsx",
            "link": "/examples/fullstack/src/web/components/TodoRow"
          },
          {
            "text": "worker.ts",
            "link": "/examples/fullstack/deploy/worker"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "alchemy.run.ts",
                "link": "/examples/fullstack/alchemy.run"
              },
              {
                "text": "eslint.config.js",
                "link": "/examples/fullstack/eslint.config"
              },
              {
                "text": "main.ts",
                "link": "/examples/fullstack/.storybook/main"
              },
              {
                "text": "main.tsx",
                "link": "/examples/fullstack/src/web/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/examples/fullstack/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/fullstack/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/fullstack/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "order",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/examples-order"
          },
          {
            "text": "app.vibe",
            "link": "/examples/order/src/app"
          },
          {
            "text": "demo.vibe",
            "link": "/examples/order/src/demo"
          },
          {
            "text": "endpoint.vibe",
            "link": "/examples/order/src/kinds/endpoint"
          },
          {
            "text": "index.ts",
            "link": "/examples/order/test/drivers/index"
          },
          {
            "text": "ledger.ts",
            "link": "/examples/order/src/ledger"
          },
          {
            "text": "lib.ts",
            "link": "/examples/order/deploy/lib"
          },
          {
            "text": "routes.vibe",
            "link": "/examples/order/src/routes"
          },
          {
            "text": "sign-in.auth.vibe",
            "link": "/examples/order/src/sign-in.auth"
          },
          {
            "text": "worker.ts",
            "link": "/examples/order/deploy/worker"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "alchemy.run.ts",
                "link": "/examples/order/alchemy.run"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/order/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/examples/order/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "python-llm",
        "collapsed": true,
        "items": [
          {
            "text": "app.js",
            "link": "/examples/python-llm/src/mini_llm/web/app"
          },
          {
            "text": "bombadil.ts",
            "link": "/examples/python-llm/tests/bombadil"
          }
        ]
      },
      {
        "text": "rust-game",
        "collapsed": true,
        "items": [
          {
            "text": "bombadil.ts",
            "link": "/examples/rust-game/test/bombadil"
          }
        ]
      }
    ]
  },
  {
    "text": "Packages",
    "collapsed": true,
    "items": [
      {
        "text": "create-vibestack",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/packages-create-vibestack"
          },
          {
            "text": "alchemy.ts",
            "link": "/packages/create-vibestack/src/modules/alchemy"
          },
          {
            "text": "bos-init-stub.mjs",
            "link": "/packages/create-vibestack/test/fixtures/bos-init-stub"
          },
          {
            "text": "bos-init.ts",
            "link": "/packages/create-vibestack/src/everything-dev/bos-init"
          },
          {
            "text": "build.mjs",
            "link": "/packages/create-vibestack/scripts/build"
          },
          {
            "text": "capacitor.ts",
            "link": "/packages/create-vibestack/src/modules/capacitor"
          },
          {
            "text": "cli.ts",
            "link": "/packages/create-vibestack/src/cli"
          },
          {
            "text": "compose.ts",
            "link": "/packages/create-vibestack/src/compose"
          },
          {
            "text": "design-system.ts",
            "link": "/packages/create-vibestack/src/modules/design-system"
          },
          {
            "text": "everything-dev-fixture.mjs",
            "link": "/packages/create-vibestack/scripts/everything-dev-fixture"
          },
          {
            "text": "everything-dev-fixture.ts",
            "link": "/packages/create-vibestack/test/everything-dev-fixture"
          },
          {
            "text": "everything-dev.ts",
            "link": "/packages/create-vibestack/src/skeletons/everything-dev"
          },
          {
            "text": "evm.ts",
            "link": "/packages/create-vibestack/src/skeletons/evm"
          },
          {
            "text": "excluded.ts",
            "link": "/packages/create-vibestack/src/excluded"
          },
          {
            "text": "external.ts",
            "link": "/packages/create-vibestack/src/external"
          },
          {
            "text": "hybrid.ts",
            "link": "/packages/create-vibestack/src/skeletons/hybrid"
          },
          {
            "text": "native-uniffi.ts",
            "link": "/packages/create-vibestack/src/skeletons/native-uniffi"
          },
          {
            "text": "plan.ts",
            "link": "/packages/create-vibestack/src/plan"
          },
          {
            "text": "process.ts",
            "link": "/packages/create-vibestack/src/process"
          },
          {
            "text": "python.ts",
            "link": "/packages/create-vibestack/src/skeletons/python"
          },
          {
            "text": "rust.ts",
            "link": "/packages/create-vibestack/src/skeletons/rust"
          },
          {
            "text": "shared.ts",
            "link": "/packages/create-vibestack/src/skeletons/shared"
          },
          {
            "text": "solana.ts",
            "link": "/packages/create-vibestack/src/skeletons/solana"
          },
          {
            "text": "tauri.ts",
            "link": "/packages/create-vibestack/src/skeletons/tauri"
          },
          {
            "text": "ts.ts",
            "link": "/packages/create-vibestack/src/skeletons/ts"
          },
          {
            "text": "web3-addons.ts",
            "link": "/packages/create-vibestack/src/modules/web3-addons"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "vitest.config.ts",
                "link": "/packages/create-vibestack/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "studio",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/packages-studio"
          },
          {
            "text": "App.tsx",
            "link": "/packages/studio/src/page/App"
          },
          {
            "text": "build.mjs",
            "link": "/packages/studio/scripts/build"
          },
          {
            "text": "Build.tsx",
            "link": "/packages/studio/src/page/Build"
          },
          {
            "text": "Components.tsx",
            "link": "/packages/studio/src/page/Components"
          },
          {
            "text": "componentsModel.ts",
            "link": "/packages/studio/src/page/componentsModel"
          },
          {
            "text": "device.ts",
            "link": "/packages/studio/src/device"
          },
          {
            "text": "doc.ts",
            "link": "/packages/studio/src/doc"
          },
          {
            "text": "graph.ts",
            "link": "/packages/studio/src/graph"
          },
          {
            "text": "main.vibe",
            "link": "/packages/studio/src/main"
          },
          {
            "text": "markdown.ts",
            "link": "/packages/studio/src/markdown"
          },
          {
            "text": "pack-page.ts",
            "link": "/packages/studio/pack-page"
          },
          {
            "text": "preview.ts",
            "link": "/packages/studio/src/preview"
          },
          {
            "text": "project.ts",
            "link": "/packages/studio/src/project"
          },
          {
            "text": "projectView.ts",
            "link": "/packages/studio/src/page/projectView"
          },
          {
            "text": "prototype-types.ts",
            "link": "/packages/studio/src/prototype-types"
          },
          {
            "text": "prototypes.ts",
            "link": "/packages/studio/src/prototypes"
          },
          {
            "text": "Prototypes.tsx",
            "link": "/packages/studio/src/page/Prototypes"
          },
          {
            "text": "Rail.tsx",
            "link": "/packages/studio/src/page/Rail"
          },
          {
            "text": "served.vibe",
            "link": "/packages/studio/test/served"
          },
          {
            "text": "server.vibe",
            "link": "/packages/studio/src/server"
          },
          {
            "text": "Spec.tsx",
            "link": "/packages/studio/src/page/Spec"
          },
          {
            "text": "SplitView.tsx",
            "link": "/packages/studio/src/page/SplitView"
          },
          {
            "text": "StateGraph.tsx",
            "link": "/packages/studio/src/page/StateGraph"
          },
          {
            "text": "studio.ts",
            "link": "/packages/studio/src/page/studio"
          },
          {
            "text": "text.tsx",
            "link": "/packages/studio/src/page/text"
          },
          {
            "text": "TopBar.tsx",
            "link": "/packages/studio/src/page/TopBar"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "main.tsx",
                "link": "/packages/studio/src/page/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/packages/studio/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/packages/studio/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "vibestack",
        "collapsed": true,
        "items": [
          {
            "text": "Overview",
            "link": "/guides/subsystems/packages-vibestack"
          },
          {
            "text": "_helpers.ts",
            "link": "/packages/vibestack/src/targets/test/_helpers"
          },
          {
            "text": "_wire.ts",
            "link": "/packages/vibestack/src/targets/test/_wire"
          },
          {
            "text": "abs.contract.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/broken/src/abs.contract"
          },
          {
            "text": "action.ts",
            "link": "/packages/vibestack/src/action"
          },
          {
            "text": "adopt.ts",
            "link": "/packages/vibestack/src/remote/adopt"
          },
          {
            "text": "agent.ts",
            "link": "/packages/vibestack/src/remote/agent"
          },
          {
            "text": "alchemy.ts",
            "link": "/packages/vibestack/src/alchemy"
          },
          {
            "text": "analyze.ts",
            "link": "/packages/vibestack/src/stories/analyze"
          },
          {
            "text": "bad.tsx",
            "link": "/packages/vibestack/src/design/test/fixtures/bad"
          },
          {
            "text": "boat.ts",
            "link": "/packages/vibestack/src/remote/boat"
          },
          {
            "text": "box.ts",
            "link": "/packages/vibestack/src/remote/box"
          },
          {
            "text": "build.mjs",
            "link": "/packages/vibestack/scripts/build"
          },
          {
            "text": "cache.ts",
            "link": "/packages/vibestack/src/cache"
          },
          {
            "text": "cache.ts",
            "link": "/packages/vibestack/src/qa/cache"
          },
          {
            "text": "Card.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/metadata/src/Card"
          },
          {
            "text": "check.ts",
            "link": "/packages/vibestack/src/testing/check"
          },
          {
            "text": "Chip.stories.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Chip.stories"
          },
          {
            "text": "Chip.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Chip"
          },
          {
            "text": "chromium.ts",
            "link": "/packages/vibestack/src/chromium"
          },
          {
            "text": "cli.ts",
            "link": "/packages/vibestack/src/design/cli"
          },
          {
            "text": "cli.ts",
            "link": "/packages/vibestack/src/emulate/cli"
          },
          {
            "text": "cli.ts",
            "link": "/packages/vibestack/src/qa/cli"
          },
          {
            "text": "cli.ts",
            "link": "/packages/vibestack/src/remote/cli"
          },
          {
            "text": "cli.ts",
            "link": "/packages/vibestack/src/stories/cli"
          },
          {
            "text": "client.ts",
            "link": "/packages/vibestack/src/remote/client"
          },
          {
            "text": "commands.ts",
            "link": "/packages/vibestack/src/commands"
          },
          {
            "text": "compare.ts",
            "link": "/packages/vibestack/src/compare"
          },
          {
            "text": "config.ts",
            "link": "/packages/vibestack/src/config"
          },
          {
            "text": "conform-worker.ts",
            "link": "/packages/vibestack/src/conform-worker"
          },
          {
            "text": "conform.ts",
            "link": "/packages/vibestack/src/conform"
          },
          {
            "text": "conformance.ts",
            "link": "/packages/vibestack/src/conformance"
          },
          {
            "text": "conformance.ts",
            "link": "/packages/vibestack/src/testing/conformance"
          },
          {
            "text": "depot.ts",
            "link": "/packages/vibestack/src/remote/depot"
          },
          {
            "text": "device-native.ts",
            "link": "/packages/vibestack/src/device-native"
          },
          {
            "text": "device-web.ts",
            "link": "/packages/vibestack/src/device-web"
          },
          {
            "text": "device.ts",
            "link": "/packages/vibestack/src/device"
          },
          {
            "text": "doctor.ts",
            "link": "/packages/vibestack/src/doctor"
          },
          {
            "text": "emit.ts",
            "link": "/packages/vibestack/src/stories/emit"
          },
          {
            "text": "eslint.ts",
            "link": "/packages/vibestack/src/design/eslint"
          },
          {
            "text": "eslint.ts",
            "link": "/packages/vibestack/src/eslint"
          },
          {
            "text": "evidence.ts",
            "link": "/packages/vibestack/src/qa/evidence"
          },
          {
            "text": "explore.ts",
            "link": "/packages/vibestack/src/explore"
          },
          {
            "text": "files.ts",
            "link": "/packages/vibestack/src/remote/test/files"
          },
          {
            "text": "fixtures.ts",
            "link": "/packages/vibestack/src/emulate/fixtures"
          },
          {
            "text": "formal.ts",
            "link": "/packages/vibestack/src/formal"
          },
          {
            "text": "gen-fast.ts",
            "link": "/packages/vibestack/src/gen-fast"
          },
          {
            "text": "gen.ts",
            "link": "/packages/vibestack/src/gen"
          },
          {
            "text": "generate.ts",
            "link": "/packages/vibestack/src/design/generate"
          },
          {
            "text": "generate.ts",
            "link": "/packages/vibestack/src/testing/generate"
          },
          {
            "text": "good.tsx",
            "link": "/packages/vibestack/src/design/test/fixtures/good"
          },
          {
            "text": "guard.ts",
            "link": "/packages/vibestack/src/guard"
          },
          {
            "text": "helpers.ts",
            "link": "/packages/vibestack/src/remote/test/helpers"
          },
          {
            "text": "image.ts",
            "link": "/packages/vibestack/src/remote/image"
          },
          {
            "text": "index.ts",
            "link": "/packages/vibestack/src/targets/index"
          },
          {
            "text": "installed.ts",
            "link": "/packages/vibestack/src/installed"
          },
          {
            "text": "job.ts",
            "link": "/packages/vibestack/src/remote/job"
          },
          {
            "text": "junit.ts",
            "link": "/packages/vibestack/src/testing/junit"
          },
          {
            "text": "kinds.ts",
            "link": "/packages/vibestack/src/kinds"
          },
          {
            "text": "Kinds.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Kinds"
          },
          {
            "text": "kotlin.ts",
            "link": "/packages/vibestack/src/targets/kotlin"
          },
          {
            "text": "lamps.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/good/src/lamps"
          },
          {
            "text": "lint-polyglot.ts",
            "link": "/packages/vibestack/src/lint-polyglot"
          },
          {
            "text": "lock.ts",
            "link": "/packages/vibestack/src/remote/lock"
          },
          {
            "text": "lsc-worker.ts",
            "link": "/packages/vibestack/src/lsc-worker"
          },
          {
            "text": "machine.ts",
            "link": "/packages/vibestack/src/machine"
          },
          {
            "text": "machine.ts",
            "link": "/packages/vibestack/src/remote/machine"
          },
          {
            "text": "Many.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Many"
          },
          {
            "text": "markup.ts",
            "link": "/packages/vibestack/src/qa/markup"
          },
          {
            "text": "math.contract.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/good/src/math.contract"
          },
          {
            "text": "mbt.ts",
            "link": "/packages/vibestack/src/testing/mbt"
          },
          {
            "text": "memory-preload.ts",
            "link": "/packages/vibestack/src/memory-preload"
          },
          {
            "text": "memory.ts",
            "link": "/packages/vibestack/src/memory"
          },
          {
            "text": "meta.ts",
            "link": "/packages/vibestack/src/stories/meta"
          },
          {
            "text": "Meter.meta.ts",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Meter.meta"
          },
          {
            "text": "Meter.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Meter"
          },
          {
            "text": "mutate.ts",
            "link": "/packages/vibestack/src/mutate"
          },
          {
            "text": "package.ts",
            "link": "/packages/vibestack/src/package"
          },
          {
            "text": "packs.ts",
            "link": "/packages/vibestack/src/remote/packs"
          },
          {
            "text": "parse.ts",
            "link": "/packages/vibestack/src/parse"
          },
          {
            "text": "path-entries.ts",
            "link": "/packages/vibestack/src/path-entries"
          },
          {
            "text": "pipeline.ts",
            "link": "/packages/vibestack/src/pipeline"
          },
          {
            "text": "plain-properties.ts",
            "link": "/packages/vibestack/src/testing/plain-properties"
          },
          {
            "text": "point.schema.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/good/src/point.schema"
          },
          {
            "text": "point.vibe",
            "link": "/packages/vibestack/src/testing/test/fixture/good/src/point"
          },
          {
            "text": "prepare.ts",
            "link": "/packages/vibestack/src/remote/prepare"
          },
          {
            "text": "presets.ts",
            "link": "/packages/vibestack/src/remote/presets"
          },
          {
            "text": "profile.ts",
            "link": "/packages/vibestack/src/testing/profile"
          },
          {
            "text": "project.ts",
            "link": "/packages/vibestack/src/design/project"
          },
          {
            "text": "project.ts",
            "link": "/packages/vibestack/src/remote/project"
          },
          {
            "text": "properties.ts",
            "link": "/packages/vibestack/src/testing/properties"
          },
          {
            "text": "prototype-notes.ts",
            "link": "/packages/vibestack/src/prototype-notes"
          },
          {
            "text": "prove.ts",
            "link": "/packages/vibestack/src/prove"
          },
          {
            "text": "provider.ts",
            "link": "/packages/vibestack/src/remote/provider"
          },
          {
            "text": "python-contracts.ts",
            "link": "/packages/vibestack/src/python-contracts"
          },
          {
            "text": "python-evidence.ts",
            "link": "/packages/vibestack/src/testing/python-evidence"
          },
          {
            "text": "python.ts",
            "link": "/packages/vibestack/src/targets/python"
          },
          {
            "text": "Receipt.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Receipt"
          },
          {
            "text": "redact.ts",
            "link": "/packages/vibestack/src/redact"
          },
          {
            "text": "registry.ts",
            "link": "/packages/vibestack/src/emulate/registry"
          },
          {
            "text": "remote-cache.ts",
            "link": "/packages/vibestack/src/remote-cache"
          },
          {
            "text": "response.ts",
            "link": "/packages/vibestack/src/emulate/response"
          },
          {
            "text": "review.ts",
            "link": "/packages/vibestack/src/review"
          },
          {
            "text": "run.ts",
            "link": "/packages/vibestack/src/run"
          },
          {
            "text": "runners.ts",
            "link": "/packages/vibestack/src/qa/runners"
          },
          {
            "text": "runtime.ts",
            "link": "/packages/vibestack/src/emulate/runtime"
          },
          {
            "text": "rust-evidence.ts",
            "link": "/packages/vibestack/src/testing/rust-evidence"
          },
          {
            "text": "rust-inputs.ts",
            "link": "/packages/vibestack/src/targets/rust-inputs"
          },
          {
            "text": "rust-lex.ts",
            "link": "/packages/vibestack/src/testing/rust-lex"
          },
          {
            "text": "rust.ts",
            "link": "/packages/vibestack/src/targets/rust"
          },
          {
            "text": "scales.tsx",
            "link": "/packages/vibestack/src/design/test/fixtures/scales"
          },
          {
            "text": "scan.ts",
            "link": "/packages/vibestack/src/scan"
          },
          {
            "text": "server.ts",
            "link": "/packages/vibestack/src/emulate/server"
          },
          {
            "text": "shades.ts",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/shades"
          },
          {
            "text": "shared.ts",
            "link": "/packages/vibestack/src/targets/shared"
          },
          {
            "text": "simulate.ts",
            "link": "/packages/vibestack/src/simulate"
          },
          {
            "text": "simulator.ts",
            "link": "/packages/vibestack/src/simulator"
          },
          {
            "text": "skill-links.ts",
            "link": "/packages/vibestack/src/skill-links"
          },
          {
            "text": "solana-idl.ts",
            "link": "/packages/vibestack/src/targets/solana-idl"
          },
          {
            "text": "solana.ts",
            "link": "/packages/vibestack/src/targets/solana"
          },
          {
            "text": "solidity.ts",
            "link": "/packages/vibestack/src/targets/solidity"
          },
          {
            "text": "spec.js",
            "link": "/packages/vibestack/bin/spec"
          },
          {
            "text": "spec.ts",
            "link": "/packages/vibestack/src/spec"
          },
          {
            "text": "ssh.ts",
            "link": "/packages/vibestack/src/remote/ssh"
          },
          {
            "text": "stamps.ts",
            "link": "/packages/vibestack/src/targets/stamps"
          },
          {
            "text": "stories.ts",
            "link": "/packages/vibestack/src/qa/stories"
          },
          {
            "text": "storybook.ts",
            "link": "/packages/vibestack/src/stories/storybook"
          },
          {
            "text": "swift.ts",
            "link": "/packages/vibestack/src/targets/swift"
          },
          {
            "text": "Table.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Table"
          },
          {
            "text": "Tag.tsx",
            "link": "/packages/vibestack/src/stories/test/fixtures/src/Tag"
          },
          {
            "text": "tasks.ts",
            "link": "/packages/vibestack/src/tasks"
          },
          {
            "text": "throws.schema.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/broken/src/throws.schema"
          },
          {
            "text": "tokens.ts",
            "link": "/packages/vibestack/src/design/tokens"
          },
          {
            "text": "toolchain.ts",
            "link": "/packages/vibestack/src/toolchain"
          },
          {
            "text": "trace-values.ts",
            "link": "/packages/vibestack/src/trace-values"
          },
          {
            "text": "tree.ts",
            "link": "/packages/vibestack/src/remote/tree"
          },
          {
            "text": "ts.ts",
            "link": "/packages/vibestack/src/targets/ts"
          },
          {
            "text": "twins.ts",
            "link": "/packages/vibestack/src/emulate/twins"
          },
          {
            "text": "types.ts",
            "link": "/packages/vibestack/src/targets/types"
          },
          {
            "text": "typescript-evidence.ts",
            "link": "/packages/vibestack/src/testing/typescript-evidence"
          },
          {
            "text": "units.ts",
            "link": "/packages/vibestack/src/units"
          },
          {
            "text": "upgrade.ts",
            "link": "/packages/vibestack/src/upgrade"
          },
          {
            "text": "user.schema.ts",
            "link": "/packages/vibestack/src/testing/test/fixture/good/src/user.schema"
          },
          {
            "text": "util.ts",
            "link": "/packages/vibestack/src/util"
          },
          {
            "text": "variants.ts",
            "link": "/packages/vibestack/src/stories/variants"
          },
          {
            "text": "verify.ts",
            "link": "/packages/vibestack/src/emulate/verify"
          },
          {
            "text": "version-check.ts",
            "link": "/packages/vibestack/src/version-check"
          },
          {
            "text": "vite.ts",
            "link": "/packages/vibestack/src/vite"
          },
          {
            "text": "vitest.ts",
            "link": "/packages/vibestack/src/testing/vitest"
          },
          {
            "text": "warm.ts",
            "link": "/packages/vibestack/src/remote/warm"
          },
          {
            "text": "website.ts",
            "link": "/packages/vibestack/src/emulate/website"
          },
          {
            "text": "wire.ts",
            "link": "/packages/vibestack/src/remote/wire"
          },
          {
            "text": "witness-source.ts",
            "link": "/packages/vibestack/src/witness-source"
          },
          {
            "text": "worktrees.ts",
            "link": "/packages/vibestack/src/worktrees"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "index.ts",
                "link": "/packages/vibestack/src/emulate/index"
              },
              {
                "text": "index.ts",
                "link": "/packages/vibestack/src/qa/index"
              },
              {
                "text": "index.ts",
                "link": "/packages/vibestack/src/testing/index"
              },
              {
                "text": "vitest.config.ts",
                "link": "/packages/vibestack/src/testing/test/fixture/good/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/packages/vibestack/vitest.config"
              },
              {
                "text": "vitest.targets.config.ts",
                "link": "/packages/vibestack/vitest.targets.config"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "text": "Selftest",
    "collapsed": true,
    "items": [
      {
        "text": "Overview",
        "link": "/guides/subsystems/selftest"
      },
      {
        "text": "selftest.ts",
        "link": "/selftest/selftest"
      },
      {
        "text": "fixtures",
        "collapsed": true,
        "items": [
          {
            "text": "nested-memory.mjs",
            "link": "/selftest/fixtures/nested-memory"
          }
        ]
      },
      {
        "text": "selftests",
        "collapsed": true,
        "items": [
          {
            "text": "docs.ts",
            "link": "/selftest/selftests/docs"
          },
          {
            "text": "emulate-qa.ts",
            "link": "/selftest/selftests/emulate-qa"
          },
          {
            "text": "examples.ts",
            "link": "/selftest/selftests/examples"
          },
          {
            "text": "install.ts",
            "link": "/selftest/selftests/install"
          },
          {
            "text": "prototype-journey.ts",
            "link": "/selftest/selftests/prototype-journey"
          },
          {
            "text": "python-journey.ts",
            "link": "/selftest/selftests/python-journey"
          },
          {
            "text": "rust-journey.ts",
            "link": "/selftest/selftests/rust-journey"
          },
          {
            "text": "tools.ts",
            "link": "/selftest/selftests/tools"
          }
        ]
      }
    ]
  },
  {
    "text": "Template",
    "collapsed": true,
    "items": [
      {
        "text": "Overview",
        "link": "/guides/subsystems/template"
      },
      {
        "text": "alchemy.run.ts",
        "link": "/template/alchemy.run"
      },
      {
        "text": "eslint.config.js",
        "link": "/template/eslint.config"
      },
      {
        "text": "stylelint.config.js",
        "link": "/template/stylelint.config"
      },
      {
        "text": "vitest.config.ts",
        "link": "/template/vitest.config"
      },
      {
        "text": "apps",
        "collapsed": true,
        "items": [
          {
            "text": "app.ts",
            "link": "/template/apps/app/test/drivers/app"
          },
          {
            "text": "App.tsx",
            "link": "/template/apps/app/src/App"
          },
          {
            "text": "bombadil.ts",
            "link": "/template/apps/app/test/bombadil"
          },
          {
            "text": "echo.vibe",
            "link": "/template/apps/app/src/echo"
          },
          {
            "text": "greeter.vibe",
            "link": "/template/apps/app/src/greeter"
          },
          {
            "text": "greeting.ts",
            "link": "/template/apps/app/src/greeting"
          },
          {
            "text": "link.contract.ts",
            "link": "/template/apps/app/src/link.contract"
          },
          {
            "text": "link.ts",
            "link": "/template/apps/app/src/link"
          },
          {
            "text": "setup.ts",
            "link": "/template/apps/app/deploy/setup"
          },
          {
            "text": "via.auth.vibe",
            "link": "/template/apps/app/src/via.auth"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "main.tsx",
                "link": "/template/apps/app/src/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/template/apps/app/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/template/apps/app/deploy/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/template/apps/app/vitest.config"
              }
            ]
          }
        ]
      },
      {
        "text": "packages",
        "collapsed": true,
        "items": [
          {
            "text": "Alert.tsx",
            "link": "/template/packages/ui/src/components/Alert"
          },
          {
            "text": "Button.meta.tsx",
            "link": "/template/packages/ui/src/components/Button.meta"
          },
          {
            "text": "Button.tsx",
            "link": "/template/packages/ui/src/components/Button"
          },
          {
            "text": "Card.meta.tsx",
            "link": "/template/packages/ui/src/components/Card.meta"
          },
          {
            "text": "Card.tsx",
            "link": "/template/packages/ui/src/components/Card"
          },
          {
            "text": "Checkbox.meta.tsx",
            "link": "/template/packages/ui/src/components/Checkbox.meta"
          },
          {
            "text": "Checkbox.tsx",
            "link": "/template/packages/ui/src/components/Checkbox"
          },
          {
            "text": "cn.ts",
            "link": "/template/packages/ui/src/lib/cn"
          },
          {
            "text": "delegate.ts",
            "link": "/template/packages/cli/src/commands/delegate"
          },
          {
            "text": "deploy.ts",
            "link": "/template/packages/cli/src/commands/deploy"
          },
          {
            "text": "device.ts",
            "link": "/template/packages/cli/src/commands/device"
          },
          {
            "text": "Dialog.meta.tsx",
            "link": "/template/packages/ui/src/components/Dialog.meta"
          },
          {
            "text": "Dialog.tsx",
            "link": "/template/packages/ui/src/components/Dialog"
          },
          {
            "text": "EmptyState.meta.tsx",
            "link": "/template/packages/ui/src/components/EmptyState.meta"
          },
          {
            "text": "EmptyState.tsx",
            "link": "/template/packages/ui/src/components/EmptyState"
          },
          {
            "text": "emulate.ts",
            "link": "/template/packages/cli/src/commands/emulate"
          },
          {
            "text": "index.ts",
            "link": "/template/packages/cli/src/commands/index"
          },
          {
            "text": "Input.meta.tsx",
            "link": "/template/packages/ui/src/components/Input.meta"
          },
          {
            "text": "Input.tsx",
            "link": "/template/packages/ui/src/components/Input"
          },
          {
            "text": "Label.stories.tsx",
            "link": "/template/packages/ui/src/components/Label.stories"
          },
          {
            "text": "Label.tsx",
            "link": "/template/packages/ui/src/components/Label"
          },
          {
            "text": "preview.ts",
            "link": "/template/packages/ui/.storybook/preview"
          },
          {
            "text": "Progress.meta.tsx",
            "link": "/template/packages/ui/src/components/Progress.meta"
          },
          {
            "text": "Progress.tsx",
            "link": "/template/packages/ui/src/components/Progress"
          },
          {
            "text": "qa.ts",
            "link": "/template/packages/cli/src/commands/qa"
          },
          {
            "text": "runner.ts",
            "link": "/template/packages/cli/src/runner"
          },
          {
            "text": "Skeleton.tsx",
            "link": "/template/packages/ui/src/components/Skeleton"
          },
          {
            "text": "Spinner.tsx",
            "link": "/template/packages/ui/src/components/Spinner"
          },
          {
            "text": "status.ts",
            "link": "/template/packages/cli/src/commands/status"
          },
          {
            "text": "Textarea.meta.tsx",
            "link": "/template/packages/ui/src/components/Textarea.meta"
          },
          {
            "text": "Textarea.tsx",
            "link": "/template/packages/ui/src/components/Textarea"
          },
          {
            "text": "workspace.ts",
            "link": "/template/packages/cli/src/workspace"
          },
          {
            "text": "Config & Setup",
            "collapsed": true,
            "items": [
              {
                "text": "index.ts",
                "link": "/template/packages/cli/src/index"
              },
              {
                "text": "index.ts",
                "link": "/template/packages/ui/src/index"
              },
              {
                "text": "main.ts",
                "link": "/template/packages/cli/src/main"
              },
              {
                "text": "main.ts",
                "link": "/template/packages/ui/.storybook/main"
              },
              {
                "text": "vite.config.ts",
                "link": "/template/packages/ui/vite.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/template/packages/cli/vitest.config"
              },
              {
                "text": "vitest.config.ts",
                "link": "/template/packages/ui/vitest.config"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "text": "Config & Root",
    "collapsed": true,
    "items": [
      {
        "text": "eslint.config.js",
        "link": "/eslint.config"
      },
      {
        "text": "knip.config.js",
        "link": "/knip.config"
      },
      {
        "text": "stylelint.config.js",
        "link": "/stylelint.config"
      }
    ]
  }
],
})
