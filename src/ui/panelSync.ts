import { formatTimePrecise, speedModeOf } from "../core";
import { t } from "../i18n";
import { isAtSpeedTarget, isVideoPlaying, playerState } from "../player";

import { updateBurst } from "./burst";
import { byId, inputById, setIfNotFocused } from "./dom";
import { PAUSE_SVG, PLAY_SVG } from "./icons";
import { ids, modeRadioId } from "./panelTemplate";

const MAXED_CLASS = "is-maxed";
const PRESSED_ATTRIBUTE = "aria-pressed";

export function syncInputs(panel: HTMLElement): void {
  const { settings, global } = playerState();
  byId(panel, ids.enable).setAttribute(PRESSED_ATTRIBUTE, String(settings.enabled));
  setIfNotFocused(
    inputById(panel, ids.start),
    settings.start != null ? formatTimePrecise(settings.start) : "",
  );
  setIfNotFocused(
    inputById(panel, ids.end),
    settings.end != null ? formatTimePrecise(settings.end) : "",
  );
  setIfNotFocused(inputById(panel, ids.tail), String(global.tail));

  const mode = speedModeOf(settings);
  inputById(panel, modeRadioId(mode)).checked = true;
  byId(panel, ids.constFields).hidden = mode !== "fixed";
  byId(panel, ids.speedFields).hidden = mode !== "ramp";
  setIfNotFocused(inputById(panel, ids.constSpeed), String(settings.constSpeed));
  setIfNotFocused(inputById(panel, ids.speedStart), String(settings.speedStart));
  setIfNotFocused(inputById(panel, ids.speedTarget), String(settings.speedTarget));
  setIfNotFocused(inputById(panel, ids.speedStep), String(settings.speedStep));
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
