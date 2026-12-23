import { type Fragment, MERGE_MIN_FRAGMENTS } from "../core";
import { t } from "../i18n";
import { loadFragment, mergeFragments } from "../player";

import { el } from "./dom";
import { clearSelection, isSelected, selectedIds, toggleSelected } from "./fragmentState";
import { noteGestureTitle, openNoteEditor } from "./noteEditor";

const DOCK_CLASS = "ytloop-selection-dock";
const DOCK_BUTTON_CLASS = "ytloop-dock-btn";
const MERGE_CLASS = "ytloop-dock-merge";

const selectGestureTitle = (fragment: Fragment): string =>
  isSelected(fragment.id) ? t.fragments.deselectOnBar : t.fragments.selectOnBar;

function swallow(e: Event): void {
  e.preventDefault();
  e.stopPropagation();
}

export function bindFragmentGestures(
  node: HTMLElement,
  fragment: Fragment,
  refresh: () => void,
): void {
  node.title = `${noteGestureTitle(fragment)} · ${selectGestureTitle(fragment)}`;
  node.addEventListener("click", (e) => {
    swallow(e);
    loadFragment(fragment);
  });
  node.addEventListener("contextmenu", (e) => {
    swallow(e);
    toggleSelected(fragment.id);
  });
  node.addEventListener("dblclick", (e) => {
    swallow(e);
    openNoteEditor({ host: node, fragment, close: refresh });
  });
}

function dockButton(label: string, title: string, act: () => void): HTMLButtonElement {
  const button = el("button", DOCK_BUTTON_CLASS, label);
  button.title = title;
  button.addEventListener("click", (e) => {
    swallow(e);
    act();
  });
  return button;
}

export function buildSelectionDock(extraClass: string): HTMLElement | null {
  const ids = selectedIds();
  if (!ids.length) return null;
  const merge = dockButton(t.fragments.merge(ids.length), t.fragments.mergeTitle, () => {
    clearSelection();
    mergeFragments(ids);
  });
  merge.classList.add(MERGE_CLASS);
  merge.disabled = ids.length < MERGE_MIN_FRAGMENTS;
  const clear = dockButton(t.fragments.clearSelection, t.fragments.clearSelection, clearSelection);
  const dock = el("div", `${DOCK_CLASS} ${extraClass}`);
  dock.append(merge, clear);
  return dock;
}
