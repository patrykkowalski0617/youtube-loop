// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type HeardSong } from "../audio";
import { defaultVideoSettings, type FretboardState } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { evenGrid, timedChord } from "../testing/songs";

import { findMusic, forgetFailure, markRowStart, stopSearch } from "./chordActions";
import * as hearing from "./hearing";
import { undoMarks } from "./marks";
import { runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

const DURATION = 100;
const PLACE = 42;

const placed = (): FretboardState => {
  throw new Error("nothing was heard");
};

describe("a stopped search", () => {
  beforeEach(() => {
    const video = document.createElement("video");
    Object.defineProperty(video, "duration", { value: DURATION });
    video.pause = vi.fn();
    video.currentTime = PLACE;
    runtime.video = video;
    setPlayerState({
      videoId: "video",
      duration: DURATION,
      settings: defaultVideoSettings(),
      beatTask: { kind: "idle" },
    });
  });

  afterEach(() => {
    runtime.video = null;
    setPlayerState({ videoId: null, duration: null, beatTask: { kind: "idle" } });
  });

  it("gives the video back at once, where it was", async () => {
    const search = findMusic(placed);
    expect(runtime.listening).toBe(true);
    expect(runtime.video?.currentTime).toBe(0);
    stopSearch();
    await search;
    expect(runtime.listening).toBe(false);
    expect(runtime.video?.currentTime).toBe(PLACE);
    expect(playerState().beatTask.kind).toBe("stopped");
  });

  it("can be started again", async () => {
    const first = findMusic(placed);
    stopSearch();
    await first;
    const second = findMusic(placed);
    expect(playerState().beatTask.kind).toBe("working");
    stopSearch();
    await second;
    expect(playerState().beatTask.kind).toBe("stopped");
  });
});

describe("a finished search", () => {
  const SONG: HeardSong = {
    activations: { beat: new Float32Array(), downbeat: new Float32Array() },
    grid: evenGrid(16, 0.5),
    chords: [timedChord(0, 2, 0), timedChord(2, 4, 0), timedChord(4, 8, 7)],
  };
  const byRoot = ({ root }: { root: number }): FretboardState => ({
    musicKey: "C",
    baseChordKey: String(root),
    mode: "ionian",
    shape: null,
    range: null,
  });

  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      settings: defaultVideoSettings(),
      beatTask: { kind: "idle" },
      rowStarts: [],
    });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await new Promise((resolve) => setTimeout(resolve, 0));
    setPlayerState({ videoId: null, settings: defaultVideoSettings(), beatTask: { kind: "idle" } });
    uninstallChromeMock();
  });

  it("puts the beats and the chords into the song, each chord once", async () => {
    vi.spyOn(hearing, "songOf").mockResolvedValue(SONG);
    await findMusic(byRoot);
    const { grid, points } = playerState().settings;
    expect(grid).toEqual(SONG.grid);
    expect(points.map(({ time, state }) => [time, state?.baseChordKey])).toEqual([
      [0, "0"],
      [4, "7"],
    ]);
    expect(playerState().beatTask.kind).toBe("idle");
  });

  it("keeps the beats and says so when no chord was heard", async () => {
    vi.spyOn(hearing, "songOf").mockResolvedValue({ ...SONG, chords: [] });
    await findMusic(byRoot);
    expect(playerState().settings.grid).toEqual(SONG.grid);
    expect(playerState().beatTask).toEqual({ kind: "failed", reason: "noChords" });
    forgetFailure();
    expect(playerState().beatTask.kind).toBe("idle");
  });

  it("does not touch a video opened meanwhile", async () => {
    vi.spyOn(hearing, "songOf").mockImplementation(() => {
      setPlayerState({ videoId: "next" });
      return Promise.resolve(SONG);
    });
    await findMusic(byRoot);
    expect(playerState().settings.points).toEqual([]);
  });

  it("marks where a row starts once, and takes it back", () => {
    markRowStart(4);
    markRowStart(4);
    expect(playerState().rowStarts).toEqual([4]);
    undoMarks();
    expect(playerState().rowStarts).toEqual([]);
  });
});
