import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot, PICKER_IDS, type Point, type WindowId } from "@/core";
import { moveWindow, persistWindows, playerState } from "@/player";

import { pickerAnchorBottom } from "./pickerAnchor";
import { restingTop } from "./restingTop";
import { WINDOW_HEAD_CLASS } from "./windowIds";

const DOCK_REACH_SIDE_PX = 80;
const DOCK_REACH_ABOVE_PX = 64;
const PICKER_GAP_PX = 8;
const CLEARANCE_PROPERTY = "--taskbar-clearance";

const isPicker = (id: WindowId): boolean => PICKER_IDS.includes(id);

const reachesDock = (id: WindowId, point: Point, dock: Point): boolean =>
  Math.abs(point.left - dock.left) < DOCK_REACH_SIDE_PX &&
  point.top > dock.top - DOCK_REACH_ABOVE_PX &&
  (!isPicker(id) || point.top < dock.top + DOCK_REACH_ABOVE_PX);

const PLACEMENT = ["left", "top", "right", "bottom"] as const;

export const isWindowHandle = (target: EventTarget | null): boolean =>
  isDragHandle(target, `.${WINDOW_HEAD_CLASS}`);

function releasePlacement(node: HTMLElement): void {
  for (const property of PLACEMENT) node.style.removeProperty(property);
}

const taskbarClearance = (): number =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(CLEARANCE_PROPERTY)) || 0;

function rest(id: WindowId, node: HTMLElement): void {
  releasePlacement(node);
  const below = isPicker(id) ? pickerAnchorBottom() : null;
  if (below === null) return;
  const top = restingTop({
    below,
    height: node.offsetHeight,
    viewport: window.innerHeight,
    clearance: taskbarClearance(),
    gap: PICKER_GAP_PX,
  });
  node.style.top = `${top}px`;
  node.style.bottom = "auto";
}

function dockPoint(id: WindowId, node: HTMLElement): Point {
  const held = PLACEMENT.map((property) => node.style.getPropertyValue(property));
  rest(id, node);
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
  else rest(id, node);
}

export function beginWindowDrag(id: WindowId, node: HTMLElement, grab: Grab): () => void {
  const dock = dockPoint(id, node);
  return beginDrag(node, grab, {
    onMove: (point, spot) => {
      const docks = reachesDock(id, point, dock);
      if (docks) rest(id, node);
      else placeAt(node, point);
      moveWindow(id, docks ? null : spot);
    },
    onDrop: persistWindows,
  });
}
