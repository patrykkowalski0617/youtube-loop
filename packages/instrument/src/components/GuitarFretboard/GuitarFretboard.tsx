import { type JSX, type ReactNode, useRef } from "react";

import type { StringValidIndex } from "#data";
import { useDevicePixelGrid, useHorizontalScroll } from "#hooks";
import type { Language } from "#i18n";
import { ShapeSelector } from "#components/ShapeSelector";

import * as S from "./parts";

import {
  useBoxMarkers,
  useFretboardCenteredRange,
  useFretboardEventsValue,
  useFretboardMarksValue,
  useFretboardScroll,
  useFretboardShapeValue,
  useFretboardViewValues,
  useNoteBuffer,
  usePlaybackStableShape,
  usePlayingNoteHighlight,
  useStringRangeDrag,
} from "./hooks";

import {
  BoxSystemMarkers,
  FretboardDotMarkers,
  FretboardProviders,
  FretboardRow,
  FretNumbers,
  NoteLayer,
} from "./elements";
import { fretboardThemeStyle, type FretboardController } from "./helpers";
import {
  type FretboardEvents,
  type FretboardLook,
  type FretboardMarks,
  type FretboardShapeState,
  type FretboardViewProps,
} from "./types";

interface GuitarFretboardProps extends FretboardViewProps, FretboardLook {
  controller: FretboardController;
  state: FretboardShapeState;
  marks?: Partial<FretboardMarks>;
  events?: FretboardEvents;
  shapeSelector?: boolean;
  language?: Language;
  overlay?: ReactNode;
  positionStrip?: "flat" | "pucks";
  rangePlate?: boolean;
}

export function GuitarFretboard({
  controller,
  state: givenState,
  marks: givenMarks,
  events: givenEvents,
  theme,
  woodTexture,
  shapeSelector = true,
  language,
  overlay,
  positionStrip = "flat",
  rangePlate,
  ...view
}: GuitarFretboardProps): JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null);
  const state = useFretboardShapeValue(givenState);
  const marks = useFretboardMarksValue(givenMarks);
  const events = useFretboardEventsValue(givenEvents);
  const { rangeView, displayView } = useFretboardViewValues(view);
  useDevicePixelGrid();
  useHorizontalScroll(scrollRef);
  useFretboardScroll(scrollRef, rangeView.shown);
  useFretboardCenteredRange(scrollRef, rangeView, events);
  const generatedShape = usePlaybackStableShape(
    state,
    displayView.isPlaying,
    displayView.editable,
  );
  const noteBuffer = useNoteBuffer(
    generatedShape,
    state,
    rangeView,
    displayView,
  );
  const { allBoxes, inRangeBoxes } = useBoxMarkers(
    rangeView.shown,
    state.unifiedMusicKeysDataKey,
  );
  const {
    trackRef: stringRangeRef,
    onPointerDown: onStringRangePointerDown,
    consumeDragFlag: consumeStringRangeDrag,
  } = useStringRangeDrag(
    displayView.visibleStrings,
    events.onVisibleStringsChange,
  );

  usePlayingNoteHighlight(controller, scrollRef, noteBuffer);

  return (
    <FretboardProviders
      state={state}
      rangeView={rangeView}
      displayView={displayView}
      marks={marks}
      events={events}
    >
      <S.FretboardNotScrollableWrapper
        style={fretboardThemeStyle({ theme, woodTexture })}
      >
        <S.InstrumentScrollWrapper ref={scrollRef}>
          <S.ScrollSpacer data-fb-spacer="leading" />
          <S.ScrollContent data-fb-content>
            <S.Board>
              <FretNumbers />
              <S.FretboardWrapper>
                <S.Fretboard
                  data-fb-neck=""
                  ref={stringRangeRef}
                  onPointerDown={onStringRangePointerDown}
                  onClickCapture={(e) => {
                    if (consumeStringRangeDrag()) e.stopPropagation();
                  }}
                >
                  {generatedShape.map((rowNotes, index) => (
                    <FretboardRow
                      key={index}
                      stringIndex={index as StringValidIndex}
                      rowNotes={rowNotes}
                    />
                  ))}
                  <S.FretboardShadow />
                  <FretboardDotMarkers />
                  <NoteLayer buffer={noteBuffer} />
                  {overlay && <S.Overlay>{overlay}</S.Overlay>}
                </S.Fretboard>
              </S.FretboardWrapper>
            </S.Board>
            <BoxSystemMarkers
              allBoxes={allBoxes}
              inRangeBoxes={inRangeBoxes}
              pucks={positionStrip === "pucks"}
              rangePlate={rangePlate}
            />
          </S.ScrollContent>
          <S.ScrollSpacer data-fb-spacer="trailing" />
        </S.InstrumentScrollWrapper>
      </S.FretboardNotScrollableWrapper>
      {shapeSelector && (
        <ShapeSelector
          state={state}
          language={language}
          onShapePick={events.onShapePick}
        />
      )}
    </FretboardProviders>
  );
}
