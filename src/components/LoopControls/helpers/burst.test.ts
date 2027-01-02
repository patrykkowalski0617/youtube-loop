// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { placeNode } from "@/testing/layout";

import { fireBurst, removeBurst } from "./burst";

const bursts = (panel: HTMLElement): number => panel.querySelectorAll(".ytloop-burst").length;

const panelOf = (size: Partial<DOMRect>): HTMLElement => {
  const panel = document.createElement("div");
  placeNode(panel, size);
  return panel;
};

describe("the burst", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts anew rather than twice, and clears up after itself", () => {
    const panel = panelOf({ width: 300, height: 200 });
    fireBurst(panel);
    fireBurst(panel);
    expect(bursts(panel)).toBe(1);
    const burst = panel.querySelector<HTMLElement>(".ytloop-burst");
    expect(Number(burst?.style.getPropertyValue("--burst-reach"))).toBeGreaterThan(1);
    vi.runAllTimers();
    expect(bursts(panel)).toBe(0);
  });

  it("can be put out early", () => {
    const panel = panelOf({ width: 300, height: 200 });
    fireBurst(panel);
    removeBurst(panel);
    expect(bursts(panel)).toBe(0);
  });

  it("does not fire from a window that has no size", () => {
    const panel = panelOf({});
    fireBurst(panel);
    expect(bursts(panel)).toBe(0);
  });
});
