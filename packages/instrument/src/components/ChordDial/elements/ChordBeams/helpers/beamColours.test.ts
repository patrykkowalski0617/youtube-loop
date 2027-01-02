import { describe, expect, it } from "vitest";

import { hotCore, warmCore } from "./beamColours";

const shareOf = (blend: string) => Number(/var\(--tint\) (\d+)%/.exec(blend)?.[1]);

describe("the core of a beam", () => {
  it("mixes the tint with the text colour", () => {
    expect(hotCore("red")).toMatch(/^color-mix\(in oklab, red \d+%, var\(--foreground\)\)$/);
  });

  it("keeps less of the tint where it is hottest", () => {
    expect(shareOf(hotCore("var(--tint)"))).toBeLessThan(shareOf(warmCore("var(--tint)")));
  });

  it("does not mistake one tint for another", () => {
    expect(hotCore("red")).not.toBe(hotCore("blue"));
    expect(hotCore("red")).toBe(hotCore("red"));
  });
});
