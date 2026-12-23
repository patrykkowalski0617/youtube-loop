import { describe, expect, it } from "vitest";

import { findShortcut, type KeyPress, SHORTCUTS } from "./shortcuts";

const press = (code: string, mods: Partial<Omit<KeyPress, "code">> = {}): KeyPress => ({
  code,
  ctrl: false,
  shift: false,
  alt: false,
  ...mods,
});

describe("findShortcut", () => {
  it("maps each plain key to its action", () => {
    expect(findShortcut(press("Space"))).toBe("playFromStart");
    expect(findShortcut(press("KeyR"))).toBe("toggleLoop");
    expect(findShortcut(press("KeyA"))).toBe("addFragment");
    expect(findShortcut(press("BracketLeft"))).toBe("setStart");
    expect(findShortcut(press("BracketRight"))).toBe("setEnd");
  });

  it("tells undo from redo by the modifiers", () => {
    expect(findShortcut(press("KeyZ", { ctrl: true }))).toBe("undo");
    expect(findShortcut(press("KeyZ", { ctrl: true, shift: true }))).toBe("redo");
    expect(findShortcut(press("KeyY", { ctrl: true }))).toBe("redo");
  });

  it("requires the modifiers to match exactly", () => {
    expect(findShortcut(press("KeyZ"))).toBeNull();
    expect(findShortcut(press("KeyR", { shift: true }))).toBeNull();
    expect(findShortcut(press("Space", { ctrl: true }))).toBeNull();
  });

  it("never answers a chord held with Alt", () => {
    expect(findShortcut(press("Space", { alt: true }))).toBeNull();
  });

  it("leaves YouTube's own keys alone", () => {
    for (const code of ["KeyK", "KeyJ", "KeyL", "KeyF", "KeyM", "Digit0", "ArrowLeft", "Comma"]) {
      expect(findShortcut(press(code))).toBeNull();
    }
  });

  it("gives every action exactly one entry", () => {
    const actions = SHORTCUTS.map((s) => s.action);
    expect(new Set(actions).size).toBe(actions.length);
  });
});
