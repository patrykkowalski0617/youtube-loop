import { type CSSProperties } from "react";

import { PERCENT } from "@/core";

import { FACE, type Round } from "./face";

const share = (length: number, whole: number): string => `${(length / whole) * PERCENT}%`;

export function placeOf({ x, y, radius }: Round): CSSProperties {
  return {
    left: share(x - radius, FACE.width),
    top: share(y - radius, FACE.height),
    width: share(2 * radius, FACE.width),
  };
}
