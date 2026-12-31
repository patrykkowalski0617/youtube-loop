import { describe, expect, it } from "vitest";

import { getChordDegrees } from "./getChordDegrees";

const intervalsOf = (key: Parameters<typeof getChordDegrees>[0]) =>
  getChordDegrees(key).map(({ interval }) => interval);

describe("getChordDegrees", () => {
  it("names every degree of the chord's own scale", () => {
    expect(intervalsOf("BaseChord1")).toEqual([
      "1",
      "9",
      "3",
      "11",
      "5",
      "13",
      "7",
    ]);
  });

  it("flattens the seventh of a dominant chord", () => {
    expect(intervalsOf("BaseChord1_7")).toContain("b7");
    expect(intervalsOf("BaseChord1_7")).not.toContain("7");
  });

  it("places the degrees where the chord sits in the key", () => {
    const fifth = getChordDegrees("BaseChord5");

    expect(fifth.find(({ interval }) => interval === "1")?.physicalIndex).toBe(
      7,
    );
    expect(fifth.find(({ interval }) => interval === "3")?.physicalIndex).toBe(
      11,
    );
  });

  it("calls the root and the fifth perfect consonances", () => {
    const roles = new Map(
      getChordDegrees("BaseChord1").map(({ interval, role }) => [
        interval,
        role,
      ]),
    );

    expect(roles.get("1")).toBe("perfectConsonance");
    expect(roles.get("5")).toBe("perfectConsonance");
    expect(roles.get("3")).toBe("guideTone");
    expect(roles.get("7")).toBe("guideTone");
  });

  it("marks the fourth over a major chord as the note to avoid", () => {
    const roles = new Map(
      getChordDegrees("BaseChord1").map(({ interval, role }) => [
        interval,
        role,
      ]),
    );

    expect(roles.get("11")).toBe("warn");
  });
});
