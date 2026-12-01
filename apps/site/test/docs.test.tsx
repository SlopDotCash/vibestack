import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DocsPage } from "../src/docs/DocsPage.tsx";
import { FIGURES } from "../src/docs/figures.tsx";
import { DOC_PAGES } from "../src/docs/pages.ts";

const rendered = new Map(DOC_PAGES.map((page) => [page.path, renderToStaticMarkup(<DocsPage pathname={page.path} />)]));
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

  it("each figure stands under a heading the docs still have", () => {
    const placed = Object.keys(FIGURES).filter((key) =>
      DOC_PAGES.some((page) =>
        [page.slug, ...page.blocks.flatMap((block) => (block.kind === "heading" ? [block.slug] : []))]
          .some((slug) => `${page.file}#${slug}` === key),
      ),
    );
    expect(placed).toEqual(Object.keys(FIGURES));
  });
});
