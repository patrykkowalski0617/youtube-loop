import { useTranslation } from "#i18n";

import { useChordDial } from "../../hooks";
import * as S from "./parts";

export function BorrowedSwitch() {
  const showsBorrowedChords = useChordDial((s) => s.showsBorrowedChords);
  const setShowsBorrowedChords = useChordDial((s) => s.setShowsBorrowedChords);
  const t = useTranslation();

  return (
    <S.Switch
      $isOn={showsBorrowedChords}
      onClick={() => setShowsBorrowedChords(!showsBorrowedChords)}
    >
      {showsBorrowedChords ? t.dial.borrowedChords : t.dial.chordsInKey}
    </S.Switch>
  );
}
