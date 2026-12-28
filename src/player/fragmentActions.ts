import {
  canRedo,
  canUndo,
  type Fragment,
  isSameRange,
  recorded,
  redone,
  undone,
  withFragment,
  withFragmentComment,
  withMergedFragments,
  withoutFragment,
} from "../core";
import { clearSelection } from "../store";

import { loopRange, persistToSaved } from "./actions";
import { playerState, setPlayerState, updateSettings } from "./store";

function setFragments(next: Fragment[], createSaved: boolean): void {
  updateSettings({ fragments: next });
  void persistToSaved({ fragments: next }, createSaved);
}

function remember(previous: Fragment[]): void {
  setPlayerState({ fragmentHistory: recorded(playerState().fragmentHistory, previous) });
}

function change(next: Fragment[]): void {
  const current = playerState().settings.fragments;
  if (next === current) return;
  remember(current);
  setFragments(next, false);
}

export function saveCurrent(): void {
  const { start, end, fragments } = playerState().settings;
  const next = start != null && end != null ? withFragment(fragments, start, end) : fragments;
  if (next !== fragments) remember(fragments);
  setFragments(next, true);
  if (start != null && end != null && next.some((f) => isSameRange(f, start, end))) {
    clearSelection();
    loopRange(start, end);
  }
}

export const removeFragment = (id: string): void => {
  change(withoutFragment(playerState().settings.fragments, id));
};

export const setFragmentComment = (id: string, comment: string): void => {
  change(withFragmentComment(playerState().settings.fragments, id, comment));
};

export const mergeFragments = (ids: string[]): void => {
  change(withMergedFragments(playerState().settings.fragments, ids));
};

export const addMergedAsNew = (ids: string[]): void => {
  const { fragments } = playerState().settings;
  const chosen = fragments.filter((f) => ids.includes(f.id));
  if (chosen.length < 2) return;
  const start = Math.min(...chosen.map((f) => f.start));
  const end = Math.max(...chosen.map((f) => f.end));
  change(withFragment(fragments, start, end));
};

/** @internal */
export const canUndoFragments = (): boolean => canUndo(playerState().fragmentHistory);

/** @internal */
export const canRedoFragments = (): boolean => canRedo(playerState().fragmentHistory);

export function undoFragments(): void {
  const step = undone(playerState().fragmentHistory, playerState().settings.fragments);
  if (!step) return;
  setPlayerState({ fragmentHistory: step.history });
  setFragments(step.value, false);
}

export function redoFragments(): void {
  const step = redone(playerState().fragmentHistory, playerState().settings.fragments);
  if (!step) return;
  setPlayerState({ fragmentHistory: step.history });
  setFragments(step.value, false);
}
