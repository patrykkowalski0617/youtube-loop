// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { heardChordState, shortChordName } from "@/components/PackageSurface";
import {
  type BeatGrid,
  defaultVideoSettings,
  emptyHistory,
  type FretPoint,
  type HeardChord,
  HEARING_VERSION,
  isCorrected,
  withDetectedPoints,
} from "@/core";
import { en } from "@/i18n/en";
import { playerState, redoMarks, setPlayerState, undoMarks } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { BarTable } from "./BarTable";

const t = en.bars;
const BEATS_PER_BAR = 4;
const BARS = 8;
const D_MAJOR = 2;
const E: HeardChord = { root: 4, family: "major", seventh: "none" };
const A: HeardChord = { root: 9, family: "major", seventh: "none" };
const UNTOUCHED = ["E", "A", "E", "A", "E", "A", "E", "A"];
const THIRD_BAR = 2;
const ANSWER_MS = 900;

const grid: BeatGrid = {
  beats: Array.from({ length: BARS * BEATS_PER_BAR }, (_, i) => i),
  downbeats: Array.from({ length: BARS }, (_, i) => i * BEATS_PER_BAR),
  heard: { version: HEARING_VERSION, phrase: 0, rows: [] },
};

const points: FretPoint[] = withDetectedPoints(
  [],
  grid.downbeats.map((time, i) => ({
    time,
    state: heardChordState(i % 2 ? A : E, D_MAJOR),
  })),
);

const names = (): (string | null)[] =>
  playerState().settings.points.map(({ state }) => shortChordName(state, "E"));
const corrected = (): number => playerState().settings.points.filter(isCorrected).length;
const cells = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(".ytloop-bar-cell")];
const press = (name: string): void => {
  fireEvent.click(screen.getByRole("button", { name }));
};

function correctThirdBar(): void {
  press(t.fixBar(THIRD_BAR + 1));
  press(t.parts.second);
  press("Bm");
}

describe("BarTable chord correction", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      markHistory: emptyHistory(),
      rowStarts: [],
      beatTask: { kind: "idle" },
      settings: { ...defaultVideoSettings(), grid, points },
    });
    render(<BarTable shown={false} />);
  });

  afterEach(() => {
    cleanup();
    uninstallChromeMock();
  });

  it("corrects the chosen bar at once and asks about its repeats", () => {
    correctThirdBar();
    expect(names()).toEqual(["E", "A", "E", "Bm", "A", "E", "A", "E", "A"]);
    expect(screen.queryByText(t.alsoRepeats(3))).not.toBeNull();
    expect(cells()[0]?.textContent).toBe("EBm");
  });

  it("changes the repeats and takes them all back in one step", () => {
    correctThirdBar();
    press(t.yes);
    expect(corrected()).toBe(4);
    undoMarks();
    expect(names()).toEqual(UNTOUCHED);
  });

  it("leaves the repeats alone after a refusal", () => {
    correctThirdBar();
    press(t.no);
    expect(corrected()).toBe(1);
    expect(cells().filter(({ title }) => title.includes(t.corrected))).toHaveLength(1);
  });

  it("stops asking once the correction is undone", () => {
    correctThirdBar();
    act(undoMarks);
    expect(screen.queryByRole("button", { name: t.yes })).toBeNull();
  });

  it("stays open for the next chord, which a press in the table chooses", () => {
    press(t.fixBar(1));
    fireEvent.click(screen.getByRole("button", { name: cells()[THIRD_BAR]?.title ?? "" }));
    expect(screen.queryByRole("group", { name: t.fixBar(THIRD_BAR + 1) })).not.toBeNull();
    press("Bm");
    press(t.no);
    expect(screen.queryByRole("group", { name: t.fixBar(THIRD_BAR + 1) })).not.toBeNull();
    press(t.closeFix);
    expect(screen.queryByRole("group", { name: t.fixBar(THIRD_BAR + 1) })).toBeNull();
  });

  it("keeps one change when another chord is chosen right after", () => {
    press(t.fixBar(THIRD_BAR + 1));
    press("Bm");
    press("F#m");
    expect(names()).toEqual(["E", "A", "F#m", "A", "E", "A", "E", "A"]);
    act(undoMarks);
    expect(names()).toEqual(UNTOUCHED);
  });

  it("names the key anew after the chords are corrected", () => {
    press(t.fixBar(2));
    expect(screen.queryByRole("group", { name: t.inKey("A major") })).not.toBeNull();
    press("Bm");
    press(t.yes);
    expect(screen.queryByRole("group", { name: t.inKey("B dorian") })).not.toBeNull();
    act(undoMarks);
    expect(screen.queryByRole("group", { name: t.inKey("A major") })).not.toBeNull();
  });

  it("gives a chosen shape to every place of that chord", () => {
    press(t.fixBar(THIRD_BAR + 1));
    press("E Major Pent, C# Minor Pent");
    const shapes = playerState().settings.points.map(({ state }) => state?.shape?.shapeKey);
    expect(shapes.filter((key) => key === "major_pent")).toHaveLength(BARS / 2);
    act(() => {
      undoMarks();
    });
    expect(playerState().settings.points).toEqual(points);
  });

  it("answers every press of the search button", () => {
    act(() => {
      setPlayerState({ duration: BARS * BEATS_PER_BAR });
    });
    vi.useFakeTimers();
    const phase = (): string | undefined =>
      document.querySelector<HTMLElement>(".ytloop-bars-again")?.dataset.phase;
    press(t.findAgain);
    expect(phase()).toBe("turning");
    act(() => {
      vi.advanceTimersByTime(ANSWER_MS);
    });
    expect(phase()).toBe("done");
    act(() => {
      vi.advanceTimersByTime(2 * ANSWER_MS);
    });
    expect(phase()).toBe("waiting");
    vi.useRealTimers();
  });

  it("offers every other chord in the list", () => {
    press(t.fixBar(1));
    fireEvent.change(screen.getByRole("combobox", { name: t.otherChord }), {
      target: { value: "F" },
    });
    expect(names()[0]).toBe("F");
  });

  it("changes nothing when the chord already there is chosen", () => {
    press(t.fixBar(1));
    press("E");
    expect(names()).toEqual(UNTOUCHED);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("lets a chord be corrected in a video without a beat grid", () => {
    act(() => {
      setPlayerState({ settings: { ...defaultVideoSettings(), points } });
    });
    expect(cells()).toHaveLength(BARS);
    press(t.fixBar(THIRD_BAR + 1));
    expect(screen.queryByRole("button", { name: t.parts.second })).toBeNull();
    press("Bm");
    expect(names()).toEqual(["E", "A", "Bm", "A", "E", "A", "E", "A"]);
  });

  it("takes back a marked start with the same undo as everything else", () => {
    press(t.pickStart);
    cells()
      .slice(THIRD_BAR, THIRD_BAR + 1)
      .forEach((cell) => fireEvent.click(cell));
    press(t.confirmStart);
    expect(playerState().rowStarts).toEqual([THIRD_BAR * BEATS_PER_BAR]);
    act(undoMarks);
    expect(playerState().rowStarts).toEqual([]);
    act(redoMarks);
    expect(playerState().rowStarts).toEqual([THIRD_BAR * BEATS_PER_BAR]);
    expect(names()).toEqual(UNTOUCHED);
  });

  it("tells about an older recognition before searching again", () => {
    const heard = { version: HEARING_VERSION - 1, phrase: 0, rows: [] };
    act(() => {
      setPlayerState({
        duration: BARS * BEATS_PER_BAR,
        settings: { ...playerState().settings, grid: { ...grid, heard } },
      });
    });
    expect(screen.queryByRole("group", { name: t.outdated })).toBeNull();
    press(t.outdated);
    expect(screen.queryByRole("group", { name: t.outdated })).not.toBeNull();
    expect(cells()[0]?.closest("[inert]")).not.toBeNull();
    press(t.notNow);
    expect(screen.queryByRole("group", { name: t.outdated })).toBeNull();
    expect(playerState().beatTask.kind).toBe("idle");
  });

  it("lets a search be stopped and leaves the chords as they were", () => {
    act(() => {
      setPlayerState({ beatTask: { kind: "working", stage: "recognizing", fraction: 0.5 } });
    });
    press(t.stopSearch);
    expect(playerState().beatTask.kind).toBe("stopped");
    expect(names()).toEqual(UNTOUCHED);
    expect(screen.queryByRole("button", { name: t.stopSearch })).toBeNull();
  });

  it("shows how far the repeated search is and why it failed", () => {
    act(() => {
      setPlayerState({ beatTask: { kind: "working", stage: "recognizing", fraction: 0.5 } });
    });
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
    expect(screen.queryByRole("button", { name: t.findAgain })).toBeNull();
    expect(cells()[0]?.closest("[inert]")).not.toBeNull();
    act(() => {
      setPlayerState({ beatTask: { kind: "failed", reason: "stalled" } });
    });
    expect(screen.queryByText(t.failure.stalled)).not.toBeNull();
    press(t.dismiss);
    expect(screen.queryByText(t.failure.stalled)).toBeNull();
    expect(screen.queryByRole("button", { name: t.findAgain })).not.toBeNull();
  });
});
