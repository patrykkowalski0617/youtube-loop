import { createElement, StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { Panel, Taskbar } from "@/components";
import { panelIds } from "@/components/Panel";
import { mountPanel, resetPanel, setPanelShown, unmountPanel } from "@/store";

export function panelNode(): HTMLElement {
  const panel = document.getElementById(panelIds.fragAside);
  if (!panel) throw new Error("fragment window did not mount");
  return panel;
}

export function renderPanel(): HTMLElement {
  history.replaceState(null, "", "/watch?v=panel");
  render(createElement(StrictMode, null, createElement(Panel), createElement(Taskbar)));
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
