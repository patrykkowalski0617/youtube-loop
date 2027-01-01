import {
  BASE_CHORDS,
  DEFAULT_TARGET_NOTE_INDICES,
  FULL_CHORD_STACK_SIZE,
  getChordStack,
  getNoteRole,
  SCALE_SEMITONE_TEMPLATES,
  UNIFIED_MUSIC_KEYS,
} from "@patryk/instrument/theory";

import { chordKeyOf, musicKeyOf } from "./boardState";

const OCTAVE = 12;
const PERFECT_FIFTH = 7;
const SEMITONE = 1;
const WHOLE_TONE = 2;
const ROOT = 0;
const THIRD = 1;
const FIFTH = 2;
const SEVENTH = 3;
const POSITIONS = [ROOT, THIRD, FIFTH, SEVENTH];
const BASE_WEIGHT: Record<number, number> = { [ROOT]: 0.5, [THIRD]: 5, [FIFTH]: 1, [SEVENTH]: 4 };
const ALTERED_FIFTH_WEIGHT = 3;
const APPROACH_BY_SEMITONE = 3;
const APPROACH_BY_WHOLE_TONE = 2;
const NEW_TONE = 2;
const OUTSIDE_KEY = 1;
const RESOLVES_BY_SEMITONE = 3;
const HEARD_WEIGHT = 4;
const HEARD_FULL = 100;
const SECOND_NOTE_MIN_SCORE = 7;
const SECOND_NOTE_MIN_SHARE = 0.5;

interface TargetChord {
  musicKey: string;
  baseChordKey: string;
}

interface TargetContext {
  chord: TargetChord;
  previous: TargetChord | null;
  next: TargetChord | null;
  heard?: readonly number[] | undefined;
}

interface Tones {
  pitches: number[];
  scale: number[];
  rootInterval: (position: number) => number;
  avoided: (position: number) => boolean;
}

const pitchOf = (semitones: number): number => semitones % OCTAVE;

const distance = (a: number, b: number): number => {
  const up = pitchOf(a - b + OCTAVE);
  return Math.min(up, OCTAVE - up);
};

function tonesOf(chord: TargetChord | null): Tones | null {
  const musicKey = musicKeyOf(chord?.musicKey);
  const chordKey = chordKeyOf(chord?.baseChordKey);
  if (!musicKey || !chordKey) return null;
  const tonic = UNIFIED_MUSIC_KEYS[musicKey].semitonOffsetFromC;
  const base = BASE_CHORDS[chordKey];
  const template = SCALE_SEMITONE_TEMPLATES[base.baseScaleDataKey].template;
  const stack = getChordStack(template, FULL_CHORD_STACK_SIZE).slice(ROOT, POSITIONS.length);
  const root = tonic + base.semitoneOffsetFromMajorRoot;
  const rootInterval = (position: number): number => pitchOf(stack[position] ?? ROOT);
  return {
    pitches: stack.map((offset) => pitchOf(root + offset)),
    scale: SCALE_SEMITONE_TEMPLATES.ionianScale.template.map((offset) => pitchOf(tonic + offset)),
    rootInterval,
    avoided: (position) => getNoteRole(chordKey, rootInterval(position)) === "warn",
  };
}

function baseWeight(tones: Tones, position: number): number {
  const altered = position === FIFTH && tones.rootInterval(position) !== PERFECT_FIFTH;
  return altered ? ALTERED_FIFTH_WEIGHT : (BASE_WEIGHT[position] ?? 0);
}

function approach(tone: number, previous: Tones | null, scale: number[]): number {
  if (!previous) return 0;
  const step = Math.min(...previous.pitches.map((from) => distance(tone, from)));
  if (step === 0) return 0;
  const outside = scale.includes(tone) ? 0 : OUTSIDE_KEY;
  if (step === SEMITONE) return NEW_TONE + outside + APPROACH_BY_SEMITONE;
  if (step === WHOLE_TONE) return NEW_TONE + outside + APPROACH_BY_WHOLE_TONE;
  return NEW_TONE + outside;
}

const resolution = (tone: number, next: Tones | null): number =>
  next?.pitches.some((to) => distance(tone, to) === SEMITONE) ? RESOLVES_BY_SEMITONE : 0;

const chosen = new Map<string, number[]>();

function sameFor(positions: number[]): number[] {
  const sorted = [...positions].sort((a, b) => a - b);
  const key = sorted.join();
  const known = chosen.get(key) ?? sorted;
  chosen.set(key, known);
  return known;
}

export function proposeTargets({ chord, previous, next, heard }: TargetContext): number[] {
  const tones = tonesOf(chord);
  if (!tones) return DEFAULT_TARGET_NOTE_INDICES;
  const before = tonesOf(previous);
  const after = tonesOf(next);
  const ranked = POSITIONS.filter((position) => !tones.avoided(position))
    .map((position) => {
      const tone = tones.pitches[position] ?? ROOT;
      const score =
        baseWeight(tones, position) +
        approach(tone, before, tones.scale) +
        resolution(tone, after) +
        (HEARD_WEIGHT * (heard?.[tone] ?? 0)) / HEARD_FULL;
      return { position, score };
    })
    .sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  if (!first) return DEFAULT_TARGET_NOTE_INDICES;
  const both =
    second !== undefined &&
    second.score >= SECOND_NOTE_MIN_SCORE &&
    second.score >= first.score * SECOND_NOTE_MIN_SHARE;
  return sameFor(both ? [first.position, second.position] : [first.position]);
}
