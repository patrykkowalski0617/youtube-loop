import { Chart } from "@/components/Chart";
import { isEmptyReport, statsReport } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { FragmentBars } from "../FragmentBars";
import { PracticeBars } from "../PracticeBars";
import { PracticeTiles } from "../PracticeTiles";

export function VideoStats({ range }: { range: number }) {
  const t = useTranslation();
  const stats = usePlayerStore((s) => s.stats);
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const report = statsReport(stats, range);
  if (isEmptyReport(report)) return <p className="ytloop-empty">{t.practice.empty}</p>;
  return (
    <>
      <Chart report={report} />
      <PracticeTiles report={report} />
      <PracticeBars report={report} />
      <FragmentBars fragments={fragments} stats={stats} />
    </>
  );
}
