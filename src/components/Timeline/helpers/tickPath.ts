import { type BeatGrid } from "@/core";

const READABLE_TICKS = 800;
const BEAT_HEIGHT = 0.4;
const BAR_HEIGHT = 0.9;

export function tickPath({ beats, downbeats }: BeatGrid): string {
  const bars = new Set(downbeats);
  const shown = beats.length <= READABLE_TICKS ? beats : downbeats;
  if (shown.length > READABLE_TICKS) return "";
  return shown.map((time) => `M${time} 0V${bars.has(time) ? BAR_HEIGHT : BEAT_HEIGHT}`).join("");
}
