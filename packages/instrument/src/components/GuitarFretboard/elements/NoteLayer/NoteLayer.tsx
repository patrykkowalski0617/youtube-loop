import { type JSX, type RefObject } from "react";

import type { StringValidIndex } from "#data";
import type { SegmentRange } from "#types";
import type { Paint } from "#components/GuitarFretboard/types";
import {
  useFretboardController,
  useFretboardDisplay,
} from "#components/GuitarFretboard/hooks";
import type { NoteBufferPayload } from "#components/GuitarFretboard";
import * as S from "./parts";

import { useBufferSwap, useNoteLayer } from "./hooks";

import { MarkerBuffer } from "./elements/MarkerBuffer";
import { NoteRowCells } from "./elements/NoteRowCells";
import { type NoteLayerContext } from "./helpers";

interface NoteBufferProps {
  buffer: NoteBufferPayload;
  layerRef: RefObject<HTMLDivElement | null>;
  context: NoteLayerContext;
  paint: Paint;
  range: SegmentRange;
  activeNoteIds: ReadonlySet<string>;
}

function NoteBuffer({
  buffer,
  layerRef,
  context,
  paint,
  range,
  activeNoteIds,
}: NoteBufferProps): JSX.Element {
  const { visibleStrings } = useFretboardDisplay();

  return (
    <S.NoteOverlay ref={layerRef}>
      {buffer.grid.map((rowNotes, stringIndex) => (
        <NoteRowCells
          key={stringIndex}
          rowNotes={rowNotes}
          stringIndex={stringIndex}
          isVisibleString={visibleStrings.includes(
            stringIndex as StringValidIndex,
          )}
          context={context}
          paint={paint}
          range={range}
          activeNoteIds={activeNoteIds}
          bufferPaint={buffer.paint}
          playableChordCellKeys={buffer.playableChordKeys}
          duplicateNoteId={buffer.duplicateNoteId}
          hiddenFingeringKeys={buffer.hiddenKeys}
        />
      ))}
    </S.NoteOverlay>
  );
}

export function NoteLayer(): JSX.Element {
  const bufferA = useFretboardController((s) => s.bufferA);
  const bufferB = useFretboardController((s) => s.bufferB);
  const markers = useBufferSwap();
  const notes = useBufferSwap();
  const shared = useNoteLayer();

  return (
    <>
      <MarkerBuffer buffer={bufferA} layerRef={markers.layerARef} />
      <MarkerBuffer buffer={bufferB} layerRef={markers.layerBRef} />
      <NoteBuffer buffer={bufferA} layerRef={notes.layerARef} {...shared} />
      <NoteBuffer buffer={bufferB} layerRef={notes.layerBRef} {...shared} />
    </>
  );
}
