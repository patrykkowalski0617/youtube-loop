import { forwardRef, type CSSProperties } from "react";
import { getModeRootOffset, mod12 } from "#utils";

import { getRingNoteNames } from "../../helpers";
import {
  useChordDegreeRing,
  useChordDial,
  useChordDialView,
} from "../../hooks";
import * as S from "./parts";

import {
  NOTE_ORBIT,
  NOTE_RING_DIAMETER,
  NOTE_RING_INNER_RADIUS,
} from "./constants";

export const InnerRing = forwardRef<HTMLDivElement>(function InnerRing(_, ref) {
  const rotation = useChordDial((s) => s.innerRotation);
  const innerRingShift = useChordDial((s) => s.innerRingShift);
  const onDragStart = useChordDial((s) => s.handleDragStart);
  const onNoteClick = useChordDial((s) => s.handleInnerNoteClick);
  const { mode: activeMode } = useChordDialView();
  const chordDegrees = useChordDegreeRing();
  const showsChordDegrees = chordDegrees.size > 0;

  const chromaticNotes = getRingNoteNames(innerRingShift);
  const rootPhysicalIndex = getModeRootOffset(activeMode);

  return (
    <>
      <S.RingTurn>
        <S.NoteRing
          ref={ref}
          data-note-ring=""
          $diameter={NOTE_RING_DIAMETER}
          $rotation={rotation}
          onMouseDown={onDragStart ?? undefined}
          onTouchStart={onDragStart ?? undefined}
        >
          {chromaticNotes.map((note, index) => {
            const physicalIndex = mod12(index + innerRingShift);
            const isInChordScale = chordDegrees.has(physicalIndex);

            return (
              <S.Note
                key={note}
                {...NOTE_ORBIT}
                style={{ "--point-index": index } as CSSProperties}
                onClick={() => onNoteClick?.(index)}
              >
                <S.NoteFace
                  $diameter={NOTE_ORBIT.$diameter}
                  $rotation={-rotation}
                  $isKeyRoot={
                    !showsChordDegrees && physicalIndex === rootPhysicalIndex
                  }
                  $isMuted={showsChordDegrees && !isInChordScale}
                >
                  {note}
                </S.NoteFace>
              </S.Note>
            );
          })}
        </S.NoteRing>
      </S.RingTurn>
      <S.NoteWell $diameter={NOTE_RING_DIAMETER} />
      <S.NoteWellCore $diameter={NOTE_RING_INNER_RADIUS * 2} />
    </>
  );
});
