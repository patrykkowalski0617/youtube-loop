import { memo, useRef, type JSX } from "react";
import {
  useFretboardDisplay,
  useFretboardRange,
} from "#components/GuitarFretboard/hooks";
import { FretboardCell } from "../FretboardCell";
import * as S from "./parts";
import type { FretboardRowProps } from "./types";
import { ShineEffect } from "./elements/ShineEffect";

function FretboardRowInner({
  stringIndex,
  rowNotes,
}: FretboardRowProps): JSX.Element {
  const { visibleStrings } = useFretboardDisplay();
  const isVisibleString = visibleStrings.includes(stringIndex);
  const { shown: range } = useFretboardRange();
  const rowRef = useRef<HTMLDivElement | null>(null);

  return (
    <S.FretboardRow ref={rowRef} $isVisibleString={isVisibleString}>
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
      <ShineEffect isVisibleString={isVisibleString} rowRef={rowRef} />
    </S.FretboardRow>
  );
}

export const FretboardRow = memo(FretboardRowInner);
