import { useTranslation } from "#i18n";

import { useChordDialView } from "../../hooks";
import * as S from "./parts";

import { HUB_DIAMETER } from "./constants";
import { splitLabelAtParenthesis } from "./helpers";

const UNKNOWN = "—";

export function Hub() {
  const { mode, tonic, certain, chordName } = useChordDialView();
  const t = useTranslation();

  const { head, parenthetical } = splitLabelAtParenthesis(
    t.dial.modeLabels[mode],
  );
  const scale =
    tonic === null ? UNKNOWN : `${tonic} ${head}${certain ? "" : "?"}`;

  return (
    <S.Hub $diameter={HUB_DIAMETER}>
      {chordName ? (
        <>
          <S.ChordReadout>{chordName}</S.ChordReadout>
          <S.Scale $hubDiameter={HUB_DIAMETER}>{scale}</S.Scale>
        </>
      ) : (
        <>
          <S.ModeName $hubDiameter={HUB_DIAMETER}>{scale}</S.ModeName>
          {tonic !== null && parenthetical && (
            <S.ModeAlias>{parenthetical}</S.ModeAlias>
          )}
        </>
      )}
    </S.Hub>
  );
}
