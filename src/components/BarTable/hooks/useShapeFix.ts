import { useMemo } from "react";

import {
  type NamedShape,
  shapeChoices,
  shapeIdOf,
  shortChordName,
  songKeyAt,
  withShape,
  withShapeEverywhere,
} from "@/components/PackageSurface";
import { type CentreSpan, type FretboardState, type FretPoint } from "@/core";
import { replacePoints } from "@/player";

export interface ShapeFix {
  chord: string;
  current: string | null;
  proposed: NamedShape[];
  others: NamedShape[];
  stateWith: (shape: NamedShape) => FretboardState;
  choose: (shape: NamedShape) => void;
}

export function useShapeFix(
  points: FretPoint[],
  point: FretPoint | undefined,
  centres: CentreSpan[],
): ShapeFix | null {
  const state = point?.state ?? null;
  const choices = useMemo(() => state && shapeChoices(state), [state]);
  if (!point || !state || !choices) return null;
  const current = state.shape && !state.customShapePitchClasses ? shapeIdOf(state.shape) : null;
  return {
    ...choices,
    chord: shortChordName(state, songKeyAt(centres, point.time)) ?? "",
    current,
    stateWith: ({ shapeKey, offset }) => withShape(state, shapeKey, offset),
    choose: (shape) => {
      replacePoints(withShapeEverywhere(points, state, shape));
    },
  };
}
