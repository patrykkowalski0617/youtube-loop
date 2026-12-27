import { type Fragment, groupSpan, loopedGroup } from "@/core";
import { loadFragment, loopRange, playerState } from "@/player";
import { clearSelection, selectedGroup, selectGroup } from "@/store";

export function loadAlone(fragment: Fragment): void {
  clearSelection();
  loadFragment(fragment);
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
