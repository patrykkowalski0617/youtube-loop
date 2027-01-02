import { NOTES_SHARP } from "#data";
import {
  createNoteClassifier,
  createTargetPainter,
  getAvailableShapePitchClasses,
  getBaseChordPitchClasses,
  getEnharmonicNoteName,
  getNotes,
  resolveShapeSelection,
} from "#utils";

import type { PianoKeyModel, PianoProps } from "../types";

type PianoKeysParams = Required<
  Pick<
    PianoProps,
    "state" | "firstNoteId" | "numberOfKeys" | "showIntervals" | "showCandidates"
  >
> &
  Pick<PianoProps, "targetNoteIndices" | "targetState">;

export const getPianoKeys = ({
  state,
  firstNoteId,
  numberOfKeys,
  showIntervals,
  showCandidates,
  targetNoteIndices,
  targetState = state,
}: PianoKeysParams): PianoKeyModel[] => {
  const { unifiedMusicKeysDataKey: musicKey, baseChordDataKey } = state;
  const [firstNote, firstOctave] = firstNoteId.split("-");

  const chordPitchClasses =
    musicKey && baseChordDataKey
      ? getBaseChordPitchClasses(musicKey, baseChordDataKey)
      : new Set<number>();

  const selection = resolveShapeSelection(state);
  const classify =
    selection &&
    createNoteClassifier({
      ...selection,
      customShapePitchClasses: state.customShapePitchClasses,
      availableShapePitchClasses:
        showCandidates && musicKey && baseChordDataKey
          ? getAvailableShapePitchClasses(musicKey, baseChordDataKey)
          : undefined,
    });

  const targetSelection = resolveShapeSelection(targetState);
  const classifyTarget =
    targetSelection &&
    createNoteClassifier({
      ...targetSelection,
      customShapePitchClasses: targetState.customShapePitchClasses,
    });
  const paintOf = createTargetPainter(targetState, targetNoteIndices);

  return getNotes({
    firstNote: firstNote as (typeof NOTES_SHARP)[number],
    firstOctave: Number(firstOctave),
    length: numberOfKeys,
  }).map((note) => {
    const pitchClass = NOTES_SHARP.indexOf(
      note.sharpNoteName as (typeof NOTES_SHARP)[number],
    );
    const found = classify?.(pitchClass);

    const isShapeNote = found?.isShapeNote ?? false;
    const isKeyNote = found?.isInKeyTonality ?? false;
    const noteName = musicKey
      ? getEnharmonicNoteName(note, musicKey)
      : note.sharpNoteName;
    const interval = isShapeNote
      ? found?.intervalName
      : found?.keyIntervalName;

    const paint = paintOf({
      sharpNoteName: note.sharpNoteName,
      isShapeNote: classifyTarget?.(pitchClass).isShapeNote ?? false,
      isInKeyTonality: isKeyNote,
    });
    const isLabelled = isShapeNote || isKeyNote || paint !== null;

    return {
      noteId: note.noteId,
      keyName: note.sharpNoteName,
      pitchClass,
      isWhite: !note.isEnharmonic,
      isChordNote: chordPitchClasses.has(pitchClass),
      label: isLabelled
        ? ((showIntervals ? interval : null) ?? noteName)
        : null,
      isShapeNote,
      isKeyNote,
      isAvoidNote: found?.isAvoidNote ?? false,
      isCandidate:
        !isShapeNote && !isKeyNote && (found?.isAvailableShapeNote ?? false),
      paint,
      noteName,
    };
  });
};
