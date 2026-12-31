import { LOOP_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension, toggleEnabled } from "@/player";
import { panelIds } from "../../helpers";
import { useRepsDrag } from "../../hooks";

const LOOP_BUTTON_CLASS = "ytloop-task ytloop-transport-btn ytloop-loop-toggle";
const ENDLESS_MARK = "∞";
const LOOP_ICON = { __html: LOOP_SVG };

export function LoopKey() {
  const t = useTranslation();
  const enabled = usePlayerStore((s) => s.settings.enabled);
  const { repsLeft, consumeDrag, handlers } = useRepsDrag();
  const count = repsLeft === null ? ENDLESS_MARK : String(repsLeft);
  return (
    <button
      id={panelIds.enable}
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
      <span aria-hidden="true" dangerouslySetInnerHTML={LOOP_ICON} />
      <span className="ytloop-loop-count" aria-hidden="true">
        {count}
      </span>
    </button>
  );
}
