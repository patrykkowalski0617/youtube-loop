import { useLayoutEffect, useRef } from "react";

import type React from "react";

import type { SegmentRange } from "#types";
import { ignoreThrow } from "#utils";
import { dragRange, gripAt, isInRange, type SegmentGrip } from "../helpers/segmentRange";

type Orientation = "horizontal" | "vertical";

interface DragState {
  grip: SegmentGrip;
  startPosition: number;
  initialRange: SegmentRange;
  downPos: number;
  pointerId: number;
  element: HTMLElement;
  moved: boolean;
}

interface Params {
  range: SegmentRange;
  totalSegments: number;
  onChange: (range: SegmentRange) => void;
  orientation?: Orientation;
  minSpan?: number;
  maxSpan?: number | undefined;
  disableMove?: boolean;
  disabled?: boolean;

  grabFromOutside?: boolean;
}

const DRAG_THRESHOLD_PX = 4;
const MIN_SEGMENTS = 2;

const readGeometry = (track: HTMLElement | null, isVertical: boolean) => {
  const [first, second] = track?.children ?? [];
  if (!first) return null;
  const edgeOf = (rect: DOMRect) => (isVertical ? rect.top : rect.left);
  const firstRect = first.getBoundingClientRect();
  const origin = edgeOf(firstRect);
  const size = isVertical ? firstRect.height : firstRect.width;
  const stride = second ? edgeOf(second.getBoundingClientRect()) - origin : size;
  return stride > 0 ? { origin, stride } : null;
};

const showDrag = ({ element, pointerId, grip }: DragState, isVertical: boolean) => {
  element.dataset.dragging = "";
  ignoreThrow(() => {
    element.setPointerCapture(pointerId);
  });
  const resizeCursor = isVertical ? "ns-resize" : "ew-resize";
  document.body.style.userSelect = "none";
  document.body.style.cursor = grip === "move" ? "grabbing" : resizeCursor;
};

const hideDrag = ({ element, pointerId }: DragState) => {
  element.classList.remove("at-min");
  delete element.dataset.dragging;
  ignoreThrow(() => {
    element.releasePointerCapture(pointerId);
  });
  document.body.style.userSelect = "";
  document.body.style.cursor = "";
};

export const useSegmentRangeDrag = (params: Params) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const paramsRef = useRef(params);

  useLayoutEffect(() => {
    paramsRef.current = params;
  });

  const isVertical = () => paramsRef.current.orientation === "vertical";
  const posOf = (e: PointerEvent | React.PointerEvent) => (isVertical() ? e.clientY : e.clientX);

  const positionOn = (pos: number): number | null => {
    const geometry = readGeometry(trackRef.current, isVertical());
    return geometry && (pos - geometry.origin) / geometry.stride;
  };

  const moveDrag = (drag: DragState, e: PointerEvent) => {
    const pos = posOf(e);
    if (!drag.moved) {
      if (Math.abs(pos - drag.downPos) < DRAG_THRESHOLD_PX) return;
      drag.moved = true;
      didDragRef.current = true;
      showDrag(drag, isVertical());
    }
    e.preventDefault();

    const position = positionOn(pos);
    if (position === null) return;
    const {
      range: current,
      totalSegments,
      minSpan = 0,
      maxSpan = Infinity,
      onChange,
    } = paramsRef.current;
    const { range, isBlockedByMinSpan } = dragRange({
      grip: drag.grip,
      initialRange: drag.initialRange,
      offset: Math.round(position - drag.startPosition),
      last: totalSegments - 1,
      minSpan,
      maxSpan,
    });

    drag.element.classList.toggle("at-min", isBlockedByMinSpan);
    if (range.start !== current.start || range.end !== current.end) onChange(range);
  };

  const followPointer = (drag: DragState) => {
    const listening = new AbortController();
    const { signal } = listening;
    const release = () => {
      listening.abort();
      isDraggingRef.current = false;
      hideDrag(drag);
    };
    const move = (e: PointerEvent) => {
      moveDrag(drag, e);
    };

    isDraggingRef.current = true;
    window.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", release, { signal });
    window.addEventListener("pointercancel", release, { signal });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const { range, totalSegments, disabled, disableMove, grabFromOutside } = paramsRef.current;
    if (disabled || isDraggingRef.current || e.button !== 0) return;

    didDragRef.current = false;
    if (totalSegments < MIN_SEGMENTS) return;

    const position = positionOn(posOf(e));
    if (position === null || position < 0 || position >= totalSegments) return;
    if (!grabFromOutside && !isInRange(range, Math.floor(position))) return;

    const grip = gripAt(range, position);
    if (grip === "move" && disableMove) return;

    followPointer({
      grip,
      startPosition: position,
      initialRange: { start: range.start, end: range.end },
      downPos: posOf(e),
      pointerId: e.pointerId,
      element: e.currentTarget,
      moved: false,
    });
  };

  const consumeDragFlag = () => {
    const didDrag = didDragRef.current;
    didDragRef.current = false;
    return didDrag;
  };

  return { trackRef, onPointerDown, consumeDragFlag };
};
