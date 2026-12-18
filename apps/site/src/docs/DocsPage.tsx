import { useState, type ComponentType } from "react";
import { cn, focusRing } from "@repo/ui";
import { DOC_NAV_GROUPS, DOC_NAV_ORDER, HAS_REFERENCE } from "virtual:docs-nav";
import type { DocFile, DocNavPage, DocPage } from "virtual:docs-data";
import { SiteHeader } from "../SiteHeader.tsx";
import { StackFooter } from "../StackFooter.tsx";
import { FIGURES } from "./figures.tsx";
import type { Block } from "./markdown.ts";
import { Inlines, MarkdownBlock } from "./Markdown.tsx";
import { PreviewGallery } from "./preview-gallery.tsx";
import { ReferenceSearch } from "./ReferenceSearch.tsx";
import { checkout, components, home, type ReferenceDoc } from "./reference-shared.ts";

type Part =
  | { readonly kind: "block"; readonly block: Block }
  | { readonly kind: "figure"; readonly key: string; readonly Figure: ComponentType };

function figureFor(key: `${DocFile}#${string}`, statesFigure?: ComponentType): ComponentType | undefined {
  if (key === "README.md#studio" && statesFigure) return statesFigure;
  return FIGURES[key];
}

function partsOf(page: DocPage, statesFigure?: ComponentType): Part[] {
  const PageFigure = figureFor(`${page.file}#${page.slug}`, statesFigure);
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
    const Figure = figureFor(`${page.file}#${block.slug}`, statesFigure);
    if (Figure) {
      parts.push({ kind: "figure", key: block.slug, Figure });
      figuredDepth = block.depth;
    }
  }
  return parts;
}

function DocsNav({ current }: { readonly current: DocPage | undefined }) {
  return (
    <nav aria-label="Docs" className="flex flex-col gap-6 text-sm">
      {DOC_NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <h2 className="px-2 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</h2>
          <ul className="flex flex-col gap-0.5">
            {HAS_REFERENCE && group.label === "Reference" && [[home, "Source reference"], [components, "Components"]].map(([path, label]) => (
              <li key={path}>
                <a href={path} aria-current={current?.path === path ? "page" : undefined}
                  className={cn(focusRing, "block rounded-md px-2 py-1.5", current?.path === path
                    ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>{label}</a>
              </li>
            ))}
            {group.pages.map((page) => {
              const active = page.path === current?.path;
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

function PageLink({ page, rel }: { readonly page: DocNavPage; readonly rel: "prev" | "next" }) {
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

function Article({ page, statesFigure }: { readonly page: ReferenceDoc; readonly statesFigure?: ComponentType }) {
  const pageIndex = DOC_NAV_ORDER.findIndex((item) => item.path === page.path);
  const previous = pageIndex > 0 ? DOC_NAV_ORDER[pageIndex - 1] : undefined;
  const next = pageIndex >= 0 ? DOC_NAV_ORDER[pageIndex + 1] : undefined;
  const parts = partsOf(page, statesFigure);
  return (
    <>
      <article className={cn("flex max-w-3xl flex-col gap-5", page.file === "reference" && "[overflow-wrap:anywhere]")}>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          <Inlines inlines={page.title} />
        </h1>
        {page.path === "/docs" && HAS_REFERENCE && (
          <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm underline underline-offset-4">
            <a className={focusRing} href={home}>Search declarations</a>
            <a className={focusRing} href={components}>Try components</a>
            <a className={focusRing} href={checkout}>Trace a checkout</a>
          </p>
        )}
        {page.file === "reference" && <>
          {page.path !== home && <a className={cn(focusRing, "w-fit text-sm underline underline-offset-4")} href={home}>All declarations</a>}
          {page.path === home && page.letters && <ReferenceSearch letters={page.letters} />}
          {page.previews && <PreviewGallery manifest={page.previews} />}
        </>}
        {parts.map((part, index) =>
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
  );
}

export function DocsPage({
  pathname,
  pages,
  statesFigure,
}: {
  readonly pathname: string;
  readonly pages: readonly DocPage[];
  readonly statesFigure?: ComponentType;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const normalized = pathname.replace(/\/+$/, "");
  const page = pages.find((candidate) => encodeURI(candidate.path) === normalized);
  const inDocs = pathname === "/docs" || pathname.startsWith("/docs/");
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader inDocs={inDocs} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        {inDocs && (
          <aside className="mb-8 lg:mb-0">
            <div className="rounded-lg border border-border lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:rounded-none lg:border-0 lg:pb-10">
              <button
                type="button"
                aria-expanded={navOpen}
                aria-controls="docs-sidebar-nav"
                onClick={() => setNavOpen((open) => !open)}
                className={cn(focusRing, "flex w-full cursor-pointer items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium lg:hidden")}
              >
                <span>{page?.label ?? "Docs"}</span>
                <span aria-hidden className="text-xs text-muted-foreground">
                  {navOpen ? "−" : "+"}
                </span>
              </button>
              <div id="docs-sidebar-nav" className={cn("border-t border-border px-2 py-4 lg:block lg:border-0 lg:p-0", navOpen ? "block" : "hidden")}>
                <DocsNav current={page} />
              </div>
            </div>
          </aside>
        )}
        <main className={cn("min-w-0 pb-24", !inDocs && "lg:col-span-2")}>
          {page ? <Article page={page} statesFigure={statesFigure} /> : <NotFound />}
        </main>
      </div>
      <StackFooter />
    </div>
  );
}
