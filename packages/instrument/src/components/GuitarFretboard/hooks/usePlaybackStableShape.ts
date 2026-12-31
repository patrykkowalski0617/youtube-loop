import { useState } from "react";

import type { FretboardShapeState } from "../types";
import { useGeneratedShape, type GeneratedShape } from "./useGeneratedShape";

export const usePlaybackStableShape = (
  state: FretboardShapeState,
  isPlaying: boolean,
  editable: boolean,
): GeneratedShape[][] => {
  const live = useGeneratedShape(state, editable);
  const [held, setHeld] = useState(live);

  if (!isPlaying && held !== live) setHeld(live);

  return isPlaying ? held : live;
};
