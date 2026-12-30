import { boxOf, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot } from "@/core";
import { playerState } from "@/player";

import { placeAside } from "./placeAside";

export function placePanel(target: HTMLElement, left: number, top: number): void {
  placeAt(target, { left, top });
  placeAside(target);
}

/** @internal */
export function applyStoredPosition(panel: HTMLElement): void {
  const { panelX, panelY } = playerState().global;
  if (panel.hidden || panelX == null || panelY == null) return;
  const point = fromPanelSpot({ x: panelX, y: panelY }, boxOf(panel), viewportBox());
  placePanel(panel, point.left, point.top);
}

export function settlePanel(panel: HTMLElement): void {
  applyStoredPosition(panel);
  placeAside(panel);
}
