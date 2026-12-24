export type PlayState = "play" | "pause";

export const NEUTRAL_SPEED = 1;

export interface Runtime {
  video: HTMLVideoElement | null;
  currentSpeed: number;
  externalSpeed: number;
  appliedSpeed: number | null;
  inTail: boolean;
  tailTimer: ReturnType<typeof setTimeout> | null;
  desiredPlayState: PlayState | null;
  loopRateMin: number;
}

export const runtime: Runtime = {
  video: null,
  currentSpeed: NEUTRAL_SPEED,
  externalSpeed: NEUTRAL_SPEED,
  appliedSpeed: null,
  inTail: false,
  tailTimer: null,
  desiredPlayState: null,
  loopRateMin: Number.POSITIVE_INFINITY,
};
