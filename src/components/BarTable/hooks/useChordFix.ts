import { useMemo, useState } from "react";

import {
  type ChordChoices,
  chordSoundOf,
  everyChoice,
  shortChordName,
  songChordChoices,
  songKeyAt,
  useSongCentres,
  withSongShape,
} from "@/components/PackageSurface";
import {
  type BarPart,
  type BeatGrid,
  centreAt,
  type ChordBar,
  chordOfClass,
  chordsInBar,
  classOfChord,
  type FretPoint,
  hasHalves,
  isCorrected,
  likelyInPart,
  similarBars,
  type TonalCentre,
} from "@/core";
import { usePlayerStore } from "@/hooks";
import { setChordInBars, takeBackChords } from "@/player";

import { type ShapeFix, useShapeFix } from "./useShapeFix";

interface Fix {
  videoId: string | null;
  target: number;
  part: BarPart;
  name: string;
  origin: FretPoint[];
  placed: FretPoint[] | null;
}

const OFFERED = 5;
const NO_BARS: number[] = [];
const NO_POINTS: FretPoint[] = [];
const NO_CHOICES: ChordChoices = { inKey: [], alsoUsed: [], alsoLikely: [], others: [] };

export interface Renamed {
  before: string;
  after: string;
}

export interface ChordFix {
  target: number | null;
  part: BarPart;
  choosing: boolean;
  canSplit: boolean;
  centre: TonalCentre | null;
  before: string;
  choices: ChordChoices;
  shapes: ShapeFix | null;
  repeats: number[];
  renamed: (index: number) => Renamed | null;
  toggle: (bar: ChordBar) => void;
  close: () => void;
  setPart: (part: BarPart) => void;
  choose: (name: string) => void;
  applyToRepeats: () => void;
}

export function useChordFix(grid: BeatGrid | null, points: FretPoint[]): ChordFix {
  const videoId = usePlayerStore((s) => s.videoId);
  const [stored, setStored] = useState<Fix | null>(null);
  const isCurrent = stored?.videoId === videoId && (!stored.placed || stored.placed === points);
  const fix = isCurrent ? stored : null;
  const origin = fix?.placed ? fix.origin : points;
  const target = fix?.target ?? null;
  const part = fix?.part ?? "whole";
  const choosing = fix !== null && !fix.placed;
  const centres = useSongCentres(origin);
  const time = grid?.downbeats[target ?? 0] ?? 0;
  const songKey = songKeyAt(centres, time);
  const similar = useMemo(
    () =>
      grid && target !== null ? similarBars(grid, origin, target, part, isCorrected) : NO_BARS,
    [grid, origin, target, part],
  );
  const repeats = fix?.placed ? similar : NO_BARS;
  const [present] = grid && target !== null ? chordsInBar(grid, origin, target, part) : NO_POINTS;
  const shapes = useShapeFix(origin, present, centres);
  const before =
    grid && target !== null
      ? chordsInBar(grid, origin, target, part)
          .map(({ state }) => shortChordName(state, songKey))
          .join(" ")
      : "";
  const choices = useMemo(() => {
    if (!grid || target === null || !songKey) return NO_CHOICES;
    const present = new Set(
      chordsInBar(grid, origin, target, part).flatMap(({ state }) => {
        const sound = chordSoundOf(state);
        return sound ? [classOfChord(sound)] : [];
      }),
    );
    const likely = likelyInPart(grid, target, part)
      .filter((state) => !present.has(state))
      .slice(0, OFFERED)
      .flatMap((state) => chordOfClass(state) ?? []);
    return songChordChoices(origin, songKey, likely);
  }, [grid, origin, target, part, songKey]);
  const stateNamed = (wanted: string) =>
    everyChoice(choices).find(({ name }) => name === wanted)?.state;
  const close = (): void => {
    setStored(null);
  };
  return {
    target,
    part,
    choosing,
    canSplit: grid !== null && hasHalves(grid),
    centre: centreAt(centres, time)?.centre ?? null,
    before,
    choices,
    shapes,
    repeats,
    renamed: (index) => (fix && repeats.includes(index) ? { before, after: fix.name } : null),
    toggle: ({ index, chords }) => {
      if (choosing && index === target) close();
      else
        setStored({
          videoId,
          target: index,
          part: grid && hasHalves(grid) && chords.length > 1 ? "first" : "whole",
          name: "",
          origin: points,
          placed: null,
        });
    },
    close,
    setPart: (wanted) => {
      if (fix) setStored({ ...fix, part: wanted });
    },
    choose: (name) => {
      const wanted = stateNamed(name);
      close();
      if (!fix || !wanted || name === before) return;
      const state = withSongShape(points, wanted);
      const placed = setChordInBars([fix.target], part, state);
      if (similar.length) setStored({ ...fix, name, origin: points, placed });
    },
    applyToRepeats: () => {
      const wanted = fix && stateNamed(fix.name);
      if (!wanted) return;
      const state = withSongShape(fix.origin, wanted);
      takeBackChords(fix.placed);
      setChordInBars([fix.target, ...similar], part, state);
      close();
    },
  };
}
