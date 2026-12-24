import { t } from "../i18n";
import { removeSaved } from "../player";
import {
  cancelRemoval,
  isPendingRemoval,
  scheduleRemoval,
  secondsLeft,
  UNDO_SECONDS,
  watchRemovals,
} from "../store";

import { el } from "./dom";

const DURATION_PROP = "--undo-duration";
const ELAPSED_PROP = "--undo-elapsed";
const seconds = (value: number): string => `${value}s`;

const labels = new Map<string, HTMLElement>();

watchRemovals(() => {
  for (const [videoId, label] of labels) {
    if (isPendingRemoval(videoId)) label.textContent = t.drawer.removeIn(secondsLeft(videoId));
    else labels.delete(videoId);
  }
});

export function startRemoval(videoId: string): void {
  scheduleRemoval(videoId, (expired) => {
    void removeSaved(expired);
  });
}

export function undoRow(videoId: string, onUndo: () => void): HTMLElement {
  const left = secondsLeft(videoId);
  const row = el("div", "ytloop-saved-undo");
  row.style.setProperty(DURATION_PROP, seconds(UNDO_SECONDS));
  row.style.setProperty(ELAPSED_PROP, seconds(left - UNDO_SECONDS));
  const bar = el("span", "ytloop-saved-undo-bar");
  const label = el("span", "ytloop-saved-undo-left", t.drawer.removeIn(left));
  const button = el("button", "ytloop-saved-undo-btn", t.drawer.undo);
  button.title = t.drawer.undoTitle;
  button.addEventListener("click", () => {
    cancelRemoval(videoId);
    onUndo();
  });
  labels.set(videoId, label);
  row.append(bar, label, button);
  return row;
}
