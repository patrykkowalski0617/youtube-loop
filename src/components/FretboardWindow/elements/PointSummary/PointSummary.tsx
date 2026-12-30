import { formatTimePrecise } from "@/core";
import { usePointInForce, useTranslation } from "@/hooks";
import { removePoint } from "@/player";

export function PointSummary() {
  const t = useTranslation();
  const { points, index, point } = usePointInForce();
  if (!point) {
    return (
      <div className="ytloop-fretboard-summary">
        <p>{points.length ? t.fretboard.noneReached : t.fretboard.noPoints}</p>
      </div>
    );
  }
  return (
    <div className="ytloop-fretboard-summary">
      <p>
        <span className="ytloop-fretboard-point">
          {t.fretboard.point(index + 1, points.length, formatTimePrecise(point.time))}
        </span>
        {point.state ? null : ` · ${t.fretboard.noState}`}
      </p>
      <button
        className="ytloop-btn"
        onClick={() => {
          removePoint(point.id);
        }}
      >
        {t.fretboard.removePoint}
      </button>
    </div>
  );
}
