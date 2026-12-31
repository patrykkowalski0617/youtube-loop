import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";

import type { ChordDialEventsApi } from "../hooks";

import { DialFace } from "./DialFace";

const renderDial = (faceGrabbable: boolean) => {
  const onFaceGrab = vi.fn();
  const events: ChordDialEventsApi = {
    onChordPick: () => {},
    onChordPreview: () => {},
    onModeChange: () => {},
    onFaceGrab,
  };
  const dial = chordDialHarness({ faceGrabbable }, events);
  const { container } = render(<DialFace />, { wrapper: dial.wrapper });
  const face = container.querySelector<HTMLElement>("[data-dial-face]")!;
  return { onFaceGrab, face, container };
};

const press = (element: Element, button = 0) =>
  fireEvent.pointerDown(element, { button });

describe("DialFace grab", () => {
  it("reports a primary press on the face itself", () => {
    const { onFaceGrab, face } = renderDial(true);

    press(face);

    expect(onFaceGrab).toHaveBeenCalledTimes(1);
    expect(onFaceGrab.mock.calls[0][0].type).toBe("pointerdown");
  });

  it("reports nothing for a press with any other button", () => {
    const { onFaceGrab, face } = renderDial(true);

    press(face, 1);
    press(face, 2);

    expect(onFaceGrab).not.toHaveBeenCalled();
  });

  it("reports nothing from a chord chip, the note ring, a note, the mode pointer, the hub or the borrowed switch", () => {
    const { onFaceGrab, face, container } = renderDial(true);
    const buttons = screen.getAllByRole("button");
    const pointer = container.querySelector("[title]")!;
    const noteRing = face.querySelector("[data-note-ring]");
    const notes = noteRing ? [...noteRing.children] : [];

    for (const control of [...buttons, pointer, ...(noteRing ? [noteRing] : []), ...notes]) {
      press(control);
    }

    expect(buttons.length).toBeGreaterThan(2);
    expect(noteRing).not.toBeNull();
    expect(onFaceGrab).not.toHaveBeenCalled();
  });

  it("is not grabbable without a handler", () => {
    const { onFaceGrab, face } = renderDial(false);

    press(face);

    expect(face).not.toHaveAttribute("data-grabbable");
    expect(onFaceGrab).not.toHaveBeenCalled();
  });

  it("is marked grabbable with a handler", () => {
    const { face } = renderDial(true);

    expect(face).toHaveAttribute("data-grabbable");
  });
});
