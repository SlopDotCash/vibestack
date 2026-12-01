import { lazy, Suspense } from "react";
import { App } from "./App.tsx";

const DocsPage = lazy(() => import("./docs/DocsPage.tsx").then(({ DocsPage }) => ({ default: DocsPage })));

export function Site({ pathname }: { readonly pathname: string }) {
  if (pathname === "/" || pathname === "/index.html") return <App />;
  return (
    <Suspense>
      <DocsPage pathname={pathname} />
    </Suspense>
  );
}
