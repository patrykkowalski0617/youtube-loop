const PITCH_COUNT = 12;
const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS: Record<string, number> = { "#": 1, b: PITCH_COUNT - 1 };

export type ChordFamily = "major" | "minor" | "diminished";
type ChordSeventh = "none" | "minor" | "major" | "diminished";

export interface ChordTriad {
  root: number;
  family: ChordFamily;
}

export interface HeardChord extends ChordTriad {
  seventh: ChordSeventh;
}

const QUALITIES: Record<string, Omit<HeardChord, "root">> = {
  maj: { family: "major", seventh: "none" },
  min: { family: "minor", seventh: "none" },
  dim: { family: "diminished", seventh: "none" },
  aug: { family: "major", seventh: "none" },
  sus2: { family: "major", seventh: "none" },
  sus4: { family: "major", seventh: "none" },
  "sus4(b7)": { family: "major", seventh: "minor" },
  "7": { family: "major", seventh: "minor" },
  "9": { family: "major", seventh: "minor" },
  "11": { family: "major", seventh: "minor" },
  "13": { family: "major", seventh: "minor" },
  maj7: { family: "major", seventh: "major" },
  maj9: { family: "major", seventh: "major" },
  min7: { family: "minor", seventh: "minor" },
  min9: { family: "minor", seventh: "minor" },
  hdim7: { family: "diminished", seventh: "minor" },
  dim7: { family: "diminished", seventh: "diminished" },
};

export function chordNamed(label: string): HeardChord | null {
  const [name = "", rest = ""] = label.split(":");
  const quality = QUALITIES[rest.split("/")[0] ?? ""];
  const letter = LETTERS[name[0] ?? ""];
  if (!quality || letter === undefined) return null;
  return { root: (letter + (ACCIDENTALS[name[1] ?? ""] ?? 0)) % PITCH_COUNT, ...quality };
}

export const isSameChord = (a: HeardChord, b: HeardChord): boolean =>
  a.root === b.root && a.family === b.family && a.seventh === b.seventh;
