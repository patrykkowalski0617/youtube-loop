import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { resetFretboardHarness, useFretboardHarness } from "#test/fretboardHarness";
import type { SegmentRange } from "#types";
import { numberOfFrets } from "../constants";
import type { FretboardEvents } from "../types";

import { useFretboardCenteredRange } from "./useFretboardCenteredRange";
import { useFretboardEventsValue } from "./useFretboardEvents";

const { viewport } = vi.hoisted(() => ({ viewport: { isMobile: true } }));

vi.mock("#hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useMediaQuery: () => viewport.isMobile,
}));

const STRIDE = 40;
const CLIENT_WIDTH = 300;
const CONTENT_WIDTH = numberOfFrets * STRIDE;
const FRET_0_CENTER = STRIDE / 2;

let scrolled: FrameRequestCallback[];

const flush = () => {
  const pending = scrolled.splice(0);
  pending.forEach((callback) => {
    callback(0);
  });
};

const rect = (left: number, width: number) =>
  ({
    left,
    width,
    right: left + width,
    top: 0,
    bottom: 0,
    height: 0,
  }) as DOMRect;

const buildContainer = () => {
  const container = document.createElement("div");
  const content = document.createElement("div");
  const lead = document.createElement("div");
  const trail = document.createElement("div");

  content.setAttribute("data-fb-content", "");
  lead.setAttribute("data-fb-spacer", "leading");
  trail.setAttribute("data-fb-spacer", "trailing");

  let scrollLeft = 0;
  Object.defineProperty(container, "scrollLeft", {
    get: () => scrollLeft,
    set: (next: number) => {
      scrollLeft = next;
    },
  });
  Object.defineProperty(container, "clientWidth", { get: () => CLIENT_WIDTH });

  container.getBoundingClientRect = () => rect(0, CLIENT_WIDTH);
  content.getBoundingClientRect = () => rect(-container.scrollLeft, CONTENT_WIDTH);

  content.append(lead);
  for (let fret = 0; fret < numberOfFrets; fret++) {
    const cell = document.createElement("div");
    cell.setAttribute("data-fret", String(fret));
    cell.getBoundingClientRect = () => rect(fret * STRIDE - container.scrollLeft, STRIDE);
    content.append(cell);
  }
  content.append(trail);
  container.append(content);

  return { container, lead, trail };
};

const mount = (rangeLocked = false) => {
  const { container, lead, trail } = buildContainer();
  const scrollRef = { current: container };
  const rendered = renderHook(() => {
    const asked = useFretboardHarness((s) => s.range);
    const shown = useFretboardHarness((s) => s.shownRange ?? s.range);
    const events = useFretboardEventsValue(recordingEvents);
    useFretboardCenteredRange(
      scrollRef,
      {
        asked,
        shown,
        played: shown,
        maxSpan: null,
        rangeLocked,
        positions: [],
      },
      events,
    );
  });

  act(() => {
    flush();
  });

  return { container, lead, trail, ...rendered };
};

const scrollTo = (container: HTMLDivElement, scrollLeft: number) => {
  container.scrollLeft = scrollLeft;
  act(() => {
    container.dispatchEvent(new Event("scroll"));
    flush();
  });
};

const settleProgrammaticScroll = (container: HTMLDivElement) => {
  act(() => {
    container.dispatchEvent(new Event("scroll"));
    flush();
  });
};

const moveRange = (range: SegmentRange) => {
  useFretboardHarness.setState({ range, shownRange: range });
};

const state = () => {
  const { range, maxSpan = null } = useFretboardHarness.getState();
  return { intent: range, maxSpan };
};

let causes: string[] = [];

const recordingEvents: FretboardEvents = {
  onRangeChange: (range, cause) => {
    causes.push(cause);
    moveRange(range);
  },
  onMaxSpanChange: (maxSpan) => {
    useFretboardHarness.setState({ maxSpan });
  },
};

beforeEach(() => {
  causes = [];
  scrolled = [];
  viewport.isMobile = true;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    scrolled.push(callback);
    return scrolled.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  resetFretboardHarness();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("useFretboardCenteredRange", () => {
  it("leaves the window unlimited on a screen wide enough for the whole neck", () => {
    viewport.isMobile = false;
    useFretboardHarness.setState({ maxSpan: 6 });
    mount();

    expect(state().maxSpan).toBeNull();
  });

  it("caps the window at the number of frets the phone can actually show", () => {
    mount();

    expect(state().maxSpan).toBe(Math.floor(CLIENT_WIDTH / STRIDE));
  });

  it("pulls an over-wide window back to what fits, keeping where it starts", () => {
    moveRange({ start: 3, end: 20 });
    mount();

    expect(state().intent).toEqual({
      start: 3,
      end: 3 + Math.floor(CLIENT_WIDTH / STRIDE),
    });
    expect(causes[0]).toBe("fit");
  });

  it("leaves a window that already fits alone", () => {
    mount();

    expect(state().intent).toEqual({ start: 7, end: 12 });
  });

  it("scrolls the middle of the window into the middle of the screen", () => {
    const { container } = mount();
    const middleFret = (7 + 12 - 1) / 2;

    expect(container.scrollLeft).toBe(FRET_0_CENTER + middleFret * STRIDE - CLIENT_WIDTH / 2);
  });

  it("re-centres when the window is moved from somewhere else", () => {
    const { container } = mount();

    act(() => {
      moveRange({ start: 0, end: 5 });
    });
    act(() => {
      flush();
    });

    expect(container.scrollLeft).toBe(FRET_0_CENTER + 2 * STRIDE - CLIENT_WIDTH / 2);
  });

  it("pads the ends so the first and last fret can still reach the middle", () => {
    const { lead, trail } = mount();

    expect(lead.style.flexBasis).toBe("50px");
    expect(trail.style.flexBasis).toBe("50px");
  });

  it("widens the padding as the window narrows", () => {
    const { lead } = mount();

    act(() => {
      moveRange({ start: 7, end: 11 });
    });
    act(() => {
      flush();
    });

    expect(Number.parseFloat(lead.style.flexBasis)).toBeGreaterThan(50);
  });

  it("moves the window to wherever the neck was scrolled to", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);

    scrollTo(container, FRET_0_CENTER + 7 * STRIDE - CLIENT_WIDTH / 2);

    expect(state().intent).toEqual({ start: 5, end: 10 });
    expect(causes.at(-1)).toBe("user");
  });

  it("snaps to the window whose middle sits nearest where the neck was left", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);

    scrollTo(container, FRET_0_CENTER + 7.7 * STRIDE - CLIENT_WIDTH / 2);

    expect(state().intent).toEqual({ start: 6, end: 11 });
  });

  it("keeps the window the same width as it is scrolled along", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);

    scrollTo(container, FRET_0_CENTER + 2 * STRIDE - CLIENT_WIDTH / 2);

    expect(state().intent.end - state().intent.start).toBe(5);
  });

  it("stops the window running off either end of the neck", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);

    scrollTo(container, -9999);
    expect(state().intent.start).toBe(0);

    scrollTo(container, 99999);
    expect(state().intent.end).toBe(numberOfFrets);
  });

  it("does not fight the finger by re-centring the scroll it just followed", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);
    const landed = FRET_0_CENTER + 7 * STRIDE - CLIENT_WIDTH / 2;

    scrollTo(container, landed);
    act(() => {
      flush();
    });

    expect(container.scrollLeft).toBe(landed);
  });

  it("ignores the scroll it performed itself, so centring does not move the window", () => {
    const { container } = mount();

    settleProgrammaticScroll(container);

    expect(state().intent).toEqual({ start: 7, end: 12 });
  });

  it("holds a window whose centre falls between two frets exactly where it is", () => {
    moveRange({ start: 5, end: 11 });
    const { container } = mount();

    settleProgrammaticScroll(container);

    expect(state().intent).toEqual({ start: 5, end: 11 });
  });

  it("does not read its own re-centring as the finger moving the window on", () => {
    const { container } = mount();
    settleProgrammaticScroll(container);

    act(() => {
      moveRange({ start: 5, end: 11 });
    });
    act(() => {
      flush();
    });
    settleProgrammaticScroll(container);

    expect(state().intent).toEqual({ start: 5, end: 11 });
  });

  it("holds the window still during an exercise and slides the neck back instead", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { container } = mount(true);
    settleProgrammaticScroll(container);
    const centred = container.scrollLeft;

    scrollTo(container, 0);
    expect(state().intent).toEqual({ start: 7, end: 12 });

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(container.scrollLeft).toBe(centred);
  });

  it("leaves the neck where it was put until the browsing has clearly stopped", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { container } = mount(true);
    settleProgrammaticScroll(container);
    const centred = container.scrollLeft;

    scrollTo(container, 0);

    act(() => {
      vi.advanceTimersByTime(2999);
    });
    expect(container.scrollLeft).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(container.scrollLeft).toBe(centred);
  });

  it("waits for the browsing to stop before sliding back", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { container } = mount(true);
    settleProgrammaticScroll(container);

    scrollTo(container, 0);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    scrollTo(container, 40);
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(container.scrollLeft).toBe(40);
  });

  it("stays out of the way entirely on a wide screen", () => {
    viewport.isMobile = false;
    const { container, lead } = mount();

    expect(container.scrollLeft).toBe(0);
    expect(lead.style.flexBasis).toBe("");
  });
});
