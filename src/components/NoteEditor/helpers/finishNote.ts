import { setFragmentComment } from "@/player";
import { editingNote, type NoteSurface, stopEditing } from "@/store";

export function finishNote(save: boolean, surface?: NoteSurface): void {
  const note = editingNote();
  if (!note || (surface && note.surface !== surface)) return;
  if (save) setFragmentComment(note.id, note.draft);
  stopEditing();
}
