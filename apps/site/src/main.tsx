import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./main.css";
import { Site } from "./Site.tsx";

const root = document.getElementById("root");
const page = (
  <StrictMode>
    <Site pathname={window.location.pathname} />
  </StrictMode>
);
if (root?.firstElementChild) hydrateRoot(root, page);
else if (root) createRoot(root).render(page);
