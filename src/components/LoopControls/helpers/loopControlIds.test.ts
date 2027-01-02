import { describe, expect, it } from "vitest";

import { loopControlIds, modeRadioId } from "./loopControlIds";

describe("the ids of the loop controls", () => {
  it("are all different, the modes' included", () => {
    const ids = [...Object.values(loopControlIds), ...["off", "fixed", "ramp"].map(modeRadioId)];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
