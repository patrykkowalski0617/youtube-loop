import { type JSX } from "react";

import { useFretboardDisplay } from "#components/GuitarFretboard/hooks";
import type { NoteBufferPayload } from "#components/GuitarFretboard/types";
import type { Paint } from "#components/GuitarFretboard/types";
import type { StringValidIndex } from "#data";
import type { SegmentRange } from "#types";

import { MarkerBuffer } from "./elements/MarkerBuffer";
import { NoteRowCells } from "./elements/NoteRowCells";
import { type NoteLayerContext } from "./helpers";
import { useNoteLayer } from "./hooks";
import * as S from "./parts";

interface NoteBufferProps {
  buffer: NoteBufferPayload;
  context: NoteLayerContext;
  paint: Paint;
  range: SegmentRange;
  activeNoteIds: ReadonlySet<string>;
  hoverNoteId: string | null;
}

function NoteBuffer({
  buffer,
  context,
  paint,
  range,
  activeNoteIds,
  hoverNoteId,
}: NoteBufferProps): JSX.Element {
  const { visibleStrings } = useFretboardDisplay();

  return (
    <S.NoteOverlay>
      {buffer.grid.map((rowNotes, stringIndex) => (
        <NoteRowCells
          key={stringIndex}
          rowNotes={rowNotes}
          stringIndex={stringIndex}
          isVisibleString={visibleStrings.includes(stringIndex as StringValidIndex)}
          context={context}
          paint={paint}
          range={range}
          activeNoteIds={activeNoteIds}
          hoverNoteId={hoverNoteId}
          bufferPaint={buffer.paint}
          playableChordCellKeys={buffer.playableChordKeys}
          duplicateNoteId={buffer.duplicateNoteId}
          hiddenFingeringKeys={buffer.hiddenKeys}
        />
      ))}
    </S.NoteOverlay>
  );
}

export function NoteLayer({ buffer }: { buffer: NoteBufferPayload }): JSX.Element {
  const shared = useNoteLayer();

  return (
    <>
      <MarkerBuffer buffer={buffer} />
      <NoteBuffer buffer={buffer} {...shared} />
    </>
  );
}
