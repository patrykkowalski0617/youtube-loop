import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

import { prefersReducedMotion } from "@/components/ui";
import { burstFires } from "@/core";
import { fireBurst, removeBurst } from "../helpers";

export function useBurst(ref: RefObject<HTMLElement | null>, atTarget: boolean): void {
  const known = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    const wasAtTarget = known.current;
    known.current = atTarget;
    const panel = ref.current;
    if (!panel || !burstFires(wasAtTarget, atTarget) || prefersReducedMotion()) return;
    fireBurst(panel);
  }, [ref, atTarget]);
  useEffect(() => {
    const panel = ref.current;
    return () => {
      if (panel) removeBurst(panel);
    };
  }, [ref]);
}
