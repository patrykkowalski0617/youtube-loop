import { type JSX, type ReactNode } from "react";

import {
  FretboardControllerContext,
  FretboardDisplayContext,
  FretboardEventsContext,
  type FretboardEventsApi,
  FretboardMarksContext,
  FretboardRangeContext,
  FretboardShapeContext,
} from "#components/GuitarFretboard/hooks";
import type { FretboardController } from "#components/GuitarFretboard/helpers/createFretboardController";
import type {
  FretboardDisplayView,
  FretboardMarks,
  FretboardRangeView,
  FretboardShapeState,
} from "#components/GuitarFretboard/types";

interface FretboardProvidersProps {
  controller: FretboardController;
  state: FretboardShapeState;
  rangeView: FretboardRangeView;
  displayView: FretboardDisplayView;
  marks: FretboardMarks;
  events: FretboardEventsApi;
  children: ReactNode;
}

export function FretboardProviders({
  controller,
  state,
  rangeView,
  displayView,
  marks,
  events,
  children,
}: FretboardProvidersProps): JSX.Element {
  return (
    <FretboardControllerContext.Provider value={controller}>
      <FretboardShapeContext.Provider value={state}>
        <FretboardRangeContext.Provider value={rangeView}>
          <FretboardDisplayContext.Provider value={displayView}>
            <FretboardMarksContext.Provider value={marks}>
              <FretboardEventsContext.Provider value={events}>
                {children}
              </FretboardEventsContext.Provider>
            </FretboardMarksContext.Provider>
          </FretboardDisplayContext.Provider>
        </FretboardRangeContext.Provider>
      </FretboardShapeContext.Provider>
    </FretboardControllerContext.Provider>
  );
}
