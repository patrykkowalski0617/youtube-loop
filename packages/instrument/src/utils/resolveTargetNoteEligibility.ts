import type {
  BaseChordDataKey,
  GuitarShapeDataKey,
  SharpNoteName,
  UnifiedMusicKeysDataKey,
} from "#data";
import { calculateMatrixData } from "./calculateMatrixData";
import { itemAt } from "./itemAt";
import { getNoteRole } from "./noteRole";

type TargetNoteIneligibilityReason = "avoidNote" | "notInChord";

export interface TargetNoteEligibility {
  position: number | null;
  isEligible: boolean;
  reason: TargetNoteIneligibilityReason | null;
}

export const resolveTargetNoteEligibility = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
  guitarShapeDataKey: GuitarShapeDataKey,
  semitoneOffsetFromMajorRoot: number,
  sharpNoteName: SharpNoteName,
): TargetNoteEligibility => {
  const data = calculateMatrixData(
    unifiedMusicKeysDataKey,
    baseChordDataKey,
    guitarShapeDataKey,
    semitoneOffsetFromMajorRoot,
  );

  const position = data.chordNoteIndices.findIndex(
    (i) => data.sharpNoteNames[i] === sharpNoteName,
  );
  if (position === -1) {
    return { position: null, isEligible: false, reason: "notInChord" };
  }

  const semitoneFromRoot = itemAt(data.chordNoteIndices, position) % 12;
  const isAvoidNote =
    getNoteRole(baseChordDataKey, semitoneFromRoot) === "warn";

  return {
    position,
    isEligible: !isAvoidNote,
    reason: isAvoidNote ? "avoidNote" : null,
  };
};
