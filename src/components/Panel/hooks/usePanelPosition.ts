import { type RefObject, useEffect, useLayoutEffect } from "react";

import { placeAside } from "@/ui";
import { applyStoredPosition } from "../helpers";

export function usePanelPosition(ref: RefObject<HTMLElement | null>, visible: boolean): void {
  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel || !visible) return;
    applyStoredPosition(panel);
    placeAside(panel);
  }, [ref, visible]);
  useEffect(() => {
    const follow = (): void => {
      if (ref.current) applyStoredPosition(ref.current);
    };
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("resize", follow);
    };
  }, [ref]);
}
