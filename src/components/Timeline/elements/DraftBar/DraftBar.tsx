import { type MouseEvent } from "react";

import { type LanePlacement } from "@/core";
import { useTranslation } from "@/hooks";
import { BarShell } from "../BarShell";

interface DraftBarProps {
  placement: LanePlacement;
  duration: number;
}

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function DraftBar({ placement, duration }: DraftBarProps) {
  const t = useTranslation();
  return (
    <BarShell
      placement={placement}
      duration={duration}
      className="ytloop-timeline-bar is-draft"
      role="note"
      tabIndex={-1}
      onClick={swallow}
      onContextMenu={swallow}
      onDoubleClick={swallow}
    >
      <span className="ytloop-timeline-label">{t.fragments.draft}</span>
    </BarShell>
  );
}
