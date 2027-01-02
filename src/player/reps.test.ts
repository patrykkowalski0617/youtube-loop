import { describe, expect, it } from "vitest";

import { armReps, countPass, repsSpent } from "./reps";
import { playerState, updateSettings } from "./store";

describe("reps", () => {
  it("counts down from the chosen number and stops at zero", () => {
    updateSettings({ loopReps: 2, speedEnabled: false });
    armReps();
    expect(playerState().repsLeft).toBe(2);
    countPass();
    expect(repsSpent()).toBe(false);
    countPass();
    countPass();
    expect(playerState().repsLeft).toBe(0);
    expect(repsSpent()).toBe(true);
  });
});
