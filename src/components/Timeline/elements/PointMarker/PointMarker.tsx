import { type MouseEvent } from "react";

import { displayOf } from "@/components/PackageSurface";
import { formatTimePrecise, type FretPoint, joinClasses, PERCENT } from "@/core";
import { useTranslation } from "@/hooks";
import { goToPoint } from "@/player";
import { usePointDrag } from "../../hooks";

const POINT_CLASS = "ytloop-point";
const ACTIVE_CLASS = "current";
const DRAGGING_CLASS = "is-dragging";
const TIME_CLASS = "ytloop-point-time";

interface PointMarkerProps {
  point: FretPoint;
  duration: number;
  active: boolean;
}

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function PointMarker({ point, duration, active }: PointMarkerProps) {
  const t = useTranslation();
  const { draggedTo, consumeDrag, handlers } = usePointDrag(point, duration);
  const time = draggedTo ?? point.time;
  const dragging = draggedTo !== null;
  const label = t.fretboard.marker(formatTimePrecise(time));
  return (
    <button
      className={joinClasses(
        POINT_CLASS,
        active ? ACTIVE_CLASS : "",
        dragging ? DRAGGING_CLASS : "",
      )}
      style={{ left: `${(time / duration) * PERCENT}%` }}
      data-role={displayOf(point.state)?.role}
      title={dragging ? undefined : label}
      aria-label={label}
      aria-current={active}
      {...handlers}
      onClick={(e) => {
        swallow(e);
        if (!consumeDrag()) goToPoint(point.id);
      }}
      onDoubleClick={swallow}
    >
      {dragging && <span className={TIME_CLASS}>{formatTimePrecise(time)}</span>}
    </button>
  );
}
