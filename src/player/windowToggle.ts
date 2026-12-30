import { WINDOW_IDS, type WindowId, type WindowMode } from "../core";
import {
  panelState,
  raiseWindow,
  rememberSwept,
  setDrawerOpen,
  showPanelWindow,
  windowStackStore,
} from "../store";

import { setWindowMode } from "./actions";
import { playerState } from "./store";

export function activateExtension(): void {
  if (!panelState().visible) showPanelWindow();
}

export function toggleWindow(id: WindowId): void {
  const open = panelState().visible && playerState().global.windows[id].mode === "open";
  if (open) {
    setWindowMode(id, "minimized");
    return;
  }
  setWindowMode(id, "open");
  raiseWindow(id);
  activateExtension();
}

export function closeWindow(id: WindowId): void {
  setWindowMode(id, "closed");
}

const windowsIn = (mode: WindowMode): WindowId[] =>
  WINDOW_IDS.filter((id) => playerState().global.windows[id].mode === mode);

export function minimizeAllWindows(): void {
  const open = windowsIn("open");
  for (const id of open) setWindowMode(id, "minimized");
  rememberSwept(open);
  setDrawerOpen(false);
}

export function restoreWindows(): void {
  const minimized = windowsIn("minimized");
  const swept = windowStackStore.getState().swept.filter((id) => minimized.includes(id));
  for (const id of swept.length ? swept : minimized) setWindowMode(id, "open");
  activateExtension();
}
