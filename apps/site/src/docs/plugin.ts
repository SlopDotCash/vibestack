import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Lexer, type MarkedToken, type Tokens } from "marked";
import { indexedRequirements } from "vibestack/qa";
import type { Plugin, ViteDevServer } from "vite";
import { EXPLAINER_URL, repositoryFileUrl } from "../links.ts";
import { checkoutFile, checkoutGroup, checkoutPage } from "./checkout-page.ts";
import { generatedNavigation, generatedPage, serveReferenceAssets } from "./reference-dev.ts";
import { readCheckout, receiptFile } from "./checkout-manifest.ts";
import type { DocFile, DocPage } from "virtual:docs-data";
import { plainText, slugOf, type Block, type Inline, type Resolve } from "./markdown.ts";

const DOCS_ID = "virtual:docs-data";
const RESOLVED_DOCS_ID = `\0${DOCS_ID}`;
const DOCS_NAV_ID = "virtual:docs-nav";
const RESOLVED_DOCS_NAV_ID = `\0${DOCS_NAV_ID}`;
const DOCS_FILE_PREFIX = "virtual:docs-file/";
const RESOLVED_DOCS_FILE_PREFIX = `\0${DOCS_FILE_PREFIX}`;
const ORDER_QUINT_ID = "virtual:order-quint";
const RESOLVED_ORDER_QUINT_ID = `\0${ORDER_QUINT_ID}`;

const REPOSITORY = path.resolve(import.meta.dirname, "../../../..");
const ORDER = "examples/order";
const PAGE_DEPTH = 2;

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  larr: "←",
  rarr: "→",
  times: "×",
  middot: "·",
};

interface DocSource {
  readonly file: DocFile;
  readonly base: string;
  readonly group: string;
  readonly intro: string;
  readonly omit: readonly string[];
}

const DOC_SOURCES: readonly DocSource[] = [
  { file: "README.md", base: "/docs", group: "Guide", intro: "What it is", omit: ["repository", "contributing", "license"] },
  { file: "SPEC.md", base: "/docs/spec", group: "Spec format", intro: "Overview", omit: [] },
];

const ORDER_STORIES: Readonly<Record<string, string>> = {
  "fill-draft": "Story: Fill a draft",
  checkout: "Story: Check out",
  "hold-order": "Story: Put an order on hold",
};

const ORDER_RULES: readonly (readonly [string, string, string])[] = [
  ["r-add", "fill-draft", "Items can only be added to a draft"],
  ["r-due", "fill-draft", "The amount due is always the price of the units"],
  ["r-submit", "checkout", "Only a non-empty draft can be submitted"],
  ["r-pay", "checkout", "A payment never exceeds the balance"],
  ["r-paid", "checkout", "The amount paid is never negative and never more than is due"],
  ["r-pending", "checkout", "A pending order still has a balance"],
  ["r-paid-off", "checkout", "An order can be paid off"],
  ["r-hold", "hold-order", "Staff can put a pending order on hold and release it again"],
];

function decoded(text: string): string {
  return text.replace(/&(?:#(\d{1,7})|#[xX]([\da-fA-F]{1,6})|([A-Za-z][A-Za-z\d]{1,31}));/g, (entity, decimal?: string, hex?: string, name?: string) => {
    if (name === undefined) {
      const point = decimal === undefined ? Number.parseInt(hex ?? "", 16) : Number(decimal);
      return point > 0 && point <= 0x10ffff && (point < 0xd800 || point > 0xdfff) ? String.fromCodePoint(point) : "\ufffd";
    }
    const character = NAMED_ENTITIES[name];
    if (character === undefined) throw new Error(`The docs site does not decode ${entity}: write the character itself`);
    return character;
  });
}

const tokensOf = (tokens: readonly unknown[] | undefined): readonly MarkedToken[] =>
  (tokens ?? []) as readonly MarkedToken[];

const lex = (markdown: string): readonly MarkedToken[] => tokensOf(Lexer.lex(markdown));

function inlines(tokens: readonly MarkedToken[], resolve: Resolve): Inline[] {
  return tokens.flatMap((token): Inline[] => {
    switch (token.type) {
      case "text":
        return token.tokens ? inlines(tokensOf(token.tokens), resolve) : [{ kind: "text", text: decoded(token.text) }];
      case "escape":
        return [{ kind: "text", text: token.text }];
      case "codespan":
        return [{ kind: "code", text: token.text }];
      case "strong":
      case "em":
      case "del":
        return [{ kind: token.type, children: inlines(tokensOf(token.tokens), resolve) }];
      case "link":
        return [{ kind: "link", ...resolve.link(decoded(token.href)), children: inlines(tokensOf(token.tokens), resolve) }];
      case "image": {
        const resolved = resolve.image(decoded(token.href));
        return [{
          kind: "image",
          src: resolved.src,
          alt: decoded(token.text),
          ...(resolved.width !== undefined ? { width: resolved.width } : {}),
          ...(resolved.height !== undefined ? { height: resolved.height } : {}),
        }];
      }
      case "br":
        return [{ kind: "break" }];
      case "html":
        return /^<br\s*\/?>$/i.test(token.text.trim()) ? [{ kind: "break" }] : [];
      case "blockquote":
      case "checkbox":
      case "code":
      case "def":
      case "heading":
      case "hr":
      case "list":
      case "list_item":
      case "paragraph":
      case "space":
      case "table":
        return [];
    }
  });
}

const UNRESOLVED: Resolve = {
  link: (href) => ({ href, external: true }),
  image: (src) => ({ src }),
};

const headingSlug = (heading: Tokens.Heading): string => slugOf(plainText(inlines(tokensOf(heading.tokens), UNRESOLVED)));

function toBlocks(tokens: readonly MarkedToken[], resolve: Resolve): Block[] {
  return tokens.flatMap((token): Block[] => {
    switch (token.type) {
      case "heading":
        return [{ kind: "heading", depth: token.depth, slug: headingSlug(token), children: inlines(tokensOf(token.tokens), resolve) }];
      case "paragraph": {
        const [only, ...rest] = tokensOf(token.tokens);
        if (only?.type === "link" && rest.length === 0 && decoded(only.href) === EXPLAINER_URL) return [{ kind: "explainer" }];
        return [{ kind: "paragraph", children: inlines(tokensOf(token.tokens), resolve) }];
      }
      case "text":
        return [{ kind: "paragraph", children: inlines([token], resolve) }];
      case "code":
        return [{ kind: "code", lang: token.lang ?? "", text: token.text }];
      case "blockquote":
        return [{ kind: "quote", blocks: toBlocks(tokensOf(token.tokens), resolve) }];
      case "list":
        return [{
          kind: "list",
          ordered: token.ordered,
          start: token.start === "" ? 1 : token.start,
          items: token.items.map((item) => toBlocks(tokensOf(item.tokens), resolve)),
        }];
      case "table":
        return [{
          kind: "table",
          align: token.align,
          header: token.header.map((cell) => inlines(tokensOf(cell.tokens), resolve)),
          rows: token.rows.map((row) => row.map((cell) => inlines(tokensOf(cell.tokens), resolve))),
        }];
      case "hr":
        return [{ kind: "rule" }];
      case "br":
      case "checkbox":
      case "codespan":
      case "def":
      case "del":
      case "em":
      case "escape":
      case "html":
      case "image":
      case "link":
      case "list_item":
      case "space":
      case "strong":
        return [];
    }
  });
}

function pngDimensions(file: string): { readonly width: number; readonly height: number } | undefined {
  const bytes = readFileSync(file);
  if (bytes.byteLength < 24) return undefined;
  if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) return undefined;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const isAbsolute = (href: string) => /^[a-z][a-z0-9+.-]*:/i.test(href);

function missing(what: string): never {
  throw new Error(`The docs figure lost its excerpt: ${what}`);
}

function excerptLines(source: string, file: string, from: string, to: string): string {
  const all = source.split("\n");
  const start = all.findIndex((line) => line.includes(from));
  const end = all.findIndex((line, index) => index >= start && line.includes(to));
  if (start === -1 || end === -1) missing(`${file} from "${from}" to "${to}"`);
  const picked = all.slice(start, end + 1);
  const indent = Math.min(...picked.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].length ?? 0));
  return picked.map((line) => line.slice(indent)).join("\n");
}

const CHAIN_LINK = /^(\w+)(?:\["([^"]*)"\])?\s+--\s+"([^"]*)"\s+-->\s+(\w+)(?:\["([^"]*)"\])?$/;

function chainOf(source: string) {
  const [kind, ...lines] = source.trim().split("\n").map((line) => line.trim());
  if (kind !== "flowchart LR") missing(`a left-to-right flowchart, not "${kind}"`);
  const order: string[] = [];
  const labels = new Map<string, string>();
  const links = lines.map((line) => {
    const [, from = "", fromLabel, link = "", to = "", toLabel] = CHAIN_LINK.exec(line) ?? missing(`one link of a chain, not "${line}"`);
    if (order.length === 0) order.push(from);
    if (from !== order.at(-1)) missing(`a chain whose links follow on, not "${line}"`);
    order.push(to);
    if (fromLabel !== undefined) labels.set(from, fromLabel);
    if (toLabel !== undefined) labels.set(to, toLabel);
    return link;
  });
  return { nodes: order.map((id) => (labels.get(id) ?? id).split("<br/>")), links };
}

function orderModule(watch: (file: string) => void) {
  const root = path.join(REPOSITORY, ORDER);
  const modules = indexedRequirements(root);
  for (const spec of modules) {
    const source = spec.file.startsWith("std/") ? path.join(REPOSITORY, "packages/vibestack/src") : root;
    watch(path.join(source, spec.file));
  }
  watch(path.join(root, "package.json"));
  watch(path.join(root, "vibestack.json"));
  const order = modules.find((spec) => spec.file === "spec/index.md");
  if (!order) throw new Error(ORDER + "/spec/index.md has no order module");
  return order;
}

function buildOrderQuintModule(watch: (file: string) => void): string {
  const order = orderModule(watch);
  const rules: Record<string, { readonly kind: "transition" | "always" | "sometimes"; readonly quint: string }> = {};
  for (const [id, storyId, heading] of ORDER_RULES) {
    const quint = order.rules.find((rule) => rule.story === ORDER_STORIES[storyId] && rule.heading === heading)?.quint;
    if (!quint) missing(ORDER + '/spec/index.md, "' + heading + '"');
    const kind = quint.startsWith("pure def always") ? "always" : quint.startsWith("pure def sometimes") ? "sometimes" : "transition";
    rules[id] = { kind, quint };
  }
  return `export const ORDER_QUINT_RULES = ${JSON.stringify(rules)};\n`;
}

function emitPagesLiteral(pages: readonly unknown[], assets: ReadonlyMap<string, string>): { readonly imports: readonly string[]; readonly literal: string } {
  const imports: string[] = [];
  let literal = JSON.stringify(pages);
  let assetIndex = 0;
  for (const [abs, placeholder] of assets) {
    const quoted = JSON.stringify(placeholder);
    if (!literal.includes(quoted)) continue;
    const ident = `__asset_${String(assetIndex++)}`;
    imports.push(`import ${ident} from ${JSON.stringify(`${abs}?url`)};`);
    literal = literal.replaceAll(quoted, ident);
  }
  return { imports, literal };
}

function compileDocs(watch: (file: string) => void) {
  const readRepo = (rel: string): string => {
    const abs = path.join(REPOSITORY, rel);
    watch(abs);
    return readFileSync(abs, "utf8");
  };

  const assets = new Map<string, string>();
  const allowedAssetRoot = `${path.join(REPOSITORY, ".github", "assets")}${path.sep}`;
  const assetToken = (rel: string): { readonly src: string; readonly width?: number; readonly height?: number } => {
    const normalized = path.posix.normalize(rel).replace(/^\/+/, "");
    const abs = path.resolve(REPOSITORY, normalized);
    if (normalized.startsWith(".github/assets/") && abs.startsWith(allowedAssetRoot) && existsSync(abs)) {
      watch(abs);
      let placeholder = assets.get(abs);
      if (!placeholder) {
        placeholder = `__SITE_ASSET_${String(assets.size)}__`;
        assets.set(abs, placeholder);
      }
      const dims = pngDimensions(abs);
      return { src: placeholder, ...(dims ?? {}) };
    }
    return { src: `https://raw.githubusercontent.com/lalalune/vibestack/HEAD/${normalized}` };
  };

  interface Draft {
    readonly source: DocSource;
    readonly slug: string;
    readonly path: string;
    readonly tokens: readonly MarkedToken[];
  }

  const drafts: Draft[] = DOC_SOURCES.flatMap((source) => {
    const sections: MarkedToken[][] = [[]];
    for (const token of lex(readRepo(source.file))) {
      if (token.type === "heading" && token.depth === PAGE_DEPTH) sections.push([]);
      sections[sections.length - 1]?.push(token);
    }
    return sections.map((tokens, index) => {
      const first = tokens[0];
      const slug = index > 0 && first?.type === "heading" ? headingSlug(first) : "";
      return { source, slug, path: slug ? `${source.base}/${slug}` : source.base, tokens };
    });
  });

  const anchors = new Map<string, string>();
  for (const draft of drafts) {
    if (draft.source.omit.includes(draft.slug)) continue;
    if (!draft.slug) anchors.set(draft.source.file, draft.path);
    for (const token of draft.tokens) {
      if (token.type !== "heading") continue;
      const slug = headingSlug(token);
      const key = `${draft.source.file}#${slug}`;
      if (!anchors.has(key)) anchors.set(key, slug === draft.slug ? draft.path : `${draft.path}#${slug}`);
    }
  }

  const unknown = DOC_SOURCES.flatMap((source) =>
    source.omit.filter((slug) => !drafts.some((draft) => draft.source === source && draft.slug === slug)).map((slug) => `${source.file}#${slug}`),
  );
  if (unknown.length > 0) throw new Error(`The docs leave out sections that do not exist: ${unknown.join(", ")}`);
  const kept = drafts.filter((draft) => !draft.source.omit.includes(draft.slug));
  const taken = kept.filter((draft, index) => kept.findIndex((other) => other.path === draft.path) !== index);
  if (taken.length > 0) throw new Error(`Two docs pages share a path: ${taken.map((draft) => `${draft.source.file} → ${draft.path}`).join(", ")}`);

  const resolverFor = (file: DocFile): Resolve => ({
    link(href) {
      if (isAbsolute(href)) return { href, external: true };
      const [linkPath = "", hash = ""] = href.split("#");
      const target = linkPath.replace(/^\.\//, "") || file;
      const internal = anchors.get(hash ? `${target}#${hash}` : target);
      if (internal) return { href: internal, external: false };
      return { href: `${repositoryFileUrl(target)}${hash ? `#${hash}` : ""}`, external: true };
    },
    image(src) {
      return isAbsolute(src) ? { src } : assetToken(src.replace(/^\.\//, ""));
    },
  });

  const pages: DocPage[] = kept.map((draft) => {
    const all = toBlocks(draft.tokens, resolverFor(draft.source.file));
    const titleAt = all.findIndex((block) => block.kind === "heading" && block.depth <= PAGE_DEPTH);
    const heading = all[titleAt];
    const title: readonly Inline[] = heading?.kind === "heading" ? heading.children : [{ kind: "text", text: draft.source.intro }];
    const blocks = all.filter((_, index) => index !== titleAt);
    return {
      path: draft.path,
      file: draft.source.file,
      slug: draft.slug,
      label: draft.slug ? plainText(title) : draft.source.intro,
      title,
      blocks,
      sections: blocks.flatMap((block) =>
        block.kind === "heading" && block.depth === PAGE_DEPTH + 1 ? [{ slug: block.slug, label: plainText(block.children) }] : [],
      ),
    };
  });

  const orderSpec = readRepo(`${ORDER}/spec/index.md`);
  const orderLock = readRepo(`${ORDER}/spec/lock.json`);
  const orderShell = readRepo(`${ORDER}/src/app.vibe`);
  const orderJourney = readRepo(`${ORDER}/test/app.test.vibe`);
  const specTokens = lex(orderSpec);
  const afterHeading = (heading: string, take: (token: MarkedToken) => boolean): readonly [MarkedToken, MarkedToken] => {
    const at = specTokens.findIndex((token) => token.type === "heading" && token.text === heading);
    const found = specTokens.slice(at + 1).find(take);
    const headToken = specTokens[at];
    if (at === -1 || !headToken || !found) missing(`${ORDER}/spec/index.md, "${heading}"`);
    return [headToken, found];
  };
  const markdownOf = (tokens: readonly MarkedToken[]) => tokens.map((token) => token.raw.trimEnd()).join("\n\n");
  const STORY = "Story: Check out";
  const RULE = "A payment never exceeds the balance";
  const [storyHeading, storyQuote] = afterHeading(STORY, (token) => token.type === "blockquote");
  const [ruleHeading, ruleProse] = afterHeading(RULE, (token) => token.type === "paragraph");
  const ruleQuint = orderModule(watch).rules.find((rule) => rule.story === STORY && rule.heading === RULE)?.quint;

  const pipeline = [
    {
      id: "story",
      label: "Story",
      caption: "A story says what a person wants from the app, in their own words. This is the order example's checkout.",
      file: "spec/index.md",
      text: markdownOf([storyHeading, storyQuote]),
    },
    {
      id: "rule",
      label: "Rule",
      caption: "Under the story, each rule is one sentence you can check by reading it.",
      file: "spec/index.md",
      text: markdownOf([ruleHeading, ruleProse]),
    },
    {
      id: "model",
      label: "Quint",
      caption: "Under the rule, Quint says the same thing exactly: when a payment is allowed, and what it changes.",
      file: "spec/index.md",
      text: ruleQuint || missing("Quint model"),
    },
    {
      id: "gen",
      label: "gen/",
      caption: "pnpm gen writes gen/ from the Quint: a TypeScript state machine, an Effect service and React hooks. Nobody edits it or commits it; the app imports it.",
      file: "src/app.vibe",
      text: excerptLines(orderShell, "src/app.vibe", `from "../gen/index.effect.vibe"`, `from "../gen/index.effect.vibe"`),
    },
    {
      id: "app",
      label: "App",
      caption: "The app's own code keeps the orders and sends every event through the generated machine, so it can only do what the rules allow.",
      file: "src/app.vibe",
      text: excerptLines(orderShell, "src/app.vibe", "effect function send<", "return [order"),
    },
    {
      id: "check",
      label: "Check",
      caption: "pnpm check simulates the model, proves the generated code and runs the journeys. This journey walks the story through the real app.",
      file: "test/app.test.vibe",
      text: excerptLines(orderJourney, "test/app.test.vibe", "it.effect(", `amount: 6 })`),
    },
    {
      id: "review",
      label: "Review",
      caption: 'Once every other stage passes, pnpm check records a hash of each rule\'s prose and Quint, or, with "signOff": true, pnpm accept records it as you sign off. If either changes, the rule comes back for review.',
      file: "spec/lock.json",
      text: excerptLines(orderLock, "spec/lock.json", `"${STORY} / ${RULE}"`, "]"),
    },
  ];

  const stagesPage = pages.find((page) => page.file === "SPEC.md" && page.slug === slugOf("Stages of `pnpm check`"));
  const stagesTable = stagesPage?.blocks.find((block) => block.kind === "table");
  if (stagesTable?.kind !== "table") missing(`SPEC.md, "Stages of \`pnpm check\`"`);
  const stages = stagesTable.rows.map(([stage = [], checks = [], skipped = []]) => ({ stage, checks, skipped }));

  const specBlocks = pages.filter((page) => page.file === "SPEC.md").flatMap((page) => page.blocks);
  const reviewAt = specBlocks.findIndex((block) => block.kind === "heading" && block.slug === "review");
  const mermaidBlock = specBlocks.slice(reviewAt + 1).find((block) => block.kind === "heading" || (block.kind === "code" && block.lang === "mermaid"));
  const reliesSource = reviewAt !== -1 && mermaidBlock?.kind === "code" ? mermaidBlock.text : missing("the Mermaid diagram under SPEC.md#review");
  const relies = chainOf(reliesSource);

  const checkout = readCheckout(REPOSITORY, watch);
  pages.push(checkoutPage(checkout));
  return { pages, assets, pipeline, stages, relies, reference: Boolean(checkout?.evidence) };
}

type CompiledDocs = ReturnType<typeof compileDocs>;

function buildDocsModule(compiled: CompiledDocs): string {
  const { pages, assets, pipeline, stages, relies } = compiled;
  const { imports, literal } = emitPagesLiteral(pages, assets);
  const groupMeta = [...DOC_SOURCES.map((source) => ({ label: source.group, file: source.file })), checkoutGroup];
  return [
    ...imports,
    `export const DOC_PAGES = ${literal};`,
    `const GROUP_META = ${JSON.stringify(groupMeta)};`,
    `export const DOC_GROUPS = GROUP_META.map((group) => ({ label: group.label, pages: DOC_PAGES.filter((page) => page.file === group.file) }));`,
    `export const PIPELINE = ${JSON.stringify(pipeline)};`,
    `export const STAGES = ${JSON.stringify(stages)};`,
    `export const RELIES = ${JSON.stringify(relies)};`,
    "",
  ].join("\n");
}

function buildDocsNavModule(compiled: CompiledDocs): string {
  const { pages, pipeline, stages, relies } = compiled;
  const navOrder = pages.map(({ path: pagePath, file, slug, label, sections }) => ({ path: pagePath, file, slug, label, sections }));
  const groupMeta = [...DOC_SOURCES.map((source) => ({ label: source.group, file: source.file })), checkoutGroup];
  return [
    `export const DOC_NAV_ORDER = ${JSON.stringify(navOrder)};`,
    `export const HAS_REFERENCE = ${JSON.stringify(compiled.reference)};`,
    `const GROUP_META = ${JSON.stringify(groupMeta)};`,
    `export const DOC_NAV_GROUPS = GROUP_META.map((group) => ({ label: group.label, pages: DOC_NAV_ORDER.filter((page) => page.file === group.file) }));`,
    `export const PIPELINE = ${JSON.stringify(pipeline)};`,
    `export const STAGES = ${JSON.stringify(stages)};`,
    `export const RELIES = ${JSON.stringify(relies)};`,
    "",
  ].join("\n");
}

function buildDocsFileModule(file: DocFile, compiled: CompiledDocs): string {
  const { pages, assets } = compiled;
  const subset = pages.filter((page) => page.file === file);
  const { imports, literal } = emitPagesLiteral(subset, assets);
  return [...imports, `export const DOC_FILE_PAGES = ${literal};`, ""].join("\n");
}

const isDocFile = (value: string): value is DocFile =>
  value === "README.md" || value === "SPEC.md" || value === checkoutFile;

export function siteDocsPlugin(watched?: Set<string>): Plugin {
  const depsByModule = new Map<string, Set<string>>();
  const addedToWatcher = new Set<string>();
  let site: string | undefined;
  let devServer: ViteDevServer | undefined;
  let cachedDocs: { readonly result: CompiledDocs; readonly deps: readonly string[] } | undefined;

  const trackInWatcher = (file: string) => {
    if (!devServer || addedToWatcher.has(file)) return;
    addedToWatcher.add(file);
    devServer.watcher.add(file);
  };

  const getCompiledDocs = (watch: (file: string) => void): CompiledDocs => {
    if (!cachedDocs) {
      const collected = new Set<string>();
      const result = compileDocs((file) => { collected.add(path.resolve(file)); });
      if (site && result.reference) result.reference = generatedNavigation(site, (file) => { collected.add(file); });
      cachedDocs = { result, deps: [...collected] };
    }
    for (const file of cachedDocs.deps) watch(file);
    return cachedDocs.result;
  };

  return {
    name: "site-docs-data",
    configResolved(config) {
      if (config.command === "serve") site = config.root;
    },
    transformIndexHtml(_, context) {
      if (!devServer || !existsSync(path.join(REPOSITORY, receiptFile))) return;
      const page = generatedPage(devServer.config.root, (context.originalUrl ?? context.path).split("?")[0].replace(/\/+$/, ""));
      if (page) return [{ tag: "script", attrs: { id: "reference-data", type: "application/json" }, children: page.payload }];
    },
    configureServer(server) {
      serveReferenceAssets(server);
      devServer = server;
      for (const deps of depsByModule.values()) {
        for (const file of deps) trackInWatcher(file);
      }
      const onRepoFileEvent = (changedFile: string) => {
        const resolved = path.resolve(changedFile);
        if (cachedDocs?.deps.includes(resolved)) cachedDocs = undefined;
        let invalidated = false;
        for (const [moduleId, deps] of depsByModule) {
          if (!deps.has(resolved)) continue;
          for (const environment of Object.values(server.environments)) {
            const mod = environment.moduleGraph.getModuleById(moduleId);
            if (mod) {
              environment.moduleGraph.invalidateModule(mod);
              invalidated = true;
            }
          }
        }
        if (invalidated) {
          server.ws.send({ type: "full-reload", path: "*" });
        }
      };
      server.watcher.on("change", onRepoFileEvent);
      server.watcher.on("add", onRepoFileEvent);
      server.watcher.on("unlink", onRepoFileEvent);
      server.httpServer?.once("close", () => {
        server.watcher.off("change", onRepoFileEvent);
        server.watcher.off("add", onRepoFileEvent);
        server.watcher.off("unlink", onRepoFileEvent);
        addedToWatcher.clear();
        cachedDocs = undefined;
        devServer = undefined;
      });
    },
    resolveId(id) {
      if (id === DOCS_ID) return RESOLVED_DOCS_ID;
      if (id === DOCS_NAV_ID) return RESOLVED_DOCS_NAV_ID;
      if (id === ORDER_QUINT_ID) return RESOLVED_ORDER_QUINT_ID;
      if (id.startsWith(DOCS_FILE_PREFIX) && isDocFile(id.slice(DOCS_FILE_PREFIX.length))) return `\0${id}`;
      return undefined;
    },
    load(id) {
      const deps = new Set<string>();
      const watch = (file: string) => {
        const resolved = path.resolve(file);
        deps.add(resolved);
        watched?.add(resolved);
        if (!devServer || existsSync(resolved)) this.addWatchFile(resolved);
        trackInWatcher(resolved);
      };
      let code: string | undefined;
      if (id === RESOLVED_DOCS_ID) code = buildDocsModule(getCompiledDocs(watch));
      else if (id === RESOLVED_DOCS_NAV_ID) code = buildDocsNavModule(getCompiledDocs(watch));
      else if (id === RESOLVED_ORDER_QUINT_ID) code = buildOrderQuintModule(watch);
      else if (id.startsWith(RESOLVED_DOCS_FILE_PREFIX)) {
        const file = id.slice(RESOLVED_DOCS_FILE_PREFIX.length);
        if (isDocFile(file)) code = buildDocsFileModule(file, getCompiledDocs(watch));
      }
      if (code !== undefined) depsByModule.set(id, deps);
      return code;
    },
  };
}
