import {
  canRedo,
  canUndo,
  type Fragment,
  recorded,
  redone,
  undone,
  withFragment,
  withFragmentComment,
  withMergedFragments,
  withoutFragment,
} from "../core";

import { persistToSaved } from "./actions";
import { notify, store } from "./store";

function setFragments(next: Fragment[], createSaved: boolean): void {
  store.settings.fragments = next;
  void persistToSaved({ fragments: next }, createSaved);
  notify("fragments");
}

function change(next: Fragment[]): void {
  const current = store.settings.fragments;
  if (next === current) return;
  store.fragmentHistory = recorded(store.fragmentHistory, current);
  setFragments(next, false);
}

export function saveCurrent(): void {
  const { start, end, fragments } = store.settings;
  const next = start != null && end != null ? withFragment(fragments, start, end) : fragments;
  if (next !== fragments) store.fragmentHistory = recorded(store.fragmentHistory, fragments);
  setFragments(next, true);
}

export const removeFragment = (id: string): void => {
  change(withoutFragment(store.settings.fragments, id));
};

export const setFragmentComment = (id: string, comment: string): void => {
  change(withFragmentComment(store.settings.fragments, id, comment));
};

export const mergeFragments = (ids: string[]): void => {
  change(withMergedFragments(store.settings.fragments, ids));
};

export const canUndoFragments = (): boolean => canUndo(store.fragmentHistory);

export const canRedoFragments = (): boolean => canRedo(store.fragmentHistory);

export function undoFragments(): void {
  const step = undone(store.fragmentHistory, store.settings.fragments);
  if (!step) return;
  store.fragmentHistory = step.history;
  setFragments(step.value, false);
}

export function redoFragments(): void {
  const step = redone(store.fragmentHistory, store.settings.fragments);
  if (!step) return;
  store.fragmentHistory = step.history;
  setFragments(step.value, false);
}
