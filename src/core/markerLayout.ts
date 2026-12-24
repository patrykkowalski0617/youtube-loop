import { PERCENT } from "./constants";

export interface MarkerSpan {
  left: number;
  width: number;
}

export interface MarkerLayout {
  start: number | null;
  end: number | null;
  range: MarkerSpan | null;
}

export const knownDuration = (duration: number | undefined): number | null =>
  duration != null && Number.isFinite(duration) && duration > 0 ? duration : null;

export function markerLayout(
  start: number | null,
  end: number | null,
  duration: number,
): MarkerLayout {
  const percent = (t: number): number => Math.min(PERCENT, Math.max(0, (t / duration) * PERCENT));
  const range =
    start != null && end != null && end > start
      ? { left: percent(start), width: percent(end) - percent(start) }
      : null;
  return {
    start: start == null ? null : percent(start),
    end: end == null ? null : percent(end),
    range,
  };
}
