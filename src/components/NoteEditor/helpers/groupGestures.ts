import { type Fragment, groupSpan, loopedGroup } from "@/core";
import { isCurrentRange, loadFragment, loopRange, playerState, unloadFragment } from "@/player";
import { clearSelection, selectedGroup, selectGroup } from "@/store";

export function loadAlone(fragment: Fragment): void {
  clearSelection();
  loadFragment(fragment);
}

const isLoadedAlone = (fragment: Fragment): boolean => {
  const { settings } = playerState();
  const { fragments, start, end } = settings;
  const group = loopedGroup(fragments, selectedGroup(), start, end);
  return isCurrentRange(settings, fragment) && group.ids.length <= 1;
};

export function toggleAlone(fragment: Fragment): void {
  if (!isLoadedAlone(fragment)) {
    loadAlone(fragment);
    return;
  }
  clearSelection();
  unloadFragment();
}

export function selectUpTo(target: Fragment): void {
  const { fragments, start, end } = playerState().settings;
  const { anchorId } = loopedGroup(fragments, selectedGroup(), start, end);
  const anchor = fragments.find((f) => f.id === anchorId);
  if (!anchor) {
    loadAlone(target);
    return;
  }
  const ends = { anchorId: anchor.id, targetId: target.id };
  const span = groupSpan(fragments, ends);
  if (span) {
    selectGroup(ends);
    loopRange(span.start, span.end);
  } else {
    clearSelection();
    loopRange(anchor.start, anchor.end);
  }
}
