import { type CSSProperties, type MouseEvent } from "react";

import { joinClasses } from "@/core";
import { useLoopedGroup, useTranslation } from "@/hooks";
import { addMergedAsNew, loopRange, mergeFragments, playerState } from "@/player";
import { clearSelection } from "@/store";

const DOCK_CLASS = "ytloop-selection-dock";
const BUTTON_CLASS = "ytloop-dock-btn";
const MERGE_CLASS = `${BUTTON_CLASS} ytloop-dock-merge`;
const NEW_CLASS = `${BUTTON_CLASS} ytloop-dock-new`;

interface SelectionDockProps {
  className: string;
  style?: CSSProperties | undefined;
}

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function SelectionDock({ className, style }: SelectionDockProps) {
  const t = useTranslation();
  const { anchorId, ids } = useLoopedGroup();
  if (!ids.length) return null;
  const merge = (e: MouseEvent): void => {
    swallow(e);
    clearSelection();
    mergeFragments(ids);
  };
  const addNew = (e: MouseEvent): void => {
    swallow(e);
    clearSelection();
    addMergedAsNew(ids);
  };
  const clear = (e: MouseEvent): void => {
    swallow(e);
    clearSelection();
    const anchor = playerState().settings.fragments.find((f) => f.id === anchorId);
    if (anchor) loopRange(anchor.start, anchor.end);
  };
  return (
    <div className={joinClasses(DOCK_CLASS, className)} style={style}>
      <button className={MERGE_CLASS} title={t.fragments.mergeTitle} onClick={merge}>
        {t.fragments.merge(ids.length)}
      </button>
      <button className={NEW_CLASS} title={t.fragments.newTitle} onClick={addNew}>
        {t.fragments.new(ids.length)}
      </button>
      <button className={BUTTON_CLASS} title={t.fragments.clearSelectionTitle} onClick={clear}>
        {t.fragments.clear}
      </button>
    </div>
  );
}
