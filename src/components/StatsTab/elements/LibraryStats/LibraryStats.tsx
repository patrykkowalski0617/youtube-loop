import { useEffect, useState } from "react";

import { Chart } from "@/components/Chart";
import { globalReport, isEmptyReport, type VideoStatsEntry } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { loadAllVideoStats } from "@/storage";
import { LibrarySections } from "../LibrarySections";
import { PracticeBars } from "../PracticeBars";
import { PracticeTiles } from "../PracticeTiles";

export function LibraryStats({ range }: { range: number }) {
  const t = useTranslation();
  const stats = usePlayerStore((s) => s.stats);
  const [entries, setEntries] = useState<VideoStatsEntry[] | null>(null);
  useEffect(() => {
    let current = true;
    void loadAllVideoStats().then((loaded) => {
      if (current) setEntries(loaded);
    });
    return () => {
      current = false;
    };
  }, [stats]);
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
