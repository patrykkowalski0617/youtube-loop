// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { heardChordState, shortChordName } from "@/components/PackageSurface";
import { type ChordBar, defaultVideoSettings, withDetectedPoints } from "@/core";
import { usePlayerStore } from "@/hooks";
import { playerState, runtime, setPlayerState, updateSettings } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { type FakeVideo, playFakeVideo } from "@/testing/fakeVideo";
import { evenGrid } from "@/testing/songs";

import { useChordFix } from "./useChordFix";

const BARS = 8;
const grid = evenGrid(BARS * 4, 1);
const [E, A, D_MAJOR] = [4, 9, 2];
const song = withDetectedPoints(
  [],
  grid.downbeats.map((time, i) => ({
    time,
    state: heardChordState({ root: i % 2 ? A : E, family: "major", seventh: "none" }, D_MAJOR),
  })),
);

const barOf = (index: number): ChordBar => ({
  index,
  start: grid.downbeats[index] ?? 0,
  chords: song.slice(index, index + 1),
  held: false,
});

const namesInSong = (): (string | null)[] =>
  playerState().settings.points.map(({ state }) => shortChordName(state, null));

const openFix = (index: number) => {
  const { result } = renderHook(() =>
    useChordFix(
      grid,
      usePlayerStore((s) => s.settings.points),
    ),
  );
  const change = (act_: (fix: typeof result.current) => void): void => {
    act(() => {
      act_(result.current);
    });
  };
  change((fix) => {
    fix.edit(barOf(index));
  });
  return { result, change };
};

let video: FakeVideo;

describe("useChordFix", () => {
  beforeEach(() => {
    installChromeMock();
    video = playFakeVideo({ paused: true });
    setPlayerState({ videoId: "video" });
    updateSettings({ ...defaultVideoSettings(), grid, points: song });
  });

  afterEach(() => {
    cleanup();
    runtime.video = null;
    setPlayerState({ videoId: null });
    updateSettings(defaultVideoSettings());
    uninstallChromeMock();
  });

  it("goes to the bar that is being corrected", () => {
    const { result } = openFix(2);
    expect(result.current).toMatchObject({ target: 2, choosing: true, present: "E", repeats: [] });
    expect(video.currentTime).toBeCloseTo(8, 1);
  });

  it("changes the one bar and offers the same to the bars that repeat it", () => {
    const { result, change } = openFix(2);
    change((fix) => {
      fix.choose("F#m");
    });
    expect(result.current.present).toBe("F#m");
    expect(result.current.repeats).toEqual([0, 4, 6]);
    expect(result.current.renamed(0)).toEqual({ before: "E", after: "F#m" });
    expect(result.current.renamed(1)).toBeNull();
    expect(namesInSong().filter((name) => name === "F#m")).toHaveLength(1);
  });

  it("changes them all when told to", () => {
    const { result, change } = openFix(2);
    change((fix) => {
      fix.choose("F#m");
    });
    change((fix) => {
      fix.applyToRepeats();
    });
    expect(namesInSong().filter((name) => name === "F#m")).toHaveLength(4);
    expect(result.current.repeats).toEqual([]);
  });

  it("takes the change back when the first name is chosen again", () => {
    const { result, change } = openFix(2);
    change((fix) => {
      fix.choose("F#m");
    });
    change((fix) => {
      fix.choose("E");
    });
    expect(playerState().settings.points).toEqual(song);
    expect(result.current.repeats).toEqual([]);
  });

  it("closes on a second press of the same bar", () => {
    const { result, change } = openFix(2);
    change((fix) => {
      fix.toggle(barOf(2));
    });
    expect(result.current).toMatchObject({ target: null, choosing: false });
  });

  it("forgets the bar when another video is opened", () => {
    const { result } = openFix(2);
    act(() => {
      setPlayerState({ videoId: "other" });
    });
    expect(result.current.choosing).toBe(false);
  });
});
