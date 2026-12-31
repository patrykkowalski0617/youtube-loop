import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import {
  FretboardEventsContext,
  FretboardRangeContext,
  useFretboardViewValues,
} from "#components/GuitarFretboard/hooks";
import type { FretboardPosition } from "#components/GuitarFretboard/types";
import { fretboardEventSpies } from "#test/fretboardEventSpies";

import { BoxSystemMarkers } from "./BoxSystemMarkers";

const POSITIONS: FretboardPosition[] = [
  { start: 4, label: "A" },
  { start: 9, label: "G" },
];

function Board({
  positions,
  events,
  children,
}: {
  positions: FretboardPosition[];
  events: ReturnType<typeof fretboardEventSpies>;
  children: ReactNode;
}) {
  const { rangeView } = useFretboardViewValues({
    range: { start: 4, end: 9 },
    positions,
  });
  return (
    <FretboardRangeContext.Provider value={rangeView}>
      <FretboardEventsContext.Provider value={events}>
        {children}
      </FretboardEventsContext.Provider>
    </FretboardRangeContext.Provider>
  );
}

const mount = (positions: FretboardPosition[]) => {
  const events = fretboardEventSpies();
  render(
    <Board positions={positions} events={events}>
      <BoxSystemMarkers allBoxes={[]} inRangeBoxes={[]} />
    </Board>,
  );
  return events;
};

describe("BoxSystemMarkers", () => {
  it("reports the fret of the position that was pressed", () => {
    const events = mount(POSITIONS);

    fireEvent.click(screen.getByText("G"));

    expect(events.onPositionPress).toHaveBeenCalledWith(9);
  });

  it("labels each position it was given by its own label", () => {
    mount(POSITIONS);

    expect(screen.getByText("A")).toBeTruthy();
    expect(screen.getByText("G")).toBeTruthy();
  });

  it("offers nothing to press when there are no positions", () => {
    const events = mount([]);

    screen.queryAllByText(/./).forEach((marker) => fireEvent.click(marker));

    expect(events.onPositionPress).not.toHaveBeenCalled();
  });
});
