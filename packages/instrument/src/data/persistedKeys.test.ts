import { describe, expect, it } from "vitest";
import { MODE_ORDER } from "#utils";

import { BASE_CHORDS } from "./BASE_CHORDS";
import { BOX_POSITIONS } from "./BOX_POSITIONS";
import { GUITAR_SHAPES } from "./GUITAR_SHAPES";
import { UNIFIED_MUSIC_KEYS } from "./UNIFIED_MUSIC_KEYS";

const SAVED_KEYS = {
  unifiedMusicKeysDataKey: [
    "C",
    "Db",
    "D",
    "Eb",
    "E",
    "F",
    "F#",
    "G",
    "Ab",
    "A",
    "Bb",
    "B",
  ],
  baseChordDataKey: [
    "BaseChord1",
    "BaseChord1_7",
    "BaseChord2",
    "BaseChord3",
    "BaseChord3Ph",
    "BaseChord4",
    "BaseChord4_7",
    "BaseChord5",
    "BaseChord6",
    "BaseChord6_M7",
    "BaseChord7",
    "BaseChord7dim",
  ],
  guitarShapeDataKey: [
    "M7",
    "M_add9",
    "M9",
    "_6",
    "_69",
    "m7",
    "m_M7",
    "m_M6",
    "m_69",
    "m_add9",
    "m9",
    "dominant",
    "7b9",
    "m7b5",
    "m7b5_b13",
    "dim7",
    "alt",
    "minor_pent",
    "major_pent",
    "no_avoid_notes_bc1",
    "no_avoid_notes_bc2",
    "no_avoid_notes_bc3",
    "no_avoid_notes_bc3Ph",
    "no_avoid_notes_bc4",
    "no_avoid_notes_bc5",
    "no_avoid_notes_bc6",
    "no_avoid_notes_bc7",
    "ionian",
    "aeolian",
    "harmonic",
    "melodic",
    "dorian",
    "lydian",
    "lydian_dominant",
    "mixolydian",
    "phrygian_dominant",
    "phrygian",
    "halfWhole",
    "locrian",
  ],
  diatonicMode: [
    "ionian",
    "dorian",
    "phrygian",
    "lydian",
    "mixolydian",
    "aeolian",
    "locrian",
  ],
  boxName: ["C", "B", "A", "G", "F", "E", "D", "C#", "D#", "F#", "G#", "A#"],
};

const CURRENT_KEYS: Record<keyof typeof SAVED_KEYS, readonly string[]> = {
  unifiedMusicKeysDataKey: Object.keys(UNIFIED_MUSIC_KEYS),
  baseChordDataKey: Object.keys(BASE_CHORDS),
  guitarShapeDataKey: Object.keys(GUITAR_SHAPES),
  diatonicMode: MODE_ORDER,
  boxName: BOX_POSITIONS.map(({ boxName }) => boxName),
};

const fields = Object.keys(SAVED_KEYS) as (keyof typeof SAVED_KEYS)[];

describe("keys that saved bricks, presets and progress refer to", () => {
  it.each(fields)(
    "keeps every %s that has ever been saved, so a rename cannot orphan old saves",
    (field) => {
      const missing = SAVED_KEYS[field].filter(
        (key) => !CURRENT_KEYS[field].includes(key),
      );
      expect(
        missing,
        `${field} removed or renamed — saved data still refers to it. Keep the key and change only its displayed name.`,
      ).toEqual([]);
    },
  );

  it.each(fields)(
    "lists every %s here as soon as it exists, so a new key is frozen from its first save",
    (field) => {
      const unlisted = CURRENT_KEYS[field].filter(
        (key) => !SAVED_KEYS[field].includes(key),
      );
      expect(
        unlisted,
        `new ${field} — add it to SAVED_KEYS in this file.`,
      ).toEqual([]);
    },
  );
});
