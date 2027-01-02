import { MS_PER_SECOND } from "./constants";

const MINUTE_SECONDS = 60;

export const hearingMinutes = (duration: number, pace: number): number =>
  Math.max(1, Math.round((duration * pace) / MINUTE_SECONDS));

export const hearingPaceOf = (known: number, elapsedMs: number, duration: number): number =>
  (known + elapsedMs / MS_PER_SECOND / duration) / 2;
