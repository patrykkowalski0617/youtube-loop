// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, render } from "@testing-library/react";

import { CHART_DAYS, dayKey, emptyDay, emptyStats, MS_PER_DAY, statsReport } from "@/core";

import { Chart } from "./Chart";

const NOW = new Date("2026-09-26T12:00:00");
const keyAgo = (days: number): string => dayKey(new Date(NOW.getTime() - days * MS_PER_DAY));

const report = (range: number) =>
  statsReport(
    {
      ...emptyStats(),
      days: {
        [keyAgo(0)]: { ...emptyDay(), seconds: 120, reps: 12, bestTempo: 1.1 },
        [keyAgo(1)]: { ...emptyDay(), seconds: 60, reps: 6 },
      },
    },
    range,
    NOW,
  );

const columns = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(".ytloop-chart-col"),
];

beforeEach(() => {
  render(<Chart report={report(CHART_DAYS)} />);
});

afterEach(() => {
  cleanup();
});

describe("the practice chart", () => {
  it("draws one column per day in the range", () => {
    expect(columns()).toHaveLength(CHART_DAYS);
  });

  it("scales the bars against the busiest day and leaves empty days flat", () => {
    expect(columns().at(-1)?.querySelector<HTMLElement>(".ytloop-chart-bar")?.style.height).toBe(
      "100%",
    );
    expect(columns()[0]?.querySelector<HTMLElement>(".ytloop-chart-bar")?.style.height).toBe("0px");
  });

  it("prints the time on the bar rather than hiding it in a tooltip", () => {
    expect(columns().at(-1)?.querySelector(".ytloop-chart-value")?.textContent).toBe("2:00");
  });

  it("prints the best tempo of the day above the bar", () => {
    expect(columns().at(-1)?.querySelector(".ytloop-chart-tempo")?.textContent).toBe("1.10x");
  });

  it("names the weekday in English and marks today", () => {
    const today = columns().at(-1);
    expect(today?.classList.contains("today")).toBe(true);
    expect(today?.querySelector(".ytloop-chart-label")?.textContent).toBe("Sat");
  });

  it("says what the day held in the column's tooltip", () => {
    expect(columns().at(-1)?.title).toBe("Sat, Sep 26 - 2:00 in 12 repetitions - best tempo 1.10x");
  });

  it("tells the stylesheet how many columns to lay out", () => {
    const bars = document.querySelector<HTMLElement>(".ytloop-chart-bars");
    expect(bars?.style.getPropertyValue("--ytloop-chart-columns")).toBe(String(CHART_DAYS));
  });

  it("explains both layers in a legend", () => {
    const legend = [...document.querySelectorAll(".ytloop-chart-legend-item")].map(
      (item) => item.textContent,
    );
    expect(legend).toEqual(["Practice time", "Best tempo of the day"]);
  });

  it("drops the per-bar numbers and thins the dates on a long range", () => {
    cleanup();
    render(<Chart report={report(90)} />);
    expect(columns()).toHaveLength(90);
    expect(columns().at(-1)?.querySelector(".ytloop-chart-value")?.textContent).toBe("");
    const labelled = columns().filter(
      (col) => (col.querySelector(".ytloop-chart-label")?.textContent ?? "") !== "",
    );
    expect(labelled.length).toBeLessThan(CHART_DAYS + 1);
    expect(labelled.at(-1)).toBe(columns().at(-1));
  });
});
