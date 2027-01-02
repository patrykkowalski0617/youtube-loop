import {
  BASE_CHORDS,
  UNIFIED_MUSIC_KEYS,
  type BaseChordDataKey,
  type UnifiedMusicKeysDataKey,
} from "#data";

import {
  getAvailableShapesForChord,
  type AvailableShapeOption,
} from "./getAvailableShapesForChord";
import { getGuitarShapeName } from "./getGuitarShapeName";
import { getNotes } from "./getNotes";

interface ShapeOption extends AvailableShapeOption {
  value: string;
  labelRootNote: string;
  labelShapeName: string;
}

const OCTAVE_SEMITONES = 12;
const REFERENCE_NOTE_SPAN = OCTAVE_SEMITONES * 2;

/** @internal */
export const getSortedShapeOptions = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null,
  baseChordDataKey: BaseChordDataKey | null,
): ShapeOption[] => {
  if (!unifiedMusicKeysDataKey || !baseChordDataKey) return [];

  const options = getAvailableShapesForChord(baseChordDataKey).map(
    ({ guitarShapeDataKey, semitoneOffsetFromMajorRoot }) => {
      const { guitarShapeNoteName, guitarShapeLabel } = getGuitarShapeName({
        guitarShapeDataKey,
        unifiedMusicKeysDataKey,
        semitoneOffsetFromMajorRoot,
      });

      return {
        value: `${guitarShapeDataKey}|${semitoneOffsetFromMajorRoot}`,
        labelRootNote: guitarShapeNoteName,
        labelShapeName: `${guitarShapeLabel ?? ""}`.trim(),
        guitarShapeDataKey,
        semitoneOffsetFromMajorRoot,
      };
    },
  );

  const { majorFirstNote, isFlatTune } =
    UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey];
  const baseChordSemitoneOffset =
    BASE_CHORDS[baseChordDataKey].semitoneOffsetFromMajorRoot;

  const sortReferenceNotes = getNotes({
    firstNote: majorFirstNote,
    length: REFERENCE_NOTE_SPAN,
  })
    .slice(
      baseChordSemitoneOffset,
      baseChordSemitoneOffset + OCTAVE_SEMITONES,
    )
    .map((noteObject) =>
      isFlatTune ? noteObject.flatNoteName : noteObject.sharpNoteName,
    );

  const optionsByRootNote = options.reduce<Map<string, ShapeOption[]>>(
    (byRootNote, option) =>
      byRootNote.set(option.labelRootNote, [
        ...(byRootNote.get(option.labelRootNote) ?? []),
        option,
      ]),
    new Map(),
  );

  return sortReferenceNotes.flatMap(
    (referenceNote) => optionsByRootNote.get(referenceNote) ?? [],
  );
};

export const getDefaultShapeSelection = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null,
  baseChordDataKey: BaseChordDataKey | null,
): AvailableShapeOption | null => {
  const [first] = getSortedShapeOptions(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
  );
  if (!first) return null;
  return {
    guitarShapeDataKey: first.guitarShapeDataKey,
    semitoneOffsetFromMajorRoot: first.semitoneOffsetFromMajorRoot,
  };
};
