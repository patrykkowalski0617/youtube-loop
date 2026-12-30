import { type WindowId } from "../core";
import { panelState, raiseWindow, setPanelShown, showPanelWindow } from "../store";

import { setWindowMode } from "./actions";
import { playerState } from "./store";

export function toggleWindow(id: WindowId): void {
  const open = panelState().visible && playerState().global.windows[id].mode === "open";
  if (open) {
    setWindowMode(id, "minimized");
    return;
  }
  setWindowMode(id, "open");
  raiseWindow(id);
  if (id === "loop" || !panelState().visible) showPanelWindow();
}

export function closeWindow(id: WindowId): void {
  if (id === "loop") setPanelShown(false);
  else setWindowMode(id, "closed");
}
