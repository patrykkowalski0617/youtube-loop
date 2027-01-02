import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { createPressDrag, upwards } from "@/components/ui";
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

const REPS_STEP = 1;
const ARROWS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };
const REPS_RANGE = { min: MIN_LOOP_REPS, max: MAX_LOOP_REPS };

export function useRepsDrag() {
  const shown = usePlayerStore((s) =>
    s.repsLeft > 0 ? s.repsLeft : freshReps(s.settings, s.settings.speedStart),
  );
  const base = useRef(shown);
  const [drag] = useState(() => createPressDrag(upwards, SCRUB_DEAD_ZONE_PX));

  return {
    shown,
    consumeDrag: drag.consumeDrag,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>): void => {
        if (drag.press(e, e.currentTarget)) base.current = shown;
      },
      onPointerMove: (e: PointerEvent<HTMLElement>): void => {
        const deltaUp = drag.travelled(e);
        if (deltaUp === null) return;
        setLoopReps(scrubValue(base.current, deltaUp, REPS_STEP, e, REPS_RANGE));
      },
      onPointerUp: drag.release,
      onPointerCancel: drag.release,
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
