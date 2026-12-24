import { fragmentNotes, SAVED_NOTES_LIMIT, type SavedEntry } from "@/core";
import { useTranslation } from "@/hooks";
import { loadEntryFragment } from "@/player";

interface SavedNotesProps {
  entry: SavedEntry;
  onApplied: (applied: boolean) => void;
}

export function SavedNotes({ entry, onApplied }: SavedNotesProps) {
  const t = useTranslation();
  const { notes, hidden } = fragmentNotes(entry.fragments, SAVED_NOTES_LIMIT);
  if (!notes.length) return null;
  return (
    <div className="ytloop-saved-notes">
      {notes.map((note) => (
        <button
          key={note.id}
          className="ytloop-saved-note"
          title={t.drawer.loopNote}
          onClick={(e) => {
            e.stopPropagation();
            void loadEntryFragment(entry, note).then(onApplied);
          }}
        >
          {note.comment}
        </button>
      ))}
      {hidden ? <span className="ytloop-saved-note-more">{t.drawer.moreNotes(hidden)}</span> : null}
    </div>
  );
}
