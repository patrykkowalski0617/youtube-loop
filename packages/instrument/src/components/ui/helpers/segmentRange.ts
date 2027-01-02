import type { SegmentRange } from "#types";

export type SegmentGrip = "start" | "end" | "move";

interface SegmentDrag {
  grip: SegmentGrip;
  initialRange: SegmentRange;
  offset: number;
  last: number;
  minSpan: number;
  maxSpan: number;
}

const THIRD = 1 / 3;
const HALF = 1 / 2;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const gripOnLoneSegment = (fraction: number): SegmentGrip => {
  if (fraction < THIRD) return "start";
  return fraction < 2 * THIRD ? "move" : "end";
};

const gripOnPair = (isFirst: boolean, fraction: number): SegmentGrip => {
  const isNearLeft = fraction < HALF;
  if (isFirst) return isNearLeft ? "start" : "move";
  return isNearLeft ? "move" : "end";
};

export const isInRange = ({ start, end }: SegmentRange, index: number): boolean =>
  index >= start && index <= end;

export const gripAt = ({ start, end }: SegmentRange, position: number): SegmentGrip => {
  const index = Math.floor(position);
  const fraction = position - index;

  if (index < start) return "start";
  if (index > end) return "end";
  if (start === end) return gripOnLoneSegment(fraction);
  if (end - start === 1) return gripOnPair(index === start, fraction);
  if (index === start) return "start";
  return index === end ? "end" : "move";
};

export const dragRange = ({
  grip,
  initialRange,
  offset,
  last,
  minSpan,
  maxSpan,
}: SegmentDrag): { range: SegmentRange; isBlockedByMinSpan: boolean } => {
  const { start, end } = initialRange;

  if (grip === "move") {
    const width = end - start;
    const moved = Math.max(0, Math.min(start + offset, last - width));
    return { range: { start: moved, end: moved + width }, isBlockedByMinSpan: false };
  }

  if (grip === "start") {
    const maxStart = end - minSpan;
    const wanted = start + offset;
    return {
      range: { start: clamp(wanted, Math.max(0, end - maxSpan), maxStart), end },
      isBlockedByMinSpan: minSpan > 0 && wanted > maxStart,
    };
  }

  const minEnd = start + minSpan;
  const wanted = end + offset;
  return {
    range: { start, end: clamp(wanted, minEnd, Math.min(last, start + maxSpan)) },
    isBlockedByMinSpan: minSpan > 0 && wanted < minEnd,
  };
};
