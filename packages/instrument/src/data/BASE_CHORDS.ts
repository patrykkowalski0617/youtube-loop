import type { CAGEDChordShape } from "./CAGED_BASE_CHORDS_SHAPES";
import type { ScaleSemitoneTemplateDataKey } from "./SCALE_SEMITONE_TEMPLATES";

export type BaseChordDataKey = keyof typeof BASE_CHORDS;

export type ChordRole = "tonic" | "subdominant" | "dominant";

export interface BaseChord {
  baseScaleName: string;
  baseScaleDataKey: ScaleSemitoneTemplateDataKey;
  semitoneOffsetFromMajorRoot: number;
  modeExtendedName: string;
  CAGEDchordShape: keyof CAGEDChordShape;
  isRegularIonianModal: boolean;
  role: ChordRole;
}

export const BASE_CHORDS = {
  BaseChord1: {
    baseScaleName: "Ionian",
    baseScaleDataKey: "ionianScale",
    semitoneOffsetFromMajorRoot: 0,
    modeExtendedName: "M7",
    CAGEDchordShape: "major",
    isRegularIonianModal: true,
    role: "tonic",
  },
  BaseChord1_7: {
    baseScaleName: "Mixolydian",
    baseScaleDataKey: "mixolydianScale",
    semitoneOffsetFromMajorRoot: 0,
    modeExtendedName: "7",
    CAGEDchordShape: "major",
    isRegularIonianModal: false,
    role: "tonic",
  },
  BaseChord2: {
    baseScaleName: "Dorian",
    baseScaleDataKey: "dorianScale",
    semitoneOffsetFromMajorRoot: 2,
    modeExtendedName: "m7",
    CAGEDchordShape: "minor",
    isRegularIonianModal: true,
    role: "subdominant",
  },
  BaseChord3: {
    baseScaleName: "Phrygian",
    baseScaleDataKey: "phrygianScale",
    semitoneOffsetFromMajorRoot: 4,
    modeExtendedName: "m7",
    CAGEDchordShape: "minor",
    isRegularIonianModal: true,
    role: "tonic",
  },
  BaseChord3Ph: {
    baseScaleName: "Phrygian Dominant",
    baseScaleDataKey: "phrygianDominantScale",
    semitoneOffsetFromMajorRoot: 4,
    modeExtendedName: "7",
    CAGEDchordShape: "major",
    isRegularIonianModal: false,
    role: "dominant",
  },
  BaseChord4: {
    baseScaleName: "Lydian",
    baseScaleDataKey: "lydianScale",
    semitoneOffsetFromMajorRoot: 5,
    modeExtendedName: "M7",
    CAGEDchordShape: "major",
    isRegularIonianModal: true,
    role: "subdominant",
  },
  BaseChord4_7: {
    baseScaleName: "Mixolydian",
    baseScaleDataKey: "mixolydianScale",
    semitoneOffsetFromMajorRoot: 5,
    modeExtendedName: "7",
    CAGEDchordShape: "major",
    isRegularIonianModal: false,
    role: "subdominant",
  },
  BaseChord5: {
    baseScaleName: "Mixolydian",
    baseScaleDataKey: "mixolydianScale",
    semitoneOffsetFromMajorRoot: 7,
    modeExtendedName: "7",
    CAGEDchordShape: "major",
    isRegularIonianModal: true,
    role: "dominant",
  },
  BaseChord6: {
    baseScaleName: "Aeolian",
    baseScaleDataKey: "aeolianScale",
    semitoneOffsetFromMajorRoot: 9,
    modeExtendedName: "m7",
    CAGEDchordShape: "minor",
    isRegularIonianModal: true,
    role: "tonic",
  },
  BaseChord6_M7: {
    baseScaleName: "Aeolian",
    baseScaleDataKey: "harmonicMinorScale",
    semitoneOffsetFromMajorRoot: 9,
    modeExtendedName: "m (M7)",
    CAGEDchordShape: "minor",
    isRegularIonianModal: false,
    role: "tonic",
  },
  BaseChord7: {
    baseScaleName: "Locrian",
    baseScaleDataKey: "locrianScale",
    semitoneOffsetFromMajorRoot: 11,
    modeExtendedName: "m7b5",
    CAGEDchordShape: "BaseChord7",
    isRegularIonianModal: true,
    role: "dominant",
  },
  BaseChord7dim: {
    baseScaleName: "Ultralocrian",
    baseScaleDataKey: "ultralocrianScale",
    semitoneOffsetFromMajorRoot: 11,
    modeExtendedName: "dim7",
    CAGEDchordShape: "BaseChord7dim",
    isRegularIonianModal: false,
    role: "dominant",
  },
} satisfies Record<string, BaseChord>;
