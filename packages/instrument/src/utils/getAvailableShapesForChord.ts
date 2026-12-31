import {
  GUITAR_SHAPES,
  type BaseChordDataKey,
  type GuitarShapeDataKey,
} from "#data";

export interface AvailableShapeOption {
  guitarShapeDataKey: GuitarShapeDataKey;
  semitoneOffsetFromMajorRoot: number;
}

export const getAvailableShapesForChord = (
  baseChordDataKey: BaseChordDataKey | null,
): AvailableShapeOption[] => {
  if (!baseChordDataKey) return [];

  const shapes: AvailableShapeOption[] = [];
  Object.entries(GUITAR_SHAPES).forEach(([guitarShapeDataKey, guitarShape]) => {
    if (!guitarShape.semitoneOffsetFromMajorRoot) return;

    const offsets = guitarShape.semitoneOffsetFromMajorRoot[baseChordDataKey];
    if (offsets === undefined) return;

    offsets.forEach((semitoneOffsetFromMajorRoot) =>
      shapes.push({
        guitarShapeDataKey: guitarShapeDataKey as GuitarShapeDataKey,
        semitoneOffsetFromMajorRoot,
      }),
    );
  });

  return shapes;
};
