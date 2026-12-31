import { useMemo } from "react";

import { chipAngleOf } from "#components/ChordDial/helpers";
import {
  useChipTints,
  useChordDial,
  useDialChips,
} from "#components/ChordDial/hooks";

import { beamVariation, lampDelays, slotAngle } from "../helpers";

export const useChordLamps = () => {
  const chips = useDialChips();
  const chipAngles = useChordDial((s) => s.chipAngles);
  const tints = useChipTints();

  const lampCount = chips.length;

  const delays = useMemo(() => lampDelays(lampCount, Math.random), [lampCount]);

  const lit = useMemo(
    () =>
      chips.map(({ id }, index) => ({
        slot: id,
        delay: delays[index],
        tint: tints[index],
        variation: beamVariation(id),
      })),
    [chips, delays, tints],
  );

  return lit.map((lamp, index) => ({
    ...lamp,
    angle: slotAngle(chipAngleOf(chipAngles, lamp.slot, chips[index].slot)),
  }));
};

export type ChordLamp = ReturnType<typeof useChordLamps>[number];
