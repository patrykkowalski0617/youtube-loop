import { Profiler, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";

import { harnessController } from "#test/fretboardHarness";

import { GuitarFretboard } from "./GuitarFretboard";
import type { FretboardMarks } from "./types";

const counts = vi.hoisted(() => ({ notes: 0, cells: 0 }));

vi.mock("./elements/NoteLayer/helpers/noteCellDisplay", async (original) => {
  const actual =
    await original<
      typeof import("./elements/NoteLayer/helpers/noteCellDisplay")
    >();
  return {
    ...actual,
    noteCellDisplay: (...args: Parameters<typeof actual.noteCellDisplay>) => {
      counts.notes += 1;
      return actual.noteCellDisplay(...args);
    },
  };
});

vi.mock(
  "./elements/FretboardCell/hooks/useFretboardCellDisplay",
  async (original) => {
    const actual =
      await original<
        typeof import("./elements/FretboardCell/hooks/useFretboardCellDisplay")
      >();
    return {
      ...actual,
      useFretboardCellDisplay: (
        ...args: Parameters<typeof actual.useFretboardCellDisplay>
      ) => {
        counts.cells += 1;
        return actual.useFretboardCellDisplay(...args);
      },
    };
  },
);

const STATE = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
} as const;

const RANGE = { start: 7, end: 12 };

const board = (marks: Partial<FretboardMarks> = {}, range = RANGE) => (
  <GuitarFretboard
    controller={harnessController}
    state={STATE}
    range={range}
    marks={marks}
    editable={false}
    shapeSelector={false}
  />
);

const redrawnBy = (change: () => void) => {
  counts.notes = 0;
  counts.cells = 0;
  act(change);
  return { ...counts };
};

describe("GuitarFretboard redraws", { timeout: 30_000 }, () => {
  it("draws nothing again when it is rendered with the same things", () => {
    const view = render(board());

    expect(redrawnBy(() => view.rerender(board()))).toEqual({
      notes: 0,
      cells: 0,
    });
  });

  it("draws one note again when one cell is painted", () => {
    const view = render(board());

    expect(
      redrawnBy(() =>
        view.rerender(
          board({ paint: new Map([["1-8", { tone: "target" }]]) }),
        ),
      ),
    ).toEqual({ notes: 1, cells: 0 });
  });

  it("draws only the hovered pitch again when the hovered note changes", () => {
    const view = render(board());

    const redrawn = redrawnBy(() =>
      view.rerender(board({ hoverNoteId: "C-4" })),
    );

    expect(redrawn.notes).toBeLessThanOrEqual(6);
    expect(redrawn.cells).toBeLessThanOrEqual(6);
  });

  it("rings the hovered pitch wherever it sits on the neck", () => {
    const view = render(board({ hoverNoteId: "C-4" }));
    const rings = view.container.querySelectorAll("[data-pitch-ring]");

    expect(rings.length).toBeGreaterThan(1);
    rings.forEach((ring) =>
      expect(ring.parentElement?.textContent).not.toBe(""),
    );
  });

  it("draws only the frets that change sides when the window moves by one", () => {
    const view = render(board());

    const redrawn = redrawnBy(() =>
      view.rerender(board({}, { start: 8, end: 13 })),
    );

    expect(redrawn.notes).toBeLessThanOrEqual(12);
    expect(redrawn.cells).toBeLessThanOrEqual(12);
  });

  it("draws nothing through React when a note is played", () => {
    render(board());

    expect(
      redrawnBy(() =>
        harnessController
          .getState()
          .play({ coordinate: [1, 8], tone: "target" }),
      ),
    ).toEqual({ notes: 0, cells: 0 });
  });
});

const NEXT_STATE = { ...STATE, baseChordDataKey: "BaseChord5" } as const;

const commitsOf = (element: ReactElement, next: ReactElement) => {
  const commits = vi.fn();
  const profiled = (child: ReactElement) => (
    <Profiler id="neck" onRender={commits}>
      {child}
    </Profiler>
  );
  const view = render(profiled(element));
  const before = view.container.textContent;
  commits.mockClear();

  view.rerender(profiled(next));

  return {
    commits: commits.mock.calls.length,
    text: view.container.textContent,
    before,
  };
};

describe("golden rule: the neck is drawn in one pass", { timeout: 30_000 }, () => {
  const changes: [string, ReactElement][] = [
    [
      "another chord and shape",
      <GuitarFretboard
        key="same"
        controller={harnessController}
        state={NEXT_STATE}
        range={RANGE}
        editable={false}
        shapeSelector={false}
      />,
    ],
    ["another fret window", board({}, { start: 3, end: 8 })],
    ["new paint", board({ paint: new Map([["1-8", { tone: "target" }]]) })],
  ];

  it.each(changes)("commits once for %s", (_, next) => {
    expect(commitsOf(board(), next).commits).toBe(1);
  });

  it("shows the new notes in that one commit", () => {
    const view = render(board({}, { start: 3, end: 8 }));
    const fresh = view.container.textContent;
    view.unmount();

    const moved = commitsOf(board(), board({}, { start: 3, end: 8 }));

    expect(moved.text).toBe(fresh);
    expect(moved.text).not.toBe(moved.before);
  });
});

describe("golden rule: a new chord builds nothing again on the strip", { timeout: 30_000 }, () => {
  it("keeps the same position markers", () => {
    const strip = () => [...view.container.querySelectorAll("[data-fb-strip] > *")];
    const view = render(board());
    const before = strip();

    view.rerender(
      <GuitarFretboard
        controller={harnessController}
        state={{ ...NEXT_STATE, unifiedMusicKeysDataKey: "Eb" }}
        range={RANGE}
        editable={false}
        shapeSelector={false}
      />,
    );

    expect(before.length).toBeGreaterThan(0);
    expect(strip()).toHaveLength(before.length);
    expect(strip().every((marker, i) => marker === before[i])).toBe(true);
  });
});
