import { describe, expect, it } from "vitest";

import { splitLabelAtParenthesis } from "./splitLabelAtParenthesis";

describe("splitLabelAtParenthesis", () => {
  it("puts the bracketed name on its own line", () => {
    expect(splitLabelAtParenthesis("Minor (Aeolian)")).toEqual({
      head: "Minor",
      parenthetical: "(Aeolian)",
    });
  });

  it("leaves a label without brackets on one line", () => {
    expect(splitLabelAtParenthesis("Dorian")).toEqual({
      head: "Dorian",
      parenthetical: null,
    });
  });

  it("keeps a multi-word name together", () => {
    expect(splitLabelAtParenthesis("Dur naturalny (Ionian)").head).toBe(
      "Dur naturalny",
    );
  });

  it("trims the space the break replaces", () => {
    const { head, parenthetical } = splitLabelAtParenthesis("Major  (Ionian)");

    expect(head.endsWith(" ")).toBe(false);
    expect(parenthetical?.startsWith(" ")).toBe(false);
  });
});
