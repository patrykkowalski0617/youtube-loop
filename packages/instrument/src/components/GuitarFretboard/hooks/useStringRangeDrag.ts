import { useSegmentRangeDrag } from "#components/ui";
import type { SegmentRange } from "#types";
import { STRINGS_CONFIG } from "../constants";

const getIndexRangeArray = (start: number, end: number): number[] => {
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};

const getRangeFromVisibleStrings = (visibleStrings: readonly number[]): SegmentRange => {
  if (!visibleStrings.length) return { start: 0, end: 0 };

  return {
    start: Math.min(...visibleStrings),
    end: Math.max(...visibleStrings),
  };
};

export const useStringRangeDrag = (
  visibleStrings: readonly number[],
  onVisibleStringsChange: (strings: number[]) => void,
) =>
  useSegmentRangeDrag({
    range: getRangeFromVisibleStrings(visibleStrings),
    totalSegments: STRINGS_CONFIG.length,
    orientation: "vertical",
    onChange: ({ start, end }) => {
      onVisibleStringsChange(getIndexRangeArray(start, end));
    },
  });
