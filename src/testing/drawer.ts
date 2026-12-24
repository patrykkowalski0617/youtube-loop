import { createElement, StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { Drawer } from "@/components";
import {
  clearPendingRemovals,
  resetDrawer,
  setDrawerOpen,
  type TabId,
  updateDrawer,
} from "@/store";

export function renderDrawer(): void {
  render(createElement(StrictMode, null, createElement(Drawer)));
}

export function showDrawerTab(tab: TabId): void {
  act(() => {
    setDrawerOpen(true);
    updateDrawer({ tab });
  });
}

export function removeDrawer(): void {
  cleanup();
  clearPendingRemovals();
  resetDrawer();
}
