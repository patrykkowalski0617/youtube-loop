import { AGAIN_SVG, TICK_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";

import { useAnswer } from "./hooks";

const AGAIN_ICON = { __html: AGAIN_SVG };
const TICK_ICON = { __html: TICK_SVG };

export function AgainButton({ onPress }: { onPress: () => void }) {
  const t = useTranslation();
  const ready = usePlayerStore((s) => s.duration !== null);
  const [phase, answer] = useAnswer();
  const label = phase === "done" ? t.bars.foundAgain : t.bars.findAgain;
  return (
    <button
      type="button"
      className="ytloop-icon-btn ytloop-bars-again"
      data-phase={phase}
      title={label}
      aria-label={label}
      disabled={!ready}
      onClick={() => {
        answer();
        onPress();
      }}
      dangerouslySetInnerHTML={phase === "done" ? TICK_ICON : AGAIN_ICON}
    />
  );
}
