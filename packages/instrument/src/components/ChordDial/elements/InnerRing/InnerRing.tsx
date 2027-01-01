import { type CSSProperties } from "react";
import { getModeRootOffset, mod12 } from "#utils";

import { DEGREES_PER_POSITION } from "../../constants";
import { getRingNoteNames } from "../../helpers";
import { useChordDialView, usePointerAngle } from "../../hooks";
import * as S from "./parts";

import {
  NOTE_ORBIT,
  NOTE_RING_DIAMETER,
  NOTE_RING_INNER_RADIUS,
} from "./constants";

export function InnerRing() {
  const { mode, shift, tonic } = useChordDialView();
  const rotation = usePointerAngle(shift * DEGREES_PER_POSITION);

  const chromaticNotes = getRingNoteNames(shift);
  const rootPhysicalIndex = tonic === null ? null : getModeRootOffset(mode);

  return (
    <>
      <S.RingTurn>
        <S.NoteRing
          data-note-ring=""
          $diameter={NOTE_RING_DIAMETER}
          $rotation={rotation}
        >
          {chromaticNotes.map((note, index) => (
            <S.Note
              key={index}
              {...NOTE_ORBIT}
              style={{ "--point-index": index } as CSSProperties}
            >
              <S.NoteFace
                $diameter={NOTE_ORBIT.$diameter}
                $rotation={-rotation}
                $isKeyRoot={mod12(index + shift) === rootPhysicalIndex}
              >
                {note}
              </S.NoteFace>
            </S.Note>
          ))}
        </S.NoteRing>
      </S.RingTurn>
      <S.NoteWell $diameter={NOTE_RING_DIAMETER} />
      <S.NoteWellCore $diameter={NOTE_RING_INNER_RADIUS * 2} />
    </>
  );
}
