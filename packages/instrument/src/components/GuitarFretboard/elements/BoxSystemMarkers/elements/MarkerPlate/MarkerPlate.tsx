import {
  FRETBOARD_WIDTH,
  numberOfFrets,
} from "#components/GuitarFretboard/constants";
import { fretboardRPadding } from "#components/GuitarFretboard/parts";

import {
  PLATE_FILLET,
  PLATE_HEIGHT,
  PUCK_RIM,
  PUCK_SIZE,
  STRIP_HEIGHT,
  STRIP_PADDING_LEFT,
} from "../../constants";
import * as S from "./parts";

import { getEndRimPaths, getPlatePath } from "./helpers";

const WIDTH = parseFloat(FRETBOARD_WIDTH);
const LEFT = parseFloat(STRIP_PADDING_LEFT);
const CELLS = WIDTH - LEFT - parseFloat(fretboardRPadding);
const CELL = CELLS / numberOfFrets;
const END_INSET = 15;
const RIM_INSET = 1.5;

const SHAPE = {
  cell: CELL,
  centre: STRIP_HEIGHT / 2,
  halfHeight: PLATE_HEIGHT / 2,
  radius: PUCK_SIZE / 2 + PUCK_RIM,
  fillet: PLATE_FILLET,
};

interface MarkerPlateProps {
  puckSlots: readonly number[];
  ends: readonly [number, number] | undefined;
  handles: readonly number[] | undefined;
}

export function MarkerPlate({ puckSlots, ends, handles }: MarkerPlateProps) {
  const path = getPlatePath({
    ...SHAPE,
    puckSlots,
    ends,
    left: LEFT,
    right: LEFT + CELLS + END_INSET,
  });

  const reach = ends &&
    handles && {
      from: LEFT + CELL * ends[0],
      to: LEFT + CELL * (ends[1] + 1),
    };
  const reachPath =
    reach && getPlatePath({
      ...SHAPE,
      ...reach,
      left: LEFT,
      right: LEFT + CELLS,
      puckSlots: handles,
    });

  return (
    <>
      <S.Glass
        aria-hidden
        data-plate-rest={reach ? "" : undefined}
        style={{ clipPath: `path("${path}")` }}
      />
      <S.Edge
        aria-hidden
        data-plate-rest={reach ? "" : undefined}
        width={WIDTH}
        height={STRIP_HEIGHT}
      >
        <S.EdgeLine d={path} />
      </S.Edge>
      {reach && (
        <>
          <S.Glass
            aria-hidden
            data-plate-reach=""
            style={{ clipPath: `path("${reachPath}")` }}
          />
          <S.Edge
            aria-hidden
            data-plate-reach=""
            width={WIDTH}
            height={STRIP_HEIGHT}
          >
            <S.EdgeLine d={reachPath} />
            {getEndRimPaths({
              ...SHAPE,
              left: reach.from,
              right: reach.to,
              inset: RIM_INSET,
            }).map(
              (rim) => (
                <S.EndRim key={rim} d={rim} />
              ),
            )}
          </S.Edge>
        </>
      )}
    </>
  );
}
