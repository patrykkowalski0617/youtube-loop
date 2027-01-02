import { resolveShapeSelection, type ShapeSelectionKeys } from "#utils";

import {
  emptyShapeGrid,
  type GeneratedShape,
  generateShapeGrid,
} from "./generateShapeGrid";

export type BrickGridInput = ShapeSelectionKeys;

interface BrickGridExtras {
  customShapePitchClasses?: number[] | null | undefined;
  availableShapePitchClasses?: Set<number> | undefined;
}

export const computeBrickGrid = (
  brick: BrickGridInput,
  extras: BrickGridExtras = {},
): GeneratedShape[][] => {
  const selection = resolveShapeSelection(brick);

  return selection
    ? generateShapeGrid({ ...selection, ...extras })
    : emptyShapeGrid();
};
