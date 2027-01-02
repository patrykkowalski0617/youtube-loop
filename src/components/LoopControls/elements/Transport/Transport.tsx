import { PAUSE_SVG, PLAY_FROM_START_SVG, PLAY_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension, playFromStart, togglePlayback } from "@/player";
import { loopControlIds } from "../../helpers";
import { LoopKey } from "../LoopKey";

const BUTTON_CLASS = "ytloop-task ytloop-transport-btn";
const PLAY_ICON = { __html: PLAY_SVG };
const PAUSE_ICON = { __html: PAUSE_SVG };
const FROM_START_ICON = { __html: PLAY_FROM_START_SVG };

const activated = (action: () => void) => (): void => {
  activateExtension();
  action();
};

const play = activated(togglePlayback);
const restart = activated(playFromStart);

export function Transport() {
  const t = useTranslation();
  const playing = usePlayerStore((s) => s.playing);
  const playLabel = playing ? t.panel.pause : t.panel.play;
  return (
    <div className="ytloop-task-group ytloop-transport">
      <button
        id={loopControlIds.play}
        className={BUTTON_CLASS}
        title={playLabel}
        aria-label={playLabel}
        data-playing={String(playing)}
        onClick={play}
        dangerouslySetInnerHTML={playing ? PAUSE_ICON : PLAY_ICON}
      />
      <button
        id={loopControlIds.fromStart}
        className={BUTTON_CLASS}
        title={t.panel.playFromBeginning}
        aria-label={t.panel.playFromBeginning}
        onClick={restart}
        dangerouslySetInnerHTML={FROM_START_ICON}
      />
      <LoopKey />
    </div>
  );
}
