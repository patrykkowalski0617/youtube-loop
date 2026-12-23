import { t } from "../i18n";
import {
  canRedoFragments,
  canUndoFragments,
  type ChangeKind,
  redoFragments,
  subscribe,
  undoFragments,
} from "../player";

import { DRAWER_HISTORY_ID, DRAWER_REDO_ID, DRAWER_UNDO_ID, el } from "./dom";
import { REDO_SVG, UNDO_SVG } from "./icons";

const HISTORY_CLASS = "ytloop-history";
const BUTTON_CLASS = "ytloop-history-btn";
const WATCHED_KINDS: ChangeKind[] = ["fragments", "settings"];

let unsubscribe: (() => void) | null = null;

function historyButton(id: string, icon: string, act: () => void): HTMLButtonElement {
  const button = el("button", BUTTON_CLASS);
  button.id = id;
  button.innerHTML = icon;
  button.addEventListener("click", act);
  return button;
}

export function syncHistoryControls(): void {
  const undo = document.getElementById(DRAWER_UNDO_ID);
  const redo = document.getElementById(DRAWER_REDO_ID);
  if (!(undo instanceof HTMLButtonElement) || !(redo instanceof HTMLButtonElement)) return;
  undo.title = t.history.undo;
  undo.disabled = !canUndoFragments();
  redo.title = t.history.redo;
  redo.disabled = !canRedoFragments();
}

export function buildHistoryControls(): HTMLElement {
  const box = el("div", HISTORY_CLASS);
  box.id = DRAWER_HISTORY_ID;
  box.append(
    historyButton(DRAWER_UNDO_ID, UNDO_SVG, undoFragments),
    historyButton(DRAWER_REDO_ID, REDO_SVG, redoFragments),
  );
  unsubscribe ??= subscribe((kind) => {
    if (WATCHED_KINDS.includes(kind)) syncHistoryControls();
  });
  return box;
}

export function stopHistoryControls(): void {
  unsubscribe?.();
  unsubscribe = null;
}
