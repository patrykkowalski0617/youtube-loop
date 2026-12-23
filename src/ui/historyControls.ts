import { t } from "../i18n";
import { canRedoFragments, canUndoFragments, redoFragments, undoFragments } from "../player";

import { el, HISTORY_ID, REDO_ID, UNDO_ID } from "./dom";
import { REDO_SVG, UNDO_SVG } from "./icons";

const HISTORY_CLASS = "ytloop-history";
const BUTTON_CLASS = "ytloop-history-btn";

function historyButton(id: string, icon: string, act: () => void): HTMLButtonElement {
  const button = el("button", BUTTON_CLASS);
  button.id = id;
  button.innerHTML = icon;
  button.addEventListener("click", act);
  return button;
}

function syncButton(root: ParentNode, id: string, label: string, enabled: boolean): void {
  const button = root.querySelector(`#${id}`);
  if (!(button instanceof HTMLButtonElement)) return;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.disabled = !enabled;
}

export function syncHistoryControls(root: ParentNode): void {
  syncButton(root, UNDO_ID, t.history.undo, canUndoFragments());
  syncButton(root, REDO_ID, t.history.redo, canRedoFragments());
}

export function buildHistoryControls(): HTMLElement {
  const box = el("div", HISTORY_CLASS);
  box.id = HISTORY_ID;
  box.append(
    historyButton(UNDO_ID, UNDO_SVG, undoFragments),
    historyButton(REDO_ID, REDO_SVG, redoFragments),
  );
  return box;
}
