import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot, type Point } from "@/core";
import { moveWindow, persistWindows, windowSpot } from "@/player";
import { type StackId } from "@/store";

import { WINDOW_HEAD_CLASS } from "./windowIds";

const DOCK_SNAP_PX = 32;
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

export function settleWindow(id: StackId, node: HTMLElement): void {
  if (node.hidden) return;
  const spot = windowSpot(id);
  if (spot) placeAt(node, fromPanelSpot(spot, boxOf(node), viewportBox()));
  else releasePlacement(node);
}

export function beginWindowDrag(id: StackId, node: HTMLElement, grab: Grab): () => void {
  const dock = dockPoint(node);
  return beginDrag(node, grab, {
    onMove: (point, spot) => {
      const docks = Math.hypot(point.left - dock.left, point.top - dock.top) < DOCK_SNAP_PX;
      if (docks) releasePlacement(node);
      else placeAt(node, point);
      moveWindow(id, docks ? null : spot);
    },
    onDrop: persistWindows,
  });
}
