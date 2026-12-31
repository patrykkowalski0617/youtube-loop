import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

import type { DiatonicMode } from "#utils";

import { chordDialHarness } from "#test/chordDialHarness";

import { IONIAN_ACTIVE_INDICES } from "./constants";
import { getInitialShift } from "./helpers";
import { ChordDial } from "./ChordDial";
import { DialFace } from "./elements/DialFace";

const setKey = (mode: DiatonicMode = "ionian") => {
  dial = chordDialHarness({ mode });
};

const renderedTexts = () =>
  screen
    .getAllByRole("button")
    .map((button) => button.textContent)
    .filter(Boolean);

const labelsFor = (slots: number[], labels: Record<number, string>) =>
  slots.map((slot) => labels[slot]).filter(Boolean);

let dial = chordDialHarness();

describe("ChordDial", () => {
  it("shows every chord of the tonality and no borrowed one", () => {
    setKey();

    render(<DialFace />, { wrapper: dial.wrapper });

    const { farLabels, outerLabels } = dial.store.getState();
    const texts = renderedTexts();
    const borrowedOnly = Object.values(farLabels).filter(
      (label) => !labelsFor(IONIAN_ACTIVE_INDICES, outerLabels).includes(label),
    );

    expect(texts).toEqual(
      expect.arrayContaining(labelsFor(IONIAN_ACTIVE_INDICES, outerLabels)),
    );
    for (const label of borrowedOnly) {
      expect(texts).not.toContain(label);
    }
  });

  it("swaps in the borrowed chords and keeps the in-key one where there is none", () => {
    setKey("aeolian");

    render(<DialFace />, { wrapper: dial.wrapper });

    act(() => {
      dial.store.getState().setShowsBorrowedChords(true);
    });

    const { farLabels, outerLabels } = dial.store.getState();
    const texts = renderedTexts();
    const uncoveredSlots = IONIAN_ACTIVE_INDICES.filter(
      (slot) => farLabels[slot] === undefined,
    );

    expect(texts).toEqual(expect.arrayContaining(Object.values(farLabels)));
    expect(uncoveredSlots.length).toBeGreaterThan(0);
    expect(texts).toEqual(
      expect.arrayContaining(labelsFor(uncoveredSlots, outerLabels)),
    );
  });

  it("replaces the in-key label on a slot the borrowed set covers", () => {
    setKey("aeolian");

    render(<DialFace />, { wrapper: dial.wrapper });

    const { outerLabels, farLabels } = dial.store.getState();
    const covered = IONIAN_ACTIVE_INDICES.filter(
      (slot) => farLabels[slot] !== undefined,
    );
    const uncovered = IONIAN_ACTIVE_INDICES.filter(
      (slot) => farLabels[slot] === undefined,
    );
    const survivors = new Set([
      ...labelsFor(uncovered, outerLabels),
      ...Object.values(farLabels),
    ]);
    const replaced = labelsFor(covered, outerLabels).filter(
      (label) => !survivors.has(label),
    );

    act(() => {
      dial.store.getState().setShowsBorrowedChords(true);
    });

    const texts = renderedTexts();

    expect(replaced.length).toBeGreaterThan(0);
    for (const label of replaced) {
      expect(texts).not.toContain(label);
    }
  });

  it("names the mode it is handed in the hub", () => {
    const { unmount } = render(<ChordDial musicKey="C" mode="ionian" />);
    expect(screen.queryByText(/^C (Major|Dur)$/)).not.toBeNull();
    unmount();

    render(<ChordDial musicKey="C" mode="aeolian" />);

    expect(screen.queryByText(/^C (Major|Dur)$/)).toBeNull();
    expect(screen.queryByText(/^A (Minor|Moll)$/)).not.toBeNull();
  });

  it("turns the note ring to the key it is handed", () => {
    dial = chordDialHarness({ musicKey: "G" });

    render(<DialFace />, { wrapper: dial.wrapper });

    expect(getInitialShift("G")).not.toBe(getInitialShift("C"));
    expect(dial.store.getState().innerRingShift).toBe(getInitialShift("G"));
  });

  it("asks for the basic mode when diatonic modes are not shown", () => {
    const onModeChange = vi.fn();

    render(<ChordDial musicKey="C" mode="dorian" events={{ onModeChange }} />);

    expect(onModeChange).toHaveBeenCalledWith("aeolian");
  });

  it("asks for major when a bright diatonic mode loses its ring", () => {
    const onModeChange = vi.fn();

    render(<ChordDial musicKey="C" mode="lydian" events={{ onModeChange }} />);

    expect(onModeChange).toHaveBeenCalledWith("ionian");
  });

  it("keeps a diatonic mode when diatonic modes are shown", () => {
    const onModeChange = vi.fn();

    render(
      <ChordDial
        musicKey="C"
        mode="dorian"
        showDiatonicModes
        events={{ onModeChange }}
      />,
    );

    expect(onModeChange).not.toHaveBeenCalled();
  });

  it("asks for the relative mode when the hub is pressed", () => {
    const onModeChange = vi.fn();
    render(<ChordDial musicKey="C" mode="ionian" events={{ onModeChange }} />);

    act(() => screen.getByText(/^C (Major|Dur)$/).click());

    expect(onModeChange).toHaveBeenCalledWith("aeolian");
  });

  it("reports the chord under a pressed chip with the key and mode", () => {
    const onChordPick = vi.fn();
    dial = chordDialHarness(
      { musicKey: "G" },
      {
        onChordPick,
        onChordPreview: vi.fn(),
        onModeChange: vi.fn(),
        onFaceGrab: vi.fn(),
      },
    );
    render(<DialFace />, { wrapper: dial.wrapper });
    const tonicLabel = dial.store.getState().outerLabels[0];

    act(() => screen.getByText(tonicLabel).click());

    expect(onChordPick).toHaveBeenCalledWith({
      musicKey: "G",
      baseChordKey: "BaseChord1",
      mode: "ionian",
    });
  });

  it("gives each dial its own state, so two dials do not turn together", () => {
    setKey();
    render(
      <>
        <ChordDial musicKey="C" mode="ionian" />
        <ChordDial musicKey="C" mode="ionian" />
      </>,
    );
    const inKey = () => screen.queryAllByText(/^(In key|Z tonacji)$/);
    const borrowed = () => screen.queryAllByText(/^(Borrowed|Pożyczone)$/);

    act(() => inKey()[0].click());

    expect(borrowed()).toHaveLength(1);
    expect(inKey()).toHaveLength(1);
  });
});
