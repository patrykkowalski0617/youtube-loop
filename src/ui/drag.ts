import { clampToBox, toPanelSpot } from "../core";
import { persistPanelPosition, setPanelSpot } from "../player";

import { placeAside } from "./panelAside";
import { boxOf, viewportBox } from "./viewport";

const NOT_A_HANDLE_SELECTOR = "input, button, label, ul";

export function placePanel(target: HTMLElement, left: number, top: number): void {
  target.style.left = `${left}px`;
  target.style.top = `${top}px`;
  target.style.right = "auto";
  target.style.bottom = "auto";
  placeAside(target);
}

export function enableDrag(handles: HTMLElement[], target: HTMLElement): void {
  let dragging = false;
  let offX = 0;
  let offY = 0;
  const start = (e: MouseEvent): void => {
    if (e.target instanceof Element && e.target.closest(NOT_A_HANDLE_SELECTOR)) return;
    dragging = true;
    const rect = target.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    target.style.right = "auto";
    target.style.bottom = "auto";
    e.preventDefault();
  };
  for (const handle of handles) handle.addEventListener("mousedown", start);
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const panel = boxOf(target);
    const viewport = viewportBox();
    const point = clampToBox({ left: e.clientX - offX, top: e.clientY - offY }, panel, viewport);
    placePanel(target, point.left, point.top);
    setPanelSpot(toPanelSpot(point, panel, viewport));
  });
  window.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    persistPanelPosition();
  });
}
