import type { GuitarShapeDataKey } from "#data";

import type { ShapePick } from "../types";

export const getShapePick = (value: string): ShapePick => {
  const [shapeKey, offset] = value.split("|");
  return {
    shapeKey: shapeKey as GuitarShapeDataKey,
    offset: parseInt(offset, 10),
  };
};
