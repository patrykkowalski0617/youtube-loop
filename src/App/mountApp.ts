import { createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";

import { createSurface } from "@/components/ui";

import { App } from "./App";

const ROOT_ID = "ytloop-root";
const SURFACE_ID = "ytloop-surface";

let root: Root | null = null;

export function mountApp(): void {
  if (root) return;
  const { host, container } = createSurface(ROOT_ID, SURFACE_ID);
  document.body.appendChild(host);
  root = createRoot(container);
  root.render(createElement(StrictMode, null, createElement(App)));
}
