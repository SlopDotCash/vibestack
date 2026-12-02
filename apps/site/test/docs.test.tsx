import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FIGURES } from "../src/docs/figures.tsx";
import { DOC_PAGES } from "../src/docs/pages.ts";
import { prerenderDocs } from "../src/docs/prerender.tsx";

const template = readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");
const rendered = new Map(prerenderDocs(template).map((page) => [page.path, page.html]));
const ids = (html: string) => new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));

describe("a newcomer reads the docs on vibestack.fun", () => {
  it("every page links only to pages and headings the docs have", () => {
    const broken = [...rendered].flatMap(([path, html]) =>
      [...html.matchAll(/<a [^>]*?href="([/#][^"]*)"/g)].flatMap(([, href = ""]) => {
        const [target = "", hash = ""] = href.split("#");
        const page = target ? rendered.get(target) : html;
        const lands = target === "/" || (page !== undefined && (!hash || ids(page).has(hash)));
        return lands ? [] : [`${path} → ${href}`];
      }),
    );
    expect(broken).toEqual([]);
  });

  it("every page offers the concepts primer, and none publishes the agents' procedure", () => {
    const primer = DOC_PAGES.find((page) => page.file === "README.md" && page.slug === "concepts");
    const lacking = [...rendered].flatMap(([path, html]) => (primer && html.includes(`href="${primer.path}"`) ? [] : [path]));
    expect({ primer: primer?.sections.map((section) => section.slug), lacking }).toEqual({ primer: ["what-each-check-tells-you"], lacking: [] });
    expect([...rendered.keys()].filter((path) => path.startsWith("/docs/agents"))).toEqual([]);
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
    const raw = [...rendered].flatMap(([path, html]) => (/<code>flowchart\b/.test(html) ? [path] : []));
    expect(raw).toEqual([]);
  });
});
