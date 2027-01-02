import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { runtime } from "./runtime";
import {
  advanceSegment,
  setEnd,
  setEndFromVideo,
  setStart,
  setStartFromVideo,
} from "./segmentActions";
import { playerState, playerStore, setPlayerState, updateSettings } from "./store";

const SETTER_VIDEO_ID = "setter-video";
const UNROUNDED_TIME = 12.3456;
const ROUNDED_TIME = 12.35;
const PLAYHEAD = 42.42;

describe("the marked segment", () => {
  let writes: number;
  let unsubscribe: () => void;

  beforeEach(() => {
    installChromeMock({});
    setPlayerState({
      videoId: SETTER_VIDEO_ID,
      settings: defaultVideoSettings(),
      global: defaultGlobalSettings(),
    });
    runtime.video = null;
    writes = 0;
    unsubscribe = playerStore.subscribe(() => {
      writes += 1;
    });
  });

  afterEach(() => {
    unsubscribe();
    setPlayerState({ videoId: null });
    runtime.video = null;
    uninstallChromeMock();
  });

  it("rounds a start and an end to the time step", () => {
    setStart(UNROUNDED_TIME);
    setEnd(UNROUNDED_TIME);
    expect(playerState().settings.start).toBe(ROUNDED_TIME);
    expect(playerState().settings.end).toBe(ROUNDED_TIME);
  });

  it("clears a start or an end that is not a number", () => {
    updateSettings({ start: 1 });
    setStart(Number.NaN);
    setEnd(null);
    expect(playerState().settings.start).toBeNull();
    expect(playerState().settings.end).toBeNull();
  });

  it("takes the start and the end from the playhead", () => {
    runtime.video = { currentTime: PLAYHEAD } as HTMLVideoElement;
    setStartFromVideo();
    setEndFromVideo();
    expect(playerState().settings.start).toBe(PLAYHEAD);
    expect(playerState().settings.end).toBe(PLAYHEAD);
  });

  it("moves on to the segment after the marked end", () => {
    runtime.video = { duration: 100 } as HTMLVideoElement;
    updateSettings({ start: 10, end: 20 });
    advanceSegment();
    expect(playerState().settings).toMatchObject({ start: 19, end: 25 });
  });

  it("stays put when there is no end to move on from", () => {
    updateSettings({ start: 10, end: null });
    advanceSegment();
    expect(playerState().settings.start).toBe(10);
    expect(writes).toBe(1);
  });

  it("takes nothing from the playhead without a video", () => {
    setStartFromVideo();
    expect(playerState().settings.start).toBeNull();
    expect(writes).toBe(0);
  });
});
