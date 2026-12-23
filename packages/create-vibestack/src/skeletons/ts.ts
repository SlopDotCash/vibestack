import { workspacePackagePrefix, type ScaffoldPlan } from "../plan.ts";
import {
  COUNTER_SPEC_INDEX_MD,
  COUNTER_SPEC_MD,
  DEFAULT_GITIGNORE,
  REACT_VITE_CONFIG,
  TOOL_OVERRIDES,
  TS_ESLINT_CONFIG_JS,
  baseCheckWorkflow,
  buildBaseTsconfig,
  json,
  writeFiles,
} from "./shared.ts";

export function scaffoldSpecsOnly(plan: ScaffoldPlan): void {
  writeFiles(plan.targetDir, {
    ".gitignore": DEFAULT_GITIGNORE,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
    }),
    "vibestack.json": json({ mode: "specs-only" }),
    "package.json": json({
      name: plan.projectName,
      private: true,
      type: "module",
      engines: { node: ">=26" },
      packageManager: "pnpm@10.24.0",
      pnpm: { overrides: TOOL_OVERRIDES },
      scripts: {
        check: "spec check",
        gen: "spec gen",
        accept: "spec accept",
        studio: "spec studio --open",
        postinstall: "vibestack link",
      },
      devDependencies: {
        vibestack: plan.vibestackVersion,
      },
    }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "README.md": `# ${plan.projectName}\n\nSpecs-only Vibestack project.\n\n\`\`\`bash\npnpm check\n\`\`\`\n`,
  });
}

function buildTsShellSources(isPlain: boolean): {
  readonly shellCode: string;
  readonly driverCode: string;
  readonly testCode: string;
} {
  if (isPlain) {
    return {
      shellCode: `// spec/counter/index.md, "Story: Count up"
import { createMachine, type PlainMachine } from "../gen/counter.store.ts";

export function createCounter(): PlainMachine {
  return createMachine();
}
`,
      driverCode: `// spec/counter/index.md, "Story: Count up"
import readline from "node:readline";
import type { Driver } from "../../gen/counter.conformance.ts";
import type { PlainMachine } from "../../gen/counter.store.ts";
import { createCounter } from "../../src/counter.ts";

const entities = new Map<string, PlainMachine>();

function entity(key: string): PlainMachine {
  let machine = entities.get(key);
  if (!machine) {
    machine = createCounter();
    entities.set(key, machine);
  }
  return machine;
}

const receive = (key: string, input: unknown): "accepted" | "refused" =>
  entity(key).receive(input).ok ? "accepted" : "refused";

export const driver: Driver = {
  reset() {
    entities.clear();
  },
  dispatch(key, event) {
    return entity(key).send(event).ok ? "accepted" : "refused";
  },
  receive,
  observe(key) {
    return entity(key).get();
  },
};

interface WireRequest {
  readonly op?: string;
  readonly reset?: boolean;
  readonly close?: boolean;
  readonly keys?: readonly string[];
  readonly key?: string;
  readonly event?: unknown;
  readonly raw?: unknown;
}

function handleWire(cmd: WireRequest): Record<string, unknown> | undefined {
  if (cmd.op === "close" || cmd.close === true) return undefined;
  if (Object.keys(cmd).length === 0 || cmd.reset === true || cmd.op === "init" || cmd.op === "reset") {
    entities.clear();
    const first = cmd.keys?.[0] ?? "default";
    return { state: entity(first).get() };
  }
  const key = typeof cmd.key === "string" ? cmd.key : "default";
  if ("raw" in cmd) {
    const outcome = receive(key, cmd.raw);
    return { state: entity(key).get(), outcome };
  }
  if ("event" in cmd) {
    const outcome = receive(key, cmd.event);
    return { state: entity(key).get(), outcome };
  }
  return { state: entity(key).get(), outcome: "refused" };
}

if (import.meta.main) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.trim()) continue;
    const reply = handleWire(JSON.parse(line) as WireRequest);
    if (!reply) break;
    process.stdout.write(\`\${JSON.stringify(reply)}\\n\`);
  }
}
`,
      testCode: `// spec/counter/index.md, "Story: Count up"
import { describe, expect, test } from "vitest";
import { createCounter } from "../src/counter.ts";

describe("counter", () => {
  test("increments and resets through the generated plain store", () => {
    const counter = createCounter();
    expect(counter.get()).toEqual({ value: 0 });
    expect(counter.send({ type: "increment", amount: 2 }).ok).toBe(true);
    expect(counter.get()).toEqual({ value: 2 });
    expect(counter.send({ type: "reset" }).ok).toBe(true);
    expect(counter.get()).toEqual({ value: 0 });
  });
});
`,
    };
  }

  return {
    shellCode: `// spec/counter/index.md, "Story: Count up"
import { Effect } from "effect";
import { Machine, stored } from "../gen/counter.effect.ts";

export const counterLayer = stored("counter");

export const dispatchCounter = (input: unknown) =>
  Effect.gen(function* () {
    const machine = yield* Machine;
    return yield* machine.receive(input);
  });
`,
    driverCode: `// spec/counter/index.md, "Story: Count up"
import { Effect, Layer } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import { effectDriver } from "vibestack/testing";
import type { Options } from "../../gen/counter.conformance.ts";
import type { Counter, Event } from "../../gen/counter.ts";
import type { Machine } from "../../gen/counter.effect.ts";
import { counterLayer, dispatchCounter } from "../../src/counter.ts";

const refused = () => Effect.succeed("refused" as const);
const receive = (_key: string, input: unknown) =>
  dispatchCounter(input).pipe(
    Effect.as("accepted" as const),
    Effect.catchTags({ Rejected: refused, NotAnEvent: refused }),
  );

const observe = () =>
  Effect.map(
    KeyValueStore.KeyValueStore.use((store) => store.get("counter")),
    (found) => (found === undefined ? { value: 0 } : (JSON.parse(found) as Counter)),
  );

export const driver = effectDriver<Event, Counter, Machine | KeyValueStore.KeyValueStore, unknown>(
  Layer.provideMerge(counterLayer, KeyValueStore.layerMemory),
  { dispatch: receive, receive, observe },
);

export const options: Options = { keys: ["counter"] };
`,
    testCode: `// spec/counter/index.md, "Story: Count up"
import { it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import { describe, expect } from "vitest";
import { counterLayer, dispatchCounter } from "../src/counter.ts";

describe("counter", () => {
  it.effect("increments and resets through the generated Effect machine", () =>
    Effect.gen(function* () {
      const next = yield* dispatchCounter({ type: "increment", amount: 2 });
      expect(next).toEqual({ value: 2 });
      const reset = yield* dispatchCounter({ type: "reset" });
      expect(reset).toEqual({ value: 0 });
    }).pipe(Effect.provide(Layer.provideMerge(counterLayer, KeyValueStore.layerMemory))),
  );
});
`,
  };
}

function buildTsWebFiles(projectName: string, isPlain: boolean): Record<string, string> {
  return {
    "apps/app/index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "apps/app/vite.config.ts": REACT_VITE_CONFIG,
    "apps/app/src/App.tsx": isPlain
      ? `// spec/counter/index.md, "Story: Count up"
import type { PlainMachine } from "../gen/counter.store.ts";
import { useMachine } from "../gen/counter.react.ts";

export interface AppProps {
  readonly machine: PlainMachine;
}

export function App({ machine }: AppProps) {
  const { state, can, send } = useMachine(machine);
  return (
    <main>
      <h1>${projectName}</h1>
      <output aria-label="Counter">{state.value}</output>
      <div>
        <button type="button" disabled={!can({ type: "increment", amount: 1 })} onClick={() => send({ type: "increment", amount: 1 })}>
          Increment
        </button>
        <button type="button" disabled={!can({ type: "reset" })} onClick={() => send({ type: "reset" })}>
          Reset
        </button>
      </div>
    </main>
  );
}
`
      : `// spec/counter/index.md, "Story: Count up"
import type { ManagedRuntime } from "effect";
import type { Machine } from "../gen/counter.effect.ts";
import { useMachine } from "../gen/counter.react.ts";
import { dispatchCounter } from "./counter.ts";

export interface AppProps {
  readonly runtime: ManagedRuntime.ManagedRuntime<Machine, unknown>;
}

export function App({ runtime }: AppProps) {
  const { state, can } = useMachine(runtime);
  if (!state) return null;
  return (
    <main>
      <h1>${projectName}</h1>
      <output aria-label="Counter">{state.value}</output>
      <div>
        <button type="button" disabled={!can({ type: "increment", amount: 1 })} onClick={() => { void runtime.runPromise(dispatchCounter({ type: "increment", amount: 1 })); }}>
          Increment
        </button>
        <button type="button" disabled={!can({ type: "reset" })} onClick={() => { void runtime.runPromise(dispatchCounter({ type: "reset" })); }}>
          Reset
        </button>
      </div>
    </main>
  );
}
`,
    "apps/app/src/main.tsx": isPlain
      ? `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { App } from "./App.tsx";\nimport { createCounter } from "./counter.ts";\nconst machine = createCounter();\nconst container = document.getElementById("root");\nif (!container) throw new Error("index.html has no #root");\ncreateRoot(container).render(<StrictMode><App machine={machine} /></StrictMode>);\n`
      : `import { Layer, ManagedRuntime } from "effect";\nimport * as KeyValueStore from "effect/persistence/KeyValueStore";\nimport { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { App } from "./App.tsx";\nimport { counterLayer } from "./counter.ts";\nconst runtime = ManagedRuntime.make(Layer.provideMerge(counterLayer, KeyValueStore.layerMemory));\nconst container = document.getElementById("root");\nif (!container) throw new Error("index.html has no #root");\ncreateRoot(container).render(<StrictMode><App runtime={runtime} /></StrictMode>);\n`,
  };
}

export function scaffoldTypeScript(plan: ScaffoldPlan): void {
  const appPackage = `${workspacePackagePrefix(plan)}app`;
  const isApi = plan.target.kind === "builtin" && plan.target.name === "ts-api";
  const isPlain = plan.runtime === "plain";
  const hasReact = !isApi;
  const { shellCode, driverCode, testCode } = buildTsShellSources(isPlain);

  const appDeps: Record<string, string> = {};
  if (!isPlain) appDeps.effect = "4.1.6";
  if (hasReact) {
    appDeps.react = "^19.3.1";
    appDeps["react-dom"] = "^19.3.1";
  }

  const appDevDeps: Record<string, string> = {
    "@types/node": "^26.6.6",
    typescript: "^6.0.3",
    vibestack: plan.vibestackVersion,
    vitest: "5.1.0",
  };
  if (!isPlain) appDevDeps["@effect/vitest"] = "4.1.6";
  if (hasReact) {
    appDevDeps["@types/react"] = "^19.3.0";
    appDevDeps["@types/react-dom"] = "^19.3.0";
    appDevDeps["@vitejs/plugin-react"] = "^6.3.0";
    appDevDeps.vite = "8.3.8";
  }

  const rootDevDeps: Record<string, string> = {
    "@eslint/js": "^10.0.1",
    eslint: "^10.14.0",
    typescript: "^6.0.3",
    "typescript-eslint": "^8.72.2",
    vibestack: plan.vibestackVersion,
  };

  writeFiles(plan.targetDir, {
    ".gitignore": DEFAULT_GITIGNORE,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      extraSpecCachePaths: ["apps/*/.spec-cache"],
      afterCheck: ["pnpm run lint", ...(hasReact ? ["pnpm --dir apps/app run build"] : [])],
    }),
    "pnpm-workspace.yaml": `publicHoistPattern:\n  - "@types/node"\n${isPlain ? "" : "  - effect\n"}packages:\n  - apps/*\n`,
    "eslint.config.js": TS_ESLINT_CONFIG_JS,
    "tsconfig.json": buildBaseTsconfig({ jsx: hasReact, include: ["src", "test", "gen", "*.config.ts"] }),
    "vibestack.json": json({
      mode: plan.mode ?? "typescript",
      defaults: { lang: "ts", runtime: plan.runtime },
      spec: {
        owners: {
          counter: {
            dir: "apps/app",
            lang: "ts",
            runtime: plan.runtime,
            faces: { effect: !isPlain, store: isPlain, react: hasReact },
          },
        },
      },
    }),
    "package.json": json({
      name: plan.projectName,
      private: true,
      type: "module",
      engines: { node: ">=26" },
      packageManager: "pnpm@10.24.0",
      pnpm: { overrides: TOOL_OVERRIDES },
      scripts: {
        ...(hasReact ? { dev: `pnpm --filter ${appPackage} dev` } : {}),
        check: "spec check",
        gen: "spec gen",
        accept: "spec accept",
        studio: "spec studio --open",
        lint: "eslint .",
        typecheck: `pnpm --filter ${appPackage} typecheck`,
        test: `pnpm --filter ${appPackage} test`,
        postinstall: "vibestack link",
      },
      devDependencies: rootDevDeps,
    }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "apps/app/package.json": json({
      name: appPackage,
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        ...(hasReact ? { dev: "vite", build: "vite build" } : { build: "tsc --noEmit -p tsconfig.json" }),
        typecheck: "tsc --noEmit -p tsconfig.json",
        test: "vitest run",
      },
      dependencies: appDeps,
      devDependencies: appDevDeps,
    }),
    "apps/app/tsconfig.json": json({ extends: "../../tsconfig.json", include: ["src", "test", "gen", "*.config.ts"] }),
    "apps/app/vitest.config.ts": `import { project } from "vibestack/testing/vitest";\n\nexport default project({ root: import.meta.dirname });\n`,
    "apps/app/src/counter.ts": shellCode,
    "apps/app/test/counter.test.ts": testCode,
    "apps/app/test/drivers/counter.ts": driverCode,
    "README.md": `# ${plan.projectName}\n\nTypeScript Vibestack project (${plan.runtime} runtime, zero \`.vibe\` files).\n\n\`\`\`bash\npnpm check\n\`\`\`\n`,
    ...(hasReact ? buildTsWebFiles(plan.projectName, isPlain) : {}),
  });
}
