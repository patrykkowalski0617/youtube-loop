import type { DiatonicMode } from "#utils/diatonicModes";
import type { BaseChordDataKey } from "./BASE_CHORDS";

type ProgressionMood = "happy" | "medium" | "sad";

export interface ProgressionTemplate {
  id: string;
  label: string;
  mood: ProgressionMood;
  diatonicMode: DiatonicMode;
  chords: readonly BaseChordDataKey[];
}

export const PROGRESSION_TEMPLATES = [
  {
    id: "major-I-V",
    label: "I–V",
    mood: "happy",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord5"],
  },
  {
    id: "major-I-IV",
    label: "I–IV",
    mood: "happy",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord4"],
  },
  {
    id: "major-I-vi",
    label: "I–vi",
    mood: "medium",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord6"],
  },
  {
    id: "major-ii-V",
    label: "ii–V",
    mood: "medium",
    diatonicMode: "ionian",
    chords: ["BaseChord2", "BaseChord5"],
  },
  {
    id: "major-I-V-vi-IV",
    label: "I–V–vi–IV",
    mood: "happy",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord5", "BaseChord6", "BaseChord4"],
  },
  {
    id: "major-I-vi-ii-V",
    label: "I–vi–ii–V",
    mood: "medium",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord6", "BaseChord2", "BaseChord5"],
  },
  {
    id: "major-I-ii-V-I",
    label: "I–ii–V–I",
    mood: "happy",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord2", "BaseChord5", "BaseChord1"],
  },
  {
    id: "major-I-IV-V-I",
    label: "I–IV–V–I",
    mood: "happy",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord4", "BaseChord5", "BaseChord1"],
  },
  {
    id: "major-vi-IV-I-V",
    label: "vi–IV–I–V",
    mood: "medium",
    diatonicMode: "ionian",
    chords: ["BaseChord6", "BaseChord4", "BaseChord1", "BaseChord5"],
  },
  {
    id: "major-I-iii-IV-V",
    label: "I–iii–IV–V",
    mood: "medium",
    diatonicMode: "ionian",
    chords: ["BaseChord1", "BaseChord3", "BaseChord4", "BaseChord5"],
  },
  {
    id: "minor-i-VII",
    label: "i–VII",
    mood: "medium",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord5"],
  },
  {
    id: "minor-i-iv",
    label: "i–iv",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord2"],
  },
  {
    id: "minor-i-V",
    label: "i–V",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord3Ph"],
  },
  {
    id: "minor-i-VI",
    label: "i–VI",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord4"],
  },
  {
    id: "minor-i-VI-III-VII",
    label: "i–VI–III–VII",
    mood: "medium",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord4", "BaseChord1", "BaseChord5"],
  },
  {
    id: "minor-i-iv-v-i",
    label: "i–iv–v–i",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord2", "BaseChord3", "BaseChord6"],
  },
  {
    id: "minor-i-iio-V-i",
    label: "i–ii°–V–i",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord7dim", "BaseChord3Ph", "BaseChord6"],
  },
  {
    id: "minor-i-ii-V-i",
    label: "i–iiø–V–i",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord7", "BaseChord3Ph", "BaseChord6"],
  },
  {
    id: "minor-i-VII-VI-V",
    label: "i–VII–VI–V",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord5", "BaseChord4", "BaseChord3Ph"],
  },
  {
    id: "minor-i-iv-VII-III",
    label: "i–iv–VII–III",
    mood: "medium",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord2", "BaseChord5", "BaseChord1"],
  },
  {
    id: "minor-i-VI-iio-V",
    label: "i–VI–iiø–V",
    mood: "sad",
    diatonicMode: "aeolian",
    chords: ["BaseChord6", "BaseChord4", "BaseChord7", "BaseChord3Ph"],
  },
] as const satisfies readonly ProgressionTemplate[];

