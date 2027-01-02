import { VIEW_BOX } from "./constants";
import { BeamCones, BeamDefs, ChipRims } from "./elements";
import { useChordLamps } from "./hooks";
import * as S from "./parts";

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
