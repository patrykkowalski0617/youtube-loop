import { songKeyAt } from "@/components/PackageSurface";
import { type BarRow, type CentreSpan, type ChordBar, formatTime } from "@/core";
import { type Renamed } from "../../hooks";
import { BarCell, type BarMark } from "../BarCell";

interface BarLineProps {
  centres: CentreSpan[];
  row: BarRow;
  current: number;
  markOf: (bar: ChordBar) => BarMark | null;
  isStart: (bar: ChordBar) => boolean;
  renamed: (index: number) => Renamed | null;
  onPress: (bar: ChordBar) => void;
  onFix: ((bar: ChordBar) => void) | null;
}

export function BarLine({
  centres,
  row,
  current,
  markOf,
  isStart,
  renamed,
  onPress,
  onFix,
}: BarLineProps) {
  const start = row.find((bar) => bar !== null)?.start ?? 0;
  return (
    <div className="ytloop-bars-row">
      <span className="ytloop-bars-time">{formatTime(start)}</span>
      {row.map((bar, place) =>
        bar ? (
          <BarCell
            key={place}
            songKey={songKeyAt(centres, bar.start)}
            bar={bar}
            current={bar.index === current}
            mark={markOf(bar)}
            start={isStart(bar)}
            renamed={renamed(bar.index)}
            onPress={onPress}
            onFix={onFix}
          />
        ) : (
          <span key={place} />
        ),
      )}
    </div>
  );
}
