import { MERGE_MIN_FRAGMENTS, SAME_TIME_EPSILON } from "./constants";
import { isSameRange } from "./fragments";
import { type Fragment } from "./types";

export interface GroupEnds {
  anchorId: string;
  targetId: string;
}

export interface GroupSpan {
  start: number;
  end: number;
  ids: string[];
}

export interface LoopedGroup {
  anchorId: string | null;
  ids: string[];
}

export function groupSpan(list: Fragment[], { anchorId, targetId }: GroupEnds): GroupSpan | null {
  const anchor = list.find((f) => f.id === anchorId);
  const target = list.find((f) => f.id === targetId);
  if (!anchor || !target) return null;
  const start = Math.min(anchor.start, target.start);
  const end = Math.max(anchor.end, target.end);
  const ids = list
    .filter((f) => f.start >= start - SAME_TIME_EPSILON && f.end <= end + SAME_TIME_EPSILON)
    .map((f) => f.id);
  return ids.length < MERGE_MIN_FRAGMENTS ? null : { start, end, ids };
}

export function loopedGroup(
  list: Fragment[],
  ends: GroupEnds | null,
  start: number | null,
  end: number | null,
): LoopedGroup {
  if (start == null || end == null) return { anchorId: null, ids: [] };
  const span = ends && groupSpan(list, ends);
  if (ends && span && isSameRange(span, start, end)) {
    return { anchorId: ends.anchorId, ids: span.ids };
  }
  const loaded = list.find((f) => isSameRange(f, start, end));
  return { anchorId: loaded?.id ?? null, ids: [] };
}
