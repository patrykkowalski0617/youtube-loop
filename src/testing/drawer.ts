import { createElement, StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { Drawer } from "@/components";
import { resetDrawer, type TabId } from "@/store";
import { setActiveTab, setSideDrawerOpen } from "@/ui";

export function renderDrawer(): void {
  render(createElement(StrictMode, null, createElement(Drawer)));
}

export function showDrawerTab(tab: TabId): void {
  act(() => {
    setSideDrawerOpen(true);
    setActiveTab(tab);
  });
}

export function removeDrawer(): void {
  cleanup();
  resetDrawer();
}
