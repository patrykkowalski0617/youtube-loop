import { fromPanelSpot } from "../core";
import { playerState } from "../player";
import { claimAutoOpen, panelState, setPanelShown } from "../store";

import { ACTIVE_BUTTON_CLASS, PANEL_ID, PLAYER_BUTTON_ID } from "./dom";
import { placePanel } from "./drag";
import { placeAside } from "./panelAside";
import { boxOf, viewportBox } from "./viewport";

export const getPanel = (): HTMLElement | null => document.getElementById(PANEL_ID);

export const isPanelVisible = (): boolean => getPanel() != null && panelState().visible;

export function setPanelVisible(visible: boolean): void {
  const panel = getPanel();
  if (!panel) return;
  setPanelShown(visible);
  panel.hidden = !visible;
  if (visible) {
    applyStoredPanelPosition();
    placeAside(panel);
  }
  document.getElementById(PLAYER_BUTTON_ID)?.classList.toggle(ACTIVE_BUTTON_CLASS, visible);
}

export function autoOpenPanel(videoId: string | null, open: boolean): void {
  if (claimAutoOpen(videoId)) setPanelVisible(open);
}

export function applyStoredPanelPosition(): void {
  const panel = getPanel();
  const { panelX, panelY } = playerState().global;
  if (!panel || panel.hidden || panelX == null || panelY == null) return;
  const point = fromPanelSpot({ x: panelX, y: panelY }, boxOf(panel), viewportBox());
  placePanel(panel, point.left, point.top);
}
