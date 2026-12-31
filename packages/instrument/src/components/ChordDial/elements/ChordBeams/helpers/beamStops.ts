import type { BeamStop, BeamTint } from "../constants";

import { hotCore, warmCore } from "./beamColours";

const tintOf = (stopTint: BeamTint, tint: string) => {
  if (stopTint === "hot") return hotCore(tint);
  if (stopTint === "warm") return warmCore(tint);
  return tint;
};

export const stopColour = (stop: BeamStop, tint: string) =>
  tintOf(stop.tint, tint);
