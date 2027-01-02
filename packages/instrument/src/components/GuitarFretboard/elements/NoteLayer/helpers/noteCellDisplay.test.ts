import { describe, expect, it } from "vitest";

import type { GeneratedShape } from "#components/GuitarFretboard/hooks";
import {
  noteCellDisplay,
  type NoteCellState,
  type NoteLayerContext,
} from "./noteCellDisplay";

const cell = (overrides: Partial<GeneratedShape> = {}): GeneratedShape =>
  ({
    sharpNoteName: "C",
    flatNoteName: "C",
    octaveNumber: 4,
    isEnharmonic: false,
    noteId: "C-4",
    coordinate: [0, 5],
    isShapeNote: true,
    isAvoidNote: false,
    intervalName: "1",
    keyIntervalName: "1",
    isInKeyTonality: true,
    isAvailableShapeNote: false,
    ...overrides,
  }) as GeneratedShape;

const context = (
  overrides: Partial<NoteLayerContext> = {},
): NoteLayerContext => ({
  isPlaying: false,
  showIntervals: false,
  editable: true,
  shapeHidden: false,
  musicKey: "C",
  ...overrides,
});

const state = (overrides: Partial<NoteCellState> = {}): NoteCellState => ({
  paint: null,
  isInRange: true,
  isActive: false,
  isHovered: false,
  isVisibleString: true,
  isHiddenFingering: false,
  isPlayableChordCell: false,
  ...overrides,
});

describe("noteCellDisplay", () => {
  it("counts a shape note only inside the fret range", () => {
    expect(noteCellDisplay(cell(), context(), state()).isShapeCell).toBe(true);
    expect(
      noteCellDisplay(
        cell(),
        context(),
        state({ isInRange: false }),
      ).isShapeCell,
    ).toBe(false);
  });

  it("counts a key-tonality note only inside the fret range", () => {
    expect(
      noteCellDisplay(
        cell(),
        context(),
        state({ isInRange: false }),
      ).isKeyTonalityCell,
    ).toBe(false);
  });

  it("prefers the interval name when intervals are shown", () => {
    expect(
      noteCellDisplay(cell(), context({ showIntervals: true }), state())
        .noteLabel,
    ).toBe("1");
  });

  it("falls back to the note name when the cell is active", () => {
    expect(
      noteCellDisplay(
        cell(),
        context({ showIntervals: true }),
        state({ isActive: true }),
      ).noteLabel,
    ).toBe("C");
  });

  it("marks a border cell only outside the key and outside learning", () => {
    const candidate = cell({
      isShapeNote: false,
      isInKeyTonality: false,
      isAvailableShapeNote: true,
    });

    expect(noteCellDisplay(candidate, context(), state()).isBorderCell).toBe(
      true,
    );
    expect(
      noteCellDisplay(candidate, context({ editable: false }), state())
        .isBorderCell,
    ).toBe(false);
  });

  it("reports no label when there is no key to name the note in", () => {
    expect(
      noteCellDisplay(cell(), context({ musicKey: null }), state()).noteLabel,
    ).toBeNull();
  });
});

describe("noteCellDisplay — what the cell shows", () => {
  it("renders a painted note the loaded chord does not carry, as a ghost", () => {
    const display = noteCellDisplay(
      cell({ isShapeNote: false }),
      context(),
      state({ paint: { tone: "chordA" } }),
    );

    expect(display.isRendered).toBe(true);
    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).not.toBeNull();
  });

  it("shows a shape note", () => {
    expect(noteCellDisplay(cell(), context(), state()).isNoteVisible).toBe(
      true,
    );
  });

  it("hides a shape note whose fingering is the one being deduplicated away", () => {
    expect(
      noteCellDisplay(cell(), context(), state({ isHiddenFingering: true }))
        .isNoteVisible,
    ).toBe(false);
  });

  it("renders a cell that has nothing to show as an empty fret", () => {
    const silent = cell({ isShapeNote: false, isInKeyTonality: false });

    expect(noteCellDisplay(silent, context(), state()).isRendered).toBe(false);
  });

  it("renders a cell for anything worth drawing, note or mark", () => {
    expect(noteCellDisplay(cell(), context(), state()).isRendered).toBe(true);

    const silent = cell({ isShapeNote: false, isInKeyTonality: false });
    expect(noteCellDisplay(silent, context(), state()).isRendered).toBe(false);
    expect(
      noteCellDisplay(silent, context(), state({ paint: { tone: "target" } }))
        .isRendered,
    ).toBe(true);
    expect(
      noteCellDisplay(silent, context(), state({ paint: { tone: "chordA" } }))
        .isRendered,
    ).toBe(true);
  });

  it("frames a target the shape does not show as the ghost it already was", () => {
    const display = noteCellDisplay(
      cell(),
      context(),
      state({ paint: { tone: "target" }, isHiddenFingering: true }),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).not.toBeNull();
    expect(display.isNoteLabelRendered).toBe(false);
  });

  it("draws a key-tonality cell only on a visible string", () => {
    const inKey = cell({ isShapeNote: false, isInKeyTonality: true });

    expect(noteCellDisplay(inKey, context(), state()).isRendered).toBe(true);
    expect(
      noteCellDisplay(inKey, context(), state({ isVisibleString: false }))
        .isRendered,
    ).toBe(false);
  });
});

describe("noteCellDisplay — the notes of the key the shape leaves out", () => {
  const keyTone = (overrides: Partial<GeneratedShape> = {}) =>
    cell({
      isShapeNote: false,
      isInKeyTonality: true,
      intervalName: null,
      keyIntervalName: "9",
      ...overrides,
    });

  it("labels them with their degree over the base chord", () => {
    const display = noteCellDisplay(
      keyTone(),
      context({ showIntervals: true }),
      state(),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("9");
  });

  it("names them like every other note when intervals are off", () => {
    expect(
      noteCellDisplay(keyTone(), context({ showIntervals: false }), state())
        .ghostLabel,
    ).toBe("C");
  });

  it("leaves the label off a cell that already shows its own note", () => {
    const display = noteCellDisplay(cell(), context(), state());

    expect(display.isGhostNote).toBe(false);
    expect(display.ghostLabel).toBeNull();
  });

  it("labels a shape note whose fingering was deduplicated away", () => {
    const display = noteCellDisplay(
      cell({ keyIntervalName: "1" }),
      context({ showIntervals: true }),
      state({ isHiddenFingering: true }),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("1");
  });

  it("steps aside for an active note", () => {
    expect(
      noteCellDisplay(
        keyTone(),
        context(),
        state({ isActive: true }),
      ).isGhostNote,
    ).toBe(false);
  });

  it("keeps its own label under a target's frame", () => {
    const display = noteCellDisplay(
      keyTone(),
      context({ showIntervals: true }),
      state({ paint: { tone: "target" } }),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("9");
  });

  it("keeps its own label under a start note's frame", () => {
    const display = noteCellDisplay(
      keyTone(),
      context({ showIntervals: true }),
      state({ paint: { tone: "start" } }),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("9");
  });

  it("keeps its own label under a run note's frame", () => {
    const display = noteCellDisplay(
      keyTone(),
      context({ showIntervals: true }),
      state({ paint: { tone: "chordA" } }),
    );

    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("9");
  });

  it("never appears together with the note label", () => {
    const cases: NoteCellState[] = [
      state(),
      state({ isHiddenFingering: true }),
      state({ paint: { tone: "target" } }),
      state({ paint: { tone: "start" } }),
    ];

    cases.forEach((cellState) => {
      const display = noteCellDisplay(keyTone(), context(), cellState);

      expect(display.isGhostNote && display.isNoteLabelRendered).toBe(false);
    });
  });

  it("stays off a hidden string", () => {
    expect(
      noteCellDisplay(keyTone(), context(), state({ isVisibleString: false }))
        .isGhostNote,
    ).toBe(false);
  });

  it("stays outside the fret range", () => {
    expect(
      noteCellDisplay(keyTone({ coordinate: [0, 20] }), context(), state({ isInRange: false }))
        .isGhostNote,
    ).toBe(false);
  });

  it("dirties an avoid note of the key", () => {
    expect(
      noteCellDisplay(keyTone({ isAvoidNote: true }), context(), state())
        .isGhostAvoidNote,
    ).toBe(true);
  });

  it("leaves the avoid tint to the note itself where the shape is shown", () => {
    const display = noteCellDisplay(
      cell({ isAvoidNote: true }),
      context(),
      state(),
    );

    expect(display.isGhostAvoidNote).toBe(false);
    expect(display.isAvoidNote).toBe(true);
  });

  it("keeps the shape avoid tint off a cell outside the shape", () => {
    expect(
      noteCellDisplay(keyTone({ isAvoidNote: true }), context(), state())
        .isAvoidNote,
    ).toBe(false);
  });
});

describe("noteCellDisplay — the chord-only bead, where the shape is hidden", () => {
  const blind = context({
    shapeHidden: true,
    editable: false,
    showIntervals: true,
  });

  it("draws a shape note as a ghost like any other note of the key", () => {
    const display = noteCellDisplay(cell(), blind, state());

    expect(display.isNoteVisible).toBe(false);
    expect(display.isGhostNote).toBe(true);
    expect(display.ghostLabel).toBe("1");
  });

  it("still draws it solid on every other bead", () => {
    const display = noteCellDisplay(cell(), context(), state());

    expect(display.isNoteVisible).toBe(true);
    expect(display.isGhostNote).toBe(false);
  });

});

describe("noteCellDisplay under the pointer of a pitch", () => {
  const outside = cell({ isShapeNote: false, isInKeyTonality: false });

  it("draws the capsule where the neck shows none", () => {
    const display = noteCellDisplay(
      outside,
      context({ showIntervals: true }),
      state({ isHovered: true, isInRange: false }),
    );

    expect(display.isRendered).toBe(true);
    expect(display.isNoteLabelRendered).toBe(true);
    expect(display.isNoteLabelVisible).toBe(true);
    expect(display.noteLabel).toBe("C");
  });

  it("leaves a capsule that is already there as it is", () => {
    const resting = noteCellDisplay(
      cell(),
      context({ showIntervals: true }),
      state(),
    );

    expect(
      noteCellDisplay(
        cell(),
        context({ showIntervals: true }),
        state({ isHovered: true }),
      ),
    ).toEqual(resting);
  });
});
