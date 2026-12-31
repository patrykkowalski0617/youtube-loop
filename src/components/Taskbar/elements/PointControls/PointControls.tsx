import { ADD_POINT_SVG, TRASH_SVG } from "@/components/ui";
import { usePlayerStore, usePointInForce, useTranslation } from "@/hooks";
import { addPointAndPick, removePoint } from "@/player";

import { ChordDisplay } from "./elements/ChordDisplay";

const ADD_ICON = { __html: ADD_POINT_SVG };
const REMOVE_ICON = { __html: TRASH_SVG };

export function PointControls() {
  const t = useTranslation();
  const ready = usePlayerStore((s) => s.duration !== null);
  const { point } = usePointInForce();
  return (
    <div className="ytloop-task-group">
      <ChordDisplay />
      <button
        id="ytloop-point-add"
        className="ytloop-task ytloop-point-key"
        title={t.fretboard.addPointTitle}
        aria-label={t.fretboard.addPointTitle}
        disabled={!ready}
        onClick={addPointAndPick}
        dangerouslySetInnerHTML={ADD_ICON}
      />
      <button
        id="ytloop-point-remove"
        className="ytloop-task ytloop-point-key"
        title={t.fretboard.removePoint}
        aria-label={t.fretboard.removePoint}
        disabled={!point}
        onClick={() => {
          if (point) removePoint(point.id);
        }}
        dangerouslySetInnerHTML={REMOVE_ICON}
      />
    </div>
  );
}
