import { useCallback } from "react";

import type { DiatonicMode } from "#utils";

import { computeNumeralFarLabels, computeNumeralOuterLabels } from "../helpers";
import { useChordDialApi } from "./useChordDial";

export function useRingsLabels() {
  const dial = useChordDialApi();
  return useCallback(
    (mode: DiatonicMode) => {
      dial.getState().setOuterLabels(computeNumeralOuterLabels(mode));
      dial.getState().setFarLabels(computeNumeralFarLabels(mode));
    },
    [dial],
  );
}
