import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { roleColor } from "#components/ui";
import { chordDialHarness } from "#test/chordDialHarness";

import { useChipTints } from "./useChipTints";

describe("useChipTints", () => {
  it("tints every chip by what its chord does in the key, in the order of the chips", () => {
    const { wrapper } = chordDialHarness("ionian", null, {
      chips: [
        { slot: 0, label: "I", role: "tonic" },
        { slot: 7, label: "V", role: "dominant" },
      ],
    });

    expect(renderHook(useChipTints, { wrapper }).result.current).toEqual([
      roleColor.tonic,
      roleColor.dominant,
    ]);
  });
});
