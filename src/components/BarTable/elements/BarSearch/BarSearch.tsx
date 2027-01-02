import { heardChordState } from "@/components/PackageSurface";
import { usePlayerStore, useTranslation } from "@/hooks";
import { findMusic } from "@/player";
import { searchNews } from "../../helpers";

export function BarSearch({ message }: { message: string }) {
  const t = useTranslation();
  const task = usePlayerStore((s) => s.beatTask);
  const ready = usePlayerStore((s) => s.duration !== null);
  const busy = task.kind === "working";
  return (
    <>
      <output className="ytloop-search-readout">{searchNews(t, task) ?? message}</output>
      <button
        type="button"
        className="ytloop-icon-btn ytloop-bars-find"
        title={t.bars.findTitle}
        disabled={!ready || busy}
        onClick={() => void findMusic(heardChordState)}
      >
        {t.bars.find}
      </button>
    </>
  );
}
