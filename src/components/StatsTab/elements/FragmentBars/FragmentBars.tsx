import { BarList, type BarRow } from "@/components/BarList";
import { StatSection } from "@/components/StatSection";
import { formatTime, type Fragment, type FragmentRow, fragmentRows, type VideoStats } from "@/core";
import { useTranslation } from "@/hooks";
import { type Dictionary } from "@/i18n";
import { durationText, stampText } from "@/ui";

const fragmentRow = (t: Dictionary, row: FragmentRow): BarRow => ({
  label: row.comment || t.stats.unnamedFragment(formatTime(row.start), formatTime(row.end)),
  value: durationText(row.stats.seconds),
  share: row.share,
  note: row.neglected
    ? t.stats.neglected
    : `${t.stats.repsCount(row.stats.reps)} - ${t.stats.lastPlayed(stampText(row.stats.lastPlayedAt))}`,
  accent: row.neglected,
});

interface FragmentBarsProps {
  fragments: Fragment[];
  stats: VideoStats;
}

export function FragmentBars({ fragments, stats }: FragmentBarsProps) {
  const t = useTranslation();
  const rows = fragmentRows(fragments, stats);
  if (!rows.length) return null;
  return (
    <StatSection heading={t.stats.fragments.label} hint={t.stats.fragments.hint}>
      <BarList rows={rows.map((row) => fragmentRow(t, row))} />
    </StatSection>
  );
}
