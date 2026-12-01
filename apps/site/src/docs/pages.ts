import { headingSlug, lex, plainText, toBlocks, type Block, type Inline, type MarkedToken, type Resolve } from "./markdown.ts";
import { repositoryAssetUrl, repositoryFileUrl, repositoryText } from "./repository.ts";

export type DocFile = "README.md" | "SPEC.md" | "AGENTS.md";

interface DocSource {
  readonly file: DocFile;
  readonly markdown: string;
  readonly base: string;
  readonly group: string;
  readonly intro: string;
  readonly omit: readonly string[];
}

const SOURCES: readonly DocSource[] = [
  { file: "README.md", markdown: repositoryText("README.md"), base: "/docs", group: "Guide", intro: "What it is", omit: ["repository", "contributing", "license"] },
  { file: "SPEC.md", markdown: repositoryText("SPEC.md"), base: "/docs/spec", group: "Spec format", intro: "Overview", omit: [] },
  { file: "AGENTS.md", markdown: repositoryText("AGENTS.md"), base: "/docs/agents", group: "Agent procedure", intro: "Overview", omit: [] },
];

export interface DocSection {
  readonly slug: string;
  readonly label: string;
}

export interface DocPage {
  readonly path: string;
  readonly file: DocFile;
  readonly slug: string;
  readonly label: string;
  readonly title: readonly Inline[];
  readonly blocks: readonly Block[];
  readonly sections: readonly DocSection[];
}

export interface DocGroup {
  readonly label: string;
  readonly pages: readonly DocPage[];
}

const PAGE_DEPTH = 2;

interface Draft {
  readonly source: DocSource;
  readonly slug: string;
  readonly path: string;
  readonly tokens: readonly MarkedToken[];
}

function draftsOf(source: DocSource): Draft[] {
  const sections: MarkedToken[][] = [[]];
  for (const token of lex(source.markdown)) {
    if (token.type === "heading" && token.depth === PAGE_DEPTH) sections.push([]);
    sections[sections.length - 1].push(token);
  }
  return sections.map((tokens, index) => {
    const first = tokens[0];
    const slug = index > 0 && first?.type === "heading" ? headingSlug(first) : "";
    return { source, slug, path: slug ? `${source.base}/${slug}` : source.base, tokens };
  });
}

function anchorsOf(drafts: readonly Draft[]): ReadonlyMap<string, string> {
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
  return anchors;
}

const isAbsolute = (href: string) => /^[a-z][a-z0-9+.-]*:/i.test(href);

function resolverFor(file: DocFile, anchors: ReadonlyMap<string, string>): Resolve {
  return {
    link(href) {
      if (isAbsolute(href)) return { href, external: true };
      const [path = "", hash = ""] = href.split("#");
      const target = path.replace(/^\.\//, "") || file;
      const internal = anchors.get(hash ? `${target}#${hash}` : target);
      if (internal) return { href: internal, external: false };
      return { href: `${repositoryFileUrl(target)}${hash ? `#${hash}` : ""}`, external: true };
    },
    image(src) {
      return isAbsolute(src) ? src : repositoryAssetUrl(src.replace(/^\.\//, ""));
    },
  };
}

function pageOf(draft: Draft, anchors: ReadonlyMap<string, string>): DocPage {
  const all = toBlocks(draft.tokens, resolverFor(draft.source.file, anchors));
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
}

function checked(drafts: readonly Draft[]): readonly Draft[] {
  const unknown = SOURCES.flatMap((source) =>
    source.omit.filter((slug) => !drafts.some((draft) => draft.source === source && draft.slug === slug)).map((slug) => `${source.file}#${slug}`),
  );
  if (unknown.length > 0) throw new Error(`The docs leave out sections that do not exist: ${unknown.join(", ")}`);
  const kept = drafts.filter((draft) => !draft.source.omit.includes(draft.slug));
  const taken = kept.filter((draft, index) => kept.findIndex((other) => other.path === draft.path) !== index);
  if (taken.length > 0) throw new Error(`Two docs pages share a path: ${taken.map((draft) => `${draft.source.file} → ${draft.path}`).join(", ")}`);
  return kept;
}

const drafts = SOURCES.flatMap(draftsOf);
const anchors = anchorsOf(drafts);

export const DOC_PAGES: readonly DocPage[] = checked(drafts).map((draft) => pageOf(draft, anchors));

export const DOC_GROUPS: readonly DocGroup[] = SOURCES.map((source) => ({
  label: source.group,
  pages: DOC_PAGES.filter((page) => page.file === source.file),
}));

export function findPage(pathname: string): DocPage | undefined {
  const path = pathname.replace(/\/+$/, "");
  return DOC_PAGES.find((page) => encodeURI(page.path) === path);
}

export function neighbours(page: DocPage): { readonly previous: DocPage | undefined; readonly next: DocPage | undefined } {
  const index = DOC_PAGES.indexOf(page);
  return { previous: DOC_PAGES[index - 1], next: DOC_PAGES[index + 1] };
}

export function docPage(file: DocFile, slug: string): DocPage | undefined {
  return DOC_PAGES.find((page) => page.file === file && page.slug === slug);
}
