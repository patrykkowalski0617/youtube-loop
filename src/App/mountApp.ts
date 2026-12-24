import { createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";

import { App } from "./App";

const ROOT_ID = "ytloop-root";

let root: Root | null = null;

export function mountApp(): void {
  if (root) return;
  const container = document.createElement("div");
  container.id = ROOT_ID;
  document.body.appendChild(container);
  root = createRoot(container);
  root.render(createElement(StrictMode, null, createElement(App)));
}
