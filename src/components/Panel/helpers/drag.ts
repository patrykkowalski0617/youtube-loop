import { clampToBox, toPanelSpot } from "@/core";
import { persistPanelPosition, setPanelSpot } from "@/player";
import { FRAGMENT_ASIDE_ID } from "@/ui";

import { panelIds } from "./panelIds";
import { boxOf, placePanel, viewportBox } from "./position";

const HANDLE_SELECTOR = `#${panelIds.drag}, #${FRAGMENT_ASIDE_ID}`;
const NOT_A_HANDLE_SELECTOR = "input, button, label, ul";

interface Grab {
  clientX: number;
  clientY: number;
}

export const isDragHandle = (target: EventTarget | null): boolean =>
  target instanceof Element &&
  target.closest(HANDLE_SELECTOR) !== null &&
  target.closest(NOT_A_HANDLE_SELECTOR) === null;

export function beginPanelDrag(panel: HTMLElement, grab: Grab): () => void {
  const rect = panel.getBoundingClientRect();
  const offX = grab.clientX - rect.left;
  const offY = grab.clientY - rect.top;
  panel.style.right = "auto";
  panel.style.bottom = "auto";
  const controller = new AbortController();
  const { signal } = controller;
  window.addEventListener(
    "mousemove",
    (e) => {
      const box = boxOf(panel);
      const viewport = viewportBox();
      const point = clampToBox({ left: e.clientX - offX, top: e.clientY - offY }, box, viewport);
      placePanel(panel, point.left, point.top);
      setPanelSpot(toPanelSpot(point, box, viewport));
    },
    { signal },
  );
  window.addEventListener(
    "mouseup",
    () => {
      controller.abort();
      persistPanelPosition();
    },
    { signal },
  );
  return () => {
    controller.abort();
  };
}
