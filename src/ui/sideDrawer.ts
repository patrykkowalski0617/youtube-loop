import { notify } from "../player";
import { drawerState, type TabId, updateDrawer } from "../store";

import { DRAWER_BODY_ID } from "./dom";
import { closeLanguageMenu } from "./languageSelect";
import { renderSavedTab } from "./savedTab";
import { renderSettingsTab } from "./settingsTab";
import { renderStatsTab } from "./statsTab";

/** @internal */
export const isSideDrawerOpen = (): boolean => drawerState().open;

export function renderDrawerBody(): void {
  const body = document.getElementById(DRAWER_BODY_ID);
  if (!body || !isSideDrawerOpen()) return;
  const { tab } = drawerState();
  if (tab === "saved") {
    void renderSavedTab(body);
    return;
  }
  if (tab === "settings") {
    renderSettingsTab(body);
    return;
  }
  void renderStatsTab(body);
}

export function setActiveTab(tab: TabId): void {
  closeLanguageMenu();
  updateDrawer({ tab });
  if (tab === "saved") notify("saved");
}

export function refreshTab(tab: TabId): void {
  if (tab === drawerState().tab) renderDrawerBody();
}

export function setSideDrawerOpen(open: boolean): void {
  closeLanguageMenu();
  updateDrawer({ open });
}
