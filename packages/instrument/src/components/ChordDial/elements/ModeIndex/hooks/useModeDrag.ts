import { useEffect, useRef, useState } from "react";

import type { DiatonicMode } from "#utils";

import { angleFromCentre, nearestMode } from "../helpers";

interface UseModeDragInput {
  modes: DiatonicMode[];
  onPick: (mode: DiatonicMode) => void;
}

export const useModeDrag = ({ modes, onPick }: UseModeDragInput) => {
  const [isDragging, setIsDragging] = useState(false);
  const centreRef = useRef<{ x: number; y: number } | null>(null);
  const pickedRef = useRef<DiatonicMode | null>(null);
  const pickRef = useRef(onPick);

  useEffect(() => {
    pickRef.current = onPick;
  });

  useEffect(() => {
    if (!isDragging) return;

    const pickAt = (event: PointerEvent) => {
      const centre = centreRef.current;
      if (!centre) return;

      const mode = nearestMode(
        angleFromCentre(centre, { x: event.clientX, y: event.clientY }),
        modes,
      );
      if (mode === pickedRef.current) return;

      pickedRef.current = mode;
      pickRef.current(mode);
    };

    const stop = () => setIsDragging(false);

    window.addEventListener("pointermove", pickAt, { passive: true });
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);

    return () => {
      window.removeEventListener("pointermove", pickAt);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [isDragging, modes]);

  const startDragging = (event: React.PointerEvent<HTMLElement>) => {
    const dial = event.currentTarget.parentElement;
    if (!dial) return;

    const bounds = dial.getBoundingClientRect();
    centreRef.current = {
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
    };
    pickedRef.current = null;
    setIsDragging(true);
  };

  return { isDragging, startDragging };
};
