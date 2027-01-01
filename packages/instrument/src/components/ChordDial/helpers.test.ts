import { describe, expect, it } from "vitest";

import { readDial } from "./helpers";

const DOMINANT_SLOT = 7;
const MEDIANT_SLOT = 4;

const labelAt = (reading: ReturnType<typeof readDial>, slot: number) =>
  reading.chips.find((chip) => chip.slot === slot)?.label;

describe("readDial", () => {
  it("lights the function of the chord that plays and names it", () => {
    const reading = readDial("C", "ionian", {
      musicKey: "C",
      baseChordKey: "BaseChord5",
    });

    expect(reading.litSlot).toBe(DOMINANT_SLOT);
    expect(reading.chordName).toBe("G7");
    expect(reading.tonic).toBe("C");
  });

  it("names the scale from its own tonic, not from the major key", () => {
    expect(readDial("Db", "aeolian", null).tonic).toBe("Bb");
    expect(readDial("C", "dorian", null).tonic).toBe("D");
  });

  it("shows a chord from a variant of the key as what it is", () => {
    const diatonic = readDial("Db", "aeolian", null);
    const harmonic = readDial("Db", "ionian", {
      musicKey: "Db",
      baseChordKey: "BaseChord3Ph",
    });

    expect(harmonic.litSlot).toBe(MEDIANT_SLOT);
    expect(harmonic.chordName).toBe("F7");
    expect(labelAt(harmonic, MEDIANT_SLOT)).toBe("III");
    expect(labelAt(diatonic, DOMINANT_SLOT)).toBeDefined();
  });

  it("places a chord saved under another key by its sound", () => {
    const reading = readDial("C", "ionian", {
      musicKey: "G",
      baseChordKey: "BaseChord6",
    });

    expect(reading.litSlot).toBe(MEDIANT_SLOT);
    expect(reading.chordName).toBe("Em7");
  });

  it("lights nothing where the key has no such chord", () => {
    const reading = readDial("C", "ionian", {
      musicKey: "D",
      baseChordKey: "BaseChord1",
    });

    expect(reading.litSlot).toBeNull();
    expect(reading.chordName).toBe("DM7");
  });

  it("claims no scale while the key is unknown", () => {
    const reading = readDial(null, "ionian", null);

    expect(reading.tonic).toBeNull();
    expect(reading.litSlot).toBeNull();
    expect(reading.chordName).toBeNull();
  });
});
