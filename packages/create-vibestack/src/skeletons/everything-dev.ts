// --target everything-dev: the app shell is everything.dev's own `bos init` (../everything-dev/bos-init.ts); this file
// is the vibestack overlay laid over it. The overlay adds the counter spec, its proved machine's home (api/gen/), the
// service, layer, driver and journey test that hold the API to it, a page that drives it, and the spec-gen-wrapped
// scripts; it edits the shell's files only by small anchored inserts, so `bos sync` sees them as local edits, and
// fails loudly (nothing written) when the shell has moved under it.
import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import {
  type BosInitRunner,
  EverythingDevError,
  runBosInit,
  stageEverythingDevShell,
} from "../everything-dev/bos-init.ts";
import { baseCheckWorkflow, json } from "./shared.ts";

const AREA = "counter";

/** The first line of each code file the overlay writes: the story it implements. */
const STORY_CITATION = `// spec/${AREA}/index.md, "Story: Manage the counter"`;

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

\`\`\`rules
Value maxCount equals 10.

Record Counter has count of integer.
\`\`\`

### A counter starts at zero and moves one step at a time

The service starts fresh at zero. Increment, decrement and reset each move
the count by one step; nothing else changes it.

\`\`\`rules
Value initial of Counter equals { count set to 0 }.

Compute increment(c of Counter) returning Counter using { count set to c.count plus 1 }.
Compute decrement(c of Counter) returning Counter using { count set to c.count minus 1 }.
Compute reset(c of Counter) returning Counter using { count set to 0 }.
\`\`\`

### Only a counter below its maximum can be incremented, only a positive one decremented, and only a nonzero one reset

\`\`\`rules
Check canIncrement(c of Counter) when c.count is less than maxCount.
Check canDecrement(c of Counter) when c.count is greater than 0.
Check canReset(c of Counter) when c.count is greater than 0.
\`\`\`

### A count stays between zero and its maximum

\`\`\`rules
Check inRange(c of Counter) when c.count is at least 0 and c.count is at most maxCount.
\`\`\`
`;
}

function buildCounterContract(): string {
  return `${STORY_CITATION}
import { oc } from "@orpc/contract";
import { BAD_REQUEST } from "every-plugin/errors";
import { z } from "zod";

const Count = z.object({ count: z.number().int() });

/** The counter's routes; ../contract.ts spreads them into the app's contract. */
export const counterContract = {
  status: oc.route({ method: "GET", path: "/counter" }).output(Count),

  increment: oc
    .route({ method: "POST", path: "/counter/increment" })
    .output(Count)
    .errors({ BAD_REQUEST }),

  decrement: oc
    .route({ method: "POST", path: "/counter/decrement" })
    .output(Count)
    .errors({ BAD_REQUEST }),

  reset: oc.route({ method: "POST", path: "/counter/reset" }).output(Count).errors({ BAD_REQUEST }),
};
`;
}

function buildCounterService(): string {
  return `${STORY_CITATION}
import type { PGlite } from "@electric-sql/pglite";
import { ORPCError } from "@orpc/server";
import { Context, Effect, Semaphore } from "effect";
import * as machine from "../../gen/counter.ts";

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
  // One event at a time: two requests that read the same count must not both write the next one.
  const oneAtATime = Semaphore.makeUnsafe(1);

  const load: Effect.Effect<machine.Counter> = Effect.gen(function* () {
    const rows = yield* Effect.promise(() =>
      db.query<{ state: unknown }>("SELECT state FROM counter WHERE key = $1", ["counter"]),
    );
    const stored = rows.rows[0]?.state;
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

  const apply = (event: machine.Event) =>
    oneAtATime.withPermit(
      Effect.gen(function* () {
        const current = yield* load;
        if (!machine.enabled(current, event)) {
          return yield* Effect.fail(refusedBy(event));
        }
        const next = machine.step(current, event);
        yield* persist(next);
        return { count: next.count };
      }),
    );

  return {
    status: Effect.map(load, (state) => ({ count: state.count })),
    dispatch: apply,
    receive: (raw) =>
      Effect.suspend(() => {
        const event = machine.parseEvent(raw);
        return event === undefined ? Effect.fail(malformed()) : apply(event);
      }),
  };
};
`;
}

function buildCounterLayer(): string {
  return `${STORY_CITATION}
import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { CounterService, makeCounterMachine } from "./service.ts";

/**
 * The counter's storage: its own PGlite database, in memory or in the data directory \`url\` names
 * (COUNTER_DATABASE_URL), opened when the plugin starts and closed when it stops.
 */
export const CounterLive = (url: string) =>
  Layer.effect(
    CounterService,
    Effect.gen(function* () {
      const db = yield* Effect.acquireRelease(
        Effect.sync(() => (url === ":memory:" ? new PGlite() : new PGlite(url))),
        (db) => Effect.promise(() => db.close().catch(() => undefined)),
      );
      yield* Effect.promise(() =>
        db.exec("CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB)"),
      );
      return makeCounterMachine(db);
    }),
  );
`;
}

function buildApiTest(): string {
  return `${STORY_CITATION}
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { CounterLive } from "../src/counter/layer.ts";
import { CounterService } from "../src/counter/service.ts";

const journey = Effect.gen(function* () {
  const counter = yield* CounterService;
  const move = (type: "increment" | "decrement" | "reset") =>
    Effect.match(counter.dispatch({ type }), {
      onFailure: (refused) => refused.message,
      onSuccess: ({ count }) => count,
    });

  expect(yield* counter.status).toEqual({ count: 0 });
  expect(yield* move("decrement")).toBe("Refused by the rules: decrement");
  expect(yield* move("reset")).toBe("Refused by the rules: reset");

  expect(yield* move("increment")).toBe(1);
  expect(yield* move("increment")).toBe(2);
  expect(yield* move("decrement")).toBe(1);

  for (let count = 2; count <= 10; count += 1) {
    expect(yield* move("increment")).toBe(count);
  }
  expect(yield* move("increment")).toBe("Refused by the rules: increment");
  expect(yield* counter.status).toEqual({ count: 10 });

  expect(yield* move("reset")).toBe(0);
  expect(yield* counter.status).toEqual({ count: 0 });

  // Requests at once each move the count: none reads a count another is about to change.
  const together = yield* Effect.all([move("increment"), move("increment"), move("increment")], {
    concurrency: "unbounded",
  });
  expect([...together].sort()).toEqual([1, 2, 3]);
  expect(yield* counter.status).toEqual({ count: 3 });
});

describe("Counter service", () => {
  it("the counter journey", async () => {
    await Effect.runPromise(journey.pipe(Effect.provide(CounterLive(":memory:"))));
  });
});
`;
}

function buildDriver(): string {
  return `${STORY_CITATION}
import { PGlite } from "@electric-sql/pglite";
import { Effect, Layer } from "effect";
import { effectDriver } from "vibestack/testing/conformance";
import type { Options } from "../../gen/${AREA}.conformance.ts";
import type { Counter, Event } from "../../gen/${AREA}.ts";
import { CounterService, makeCounterMachine } from "../../src/counter/service.ts";

// One database for the whole run, emptied for each trace: PGlite takes most of a second to start.
const db = new PGlite();
const CounterFresh = Layer.effect(
  CounterService,
  Effect.promise(async () => {
    await db.exec(
      "CREATE TABLE IF NOT EXISTS counter (key TEXT PRIMARY KEY, state JSONB); DELETE FROM counter",
    );
    return makeCounterMachine(db);
  }),
);

const refused = () => Effect.succeed("refused" as const);

export const driver = effectDriver<Event, Counter | null, CounterService, never>(CounterFresh, {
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

export const options: Options<Counter | null> = { keys: ["${AREA}"], view: (c) => c };
`;
}

function buildUiCounterRoute(): string {
  return `${STORY_CITATION}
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

function buildVibestackDoc(projectName: string): string {
  return `# ${projectName}: the vibestack overlay

This app's shell (\`bos.app.ts\`, \`api/\`, \`ui/\`, the host and its tooling) is
everything.dev's own \`bos init\` starter; its README and AGENTS.md are the
framework's. create-vibestack laid a vibestack overlay over it: a business core
that is a spec, a machine generated, simulated and proved from it, and an API
that can only do what the spec's rules allow.

## What the overlay added

- \`spec/counter/index.md\`: the counter's story and rules.
- \`vibestack.json\`: the spec's owner is the \`api\` workspace, so \`spec gen\`
  writes the machine to \`api/gen/\` (never edited, not committed).
- \`api/src/counter/\`: \`contract.ts\` (its routes, spread into
  \`api/src/contract.ts\`), \`service.ts\` (each event goes through the
  machine's \`enabled\` guard and \`step\`; a refusal is a typed \`BAD_REQUEST\`),
  and \`layer.ts\` (its PGlite storage, provided from \`api/src/index.ts\`).
- \`api/test/counter.test.ts\` (the story's journey) and
  \`api/test/drivers/counter.ts\` (the conformance driver \`pnpm check\` runs
  the spec's traces through).
- \`ui/src/routes/_public/counter.tsx\`: a page at \`/counter\`.
- \`.github/workflows/check.yml\`, and these scripts: \`check\`, \`gen\`,
  \`accept\`, \`new\`, \`studio\`, \`vibestack:link\`; \`dev\` (and its
  variants), \`build\`, \`deploy\` and \`start\` run \`spec gen\` first. The shell's own \`typecheck\`
  is kept as \`typecheck:bos\`.

## What it changed in the shell's files

Small inserts, so \`bos sync\` and \`bos upgrade\` see them as local edits:

- \`bos.app.ts\`: \`path: "api"\` and \`ui: { path: "ui" }\`, so bos serves and
  types this app's own api and ui. The overlay keeps existing mounts and adds
  any missing ones.
- \`api/src/contract.ts\`: \`...counterContract\` in the router.
- \`api/src/index.ts\`: the \`COUNTER_DATABASE_URL\` secret (default
  \`:memory:\`), \`CounterLive\` merged into the layer \`initialize\` returns,
  and the four counter handlers in \`createRouter\`.
- \`api/tsconfig.json\`: \`test/\` and \`gen/\`, and \`.ts\` import extensions
  (vibestack's generated code uses them); \`api/vitest.config.ts\`: \`test/\`.
- \`package.json\`: the scripts above, and the \`vibestack\` dependency.

\`pnpm typecheck\` generates the spec's code and bos's types, then checks the api
workspace, where the spec's code lives. The
shell's own typecheck, ui included, is \`pnpm run typecheck:bos\`; on
everything.dev 2.0.0-rc.48 its simple starter still links to routes it pruned
(\`/settings\`, \`/orgs\`, \`/docs\`, \`/dashboard\`), which the ui type-check
reports.

\`pnpm lint\` is the shell's Biome. vibestack's ESLint rules are not set up
here: they run on typescript-eslint, which does not support TypeScript 7, the
compiler everything.dev uses.

A \`bos upgrade\` that puts the template's version of one of these files back
(it keeps yours under \`.bos/sync-backup/\`) drops that piece of the counter's
wiring; put it back from the backup.

## Before deploying

- Put your own \`account\` and \`domain\` in \`bos.app.ts\`; the scaffold uses the
  placeholder account \`dev.everything.near\`, and \`repository\` names
  everything.dev's own.
- Add \`COUNTER_DATABASE_URL\` to \`api.secrets\` in \`bos.app.ts\` and set it, or
  the deployed counter keeps its count in memory.

## After cloning

The workspace sets \`ignoreScripts: true\`, so no \`postinstall\` runs: after
\`pnpm install\`, run \`pnpm run vibestack:link\` once. \`api/gen/\` and the
types bos generates are not committed: \`pnpm gen\` and \`pnpm run types:gen\`
write them (\`pnpm typecheck\`, \`pnpm dev\` and \`pnpm check\` do it for you; run
\`pnpm gen\` before \`pnpm test\` on a fresh clone).
`;
}

/** The files the overlay adds; a shell that already has one of them is refused rather than overwritten. */
function overlayFiles(plan: ScaffoldPlan): Record<string, string> {
  return {
    "spec/index.md": `# Counter service

A count that a client moves through the app's typed API. Counts are whole
numbers, one counter per ${plan.projectName}. The stories and rules live in
[counter](counter/index.md).
`,
    [`spec/${AREA}/index.md`]: buildCounterSpec(plan.projectName),
    // The shell's .gitignore leaves out every *.md it does not list; the spec is committed.
    "spec/.gitignore": "!*.md\n",
    "vibestack.json": json({
      mode: "typescript",
      stages: { types: "tsc", tests: "vitest", explore: "skip" },
      spec: {
        owners: {
          [AREA]: {
            dir: "api",
            lang: "ts",
            runtime: "effect",
            faces: { effect: true, react: false },
          },
        },
      },
    }),
    "api/.gitignore": "gen/\n.spec-cache/\n",
    "api/src/counter/contract.ts": buildCounterContract(),
    "api/src/counter/service.ts": buildCounterService(),
    "api/src/counter/layer.ts": buildCounterLayer(),
    "api/test/counter.test.ts": buildApiTest(),
    [`api/test/drivers/${AREA}.ts`]: buildDriver(),
    "ui/src/routes/_public/counter.tsx": buildUiCounterRoute(),
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      extraSpecCachePaths: ["api/.spec-cache"],
      // The api reads the auth and plugin types bos generates, which git ignores.
      beforeCheck: ["pnpm run types:gen"],
    }),
    "docs/vibestack.md": buildVibestackDoc(plan.projectName),
  };
}

function anchorMissing(release: string, file: string, anchor: string): EverythingDevError {
  return new EverythingDevError(
    `everything.dev ${release} changed ${file}, so the counter overlay cannot attach to it (expected exactly one ${JSON.stringify(anchor)}). Report it at https://github.com/SlopDotCash/vibestack/issues.`,
  );
}

/** `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place. */
function atAnchor(source: string, anchor: string, edit: { readonly insert: string } | { readonly replace: string }, fail: () => Error): string {
  const at = source.indexOf(anchor);
  if (at < 0 || source.indexOf(anchor, at + 1) >= 0) throw fail();
  const end = at + anchor.length;
  return "insert" in edit ? source.slice(0, end) + edit.insert + source.slice(end) : source.slice(0, at) + edit.replace + source.slice(end);
}

/** `source` with `line` added after its last top-level import declaration. */
function afterImports(source: string, line: string, fail: () => Error): string {
  const imports = [...source.matchAll(/^import\b[^;]*?(?:from\s+)?["'][^"']+["'];[ \t]*$/gms)];
  const last = imports.at(-1);
  if (last === undefined) throw fail();
  const end = last.index + last[0].length;
  return `${source.slice(0, end)}\n${line}${source.slice(end)}`;
}

const CONTRACT_ROUTER = "export const contract = oc.router({\n";

/** api/src/contract.ts with the counter's routes spread into the app's router. Already patched: unchanged. */
export function patchApiContract(source: string, release = "the shell"): string {
  if (source.includes("./counter/contract")) return source;
  const fail = (anchor: string) => () => anchorMissing(release, "api/src/contract.ts", anchor);
  const routed = atAnchor(source, CONTRACT_ROUTER, { insert: "  ...counterContract,\n" }, fail(CONTRACT_ROUTER));
  return afterImports(routed, 'import { counterContract } from "./counter/contract";', fail("import"));
}

const INDEX_EFFECT_IMPORT = 'import { Effect } from "effect";';
const INDEX_SECRETS = "secrets: z.object({\n";
const INDEX_LAYER = "return DatabaseLive(config);";
const INDEX_ROUTER = "createRouter: (builder) => {\n    return {\n";
const INDEX_CONTRACT_IMPORT = 'import { contract } from "./contract";\n';

const COUNTER_SECRET = `    COUNTER_DATABASE_URL: z
      .string()
      .default(":memory:")
      .describe("PGlite data directory (or :memory:) holding the counter's state."),
`;

const COUNTER_HANDLERS = `      status: builder.status.effect(function* () {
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

`;

/** api/src/index.ts with the counter's secret, layer and handlers. Already patched: unchanged. */
export function patchApiIndex(source: string, release = "the shell"): string {
  if (source.includes("./counter/service")) return source;
  const fail = (anchor: string) => () => anchorMissing(release, "api/src/index.ts", anchor);
  let out = atAnchor(source, INDEX_EFFECT_IMPORT, { replace: 'import { Effect, Layer } from "effect";' }, fail(INDEX_EFFECT_IMPORT));
  out = atAnchor(out, INDEX_SECRETS, { insert: COUNTER_SECRET }, fail(INDEX_SECRETS));
  out = atAnchor(out, INDEX_LAYER, {
    replace: "return Layer.merge(DatabaseLive(config), CounterLive(config.secrets.COUNTER_DATABASE_URL));",
  }, fail(INDEX_LAYER));
  out = atAnchor(out, INDEX_ROUTER, { insert: COUNTER_HANDLERS }, fail(INDEX_ROUTER));
  // Where the shell's sorted imports put them: after ./contract, before ./db.
  return atAnchor(out, INDEX_CONTRACT_IMPORT, {
    insert: 'import { CounterLive } from "./counter/layer";\nimport { CounterService } from "./counter/service";\n',
  }, fail(INDEX_CONTRACT_IMPORT));
}

const BOS_APP_API = "  api: {\n";
const BOS_APP_PLUGINS = "  plugins: {";

/**
 * bos.app.ts with the app's own api and ui workspaces mounted. `bos init --overrides ui,api` from everything-dev
 * 2.0.0-rc.48 leaves out their `path`, so bos would load the
 * parent app's published api and ui: `bos types gen` would read the parent's contract, and `bos dev` would serve an api
 * without the counter. Already mounted: unchanged.
 */
export function patchBosApp(source: string, release = "the shell"): string {
  const fail = (anchor: string) => () => anchorMissing(release, "bos.app.ts", anchor);
  const api = source.indexOf(BOS_APP_API);
  const apiBlock = api < 0 ? "" : source.slice(api, source.indexOf("\n  },", api));
  let out = /^\s*path:\s*["']api["']/m.test(apiBlock) ? source : atAnchor(source, BOS_APP_API, { insert: '    path: "api",\n' }, fail(BOS_APP_API));
  if (!/^ {2}ui:\s*(?:UI\()?\{/m.test(out)) {
    // Above plugins and the comment that heads them.
    const at = out.indexOf(BOS_APP_PLUGINS);
    if (at < 0 || out.indexOf(BOS_APP_PLUGINS, at + 1) >= 0) throw fail(BOS_APP_PLUGINS)();
    const lines = out.slice(0, at).split("\n");
    let head = lines.length - 1;
    while (head > 0 && /^ {2}\/\//.test(lines[head - 1] ?? "")) head -= 1;
    const before = lines.slice(0, head).join("\n");
    out = `${before}\n  // The app's own UI workspace.\n  ui: {\n    path: "ui",\n  },\n${out.slice(before.length + 1)}`;
  }
  return out;
}

const VITEST_INCLUDE = 'include: ["tests/**/*.test.ts"],';

/** api/vitest.config.ts running vibestack's test/ beside the shell's tests/. Already patched: unchanged. */
export function patchVitestConfig(source: string, release = "the shell"): string {
  if (source.includes('"test/**/*.test.ts"')) return source;
  return atAnchor(source, VITEST_INCLUDE, { replace: 'include: ["tests/**/*.test.ts", "test/**/*.test.ts"],' }, () =>
    anchorMissing(release, "api/vitest.config.ts", VITEST_INCLUDE));
}

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

function readJsonObject(file: string, rel: string, release: string): JsonObject {
  const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!isObject(parsed)) throw new EverythingDevError(`everything.dev ${release} wrote a ${rel} that is not a JSON object.`);
  return parsed;
}

/** JSON as the shell's Biome formats it: two-space indent, an array of plain values on one line when it fits in 100. */
export function biomeJson(value: unknown): string {
  return json(value).replace(/^( *)("[^"]*": )?\[\n((?:\1 {2}(?:"(?:[^"\\]|\\.)*"|-?[\d.eE+-]+|true|false|null),?\n)+)\1\]/gm, (whole, indent: string, key: string | undefined, items: string) => {
    const line = `${indent}${key ?? ""}[${items.trim().split(/,?\n\s*/).join(", ")}]`;
    return line.length <= 100 ? line : whole;
  });
}

/** api/tsconfig.json with test/ and gen/ type-checked, and the .ts-suffixed imports vibestack's generated code uses allowed. */
export function patchApiTsconfig(config: JsonObject): JsonObject {
  const include = Array.isArray(config.include) ? config.include.filter((entry): entry is string => typeof entry === "string") : [];
  const compilerOptions = isObject(config.compilerOptions) ? config.compilerOptions : {};
  return {
    ...config,
    compilerOptions: { ...compilerOptions, allowImportingTsExtensions: true },
    include: [...new Set([...include, "test/**/*", "gen/**/*"])],
  };
}

/** Root scripts that wrap the shell's: `spec gen` before its dev, build and deploy; vibestack's checks beside its own. */
export function composeRootScripts(template: Readonly<Record<string, string>>, release = "the shell"): Record<string, string> {
  const scripts: Record<string, string> = { ...template };
  for (const key of ["dev", "build", "deploy"] as const) {
    if (template[key] === undefined) {
      throw new EverythingDevError(`everything.dev ${release} has no root "${key}" script, so the overlay cannot run spec gen before it. Report it at https://github.com/SlopDotCash/vibestack/issues.`);
    }
  }
  // Whatever builds or serves the api reads its gen/, which is not committed. Not test: `spec check` runs it as its
  // tests stage, holding the lock `spec gen` would wait on.
  for (const [key, command] of Object.entries(template)) {
    if (/^(?:dev|dev:.+|build|deploy|start)$/.test(key) && !command.startsWith("spec gen && ")) scripts[key] = `spec gen && ${command}`;
  }
  const own: Record<string, string> = {
    check: "spec check",
    gen: "spec gen",
    accept: "spec accept",
    new: "spec new",
    studio: "spec studio --open",
    // The spec's code lives in api, which reads types `bos types gen` writes (git ignores them); the shell's own
    // typecheck, ui included, stays as typecheck:bos (on everything-dev 2.0.0-rc.48 its simple starter's nav still
    // links to routes the starter pruned).
    typecheck: "spec gen && pnpm run types:gen && pnpm --dir api run typecheck",
    "vibestack:link": "vibestack link",
  };
  const kept: Record<string, string> = { typecheck: "typecheck:bos" };
  for (const [key, command] of Object.entries(own)) {
    const previous = template[key];
    if (previous !== undefined && previous !== command) scripts[kept[key] ?? `${key}:bos`] = previous;
    scripts[key] = command;
  }
  return scripts;
}

/** Lays the vibestack overlay over the `bos init` shell in `shellDir`. */
export function applyEverythingDevOverlay(shellDir: string, plan: ScaffoldPlan, release: string): void {
  const files = overlayFiles(plan);
  const shipped = Object.keys(files).find((rel) => fs.existsSync(path.join(shellDir, rel)));
  if (shipped !== undefined) {
    throw new EverythingDevError(`everything.dev ${release} now ships ${shipped}, which the vibestack overlay writes; refusing to overwrite it. Report it at https://github.com/SlopDotCash/vibestack/issues.`);
  }

  const edit = (rel: string, change: (source: string) => string) => {
    const file = path.join(shellDir, rel);
    fs.writeFileSync(file, change(fs.readFileSync(file, "utf8")));
  };
  edit("bos.app.ts", (source) => patchBosApp(source, release));
  edit("api/src/contract.ts", (source) => patchApiContract(source, release));
  edit("api/src/index.ts", (source) => patchApiIndex(source, release));
  edit("api/vitest.config.ts", (source) => patchVitestConfig(source, release));

  const biomePath = path.join(shellDir, "biome.json");
  if (fs.existsSync(biomePath)) {
    const config = readJsonObject(biomePath, "biome.json", release);
    const overrides = config.overrides ?? [];
    if (!Array.isArray(overrides)) throw new EverythingDevError(`everything.dev ${release} wrote a biome.json with invalid overrides.`);
    const lock = { includes: ["spec/lock.json"], formatter: { enabled: false } };
    fs.writeFileSync(biomePath, biomeJson({ ...config, overrides: [...overrides, lock] }));
  }

  const tsconfigPath = path.join(shellDir, "api/tsconfig.json");
  fs.writeFileSync(tsconfigPath, biomeJson(patchApiTsconfig(readJsonObject(tsconfigPath, "api/tsconfig.json", release))));

  const manifestPath = path.join(shellDir, "package.json");
  const manifest = readJsonObject(manifestPath, "package.json", release);
  const scripts = isObject(manifest.scripts)
    ? Object.fromEntries(Object.entries(manifest.scripts).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
    : {};
  const dependencies = isObject(manifest.dependencies) ? manifest.dependencies : {};
  fs.writeFileSync(manifestPath, json({
    ...manifest,
    scripts: composeRootScripts(scripts, release),
    dependencies: { ...dependencies, vibestack: plan.vibestackVersion },
  }));

  for (const [rel, content] of Object.entries(files)) {
    const file = path.join(shellDir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  const nvmrc = path.join(shellDir, ".nvmrc");
  if (!fs.existsSync(nvmrc)) fs.writeFileSync(nvmrc, "26.13.0\n");
}

export interface ScaffoldEverythingDevOptions {
  /** Runs `bos init`; tests pass one that copies a recorded shell. */
  readonly bosInit?: BosInitRunner;
}

/**
 * Scaffolds plan.targetDir (empty) from `bos init` plus the vibestack overlay. Both happen in a staging directory, and
 * the result is copied into the target only once both succeeded: a failure leaves the target as it was.
 */
export async function scaffoldEverythingDev(plan: ScaffoldPlan, options: ScaffoldEverythingDevOptions = {}): Promise<void> {
  const nothingWritten = (error: unknown): never => {
    if (error instanceof EverythingDevError) throw new EverythingDevError(`${error.message}\nNothing was written to ${plan.targetDir}.`);
    throw error;
  };
  const staged = await stageEverythingDevShell(plan.projectName, options.bosInit ?? runBosInit).catch(nothingWritten);
  try {
    applyEverythingDevOverlay(staged.dir, plan, staged.release);
  } catch (error) {
    staged.dispose();
    nothingWritten(error);
  }
  try {
    fs.cpSync(staged.dir, plan.targetDir, { recursive: true });
  } finally {
    staged.dispose();
  }
}
