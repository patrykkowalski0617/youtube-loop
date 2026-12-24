import { notify } from "../player";
import { drawerState, type TabId, updateDrawer } from "../store";

import { DRAWER_BODY_ID } from "./dom";
import { renderSavedTab } from "./savedTab";
import { renderStatsTab } from "./statsTab";

/** @internal */
export const isSideDrawerOpen = (): boolean => drawerState().open;

export function renderDrawerBody(): void {
  const body = document.getElementById(DRAWER_BODY_ID);
  if (!body || !isSideDrawerOpen()) return;
  const { tab } = drawerState();
  if (tab === "saved") void renderSavedTab(body);
  if (tab === "stats") void renderStatsTab(body);
}

export function setActiveTab(tab: TabId): void {
  updateDrawer({ tab });
  if (tab === "saved") notify("saved");
}

export function refreshTab(tab: TabId): void {
  if (tab === drawerState().tab) renderDrawerBody();
}

export function setSideDrawerOpen(open: boolean): void {
  updateDrawer({ open });
}
