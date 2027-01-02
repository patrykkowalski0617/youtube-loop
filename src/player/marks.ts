import {
  type BeatGrid,
  canRedo,
  canUndo,
  type Fragment,
  type FretPoint,
  recorded,
  redone,
  undone,
} from "../core";
import { saveInBackground } from "../storage";

import { persistToSaved } from "./actions";
import { followPoints, forgetReachedPoint } from "./pointTracking";
import { runtime } from "./runtime";
import { playerState, setPlayerState, updateSettings } from "./store";

export interface Marks {
  fragments: Fragment[];
  points: FretPoint[];
  grid: BeatGrid | null;
  rowStarts: number[];
}

const currentMarks = (): Marks => {
  const { fragments, points, grid } = playerState().settings;
  return { fragments, points, grid, rowStarts: playerState().rowStarts };
};

const timingOf = (points: FretPoint[]): string => points.map((p) => `${p.id}@${p.time}`).join();

const isInPlace = ({ fragments, points, grid }: Omit<Marks, "rowStarts">): boolean => {
  const { settings } = playerState();
  return settings.fragments === fragments && settings.points === points && settings.grid === grid;
};

function applyMarks({ rowStarts, ...next }: Marks, createSaved: boolean): void {
  const before = timingOf(playerState().settings.points);
  setPlayerState({ rowStarts });
  if (!createSaved && isInPlace(next)) return;
  updateSettings(next);
  saveInBackground(persistToSaved({ ...next }, createSaved));
  if (timingOf(next.points) === before) return;
  forgetReachedPoint();
  followPoints(runtime.video?.currentTime ?? null);
}

export function commitMarks(patch: Partial<Marks>, createSaved: boolean): void {
  const current = currentMarks();
  const next = { ...current, ...patch };
  const changed =
    next.fragments !== current.fragments ||
    next.points !== current.points ||
    next.grid !== current.grid ||
    next.rowStarts !== current.rowStarts;
  if (changed) {
    setPlayerState({ markHistory: recorded(playerState().markHistory, current) });
  }
  applyMarks(next, createSaved);
}

/** @internal */
export const canUndoMarks = (): boolean => canUndo(playerState().markHistory);

/** @internal */
export const canRedoMarks = (): boolean => canRedo(playerState().markHistory);

function travel(direction: typeof undone<Marks>): void {
  const step = direction(playerState().markHistory, currentMarks());
  if (!step) return;
  setPlayerState({ markHistory: step.history });
  applyMarks(step.value, false);
}

export function undoMarks(): void {
  travel(undone);
}

export function redoMarks(): void {
  travel(redone);
}
