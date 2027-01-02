import { BASE_CHORDS, type BaseChordDataKey } from "#data";

import {
  deriveModeNumeral,
  type DiatonicMode,
  getModeRootOffset,
  type RomanQuality,
} from "./diatonicModes";

interface RomanOverride {
  quality?: RomanQuality;
  suffix?: string;
}

const ROMAN_OVERRIDES: Partial<Record<BaseChordDataKey, RomanOverride>> = {
  BaseChord1_7: { suffix: "(7)" },
  BaseChord4_7: { suffix: "(7)" },
  BaseChord3Ph: { quality: "major" },
  BaseChord6_M7: { suffix: "(M7)" },
  BaseChord7dim: { quality: "dim" },
};

export const getBaseChordRoleNumName = (
  baseChordDataKey: BaseChordDataKey,
  diatonicMode: DiatonicMode,
): string => {
  const { quality, suffix } = ROMAN_OVERRIDES[baseChordDataKey] ?? {};

  const numeral = deriveModeNumeral(
    BASE_CHORDS[baseChordDataKey].semitoneOffsetFromMajorRoot,
    getModeRootOffset(diatonicMode),
    quality,
  );
  if (!numeral) return "";

  return suffix ? `${numeral} ${suffix}` : numeral;
};
