import { mkdtempDisposableSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { prerenderHome, prerenderDocs, prerenderNotFound } from "../src/docs/prerender.tsx";
import { DOC_PAGES } from "../src/docs/pages.ts";
import {
  SITE_ORIGIN,
  firstSentence,
  llmsText,
  siteRoutes,
  sitemapXml,
  writeSiteFiles,
} from "../src/docs/site-files.ts";

const template = readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");

// The pages the site is built from, exactly as the build prerenders them.
const homePage = prerenderHome(template);
const docsPages = prerenderDocs(template);
const notFoundPage = prerenderNotFound(template);
const docPaths = DOC_PAGES.map((page) => page.path);

describe("sitemap.xml comes from the page list the site is built from", () => {
  it("lists the home page and every docs page, and nothing else", () => {
    const locs = [...sitemapXml(docPaths).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const expected = [
      SITE_ORIGIN + homePage.path,
      ...docsPages.map((page) => SITE_ORIGIN + page.path),
    ];
    expect(locs).toEqual(expected);
  });

  it("never lists the 404 page; reference routes are appended when the build has them", () => {
    const locs = sitemapXml(docPaths, SITE_ORIGIN, ["/docs/reference/app--abc123"]);
    expect(locs).not.toContain(SITE_ORIGIN + notFoundPage.path);
    expect(locs).not.toContain(SITE_ORIGIN + "/404");
    expect(locs).toContain(SITE_ORIGIN + "/docs/reference/app--abc123");
  });

  it("is XML, not HTML", () => {
    const xml = sitemapXml(docPaths);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).not.toContain("<!DOCTYPE html>");
    expect(xml).not.toContain("<html");
  });

  it("derives its routes straight from DOC_PAGES and the reference pages", () => {
    const reference = ["/docs/reference/components", "/docs/reference/checkout"];
    const routes = siteRoutes(docPaths, reference);
    expect(routes[0]).toBe("/");
    for (const page of DOC_PAGES) expect(routes).toContain(page.path);
    for (const route of reference) expect(routes).toContain(route);
    expect(new Set(routes).size).toBe(routes.length);
  });
});

describe("llms.txt describes what the site serves", () => {
  const text = llmsText(DOC_PAGES);

  it("says what Vibestack is, from the docs themselves", () => {
    expect(text.startsWith("# Vibestack\n\n")).toBe(true);
    const blurb = text.split("\n\n")[1];
    expect(blurb).toBe(firstSentence(DOC_PAGES[0]));
    expect(blurb.length).toBeGreaterThan(0);
  });

  it("links the agent skill", () => {
    expect(text).toContain(`Agent skill: ${SITE_ORIGIN}/SKILL.md`);
  });

  it("lists every documentation page with its title and first sentence", () => {
    for (const page of DOC_PAGES) {
      const line = `- [${page.label}](${SITE_ORIGIN}${encodeURI(page.path)}): ${firstSentence(page)}`;
      expect(text).toContain(line);
    }
  });

  it("lists each docs page exactly once", () => {
    for (const page of DOC_PAGES) {
      const needle = `(${SITE_ORIGIN}${encodeURI(page.path)})`;
      expect(text.split(needle).length - 1).toBe(1);
    }
  });

  it("never lists the 404 page", () => {
    expect(text).not.toContain("/404");
    expect(text).not.toContain("Not found");
  });
});

describe("the build writes both files", () => {
  it("writes sitemap.xml and llms.txt into the output directory", async () => {
    using work = mkdtempDisposableSync(path.join(tmpdir(), "site-files-"));
    const routes = await writeSiteFiles(realpathSync(work.path), DOC_PAGES, ["/docs/reference/app--abc123"]);
    expect(routes[0]).toBe("/");
    const sitemap = readFileSync(path.join(work.path, "sitemap.xml"), "utf8");
    const llms = readFileSync(path.join(work.path, "llms.txt"), "utf8");
    expect(sitemap).toContain(`${SITE_ORIGIN}/docs/reference/app--abc123`);
    expect(llms).toContain(`Agent skill: ${SITE_ORIGIN}/SKILL.md`);
  });
});
