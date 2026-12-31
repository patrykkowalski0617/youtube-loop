import { usePlayerStore, useTranslation } from "@/hooks";
import { setShowIntervals } from "@/player";

export function NoteLabels() {
  const t = useTranslation();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const choices = [
    { intervals: false, label: t.fretboard.noteNamesKey, title: t.fretboard.noteNames },
    { intervals: true, label: t.fretboard.intervalsKey, title: t.fretboard.intervals },
  ];
  return (
    <div className="ytloop-note-labels">
      {choices.map((choice) => (
        <button
          key={choice.label}
          className="ytloop-task"
          title={choice.title}
          aria-pressed={choice.intervals === showIntervals}
          onClick={() => {
            setShowIntervals(choice.intervals);
          }}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
