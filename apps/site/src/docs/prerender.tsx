import { renderToString } from "react-dom/server";
import { App } from "../App.tsx";
import { DocsPage } from "./DocsPage.tsx";
import { plainText } from "./markdown.ts";
import { DOC_PAGES, type DocPage } from "./pages.ts";

export { DOC_PAGES as SITE_DOC_PAGES };
import type { RouteKind } from "../Site.tsx";
import { StatesFigure } from "./StatesFigure.tsx";

export interface PrerenderedPage {
  readonly path: string;
  readonly file: string;
  readonly html: string;
}

export interface RoutePreloads {
  readonly home?: readonly string[];
  readonly docs?: readonly string[];
  readonly docFiles?: Readonly<Partial<Record<DocPage["file"], readonly string[]>>>;
  readonly studioDoc?: readonly string[];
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
  if (!pattern.test(html)) throw new Error(`index.html has nothing matching ${String(pattern)} to prerender into`);
  return html.replace(pattern, (_, before: string) => `${before}${value}`);
}

function withPreloads(html: string, preloads: readonly string[] | undefined): string {
  if (!preloads || preloads.length === 0) return html;
  const tags = preloads
    .filter((href) => !html.includes(`href="${href}"`))
    .map((href) => `    <link rel="modulepreload" crossorigin href="${escapeHtml(href)}" />`)
    .join("\n");
  if (!tags) return html;
  return html.replace("</head>", `${tags}\n  </head>`);
}

function withBody(html: string, route: RouteKind | "not-found", body: string): string {
  const pattern = /<div id="root"><\/div>/;
  if (!pattern.test(html)) throw new Error('index.html has no <div id="root"></div> to prerender into');
  return html.replace(pattern, () => `<div id="root" data-route="${route}">${body}</div>`);
}

function documentOf(template: string, page: DocPage, body: string, preloads?: readonly string[]): string {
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
  ];
  const withHead = head.reduce((html, [pattern, value]) => (value === undefined ? html : replaced(html, pattern, value)), template);
  return withBody(withPreloads(withHead, preloads), "docs", body);
}

export function prerenderHome(template: string, preloads?: readonly string[]): PrerenderedPage {
  return {
    path: "/",
    file: "index.html",
    html: withBody(withPreloads(template, preloads), "home", renderToString(<App />)),
  };
}

export function prerenderDocs(template: string, preloads?: RoutePreloads): readonly PrerenderedPage[] {
  return DOC_PAGES.map((page) => {
    const filePreloads = preloads?.docFiles?.[page.file] ?? [];
    const pagePreloads = [
      ...(preloads?.docs ?? []),
      ...filePreloads,
      ...(page.file === "README.md" && page.slug === "studio" ? (preloads?.studioDoc ?? []) : []),
    ];
    return {
      path: page.path,
      file: `${page.path.slice(1)}.html`,
      html: documentOf(
        template,
        page,
        renderToString(<DocsPage pathname={encodeURI(page.path)} pages={DOC_PAGES} statesFigure={StatesFigure} />),
        pagePreloads,
      ),
    };
  });
}

export function prerenderNotFound(template: string, preloads?: readonly string[]): PrerenderedPage {
  const titled = replaced(template, /(<title>)[^<]*(?=<\/title>)/, "Not found · Vibestack");
  return {
    path: "/404",
    file: "404.html",
    html: withBody(withPreloads(titled, preloads), "not-found", renderToString(<DocsPage pathname="/404" pages={DOC_PAGES} />)),
  };
}

export function renderReference(page: DocPage) {
  return renderToString(<DocsPage pathname={encodeURI(page.path)} pages={[page]} />);
}

export function prerenderReference(template: string, page: DocPage, root: string, preloads?: readonly string[]) {
  const payload = JSON.stringify(page).replace(/[<>&\u2028\u2029]/g, (character) => "\\u" + character.charCodeAt(0).toString(16).padStart(4, "0"));
  const html = documentOf(template, page, root, preloads);
  if (!html.includes("</body>")) throw new Error("Missing reference document body");
  return html.replace("</body>", () => '<script id="reference-data" type="application/json">' + payload + "</script></body>");
}

export function prerenderSite(template: string, preloads?: RoutePreloads): readonly PrerenderedPage[] {
  return [prerenderHome(template, preloads?.home), ...prerenderDocs(template, preloads), prerenderNotFound(template, preloads?.docs)];
}
