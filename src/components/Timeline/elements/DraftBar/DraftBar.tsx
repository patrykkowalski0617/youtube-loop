import { swallow } from "@/components/ui";
import { type LanePlacement } from "@/core";
import { useTranslation } from "@/hooks";
import { BarShell } from "../BarShell";

interface DraftBarProps {
  placement: LanePlacement;
  duration: number;
}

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
