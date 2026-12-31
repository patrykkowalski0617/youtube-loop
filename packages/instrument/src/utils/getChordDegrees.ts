import {
  BASE_CHORDS,
  SCALE_SEMITONE_TEMPLATES,
  type BaseChordDataKey,
} from "#data";

import { getIntervalNames } from "./getIntervalNames";
import { getNoteRole, type NoteRole } from "./noteRole";
import { mod12 } from "./mod12";

export interface ChordDegree {
  physicalIndex: number;
  interval: string;
  role: NoteRole;
}

const cache = new Map<BaseChordDataKey, ChordDegree[]>();

const buildDegrees = (baseChordDataKey: BaseChordDataKey): ChordDegree[] => {
  const chord = BASE_CHORDS[baseChordDataKey];
  const { template } = SCALE_SEMITONE_TEMPLATES[chord.baseScaleDataKey];
  const intervalNames = getIntervalNames(template);

  return template.map((semitone) => {
    const fromRoot = mod12(semitone);

    return {
      physicalIndex: mod12(chord.semitoneOffsetFromMajorRoot + fromRoot),
      interval: intervalNames.get(fromRoot) ?? String(fromRoot),
      role: getNoteRole(baseChordDataKey, fromRoot),
    };
  });
};

export const getChordDegrees = (
  baseChordDataKey: BaseChordDataKey,
): ChordDegree[] => {
  const known = cache.get(baseChordDataKey);
  if (known) return known;

  const degrees = buildDegrees(baseChordDataKey);
  cache.set(baseChordDataKey, degrees);

  return degrees;
};
