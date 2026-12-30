import { Segmented } from "@/components/Segmented";
import { ADD_POINT_SVG, REMOVE_POINT_SVG } from "@/components/ui";
import { usePlayerStore, usePointInForce, useTranslation } from "@/hooks";
import { activateExtension, addPointAtCurrentTime, removePoint, setShowIntervals } from "@/player";

const ADD_ICON = { __html: ADD_POINT_SVG };
const REMOVE_ICON = { __html: REMOVE_POINT_SVG };

const NOTES = "notes";
const INTERVALS = "intervals";

const add = (): void => {
  activateExtension();
  addPointAtCurrentTime();
};

export function PointControls() {
  const t = useTranslation();
  const ready = usePlayerStore((s) => s.duration !== null);
  const { point } = usePointInForce();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const choices = [
    { value: NOTES, label: t.fretboard.noteNamesKey, title: t.fretboard.noteNames },
    { value: INTERVALS, label: t.fretboard.intervalsKey, title: t.fretboard.intervals },
  ];
  return (
    <div className="ytloop-task-group">
      <button
        id="ytloop-point-add"
        className="ytloop-task"
        title={t.fretboard.addPointTitle}
        aria-label={t.fretboard.addPointTitle}
        disabled={!ready}
        onClick={add}
        dangerouslySetInnerHTML={ADD_ICON}
      />
      <button
        id="ytloop-point-remove"
        className="ytloop-task"
        title={t.fretboard.removePoint}
        aria-label={t.fretboard.removePoint}
        disabled={!point}
        onClick={() => {
          if (point) removePoint(point.id);
        }}
        dangerouslySetInnerHTML={REMOVE_ICON}
      />
      <Segmented
        className="ytloop-note-labels"
        choices={choices}
        current={showIntervals ? INTERVALS : NOTES}
        onPick={(value) => {
          setShowIntervals(value === INTERVALS);
        }}
      />
    </div>
  );
}
