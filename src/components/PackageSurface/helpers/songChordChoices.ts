import { UNIFIED_MUSIC_KEYS, type UnifiedMusicKeysDataKey } from "@patryk/instrument/theory";

import { type ChordFamily, type ChordTriad, type FretboardState, type FretPoint } from "@/core";

import { heardChordState } from "./heardChordState";
import { shortChordName } from "./shortChordName";

const PITCH_COUNT = 12;
const MINOR_KEY_DOMINANT = "BaseChord3Ph";
const FAMILIES: ChordFamily[] = ["major", "minor", "diminished"];

interface ChordChoice {
  name: string;
  state: FretboardState;
  leadsToMinor: boolean;
  isLikely: boolean;
}

export interface ChordChoices {
  inKey: ChordChoice[];
  alsoUsed: ChordChoice[];
  alsoLikely: ChordChoice[];
  others: ChordChoice[];
}

export const everyChoice = ({
  inKey,
  alsoUsed,
  alsoLikely,
  others,
}: ChordChoices): ChordChoice[] => [...inKey, ...alsoUsed, ...alsoLikely, ...others];

export function songChordChoices(
  points: FretPoint[],
  songKey: UnifiedMusicKeysDataKey,
  likely: ChordTriad[],
): ChordChoices {
  const tonic = UNIFIED_MUSIC_KEYS[songKey].semitonOffsetFromC;
  const used = new Set(points.map(({ state }) => shortChordName(state, songKey)));
  const all = Array.from({ length: PITCH_COUNT }, (_, step) => (tonic + step) % PITCH_COUNT)
    .flatMap((root) =>
      FAMILIES.map((family) => ({
        state: heardChordState({ root, family, seventh: "none" }, tonic),
        isLikely: likely.some((chord) => chord.root === root && chord.family === family),
      })),
    )
    .map(({ state, isLikely }) => ({
      isLikely,
      name: shortChordName(state, songKey) ?? "",
      state,
      leadsToMinor: state.musicKey === songKey && state.baseChordKey === MINOR_KEY_DOMINANT,
    }));
  const isInKey = ({ state }: ChordChoice): boolean => state.musicKey === songKey;
  const outside = all.filter((choice) => !isInKey(choice));
  const unused = outside.filter(({ name }) => !used.has(name));
  return {
    inKey: all.filter(isInKey),
    alsoUsed: outside.filter(({ name }) => used.has(name)),
    alsoLikely: unused.filter(({ isLikely }) => isLikely),
    others: unused.filter(({ isLikely }) => !isLikely),
  };
}
