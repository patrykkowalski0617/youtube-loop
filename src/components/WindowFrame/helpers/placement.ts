import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot, type Point, type WindowId } from "@/core";
import { moveWindow, persistWindows, playerState } from "@/player";

import { WINDOW_HEAD_CLASS } from "./windowIds";

const DOCK_REACH_SIDE_PX = 80;
const DOCK_REACH_ABOVE_PX = 64;
const reachesDock = (point: Point, dock: Point): boolean =>
  Math.abs(point.left - dock.left) < DOCK_REACH_SIDE_PX &&
  point.top > dock.top - DOCK_REACH_ABOVE_PX;

const PLACEMENT = ["left", "top", "right", "bottom"] as const;

export const isWindowHandle = (target: EventTarget | null): boolean =>
  isDragHandle(target, `.${WINDOW_HEAD_CLASS}`);

function releasePlacement(node: HTMLElement): void {
  for (const property of PLACEMENT) node.style.removeProperty(property);
}

function dockPoint(node: HTMLElement): Point {
  const held = PLACEMENT.map((property) => node.style.getPropertyValue(property));
  releasePlacement(node);
  const { left, top } = node.getBoundingClientRect();
  PLACEMENT.forEach((property, index) => {
    node.style.setProperty(property, held[index] ?? "");
  });
  return { left, top };
}

export function settleWindow(id: WindowId, node: HTMLElement): void {
  if (node.hidden) return;
  const { spot } = playerState().global.windows[id];
  if (spot) placeAt(node, fromPanelSpot(spot, boxOf(node), viewportBox()));
  else releasePlacement(node);
}

export function beginWindowDrag(id: WindowId, node: HTMLElement, grab: Grab): () => void {
  const dock = dockPoint(node);
  return beginDrag(node, grab, {
    onMove: (point, spot) => {
      const docks = reachesDock(point, dock);
      if (docks) releasePlacement(node);
      else placeAt(node, point);
      moveWindow(id, docks ? null : spot);
    },
    onDrop: persistWindows,
  });
}
