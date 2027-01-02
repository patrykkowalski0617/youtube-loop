import { shortChordName, songKeyAt } from "@/components/PackageSurface";
import { type CentreSpan, type FretPoint, labelRows } from "@/core";

const LETTER_WIDTH_PX = 7.5;
const MAX_NAME_ROWS = 3;

export interface PointName {
  name: string;
  row: number;
}

export function pointNames(
  points: FretPoint[],
  centres: CentreSpan[],
  duration: number,
  width: number,
): Map<string, PointName> {
  const named = points.flatMap(({ id, time, state }) => {
    const name = shortChordName(state, songKeyAt(centres, time));
    return name ? [{ id, name, center: (time / duration) * width }] : [];
  });
  if (!width) return new Map();
  const rows = labelRows(
    named.map(({ name, center }) => ({ center, width: name.length * LETTER_WIDTH_PX })),
    MAX_NAME_ROWS,
  );
  return new Map(
    named.flatMap(({ id, name }, i) => {
      const row = rows[i] ?? null;
      return row === null ? [] : [[id, { name, row }]];
    }),
  );
}
