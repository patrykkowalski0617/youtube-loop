import { useLayoutEffect } from "react";

import { placeStrip } from "../helpers";

const TICK_MS = 500;

export function useStripPosition(strip: HTMLElement | null, player: Element): void {
  useLayoutEffect(() => {
    if (!strip) return;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = (): void => {
      placeStrip(strip, player);
      frame = requestAnimationFrame(() => {
        timer = setTimeout(tick, TICK_MS);
      });
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [strip, player]);
}
