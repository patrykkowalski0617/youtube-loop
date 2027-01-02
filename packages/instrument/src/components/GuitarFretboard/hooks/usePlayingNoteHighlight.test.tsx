import { afterEach, describe, expect, it } from "vitest";

import { useRef } from "react";

import { act, render } from "@testing-library/react";

import { markToneColor, PLAYED_TONE_PROPERTY } from "#components/ui";
import type { FretboardCoordinate } from "#data";
import { createFretboardController } from "../helpers/createFretboardController";
import type { NoteBufferPayload, NoteTone } from "../types";

import { usePlayingNoteHighlight } from "./usePlayingNoteHighlight";

const controller = createFretboardController();

const payload = (): NoteBufferPayload => ({
  grid: [],
  paint: new Map(),
  hiddenKeys: new Set(),
  baseChordKeys: new Set(),
  playableChordKeys: new Set(),
  duplicateNoteId: null,
});

const BUFFER = payload();

function Board({ buffer = BUFFER }: { buffer?: NoteBufferPayload }) {
  const rootRef = useRef<HTMLDivElement>(null);
  usePlayingNoteHighlight(controller, rootRef, buffer);
  return (
    <div ref={rootRef}>
      <div data-note-cell="0-5" />
      <div data-note-cell="0-5" />
      <div data-note-cell="1-7" />
    </div>
  );
}

function TwoBoards() {
  const rootRef = useRef<HTMLDivElement>(null);
  usePlayingNoteHighlight(controller, rootRef, BUFFER);
  return (
    <>
      <div ref={rootRef} data-board="own">
        <div data-note-cell="0-5" />
      </div>
      <div data-board="other">
        <div data-note-cell="0-5" />
      </div>
    </>
  );
}

const play = (coordinate: FretboardCoordinate | null, tone: NoteTone | null = null) => {
  act(() => {
    controller.getState().play({ coordinate, tone });
  });
};

const lit = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[data-playing]")).map((el) =>
    el.getAttribute("data-note-cell"),
  );

const marked = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[data-playing-mark]")).map((el) =>
    el.getAttribute("data-playing-mark"),
  );

describe("usePlayingNoteHighlight", () => {
  afterEach(() => {
    play(null);
  });

  it("says which chord is playing the note it lights", () => {
    const { container } = render(<Board />);

    play([0, 5], "chordA");

    expect(marked(container)).toEqual(["chordA", "chordA"]);
  });

  it("hands the cell the colour of the chord that is playing it", () => {
    const { container } = render(<Board />);

    play([0, 5], "target");
    const cell = container.querySelector<HTMLElement>('[data-note-cell="0-5"]');

    expect(cell?.style.getPropertyValue(PLAYED_TONE_PROPERTY)).toBe(markToneColor.target);
  });

  it("repaints the same cell when the next strike belongs to another chord", () => {
    const { container } = render(<Board />);

    play([0, 5], "chordA");
    play([0, 5], "target");

    expect(marked(container)).toEqual(["target", "target"]);
  });

  it("takes the chord off the cell when the note stops", () => {
    const { container } = render(<Board />);

    play([0, 5], "chordA");
    play(null);

    expect(marked(container)).toEqual([]);
  });

  it("lights an unmarked note without claiming a chord for it", () => {
    const { container } = render(<Board />);

    play([1, 7]);

    expect(lit(container)).toEqual(["1-7"]);
    expect(marked(container)).toEqual([]);
  });

  it("lights the played coordinate in every cell that holds it", () => {
    const { container } = render(<Board />);

    play([0, 5]);

    expect(lit(container)).toEqual(["0-5", "0-5"]);
  });

  it("clears the previous coordinate when the note moves", () => {
    const { container } = render(<Board />);

    play([0, 5]);
    play([1, 7]);

    expect(lit(container)).toEqual(["1-7"]);
  });

  it("clears everything when nothing is playing", () => {
    const { container } = render(<Board />);

    play([1, 7]);
    play(null);

    expect(lit(container)).toEqual([]);
  });

  it("re-asserts the highlight after the notes repaint", () => {
    const { container, rerender } = render(<Board />);

    play([1, 7]);
    container.querySelectorAll("[data-playing]").forEach((el) => {
      el.removeAttribute("data-playing");
    });

    rerender(<Board buffer={payload()} />);

    expect(lit(container)).toEqual(["1-7"]);
  });

  it("leaves nothing lit once unmounted", () => {
    const { container, unmount } = render(<Board />);

    play([0, 5]);
    unmount();

    expect(container.querySelectorAll("[data-playing]")).toHaveLength(0);
  });

  it("lights only the cells of its own board", () => {
    const { container } = render(<TwoBoards />);

    play([0, 5], "chordA");

    expect(container.querySelectorAll('[data-board="own"] [data-playing]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-board="other"] [data-playing]')).toHaveLength(0);
  });

  it("leaves the note lit when something other than the notes changes", () => {
    const { container } = render(<Board />);

    play([1, 7]);
    container.querySelectorAll("[data-playing]").forEach((el) => {
      el.removeAttribute("data-playing");
    });
    act(() => {
      controller.setState({});
    });

    expect(lit(container)).toEqual([]);
  });
});
