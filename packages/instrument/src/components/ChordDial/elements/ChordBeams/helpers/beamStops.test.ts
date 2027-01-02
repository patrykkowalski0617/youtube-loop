import { describe, expect, it } from "vitest";

import type { BeamStop, BeamTint } from "../constants";

import { hotCore, warmCore } from "./beamColours";
import { stopColour } from "./beamStops";

const stopOf = (tint: BeamTint) => ({ tint }) as BeamStop;

describe("stopColour", () => {
  it("gives each part of the beam its own share of the tint", () => {
    expect(stopColour(stopOf("hot"), "red")).toBe(hotCore("red"));
    expect(stopColour(stopOf("warm"), "red")).toBe(warmCore("red"));
  });

  it("leaves the tint as it is everywhere else", () => {
    expect(stopColour(stopOf("plain"), "red")).toBe("red");
  });
});
