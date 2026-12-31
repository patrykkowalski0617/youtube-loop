import { describe, expect, it } from "vitest";

import {
  DEGREES_PER_POSITION,
  FAR_PHYSICAL_INDEX_TO_BASE_CHORD,
  OUTER_PHYSICAL_INDEX_TO_BASE_CHORD,
  UNIFIED_KEYS_ORDERED,
} from "./constants";
import {
  baseChordKeyForSlot,
  chipAngleOf,
  chordPickFor,
  easeInOut,
  getInitialShift,
} from "./helpers";

describe("getInitialShift", () => {
  it("puts C at the top of the ring", () => {
    expect(getInitialShift("C")).toBe(0);
  });

  it("shifts by the key's place in the ring order", () => {
    expect(getInitialShift("G")).toBe(UNIFIED_KEYS_ORDERED.indexOf("G"));
    expect(getInitialShift("Eb")).toBe(UNIFIED_KEYS_ORDERED.indexOf("Eb"));
  });

  it("falls back to no shift when no key is chosen yet", () => {
    expect(getInitialShift(null)).toBe(0);
  });
});

describe("baseChordKeyForSlot", () => {
  it("reads the chord of the tonality", () => {
    expect(baseChordKeyForSlot(0, false)).toBe("BaseChord1");
  });

  it("prefers the borrowed chord when there is one", () => {
    expect(baseChordKeyForSlot(0, true)).toBe("BaseChord1_7");
  });

  it("keeps the chord of the tonality where nothing is borrowed", () => {
    expect(baseChordKeyForSlot(2, true)).toBe(baseChordKeyForSlot(2, false));
  });

  it("has no chord on a slot the ring never fills", () => {
    expect(baseChordKeyForSlot(1, false)).toBeUndefined();
  });
});

describe("chipAngleOf", () => {
  it("sits a chip on its slot until the animation says otherwise", () => {
    expect(chipAngleOf({}, 4, 4)).toBe(4 * DEGREES_PER_POSITION);
  });

  it("follows the animation once it is running", () => {
    expect(chipAngleOf({ 4: 97.5 }, 4, 4)).toBe(97.5);
  });
});

describe("easeInOut", () => {
  it("starts still and ends still", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
  });

  it("is halfway across at half the time", () => {
    expect(easeInOut(0.5)).toBe(0.5);
  });

  it("moves slower at the ends than in the middle", () => {
    expect(easeInOut(0.1)).toBeLessThan(0.1);
    expect(easeInOut(0.9)).toBeGreaterThan(0.9);
  });
});

describe("chordPickFor", () => {
  const G_SHIFT = UNIFIED_KEYS_ORDERED.indexOf("G");
  const THIRD_SLOT = 4;

  it("names the key the ring is turned to and the chord under the chip", () => {
    expect(chordPickFor(0, false, G_SHIFT, "ionian")).toEqual({
      musicKey: "G",
      baseChordKey: "BaseChord1",
      mode: "ionian",
    });
  });

  it("reads the chord of the mode it is in", () => {
    expect(chordPickFor(THIRD_SLOT, false, 0, "ionian").baseChordKey).toBe(
      "BaseChord3",
    );
    expect(chordPickFor(THIRD_SLOT, false, 0, "aeolian").baseChordKey).toBe(
      "BaseChord3Ph",
    );
  });

  it("reads the borrowed chord from the far ring", () => {
    const borrowed = Object.entries(FAR_PHYSICAL_INDEX_TO_BASE_CHORD).filter(
      ([slot, chord]) => chord !== OUTER_PHYSICAL_INDEX_TO_BASE_CHORD[+slot],
    );

    expect(borrowed.length).toBeGreaterThan(0);
    for (const [slot, chord] of borrowed) {
      expect(chordPickFor(+slot, true, 0, "ionian").baseChordKey).toBe(chord);
    }
  });
});
