import { usePlayerStore } from "./usePlayerStore";

export function usePointInForce() {
  const points = usePlayerStore((s) => s.settings.points);
  const activeId = usePlayerStore((s) => s.activePointId);
  const index = points.findIndex((p) => p.id === activeId);
  return { points, index, point: points[index] ?? null };
}
