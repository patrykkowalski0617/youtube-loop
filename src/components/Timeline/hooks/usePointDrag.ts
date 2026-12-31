import { type PointerEvent, useRef, useState } from "react";

import { type FretPoint, snappedTime } from "@/core";
import { movePoint, playerState } from "@/player";
import { draggedTime, type PointDragSpan } from "../helpers";

const DRAG_THRESHOLD_PX = 3;
const PRIMARY_BUTTON = 0;

interface Grip extends PointDragSpan {
  time: number | null;
}

export function usePointDrag(point: FretPoint, duration: number) {
  const grip = useRef<Grip | null>(null);
  const dragged = useRef(false);
  const [draggedTo, setDraggedTo] = useState<number | null>(null);

  const release = (): number | null => {
    const time = grip.current?.time ?? null;
    grip.current = null;
    setDraggedTo(null);
    return time;
  };

  return {
    draggedTo,
    consumeDrag: (): boolean => {
      const was = dragged.current;
      dragged.current = false;
      return was;
    },
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>): void => {
        e.stopPropagation();
        dragged.current = false;
        if (e.button !== PRIMARY_BUTTON) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        grip.current = {
          originTime: point.time,
          originX: e.clientX,
          width: e.currentTarget.parentElement?.parentElement?.getBoundingClientRect().width ?? 0,
          duration,
          time: null,
        };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>): void => {
        const held = grip.current;
        if (!held) return;
        if (held.time === null && Math.abs(e.clientX - held.originX) < DRAG_THRESHOLD_PX) return;
        const free = draggedTime(held, e.clientX);
        const { settings, global } = playerState();
        held.time = e.altKey ? free : snappedTime(settings.grid, free, global.beatDivision);
        dragged.current = true;
        setDraggedTo(held.time);
      },
      onPointerUp: (): void => {
        const time = release();
        if (time !== null) movePoint(point.id, time);
      },
      onPointerCancel: (): void => {
        release();
      },
    },
  };
}
