import { useCallback, useEffect, useRef } from "react";

import { type DiatonicMode, getModeRootOffset, mod12 } from "#utils";

import { DEGREES_PER_POSITION } from "../constants";
import { chordPickFor, getInitialShift } from "../helpers";
import { useChordDialApi } from "./useChordDial";
import { useChordDialEvents } from "./useChordDialEvents";
import { useChordDialView } from "./useChordDialView";
import { useDrag } from "./useDrag";
import { usePositionToggle } from "./usePositionToggle";
import { useRingsLabels } from "./useRingsLabels";

export function useDialRings() {
  const dial = useChordDialApi();
  const { musicKey, mode: activeMode } = useChordDialView();
  const { onChordPick, onModeChange } = useChordDialEvents();

  const initialShift = getInitialShift(musicKey);

  const innerRingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dial.setState({
      innerRotation: initialShift * DEGREES_PER_POSITION,
      innerRingShift: initialShift,
    });
  }, [dial, initialShift]);

  const syncNumeralLabels = useRingsLabels();

  const { handleDragStart, stopAndSnap, handleNoteClick } = useDrag({
    initialShift,
    innerRingRef,
    onRotationChange: (r) => dial.getState().setInnerRotation(r),
    onShiftChange: (shift) => {
      dial.getState().setInnerRingShift(shift);
    },
  });

  const handleInnerNoteClick = useCallback(
    (index: number) => {
      const rootPhysicalIndex = getModeRootOffset(activeMode);
      const targetShift = mod12(rootPhysicalIndex - index);
      handleNoteClick(targetShift);
    },
    [activeMode, handleNoteClick],
  );

  const { handleCenterToggle } = usePositionToggle();

  const handleModeSelect = useCallback(
    (mode: DiatonicMode) => onModeChange(mode),
    [onModeChange],
  );

  const handleOuterNodeClick = useCallback(
    (clickedIndex: number, isBorrowed: boolean) => {
      const { snappedRotation, newShift } = stopAndSnap();
      dial.getState().setInnerRotation(snappedRotation);
      dial.getState().setInnerRingShift(newShift);
      onChordPick(chordPickFor(clickedIndex, isBorrowed, newShift, activeMode));
    },
    [dial, stopAndSnap, onChordPick, activeMode],
  );

  useEffect(() => {
    syncNumeralLabels(activeMode);
  }, [activeMode, syncNumeralLabels]);

  useEffect(() => {
    dial.setState({
      handleDragStart,
      handleInnerNoteClick,
      handleOuterNodeClick,
      handleButtonClick: handleCenterToggle,
      handleModeSelect,
    });
  }, [
    dial,
    handleDragStart,
    handleInnerNoteClick,
    handleOuterNodeClick,
    handleCenterToggle,
    handleModeSelect,
  ]);

  return { innerRingRef };
}
