import type { ScaffoldPlan } from "../plan.ts";
import { TS_ESLINT_CONFIG_JS, baseCheckWorkflow, json, writeFiles } from "./shared.ts";

const EVERYTHING_DEV_RELEASE = "2.0.0-rc.48";

const EVERYTHING_DEV_CATALOG = `packages:
  - api
  - ui

nodeLinker: hoisted
linkWorkspacePackages: true

overrides:
  react: 19.3.1
  react-dom: 19.3.1
  "@tanstack/react-router": 1.170.46

catalog:
  "@better-auth/api-key": 1.7.28
  "@better-auth/core": 1.7.28
  "@better-auth/passkey": 1.7.28
  "@electric-sql/pglite": ^0.4.5
  "@effect/vitest": 4.1.1
  "@lingui/core": 5.9.0
  "@lingui/message-utils": 5.9.0
  "@lingui/react": 5.9.0
  "@module-federation/enhanced": 2.9.5
  "@module-federation/node": 2.7.55
  "@module-federation/rsbuild-plugin": 2.9.5
  "@module-federation/runtime": 2.9.5
  "@module-federation/runtime-core": 2.9.5
  "@module-federation/runtime-tools": 2.9.5
  "@opentelemetry/api": ^1.9.0
  "@orpc/client": 2.0.0-beta.45
  "@orpc/contract": 2.0.0-beta.45
  "@orpc/openapi": 2.0.0-beta.45
  "@orpc/server": 2.0.0-beta.45
  "@orpc/tanstack-query": 2.0.0-beta.45
  "@rsbuild/core": 2.2.8
  "@rsbuild/plugin-react": 2.1.0
  "@rspack/cli": 2.2.6
  "@rspack/core": 2.2.8
  "@simplewebauthn/browser": ^13.3.0
  "@tanstack/devtools-event-client": ^0.5.1
  "@tanstack/react-query": 5.104.5
  "@tanstack/react-router": 1.170.46
  "@tanstack/router-plugin": 1.168.48
  "@types/node": ^26.6.6
  "@types/react": ^19.3.0
  "@types/react-dom": ^19.3.0
  better-auth: 1.7.28
  better-near-auth: ^2.0.0-rc.10
  effect: 4.1.1
  every-plugin: 3.0.0-rc.20
  everything-dev: ${EVERYTHING_DEV_RELEASE}
  react: 19.3.1
  react-dom: 19.3.1
  sonner: 2.0.8
  typescript: ^6.0.3
  vitest: 5.1.0
  zod: 4.6.7
`;

function buildCounterSpec(projectName: string): string {
  return `# Counter service

A count that a client moves through the app's typed API. Counts are whole
numbers, one counter per ${projectName}.

## Story: Manage the counter

> As a user, I want to move a single counter one bounded step at a time so a
> total only changes when the rules allow it.

### Counter

A counter holds a **count**. Every event arrives through the API; the
service applies it only when the rules allow.

\`\`\`quint
pure val maxCount = 10

type Counter = { count: int }
\`\`\`

### A counter starts at zero and moves one step at a time

The service starts fresh at zero. Increment, decrement and reset each move
the count by one step; nothing else changes it.

\`\`\`quint
pure val initial: Counter = { count: 0 }

pure def increment(c: Counter): Counter = { count: c.count + 1 }
pure def decrement(c: Counter): Counter = { count: c.count - 1 }
pure def reset(c: Counter): Counter = { count: 0 }
\`\`\`

### Only a counter below its maximum can be incremented, only a positive one decremented, and only a nonzero one reset

\`\`\`quint
pure def canIncrement(c: Counter): bool = c.count < maxCount
pure def canDecrement(c: Counter): bool = c.count > 0
pure def canReset(c: Counter): bool = c.count > 0
\`\`\`

### A count stays between zero and its maximum

\`\`\`quint
pure def inRange(c: Counter): bool = c.count >= 0 and c.count <= maxCount
\`\`\`
`;
}

function storyCitation(area: string): string {
  return `// spec/${area}/index.md, "Story: Manage the counter"`;
}

function buildBosApp(projectName: string, area: string): string {
  return `${storyCitation(area)}
import { App, API, UI } from "everything-dev/descriptor";

export default App({
  name: ${JSON.stringify(projectName)},
  account: "dev.everything.near",
  domain: ${JSON.stringify(projectName)},
  extends: "bos://dev.everything.near/everything.dev",
  release: ${JSON.stringify(EVERYTHING_DEV_RELEASE)},
  api: API({
    path: "api",
    secrets: ["COUNTER_DATABASE_URL"],
  }),
  ui: UI({ path: "ui" }),
});
`;
}

function buildApiContract(area: string): string {
  return `${storyCitation(area)}
import "@orpc/openapi/extensions/route";
import { oc } from "@orpc/contract";
import { BAD_REQUEST } from "every-plugin/errors";
import { z } from "zod";

const Count = z.object({ count: z.number().int() });

export const contract = oc.router({
  status: oc.route({ method: "GET", path: "/counter" }).output(Count),

  increment: oc
    .route({ method: "POST", path: "/counter/increment" })
    .output(Count)
    .errors({ BAD_REQUEST }),

  decrement: oc
    .route({ method: "POST", path: "/counter/decrement" })
    .output(Count)
    .errors({ BAD_REQUEST }),

  reset: oc
    .route({ method: "POST", path: "/counter/reset" })
    .output(Count)
    .errors({ BAD_REQUEST }),
});

export type ContractType = typeof contract;
`;
}

function buildApiIndex(area: string): string {
  return `${storyCitation(area)}
import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { createPlugin } from "every-plugin";
import { z } from "zod";
import { contract } from "./contract";
import { CounterService, makeCounterMachine } from "./service";

export default createPlugin({
  variables: z.object({}),

  secrets: z.object({
    COUNTER_DATABASE_URL: z
      .string()
      .default(":memory:")
      .describe("PGlite data directory (or :memory:) holding the counter state."),
  }),

  contract,

  initialize: (config) =>
    Effect.gen(function* () {
      const url = config.secrets.COUNTER_DATABASE_URL;
      const db = yield* Effect.acquireRelease(
        Effect.sync(() => (url === ":memory:" ? new PGlite() : new PGlite(url))),
        (db) => Effect.promise(() => db.close().catch(() => undefined)),
      );
      yield* Effect.promise(() =>
        db.exec("CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB)"),
      );
      return Layer.succeed(CounterService, makeCounterMachine(db));
    }),

  createRouter: (builder) => ({
    status: builder.status.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.status;
    }),

    increment: builder.increment.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "increment" });
    }),

    decrement: builder.decrement.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "decrement" });
    }),

    reset: builder.reset.effect(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch({ type: "reset" });
    }),
  }),
});
`;
}

function buildApiService(area: string): string {
  return `${storyCitation(area)}
import { ORPCError } from "@orpc/server";
import { PGlite } from "@electric-sql/pglite";
import { Context, Effect } from "effect";
import * as machine from "../gen/counter.ts";

export interface CounterMachine {
  readonly status: Effect.Effect<{ count: number }>;
  readonly dispatch: (event: machine.Event) => Effect.Effect<{ count: number }, Refused>;
  readonly receive: (raw: unknown) => Effect.Effect<{ count: number }, Refused>;
}

const refusedBy = (event: { type: string }) =>
  new ORPCError("BAD_REQUEST", { message: \`Refused by the rules: \${event.type}\` });
const malformed = () => new ORPCError("BAD_REQUEST", { message: "Malformed event" });
type Refused = ReturnType<typeof refusedBy>;

export class CounterService extends Context.Service<CounterService, CounterMachine>()(
  "counter/Machine",
) {}

export const makeCounterMachine = (db: PGlite): CounterMachine => {
  const load: Effect.Effect<machine.Counter> = Effect.gen(function* () {
    const rows = yield* Effect.promise(() =>
      db.query<{ state: unknown }>("SELECT state FROM counter WHERE key = $1", ["counter"]),
    );
    const stored = rows.rows[0]?.state as unknown;
    return stored === undefined ? machine.initial : (machine.parseState(stored) ?? machine.initial);
  });

  const persist = (state: machine.Counter): Effect.Effect<void> =>
    Effect.promise(() =>
      db
        .query(
          "INSERT INTO counter (key, state) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET state = $2",
          ["counter", JSON.stringify(state)],
        )
        .then(() => undefined),
    );

  return {
    status: Effect.map(load, (state) => ({ count: state.count })),

    dispatch: (event) =>
      Effect.gen(function* () {
        const current = yield* load;
        if (!machine.enabled(current, event)) {
          return yield* Effect.fail(refusedBy(event));
        }
        const next = machine.step(current, event);
        yield* persist(next);
        return { count: next.count };
      }),

    receive: (raw) =>
      Effect.suspend(() => {
        const event = machine.parseEvent(raw);
        if (event === undefined) {
          return Effect.fail(malformed());
        }
        return Effect.gen(function* () {
          const current = yield* load;
          if (!machine.enabled(current, event)) {
            return yield* Effect.fail(refusedBy(event));
          }
          const next = machine.step(current, event);
          yield* persist(next);
          return { count: next.count };
        });
      }),
  };
};
`;
}

function buildApiTest(area: string): string {
  return `// spec/${area}/index.md, "Story: Manage the counter"
import { createPluginRuntime } from "every-plugin";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import Plugin from "../src/index.ts";

describe("Counter plugin", () => {
  const runtime = createPluginRuntime({ registry: { counter: { module: Plugin } } });
  let loaded: Awaited<ReturnType<typeof runtime.usePlugin<"counter">>>;

  beforeAll(async () => {
    loaded = await runtime.usePlugin("counter", {
      variables: {},
      secrets: { COUNTER_DATABASE_URL: ":memory:" },
    });
  });

  afterAll(async () => {
    await runtime.shutdown();
  });

  it("the counter journey", async () => {
    const client = loaded.createClient();

    expect(await client.status()).toEqual({ count: 0 });
    await expect(client.decrement()).rejects.toThrow("Refused by the rules: decrement");
    await expect(client.reset()).rejects.toThrow("Refused by the rules: reset");

    expect(await client.increment()).toEqual({ count: 1 });
    expect(await client.increment()).toEqual({ count: 2 });
    expect(await client.decrement()).toEqual({ count: 1 });

    for (let count = 2; count <= 10; count += 1) {
      expect(await client.increment()).toEqual({ count });
    }
    await expect(client.increment()).rejects.toThrow("Refused by the rules: increment");
    expect(await client.status()).toEqual({ count: 10 });

    expect(await client.reset()).toEqual({ count: 0 });
    expect(await client.status()).toEqual({ count: 0 });
  });
});
`;
}

function buildDriver(area: string): string {
  return `${storyCitation(area)}
import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { effectDriver } from "vibestack/testing";
import type { Options } from "../../gen/counter.conformance.ts";
import type { Counter, Event } from "../../gen/counter.ts";
import { CounterService, makeCounterMachine } from "../../src/service.ts";

const refused = () => Effect.succeed("refused" as const);

const CounterTest = Layer.effect(
  CounterService,
  Effect.gen(function* () {
    const db = yield* Effect.acquireRelease(
      Effect.sync(() => new PGlite()),
      (db) => Effect.promise(() => db.close().catch(() => undefined)),
    );
    yield* Effect.promise(() =>
      db.exec("CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB)"),
    );
    return makeCounterMachine(db);
  }),
);

export const driver = effectDriver<Event, Counter | null, CounterService, unknown>(CounterTest, {
  dispatch: (_key, event) =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.dispatch(event).pipe(Effect.map(() => "accepted" as const));
    }).pipe(Effect.catch(() => refused())),
  receive: (_key, raw) =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.receive(raw).pipe(Effect.map(() => "accepted" as const));
    }).pipe(Effect.catch(() => refused())),
  observe: (_key) =>
    Effect.gen(function* () {
      const counter = yield* CounterService;
      return yield* counter.status.pipe(Effect.map(({ count }) => ({ count }) as Counter));
    }),
});

export const options: Options<Counter | null> = { keys: ["counter"], view: (c) => c };
`;
}

function buildUiApp(area: string): string {
  return `${storyCitation(area)}
import type { ClientRuntimeConfig, ClientRuntimeInfo } from "everything-dev/types";
import type { ApiConnectionErrorCopy } from "everything-dev/ui/api";
import {
  buildPublishedAccountHref,
  buildPublishedGatewayHref,
  buildRuntimeHref,
  getCspNonce,
  getRuntimeConfig,
} from "everything-dev/ui/runtime";
import type {
  CreateRouterOptions as BaseCreateRouterOptions,
  RouterContextWithApi as BaseRouterContextWithApi,
} from "everything-dev/ui/types";
import type { ApiClient } from "./lib/api";
import type { AuthClient, SessionData } from "./lib/auth";

type RuntimeConfigInput = Partial<ClientRuntimeConfig> | undefined;

function readRuntimeConfig(config?: RuntimeConfigInput) {
  if (config) return config;
  if (typeof window === "undefined") return undefined;
  try {
    return getRuntimeConfig();
  } catch {
    return undefined;
  }
}

export function getActiveRuntime(config?: RuntimeConfigInput) {
  return readRuntimeConfig(config)?.runtime;
}

export function getGatewayId(config?: RuntimeConfigInput): string | null {
  return readRuntimeConfig(config)?.runtime?.gatewayId ?? null;
}

export function getAccount(config?: RuntimeConfigInput): string {
  return readRuntimeConfig(config)?.account ?? "every.near";
}

export function getRepository(config?: RuntimeConfigInput): string | undefined {
  return readRuntimeConfig(config)?.repository;
}

export function getAppName(config?: RuntimeConfigInput): string {
  return getActiveRuntime(config)?.title ?? getAccount(config);
}

export const appLocale = {
  locales: ["en"] as const,
  defaultLocale: "en" as const,
  cookieName: "app_locale",
};

export const apiConnectionError: ApiConnectionErrorCopy = () => ({
  title: "Can't reach the API",
  description: "Check your connection and try again.",
});

export type { ApiClient } from "./lib/api";
export { createApiClient, useApiClient, useOrpc } from "./lib/api";
export type { AuthClient, AuthContext, Organization, Passkey, SessionData } from "./lib/auth";
export {
  clearAuthenticatedQueries,
  createAuthClient,
  refreshSessionCache,
  requireAdmin,
  requireSession,
  sessionQueryKey,
  sessionQueryOptions,
  useAuthClient,
} from "./lib/auth";

export {
  buildPublishedAccountHref,
  buildPublishedGatewayHref,
  buildRuntimeHref,
  getCspNonce,
  getRuntimeConfig,
};

export type { ClientRuntimeConfig, ClientRuntimeInfo };
export type {
  HeadData,
  HeadLink,
  HeadMeta,
  HeadScript,
  RenderResult,
  RouterModule,
} from "everything-dev/ui/types";

export interface RouterContext
  extends BaseRouterContextWithApi<ApiClient, SessionData> {
  apiClient: ApiClient;
  authClient: AuthClient;
}

export interface CreateRouterOptions
  extends Omit<BaseCreateRouterOptions<ApiClient, SessionData>, "context"> {
  context: RouterContext;
}
`;
}

function buildUiRouter(area: string): string {
  return `${storyCitation(area)}
import { QueryClient } from "@tanstack/react-query";
import { createRouter as createCoreRouter } from "everything-dev/ui/router-client";
import type { ApiClient, CreateRouterOptions, SessionData } from "./app";
import { routeTree } from "./routeTree.gen";

export type {
  ClientRuntimeConfig,
  CreateRouterOptions,
  RouterContext,
  RouterModule,
} from "./app";

export function createRouter(opts: CreateRouterOptions) {
  return createCoreRouter<ApiClient, SessionData, typeof routeTree>({
    ...opts,
    defaultRouteTree: routeTree,
  });
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

export { routeTree };

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>["router"];
  }
}
`;
}

function buildUiApiLib(area: string): string {
  return `${storyCitation(area)}
import type { ContractRouterClient } from "@orpc/contract";
import {
  createApiClient as createFrameworkApiClient,
  useApiClient as useFrameworkApiClient,
  useOrpc as useFrameworkUseOrpc,
} from "everything-dev/ui/api";
import type { ApiContract } from "./api-types.gen";

export type { ApiContract };
export type ApiClient = ContractRouterClient<ApiContract>;

export const createApiClient = createFrameworkApiClient<ApiContract>;
export const useApiClient = useFrameworkApiClient<ApiContract>;
export const useOrpc = useFrameworkUseOrpc<ApiContract>;
`;
}

function buildUiAuthLib(area: string): string {
  return `${storyCitation(area)}
export type {
  AuthClient,
  AuthContext,
  CreateAuthClientOptions,
  Organization,
  Passkey,
  SessionData,
} from "everything-dev/ui/auth";

export {
  clearAuthenticatedQueries,
  createAuthClient,
  refreshSessionCache,
  requireAdmin,
  requireSession,
  resolveSessionFromCache,
  sessionQueryKey,
  sessionQueryOptions,
  useAuthClient,
  useRelayHistory,
} from "everything-dev/ui/auth";

export type * from "./auth-types.gen";
`;
}

function buildUiRootRoute(area: string): string {
  return `${storyCitation(area)}
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { RouterContext } from "@/app";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
`;
}

function buildUiButton(area: string): string {
  return `${storyCitation(area)}
import type { ButtonHTMLAttributes } from "react";

export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={\`rounded-md border px-3 py-1.5 text-sm disabled:opacity-50 \${className}\`}
      {...props}
    />
  );
}
`;
}

function buildUiExpose(area: string): string {
  return `${storyCitation(area)}
export { Button } from "./ui/button";
`;
}

function buildUiPublicLayout(area: string): string {
  return `${storyCitation(area)}
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_public")({
  component: PublicLayout,
});

function PublicLayout() {
  return <Outlet />;
}
`;
}

function buildUiCounterRoute(area: string): string {
  return `${storyCitation(area)}
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useApiClient } from "@/app";
import { Button } from "@/components/expose";

export const Route = createFileRoute("/_public/counter")({
  head: () => ({ meta: [{ title: "Counter" }] }),
  component: CounterPage,
});

function CounterPage() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const count = useQuery({
    queryKey: ["counter"],
    queryFn: () => api.status(),
  });
  const move = useMutation({
    mutationFn: (event: "increment" | "decrement" | "reset") => api[event](),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["counter"] }),
  });

  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="mb-1 text-lg font-medium">Counter</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        A proved count: what the API refuses, the rules refused.
      </p>
      <p className="text-4xl font-semibold" data-testid="counter.count">
        {count.data?.count ?? "…"}
      </p>
      <div className="mt-6 flex gap-2">
        <Button disabled={move.isPending} onClick={() => move.mutate("increment")}>
          Increment
        </Button>
        <Button disabled={move.isPending} onClick={() => move.mutate("decrement")}>
          Decrement
        </Button>
        <Button disabled={move.isPending} onClick={() => move.mutate("reset")}>
          Reset
        </Button>
      </div>
      {move.error ? (
        <p role="alert" className="mt-3 text-sm text-muted-foreground">
          {move.error.message}
        </p>
      ) : null}
    </main>
  );
}
`;
}

function buildNodeTsconfig(include: readonly string[]): string {
  return json({
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      moduleResolution: "bundler",
      allowImportingTsExtensions: true,
      verbatimModuleSyntax: true,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      types: ["node"],
    },
    include,
  });
}

function buildApiFiles(area: string): Record<string, string> {
  return {
    "api/package.json": json({
      name: "api",
      version: "0.1.0",
      private: true,
      type: "module",
      exports: {
        ".": { types: "./src/index.ts", default: "./src/index.ts" },
        "./contract": { types: "./src/contract.ts", default: "./src/contract.ts" },
      },
      scripts: {
        dev: "every-plugin dev",
        build: "every-plugin build",
        test: "vitest run",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        "@electric-sql/pglite": "catalog:",
        "@orpc/contract": "catalog:",
        "@orpc/openapi": "catalog:",
        "@orpc/server": "catalog:",
        effect: "catalog:",
        "every-plugin": "catalog:",
        zod: "catalog:",
      },
      devDependencies: {
        "@effect/vitest": "catalog:",
        "@module-federation/node": "catalog:",
        "@module-federation/runtime-tools": "catalog:",
        "@rspack/cli": "catalog:",
        "@rspack/core": "catalog:",
        "@types/node": "catalog:",
        typescript: "catalog:",
        vitest: "catalog:",
      },
    }),
    "api/tsconfig.json": buildNodeTsconfig(["src", "test", "gen"]),
    "api/src/contract.ts": buildApiContract(area),
    "api/src/index.ts": buildApiIndex(area),
    "api/src/service.ts": buildApiService(area),
    "api/test/app.test.ts": buildApiTest(area),
    [`api/test/drivers/${area}.ts`]: buildDriver(area),
  };
}

function buildUiTest(area: string): string {
  return `${storyCitation(area)}
import { describe, expect, it } from "vitest";
import { apiConnectionError, appLocale, getAccount, getAppName } from "../src/app.ts";

describe("UI runtime helpers", () => {
  it("resolves defaults and error copy for the counter app", () => {
    expect(appLocale.defaultLocale).toBe("en");
    expect(getAccount(undefined)).toBe("every.near");
    expect(getAppName({ account: "counter.near", runtime: { title: "Counter" } as never })).toBe("Counter");
    expect(apiConnectionError().title).toBe("Can't reach the API");
  });
});
`;
}

function buildUiFiles(area: string): Record<string, string> {
  return {
    "ui/package.json": json({
      name: "ui",
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "every-plugin dev",
        build: "every-plugin build",
        preview: "every-plugin preview",
        test: "vitest run",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        "@better-auth/api-key": "catalog:",
        "@better-auth/core": "catalog:",
        "@better-auth/passkey": "catalog:",
        "@lingui/core": "catalog:",
        "@lingui/react": "catalog:",
        "@orpc/client": "catalog:",
        "@orpc/contract": "catalog:",
        "@orpc/tanstack-query": "catalog:",
        "@simplewebauthn/browser": "catalog:",
        "@tanstack/devtools-event-client": "catalog:",
        "@tanstack/react-query": "catalog:",
        "@tanstack/react-router": "catalog:",
        "better-auth": "catalog:",
        "better-near-auth": "catalog:",
        effect: "catalog:",
        "everything-dev": "catalog:",
        react: "catalog:",
        "react-dom": "catalog:",
        sonner: "catalog:",
        zod: "catalog:",
      },
      devDependencies: {
        "@module-federation/enhanced": "catalog:",
        "@module-federation/node": "catalog:",
        "@module-federation/runtime": "catalog:",
        "@module-federation/runtime-tools": "catalog:",
        "@module-federation/rsbuild-plugin": "catalog:",
        "@rsbuild/core": "catalog:",
        "@rsbuild/plugin-react": "catalog:",
        "@tailwindcss/postcss": "^4.1.17",
        "@tanstack/router-plugin": "catalog:",
        "@types/node": "catalog:",
        "@types/react": "catalog:",
        "@types/react-dom": "catalog:",
        "every-plugin": "catalog:",
        tailwindcss: "^4.1.17",
        typescript: "catalog:",
        vitest: "catalog:",
      },
    }),
    "ui/tsconfig.json": json({
      include: ["src/**/*.ts", "src/**/*.tsx", "test/**/*.ts"],
      exclude: ["node_modules", "dist"],
      compilerOptions: {
        target: "ES2022",
        jsx: "react-jsx",
        module: "ESNext",
        lib: ["ES2022", "DOM", "DOM.Iterable"],
        types: ["node"],
        moduleResolution: "bundler",
        customConditions: ["development"],
        allowImportingTsExtensions: true,
        verbatimModuleSyntax: true,
        noEmit: true,
        resolveJsonModule: true,
        skipLibCheck: true,
        strict: true,
        paths: { "@/*": ["./src/*"] },
      },
    }),
    "ui/postcss.config.mjs": `export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
`,
    "ui/src/styles.css": '@import "tailwindcss";\n',
    "ui/public/.gitkeep": "",
    "ui/src/components/ui/button.tsx": buildUiButton(area),
    "ui/src/components/expose.ts": buildUiExpose(area),
    "ui/src/app.ts": buildUiApp(area),
    "ui/src/router.tsx": buildUiRouter(area),
    "ui/src/lib/api.ts": buildUiApiLib(area),
    "ui/src/lib/auth.ts": buildUiAuthLib(area),
    "ui/src/routes/__root.tsx": buildUiRootRoute(area),
    "ui/src/routes/_public.tsx": buildUiPublicLayout(area),
    "ui/src/routes/_public/counter.tsx": buildUiCounterRoute(area),
    "ui/test/app.test.ts": buildUiTest(area),
  };
}

function buildReadme(projectName: string): string {
  return `# ${projectName}

An everything.dev app whose business core is a vibestack spec: stories and
rules in \`spec/counter/index.md\`, a generated, simulated and proved machine
in \`api/gen/\`, and the app doing what a model cannot — storage, the typed
API surface (\`api/\`), pages (\`ui/\`), composition (\`bos.app.ts\`).

## Commands

\`\`\`
pnpm check      prove the spec, typecheck, run tests and conformance drivers
pnpm dev        boot the runtime (bos dev: host, auth, API, UI — SSR by default)
pnpm build      build everything the deploy needs (bos build)
pnpm deploy     deploy the app (bos deploy)
pnpm gen        regenerate gen/ from the spec (never edit gen/)
pnpm studio     read and edit the spec in Vibestack Studio
\`\`\`

The spec is the contract: change a rule in \`spec/counter/index.md\`, run
\`pnpm check\`, and the lockfile records what moved for review (\`pnpm accept\`
with sign-off). The API's routes dispatch through the generated machine
(\`enabled\` guard → \`step\` transition), so the API can only do what the rules
allow; refusals become typed \`BAD_REQUEST\` errors. Persisted state rehydrates
through \`parseState\`, which refuses invariant-breaking state.

## Layout

- \`bos.app.ts\` — the authored \`App()\` descriptor: extends the base runtime,
  pins its \`release\`, and mounts the \`api\` and \`ui\` workspaces
- \`api/\` — the app's API workspace (an every-plugin module): \`src/contract.ts\`
  declares the counter routes, \`src/index.ts\` is \`createPlugin\`, \`src/service.ts\`
  wraps the generated machine with PGlite storage; \`gen/\` is the proved machine
- \`ui/\` — the app's UI workspace (a Module Federation remote built by
  \`every-plugin build\`): \`src/app.ts\` is the \`@/app\` surface, \`src/router.tsx\`
  is the router policy seam, \`src/routes/\` holds the counter page
- \`spec/\` — the stories and rules this app is proved against

Set \`account\`, \`domain\` and \`extends\` in \`bos.app.ts\` to your own runtime
before publishing. Dev secrets live in \`.env\`.
`;
}

export function scaffoldEverythingDev(plan: ScaffoldPlan): void {
  const area = "counter";

  writeFiles(plan.targetDir, {
    ".gitignore": `node_modules/
dist/
**/gen/
.bos/
.env
.env.*
!.env.example
.spec-cache/
.studio/
.cache/
.DS_Store
`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      extraSpecCachePaths: ["api/.spec-cache", "ui/.spec-cache"],
    }),
    ".env": `BETTER_AUTH_SECRET=dev-only-replace-before-deploy
API_DATABASE_URL=
AUTH_DATABASE_URL=
COUNTER_DATABASE_URL=
`,
    ".env.example": `BETTER_AUTH_SECRET=
API_DATABASE_URL=
AUTH_DATABASE_URL=
COUNTER_DATABASE_URL=
`,
    "package.json": json({
      name: plan.projectName,
      version: "0.1.0",
      private: true,
      type: "module",
      engines: { node: ">=26" },
      packageManager: "pnpm@10.24.0",
      scripts: {
        dev: "spec gen && bos dev",
        build: "spec gen && bos build",
        deploy: "spec gen && bos deploy",
        publish: "bos publish",
        check: "spec check",
        gen: "spec gen",
        "types:gen": "bos types gen",
        accept: "spec accept",
        new: "spec new",
        studio: "spec studio --open",
        lint: "spec gen && bos types gen && eslint .",
        typecheck:
          "spec gen && bos types gen && bos build --dry-run && tsc --noEmit && pnpm --dir api run typecheck && pnpm --dir ui run typecheck",
        postinstall: "vibestack link",
      },
      dependencies: {
        "@opentelemetry/api": "catalog:",
        "every-plugin": "catalog:",
        "everything-dev": "catalog:",
        vibestack: plan.vibestackVersion,
      },
      devDependencies: {
        "@eslint/js": "^10.0.1",
        "@types/node": "catalog:",
        eslint: "^10.14.0",
        typescript: "catalog:",
        "typescript-eslint": "^8.72.2",
      },
    }),
    "pnpm-workspace.yaml": EVERYTHING_DEV_CATALOG,
    "eslint.config.js": `${TS_ESLINT_CONFIG_JS.replace(
      "export default vibestackConfig({",
      "export default [\n  { ignores: [\"ui/src/**/*.gen.ts\"] },\n  ...vibestackConfig({",
    ).replace(
      "plugins: { js, tseslint },",
      'plugins: { js, tseslint },\n  own: ["api/**", "ui/**"],',
    ).replace(
      "});",
      "}),\n];",
    )}`,
    "tsconfig.json": buildNodeTsconfig(["bos.app.ts"]),
    "bos.app.ts": buildBosApp(plan.projectName, area),
    "vibestack.json": json({
      mode: "typescript",
      stages: { types: "tsc", tests: "vitest", explore: "skip" },
      spec: {
        owners: {
          [area]: {
            dir: "api",
            lang: "ts",
            runtime: "effect",
            faces: { effect: true, react: false },
          },
          ui: {
            dir: "ui",
            lang: "ts",
            runtime: "effect",
            faces: { effect: false, react: true },
          },
        },
      },
    }),
    "spec/index.md": `# Counter service

A count that a client moves through the app's typed API. Counts are whole
numbers, one counter per ${plan.projectName}. The stories and rules live in
[counter](counter/index.md).
`,
    [`spec/${area}/index.md`]: buildCounterSpec(plan.projectName),
    ...buildApiFiles(area),
    ...buildUiFiles(area),
    "README.md": buildReadme(plan.projectName),
  });
}
