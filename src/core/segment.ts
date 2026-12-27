const SEGMENT_ADVANCE_SECONDS = 5;
const SEGMENT_OVERLAP_SECONDS = 1;

export interface Segment {
  start: number;
  end: number;
}

export function followingSegment(end: number | null, duration: number): Segment | null {
  if (end == null) return null;
  const limit = Number.isFinite(duration) ? duration : Number.POSITIVE_INFINITY;
  const next = Math.min(end + SEGMENT_ADVANCE_SECONDS, limit);
  return next > end ? { start: Math.max(0, end - SEGMENT_OVERLAP_SECONDS), end: next } : null;
}
