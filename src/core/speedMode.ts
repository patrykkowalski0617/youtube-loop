import { type VideoSettings } from "./types";

export const SPEED_MODES = ["off", "fixed", "ramp"] as const;

export type SpeedMode = (typeof SPEED_MODES)[number];

const PASS_KEYS = [
  "enabled",
  "start",
  "end",
  "constEnabled",
  "constSpeed",
  "speedEnabled",
  "speedStart",
  "speedTarget",
  "speedStep",
  "loopReps",
] as const satisfies readonly (keyof VideoSettings)[];

export const playsTheSame = (a: VideoSettings, b: VideoSettings): boolean =>
  PASS_KEYS.every((key) => a[key] === b[key]);

export function speedModeOf(
  settings: Pick<VideoSettings, "constEnabled" | "speedEnabled">,
): SpeedMode {
  if (settings.constEnabled) return "fixed";
  if (settings.speedEnabled) return "ramp";
  return "off";
}

export function speedModeFlags(
  mode: SpeedMode,
): Pick<VideoSettings, "constEnabled" | "speedEnabled"> {
  return { constEnabled: mode === "fixed", speedEnabled: mode === "ramp" };
}
