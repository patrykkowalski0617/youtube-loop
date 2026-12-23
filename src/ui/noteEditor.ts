import { type Fragment } from "../core";
import { t } from "../i18n";
import { setFragmentComment } from "../player";

import { el } from "./dom";
import { setDraft, startEditing, stopEditing } from "./fragmentState";
import { shieldKeys } from "./keyShield";

const EDITING_CLASS = "is-editing";
const ENTER_KEY = "Enter";
const ESCAPE_KEY = "Escape";

const openEditors = new Set<() => void>();

export const isEditingNote = (): boolean => openEditors.size > 0;

export function closeNoteEditors(): void {
  for (const commitOpen of [...openEditors]) commitOpen();
}

export interface NoteEditorOptions {
  host: HTMLElement;
  fragment: Fragment;
  close: () => void;
}

export function openNoteEditor({ host, fragment, close }: NoteEditorOptions): void {
  host.classList.add(EDITING_CLASS);
  host.innerHTML = "";
  const input = el("input", "ytloop-note-input");
  input.type = "text";
  input.value = fragment.comment;
  input.placeholder = t.fragments.notePlaceholder;

  let committed = false;
  const commitOpen = (): void => {
    commit(true);
  };
  const commit = (save: boolean): void => {
    if (committed) return;
    committed = true;
    openEditors.delete(commitOpen);
    unshield();
    if (save) setFragmentComment(fragment.id, input.value);
    stopEditing();
    close();
  };

  openEditors.add(commitOpen);
  const unshield = shieldKeys(input, (e) => {
    if (e.key === ENTER_KEY) commit(true);
    if (e.key === ESCAPE_KEY) commit(false);
  });
  input.addEventListener("blur", () => {
    commit(true);
  });
  input.addEventListener("click", (e) => {
    e.stopPropagation();
  });
  input.addEventListener("input", () => {
    setDraft(input.value);
  });

  host.appendChild(input);
  const clear = el("button", "ytloop-note-clear", t.common.close);
  clear.title = t.fragments.clearNote;
  clear.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    input.value = "";
    setDraft("");
    input.focus();
  });
  host.appendChild(clear);
  input.focus();
  input.select();
  startEditing(fragment.id, input.value);
}

export const noteGestureTitle = (fragment: Fragment): string =>
  fragment.comment ? t.fragments.editNoteOnBar : t.fragments.addNoteOnBar;

export const isEditorOpenIn = (surface: ParentNode | null): boolean =>
  isEditingNote() && surface?.querySelector(`.${EDITING_CLASS}`) != null;
