import { describe, expect, it } from "vitest";

import { defaultVideoSettings } from "@/core";

import { tempoLabel } from "./tempoLabel";

const ramp = {
  ...defaultVideoSettings(),
  constEnabled: false,
  speedEnabled: true,
  speedStart: 0.5,
  speedTarget: 0.9,
};

describe("tempoLabel", () => {
  it("names the one tempo of a fixed speed", () => {
    const fixed = { ...ramp, constEnabled: true, speedEnabled: false, constSpeed: 0.75 };
    expect(tempoLabel(fixed, true, 0.6)).toBe("0.75×");
  });

  it("gives both ends of a ramp, and the tempo reached while it plays", () => {
    expect(tempoLabel(ramp, false, 0.6)).toBe("0.50→0.90");
    expect(tempoLabel(ramp, true, 0.6)).toBe("0.60×");
  });

  it("is the full tempo when none is set", () => {
    expect(tempoLabel({ ...ramp, speedEnabled: false }, true, 0.6)).toBe("1.00×");
  });
});
