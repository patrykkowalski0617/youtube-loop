import { BASE_CHORDS, type BaseChordDataKey, SCALE_SEMITONE_TEMPLATES } from "#data";
import type { NoteRole } from "#types";

export const getNoteRole = (
  baseChordDataKey: BaseChordDataKey,
  semitoneFromChordRoot: number,
): NoteRole => {
  const scaleData = SCALE_SEMITONE_TEMPLATES[BASE_CHORDS[baseChordDataKey].baseScaleDataKey];

  const roleBySemitones: [NoteRole, number[]][] = [
    ["perfectConsonance", scaleData.perfectConsonances],
    ["guideTone", scaleData.guideTones],
    ["warn", scaleData.avoidNotes],
    ["color", scaleData.color],
  ];

  return (
    roleBySemitones.find(([, semitones]) => semitones.includes(semitoneFromChordRoot))?.[0] ??
    "color"
  );
};
