import * as S from "./parts";

import { getGripsPlacement, getMoveGripPlacement } from "./helpers";

interface RangeGripsProps {
  range: { start: number; end: number };
  inset: number;
}

export function RangeGrips({ range, inset }: RangeGripsProps) {
  const span = range.end - range.start;

  return (
    <S.RangeGrips
      aria-hidden
      data-range-grips
      style={getGripsPlacement(range.start, span)}
    >
      <S.EndGrip $side="left" $inset={inset} />
      <S.MoveGrip data-move-grip style={getMoveGripPlacement(span)} />
      <S.EndGrip $side="right" $inset={inset} />
    </S.RangeGrips>
  );
}
