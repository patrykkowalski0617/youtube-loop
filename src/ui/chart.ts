import { type StatsReport } from "../core";
import { t } from "../i18n";

import { type ChartColumn, chartColumns } from "./chartModel";
import { el } from "./dom";
import { statSection } from "./statTiles";

const COLUMNS_PROPERTY = "--ytloop-chart-columns";
const BARS_CLASS = "ytloop-chart-bars";
const COL_CLASS = "ytloop-chart-col";
const TODAY_CLASS = "today";
const TEMPO_CLASS = "ytloop-chart-tempo";
const TRACK_CLASS = "ytloop-chart-track";
const BAR_CLASS = "ytloop-chart-bar";
const VALUE_CLASS = "ytloop-chart-value";
const LABEL_CLASS = "ytloop-chart-label";
const LEGEND_CLASS = "ytloop-chart-legend";
const LEGEND_ITEM_CLASS = "ytloop-chart-legend-item";
const SWATCH_CLASS = "ytloop-chart-swatch";
const SWATCH_TEMPO_CLASS = "tempo";

function column(data: ChartColumn): HTMLElement {
  const col = el("div", `${COL_CLASS}${data.isToday ? ` ${TODAY_CLASS}` : ""}`);
  col.title = data.title;
  const bar = el("div", BAR_CLASS);
  bar.style.height = data.barHeight;
  const track = el("div", TRACK_CLASS);
  track.append(bar);
  col.append(
    el("div", TEMPO_CLASS, data.tempo),
    track,
    el("div", VALUE_CLASS, data.value),
    el("div", LABEL_CLASS, data.label),
  );
  return col;
}

function legend(): HTMLElement {
  const row = el("div", LEGEND_CLASS);
  for (const [text, tempo] of [
    [t.chart.legendTime, false],
    [t.chart.legendTempo, true],
  ] as const) {
    const item = el("span", LEGEND_ITEM_CLASS);
    const swatch = el("span", `${SWATCH_CLASS}${tempo ? ` ${SWATCH_TEMPO_CLASS}` : ""}`);
    item.append(swatch, el("span", undefined, text));
    row.append(item);
  }
  return row;
}

export function chartSection(report: StatsReport): HTMLElement {
  const bars = el("div", BARS_CLASS);
  bars.style.setProperty(COLUMNS_PROPERTY, String(report.points.length));
  bars.append(...chartColumns(report).map(column));
  const body = el("div");
  body.append(bars, legend());
  return statSection(t.chart.heading, body, t.chart.hint);
}
