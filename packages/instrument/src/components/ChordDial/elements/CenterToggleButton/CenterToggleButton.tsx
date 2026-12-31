import { useMemo } from "react";
import { useTranslation } from "#i18n";

import {
  useChordDial,
  useChordDialView,
  useHoveredChordSlot,
} from "../../hooks";
import { getModeTonic, getNoteLabelsForShift } from "../../helpers";
import * as S from "./parts";

import { HUB_DIAMETER } from "./constants";
import { splitLabelAtParenthesis } from "./helpers";

export function CenterToggleButton() {
  const { mode: activeMode } = useChordDialView();
  const onClick = useChordDial((s) => s.handleButtonClick);
  const innerRingShift = useChordDial((s) => s.innerRingShift);
  const hoveredChordSlot = useHoveredChordSlot();
  const t = useTranslation();

  const chordNames = useMemo(
    () => getNoteLabelsForShift(innerRingShift, activeMode).outerNoteLabels,
    [innerRingShift, activeMode],
  );

  const hoveredChordName =
    hoveredChordSlot === null ? null : chordNames[hoveredChordSlot];

  const { head, parenthetical } = splitLabelAtParenthesis(
    t.dial.modeLabels[activeMode],
  );

  return (
    <S.Hub $diameter={HUB_DIAMETER} onClick={onClick ?? undefined}>
      {hoveredChordName ? (
        <S.ChordReadout>{hoveredChordName}</S.ChordReadout>
      ) : (
        <>
          <S.ModeName $hubDiameter={HUB_DIAMETER}>
            {`${getModeTonic(innerRingShift, activeMode)} ${head}`}
          </S.ModeName>
          {parenthetical && <S.ModeAlias>{parenthetical}</S.ModeAlias>}
        </>
      )}
    </S.Hub>
  );
}
