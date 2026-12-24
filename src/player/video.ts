import { knownDuration } from "../core";
import { getVideoElement } from "../youtube";

import { onTimeUpdate } from "./loop";
import { markPaused, markResumed } from "./practice";
import { runtime } from "./runtime";
import { adoptVideoSpeed, onRateChange } from "./speed";
import { notify, setPlayerState } from "./store";

const noteDuration = (): void => {
  setPlayerState({ duration: knownDuration(runtime.video?.duration) });
};

const onMediaLoaded = (): void => {
  adoptVideoSpeed();
  noteDuration();
};

const onPlay = (): void => {
  markResumed();
  notify("playState");
};

const onPause = (): void => {
  markPaused();
  notify("playState");
};

export function attachVideo(): void {
  const video = getVideoElement();
  if (!video || video === runtime.video) return;
  runtime.video = video;
  adoptVideoSpeed();
  noteDuration();
  video.addEventListener("timeupdate", onTimeUpdate);
  video.addEventListener("loadedmetadata", onMediaLoaded);
  video.addEventListener("durationchange", noteDuration);
  video.addEventListener("play", onPlay);
  video.addEventListener("pause", onPause);
  video.addEventListener("ratechange", onRateChange);
}

export const isVideoPlaying = (): boolean => runtime.video != null && !runtime.video.paused;
