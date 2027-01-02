import { describe, expect, it } from "vitest";

import { lampState } from "./lampVars";

describe("lampState", () => {
  it("leaves a resting lamp neither lit nor dark", () => {
    expect(lampState(2, null, false)).toEqual({
      "data-lit": undefined,
      "data-dark": undefined,
    });
  });

  it("lights the played slot and darkens the others", () => {
    expect(lampState(7, 7, true)).toEqual({
      "data-lit": "",
      "data-dark": undefined,
    });
    expect(lampState(2, 7, true)).toEqual({
      "data-lit": undefined,
      "data-dark": "",
    });
  });
});
