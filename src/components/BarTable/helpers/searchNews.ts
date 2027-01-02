import { type Dictionary } from "@/i18n";
import { type BeatTask } from "@/player";

export const searchNews = (t: Dictionary, task: BeatTask): string | null =>
  task.kind === "failed" ? t.bars.failure[task.reason] : null;
