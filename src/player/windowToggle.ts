import { SWEPT_IDS, type WindowId } from "../core";
import { raiseWindow, setDrawerOpen, setWindowsShown, showWindows, windowsState } from "../store";

import { persistGlobal } from "./saving";
import { playerState, updateGlobal } from "./store";
import { openBelow } from "./viewActions";
import { setWindowMode } from "./windowActions";

export function activateExtension(): void {
  if (!windowsState().visible) showWindows();
}

const isWindowShown = (id: WindowId): boolean =>
  windowsState().visible && playerState().global.windows[id].mode === "open";

function focusWindow(id: WindowId): void {
  if (!isWindowShown(id)) {
    openBelow(id);
    setWindowMode(id, "open");
  }
  raiseWindow(id);
  activateExtension();
}

export function toggleWindow(id: WindowId): void {
  if (isWindowShown(id)) setWindowMode(id, "minimized");
  else focusWindow(id);
}

export function followCollapsed(): void {
  setWindowsShown(!playerState().global.collapsed);
}

export function setCollapsed(collapsed: boolean): void {
  updateGlobal({ collapsed });
  persistGlobal();
  if (collapsed) {
    setDrawerOpen(false);
    setWindowsShown(false);
  } else if (windowsState().mounted) showWindows();
}

export function minimizeAllWindows(): void {
  const { windows } = playerState().global;
  const open = SWEPT_IDS.filter((id) => windows[id].mode === "open");
  updateGlobal({ sweptWindows: open });
  for (const id of open) setWindowMode(id, "minimized");
  setDrawerOpen(false);
}

export function restoreWindows(): void {
  const { sweptWindows, windows } = playerState().global;
  for (const id of sweptWindows) {
    if (windows[id].mode === "minimized") setWindowMode(id, "open");
  }
  activateExtension();
}
