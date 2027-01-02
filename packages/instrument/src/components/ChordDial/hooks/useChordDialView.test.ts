import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";

import { useChordDialView } from "./useChordDialView";

describe("useChordDialView", () => {
  it("hands over the view of the dial around it", () => {
    const { view, wrapper } = chordDialHarness();

    expect(renderHook(useChordDialView, { wrapper }).result.current).toBe(view);
  });

  it("says so when there is no dial around it", () => {
    expect(() => renderHook(useChordDialView)).toThrow("outside a ChordDial");
  });
});
