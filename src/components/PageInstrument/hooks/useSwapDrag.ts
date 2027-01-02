import { type PointerEvent as ReactPointerEvent } from "react";

import { type Place, startsDrag, swapsPlaces } from "../helpers";

const OWN_DRAG_SELECTOR = "[data-fb-strip]";
const DRAGGING_ATTRIBUTE = "data-dragging";

const swallowNextClick = () => {
  const stop = (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
  };
  window.addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => {
    window.removeEventListener("click", stop, { capture: true });
  });
};

const ownsTheDrag = (event: ReactPointerEvent): boolean =>
  event.nativeEvent
    .composedPath()
    .some((node) => node instanceof Element && node.matches(OWN_DRAG_SELECTOR));

export function useSwapDrag(place: Place, enabled: boolean, onSwap: () => void) {
  return (event: ReactPointerEvent<HTMLElement>) => {
    if (!enabled || event.button !== 0 || ownsTheDrag(event)) return;
    const node = event.currentTarget;
    const from = { x: event.clientX, y: event.clientY };
    let dragged = 0;
    let dragging = false;
    const move = (at: PointerEvent) => {
      const dy = at.clientY - from.y;
      dragging ||= startsDrag(at.clientX - from.x, dy);
      if (!dragging) return;
      dragged = dy;
      node.setAttribute(DRAGGING_ATTRIBUTE, "");
      node.style.transform = `translateY(${dy}px)`;
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (!dragging) return;
      node.removeAttribute(DRAGGING_ATTRIBUTE);
      node.style.transform = "";
      swallowNextClick();
      if (swapsPlaces(place, dragged)) onSwap();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
}
