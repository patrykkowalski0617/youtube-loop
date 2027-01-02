import { LOOP_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension, toggleEnabled } from "@/player";
import { loopControlIds } from "../../helpers";
import { useRepsDrag } from "../../hooks";

const LOOP_BUTTON_CLASS = "ytloop-task ytloop-transport-btn ytloop-loop-toggle";
const LOOP_ICON = { __html: LOOP_SVG };

export function LoopKey() {
  const t = useTranslation();
  const enabled = usePlayerStore((s) => s.settings.enabled);
  const { shown, consumeDrag, handlers } = useRepsDrag();
  const count = String(shown);
  return (
    <button
      id={loopControlIds.enable}
      className={LOOP_BUTTON_CLASS}
      title={`${t.panel.enable}. ${t.panel.loopCount(count)}`}
      aria-label={t.panel.enable}
      aria-description={t.panel.loopCount(count)}
      aria-pressed={enabled}
      {...handlers}
      onClick={() => {
        if (consumeDrag()) return;
        activateExtension();
        toggleEnabled();
      }}
    >
      <span className="ytloop-loop-icon" aria-hidden="true" dangerouslySetInnerHTML={LOOP_ICON} />
      <span className="ytloop-loop-count" aria-hidden="true">
        {count}
      </span>
    </button>
  );
}
