import * as S from "../parts";

import { useChordDialView, useDialEntrance, useFaceGrab } from "../hooks";

import { GROOVE_DIAMETERS } from "../geometry";
import { ChordBeams } from "./ChordBeams";
import { Hub } from "./Hub";
import { InnerRing } from "./InnerRing";
import { LobedPlate } from "./LobedPlate";
import { ModeIndex } from "./ModeIndex";
import { OuterRing } from "./OuterRing";

export function DialFace() {
  const entering = useDialEntrance();
  const { grabbable, onPointerDown } = useFaceGrab();
  const { plateShape, chipRole, tonic } = useChordDialView();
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
        {chipRole === "glow" && <ChordBeams />}
        <InnerRing />
        {tonic !== null && <ModeIndex />}
        <OuterRing />
        <Hub />
      </S.Dial>
    </S.Wrapper>
  );
}
