import { getGuitarShapeName } from "#utils";
import type { FretboardShapeState } from "#components/GuitarFretboard/types";

export interface CurrentShapeName {
  rootNote: string;
  shapeName: string;
}

export const currentShapeName = ({
  unifiedMusicKeysDataKey,
  guitarShapeDataKey,
  semitoneOffsetFromMajorRoot,
}: FretboardShapeState): CurrentShapeName | null => {
  if (
    !unifiedMusicKeysDataKey ||
    !guitarShapeDataKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return null;

  const { guitarShapeNoteName, guitarShapeLabel } = getGuitarShapeName({
    guitarShapeDataKey,
    unifiedMusicKeysDataKey,
    semitoneOffsetFromMajorRoot,
  });

  return {
    rootNote: guitarShapeNoteName,
    shapeName: `${guitarShapeLabel ?? ""}`.trim(),
  };
};
