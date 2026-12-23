import { formatTimePrecise, speedModeOf } from "../core";
import { isAtSpeedTarget, isVideoPlaying, store } from "../player";

import { updateBurst } from "./burst";
import { byId, inputById, setIfNotFocused } from "./dom";
import { ids, modeRadioId } from "./panelTemplate";

const MAXED_CLASS = "is-maxed";
const PLAYING_CLASS = "is-playing";
const PRESSED_ATTRIBUTE = "aria-pressed";

export function syncInputs(panel: HTMLElement): void {
  const { settings, global } = store;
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
  byId(panel, ids.play).classList.toggle(PLAYING_CLASS, isVideoPlaying());
}

export function syncStatus(panel: HTMLElement): void {
  const atTarget = isAtSpeedTarget();
  panel.classList.toggle(MAXED_CLASS, atTarget);
  updateBurst(panel, atTarget);
}
