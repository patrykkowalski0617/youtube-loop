import {
  type BaseChord,
  type GuitarShape,
  SCALE_SEMITONE_TEMPLATES,
} from "#data";

import { getIntervalNames } from "./getIntervalNames";
import { mod12 } from "./mod12";

export interface NoteClassification {
  isShapeNote: boolean;
  isAvoidNote: boolean;
  intervalName: string | null;
  keyIntervalName: string | null;
  isInKeyTonality: boolean;
  isAvailableShapeNote: boolean;
}

export interface NoteClassifierParams {
  baseChord: BaseChord;
  guitarShape: GuitarShape;
  keyOffset: number;
  semitoneOffsetFromMajorRoot: number;
  customShapePitchClasses?: number[] | null | undefined;
  availableShapePitchClasses?: Set<number> | undefined;
}

export const createNoteClassifier = ({
  baseChord,
  guitarShape,
  keyOffset,
  semitoneOffsetFromMajorRoot,
  customShapePitchClasses,
  availableShapePitchClasses,
}: NoteClassifierParams): ((pitchClass: number) => NoteClassification) => {
  const customPitchClassSet = customShapePitchClasses
    ? new Set(customShapePitchClasses)
    : null;

  const tonalitySet = new Set(
    SCALE_SEMITONE_TEMPLATES.ionianScale.template.map(
      (i) => (keyOffset + i) % 12,
    ),
  );

  const baseDiff = mod12(
    semitoneOffsetFromMajorRoot - baseChord.semitoneOffsetFromMajorRoot,
  );

  const shapeTemplate = new Set(guitarShape.intervals.map((v) => mod12(v)));

  const scale = SCALE_SEMITONE_TEMPLATES[baseChord.baseScaleDataKey];
  const avoidNoteSet = new Set(scale.avoidNotes);
  const intervalNames = getIntervalNames(scale.template);

  return (pitchClass) => {
    const intervalIndex = mod12(
      pitchClass - semitoneOffsetFromMajorRoot - keyOffset,
    );
    const isShapeNote = customPitchClassSet
      ? customPitchClassSet.has(pitchClass)
      : shapeTemplate.has(intervalIndex);
    const fromBaseChord = (intervalIndex + baseDiff) % 12;
    const isInKeyTonality = tonalitySet.has(pitchClass);
    const intervalName = intervalNames.get(fromBaseChord) ?? null;

    return {
      isShapeNote,
      isAvoidNote:
        (isShapeNote || isInKeyTonality) && avoidNoteSet.has(fromBaseChord),
      intervalName: isShapeNote ? intervalName : null,
      keyIntervalName: isInKeyTonality ? intervalName : null,
      isInKeyTonality,
      isAvailableShapeNote:
        availableShapePitchClasses?.has(pitchClass) ?? false,
    };
  };
};
