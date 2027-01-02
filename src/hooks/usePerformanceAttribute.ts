import { useLayoutEffect } from "react";

import { markPerformance, markVideoOff } from "@/youtube";

import { usePlayerStore } from "./usePlayerStore";

export function usePerformanceAttribute(): void {
  const performance = usePlayerStore((s) => s.global.performance);
  useLayoutEffect(() => {
    markPerformance(performance === "full" ? null : performance);
    return () => {
      markPerformance(null);
    };
  }, [performance]);
  const videoOff = usePlayerStore((s) => s.global.videoOff && !s.global.collapsed);
  useLayoutEffect(() => {
    markVideoOff(videoOff);
    return () => {
      markVideoOff(false);
    };
  }, [videoOff]);
}
