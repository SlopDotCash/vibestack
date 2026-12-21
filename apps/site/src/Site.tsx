import type { ReactElement } from "react";
import type { DocPage } from "virtual:docs-data";

export type RouteKind = "home" | "docs";

export interface LoadedSiteRoute {
  readonly kind: RouteKind;
  readonly element: ReactElement;
}

async function loadDocPages(pathname: string): Promise<readonly DocPage[]> {
  if (pathname === "/docs/reference/checkout" || pathname === "/docs/reference/checkout/") {
    return (await import("virtual:docs-file/examples/order/src/app.vibe")).DOC_FILE_PAGES;
  }
  if (pathname === "/docs/reference" || pathname.startsWith("/docs/reference/")) {
    const { referencePayload } = await import("./docs/reference-shared.ts");
    return referencePayload(pathname, typeof document === "undefined" ? undefined : document.getElementById("reference-data")?.textContent);
  }
  if (pathname === "/docs/spec" || pathname.startsWith("/docs/spec/")) {
    return (await import("virtual:docs-file/SPEC.md")).DOC_FILE_PAGES;
  }
  if (pathname === "/docs" || pathname.startsWith("/docs/")) {
    return (await import("virtual:docs-file/README.md")).DOC_FILE_PAGES;
  }
  return [];
}

export async function loadSiteRoute(pathname: string): Promise<LoadedSiteRoute> {
  if (pathname === "/" || pathname === "/index.html") {
    const { App } = await import("./App.tsx");
    return { kind: "home", element: <App /> };
  }
  if (pathname === "/docs/studio" || pathname === "/docs/studio/") {
    const [{ DocsPage }, pages, { StatesFigure }] = await Promise.all([
      import("./docs/DocsPage.tsx"),
      loadDocPages(pathname),
      import("./docs/StatesFigure.tsx"),
    ]);
    return { kind: "docs", element: <DocsPage pathname={pathname} pages={pages} statesFigure={StatesFigure} /> };
  }
  const [{ DocsPage }, pages] = await Promise.all([
    import("./docs/DocsPage.tsx"),
    loadDocPages(pathname),
  ]);
  return { kind: "docs", element: <DocsPage pathname={pathname} pages={pages} /> };
}
