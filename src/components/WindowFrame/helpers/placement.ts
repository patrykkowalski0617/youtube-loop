import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import {
  type Anchor,
  fittingSide,
  fromPanelSpot,
  snappedPoint,
  snapSideNear,
  toPanelSpot,
  WINDOW_IDS,
  type WindowId,
} from "@/core";
import { moveWindow, persistWindows, playerState } from "@/player";

import { ANCHOR_WINDOW_ID, WINDOW_ATTRIBUTE, WINDOW_HEAD_CLASS } from "./windowIds";

const ANCHOR: WindowId = "loop";
const SNAPPING: readonly WindowId[] = ["fragments"];
const SNAP_GAP_PX = 12;
const SNAP_REACH_PX = 32;

export const isWindowHandle = (target: EventTarget | null): boolean =>
  isDragHandle(target, `.${WINDOW_HEAD_CLASS}`);

function releasePlacement(node: HTMLElement): void {
  for (const property of ["left", "top", "right", "bottom"]) node.style.removeProperty(property);
}

const rootOf = (node: HTMLElement): ParentNode => node.getRootNode() as Document | ShadowRoot;

function anchorFor(node: HTMLElement): Anchor | null {
  const anchor = rootOf(node).querySelector<HTMLElement>(`#${ANCHOR_WINDOW_ID}`);
  if (!anchor || anchor.hidden) return null;
  const { left, top, width } = anchor.getBoundingClientRect();
  return { left, top, width };
}

function followAnchor(anchor: HTMLElement): void {
  for (const id of WINDOW_IDS.filter((other) => SNAPPING.includes(other))) {
    const node = rootOf(anchor).querySelector<HTMLElement>(`[${WINDOW_ATTRIBUTE}="${id}"]`);
    if (node && playerState().global.windows[id].snap) settleWindow(id, node);
  }
}

export function settleWindow(id: WindowId, node: HTMLElement): void {
  if (node.hidden) return;
  const { spot, snap } = playerState().global.windows[id];
  const anchor = snap ? anchorFor(node) : null;
  const box = boxOf(node);
  const side =
    snap && anchor ? fittingSide(snap, anchor, box, SNAP_GAP_PX, window.innerWidth) : null;
  if (anchor && side) {
    placeAt(node, snappedPoint(anchor, box, side, SNAP_GAP_PX));
  } else if (spot) {
    placeAt(node, fromPanelSpot(spot, box, viewportBox()));
  } else {
    releasePlacement(node);
  }
  if (id === ANCHOR) followAnchor(node);
}

export const beginWindowDrag = (id: WindowId, node: HTMLElement, grab: Grab): (() => void) =>
  beginDrag(node, grab, {
    onMove: (point, spot) => {
      const anchor = SNAPPING.includes(id) ? anchorFor(node) : null;
      const box = boxOf(node);
      const side = anchor ? snapSideNear(point, anchor, box, SNAP_GAP_PX, SNAP_REACH_PX) : null;
      if (anchor && side) {
        const stuck = snappedPoint(anchor, box, side, SNAP_GAP_PX);
        placeAt(node, stuck);
        moveWindow(id, toPanelSpot(stuck, box, viewportBox()), side);
      } else {
        placeAt(node, point);
        moveWindow(id, spot, null);
      }
      if (id === ANCHOR) followAnchor(node);
    },
    onDrop: persistWindows,
  });
