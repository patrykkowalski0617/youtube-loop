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
  type FretboardState,
  type FretPoint,
  hasHalves,
  isCorrected,
  likelyInPart,
  partStart,
  similarBars,
  type TonalCentre,
} from "@/core";
import { usePlayerStore } from "@/hooks";
import { goToTime, setChordInBars, takeBackChords } from "@/player";

import { type ShapeFix, useShapeFix } from "./useShapeFix";

interface Fix {
  videoId: string | null;
  target: number;
  part: BarPart;
  name: string;
  state: FretboardState | null;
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
  present: string;
  choices: ChordChoices;
  shapes: ShapeFix | null;
  repeats: number[];
  renamed: (index: number) => Renamed | null;
  edit: (bar: ChordBar) => void;
  toggle: (bar: ChordBar) => void;
  close: () => void;
  refuse: () => void;
  setPart: (part: BarPart) => void;
  choose: (name: string) => void;
  applyToRepeats: () => void;
}

export function useChordFix(grid: BeatGrid | null, points: FretPoint[]): ChordFix {
  const videoId = usePlayerStore((s) => s.videoId);
  const [stored, setStored] = useState<Fix | null>(null);
  const fix = stored?.videoId === videoId ? stored : null;
  const asking = fix?.placed === points;
  const origin = asking ? fix.origin : points;
  const target = fix?.target ?? null;
  const part = fix?.part ?? "whole";
  const centres = useSongCentres(points);
  const time = grid?.downbeats[target ?? 0] ?? 0;
  const songKey = songKeyAt(centres, time);
  const similar = useMemo(
    () =>
      grid && target !== null ? similarBars(grid, origin, target, part, isCorrected) : NO_BARS,
    [grid, origin, target, part],
  );
  const repeats = asking ? similar : NO_BARS;
  const chordsIn = (list: FretPoint[]): FretPoint[] =>
    grid && target !== null ? chordsInBar(grid, list, target, part) : NO_POINTS;
  const nameIn = (list: FretPoint[]): string =>
    chordsIn(list)
      .map(({ state }) => shortChordName(state, songKey))
      .join(" ");
  const shapes = useShapeFix(points, chordsIn(points)[0], centres);
  const present = nameIn(points);
  const before = nameIn(origin);
  const choices = useMemo(() => {
    if (!grid || target === null || !songKey) return NO_CHOICES;
    const sounding = new Set(
      chordsInBar(grid, points, target, part).flatMap(({ state }) => {
        const sound = chordSoundOf(state);
        return sound ? [classOfChord(sound)] : [];
      }),
    );
    const likely = likelyInPart(grid, target, part)
      .filter((state) => !sounding.has(state))
      .slice(0, OFFERED)
      .flatMap((state) => chordOfClass(state) ?? []);
    return songChordChoices(points, songKey, likely);
  }, [grid, points, target, part, songKey]);
  const close = (): void => {
    setStored(null);
  };
  const goToPart = (index: number, wanted: BarPart): void => {
    const start = grid && partStart(grid, index, wanted);
    if (start !== null) goToTime(start);
  };
  const edit = ({ index, chords }: ChordBar): void => {
    goToPart(index, "whole");
    setStored({
      videoId,
      target: index,
      part: grid && hasHalves(grid) && chords.length > 1 ? "first" : "whole",
      name: "",
      state: null,
      origin: points,
      placed: null,
    });
  };
  const refuse = (): void => {
    if (fix) setStored({ ...fix, placed: null });
  };
  return {
    target,
    part,
    choosing: fix !== null,
    canSplit: grid !== null && hasHalves(grid),
    centre: centreAt(centres, time)?.centre ?? null,
    present,
    choices,
    shapes,
    repeats,
    renamed: (index) => (fix && repeats.includes(index) ? { before, after: fix.name } : null),
    edit,
    toggle: (bar) => {
      if (bar.index === target) close();
      else edit(bar);
    },
    close,
    refuse,
    setPart: (wanted) => {
      if (!fix) return;
      goToPart(fix.target, wanted);
      setStored({ ...fix, part: wanted, placed: null });
    },
    choose: (name) => {
      const wanted = everyChoice(choices).find((choice) => choice.name === name)?.state;
      if (!fix || !wanted || name === present) return;
      if (asking) takeBackChords(fix.placed);
      if (name === before) {
        refuse();
        return;
      }
      const state = withSongShape(origin, wanted);
      const placed = setChordInBars([fix.target], part, state);
      setStored({ ...fix, name, state, origin, placed: similar.length ? placed : null });
    },
    applyToRepeats: () => {
      if (!fix?.state) return;
      takeBackChords(fix.placed);
      setChordInBars([fix.target, ...similar], part, fix.state);
      refuse();
    },
  };
}
