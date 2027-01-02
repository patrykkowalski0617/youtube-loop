import { describe, expect, it } from "vitest";

import { getGuitarShapeName } from "./getGuitarShapeName";

describe("getGuitarShapeName", () => {
  it("returns an object with guitarShapeNoteName, guitarShapeLabel, and guitarShapeType", () => {
    const result = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "C",
      semitoneOffsetFromMajorRoot: 0,
    });
    expect(result.guitarShapeNoteName).toBeDefined();
    expect(result.guitarShapeLabel).toBeDefined();
    expect(result.guitarShapeType).toBeDefined();
  });

  it("root note in C key at offset 0 is C", () => {
    const { guitarShapeNoteName } = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "C",
      semitoneOffsetFromMajorRoot: 0,
    });
    expect(guitarShapeNoteName).toBe("C");
  });

  it("root note changes when key changes", () => {
    const inC = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "C",
      semitoneOffsetFromMajorRoot: 0,
    });
    const inG = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "G",
      semitoneOffsetFromMajorRoot: 0,
    });
    expect(inC.guitarShapeNoteName).not.toBe(inG.guitarShapeNoteName);
  });

  it("uses flat notation (no '#') for flat-tuned keys such as F", () => {
    const { guitarShapeNoteName } = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "F",
      semitoneOffsetFromMajorRoot: 10,
    });
    expect(guitarShapeNoteName).not.toMatch(/#/);
  });

  it("semitone offset shifts the root note accordingly", () => {
    const offset0 = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "C",
      semitoneOffsetFromMajorRoot: 0,
    });
    const offset2 = getGuitarShapeName({
      guitarShapeDataKey: "major_pent",
      unifiedMusicKeysDataKey: "C",
      semitoneOffsetFromMajorRoot: 2,
    });
    expect(offset0.guitarShapeNoteName).not.toBe(offset2.guitarShapeNoteName);
  });
});
