import {
  BASE_CHORDS,
  type BaseChordDataKey,
  CAGED_BASE_CHORDS_SHAPES,
  NOTES_SHARP,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "#data";

import { itemAt } from "./itemAt";
import { mod12 } from "./mod12";
import { STRINGS_CONFIG } from "./stringsConfig";

export const getBaseChordPitchClasses = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
): Set<number> => {
  const chord = BASE_CHORDS[baseChordDataKey];
  const shapes =
    CAGED_BASE_CHORDS_SHAPES[
      chord.CAGEDchordShape as keyof typeof CAGED_BASE_CHORDS_SHAPES
    ] ?? [];
  const offset =
    UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey].semitonOffsetFromC +
    chord.semitoneOffsetFromMajorRoot;

  return new Set(
    shapes.flatMap(({ baseFretIndex, coordinates }) =>
      coordinates.map(([stringIndex, fret]) =>
        mod12(
          NOTES_SHARP.indexOf(
            itemAt(STRINGS_CONFIG, stringIndex).firstNoteSharpNoteName,
          ) +
            baseFretIndex +
            fret +
            offset,
        ),
      ),
    ),
  );
};
