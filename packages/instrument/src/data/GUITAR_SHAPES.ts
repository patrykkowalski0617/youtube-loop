import type { BaseChordDataKey } from "./BASE_CHORDS";
import {
  _1,
  _m2,
  _M2,
  _m3,
  _M3,
  _4,
  _T,
  _5,
  _m6,
  _M6,
  _m7,
  _M7,
  _m9,
  _M9,
} from "./INTERVAL_SEMITONES";

export type FretboardCoordinate = [number, number];

export type StringValidIndex = 0 | 1 | 2 | 3 | 4 | 5;

type ShapeType =
  | "Arpeggio"
  | "Pentatonic"
  | "Modal Scale"
  | "No Avoid Notes";

export interface GuitarShape {
  label: string;
  type: ShapeType;
  intervals: number[];
  semitoneOffsetFromMajorRoot: Partial<Record<BaseChordDataKey, number[]>>;
  warningRanges?: [number, number][];
}

export type GuitarShapeDataKey = keyof typeof GUITAR_SHAPES;

const defineGuitarShapes = <T extends Record<string, GuitarShape>>(
  shapes: T,
): { [K in keyof T]: GuitarShape } => shapes;

export const GUITAR_SHAPES = defineGuitarShapes({
  M7: {
    label: "M7 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord2: [_4],
      BaseChord4: [_4],
      BaseChord6: [_1],
    },
    warningRanges: [[4, 8]],
  },
  M_add9: {
    label: "M(add9) Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _M9],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord6: [_1],
      BaseChord4: [_4],
      BaseChord2: [_4],
    },
  },
  M9: {
    label: "M9 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _M7, _M9],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord6: [_1],
      BaseChord4: [_4],
      BaseChord2: [_4],
    },
  },
  _6: {
    label: "6 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _M6],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord4: [_4],
    },
  },
  _69: {
    label: "6/9 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M2, _M3, _5, _M6],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord4: [_4],
    },
  },
  m7: {
    label: "m7 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_M3, _M6],
      BaseChord6: [_M6],
      BaseChord4: [_M6, _M2],
      BaseChord2: [_M2],
      BaseChord3: [_M3],
      BaseChord5: [_M3],
      BaseChord7: [_M2],
    },
  },
  m_M7: {
    label: "m(M7) Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _5, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord2: [_M2],
      BaseChord3: [_M3],
      BaseChord6: [_M6],
      BaseChord6_M7: [_M6],
    },
  },
  m_M6: {
    label: "m(M6) Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _5, _M6],
    semitoneOffsetFromMajorRoot: {
      BaseChord2: [_M2],
      BaseChord6: [_M6],
      BaseChord7: [_M2],
    },
  },
  m_69: {
    label: "m6/9 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M2, _m3, _5, _m6],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
    },
  },
  m_add9: {
    label: "m(add9) Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _5, _M9],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
      BaseChord6_M7: [_M6],
      BaseChord2: [_M2],
      BaseChord4: [_M6],
    },
  },
  m9: {
    label: "m9 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _5, _m7, _M9],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
      BaseChord2: [_M2],
      BaseChord4: [_M6],
    },
  },
  dominant: {
    label: "7 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1_7: [_1],
      BaseChord4_7: [_4],
      BaseChord5: [_5, _m2],
      BaseChord3Ph: [_M3],
    },
  },
  "7b9": {
    label: "7b9 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _M3, _5, _m7, _m9],
    semitoneOffsetFromMajorRoot: {
      BaseChord3Ph: [_M3],
      BaseChord5: [_5, _m2],
    },
  },
  m7b5: {
    label: "m7b5 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _T, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_M7],
      BaseChord2: [_M7],
      BaseChord7: [_M7],
    },
  },
  m7b5_b13: {
    label: "m7b5(b13) Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _T, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_M7],
      BaseChord2: [_M7],
      BaseChord7: [_M7],
    },
  },
  dim7: {
    label: "dim7 Arpeggio",
    type: "Arpeggio",
    intervals: [_1, _m3, _T, _M6],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_M7],
      BaseChord3Ph: [_M7],
      BaseChord7dim: [_M7],
    },
  },
  alt: {
    label: "Altered Scale",
    type: "Modal Scale",
    intervals: [_1, _m2, _m3, _M3, _T, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_5],
    },
  },
  minor_pent: {
    label: "Minor Pentatonic",
    type: "Pentatonic",
    intervals: [_1, _m3, _4, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_M6, _M3],
      BaseChord2: [_M2],
      BaseChord3: [_M3],
      BaseChord4: [_M6],
      BaseChord5: [_5, _M3],
      BaseChord6: [_M6],
      BaseChord6_M7: [_M6],
      BaseChord7: [_M3],
    },
  },
  major_pent: {
    label: "Major Pentatonic",
    type: "Pentatonic",
    intervals: [_1, _M2, _M3, _5, _M6],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord1_7: [_1],
      BaseChord4_7: [_1],
      BaseChord6: [_1],
      BaseChord4: [_4],
      BaseChord2: [_4],
      BaseChord5: [_1, _5],
    },
  },
  no_avoid_notes_bc1: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _M2, _M3, _5, _M6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
    },
  },
  no_avoid_notes_bc2: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _M2, _m3, _4, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord2: [_M2],
    },
  },
  no_avoid_notes_bc3: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _m3, _4, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord3: [_M3],
    },
  },
  no_avoid_notes_bc3Ph: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _m2, _M3, _5, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord3Ph: [_M3],
    },
  },
  no_avoid_notes_bc4: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _M2, _M3, _T, _5, _M6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord4: [_4],
    },
  },
  no_avoid_notes_bc5: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _M2, _M3, _5, _M6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_5],
    },
  },
  no_avoid_notes_bc6: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _M2, _m3, _4, _5, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
    },
  },
  no_avoid_notes_bc7: {
    label: 'No "avoid notes"',
    type: "No Avoid Notes",
    intervals: [_1, _m3, _4, _T, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord7: [_M7],
    },
  },
  ionian: {
    label: "Ionian Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _M3, _4, _5, _M6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
    },
  },
  aeolian: {
    label: "Aeolian Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _m3, _4, _5, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
    },
  },
  harmonic: {
    label: "Harmonic Minor Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _m3, _4, _5, _m6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
      BaseChord6_M7: [_M6],
    },
  },
  melodic: {
    label: "Melodic Minor Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _m3, _4, _5, _M6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
      BaseChord6_M7: [_M6],
    },
  },
  dorian: {
    label: "Dorian Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _m3, _4, _5, _M6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord6: [_M6],
      BaseChord4: [_M2],
      BaseChord2: [_M2],
    },
  },
  lydian: {
    label: "Lydian Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _M3, _T, _5, _M6, _M7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1: [_1],
      BaseChord4: [_4],
      BaseChord2: [_4],
    },
  },
  lydian_dominant: {
    label: "Lydian Dominant Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _M3, _T, _5, _M6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord1_7: [_1],
      BaseChord4_7: [_4],
      BaseChord5: [_5],
    },
  },
  mixolydian: {
    label: "Mixolydian Scale",
    type: "Modal Scale",
    intervals: [_1, _M2, _M3, _4, _5, _M6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord5: [_5],
      BaseChord1_7: [_1],
      BaseChord4_7: [_4],
      BaseChord3Ph: [_M3],
    },
  },
  phrygian_dominant: {
    label: "Phrygian Dominant Scale",
    type: "Modal Scale",
    intervals: [_1, _m2, _M3, _4, _5, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord3Ph: [_M3],
    },
  },
  phrygian: {
    label: "Phrygian Scale",
    type: "Modal Scale",
    intervals: [_1, _m2, _m3, _4, _5, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord3: [_M3],
    },
  },
  halfWhole: {
    label: "Half Whole Diminished Scale",
    type: "Modal Scale",
    intervals: [_1, _m2, _m3, _M3, _T, _5, _M6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord3Ph: [_M3],
      BaseChord5: [_5],
    },
  },
  locrian: {
    label: "Locrian Scale",
    type: "Modal Scale",
    intervals: [_1, _m2, _m3, _4, _T, _m6, _m7],
    semitoneOffsetFromMajorRoot: {
      BaseChord7: [_M7],
    },
  },
});
