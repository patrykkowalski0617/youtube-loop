import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { type FretboardState } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { type FakeVideo, playFakeVideo } from "../testing/fakeVideo";
import { flushAsync } from "../testing/flush";

import { redoMarks, undoMarks } from "./marks";
import {
  goToPoint,
  goToTime,
  movePoint,
  removePoint,
  replacePoints,
  setChordInBars,
  setPointState,
  takeBackChords,
} from "./pointActions";
import { runtime } from "./runtime";
import { playerState, updateSettings } from "./store";

const stateOf = (baseChordKey: string): FretboardState => ({
  musicKey: "C",
  baseChordKey,
  mode: "ionian",
  shape: null,
  range: null,
});
const POINTS = [
  { id: "a", time: 10, state: stateOf("C") },
  { id: "b", time: 20, state: stateOf("F") },
];
const points = () => playerState().settings.points;

let video: FakeVideo;

beforeEach(() => {
  installChromeMock();
  video = playFakeVideo();
  updateSettings({ points: POINTS, start: null, end: null, enabled: false, grid: null });
});

afterEach(async () => {
  runtime.video = null;
  runtime.soughtTime = null;
  updateSettings({ points: [], enabled: false, start: null, end: null });
  await flushAsync();
  uninstallChromeMock();
});

describe("changing points", () => {
  it("moves, changes and removes a point, and takes each step back", () => {
    movePoint("a", 12);
    setPointState("b", stateOf("G"));
    removePoint("a");
    expect(points()).toEqual([{ id: "b", time: 20, state: stateOf("G") }]);
    undoMarks();
    undoMarks();
    undoMarks();
    expect(points()).toEqual(POINTS);
    redoMarks();
    expect(points()[0]?.time).toBe(12);
  });

  it("leaves the points alone when nothing would change", () => {
    movePoint("gone", 12);
    setPointState("a", stateOf("C"));
    expect(points()).toBe(POINTS);
  });

  it("replaces all of them", () => {
    replacePoints([]);
    expect(points()).toEqual([]);
  });
});

describe("setChordInBars", () => {
  it("puts a chord into a bar, and takes it back only if nothing came after", () => {
    const placed = setChordInBars([0], "whole", stateOf("A"));
    expect(placed[0]?.state?.baseChordKey).toBe("A");
    takeBackChords(placed);
    expect(points()).toEqual(POINTS);

    const again = setChordInBars([0], "whole", stateOf("A"));
    removePoint("b");
    takeBackChords(again);
    expect(points()).toHaveLength(1);
    expect(points()[0]?.state?.baseChordKey).toBe("A");
  });
});

describe("going to a place", () => {
  it("lands on a point and shows it", () => {
    goToPoint("b");
    expect(video.currentTime).toBeCloseTo(20, 1);
    expect(playerState().activePointId).toBe("b");
  });

  it("switches the loop off only when the place is outside it", () => {
    updateSettings({ start: 5, end: 15, enabled: true });
    goToTime(10);
    expect(playerState().settings.enabled).toBe(true);
    goToTime(30);
    expect(playerState().settings.enabled).toBe(false);
  });

  it("goes nowhere without a video or a known point", () => {
    goToPoint("gone");
    expect(video.currentTime).toBe(0);
    runtime.video = null;
    goToTime(5);
    expect(video.currentTime).toBe(0);
  });
});
