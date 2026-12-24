import { useEffect, useState } from "react";

import { Chart } from "@/components/Chart";
import { globalReport, isEmptyReport, type VideoStatsEntry } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { loadAllVideoStats } from "@/storage";
import { useDrawerStore } from "@/store";
import { LibrarySections } from "../LibrarySections";
import { PracticeBars } from "../PracticeBars";
import { PracticeTiles } from "../PracticeTiles";

export function LibraryStats({ range }: { range: number }) {
  const t = useTranslation();
  const open = useDrawerStore((s) => s.open);
  const stats = usePlayerStore((s) => s.stats);
  const revision = usePlayerStore((s) => s.savedRevision);
  const [entries, setEntries] = useState<VideoStatsEntry[] | null>(null);
  useEffect(() => {
    if (!open) return;
    let current = true;
    void loadAllVideoStats().then((loaded) => {
      if (current) setEntries(loaded);
    });
    return () => {
      current = false;
    };
  }, [open, stats, revision]);
  if (!entries) return null;
  const global = globalReport(entries, range);
  if (isEmptyReport(global.report)) return <p className="ytloop-empty">{t.practice.empty}</p>;
  return (
    <>
      <Chart report={global.report} />
      <PracticeTiles report={global.report} />
      <PracticeBars report={global.report} />
      <LibrarySections global={global} />
    </>
  );
}
