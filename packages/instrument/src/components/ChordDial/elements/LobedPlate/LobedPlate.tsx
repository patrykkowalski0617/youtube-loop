import { DEGREES_PER_POSITION } from "../../constants";
import { DIAL_GEOMETRY } from "../../geometry";
import { useChordDialView } from "../../hooks";

import * as S from "./parts";

import { getLobedOutline } from "./helpers";

const SOFTNESS = 0.02;
const SAMPLES = 720;
const PEEK = 1 / 30;
const LOBE_RIM = 2 / 30;

export function LobedPlate() {
  const { radius: orbit, diameter: chip } = DIAL_GEOMETRY.chord;
  const { chips } = useChordDialView();
  const points = getLobedOutline({
    lobeAngles: chips.map(({ slot }) => slot * DEGREES_PER_POSITION),
    plateRadius: orbit + chip * (1 / 2 - PEEK),
    orbitRadius: orbit,
    lobeRadius: chip * (1 / 2 + LOBE_RIM),
    softness: SOFTNESS,
    samples: SAMPLES,
  }).map(([x, y]) => [x.toFixed(2), y.toFixed(2)]);

  return (
    <>
      <S.Plate
        aria-hidden
        data-lobed-plate
        style={{
          clipPath: `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(",")})`,
        }}
      />
      <S.Outline aria-hidden viewBox="0 0 100 100">
        <S.OutlinePath points={points.map((point) => point.join(",")).join(" ")} />
      </S.Outline>
    </>
  );
}
