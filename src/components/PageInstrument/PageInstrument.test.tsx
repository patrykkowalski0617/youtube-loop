// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Profiler } from "react";

import type * as Fretboard from "@patryk/instrument/fretboard";
import { getTargetPaint } from "@patryk/instrument/fretboard";
import { act, cleanup, render, waitFor } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint, patchWindows } from "@/core";
import {
  followPoints,
  forgetReachedPoint,
  playerState,
  setPlayerState,
  updateSettings,
} from "@/player";
import { mountPanel, resetPanel, setPanelShown } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { PageInstrument } from "./PageInstrument";

import "./elements/FretboardBoard";
import "./elements/PianoBoard";

vi.mock("@patryk/instrument/fretboard", async (original) => {
  const actual = await original<typeof Fretboard>();
  return { ...actual, getTargetPaint: vi.fn(actual.getTargetPaint) };
});

const SURFACE_ID = "ytloop-instrument-surface";
const LOAD_TIMEOUT_MS = 20_000;
const RENDER_TEST_TIMEOUT_MS = 40_000;
const FIRST_TIME = 10;
const SECOND_TIME = 20;
const THIRD_TIME = 30;
const FIFTH_IN_CHORD = 2;
const SEVENTH_IN_CHORD = 3;

const chordPoint = (id: string, time: number, musicKey: string): FretPoint => ({
  id,
  time,
  state: {
    musicKey,
    baseChordKey: "BaseChord1",
    mode: "ionian",
    shape: { shapeKey: "M7", offset: 0 },
    range: null,
  },
});

const POINTS = [
  chordPoint("first", FIRST_TIME, "C"),
  chordPoint("second", SECOND_TIME, "Eb"),
  chordPoint("third", THIRD_TIME, "A"),
];

const FRONT = ".ytloop-slot:not([data-standby])";
const STANDBY = ".ytloop-slot[data-standby]";
const SHOWN: Record<string, string> = { fretboard: "[data-fb-neck]", piano: "[data-note]" };

const surface = (): ShadowRoot | null => document.getElementById(SURFACE_ID)?.shadowRoot ?? null;
const board = (slot: string): Element | null => surface()?.querySelector(slot) ?? null;
const textOf = (slot: string, instrument: string): string =>
  [...(surface()?.querySelectorAll(`${slot} ${SHOWN[instrument]}`) ?? [])]
    .map((node) => node.textContent)
    .join("");

function openInstrument(instrument: "fretboard" | "piano"): void {
  const { global } = playerState();
  setPlayerState({
    global: {
      ...global,
      windows: patchWindows(global.windows, instrument, { mode: "open" }),
    },
  });
}

async function showAtFirstPoint(instrument: "fretboard" | "piano", onCommit: () => void) {
  updateSettings({ ...defaultVideoSettings(), points: POINTS });
  mountPanel();
  setPanelShown(true);
  openInstrument(instrument);
  followPoints(FIRST_TIME);
  render(
    <Profiler id="instrument" onRender={onCommit}>
      <PageInstrument />
    </Profiler>,
  );
  await waitFor(
    () => {
      expect(textOf(FRONT, instrument)).not.toBe("");
      expect(textOf(STANDBY, instrument)).not.toBe("");
    },
    { timeout: LOAD_TIMEOUT_MS },
  );
}

beforeEach(() => {
  installChromeMock();
  vi.stubGlobal(
    "matchMedia",
    () => Object.assign(new EventTarget(), { matches: false }) as unknown as MediaQueryList,
  );
  Element.prototype.scrollTo = vi.fn();
  forgetReachedPoint();
});

afterEach(() => {
  cleanup();
  resetPanel();
  uninstallChromeMock();
  vi.unstubAllGlobals();
});

describe.each(["fretboard", "piano"] as const)(
  "golden rule: a reached point is on the %s at once",
  { timeout: RENDER_TEST_TIMEOUT_MS },
  (instrument) => {
    it("swaps in the board prepared for the next point without drawing it again", async () => {
      const seen: string[] = [];
      await showAtFirstPoint(instrument, () => {
        seen.push(textOf(FRONT, instrument));
      });
      const prepared = board(STANDBY);
      const next = textOf(STANDBY, instrument);
      const drawn = next === textOf(FRONT, instrument);
      seen.length = 0;
      vi.mocked(getTargetPaint).mockClear();

      act(() => {
        followPoints(SECOND_TIME);
      });

      expect(drawn).toBe(false);
      expect(board(FRONT)).toBe(prepared);
      expect(textOf(FRONT, instrument)).toBe(next);
      expect(seen[0]).toBe(next);
      expect(getTargetPaint).not.toHaveBeenCalled();
    });

    it("draws a point it did not expect in the first commit", async () => {
      const seen: string[] = [];
      await showAtFirstPoint(instrument, () => {
        seen.push(textOf(FRONT, instrument));
      });
      const before = textOf(FRONT, instrument);
      const element = board(FRONT);
      seen.length = 0;

      act(() => {
        followPoints(THIRD_TIME);
      });

      expect(textOf(FRONT, instrument)).not.toBe(before);
      expect(seen[0]).toBe(textOf(FRONT, instrument));
      expect(board(FRONT)).toBe(element);
    });
  },
);

describe("target notes", { timeout: RENDER_TEST_TIMEOUT_MS }, () => {
  it("draws the proposal for a chord that has no targets chosen by hand", async () => {
    vi.mocked(getTargetPaint).mockClear();
    await showAtFirstPoint("fretboard", vi.fn());

    const asked = vi.mocked(getTargetPaint).mock.calls.map(([, , targets]) => targets);
    expect(asked).toContainEqual([FIFTH_IN_CHORD, SEVENTH_IN_CHORD]);
  });
});

describe("golden rule: a swap restyles nothing it does not have to", () => {
  it.each([
    "PageInstrument.css",
    "elements/BoardStage/BoardStage.css",
    "elements/InstrumentDoor/InstrumentDoor.css",
    "elements/ChordDisplay/ChordDisplay.css",
  ])("%s has no :has() selector, which restyles the whole neck", (sheet) => {
    expect(readFileSync(`src/components/PageInstrument/${sheet}`, "utf8")).not.toContain(":has(");
  });
});
