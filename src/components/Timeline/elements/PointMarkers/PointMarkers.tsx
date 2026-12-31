import { usePlayerStore } from "@/hooks";
import { PointMarker } from "../PointMarker";

export function PointMarkers({ duration }: { duration: number }) {
  const points = usePlayerStore((s) => s.settings.points);
  const activeId = usePlayerStore((s) => s.activePointId);
  return points.map((point) => (
    <PointMarker key={point.id} point={point} duration={duration} active={point.id === activeId} />
  ));
}
