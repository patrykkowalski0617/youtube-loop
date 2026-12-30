import { findShortcut, type KeyPress, type ShortcutAction } from "../core";
import {
  addPointAtCurrentTime,
  playerState,
  redoFragments,
  runtime,
  saveCurrent,
  setEndFromVideo,
  setStartFromVideo,
  toggleEnabled,
  toggleLoopPlayback,
  undoFragments,
} from "../player";
import { isEditingNote } from "../store";
import { isWatchPage } from "../youtube";

import { isEditableTarget } from "./editableTarget";

const SHORTCUT_HANDLERS: Record<ShortcutAction, () => void> = {
  playFromStart: toggleLoopPlayback,
  toggleLoop: toggleEnabled,
  addFragment: saveCurrent,
  setStart: setStartFromVideo,
  setEnd: setEndFromVideo,
  addPoint: addPointAtCurrentTime,
  undo: undoFragments,
  redo: redoFragments,
};

const heldCodes = new Set<string>();

const pressOf = (e: KeyboardEvent): KeyPress => ({
  code: e.code,
  ctrl: e.ctrlKey || e.metaKey,
  shift: e.shiftKey,
  alt: e.altKey,
});

const typingIn = (e: KeyboardEvent): boolean =>
  isEditingNote() || isEditableTarget(e.composedPath()[0] ?? e.target);

function swallow(e: KeyboardEvent): void {
  e.preventDefault();
  e.stopImmediatePropagation();
}

function onKeydown(e: KeyboardEvent): void {
  if (!isWatchPage() || !playerState().docked || !runtime.video || typingIn(e)) return;
  const action = findShortcut(pressOf(e));
  if (!action) return;
  swallow(e);
  heldCodes.add(e.code);
  if (!e.repeat) SHORTCUT_HANDLERS[action]();
}

function onKeyup(e: KeyboardEvent): void {
  if (!heldCodes.delete(e.code)) return;
  swallow(e);
}

export function listenForShortcuts(): void {
  window.addEventListener("keydown", onKeydown, true);
  window.addEventListener("keyup", onKeyup, true);
}
