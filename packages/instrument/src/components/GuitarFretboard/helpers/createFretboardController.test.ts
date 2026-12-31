import { describe, expect, it } from "vitest";

import type { NoteBufferPayload } from "../types";
import { createFretboardController } from "./createFretboardController";

const payload = (duplicateNoteId: string): NoteBufferPayload => ({
  grid: [],
  paint: new Map(),
  hiddenKeys: new Set(),
  baseChordKeys: new Set(),
  playableChordKeys: new Set(),
  duplicateNoteId,
});

const front = (c: ReturnType<typeof createFretboardController>) => {
  const s = c.getState();
  return s.frontIsA ? s.bufferA : s.bufferB;
};

const back = (c: ReturnType<typeof createFretboardController>) => {
  const s = c.getState();
  return s.frontIsA ? s.bufferB : s.bufferA;
};

describe("createFretboardController", () => {
  it("starts with buffer A in front and both buffers empty", () => {
    const c = createFretboardController();
    const s = c.getState();
    expect(s.frontIsA).toBe(true);
    expect(s.bufferA.grid).toEqual([]);
    expect(s.bufferB.grid).toEqual([]);
    expect(s.bufferA.duplicateNoteId).toBeNull();
  });

  it("show paints the front buffer and leaves the back one alone", () => {
    const c = createFretboardController();
    c.getState().show(payload("shown"));
    expect(front(c).duplicateNoteId).toBe("shown");
    expect(back(c).duplicateNoteId).toBeNull();
  });

  it("prepare paints the back buffer without changing what is in front", () => {
    const c = createFretboardController();
    c.getState().show(payload("current"));
    c.getState().prepare(payload("next"));
    expect(front(c).duplicateNoteId).toBe("current");
    expect(back(c).duplicateNoteId).toBe("next");
  });

  it("reveal brings the prepared buffer to the front", () => {
    const c = createFretboardController();
    c.getState().show(payload("current"));
    c.getState().prepare(payload("next"));
    c.getState().reveal();
    expect(front(c).duplicateNoteId).toBe("next");
    expect(back(c).duplicateNoteId).toBe("current");
  });

  it("show and prepare follow the swapped front after a reveal", () => {
    const c = createFretboardController();
    c.getState().reveal();
    c.getState().show(payload("front"));
    c.getState().prepare(payload("back"));
    expect(c.getState().bufferB.duplicateNoteId).toBe("front");
    expect(c.getState().bufferA.duplicateNoteId).toBe("back");
  });

  it("gives every board its own state", () => {
    const first = createFretboardController();
    const second = createFretboardController();
    first.getState().show(payload("first"));
    first.getState().reveal();
    expect(second.getState().frontIsA).toBe(true);
    expect(front(second).duplicateNoteId).toBeNull();
  });

  it("notifies a frontIsA subscriber only when the front changes", () => {
    const c = createFretboardController();
    const seen: boolean[] = [];
    c.subscribe((s) => s.frontIsA, (v) => seen.push(v));
    c.getState().prepare(payload("next"));
    c.getState().reveal();
    c.getState().show(payload("again"));
    c.getState().reveal();
    expect(seen).toEqual([false, true]);
  });

  it("starts silent", () => {
    expect(createFretboardController().getState().playing).toEqual({
      coordinate: null,
      tone: null,
    });
  });

  it("play holds the note, and its tone without touching the buffers", () => {
    const c = createFretboardController();
    c.getState().show(payload("shown"));
    const note = {
      coordinate: [0, 5] as [number, number],
      tone: "chordA" as const,
    };

    c.getState().play(note);

    expect(c.getState().playing).toBe(note);
    expect(front(c).duplicateNoteId).toBe("shown");
    expect(c.getState().frontIsA).toBe(true);
  });
});
