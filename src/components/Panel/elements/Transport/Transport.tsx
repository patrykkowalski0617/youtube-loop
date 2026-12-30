import { LOOP_SVG, PAUSE_SVG, PLAY_FROM_START_SVG, PLAY_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension, playFromStart, toggleEnabled, togglePlayback } from "@/player";
import { panelIds } from "../../helpers";

const BUTTON_CLASS = "ytloop-task ytloop-transport-btn";
const LOOP_BUTTON_CLASS = `${BUTTON_CLASS} ytloop-loop-toggle`;
const PLAY_ICON = { __html: PLAY_SVG };
const PAUSE_ICON = { __html: PAUSE_SVG };
const FROM_START_ICON = { __html: PLAY_FROM_START_SVG };
const LOOP_ICON = { __html: LOOP_SVG };

const activated = (action: () => void) => (): void => {
  activateExtension();
  action();
};

const play = activated(togglePlayback);
const restart = activated(playFromStart);
const loop = activated(toggleEnabled);

export function Transport() {
  const t = useTranslation();
  const playing = usePlayerStore((s) => s.playing);
  const enabled = usePlayerStore((s) => s.settings.enabled);
  const playLabel = playing ? t.panel.pause : t.panel.play;
  return (
    <div className="ytloop-task-group ytloop-transport">
      <button
        id={panelIds.play}
        className={BUTTON_CLASS}
        title={playLabel}
        aria-label={playLabel}
        data-playing={String(playing)}
        onClick={play}
        dangerouslySetInnerHTML={playing ? PAUSE_ICON : PLAY_ICON}
      />
      <button
        id={panelIds.fromStart}
        className={BUTTON_CLASS}
        title={t.panel.playFromBeginning}
        aria-label={t.panel.playFromBeginning}
        onClick={restart}
        dangerouslySetInnerHTML={FROM_START_ICON}
      />
      <button
        id={panelIds.enable}
        className={LOOP_BUTTON_CLASS}
        title={t.panel.enable}
        aria-label={t.panel.enable}
        aria-pressed={enabled}
        onClick={loop}
        dangerouslySetInnerHTML={LOOP_ICON}
      />
    </div>
  );
}
