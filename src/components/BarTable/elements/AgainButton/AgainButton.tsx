import { AGAIN_SVG, TICK_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";

import { useAnswer } from "./hooks";

const AGAIN_ICON = { __html: AGAIN_SVG };
const TICK_ICON = { __html: TICK_SVG };
const OUTDATED_MARK = "!";

interface AgainButtonProps {
  outdated: boolean;
  asking: boolean;
  onPress: () => void;
}

export function AgainButton({ outdated, asking, onPress }: AgainButtonProps) {
  const t = useTranslation();
  const ready = usePlayerStore((s) => s.duration !== null);
  const [phase, answer] = useAnswer();
  const done = phase === "done";
  const checked = done ? t.bars.foundAgain : t.bars.findAgain;
  const label = outdated ? t.bars.outdated : checked;
  return (
    <button
      type="button"
      className="ytloop-icon-btn ytloop-bars-again"
      data-phase={phase}
      title={label}
      aria-label={label}
      aria-expanded={outdated ? asking : undefined}
      disabled={!ready}
      onClick={() => {
        if (!outdated) answer();
        onPress();
      }}
    >
      <span dangerouslySetInnerHTML={done ? TICK_ICON : AGAIN_ICON} />
      {outdated ? (
        <span className="ytloop-bars-again-mark" aria-hidden="true">
          {OUTDATED_MARK}
        </span>
      ) : null}
    </button>
  );
}
