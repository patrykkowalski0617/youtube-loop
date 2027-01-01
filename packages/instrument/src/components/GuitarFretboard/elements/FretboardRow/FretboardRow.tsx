import { memo, type JSX } from "react";
import {
  useFretboardDisplay,
  useFretboardRange,
} from "#components/GuitarFretboard/hooks";
import { FretboardCell } from "../FretboardCell";
import * as S from "./parts";
import type { FretboardRowProps } from "./types";

function FretboardRowInner({
  stringIndex,
  rowNotes,
}: FretboardRowProps): JSX.Element {
  const { visibleStrings } = useFretboardDisplay();
  const isVisibleString = visibleStrings.includes(stringIndex);
  const { shown: range } = useFretboardRange();

  return (
    <S.FretboardRow $isVisibleString={isVisibleString}>
      {rowNotes.map((noteObject, fretIndex) => (
        <FretboardCell
          key={`${stringIndex}-${fretIndex}`}
          noteObject={noteObject}
          isVisibleString={isVisibleString}
          isInRange={fretIndex >= range.start && fretIndex < range.end}
        />
      ))}
      {isVisibleString && <S.StringShadow />}
      <S.NutSlot />
    </S.FretboardRow>
  );
}

export const FretboardRow = memo(FretboardRowInner);
