export type DiatonicMode =
  | "ionian"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "aeolian"
  | "locrian";

type ModeFamily = "major" | "minor";

interface DiatonicModeInfo {
  rootOffset: number;
  family: ModeFamily;
}

const DIATONIC_MODES: Record<DiatonicMode, DiatonicModeInfo> = {
  ionian: { rootOffset: 0, family: "major" },
  dorian: { rootOffset: 2, family: "minor" },
  phrygian: { rootOffset: 4, family: "minor" },
  lydian: { rootOffset: 5, family: "major" },
  mixolydian: { rootOffset: 7, family: "major" },
  aeolian: { rootOffset: 9, family: "minor" },
  locrian: { rootOffset: 11, family: "minor" },
};

export const MODE_ORDER: DiatonicMode[] = [
  "ionian",
  "dorian",
  "phrygian",
  "lydian",
  "mixolydian",
  "aeolian",
  "locrian",
];

export const MAJOR_MODE: DiatonicMode = "ionian";
export const MINOR_MODE: DiatonicMode = "aeolian";

export const getModeRootOffset = (mode: DiatonicMode): number =>
  DIATONIC_MODES[mode].rootOffset;

export const isMajorFamilyMode = (mode: DiatonicMode): boolean =>
  DIATONIC_MODES[mode].family === "major";

export const modeDisplayName = (mode: DiatonicMode): string =>
  mode.charAt(0).toUpperCase() + mode.slice(1);

export const BASIC_MODES: DiatonicMode[] = [MAJOR_MODE, MINOR_MODE];

export const isBasicMode = (mode: DiatonicMode): boolean =>
  mode === MAJOR_MODE || mode === MINOR_MODE;

const DIATONIC_OFFSETS = [0, 2, 4, 5, 7, 9, 11];

export const degreeInMode = (
  semitoneOffset: number,
  rootOffset: number,
): number => {
  const rotated = [
    ...DIATONIC_OFFSETS.filter((offset) => offset >= rootOffset),
    ...DIATONIC_OFFSETS.filter((offset) => offset < rootOffset),
  ];

  return rotated.indexOf(semitoneOffset);
};

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII"];

export type RomanQuality = "major" | "minor" | "halfDim" | "dim";

const QUALITY_MARK: Record<RomanQuality, string> = {
  major: "",
  minor: "",
  halfDim: "ø",
  dim: "o",
};

const DIATONIC_TRIAD_QUALITY: Record<number, RomanQuality> = {
  0: "major",
  2: "minor",
  4: "minor",
  5: "major",
  7: "major",
  9: "minor",
  11: "halfDim",
};

export const deriveModeNumeral = (
  physIndex: number,
  rootOffset: number,
  qualityOverride?: RomanQuality,
): string => {
  const degree = degreeInMode(physIndex, rootOffset);
  if (degree < 0) return "";
  const quality = qualityOverride ?? DIATONIC_TRIAD_QUALITY[physIndex];
  const numeral = ROMAN_NUMERALS[degree];
  return (
    (quality === "major" ? numeral : numeral.toLowerCase()) +
    QUALITY_MARK[quality]
  );
};
