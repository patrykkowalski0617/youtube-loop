import { describe, expect, it } from "vitest";

import { newId } from "./ids";

describe("newId", () => {
  it("starts with the prefix and differs every time", () => {
    const ids = Array.from({ length: 50 }, () => newId("f"));
    expect(ids.every((id) => /^f[0-9a-z]{9,}$/.test(id))).toBe(true);
    expect(new Set(ids).size).toBeGreaterThan(45);
  });
});
