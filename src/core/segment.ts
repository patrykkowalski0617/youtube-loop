const SEGMENT_ADVANCE_SECONDS = 5;
const SEGMENT_OVERLAP_SECONDS = 1;

export interface Segment {
  start: number;
  end: number;
}

export const isMarkedSegment = (start: number | null, end: number | null): boolean =>
  start != null && end != null && end > start;

const capped = (time: number, duration: number): number =>
  Math.min(time, Number.isFinite(duration) ? duration : Number.POSITIVE_INFINITY);

export function segmentFrom(time: number, duration: number): Segment | null {
  const end = capped(time + SEGMENT_ADVANCE_SECONDS, duration);
  return end > time ? { start: time, end } : null;
}

export function followingSegment(end: number | null, duration: number): Segment | null {
  if (end == null) return null;
  const next = capped(end + SEGMENT_ADVANCE_SECONDS, duration);
  return next > end ? { start: Math.max(0, end - SEGMENT_OVERLAP_SECONDS), end: next } : null;
}
