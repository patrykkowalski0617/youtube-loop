import {
  BASE_CHORDS,
  getAvailableShapesForChord,
  getDefaultShapeSelection,
  getGuitarShapeName,
  getShapePitchClasses,
  GUITAR_SHAPES,
  SCALE_SEMITONE_TEMPLATES,
  UNIFIED_MUSIC_KEYS,
} from "@patryk/instrument/theory";

import { type FretboardState, type ShapeChoice } from "@/core";

import { chordKeyOf, musicKeyOf } from "./boardState";
import { popularityOf } from "./shapePopularity";

const PITCH_COUNT = 12;
const MOST_PROPOSED = 3;
const LARGEST_LIKENESS = 1;
const OTHER_ROOT_COST = 25;
const FOREIGN_NOTE_COST = 20;
const SCALE_WORD = / Scale$/;

export interface NamedShape extends ShapeChoice {
  id: string;
  name: string;
  root: string | null;
  label: string;
  twins: string[];
}

interface RankedShape extends NamedShape {
  type: string;
  notes: Set<number>;
  rank: number;
}

export interface ShapeChoices {
  proposed: NamedShape[];
  others: NamedShape[];
}

export const shapeIdOf = ({ shapeKey, offset }: ShapeChoice): string => `${shapeKey}|${offset}`;

const missingFrom = (notes: Set<number>, other: Set<number>): number =>
  [...notes].filter((note) => !other.has(note)).length;

const isNearlySame = (a: RankedShape, b: RankedShape): boolean =>
  Math.max(missingFrom(a.notes, b.notes), missingFrom(b.notes, a.notes)) <= LARGEST_LIKENESS;

const twinsOf = (shape: RankedShape, all: RankedShape[]): string[] =>
  all
    .filter(
      ({ id, notes }) =>
        id !== shape.id && notes.size === shape.notes.size && !missingFrom(notes, shape.notes),
    )
    .map(({ name }) => name);

function rankedShapes(state: FretboardState): RankedShape[] {
  const [musicKey, chordKey] = [musicKeyOf(state.musicKey), chordKeyOf(state.baseChordKey)];
  if (!musicKey || !chordKey) return [];
  const tonic = UNIFIED_MUSIC_KEYS[musicKey].semitonOffsetFromC;
  const keyNotes = new Set(
    SCALE_SEMITONE_TEMPLATES.ionianScale.template.map((step) => (tonic + step) % PITCH_COUNT),
  );
  const chordRoot = BASE_CHORDS[chordKey].semitoneOffsetFromMajorRoot % PITCH_COUNT;
  return getAvailableShapesForChord(chordKey)
    .map<RankedShape>(({ guitarShapeDataKey: shapeKey, semitoneOffsetFromMajorRoot: offset }) => {
      const notes = getShapePitchClasses(musicKey, chordKey, shapeKey, offset);
      const { guitarShapeNoteName, guitarShapeLabel } = getGuitarShapeName({
        guitarShapeDataKey: shapeKey,
        unifiedMusicKeysDataKey: musicKey,
        semitoneOffsetFromMajorRoot: offset,
      });
      const label = guitarShapeLabel ?? "";
      const name = `${guitarShapeNoteName} ${label}`.trim();
      const rootCost = offset % PITCH_COUNT === chordRoot ? 0 : OTHER_ROOT_COST;
      return {
        id: shapeIdOf({ shapeKey, offset }),
        shapeKey,
        offset,
        name,
        root: rootCost ? guitarShapeNoteName : null,
        label: label.replace(SCALE_WORD, ""),
        twins: [],
        type: GUITAR_SHAPES[shapeKey].type,
        notes,
        rank: popularityOf(shapeKey) - rootCost - FOREIGN_NOTE_COST * missingFrom(notes, keyNotes),
      };
    })
    .sort((a, b) => b.rank - a.rank)
    .map((shape, _, all) => ({ ...shape, twins: twinsOf(shape, all) }));
}

export function shapeChoices(state: FretboardState): ShapeChoices {
  const ranked = rankedShapes(state);
  const usual = getDefaultShapeSelection(
    musicKeyOf(state.musicKey),
    chordKeyOf(state.baseChordKey),
  );
  const first = ranked.find(
    ({ shapeKey, offset }) =>
      shapeKey === usual?.guitarShapeDataKey && offset === usual.semitoneOffsetFromMajorRoot,
  );
  const distinct = ranked.reduce<RankedShape[]>((chosen, shape) => {
    const isRepeated = shape === first || chosen.some((known) => isNearlySame(known, shape));
    return isRepeated || shape.rank <= 0 ? chosen : [...chosen, shape];
  }, []);
  const ofNewType = distinct.filter(
    ({ type }, i) =>
      type !== first?.type && distinct.findIndex((shape) => shape.type === type) === i,
  );
  const further = distinct.filter(
    (shape) => !ofNewType.includes(shape) && !(first && isNearlySame(first, shape)),
  );
  const proposed = [...(first ? [first] : []), ...ofNewType, ...further].slice(0, MOST_PROPOSED);
  return { proposed, others: ranked.filter((shape) => !proposed.includes(shape)) };
}
