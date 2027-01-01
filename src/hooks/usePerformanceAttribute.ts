import { useLayoutEffect } from "react";

import { markPerformance } from "@/youtube";

import { usePlayerStore } from "./usePlayerStore";

export function usePerformanceAttribute(): void {
  const performance = usePlayerStore((s) => s.global.performance);
  useLayoutEffect(() => {
    markPerformance(performance === "full" ? null : performance);
    return () => {
      markPerformance(null);
    };
  }, [performance]);
}
