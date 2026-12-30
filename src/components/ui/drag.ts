import { type Box, clampToBox, type PanelSpot, type Point, toPanelSpot } from "@/core";

const NOT_A_HANDLE_SELECTOR = "input, button, label, ul";

export interface Grab {
  clientX: number;
  clientY: number;
}

export interface DragHandlers {
  onMove: (point: Point, spot: PanelSpot) => void;
  onDrop: () => void;
}

export const isDragHandle = (target: EventTarget | null, handleSelector: string): boolean =>
  target instanceof Element &&
  target.closest(handleSelector) !== null &&
  target.closest(NOT_A_HANDLE_SELECTOR) === null;

export const boxOf = (node: HTMLElement): Box => ({
  width: node.offsetWidth,
  height: node.offsetHeight,
});

export const viewportBox = (): Box => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

export function placeAt(node: HTMLElement, { left, top }: Point): void {
  node.style.left = `${left}px`;
  node.style.top = `${top}px`;
  node.style.right = "auto";
  node.style.bottom = "auto";
}

export function beginDrag(
  node: HTMLElement,
  grab: Grab,
  { onMove, onDrop }: DragHandlers,
): () => void {
  const rect = node.getBoundingClientRect();
  const offX = grab.clientX - rect.left;
  const offY = grab.clientY - rect.top;
  node.style.right = "auto";
  node.style.bottom = "auto";
  const controller = new AbortController();
  const { signal } = controller;
  window.addEventListener(
    "pointermove",
    (e) => {
      const box = boxOf(node);
      const viewport = viewportBox();
      const point = clampToBox({ left: e.clientX - offX, top: e.clientY - offY }, box, viewport);
      onMove(point, toPanelSpot(point, box, viewport));
    },
    { signal },
  );
  const drop = (): void => {
    controller.abort();
    onDrop();
  };
  window.addEventListener("pointerup", drop, { signal });
  window.addEventListener("pointercancel", drop, { signal });
  return () => {
    controller.abort();
  };
}
