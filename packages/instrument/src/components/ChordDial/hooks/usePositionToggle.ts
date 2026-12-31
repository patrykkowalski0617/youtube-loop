import { useCallback } from "react";

import { isMajorFamilyMode, MAJOR_MODE, MINOR_MODE } from "#utils";

import { useChordDialEvents } from "./useChordDialEvents";
import { useChordDialView } from "./useChordDialView";

export function usePositionToggle() {
  const { mode: activeMode } = useChordDialView();
  const { onModeChange } = useChordDialEvents();

  const handleCenterToggle = useCallback(() => {
    onModeChange(isMajorFamilyMode(activeMode) ? MINOR_MODE : MAJOR_MODE);
  }, [activeMode, onModeChange]);

  return { handleCenterToggle };
}
