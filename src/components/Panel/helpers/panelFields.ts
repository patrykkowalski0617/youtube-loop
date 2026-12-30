import {
  formatTimePrecise,
  FULL_SPEED,
  type GlobalSettings,
  speedModeOf,
  type VideoSettings,
} from "@/core";

export interface PanelFieldValues {
  start: string;
  end: string;
  tail: string;
  constSpeed: string;
  speedStart: string;
  speedTarget: string;
  speedStep: string;
}

const timeField = (value: number | null): string => (value != null ? formatTimePrecise(value) : "");

export const panelFieldValues = (
  settings: VideoSettings,
  global: GlobalSettings,
): PanelFieldValues => ({
  start: timeField(settings.start),
  end: timeField(settings.end),
  tail: String(global.tail),
  constSpeed: String(speedModeOf(settings) === "off" ? FULL_SPEED : settings.constSpeed),
  speedStart: String(settings.speedStart),
  speedTarget: String(settings.speedTarget),
  speedStep: String(settings.speedStep),
});
