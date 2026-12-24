import { describe, expect, it } from "vitest";

import { joinClasses } from "./classNames";

describe("joinClasses", () => {
  it("keeps the names that apply, in order", () => {
    expect(joinClasses("row", false, "current", false, "hovered")).toBe("row current hovered");
  });

  it("gives the base alone when nothing else applies", () => {
    expect(joinClasses("row", false)).toBe("row");
  });
});
