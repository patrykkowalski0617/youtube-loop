import type { JSX } from "react";

import type { PianoKeyModel } from "../../types";

import * as S from "./parts";

const WHITE_ROWS = [true, false];

export function PianoFaces({ keys }: { keys: PianoKeyModel[] }): JSX.Element {
  return (
    <S.Faces aria-hidden>
      {WHITE_ROWS.map((isWhiteRow) => (
        <S.Row key={String(isWhiteRow)} $isWhite={isWhiteRow}>
          {keys.map(({ noteId, keyName, isWhite }) => (
            <S.Slot key={noteId} $isWhite={isWhite} $keyName={keyName}>
              {isWhite === isWhiteRow && <S.Face $isWhite={isWhite} />}
            </S.Slot>
          ))}
        </S.Row>
      ))}
    </S.Faces>
  );
}
