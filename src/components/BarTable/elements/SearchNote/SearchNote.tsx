import { TitleNote } from "@/components/WindowHead";
import { hearingMinutes } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";

export function SearchNote() {
  const t = useTranslation();
  const searching = usePlayerStore((s) => s.beatTask.kind === "working");
  const minutes = usePlayerStore((s) => hearingMinutes(s.duration ?? 0, s.global.hearingPace));
  return searching ? <TitleNote>{t.bars.searching(minutes)}</TitleNote> : null;
}
