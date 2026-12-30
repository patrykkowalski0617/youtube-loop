import { formatTimePrecise } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { removePoint } from "@/player";

export function PointSummary() {
  const t = useTranslation();
  const points = usePlayerStore((s) => s.settings.points);
  const activeId = usePlayerStore((s) => s.activePointId);
  const index = points.findIndex((p) => p.id === activeId);
  const active = points[index];
  if (!active) {
    const hint = points.length ? t.fretboard.noneReached : t.fretboard.noPoints;
    return (
      <div className="ytloop-fretboard-body">
        <p>{hint}</p>
      </div>
    );
  }
  return (
    <div className="ytloop-fretboard-body">
      <p className="ytloop-fretboard-point">
        {t.fretboard.point(index + 1, points.length, formatTimePrecise(active.time))}
      </p>
      <p>{t.fretboard.noState}</p>
      <button
        className="ytloop-fretboard-btn"
        onClick={() => {
          removePoint(active.id);
        }}
      >
        {t.fretboard.removePoint}
      </button>
    </div>
  );
}
