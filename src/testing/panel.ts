import { createElement, StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { Panel } from "@/components";
import { PANEL_ID, panelIds } from "@/components/Panel";
import { mountPanel, resetPanel, setPanelShown, unmountPanel } from "@/store";

export function panelNode(): HTMLElement {
  const panel = document.getElementById(PANEL_ID);
  if (!panel) throw new Error("panel did not mount");
  return panel;
}

export function asideNode(): HTMLElement {
  const aside = document.getElementById(panelIds.fragAside);
  if (!aside) throw new Error("fragment window did not mount");
  return aside;
}

export function renderPanel(): HTMLElement {
  render(createElement(StrictMode, null, createElement(Panel)));
  act(() => {
    mountPanel();
  });
  return panelNode();
}

export function showPanel(visible: boolean): void {
  act(() => {
    setPanelShown(visible);
  });
}

export function closePanel(): void {
  act(() => {
    unmountPanel();
  });
}

export function removePanel(): void {
  cleanup();
  resetPanel();
}
