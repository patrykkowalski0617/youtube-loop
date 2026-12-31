import {
  BASE_CHORDS,
  type BaseChordDataKey,
  SCALE_SEMITONE_TEMPLATES,
  type SemitoneScale,
} from "#data";

export type NoteRole = "perfectConsonance" | "guideTone" | "color" | "warn";

export const getNoteRole = (
  baseChordDataKey: BaseChordDataKey,
  semitoneFromChordRoot: number,
): NoteRole => {
  const scaleData: SemitoneScale =
    SCALE_SEMITONE_TEMPLATES[BASE_CHORDS[baseChordDataKey].baseScaleDataKey];

  const roleBySemitones: [NoteRole, number[]][] = [
    ["perfectConsonance", scaleData.perfectConsonances],
    ["guideTone", scaleData.guideTones],
    ["warn", scaleData.avoidNotes],
    ["color", scaleData.color],
  ];

  return (
    roleBySemitones.find(([, semitones]) =>
      semitones.includes(semitoneFromChordRoot),
    )?.[0] ?? "color"
  );
};
