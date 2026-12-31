import { type KeyboardEvent, type PointerEvent, useRef } from "react";

import {
  freshReps,
  MAX_LOOP_REPS,
  MIN_LOOP_REPS,
  nudgeValue,
  SCRUB_DEAD_ZONE_PX,
  scrubValue,
} from "@/core";
import { usePlayerStore } from "@/hooks";
import { setLoopReps } from "@/player";

const PRIMARY_BUTTON = 0;
const REPS_STEP = 1;
const ARROWS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };
const REPS_RANGE = { min: MIN_LOOP_REPS, max: MAX_LOOP_REPS };

export function useRepsDrag() {
  const shown = usePlayerStore((s) =>
    s.repsLeft > 0 ? s.repsLeft : freshReps(s.settings, s.settings.speedStart),
  );
  const grip = useRef<{ originY: number; base: number } | null>(null);
  const dragged = useRef(false);

  const release = (): void => {
    grip.current = null;
  };

  return {
    shown,
    consumeDrag: (): boolean => {
      const was = dragged.current;
      dragged.current = false;
      return was;
    },
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>): void => {
        dragged.current = false;
        if (e.button !== PRIMARY_BUTTON) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        grip.current = { originY: e.clientY, base: shown };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>): void => {
        const held = grip.current;
        if (!held) return;
        const deltaUp = held.originY - e.clientY;
        if (!dragged.current && Math.abs(deltaUp) < SCRUB_DEAD_ZONE_PX) return;
        dragged.current = true;
        setLoopReps(scrubValue(held.base, deltaUp, REPS_STEP, e, REPS_RANGE));
      },
      onPointerUp: release,
      onPointerCancel: release,
      onKeyDown: (e: KeyboardEvent<HTMLElement>): void => {
        const direction = ARROWS[e.key];
        if (direction === undefined) return;
        e.preventDefault();
        e.stopPropagation();
        setLoopReps(nudgeValue(shown, direction, REPS_STEP, e, REPS_RANGE));
      },
    },
  };
}
