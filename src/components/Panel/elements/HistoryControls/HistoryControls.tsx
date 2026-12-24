import { REDO_SVG, UNDO_SVG } from "@/components/ui";
import { canRedo, canUndo } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { redoFragments, undoFragments } from "@/player";
import { HISTORY_ID, panelIds, REDO_ID, UNDO_ID } from "../../helpers";

const BUTTON_CLASS = "ytloop-history-btn";
const UNDO_ICON = { __html: UNDO_SVG };
const REDO_ICON = { __html: REDO_SVG };

export function HistoryControls() {
  const t = useTranslation();
  const undoable = usePlayerStore((s) => canUndo(s.fragmentHistory));
  const redoable = usePlayerStore((s) => canRedo(s.fragmentHistory));
  return (
    <div id={panelIds.history} className="ytloop-head-history">
      <div id={HISTORY_ID} className="ytloop-history">
        <button
          id={UNDO_ID}
          className={BUTTON_CLASS}
          title={t.history.undo}
          aria-label={t.history.undo}
          disabled={!undoable}
          onClick={undoFragments}
          dangerouslySetInnerHTML={UNDO_ICON}
        />
        <button
          id={REDO_ID}
          className={BUTTON_CLASS}
          title={t.history.redo}
          aria-label={t.history.redo}
          disabled={!redoable}
          onClick={redoFragments}
          dangerouslySetInnerHTML={REDO_ICON}
        />
      </div>
    </div>
  );
}
