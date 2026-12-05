import { StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import "./main.css";
import { loadSiteRoute } from "./Site.tsx";

interface HotState {
  root?: Root;
}

const hotState = import.meta.hot?.data as HotState | undefined;
const container = document.getElementById("root");
const pathname = window.location.pathname;
let root = hotState?.root;

async function mount() {
  if (!container) return;
  const route = await loadSiteRoute(pathname);
  const page = <StrictMode>{route.element}</StrictMode>;
  if (root) {
    root.render(page);
  } else if (container.firstElementChild && container.dataset.route === route.kind) {
    root = hydrateRoot(container, page);
  } else {
    root = createRoot(container);
    root.render(page);
  }
}

if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose((data: HotState) => {
    data.root = root;
  });
}

mount().catch(() => {
  if (container && !container.firstElementChild) {
    container.textContent = "Failed to load page. Please reload.";
  }
});
