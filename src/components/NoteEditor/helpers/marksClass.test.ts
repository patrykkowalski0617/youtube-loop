import { describe, expect, it } from "vitest";

import { marksClass } from "./marksClass";

const NONE = { current: false, selected: false, hovered: false, draft: null, editingHere: false };

describe("marksClass", () => {
  it("gives the base alone when nothing marks the fragment", () => {
    expect(marksClass("bar", NONE)).toBe("bar");
  });

  it.each([
    [{ current: true }, "bar current"],
    [{ selected: true }, "bar selected"],
    [{ draft: "" }, "bar being-edited"],
    [{ hovered: true }, "bar hovered"],
  ])("gives each mark its own class: %o", (mark, expected) => {
    expect(marksClass("bar", { ...NONE, ...mark })).toBe(expected);
  });

  it("keeps the classes in a fixed order", () => {
    const all = { ...NONE, current: true, selected: true, hovered: true, draft: "x" };
    expect(marksClass("bar", all)).toBe("bar current selected being-edited hovered");
  });
});
