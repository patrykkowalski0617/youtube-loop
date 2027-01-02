import { describe, expect, it } from "vitest";

import { color, dimTone, runToneColor } from "./tokens";

describe("dimTone", () => {
  it("dims the tone into the background instead of letting it go translucent", () => {
    const dimmed = dimTone(runToneColor.chordA);

    expect(dimmed).toContain(color.bg);
    expect(dimmed).not.toContain("transparent");
  });

  it("dims the tone in place, so a repainted custom property still reaches it", () => {
    expect(dimTone(runToneColor.chordA)).toContain(runToneColor.chordA);
  });
});
