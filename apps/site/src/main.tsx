import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./main.css";
import { App } from "./App.tsx";

const DocsPage = lazy(() => import("./docs/DocsPage.tsx").then(({ DocsPage }) => ({ default: DocsPage })));

const pathname = window.location.pathname;
const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      {pathname === "/" || pathname === "/index.html" ? (
        <App />
      ) : (
        <Suspense>
          <DocsPage pathname={pathname} />
        </Suspense>
      )}
    </StrictMode>,
  );
}
