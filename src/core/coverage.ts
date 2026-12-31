export interface TimeRange {
  start: number;
  end: number;
}

const JOIN_TOLERANCE_SECONDS = 1;

export function mergedRanges(ranges: TimeRange[]): TimeRange[] {
  const merged: TimeRange[] = [];
  for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && range.start <= last.end + JOIN_TOLERANCE_SECONDS)
      last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

export function coveredFromStart(ranges: TimeRange[]): number {
  const first = mergedRanges(ranges)[0];
  return first && first.start <= JOIN_TOLERANCE_SECONDS ? first.end : 0;
}
