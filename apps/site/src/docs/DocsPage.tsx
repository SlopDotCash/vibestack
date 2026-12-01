import type { ComponentType } from "react";
import { cn, focusRing } from "@repo/ui";
import { SiteHeader } from "../SiteHeader.tsx";
import { StackFooter } from "../StackFooter.tsx";
import { FIGURES } from "./figures.tsx";
import type { Block } from "./markdown.ts";
import { Inlines, MarkdownBlock } from "./Markdown.tsx";
import { DOC_GROUPS, DOC_PAGES, findPage, neighbours, type DocPage } from "./pages.ts";

type Part =
  | { readonly kind: "block"; readonly block: Block }
  | { readonly kind: "figure"; readonly key: string; readonly Figure: ComponentType };

function partsOf(page: DocPage): Part[] {
  const PageFigure = FIGURES[`${page.file}#${page.slug}`];
  const parts: Part[] = PageFigure ? [{ kind: "figure", key: page.slug, Figure: PageFigure }] : [];
  let figuredDepth: number | null = PageFigure ? 2 : null;
  for (const block of page.blocks) {
    if (block.kind === "code" && block.lang === "mermaid") {
      if (figuredDepth === null) throw new Error(`${page.path} has a Mermaid diagram under no heading of FIGURES, which the site would show as its source`);
      continue;
    }
    parts.push({ kind: "block", block });
    if (block.kind !== "heading") continue;
    if (figuredDepth !== null && block.depth <= figuredDepth) figuredDepth = null;
    const Figure = FIGURES[`${page.file}#${block.slug}`];
    if (Figure) {
      parts.push({ kind: "figure", key: block.slug, Figure });
      figuredDepth = block.depth;
    }
  }
  return parts;
}

const PARTS: ReadonlyMap<DocPage, readonly Part[]> = new Map(DOC_PAGES.map((page) => [page, partsOf(page)]));

function DocsNav({ current }: { readonly current: DocPage | undefined }) {
  return (
    <nav aria-label="Docs" className="flex flex-col gap-6 text-sm">
      {DOC_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <h2 className="px-2 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</h2>
          <ul className="flex flex-col gap-0.5">
            {group.pages.map((page) => {
              const active = page === current;
              return (
                <li key={page.path}>
                  <a
                    href={page.path}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      focusRing,
                      "block rounded-md px-2 py-1.5 transition-colors duration-fast",
                      active ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {page.label}
                  </a>
                  {active && page.sections.length > 0 && (
                    <ul className="my-1 ml-2 flex flex-col border-l border-border">
                      {page.sections.map((section) => (
                        <li key={section.slug}>
                          <a
                            href={`#${section.slug}`}
                            className={cn(
                              focusRing,
                              "block rounded-sm py-1 pr-2 pl-3 text-xs text-muted-foreground transition-colors duration-fast hover:text-foreground",
                            )}
                          >
                            {section.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function PageLink({ page, rel }: { readonly page: DocPage; readonly rel: "prev" | "next" }) {
  return (
    <a
      href={page.path}
      rel={rel}
      className={cn(
        focusRing,
        "flex flex-col gap-1 rounded-lg border border-border px-4 py-3 transition-colors duration-fast hover:border-primary sm:w-1/2",
        rel === "next" && "items-end text-right sm:ml-auto",
      )}
    >
      <span className="text-xs text-muted-foreground">{rel === "prev" ? "← Previous" : "Next →"}</span>
      <span className="font-medium text-foreground">{page.label}</span>
    </a>
  );
}

function Article({ page }: { readonly page: DocPage }) {
  const { previous, next } = neighbours(page);
  return (
    <>
      <article className="flex max-w-3xl flex-col gap-5">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          <Inlines inlines={page.title} />
        </h1>
        {(PARTS.get(page) ?? partsOf(page)).map((part, index) =>
          part.kind === "figure" ? (
            <div key={`figure-${part.key}`} className="my-2">
              <part.Figure />
            </div>
          ) : (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- a page's blocks are parsed once and never reorder
            <MarkdownBlock key={index} block={part.block} />
          ),
        )}
      </article>
      <nav aria-label="Pages" className="mt-16 flex max-w-3xl flex-col gap-3 sm:flex-row">
        {previous && <PageLink page={previous} rel="prev" />}
        {next && <PageLink page={next} rel="next" />}
      </nav>
    </>
  );
}

function NotFound() {
  return (
    <>
      <title>Not found · Vibestack</title>
      <div className="flex flex-col items-start gap-4 py-16">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="text-muted-foreground">
          <a href="/docs" className={cn(focusRing, "rounded-sm text-primary underline-offset-4 hover:underline")}>
            Read the docs
          </a>{" "}
          or go{" "}
          <a href="/" className={cn(focusRing, "rounded-sm text-primary underline-offset-4 hover:underline")}>
            home
          </a>
          .
        </p>
      </div>
    </>
  );
}

export function DocsPage({ pathname }: { readonly pathname: string }) {
  const page = findPage(pathname);
  const inDocs = pathname === "/docs" || pathname.startsWith("/docs/");
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader inDocs={inDocs} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        {inDocs && (
          <>
            <details className="mb-8 rounded-lg border border-border lg:hidden">
              <summary className={cn(focusRing, "cursor-pointer rounded-lg px-4 py-3 text-sm font-medium")}>
                {page?.label ?? "Docs"}
              </summary>
              <div className="border-t border-border px-2 py-4">
                <DocsNav current={page} />
              </div>
            </details>
            <aside className="hidden lg:block">
              <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto pb-10">
                <DocsNav current={page} />
              </div>
            </aside>
          </>
        )}
        <main className={cn("min-w-0 pb-24", !inDocs && "lg:col-span-2")}>{page ? <Article page={page} /> : <NotFound />}</main>
      </div>
      <StackFooter />
    </div>
  );
}
