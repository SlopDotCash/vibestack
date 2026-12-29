import { mkdirSync, mkdtempDisposableSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PIPELINE } from "virtual:docs-nav";
import { ORDER_QUINT_RULES } from "virtual:order-quint";
import { generatedPage } from "../src/docs/reference-dev.ts";
import { FIGURES } from "../src/docs/figures.tsx";
import { DOC_PAGES } from "../src/docs/pages.ts";
import { home, type ReferenceDoc } from "../src/docs/reference-shared.ts";
import { prerenderDocs, prerenderHome, prerenderNotFound, prerenderReference, renderReference } from "../src/docs/prerender.tsx";
import { repositoryFileUrl } from "../src/links.ts";
import { slugOf, slugger } from "../src/docs/markdown.ts";
import { ORDER_SPEC } from "../src/studioData.ts";

const template = readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");
const rendered = new Map(prerenderDocs(template).map((page) => [page.path, page.html]));
const ids = (html: string) => new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));

describe("a newcomer reads the docs on vibestack.fun", () => {
  it("uses the same lowered payment model in the pipeline and the Studio example", () => {
    const payment = ORDER_QUINT_RULES["r-pay"]?.quint;
    expect(payment).toContain("pure def canPay(");
    expect(payment).toContain("pure def pay(");
    expect(PIPELINE.find((step) => step.id === "model")?.text).toBe(payment);
    const { tokens, heading, story } = ORDER_QUINT_RULES["r-pay"];
    const english = tokens.map((token) => token.text).join("");
    expect(story).toBe("Story: Check out");
    expect(english).toContain("Rule checkout.payment version 1.\nAction pay");
    expect(tokens).toContainEqual(expect.objectContaining({ text: "Action", kind: "verb" }));
    expect(tokens).toContainEqual(expect.objectContaining({ text: "Order", kind: "noun" }));
    expect(PIPELINE.find((step) => step.id === "rule")?.text).toBe("### " + heading + "\n\n" + english);
    for (const transition of Object.values(ORDER_SPEC.transitions)) {
      const compiled = ORDER_QUINT_RULES[transition.ruleId];
      expect(compiled.story).toBe(ORDER_SPEC.stories[transition.storyId].title);
      expect(compiled.definitions).toContain(transition.id);
    }
  });

  it("gives headings that slug alike distinct anchors, as GitHub does", () => {
    const unique = slugger();
    expect(["Setup", "Setup", "setup", "Setup 1", "Setup"].map((heading) => unique(slugOf(heading))))
      .toEqual(["setup", "setup-1", "setup-2", "setup-1-1", "setup-3"]);
    for (const page of DOC_PAGES) {
      const slugs = page.sections.map((section) => section.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("prerenders the home page into index.html", () => {
    const home = prerenderHome(template);
    expect(home.file).toBe("index.html");
    expect(home.html).toContain('data-route="home"');
    expect(home.html).toContain("Ship apps. Not slop.");
    expect(home.html).toContain("Vibestack Studio");
    expect(home.html).not.toContain("+ Quint");
  });

  it("reads a generated link target only at its own reference route", () => {
    using work = mkdtempDisposableSync(path.join(tmpdir(), "docs-links-"));
    const root = realpathSync(work.path);
    const dir = path.join(root, "dist/docs/reference");
    mkdirSync(dir, { recursive: true });
    const page: ReferenceDoc = {
      path: home, file: "reference", slug: "reference", label: "Source reference", title: [{ kind: "text", text: "Source reference" }],
      sections: [], blocks: [], letters: ["a"],
    };
    const html = prerenderReference(template, page, renderReference(page));
    expect(generatedPage(root, home)).toBeUndefined();
    writeFileSync(dir + ".html", html);
    expect(generatedPage(root, home)?.html).toBe(html);
    writeFileSync(path.join(dir, "index-a.html"), html);
    expect(() => generatedPage(root, home + "/index-a")).toThrow("Wrong reference page");
  });

  it("every page links only to pages and headings the docs have", () => {
    const broken = [...rendered].flatMap(([pagePath, html]) =>
      [...html.matchAll(/<a [^>]*?href="([/#][^"]*)"/g)].flatMap(([, href = ""]) => {
        const [target = "", hash = ""] = href.split("#");
        const page = target ? rendered.get(target) ?? generatedPage(path.resolve(import.meta.dirname, ".."), target)?.html : html;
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

  it("plays the captioned explainer where the README links it, the home page's own player, and never links the bare video", () => {
    const captioned = (html: string) => /<video\b[^>]*>[\s\S]*?<track kind="captions" src="\/explainer\.vtt"/.test(html);
    const home = prerenderHome(template).html;
    expect({
      docs: captioned(rendered.get("/docs") ?? ""),
      home: captioned(home) && ids(home).has("explainer"),
      bare: [...rendered, ["/", home]].flatMap(([pagePath, html]) => (/href="[^"]*explainer\.mp4"/.test(html) ? [pagePath] : [])),
    }).toEqual({ docs: true, home: true, bare: [] });
  });

  it("answers a path it has no page for with a not-found page the client renders afresh", () => {
    const notFound = prerenderNotFound(template);
    expect({
      file: notFound.file,
      title: /<title>([^<]*)<\/title>/.exec(notFound.html)?.[1],
      route: /<div id="root" data-route="([^"]+)"/.exec(notFound.html)?.[1],
      says: notFound.html.includes("Page not found"),
    }).toEqual({ file: "404.html", title: "Not found · Vibestack", route: "not-found", says: true });
  });

  it("renders a single Docs nav per docs page", () => {
    const html = rendered.get("/docs") ?? "";
    const navCount = [...html.matchAll(/aria-label="Docs"/g)].length;
    expect(navCount).toBe(1);
  });
});
