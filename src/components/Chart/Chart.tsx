import { type CSSProperties } from "react";

import { type StatsReport } from "@/core";
import { useTranslation } from "@/hooks";
import { StatSection } from "../StatSection";

import { chartColumns } from "./helpers";

import "./Chart.css";

const COLUMNS_PROPERTY = "--ytloop-chart-columns";
const COLUMN_CLASS = "ytloop-chart-col";
const TODAY_COLUMN_CLASS = `${COLUMN_CLASS} today`;
const SWATCH_CLASS = "ytloop-chart-swatch";
const TEMPO_SWATCH_CLASS = `${SWATCH_CLASS} tempo`;

export function Chart({ report }: { report: StatsReport }) {
  const t = useTranslation();
  const columns = { [COLUMNS_PROPERTY]: String(report.points.length) } as CSSProperties;
  const legend = [
    { text: t.chart.legendTime, swatch: SWATCH_CLASS },
    { text: t.chart.legendTempo, swatch: TEMPO_SWATCH_CLASS },
  ];
  return (
    <StatSection heading={t.chart.heading} hint={t.chart.hint}>
      <div>
        <div className="ytloop-chart-bars" style={columns}>
          {chartColumns(report).map((column) => (
            <div
              key={column.title}
              className={column.isToday ? TODAY_COLUMN_CLASS : COLUMN_CLASS}
              title={column.title}
            >
              <div className="ytloop-chart-tempo">{column.tempo}</div>
              <div className="ytloop-chart-track">
                <div className="ytloop-chart-bar" style={{ height: column.barHeight }} />
              </div>
              <div className="ytloop-chart-value">{column.value}</div>
              <div className="ytloop-chart-label">{column.label}</div>
            </div>
          ))}
        </div>
        <div className="ytloop-chart-legend">
          {legend.map((item) => (
            <span key={item.swatch} className="ytloop-chart-legend-item">
              <span className={item.swatch} />
              <span>{item.text}</span>
            </span>
          ))}
        </div>
      </div>
    </StatSection>
  );
}
