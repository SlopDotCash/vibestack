import { writeFile } from "node:fs/promises";
import path from "node:path";
import { plainText } from "./markdown.ts";
import type { DocPage } from "virtual:docs-data";

// This module is also loaded from vite.config.ts, before the virtual docs
// module exists — which is safe because its only "virtual:docs-data" import
// is type-only, erased at runtime, and every function takes the page list
// as an argument instead of reading DOC_PAGES itself.
export type SiteDocsPage = DocPage;

export const SITE_ORIGIN = "https://vibestack.fun";

// The README page ("What it is") supplies the llms.txt blurb, so the
// summary can never drift from the docs it points at.
const BLURB_SOURCE_PATH = "/docs";
const SKILL_PATH = "/SKILL.md";

const SENTENCE_LIMIT = 240;

/** The first sentence of a page's first paragraph, for llms.txt lines. */
export function firstSentence(page: SiteDocsPage): string {
  const paragraph = page.blocks.find((block) => block.kind === "paragraph");
  const text =
    paragraph?.kind === "paragraph" ? plainText(paragraph.children).replace(/\s+/g, " ").trim() : "";
  if (!text) return "";
  const ended = text.match(new RegExp(`^(.{1,${SENTENCE_LIMIT}}?[.!?])(?:\\s|$)`, "s"));
  if (ended) return ended[1];
  return text.length <= SENTENCE_LIMIT ? text : text.slice(0, SENTENCE_LIMIT - 1).trimEnd() + "…";
}

/** Every public route the site serves: the home page, each docs page, then
 * the generated reference pages. No 404 page, no redirects, no previews. */
export function siteRoutes(
  docPaths: readonly string[],
  referenceRoutes: readonly string[] = [],
): readonly string[] {
  return [...new Set(["/", ...docPaths, ...referenceRoutes])];
}

/** The sitemap.xml document: one <url> per public route, home page first. */
export function sitemapXml(
  docPaths: readonly string[],
  origin: string = SITE_ORIGIN,
  referenceRoutes: readonly string[] = [],
): string {
  const urls = siteRoutes(docPaths, referenceRoutes)
    .map((route) => `  <url><loc>${origin}${encodeURI(route)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** The llms.txt document: what Vibestack is, the agent skill, then every
 * documentation page with its title and first sentence. */
export function llmsText(pages: readonly SiteDocsPage[], origin: string = SITE_ORIGIN): string {
  const blurbPage = pages.find((page) => page.path === BLURB_SOURCE_PATH);
  const blurb = blurbPage ? firstSentence(blurbPage) : "";
  const lines: string[] = ["# Vibestack", ""];
  if (blurb) lines.push(blurb, "");
  lines.push(`Agent skill: ${origin}${SKILL_PATH}`, "", "## Documentation", "");
  for (const page of pages) {
    lines.push(`- [${page.label}](${origin}${encodeURI(page.path)}): ${firstSentence(page)}`);
  }
  return lines.join("\n") + "\n";
}

/** Write both files into the built site. Returns the sitemap's routes so
 * the build log shows what was published. */
export async function writeSiteFiles(
  dist: string,
  pages: readonly SiteDocsPage[],
  referenceRoutes: readonly string[] = [],
  origin: string = SITE_ORIGIN,
): Promise<readonly string[]> {
  const routes = siteRoutes(pages.map((page) => page.path), referenceRoutes);
  await Promise.all([
    writeFile(path.join(dist, "sitemap.xml"), sitemapXml(pages.map((page) => page.path), origin, referenceRoutes)),
    writeFile(path.join(dist, "llms.txt"), llmsText(pages, origin)),
  ]);
  return routes;
}
