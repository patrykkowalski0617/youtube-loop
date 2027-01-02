export type DiatonicMode =
  | "ionian"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "aeolian"
  | "locrian";

const MODE_ROOT_OFFSETS: Record<DiatonicMode, number> = {
  ionian: 0,
  dorian: 2,
  phrygian: 4,
  lydian: 5,
  mixolydian: 7,
  aeolian: 9,
  locrian: 11,
};

/** @internal */
export const MODE_ORDER: DiatonicMode[] = [
  "ionian",
  "dorian",
  "phrygian",
  "lydian",
  "mixolydian",
  "aeolian",
  "locrian",
];

export const getModeRootOffset = (mode: DiatonicMode): number =>
  MODE_ROOT_OFFSETS[mode];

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
  const quality = qualityOverride ?? DIATONIC_TRIAD_QUALITY[physIndex];
  const numeral = ROMAN_NUMERALS[degreeInMode(physIndex, rootOffset)];
  if (!quality || !numeral) return "";
  return (
    (quality === "major" ? numeral : numeral.toLowerCase()) +
    QUALITY_MARK[quality]
  );
};
