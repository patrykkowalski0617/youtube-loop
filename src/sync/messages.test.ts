import { describe, expect, it } from "vitest";

import { SYNC_MESSAGE, unconfiguredState } from "./messages";

describe("sync messages", () => {
  it("have types that differ from each other", () => {
    const types = Object.values(SYNC_MESSAGE);
    expect(new Set(types).size).toBe(types.length);
  });

  it("start from a state nobody else can change", () => {
    unconfiguredState().lastError = "changed";
    expect(unconfiguredState().lastError).toBeNull();
  });
});
