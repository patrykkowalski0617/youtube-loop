import { createStore } from "zustand/vanilla";

import { MS_PER_SECOND } from "../core";

export const UNDO_SECONDS = 5;

type SecondsLeft = Record<string, number>;

const removals = createStore<SecondsLeft>()(() => ({}));
const timers = new Map<string, ReturnType<typeof setInterval>>();

export const isPendingRemoval = (videoId: string): boolean => videoId in removals.getState();

export const secondsLeft = (videoId: string): number =>
  removals.getState()[videoId] ?? UNDO_SECONDS;

export function watchRemovals(listener: () => void): () => void {
  return removals.subscribe(() => {
    listener();
  });
}

function without(videoId: string): SecondsLeft {
  const next = { ...removals.getState() };
  Reflect.deleteProperty(next, videoId);
  return next;
}

export function cancelRemoval(videoId: string): void {
  const timer = timers.get(videoId);
  if (timer === undefined) return;
  clearInterval(timer);
  timers.delete(videoId);
  removals.setState(without(videoId), true);
}

function tick(videoId: string, onExpire: (videoId: string) => void): void {
  const left = secondsLeft(videoId) - 1;
  if (left <= 0) {
    cancelRemoval(videoId);
    onExpire(videoId);
    return;
  }
  removals.setState({ [videoId]: left });
}

export function scheduleRemoval(videoId: string, onExpire: (videoId: string) => void): void {
  if (isPendingRemoval(videoId)) return;
  timers.set(
    videoId,
    setInterval(() => {
      tick(videoId, onExpire);
    }, MS_PER_SECOND),
  );
  removals.setState({ [videoId]: UNDO_SECONDS });
}

/** @internal */
export function clearPendingRemovals(): void {
  for (const videoId of [...timers.keys()]) cancelRemoval(videoId);
}
