import { describe, expect, it } from "vitest";

import { markColor } from "#components/ui";
import { splitTones } from "./splitTones";

const painted = (up: boolean, next: "start" | "target") =>
  splitTones({ tone: "start", second: "target", arrow: { tone: next, up } });

describe("splitTones", () => {
  it("puts the arrow's colour on top when it points up", () => {
    const split = painted(true, "target");

    expect(split?.topColor).toBe(markColor.target);
    expect(split?.bottomColor).toBe(markColor.start);
  });

  it("puts the arrow's colour underneath when it points down", () => {
    const split = painted(false, "target");

    expect(split?.topColor).toBe(markColor.start);
    expect(split?.bottomColor).toBe(markColor.target);
  });

  it("gives the other half to the tone the arrow does not point to", () => {
    const split = painted(true, "start");

    expect(split?.topColor).toBe(markColor.start);
    expect(split?.bottomColor).toBe(markColor.target);
  });

  it("points the arrow the way it was asked, in its own colour", () => {
    expect(painted(true, "start")?.arrow).toEqual({
      color: markColor.start,
      pointsUp: true,
    });
    expect(painted(false, "target")?.arrow).toEqual({
      color: markColor.target,
      pointsUp: false,
    });
  });

  it("keeps the tones in their own order without an arrow", () => {
    const split = splitTones({ tone: "start", second: "target" });

    expect(split?.arrow).toBeNull();
    expect(split?.topColor).toBe(markColor.start);
    expect(split?.bottomColor).toBe(markColor.target);
  });

  it("does not split a single tone, arrow or not", () => {
    expect(
      splitTones({ tone: "start", arrow: { tone: "target", up: true } }),
    ).toBeNull();
  });
});
