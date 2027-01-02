import { type RefObject, useEffect, useRef } from "react";

const EASING_MS = 1500;

export function useTurning(ref: RefObject<Element | null>, goal: number): void {
  const speed = useRef(0);
  useEffect(() => {
    const reel = ref.current;
    if (!reel || !("getAnimations" in reel)) return;
    const [turn] = reel.getAnimations();
    if (!turn) return;
    const from = speed.current;
    const started = performance.now();
    let frame = 0;
    const ease = (now: number): void => {
      const passed = Math.min(1, Math.max(0, (now - started) / EASING_MS));
      speed.current = from + (goal - from) * passed;
      turn.playbackRate = speed.current;
      if (passed < 1) frame = requestAnimationFrame(ease);
    };
    ease(started);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [ref, goal]);
}
