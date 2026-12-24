import { type Box, fromPanelSpot } from "@/core";
import { playerState } from "@/player";

import { placeAside } from "./placeAside";

export const boxOf = (node: HTMLElement): Box => ({
  width: node.offsetWidth,
  height: node.offsetHeight,
});

export const viewportBox = (): Box => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

export function placePanel(target: HTMLElement, left: number, top: number): void {
  target.style.left = `${left}px`;
  target.style.top = `${top}px`;
  target.style.right = "auto";
  target.style.bottom = "auto";
  placeAside(target);
}

export function applyStoredPosition(panel: HTMLElement): void {
  const { panelX, panelY } = playerState().global;
  if (panel.hidden || panelX == null || panelY == null) return;
  const point = fromPanelSpot({ x: panelX, y: panelY }, boxOf(panel), viewportBox());
  placePanel(panel, point.left, point.top);
}
