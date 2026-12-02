import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FIGURES } from "../src/docs/figures.tsx";
import { DOC_PAGES } from "../src/docs/pages.ts";
import { prerenderDocs, prerenderHome } from "../src/docs/prerender.tsx";
import { repositoryFileUrl } from "../src/links.ts";

const template = readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");
const rendered = new Map(prerenderDocs(template).map((page) => [page.path, page.html]));
const ids = (html: string) => new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));

describe("a newcomer reads the docs on vibestack.fun", () => {
  it("prerenders the home page into index.html", () => {
    const home = prerenderHome(template);
    expect(home.file).toBe("index.html");
    expect(home.html).toContain('data-route="home"');
    expect(home.html).toContain("Ship apps. Not slop.");
    expect(home.html).toContain("Vibestack Studio");
  });

  it("every page links only to pages and headings the docs have", () => {
    const broken = [...rendered].flatMap(([pagePath, html]) =>
      [...html.matchAll(/<a [^>]*?href="([/#][^"]*)"/g)].flatMap(([, href = ""]) => {
        const [target = "", hash = ""] = href.split("#");
        const page = target ? rendered.get(target) : html;
        const lands = target === "/" || (page !== undefined && (!hash || ids(page).has(hash)));
        return lands ? [] : [`${pagePath} → ${href}`];
      }),
    );
    expect(broken).toEqual([]);
  });

  it("the agents' procedure is not published, and its retired pages redirect to it on GitHub", () => {
    const redirects = readFileSync(path.resolve(import.meta.dirname, "../public/_redirects"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split(/\s+/));
    const agents = repositoryFileUrl("AGENTS.md");
    expect({
      published: [...rendered.keys()].filter((page) => page.startsWith("/docs/agents")),
      shadowed: redirects.filter(([source = ""]) => rendered.has(source.replace(/\/\*$/, ""))),
      retired: redirects.filter(([, target]) => target === agents).map(([source]) => source),
    }).toEqual({ published: [], shadowed: [], retired: ["/docs/agents", "/docs/agents/*"] });
  });

  it("each figure stands under a heading the docs still have", () => {
    const placed = Object.keys(FIGURES).filter((key) =>
      DOC_PAGES.some((page) =>
        [page.slug, ...page.blocks.flatMap((block) => (block.kind === "heading" ? [block.slug] : []))]
          .some((slug) => `${page.file}#${slug}` === key),
      ),
    );
    expect(placed).toEqual(Object.keys(FIGURES));
  });

  it("every diagram shows as a figure, never as its Mermaid source", () => {
    const raw = [...rendered].flatMap(([pagePath, html]) => (/<code>flowchart\b/.test(html) ? [pagePath] : []));
    expect(raw).toEqual([]);
  });

  it("renders a single Docs nav per docs page", () => {
    const html = rendered.get("/docs") ?? "";
    const navCount = [...html.matchAll(/aria-label="Docs"/g)].length;
    expect(navCount).toBe(1);
  });
});
