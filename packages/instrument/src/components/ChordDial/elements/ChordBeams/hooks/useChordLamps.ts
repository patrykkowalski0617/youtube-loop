import { useMemo } from "react";

import { DEGREES_PER_POSITION } from "#components/ChordDial/constants";
import { useChipTints, useChordDialView } from "#components/ChordDial/hooks";
import { itemAt } from "#utils";

import { beamVariation, lampDelays, slotAngle } from "../helpers";

export const useChordLamps = () => {
  const { chips } = useChordDialView();
  const tints = useChipTints();

  const lampCount = chips.length;

  const delays = useMemo(() => lampDelays(lampCount, Math.random), [lampCount]);

  return useMemo(
    () =>
      chips.map(({ slot }, index) => ({
        slot,
        delay: itemAt(delays, index),
        tint: itemAt(tints, index),
        variation: beamVariation(slot),
        angle: slotAngle(slot * DEGREES_PER_POSITION),
      })),
    [chips, delays, tints],
  );
};

export type ChordLamp = ReturnType<typeof useChordLamps>[number];
