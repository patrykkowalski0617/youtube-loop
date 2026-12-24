import { type CSSProperties, type MouseEvent } from "react";

import { joinClasses, MERGE_MIN_FRAGMENTS } from "@/core";
import { useTranslation } from "@/hooks";
import { mergeFragments } from "@/player";
import { clearSelection, useFragmentSelection } from "@/store";

const DOCK_CLASS = "ytloop-selection-dock";
const BUTTON_CLASS = "ytloop-dock-btn";
const MERGE_CLASS = `${BUTTON_CLASS} ytloop-dock-merge`;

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
  const ids = useFragmentSelection((s) => s.selected);
  if (!ids.length) return null;
  const merge = (e: MouseEvent): void => {
    swallow(e);
    clearSelection();
    mergeFragments(ids);
  };
  const clear = (e: MouseEvent): void => {
    swallow(e);
    clearSelection();
  };
  return (
    <div className={joinClasses(DOCK_CLASS, className)} style={style}>
      <button
        className={MERGE_CLASS}
        title={t.fragments.mergeTitle}
        disabled={ids.length < MERGE_MIN_FRAGMENTS}
        onClick={merge}
      >
        {t.fragments.merge(ids.length)}
      </button>
      <button className={BUTTON_CLASS} title={t.fragments.clearSelection} onClick={clear}>
        {t.fragments.clearSelection}
      </button>
    </div>
  );
}
