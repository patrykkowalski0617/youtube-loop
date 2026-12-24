import { type CSSProperties } from "react";

import {
  marksClass,
  NoteEditor,
  useFragmentGestures,
  useFragmentMarks,
} from "@/components/NoteEditor";
import { type LanePlacement, PERCENT } from "@/core";

const BAR_CLASS = "ytloop-timeline-bar";
const BAR_EDITING_CLASS = `${BAR_CLASS} is-editing`;
const LANE_PROPERTY = "--ytloop-lane";

interface TimelineBarProps {
  placement: LanePlacement;
  duration: number;
}

const share = (seconds: number, duration: number): string => `${(seconds / duration) * PERCENT}%`;

export function TimelineBar({ placement, duration }: TimelineBarProps) {
  const { fragment, lane } = placement;
  const [marks, hover] = useFragmentMarks(fragment, "timeline");
  const gestures = useFragmentGestures(fragment, "timeline", marks.selected);
  const style = {
    left: share(fragment.start, duration),
    width: share(fragment.end - fragment.start, duration),
    [LANE_PROPERTY]: String(lane),
  } as CSSProperties;
  return (
    <div
      className={marksClass(marks.editingHere ? BAR_EDITING_CLASS : BAR_CLASS, marks)}
      data-id={fragment.id}
      role="button"
      tabIndex={0}
      style={style}
      {...hover}
      {...gestures}
    >
      {marks.editingHere ? (
        <NoteEditor />
      ) : (
        <span className="ytloop-timeline-label">{marks.draft ?? fragment.comment}</span>
      )}
    </div>
  );
}
