import {
  CHART_LABEL_SLOTS,
  CHART_MIN_BAR_PERCENT,
  CHART_VALUE_MAX_DAYS,
  type DayPoint,
  PERCENT,
  type StatsReport,
  WEEK_DAYS,
} from "../core";
import { t } from "../i18n";

import { durationText, tempoText } from "./statsFormat";

export interface ChartColumn {
  isToday: boolean;
  title: string;
  barHeight: string;
  tempo: string;
  value: string;
  label: string;
}

interface ChartLayout {
  showValues: boolean;
  stride: number;
  useWeekday: boolean;
}

const layoutFor = (count: number): ChartLayout => ({
  showValues: count <= CHART_VALUE_MAX_DAYS,
  stride: Math.ceil(count / CHART_LABEL_SLOTS),
  useWeekday: count <= WEEK_DAYS,
});

function columnTitle(point: DayPoint): string {
  const time = point.day.seconds > 0 ? durationText(point.day.seconds) : t.chart.zeroTime;
  const base = t.chart.dayTooltip(point.label, point.weekday, time, point.day.reps);
  return point.day.bestTempo > 0
    ? base + t.chart.bestTooltip(tempoText(point.day.bestTempo))
    : base;
}

const barHeight = (seconds: number, max: number): string =>
  seconds > 0 ? `${Math.max(CHART_MIN_BAR_PERCENT, (seconds / max) * PERCENT)}%` : "0";

function column(point: DayPoint, max: number, fromEnd: number, layout: ChartLayout): ChartColumn {
  const { seconds, bestTempo } = point.day;
  const tempo = bestTempo > 0 ? t.chart.tempo(tempoText(bestTempo)) : "";
  return {
    isToday: point.isToday,
    title: columnTitle(point),
    barHeight: barHeight(seconds, max),
    tempo: layout.showValues ? tempo : "",
    value: layout.showValues && seconds > 0 ? durationText(seconds) : "",
    label: fromEnd % layout.stride === 0 ? (layout.useWeekday ? point.weekday : point.label) : "",
  };
}

export function chartColumns(report: StatsReport): ChartColumn[] {
  const layout = layoutFor(report.points.length);
  const max = Math.max(report.maxDaySeconds, 1);
  const last = report.points.length - 1;
  return report.points.map((point, index) => column(point, max, last - index, layout));
}
