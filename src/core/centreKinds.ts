import { MINOR_THIRD, PITCH_COUNT } from "./pitch";

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

const MODES = {
  ionian: { degree: 0, rarity: 0 },
  aeolian: { degree: 9, rarity: 0 },
  mixolydian: { degree: 7, rarity: 0.08 },
  dorian: { degree: 2, rarity: 0.08 },
  lydian: { degree: 5, rarity: 0.1 },
  phrygian: { degree: 4, rarity: 0.1 },
};

export type CentreMode = keyof typeof MODES;

export interface TonalCentre {
  tonic: number;
  mode: CentreMode;
  relativeMajor: number;
}

export interface CentreKind {
  centre: TonalCentre;
  tonic: number;
  scale: number[];
  home: "major" | "minor";
  rarity: number;
}

const modeNames = Object.keys(MODES) as CentreMode[];

export const CENTRE_KINDS: CentreKind[] = modeNames.flatMap((mode) => {
  const { degree, rarity } = MODES[mode];
  const scale = MAJOR_SCALE.map((note) => (note - degree + PITCH_COUNT) % PITCH_COUNT);
  const home = scale.includes(MINOR_THIRD) ? "minor" : "major";
  return Array.from({ length: PITCH_COUNT }, (_, tonic) => ({
    centre: { tonic, mode, relativeMajor: (tonic - degree + PITCH_COUNT) % PITCH_COUNT },
    tonic,
    scale,
    home,
    rarity,
  }));
});
