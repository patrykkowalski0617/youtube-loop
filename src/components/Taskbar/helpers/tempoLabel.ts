import { speedModeOf, type VideoSettings } from "@/core";
import { tempoText } from "@/i18n";

const FULL_SPEED = 1;
const TIMES = "×";
const TOWARDS = "→";

export function tempoLabel(settings: VideoSettings, playing: boolean, current: number): string {
  const mode = speedModeOf(settings);
  if (mode === "fixed") return `${tempoText(settings.constSpeed)}${TIMES}`;
  if (mode !== "ramp") return `${tempoText(FULL_SPEED)}${TIMES}`;
  if (playing) return `${tempoText(current)}${TIMES}`;
  return `${tempoText(settings.speedStart)}${TOWARDS}${tempoText(settings.speedTarget)}`;
}
