import {
  type BaseChord,
  type BaseChordShape,
  CAGED_BASE_CHORDS_SHAPES,
  type UnifiedMusicKeysDataKeyRecord,
} from "#data";

import { resolveAbsoluteFrets } from "./resolveAbsoluteFrets";

const OCTAVE_OFFSETS = [-24, -12, 0, 12, 24];
const FRET_MIN = 0;
const FRET_MAX = 24;

export const resolveBaseChordShapes = (
  baseChord: BaseChord,
  unifiedMusicKey: UnifiedMusicKeysDataKeyRecord,
  usePlayable = false,
): BaseChordShape[] => {
  const absoluteOffset = unifiedMusicKey.semitonOffsetFromC + baseChord.semitoneOffsetFromMajorRoot;

  return resolveAbsoluteFrets(
    CAGED_BASE_CHORDS_SHAPES[baseChord.CAGEDchordShape],
    (shape) => (usePlayable ? (shape.coordinatesPlayable ?? shape.coordinates) : shape.coordinates),
    (shape, coordinates) => ({ ...shape, coordinates }),
    (shape) => shape.baseFretIndex,
    absoluteOffset,
    OCTAVE_OFFSETS,
    FRET_MIN,
    FRET_MAX,
  );
};
