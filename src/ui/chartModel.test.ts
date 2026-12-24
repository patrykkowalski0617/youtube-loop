import { describe, expect, it } from "vitest";

import {
  CHART_MIN_BAR_PERCENT,
  dayKey,
  emptyDay,
  emptyStats,
  MS_PER_DAY,
  statsReport,
  WEEK_DAYS,
} from "../core";

import { chartColumns } from "./chartModel";

const NOW = new Date("2026-06-15T12:00:00");
const MONTH = 30;
const keyAgo = (days: number): string => dayKey(new Date(NOW.getTime() - days * MS_PER_DAY));

function report(range: number) {
  return statsReport(
    {
      ...emptyStats(),
      days: {
        [keyAgo(0)]: { ...emptyDay(), seconds: 600, reps: 4, bestTempo: 0.8 },
        [keyAgo(1)]: { ...emptyDay(), seconds: 6, reps: 1 },
      },
    },
    range,
    NOW,
  );
}

describe("chartColumns", () => {
  it("makes one column per day with today last and marked", () => {
    const columns = chartColumns(report(WEEK_DAYS));
    expect(columns).toHaveLength(WEEK_DAYS);
    expect(columns.at(-1)?.isToday).toBe(true);
    expect(columns.filter((c) => c.isToday)).toHaveLength(1);
  });

  it("scales bars to the busiest day with a visible minimum and none for empty days", () => {
    const columns = chartColumns(report(WEEK_DAYS));
    expect(columns.at(-1)?.barHeight).toBe("100%");
    expect(columns.at(-2)?.barHeight).toBe(`${CHART_MIN_BAR_PERCENT}%`);
    expect(columns.at(0)?.barHeight).toBe("0");
  });

  it("shows values and weekday labels on a short range", () => {
    const week = report(WEEK_DAYS);
    const today = chartColumns(week).at(-1);
    expect(today).toMatchObject({ tempo: "0.80x", value: "10:00" });
    expect(today?.title).toContain("best tempo 0.80x");
    expect(today?.label).toBe(week.points.at(-1)?.weekday);
  });

  it("hides values and labels only every few days on a long range", () => {
    const month = report(MONTH);
    const columns = chartColumns(month);
    expect(columns.at(-1)).toMatchObject({ tempo: "", value: "" });
    const labelled = columns.filter((c) => c.label !== "");
    expect(labelled.length).toBeLessThan(columns.length);
    expect(columns.at(-1)?.label).toBe(month.points.at(-1)?.label);
  });
});
