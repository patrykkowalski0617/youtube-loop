import * as S from "../parts";

import {
  useChordDialView,
  useDialEntrance,
  useDialRings,
  useFaceGrab,
} from "../hooks";

import { GROOVE_DIAMETERS } from "../geometry";
import { BorrowedSwitch } from "./BorrowedSwitch";
import { ChipAngleDriver } from "./ChipAngleDriver";
import { CenterToggleButton } from "./CenterToggleButton";
import { ChordBeams } from "./ChordBeams";
import { InnerRing } from "./InnerRing";
import { LobedPlate } from "./LobedPlate";
import { ModeIndex } from "./ModeIndex";
import { OuterRing } from "./OuterRing";

export function DialFace() {
  const { innerRingRef } = useDialRings();
  const entering = useDialEntrance();
  const { grabbable, onPointerDown } = useFaceGrab();
  const { plateShape, chipRole } = useChordDialView();
  const lobed = plateShape === "lobed";

  return (
    <S.Wrapper data-entrance={entering ? "" : undefined}>
      <S.Dial
        data-dial-face=""
        data-grabbable={grabbable ? "" : undefined}
        data-plate={lobed ? "lobed" : undefined}
        onPointerDown={onPointerDown}
      >
        {lobed ? (
          <LobedPlate />
        ) : (
          GROOVE_DIAMETERS.map((diameter) => (
            <S.Groove key={diameter} $diameter={diameter} />
          ))
        )}
        <ChipAngleDriver />
        {chipRole === "glow" && <ChordBeams />}
        <InnerRing ref={innerRingRef} />
        <ModeIndex />
        <OuterRing />
        <CenterToggleButton />
      </S.Dial>
      <BorrowedSwitch />
    </S.Wrapper>
  );
}
