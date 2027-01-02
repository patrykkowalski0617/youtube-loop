import { type CSSProperties, memo, type MouseEvent } from "react";

import { roleOf } from "@/components/PackageSurface";
import { formatTimePrecise, type FretPoint, joinClasses, PERCENT } from "@/core";
import { useTranslation } from "@/hooks";
import { goToPoint, removePoint } from "@/player";
import { usePointDrag } from "../../hooks";
import { BarRemove } from "../BarRemove";

const POINT_CLASS = "ytloop-point";
const SLOT_CLASS = "ytloop-point-slot";
const ACTIVE_CLASS = "current";
const DRAGGING_CLASS = "is-dragging";
const TIME_CLASS = "ytloop-point-time";
const NAME_CLASS = "ytloop-point-name";
const NAME_ROW_PROPERTY = "--ytloop-name-row";

interface PointMarkerProps {
  point: FretPoint;
  duration: number;
  active: boolean;
  name?: string | undefined;
  nameRow?: number | undefined;
}

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export const PointMarker = memo(function PointMarker({
  point,
  duration,
  active,
  name,
  nameRow = 0,
}: PointMarkerProps) {
  const t = useTranslation();
  const { draggedTo, consumeDrag, handlers } = usePointDrag(point, duration);
  const time = draggedTo ?? point.time;
  const dragging = draggedTo !== null;
  const label = [t.fretboard.marker(formatTimePrecise(time)), name].filter(Boolean).join(", ");
  return (
    <div className={SLOT_CLASS} style={{ left: `${(time / duration) * PERCENT}%` }}>
      <button
        className={joinClasses(
          POINT_CLASS,
          active ? ACTIVE_CLASS : "",
          dragging ? DRAGGING_CLASS : "",
        )}
        data-role={roleOf(point.state)}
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
        {name && (
          <span
            className={NAME_CLASS}
            style={{ [NAME_ROW_PROPERTY]: nameRow } as CSSProperties}
            aria-hidden="true"
          >
            {name}
          </span>
        )}
        {dragging && <span className={TIME_CLASS}>{formatTimePrecise(time)}</span>}
      </button>
      {dragging ? null : (
        <BarRemove
          label={t.fretboard.removePoint}
          onRemove={() => {
            removePoint(point.id);
          }}
        />
      )}
    </div>
  );
});
