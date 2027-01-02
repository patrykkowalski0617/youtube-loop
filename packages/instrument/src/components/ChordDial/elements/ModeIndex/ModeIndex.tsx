import { getModeRootOffset } from "#utils";

import { DEGREES_PER_POSITION } from "../../constants";
import { useChordDialView, usePointerAngle } from "../../hooks";
import * as S from "./parts";

export function ModeIndex() {
  const { mode } = useChordDialView();
  const pointerAngle = usePointerAngle(
    getModeRootOffset(mode) * DEGREES_PER_POSITION,
  );

  return (
    <S.PointerSwing>
      <S.Pointer $angle={pointerAngle} />
    </S.PointerSwing>
  );
}
