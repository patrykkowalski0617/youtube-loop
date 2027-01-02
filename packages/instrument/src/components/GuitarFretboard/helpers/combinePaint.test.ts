import { describe, expect, it } from "vitest";

import { combinePaint } from "./combinePaint";

describe("combinePaint", () => {
  it("passes on the one layer that paints the cell", () => {
    expect(combinePaint({ tone: "chordA" }, null)).toEqual({ tone: "chordA" });
    expect(combinePaint(null, { tone: "target" })).toEqual({ tone: "target" });
    expect(combinePaint(null, null)).toBeNull();
  });

  it("splits a live start with the buffer's tone and keeps its arrow", () => {
    const arrow = { tone: "target" as const, up: true };

    expect(combinePaint({ tone: "start", arrow }, { tone: "target" })).toEqual({
      tone: "start",
      second: "target",
      arrow,
    });
  });

  it("puts the buffer's target over a live run tone", () => {
    expect(combinePaint({ tone: "chordB" }, { tone: "target" })).toEqual({
      tone: "target",
    });
  });

  it("keeps a live target as it is", () => {
    const live = { tone: "target" as const };

    expect(combinePaint(live, { tone: "target" })).toBe(live);
  });
});
