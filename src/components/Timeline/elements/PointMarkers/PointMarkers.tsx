import { useLayoutEffect, useMemo } from "react";

import { useSongCentres } from "@/components/PackageSurface";
import { usePlayerStore } from "@/hooks";
import { pointNames } from "../../helpers";
import { useStripWidth } from "../../hooks";
import { PointMarker } from "../PointMarker";

const NAME_ROWS_PROPERTY = "--ytloop-name-rows";

interface PointMarkersProps {
  duration: number;
  strip: HTMLElement;
}

export function PointMarkers({ duration, strip }: PointMarkersProps) {
  const points = usePlayerStore((s) => s.settings.points);
  const activeId = usePlayerStore((s) => s.activePointId);
  const width = useStripWidth(strip);
  const centres = useSongCentres(points);
  const names = useMemo(
    () => pointNames(points, centres, duration, width),
    [points, centres, duration, width],
  );
  const rows = Math.max(0, ...[...names.values()].map(({ row }) => row + 1));
  useLayoutEffect(() => {
    if (rows) strip.style.setProperty(NAME_ROWS_PROPERTY, String(rows));
    else strip.style.removeProperty(NAME_ROWS_PROPERTY);
  }, [strip, rows]);
  return points.map((point) => {
    const named = names.get(point.id);
    return (
      <PointMarker
        key={point.id}
        point={point}
        duration={duration}
        active={point.id === activeId}
        name={named?.name}
        nameRow={named?.row}
      />
    );
  });
}
