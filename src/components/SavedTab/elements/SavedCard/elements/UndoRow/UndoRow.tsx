import { type CSSProperties, useState } from "react";

import { useTranslation } from "@/hooks";
import { cancelRemoval, UNDO_SECONDS } from "@/store";

const seconds = (value: number): string => `${String(value)}s`;

interface UndoRowProps {
  videoId: string;
  left: number;
}

export function UndoRow({ videoId, left }: UndoRowProps) {
  const t = useTranslation();
  const [startLeft] = useState(left);
  const timing = {
    "--undo-duration": seconds(UNDO_SECONDS),
    "--undo-elapsed": seconds(startLeft - UNDO_SECONDS),
  } as CSSProperties;
  return (
    <div className="ytloop-saved-undo" style={timing}>
      <span className="ytloop-saved-undo-bar" />
      <span className="ytloop-saved-undo-left">{t.drawer.removeIn(left)}</span>
      <button
        className="ytloop-saved-undo-btn"
        title={t.drawer.undoTitle}
        onClick={() => {
          cancelRemoval(videoId);
        }}
      >
        {t.drawer.undo}
      </button>
    </div>
  );
}
