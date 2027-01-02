import { type PointerEvent, useRef, useState } from "react";

import { createPressDrag, sideways } from "@/components/ui";
import { type FretPoint, snappedTime } from "@/core";
import { movePoint, playerState } from "@/player";
import { draggedTime, type PointDragSpan } from "../helpers";

const DRAG_THRESHOLD_PX = 3;

interface Grip extends PointDragSpan {
  time: number | null;
}

export function usePointDrag(point: FretPoint, duration: number) {
  const grip = useRef<Grip | null>(null);
  const [drag] = useState(() => createPressDrag(sideways, DRAG_THRESHOLD_PX));
  const [draggedTo, setDraggedTo] = useState<number | null>(null);

  const release = (e: PointerEvent): number | null => {
    if (!drag.release(e)) return null;
    const time = grip.current?.time ?? null;
    grip.current = null;
    setDraggedTo(null);
    return time;
  };

  return {
    draggedTo,
    consumeDrag: drag.consumeDrag,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>): void => {
        e.stopPropagation();
        if (!drag.press(e, e.currentTarget)) return;
        e.preventDefault();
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
        if (drag.travelled(e) === null || !held) return;
        const free = draggedTime(held, e.clientX);
        const { settings } = playerState();
        held.time = e.altKey ? free : snappedTime(settings.grid, free);
        setDraggedTo(held.time);
      },
      onPointerUp: (e: PointerEvent): void => {
        const time = release(e);
        if (time !== null) movePoint(point.id, time);
      },
      onPointerCancel: release,
    },
  };
}
