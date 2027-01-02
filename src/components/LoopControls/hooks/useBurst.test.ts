// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { burstGeometry } from "@/core";

import { useBurst } from "./useBurst";

const PANEL_WIDTH = 320;
const PANEL_HEIGHT = 400;
const VIEWPORT_WIDTH = 1600;
const VIEWPORT_HEIGHT = 900;

const geometry = (): { reach: number; durationMs: number } => {
  const shape = burstGeometry(
    { width: PANEL_WIDTH, height: PANEL_HEIGHT },
    { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
  );
  if (!shape) throw new Error("no geometry");
  return shape;
};

const LIFETIME = geometry().durationMs;

let panel: HTMLElement;
let look: (atTarget: boolean) => void;

const burst = (): HTMLElement | null => panel.querySelector(".ytloop-burst");

function watch(initial: boolean): void {
  const ref = { current: panel };
  const { rerender } = renderHook(
    ({ atTarget }) => {
      useBurst(ref, atTarget);
    },
    { initialProps: { atTarget: initial } },
  );
  look = (atTarget) => {
    rerender({ atTarget });
  };
}

function reachTarget(): void {
  look(false);
  look(true);
}

describe("useBurst", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '<div id="panel"></div>';
    panel = document.getElementById("panel") ?? document.body;
    panel.getBoundingClientRect = () =>
      ({
        width: PANEL_WIDTH,
        height: PANEL_HEIGHT,
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: PANEL_WIDTH,
        bottom: PANEL_HEIGHT,
      }) as DOMRect;
    window.innerWidth = VIEWPORT_WIDTH;
    window.innerHeight = VIEWPORT_HEIGHT;
    watch(false);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("stays quiet on the first look, even if the ramp is already at its target", () => {
    cleanup();
    watch(true);
    expect(burst()).toBeNull();
  });

  it("draws exactly one ring, with one animation and no delay", () => {
    reachTarget();
    const ring = burst();
    expect(ring?.children).toHaveLength(0);
    expect(ring?.style.animationDelay).toBe("");
    expect(ring?.style.animationDuration).toBe(`${geometry().durationMs}ms`);
  });

  it("reaches past the viewport edges from the panel it starts in", () => {
    reachTarget();
    expect(burst()?.style.getPropertyValue("--burst-reach")).toBe(String(geometry().reach));
  });

  it("stays away when the panel cannot be measured", () => {
    panel.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect;
    reachTarget();
    expect(burst()).toBeNull();
  });

  it("fires once, not on every refresh while the target holds", () => {
    reachTarget();
    const fired = burst();
    expect(fired).not.toBeNull();
    look(true);
    look(true);
    expect(burst()).toBe(fired);
  });

  it("fires again after the ramp drops and climbs back", () => {
    reachTarget();
    const first = burst();
    vi.advanceTimersByTime(LIFETIME);
    reachTarget();
    expect(burst()).not.toBe(first);
    expect(burst()).not.toBeNull();
  });

  it("keeps a single burst when the target is reached again mid-flight", () => {
    reachTarget();
    vi.advanceTimersByTime(LIFETIME / 2);
    reachTarget();
    expect(panel.querySelectorAll(".ytloop-burst")).toHaveLength(1);
  });

  it("clears itself once the last wave has finished", () => {
    reachTarget();
    vi.advanceTimersByTime(LIFETIME - 1);
    expect(burst()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(burst()).toBeNull();
  });

  it("does not let an old timer wipe a fresh burst", () => {
    reachTarget();
    vi.advanceTimersByTime(LIFETIME - 1);
    reachTarget();
    vi.advanceTimersByTime(1);
    expect(burst()).not.toBeNull();
  });

  it("stays away when the viewer asked for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    reachTarget();
    expect(burst()).toBeNull();
    vi.unstubAllGlobals();
  });

  it("takes its burst along when the panel goes away", () => {
    reachTarget();
    cleanup();
    expect(burst()).toBeNull();
  });
});
