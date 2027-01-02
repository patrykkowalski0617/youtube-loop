import { useLayoutEffect, useRef } from "react";
import type React from "react";

import { ignoreThrow } from "#utils";
import type { SegmentRange } from "#types";

type Orientation = "horizontal" | "vertical";
type DragType = "start" | "end" | "move";

interface DragState {
  type: DragType;
  startIdx: number;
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

export const useSegmentRangeDrag = ({
  range,
  totalSegments,
  onChange,
  orientation = "horizontal",
  minSpan = 0,
  maxSpan = Infinity,
  disableMove = false,
  disabled = false,
  grabFromOutside = false,
}: Params) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const didDragRef = useRef(false);

  const rangeRef = useRef(range);
  const onChangeRef = useRef(onChange);
  const totalRef = useRef(totalSegments);
  const orientationRef = useRef(orientation);
  const minSpanRef = useRef(minSpan);
  const maxSpanRef = useRef(maxSpan);
  const disableMoveRef = useRef(disableMove);
  const disabledRef = useRef(disabled);
  const grabFromOutsideRef = useRef(grabFromOutside);

  useLayoutEffect(() => {
    rangeRef.current = range;
    onChangeRef.current = onChange;
    totalRef.current = totalSegments;
    orientationRef.current = orientation;
    minSpanRef.current = minSpan;
    maxSpanRef.current = maxSpan;
    disableMoveRef.current = disableMove;
    disabledRef.current = disabled;
    grabFromOutsideRef.current = grabFromOutside;
  });

  const isVertical = () => orientationRef.current === "vertical";
  const posOf = (e: PointerEvent | React.PointerEvent) =>
    isVertical() ? e.clientY : e.clientX;

  const readGeometry = (): { origin: number; stride: number } | null => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return null;
    const first = (track.children[0] as HTMLElement).getBoundingClientRect();
    const vertical = isVertical();
    const origin = vertical ? first.top : first.left;
    let stride = vertical ? first.height : first.width;
    if (track.children.length > 1) {
      const second = (track.children[1] as HTMLElement).getBoundingClientRect();
      stride = (vertical ? second.top : second.left) - origin;
    }
    return stride > 0 ? { origin, stride } : null;
  };

  const stableMoveRef = useRef<EventListener | null>(null);
  const stableUpRef = useRef<EventListener | null>(null);

  useLayoutEffect(() => {
    stableMoveRef.current = (e: Event) => {
      const ds = dragRef.current;
      if (!ds) return;
      const pos = posOf(e as PointerEvent);

      if (!ds.moved) {
        if (Math.abs(pos - ds.downPos) < DRAG_THRESHOLD_PX) return;
        ds.moved = true;
        ds.element.dataset.dragging = "";
        didDragRef.current = true;

        ignoreThrow(() => ds.element.setPointerCapture(ds.pointerId));
        document.body.style.userSelect = "none";
        document.body.style.cursor =
          ds.type === "move"
            ? "grabbing"
            : isVertical()
              ? "ns-resize"
              : "ew-resize";
      }

      e.preventDefault();

      const geometry = readGeometry();
      if (!geometry) return;
      const currentIdx = (pos - geometry.origin) / geometry.stride;
      const diff = Math.round(currentIdx - ds.startIdx);
      const last = totalRef.current - 1;
      const span = minSpanRef.current;
      const maxSpanLimit = maxSpanRef.current;
      const next: SegmentRange = { ...ds.initialRange };

      let blockedByMinSpan = false;

      if (ds.type === "move") {
        const width = ds.initialRange.end - ds.initialRange.start;
        const s = Math.max(
          0,
          Math.min(ds.initialRange.start + diff, last - width),
        );
        next.start = s;
        next.end = s + width;
      } else if (ds.type === "start") {
        const maxStart = ds.initialRange.end - span;
        const minStart = Math.max(0, ds.initialRange.end - maxSpanLimit);
        const desired = ds.initialRange.start + diff;
        next.start = Math.max(minStart, Math.min(desired, maxStart));
        blockedByMinSpan = desired > maxStart;
      } else {
        const minEnd = ds.initialRange.start + span;
        const maxEnd = Math.min(last, ds.initialRange.start + maxSpanLimit);
        const desired = ds.initialRange.end + diff;
        next.end = Math.max(minEnd, Math.min(desired, maxEnd));
        blockedByMinSpan = desired < minEnd;
      }

      ds.element.classList.toggle("at-min", blockedByMinSpan && span > 0);

      const cur = rangeRef.current;
      if (next.start !== cur.start || next.end !== cur.end) {
        onChangeRef.current(next);
      }
    };

    stableUpRef.current = () => {
      const ds = dragRef.current;
      if (!ds) return;
      ds.element.classList.remove("at-min");
      delete ds.element.dataset.dragging;
      ignoreThrow(() => ds.element.releasePointerCapture(ds.pointerId));
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      dragRef.current = null;
      window.removeEventListener("pointermove", stableMoveRef.current!);
      window.removeEventListener("pointerup", stableUpRef.current!);
      window.removeEventListener("pointercancel", stableUpRef.current!);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabledRef.current) return;
    if (dragRef.current) return;
    if (e.button !== 0) return;

    didDragRef.current = false;

    const total = totalRef.current;
    if (total < 2) return;

    const geometry = readGeometry();
    if (!geometry) return;
    const { origin, stride } = geometry;

    const rawIndex = (posOf(e) - origin) / stride;
    if (rawIndex < 0 || rawIndex >= total) return;
    const index = Math.floor(rawIndex);
    const { start, end } = rangeRef.current;
    const outside = index < start || index > end;
    if (outside && !grabFromOutsideRef.current) return;

    const fraction = rawIndex - index;
    const width = end - start + 1;

    let type: DragType;
    if (outside) {
      type = index < start ? "start" : "end";
    } else if (width === 1) {
      if (fraction < 1 / 3) type = "start";
      else if (fraction < 2 / 3) type = "move";
      else type = "end";
    } else if (width === 2) {
      if (index === start) type = fraction < 0.5 ? "start" : "move";
      else type = fraction < 0.5 ? "move" : "end";
    } else if (index === start) {
      type = "start";
    } else if (index === end) {
      type = "end";
    } else {
      type = "move";
    }

    if (type === "move" && disableMoveRef.current) return;

    const element = e.currentTarget as HTMLElement;

    dragRef.current = {
      type,
      startIdx: rawIndex,
      initialRange: { start, end },
      downPos: posOf(e),
      pointerId: e.pointerId,
      element,
      moved: false,
    };

    window.addEventListener("pointermove", stableMoveRef.current!);
    window.addEventListener("pointerup", stableUpRef.current!);
    window.addEventListener("pointercancel", stableUpRef.current!);
  };

  const consumeDragFlag = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return true;
    }
    return false;
  };

  return { trackRef, onPointerDown, consumeDragFlag };
};
