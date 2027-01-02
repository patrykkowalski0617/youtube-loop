import { describe, expect, it, vi } from "vitest";

import { ignoreThrow } from "./ignoreThrow";

describe("ignoreThrow", () => {
  it("does what it was given", () => {
    const action = vi.fn();
    ignoreThrow(action);

    expect(action).toHaveBeenCalledOnce();
  });

  it("carries on when that fails", () => {
    expect(() => {
      ignoreThrow(() => {
        throw new Error("no such pointer");
      });
    }).not.toThrow();
  });
});
