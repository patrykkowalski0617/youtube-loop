import {
  type PanelSpot,
  patchWindows,
  type WindowId,
  type WindowMode,
  type WindowPrefs,
} from "../core";

import { persistGlobal } from "./saving";
import { playerState, updateGlobal } from "./store";

function updateWindow(id: WindowId, patch: Partial<WindowPrefs>): void {
  const { windows } = playerState().global;
  updateGlobal({ windows: patchWindows(windows, id, patch) });
}

export function setWindowMode(id: WindowId, mode: WindowMode): void {
  updateWindow(id, { mode });
  persistGlobal();
}

export function moveWindow(id: WindowId, spot: PanelSpot | null): void {
  updateWindow(id, { spot });
}
