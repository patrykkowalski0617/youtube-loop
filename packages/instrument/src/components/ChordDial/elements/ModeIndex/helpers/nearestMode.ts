import { type DiatonicMode, getModeRootOffset, shortestAngleTo } from "#utils";

import { DEGREES_PER_POSITION } from "#components/ChordDial/constants";

/** @internal */
export const modeAngle = (mode: DiatonicMode) =>
  getModeRootOffset(mode) * DEGREES_PER_POSITION;

const distanceBetween = (from: number, to: number) =>
  Math.abs(shortestAngleTo(from, to) - from);

export const nearestMode = (
  angle: number,
  modes: DiatonicMode[],
): DiatonicMode =>
  modes.reduce((closest, mode) =>
    distanceBetween(angle, modeAngle(mode)) <
    distanceBetween(angle, modeAngle(closest))
      ? mode
      : closest,
  );
