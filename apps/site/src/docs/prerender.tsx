import { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { DocsPage } from "./DocsPage.tsx";
import { plainText } from "./markdown.ts";
import { DOC_PAGES, type DocPage } from "./pages.ts";

export interface PrerenderedPage {
  readonly path: string;
  readonly file: string;
  readonly html: string;
}

const ORIGIN = "https://vibestack.fun";
const DESCRIPTION_LENGTH = 160;

const escapeHtml = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function descriptionOf(page: DocPage): string | undefined {
  const first = page.blocks.find((block) => block.kind === "paragraph");
  const text = first?.kind === "paragraph" ? plainText(first.children).replace(/\s+/g, " ").trim() : "";
  if (!text) return undefined;
  return text.length <= DESCRIPTION_LENGTH ? text : `${text.slice(0, DESCRIPTION_LENGTH - 1).trimEnd()}…`;
}

function replaced(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has nothing matching ${String(pattern)} to prerender the docs into`);
  return html.replace(pattern, (_, before: string) => `${before}${value}`);
}

function documentOf(template: string, page: DocPage, body: string): string {
  const title = escapeHtml(`${page.label} · Vibestack docs`);
  const url = escapeHtml(`${ORIGIN}${encodeURI(page.path)}`);
  const description = descriptionOf(page);
  const head: readonly (readonly [RegExp, string | undefined])[] = [
    [/(<title>)[^<]*(?=<\/title>)/, title],
    [/(<link rel="canonical" href=")[^"]*/, url],
    [/(<meta property="og:url" content=")[^"]*/, url],
    [/(<meta property="og:title" content=")[^"]*/, title],
    [/(<meta name="twitter:title" content=")[^"]*/, title],
    [/(name="description"\s+content=")[^"]*/, description && escapeHtml(description)],
    [/(property="og:description"\s+content=")[^"]*/, description && escapeHtml(description)],
    [/(name="twitter:description"\s+content=")[^"]*/, description && escapeHtml(description)],
    [/(<div id="root">)(?=<\/div>)/, body],
  ];
  return head.reduce((html, [pattern, value]) => (value === undefined ? html : replaced(html, pattern, value)), template);
}

export function prerenderDocs(template: string): readonly PrerenderedPage[] {
  return DOC_PAGES.map((page) => ({
    path: page.path,
    file: `${page.path.slice(1)}.html`,
    html: documentOf(
      template,
      page,
      renderToString(
        <Suspense>
          <DocsPage pathname={encodeURI(page.path)} />
        </Suspense>,
      ),
    ),
  }));
}
