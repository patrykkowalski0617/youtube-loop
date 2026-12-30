import { REDO_SVG, UNDO_SVG } from "@/components/ui";
import { canRedo, canUndo } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { redoMarks, undoMarks } from "@/player";
import { HISTORY_ID, REDO_ID, UNDO_ID } from "../../helpers";

const UNDO_ICON = { __html: UNDO_SVG };
const REDO_ICON = { __html: REDO_SVG };

export function HistoryControls() {
  const t = useTranslation();
  const undoable = usePlayerStore((s) => canUndo(s.markHistory));
  const redoable = usePlayerStore((s) => canRedo(s.markHistory));
  return (
    <div id={HISTORY_ID} className="ytloop-history">
      <button
        id={UNDO_ID}
        className="ytloop-task"
        title={t.history.undo}
        aria-label={t.history.undo}
        disabled={!undoable}
        onClick={undoMarks}
        dangerouslySetInnerHTML={UNDO_ICON}
      />
      <button
        id={REDO_ID}
        className="ytloop-task"
        title={t.history.redo}
        aria-label={t.history.redo}
        disabled={!redoable}
        onClick={redoMarks}
        dangerouslySetInnerHTML={REDO_ICON}
      />
    </div>
  );
}
