import * as S from "./parts";

import { VIEW_BOX } from "./constants";
import { BeamCones, BeamDefs, ChipRims } from "./elements";
import { useChordLamps } from "./hooks";

export function ChordBeams() {
  const lamps = useChordLamps();

  return (
    <>
      <S.BeamLayer viewBox={VIEW_BOX} aria-hidden="true">
        <BeamDefs lamps={lamps} />
        <BeamCones lamps={lamps} />
      </S.BeamLayer>
      <ChipRims lamps={lamps} />
    </>
  );
}
