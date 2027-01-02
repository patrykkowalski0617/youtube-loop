import type { CellPaint } from "#components/GuitarFretboard/types";
import { NOTES_SHARP } from "#data";

import { calculateMatrixData } from "./calculateMatrixData";
import { itemAt } from "./itemAt";
import { mod12 } from "./mod12";
import { getNoteRole } from "./noteRole";
import type { ShapeSelectionKeys } from "./resolveShapeSelection";
import { resolveTargetSharpNoteNames } from "./resolveTargetSharpNoteNames";

export type TargetChoice = number[] | "all";

interface PaintedNote {
  sharpNoteName: string | null;
  isShapeNote: boolean;
  isInKeyTonality: boolean;
}

export type TargetPainter = (note: PaintedNote) => CellPaint | null;

const NOTHING: TargetPainter = () => null;

const chromaticOf = (name: string): number => (NOTES_SHARP as readonly string[]).indexOf(name);

export const createTargetPainter = (
  state: ShapeSelectionKeys,
  targets: TargetChoice | undefined,
): TargetPainter => {
  const {
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  } = state;
  if (
    targets === undefined ||
    !unifiedMusicKeysDataKey ||
    !baseChordDataKey ||
    !guitarShapeDataKey ||
    semitoneOffsetFromMajorRoot === null
  )
    return NOTHING;

  const { sharpNoteNames } = calculateMatrixData(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  );
  const rootName = itemAt(sharpNoteNames, 0);
  const chosen =
    targets === "all"
      ? null
      : new Set<string>(
          resolveTargetSharpNoteNames(
            unifiedMusicKeysDataKey,
            baseChordDataKey,
            guitarShapeDataKey,
            semitoneOffsetFromMajorRoot,
            targets,
          ),
        );

  return ({ sharpNoteName, isShapeNote, isInKeyTonality }) => {
    if (sharpNoteName === null) return null;
    const wanted = chosen
      ? isShapeNote && chosen.has(sharpNoteName)
      : isShapeNote || isInKeyTonality;
    if (!wanted) return null;

    return {
      tone: "target",
      role: getNoteRole(
        baseChordDataKey,
        mod12(chromaticOf(sharpNoteName) - chromaticOf(rootName)),
      ),
    };
  };
};
