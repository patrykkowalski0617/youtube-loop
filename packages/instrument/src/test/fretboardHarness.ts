import { createElement, type ReactNode } from "react";
import { create } from "zustand";

import { FretboardProviders } from "#components/GuitarFretboard/elements/FretboardProviders";
import { createFretboardController } from "#components/GuitarFretboard/helpers/createFretboardController";
import {
  useFretboardEventsValue,
  useFretboardMarksValue,
  useFretboardShapeValue,
  useFretboardViewValues,
} from "#components/GuitarFretboard/hooks";
import type {
  FretboardEvents,
  FretboardMarks,
  FretboardShapeState,
  FretboardViewProps,
} from "#components/GuitarFretboard/types";

export interface FretboardHarnessState extends FretboardViewProps {
  state: FretboardShapeState;
  marks: Partial<FretboardMarks>;
  events: FretboardEvents;
}

const INITIAL: FretboardHarnessState = {
  state: {
    unifiedMusicKeysDataKey: "C",
    baseChordDataKey: null,
    guitarShapeDataKey: null,
    semitoneOffsetFromMajorRoot: null,
  },
  range: { start: 7, end: 12 },
  marks: {},
  events: {},
};

export const harnessController = createFretboardController();

export const useFretboardHarness = create<FretboardHarnessState>(() => INITIAL);

export const resetFretboardHarness = () =>
  useFretboardHarness.setState(INITIAL, true);

export const setHarnessShape = (state: Partial<FretboardShapeState>) =>
  useFretboardHarness.setState((s) => ({ state: { ...s.state, ...state } }));

export const setHarnessMarks = (marks: Partial<FretboardMarks>) =>
  useFretboardHarness.setState((s) => ({ marks: { ...s.marks, ...marks } }));

export function FretboardHarness({ children }: { children: ReactNode }) {
  const { state, marks, events, ...view } = useFretboardHarness();
  const { rangeView, displayView } = useFretboardViewValues(view);

  return createElement(FretboardProviders, {
    controller: harnessController,
    state: useFretboardShapeValue(state),
    rangeView,
    displayView,
    marks: useFretboardMarksValue(marks),
    events: useFretboardEventsValue(events),
    children,
  });
}
