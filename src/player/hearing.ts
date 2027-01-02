import { analyzeAudio, capturedAudio, type HeardSong } from "../audio";
import { hearingPaceOf, unlessStopped } from "../core";
import { isAdShowing } from "../youtube";

import { persistGlobal } from "./actions";
import { loadWholeAudio } from "./beatListening";
import { startProgress } from "./progress";
import { showPulse } from "./pulse";
import { runtime } from "./runtime";
import {
  type BeatFailure,
  type BeatTask,
  playerState,
  setPlayerState,
  updateGlobal,
} from "./store";

const LISTENING_SHARE = 0.15;
const FAILURES: Record<string, BeatFailure> = {
  "tap-missing": "reload",
  stalled: "stalled",
  "too-long": "tooLong",
  "no-chords": "noChords",
  ad: "ad",
};

let recording: { videoId: string; bytes: ArrayBuffer } | null = null;
let heard: { videoId: string; song: HeardSong } | null = null;

export const isCurrent = (videoId: string): boolean => playerState().videoId === videoId;

export const report = (task: BeatTask): void => {
  setPlayerState({ beatTask: task });
};

export function reportFailure(error: unknown): void {
  const message = error instanceof Error ? error.message : "";
  report({ kind: "failed", reason: FAILURES[message] ?? "failed" });
}

async function listen(
  video: HTMLVideoElement,
  videoId: string,
  signal: AbortSignal,
): Promise<ArrayBuffer> {
  const time = video.currentTime;
  const playing = !video.paused;
  runtime.listening = true;
  video.pause();
  try {
    await loadWholeAudio(
      video,
      (fraction) => {
        report({ kind: "working", stage: "listening", fraction: fraction * LISTENING_SHARE });
      },
      () => isCurrent(videoId),
      signal,
    );
    return await unlessStopped(capturedAudio(), signal);
  } finally {
    runtime.listening = false;
    if (isCurrent(videoId)) {
      video.currentTime = time;
      if (playing) void video.play().catch(() => undefined);
    } else setPlayerState({ playing: !video.paused });
  }
}

async function recordingOf(
  video: HTMLVideoElement,
  videoId: string,
  signal: AbortSignal,
): Promise<ArrayBuffer> {
  if (recording?.videoId !== videoId) {
    if (isAdShowing()) throw new Error("ad");
    recording = { videoId, bytes: await listen(video, videoId, signal) };
  }
  return recording.bytes.slice(0);
}

export async function songOf(videoId: string, signal: AbortSignal): Promise<HeardSong | null> {
  if (heard?.videoId === videoId) return heard.song;
  const { video } = runtime;
  if (!video || playerState().duration === null) return null;
  showPulse(null);
  report({ kind: "working", stage: "listening", fraction: 0 });
  startProgress();
  const isFresh = recording?.videoId !== videoId;
  const startedAt = performance.now();
  const bytes = await recordingOf(video, videoId, signal);
  const duration = playerState().duration ?? video.duration;
  const song = await analyzeAudio(bytes, duration, {
    signal,
    onProgress: (fraction) => {
      if (isCurrent(videoId))
        report({
          kind: "working",
          stage: "recognizing",
          fraction: LISTENING_SHARE + fraction * (1 - LISTENING_SHARE),
        });
    },
    onPulse: (pulse) => {
      if (isCurrent(videoId)) showPulse(pulse);
    },
  });
  heard = { videoId, song };
  if (isFresh) {
    const known = playerState().global.hearingPace;
    updateGlobal({ hearingPace: hearingPaceOf(known, performance.now() - startedAt, duration) });
    persistGlobal();
  }
  return song;
}
