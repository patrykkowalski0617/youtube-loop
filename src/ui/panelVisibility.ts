import { fromPanelSpot } from "../core";
import { playerState } from "../player";
import { claimAutoOpen, panelState, setPanelShown } from "../store";

import { PANEL_ID } from "./dom";
import { placePanel } from "./drag";
import { mountPanel } from "./panel";
import { placeAside } from "./panelAside";
import { boxOf, viewportBox } from "./viewport";

const FLASH_CLASS = "ytloop-flash";
const FLASH_MS = 900;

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

export function togglePanel(): void {
  const panel = mountPanel();
  if (!panel) return;
  const show = !isPanelVisible();
  setPanelVisible(show);
  if (!show) return;
  panel.classList.add(FLASH_CLASS);
  setTimeout(() => {
    panel.classList.remove(FLASH_CLASS);
  }, FLASH_MS);
}
