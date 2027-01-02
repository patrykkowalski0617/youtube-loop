import { BASE_CHORDS, type BaseChordDataKey } from "@patryk/instrument/theory";

import { type ChordFamily } from "@/core";

const FAMILIES: Record<string, ChordFamily> = {
  major: "major",
  minor: "minor",
  BaseChord7: "diminished",
  BaseChord7dim: "diminished",
};

export const chordFamilyOf = (key: BaseChordDataKey): ChordFamily | undefined =>
  FAMILIES[BASE_CHORDS[key].CAGEDchordShape];
