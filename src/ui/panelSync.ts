import { speedModeOf } from "../core";
import { t } from "../i18n";
import { isAtSpeedTarget, isVideoPlaying, playerState } from "../player";

import { updateBurst } from "./burst";
import { byId, inputById, setIfNotFocused } from "./dom";
import { PAUSE_SVG, PLAY_SVG } from "./icons";
import { type PanelFieldValues, panelFieldValues } from "./panelFields";
import { ids, modeRadioId } from "./panelTemplate";

const MAXED_CLASS = "is-maxed";
const PRESSED_ATTRIBUTE = "aria-pressed";

const fieldIds = (): Record<keyof PanelFieldValues, string> => ({
  start: ids.start,
  end: ids.end,
  tail: ids.tail,
  constSpeed: ids.constSpeed,
  speedStart: ids.speedStart,
  speedTarget: ids.speedTarget,
  speedStep: ids.speedStep,
});

export function syncInputs(panel: HTMLElement): void {
  const { settings, global } = playerState();
  byId(panel, ids.enable).setAttribute(PRESSED_ATTRIBUTE, String(settings.enabled));
  const mode = speedModeOf(settings);
  inputById(panel, modeRadioId(mode)).checked = true;
  byId(panel, ids.constFields).hidden = mode !== "fixed";
  byId(panel, ids.speedFields).hidden = mode !== "ramp";
  const values = panelFieldValues(settings, global);
  for (const [field, id] of Object.entries(fieldIds()))
    setIfNotFocused(inputById(panel, id), values[field as keyof PanelFieldValues]);
}

export function syncPlayButton(panel: HTMLElement): void {
  const button = byId(panel, ids.play);
  const playing = isVideoPlaying();
  if (button.dataset.playing === String(playing)) return;
  button.dataset.playing = String(playing);
  const label = playing ? t.panel.pause : t.panel.play;
  button.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
  button.title = label;
  button.setAttribute("aria-label", label);
}

export function syncStatus(panel: HTMLElement): void {
  const atTarget = isAtSpeedTarget();
  panel.classList.toggle(MAXED_CLASS, atTarget);
  updateBurst(panel, atTarget);
}
