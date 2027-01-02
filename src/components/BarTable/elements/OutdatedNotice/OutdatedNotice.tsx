import { hearingMinutes } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";

interface OutdatedNoticeProps {
  onFind: () => void;
  onClose: () => void;
}

export function OutdatedNotice({ onFind, onClose }: OutdatedNoticeProps) {
  const t = useTranslation();
  const minutes = usePlayerStore((s) => hearingMinutes(s.duration ?? 0, s.global.hearingPace));
  return (
    <div className="ytloop-bars-notice" role="group" aria-label={t.bars.outdated}>
      <strong>{t.bars.outdated}</strong>
      <p>{t.bars.outdatedHint(minutes)}</p>
      <div className="ytloop-bars-notice-keys">
        <button type="button" className="ytloop-icon-btn" onClick={onClose}>
          {t.bars.notNow}
        </button>
        <button type="button" className="ytloop-icon-btn" onClick={onFind}>
          {t.bars.findAgain}
        </button>
      </div>
    </div>
  );
}
