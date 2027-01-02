import { UNIFIED_MUSIC_KEYS, type UnifiedMusicKeysDataKey } from "@patryk/instrument/theory";

import {
  type BeatGrid,
  centreAt,
  type CentreSpan,
  type FretPoint,
  rowStartTimes,
  type SoundingChord,
  type TonalCentre,
  tonalCentres,
} from "@/core";

import { chordSoundOf } from "./chordSound";
import { noteNameIn } from "./noteNameIn";

const USUAL_BAR_SECONDS = 2;
const MUSIC_KEYS = Object.keys(UNIFIED_MUSIC_KEYS) as UnifiedMusicKeysDataKey[];

function barSecondsOf(grid: BeatGrid | null): number {
  const [first, last] = [grid?.downbeats[0], grid?.downbeats.at(-1)];
  const bars = (grid?.downbeats.length ?? 0) - 1;
  if (first === undefined || last === undefined || bars < 1) return USUAL_BAR_SECONDS;
  return (last - first) / bars;
}

export function songCentres(
  points: FretPoint[],
  grid: BeatGrid | null,
  chosenStarts: number[] = [],
): CentreSpan[] {
  const barSeconds = barSecondsOf(grid);
  const sounds = points.flatMap(({ time, state }) => {
    const sound = chordSoundOf(state);
    return sound ? [{ ...sound, start: time }] : [];
  });
  const chords: SoundingChord[] = sounds.map((sound, i) => ({
    ...sound,
    end: sounds[i + 1]?.start ?? sound.start + barSeconds,
  }));
  return tonalCentres({
    chords,
    rowStarts: grid ? rowStartTimes(grid, points, chosenStarts) : [],
    barSeconds,
  });
}

export const signatureOf = ({ relativeMajor }: TonalCentre): UnifiedMusicKeysDataKey | null =>
  MUSIC_KEYS.find((key) => UNIFIED_MUSIC_KEYS[key].semitonOffsetFromC === relativeMajor) ?? null;

export function songKeyAt(spans: CentreSpan[], time: number): UnifiedMusicKeysDataKey | null {
  const span = centreAt(spans, time);
  return span && signatureOf(span.centre);
}

export function relativeMinorOf(centre: TonalCentre): string | null {
  const key = signatureOf(centre);
  return key && UNIFIED_MUSIC_KEYS[key].relativeMinorName;
}

export function tonicNameOf(centre: TonalCentre): string {
  const key = signatureOf(centre);
  return key ? noteNameIn(key, centre.tonic) : "";
}
