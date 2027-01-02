import { NEUTRAL_SPEED, runtime } from "../player";

const DEFAULT_DURATION = 300;

export interface FakeVideo {
  paused: boolean;
  currentTime: number;
  playbackRate: number;
  duration: number;
  play: () => Promise<void>;
  pause: () => void;
}

export interface FakeVideoState {
  paused?: boolean;
  currentTime?: number;
  playbackRate?: number;
  duration?: number;
}

export function fakeVideo(state: FakeVideoState = {}): FakeVideo {
  const video: FakeVideo = {
    paused: state.paused ?? true,
    currentTime: state.currentTime ?? 0,
    playbackRate: state.playbackRate ?? NEUTRAL_SPEED,
    duration: state.duration ?? DEFAULT_DURATION,
    play: () => {
      video.paused = false;
      return Promise.resolve();
    },
    pause: () => {
      video.paused = true;
    },
  };
  return video;
}

export function playFakeVideo(state: FakeVideoState = {}): FakeVideo {
  const video = fakeVideo(state);
  runtime.video = video as unknown as HTMLVideoElement;
  return video;
}
