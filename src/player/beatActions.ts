import { type Activations, analyzeAudio, capturedAudio } from "../audio";
import {
  anchoredActivation,
  BEAT_NUDGE_SECONDS,
  type BeatGrid,
  doubledGrid,
  halvedGrid,
  MIN_TAPS,
  shiftedGrid,
  tappedPeriod,
  trackBeats,
  withBarStartAt,
  withBeatsPerBar,
} from "../core";
import { isAdShowing } from "../youtube";

import { loadWholeAudio } from "./beatListening";
import { commitMarks } from "./marks";
import { runtime } from "./runtime";
import { type BeatFailure, type BeatTask, playerState, setPlayerState } from "./store";

const TAP_SETTLE_MS = 2600;
const LISTENING_SHARE = 0.4;
const FAILURES: Record<string, BeatFailure> = {
  "tap-missing": "reload",
  stalled: "stalled",
  "too-long": "tooLong",
};

let heard: { videoId: string; activations: Activations } | null = null;
let taps: number[] = [];
let tapTimer: ReturnType<typeof setTimeout> | undefined;

const isCurrent = (videoId: string): boolean => playerState().videoId === videoId;

const report = (task: BeatTask): void => {
  setPlayerState({ beatTask: task });
};

async function listen(video: HTMLVideoElement, videoId: string): Promise<ArrayBuffer> {
  const time = video.currentTime;
  const playing = !video.paused;
  runtime.listening = true;
  video.pause();
  try {
    await loadWholeAudio(
      video,
      (fraction) => {
        report({ kind: "working", fraction: fraction * LISTENING_SHARE });
      },
      () => isCurrent(videoId),
    );
    return await capturedAudio();
  } finally {
    runtime.listening = false;
    if (isCurrent(videoId)) {
      video.currentTime = time;
      if (playing) void video.play().catch(() => undefined);
    }
  }
}

async function activationsFor(videoId: string): Promise<Activations | null> {
  if (heard?.videoId === videoId) return heard.activations;
  const { video } = runtime;
  if (!video || playerState().duration === null) return null;
  if (isAdShowing()) throw new Error("ad");
  report({ kind: "working", fraction: 0 });
  const bytes = await listen(video, videoId);
  const duration = playerState().duration ?? video.duration;
  const activations = await analyzeAudio(bytes, duration, (fraction) => {
    if (isCurrent(videoId))
      report({
        kind: "working",
        fraction: LISTENING_SHARE + fraction * (1 - LISTENING_SHARE),
      });
  });
  heard = { videoId, activations };
  return activations;
}

async function track(anchors: number[]): Promise<void> {
  const { videoId, beatTask } = playerState();
  if (!videoId || beatTask.kind === "working") return;
  try {
    const activations = await activationsFor(videoId);
    if (!activations || !isCurrent(videoId)) return;
    const beat = anchors.length ? anchoredActivation(activations.beat, anchors) : activations.beat;
    const grid = trackBeats(beat, activations.downbeat, tappedPeriod(anchors));
    if (!grid) throw new Error("no-beat");
    commitMarks({ grid }, true);
    report({ kind: "idle" });
  } catch (error) {
    if (!isCurrent(videoId)) return;
    const message = error instanceof Error ? error.message : "";
    const reason = message === "ad" ? "ad" : (FAILURES[message] ?? "failed");
    report({ kind: "failed", reason });
  }
}

export async function findBeats(): Promise<void> {
  taps = [];
  await track([]);
}

export function forgetTaps(): void {
  taps = [];
  clearTimeout(tapTimer);
  setPlayerState({ tapCount: 0 });
}

export function tapBeat(): void {
  const { video } = runtime;
  if (!video || video.paused) return;
  taps.push(video.currentTime);
  setPlayerState({ tapCount: playerState().tapCount + 1 });
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => {
    const enough = playerState().tapCount >= MIN_TAPS;
    setPlayerState({ tapCount: 0 });
    if (enough) void track(taps);
  }, TAP_SETTLE_MS);
}

function editGrid(edit: (grid: BeatGrid) => BeatGrid): void {
  const { grid } = playerState().settings;
  if (grid) commitMarks({ grid: edit(grid) }, false);
}

export const halveBeats = (): void => {
  editGrid(halvedGrid);
};

export const doubleBeats = (): void => {
  editGrid(doubledGrid);
};

export const nudgeBeats = (direction: -1 | 1): void => {
  editGrid((grid) => shiftedGrid(grid, direction * BEAT_NUDGE_SECONDS));
};

export const startBarHere = (): void => {
  const now = runtime.video?.currentTime;
  if (now !== undefined) editGrid((grid) => withBarStartAt(grid, now));
};

export const setBeatsPerBar = (perBar: number): void => {
  editGrid((grid) => withBeatsPerBar(grid, perBar));
};

export function removeGrid(): void {
  forgetTaps();
  if (playerState().settings.grid) commitMarks({ grid: null }, false);
}
