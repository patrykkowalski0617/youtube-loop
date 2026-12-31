import { describe, expect, it } from "vitest";

import { createFretboardController } from "./createFretboardController";

describe("createFretboardController", () => {
  it("starts silent", () => {
    expect(createFretboardController().getState().playing).toEqual({
      coordinate: null,
      tone: null,
    });
  });

  it("play holds the note and its tone", () => {
    const c = createFretboardController();
    const note = {
      coordinate: [0, 5] as [number, number],
      tone: "chordA" as const,
    };

    c.getState().play(note);

    expect(c.getState().playing).toBe(note);
  });

  it("gives every board its own state", () => {
    const first = createFretboardController();
    const second = createFretboardController();

    first.getState().play({ coordinate: [0, 5], tone: null });

    expect(second.getState().playing.coordinate).toBeNull();
  });
});
