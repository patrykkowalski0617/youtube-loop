import { describe, expect, it } from "vitest";

import { BASE_CHORDS, type BaseChord, type BaseChordDataKey, type FretboardCoordinate, GUITAR_SHAPES, type GuitarShape, type GuitarShapeDataKey, NOTES_SHARP, SCALE_SEMITONE_TEMPLATES } from "#data";
import { getIntervalNames, getNotes, mod12 } from "#utils";

import { numberOfFrets, STRINGS_CONFIG } from "../constants";
import { generateShapeGrid } from "./generateShapeGrid";

interface Params {
  baseChord: BaseChord;
  guitarShape: GuitarShape;
  keyOffset: number;
  semitoneOffsetFromMajorRoot: number;
  customShapePitchClasses?: number[] | null;
  availableShapePitchClasses?: Set<number> | undefined;
}

const legacyGenerate = ({
  baseChord,
  guitarShape,
  keyOffset,
  semitoneOffsetFromMajorRoot,
  customShapePitchClasses,
  availableShapePitchClasses,
}: Params) => {
  const scaleOffset = semitoneOffsetFromMajorRoot;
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
  const normalizedShapeTemplate = Array.from(
    new Set(guitarShape.intervals.map((v) => mod12(v))),
  );
  const avoidNoteSet = new Set(
    SCALE_SEMITONE_TEMPLATES[baseChord.baseScaleDataKey].avoidNotes,
  );
  const intervalNames = getIntervalNames([
    ...SCALE_SEMITONE_TEMPLATES[baseChord.baseScaleDataKey].template,
  ]);

  return STRINGS_CONFIG.map((string, stringIndex) => {
    const notes48 = getNotes({
      length: scaleOffset + keyOffset + 12 + numberOfFrets,
      firstOctave: string.firstNoteOctaveNumber,
    });
    const scaleCut = notes48.slice(scaleOffset + keyOffset);
    const scaleTemplate = scaleCut.map((note, i) => {
      const intervalIndex = i % 12;
      const noteChromatic = NOTES_SHARP.indexOf(
        note.sharpNoteName as (typeof NOTES_SHARP)[number],
      );
      const isShapeNote = customPitchClassSet
        ? customPitchClassSet.has(noteChromatic)
        : normalizedShapeTemplate.includes(intervalIndex);
      const intervalIndexFromBaseChord = (intervalIndex + baseDiff) % 12;
      const intervalName = isShapeNote
        ? (intervalNames.get(intervalIndexFromBaseChord) ?? null)
        : null;
      const isAvoidNote =
        isShapeNote && avoidNoteSet.has(intervalIndexFromBaseChord);
      const isInKeyTonality = tonalitySet.has(noteChromatic);
      const isAvailableShapeNote =
        availableShapePitchClasses?.has(noteChromatic) ?? false;
      return {
        ...note,
        isShapeNote,
        isAvoidNote,
        intervalName,
        isInKeyTonality,
        isAvailableShapeNote,
      };
    });
    const stringFirstNoteNoteId = string.firstNoteSharpNoteName;
    const firstStringIndex = scaleTemplate.findIndex(
      (note) => note.sharpNoteName === stringFirstNoteNoteId,
    );
    const lastStringIndex = firstStringIndex + numberOfFrets;
    const startNoteIndex = NOTES_SHARP.indexOf(
      string.firstNoteSharpNoteName as (typeof NOTES_SHARP)[number],
    );
    return scaleTemplate
      .slice(firstStringIndex, lastStringIndex)
      .map((note, fretIndex) => {
        const totalSemitone = startNoteIndex + fretIndex;
        const octaveNumber =
          string.firstNoteOctaveNumber + Math.floor(totalSemitone / 12);
        const noteId = `${note.sharpNoteName}-${octaveNumber}`;
        return {
          ...note,
          octaveNumber,
          noteId,
          coordinate: [stringIndex, fretIndex] as FretboardCoordinate,
        };
      });
  });
};

interface LegacyCell {
  sharpNoteName: string;
  flatNoteName: string;
  octaveNumber: number;
  isEnharmonic: boolean;
  noteId: string;
  isShapeNote: boolean;
  isAvoidNote: boolean;
  intervalName: string | null;
  isInKeyTonality: boolean;
  isAvailableShapeNote: boolean;
  coordinate: FretboardCoordinate;
}

const legacyView = (grid: LegacyCell[][]) =>
  JSON.stringify(
    grid.map((row) =>
      row.map((cell) => ({
        sharpNoteName: cell.sharpNoteName,
        flatNoteName: cell.flatNoteName,
        octaveNumber: cell.octaveNumber,
        isEnharmonic: cell.isEnharmonic,
        noteId: cell.noteId,
        isShapeNote: cell.isShapeNote,
        isAvoidNote: cell.isAvoidNote && cell.isShapeNote,
        intervalName: cell.intervalName,
        isInKeyTonality: cell.isInKeyTonality,
        isAvailableShapeNote: cell.isAvailableShapeNote,
        coordinate: cell.coordinate,
      })),
    ),
  );

describe("generateShapeGrid matches the legacy implementation", () => {
  it("produces an identical grid for every chord/shape/key/offset", () => {
    const chordKeys = Object.keys(BASE_CHORDS) as BaseChordDataKey[];
    const shapeKeys = Object.keys(GUITAR_SHAPES) as GuitarShapeDataKey[];
    const keyOffsets = [0, 7];
    const offsets = [0, 5];
    const combos: [number[] | null, Set<number> | undefined][] = [
      [null, undefined],
      [[0, 3, 7], new Set([0, 2, 4, 5, 7, 9, 11])],
    ];
    const mismatches: string[] = [];

    for (const chordKey of chordKeys) {
      for (const shapeKey of shapeKeys) {
        for (const keyOffset of keyOffsets) {
          for (const semitoneOffsetFromMajorRoot of offsets) {
            for (const [custom, available] of combos) {
              const params: Params = {
                baseChord: BASE_CHORDS[chordKey],
                guitarShape: GUITAR_SHAPES[shapeKey],
                keyOffset,
                semitoneOffsetFromMajorRoot,
                customShapePitchClasses: custom,
                availableShapePitchClasses: available,
              };
              const next = legacyView(generateShapeGrid(params));
              const legacy = legacyView(legacyGenerate(params));
              if (next !== legacy) {
                mismatches.push(
                  `${chordKey}/${shapeKey}/key${keyOffset}/off${semitoneOffsetFromMajorRoot}/custom${custom}/avail${!!available}`,
                );
              }
            }
          }
        }
      }
    }

    expect(mismatches.slice(0, 10)).toEqual([]);
    expect(mismatches.length).toBe(0);
  }, 60000);
});
