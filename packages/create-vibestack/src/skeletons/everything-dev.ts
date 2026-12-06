import type { ScaffoldPlan } from "../plan.ts";
import { BASE_TSCONFIG, DEFAULT_GITIGNORE, TS_ESLINT_CONFIG_JS, baseCheckWorkflow, json, toIdent, writeFiles } from "./shared.ts";

const EVERYTHING_DEV_PINS = {
  orpcContract: "^1.12.0",
  orpcServer: "^1.12.0",
  betterAuth: "^1.2.0",
  pglite: "^0.3.0",
  tanstackRouter: "^1.114.0",
  tanstackQuery: "^5.74.0",
  effect: "4.1.1",
  effectVitest: "4.1.1",
  react: "^19.3.1",
  reactDom: "^19.3.1",
  typesReact: "^19.3.0",
  typesReactDom: "^19.3.0",
  typescript: "^6.0.3",
  vite: "8.3.5",
  vitest: "5.1.0",
} as const;

function toSpecArea(projectName: string): string {
  const camel = toIdent(projectName).replace(/_([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
  return /^[a-z][A-Za-z0-9]*$/.test(camel) ? camel : "plugin";
}

function buildPluginSpec(projectName: string, area: string): string {
  return `# ${projectName}

Verified \`everything.dev\` plugin state machine, oRPC contract procedures, and UI mount routes.

## Story: Manage plugin counter

> As an authenticated organization member, I want to increment the plugin counter, and as an org admin, I want to reset it, while public readers can inspect the current value.

### A plugin holds its counter value and admits callers by role

\`\`\`quint
import plugin.* from "../everything/plugin"

type Role = Anonymous | Member | Admin
type State = { value: int }

pure val initial: State = { value: 0 }
pure val amountValues = Set(1, 2)
\`\`\`

### Members and admins can increment by a positive amount, and only admins can reset

\`\`\`quint
pure def canIncrement(s: State, amount: int, by: Role): bool =
  amount > 0 and (by == Member or by == Admin)

pure def increment(s: State, amount: int, by: Role): State =
  { value: s.value + amount }

pure def canReset(s: State, by: Role): bool =
  s.value > 0 and by == Admin

pure def reset(s: State, by: Role): State =
  { value: 0 }
\`\`\`

### The counter is never negative

\`\`\`quint
pure def alwaysNonNegative(s: State): bool = s.value >= 0
\`\`\`

### The counter can reach two

\`\`\`quint
pure def sometimesReachedTwo(s: State): bool = s.value >= 2
\`\`\`

### oRPC procedures and UI mount routes

\`\`\`quint
pure val getEndpoint: EveryEndpoint = {
  procedure: "${area}.get",
  does: "",
  auth: Public,
  machine: reflected,
}

pure val incrementEndpoint: EveryEndpoint = {
  procedure: "${area}.increment",
  does: "increment",
  auth: Role("Member"),
  machine: reflected,
}

pure val resetEndpoint: EveryEndpoint = {
  procedure: "${area}.reset",
  does: "reset",
  auth: OrgRole("Admin"),
  machine: reflected,
}

pure val rootMount: EveryMount = {
  route: "/${projectName}",
  plugin: "${projectName}",
  auth: Authenticated,
  machine: reflected,
}
\`\`\`
`;
}

function buildAuthTs(area: string): string {
  return `// spec/${area}/index.md, "A plugin holds its counter value and admits callers by role"
import { authenticated, type Sender } from "../gen/_machine.ts";
import type { Role } from "../gen/${area}.effect.ts";

export interface BetterAuthSession {
  readonly user: {
    readonly id: string;
    readonly role?: string | null;
  };
  readonly activeOrganizationRole?: string | null;
}

export interface PluginAuthContext {
  readonly session: BetterAuthSession | null;
}

export function resolveSender(context: PluginAuthContext): Sender<Role> {
  const session = context.session;
  if (!session) {
    return authenticated("Anonymous");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  if (role === "admin" || role === "owner") {
    return authenticated("Admin");
  }
  return authenticated("Member");
}

export function requireMember(context: PluginAuthContext): Sender<"Member" | "Admin"> {
  const session = context.session;
  if (!session) {
    throw new Error("Unauthorized: verified Better Auth session required.");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  return role === "admin" || role === "owner" ? authenticated("Admin") : authenticated("Member");
}

export function requireAdmin(context: PluginAuthContext): Sender<"Admin"> {
  const session = context.session;
  if (!session) {
    throw new Error("Unauthorized: verified Better Auth session required.");
  }
  const role = session.activeOrganizationRole ?? session.user.role;
  if (role !== "admin" && role !== "owner") {
    throw new Error("Forbidden: Admin organization role required.");
  }
  return authenticated("Admin");
}
`;
}

function buildPluginTs(projectName: string, area: string): string {
  return `// spec/${area}/index.md, "Story: Manage plugin counter"
import { oc } from "@orpc/contract";
import { Data, Effect, Layer } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import {
  Machine,
  NotAState,
  StandardJsonSchemas,
  StandardSchemas,
  decodeState,
  initial,
  machineOver,
  type State,
} from "../gen/${area}.effect.ts";
import { bindEveryEndpoints, EVERY_ENDPOINTS, EVERY_MOUNTS } from "../gen/${area}.kinds.ts";
import { requireAdmin, requireMember, type PluginAuthContext } from "./auth.ts";

export class StorageCorruptionError extends Data.TaggedError("StorageCorruptionError")<{
  readonly key: string;
  readonly cause: NotAState;
}> {}

export interface PluginStateStore {
  readonly readRaw: (key: string) => Effect.Effect<string | undefined>;
  readonly writeRaw: (key: string, serialized: string) => Effect.Effect<void>;
}

export const procedures = bindEveryEndpoints({
  "${area}.get": oc.output(StandardSchemas.State),
  "${area}.increment": oc.input(StandardSchemas.Event).output(StandardSchemas.State),
  "${area}.reset": oc.output(StandardSchemas.State),
});

export const contract = {
  get: procedures["${area}.get"],
  increment: procedures["${area}.increment"],
  reset: procedures["${area}.reset"],
} as const;

export { EVERY_ENDPOINTS, EVERY_MOUNTS };
export const openApiSchemas = StandardJsonSchemas;

export function makeSerializedMachineLayer(
  key: string,
  store: PluginStateStore,
): Layer.Layer<Machine, StorageCorruptionError> {
  const load = (): Effect.Effect<State, StorageCorruptionError> =>
    Effect.gen(function* () {
      const raw = yield* store.readRaw(key);
      if (raw === undefined) return initial;
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return yield* Effect.fail(new StorageCorruptionError({ key, cause: new NotAState({ input: raw }) }));
      }
      return yield* decodeState(parsed).pipe(
        Effect.mapError((cause) => new StorageCorruptionError({ key, cause })),
      );
    });

  const keep = (next: State): Effect.Effect<void> => store.writeRaw(key, JSON.stringify(next));
  return Layer.effect(Machine, machineOver(load, keep));
}

export function keyValueStateStore(kv: KeyValueStore.KeyValueStore): PluginStateStore {
  return {
    readRaw: (key) => kv.get(key).pipe(Effect.orDie),
    writeRaw: (key, serialized) => kv.set(key, serialized).pipe(Effect.orDie),
  };
}

export interface DefineEveryPluginOptions {
  readonly key?: string;
  readonly store: PluginStateStore;
}

export function defineEveryPlugin(options: DefineEveryPluginOptions) {
  const layer = makeSerializedMachineLayer(options.key ?? "${area}", options.store);
  const run = <A, E>(effect: Effect.Effect<A, E, Machine>) => Effect.provide(effect, layer);

  return {
    name: "${projectName}",
    contract,
    openApiSchemas,
    layer,
    handlers: {
      get: () =>
        run(
          Effect.gen(function* () {
            const machine = yield* Machine;
            return yield* machine.get;
          }),
        ),
      increment: (input: unknown, context: PluginAuthContext) =>
        run(
          Effect.gen(function* () {
            const sender = requireMember(context);
            const machine = yield* Machine;
            return yield* machine.receive(input, sender);
          }),
        ),
      reset: (context: PluginAuthContext) =>
        run(
          Effect.gen(function* () {
            const sender = requireAdmin(context);
            const machine = yield* Machine;
            return yield* machine.send({ type: "reset" }, sender);
          }),
        ),
    },
  };
}
`;
}

function buildPluginServerTs(projectName: string, area: string): string {
  return `// spec/${area}/index.md, "oRPC procedures and UI mount routes"
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function isLocalAddress(address: string | undefined): boolean {
  const normalized = (address ?? "").replace(/^::ffff:/, "");
  if (normalized === "::1" || normalized.startsWith("127.")) return true;
  return Object.values(os.networkInterfaces()).some((entries) =>
    (entries ?? []).some((entry) => entry.address === normalized),
  );
}

function isAllowedAppDirRequest(req: IncomingMessage): boolean {
  if (req.method !== "GET") return false;
  if (req.headers.origin !== undefined) return false;
  const secFetch = req.headers["sec-fetch-site"];
  if (secFetch !== undefined && secFetch !== "none") return false;
  const hostName = URL.parse(\`http://\${req.headers.host ?? ""}\`)?.hostname.replace(/^\\[(.*)\\]$/, "$1") ?? "";
  if (hostName !== "localhost" && net.isIP(hostName) === 0) return false;
  return isLocalAddress(req.socket.remoteAddress);
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": String(Buffer.byteLength(payload)),
  });
  res.end(payload);
}

export function createPluginServer(): http.Server {
  return http.createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    if (pathname === "/__vibestack/app-dir") {
      if (!isAllowedAppDirRequest(req)) {
        sendJson(res, 404, { ok: false });
        return;
      }
      sendJson(res, 200, { root: PLUGIN_ROOT, name: "${projectName}", lang: "ts" });
      return;
    }
    if (pathname === "/health") {
      sendJson(res, 200, { ok: true, plugin: "${projectName}" });
      return;
    }
    sendJson(res, 404, { ok: false });
  });
}

const isEntrypoint = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  const host = process.env.HOST ?? "127.0.0.1";
  const port = Number(process.env.PORT ?? 5173);
  const server = createPluginServer();
  server.listen(port, host, () => {
    const announceHost = host === "0.0.0.0" ? "127.0.0.1" : host;
    process.stdout.write(\`Local: http://\${announceHost}:\${port}\\n\`);
  });
}
`;
}

function buildPackPluginScript(pluginDir: string): string {
  return `import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "${pluginDir}", "src", "bos.app.ts");
if (!fs.existsSync(manifestPath)) {
  throw new Error(\`Missing plugin manifest at \${manifestPath}\`);
}
const mod = await import(pathToFileURL(manifestPath).href);
const manifest = mod.bosApp;
if (!manifest || typeof manifest.id !== "string" || !Array.isArray(manifest.mounts) || manifest.mounts.length === 0) {
  throw new Error("Invalid bosApp manifest: expected id and non-empty mounts.");
}
process.stdout.write(\`\${JSON.stringify({ ok: true, id: manifest.id, mounts: manifest.mounts.length })}\\n\`);
`;
}

function buildPluginUiAndTests(projectName: string, area: string): {
  readonly bosAppTs: string;
  readonly uiAppTsx: string;
  readonly driverTs: string;
  readonly testTs: string;
} {
  return {
    bosAppTs: `// spec/${area}/index.md, "oRPC procedures and UI mount routes"
import { assertEveryMounts, EVERY_ENDPOINTS, EVERY_MOUNTS } from "../gen/${area}.kinds.ts";
import { contract, openApiSchemas } from "./plugin.ts";

export const bosApp = {
  id: "${projectName}",
  mountRoute: "/${projectName}",
  mounts: assertEveryMounts([
    {
      route: "/${projectName}",
      plugin: "${projectName}",
      auth: "Authenticated",
    },
  ]),
  endpoints: EVERY_ENDPOINTS,
  declaredMounts: EVERY_MOUNTS,
  contract,
  openApiSchemas,
} as const;
`,
    uiAppTsx: `// spec/${area}/index.md, "Story: Manage plugin counter"
import type { ManagedRuntime } from "effect";
import type { Machine } from "../gen/${area}.effect.ts";
import { useMachine } from "../gen/${area}.react.ts";

export interface PluginAppProps {
  readonly runtime: ManagedRuntime.ManagedRuntime<Machine, unknown>;
  readonly onIncrement: () => Promise<void>;
  readonly onReset: () => Promise<void>;
}

export function PluginApp({ runtime, onIncrement, onReset }: PluginAppProps) {
  const { state, cause, can } = useMachine(runtime);
  if (cause) return <p role="alert">Stored plugin state is corrupted.</p>;
  if (!state) return null;

  return (
    <section>
      <h1>${projectName}</h1>
      <output aria-label="Plugin Counter">{state.value}</output>
      <div>
        <button type="button" disabled={!can({ type: "increment", amount: 1 }, "Member")} onClick={() => { void onIncrement(); }}>
          Increment
        </button>
        <button type="button" disabled={!can({ type: "reset" }, "Admin")} onClick={() => { void onReset(); }}>
          Reset
        </button>
      </div>
    </section>
  );
}
`,
    driverTs: `// spec/${area}/index.md, "Story: Manage plugin counter"
import { Effect } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import { effectDriver } from "vibestack/testing";
import type { Event, State } from "../../gen/${area}.ts";
import type { PluginAuthContext } from "../../src/auth.ts";
import { defineEveryPlugin, keyValueStateStore } from "../../src/plugin.ts";

function authForRole(by: unknown): PluginAuthContext {
  if (by === "Admin") return { session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" } };
  if (by === "Member") return { session: { user: { id: "u-member" }, activeOrganizationRole: "member" } };
  return { session: null };
}

const refused = () => Effect.succeed("refused" as const);

const receive = (key: string, input: unknown, by?: unknown) =>
  Effect.gen(function* () {
    const kv = yield* KeyValueStore.KeyValueStore;
    const plugin = defineEveryPlugin({ key: \`${area}:\${key}\`, store: keyValueStateStore(kv) });
    const auth = authForRole(by);
    const event = input as { readonly type?: string };
    const call = event?.type === "reset"
      ? Effect.suspend(() => plugin.handlers.reset(auth))
      : Effect.suspend(() => plugin.handlers.increment(input, auth));
    return yield* call.pipe(
      Effect.as("accepted" as const),
      Effect.catchTags({ Rejected: refused, NotAnEvent: refused }),
      Effect.catchDefect(() => refused()),
    );
  });

const observe = (key: string) =>
  Effect.gen(function* () {
    const kv = yield* KeyValueStore.KeyValueStore;
    const plugin = defineEveryPlugin({ key: \`${area}:\${key}\`, store: keyValueStateStore(kv) });
    return yield* plugin.handlers.get();
  });

export const driver = effectDriver<Event, State, KeyValueStore.KeyValueStore, unknown>(
  KeyValueStore.layerMemory,
  { dispatch: receive, receive, observe },
);
`,
    testTs: `// spec/${area}/index.md, "Story: Manage plugin counter"
import { it } from "@effect/vitest";
import { Effect } from "effect";
import { describe, expect } from "vitest";
import { defineEveryPlugin } from "../src/plugin.ts";

describe("${projectName} everything.dev plugin", () => {
  it.effect("propagates NotAState as StorageCorruptionError instead of wiping corrupted state", () =>
    Effect.gen(function* () {
      const store = {
        readRaw: () => Effect.succeed("{not valid json"),
        writeRaw: () => Effect.void,
      };
      const plugin = defineEveryPlugin({ key: "${area}", store });
      const exit = yield* Effect.exit(plugin.handlers.get());
      expect(exit._tag).toBe("Failure");
    }),
  );
});
`,
  };
}

export function scaffoldEverythingDev(plan: ScaffoldPlan): void {
  const area = toSpecArea(plan.projectName);
  const pluginDir = `plugins/${plan.projectName}`;
  const uiAndTests = buildPluginUiAndTests(plan.projectName, area);

  writeFiles(plan.targetDir, {
    ".gitignore": DEFAULT_GITIGNORE,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      extraSpecCachePaths: ["plugins/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - plugins/*\n",
    "eslint.config.js": TS_ESLINT_CONFIG_JS,
    "tsconfig.json": BASE_TSCONFIG,
    "vibestack.json": json({
      defaults: { lang: "ts", runtime: "effect" },
      spec: {
        owners: {
          [area]: {
            dir: pluginDir,
            lang: "ts",
            runtime: "effect",
            faces: { effect: true, react: true },
          },
        },
      },
      studio: { dev: "pnpm dev:bos" },
    }),
    "package.json": json({
      name: plan.projectName,
      private: true,
      type: "module",
      engines: { node: ">=26" },
      packageManager: "pnpm@10.24.0",
      scripts: {
        "dev:bos": `pnpm --filter @every/${plan.projectName} dev`,
        dev: "pnpm dev:bos",
        build: `pnpm --filter @every/${plan.projectName} build`,
        "pack:plugin": "pnpm build && node --experimental-strip-types scripts/pack-plugin.mjs",
        package: "vibestack package",
        check: "spec check",
        gen: "spec gen",
        accept: "spec accept",
        studio: "spec studio --open",
        lint: "eslint .",
        typecheck: `pnpm --filter @every/${plan.projectName} typecheck`,
        test: `pnpm --filter @every/${plan.projectName} test`,
        postinstall: "vibestack link",
      },
      devDependencies: {
        "@effect/vitest": EVERYTHING_DEV_PINS.effectVitest,
        "@eslint/js": "^10.0.1",
        "@types/node": "^26.6.6",
        effect: EVERYTHING_DEV_PINS.effect,
        eslint: "^10.14.0",
        typescript: EVERYTHING_DEV_PINS.typescript,
        "typescript-eslint": "^8.72.2",
        vibestack: plan.vibestackVersion,
        vitest: EVERYTHING_DEV_PINS.vitest,
      },
    }),
    "spec/index.md": `# Product\n\n- [${plan.projectName}](./${area}/)\n`,
    [`spec/${area}/index.md`]: buildPluginSpec(plan.projectName, area),
    [`${pluginDir}/package.json`]: json({
      name: `@every/${plan.projectName}`,
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "vite",
        build: "tsc --noEmit -p tsconfig.json",
        typecheck: "tsc --noEmit -p tsconfig.json",
        test: "vitest run",
      },
      dependencies: {
        "@electric-sql/pglite": EVERYTHING_DEV_PINS.pglite,
        "@orpc/contract": EVERYTHING_DEV_PINS.orpcContract,
        "@orpc/server": EVERYTHING_DEV_PINS.orpcServer,
        "@tanstack/react-query": EVERYTHING_DEV_PINS.tanstackQuery,
        "@tanstack/react-router": EVERYTHING_DEV_PINS.tanstackRouter,
        "better-auth": EVERYTHING_DEV_PINS.betterAuth,
        effect: EVERYTHING_DEV_PINS.effect,
        react: EVERYTHING_DEV_PINS.react,
        "react-dom": EVERYTHING_DEV_PINS.reactDom,
      },
      devDependencies: {
        "@effect/vitest": EVERYTHING_DEV_PINS.effectVitest,
        "@types/node": "^26.6.6",
        "@types/react": EVERYTHING_DEV_PINS.typesReact,
        "@types/react-dom": EVERYTHING_DEV_PINS.typesReactDom,
        typescript: EVERYTHING_DEV_PINS.typescript,
        vibestack: plan.vibestackVersion,
        vite: EVERYTHING_DEV_PINS.vite,
        vitest: EVERYTHING_DEV_PINS.vitest,
      },
    }),
    [`${pluginDir}/tsconfig.json`]: json({
      extends: "../../tsconfig.json",
      include: ["src", "ui", "test", "gen"],
    }),
    [`${pluginDir}/vitest.config.ts`]: `import { project } from "vibestack/testing/vitest";\n\nexport default project({ root: import.meta.dirname });\n`,
    [`${pluginDir}/src/auth.ts`]: buildAuthTs(area),
    [`${pluginDir}/src/plugin.ts`]: buildPluginTs(plan.projectName, area),
    [`${pluginDir}/src/bos.app.ts`]: uiAndTests.bosAppTs,
    [`${pluginDir}/src/server.ts`]: buildPluginServerTs(plan.projectName, area),
    [`${pluginDir}/ui/App.tsx`]: uiAndTests.uiAppTsx,
    [`${pluginDir}/test/drivers/${area}.ts`]: uiAndTests.driverTs,
    [`${pluginDir}/test/${area}.test.ts`]: uiAndTests.testTs,
    "scripts/pack-plugin.mjs": buildPackPluginScript(pluginDir),
    Dockerfile: `FROM node:26-slim AS runtime
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.24.0 --activate
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY ${pluginDir} ./${pluginDir}
COPY scripts ./scripts
RUN pnpm install --no-frozen-lockfile && pnpm build
USER node
EXPOSE 5173
CMD ["node", "--experimental-strip-types", "${pluginDir}/src/server.ts"]
`,
    "README.md": `# ${plan.projectName}\n\nVerified \`everything.dev\` plugin built with Vibestack.\n\n- Canonical \`gen/${area}.effect.ts\` + Standard Schema v1 (\`StandardSchemas\` / \`StandardJsonSchemas\`, zero Zod)\n- Exhaustive compile-time oRPC & UI mount bindings via \`gen/${area}.kinds.ts\` (\`bindEveryEndpoints\` / \`assertEveryMounts\`)\n- Verified Better Auth session -> \`Sender<Role>\` adapter in \`${pluginDir}/src/auth.ts\`\n- Serialized \`Machine\` with strict \`NotAState\` propagation (\`StorageCorruptionError\`)\n- Upstream custom target kit handoff: \`create-vibestack my-plugin --target npm:@everything-dev/vibestack-target --allow-external\`\n`,
  });
}
