export type PlayState = "play" | "pause";

export const NEUTRAL_SPEED = 1;

export interface Runtime {
  video: HTMLVideoElement | null;
  externalSpeed: number;
  appliedSpeed: number | null;
  inTail: boolean;
  tailTimer: ReturnType<typeof setTimeout> | null;
  desiredPlayState: PlayState | null;
  loopRateMin: number;
  reachedPointId: string | null;
  soughtTime: number | null;
  listening: boolean;
}

export const runtime: Runtime = {
  video: null,
  externalSpeed: NEUTRAL_SPEED,
  appliedSpeed: null,
  inTail: false,
  tailTimer: null,
  desiredPlayState: null,
  loopRateMin: Number.POSITIVE_INFINITY,
  reachedPointId: null,
  soughtTime: null,
  listening: false,
};

export const videoTime = (): number | null => runtime.video?.currentTime ?? null;
