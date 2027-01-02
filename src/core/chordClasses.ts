import { type ChordFamily, chordNamed, type ChordTriad } from "./chordNames";

const PITCH_COUNT = 12;
const MINOR_THIRD = 3;
const FAMILIES: ChordFamily[] = ["major", "minor", "diminished"];

export const SILENT_CLASS = PITCH_COUNT * FAMILIES.length;
export const CHORD_CLASSES = SILENT_CLASS + 1;

export function chordClassOf(label: string): number {
  const chord = chordNamed(label);
  return chord ? classOfChord(chord) : SILENT_CLASS;
}

export const classOfChord = ({ root, family }: ChordTriad): number =>
  FAMILIES.indexOf(family) * PITCH_COUNT + root;

export function chordOfClass(state: number): ChordTriad | null {
  const family = FAMILIES[Math.floor(state / PITCH_COUNT)];
  return family ? { root: state % PITCH_COUNT, family } : null;
}

export function areRelatives(a: number, b: number): boolean {
  const [major, minor] = a < b ? [a, b] : [b, a];
  const isPair = major < PITCH_COUNT && minor >= PITCH_COUNT && minor < 2 * PITCH_COUNT;
  return isPair && (minor + MINOR_THIRD) % PITCH_COUNT === major;
}
