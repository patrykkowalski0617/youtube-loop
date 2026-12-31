import type { BoxPosition } from "#data";

interface BoxFretMarker {
  boxName: string | undefined;
  isInRange: boolean;
}

export interface BoxFretMarkers {
  markers: BoxFretMarker[];
  animationKey: string;
  hasInRange: boolean;
}

export const getBoxFretMarkers = (
  allBoxes: BoxPosition[],
  inRangeBoxes: BoxPosition[],
  fretsCount: number,
  range: { start: number; end: number },
  animationRange?: { start: number; end: number },
): BoxFretMarkers => {
  const animatedIndices = inRangeBoxes
    .map(({ baseFretIndex }) => baseFretIndex)
    .filter(
      (baseFretIndex) =>
        !animationRange ||
        (baseFretIndex >= animationRange.start &&
          baseFretIndex < animationRange.end),
    );

  const fretToBox = new Map<number, string>();
  for (const { boxName, baseFretIndex } of allBoxes) {
    if (!fretToBox.has(baseFretIndex)) {
      fretToBox.set(baseFretIndex, boxName);
    }
  }

  const inRangeFretToBox = new Map<number, string>();
  for (const { boxName, baseFretIndex } of inRangeBoxes) {
    inRangeFretToBox.set(baseFretIndex, boxName);
  }

  const hasInRange = inRangeFretToBox.size > 0;

  const markers = Array.from({ length: fretsCount }, (_, index) => ({
    boxName: inRangeFretToBox.get(index) ?? fretToBox.get(index),
    isInRange: hasInRange && index >= range.start && index < range.end,
  }));

  return {
    markers,
    animationKey: animatedIndices.join(","),
    hasInRange,
  };
};
