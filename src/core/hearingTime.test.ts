import { describe, expect, it } from "vitest";

import { hearingMinutes, hearingPaceOf } from "./hearingTime";

describe("hearing time", () => {
  it("learns from every song without jumping to its pace at once", () => {
    const pace = hearingPaceOf(0.5, 250_000, 250);
    expect(pace).toBe(0.75);
    expect(hearingMinutes(320, pace)).toBe(4);
  });

  it("never promises less than a minute", () => {
    expect(hearingMinutes(20, 0.8)).toBe(1);
  });
});
