import type { BaseChordDataKey } from "#data";
import type { DiatonicMode } from "#utils";

export type FunctionFeelingKey =
  | "positiveResolution"
  | "bluesResolution"
  | "melancholicMotion"
  | "positiveMotion"
  | "bluesMotion"
  | "tensionToPositiveResolution"
  | "melancholicResolution"
  | "melancholicResolutionWithColor"
  | "melancholicTension"
  | "melancholicTensionToResolution"
  | "dorianResolution"
  | "dorianLift"
  | "phrygianResolution"
  | "phrygianCadence"
  | "lydianResolution"
  | "lydianBrightness"
  | "mixolydianResolution"
  | "mixolydianCadence"
  | "mixolydianPlagal"
  | "locrianCenter"
  | "locrianMotion"
  | "modalColor"
  | "modalSubdominant"
  | "weakDominant"
  | "modalTension";

type ModeFeelings = Partial<Record<BaseChordDataKey, FunctionFeelingKey>>;

const IONIAN: ModeFeelings = {
  BaseChord1: "positiveResolution",
  BaseChord1_7: "bluesResolution",
  BaseChord2: "melancholicMotion",
  BaseChord3: "melancholicMotion",
  BaseChord4: "positiveMotion",
  BaseChord4_7: "bluesMotion",
  BaseChord5: "tensionToPositiveResolution",
  BaseChord6: "melancholicResolution",
  BaseChord7: "melancholicTension",
};

const AEOLIAN: ModeFeelings = {
  BaseChord1: "positiveResolution",
  BaseChord2: "melancholicMotion",
  BaseChord3Ph: "melancholicTensionToResolution",
  BaseChord4: "positiveMotion",
  BaseChord5: "tensionToPositiveResolution",
  BaseChord6: "melancholicResolution",
  BaseChord6_M7: "melancholicResolutionWithColor",
  BaseChord7: "melancholicMotion",
  BaseChord7dim: "melancholicTension",
};

const DORIAN: ModeFeelings = {
  BaseChord2: "dorianResolution",
  BaseChord3: "modalSubdominant",
  BaseChord4: "modalColor",
  BaseChord5: "dorianLift",
  BaseChord6: "weakDominant",
  BaseChord7: "modalTension",
  BaseChord1: "modalColor",
};

const PHRYGIAN: ModeFeelings = {
  BaseChord3: "phrygianResolution",
  BaseChord4: "phrygianCadence",
  BaseChord5: "modalColor",
  BaseChord6: "modalSubdominant",
  BaseChord7: "modalTension",
  BaseChord1: "modalColor",
  BaseChord2: "modalColor",
};

const LYDIAN: ModeFeelings = {
  BaseChord4: "lydianResolution",
  BaseChord5: "lydianBrightness",
  BaseChord6: "modalColor",
  BaseChord7: "modalTension",
  BaseChord1: "weakDominant",
  BaseChord2: "modalColor",
  BaseChord3: "modalColor",
};

const MIXOLYDIAN: ModeFeelings = {
  BaseChord5: "mixolydianResolution",
  BaseChord6: "modalSubdominant",
  BaseChord7: "modalTension",
  BaseChord1: "mixolydianPlagal",
  BaseChord2: "weakDominant",
  BaseChord3: "modalColor",
  BaseChord4: "mixolydianCadence",
};

const LOCRIAN: ModeFeelings = {
  BaseChord7: "locrianCenter",
  BaseChord1: "locrianMotion",
  BaseChord2: "modalColor",
  BaseChord3: "modalSubdominant",
  BaseChord4: "modalTension",
  BaseChord5: "modalColor",
  BaseChord6: "modalColor",
};

const FEELINGS_BY_MODE: Record<DiatonicMode, ModeFeelings> = {
  ionian: IONIAN,
  dorian: DORIAN,
  phrygian: PHRYGIAN,
  lydian: LYDIAN,
  mixolydian: MIXOLYDIAN,
  aeolian: AEOLIAN,
  locrian: LOCRIAN,
};

export const getFunctionFeelingKey = (
  mode: DiatonicMode,
  baseChordDataKey: BaseChordDataKey,
): FunctionFeelingKey | null =>
  FEELINGS_BY_MODE[mode][baseChordDataKey] ?? null;
