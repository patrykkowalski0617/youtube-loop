import { useState } from "react";

import { type ChordChoices, everyChoice, withSongShape } from "@/components/PackageSurface";
import {
  type BarPart,
  type BeatGrid,
  type ChordBar,
  type FretboardState,
  type FretPoint,
  hasHalves,
  partStart,
  type TonalCentre,
} from "@/core";
import { usePlayerStore } from "@/hooks";
import { goToTime, setChordInBars, takeBackChords } from "@/player";

import { NO_BARS, useFixedBar } from "./useFixedBar";
import { type ShapeFix } from "./useShapeFix";

interface Fix {
  videoId: string | null;
  target: number;
  part: BarPart;
  name: string;
  state: FretboardState | null;
  origin: FretPoint[];
  placed: FretPoint[] | null;
}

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
  const { similar, present, before, ...reading } = useFixedBar({
    grid,
    points,
    origin,
    target,
    part,
  });
  const repeats = asking ? similar : NO_BARS;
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
    present,
    ...reading,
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
      const wanted = everyChoice(reading.choices).find((choice) => choice.name === name)?.state;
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
