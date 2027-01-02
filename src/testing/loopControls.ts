import { createElement, StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { LoopControls, Taskbar } from "@/components";
import { loopControlIds } from "@/components/LoopControls";
import { updateGlobal } from "@/player";
import { mountWindows, resetWindows, setWindowsShown, unmountWindows } from "@/store";

export function fragmentWindow(): HTMLElement {
  const panel = document.getElementById(loopControlIds.fragAside);
  if (!panel) throw new Error("fragment window did not mount");
  return panel;
}

export function renderLoopControls(): HTMLElement {
  history.replaceState(null, "", "/watch?v=panel");
  render(createElement(StrictMode, null, createElement(LoopControls), createElement(Taskbar)));
  act(() => {
    updateGlobal({ collapsed: false });
    mountWindows();
  });
  return fragmentWindow();
}

export function showLoopWindows(visible: boolean): void {
  act(() => {
    setWindowsShown(visible);
  });
}

export function closeWindows(): void {
  act(() => {
    unmountWindows();
  });
}

export function removeLoopControls(): void {
  cleanup();
  resetWindows();
}
