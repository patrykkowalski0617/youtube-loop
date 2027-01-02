import { type PlayState, runtime } from "./runtime";

const ENFORCE_PLAY_STATE_TRIES = 6;
const ENFORCE_PLAY_STATE_INTERVAL_MS = 40;

export function playVideo(video: HTMLVideoElement): void {
  video.play().catch(() => undefined);
}

function enforceDesiredState(): void {
  let tries = 0;
  const enforce = (): void => {
    const { video, desiredPlayState } = runtime;
    if (!video || desiredPlayState == null) return;
    if (desiredPlayState === "pause" && !video.paused) video.pause();
    if (desiredPlayState === "play" && video.paused) playVideo(video);
    if (++tries < ENFORCE_PLAY_STATE_TRIES) setTimeout(enforce, ENFORCE_PLAY_STATE_INTERVAL_MS);
    else runtime.desiredPlayState = null;
  };
  enforce();
}

export function requestPlayState(next: PlayState): void {
  runtime.desiredPlayState = next;
  enforceDesiredState();
}
