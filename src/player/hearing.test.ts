// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type HeardSong } from "../audio";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { playFakeVideo } from "../testing/fakeVideo";

import { songOf } from "./hearing";
import { runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

const SONG: HeardSong = {
  activations: { beat: new Float32Array(), downbeat: new Float32Array() },
  grid: null,
  chords: [],
};
const audio = vi.hoisted(() => ({
  capturedAudio: vi.fn(),
  analyzeAudio: vi.fn(),
}));
vi.mock("../audio", () => audio);

const POLL_MS = 700;
const DURATION = 100;

const buffered = (seconds: number): TimeRanges => ({
  length: seconds > 0 ? 1 : 0,
  start: () => 0,
  end: () => seconds,
});

const listenTo = (videoId: string, state: { paused: boolean; loaded: number }) => {
  const video = Object.assign(
    playFakeVideo({ paused: state.paused, currentTime: 5, duration: DURATION }),
    { muted: false, buffered: buffered(state.loaded) },
  );
  setPlayerState({ videoId, duration: DURATION });
  const song = songOf(videoId, new AbortController().signal).catch((error: unknown) => error);
  return { video, song };
};

beforeEach(() => {
  vi.useFakeTimers();
  installChromeMock();
  audio.capturedAudio.mockResolvedValue(new ArrayBuffer(8));
  audio.analyzeAudio.mockResolvedValue(SONG);
});

afterEach(() => {
  vi.useRealTimers();
  runtime.video = null;
  uninstallChromeMock();
});

describe("songOf", () => {
  it("leaves the video where it was and playing once it has listened", async () => {
    const { video, song } = listenTo("heard", { paused: false, loaded: DURATION });
    await vi.advanceTimersByTimeAsync(POLL_MS);
    expect(await song).toBe(SONG);
    expect(video).toMatchObject({ paused: false, currentTime: 5 });
    expect(runtime.listening).toBe(false);
  });

  it("keeps a paused video paused", async () => {
    const { video, song } = listenTo("paused", { paused: true, loaded: DURATION });
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await song;
    expect(video.paused).toBe(true);
  });

  it("remembers the song, so the video is not listened to twice", async () => {
    const first = listenTo("twice", { paused: true, loaded: DURATION });
    await vi.advanceTimersByTimeAsync(POLL_MS);
    await first.song;
    audio.capturedAudio.mockClear();
    expect(await listenTo("twice", { paused: true, loaded: DURATION }).song).toBe(SONG);
    expect(audio.capturedAudio).not.toHaveBeenCalled();
  });

  it("leaves the next video playing when the viewer moves on meanwhile", async () => {
    const { video, song } = listenTo("left", { paused: false, loaded: 0 });
    setPlayerState({ videoId: "next", playing: false });
    video.paused = false;
    video.currentTime = 0;
    await vi.advanceTimersByTimeAsync(POLL_MS);
    expect(await song).toBeInstanceOf(Error);
    expect(video).toMatchObject({ paused: false, currentTime: 0 });
    expect(playerState().playing).toBe(true);
  });
});
