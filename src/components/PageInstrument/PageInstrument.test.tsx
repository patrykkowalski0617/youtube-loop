// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Profiler } from "react";

import type * as Fretboard from "@patryk/instrument/fretboard";
import { getTargetPaint } from "@patryk/instrument/fretboard";
import { act, cleanup, render, waitFor } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint } from "@/core";
import { followPoints, forgetReachedPoint, updateSettings } from "@/player";
import { mountPanel, resetPanel, setPanelShown } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { PageInstrument } from "./PageInstrument";

import "./elements/FretboardBoard";

vi.mock("@patryk/instrument/fretboard", async (original) => {
  const actual = await original<typeof Fretboard>();
  return { ...actual, getTargetPaint: vi.fn(actual.getTargetPaint) };
});

const SURFACE_ID = "ytloop-instrument-surface";
const LOAD_TIMEOUT_MS = 20_000;
const FIRST_TIME = 10;
const SECOND_TIME = 20;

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

const POINTS = [chordPoint("first", FIRST_TIME, "C"), chordPoint("second", SECOND_TIME, "Eb")];

const surface = (): ShadowRoot | null => document.getElementById(SURFACE_ID)?.shadowRoot ?? null;
const neck = (): Element | null => surface()?.querySelector("[data-fb-neck]") ?? null;
const neckText = (): string => neck()?.textContent ?? "";

async function showNeckAtFirstPoint(onCommit: () => void): Promise<void> {
  updateSettings({ ...defaultVideoSettings(), points: POINTS });
  mountPanel();
  setPanelShown(true);
  followPoints(FIRST_TIME);
  render(
    <Profiler id="instrument" onRender={onCommit}>
      <PageInstrument />
    </Profiler>,
  );
  await waitFor(
    () => {
      expect(neckText()).not.toBe("");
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

describe("golden rule: a reached point is on the neck at once", { timeout: 60_000 }, () => {
  it("draws the new chord in one render, in the first commit, on the same neck", async () => {
    const seen: string[] = [];
    await showNeckAtFirstPoint(() => {
      seen.push(neckText());
    });
    const element = neck();
    const before = neckText();
    seen.length = 0;
    vi.mocked(getTargetPaint).mockClear();

    act(() => {
      followPoints(SECOND_TIME);
    });

    expect(neckText()).not.toBe(before);
    expect(seen[0]).toBe(neckText());
    expect(getTargetPaint).toHaveBeenCalledTimes(1);
    expect(neck()).toBe(element);
  });
});
