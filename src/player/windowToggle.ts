import { DOCKED_IDS, type WindowId, type WindowMode } from "../core";
import { panelState, raiseWindow, setDrawerOpen, showPanelWindow } from "../store";

import { playerState, updateGlobal } from "./store";
import { openBelow } from "./viewActions";
import { setWindowMode } from "./windowActions";

export function activateExtension(): void {
  if (!panelState().visible) showPanelWindow();
}

const isWindowShown = (id: WindowId): boolean =>
  panelState().visible && playerState().global.windows[id].mode === "open";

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

const windowsIn = (mode: WindowMode): WindowId[] =>
  DOCKED_IDS.filter((id) => playerState().global.windows[id].mode === mode);

export function minimizeAllWindows(): void {
  const open = windowsIn("open");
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
