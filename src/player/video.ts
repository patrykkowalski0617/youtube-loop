import { getVideoElement } from "../youtube";

import { onTimeUpdate } from "./loop";
import { updateMarkers } from "./markers";
import { markPaused, markResumed } from "./practice";
import { runtime } from "./runtime";
import { adoptVideoSpeed, onRateChange } from "./speed";
import { notify } from "./store";

const onMediaLoaded = (): void => {
  adoptVideoSpeed();
  updateMarkers();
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
  video.addEventListener("timeupdate", onTimeUpdate);
  video.addEventListener("loadedmetadata", onMediaLoaded);
  video.addEventListener("play", onPlay);
  video.addEventListener("pause", onPause);
  video.addEventListener("ratechange", onRateChange);
}

export const isVideoPlaying = (): boolean => runtime.video != null && !runtime.video.paused;
