import {
  UNIFIED_MUSIC_KEYS,
  BASE_CHORDS,
  GUITAR_SHAPES,
  SCALE_SEMITONE_TEMPLATES,
  type UnifiedMusicKeysDataKey,
  type BaseChordDataKey,
  type GuitarShapeDataKey,
  type NoteName,
  type SharpNoteName
} from "#data";

import { getIntervalNames } from "./getIntervalNames";
import { getChordStack, FULL_CHORD_STACK_SIZE } from "./getChordStack";
import { getEnharmonicNoteName } from "./getEnharmonicNoteName";
import { getNotes } from "./getNotes";
import { mod12 } from "./mod12";

export interface MatrixData {
  noteNames: NoteName[];
  sharpNoteNames: SharpNoteName[];
  allScaleIndices: number[];
  chordNoteIndices: number[];
  chordDegreeNames: string[];
  intervalNames: Map<number, string>;
  guitarShapeIndices: number[];
  visibleColumnsIndices: number[];
  baseChordDisplayTitle: string;
  guitarShapeLabel: string;
}

export const calculateMatrixData = (
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey,
  baseChordDataKey: BaseChordDataKey,
  guitarShapeDataKey: GuitarShapeDataKey,
  guitarShapeOffset: number,
): MatrixData => {
  const musicKey = UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey];
  const baseChord = BASE_CHORDS[baseChordDataKey];
  const guitarShape = GUITAR_SHAPES[guitarShapeDataKey];
  const scaleTemplate =
    SCALE_SEMITONE_TEMPLATES[baseChord.baseScaleDataKey].template;
  const chordOffset = baseChord.semitoneOffsetFromMajorRoot;

  const allNotes = getNotes({});
  const rootNote = allNotes[musicKey.semitonOffsetFromC];
  const tuneScale = getNotes({ firstNote: rootNote.sharpNoteName });
  const tuneEnharmonics = tuneScale.map((note) =>
    getEnharmonicNoteName(note, unifiedMusicKeysDataKey),
  );

  const chordRootName = tuneEnharmonics[chordOffset];
  const chordNotesObjects = getNotes({ firstNote: chordRootName, length: 24 });
  const noteNames = chordNotesObjects.map((note) =>
    getEnharmonicNoteName(note, unifiedMusicKeysDataKey),
  );
  const sharpNoteNames = chordNotesObjects.map((note) => note.sharpNoteName);

  const allScaleIndices = chordNotesObjects
    .map((_, i) => i)
    .filter((i) => scaleTemplate.includes(i % 12));

  const chordNoteIndices = getChordStack(scaleTemplate, FULL_CHORD_STACK_SIZE);
  const intervalNames = getIntervalNames(scaleTemplate);
  const chordDegreeNames = chordNoteIndices.map(
    (i) => intervalNames.get(mod12(i)) ?? "",
  );
  const chordSharpNoteNames = new Set(
    chordNoteIndices.map((i) => sharpNoteNames[i]),
  );

  const guitarShapeRootIndex = mod12(guitarShapeOffset - chordOffset);
  const guitarShapeRootName = noteNames[guitarShapeRootIndex];
  const guitarShapeIndices = guitarShape.intervals.map(
    (i) => i + guitarShapeRootIndex,
  );
  const guitarShapeSharpNoteNames = new Set(
    guitarShapeIndices.map((i) => sharpNoteNames[i]).filter(Boolean),
  );

  const seenSharpNames = new Set<string>();
  const alterationIndices = chordNotesObjects
    .map((_, i) => i)
    .filter((i) => {
      const name = sharpNoteNames[i];
      if (!guitarShapeSharpNoteNames.has(name)) return false;
      if (chordSharpNoteNames.has(name)) return false;
      if (seenSharpNames.has(name)) return false;
      seenSharpNames.add(name);
      return true;
    });

  const visibleColumnsIndices = [
    ...chordNoteIndices,
    ...alterationIndices,
  ].sort((a, b) => a - b);

  return {
    noteNames,
    sharpNoteNames,
    allScaleIndices,
    chordNoteIndices,
    chordDegreeNames,
    intervalNames,
    guitarShapeIndices,
    visibleColumnsIndices,
    baseChordDisplayTitle: `${chordRootName} (${baseChord.modeExtendedName})`,
    guitarShapeLabel: `${guitarShapeRootName} ${guitarShape.label}`,
  };
};
