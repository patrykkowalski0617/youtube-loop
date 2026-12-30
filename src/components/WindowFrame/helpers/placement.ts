import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot, type WindowId } from "@/core";
import { moveWindow, persistWindows, playerState } from "@/player";

import { WINDOW_HEAD_CLASS } from "./windowIds";

export const isWindowHandle = (target: EventTarget | null): boolean =>
  isDragHandle(target, `.${WINDOW_HEAD_CLASS}`);

function releasePlacement(node: HTMLElement): void {
  for (const property of ["left", "top", "right", "bottom"]) node.style.removeProperty(property);
}

export function settleWindow(id: WindowId, node: HTMLElement): void {
  if (node.hidden) return;
  const { spot } = playerState().global.windows[id];
  if (spot) placeAt(node, fromPanelSpot(spot, boxOf(node), viewportBox()));
  else releasePlacement(node);
}

export const beginWindowDrag = (id: WindowId, node: HTMLElement, grab: Grab): (() => void) =>
  beginDrag(node, grab, {
    onMove: (point, spot) => {
      placeAt(node, point);
      moveWindow(id, spot);
    },
    onDrop: persistWindows,
  });
