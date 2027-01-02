// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { PULSE_TOP } from "@/core";
import { showPulse } from "@/player";

import { useGlow } from "./useGlow";

const LONG_MS = 5000;

const glowAfter = (light: HTMLElement): number => {
  vi.advanceTimersByTime(LONG_MS);
  return Number(light.style.opacity);
};

const mount = (off: boolean) => {
  const light = document.createElement("i");
  const ref = { current: light };
  const hook = renderHook(
    (props: { off: boolean }) => {
      useGlow(ref, props.off);
    },
    { initialProps: { off } },
  );
  return { light, ...hook };
};

describe("useGlow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    showPulse(null);
    vi.useRealTimers();
  });

  it("warms up to a steady light while no pulse is heard", () => {
    const { light } = mount(false);
    const first = Number(light.style.opacity);
    const steady = glowAfter(light);
    expect(steady).toBeGreaterThan(first);
    expect(steady).toBeLessThan(1);
  });

  it("shines brighter on a beat than between beats", () => {
    const { light } = mount(false);
    showPulse(Uint8Array.of(PULSE_TOP));
    const onBeat = glowAfter(light);
    showPulse(Uint8Array.of(0));
    expect(glowAfter(light)).toBeLessThan(onBeat);
    expect(onBeat).toBeCloseTo(1, 1);
  });

  it("goes dark when the deck is off, and rests when it is gone", () => {
    const { light, rerender, unmount } = mount(false);
    glowAfter(light);
    rerender({ off: true });
    expect(glowAfter(light)).toBeCloseTo(0, 1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
