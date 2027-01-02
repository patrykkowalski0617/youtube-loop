import { type JSX } from "react";

import { numberOfFrets } from "../../constants";

import * as S from "./parts";

export function FretNumbers(): JSX.Element {
  return (
    <S.FretNumbers aria-hidden data-fb-numbers="">
      {Array.from({ length: numberOfFrets }, (_, fret) => (
        <S.FretNumber key={fret}>{fret === 0 ? "" : fret}</S.FretNumber>
      ))}
    </S.FretNumbers>
  );
}
