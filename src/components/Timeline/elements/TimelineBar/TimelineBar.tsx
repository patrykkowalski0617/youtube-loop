import {
  marksClass,
  NoteEditor,
  useFragmentGestures,
  useFragmentMarks,
} from "@/components/NoteEditor";
import { type LanePlacement } from "@/core";
import { useTranslation } from "@/hooks";
import { removeFragment } from "@/player";
import { BarRemove } from "../BarRemove";
import { BarShell } from "../BarShell";

const BAR_CLASS = "ytloop-timeline-bar";
const BAR_EDITING_CLASS = `${BAR_CLASS} is-editing`;

interface TimelineBarProps {
  placement: LanePlacement;
  duration: number;
}

export function TimelineBar({ placement, duration }: TimelineBarProps) {
  const t = useTranslation();
  const { fragment } = placement;
  const [marks, hover] = useFragmentMarks(fragment, "timeline");
  const gestures = useFragmentGestures(fragment, "timeline");
  return (
    <BarShell
      placement={placement}
      duration={duration}
      className={marksClass(marks.editingHere ? BAR_EDITING_CLASS : BAR_CLASS, marks)}
      {...hover}
      {...gestures}
    >
      {marks.editingHere ? (
        <NoteEditor />
      ) : (
        <>
          <span className="ytloop-timeline-label">{marks.draft ?? fragment.comment}</span>
          <BarRemove
            label={t.fragments.remove}
            onRemove={() => {
              removeFragment(fragment.id);
            }}
          />
        </>
      )}
    </BarShell>
  );
}
