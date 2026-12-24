import { StatSection } from "@/components/StatSection";
import { tile, TileGrid } from "@/components/TileGrid";
import { type StatsReport, type Trend } from "@/core";
import { useTranslation } from "@/hooks";
import { type Dictionary } from "@/i18n";
import { countText, dayText, durationText, percentText, tempoText, timesText } from "@/ui";

const trendText = (t: Dictionary, trend: Trend, format: (value: number) => string): string =>
  t.stats.trend(format(trend.current), format(trend.previous));

const edgesText = (t: Dictionary, report: StatsReport): string =>
  report.tempoEdges.last > 0
    ? t.stats.edges(tempoText(report.tempoEdges.first), tempoText(report.tempoEdges.last))
    : t.stats.none;

function tileSections(t: Dictionary, report: StatsReport) {
  return [
    {
      heading: t.stats.sectionPractice,
      tiles: [
        tile(t.stats.total, durationText(report.totalSeconds)),
        tile(t.stats.inRange, durationText(report.rangeSeconds)),
        tile(t.stats.today, durationText(report.todaySeconds)),
        tile(t.stats.perActiveDay, durationText(report.avgActiveDay)),
        tile(t.stats.activeDays, countText(report.activeDays)),
        tile(t.stats.streak, countText(report.streak.current)),
        tile(t.stats.longestStreak, countText(report.streak.longest)),
      ],
    },
    {
      heading: t.stats.sectionReps,
      tiles: [
        tile(t.stats.reps, countText(report.rangeReps)),
        tile(t.stats.repsTotal, countText(report.totalReps)),
        tile(t.stats.completion, percentText(report.completion)),
        tile(t.stats.aborted, countText(report.rangeAborted)),
        tile(t.stats.perRep, durationText(report.avgRep)),
        tile(t.stats.segment, durationText(report.avgSegment)),
      ],
    },
    {
      heading: t.stats.sectionSessions,
      tiles: [
        tile(t.stats.sessions, countText(report.sessions)),
        tile(t.stats.perSession, durationText(report.avgSessionSeconds)),
        tile(t.stats.longestSession, durationText(report.longestSessionSeconds)),
      ],
    },
    {
      heading: t.stats.sectionTempo,
      tiles: [
        tile(t.stats.bestTempoEver, timesText(report.bestTempoEver)),
        tile(t.stats.bestTempoRange, timesText(report.bestTempoRange)),
        tile(t.stats.targetTempo, timesText(report.targetTempo)),
        tile(t.stats.toTarget, percentText(report.tempoToTarget)),
        tile(t.stats.targetReached, dayText(report.targetReachedAt)),
        tile(t.stats.tempoEdges, edgesText(t, report)),
      ],
    },
    {
      heading: t.stats.sectionOther,
      tiles: [
        tile(t.stats.watched, durationText(report.watchSeconds)),
        tile(t.stats.idle, durationText(report.idleSeconds)),
        tile(t.stats.abandoned, durationText(report.partialSeconds)),
      ],
    },
    {
      heading: t.stats.sectionTrend,
      tiles: [
        tile(t.stats.trendTime, trendText(t, report.secondsTrend, durationText)),
        tile(t.stats.trendReps, trendText(t, report.repsTrend, countText)),
        tile(t.stats.trendTempo, trendText(t, report.tempoTrend, timesText)),
      ],
    },
  ];
}

export function PracticeTiles({ report }: { report: StatsReport }) {
  const t = useTranslation();
  return tileSections(t, report).map((section) => (
    <StatSection key={section.heading} heading={section.heading}>
      <TileGrid tiles={section.tiles} />
    </StatSection>
  ));
}
