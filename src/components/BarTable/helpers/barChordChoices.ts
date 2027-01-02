import { type UnifiedMusicKeysDataKey } from "@patryk/instrument/theory";

import { type ChordChoices, chordSoundOf, songChordChoices } from "@/components/PackageSurface";
import {
  type BarPart,
  type BeatGrid,
  chordOfClass,
  chordsInBar,
  classOfChord,
  type FretPoint,
  likelyInPart,
} from "@/core";

const OFFERED = 5;

interface Place {
  grid: BeatGrid;
  points: FretPoint[];
  bar: number;
  part: BarPart;
  songKey: UnifiedMusicKeysDataKey;
}

export function barChordChoices({ grid, points, bar, part, songKey }: Place): ChordChoices {
  const sounding = new Set(
    chordsInBar(grid, points, bar, part).flatMap(({ state }) => {
      const sound = chordSoundOf(state);
      return sound ? [classOfChord(sound)] : [];
    }),
  );
  const likely = likelyInPart(grid, bar, part)
    .filter((state) => !sounding.has(state))
    .slice(0, OFFERED)
    .flatMap((state) => chordOfClass(state) ?? []);
  return songChordChoices(points, songKey, likely);
}
