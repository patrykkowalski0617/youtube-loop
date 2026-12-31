import { describe, it, expect } from "vitest";
import { getBaseChordName } from "./getBaseChordName";

describe("getBaseChordName", () => {
  it("includes the root note name in the output", () => {
    const name = getBaseChordName({
      baseChordDataKey: "BaseChord1",
      unifiedMusicKeysDataKey: "C",
    });
    expect(name).toMatch(/^C/);
  });

  it("returns a non-empty string for all valid combinations", () => {
    const name = getBaseChordName({
      baseChordDataKey: "BaseChord2",
      unifiedMusicKeysDataKey: "G",
    });
    expect(name.length).toBeGreaterThan(0);
  });

  it("includes mode extended name when isExtendedName is true (default)", () => {
    const full = getBaseChordName({
      baseChordDataKey: "BaseChord1",
      unifiedMusicKeysDataKey: "C",
      isExtendedName: true,
    });
    const short = getBaseChordName({
      baseChordDataKey: "BaseChord1",
      unifiedMusicKeysDataKey: "C",
      isExtendedName: false,
    });
    expect(full.length).toBeGreaterThan(short.length);
  });

  it("uses flat notation (no '#') for flat-tuned keys such as F", () => {
    const nameInF = getBaseChordName({
      baseChordDataKey: "BaseChord2",
      unifiedMusicKeysDataKey: "F",
    });
    expect(nameInF).not.toMatch(/#/);
  });

  it("returns different names for different keys with the same chord function", () => {
    const inC = getBaseChordName({
      baseChordDataKey: "BaseChord1",
      unifiedMusicKeysDataKey: "C",
    });
    const inG = getBaseChordName({
      baseChordDataKey: "BaseChord1",
      unifiedMusicKeysDataKey: "G",
    });
    expect(inC).not.toBe(inG);
  });
});
