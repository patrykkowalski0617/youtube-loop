import { type MouseEvent } from "react";

import { formatTimePrecise, joinClasses, PERCENT } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { goToPoint } from "@/player";

const POINT_CLASS = "ytloop-point";
const ACTIVE_CLASS = "current";

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function PointMarkers({ duration }: { duration: number }) {
  const t = useTranslation();
  const points = usePlayerStore((s) => s.settings.points);
  const activeId = usePlayerStore((s) => s.activePointId);
  return points.map((point) => {
    const active = point.id === activeId;
    const label = t.fretboard.marker(formatTimePrecise(point.time));
    return (
      <button
        key={point.id}
        className={joinClasses(POINT_CLASS, active ? ACTIVE_CLASS : "")}
        style={{ left: `${(point.time / duration) * PERCENT}%` }}
        title={label}
        aria-label={label}
        aria-current={active}
        onClick={(e) => {
          swallow(e);
          goToPoint(point.id);
        }}
        onDoubleClick={swallow}
      />
    );
  });
}
