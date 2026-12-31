import { useMemo } from "react";

import { getAvailableShapePitchClasses } from "#utils";

import { computeBrickGrid } from "../helpers/computeBrickGrid";
import type { GeneratedShape } from "../helpers/generateShapeGrid";
import type { FretboardShapeState } from "../types";

export type { GeneratedShape } from "../helpers/generateShapeGrid";

export const useGeneratedShape = (
  {
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
    customShapePitchClasses = null,
  }: FretboardShapeState,
  buildActive: boolean,
): GeneratedShape[][] => {
  const availableShapePitchClasses = useMemo(() => {
    if (!buildActive || !baseChordDataKey || !unifiedMusicKeysDataKey)
      return undefined;
    return getAvailableShapePitchClasses(
      unifiedMusicKeysDataKey,
      baseChordDataKey,
    );
  }, [buildActive, unifiedMusicKeysDataKey, baseChordDataKey]);

  return useMemo(
    () =>
      computeBrickGrid(
        {
          unifiedMusicKeysDataKey,
          baseChordDataKey,
          guitarShapeDataKey,
          semitoneOffsetFromMajorRoot,
        },
        {
          customShapePitchClasses: buildActive ? customShapePitchClasses : null,
          availableShapePitchClasses,
        },
      ),
    [
      unifiedMusicKeysDataKey,
      baseChordDataKey,
      guitarShapeDataKey,
      semitoneOffsetFromMajorRoot,
      buildActive,
      customShapePitchClasses,
      availableShapePitchClasses,
    ],
  );
};
