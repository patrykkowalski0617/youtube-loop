import { describe, expect, it } from "vitest";

import { DICTIONARIES } from "@/i18n";

import { rightClickTitle } from "./rightClickTitle";

const { en } = DICTIONARIES;
const { selectOnBar, selectUpToOnBar, selectOnlyOnBar } = en.fragments;

describe("rightClickTitle", () => {
  it("says what a right click would select", () => {
    expect(rightClickTitle(en, { anchorId: null, ids: [] }, "a")).toBe(selectOnBar);
    expect(rightClickTitle(en, { anchorId: "b", ids: [] }, "a")).toBe(selectUpToOnBar);
    expect(rightClickTitle(en, { anchorId: "a", ids: ["a", "b"] }, "a")).toBe(selectOnlyOnBar);
    expect(rightClickTitle(en, { anchorId: "a", ids: [] }, "a")).toBeNull();
  });
});
