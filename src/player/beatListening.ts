import { coveredFromStart, mergedRanges, type TimeRange, unlessStopped } from "../core";
import { isAdShowing } from "../youtube";

const POLL_MS = 700;
const PLAY_THROUGH_AFTER_MS = 5000;
const STALL_MS = 25_000;
const PLAY_THROUGH_RATE = 16;
const SEEK_BACK_SECONDS = 0.5;
const END_TOLERANCE_SECONDS = 1;

const bufferedRanges = (video: HTMLVideoElement): TimeRange[] =>
  Array.from({ length: video.buffered.length }, (_, i) => ({
    start: video.buffered.start(i),
    end: video.buffered.end(i),
  }));

function playMuted(video: HTMLVideoElement): void {
  video.muted = true;
  video.playbackRate = PLAY_THROUGH_RATE;
  if (video.paused) void video.play().catch(() => undefined);
}

const pause = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export async function loadWholeAudio(
  video: HTMLVideoElement,
  onProgress: (fraction: number) => void,
  stillWanted: () => boolean,
  signal: AbortSignal,
): Promise<void> {
  const { duration, muted, playbackRate } = video;
  let seen: TimeRange[] = [];
  let covered = 0;
  let movedAt = Date.now();
  let playingThrough = false;
  video.currentTime = 0;
  try {
    while (covered < duration - END_TOLERANCE_SECONDS) {
      await unlessStopped(pause(POLL_MS), signal);
      if (!stillWanted()) throw new Error("abandoned");
      if (isAdShowing()) {
        if (video.paused) void video.play().catch(() => undefined);
        movedAt = Date.now();
        continue;
      }
      if (!playingThrough && !video.paused) video.pause();
      seen = mergedRanges([...seen, ...bufferedRanges(video)]);
      const next = coveredFromStart(seen);
      if (next > covered) {
        covered = next;
        movedAt = Date.now();
        onProgress(Math.min(1, covered / duration));
      } else if (Date.now() - movedAt > STALL_MS) throw new Error("stalled");
      else if (Date.now() - movedAt > PLAY_THROUGH_AFTER_MS) playingThrough = true;
      if (playingThrough) playMuted(video);
      else video.currentTime = Math.max(0, covered - SEEK_BACK_SECONDS);
    }
  } finally {
    if (stillWanted()) video.pause();
    video.muted = muted;
    video.playbackRate = playbackRate;
  }
}
