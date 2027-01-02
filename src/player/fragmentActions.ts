import {
  type Fragment,
  isSameRange,
  withFragment,
  withFragmentComment,
  withMergedFragments,
  withoutFragment,
} from "../core";
import { clearSelection } from "../store";

import { loopRange } from "./loopActions";
import { commitMarks } from "./marks";
import { playerState } from "./store";

function change(next: Fragment[]): void {
  if (next !== playerState().settings.fragments) commitMarks({ fragments: next }, false);
}

export function saveCurrent(): void {
  const { start, end, fragments } = playerState().settings;
  const next = start != null && end != null ? withFragment(fragments, start, end) : fragments;
  commitMarks({ fragments: next }, true);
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
