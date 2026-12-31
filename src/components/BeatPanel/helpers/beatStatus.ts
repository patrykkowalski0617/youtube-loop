import { PERCENT } from "@/core";
import { type Dictionary } from "@/i18n";
import { type BeatTask } from "@/player";

export function beatStatus(
  t: Dictionary,
  task: BeatTask,
  tapCount: number,
  tempo: number | null,
): string {
  if (task.kind === "working") return t.beat.working(Math.round(task.fraction * PERCENT));
  if (tapCount > 0) return t.beat.tapping(tapCount);
  if (task.kind === "failed") return t.beat.failure[task.reason];
  return tempo === null ? t.beat.empty : t.beat.tempo(tempo);
}
