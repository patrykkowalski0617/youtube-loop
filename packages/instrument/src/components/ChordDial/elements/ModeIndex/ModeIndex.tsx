import { useEffect } from "react";
import { BASIC_MODES, getModeRootOffset, isBasicMode, isMajorFamilyMode, MAJOR_MODE, MINOR_MODE, MODE_ORDER } from "#utils";
import { useTranslation } from "#i18n";

import { DEGREES_PER_POSITION } from "../../constants";

import { useChordDial, useChordDialView } from "../../hooks";
import * as S from "./parts";

import { useModeDrag, usePointerAngle } from "./hooks";

export function ModeIndex() {
  const onModeSelect = useChordDial((s) => s.handleModeSelect);
  const setIsModeDragging = useChordDial((s) => s.setIsModeDragging);
  const { mode: activeMode, showDiatonicModes } = useChordDialView();
  const t = useTranslation();

  useEffect(() => {
    if (!showDiatonicModes && !isBasicMode(activeMode)) {
      onModeSelect?.(isMajorFamilyMode(activeMode) ? MAJOR_MODE : MINOR_MODE);
    }
  }, [showDiatonicModes, activeMode, onModeSelect]);

  const modes = showDiatonicModes ? MODE_ORDER : BASIC_MODES;
  const { isDragging, startDragging } = useModeDrag({
    modes,
    onPick: (mode) => onModeSelect?.(mode),
  });

  useEffect(() => {
    setIsModeDragging(isDragging);
  }, [isDragging, setIsModeDragging]);

  const pointerAngle = usePointerAngle(
    getModeRootOffset(activeMode) * DEGREES_PER_POSITION,
  );

  return (
    <S.PointerSwing>
      <S.Pointer
        $angle={pointerAngle}
        $isDragging={isDragging}
        title={t.dial.modeLabels[activeMode]}
        onPointerDown={startDragging}
      />
    </S.PointerSwing>
  );
}
