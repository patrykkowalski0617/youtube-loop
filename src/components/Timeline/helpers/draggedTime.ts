import { roundToStep } from "@/core";

export interface PointDragSpan {
  originTime: number;
  originX: number;
  width: number;
  duration: number;
}

export function draggedTime(span: PointDragSpan, clientX: number): number {
  const { originTime, originX, width, duration } = span;
  if (width <= 0) return originTime;
  const time = originTime + ((clientX - originX) / width) * duration;
  return roundToStep(Math.min(duration, Math.max(0, time)));
}
