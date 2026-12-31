import { BASE_CHORDS, UNIFIED_MUSIC_KEYS, _4  } from "#data";
import type { SegmentRange } from "#types";

import type { NoteBufferPayload, Paint } from "../types";
import type { BrickGridInput } from "./computeBrickGrid";
import { duplicateShapeNoteIds } from "./duplicateShapeNoteIds";
import type { GeneratedShape } from "./generateShapeGrid";
import { getBaseChordCellKeys } from "./getBaseChordCellKeys";
import { hiddenFingeringCoordinateKeys } from "./hiddenFingeringCoordinateKeys";
import { resolveBaseChordShapes } from "./resolveBaseChordShapes";

const EMPTY: ReadonlySet<string> = new Set();

const chordCellKeys = (
  selection: BrickGridInput,
  usePlayable: boolean,
  range: SegmentRange,
): ReadonlySet<string> => {
  if (!selection.baseChordDataKey || !selection.unifiedMusicKeysDataKey)
    return EMPTY;

  const baseChord = BASE_CHORDS[selection.baseChordDataKey];
  const unifiedMusicKey = UNIFIED_MUSIC_KEYS[selection.unifiedMusicKeysDataKey];
  if (!baseChord || !unifiedMusicKey) return EMPTY;

  return getBaseChordCellKeys(
    resolveBaseChordShapes(baseChord, unifiedMusicKey, usePlayable),
    range,
  );
};

export interface NoteBufferView {
  shown: SegmentRange;
  played: SegmentRange;
  visibleStrings: readonly number[];
  editable: boolean;
  fingeringVariant: number | null;
}

export const noteBufferPayload = (
  selection: BrickGridInput,
  grid: GeneratedShape[][],
  paint: Paint,
  {
    shown: range,
    played,
    visibleStrings,
    editable,
    fingeringVariant,
  }: NoteBufferView,
): NoteBufferPayload => {
  const hiddenKeys =
    fingeringVariant === null
      ? EMPTY
      : hiddenFingeringCoordinateKeys(
          grid,
          played.start,
          played.end - 1,
          visibleStrings,
          fingeringVariant,
        );

  const duplicateNoteId =
    editable && range.end - range.start === _4
      ? (duplicateShapeNoteIds(grid, range.start, range.end - 1)[0] ?? null)
      : null;

  return {
    grid,
    paint,
    hiddenKeys,
    baseChordKeys: chordCellKeys(selection, false, range),
    playableChordKeys: EMPTY,
    duplicateNoteId,
  };
};
