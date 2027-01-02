import { knownDuration } from "../core";
import { getVideoElement } from "../youtube";

import { onTimeUpdate } from "./loop";
import { restartSpentRun } from "./playback";
import { followPoints } from "./pointTracking";
import { markPaused, markResumed } from "./practice";
import { runtime } from "./runtime";
import { adoptVideoSpeed, onRateChange } from "./speed";
import { setPlayerState } from "./store";

/** @internal */
export const isVideoPlaying = (): boolean => runtime.video != null && !runtime.video.paused;

const noteDuration = (): void => {
  setPlayerState({ duration: knownDuration(runtime.video?.duration) });
};

const onMediaLoaded = (): void => {
  adoptVideoSpeed();
  noteDuration();
};

const notePlaying = (): void => {
  setPlayerState({ playing: isVideoPlaying() });
};

const onPlay = (): void => {
  if (runtime.listening) return;
  restartSpentRun();
  markResumed();
  notePlaying();
};

const onPause = (): void => {
  if (runtime.listening) return;
  markPaused();
  notePlaying();
};

function followFrames(video: HTMLVideoElement): void {
  if (!("requestVideoFrameCallback" in video)) return;
  const onFrame = (): void => {
    if (runtime.video !== video) return;
    followPoints(video.currentTime);
    video.requestVideoFrameCallback(onFrame);
  };
  video.requestVideoFrameCallback(onFrame);
}

export function attachVideo(): void {
  const video = getVideoElement();
  if (!video || video === runtime.video) return;
  runtime.video = video;
  adoptVideoSpeed();
  noteDuration();
  notePlaying();
  video.addEventListener("timeupdate", onTimeUpdate);
  video.addEventListener("loadedmetadata", onMediaLoaded);
  video.addEventListener("durationchange", noteDuration);
  video.addEventListener("play", onPlay);
  video.addEventListener("pause", onPause);
  video.addEventListener("ratechange", onRateChange);
  followFrames(video);
}
