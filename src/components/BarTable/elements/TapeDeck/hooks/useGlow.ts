import { type RefObject, useEffect } from "react";

import { pulseLevel } from "@/player";

const STEADY = 0.45;
const DARK = 0;
const DIMMEST = 0.84;
const RISE = 0.2;
const FALL = 0.06;
const SEEN = 0.004;
const DECIMALS = 3;

export function useGlow(ref: RefObject<HTMLElement | null>, off: boolean): void {
  useEffect(() => {
    const light = ref.current;
    if (!light) return;
    let shown = Number(light.style.opacity);
    let drawn = Number.NaN;
    let frame = 0;
    const move = (): void => {
      const goal = off ? DARK : DIMMEST + (1 - DIMMEST) * (pulseLevel() ?? STEADY);
      shown += (goal - shown) * (goal > shown ? RISE : FALL);
      if (!(Math.abs(shown - drawn) < SEEN)) {
        drawn = shown;
        light.style.opacity = shown.toFixed(DECIMALS);
      }
      frame = requestAnimationFrame(move);
    };
    move();
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [ref, off]);
}
